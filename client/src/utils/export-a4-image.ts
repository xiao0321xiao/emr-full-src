import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';

const PAGE_WIDTH_MM = 210;
const PAGE_PADDING_TOP_MM = 15;
const PAGE_PADDING_BOTTOM_MM = 12;
const PAGE_PADDING_SIDE_MM = 15;

const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
  const imgs = root.querySelectorAll('img');
  const promises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    if (!img.src || img.src.startsWith('data:')) return;
    promises.push(
      fetch(img.src)
        .then((res) => res.blob())
        .then((blob) => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }))
        .then((dataUrl: string) => {
          img.src = dataUrl;
          if (img.srcset) img.srcset = '';
        })
        .catch((err: unknown) => {
          logger.warn('预加载图片失败，跳过该图', img.src, err);
        })
    );
  });
  await Promise.all(promises);
};

export interface ExportA4ImageOptions {
  fileName?: string;
  onProgress?: (text: string) => void;
}

interface PageChunk {
  top: number;
  bottom: number;
}

function findRowBreakInImage(
  imgData: Uint8ClampedArray,
  imgWidth: number,
  imgHeight: number,
  fromY: number,
  maxY: number,
  minGapPx: number,
): number {
  const isBlankRow = (y: number): boolean => {
    if (y < 0 || y >= imgHeight) return true;
    const rowStart = y * imgWidth * 4;
    for (let x = 0; x < imgWidth; x += 2) {
      const idx = rowStart + x * 4;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      const a = imgData[idx + 3];
      if (a > 20 && (r < 250 || g < 250 || b < 250)) {
        return false;
      }
    }
    return true;
  };

  const searchFrom = Math.min(maxY, imgHeight - 1);
  let inBlankGap = false;
  let blankStartY = -1;
  const searchMin = fromY + 20;

  for (let y = searchFrom; y >= searchMin; y -= 1) {
    const blank = isBlankRow(y);
    if (blank) {
      if (!inBlankGap) {
        inBlankGap = true;
        blankStartY = y;
      }
    } else if (inBlankGap) {
      const gapHeight = blankStartY - y;
      if (gapHeight >= minGapPx) {
        return blankStartY + 1;
      }
      inBlankGap = false;
    }
  }

  if (inBlankGap && blankStartY >= searchMin) {
    return Math.min(blankStartY + 1, imgHeight);
  }

  return maxY;
}

