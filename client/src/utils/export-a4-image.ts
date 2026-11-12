import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_TOP_MM = 17;
const PAGE_PADDING_BOTTOM_MM = 15;
const PAGE_PADDING_SIDE_MM = 18;

const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
  const imgs = root.querySelectorAll('img');
  const promises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    if (!img.src || img.src.startsWith('data:')) return;
    const originalSrc = img.src;
    img.loading = 'eager';
    img.decoding = 'sync';
    promises.push(
      new Promise<void>((resolve) => {
        const loader = new Image();
        const isDataUrl = originalSrc.startsWith('data:');
        const isSameOrigin = originalSrc.startsWith(window.location.origin) || originalSrc.startsWith('/');
        if (!isDataUrl && !isSameOrigin) {
          loader.crossOrigin = 'anonymous';
        }
        loader.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = loader.naturalWidth;
            canvas.height = loader.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (ctx && canvas.width > 0 && canvas.height > 0) {
              ctx.drawImage(loader, 0, 0);
              const dataUrl = canvas.toDataURL('image/png');
              img.src = dataUrl;
              if (img.srcset) img.srcset = '';
            }
          } catch (_e) {
            img.src = originalSrc;
          }
          resolve();
        };
        loader.onerror = () => {
          img.src = originalSrc;
          resolve();
        };
        loader.src = originalSrc;
      })
    );
  });
  await Promise.all(promises);
};

export interface ExportA4ImageOptions {
  fileName?: string;
  onProgress?: (text: string) => void;
}

const renderPageToPng = async (
  page: HTMLElement,
  baseOptions: {
    backgroundColor: string;
    cacheBust: boolean;
    pixelRatio: number;
    imagePlaceholder: string;
    onImageErrorHandler: (event: Event) => void;
  },
): Promise<string> => {
  let dataUrl = '';
  let lastError: unknown = null;
  try {
    dataUrl = await toPng(page, baseOptions);
  } catch (firstErr: unknown) {
    lastError = firstErr;
    logger.warn('导出图片首次失败，用 pixelRatio=1.5 降级重试', firstErr);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      dataUrl = await toPng(page, { ...baseOptions, pixelRatio: 1.5 });
    } catch (secondErr: unknown) {
      lastError = secondErr;
      logger.warn('导出图片降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
      try {
        dataUrl = await toPng(page, {
          ...baseOptions,
          pixelRatio: 1,
          skipAutoScale: true,
          skipFonts: true,
        });
      } catch (thirdErr: unknown) {
        lastError = thirdErr;
        logger.error('导出图片所有重试均失败', thirdErr);
        throw lastError;
      }
    }
  }

  if (!dataUrl || dataUrl.length < 1000) {
    throw new Error('导出图片数据为空或过小');
  }
  return dataUrl;
};

const downloadDataUrl = (dataUrl: string, fileName: string): void => {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// ==================== 按行分页方案 ====================
//
// 核心思路：把内容拆成不可分割的最小单元（文本行、标题、图片、表格行等），
// 逐单元累积高度填页，放不下就翻到下一页。
// 断点永远在单元与单元之间，绝不劈行劈字。
//
// 单元类型：
//   - line       : 文本行（从段落中拆出，保留内联样式）
//   - heading    : 标题 h1~h6（整块不拆）
//   - image      : 图片/图形（整块不拆）
//   - table-header: 表格表头行（每页开头重复）
//   - table-row  : 表格正文行
//   - block      : 其他块级元素（整块不拆，如签名栏、section 等）
//   - hr         : 分隔线
//
// =====================================================================

/** 分页单元：内容的最小不可分割单位 */
interface PaginationUnit {
  /** 该单元的 DOM 元素（已克隆，独立于源节点） */
  element: HTMLElement;
  /** 单元类型 */
  type:
    | 'line'
    | 'heading'
    | 'image'
    | 'table-header'
    | 'table-row'
    | 'block'
    | 'hr';
  /** 表格分组 ID，用于把表头和表格行关联起来（同一表格共享同一组 id） */
  tableGroup?: string;
}

/** 测量后的分页单元：含渲染后的实际位置和高度 */
interface MeasuredUnit extends PaginationUnit {
  /** 单元在测量容器中的顶部偏移（px） */
  top: number;
  /** 单元的高度（px），即 offsetHeight */
  height: number;
}

/** 内联元素标签：只包含这些标签的块元素视为纯文本段落 */
const INLINE_TAGS = new Set([
  'SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'A', 'BR',
  'CODE', 'SUP', 'SUB', 'MARK', 'SMALL', 'DEL', 'INS',
  'LABEL', 'ABBR', 'CITE', 'DFN', 'KBD', 'SAMP', 'VAR',
  'TIME', 'RUBY', 'RT', 'RP', 'BDI', 'BDO', 'WBR',
]);

/**
 * 判断一个元素是否为「纯容器」——只有布局作用，没有自身的直接文本内容。
 * 纯容器的子元素都是块级元素，应该递归拆分为子单元以支持跨页。
 *
 * 判定规则：
 *   1. 元素没有直接的文本子节点（只有空白或换行不算）
 *   2. 所有子元素都是块级元素（DIV、P、标题、TABLE、UL、OL 等）
 *   3. 不是已知的「需要整体保留」的组件（签名栏、卡片等有特殊视觉结构的）
 */
const isContainerOnly = (el: HTMLElement): boolean => {
  // 检查是否有直接的非空白文本子节点
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = (child as Text).textContent?.trim();
      if (text && text.length > 0) return false; // 有实质文本 → 不是纯容器
    }
  }

  // 没有子元素 → 不是容器
  if (el.children.length === 0) return false;

  // 检查 class 是否属于「需要整体保留」的组件
  const cls = el.className;
  if (typeof cls === 'string') {
    const keepWhole = /signature|sign-block|print-header|record-header|patient-info|info-grid|emblem|stamp|seal|record-stamp|aux-block/i;
    if (keepWhole.test(cls)) return false;
  }

  // 所有子元素都应该是块级的（可以继续拆分）
  // 如果子元素中有内联元素或图片等，说明这不是纯容器
  for (const child of Array.from(el.children)) {
    const tag = child.tagName;
    // 内联元素 → 有内联内容，不是纯容器
    if (INLINE_TAGS.has(tag)) return false;
    // 图片/图形 → 有实质内容，不是纯容器
    if (tag === 'IMG' || tag === 'SVG' || tag === 'CANVAS') return false;
  }

  return true;
};

