import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

// html-to-image 按需加载，首次导出时才引入（约 200KB+）
type ToPngFn = (node: HTMLElement, options?: Record<string, unknown>) => Promise<string>;
let toPngCached: ToPngFn | null = null;

async function getToPng(): Promise<ToPngFn> {
  if (toPngCached) return toPngCached;
  const mod = await import('html-to-image');
  toPngCached = mod.toPng as ToPngFn;
  return toPngCached;
}

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_MM = 20;
const PIXEL_RATIO = 2;

const A4_WIDTH_PX_AT_2X = 1588;
const A4_HEIGHT_PX_AT_2X = 2247;
const PADDING_PX_AT_2X = 151;
const CONTENT_HEIGHT_AT_2X = A4_HEIGHT_PX_AT_2X - PADDING_PX_AT_2X * 2;

const BLANK_ROW_BRIGHTNESS = 245;
const MAX_BACKTRACK_PX = 350;
const SAFE_CUT_BACKTRACK_PX = 350;

const TRANSPARENT_GIF =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export interface OverlayImage {
  dataUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex?: number;
  circular?: boolean;
}

const SEGMENT_HEIGHT_PX = 8000;
const MAX_SINGLE_SHOT_PX = 32000;

export const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
  const imgs = root.querySelectorAll('img');
  const promises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    if (!img.src) {
      return;
    }
    if (img.src.startsWith('data:')) {
      img.loading = 'eager';
      img.decoding = 'sync';
      if (img.srcset) img.srcset = '';
      img.style.display = 'inline-block';
      img.style.visibility = 'visible';
      promises.push(
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const onDone = (): void => {
            img.removeEventListener('load', onDone);
            img.removeEventListener('error', onDone);
            resolve();
          };
          img.addEventListener('load', onDone);
          img.addEventListener('error', onDone);
        }),
      );
      return;
    }
    const originalSrc = img.src;
    const originalDisplay = img.style.display;
    const originalVisibility = img.style.visibility;
    img.loading = 'eager';
    img.decoding = 'sync';
    img.style.display = 'inline-block';
    img.style.visibility = 'visible';
    if (img.srcset) img.srcset = '';
    promises.push(
      new Promise<void>((resolve) => {
        const loader = new Image();
        loader.crossOrigin = 'anonymous';
        const finishWithFallback = (): void => {
          try {
            const w = img.clientWidth || img.width || 100;
            const h = img.clientHeight || img.height || 100;
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(w * PIXEL_RATIO));
            canvas.height = Math.max(1, Math.round(h * PIXEL_RATIO));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#f1f5f9';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.strokeStyle = '#cbd5e1';
              ctx.lineWidth = 2;
              ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
              const placeholder = canvas.toDataURL('image/png');
              img.src = placeholder;
            } else {
              img.src = originalSrc;
              img.style.display = originalDisplay;
              img.style.visibility = originalVisibility;
            }
          } catch (_e) {
            img.src = originalSrc;
            img.style.display = originalDisplay;
            img.style.visibility = originalVisibility;
          }
          resolve();
        };
        loader.onload = () => {
          if (loader.naturalWidth > 0 && loader.naturalHeight > 0) {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = loader.naturalWidth;
              canvas.height = loader.naturalHeight;
              const ctx = canvas.getContext('2d');
              if (ctx && canvas.width > 0 && canvas.height > 0) {
                ctx.drawImage(loader, 0, 0);
                const dataUrl = canvas.toDataURL('image/png');
                if (dataUrl && dataUrl.length > 100) {
                  img.src = dataUrl;
                  resolve();
                  return;
                }
              }
              finishWithFallback();
            } catch (_e) {
              finishWithFallback();
            }
          } else {
            finishWithFallback();
          }
        };
        loader.onerror = () => {
          finishWithFallback();
        };
        loader.src = originalSrc;
      }),
    );
  });
  await Promise.all(promises);
};

export interface ExportA4ImageOptions {
  fileName?: string;
  onProgress?: (text: string) => void;
  overlayImages?: OverlayImage[];
}

