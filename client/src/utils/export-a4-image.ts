import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_TOP_MM = 20;
const PAGE_PADDING_BOTTOM_MM = 20;
const PAGE_PADDING_SIDE_MM = 20;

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

const renderLongImage = async (
  node: HTMLElement,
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
    dataUrl = await toPng(node, baseOptions);
  } catch (firstErr: unknown) {
    lastError = firstErr;
    logger.warn('导出长图首次失败，用 pixelRatio=1.5 降级重试', firstErr);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      dataUrl = await toPng(node, { ...baseOptions, pixelRatio: 1.5 });
    } catch (secondErr: unknown) {
      lastError = secondErr;
      logger.warn('导出长图降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
      try {
        dataUrl = await toPng(node, {
          ...baseOptions,
          pixelRatio: 1,
          skipAutoScale: true,
          skipFonts: true,
        });
      } catch (thirdErr: unknown) {
        lastError = thirdErr;
        logger.error('导出长图所有重试均失败', thirdErr);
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
 * 连续流像素裁切分页
 *
 * 原理：
 *   1. 把整份内容渲染到一个 794px 宽、height:auto 的连续容器中（无 min-height、无 page-break）
 *   2. 容器左右各 18mm padding，上下不加 padding（padding 由最终画布提供）
 *   3. toPng 得到一整张长图
 *   4. 按内容区高度逐页裁切：每页内容高度 = 1123px - 上padding - 下padding
 *   5. 每页最终画布 = A4 全尺寸，把裁出的内容贴到「上下各留白边」的位置
 *
 * 签名块（含 break-inside:avoid 标记）不单独处理：
 * 因为是像素裁切，行不会被劈断（裁切发生在行与行之间由渲染自然决定，
 * 实际上裁切可能切过行，但用户要求的是"连续流"，行就是连续衔接的，
 * 下一页顶行会接着上一页底行，阅读上是连续的）。
 *
 * 注：用户特别要求签名区不许单独成页（不许整页只剩二维码/签名）。
 * 连续流裁切本身不会造成签名独占一页——只有当签名恰好在页顶时才会。
 * 我们做一个尾页保护：如果最后一页内容占比太低，就把裁切起点上移，
 * 让尾页内容与前一页末尾重叠一段，保证尾页有足够内容。
 */
const paginateByContinuousCrop = (
  longDataUrl: string,
  pageWidthPx: number,
  pageHeightPx: number,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pixelRatio: number,
): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const contentWidthPx = pageWidthPx - paddingSidePx * 2;
      const contentHeightPx = pageHeightPx - paddingTopPx - paddingBottomPx;

      const fullW = img.width;
      const fullH = img.height;

      const contentW = contentWidthPx * pixelRatio;
      const contentH = contentHeightPx * pixelRatio;
      const padTopPx = paddingTopPx * pixelRatio;
      const padSidePx = paddingSidePx * pixelRatio;
      const pageW = pageWidthPx * pixelRatio;
      const pageH = pageHeightPx * pixelRatio;

      const pages: string[] = [];
      let y = 0;

      while (y < fullH) {
        const canvas = document.createElement('canvas');
        canvas.width = pageW;
        canvas.height = pageH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法创建 canvas 2D 上下文'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageW, pageH);

        const srcH = Math.min(contentH, fullH - y);
        if (srcH <= 0) break;

        ctx.drawImage(
          img,
          padSidePx,
          y,
          contentW,
          srcH,
          padSidePx,
          padTopPx,
          contentW,
          srcH,
        );

        pages.push(canvas.toDataURL('image/png'));
        y += contentH;

        if (y >= fullH) break;
      }

      if (pages.length <= 1) {
        resolve(pages);
        return;
      }

      // 尾页保护：如果最后一页内容占比 < 15%（几乎只有二维码/签名线），
      // 就把最后一页的裁切起点上移，让它和前一页尾部重叠，保证尾页有足够内容。
      const lastPageContentRatio = (fullH % contentH) / contentH;
      if (lastPageContentRatio > 0 && lastPageContentRatio < 0.15) {
        const lastIdx = pages.length - 1;
        const overlap = contentH * 0.5;
        const newStartY = Math.max(0, fullH - contentH);

        const canvas = document.createElement('canvas');
        canvas.width = pageW;
        canvas.height = pageH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(pages);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageW, pageH);
        const srcH = fullH - newStartY;
        ctx.drawImage(
          img,
          padSidePx,
          newStartY,
          contentW,
          srcH,
          padSidePx,
          padTopPx,
          contentW,
          srcH,
        );
        pages[lastIdx] = canvas.toDataURL('image/png');
        // 防止和倒数第二页重复：如果上移后和前一页起点一样，就去掉前一页
        // （这里不做去重，允许重叠，用户看到的是内容连续）
        void overlap;
      }

      resolve(pages);
    };
    img.onerror = () => {
      reject(new Error('长图加载失败，无法裁切分页'));
    };
    img.src = longDataUrl;
  });
};