/**
 * 判断一个元素是否为「纯文本块」——只包含文本节点和内联元素，没有嵌套块
 * 纯文本块可以安全地拆成多行作为分页单元
 */
const isPureTextBlock = (el: HTMLElement): boolean => {
  // 文本块候选标签
  const textBlockTags = new Set(['P', 'LI', 'BLOCKQUOTE', 'TD', 'TH', 'DIV', 'DD', 'DT', 'FIGCAPTION']);
  if (!textBlockTags.has(el.tagName)) return false;

  // 没有子元素 → 纯文本节点 → 是纯文本块
  if (el.children.length === 0) return true;

  // 所有子元素都是内联元素 → 是纯文本块
  for (const child of Array.from(el.children)) {
    if (!INLINE_TAGS.has(child.tagName)) return false;
  }
  return true;
};

/**
 * 获取元素内的所有文本节点（按文档顺序）
 */
const getTextNodes = (root: Node): Text[] => {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();
  while (node) {
    nodes.push(node as Text);
    node = walker.nextNode();
  }
  return nodes;
};

/**
 * 将纯文本块按视觉行拆分为多个行单元
 *
 * 原理：
 *   使用 Range API + 二分查找检测每行的字符边界。
 *   Range.getBoundingClientRect().bottom 变化时说明发生了换行。
 *   再用 range.cloneContents() 提取该行内容（自动闭合被截断的内联标签）。
 *
 * @param block 原始文本块元素（不会被修改）
 * @returns 每行一个 div 容器的数组，保留原文本样式和内联元素
 */