function collectPageChunks(
  node: HTMLElement,
  contentHeightPx: number,
): PageChunk[] {
  const chunks: PageChunk[] = [];

  const avoidSelectors = [
    '.page-break-avoid',
    '.section-title',
    '.content-box',
    '.info-row',
    '.signature-block',
    '.signature-col',
    '.print-header',
    '.info-grid',
    'h1', 'h2', 'h3', 'h4',
    'p',
    'tr',
    'li',
  ];

  const nodeTop = node.offsetTop;
  const candidates = node.querySelectorAll<HTMLElement>(avoidSelectors.join(','));

  const units: Array<{ top: number; bottom: number; el: HTMLElement }> = [];
  candidates.forEach((el) => {
    const top = el.offsetTop - nodeTop;
    const bottom = top + el.offsetHeight;
    if (bottom - top < 2) return;
    units.push({ top, bottom, el });
  });

  if (units.length === 0) {
    const totalHeight = node.offsetHeight;
    chunks.push({ top: 0, bottom: totalHeight });
    return chunks;
  }

  units.sort((a, b) => a.top - b.top || a.bottom - b.bottom);

  const merged: Array<{ top: number; bottom: number }> = [];
  let lastBottom = -1;
  let lastTop = -1;

  for (const u of units) {
    if (u.top <= lastBottom + 1 && lastBottom >= 0) {
      if (u.bottom > lastBottom) {
        merged[merged.length - 1].bottom = u.bottom;
        lastBottom = u.bottom;
      }
    } else {
      if (lastTop > 0 && u.top > lastBottom) {
        merged.push({ top: lastBottom, bottom: u.top });
      }
      merged.push({ top: u.top, bottom: u.bottom });
      lastTop = u.top;
      lastBottom = u.bottom;
    }
  }

  if (merged.length === 0) {
    const totalHeight = node.offsetHeight;
    chunks.push({ top: 0, bottom: totalHeight });
    return chunks;
  }

  if (merged[0].top > 0) {
    merged.unshift({ top: 0, bottom: merged[0].top });
  }
  const totalH = node.offsetHeight;
  if (merged[merged.length - 1].bottom < totalH - 1) {
    merged.push({ top: merged[merged.length - 1].bottom, bottom: totalH });
  }

  const minAcceptable = Math.round(contentHeightPx * 0.88);

  let currentTop = 0;
  let safety = 0;
  while (currentTop < totalH && safety < 500) {
    safety += 1;
    const idealBottom = currentTop + contentHeightPx;

    if (idealBottom >= totalH - 1) {
      chunks.push({ top: currentTop, bottom: totalH });
      break;
    }

    let bestIdx = -1;
    let bestBottom = currentTop;

    for (let i = 0; i < merged.length; i += 1) {
      const m = merged[i];
      if (m.top < currentTop) continue;
      if (m.bottom > idealBottom + 1) break;
      if (m.bottom > bestBottom) {
        bestBottom = m.bottom;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0 && bestBottom - currentTop >= minAcceptable) {
      chunks.push({ top: currentTop, bottom: bestBottom });
      currentTop = bestBottom;
      continue;
    }

    let firstOverflowIdx = -1;
    for (let i = 0; i < merged.length; i += 1) {
      if (merged[i].top < currentTop) continue;
      if (merged[i].bottom > idealBottom) {
        firstOverflowIdx = i;
        break;
      }
    }

    if (firstOverflowIdx >= 0) {
      const big = merged[firstOverflowIdx];
      if (big.bottom - big.top > contentHeightPx * 0.5) {
        const chunkBottom = Math.min(big.bottom, idealBottom + contentHeightPx);
        if (chunkBottom > currentTop + 30) {
          chunks.push({ top: currentTop, bottom: idealBottom });
          currentTop = idealBottom;
          continue;
        }
      }
    }

    if (bestIdx >= 0 && bestBottom > currentTop + 20) {
      chunks.push({ top: currentTop, bottom: bestBottom });
      currentTop = bestBottom;
    } else {
      chunks.push({ top: currentTop, bottom: idealBottom });
      currentTop = idealBottom;
    }
  }

  return chunks;
}

export async function exportA4PagedImages(
  node: HTMLElement,
  options: ExportA4ImageOptions = {}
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
    node.style.setProperty('left', 'auto', 'important');
    node.style.setProperty('top', 'auto', 'important');
    node.style.setProperty('visibility', 'visible', 'important');
    node.style.setProperty('opacity', '1', 'important');
    node.style.setProperty('z-index', '1', 'important');
    node.style.setProperty('pointer-events', 'none', 'important');
    node.style.setProperty('clip-path', 'none', 'important');
    node.style.setProperty('max-width', 'none', 'important');
    node.style.setProperty('transform', 'none', 'important');
    node.style.setProperty('filter', 'none', 'important');
    node.style.setProperty('height', 'auto', 'important');
    node.style.setProperty('overflow', 'visible', 'important');
    node.style.setProperty('width', `${PAGE_WIDTH_MM}mm`, 'important');
    node.style.setProperty('padding', `${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`, 'important');
    node.style.setProperty('margin', '0', 'important');
    node.style.setProperty('background-color', '#ffffff', 'important');
    node.style.setProperty('box-sizing', 'border-box', 'important');
    node.style.setProperty('color', '#1a202c', 'important');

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

    const pixelRatio = Math.min(2, width > 0 ? 2480 / width : 2);
    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    let dataUrl = '';
    let lastError: unknown = null;
    try {
      dataUrl = await toPng(node, pngOptions);
    } catch (firstErr: unknown) {
      lastError = firstErr;
      logger.warn('导出图片首次失败，用 pixelRatio=1.5 降级重试', firstErr);
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      try {
        dataUrl = await toPng(node, { ...pngOptions, pixelRatio: 1.5 });
      } catch (secondErr: unknown) {
        lastError = secondErr;
        logger.warn('导出图片降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
        try {
          dataUrl = await toPng(node, {
            ...pngOptions,
            pixelRatio: 1,
            skipAutoScale: true,
            skipFonts: true,
          });
        } catch (thirdErr: unknown) {
          lastError = thirdErr;
          logger.error('导出图片所有重试均失败', thirdErr);
          throw thirdErr;
        }
      }
    }

    if (!dataUrl || dataUrl.length < 1000) {
      throw new Error('导出图片数据为空或过小');
    }

    const fullImg = document.createElement('img');
    await new Promise<void>((resolveImg, rejectImg) => {
      fullImg.onload = () => resolveImg();
      fullImg.onerror = () => rejectImg(new Error('图片加载失败，无法分页'));
      fullImg.src = dataUrl;
    });

    const imgWidth = fullImg.naturalWidth;
    const imgHeight = fullImg.naturalHeight;
    const pageHeight = Math.round(imgWidth * (297 / 210));
    const paddingTop = Math.round(imgWidth * (PAGE_PADDING_TOP_MM / PAGE_WIDTH_MM));
    const paddingBottom = Math.round(imgWidth * (PAGE_PADDING_BOTTOM_MM / PAGE_WIDTH_MM));
    const paddingX = Math.round(imgWidth * (PAGE_PADDING_SIDE_MM / PAGE_WIDTH_MM));
    const contentHeightPx = pageHeight - paddingTop - paddingBottom;
    const contentHeightCss = (contentHeightPx / pixelRatio);

    let pageBreaks: Array<{ start: number; end: number }> = [];
    try {
      const chunks = collectPageChunks(node, contentHeightCss);
      pageBreaks = chunks.map((c) => ({
        start: Math.round(c.top * pixelRatio),
        end: Math.round(c.bottom * pixelRatio),
      }));
    } catch (chunkErr: unknown) {
      logger.warn('DOM 智能分页失败，回退到固定高度分页', chunkErr);
      pageBreaks = [];
      let cur = 0;
      while (cur < imgHeight) {
        const rawEnd = cur + contentHeightPx;
        if (rawEnd >= imgHeight) {
          pageBreaks.push({ start: cur, end: imgHeight });
          break;
        }
        pageBreaks.push({ start: cur, end: rawEnd });
        cur = rawEnd;
      }
    }

    if (pageBreaks.length === 0) {
      pageBreaks.push({ start: 0, end: imgHeight });
    }

    const workCanvas = document.createElement('canvas');
    workCanvas.width = imgWidth;
    workCanvas.height = imgHeight;
    const workCtx = workCanvas.getContext('2d');
    if (!workCtx) throw new Error('Canvas 上下文创建失败');
    workCtx.drawImage(fullImg, 0, 0);
    const fullImgData = workCtx.getImageData(0, 0, imgWidth, imgHeight).data;
    const minRowGapPx = Math.max(2, Math.round(pixelRatio * 1.5));

    const alignedBreaks: Array<{ start: number; end: number }> = [];
    for (let i = 0; i < pageBreaks.length; i += 1) {
      const pg = pageBreaks[i];
      const chunkCssHeight = (pg.end - pg.start) / pixelRatio;

      if (i < pageBreaks.length - 1 && chunkCssHeight > contentHeightCss * 0.8) {
        const idealEndPx = pg.start + contentHeightPx;
        const minEndPx = pg.start + Math.round(contentHeightPx * 0.85);
        const searchMax = Math.min(idealEndPx, pg.end - 1);
        if (searchMax > minEndPx) {
          const breakY = findRowBreakInImage(
            fullImgData, imgWidth, imgHeight,
            minEndPx, searchMax, minRowGapPx,
          );
          if (breakY > pg.start + 30 && breakY < pg.end) {
            alignedBreaks.push({ start: pg.start, end: breakY });
            if (i + 1 < pageBreaks.length) {
              pageBreaks[i + 1] = {
                start: breakY,
                end: pageBreaks[i + 1].end,
              };
            }
            continue;
          }
        }
      }

      alignedBreaks.push(pg);
    }
    pageBreaks = alignedBreaks;

    const totalPages = pageBreaks.length;
    setProgress(`正在生成第 1 / ${totalPages} 页...`);

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      const { start: srcStartY, end: srcEndY } = pageBreaks[pageIdx];
      const actualHeight = srcEndY - srcStartY;

      if (actualHeight <= 0) continue;

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = imgWidth;
      pageCanvas.height = pageHeight;
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 上下文创建失败');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, imgWidth, pageHeight);

      let destY = paddingTop;
      if (pageIdx === 0) {
        destY = paddingTop;
      }

      const safeHeight = Math.min(actualHeight, pageHeight - paddingTop - paddingBottom);
      const safeSrcHeight = Math.min(actualHeight, imgHeight - srcStartY);

      ctx.drawImage(
        fullImg,
        0, srcStartY, imgWidth, safeSrcHeight,
        0, destY, imgWidth, safeHeight,
      );

      const pageDataUrl = pageCanvas.toDataURL('image/png');
      const pageLink = document.createElement('a');
      const pageNum = pageIdx + 1;
      pageLink.download = totalPages > 1 ? `${fileName}_第${pageNum}页.png` : `${fileName}.png`;
      pageLink.href = pageDataUrl;
      document.body.appendChild(pageLink);
      pageLink.click();
      document.body.removeChild(pageLink);

      if (pageIdx < totalPages - 1) {
        setProgress(`正在生成第 ${pageIdx + 2} / ${totalPages} 页...`);
      }

      await new Promise<void>((resolve) => setTimeout(resolve, 100));
    }

    setProgress('导出完成');
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } finally {
    restore();
  }
}

export function exportSelectorAsImage(
  selector: string,
  options: ExportA4ImageOptions = {}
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
