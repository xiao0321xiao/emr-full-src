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
  /**
   * 多页时是否把所有 A4 页合并为一张长图下载。
   * 默认 false：按 A4 逐页拆分为多张 PNG 下载（每页一张）。
   * 仅当调用方显式传 true 时才合并长图。
   */
  mergeToLongImage?: boolean;
  /**
   * 末页是否允许向下页边距借高度（默认允许）。
   * 病历/检查单等末页只有签名或公章时会占满一页空白，借 20mm 可把签名收进前一页；
   * 但综合报告这类需要与打印件逐页一致的文档应传 false，否则会出现
   * 「导出 3 页、打印 4 页」的分页差异。
   */
  allowLastPageBorrow?: boolean;
  /**
   * 页脚左下角机构名。传入后页脚改为「左下机构名 + 右下页码」，
   * 与打印件 @page 页边距盒一致；不传则保持原来的居中页码。
   */
  footerLeftText?: string;
  /** 不分页，直接把整段内容导出为一张连续长图（不插入 A4 空白页） */
  continuous?: boolean;
  /**
   * 用系统「选择文件夹」窗口保存：点击导出时立即弹出文件夹选择框，
   * 生成完成后把每一页 PNG 写入选中的目录。超过 2 页也不会被浏览器
   * 连续下载拦截，用户能明确选择保存路径。
   */
  saveToDirectory?: boolean;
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
    return renderNodeToPng(node, {
      ...baseOptions,
      width: width / pixelRatio,
      height: height / pixelRatio,
    });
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
        width: width / pixelRatio,
        height: segH,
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

/**
 * 门诊病历末页只有签名/公章放不下时，做一次轻微纵向压缩。
 * 只压缩正文行距、段间距和列表内边距，字号与 42mm 公章尺寸保持不变，
 * 避免把整块签名区推成只盖一个章的空白第二页。
 */
const compactClinicSignatureOverflow = async (node: HTMLElement): Promise<void> => {
  if (!node.querySelector('.signatures-wrap, .per-sig-stamp')) return;

  const widthPx = node.getBoundingClientRect().width;
  if (widthPx <= 0) return;
  const pxPerMm = widthPx / (PAGE_WIDTH_MM - PAGE_PADDING_MM * 2);
  // 允许正文占用下页边距，公章仍完整落在纸张内
  const maxHeightPx = (PAGE_HEIGHT_MM - PAGE_PADDING_MM * 2 + PAGE_PADDING_MM) * pxPerMm;

  const overflow = node.scrollHeight - maxHeightPx;
  if (overflow <= 0 || overflow > 160) return;

  const applyCompact = async (lineHeight: string): Promise<void> => {
    node.querySelectorAll<HTMLElement>('.section').forEach((el) => {
      el.style.setProperty('margin-bottom', '0px', 'important');
    });
    node.querySelectorAll<HTMLElement>('.indent-list > div, .neuro-item, .number-list > div').forEach((el) => {
      el.style.setProperty('padding-top', '0px', 'important');
      el.style.setProperty('padding-bottom', '0px', 'important');
    });
    node.querySelectorAll<HTMLElement>('.section-body').forEach((el) => {
      el.style.setProperty('line-height', lineHeight, 'important');
    });
    node.querySelectorAll<HTMLElement>('.signatures-row').forEach((el) => {
      el.style.setProperty('margin-top', '0px', 'important');
    });
    await waitForLayoutStable();
  };

  // 先轻微压缩；不够再逐级收紧，最多三档，避免把正文挤得过密
  for (const lineHeight of ['1.25', '1.18', '1.12']) {
    await applyCompact(lineHeight);
    if (node.scrollHeight <= maxHeightPx + 2) return;
  }
};

