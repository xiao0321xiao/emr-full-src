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

/**
 * 视口裁剪分页方案：
 * - 把源节点内容克隆到一个 A4 宽度、高度自适应的长容器
 * - 计算总高度，按内容区高度计算页数
 * - 每页创建一个 A4 大小的视口容器（overflow: hidden），
 *   内部放完整内容的克隆，用 transform 偏移显示对应页内容
 *
 * 优点：不需要手动拆分内容单元，不会劈字，逻辑简单，所有模板通用
 */
/**
 * 视口裁剪分页方案
 *
 * 原理：
 * - 把源节点的内部内容（去掉自身 padding）克隆到每页的内容容器中
 * - 每页容器有 A4 页高 + padding，内容区用 overflow:hidden 裁剪
 * - 内容用 transform: translateY 向上偏移，显示当前页对应的内容区段
 * - 文本和元素都是完整 DOM 渲染，通过 overflow 裁剪，不会劈字
 *
 * @param sourceNode 源内容节点（已设置 A4 宽度和 padding）
 * @param paddingTopPx 页上边距（px）
 * @param paddingBottomPx 页下边距（px）
 * @param paddingSidePx 页左右边距（px）
 * @param pageHeightPx 页总高度（px）
 * @returns 分页后的 HTMLElement[]
 */
const paginateByViewport = (
  sourceNode: HTMLElement,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pageHeightPx: number,
): HTMLElement[] => {
  // 每页内容区可用高度
  const contentHeight = pageHeightPx - paddingTopPx - paddingBottomPx;

  // 源节点的内部内容总高度（scrollHeight 减去上下 padding）
  const cs = getComputedStyle(sourceNode);
  const srcPadTop = parseFloat(cs.paddingTop);
  const srcPadBottom = parseFloat(cs.paddingBottom);
  const totalContentHeight = sourceNode.scrollHeight - srcPadTop - srcPadBottom;

  if (totalContentHeight <= 0) {
    return [];
  }

  // 计算总页数（向上取整，至少 1 页）
  const totalPages = Math.max(1, Math.ceil(totalContentHeight / contentHeight));

  const pages: HTMLElement[] = [];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
    // 页面容器：A4 大小 + padding + overflow:hidden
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

    // 内容容器：相对定位 + 固定内容高度 + overflow:hidden
    const viewport = document.createElement('div');
    viewport.style.cssText = [
      'position: relative',
      'width: 100%',
      `height: ${contentHeight}px`,
      'overflow: hidden',
      'background: #fff',
    ].join(';');

    // 内容层：克隆源节点的内部内容，通过 transform 偏移显示对应页
    const contentLayer = document.createElement('div');
    contentLayer.style.cssText = [
      'position: absolute',
      'left: 0',
      'right: 0',
      'top: 0',
      'width: 100%',
      `transform: translateY(-${pageIdx * contentHeight}px)`,
      'background: #fff',
    ].join(';');

    // 把源节点的所有子节点（含 style 标签）复制到内容层
    for (const child of Array.from(sourceNode.childNodes)) {
      contentLayer.appendChild(child.cloneNode(true));
    }

    viewport.appendChild(contentLayer);
    page.appendChild(viewport);
    pages.push(page);
  }

  return pages;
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

    // 视口裁剪分页：把内容当成长页，每页用 overflow:hidden + transform 偏移
    const pages = paginateByViewport(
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
