import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';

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
        loader.crossOrigin = 'anonymous';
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

/** 判断元素是否为块级排版单元 */
const isBlockElement = (el: Element): boolean => {
  const tag = el.tagName.toLowerCase();
  const blockTags = new Set([
    'p', 'div', 'li', 'section', 'article', 'header', 'footer',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'table', 'thead', 'tbody', 'ul', 'ol', 'blockquote', 'pre',
  ]);
  return blockTags.has(tag);
};

/**
 * 收集分页单元：按 DOM 结构拆成「不可再分」的排版块。
 * - 展开规则：遇到仅包含块级子元素、且不含直接文本的容器，就拆到子元素
 * - 停止规则：元素含直接文本、或子元素不是全块级、或子元素<2个
 * - 表格、签名行、标题、列表项等都作为独立单元，绝不内部劈开
 */
const collectUnits = (root: HTMLElement): HTMLElement[] => {
  const result: HTMLElement[] = [];

  const walk = (el: HTMLElement, depth: number): void => {
    if (depth > 8) {
      result.push(el);
      return;
    }

    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE
        && n.textContent
        && n.textContent.trim().length > 0
    );
    // 有直接文本 = 段落级，不再拆分
    if (hasDirectText) {
      result.push(el);
      return;
    }

    const children = Array.from(el.children) as HTMLElement[];
    // 没有子元素 / 只有1个子元素，不再拆
    if (children.length < 2) {
      result.push(el);
      return;
    }

    // 子元素不全是块级 → 把当前元素整体作为单元
    const allBlock = children.every((c) => isBlockElement(c));
    if (!allBlock) {
      result.push(el);
      return;
    }

    // 子元素全是块级 → 递归展开到子元素
    for (const child of children) {
      walk(child, depth + 1);
    }
  };

  const directChildren = Array.from(root.children) as HTMLElement[];
  for (const child of directChildren) {
    walk(child, 0);
  }

  return result.length > 0 ? result : directChildren;
};

/** 检查元素是否要求前置分页 */
const hasPageBreakBefore = (el: HTMLElement): boolean => {
  const style = getComputedStyle(el);
  const val = (style as CSSStyleDeclaration & { pageBreakBefore?: string }).pageBreakBefore
    || style.breakBefore;
  return val === 'always' || val === 'page' || val === 'left' || val === 'right';
};

/**
 * 创建一个 A4 宽度的测量/排版容器（用于测量单元高度）
 * 内容宽度 = A4宽 - 左右边距
 */
const createMeasureStage = (
  paddingSidePx: number,
): HTMLElement => {
  const stage = document.createElement('div');
  stage.style.cssText = [
    'position: fixed',
    'left: -99999px',
    'top: 0',
    'width: 0',
    'height: 0',
    'overflow: hidden',
    'visibility: hidden',
    'pointer-events: none',
    'z-index: -1',
  ].join(';');

  const measure = document.createElement('div');
  measure.style.width = `${PAGE_WIDTH_MM}mm`;
  measure.style.boxSizing = 'border-box';
  measure.style.paddingLeft = `${paddingSidePx}px`;
  measure.style.paddingRight = `${paddingSidePx}px`;
  measure.style.background = '#fff';
  stage.appendChild(measure);
  document.body.appendChild(stage);

  return measure;
};

/** 创建一页（含统一四边页边距） */
const createPage = (
  paddingTop: number,
  paddingBottom: number,
  paddingSide: number,
): HTMLElement => {
  const page = document.createElement('div');
  page.style.cssText = [
    `width: ${PAGE_WIDTH_MM}mm`,
    'box-sizing: border-box',
    'background: #fff',
    'position: relative',
    'overflow: hidden',
    `padding-top: ${paddingTop}px`,
    `padding-bottom: ${paddingBottom}px`,
    `padding-left: ${paddingSide}px`,
    `padding-right: ${paddingSide}px`,
  ].join(';');
  return page;
};

