import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_MM = 20;

const PIXEL_RATIO = 2;

export const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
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
    width?: number;
    height?: number;
    style?: Record<string, string>;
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
 * 将每页 PNG 做水平居中处理：
 * 内容从 x=0 开始，画布宽=内容宽，外层容器水平居中。
 * 做法：在每一页 PNG 左右两侧补等宽白底，使最终图片宽度 = A4 页宽，
 * 内容水平居中于 A4 画布中。
 */
const centerPngHorizontally = async (
  dataUrl: string,
  contentWidthPx: number,
  pageWidthPx: number,
  pixelRatio: number,
): Promise<string> => {
  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const contentW = contentWidthPx * pixelRatio;
      const pageW = pageWidthPx * pixelRatio;
      const pageH = img.naturalHeight;

      if (contentW >= pageW) {
        resolve(dataUrl);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = pageW;
      canvas.height = pageH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageW, pageH);

      const offsetX = (pageW - contentW) / 2;
      ctx.drawImage(img, offsetX, 0);

      try {
        const result = canvas.toDataURL('image/png');
        resolve(result);
      } catch (err: unknown) {
        reject(err);
      }
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
};

export function walkAndInlineStyles(root: HTMLElement): void {
  if (!root) return;
  const walk = (el: Element): void => {
    if (!(el instanceof HTMLElement)) return;
    const computed = window.getComputedStyle(el);
    let inline = '';
    const props = [
      'font-size', 'font-weight', 'font-family', 'line-height',
      'color', 'background-color', 'text-align',
      'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'border-width', 'border-style', 'border-color', 'border-radius',
      'width', 'height',
    ];
    for (const p of props) {
      const v = computed.getPropertyValue(p);
      if (v) inline += `${p}:${v};`;
    }
    if (inline) el.setAttribute('style', inline + el.getAttribute('style') || '');
    for (let i = 0; i < el.children.length; i++) {
      walk(el.children[i]);
    }
  };
  for (let i = 0; i < root.children.length; i++) {
    walk(root.children[i]);
  }
}

export function resetScroll(): void {
  const all = document.querySelectorAll('*');
  all.forEach((el: Element) => {
    if (el instanceof HTMLElement && el.scrollTop !== 0) {
      el.scrollTop = 0;
    }
    if (el instanceof HTMLElement && el.scrollLeft !== 0) {
      el.scrollLeft = 0;
    }
  });
}

export async function waitForLayoutStable(): Promise<void> {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => setTimeout(resolve, 200));
}

/**
 * 视口裁剪分页方案：
 * - 把源节点内容克隆到一个 A4 宽度、高度自适应的长容器
 * - 计算总高度，按内容区高度计算页数
 * - 每页创建一个 A4 大小的视口容器（overflow: hidden），
 *   内部放完整内容的克隆，用 transform 偏移显示对应页内容
 *
 * 优点：不需要手动拆分内容单元，不会劈字，逻辑简单，所有模板通用
 */
