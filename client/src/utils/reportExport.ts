import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';
import { logger } from '@lark-apaas/client-toolkit/logger';

/**
 * 生成报告编号：6位随机字母数字串 + 年月日时分秒
 * 格式示例：A3X9K2-20261020143025
 */
export function generateReportNo(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const now = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  const timePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${randomPart}-${timePart}`;
}

/**
 * 打印前清理水印/签名的DOM处理（@beforeprint触发，比CSS更彻底）
 */
function cleanupDomForPrint(): void {
  try {
    const allEls = document.querySelectorAll('body *');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i] as HTMLElement;
      el.style.backgroundImage = 'none';
    }
    const wmSelectors = [
      '[class*="watermark"]', '[class*="Watermark"]', '[class*="WATERMARK"]',
      '[class*="badge"]', '[class*="Badge"]',
      '[class*="ai-generated"]', '[class*="aiGenerated"]',
      '[class*="AiGenerated"]', '[class*="AIGenerated"]',
      '[class*="doubao"]', '[class*="Doubao"]',
      '[data-watermark]', '[data-badge]', '[data-ai-badge]', '[data-doubao]',
      '[style*="position: fixed"]',
    ].join(',');
    const wmNodes: HTMLElement[] = [];
    const wmList = document.querySelectorAll(wmSelectors);
    for (let i = 0; i < wmList.length; i++) {
      wmNodes.push(wmList[i] as HTMLElement);
    }
    const allTextNodes = document.querySelectorAll('body *');
    for (let i = 0; i < allTextNodes.length; i++) {
      const tel = allTextNodes[i] as HTMLElement;
      if (tel.children && tel.children.length > 0) continue;
      const txt = (tel.textContent || '').trim();
      if (!txt) continue;
      if (/豆包|AI生成|豆AI|doubao/i.test(txt)) {
        wmNodes.push(tel);
      }
    }
    for (let i = 0; i < wmNodes.length; i++) {
      const w = wmNodes[i];
      (w as any)._printOrigDisplay = w.style.display;
      (w as any)._printOrigVisibility = w.style.visibility;
      (w as any)._printOrigOpacity = w.style.opacity;
      w.style.display = 'none';
      w.style.visibility = 'hidden';
      w.style.opacity = '0';
    }
  } catch {
    // 清理失败不阻塞打印
  }
}

/**
 * 打印后恢复DOM
 */
function restoreDomAfterPrint(): void {
  try {
    const allEls = document.querySelectorAll<HTMLElement>('body *');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i] as any;
      if (el._printOrigDisplay !== undefined) {
        el.style.display = el._printOrigDisplay;
        delete el._printOrigDisplay;
      }
      if (el._printOrigVisibility !== undefined) {
        el.style.visibility = el._printOrigVisibility;
        delete el._printOrigVisibility;
      }
      if (el._printOrigOpacity !== undefined) {
        el.style.opacity = el._printOrigOpacity;
        delete el._printOrigOpacity;
      }
    }
  } catch {
    // 忽略恢复失败
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', cleanupDomForPrint);
  window.addEventListener('afterprint', restoreDomAfterPrint);
}

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateShort = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

const getFileName = (scale: ScaleConfig, record: GetAssessmentResponse, ext: string): string => {
  const name = record.isAnonymous ? '匿名' : record.userName;
  const safeScaleName = scale.name.replace(/[（）()]/g, '').replace(/\s+/g, '');
  return `${safeScaleName}_${name}_${formatDateShort(record.createdAt)}.${ext}`;
};

const recalcFactorScores = (scale: ScaleConfig, record: GetAssessmentResponse): Record<string, number> => {
  if (!record.answers || record.answers.length === 0) return record.factorScores ?? {};
  try {
    return calculateScore(scale, record.answers, record.gender).factorScores ?? {};
  } catch {
    return record.factorScores ?? {};
  }
};

/**
 * 打印前用JS物理切片：克隆DOM →,&nbsp;测量高度 → 插入分页符
 * 支持两种容器：#report-content（单量表）和 .task-report-body（综合报告）\n */
function jsPaginationPrint(): void {
  const PAGE_HEIGHT = 940; // A4可用高度 px @96dpi
  const CONTAINER_WIDTH = '794px'; // A4内宽

  // 找到要打印的主容器
  const sourceEl = document.querySelector<HTMLElement>('.task-report-body') ||
                   document.querySelector<HTMLElement>('#report-content');
  if (!sourceEl) {
    window.print();
    return;
  }

  // 1. 建立离屏测量容器
  const measureBox = document.createElement('div');
  measureBox.id = 'print-measure-viewport';
  measureBox.style.position = 'absolute';
  measureBox.style.left = '-10000px';
  measureBox.style.top = '0';
  measureBox.style.width = CONTAINER_WIDTH;
  measureBox.style.background = '#fff';
  measureBox.style.zIndex = '-9999';
  measureBox.style.pointerEvents = 'none';

  const clone = sourceEl.cloneNode(true) as HTMLElement;
  clone.id = 'print-ready-clone';
  clone.classList.add('print-ready-clone');
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.border = 'none';
  clone.style.width = '100%';
  clone.style.maxWidth = '100%';
  clone.style.fontFamily = '"SimSun", "宋体", serif';
  clone.style.fontSize = '12pt';
  clone.style.lineHeight = '1.6';
  clone.style.color = '#1a1a1a';
  clone.style.background = '#fff';
  measureBox.appendChild(clone);
  document.body.appendChild(measureBox);

  // 2. 按文本"乐可"搜节点，替换成横线（最彻底的方式）
  const replaceLeKe = (root: HTMLElement): void => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const targets: Text[] = [];
    let node: Node | null = walker.nextNode();
    while (node) {
      if (node.nodeValue && node.nodeValue.includes('乐可')) {
        targets.push(node as Text);
      }
      node = walker.nextNode();
    }
    targets.forEach((textNode) => {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.style.width = '140px';
      span.style.borderBottom = '1px solid #333';
      span.style.verticalAlign = 'middle';
      span.style.marginLeft = '8px';
      span.innerHTML = '&nbsp;';
      textNode.parentNode?.replaceChild(span, textNode);
    });
    // 双重保险：行级 .signature-name 元素也替换
    root.querySelectorAll('.signature-name').forEach((el) => {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.style.width = '140px';
      span.style.borderBottom = '1px solid #333';
      span.style.verticalAlign = 'middle';
      span.style.marginLeft = '8px';
      span.innerHTML = '&nbsp;';
      el.parentNode?.replaceChild(span, el);
    });
    // 保留 .signature-line（屏幕版已经显示的横线不动）
  };
  replaceLeKe(clone);

  // 3. 物理切片分页
  const paginate = (root: HTMLElement): void => {
    // 全量reset所有分页属性
    const allEls = root.querySelectorAll('*');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i] as HTMLElement;
      el.style.pageBreakBefore = 'auto';
      el.style.pageBreakAfter = 'auto';
      el.style.pageBreakInside = 'auto';
      el.style.breakBefore = 'auto';
      el.style.breakAfter = 'auto';
      el.style.breakInside = 'auto';
    }

    // 获取所有顶级子元素
    const children = Array.from(root.children) as HTMLElement[];
       let accumulated = 0;
    let pageIdx = 0;
    let pageHeight = PAGE_HEIGHT;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const h = child.offsetHeight || 0;
      if (h === 0) continue;

      // 检查：这个元素本身是否超一页
      if (h > pageHeight) {
        // 超高大元素：内部按表格行或子项切
        if (accumulated > 0) {
          physicallyInsertPageBreak(child, 'before');
          accumulated = 0;
          pageIdx++;
        }
        // 内部切片：找大表
        const tables = child.querySelectorAll('table');
        let sliced = false;
        tables.forEach((table) => {
          const tbody = table.querySelector('tbody');
          if (!tbody) return;
          const rows = Array.from(tbody.children) as HTMLTableRowElement[];
          if (rows.length  < 5) return;

          let rowAccum = accumulated;
          for (let ri = 0; ri < rows.length; ri++) {
            const row = rows[ri];
            const rh = row.offsetHeight || 24;
            if (rowAccum + rh > pageHeight && rowAccum > 50) {
              row.style.pageBreakBefore = 'always';
              row.style.breakBefore = 'page';
              rowAccum = 0;
              sliced = true;
              pageIdx++;
            }
            rowAccum += rh;
          }
          accumulated = rowAccum;
        });

        if (!sliced) {
          // 没切到表：按整高跨多页估算剩余位置
          const overflow = h - (pageHeight - accumulated);
          const pagesSpanned = Math.ceil(overflow / pageHeight);
          accumulated = pageHeight - (overflow - pagesSpanned * pageHeight);
          accumulated = Math.max(0, Math.min(pageHeight, accumulated));
          pageIdx += pagesSpanned;
        }
      } else if (accumulated + h <= pageHeight) {
        // 能放下
        accumulated += h + 4; // 元素间距
      } else {
        // 放不下 → 当前元素前加分页
        physicallyInsertPageBreak(child, 'before');
        accumulated = h + 4;
        pageIdx++;
      }
    }
  };

  // 分页插入辅助
  const physicallyInsertPageBreak = (el: Element, pos: 'before' | 'after'): void => {
    const pb = document.createElement('div');
    pb.style.pageBreakBefore = 'always';
    pb.style.breakBefore = 'page';
    pb.style.height = '0';
    pb.style.lineHeight = '0';
    pb.style.fontSize = '0';
    pb.style.pageBreakAfter = 'auto';
    pb.style.breakAfter = 'auto';
    if (pos === 'before') {
      el.parentNode?.insertBefore(pb, el);
    } else {
      el.parentNode?.insertBefore(pb, el.nextSibling);
    }
  };

  // 4. 等回流后执行分页 → 打印 → 清理
  const afterMeasure = (): void => {
    try {
      paginate(clone);
    } catch (e) {
      logger.error('打印分页失败', e);
    }

    document.body.classList.add('single-print-active');

    const doPrint = (): void => {
      window.print();
    };
    setTimeout(doPrint, 60);
  };

  // 打印后清理
  const cleanup = (): void => {
    document.body.classList.remove('single-print-active');
    const box = document.getElementById('print-measure-viewport');
    if (box) box.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);

  // 触发测量
  requestAnimationFrame(afterMeasure);
}

/**
 * 打印报告
 */
export function printReport(): void {
  jsPaginationPrint();
}

/**
 * 将克隆节点中的所有 canvas 替换为 dataURL 图片
 * 保证 html-to-image 能正确捕获 ECharts 等 canvas 渲染的图表
 */
function replaceCanvasWithImages(
  cloned: HTMLElement,
  sourceEl: HTMLElement,
): Array<Promise<void>> {
  const promises: Array<Promise<void>> = [];
  const cloneCanvases = cloned.querySelectorAll('canvas');
  const origCanvases = sourceEl.querySelectorAll('canvas');

  for (let i = 0; i < cloneCanvases.length; i++) {
    const cloneCvs = cloneCanvases[i] as HTMLCanvasElement;
    const origCvs = origCanvases[i] as HTMLCanvasElement | undefined;
    const parent = cloneCvs.parentNode;
    if (!parent) continue;

      try {
        const cloneWidth = cloneCvs.clientWidth || cloneCvs.offsetWidth || 0;
        const cloneHeight = cloneCvs.clientHeight || cloneCvs.offsetHeight || 0;

        let dataUrl: string | null = null;
        let naturalW = 0;
        let naturalH = 0;

        if (origCvs) {
          try {
            dataUrl = origCvs.toDataURL('image/png');
            naturalW = origCvs.width;
            naturalH = origCvs.height;
          } catch {
            dataUrl = null;
          }
        }

        if (!dataUrl || dataUrl === 'data:,' || naturalW === 0 || naturalH === 0) continue;

      const origCssW = origCvs?.clientWidth || origCvs?.offsetWidth || cloneWidth;
      const origCssH = origCvs?.clientHeight || origCvs?.offsetHeight || cloneHeight;

      const targetW = cloneWidth > 0 ? cloneWidth : origCssW;
      const targetH = cloneHeight > 0 ? cloneHeight : origCssH;

      if (targetW <= 0 || targetH <= 0) continue;

      const img = document.createElement('img');
      img.src = dataUrl;
      img.alt = '';
      img.style.width = `${targetW}px`;
      img.style.height = `${targetH}px`;
      img.style.display = 'block';
      img.style.maxWidth = 'none';
      img.style.maxHeight = 'none';
      img.style.verticalAlign = 'top';
      img.style.objectFit = 'fill';

      promises.push(
        new Promise<void>((resolve: () => void) => {
          if (img.complete) {
            resolve();
          } else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        })
      );

      parent.replaceChild(img, cloneCvs);
    } catch {
      // 单张 canvas 转换失败不阻塞导出
    }
  }

  return promises;
}

/**
 * 导出综合任务报告图片（5量表综合报告）
 * 使用离屏克隆容器，完全不影响页面布局，无闪烁
 * 导出宽度固定 794px（A4 标准宽度），高度自适应
 * @param el 报告DOM元素引用
 * @param fileName 下载文件名
 */
export async function exportTaskReportImage(
  el: HTMLElement,
  fileName: string,
): Promise<void> {
  let offscreenContainer: HTMLDivElement | null = null;
  try {
    if ('fonts' in document && typeof (document as any).fonts?.ready === 'object') {
      try {
        await (document as any).fonts.ready;
      } catch {
        // 忽略字体加载失败
      }
    }

    offscreenContainer = document.createElement('div');
    offscreenContainer.style.position = 'fixed';
    offscreenContainer.style.left = '-9999px';
    offscreenContainer.style.top = '0';
    offscreenContainer.style.width = '794px';
    offscreenContainer.style.height = 'auto';
    offscreenContainer.style.opacity = '0';
    offscreenContainer.style.pointerEvents = 'none';
    offscreenContainer.style.zIndex = '-9999';
    offscreenContainer.style.overflow = 'visible';
    offscreenContainer.style.background = 'transparent';
    document.body.appendChild(offscreenContainer);

    const cloned = el.cloneNode(true) as HTMLElement;
    cloned.classList.add('for-export');
    cloned.style.width = '794px';
    cloned.style.maxWidth = '794px';
    cloned.style.minWidth = '794px';
    cloned.style.margin = '0';
    cloned.style.padding = '48px 56px';
    cloned.style.boxSizing = 'border-box';
    cloned.style.position = 'relative';
    cloned.style.left = 'auto';
    cloned.style.right = 'auto';
    cloned.style.transform = 'none';
    cloned.style.boxShadow = 'none';
    cloned.style.background = '#ffffff';
    cloned.style.display = 'block';
    cloned.style.float = 'none';
    cloned.style.clear = 'both';
    offscreenContainer.appendChild(cloned);

    // ===== 导出图片时的DOM多重保险处理 =====
    // 1. 签名区：彻底隐藏名字（多重样式覆盖内联style），显示空白横线
    const sigNames = cloned.querySelectorAll('.signature-name');
    for (let i = 0; i < sigNames.length; i++) {
      const el2 = sigNames[i] as HTMLElement;
      el2.style.display = 'none !important';
      el2.style.fontSize = '0';
      el2.style.color = 'transparent';
      el2.style.width = '0';
      el2.style.height = '0';
      el2.style.overflow = 'hidden';
      el2.style.visibility = 'hidden';
      el2.style.opacity = '0';
      el2.textContent = '';
    }
     const sigLines = cloned.querySelectorAll('.signature-line');
     for (let i = 0; i < sigLines.length; i++) {
       const el2 = sigLines[i] as HTMLElement;
       el2.style.display = 'inline-block';
       el2.style.width = '150px';
       el2.style.borderBottom = '1px solid #333';
       el2.style.height = '1em';
       el2.style.verticalAlign = 'middle';
     }
     // 1b. 终极保险：按文本内容"乐可"搜索任何文本节点，直接替换为横线span
     // 不管class是什么、藏在哪，只要文本里有"乐可"就处理
     const walker1 = document.createTreeWalker(cloned, NodeFilter.SHOW_TEXT);
     const textTargets: Text[] = [];
     let tn: Node | null = walker1.nextNode();
     while (tn) {
       if (tn.nodeValue && tn.nodeValue.includes('乐可')) {
         textTargets.push(tn as Text);
       }
       tn = walker1.nextNode();
     }
     textTargets.forEach((textNode) => {
       const span = document.createElement('span');
       span.style.display = 'inline-block';
       span.style.width = '140px';
       span.style.borderBottom = '1px solid #333';
       span.style.verticalAlign = 'middle';
       span.style.marginLeft = '8px';
       span.style.color = 'transparent';
       span.style.fontSize = '0';
       span.textContent = '_';
       textNode.parentNode?.replaceChild(span, textNode);
     });
     // 2. 水印/角标防御1：按类名/属性查找并彻底移除
    const watermarkSelectors = [
      '[class*="watermark"]', '[class*="Watermark"]', '[class*="WATERMARK"]',
      '[class*="badge"]', '[class*="Badge"]',
      '[class*="ai-generated"]', '[class*="aiGenerated"]',
      '[class*="AiGenerated"]', '[class*="AIGenerated"]',
      '[class*="doubao"]', '[class*="Doubao"]',
      '[data-watermark]', '[data-badge]', '[data-ai-badge]', '[data-doubao]',
      '[style*="fixed"]', '[style*="position: fixed"]',
    ].join(',');
    const wmEls = cloned.querySelectorAll(watermarkSelectors);
    for (let i = 0; i < wmEls.length; i++) {
      (wmEls[i] as HTMLElement).remove();
    }
    // 3. 水印防御2：文本内容扫描——含"豆包""AI生成"字样的节点直接移除
    const allTextEls = cloned.querySelectorAll('*');
    for (let i = 0; i < allTextEls.length; i++) {
      const tel = allTextEls[i] as HTMLElement;
      if (tel.children && tel.children.length > 0) continue;
      const txt = (tel.textContent || '').trim();
      if (!txt) continue;
      if (/豆包|AI生成|豆AI|doubao/i.test(txt)) {
        tel.remove();
      }
    }
    // 4. 水印防御3：清空所有背景图
    const allBgEls = cloned.querySelectorAll('*');
    for (let i = 0; i < allBgEls.length; i++) {
      (allBgEls[i] as HTMLElement).style.backgroundImage = 'none';
    }

    const imgPromises = replaceCanvasWithImages(cloned, el);
    if (imgPromises.length > 0) {
      try {
        await Promise.all(imgPromises);
      } catch {
        // 忽略图片加载失败
      }
    }

    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });

    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(cloned, {
      pixelRatio: 1,
      cacheBust: true,
      backgroundColor: '#ffffff',
      quality: 0.95,
    });

    if (!dataUrl || dataUrl === 'data:,') {
      throw new Error('图片生成失败，画布为空，请稍后重试');
    }

    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    link.click();
  } catch (err: unknown) {
    logger.error('综合报告导出图片失败', err);
    throw err;
  } finally {
    if (offscreenContainer && offscreenContainer.parentNode) {
      offscreenContainer.parentNode.removeChild(offscreenContainer);
    }
  }
}

/**
 * 导出图片（使用 html-to-image，基于浏览器原生渲染，对齐更准确）
 * 使用离屏克隆容器，完全不影响页面布局，无闪烁
 * 导出宽度固定 794px（A4 标准宽度），高度自适应
 */
export async function exportImage(
  scale: ScaleConfig,
  record: GetAssessmentResponse
): Promise<void> {
  const element = document.getElementById('report-content');
  if (!element) {
    throw new Error('未找到报告内容元素，请刷新页面后重试');
  }

  let offscreenContainer: HTMLDivElement | null = null;

  try {
    if ('fonts' in document && typeof (document as any).fonts?.ready === 'object') {
      try {
        await (document as any).fonts.ready;
      } catch {
        // 字体 ready 失败不阻塞导出
      }
    }

    offscreenContainer = document.createElement('div');
    offscreenContainer.style.position = 'fixed';
    offscreenContainer.style.left = '-9999px';
    offscreenContainer.style.top = '0';
    offscreenContainer.style.width = '794px';
    offscreenContainer.style.height = 'auto';
    offscreenContainer.style.opacity = '0';
    offscreenContainer.style.pointerEvents = 'none';
    offscreenContainer.style.zIndex = '-9999';
    offscreenContainer.style.overflow = 'visible';
    offscreenContainer.style.background = 'transparent';
    document.body.appendChild(offscreenContainer);

    const cloned = element.cloneNode(true) as HTMLElement;
    cloned.classList.add('for-export');
    cloned.style.position = 'relative';
    cloned.style.width = '794px';
    cloned.style.height = 'auto';
    cloned.style.maxWidth = '794px';
    cloned.style.minWidth = '794px';
    cloned.style.maxHeight = 'none';
    cloned.style.overflow = 'visible';
    cloned.style.transform = 'none';
    cloned.style.boxShadow = 'none';
    cloned.style.margin = '0';
    cloned.style.left = 'auto';
    cloned.style.right = 'auto';
    cloned.style.boxSizing = 'border-box';
    cloned.style.background = '#ffffff';
    cloned.style.display = 'block';
    cloned.style.float = 'none';
    cloned.style.clear = 'both';
    offscreenContainer.appendChild(cloned);

    const printHidden = cloned.getElementsByClassName('print:hidden');
    for (let i = 0; i < printHidden.length; i++) {
      (printHidden[i] as HTMLElement).style.display = 'none';
    }

    // ===== 导出图片时的DOM多重保险处理 =====
    // 1. 签名区：彻底隐藏名字（多重样式覆盖内联style），显示空白横线
    const sigNames = cloned.querySelectorAll('.signature-name');
    for (let i = 0; i < sigNames.length; i++) {
      const el2 = sigNames[i] as HTMLElement;
      el2.style.display = 'none';
      el2.style.fontSize = '0';
      el2.style.color = 'transparent';
      el2.style.width = '0';
      el2.style.height = '0';
      el2.style.overflow = 'hidden';
      el2.style.visibility = 'hidden';
      el2.style.opacity = '0';
      el2.textContent = '';
    }
    const sigLines = cloned.querySelectorAll('.signature-line');
    for (let i = 0; i < sigLines.length; i++) {
      const el2 = sigLines[i] as HTMLElement;
      el2.style.display = 'inline-block';
      el2.style.width = '150px';
      el2.style.borderBottom = '1px solid #333';
      el2.style.height = '1em';
      el2.style.verticalAlign = 'middle';
    }
    // 2. 水印防御1：按类名/属性查找并彻底移除
    const watermarkSelectors = [
      '[class*="watermark"]', '[class*="Watermark"]', '[class*="WATERMARK"]',
      '[class*="badge"]', '[class*="Badge"]',
      '[class*="ai-generated"]', '[class*="aiGenerated"]',
      '[class*="AiGenerated"]', '[class*="AIGenerated"]',
      '[class*="doubao"]', '[class*="Doubao"]',
      '[data-watermark]', '[data-badge]', '[data-ai-badge]', '[data-doubao]',
    ].join(',');
    const wmEls = cloned.querySelectorAll(watermarkSelectors);
    for (let i = 0; i < wmEls.length; i++) {
      (wmEls[i] as HTMLElement).remove();
    }
    // 3. 水印防御2：文本内容扫描——含"豆包""AI生成"字样的叶子节点直接移除
    const allTextEls2 = cloned.querySelectorAll('*');
    for (let i = 0; i < allTextEls2.length; i++) {
      const tel = allTextEls2[i] as HTMLElement;
      if (tel.children && tel.children.length > 0) continue;
      const txt = (tel.textContent || '').trim();
      if (!txt) continue;
      if (/豆包|AI生成|豆AI|doubao/i.test(txt)) {
        tel.remove();
      }
    }
    // 4. 水印防御3：清空所有背景图
    const allBgEls = cloned.querySelectorAll('*');
    for (let i = 0; i < allBgEls.length; i++) {
      (allBgEls[i] as HTMLElement).style.backgroundImage = 'none';
    }

    const imgPromises = replaceCanvasWithImages(cloned, element);
    if (imgPromises.length > 0) {
      try {
        await Promise.all(imgPromises);
      } catch {
        // 忽略图片加载失败
      }
    }

    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });

    const fullHeight = Math.ceil(cloned.offsetHeight || cloned.scrollHeight || 1000);
    if (fullHeight <= 0) {
      throw new Error('报告内容尺寸异常，无法导出图片');
    }

    const maxCanvasHeight = getMaxCanvasHeight();
    if (fullHeight > maxCanvasHeight) {
      throw new Error(
        `报告过长（约 ${fullHeight}px），超出浏览器图片导出限制。建议使用「打印」功能保存为 PDF。`
      );
    }

    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(cloned, {
      pixelRatio: 1,
      cacheBust: true,
      backgroundColor: '#ffffff',
      quality: 0.95,
    });

    if (!dataUrl || dataUrl === 'data:,') {
      throw new Error('图片生成失败，画布为空，请稍后重试');
    }

    const link = document.createElement('a');
    link.download = getFileName(scale, record, 'png');
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '导出图片失败，请稍后重试';
    throw new Error(msg);
  } finally {
    if (offscreenContainer && offscreenContainer.parentNode) {
      offscreenContainer.parentNode.removeChild(offscreenContainer);
    }
  }
}

/**
 * 检测浏览器支持的最大 canvas 高度
 * 一般桌面浏览器为 16384px，移动端可能为 8192px 或更低
 */
function getMaxCanvasHeight(): number {
  // 常见值：桌面 Chrome/Firefox/Safari 约 16384，iOS Safari 约 8192
  // 保守估计：用 16384 作为默认上限
  const testCanvas = document.createElement('canvas');
  const ctx = testCanvas.getContext('2d');
  if (!ctx) return 16384;

  // 二分检测太耗时，直接按常见设备给一个保守值
  // 移动端（包括平板）按 8192 估算
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  return isMobile ? 8192 : 16384;
}

/**
 * 导出 Word 文档（动态加载 docx + file-saver）
 */
export async function exportWord(
  scale: ScaleConfig,
  record: GetAssessmentResponse
): Promise<void> {
  const factorScores = recalcFactorScores(scale, record);
  const docx = await loadDocx();
  const fileSaver = await loadFileSaver();

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    AlignmentType,
    BorderStyle,
    HeadingLevel,
    VerticalAlign,
  } = docx;

  const isScl90 = scale.specialReport === 'scl90';
  const children: any[] = [];

  // 标题
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: scale.name,
          bold: true,
          size: 36,
          font: '宋体',
        }),
      ],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      border: {
        bottom: { color: '1a4d8c', space: 10, style: BorderStyle.SINGLE, size: 12 },
      },
      children: [
        new TextRun({
          text: '测 评 报 告',
          bold: true,
          size: 28,
          color: '1a4d8c',
          font: '宋体',
        }),
      ],
    })
  );

  // 基本信息
  children.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({ text: '姓名：', bold: true, size: 24, font: '宋体' }),
        new TextRun({
          text: record.isAnonymous ? '匿名' : record.userName,
          size: 24,
          font: '宋体',
        }),
        new TextRun({ text: '    性别：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: record.gender || '-', size: 24, font: '宋体' }),
        new TextRun({ text: '    年龄：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: `${record.age || '-'}岁`, size: 24, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400 },
      children: [
        new TextRun({ text: '测评日期：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: formatDate(record.createdAt), size: 24, font: '宋体' }),
      ],
    })
  );

  // 诊断提示
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '诊断结果', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({ text: '总分：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: String(record.totalScore), bold: true, size: 28, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({ text: '结果等级：', bold: true, size: 24, font: '宋体' }),
        new TextRun({
          text: record.resultLevel,
          bold: true,
          size: 26,
          font: '宋体',
          color: 'c53030',
        }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400 },
      children: [
        new TextRun({ text: '诊断说明：', size: 24, font: '宋体' }),
        new TextRun({ text: record.resultDiagnosis, size: 24, font: '宋体' }),
      ],
    })
  );

  // 维度分析
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '维度分析', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );

  if (isScl90 && scale.factors) {
    const factorEntries = Object.entries(scale.factors);
    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子名称', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子分', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '均分', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '参考常模', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '结果解释', true),
      ],
    });
    const bodyRows = factorEntries.map(([name, factor]: [string, ScaleFactor]) => {
      const rawScore = factorScores[name] ?? 0;
      const count = factor.count || 1;
      const avgScore = rawScore / count;
      const isPositive = avgScore >= 2;
      return new TableRow({
        children: [
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, name),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, rawScore.toFixed(1)),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, avgScore.toFixed(2)),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, factor.normText || (factor.norm ?? '').toString()),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
            isPositive ? '筛查阳性' : '正常范围',
            false,
            isPositive ? 'c53030' : '2f855a'
          ),
        ],
      });
    });
    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...bodyRows],
    });
    children.push(table);

    // SCL-90 统计指标
    const answers = record.answers;
    let positiveItems = 0;
    let positiveSymptomSum = 0;
    for (const score of answers) {
      if (score >= 1) {
        positiveItems += 1;
        positiveSymptomSum += score;
      }
    }
    const totalAvg = answers.length > 0 ? record.totalScore / answers.length : 0;
    const positiveAvg = positiveItems > 0 ? positiveSymptomSum / positiveItems : 0;

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({ text: `总分：${record.totalScore}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `总均分：${totalAvg.toFixed(2)}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `阳性项目数：${positiveItems}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `阳性症状均分：${positiveAvg.toFixed(2)}`, size: 24, font: '宋体' }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 400 },
        children: [
          new TextRun({
            text: '注：因子分 ≥ 2 分提示可能存在该因子相关症状，筛查阳性。',
            size: 20,
            color: '718096',
            font: '宋体',
          }),
        ],
      })
    );
  } else if (scale.factors && Object.keys(scale.factors).length > 0) {
    const factorEntries = Object.entries(scale.factors);
    const hasAvg = factorEntries.some(([, f]) => f.count);
    const hasNorm = factorEntries.some(([, f]) => f.normText);

    const headerCells: any[] = [
      makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子名称', true),
      makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '原始分', true),
    ];
    if (hasAvg) headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '均分', true));
    if (hasNorm) headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '参考常模', true));
    headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '结果解释', true));

    const headerRow = new TableRow({ tableHeader: true, children: headerCells });

    const bodyRows = factorEntries.map(([name, factor]: [string, ScaleFactor]) => {
      const rawScore = factorScores[name] ?? 0;
      const avgScore = factor.count ? rawScore / factor.count : null;
      let interpretation = '正常范围';
      let color = '2f855a';
      if (factor.norm !== undefined) {
        const val = avgScore ?? rawScore;
        if (val > factor.norm * 1.5) {
          interpretation = '显著高于常模';
          color = 'c53030';
        } else if (val > factor.norm) {
          interpretation = '高于常模';
          color = 'dd6b20';
        } else {
          interpretation = '正常范围';
          color = '2f855a';
        }
      }
      const cells: any[] = [
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, name),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, String(rawScore)),
      ];
      if (hasAvg) {
        cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
          avgScore !== null ? avgScore.toFixed(2) : '-'
        ));
      }
      if (hasNorm) {
        cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
          factor.normText || '-'
        ));
      }
      cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
        factor.norm !== undefined ? interpretation : (factor.desc || '-'),
        false,
        color
      ));
      return new TableRow({ children: cells });
    });

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...bodyRows],
    });
    children.push(table);
    children.push(new Paragraph({ spacing: { after: 400 }, children: [] }));
  }

  // 专业建议
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '专业建议', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400, line: 360 },
      children: [new TextRun({ text: record.resultSuggestion, size: 24, font: '宋体' })],
    })
  );

  // 可靠性评估
  if (record.reliability) {
    const rel = record.reliability;
    const relText = rel.level === 'high' ? '高' : rel.level === 'medium' ? '中' : '低';
    const avgTimeSec = (rel.avgTimePerQuestion / 1000).toFixed(1);
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        children: [
          new TextRun({
            text: '作答可靠性评估',
            bold: true,
            size: 28,
            font: '宋体',
            color: '1a4d8c',
          }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({ text: '可靠性等级：', bold: true, size: 24, font: '宋体' }),
          new TextRun({ text: relText, bold: true, size: 24, font: '宋体', color: '2f855a' }),
          new TextRun({ text: '    平均答题时间：', bold: true, size: 24, font: '宋体' }),
          new TextRun({ text: `${avgTimeSec} 秒/题`, size: 24, font: '宋体' }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 400, line: 360 },
        children: [new TextRun({ text: rel.details, size: 24, font: '宋体' })],
      })
    );
  }

  // 签名
  children.push(
    new Paragraph({
      spacing: { before: 600, after: 100 },
      alignment: AlignmentType.RIGHT,
      border: { top: { color: 'cccccc', space: 10, style: BorderStyle.SINGLE, size: 6 } },
      children: [
        new TextRun({ text: '心理咨询师：乐可', size: 24, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: '评定者：乐可', size: 24, font: '宋体' }),
      ],
    })
  );

  // 备注
  if (scale.remark) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: scale.remark,
            size: 20,
            color: '718096',
            font: '宋体',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  fileSaver.saveAs(blob, getFileName(scale, record, 'docx'));
}