const renderNodeToPng = async (
  node: HTMLElement,
  baseOptions: {
    backgroundColor: string;
    cacheBust: boolean;
    pixelRatio: number;
    imagePlaceholder: string;
    onImageErrorHandler: (event: Event) => void;
    width?: number;
    height?: number;
  },
): Promise<string> => {
  let dataUrl = '';
  let lastError: unknown = null;
  const origPrintColorAdjust = node.style.printColorAdjust;
  node.style.printColorAdjust = 'exact';
  node.style.setProperty('-webkit-print-color-adjust', 'exact');
  const toPng = await getToPng();
  try {
    dataUrl = await toPng(node, baseOptions);
  } catch (firstErr: unknown) {
    lastError = firstErr;
    logger.warn('导出图片首次失败，用 pixelRatio=1.5 降级重试', firstErr);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      dataUrl = await toPng(node, { ...baseOptions, pixelRatio: 1.5 });
    } catch (secondErr: unknown) {
      lastError = secondErr;
      logger.warn('导出图片降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
      try {
        dataUrl = await toPng(node, {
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
  } finally {
    node.style.printColorAdjust = origPrintColorAdjust;
    node.style.removeProperty('-webkit-print-color-adjust');
  }

  if (!dataUrl || dataUrl.length < 1000) {
    throw new Error('导出图片数据为空或过小');
  }
  return dataUrl;
};

const stitchSegmentsToLongImage = async (
  segments: string[],
  fullWidth: number,
  fullHeight: number,
): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = fullWidth;
  canvas.height = fullHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法创建拼接 canvas 上下文');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, fullWidth, fullHeight);

  let currentY = 0;
  for (const segDataUrl of segments) {
    const img = await loadImageFromDataUrl(segDataUrl);
    ctx.drawImage(img, 0, currentY);
    currentY += img.naturalHeight;
  }

  return canvas.toDataURL('image/png');
};

const renderLongNodeToPng = async (
  node: HTMLElement,
  baseOptions: {
    backgroundColor: string;
    cacheBust: boolean;
    pixelRatio: number;
    imagePlaceholder: string;
    onImageErrorHandler: (event: Event) => void;
    width: number;
    height: number;
  },
): Promise<string> => {
  const { width, height, pixelRatio } = baseOptions;
  const logicalHeight = height / pixelRatio;

  if (height <= MAX_SINGLE_SHOT_PX) {
    return renderNodeToPng(node, baseOptions);
  }

  const segmentHeightPx = SEGMENT_HEIGHT_PX / pixelRatio;
  const segments: string[] = [];
  const origTransform = node.style.transform;
  const origWillChange = node.style.willChange;

  try {
    node.style.willChange = 'transform';
    let remaining = logicalHeight;
    let offsetY = 0;

    while (remaining > 0) {
      const segH = Math.min(segmentHeightPx, remaining);
      node.style.transform = `translateY(${-offsetY}px)`;
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const segDataUrl = await renderNodeToPng(node, {
        ...baseOptions,
        height: segH * pixelRatio,
      });
      segments.push(segDataUrl);

      offsetY += segH;
      remaining -= segH;
    }
  } finally {
    node.style.transform = origTransform;
    node.style.willChange = origWillChange;
  }

  return stitchSegmentsToLongImage(segments, width, height);
};

const downloadDataUrl = (dataUrl: string, fileName: string): void => {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export function walkAndInlineStyles(root: HTMLElement): void {
  if (!root) return;
  const walk = (el: Element): void => {
    if (!(el instanceof HTMLElement)) return;
    const computed = window.getComputedStyle(el);
    let inline = '';
    const isImg = el.tagName === 'IMG';
    const props = [
      'font-size', 'font-weight', 'font-family', 'line-height',
      'color', 'background-color', 'text-align',
      'margin', 'padding', 'border',
    ];
    if (!isImg) {
      props.push('width', 'height');
    }
    for (const p of props) {
      const v = computed.getPropertyValue(p);
      if (v) inline += `${p}:${v};`;
    }
    if (inline) el.setAttribute('style', inline + (el.getAttribute('style') || ''));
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

const isRowAllWhite = (
  data: Uint8ClampedArray,
  width: number,
  y: number,
  threshold: number,
): boolean => {
  const startIdx = y * width * 4;
  const endIdx = startIdx + width * 4;
  for (let i = startIdx; i < endIdx; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const brightness = (r + g + b) / 3;
    if (brightness < threshold) {
      return false;
    }
  }
  return true;
};

const isRangeAllWhite = (
  data: Uint8ClampedArray,
  width: number,
  startY: number,
  endY: number,
  threshold: number,
): boolean => {
  for (let y = startY; y < endY; y += 2) {
    if (!isRowAllWhite(data, width, y, threshold)) {
      return false;
    }
  }
  return true;
};

/**
 * 测量长图中实际内容的左右边界（排除左右纯白区域）
 * 返回 { contentLeft, contentRight, contentWidth }
 */
const measureContentWidth = (
  img: HTMLImageElement,
  threshold: number,
): { contentLeft: number; contentRight: number; contentWidth: number } => {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      contentLeft: 0,
      contentRight: img.naturalWidth,
      contentWidth: img.naturalWidth,
    };
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  const isColumnAllWhite = (x: number): boolean => {
    for (let y = 0; y < height; y += 2) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const brightness = (r + g + b) / 3;
      if (brightness < threshold) {
        return false;
      }
    }
    return true;
  };

  // 从左往右扫，找到第一列非全白
  let contentLeft = 0;
  for (let x = 0; x < width; x += 1) {
    if (!isColumnAllWhite(x)) {
      contentLeft = x;
      break;
    }
  }

  // 从右往左扫，找到第一列非全白
  let contentRight = width;
  for (let x = width - 1; x >= 0; x -= 1) {
    if (!isColumnAllWhite(x)) {
      contentRight = x + 1;
      break;
    }
  }

  // 极端情况：全白图
  if (contentLeft >= contentRight) {
    return {
      contentLeft: 0,
      contentRight: width,
      contentWidth: width,
    };
  }

  return {
    contentLeft,
    contentRight,
    contentWidth: contentRight - contentLeft,
  };
};

const measureContentTop = (
  img: HTMLImageElement,
  threshold: number,
): number => {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;
  for (let y = 0; y < height; y += 1) {
    if (!isRowAllWhite(data, width, y, threshold)) {
      return Math.max(0, y);
    }
  }
  return 0;
};

const loadImageFromDataUrl = (dataUrl: string): Promise<HTMLImageElement> => {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
};

interface SliceResult {
  pages: { startY: number; endY: number }[];
  longWidth: number;
  longHeight: number;
}

interface KeepTogetherRange {
  start: number;
  end: number;
}

/** 收集“整块不跨页”的纵向范围（像素坐标，2x） */
const collectKeepTogetherRanges = (
  node: HTMLElement,
  pixelRatio: number,
): KeepTogetherRange[] => {
  const nodeRect = node.getBoundingClientRect();
  const scrollTop = node.scrollTop || 0;
  const ranges = Array.from(
    node.querySelectorAll<HTMLElement>(
      '.chart-block, .report-keep-together, .report-footer, .report-header, [data-export-keep-together]',
    ),
  )
    .map((el) => {
      const rect = el.getBoundingClientRect();
      const start = Math.round((rect.top - nodeRect.top + scrollTop) * pixelRatio);
      const end = Math.round((rect.bottom - nodeRect.top + scrollTop) * pixelRatio);
      return { start, end };
    })
    .filter((range) => range.end - range.start > 20)
    .sort((a, b) => a.start - b.start);

  // 合并重叠范围：例如 chart-block 套在 report-keep-together 里时，取外层整段
  const merged: KeepTogetherRange[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
};

const collectSafeCutLines = (
  node: HTMLElement,
  pixelRatio: number,
): number[] => {
  const lines: Set<number> = new Set();
  const nodeRect = node.getBoundingClientRect();
  const scrollTop = node.scrollTop || 0;

  const addY = (y: number): void => {
    const relativeY = y - nodeRect.top + scrollTop;
    if (relativeY > 0 && relativeY < node.scrollHeight) {
      lines.add(Math.round(relativeY * pixelRatio));
    }
  };

  const tables = node.querySelectorAll('table');
  tables.forEach((table: HTMLTableElement) => {
    const trs = table.querySelectorAll('tr');
    trs.forEach((tr: HTMLTableRowElement) => {
      const rect = tr.getBoundingClientRect();
      addY(rect.top);
      addY(rect.bottom);
    });
  });

  const blockSelector = 'p, div, section, article, h1, h2, h3, h4, h5, h6, ul, ol, li, blockquote, pre';
  const blocks = node.querySelectorAll<HTMLElement>(blockSelector);

  // 这些块内部不允许切页：图表、得分梯度整段、签名区、报告头部。
  // 否则会把“标准分/严重程度/图例”拆到下一页，出现页首孤立文字。
  const keepTogetherBlocks = Array.from(
    node.querySelectorAll<HTMLElement>(
      '.chart-block, .report-keep-together, .report-footer, .report-header, [data-export-keep-together]',
    ),
  );
  const isInsideKeepTogether = (el: HTMLElement): boolean =>
    keepTogetherBlocks.some((keeper) => keeper !== el && keeper.contains(el));

  blocks.forEach((el: HTMLElement) => {
    if (isInsideKeepTogether(el)) return;
    const rect = el.getBoundingClientRect();
    const h = rect.bottom - rect.top;
    if (h < 8) return;
    addY(rect.top);
    addY(rect.bottom);
  });

  const result = Array.from(lines).sort((a, b) => a - b);
  return result;
};

const findBestSafeCut = (
  safeCutLines: number[],
  idealCut: number,
  backtrackPx: number,
): number | null => {
  const lowerBound = idealCut - backtrackPx;
  let best: number | null = null;
  for (const line of safeCutLines) {
    if (line > idealCut) break;
    if (line >= lowerBound) {
      best = line;
    }
  }
  return best;
};

const sliceLongImageByBlankRows = (
  img: HTMLImageElement,
  pageContentHeight: number,
  maxBacktrackPx: number,
  blankThreshold: number,
  safeCutLines: number[] = [],
  originY = 0,
  keepRanges: KeepTogetherRange[] = [],
): SliceResult => {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      pages: [{ startY: 0, endY: img.naturalHeight }],
      longWidth: img.naturalWidth,
      longHeight: img.naturalHeight,
    };
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  const pages: { startY: number; endY: number }[] = [];
  let currentStart = Math.max(0, originY);

  while (currentStart < height) {
    const idealEnd = currentStart + pageContentHeight;

    if (idealEnd >= height) {
      if (!isRangeAllWhite(data, width, currentStart, height, blankThreshold)) {
        pages.push({ startY: currentStart, endY: height });
      }
      break;
    }

    let cutY = idealEnd;
    const backtrackLimit = Math.max(currentStart + 10, idealEnd - maxBacktrackPx);
    let foundCut = false;

    // 先处理“整块不跨页”：如果理想切点落在图表/签名/得分梯度段内部，
    // 把整段整体推到下一页，避免页首出现孤立文字或半个图例。
    const coveringKeep = keepRanges.find(
      (range) =>
        range.start > currentStart + 20 &&
        range.start < idealEnd &&
        range.end > idealEnd,
    );
    if (coveringKeep) {
      cutY = coveringKeep.start;
      foundCut = true;
    }

    if (!foundCut && safeCutLines.length > 0) {
      const safeCut = findBestSafeCut(safeCutLines, idealEnd, maxBacktrackPx);
      if (safeCut !== null && safeCut > currentStart + 20 && safeCut <= idealEnd) {
        cutY = safeCut;
        foundCut = true;
      }
    }

    if (!foundCut) {
      for (let y = idealEnd; y >= backtrackLimit; y -= 1) {
        if (isRowAllWhite(data, width, y, blankThreshold)) {
          cutY = y + 1;
          foundCut = true;
          break;
        }
      }
    }

    if (!foundCut) {
      cutY = idealEnd;
    }

    if (isRangeAllWhite(data, width, currentStart, cutY, blankThreshold)) {
      currentStart = cutY;
      continue;
    }

    pages.push({ startY: currentStart, endY: cutY });
    currentStart = cutY;
  }

  return { pages, longWidth: width, longHeight: height };
};

const FOOTER_FONT_SIZE = 20;
const FOOTER_BOTTOM = 80;
const MAX_STITCH_PAGES = 8;

/**
 * 把多张 A4 页面纵向拼成一张长图。
 * 浏览器对“一次用户操作触发多个下载”会弹 multiple_downloads 权限提示，
 * 未授权时只会落第 1 页；报告类导出改为单张长图，避免丢页。
 */
const stitchA4PagesToLongImage = async (pageDataUrls: string[]): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = A4_WIDTH_PX_AT_2X;
  canvas.height = A4_HEIGHT_PX_AT_2X * pageDataUrls.length;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建长图拼接画布');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pageDataUrls.length; i += 1) {
    const img = await loadImageFromDataUrl(pageDataUrls[i]);
    ctx.drawImage(img, 0, i * A4_HEIGHT_PX_AT_2X);
  }
  return canvas.toDataURL('image/png');
};

const composeA4Pages = async (
  longImg: HTMLImageElement,
  slices: { startY: number; endY: number }[],
  _longWidth: number,
  overlayImages?: OverlayImage[],
): Promise<string[]> => {
  const results: string[] = [];
  const totalPages = slices.length;
  const contentMaxW = A4_WIDTH_PX_AT_2X - PADDING_PX_AT_2X * 2;

  // 测量实际内容宽度（去掉左右留白）
  const { contentLeft, contentWidth } = measureContentWidth(
    longImg,
    BLANK_ROW_BRIGHTNESS,
  );

  // 用实际内容宽度计算 scale
  const scale = contentWidth > contentMaxW ? contentMaxW / contentWidth : 1;
  const drawW = contentWidth * scale;
  const offsetX = Math.round((A4_WIDTH_PX_AT_2X - drawW) / 2);

  // 预加载叠加图片
  let overlayImgElements: HTMLImageElement[] = [];
  if (overlayImages && overlayImages.length > 0) {
    overlayImgElements = await Promise.all(
      overlayImages.map(
        (ov: OverlayImage) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = ov.dataUrl;
          }),
      ),
    );
  }

  for (let i = 0; i < totalPages; i += 1) {
    const slice = slices[i];
    const sliceH = slice.endY - slice.startY;
    const drawH = sliceH * scale;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = A4_WIDTH_PX_AT_2X;
    outCanvas.height = A4_HEIGHT_PX_AT_2X;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) continue;

    outCtx.fillStyle = '#ffffff';
    outCtx.fillRect(0, 0, A4_WIDTH_PX_AT_2X, A4_HEIGHT_PX_AT_2X);

    outCtx.drawImage(
      longImg,
      contentLeft,
      slice.startY,
      contentWidth,
      sliceH,
      offsetX,
      PADDING_PX_AT_2X,
      drawW,
      drawH,
    );

    // 叠加图片（院徽等）
    if (overlayImages && overlayImgElements.length > 0) {
      outCtx.globalCompositeOperation = 'source-over';
      overlayImages.forEach((ov: OverlayImage, idx: number) => {
        if (ov.pageIndex !== undefined && ov.pageIndex !== i) return;
        const img = overlayImgElements[idx];
        if (img && img.naturalWidth > 0) {
          if (ov.circular) {
            outCtx.save();
            outCtx.beginPath();
            outCtx.arc(
              ov.x + ov.width / 2,
              ov.y + ov.height / 2,
              Math.min(ov.width, ov.height) / 2,
              0,
              Math.PI * 2,
            );
            outCtx.closePath();
            outCtx.clip();
            // object-fit: contain 模式：等比缩放居中绘制
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const targetRatio = ov.width / ov.height;
            let drawW: number;
            let drawH: number;
            let drawX: number;
            let drawY: number;
            if (imgRatio > targetRatio) {
              drawW = ov.width;
              drawH = ov.width / imgRatio;
              drawX = ov.x;
              drawY = ov.y + (ov.height - drawH) / 2;
            } else {
              drawH = ov.height;
              drawW = ov.height * imgRatio;
              drawX = ov.x + (ov.width - drawW) / 2;
              drawY = ov.y;
            }
            outCtx.drawImage(img, drawX, drawY, drawW, drawH);
            outCtx.restore();
          } else {
            outCtx.drawImage(img, ov.x, ov.y, ov.width, ov.height);
          }
        }
      });
    }

    outCtx.font = `${FOOTER_FONT_SIZE}px -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif`;
    outCtx.fillStyle = '#94a3b8';
    outCtx.textBaseline = 'alphabetic';

    outCtx.textAlign = 'center';
    outCtx.fillText(
      `第 ${i + 1} 页 共 ${totalPages} 页`,
      A4_WIDTH_PX_AT_2X / 2,
      A4_HEIGHT_PX_AT_2X - FOOTER_BOTTOM,
    );

    results.push(outCanvas.toDataURL('image/png'));
  }

  return results;
};