const splitBlockIntoLines = (block: HTMLElement): HTMLElement[] => {
  const clone = block.cloneNode(true) as HTMLElement;

  // 收集所有文本节点及其字符偏移范围
  const textNodes = getTextNodes(clone);
  if (textNodes.length === 0) {
    // 没有文本内容（可能只有图片等），整块返回
    return [clone];
  }

  // 构建全局字符偏移索引
  let totalChars = 0;
  const charMap: Array<{ node: Text; start: number; end: number }> = [];
  for (const node of textNodes) {
    const len = node.textContent?.length ?? 0;
    charMap.push({ node, start: totalChars, end: totalChars + len });
    totalChars += len;
  }

  if (totalChars === 0) {
    return [clone];
  }

  // 需要把克隆体放到测量容器里才能获取正确的换行位置
  const measureDiv = document.createElement('div');
  measureDiv.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: ${block.offsetWidth}px;
    visibility: hidden;
    pointer-events: none;
  `;
  // 复制块的关键排版样式，保证换行行为一致
  const cs = getComputedStyle(block);
  measureDiv.style.fontSize = cs.fontSize;
  measureDiv.style.fontFamily = cs.fontFamily;
  measureDiv.style.fontWeight = cs.fontWeight;
  measureDiv.style.lineHeight = cs.lineHeight;
  measureDiv.style.letterSpacing = cs.letterSpacing;
  measureDiv.style.wordSpacing = cs.wordSpacing;
  measureDiv.style.textAlign = cs.textAlign;
  measureDiv.style.textIndent = cs.textIndent;
  measureDiv.style.whiteSpace = 'normal';
  measureDiv.style.padding = '0';
  measureDiv.style.margin = '0';
  measureDiv.style.border = 'none';
  document.body.appendChild(measureDiv);
  measureDiv.appendChild(clone);

  /**
   * 根据全局字符偏移设置 Range 的起止位置
   */
  const setRangeByOffset = (range: Range, startOffset: number, endOffset: number): void => {
    let startNode: Text | null = null;
    let startPos = 0;
    let endNode: Text | null = null;
    let endPos = 0;

    for (const info of charMap) {
      if (!startNode && startOffset >= info.start && startOffset <= info.end) {
        startNode = info.node;
        startPos = startOffset - info.start;
      }
      if (endOffset >= info.start && endOffset <= info.end) {
        endNode = info.node;
        endPos = endOffset - info.start;
        break;
      }
    }

    if (startNode && endNode) {
      range.setStart(startNode, startPos);
      range.setEnd(endNode, endPos);
    }
  };

  const lines: HTMLElement[] = [];
  const range = document.createRange();
  let currentOffset = 0;

  while (currentOffset < totalChars) {
    // 取当前行第一个字符，得到该行的基准 bottom
    setRangeByOffset(range, currentOffset, Math.min(currentOffset + 1, totalChars));
    const lineTop = range.getBoundingClientRect().bottom;

    // 二分查找：找到最大的 endOffset 使得 bottom 仍在同一行
    let low = currentOffset;
    let high = totalChars;
    let lineEnd = currentOffset;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (mid <= currentOffset) {
        lineEnd = mid;
        low = mid + 1;
        continue;
      }
      setRangeByOffset(range, currentOffset, mid);
      const rect = range.getBoundingClientRect();
      // 允许 0.5px 容差（亚像素渲染误差）
      if (rect.bottom <= lineTop + 0.5) {
        lineEnd = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    // 边界保护：如果一个字符都没推进（极端情况），强制推进 1 个
    if (lineEnd === currentOffset) {
      lineEnd = Math.min(currentOffset + 1, totalChars);
    }

    // 跳过纯空白行（但保留有意义的空行，如段落间）
    // 提取该行内容
    setRangeByOffset(range, currentOffset, lineEnd);
    const fragment = range.cloneContents();

    const lineEl = document.createElement('div');
    // 行容器：继承块的文字排版样式
    lineEl.style.cssText = `
      font-size: ${cs.fontSize};
      font-family: ${cs.fontFamily};
      font-weight: ${cs.fontWeight};
      font-style: ${cs.fontStyle};
      line-height: ${cs.lineHeight};
      letter-spacing: ${cs.letterSpacing};
      word-spacing: ${cs.wordSpacing};
      text-align: ${cs.textAlign};
      color: ${cs.color};
      white-space: normal;
      margin: 0;
      padding: 0;
      border: 0;
      width: 100%;
      box-sizing: border-box;
    `;
    lineEl.appendChild(fragment);

    // 如果该行内容为空或只有空白（如末尾空行）跳过
    const lineText = lineEl.textContent?.trim();
    if (lineText || currentOffset === 0) {
      lines.push(lineEl);
    }

    currentOffset = lineEnd;
  }

  // 清理测量容器
  if (measureDiv.parentNode) {
    measureDiv.parentNode.removeChild(measureDiv);
  }

  // 如果拆行失败或结果为空，回退到整块
  if (lines.length === 0) {
    return [block.cloneNode(true) as HTMLElement];
  }

  // 给第一行加原段落的 margin-top，给最后一行加 margin-bottom
  // 保持段落与相邻元素的间距不变
  if (lines.length > 0) {
    lines[0].style.marginTop = cs.marginTop;
    lines[lines.length - 1].style.marginBottom = cs.marginBottom;
  }

  return lines;
};

/**
 * 从表格中提取分页单元
 * - thead 中的 tr 作为 table-header 单元（每页重复）
 * - tbody 中的 tr 作为 table-row 单元
 *
 * 为了保持边框完整，每一行被包在一个独立的 table 中，结构为：
 *   table > tbody > tr（或 table > thead > tr）
 * 这样每行都有完整的表格边框和列宽。
 */
const extractTableUnits = (
  tableEl: HTMLTableElement,
  tableGroupId: string,
): PaginationUnit[] => {
  const units: PaginationUnit[] = [];
  const cs = getComputedStyle(tableEl);
  const tableWidth = tableEl.offsetWidth;
  const borderCollapse = cs.borderCollapse;

  // 收集列宽（按 colgroup 或第一行计算）
  const colWidths: number[] = [];
  const firstRow = tableEl.querySelector('tr');
  if (firstRow) {
    for (const cell of Array.from(firstRow.cells)) {
      colWidths.push(cell.offsetWidth);
    }
  }

  /**
   * 将一个 tr 包装成独立的单 table，保持列宽和样式
   */
  const wrapRowAsTable = (tr: HTMLTableRowElement, isHeader: boolean): HTMLElement => {
    const wrapper = document.createElement('div');
    wrapper.style.width = `${tableWidth}px`;
    wrapper.style.margin = '0';
    wrapper.style.padding = '0';

    const table = document.createElement('table');
    table.style.cssText = `
      width: ${tableWidth}px;
      table-layout: fixed;
      border-collapse: ${borderCollapse};
      margin: 0;
      padding: 0;
      font-size: ${cs.fontSize};
      font-family: ${cs.fontFamily};
    `;

    // 复制 colgroup（如果有）
    const colgroup = tableEl.querySelector('colgroup');
    if (colgroup) {
      table.appendChild(colgroup.cloneNode(true));
    }

    const section = document.createElement(isHeader ? 'thead' : 'tbody');
    section.appendChild(tr.cloneNode(true));
    table.appendChild(section);
    wrapper.appendChild(table);

    return wrapper;
  };

  // 提取表头行
  const theadRows = tableEl.querySelectorAll('thead tr');
  for (const tr of Array.from(theadRows) as HTMLTableRowElement[]) {
    const wrapped = wrapRowAsTable(tr, true);
    units.push({
      element: wrapped,
      type: 'table-header',
      tableGroup: tableGroupId,
    });
  }

  // 提取正文行
  const tbodyRows = tableEl.querySelectorAll('tbody tr');
  for (const tr of Array.from(tbodyRows) as HTMLTableRowElement[]) {
    const wrapped = wrapRowAsTable(tr, false);
    units.push({
      element: wrapped,
      type: 'table-row',
      tableGroup: tableGroupId,
    });
  }

  // 如果没有 thead/tbody 结构，直接取所有 tr 作为 table-row
  if (units.length === 0) {
    const allRows = tableEl.querySelectorAll('tr');
    for (const tr of Array.from(allRows)) {
      const wrapped = wrapRowAsTable(tr, false);
      units.push({
        element: wrapped,
        type: 'table-row',
        tableGroup: tableGroupId,
      });
    }
  }

  return units;
};

/**
 * 从源节点中提取所有分页单元
 *
 * 规则：
 *   - 纯文本段落 → 拆成多行
 *   - 标题 h1~h6 → 整块
 *   - 图片 → 整块
 *   - 表格 → 按 tr 拆分，thead 标记为表头
 *   - hr → 整块
 *   - 其他块级元素 → 整块（保守策略）
 */
const extractPaginationUnits = (sourceNode: HTMLElement): PaginationUnit[] => {
  const units: PaginationUnit[] = [];
  let tableCounter = 0;

  const processNode = (node: Node): void => {
    // 只处理元素节点和非空文本节点
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node as Text).textContent;
      if (text && text.trim().length > 0) {
        // 独立的文本节点（少见），包成 span 作为一个单元
        const wrapper = document.createElement('div');
        wrapper.textContent = text;
        units.push({ element: wrapper, type: 'block' });
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName;

    // 跳过 style/script 等非渲染元素
    if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'TEMPLATE') return;

    // 表格 → 按行拆
    if (tag === 'TABLE') {
      tableCounter += 1;
      const tableUnits = extractTableUnits(el as HTMLTableElement, `table-${tableCounter}`);
      units.push(...tableUnits);
      return;
    }

    // 标题 → 整块
    if (/^H[1-6]$/.test(tag)) {
      units.push({ element: el.cloneNode(true) as HTMLElement, type: 'heading' });
      return;
    }

    // 图片和图形 → 整块
    if (tag === 'IMG' || tag === 'FIGURE' || tag === 'SVG' || tag === 'CANVAS') {
      units.push({ element: el.cloneNode(true) as HTMLElement, type: 'image' });
      return;
    }

    // 分隔线 → 整块
    if (tag === 'HR') {
      units.push({ element: el.cloneNode(true) as HTMLElement, type: 'hr' });
      return;
    }

    // 列表项 → 如果是纯文本就拆行，否则整块
    if (tag === 'LI') {
      if (isPureTextBlock(el)) {
        const lineEls = splitBlockIntoLines(el);
        for (const lineEl of lineEls) {
          units.push({ element: lineEl, type: 'line' });
        }
      } else {
        units.push({ element: el.cloneNode(true) as HTMLElement, type: 'block' });
      }
      return;
    }

    // 段落 / 引用 / 容器 div → 判断处理方式
    if (tag === 'P' || tag === 'BLOCKQUOTE' || tag === 'DIV' || tag === 'DD' || tag === 'DT' || tag === 'FIGCAPTION') {
      if (isPureTextBlock(el)) {
        const lineEls = splitBlockIntoLines(el);
        for (const lineEl of lineEls) {
          units.push({ element: lineEl, type: 'line' });
        }
      } else if (isContainerOnly(el)) {
        // 纯容器类 DIV（如 section-group、content-box 等只有布局作用）：
        // 递归处理子节点，让内容可以跨页
        for (const child of Array.from(el.childNodes)) {
          processNode(child);
        }
      } else {
        // 有自身内容和结构的复杂块（如签名栏、带特殊样式的卡片）：整块保留
        units.push({ element: el.cloneNode(true) as HTMLElement, type: 'block' });
      }
      return;
    }

    // 其他元素 → 整块作为一个单元（保守策略）
    units.push({ element: el.cloneNode(true) as HTMLElement, type: 'block' });
  };

  // 遍历源节点的所有直接子节点
  for (const child of Array.from(sourceNode.childNodes)) {
    processNode(child);
  }

  return units;
};

/**
 * 测量所有分页单元的实际渲染高度和位置
 *
 * 把所有单元按顺序放进一个测量容器，利用真实渲染获取：
 *   - offsetTop：单元顶部相对于容器的位置（含 margin collapsing）
 *   - offsetHeight：单元自身高度
 *
 * 这些值用于后续的分页计算。
 */
const measureUnits = (units: PaginationUnit[], contentWidth: number): MeasuredUnit[] => {
  if (units.length === 0) return [];

  const measureContainer = document.createElement('div');
  measureContainer.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: ${contentWidth}px;
    visibility: hidden;
    pointer-events: none;
    background: #fff;
  `;

  const elementRefs: HTMLElement[] = [];
  for (const unit of units) {
    measureContainer.appendChild(unit.element);
    elementRefs.push(unit.element);
  }
  document.body.appendChild(measureContainer);

  // 强制回流确保测量准确
  void measureContainer.offsetHeight;

  const measured: MeasuredUnit[] = [];
  for (let i = 0; i < units.length; i += 1) {
    const el = elementRefs[i];
    measured.push({
      ...units[i],
      top: el.offsetTop,
      height: el.offsetHeight,
    });
  }

  // 不要移除元素，它们会在后续构建页面时继续使用
  // 只把容器从 DOM 中移除，但元素节点仍然存活
  if (measureContainer.parentNode) {
    measureContainer.parentNode.removeChild(measureContainer);
  }

  return measured;
};

