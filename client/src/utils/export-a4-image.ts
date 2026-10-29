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
    const contentHeight = pageHeight - paddingTop - paddingBottom;
    const contentWidth = imgWidth - paddingX * 2;

    const workCanvas = document.createElement('canvas');
    workCanvas.width = imgWidth;
    workCanvas.height = imgHeight;
    const workCtx = workCanvas.getContext('2d');
    if (!workCtx) throw new Error('Canvas 上下文创建失败');
    workCtx.drawImage(fullImg, 0, 0);

    const fullImgData = workCtx.getImageData(0, 0, imgWidth, imgHeight).data;

    const isBlankRow = (y: number, imgData: Uint8ClampedArray): boolean => {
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

    const findRowBreak = (startY: number): number => {
      const idealEnd = startY + contentHeight;
      if (idealEnd >= imgHeight) return imgHeight;

      const minAcceptableEnd = Math.max(
        startY + Math.round(contentHeight * 0.88),
        startY + 50
      );
      const searchFrom = Math.min(idealEnd, imgHeight - 1);

      let inBlankGap = false;
      let blankStartY = -1;
      const minGapPx = Math.max(2, Math.round(pixelRatio * 1.5));

      for (let y = searchFrom; y >= minAcceptableEnd; y -= 1) {
        const blank = isBlankRow(y, fullImgData);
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

      if (inBlankGap && blankStartY >= minAcceptableEnd) {
        return Math.min(blankStartY + 1, imgHeight);
      }

      inBlankGap = false;
      blankStartY = -1;
      for (let y = minAcceptableEnd - 1; y >= startY + 20; y -= 1) {
        const blank = isBlankRow(y, fullImgData);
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

      return Math.min(idealEnd, imgHeight);
    };

    const pageBreaks: Array<{ start: number; end: number }> = [];
    let currentStart = 0;
    let safety = 0;
    while (currentStart < imgHeight && safety < 500) {
      safety += 1;
      if (imgHeight - currentStart <= contentHeight * 1.05) {
        pageBreaks.push({ start: currentStart, end: imgHeight });
        break;
      }
      const breakY = findRowBreak(currentStart);
      if (breakY <= currentStart + 20) {
        pageBreaks.push({ start: currentStart, end: Math.min(currentStart + contentHeight, imgHeight) });
        currentStart = Math.min(currentStart + contentHeight, imgHeight);
      } else {
        pageBreaks.push({ start: currentStart, end: breakY });
        currentStart = breakY;
      }
    }

    const totalPages = pageBreaks.length;
    setProgress(`正在生成第 1 / ${totalPages} 页...`);

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      const { start: srcStartY, end: srcEndY } = pageBreaks[pageIdx];
      const actualHeight = srcEndY - srcStartY;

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

      ctx.drawImage(
        fullImg,
        0, srcStartY, imgWidth, actualHeight,
        0, destY, imgWidth, actualHeight,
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