const hidePrintOnlyElements = (node: HTMLElement): {
  underlineEls: HTMLElement[];
  iconEls: HTMLElement[];
  printValueEls: HTMLElement[];
  borderBottomEls: HTMLElement[];
  exportHideFooterEls: HTMLElement[];
} => {
  const underlineSelectors = [
    '[class*="fill-line"]',
    '[class*="blank-line"]',
    '[class*="underline-blank"]',
    '[class*="dotted-blank"]',
    '[class*="fill-blank"]',
    '.print-value-underline',
  ];

  const underlineEls: HTMLElement[] = [];
  node.querySelectorAll<HTMLElement>(underlineSelectors.join(',')).forEach((el) => {
    underlineEls.push(el);
    el.style.display = 'none';
  });

  const printValueEls: HTMLElement[] = [];
  node.querySelectorAll<HTMLElement>('.print-value').forEach((el) => {
    printValueEls.push(el);
    (el as HTMLElement & { _origBorderBottom?: string })._origBorderBottom = el.style.borderBottom;
    el.style.borderBottom = 'none';
    el.style.borderBottomStyle = 'none';
  });

  const borderBottomEls: HTMLElement[] = [];
  node.querySelectorAll<HTMLElement>('[style*="border-bottom"]').forEach((el) => {
    const h = el.offsetHeight;
    const txt = (el.textContent || '').trim();
    const hasChildren = el.children.length > 0;
    if (h <= 6 && !txt && !hasChildren) {
      borderBottomEls.push(el);
      (el as HTMLElement & { _origDisplay?: string })._origDisplay = el.style.display;
      el.style.display = 'none';
    }
  });

  const iconEls: HTMLElement[] = [];
  node.querySelectorAll<HTMLElement>('.print-calendar-icon, .inline-search-icon, .search-icon-left').forEach((el) => {
    iconEls.push(el);
    (el as HTMLElement & { _origDisplay?: string })._origDisplay = el.style.display;
    el.style.display = 'none';
  });

  const exportHideFooterEls: HTMLElement[] = [];
  node.querySelectorAll<HTMLElement>('.export-hide-footer, .report-footer-static').forEach((el) => {
    exportHideFooterEls.push(el);
    (el as HTMLElement & { _origDisplay?: string })._origDisplay = el.style.display;
    el.style.display = 'none';
  });

  return { underlineEls, iconEls, printValueEls, borderBottomEls, exportHideFooterEls };
};