const paginateByViewport = (
  sourceNode: HTMLElement,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pageHeightPx: number,
): HTMLElement[] => {
  const contentHeight = pageHeightPx - paddingTopPx - paddingBottomPx;

  const cs = getComputedStyle(sourceNode);
  const srcPadTop = parseFloat(cs.paddingTop);
  const srcPadBottom = parseFloat(cs.paddingBottom);
  const totalContentHeight = sourceNode.scrollHeight - srcPadTop - srcPadBottom;

  if (totalContentHeight <= 0) {
    return [];
  }

  const totalPages = Math.max(1, Math.ceil(totalContentHeight / contentHeight));

  const pages: HTMLElement[] = [];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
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

    const viewport = document.createElement('div');
    viewport.style.cssText = [
      'position: relative',
      'width: 100%',
      `height: ${contentHeight}px`,
      'overflow: hidden',
      'background: #fff',
    ].join(';');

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
    node.style.setProperty('margin', '0 auto', 'important');
    node.style.setProperty('max-width', 'none', 'important');

    node.style.setProperty(
      'padding',
      `${PAGE_PADDING_MM}mm`,
      'important',
    );

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (fontErr: unknown) {
        logger.warn('等待字体加载失败', fontErr);
      }
    }

    resetScroll();
    await waitForLayoutStable();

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

    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    const cs = getComputedStyle(node);
    const paddingTopPx = parseFloat(cs.paddingTop);
    const paddingBottomPx = parseFloat(cs.paddingBottom);
    const paddingSidePx = parseFloat(cs.paddingLeft);

    const pageHeightPx = width * (PAGE_HEIGHT_MM / PAGE_WIDTH_MM);

    setProgress('正在排版分页...');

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

    const pageStage = document.createElement('div');
    pageStage.style.cssText = 'position:fixed;left:-99999px;top:0;display:flex;flex-direction:column;gap:20px;background:#fff;';
    for (const page of pages) {
      page.style.height = `${PAGE_HEIGHT_MM}mm`;
      pageStage.appendChild(page);
    }
    overlay.appendChild(pageStage);

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const totalPages = pages.length;
    const contentWidthPx = width - paddingSidePx * 2;

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在生成第 ${pageIdx + 1} / ${totalPages} 页...`);

      let pageDataUrl = await renderPageToPng(pages[pageIdx], pngOptions);

      pageDataUrl = await centerPngHorizontally(
        pageDataUrl,
        contentWidthPx,
        width,
        PIXEL_RATIO,
      );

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
    toast.success('导出图片成功');
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } catch (err: unknown) {
    logger.error('导出图片失败', err);
    const msg = err instanceof Error ? err.message : '未知错误';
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
    // 错误已在 exportA4PagedImages 内部 toast
  });
}

export interface ExportHtmlA4ImageOptions extends ExportA4ImageOptions {
  styleText?: string;
  onNodeReady?: (node: HTMLElement) => void | Promise<void>;
}

/**
 * 从 HTML 字符串导出 A4 分页图片。
 * 把 HTML 渲染到离屏容器，再走 exportA4PagedImages 的视口裁剪分页。
 */
export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<void> {
  const { fileName = '导出图片', styleText, onProgress, onNodeReady } = options;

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

  const cleanup = (): void => {
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
  };

  try {
    const container = document.createElement('div');
    container.style.cssText = [
      `width: ${PAGE_WIDTH_MM}mm`,
      'box-sizing: border-box',
      'background: #fff',
      'margin: 0 auto',
      `padding: ${PAGE_PADDING_MM}mm`,
      'color: #1a202c',
      'font-size: 14px',
      'line-height: 1.6',
    ].join(';');

    if (styleText) {
      const styleEl = document.createElement('style');
      styleEl.textContent = styleText;
      container.appendChild(styleEl);
    }

    const body = document.createElement('div');
    body.innerHTML = html;
    container.appendChild(body);

    overlay.appendChild(container);

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (_e) { /* noop */ }
    }

    walkAndInlineStyles(container);

    if (onNodeReady) {
      const maybePromise = onNodeReady(container);
      if (maybePromise && typeof maybePromise.then === 'function') {
        await maybePromise;
      }
    }

    try {
      await preloadImagesToDataUrl(container);
    } catch (_e) { /* noop */ }

    resetScroll();
    await waitForLayoutStable();

    if (!container.innerText || container.innerText.trim().length < 5) {
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    const width = container.offsetWidth;
    const height = container.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    setProgress('正在处理图片资源...');

    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: () => {},
    };

    const cs = getComputedStyle(container);
    const paddingTopPx = parseFloat(cs.paddingTop);
    const paddingBottomPx = parseFloat(cs.paddingBottom);
    const paddingSidePx = parseFloat(cs.paddingLeft);

    const pageHeightPx = width * (PAGE_HEIGHT_MM / PAGE_WIDTH_MM);

    setProgress('正在排版分页...');

    const pages = paginateByViewport(
      container,
      paddingTopPx,
      paddingBottomPx,
      paddingSidePx,
      pageHeightPx,
    );

    if (pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    const pageStage = document.createElement('div');
    pageStage.style.cssText = 'position:fixed;left:-99999px;top:0;display:flex;flex-direction:column;gap:20px;background:#fff;';
    for (const page of pages) {
      page.style.height = `${PAGE_HEIGHT_MM}mm`;
      pageStage.appendChild(page);
    }
    overlay.appendChild(pageStage);

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const totalPages = pages.length;
    const contentWidthPx = width - paddingSidePx * 2;

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在生成第 ${pageIdx + 1} / ${totalPages} 页...`);

      let pageDataUrl = await renderPageToPng(pages[pageIdx], pngOptions);

      pageDataUrl = await centerPngHorizontally(
        pageDataUrl,
        contentWidthPx,
        width,
        PIXEL_RATIO,
      );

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
    toast.success('导出图片成功');
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } catch (err: unknown) {
    logger.error('导出图片失败', err);
    const msg = err instanceof Error ? err.message : '未知错误';
    toast.error(`导出图片失败：${msg}`);
    throw err;
  } finally {
    cleanup();
  }
}