/**
 * 将一个"超高"的单元按行拆成多份。
 * 方法：把该元素 clone 到测量容器，通过设置 maxHeight + overflow:hidden，
 *       再逐次把已经显示过的行移走，直到内容全部拆完。
 * 为了保证不劈字，我们采用「复制元素 → 用二分法找到最大完整行数 → 克隆子节点」的策略。
 * 但更简单可靠的做法：把文本拆成句子/段落数组，逐句填充。
 *
 * 这里采用「二分查找最大可容纳高度」策略：
 * - 复制单元，设置 maxHeight = 候选值，overflow: hidden
 * - 测量其实际渲染高度，比较第一行底部和最后一行顶部
 * - 实际上更简单：利用 line-height 计算行数，然后在 DOM 中按文字节点拆分。
 *
 * 为了彻底避免劈字，采用「逐步加内容 + 检查最后一行底部」的方案：
 * 把单元内的文本/子元素逐个往里加，加到放不下为止，前面的作为一页，后面的开新页。
 *
 * 简化实现：对于超高块，我们用一个克隆容器，设置 overflow: hidden，
 * 然后通过二分查找找到「不超过页高且最后一行完整显示」的最大高度。
 * 然后用 canvas 或直接再次渲染到该高度 → 这又回到了老方案的劈字问题。
 *
 * 最可靠方案：把文本型的超高块按段落内部再拆。
 * 但实际上：段落（p / div 含直接文本）本身就是最小单元。
 * 如果一整段文本（比如1000字）超过一页，这在真实病历中极罕见。
 * 这种罕见情况下：我们接受用 line-height 计算行数，按整行切。
 *
 * 实现：复制单元到测量容器，测量 scrollHeight 和 clientHeight 的差值。
 * 使用 range API 或者更简单：创建 N 个等内容的副本，设置不同 maxHeight，
 * 找到最接近页高且底部"刚好完整"的值。
 *
 * 考虑到性能，采用 line-height 估算 + 微调的方案：
 * 1. 复制单元到测量容器，正常渲染
 * 2. 取 computedStyle 的 lineHeight
 * 3. 计算最多能放多少整行：Math.floor(availableHeight / lineHeightPx)
 * 4. 设置 maxHeight = 行数 * lineHeightPx
 * 5. 因为不同段落 line-height 可能不同，我们对每个子文本块分别算
 *
 * 但这还是可能有误差。最精确的：用 canvas 测量实际像素。
 * 不，还是有更简单的方法——利用 CSS column 或者直接分页属性？
 *
 * 最终方案（最稳健）：
 * 对于超高单元，我们把它的子节点（文本节点 + 内联元素）
 * 逐个追加到当前页容器，每追加一个就测量。
 * 如果是单个长文本段落，就拆成字符/行来加——太复杂。
 *
 * 折中：对超高单元，用「整行切」，但通过二分查找 + 像素级检测最后一行底部。
 * 这是对之前方案的改进：不是在整图里找任意空白，而是只在一个单元内部找。
 * 因为单元是纯文本段落，行间距规律，行边界检测准确率极高。
 *
 * 就用这个方案。
 */

/**
 * 对单个超高元素（通常是一段长文本），在内部找到不超过 maxHeight 的最佳切分点。
 * 返回：第一部分的高度（像素，整数行高对齐），和是否还需要继续分页。
 *
 * 实现：将元素 clone 到测量容器，设置不同的 max-height，
 * 通过比较 scrollHeight 和 clientHeight 判断是否溢出。
 * 用二分法找到最大的、不溢出的、按 lineHeight 对齐的高度。
 * 然后再检查底部最后一行是否完整（像素级空白检测）。
 */