const restorePrintOnlyElements = (info: {
  underlineEls: HTMLElement[];
  iconEls: HTMLElement[];
  printValueEls: HTMLElement[];
  borderBottomEls: HTMLElement[];
  exportHideFooterEls: HTMLElement[];
}): void => {
  info.underlineEls.forEach((el) => {
    el.style.display = '';
  });
  info.printValueEls.forEach((el) => {
    const orig = (el as HTMLElement & { _origBorderBottom?: string })._origBorderBottom;
    if (orig !== undefined) {
      el.style.borderBottom = orig;
    } else {
      el.style.borderBottom = '';
      el.style.borderBottomStyle = '';
    }
  });
  info.borderBottomEls.forEach((el) => {
    const orig = (el as HTMLElement & { _origDisplay?: string })._origDisplay;
    if (orig !== undefined) {
      el.style.display = orig;
    }
  });
  info.iconEls.forEach((el) => {
    const orig = (el as HTMLElement & { _origDisplay?: string })._origDisplay;
    if (orig !== undefined) {
      el.style.display = orig;
    } else {
      el.style.display = '';
    }
  });
  info.exportHideFooterEls.forEach((el) => {
    const orig = (el as HTMLElement & { _origDisplay?: string })._origDisplay;
    if (orig !== undefined) {
      el.style.display = orig;
    } else {
      el.style.display = '';
    }
  });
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
  overlay.style.cssText = 'position:fixed;left:-20000px;top:0;width:auto;height:auto;max-height:none;overflow:visible;background:#fff;z-index:99999;';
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

  let hiddenInfo: ReturnType<typeof hidePrintOnlyElements> | null = null;

  try {
    overlay.appendChild(node);

    const ownerDoc = node.ownerDocument || document;
    const ownerWin = ownerDoc.defaultView || window;

    if (ownerDoc.documentElement) {
      ownerDoc.documentElement.style.setProperty('height', 'auto', 'important');
      ownerDoc.documentElement.style.setProperty('overflow', 'visible', 'important');
      ownerDoc.documentElement.style.setProperty('max-height', 'none', 'important');
    }
    if (ownerDoc.body) {
      ownerDoc.body.style.setProperty('height', 'auto', 'important');
      ownerDoc.body.style.setProperty('overflow', 'visible', 'important');
      ownerDoc.body.style.setProperty('max-height', 'none', 'important');
      ownerDoc.body.style.setProperty('margin', '0', 'important');
      ownerDoc.body.style.setProperty('padding', '0', 'important');
    }

    const contentWidthMm = PAGE_WIDTH_MM - PAGE_PADDING_MM * 2;
    node.style.setProperty('width', `${contentWidthMm}mm`, 'important');
    node.style.setProperty('padding', '0', 'important');
    node.style.setProperty('margin', '0 auto', 'important');
    node.style.setProperty('display', 'block', 'important');
    node.style.setProperty('visibility', 'visible', 'important');
    node.style.setProperty('opacity', '1', 'important');
    node.style.setProperty('height', 'auto', 'important');
    node.style.setProperty('max-height', 'none', 'important');
    node.style.setProperty('overflow', 'visible', 'important');
    node.style.setProperty('transform', 'none', 'important');
    node.style.setProperty('filter', 'none', 'important');
    node.style.setProperty('background', '#fff', 'important');
    node.style.setProperty('position', 'relative', 'important');

    if (ownerWin && typeof (ownerWin as typeof window).document !== 'undefined'
        && (ownerWin as typeof window).document.fonts) {
      try {
        await (ownerWin as typeof window).document.fonts.ready;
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

    const width = Math.ceil(node.getBoundingClientRect().width);
    const height = node.scrollHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    setProgress('正在处理图片资源...');
    try {
      await preloadImagesToDataUrl(node);
    } catch (imgErr: unknown) {
      logger.warn('图片预加载部分失败，继续导出', imgErr);
    }

    hiddenInfo = hidePrintOnlyElements(node);

    await waitForLayoutStable();

    const safeCutLines = collectSafeCutLines(node, PIXEL_RATIO);
    const keepRanges = collectKeepTogetherRanges(node, PIXEL_RATIO);

    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      imagePlaceholder: TRANSPARENT_GIF,
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    setProgress('正在生成长图...');

    const nodeScrollW = Math.ceil(node.scrollWidth);
    const nodeScrollH = Math.ceil(node.scrollHeight);
    const pixelW = Math.ceil(nodeScrollW * PIXEL_RATIO);
    const pixelH = Math.ceil(nodeScrollH * PIXEL_RATIO);

    const longImageDataUrl = await renderLongNodeToPng(node, {
      ...pngOptions,
      width: pixelW,
      height: pixelH,
    });

    setProgress('正在切分页面...');
    const longImg = await loadImageFromDataUrl(longImageDataUrl);

    const originY = measureContentTop(longImg, BLANK_ROW_BRIGHTNESS);

    const sliceResult = sliceLongImageByBlankRows(
      longImg,
      CONTENT_HEIGHT_AT_2X,
      MAX_BACKTRACK_PX,
      BLANK_ROW_BRIGHTNESS,
      safeCutLines,
      originY,
      keepRanges,
    );

    if (sliceResult.pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    setProgress('正在合成 A4 页面...');
    const pageDataUrls = await composeA4Pages(longImg, sliceResult.pages, sliceResult.longWidth, options.overlayImages);

    const totalPages = pageDataUrls.length;
    if (totalPages > 1 && totalPages <= MAX_STITCH_PAGES) {
      setProgress(`正在合并 ${totalPages} 页长图...`);
      const longDataUrl = await stitchA4PagesToLongImage(pageDataUrls);
      downloadDataUrl(longDataUrl, `${fileName}_共${totalPages}页.png`);
    } else {
      for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
        setProgress(`正在下载第 ${pageIdx + 1} / ${totalPages} 页...`);

        const pageNum = pageIdx + 1;
        const pageFileName = totalPages > 1
          ? `${fileName}_第${pageNum}页.png`
          : `${fileName}.png`;
        downloadDataUrl(pageDataUrls[pageIdx], pageFileName);

        if (pageIdx < totalPages - 1) {
          await new Promise<void>((resolve) => setTimeout(resolve, 100));
        }
      }
    }

    setProgress('导出完成');
    toast.success(totalPages > 1 && totalPages <= MAX_STITCH_PAGES
      ? `导出图片成功（共 ${totalPages} 页，已合并为一张长图）`
      : `导出图片成功（共 ${totalPages} 页）`);
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } catch (err: unknown) {
    logger.error('导出图片失败', err);
    const msg = err instanceof Error ? err.message : '未知错误';
    toast.error(`导出图片失败：${msg}`);
    throw err;
  } finally {
    if (hiddenInfo) {
      restorePrintOnlyElements(hiddenInfo);
    }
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

export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<void> {
  const { fileName = '导出图片', styleText, onProgress, onNodeReady } = options;

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;left:-20000px;top:0;width:auto;height:auto;max-height:none;overflow:visible;background:#fff;z-index:99999;';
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
    const contentWidthMm = PAGE_WIDTH_MM - PAGE_PADDING_MM * 2;
    const container = document.createElement('div');
    container.style.cssText = [
      `width: ${contentWidthMm}mm`,
      'box-sizing: border-box',
      'background: #fff',
      'margin: 0 auto',
      'padding: 0',
      'color: #1a202c',
      'font-size: 14px',
      'line-height: 1.6',
      'height: auto',
      'overflow: visible',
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

    if (onNodeReady) {
      const maybePromise = onNodeReady(container);
      if (maybePromise && typeof maybePromise.then === 'function') {
        await maybePromise;
      }
    }

    try {
      await preloadImagesToDataUrl(container);
    } catch (_e) { /* noop */ }

    walkAndInlineStyles(container);

    resetScroll();
    await waitForLayoutStable();

    if (!container.innerText || container.innerText.trim().length < 5) {
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    const width = Math.ceil(container.getBoundingClientRect().width);
    const height = container.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    setProgress('正在处理图片资源...');

    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      imagePlaceholder: TRANSPARENT_GIF,
      onImageErrorHandler: () => {},
    };

    setProgress('正在生成长图...');
    const safeCutLines = collectSafeCutLines(container, PIXEL_RATIO);
    const keepRanges = collectKeepTogetherRanges(container, PIXEL_RATIO);
    const containerScrollW = Math.ceil(container.scrollWidth);
    const containerScrollH = Math.ceil(container.scrollHeight);
    const pixelW = Math.ceil(containerScrollW * PIXEL_RATIO);
    const pixelH = Math.ceil(containerScrollH * PIXEL_RATIO);
    const longImageDataUrl = await renderLongNodeToPng(container, {
      ...pngOptions,
      width: pixelW,
      height: pixelH,
    });

    setProgress('正在切分页面...');
    const longImg = await loadImageFromDataUrl(longImageDataUrl);

    const originY = measureContentTop(longImg, BLANK_ROW_BRIGHTNESS);

    const sliceResult = sliceLongImageByBlankRows(
      longImg,
      CONTENT_HEIGHT_AT_2X,
      MAX_BACKTRACK_PX,
      BLANK_ROW_BRIGHTNESS,
      safeCutLines,
      originY,
      keepRanges,
    );

    if (sliceResult.pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    setProgress('正在合成 A4 页面...');
    const pageDataUrls = await composeA4Pages(longImg, sliceResult.pages, sliceResult.longWidth, options.overlayImages);

    const totalPages = pageDataUrls.length;
    if (totalPages > 1 && totalPages <= MAX_STITCH_PAGES) {
      setProgress(`正在合并 ${totalPages} 页长图...`);
      const longDataUrl = await stitchA4PagesToLongImage(pageDataUrls);
      downloadDataUrl(longDataUrl, `${fileName}_共${totalPages}页.png`);
    } else {
      for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
        setProgress(`正在下载第 ${pageIdx + 1} / ${totalPages} 页...`);

        const pageNum = pageIdx + 1;
        const pageFileName = totalPages > 1
          ? `${fileName}_第${pageNum}页.png`
          : `${fileName}.png`;
        downloadDataUrl(pageDataUrls[pageIdx], pageFileName);

        if (pageIdx < totalPages - 1) {
          await new Promise<void>((resolve) => setTimeout(resolve, 100));
        }
      }
    }

    setProgress('导出完成');
    toast.success(totalPages > 1 && totalPages <= MAX_STITCH_PAGES
      ? `导出图片成功（共 ${totalPages} 页，已合并为一张长图）`
      : `导出图片成功（共 ${totalPages} 页）`);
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