/**
 * 将测量后的单元分配到各页
 *
 * 算法：
 *   1. 所有单元在测量容器中依次渲染，记录每个单元的 offsetTop 和 offsetHeight
 *   2. 用相对位置计算「从当前页第一个单元的顶部到当前单元底部」的总高度
 *      —— 这样自动包含了单元间的 margin（包括 margin collapsing）
 *   3. 放不下当前单元时，翻到下一页
 *   4. 表格表头行（table-header）单独缓存，每页有表格内容时在开头重复
 *   5. 超高大单元（高度 > 整页）仍然独占一页（不裁切，交由图片导出时处理）
 */
const distributeUnitsToPages = (
  measuredUnits: MeasuredUnit[],
  contentHeight: number,
): MeasuredUnit[][] => {
  if (measuredUnits.length === 0) return [];

  // ---- 第一步：分离表头单元和非表头单元 ----
  // 表头单元不在主流程中遍历，而是在每页开头按需插入
  const headerCache = new Map<string, MeasuredUnit[]>();
  const mainUnits: MeasuredUnit[] = [];

  for (const unit of measuredUnits) {
    if (unit.type === 'table-header' && unit.tableGroup) {
      const existing = headerCache.get(unit.tableGroup) ?? [];
      existing.push(unit);
      headerCache.set(unit.tableGroup, existing);
    } else {
      mainUnits.push(unit);
    }
  }

  if (mainUnits.length === 0) return [];

  // ---- 预计算每个表格组的信息 ----
  interface TableGroupInfo {
    /** 表头单元列表 */
    headers: MeasuredUnit[];
    /** 表头整体高度（含表头内部间距） */
    headerBlockHeight: number;
    /** 表头底部与第一行顶部之间的间距（gap） */
    headerToRowGap: number;
    /** 该表格第一行在 mainUnits 中的索引 */
    firstRowIdx: number;
  }

  const tableGroupInfo = new Map<string, TableGroupInfo>();

  // 先扫描一遍，找出每个表格组的第一行索引
  for (let i = 0; i < mainUnits.length; i += 1) {
    const unit = mainUnits[i];
    if (unit.type === 'table-row' && unit.tableGroup) {
      const group = unit.tableGroup;
      if (!tableGroupInfo.has(group)) {
        const headers = headerCache.get(group) ?? [];
        let headerBlockHeight = 0;
        let headerToRowGap = 0;
        if (headers.length > 0) {
          const firstTop = headers[0].top;
          const lastBottom = headers[headers.length - 1].top + headers[headers.length - 1].height;
          headerBlockHeight = lastBottom - firstTop;
          // 表头底部到第一行顶部的间距
          headerToRowGap = unit.top - lastBottom;
          if (headerToRowGap < 0) headerToRowGap = 0;
        }
        tableGroupInfo.set(group, {
          headers,
          headerBlockHeight,
          headerToRowGap,
          firstRowIdx: i,
        });
      }
    }
  }

  const pages: MeasuredUnit[][] = [];
  let pageStartIdx = 0; // 当前页在 mainUnits 中的起始索引

  /**
   * 计算从 startIdx 到 endIdx（含）的内容在页面上的总占用高度。
   *
   * 分两种情况：
   *
   * 1. 页面开头不是表格行（普通内容页，或表格前有其他内容）：
   *    高度 = 末单元 bottom - 首单元 top
   *    （自动包含所有单元间的 margin 和间距）
   *
   * 2. 页面开头是表格行（表格续页）：
   *    高度 = 表头块高度 + 本页行的高度
   *    表头块高度 = 预先计算好的 headerBlockHeight
   *    本页行高度 = 末行 bottom - 首行 top
   *
   *    （为什么不能直接用「末行 bottom - 表头 top」？
   *     因为在测量容器中，表头后面跟着所有行，末行 bottom - 表头 top
   *     会包含前面所有行的高度，而不仅是本页的行。）
   */
  const calcPageContentHeight = (startIdx: number, endIdx: number): number => {
    if (startIdx > endIdx || startIdx < 0 || endIdx >= mainUnits.length) return 0;

    const firstUnit = mainUnits[startIdx];
    const lastUnit = mainUnits[endIdx];
    const lastBottom = lastUnit.top + lastUnit.height;

    if (firstUnit.type === 'table-row' && firstUnit.tableGroup) {
      // 表格续页：表头高度 + 表头与行间距 + 本页行高度
      const info = tableGroupInfo.get(firstUnit.tableGroup);
      const headerH = info?.headerBlockHeight ?? 0;
      const gap = info?.headerToRowGap ?? 0;
      const rowsH = lastBottom - firstUnit.top;
      return headerH + gap + rowsH;
    }

    // 普通情况：末单元 bottom - 首单元 top
    return lastBottom - firstUnit.top;
  };

  while (pageStartIdx < mainUnits.length) {
    // 二分查找当前页能放的最后一个单元索引
    let low = pageStartIdx;
    let high = mainUnits.length - 1;
    let pageEndIdx = pageStartIdx; // 至少放一个

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const h = calcPageContentHeight(pageStartIdx, mid);
      if (h <= contentHeight) {
        // 能放下，尝试放更多
        pageEndIdx = mid;
        low = mid + 1;
      } else {
        // 放不下，缩小范围
        high = mid - 1;
      }
    }

    // 保护：如果第一单元都放不下（超大图等），也强制放一页（不裁切）
    if (pageEndIdx < pageStartIdx) {
      pageEndIdx = pageStartIdx;
    }

    // ---- 构建当前页的单元列表 ----
    const pageUnits: MeasuredUnit[] = [];

    // 表格行 → 先加表头
    const firstUnitOnPage = mainUnits[pageStartIdx];
    if (firstUnitOnPage.type === 'table-row' && firstUnitOnPage.tableGroup) {
      const headers = headerCache.get(firstUnitOnPage.tableGroup) ?? [];
      pageUnits.push(...headers);
    }

    // 加主单元
    for (let i = pageStartIdx; i <= pageEndIdx; i += 1) {
      pageUnits.push(mainUnits[i]);
    }

    pages.push(pageUnits);
    pageStartIdx = pageEndIdx + 1;
  }

  // ---- 孤儿页修复：避免中间页或末页只有极少量内容（如单独一个二维码） ----
  // 如果某页内容总高度不足页面可用高度的 45%，且不是第一页，
  // 就从前一页末尾逐个挪单元过来，直到达到阈值或前一页只剩1个单元或溢出。
  // 从后往前扫描（末页优先保证足够内容）。
  const MIN_PAGE_RATIO = 0.45;
  for (let p = pages.length - 1; p >= 1; p -= 1) {
    const page = pages[p];
    if (page.length === 0) continue;
    const prevPage = pages[p - 1];
    if (prevPage.length <= 1) continue;

    let firstTop = page[0].top;
    let lastBottom = page[page.length - 1].top + page[page.length - 1].height;
    let pageContentH = lastBottom - firstTop;
    // 表格续页需加上表头高度
    if (page[0].type === 'table-row' && page[0].tableGroup) {
      const info = tableGroupInfo.get(page[0].tableGroup);
      if (info) {
        pageContentH = info.headerBlockHeight + info.headerToRowGap + pageContentH;
      }
    }

    // 从前一页末尾逐个挪单元，直到够高或不能再挪
    while (pageContentH < contentHeight * MIN_PAGE_RATIO && prevPage.length > 1) {
      const lastUnitOfPrev = prevPage[prevPage.length - 1];
      const newFirstTop = lastUnitOfPrev.top;
      const newHeight = lastBottom - newFirstTop;
      if (newHeight > contentHeight) break; // 挪过来会溢出，停止
      prevPage.pop();
      page.unshift(lastUnitOfPrev);
      firstTop = newFirstTop;
      pageContentH = lastBottom - firstTop;
      if (page[0].type === 'table-row' && page[0].tableGroup) {
        const info = tableGroupInfo.get(page[0].tableGroup);
        if (info) {
          pageContentH = info.headerBlockHeight + info.headerToRowGap + pageContentH;
        }
      }
    }
  }

  return pages;
};