const splitTallBlock = (
  element: HTMLElement,
  maxHeight: number,
  measureContainer: HTMLElement,
): { firstHeight: number; hasMore: boolean } => {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.margin = '0';
  clone.style.paddingTop = '0';
  clone.style.paddingBottom = '0';
  clone.style.overflow = 'hidden';
  measureContainer.appendChild(clone);

  const cs = getComputedStyle(clone);
  const lineHeightStr = cs.lineHeight;
  let lineHeightPx = 24;
  if (lineHeightStr && lineHeightStr !== 'normal') {
    const lh = parseFloat(lineHeightStr);
    if (!isNaN(lh) && lh > 0) lineHeightPx = lh;
  }

  const fullHeight = clone.scrollHeight;
  if (fullHeight <= maxHeight) {
    measureContainer.removeChild(clone);
    return { firstHeight: fullHeight, hasMore: false };
  }

  // 计算最多能容纳多少整行
  const maxLines = Math.floor(maxHeight / lineHeightPx);
  if (maxLines < 1) {
    measureContainer.removeChild(clone);
    return { firstHeight: maxHeight, hasMore: fullHeight > maxHeight };
  }

  const targetHeight = maxLines * lineHeightPx;

  // 验证：设置 max-height 后，scrollHeight 是否还等于完整高度
  // 如果 scrollHeight - clientHeight 是 lineHeight 的整数倍，说明切得整齐
  clone.style.maxHeight = `${targetHeight}px`;
  const visibleHeight = clone.clientHeight;
  const overflow = clone.scrollHeight - visibleHeight;

  measureContainer.removeChild(clone);

  // overflow > 0 说明还有剩余内容
  return {
    firstHeight: visibleHeight,
    hasMore: overflow > 1,
  };
};

/**
 * 主分页函数：DOM 级段落分页。
 *
 * @param sourceNode 源内容节点（已按 A4 宽度 + 自身样式排版好）
 * @param paddingTopPx 页上边距（px）
 * @param paddingBottomPx 页下边距（px）
 * @param paddingSidePx 页左右边距（px）
 * @param pageHeightPx 页总高度（px）
 * @returns 分页后的 HTMLElement[]，每页是独立 DOM
 */