function makeWordCell(
  TableCell: any,
  Paragraph: any,
  TextRun: any,
  AlignmentType: any,
  BorderStyle: any,
  VerticalAlign: any,
  text: string,
  isHeader = false,
  color = '1a202c'
): any {
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text,
            bold: isHeader,
            color: isHeader ? 'ffffff' : color,
            size: isHeader ? 22 : 22,
            font: '宋体',
          }),
        ],
      }),
    ],
    shading: isHeader ? { fill: '1a4d8c' } : undefined,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      left: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      right: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
    },
  });
}

let docxCache: any = null;

async function loadDocx(): Promise<any> {
  if (docxCache) return docxCache;
  try {
    const mod = await import(/* @vite-ignore */ 'docx');
    docxCache = mod;
    return docxCache;
  } catch {
    throw new Error('docx 库未安装，无法导出 Word');
  }
}

let fileSaverCache: any = null;

async function loadFileSaver(): Promise<any> {
  if (fileSaverCache) return fileSaverCache;
  try {
    const mod = await import(/* @vite-ignore */ 'file-saver');
    fileSaverCache = mod;
    return fileSaverCache;
  } catch {
    // CDN fallback
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js';
      script.onload = () => {
        fileSaverCache = { saveAs: (window as any).saveAs };
        resolve(fileSaverCache);
      };
      script.onerror = () => reject(new Error('file-saver 加载失败'));
      document.head.appendChild(script);
    });
  }
}