/**
 * 根据一页的单元列表构建完整的 A4 页面 DOM
 */
const buildPage = (
  pageUnits: MeasuredUnit[],
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pageHeightPx: number,
): HTMLElement => {
  // 页面容器：A4 大小 + padding
  const page = document.createElement('div');
  page.style.cssText = [
    `width: ${PAGE_WIDTH_MM}mm`,
    `height: ${PAGE_HEIGHT_MM}mm`,
    'box-sizing: border-box',
    'background: #fff',
    'position: relative',
    'overflow: hidden',
    `padding-top: ${paddingTopPx}px`,
    `padding-bottom: ${paddingBottomPx}px`,
    `padding-left: ${paddingSidePx}px`,
    `padding-right: ${paddingSidePx}px`,
  ].join(';');

  // 内容区域
  const content = document.createElement('div');
  content.style.cssText = [
    'width: 100%',
    'background: #fff',
  ].join(';');

  for (const unit of pageUnits) {
    content.appendChild(unit.element.cloneNode(true));
  }

  page.appendChild(content);
  return page;
};

/**
 * 移除内容极少的空白尾页
 * 如果最后一页内容区高度 < 30px 或没有实质内容，就移除掉。
 * （内容区 = 去掉 padding 的实际内容高度）
 */
const removeNearEmptyLastPage = (pages: HTMLElement[]): HTMLElement[] => {
  if (pages.length <= 1) return pages;

  const lastPage = pages[pages.length - 1];
  const contentEl = lastPage.firstElementChild as HTMLElement | null;
  if (!contentEl) return pages;

  // 测量最后一页内容区的高度（去掉 padding）
  const measureContainer = document.createElement('div');
  measureContainer.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    visibility: hidden;
    pointer-events: none;
  `;
  // 只测量内容区域，不加 padding
  const contentClone = contentEl.cloneNode(true) as HTMLElement;
  measureContainer.appendChild(contentClone);
  document.body.appendChild(measureContainer);

  const contentHeight = contentClone.offsetHeight;

  if (measureContainer.parentNode) {
    measureContainer.parentNode.removeChild(measureContainer);
  }

  // 空白阈值：内容高度 < 30px 视为接近空白（可能只有 margin 或空行）
  if (contentHeight < 30) {
    return pages.slice(0, -1);
  }

  return pages;
};

/**
 * 按行分页方案（核心导出函数）
 *
 * 原理：
 *   将源内容拆成最小不可分割单元（文本行/标题/图片/表格行等），
 *   逐单元累积高度填页，单元间断页，绝不劈行劈字。
 *
 * @param sourceNode 源内容节点（已设置 A4 宽度和 padding，不会被修改）
 * @param paddingTopPx 页上边距（px）
 * @param paddingBottomPx 页下边距（px）
 * @param paddingSidePx 页左右边距（px）
 * @param pageHeightPx 页总高度（px）
 * @returns 分页后的 HTMLElement[]，每页一个独立 DOM
 */
const paginateByLines = (
  sourceNode: HTMLElement,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pageHeightPx: number,
): HTMLElement[] => {
  // 内容区可用高度
  const contentHeight = pageHeightPx - paddingTopPx - paddingBottomPx;
  const contentWidth = sourceNode.offsetWidth - paddingSidePx * 2;

  if (contentHeight <= 0 || contentWidth <= 0) {
    return [];
  }

  // ---- 快速路径：内容总高度 ≤ 1 页 或标记为单页表单时，整节点原样导出，不做行拆分 ----
  // 对于住院证、知情同意书等单页表单，拆分反而会破坏 flex/grid 布局。
  // data-single-page-cert: 单页表单标记，强制整节点导出不拆分（即使内容溢出也不分页）。
  // 内容超一页时使用 scale-to-fit 等比缩放适配到内容区，保证永远单页。
  const isSinglePageCert = sourceNode.querySelector('[data-single-page-cert="true"]')
    || sourceNode.hasAttribute('data-single-page-cert');
  const srcCs = getComputedStyle(sourceNode);
  const srcPadTop = parseFloat(srcCs.paddingTop);
  const srcPadBottom = parseFloat(srcCs.paddingBottom);
  const totalContentHeight = sourceNode.scrollHeight - srcPadTop - srcPadBottom;

  if (isSinglePageCert || totalContentHeight <= contentHeight + 1) {
    const page = document.createElement('div');
    page.style.cssText = [
      `width: ${PAGE_WIDTH_MM}mm`,
      `height: ${PAGE_HEIGHT_MM}mm`,
      'box-sizing: border-box',
      'background: #fff',
      'position: relative',
      'overflow: hidden',
      `padding: ${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`,
    ].join(';');

    // 内容包裹层：用于缩放（transform-origin 设为顶部居中）
    const scaleWrap = document.createElement('div');
    scaleWrap.style.cssText = [
      'width: 100%',
      'transform-origin: top center',
      'background: #fff',
    ].join(';');

    // 内容层：原样克隆源节点的子节点
    const contentLayer = document.createElement('div');
    contentLayer.style.cssText = [
      'width: 100%',
      'background: #fff',
    ].join(';');

    for (const child of Array.from(sourceNode.childNodes)) {
      contentLayer.appendChild(child.cloneNode(true));
    }

    scaleWrap.appendChild(contentLayer);
    page.appendChild(scaleWrap);

    // 计算内容实际高度，如果超过内容区可用高度则等比缩放
    // 先放到离屏容器测量实际高度
    const measureWrap = document.createElement('div');
    measureWrap.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: ${PAGE_WIDTH_MM}mm;
      visibility: hidden;
      pointer-events: none;
      background: #fff;
    `;
    const measureContent = contentLayer.cloneNode(true) as HTMLElement;
    measureWrap.appendChild(measureContent);
    document.body.appendChild(measureWrap);
    // 强制回流
    void measureContent.offsetHeight;

    const actualContentHeight = measureContent.offsetHeight;
    const availableHeight = page.offsetHeight
      - PAGE_PADDING_TOP_MM / PAGE_WIDTH_MM * page.offsetWidth
      - PAGE_PADDING_BOTTOM_MM / PAGE_WIDTH_MM * page.offsetWidth;

    if (actualContentHeight > availableHeight && availableHeight > 0) {
      const scale = availableHeight / actualContentHeight;
      scaleWrap.style.transform = `scale(${scale})`;
    }

    if (measureWrap.parentNode) {
      measureWrap.parentNode.removeChild(measureWrap);
    }

    return [page];
  }

  // Step 1: 从源节点提取所有分页单元（基于克隆，不修改源节点）
  const units = extractPaginationUnits(sourceNode);
  if (units.length === 0) {
    return [];
  }

  // Step 2: 测量每个单元的实际渲染高度
  const measured = measureUnits(units, contentWidth);
  if (measured.length === 0) {
    return [];
  }

  // Step 3: 分配到各页
  const pageUnitGroups = distributeUnitsToPages(measured, contentHeight);
  if (pageUnitGroups.length === 0) {
    return [];
  }

  // Step 4: 构建每页 DOM
  const pages: HTMLElement[] = [];
  for (const pageUnits of pageUnitGroups) {
    const page = buildPage(
      pageUnits,
      paddingTopPx,
      paddingBottomPx,
      paddingSidePx,
      pageHeightPx,
    );
    pages.push(page);
  }

  // Step 5: 移除空白尾页
  return removeNearEmptyLastPage(pages);
};