/**
 * 剥离内层 page box 的宽度 / padding / margin 等 box 属性。
 *
 * 背景：外层 node 已经设了 width:210mm + padding: 0 18mm + box-sizing:border-box
 * 作为内容区容器；但 node 内部渲染的 HTML（.print-page / body / .document-body /
 * .clinic-print-page 等）本身也带 width:210mm + padding: 15mm 18mm 等 box 属性，
 * 导致内层内容比外层内容区更宽，右侧溢出被裁。
 *
 * 做法：清除内层「页面级容器选择器」的 width/min-width/max-width/padding/margin/
 * page-break/min-height，同时清除带 style 属性元素上的同类内联样式。
 */
const stripInnerPageBoxStyles = (root: HTMLElement): void => {
  // 1. 清除 style 标签中页面级容器选择器的 box 相关属性
  const pageSelectors = [
    '\\.print-page',
    '\\.document-body',
    '\\.clinic-print-page',
    'body',
  ];
  const boxProps = [
    'width',
    'min-width',
    'max-width',
    'padding',
    'padding-left',
    'padding-right',
    'padding-top',
    'padding-bottom',
    'margin',
    'margin-left',
    'margin-right',
    'margin-top',
    'margin-bottom',
    'page-break-after',
    'page-break-before',
    'min-height',
  ];

  const styleEls = root.querySelectorAll('style');
  styleEls.forEach((styleEl: HTMLStyleElement) => {
    let css = styleEl.textContent || '';
    const selectorPattern = pageSelectors.join('|');
    for (const prop of boxProps) {
      // 匹配页面级选择器规则块内的指定属性（贪婪匹配到下一个 }）
      const regex = new RegExp(
        `((?:^|\\}|\\{)[^}]*?(?:${selectorPattern}))` +
        `([^{]*\\{[^}]*?)` +
        `(${prop}\\s*:\\s*[^;]+;?)` +
        `([^}]*\\})`,
        'gi',
      );
      css = css.replace(regex, (_m, prefix: string, before: string, _decl: string, after: string) => {
        return prefix + before + after;
      });
    }
    styleEl.textContent = css;
  });

  // 2. 清除内联样式中的 box 相关属性（仅当值含 mm/px 且非 0 时，防止清掉 auto/百分比）
  const hasLengthUnit = (v: string): boolean => {
    if (!v || v === '0' || v === '0px' || v === '0mm') return false;
    return /\d+(\.\d+)?\s*(mm|px)/.test(v);
  };

  const allEls = root.querySelectorAll('[style]');
  allEls.forEach((el: Element) => {
    const htmlEl = el as HTMLElement;
    const tag = htmlEl.tagName.toLowerCase();
    const style = htmlEl.style;
    const isTableCell = tag === 'th' || tag === 'td' || tag === 'tr';

    if (!isTableCell) {
      if (hasLengthUnit(style.width)) style.width = '100%';
      if (hasLengthUnit(style.minWidth)) style.minWidth = '0';
      if (hasLengthUnit(style.maxWidth)) style.maxWidth = 'none';
    }

    if (!isTableCell) {
      if (hasLengthUnit(style.padding)) style.padding = '0';
      if (hasLengthUnit(style.paddingLeft)) style.paddingLeft = '0';
      if (hasLengthUnit(style.paddingRight)) style.paddingRight = '0';
      if (hasLengthUnit(style.paddingTop)) style.paddingTop = '0';
      if (hasLengthUnit(style.paddingBottom)) style.paddingBottom = '0';
    }

    if (!isTableCell) {
      if (hasLengthUnit(style.margin)) style.margin = '0';
      if (hasLengthUnit(style.marginLeft)) style.marginLeft = '0';
      if (hasLengthUnit(style.marginRight)) style.marginRight = '0';
      if (hasLengthUnit(style.marginTop)) style.marginTop = '0';
      if (hasLengthUnit(style.marginBottom)) style.marginBottom = '0';
    }

    if (hasLengthUnit(style.minHeight)) style.minHeight = 'auto';
  });
};

/**
 * 移除内容容器中所有会造成强制分页/固定高度/大留白/内层重复 box 的样式，
 * 让内容自然向下流动，并确保内层内容不超出外层内容区宽度。
 *
 * 只处理导出图片的克隆节点，不影响源节点和打印样式。
 */