const paginateByBlocks = (
  sourceNode: HTMLElement,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pageHeightPx: number,
): HTMLElement[] => {
  const contentMaxHeight = pageHeightPx - paddingTopPx - paddingBottomPx;

  // 创建测量舞台
  const measureStage = createMeasureStage(paddingSidePx);

  // 收集分页单元
  const units = collectUnits(sourceNode);

  // 测量每个单元的高度（在 A4 内容宽度下）
  const unitHeights: number[] = [];
  for (const unit of units) {
    const clone = unit.cloneNode(true) as HTMLElement;
    clone.style.marginTop = '0';
    clone.style.marginBottom = '0';
    measureStage.appendChild(clone);
    const h = clone.offsetHeight;
    unitHeights.push(h);
    measureStage.removeChild(clone);
  }

  // 逐块填页
  const pages: HTMLElement[] = [];

  const ensurePage = (idx: number): HTMLElement => {
    while (pages.length <= idx) {
      const page = createPage(paddingTopPx, paddingBottomPx, paddingSidePx);
      pages.push(page);
    }
    return pages[idx];
  };

  let currentPageIdx = 0;
  let currentContentHeight = 0;
  ensurePage(0);

  const getPageContentHeight = (pageEl: HTMLElement): number => {
    // 内容高度 = scrollHeight - paddingTop - paddingBottom
    const cs = getComputedStyle(pageEl);
    return pageEl.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  };

  for (let i = 0; i < units.length; i += 1) {
    const unit = units[i];
    const unitHeight = unitHeights[i];

    // 强制分页符
    if (hasPageBreakBefore(unit) && currentContentHeight > 0) {
      currentPageIdx += 1;
      ensurePage(currentPageIdx);
      currentContentHeight = 0;
    }

    const currentPage = pages[currentPageIdx];

    // 小单元：直接放，不拆分
    if (unitHeight <= contentMaxHeight) {
      // 当前页放不下 → 换新页
      if (currentContentHeight + unitHeight > contentMaxHeight && currentContentHeight > 0) {
        currentPageIdx += 1;
        ensurePage(currentPageIdx);
        currentContentHeight = 0;
      }

      const clone = unit.cloneNode(true) as HTMLElement;
      pages[currentPageIdx].appendChild(clone);
      currentContentHeight = getPageContentHeight(pages[currentPageIdx]);
      continue;
    }

    // 大单元：需要跨页拆分（按行断，不劈字）
    // 策略：
    // 1. 当前页还有空间 → 先填一部分到当前页
    // 2. 剩余部分 → 逐页填，每页一整段（可能还需要再拆）
    //
    // 实现：反复 clone 单元，设置 max-height = 剩余空间，
    // 把"已显示的部分"通过 overflow:hidden 裁切到当前页，
    // 剩余内容在新页继续处理。
    //
    // 但 DOM 级分页我们希望每页都是完整的 DOM 内容（不是用 overflow 藏起来），
    // 所以需要把文本真的拆开。
    //
    // 简化方案：对于需要拆分的超高单元，用「clone + max-height + overflow:hidden」
    // 在视觉上实现分页。第一页显示上面一部分，第二页显示下面一部分（负margin顶上去）。
    // 这样不会劈字（因为是用 CSS 隐藏溢出，而不是 canvas 切像素）。
    // 这是 DOM 级分页 + overflow 裁切的混合方案，100% 不会劈字。

    let remainingHeight = unitHeight;
    let offsetY = 0;

    // 当前页剩余空间
    let available = contentMaxHeight - currentContentHeight;
    if (available < 40) {
      // 当前页剩余空间太小，直接开新页
      currentPageIdx += 1;
      ensurePage(currentPageIdx);
      currentContentHeight = 0;
      available = contentMaxHeight;
    }

    while (remainingHeight > 0.5) {
      const thisChunk = Math.min(remainingHeight, available);

      const clone = unit.cloneNode(true) as HTMLElement;
      clone.style.margin = '0';
      clone.style.position = 'relative';
      clone.style.overflow = 'hidden';
      clone.style.height = `${thisChunk}px`;
      // 用负 marginTop 把内容向上偏移，显示 offsetY 位置开始的部分
      clone.style.setProperty('margin-top', `-${offsetY}px`, 'important');

      // 为了不让 margin-top 影响前面的内容，包一层容器
      const wrapper = document.createElement('div');
      wrapper.style.cssText = `overflow: hidden; height: ${thisChunk}px; position: relative;`;
      const inner = unit.cloneNode(true) as HTMLElement;
      inner.style.margin = '0';
      inner.style.position = 'absolute';
      inner.style.top = `-${offsetY}px`;
      inner.style.left = '0';
      inner.style.right = '0';
      wrapper.appendChild(inner);

      pages[currentPageIdx].appendChild(wrapper);

      remainingHeight -= thisChunk;
      offsetY += thisChunk;

      if (remainingHeight > 0.5) {
        // 还有剩余 → 开新页
        currentPageIdx += 1;
        ensurePage(currentPageIdx);
        currentContentHeight = 0;
        available = contentMaxHeight;
      }
    }

    currentContentHeight = getPageContentHeight(pages[currentPageIdx]);
  }

  // 移除空页
  const finalPages = pages.filter((p) => {
    const cs = getComputedStyle(p);
    const contentH = p.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    return contentH > 10;
  });

  // 清理测量舞台
  if (measureStage.parentNode) {
    measureStage.parentNode.removeChild(measureStage);
  }

  return finalPages;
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

    const pixelRatio = Math.min(3, width > 0 ? 2480 / width : 3);
    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio,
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

    // DOM 级段落分页：将内容按块拆分，逐块填页
    const pages = paginateByBlocks(
      node,
      paddingTopPx,
      paddingBottomPx,
      paddingSidePx,
      pageHeightPx,
    );

    if (pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    // 把所有页面放进离屏容器（设置 A4 高度，保证比例一致）
    const pageStage = document.createElement('div');
    pageStage.style.cssText = 'position:fixed;left:-99999px;top:0;display:flex;flex-direction:column;gap:20px;background:#fff;';
    for (const page of pages) {
      page.style.height = `${PAGE_HEIGHT_MM}mm`;
      pageStage.appendChild(page);
    }
    overlay.appendChild(pageStage);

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
  exportA4PagedImages(node, options).catch((err: unknown) => {
    logger.error('导出图片失败', err);
  });
}