export async function exportA4PagedImages(
  node: HTMLElement,
  options: ExportA4ImageOptions = {},
): Promise<void> {
  const { fileName = '导出图片', onProgress } = options;

  const parentNode = node.parentNode;
  const nextSibling = node.nextSibling;
  const prevStyle = node.getAttribute('style') || '';

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;';
  const loadingText = document.createElement('div');
  loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:100000;';
  loadingText.textContent = '正在生成图片...';
  document.body.appendChild(overlay);
  document.body.appendChild(loadingText);

  const setProgress = (text: string): void => {
    loadingText.textContent = text;
    if (onProgress) onProgress(text);
  };

  const restore = (): void => {
    if (parentNode) {
      if (nextSibling) {
        parentNode.insertBefore(node, nextSibling);
      } else {
        parentNode.appendChild(node);
      }
    }
    if (prevStyle) {
      node.setAttribute('style', prevStyle);
    } else {
      node.removeAttribute('style');
    }
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
  };

  try {
    window.scrollTo(0, 0);
    overlay.appendChild(node);

    // 统一设置 A4 宽度 + 强制可见
    node.style.setProperty('display', 'block', 'important');
    node.style.setProperty('position', 'relative', 'important');
    node.style.setProperty('visibility', 'visible', 'important');
    node.style.setProperty('opacity', '1', 'important');
    node.style.setProperty('z-index', '1', 'important');
    node.style.setProperty('pointer-events', 'none', 'important');
    node.style.setProperty('clip-path', 'none', 'important');
    node.style.setProperty('transform', 'none', 'important');
    node.style.setProperty('filter', 'none', 'important');
    node.style.setProperty('height', 'auto', 'important');
    node.style.setProperty('overflow', 'visible', 'important');
    node.style.setProperty('background-color', '#ffffff', 'important');
    node.style.setProperty('box-sizing', 'border-box', 'important');
    node.style.setProperty('color', '#1a202c', 'important');
    node.style.setProperty('width', `${PAGE_WIDTH_MM}mm`, 'important');
    node.style.setProperty('margin', '0', 'important');
    node.style.setProperty('max-width', 'none', 'important');

    // 统一页边距
    // 对于带 data-no-export-padding 的节点（手术记录/住院证等），
    // 也使用统一的标准页边距，保证所有导出文档页边距一致。
    node.style.setProperty(
      'padding',
      `${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`,
      'important',
    );

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (fontErr: unknown) {
        logger.warn('等待字体加载失败', fontErr);
      }
    }

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => setTimeout(resolve, 200));

    if (!node.innerText || node.innerText.trim().length < 5) {
      logger.warn('导出图片前检测到内容为空，再等 300ms 重试');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    const width = node.offsetWidth;
    const height = node.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    setProgress('正在处理图片资源...');
    try {
      await preloadImagesToDataUrl(node);
    } catch (imgErr: unknown) {
      logger.warn('图片预加载部分失败，继续导出', imgErr);
    }

    const pixelRatio = 3;
    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio,
      useCORS: false,
      imageTimeout: 10000,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    // 读取实际的 padding 值（px）
    const cs = getComputedStyle(node);
    const paddingTopPx = parseFloat(cs.paddingTop);
    const paddingBottomPx = parseFloat(cs.paddingBottom);
    const paddingSidePx = parseFloat(cs.paddingLeft);

    // A4 比例下的总页高
    const pageHeightPx = width * (PAGE_HEIGHT_MM / PAGE_WIDTH_MM);

    setProgress('正在排版分页...');

    // 按行分页：将内容拆成最小不可分割单元（文本行/标题/表格行等），
    // 逐单元累积高度填页，单元间断页，绝不劈行劈字
    const pages = paginateByLines(
      node,
      paddingTopPx,
      paddingBottomPx,
      paddingSidePx,
      pageHeightPx,
    );

    if (pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    // 把所有页面放进离屏渲染容器（放在 overlay 内正常位置，确保 html-to-image 可正确渲染）
    const pageStage = document.createElement('div');
    pageStage.style.cssText = 'position:relative;width:auto;height:auto;display:flex;flex-direction:column;gap:20px;background:#fff;visibility:visible;opacity:1;padding:20px 0;';
    for (const page of pages) {
      page.style.height = `${PAGE_HEIGHT_MM}mm`;
      pageStage.appendChild(page);
    }
    overlay.appendChild(pageStage);

    // 分页后再把所有图片转成 data URL，彻底避免 html-to-image 的跨域问题
    for (const page of pages) {
      try {
        await preloadImagesToDataUrl(page);
      } catch (_e) { /* ignore */ }
    }

    // 等所有图片加载完成
    const stageImgs = pageStage.querySelectorAll('img');
    const imgLoadPromises: Promise<void>[] = [];
    stageImgs.forEach((img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 0) return;
      img.loading = 'eager';
      img.decoding = 'sync';
      imgLoadPromises.push(
        new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }),
      );
    });
    if (imgLoadPromises.length > 0) {
      try {
        await Promise.all(imgLoadPromises);
      } catch (_e) { /* ignore */ }
    }

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const totalPages = pages.length;

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在生成第 ${pageIdx + 1} / ${totalPages} 页...`);

      const pageDataUrl = await renderPageToPng(pages[pageIdx], pngOptions);

      const pageNum = pageIdx + 1;
      const pageFileName = totalPages > 1
        ? `${fileName}_第${pageNum}页.png`
        : `${fileName}.png`;
      downloadDataUrl(pageDataUrl, pageFileName);

      if (pageIdx < totalPages - 1) {
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
      }
    }

    setProgress('导出完成');
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } catch (err: unknown) {
    let msg: string;
    if (err instanceof Error) {
      msg = err.message;
    } else if (err instanceof Event) {
      msg = `图片/渲染事件错误: ${err.type}${err.target ? ' target=' + (err.target as HTMLElement).tagName : ''}`;
    } else {
      msg = String(err);
    }
    logger.error('导出图片失败', err);
    toast.error(`导出图片失败：${msg}`);
    throw err;
  } finally {
    restore();
  }
}

export function exportSelectorAsImage(
  selector: string,
  options: ExportA4ImageOptions = {},
): void {
  const node = document.querySelector<HTMLElement>(selector);
  if (!node) {
    logger.warn('导出图片：未找到元素', selector);
    return;
  }
  exportA4PagedImages(node, options).catch(() => {
    // 错误已在 exportA4PagedImages 内部 toast，这里只兜底
  });
}

export interface ExportHtmlA4ImageOptions extends ExportA4ImageOptions {
  /** 节点创建后、导出前的自定义转换钩子（如替换签名 src 为 dataURL） */
  onNodeReady?: (node: HTMLElement) => void | Promise<void>;
}

/**
 * 从 HTML 字符串导出 A4 分页图片。
 * 内部复用 exportA4PagedImages 的离屏舞台、分页、渲染逻辑，不自己造 left:-9999px 容器。
 * HTML 结构支持：<html><head><style>...</style></head><body>...</body></html>
 * 或只含 <style> + body 内容的片段。
 */
export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<void> {
  const { onNodeReady, ...restOptions } = options;

  // 提取 <style> 内容（支持多个 style 标签）
  const styleMatches = html.match(/<style[\s\S]*?>([\s\S]*?)<\/style>/gi);
  const styleContents: string[] = [];
  if (styleMatches) {
    for (const m of styleMatches) {
      const inner = m.replace(/<style[\s\S]*?>/i, '').replace(/<\/style>/i, '');
      styleContents.push(inner);
    }
  }

  // 提取 <body> innerHTML，没有 body 标签就拿全部内容
  let bodyContent = html;
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    bodyContent = bodyMatch[1];
  }

  // 创建内容容器
  const container = document.createElement('div');
  container.style.position = 'relative';
  container.style.width = '794px';
  container.style.minHeight = '1123px';
  container.style.background = '#ffffff';
  container.style.boxSizing = 'border-box';
  container.style.overflow = 'visible';

  // 注入 style
  for (const sc of styleContents) {
    const styleEl = document.createElement('style');
    styleEl.textContent = sc;
    container.appendChild(styleEl);
  }

  // 注入 body 内容
  const contentWrap = document.createElement('div');
  contentWrap.innerHTML = bodyContent;
  container.appendChild(contentWrap);

  // 自定义节点转换（如签名 dataURL 注入）
  if (onNodeReady) {
    await onNodeReady(container);
  }

  await exportA4PagedImages(container, restOptions);
}