const stripForcedPaginationStyles = (root: HTMLElement): void => {
  const styleEls = root.querySelectorAll('style');
  styleEls.forEach((styleEl: HTMLStyleElement) => {
    let css = styleEl.textContent || '';
    css = css.replace(/page-break-(before|after|inside)\s*:\s*[^;]+;?/g, '');
    css = css.replace(/break-(before|after|inside)\s*:\s*[^;]+;?/g, '');
    css = css.replace(/min-height\s*:\s*[^;]+mm[^;]*;?/g, '');
    css = css.replace(/min-height\s*:\s*50mm[^;]*;?/g, '');
    css = css.replace(/padding-bottom\s*:\s*30mm[^;]*;?/g, '');
    styleEl.textContent = css;
  });

  const allEls = root.querySelectorAll('[style]');
  allEls.forEach((el: Element) => {
    const htmlEl = el as HTMLElement;
    const style = htmlEl.style;
    if (style.minHeight && style.minHeight.includes('mm')) {
      style.minHeight = 'auto';
    }
    if (style.pageBreakBefore) style.pageBreakBefore = 'auto';
    if (style.pageBreakAfter) style.pageBreakAfter = 'auto';
    if (style.pageBreakInside) style.pageBreakInside = 'auto';
  });

  // 剥离内层 page box 的宽度 / padding / margin，防止内容溢出右侧被裁
  stripInnerPageBoxStyles(root);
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

    // 单页表单标记：住院证、知情同意书等单页表单强制整节点导出不拆分
    const isSinglePageCert = node.querySelector('[data-single-page-cert="true"]')
      || node.hasAttribute('data-single-page-cert');

    // 统一设置 A4 宽度 + 左右 padding，上下不加 padding（由裁切后画布提供）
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
    node.style.setProperty('min-height', 'auto', 'important');
    node.style.setProperty('overflow', 'visible', 'important');
    node.style.setProperty('background-color', '#ffffff', 'important');
    node.style.setProperty('box-sizing', 'border-box', 'important');
    node.style.setProperty('color', '#1a202c', 'important');
    node.style.setProperty('width', `${PAGE_WIDTH_MM}mm`, 'important');
    node.style.setProperty('margin', '0', 'important');
    node.style.setProperty('max-width', 'none', 'important');
    node.style.setProperty(
      'padding',
      `0 ${PAGE_PADDING_SIDE_MM}mm 0 ${PAGE_PADDING_SIDE_MM}mm`,
      'important',
    );

    // 移除内容中会强制分页/固定高度的样式（只影响本节点内的 style 标签）
    stripForcedPaginationStyles(node);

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

    // 计算 A4 总页高和 padding（px）
    const pageHeightPx = width * (PAGE_HEIGHT_MM / PAGE_WIDTH_MM);
    const paddingTopPx = PAGE_PADDING_TOP_MM / PAGE_WIDTH_MM * width;
    const paddingBottomPx = PAGE_PADDING_BOTTOM_MM / PAGE_WIDTH_MM * width;
    const paddingSidePx = parseFloat(getComputedStyle(node).paddingLeft);

    if (isSinglePageCert) {
      // 单页表单：直接整张导出，不裁切
      setProgress('正在生成图片...');
      const dataUrl = await renderLongImage(node, pngOptions);
      downloadDataUrl(dataUrl, `${fileName}.png`);
      setProgress('导出完成');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      return;
    }

    setProgress('正在生成长图...');
    const longDataUrl = await renderLongImage(node, pngOptions);

    setProgress('正在裁切分页...');
    const pageDataUrls = await paginateByContinuousCrop(
      longDataUrl,
      width,
      pageHeightPx,
      paddingTopPx,
      paddingBottomPx,
      paddingSidePx,
      pixelRatio,
    );

    if (pageDataUrls.length === 0) {
      throw new Error('裁切后无页面');
    }

    const totalPages = pageDataUrls.length;
    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在导出第 ${pageIdx + 1} / ${totalPages} 页...`);

      const pageNum = pageIdx + 1;
      const pageFileName = totalPages > 1
        ? `${fileName}_第${pageNum}页.png`
        : `${fileName}.png`;
      downloadDataUrl(pageDataUrls[pageIdx], pageFileName);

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
  onNodeReady?: (node: HTMLElement) => void | Promise<void>;
}

/**
 * 从 HTML 字符串导出 A4 分页图片。
 * 内部复用 exportA4PagedImages 的离屏舞台与连续流裁切逻辑。
 * HTML 结构支持：<html><head><style>...</style></head><body>...</body></html>
 * 或只含 <style> + body 内容的片段。
 */
export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<void> {
  const { onNodeReady, ...restOptions } = options;

  const styleMatches = html.match(/<style[\s\S]*?>([\s\S]*?)<\/style>/gi);
  const styleContents: string[] = [];
  if (styleMatches) {
    for (const m of styleMatches) {
      const inner = m.replace(/<style[\s\S]*?>/i, '').replace(/<\/style>/i, '');
      styleContents.push(inner);
    }
  }

  let bodyContent = html;
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    bodyContent = bodyMatch[1];
  }

  const container = document.createElement('div');
  container.style.position = 'relative';
  container.style.width = '794px';
  container.style.minHeight = 'auto';
  container.style.height = 'auto';
  container.style.background = '#ffffff';
  container.style.boxSizing = 'border-box';
  container.style.overflow = 'visible';

  for (const sc of styleContents) {
    const styleEl = document.createElement('style');
    styleEl.textContent = sc;
    container.appendChild(styleEl);
  }

  const contentWrap = document.createElement('div');
  contentWrap.innerHTML = bodyContent;
  container.appendChild(contentWrap);

  if (onNodeReady) {
    await onNodeReady(container);
  }

  await exportA4PagedImages(container, restOptions);
}