const downloadDataUrl = (dataUrl: string, fileName: string): void => {  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/** 把 dataURL 图片写入系统选择器选中的文件夹；用于多页导出避免连续下载被拦截 */
const saveDataUrlToDirectory = async (
  dirHandle: any,
  dataUrl: string,
  fileName: string,
): Promise<void> => {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
};

const pickExportDirectory = async (): Promise<any | null> => {
  const picker = (window as unknown as { showDirectoryPicker?: (opts?: Record<string, unknown>) => Promise<any> }).showDirectoryPicker;
  if (typeof picker !== 'function') return null;
  try {
    return await picker.call(window, { id: 'emr-export-images', mode: 'readwrite' });
  } catch (err: unknown) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'AbortError') return null;
    throw err;
  }
};

export function walkAndInlineStyles(root: HTMLElement): void {
  if (!root) return;
  const walk = (el: Element): void => {
    if (!(el instanceof HTMLElement)) return;
    const computed = window.getComputedStyle(el);
    let inline = '';
    const isImg = el.tagName === 'IMG';
    const props = [
      // 文字
      'font-size', 'font-weight', 'font-family', 'font-style', 'line-height',
      'color', 'text-align', 'text-indent', 'text-decoration', 'text-transform',
      'text-align-last',
      'letter-spacing', 'white-space', 'word-break', 'word-wrap', 'overflow-wrap', 'text-overflow',
      'list-style', 'list-style-type', 'list-style-position',
      // 布局 / 定位
      'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'float', 'clear',
      'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis',
      'justify-content', 'align-items', 'align-self', 'align-content',
      'gap', 'row-gap', 'column-gap', 'order',
      'grid-template-columns', 'grid-column', 'grid-row',
      // 盒模型
      'margin', 'padding', 'box-sizing', 'overflow', 'overflow-x', 'overflow-y',
      'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
      'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
      'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
      'border-radius', 'max-width', 'min-width', 'max-height', 'min-height',
      'border-collapse', 'border-spacing',
      // 视觉
      'background-color', 'background-image', 'background-size', 'background-repeat', 'background-position',
      'object-fit', 'vertical-align', 'opacity', 'box-shadow',
      'border',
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

/**
 * 把源文档（通常是隐藏 iframe）里的 <style>/<link> 样式表复制到主文档 head。
 * 病程页导出时先把完整 HTML 写入 iframe，再取出 body 交给截图链路；body 一旦脱离
 * iframe，iframe 内的样式表不再作用于主文档，会导致小节标题、字段分区、签名块等
 * class 样式在导出图中丢失。复制过来供克隆截图读取，用完由调用方移除。
 */
const adoptSourceStyles = (srcDoc: Document): HTMLElement[] => {
  const adopted: HTMLElement[] = [];
  const styleEls = srcDoc.querySelectorAll('style');
  for (let i = 0; i < styleEls.length; i += 1) {
    const text = (styleEls[i] as HTMLStyleElement).textContent;
    if (!text || !text.trim()) continue;
    const el = document.createElement('style');
    el.textContent = text;
    document.head.appendChild(el);
    adopted.push(el);
  }
  const linkEls = srcDoc.querySelectorAll('link[rel="stylesheet"]');
  for (let i = 0; i < linkEls.length; i += 1) {
    const href = linkEls[i].getAttribute('href');
    if (!href) continue;
    const el = document.createElement('link');
    el.rel = 'stylesheet';
    el.href = href;
    document.head.appendChild(el);
    adopted.push(el);
  }
  return adopted;
};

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

const measureContentWidth = (
  img: HTMLImageElement,
  threshold: number,
): { contentLeft: number; contentWidth: number } => {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { contentLeft: 0, contentWidth: img.naturalWidth };
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const width = canvas.width;
  const height = canvas.height;
  const isColumnAllWhite = (x: number): boolean => {
    for (let y = 0; y < height; y += 2) {
      const idx = (y * width + x) * 4;
      if (data[idx + 3] === 0) continue;
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      if (brightness < threshold) return false;
    }
    return true;
  };
  let contentLeft = 0;
  for (let x = 0; x < width; x += 1) {
    if (!isColumnAllWhite(x)) { contentLeft = x; break; }
  }
  let contentRight = width;
  for (let x = width - 1; x >= 0; x -= 1) {
    if (!isColumnAllWhite(x)) { contentRight = x + 1; break; }
  }
  if (contentLeft >= contentRight) return { contentLeft: 0, contentWidth: width };
  return { contentLeft, contentWidth: contentRight - contentLeft };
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
      '.chart-block, .report-keep-together, .report-footer, .report-header, .signatures-wrap, [data-export-keep-together]',
    ),
  )
    .map((el) => {
      const rect = el.getBoundingClientRect();
      const start = Math.round((rect.top - nodeRect.top + scrollTop) * pixelRatio);
      const end = Math.round((rect.bottom - nodeRect.top + scrollTop) * pixelRatio);
      return { start, end };
    })
    .filter((range) => range.end - range.start > 20);

  // 小标题不许单独留在页底（标题在上一页、内容全在下一页）：
  // 把标题和紧随其后的内容开头绑成一个不可切范围。
  const headingEls = Array.from(
    node.querySelectorAll<HTMLElement>('.print-section-title, .print-title, [data-export-keep-with-next]'),
  );
  for (const el of headingEls) {
    const rect = el.getBoundingClientRect();
    const next = el.nextElementSibling as HTMLElement | null;
    const nextTop = next ? next.getBoundingClientRect().top : rect.bottom;
    const start = Math.round((rect.top - nodeRect.top + scrollTop) * pixelRatio);
    const end =
      Math.round((Math.max(rect.bottom, nextTop) - nodeRect.top + scrollTop) * pixelRatio) +
      Math.round(56 * pixelRatio);
    if (end - start > 20) ranges.push({ start, end });
  }

  // 落款签名块（主试人/报告日期等）单独被切到下一页时，末页只剩两行签名，
  // 看起来像半张空白纸。把它紧邻其上的内容块绑成同一段不可切范围，
  // 一起翻页（Total 页数不变，但末页至少有实质内容）。
  const tailEls = Array.from(node.querySelectorAll<HTMLElement>('.report-signature-tail'));
  for (const el of tailEls) {
    const rect = el.getBoundingClientRect();
    const sigStart = Math.round((rect.top - nodeRect.top + scrollTop) * pixelRatio);
    const sigEnd = Math.round((rect.bottom - nodeRect.top + scrollTop) * pixelRatio);
    if (sigEnd <= sigStart) continue;
    let attachStart: number | null = null;
    let attachEnd = -1;
    for (const range of ranges) {
      // 只吸附高度不超过一屏三分之一的近邻块，避免把整段正文一起推到下一页
      if (range.end > sigStart || sigStart - range.end > 320) continue;
      if ((range.end - range.start) / pixelRatio > 220) continue;
      if (range.end > attachEnd) {
        attachEnd = range.end;
        attachStart = range.start;
      }
    }
    if (attachStart !== null) ranges.push({ start: attachStart, end: sigEnd });
  }

  ranges.sort((a, b) => a.start - b.start);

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

  // 段落自动换行后，一个 div 内部仍有很多行。只取块级元素边界会导致
  // 找不到靠近页底的切点时退回“按像素硬切”，把一行字拦腰截断。
  // 用 Range 拿到每个文本行盒的底边，作为真正的行级安全切点。
  const textWalker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const lineRange = document.createRange();
  let textNode = textWalker.nextNode();
  while (textNode) {
    if (textNode.nodeValue && textNode.nodeValue.trim()) {
      lineRange.selectNodeContents(textNode);
      Array.from(lineRange.getClientRects()).forEach((rect) => {
        addY(rect.bottom);
      });
    }
    textNode = textWalker.nextNode();
  }

  const blockSelector = 'p, div, section, article, h1, h2, h3, h4, h5, h6, ul, ol, li, blockquote, pre';
  const blocks = node.querySelectorAll<HTMLElement>(blockSelector);

  // 这些块内部不允许切页：图表、得分梯度整段、签名区、报告头部。
  // 否则会把“标准分/严重程度/图例”拆到下一页，出现页首孤立文字。
  const keepTogetherBlocks = Array.from(
    node.querySelectorAll<HTMLElement>(
      '.chart-block, .report-keep-together, .report-footer, .report-header, .signatures-wrap, [data-export-keep-together]',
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
  lastPageExtraHeight = 0,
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

    // 最后一页允许向下借用 A4 下页边距（默认 20mm），避免正文只剩一两行时
    // 把签名/公章整块推到空白第二页，同时保证内容不越过纸张底边。
    const lastPageLimit = currentStart + pageContentHeight + lastPageExtraHeight;
    if (height <= lastPageLimit) {
      if (!isRangeAllWhite(data, width, currentStart, height, blankThreshold)) {
        pages.push({ startY: currentStart, endY: height });
      }
      break;
    }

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
      cutY = Math.max(currentStart + 20, coveringKeep.start - 20);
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

    // 无论切点来自行盒底边、块边界还是硬切，都再吸附到最近的整行空白处。
    // 行盒底边在少数行高小于字身高度时会落在字形内部，直接切会把下一行
    // 的笔画顶端截掉；吸附到空白行可保证上下两页都不出现半行残字。
    const snapLimit = Math.max(currentStart + 20, cutY - 72);
    for (let y = cutY; y >= snapLimit; y -= 1) {
      if (isRowAllWhite(data, width, y, blankThreshold)) {
        cutY = y + 1;
        break;
      }
    }
    if (!isRowAllWhite(data, width, cutY - 1, blankThreshold)) {
      for (let y = cutY + 1; y <= Math.min(height - 1, cutY + 24); y += 1) {
        if (isRowAllWhite(data, width, y, blankThreshold)) {
          cutY = y + 1;
          break;
        }
      }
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
  footerLeftText?: string,
): Promise<string[]> => {
  const results: string[] = [];
  const totalPages = slices.length;
  const contentMaxW = A4_WIDTH_PX_AT_2X - PADDING_PX_AT_2X * 2;

  // 先测出实际内容宽度，再统一缩放到 A4 正文宽度；横向固定从 20mm 处起排。
  // 不能按图片原始宽度直接等比，否则 html-to-image 多倍采样后的空白边会被算进去。
  const { contentLeft, contentWidth } = measureContentWidth(longImg, BLANK_ROW_BRIGHTNESS);
  const scale = contentWidth > 0 ? contentMaxW / contentWidth : 1;
  const drawW = contentMaxW;
  const offsetX = PADDING_PX_AT_2X;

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

    // 打印件页脚是「左下机构名 + 右下页码」（@page 页边距盒），导出图片必须同版式，
    // 否则同一份报告打印出来有机构名、导出图上没有。
    if (footerLeftText) {
      outCtx.textAlign = 'left';
      outCtx.fillText(footerLeftText, PADDING_PX_AT_2X, A4_HEIGHT_PX_AT_2X - FOOTER_BOTTOM);
      outCtx.textAlign = 'right';
      outCtx.fillText(
        `第 ${i + 1} 页 共 ${totalPages} 页`,
        A4_WIDTH_PX_AT_2X - PADDING_PX_AT_2X,
        A4_HEIGHT_PX_AT_2X - FOOTER_BOTTOM,
      );
    } else {
      outCtx.textAlign = 'center';
      outCtx.fillText(
        `第 ${i + 1} 页 共 ${totalPages} 页`,
        A4_WIDTH_PX_AT_2X / 2,
        A4_HEIGHT_PX_AT_2X - FOOTER_BOTTOM,
      );
    }

    results.push(outCanvas.toDataURL('image/png'));
  }

  return results;
};

interface CanvasSwap {
  canvas: HTMLCanvasElement;
  img: HTMLImageElement;
  parent: Node;
  nextSibling: Node | null;
}

/**
 * html-to-image 克隆 DOM 时不会自动捕获 canvas 位图，导出图片里图表会空白。
 * 导出前把源节点内的 canvas 用其 toDataURL 位图替换成 <img>，导出后再换回 canvas。
 * 仅处理同源、可正常序列化的 canvas；失败的 canvas 保留不动。
 */
const replaceCanvasesInNode = (root: HTMLElement): CanvasSwap[] => {
  const swaps: CanvasSwap[] = [];
  root.querySelectorAll('canvas').forEach((cvs) => {
    const canvas = cvs as HTMLCanvasElement;
    const w = canvas.width;
    const h = canvas.height;
    let dataUrl = '';
    try {
      if (w > 0 && h > 0) dataUrl = canvas.toDataURL('image/png');
    } catch {
      dataUrl = '';
    }
    if (!dataUrl || dataUrl === 'data:,') return;
    const parent = canvas.parentNode;
    if (!parent) return;
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = '';
    img.style.width = `${canvas.clientWidth || w}px`;
    img.style.height = `${canvas.clientHeight || h}px`;
    img.style.display = 'block';
    img.style.maxWidth = 'none';
    img.style.maxHeight = 'none';
    img.style.verticalAlign = 'top';
    img.style.objectFit = 'fill';
    swaps.push({ canvas, img, parent, nextSibling: canvas.nextSibling });
    parent.replaceChild(img, canvas);
  });
  return swaps;
};

const restoreCanvases = (swaps: CanvasSwap[]): void => {
  swaps.forEach((swap) => {
    try {
      swap.parent.replaceChild(swap.canvas, swap.img);
    } catch {
      // 节点已被移除时忽略
    }
  });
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
    /* 2px 及以上的底线是文书里的分隔横线（如住院证标题下那条），不是填空占位线，必须保留 */
    const bw = parseFloat(getComputedStyle(el).borderBottomWidth || '0') || 0;
    if (h <= 6 && !txt && !hasChildren && bw < 2) {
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
  // .print-hide / .print:hidden 是屏幕专用元素（工具条、报告内容开关、AI 校对清单等），
  // 导出图片走的是屏幕 DOM，若不在这里显式隐藏，这些控件会一起被截图带进 A4 图里。
  node.querySelectorAll<HTMLElement>('.export-hide-footer, .report-footer-static, .print-hide, .print\\:hidden').forEach((el) => {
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

  /* 必须在点击后的第一时间弹出系统文件夹选择框，保留用户手势；
     生成完再弹会被浏览器判定为非用户操作而拒绝。 */
  let saveDirHandle: any = null;
  if (options.saveToDirectory) {
    const hasPicker = typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === 'function';
    if (hasPicker) {
      saveDirHandle = await pickExportDirectory();
      if (!saveDirHandle) return;
    }
  }

  const parentNode = node.parentNode;
  const nextSibling = node.nextSibling;
  const prevStyle = node.getAttribute('style') || '';
  // 截图前快照后代元素原始内联样式，导出后还原，避免内联计算样式残留在受控页面上
  const styleSnap: Array<[HTMLElement, string | null]> = [];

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
    for (let i = 0; i < styleSnap.length; i += 1) {
      const snap = styleSnap[i];
      const snapEl = snap[0];
      const snapOrig = snap[1];
      if (snapOrig === null) {
        snapEl.removeAttribute('style');
      } else {
        snapEl.setAttribute('style', snapOrig);
      }
    }
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
  };

  let hiddenInfo: ReturnType<typeof hidePrintOnlyElements> | null = null;
  let canvasSwaps: CanvasSwap[] = [];
  let adoptedStyles: HTMLElement[] = [];

  try {
    // 移动前先记录源文档：节点被 appendChild 到主文档 overlay 后，ownerDocument
    // 会变为当前主文档，必须在此之前抓取，否则 iframe 内 <style>/<link> 无法迁移
    const sourceDoc = node.ownerDocument || document;
    const ownerWin = sourceDoc.defaultView || window;

    overlay.appendChild(node);

    // 若节点来自隐藏 iframe，把 iframe 内样式表复制到主文档，避免脱离后 class 样式丢失
    if (sourceDoc !== document) {
      try {
        adoptedStyles = adoptSourceStyles(sourceDoc);
      } catch (styleErr: unknown) {
        logger.warn('复制源文档样式表失败，继续导出', styleErr);
      }
    }

    if (sourceDoc.documentElement) {
      sourceDoc.documentElement.style.setProperty('height', 'auto', 'important');
      sourceDoc.documentElement.style.setProperty('overflow', 'visible', 'important');
      sourceDoc.documentElement.style.setProperty('max-height', 'none', 'important');
    }
    if (sourceDoc.body) {
      sourceDoc.body.style.setProperty('height', 'auto', 'important');
      sourceDoc.body.style.setProperty('overflow', 'visible', 'important');
      sourceDoc.body.style.setProperty('max-height', 'none', 'important');
      sourceDoc.body.style.setProperty('margin', '0', 'important');
      sourceDoc.body.style.setProperty('padding', '0', 'important');
    }

    const contentWidthMm = PAGE_WIDTH_MM - PAGE_PADDING_MM * 2;
    if (options.continuous) {
      /* 连续长图不经过 A4 页面合成，必须自己留出左右 20mm 页边距，
         否则内容会顶到图片最左边、右边只剩浏览器默认空白。 */
      node.style.setProperty('width', `${PAGE_WIDTH_MM}mm`, 'important');
      node.style.setProperty('padding', `${PAGE_PADDING_MM}mm`, 'important');
    } else {
      node.style.setProperty('width', `${contentWidthMm}mm`, 'important');
      node.style.setProperty('padding', '0', 'important');
    }
    node.style.setProperty('box-sizing', 'border-box', 'important');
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

    // canvas 图表先序列化成位图 <img>，避免导出图片里图表空白
    canvasSwaps = replaceCanvasesInNode(node);

    // 先快照后代原始内联样式，再把计算样式内联到元素，避免 html-to-image
    // 克隆脱离文档后自定义 class/小节标题、字段分区样式丢失；导出后由 restore 还原
    const snapWalker = (el: Element): void => {
      if (!(el instanceof HTMLElement)) return;
      styleSnap.push([el, el.getAttribute('style')]);
      for (let i = 0; i < el.children.length; i += 1) {
        snapWalker(el.children[i]);
      }
    };
    for (let i = 0; i < node.children.length; i += 1) {
      snapWalker(node.children[i]);
    }
    walkAndInlineStyles(node);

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

    // 连续长图：整段内容一次输出，不按 A4 切页，页面之间不会留下半页空白
    if (options.continuous) {
      setProgress('正在生成连续长图...');
      downloadDataUrl(longImageDataUrl, `${fileName}.png`);
      setProgress('导出完成');
      toast.success('导出长图成功');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      return;
    }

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
      options.allowLastPageBorrow === false ? 0 : PADDING_PX_AT_2X,
    );

    if (sliceResult.pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    setProgress('正在合成 A4 页面...');
    const pageDataUrls = await composeA4Pages(longImg, sliceResult.pages, sliceResult.longWidth, options.overlayImages, options.footerLeftText);

    const totalPages = pageDataUrls.length;
    const shouldMerge = options.mergeToLongImage === true
      && totalPages > 1
      && totalPages <= MAX_STITCH_PAGES;
    if (saveDirHandle) {
      for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
        setProgress(`正在保存第 ${pageIdx + 1} / ${totalPages} 页...`);
        const pageNum = pageIdx + 1;
        const pageFileName = totalPages > 1
          ? `${fileName}_第${pageNum}页.png`
          : `${fileName}.png`;
        await saveDataUrlToDirectory(saveDirHandle, pageDataUrls[pageIdx], pageFileName);
      }
    } else if (shouldMerge) {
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
    toast.success(shouldMerge
      ? `导出图片成功（共 ${totalPages} 页，已合并为一张长图）`
      : `导出图片成功（共 ${totalPages} 页）`);
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } catch (err: unknown) {
    logger.error('导出图片失败', err);
    const msg = err instanceof Error ? err.message : '未知错误';
    toast.error(`导出图片失败：${msg}`);
    throw err;
  } finally {
    restoreCanvases(canvasSwaps);
    if (hiddenInfo) {
      restorePrintOnlyElements(hiddenInfo);
    }
    restore();
    for (let i = 0; i < adoptedStyles.length; i += 1) {
      const el = adoptedStyles[i];
      if (el.parentNode) el.parentNode.removeChild(el);
    }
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
  /** 只返回 dataURL，不触发浏览器下载（供邮件内嵌使用） */
  returnDataUrls?: boolean;
  /** 静默渲染：不显示“正在生成图片”遮罩 */
  silent?: boolean;
}

export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<string[] | void> {
  const { fileName = '导出图片', styleText, onProgress, onNodeReady, returnDataUrls, silent } = options;

  /* 多页导出先选文件夹，再慢慢生成；避免生成后连续下载被浏览器拦截 */
  let saveDirHandle: any = null;
  if (options.saveToDirectory && !returnDataUrls) {
    const hasPicker = typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === 'function';
    if (hasPicker) {
      saveDirHandle = await pickExportDirectory();
      if (!saveDirHandle) return;
    }
  }

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;left:-20000px;top:0;width:auto;height:auto;max-height:none;overflow:visible;background:#fff;z-index:99999;';
  const loadingText = document.createElement('div');
  loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:100000;';
  loadingText.textContent = '正在生成图片...';
  document.body.appendChild(overlay);
  if (!silent) document.body.appendChild(loadingText);

  const setProgress = (text: string): void => {
    if (!silent) loadingText.textContent = text;
    if (onProgress) onProgress(text);
  };

  let htmlCanvasSwaps: CanvasSwap[] = [];
  const cleanup = (): void => {
    restoreCanvases(htmlCanvasSwaps);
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

    // 打印模板里 .print-paper 自带 20mm 内边距；导出容器本身已经按 A4 正文宽度
    // （210mm - 左右各 20mm）收敛。若不去掉模板内边距，会变成 40mm 双层留白，
    // 导出图的左右与上下页边距都会明显大于打印/显示页。
    body.querySelectorAll<HTMLElement>('.print-paper, .a4-report-page').forEach((el) => {
      el.style.setProperty('padding', '0', 'important');
      el.style.setProperty('max-width', 'none', 'important');
      el.style.setProperty('width', '100%', 'important');
      el.style.setProperty('margin', '0', 'important');
      el.style.setProperty('min-height', 'auto', 'important');
    });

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

    htmlCanvasSwaps = replaceCanvasesInNode(container);

    await waitForLayoutStable();
    await compactClinicSignatureOverflow(container);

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
      options.allowLastPageBorrow === false ? 0 : PADDING_PX_AT_2X,
    );

    if (sliceResult.pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    setProgress('正在合成 A4 页面...');
    const pageDataUrls = await composeA4Pages(longImg, sliceResult.pages, sliceResult.longWidth, options.overlayImages, options.footerLeftText);

    if (returnDataUrls) {
      setProgress('导出完成');
      return pageDataUrls;
    }

    const totalPages = pageDataUrls.length;
    const shouldMerge = options.mergeToLongImage === true
      && totalPages > 1
      && totalPages <= MAX_STITCH_PAGES;
    if (saveDirHandle) {
      for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
        setProgress(`正在保存第 ${pageIdx + 1} / ${totalPages} 页...`);
        const pageNum = pageIdx + 1;
        const pageFileName = totalPages > 1
          ? `${fileName}_第${pageNum}页.png`
          : `${fileName}.png`;
        await saveDataUrlToDirectory(saveDirHandle, pageDataUrls[pageIdx], pageFileName);
      }
    } else if (shouldMerge) {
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
    toast.success(saveDirHandle
      ? `已保存到所选文件夹（共 ${totalPages} 页）`
      : shouldMerge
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
