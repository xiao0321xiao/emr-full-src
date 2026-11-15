import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

/* ============================================================
 * 常量
 * ========================================================== */

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_MM = 20; // 上下左右统一 20mm

// A4 @ 96dpi: 210mm ≈ 794px, 297mm ≈ 1123px
const PAGE_WIDTH_PX = 794;
const PAGE_HEIGHT_PX = 1123;
const PADDING_PX = (PAGE_PADDING_MM / PAGE_WIDTH_MM) * PAGE_WIDTH_PX; // ≈ 75.6px

const PIXEL_RATIO = 3;

/* ============================================================
 * 颜色转换：oklch / oklab / color-mix → #hex
 * ========================================================== */

const colorCache = new Map<string, string>();

/**
 * 将任意 CSS 颜色值转换为 #hex 格式。
 * - #rgb / #rrggbb / #rrggbbaa → 原样返回
 * - rgb() / rgba() → 解析转 #hex
 * - oklch() / oklab() / color-mix() / 其他 → 临时 div 实测 getComputedStyle
 *   若返回 rgb → 转 hex；仍不行则降级为近似色
 * 带缓存，避免重复计算。
 */
export function convertColorToHex(colorStr: string): string {
  if (!colorStr || colorStr === 'transparent' || colorStr === 'initial' || colorStr === 'inherit') {
    return colorStr;
  }
  const trimmed = colorStr.trim();
  if (colorCache.has(trimmed)) return colorCache.get(trimmed)!;

  let result = trimmed;

  // 已经是 #hex → 直接返回
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    colorCache.set(trimmed, trimmed);
    return trimmed;
  }

  // rgb() / rgba() → 转 #hex
  const rgbMatch = trimmed.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/i,
  );
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1], 10);
    const g = parseInt(rgbMatch[2], 10);
    const b = parseInt(rgbMatch[3], 10);
    const a = rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1;
    const toHex = (n: number): string => Math.round(Math.max(0, Math.min(255, n)))
      .toString(16).padStart(2, '0');
    if (a < 1) {
      result = `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(Math.round(a * 255))}`;
    } else {
      result = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
    colorCache.set(trimmed, result);
    return result;
  }

  // 其他格式（oklch / oklab / color-mix / hsl 等）→ 用临时 div 实测
  try {
    const tmp = document.createElement('div');
    tmp.style.color = trimmed;
    tmp.style.position = 'absolute';
    tmp.style.visibility = 'hidden';
    tmp.style.pointerEvents = 'none';
    tmp.style.left = '-9999px';
    tmp.style.top = '-9999px';
    document.body.appendChild(tmp);
    const computed = getComputedStyle(tmp).color;
    document.body.removeChild(tmp);

    // 如果浏览器转成了 rgb → 递归解析
    if (computed && computed.startsWith('rgb')) {
      const fromRgb = convertColorToHex(computed);
      colorCache.set(trimmed, fromRgb);
      return fromRgb;
    }
    // 如果还是 oklch / oklab → 降级近似：用更稳妥的黑白兜底
    logger.warn('颜色转换失败，使用兜底色', trimmed, computed);
    result = '#000000';
  } catch (_e) {
    result = '#000000';
  }

  colorCache.set(trimmed, result);
  return result;
}

/* ============================================================
 * 图片预加载：把所有 img 的 src 转成 base64 dataURL
 * ========================================================== */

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
        const isDataUrl = originalSrc.startsWith('data:');
        const isSameOrigin = originalSrc.startsWith(window.location.origin)
          || originalSrc.startsWith('/');
        if (!isDataUrl && !isSameOrigin) {
          loader.crossOrigin = 'anonymous';
        }
        loader.onload = async () => {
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
              // 等待图片解码完成，确保像素已经渲染到布局系统
              if (typeof img.decode === 'function') {
                try {
                  await img.decode();
                } catch (_d) { /* decode 失败不阻塞导出 */ }
              }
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
      }),
    );
  });
  await Promise.all(promises);
  // 再等一帧布局重排，确保所有 base64 图片替换后整体布局稳定
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
};

/* ============================================================
 * 样式内联：遍历元素，把 getComputedStyle 写入 inline style
 * ========================================================== */

// 需要内联的 CSS 属性（camelCase，对应 element.style 的属性名）
const INLINE_PROPS: string[] = [
  // 文字
  'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
  'color', 'textAlign', 'textDecoration', 'lineHeight',
  'letterSpacing', 'whiteSpace', 'wordBreak', 'textIndent',
  'orphans', 'widows', 'wordWrap', 'overflowWrap',
  // 布局 / flex
  'display', 'flexDirection', 'flexWrap',
  'justifyContent', 'alignItems', 'alignSelf',
  'gap', 'flex', 'flexShrink', 'flexGrow',
  // 尺寸
  'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight',
  // padding
  'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  // margin
  'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  // border
  'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft',
  'borderCollapse', 'borderSpacing',
  // 背景
  'background', 'backgroundColor',
  // 定位
  'position', 'top', 'left', 'right', 'bottom', 'transform',
  // 溢出
  'overflow', 'overflowX', 'overflowY',
  // 其他
  'boxSizing', 'opacity', 'verticalAlign',
];

// 颜色属性（需要强制转 hex）
const COLOR_PROPS = new Set([
  'color',
  'backgroundColor',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderColor',
  'outlineColor',
  'fill',
  'stroke',
]);

/**
 * 判断字符串值是否包含 oklch / oklab / color-mix 等 html-to-image 可能不支持的颜色函数。
 */
const hasModernColorFn = (value: string): boolean => {
  if (!value) return false;
  return /oklch|oklab|color-mix|lab|lch|ok\s*\(/i.test(value);
};

/**
 * 递归遍历 root 下所有元素，把 computed style 内联到元素上，
 * 同时移除 class 和 style 标签，避免外部 CSS 干扰 html-to-image。
 */
export function walkAndInlineStyles(root: HTMLElement): void {
  const processElement = (el: HTMLElement): void => {
    const cs = getComputedStyle(el);

    for (const prop of INLINE_PROPS) {
      try {
        const value = (cs as unknown as Record<string, string>)[prop];
        if (value !== undefined && value !== null && value !== '') {
          // 颜色属性 → 强制转 hex
          if (COLOR_PROPS.has(prop)) {
            (el.style as unknown as Record<string, string>)[prop] = convertColorToHex(value);
          } else if (hasModernColorFn(value)) {
            // 非颜色属性但含现代颜色函数（如 background 简写）→ 尝试整体转换
            // 大部分简写无法直接转，只在值本身是纯颜色时才转
            // 这里做兜底：如果值以 oklch/oklab/color-mix 开头，尝试整体转换
            if (/^\s*(oklch|oklab|color-mix|lab|lch)\s*\(/i.test(value)) {
              (el.style as unknown as Record<string, string>)[prop] = convertColorToHex(value);
            } else {
              (el.style as unknown as Record<string, string>)[prop] = value;
            }
          } else {
            (el.style as unknown as Record<string, string>)[prop] = value;
          }
        }
      } catch (_e) {
        // 个别属性可能只读或不支持设置，忽略
      }
    }

    // 移除 class，避免外部 CSS 继续影响
    if (el.classList) {
      el.classList.value = '';
    }
    el.removeAttribute('class');
  };

  // 处理根元素自身
  processElement(root);

  // 递归处理所有子元素
  const allElements = root.querySelectorAll('*');
  allElements.forEach((el: Element) => {
    processElement(el as HTMLElement);
  });

  // 移除所有 style 标签
  const styleEls = root.querySelectorAll('style');
  styleEls.forEach((s: Element) => {
    s.remove();
  });
}

/* ============================================================
 * 离屏 stage 创建
 * ========================================================== */

function createStage(): HTMLElement {
  const stage = document.createElement('div');
  stage.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'margin:0',
    'padding:0',
    'transform:none',
    'width:794px',
    'height:auto',
    'background:#fff',
    'z-index:999999',
    'border:none',
    'overflow:visible',
    'pointer-events:none',
    'box-sizing:border-box',
  ].join(';') + ';';
  document.body.appendChild(stage);
  return stage;
}

/**
 * 重置 clone 的 box 样式，使其成为标准的 A4 内容容器：
 * - 清除原有 padding / margin / width / min-height
 * - 重设为 width:794px (border-box)，padding: 20mm 上下左右
 */
function resetCloneBox(clone: HTMLElement): void {
  // 先清掉原有值
  clone.style.margin = '0';
  clone.style.padding = '0';
  clone.style.width = 'auto';
  clone.style.minWidth = '0';
  clone.style.maxWidth = 'none';
  clone.style.minHeight = 'auto';
  clone.style.maxHeight = 'none';
  clone.style.height = 'auto';

  // 定位清零
  clone.style.position = 'relative';
  clone.style.top = '0';
  clone.style.left = '0';
  clone.style.right = 'auto';
  clone.style.bottom = 'auto';
  clone.style.transform = 'none';

  // 显示相关
  clone.style.display = 'block';
  clone.style.visibility = 'visible';
  clone.style.opacity = '1';
  clone.style.overflow = 'visible';
  clone.style.background = '#fff';

  // 重设 A4 尺寸 + 统一 padding
  clone.style.boxSizing = 'border-box';
  clone.style.width = `${PAGE_WIDTH_PX}px`;
  clone.style.padding = `${PAGE_PADDING_MM}mm`;
  // 显式清零左右 margin，防止继承样式导致内容水平偏移/右侧被裁
  clone.style.marginLeft = '0';
  clone.style.marginRight = '0';
}

/* ============================================================
 * 截图：带多级降级重试
 * ========================================================== */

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

/* ============================================================
 * 下载单张图片
 * ========================================================== */

const downloadDataUrl = (dataUrl: string, fileName: string): void => {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

interface TableInfo {
  topPx: number;
  bottomPx: number;
  theadHeightPx: number;
  leftPx: number;
  widthPx: number;
}

const collectTableInfos = (root: HTMLElement): TableInfo[] => {
  const tables: TableInfo[] = [];
  const rootRect = root.getBoundingClientRect();
  const tableEls = root.querySelectorAll('table');
  for (let i = 0; i < tableEls.length; i += 1) {
    const table = tableEls[i] as HTMLTableElement;
    const tRect = table.getBoundingClientRect();
    const thead = table.querySelector('thead');
    let theadHeight = 0;
    if (thead) {
      const thRect = thead.getBoundingClientRect();
      theadHeight = thRect.height;
    } else {
      const firstRow = table.querySelector('tr');
      if (firstRow && firstRow.querySelector('th')) {
        const rRect = firstRow.getBoundingClientRect();
        theadHeight = rRect.height;
      }
    }
    if (tRect.height < 20 || theadHeight <= 0) continue;
    tables.push({
      topPx: tRect.top - rootRect.top,
      bottomPx: tRect.bottom - rootRect.top,
      theadHeightPx: theadHeight,
      leftPx: tRect.left - rootRect.left,
      widthPx: tRect.width,
    });
  }
  return tables;
};

/* ============================================================
 * 连续流像素裁切分页
 *
 * 长图 = stage 截图，stage 内含一个带 20mm padding 的 clone。
 * 每页：从长图中裁出「内容区高度」的一段，贴到白底 A4 画布的
 * 上下留白位置，左右留白也由画布提供。
 *
 * 第一页起点 y = paddingTop（clone 的顶部 padding 之后才是内容起点）
 * ========================================================== */

const autoCenterLongImage = async (
  longDataUrl: string,
  pageWidthPx: number,
  paddingSidePx: number,
  pixelRatio: number,
): Promise<string> => {
  if (!longDataUrl) {
    logger.warn('长图数据为空，跳过水平补偿', { pageWidthPx, paddingSidePx, pixelRatio });
    return longDataUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const contentTargetW = (pageWidthPx - paddingSidePx * 2) * pixelRatio;
      const srcW = img.width;
      const srcH = img.height;
      if (srcW <= contentTargetW + 1) {
        resolve(longDataUrl);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = srcW;
      canvas.height = srcH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(longDataUrl);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, srcW, srcH);
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(longDataUrl);
    img.src = longDataUrl;
  });
};

const paginateByContinuousCrop = (
  longDataUrl: string,
  pageWidthPx: number,
  pageHeightPx: number,
  paddingTopPx: number,
  paddingBottomPx: number,
  paddingSidePx: number,
  pixelRatio: number,
  tableInfos: TableInfo[] = [],
): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      const contentHeightPx = pageHeightPx - paddingTopPx - paddingBottomPx;
      const contentWidthPx = pageWidthPx - paddingSidePx * 2;

      const fullW = img.width;
      const fullH = img.height;

      const contentW = contentWidthPx * pixelRatio;
      const contentH = contentHeightPx * pixelRatio;
      const padTopPx = paddingTopPx * pixelRatio;
      const padBottomPx = paddingBottomPx * pixelRatio;
      const padSidePx = paddingSidePx * pixelRatio;
      const pageW = pageWidthPx * pixelRatio;
      const pageH = pageHeightPx * pixelRatio;

      const offsetX = Math.max(0, Math.floor((fullW - contentW) / 2));

      const imgTables = tableInfos.map((t) => ({
        topY: t.topPx * pixelRatio,
        bottomY: t.bottomPx * pixelRatio,
        theadH: t.theadHeightPx * pixelRatio,
        leftX: t.leftPx * pixelRatio,
        width: t.widthPx * pixelRatio,
      }));

      const pageCanvases: HTMLCanvasElement[] = [];
      let y = padTopPx;

      while (y < fullH - padBottomPx + 0.5) {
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

        const remaining = fullH - padBottomPx - y;
        let srcH = Math.min(contentH, Math.max(0, remaining));
        if (srcH <= 0) break;

        let pageContentStartY = y;
        let extraHeaderH = 0;

        for (const tbl of imgTables) {
          if (y > tbl.topY + tbl.theadH && y < tbl.bottomY) {
            extraHeaderH = tbl.theadH;
            break;
          }
        }

        if (extraHeaderH > 0) {
          srcH = Math.min(contentH - extraHeaderH, remaining);
          if (srcH <= 0) {
            y += contentH;
            continue;
          }
        }

        const srcX = Math.max(0, Math.min(offsetX, fullW - contentW));
        const srcWActual = Math.min(contentW, fullW - srcX);
        const dstX = padSidePx + (contentW - srcWActual) / 2;

        const contentDstY = padTopPx + extraHeaderH;

        ctx.drawImage(
          img,
          srcX,
          pageContentStartY,
          srcWActual,
          srcH,
          dstX,
          contentDstY,
          srcWActual,
          srcH,
        );

        if (extraHeaderH > 0) {
          for (const tbl of imgTables) {
            if (y > tbl.topY + tbl.theadH && y < tbl.bottomY) {
              const hdrSrcX = Math.max(0, Math.min(tbl.leftX, fullW - tbl.width));
              const hdrSrcW = Math.min(tbl.width, fullW - hdrSrcX);
              const hdrDstX = padSidePx + (tbl.leftX - offsetX);
              if (hdrDstX + hdrSrcW > 0 && hdrDstX < pageW) {
                ctx.drawImage(
                  img,
                  hdrSrcX,
                  tbl.topY,
                  hdrSrcW,
                  tbl.theadH,
                  hdrDstX,
                  padTopPx,
                  hdrSrcW,
                  tbl.theadH,
                );
              }
              break;
            }
          }
        }

        // 表格跨页断口：补横线封口
        const pageBottomY = pageContentStartY + srcH;

        // 顶部续表线：内容区顶部落在表格主体内（非表头区域）
        for (const tbl of imgTables) {
          if (
            pageContentStartY > tbl.topY + tbl.theadH
            && pageContentStartY < tbl.bottomY
          ) {
            const lineX = padSidePx + (tbl.leftX - offsetX);
            const lineY = contentDstY; // 重复表头底部 = 内容区最顶部
            const lineW = tbl.width;
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(lineX, lineY + 0.5);
            ctx.lineTo(lineX + lineW, lineY + 0.5);
            ctx.stroke();
            // 左右竖线小延伸
            ctx.beginPath();
            ctx.moveTo(lineX + 0.5, lineY - 1);
            ctx.lineTo(lineX + 0.5, lineY + 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(lineX + lineW - 0.5, lineY - 1);
            ctx.lineTo(lineX + lineW - 0.5, lineY + 2);
            ctx.stroke();
            break;
          }
        }

        // 底部未完线：内容区底部落在表格内
        for (const tbl of imgTables) {
          if (
            pageBottomY > tbl.topY
            && pageBottomY < tbl.bottomY
            && pageBottomY > tbl.topY + tbl.theadH
          ) {
            const lineX = padSidePx + (tbl.leftX - offsetX);
            const lineY = contentDstY + srcH; // 内容区底部
            const lineW = tbl.width;
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(lineX, lineY - 0.5);
            ctx.lineTo(lineX + lineW, lineY - 0.5);
            ctx.stroke();
            // 左右竖线小延伸
            ctx.beginPath();
            ctx.moveTo(lineX + 0.5, lineY - 2);
            ctx.lineTo(lineX + 0.5, lineY + 1);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(lineX + lineW - 0.5, lineY - 2);
            ctx.lineTo(lineX + lineW - 0.5, lineY + 1);
            ctx.stroke();
            break;
          }
        }

        pageCanvases.push(canvas);
        y += contentH - extraHeaderH;

        if (y >= fullH - padBottomPx) break;
      }

      // 第二遍：给每页加页脚（此时 totalPages 已知）
      const totalPages = pageCanvases.length;
      const footerFontSize = Math.round(11 * pixelRatio);
      const footerY = pageH - padBottomPx / 2;

      for (let i = 0; i < pageCanvases.length; i += 1) {
        const c = pageCanvases[i];
        const cctx = c.getContext('2d');
        if (!cctx) continue;

        cctx.fillStyle = '#333333';
        cctx.font = `${footerFontSize}px sans-serif`;
        cctx.textBaseline = 'alphabetic';

        // 左侧：单位名称
        cctx.textAlign = 'left';
        cctx.fillText(
          '奶龙国第一人民医院临床心理测评中心',
          padSidePx,
          footerY,
        );

        // 右侧：页码
        cctx.textAlign = 'right';
        cctx.fillText(
          `第 ${i + 1} 页 共 ${totalPages} 页`,
          pageW - padSidePx,
          footerY,
        );
      }

      const pages: string[] = pageCanvases.map((c) => c.toDataURL('image/png'));
      resolve(pages);
    };
    img.onerror = () => reject(new Error('长图加载失败'));
    img.src = longDataUrl;
  });
};

/**
 * 检测一页 PNG dataURL 的内容区是否全白（用于空白页过滤）。
 * 采样内容区上中下三条线，有任一非白像素即认为非空。
 */
function checkPageBlank(
  dataUrl: string,
  opts: {
    pageW: number;
    pageH: number;
    padTopPx: number;
    padSidePx: number;
    contentW: number;
    contentH: number;
  },
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const { pageW, pageH, padTopPx, padSidePx, contentW, contentH } = opts;
    const img = new Image();
    img.onload = () => {
      if (img.width !== pageW || img.height !== pageH) {
        resolve(false);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = pageW;
      canvas.height = pageH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        resolve(false);
        return;
      }
      ctx.drawImage(img, 0, 0);

      // 采样内容区：横向取中线，纵向取上 1/4、中、下 3/4 三条线
      const contentLeft = padSidePx;
      const contentTop = padTopPx;
      const contentRight = padSidePx + contentW;
      const contentBottom = padTopPx + contentH;

      // 内容高度极小，直接认为空白
      if (contentH < 10) {
        resolve(true);
        return;
      }

      const sampleYs = [
        contentTop + Math.floor(contentH * 0.25),
        contentTop + Math.floor(contentH * 0.5),
        contentTop + Math.floor(contentH * 0.75),
      ];

      for (const y of sampleYs) {
        if (y < contentTop || y >= contentBottom) continue;
        const imageData = ctx.getImageData(contentLeft, y, contentW, 1);
        const data = imageData.data;
        for (let x = 0; x < contentW; x += 1) {
          const idx = x * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          if (a > 10 && (r < 252 || g < 252 || b < 252)) {
            resolve(false); // 有非白像素，非空白
            return;
          }
        }
      }

      resolve(true); // 三条线全白，认为是空白页
    };
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
}

/* ============================================================
 * DOM 块级分页：按**行级最小内容单元**拆块分页，每页独立 A4 纸 + 重复表头
 *
 * 拆分粒度：
 * - 每一段文字 / 标题行 / 普通块级元素 = 一个独立块
 * - 表格的每一行 <tr> = 一个独立块
 *   - <thead> 内的行 = 表头行（isTableHeader = true）
 *   - <tbody> 或直接 <tr> = 表体行
 *   - 表格跨页时，下一页顶部自动重复表头行
 * - 签名区的每一行 = 独立块
 * - 页脚 = 独立块
 *
 * 分页算法：
 * 1. 逐块累计高度，写满当前页就把当前放不下的那块整块移到下一页
 * 2. 表格跨页：若新页第一块是表体行且前一页放了同一张表的表体行，
 *    新页开头先插入该表的表头行（重复表头）
 * 3. 单个块高度 > 一页可用高度：单独占一页，允许溢出（不截断）
 * 4. 每页四边 20mm padding，末页也保留
 *
 * 页眉（doc-print-header + patient-row）每页重复的逻辑保留。
 * ========================================================== */

interface PagedPaperResult {
  pages: HTMLElement[];
  cleanup: () => void;
}

interface RowBlock {
  /** 块对应的 DOM 元素（原始 paperEl 中的引用，用于 cloneNode） */
  element: HTMLElement;
  /** 块自身高度（px，测量值） */
  height: number;
  /** 是否为表格表头行（thead 里的 tr） */
  isTableHeader?: boolean;
  /** 同一张表的唯一标识（用于判断跨页时是否需要重复表头） */
  tableId?: string;
  /** 表格模板（浅克隆 <table> 标签，含样式/colgroup 等，用于重拼表格） */
  tableTemplate?: HTMLTableElement;
  /** 表头行集合（同表共享，用于跨页重复） */
  tableHeaderRows?: RowBlock[];
}

function buildPagedPapersByBlocks(paperEl: HTMLElement): PagedPaperResult {
  const PAGE_W = PAGE_WIDTH_PX;
  const PAGE_H = PAGE_HEIGHT_PX;
  const PAD = PADDING_PX;
  const CONTENT_H = PAGE_H - PAD * 2;

  const createdPages: HTMLElement[] = [];

  const cleanup = (): void => {
    for (const p of createdPages) {
      if (p.parentNode) p.parentNode.removeChild(p);
    }
  };

  // 1. 找出页眉块（doc-print-header）和患者信息行（patient-row）
  //    患者信息行总是跟在表头后，视为「页眉附属区」，每页都有
  const headerEl = paperEl.querySelector('.doc-print-header') as HTMLElement | null;
  const patientRows = Array.from(paperEl.querySelectorAll('.patient-row')) as HTMLElement[];

  // 2. 创建测量容器，克隆整棵子树
  const measureStage = document.createElement('div');
  measureStage.style.cssText = [
    'position:absolute',
    'left:-9999px',
    'top:0',
    'width:' + PAGE_W + 'px',
    'background:#fff',
    'pointer-events:none',
    'z-index:1',
    'overflow:visible',
  ].join(';');

  const measurePaper = paperEl.cloneNode(true) as HTMLElement;
  measurePaper.style.padding = '0';
  measurePaper.style.boxSizing = 'border-box';
  measurePaper.style.width = PAGE_W + 'px';
  measurePaper.style.margin = '0';
  measurePaper.style.overflow = 'visible';
  measurePaper.style.position = 'relative';

  measureStage.appendChild(measurePaper);
  document.body.appendChild(measureStage);

  try {
    // 3. 测量页眉总高度
    let headerHeight = 0;
    const mHeaderEl = measurePaper.querySelector('.doc-print-header') as HTMLElement | null;
    if (mHeaderEl) headerHeight += mHeaderEl.offsetHeight;
    const mPatientRows = Array.from(measurePaper.querySelectorAll('.patient-row')) as HTMLElement[];
    for (const row of mPatientRows) headerHeight += row.offsetHeight;

    const availableH = CONTENT_H - headerHeight;
    if (availableH < 50) {
      // 极端情况：表头占满一页，退化为单页
      const page = createOnePage(headerEl, patientRows, [], [], false);
      return { pages: [page], cleanup };
    }

    // 4. 把顶级内容节点展开成行级最小块
    //    同时收集原始 paperEl 中的对应元素（用于最终 clone）
    const topChildren = Array.from(paperEl.children) as HTMLElement[];
    const mTopChildren = Array.from(measurePaper.children) as HTMLElement[];

    // 过滤掉页眉 / patient-row / script/style
    const origTopBlocks: HTMLElement[] = [];
    const mTopBlocks: HTMLElement[] = [];
    for (let i = 0; i < topChildren.length && i < mTopChildren.length; i += 1) {
      const orig = topChildren[i];
      const m = mTopChildren[i];
      if (orig.classList?.contains('doc-print-header')) continue;
      if (orig.classList?.contains('patient-row')) continue;
      if (orig.tagName === 'SCRIPT' || orig.tagName === 'STYLE') continue;
      origTopBlocks.push(orig);
      mTopBlocks.push(m);
    }

    // 展开成行级块
    const rowBlocks: RowBlock[] = [];
    let tableCounter = 0;

    for (let bi = 0; bi < origTopBlocks.length && bi < mTopBlocks.length; bi += 1) {
      const origBlock = origTopBlocks[bi];
      const mBlock = mTopBlocks[bi];

      // 跳过空块
      if (mBlock.offsetHeight <= 4) continue;

      // 块内部是 table → 拆成 tr 行级子块
      const origTable = origBlock.tagName === 'TABLE'
        ? (origBlock as HTMLTableElement)
        : (origBlock.querySelector(':scope > table') as HTMLTableElement | null);
      const mTable = mBlock.tagName === 'TABLE'
        ? (mBlock as HTMLTableElement)
        : (mBlock.querySelector(':scope > table') as HTMLTableElement | null);

      if (origTable && mTable) {
        tableCounter += 1;
        const tableId = `tbl_${tableCounter}`;

        // 表格模板：浅克隆 <table> 标签本身（保留样式 / colgroup / table-layout 等）
        const tableTemplate = origTable.cloneNode(false) as HTMLTableElement;

        // 表头行
        const origThead = origTable.querySelector('thead');
        const mThead = mTable.querySelector('thead');
        const headerRows: RowBlock[] = [];
        if (origThead && mThead) {
          const origTrs = Array.from(origThead.querySelectorAll('tr')) as HTMLElement[];
          const mTrs = Array.from(mThead.querySelectorAll('tr')) as HTMLElement[];
          for (let ri = 0; ri < origTrs.length && ri < mTrs.length; ri += 1) {
            const h = mTrs[ri].offsetHeight;
            if (h > 4) {
              headerRows.push({
                element: origTrs[ri],
                height: h,
                isTableHeader: true,
                tableId,
                tableTemplate,
              });
            }
          }
        }

        // 表体行（优先 tbody 下的 tr；没有 tbody 就取 table 直接子 tr 或所有不在 thead 里的 tr）
        const origTbody = origTable.querySelector('tbody');
        const mTbody = mTable.querySelector('tbody');
        let origBodyTrs: HTMLElement[] = [];
        let mBodyTrs: HTMLElement[] = [];

        if (origTbody && mTbody) {
          origBodyTrs = Array.from(origTbody.querySelectorAll(':scope > tr')) as HTMLElement[];
          mBodyTrs = Array.from(mTbody.querySelectorAll(':scope > tr')) as HTMLElement[];
        } else {
          // 没有 tbody：取所有不在 thead 里的 tr
          const allOrigTrs = Array.from(origTable.querySelectorAll('tr')) as HTMLElement[];
          const allMTrs = Array.from(mTable.querySelectorAll('tr')) as HTMLElement[];
          origBodyTrs = allOrigTrs.filter((tr) => !origThead?.contains(tr));
          mBodyTrs = allMTrs.filter((tr) => !mThead?.contains(tr));
        }

        // 先把表头行加入 blocks（仅第一张表的开头会自然出现；跨页重复由分页逻辑控制）
        for (const hr of headerRows) {
          rowBlocks.push(hr);
        }

        // 表体行
        for (let ri = 0; ri < origBodyTrs.length && ri < mBodyTrs.length; ri += 1) {
          const h = mBodyTrs[ri].offsetHeight;
          if (h > 4) {
            rowBlocks.push({
              element: origBodyTrs[ri],
              height: h,
              isTableHeader: false,
              tableId,
              tableTemplate,
              tableHeaderRows: headerRows,
            });
          }
        }
      } else {
        // 非表格块：检查是否有内部可拆分的结构（列表 / 签名行等）
        // 简单策略：如果块内部是连续的块级子元素且高度较大，尝试按直接子元素拆分
        const mChildCount = mBlock.children.length;
        const origChildCount = origBlock.children.length;
        const blockH = mBlock.offsetHeight;

        // 整块比较小（< 可用高度的 1/3）或子元素太少，就当整块处理
        const THRESHOLD = availableH / 3;
        if (blockH <= THRESHOLD || mChildCount < 2 || origChildCount < 2) {
          rowBlocks.push({
            element: origBlock,
            height: blockH,
          });
          continue;
        }

        // 检查子元素是否都是块级（display 为 block/flex/table 等）
        // 如果是，按子元素拆分
        let allBlockChildren = true;
        const origChildren = Array.from(origBlock.children) as HTMLElement[];
        const mChildren = Array.from(mBlock.children) as HTMLElement[];
        for (const mChild of mChildren) {
          const disp = getComputedStyle(mChild).display;
          if (!disp || disp === 'inline' || disp === 'inline-block' || disp === 'inline-flex') {
            allBlockChildren = false;
            break;
          }
        }

        if (allBlockChildren && origChildren.length === mChildren.length && origChildren.length > 0) {
          for (let ci = 0; ci < origChildren.length; ci += 1) {
            const h = mChildren[ci].offsetHeight;
            if (h > 4) {
              rowBlocks.push({
                element: origChildren[ci],
                height: h,
              });
            }
          }
        } else {
          rowBlocks.push({
            element: origBlock,
            height: blockH,
          });
        }
      }
    }

    if (rowBlocks.length === 0) {
      const page = createOnePage(headerEl, patientRows, [], [], false);
      return { pages: [page], cleanup };
    }

    // 5. 按行级块贪心分页，支持表格跨页重复表头
    interface PageLayout {
      blocks: RowBlock[];
      /** 当前页累计已用高度（不含页眉） */
      usedHeight: number;
    }

    const pages: PageLayout[] = [];
    let currentPage: PageLayout = { blocks: [], usedHeight: 0 };

    for (let i = 0; i < rowBlocks.length; i += 1) {
      const block = rowBlocks[i];

      // 判断当前块放入当前页需要增加的高度
      // 如果是表体行且当前页没有同表内容（跨页），需要先加表头行
      let prependHeaders: RowBlock[] = [];
      let prependHeight = 0;

      if (block.tableId && !block.isTableHeader) {
        const sameTableInCurrentPage = currentPage.blocks.some(
          (b) => b.tableId === block.tableId,
        );
        if (!sameTableInCurrentPage && block.tableHeaderRows && block.tableHeaderRows.length > 0) {
          prependHeaders = block.tableHeaderRows;
          for (const hb of prependHeaders) prependHeight += hb.height;
        }
      }

      const totalAdded = prependHeight + block.height;

      // 当前页已有内容，且加上新块（含可能的表头）后超出 → 开新页
      if (currentPage.usedHeight > 0 && currentPage.usedHeight + totalAdded > availableH) {
        // 跳过只有表头行没有内容的页（理论上不会出现，但防御一下）
        const hasNonHeaderContent = currentPage.blocks.some((b) => !b.isTableHeader);
        if (hasNonHeaderContent) {
          pages.push(currentPage);
        }
        currentPage = { blocks: [], usedHeight: 0 };

        // 新页开头先放表头行（如果需要）
        if (prependHeaders.length > 0) {
          for (const hb of prependHeaders) {
            currentPage.blocks.push(hb);
            currentPage.usedHeight += hb.height;
          }
        }
      } else if (prependHeaders.length > 0 && currentPage.usedHeight === 0) {
        // 当前页是空的，且需要表头 → 先放表头
        for (const hb of prependHeaders) {
          currentPage.blocks.push(hb);
          currentPage.usedHeight += hb.height;
        }
      }

      // 放入当前块（即使超出也放，单块超页就允许溢出）
      currentPage.blocks.push(block);
      currentPage.usedHeight += block.height;
    }

    // 收尾最后一页（只有当含有非表头内容时才保留）
    const hasNonHeaderContent = currentPage.blocks.some((b) => !b.isTableHeader);
    if (hasNonHeaderContent) {
      pages.push(currentPage);
    }

    if (pages.length === 0) {
      const page = createOnePage(headerEl, patientRows, [], [], false);
      return { pages: [page], cleanup };
    }

    // 6. 为每一页组装完整的 A4 页面 DOM
    for (const pageLayout of pages) {
      const page = createOnePage(headerEl, patientRows, pageLayout.blocks, [], true);
      createdPages.push(page);
    }

    return { pages: createdPages, cleanup };
  } finally {
    if (measureStage.parentNode) measureStage.parentNode.removeChild(measureStage);
  }

  function createOnePage(
    pageHeaderEl: HTMLElement | null,
    pagePatientRows: HTMLElement[],
    blocks: RowBlock[],
    _extraHeaderBlocks: RowBlock[],
    _useRowBlocks: boolean,
  ): HTMLElement {
    const page = document.createElement('div');
    page.style.cssText = [
      'position:fixed',
      'left:0',
      'top:-99999px',
      'width:' + PAGE_W + 'px',
      'height:' + PAGE_H + 'px',
      'padding:' + PAD + 'px',
      'box-sizing:border-box',
      'background:#fff',
      'z-index:999999',
      'overflow:visible',
      'pointer-events:none',
    ].join(';');
    page.className = 'a4-export-page';

    // 页眉
    if (pageHeaderEl) {
      page.appendChild(pageHeaderEl.cloneNode(true));
    }
    for (const row of pagePatientRows) {
      page.appendChild(row.cloneNode(true));
    }

    // 内容块：将连续的同表行合并成一个 table 元素
    let currentTableEl: HTMLTableElement | null = null;
    let currentTbody: HTMLTableSectionElement | null = null;
    let currentThead: HTMLTableSectionElement | null = null;
    let lastTableId: string | undefined;

    for (const block of blocks) {
      if (block.tableId && block.tableTemplate) {
        // 表格行：合并到同一张表
        if (lastTableId !== block.tableId) {
          // 新表开始
          const tbl = block.tableTemplate.cloneNode(false) as HTMLTableElement;
          // 强制 table-layout: fixed 保证列宽一致
          tbl.style.tableLayout = 'fixed';
          tbl.style.width = '100%';
          currentThead = document.createElement('thead');
          currentTbody = document.createElement('tbody');
          tbl.appendChild(currentThead);
          tbl.appendChild(currentTbody);
          page.appendChild(tbl);
          currentTableEl = tbl;
          lastTableId = block.tableId;
        }

        // 克隆行并放入 thead 或 tbody
        const rowClone = block.element.cloneNode(true) as HTMLElement;
        if (block.isTableHeader && currentThead) {
          currentThead.appendChild(rowClone);
        } else if (currentTbody) {
          currentTbody.appendChild(rowClone);
        }
      } else {
        // 普通块：直接克隆追加
        page.appendChild(block.element.cloneNode(true));
        currentTableEl = null;
        currentTbody = null;
        currentThead = null;
        lastTableId = undefined;
      }
    }

    document.body.appendChild(page);
    return page;
  }
}

/* ============================================================
 * 通用 DOM 块级分页：按 root 直接子元素作为内容块分页
 *
 * 适用场景：没有 .print-paper 结构的任意容器，按块级边界切分，
 * 避免文字/表格行被拦腰截断。
 *
 * 原理：
 * 1. 识别 root 直接子元素中的「块级内容单元」（跳过 script/style/link 等）
 * 2. 空块（offsetHeight <= 4px）直接忽略
 * 3. table 元素：整表能放下就整表走；单表超一页则拆成 tr 行级别，thead 每页重复
 * 4. 测量各块高度，按 A4 可用内容高度从上往下装块，装不下就开新页
 * 5. 每页是独立的 A4 容器：宽 794px，padding 20mm，box-sizing: border-box，白底
 * ========================================================== */

interface PagedNodesResult {
  pages: HTMLElement[];
  cleanup: () => void;
}

/**
 * 通用块级分页：把 root 的直接子元素按 A4 内容高度分组，
 * 每组形成一个独立的 A4 页面 DOM 节点。
 */
function buildPagedNodesBySections(
  root: HTMLElement,
  opts?: { footerHeight?: number },
): PagedNodesResult {
  const PAGE_W = PAGE_WIDTH_PX;
  const PAGE_H = PAGE_HEIGHT_PX;
  const PAD = PADDING_PX;
  const footerH = opts?.footerHeight ?? 0;
  const CONTENT_H = PAGE_H - PAD * 2 - footerH;

  const createdPages: HTMLElement[] = [];

  const cleanup = (): void => {
    for (const p of createdPages) {
      if (p.parentNode) p.parentNode.removeChild(p);
    }
  };

  // 1. 初步识别内容块：root 的直接子元素
  const rawChildren = Array.from(root.children) as HTMLElement[];
  const contentBlocks: HTMLElement[] = [];
  for (const child of rawChildren) {
    const tag = child.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META') continue;
    contentBlocks.push(child);
  }

  if (contentBlocks.length === 0) {
    const page = createOneA4Page();
    return { pages: [page], cleanup };
  }

  // 2. 创建测量容器，克隆整棵子树，测量各块高度
  const measureStage = document.createElement('div');
  measureStage.style.cssText = [
    'position:absolute',
    'left:-9999px',
    'top:0',
    'width:' + PAGE_W + 'px',
    'background:#fff',
    'pointer-events:none',
    'z-index:1',
    'overflow:visible',
  ].join(';');

  const measureRoot = root.cloneNode(true) as HTMLElement;
  measureRoot.style.padding = '0';
  measureRoot.style.boxSizing = 'border-box';
  measureRoot.style.width = PAGE_W + 'px';
  measureRoot.style.margin = '0';
  measureRoot.style.overflow = 'visible';
  measureRoot.style.position = 'relative';

  measureStage.appendChild(measureRoot);
  document.body.appendChild(measureStage);

  try {
    // 3. 展开分页项：普通块走整块；超长 table 拆成 thead + 各行
    interface PageItem {
      kind: 'block' | 'table-row';
      sourceIdx: number;       // 对应 contentBlocks 的索引（table 行也对应整张表的 idx）
      height: number;          // 该项自身高度（不含 thead）
      tableThead?: HTMLElement | null;
      tableRowEl?: HTMLElement;
      tableTemplate?: HTMLElement; // 完整 table 克隆模板（复制样式用）
    }

    const items: PageItem[] = [];
    const mChildren = Array.from(measureRoot.children) as HTMLElement[];
    const mContentBlocks: HTMLElement[] = [];
    for (const child of mChildren) {
      const tag = child.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META') continue;
      mContentBlocks.push(child);
    }

    for (let i = 0; i < mContentBlocks.length && i < contentBlocks.length; i += 1) {
      const mEl = mContentBlocks[i];
      const h = mEl.offsetHeight;

      // 跳过空块
      if (h <= 4) continue;

      // table 特殊处理：单表超过一页时拆成行
      if (mEl.tagName === 'TABLE' && h > CONTENT_H) {
        const tbl = mEl as HTMLTableElement;
        const theadEl = tbl.querySelector('thead') as HTMLElement | null;
        const tbodyEl = tbl.querySelector('tbody') as HTMLElement | null;
        const theadH = theadEl?.offsetHeight || 0;

        // 收集 tbody 下的 tr（不含 thead 里的）
        const rowEls: HTMLElement[] = [];
        const trCollection = tbodyEl
          ? Array.from(tbodyEl.querySelectorAll('tr'))
          : Array.from(tbl.querySelectorAll('tr'));
        for (const tr of trCollection) {
          if (theadEl && theadEl.contains(tr)) continue;
          rowEls.push(tr as HTMLElement);
        }

        if (rowEls.length <= 1) {
          // 行数太少或整表其实接近一页，按整块处理
          items.push({ kind: 'block', sourceIdx: i, height: h });
          continue;
        }

        // 保存完整 table 作为模板（克隆时复制样式）
        const tableTemplate = tbl.cloneNode(false) as HTMLElement;

        for (const tr of rowEls) {
          const trH = tr.offsetHeight;
          if (trH > 4) {
            items.push({
              kind: 'table-row',
              sourceIdx: i,
              height: trH,
              tableThead: theadEl,
              tableRowEl: tr,
              tableTemplate,
            });
          }
        }
        // 单页可用高度扣掉 thead 后的余量
        // （这里只记录信息，真正分页时再算）
        void theadH;
      } else {
        items.push({ kind: 'block', sourceIdx: i, height: h });
      }
    }

    if (items.length === 0) {
      const page = createOneA4Page();
      return { pages: [page], cleanup };
    }

    // 4. 按内容高度贪心分页
    interface PageGroup { items: PageItem[]; height: number; }
    const groups: PageGroup[] = [];
    let currentGroup: PageGroup = { items: [], height: 0 };

    for (const item of items) {
      // table-row 第一行需要加 thead 高度
      const isFirstRowInPage =
        item.kind === 'table-row' &&
        (currentGroup.items.length === 0 ||
         currentGroup.items[currentGroup.items.length - 1].kind !== 'table-row' ||
         currentGroup.items[currentGroup.items.length - 1].sourceIdx !== item.sourceIdx);

      const theadH = isFirstRowInPage && item.tableThead ? item.tableThead.offsetHeight : 0;
      const addedHeight = currentGroup.height === 0
        ? item.height + theadH
        : item.height + (isFirstRowInPage ? theadH : 0);

      if (currentGroup.height > 0 && currentGroup.height + addedHeight > CONTENT_H) {
        // 当前页放不下，开新页
        groups.push(currentGroup);
        const newTheadH = item.kind === 'table-row' && item.tableThead
          ? item.tableThead.offsetHeight
          : 0;
        currentGroup = {
          items: [item],
          height: item.height + newTheadH,
        };
      } else {
        currentGroup.items.push(item);
        currentGroup.height += addedHeight;
      }
    }

    if (currentGroup.items.length > 0) {
      groups.push(currentGroup);
    }

    if (groups.length === 0) {
      const page = createOneA4Page();
      return { pages: [page], cleanup };
    }

    // 5. 为每组创建独立的 A4 页 DOM
    for (let gi = 0; gi < groups.length; gi += 1) {
      const group = groups[gi];
      const page = createOneA4Page();

      // 把同一 sourceIdx 的连续 table-row 合并到同一个 table 里
      let lastTableIdx = -1;
      let currentTableEl: HTMLTableElement | null = null;
      let currentTbody: HTMLTableSectionElement | null = null;

      for (const item of group.items) {
        if (item.kind === 'block') {
          // 普通块：直接从原始 contentBlocks 克隆
          const orig = contentBlocks[item.sourceIdx];
          if (orig) {
            page.appendChild(orig.cloneNode(true));
          }
          currentTableEl = null;
          currentTbody = null;
          lastTableIdx = -1;
        } else if (item.kind === 'table-row' && item.tableRowEl && item.tableTemplate) {
          // table 行：与同一张表的连续行合并
          if (lastTableIdx !== item.sourceIdx) {
            // 新 table 开始
            const tbl = item.tableTemplate.cloneNode(false) as HTMLTableElement;
            tbl.setAttribute('data-source-idx', String(item.sourceIdx));
            // 复制 thead
            if (item.tableThead) {
              tbl.appendChild(item.tableThead.cloneNode(true));
            }
            const tbody = document.createElement('tbody');
            tbl.appendChild(tbody);
            page.appendChild(tbl);
            currentTableEl = tbl;
            currentTbody = tbody;
            lastTableIdx = item.sourceIdx;
          }
          if (currentTbody) {
            currentTbody.appendChild(item.tableRowEl.cloneNode(true));
          }
        }
      }

      // 表格封口：拆页断口处补上/下横线，保证左右竖线也在断口处闭合
      const pageTables = Array.from(page.querySelectorAll('table[data-source-idx]')) as HTMLTableElement[];
      for (const tbl of pageTables) {
        const tIdx = Number(tbl.getAttribute('data-source-idx'));
        const hasPrev = gi > 0 &&
          groups[gi - 1].items.some((it) => it.kind === 'table-row' && it.sourceIdx === tIdx);
        const hasNext = gi < groups.length - 1 &&
          groups[gi + 1].items.some((it) => it.kind === 'table-row' && it.sourceIdx === tIdx);

        if (hasPrev) {
          const firstRow = tbl.querySelector('tr');
          if (firstRow) {
            const cells = Array.from(firstRow.children) as HTMLElement[];
            for (const cell of cells) {
              cell.style.borderTop = '1px solid #000';
            }
          }
          tbl.style.borderTop = '1px solid #000';
        }
        if (hasNext) {
          const allRows = Array.from(tbl.querySelectorAll('tr'));
          const lastRow = allRows[allRows.length - 1];
          if (lastRow) {
            const cells = Array.from(lastRow.children) as HTMLElement[];
            for (const cell of cells) {
              cell.style.borderBottom = '1px solid #000';
            }
          }
          tbl.style.borderBottom = '1px solid #000';
        }
      }

      createdPages.push(page);
    }

    return { pages: createdPages, cleanup };
  } finally {
    if (measureStage.parentNode) measureStage.parentNode.removeChild(measureStage);
  }

  function createOneA4Page(): HTMLElement {
    const page = document.createElement('div');
    page.style.cssText = [
      'position:fixed',
      'left:0',
      'top:-99999px',
      'width:' + PAGE_W + 'px',
      'height:' + PAGE_H + 'px',
      'padding:' + PAD + 'px',
      'box-sizing:border-box',
      'background:#fff',
      'z-index:999999',
      'overflow:visible',
      'pointer-events:none',
    ].join(';');
    page.className = 'a4-export-page';
    document.body.appendChild(page);
    createdPages.push(page);
    return page;
  }
}

/* ============================================================
 * 重置页面滚动
 * ========================================================== */

export function resetScroll(): void {
  try {
    window.scrollTo(0, 0);
  } catch (_e) { /* noop */ }
  try {
    document.documentElement.scrollTop = 0;
    document.documentElement.scrollLeft = 0;
  } catch (_e) { /* noop */ }
  try {
    document.body.scrollTop = 0;
    document.body.scrollLeft = 0;
  } catch (_e) { /* noop */ }
}

/* ============================================================
 * 等待布局稳定：两帧 rAF + setTimeout
 * ========================================================== */

export async function waitForLayoutStable(): Promise<void> {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => setTimeout(resolve, 100));
}

/* ============================================================
 * 导出接口
 * ========================================================== */

export interface ExportA4ImageOptions {
  fileName?: string;
  onProgress?: (text: string) => void;
}

export async function exportA4PagedImages(
  node: HTMLElement,
  options: ExportA4ImageOptions = {},
): Promise<void> {
  const { fileName = '导出图片', onProgress } = options;

  let stage: HTMLElement | null = null;
  let loadingText: HTMLElement | null = null;

  const setProgress = (text: string): void => {
    if (loadingText) loadingText.textContent = text;
    if (onProgress) onProgress(text);
  };

  const cleanup = (): void => {
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
    if (loadingText && loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
    stage = null;
    loadingText = null;
  };

  // 保存 body 原始样式，导出期间临时清零 margin/padding
  const savedBodyMargin = document.body.style.margin;
  const savedBodyPadding = document.body.style.padding;

  try {
    // 临时清零 body 边距，避免 html-to-image 受 body 默认边距影响
    document.body.style.margin = '0';
    document.body.style.padding = '0';

    // 1. 创建离屏 stage
    stage = createStage();

    // 进度提示
    loadingText = document.createElement('div');
    loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:1000000;background:#fff;padding:12px 20px;border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.12);';
    loadingText.textContent = '正在准备导出...';
    document.body.appendChild(loadingText);

    // 2. 克隆源节点 → stage
    //    先收集源节点内所有 canvas 的 dataURL（cloneNode 不会复制绘制内容）
    const sourceCanvases = Array.from(node.querySelectorAll('canvas')) as HTMLCanvasElement[];
    const canvasDataUrls: string[] = [];
    for (const cv of sourceCanvases) {
      try {
        canvasDataUrls.push(cv.toDataURL('image/png'));
      } catch (e) {
        canvasDataUrls.push('');
        logger.warn('canvas toDataURL 失败', e);
      }
    }

    const clone = node.cloneNode(true) as HTMLElement;
    clone.classList.add('export-mode');
    clone.querySelectorAll('[data-edit-only]').forEach((n) => {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    stage.appendChild(clone);

    // 2.1 把克隆体里的 canvas 替换成 <img>（保留原宽高和背景色）
    if (canvasDataUrls.length > 0) {
      const clonedCanvases = Array.from(clone.querySelectorAll('canvas')) as HTMLCanvasElement[];
      for (let i = 0; i < clonedCanvases.length && i < canvasDataUrls.length; i += 1) {
        const cv = clonedCanvases[i];
        const dataUrl = canvasDataUrls[i];
        if (!dataUrl || !cv.parentNode) continue;
        const rect = cv.getBoundingClientRect();
        const w = cv.width || rect.width || cv.offsetWidth || 200;
        const h = cv.height || rect.height || cv.offsetHeight || 200;
        const img = document.createElement('img');
        img.src = dataUrl;
        img.width = Number(w);
        img.height = Number(h);
        img.style.width = `${cv.offsetWidth || w}px`;
        img.style.height = `${cv.offsetHeight || h}px`;
        img.style.display = cv.style.display || 'block';
        img.style.background = cv.style.background || '#ffffff';
        for (let a = 0; a < cv.attributes.length; a += 1) {
          const attr = cv.attributes[a];
          if (attr.name === 'width' || attr.name === 'height' || attr.name === 'src') continue;
          if (attr.name === 'style') continue;
          img.setAttribute(attr.name, attr.value);
        }
        cv.parentNode.replaceChild(img, cv);
      }
    }

    // 3. 重置 clone 的 box 样式（先清零再重设 A4 尺寸 + 20mm padding）
    resetCloneBox(clone);

    // 4. 等待字体加载
    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (fontErr: unknown) {
        logger.warn('等待字体加载失败', fontErr);
      }
    }

    // 5. 样式内联（基于当前计算样式写入 inline，然后移除 class / style 标签）
    setProgress('正在处理样式...');
    walkAndInlineStyles(clone);

    // 6. 图片预加载
    setProgress('正在处理图片资源...');
    try {
      await preloadImagesToDataUrl(clone);
    } catch (imgErr: unknown) {
      logger.warn('图片预加载部分失败，继续导出', imgErr);
    }

    // 7. 重置滚动
    resetScroll();

    // 8. 等布局稳定
    await waitForLayoutStable();

    // 尺寸校验
    const width = clone.offsetWidth;
    const height = clone.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    // 8.5 收集表格位置信息（用于裁切时表头重复）
    const tableInfos = collectTableInfos(clone);

    // 9. 截图
    setProgress('正在生成图片...');
    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    // 单页表单标记：整节点导出不拆分
    const isSinglePageCert = clone.querySelector('[data-single-page-cert="true"]')
      || clone.hasAttribute('data-single-page-cert');

    if (isSinglePageCert) {
      const dataUrl = await renderLongImage(stage, pngOptions);
      downloadDataUrl(dataUrl, `${fileName}.png`);
      setProgress('导出完成');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      return;
    }

    // 10. DOM 块级分页：按内容块拆页，表格跨页拆行+重复表头+封口，每页独立 A4 DOM
    setProgress('正在分页...');

    const FOOTER_HEIGHT = 28;
    const pagedResult = buildPagedNodesBySections(clone, { footerHeight: FOOTER_HEIGHT });
    const totalPages = pagedResult.pages.length;

    if (totalPages === 0) {
      throw new Error('分页后无页面');
    }

    // 给每页加页脚：左侧机构名，右侧「第 X 页 共 N 页」
    for (let pi = 0; pi < totalPages; pi += 1) {
      const page = pagedResult.pages[pi];
      const footer = document.createElement('div');
      footer.style.cssText = [
        'position:absolute',
        'left:' + PADDING_PX + 'px',
        'right:' + PADDING_PX + 'px',
        'bottom:' + (PADDING_PX / 2) + 'px',
        'display:flex',
        'justify-content:space-between',
        'align-items:center',
        'font-size:10pt',
        'color:#000',
        'font-family:"SimSun", "宋体", serif',
        'line-height:1.2',
        'border-top:1px solid #999',
        'padding-top:4px',
      ].join(';');
      const leftSpan = document.createElement('span');
      leftSpan.textContent = '奶龙国第一人民医院临床心理测评中心';
      const rightSpan = document.createElement('span');
      rightSpan.textContent = `第 ${pi + 1} 页 共 ${totalPages} 页`;
      footer.appendChild(leftSpan);
      footer.appendChild(rightSpan);
      page.appendChild(footer);
    }

    // 11. 逐页截图下载
    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在导出第 ${pageIdx + 1} / ${totalPages} 页...`);

      const pageEl = pagedResult.pages[pageIdx];
      const pageDataUrl = await renderLongImage(pageEl, pngOptions);
      const pageNum = pageIdx + 1;
      const pageFileName = totalPages > 1
        ? `${fileName}_第${pageNum}页.png`
        : `${fileName}.png`;
      downloadDataUrl(pageDataUrl, pageFileName);

      if (pageIdx < totalPages - 1) {
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
      }
    }

    // 清理分页 DOM
    pagedResult.cleanup();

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
    cleanup();
    // 恢复 body 原始边距
    document.body.style.margin = savedBodyMargin;
    document.body.style.padding = savedBodyPadding;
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
 * HTML 结构支持：<html><head><style>...</style></head><body>...</body></html>
 * 或只含 <style> + body 内容的片段。
 */
export async function exportHtmlAsA4Images(
  html: string,
  options: ExportHtmlA4ImageOptions = {},
): Promise<void> {
  const { onNodeReady, ...restOptions } = options;

  let stage: HTMLElement | null = null;
  let loadingText: HTMLElement | null = null;
  let contentWrap: HTMLElement | null = null;

  const setProgress = (text: string): void => {
    if (loadingText) loadingText.textContent = text;
    if (restOptions.onProgress) restOptions.onProgress(text);
  };

  const cleanup = (): void => {
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
    if (contentWrap && contentWrap.parentNode) contentWrap.parentNode.removeChild(contentWrap);
    if (loadingText && loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
    stage = null;
    contentWrap = null;
    loadingText = null;
  };

  // 保存 body 原始样式，导出期间临时清零 margin/padding
  const savedBodyMargin = document.body.style.margin;
  const savedBodyPadding = document.body.style.padding;

  try {
    // 临时清零 body 边距，避免 html-to-image 受 body 默认边距影响
    document.body.style.margin = '0';
    document.body.style.padding = '0';

    // 1. 创建离屏 stage（仅作为占位，内容容器直接挂 body）
    stage = createStage();

    loadingText = document.createElement('div');
    loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:1000000;background:#fff;padding:12px 20px;border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.12);';
    loadingText.textContent = '正在准备导出...';
    document.body.appendChild(loadingText);

    // 2. 解析 HTML：提取 style + body 内容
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

    // 3. 创建内容容器（不加 padding，由 HTML 内部的 A4 纸容器自身承担 padding）
    //    wrapper 与纸面同宽、padding 为 0，只承担定位作用；
    //    真正的 20mm padding 由 .print-paper 负责（单层，无叠加）。
    contentWrap = document.createElement('div');
    contentWrap.style.margin = '0';
    contentWrap.style.padding = '0';
    contentWrap.style.boxSizing = 'border-box';
    contentWrap.style.width = `${PAGE_WIDTH_PX}px`;
    contentWrap.style.minWidth = '0';
    contentWrap.style.maxWidth = 'none';
    contentWrap.style.height = 'auto';
    contentWrap.style.minHeight = 'auto';
    contentWrap.style.maxHeight = 'none';
    contentWrap.style.position = 'fixed';
    contentWrap.style.top = '0';
    contentWrap.style.left = '0';
    contentWrap.style.transform = 'none';
    contentWrap.style.display = 'block';
    contentWrap.style.visibility = 'visible';
    contentWrap.style.opacity = '1';
    contentWrap.style.overflow = 'visible';
    contentWrap.style.background = '#fff';
    contentWrap.style.zIndex = '999999';

    // 把 style 标签注入内容容器内（walkAndInlineStyles 前先让 CSS 生效）
    for (const sc of styleContents) {
      const styleEl = document.createElement('style');
      styleEl.textContent = sc;
      contentWrap.appendChild(styleEl);
    }

    // body 内容
    const bodyEl = document.createElement('div');
    bodyEl.innerHTML = bodyContent;
    contentWrap.appendChild(bodyEl);

    // 内容容器直接挂到 body 下，不嵌套在 stage 里，避免任何父级样式干扰
    document.body.appendChild(contentWrap);

    // 4. onNodeReady 回调（用户可在样式内联前操作 DOM）
    if (onNodeReady) {
      await onNodeReady(contentWrap);
    }

    // 5. 等待字体
    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (fontErr: unknown) {
        logger.warn('等待字体加载失败', fontErr);
      }
    }

    // 6. 样式内联
    setProgress('正在处理样式...');
    walkAndInlineStyles(contentWrap);

    // 7. 图片预加载
    setProgress('正在处理图片资源...');
    try {
      await preloadImagesToDataUrl(contentWrap);
    } catch (imgErr: unknown) {
      logger.warn('图片预加载部分失败，继续导出', imgErr);
    }

    // 8. 重置滚动 + 等布局
    resetScroll();
    await waitForLayoutStable();

    // 尺寸校验
    const width = contentWrap.offsetWidth;
    const height = contentWrap.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    // 9. 截图 + 自动偏移补偿：第一次导出后检测四边距，不达标则调整 left/top 重试
    setProgress('正在生成图片...');
    const paperWidth = PAGE_WIDTH_PX;

    const buildPngOptions = (node: HTMLElement) => ({
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      width: paperWidth,
      height: node.offsetHeight,
      style: { margin: '0', padding: '0', transform: 'none' },
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    });

    const MAX_RETRY = 3;
    const MARGIN_TOLERANCE = 2; // px, CSS 像素
    let longDataUrl = '';
    let adjustedLeft = 0; // CSS 像素
    let adjustedTop = 0;

    if (!contentWrap) throw new Error('内容容器未创建');

    for (let attempt = 0; attempt <= MAX_RETRY; attempt += 1) {
      if (attempt > 0) {
        setProgress(`正在校准偏移（第 ${attempt} / ${MAX_RETRY} 次）...`);
        contentWrap.style.left = `${adjustedLeft}px`;
        contentWrap.style.top = `${adjustedTop}px`;
        await waitForLayoutStable();
      }

      const pngOptions = buildPngOptions(contentWrap);
      longDataUrl = await renderLongImage(contentWrap, pngOptions);

      // 用第一张页面的裁切结果测量边距（长图顶部即第一页顶部）
      const firstPageHeight = PAGE_HEIGHT_PX * PIXEL_RATIO;
      const firstPageDataUrl = await ((): Promise<string> =>
        new Promise<string>((resolve, reject) => {
          const img = new Image();
          img.onload = (): void => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = Math.min(firstPageHeight, img.height);
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('canvas 2d 不可用'));
              return;
            }
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
          };
          img.onerror = (): void => reject(new Error('长图加载失败'));
          img.src = longDataUrl;
        }))();

      const margins = await measurePngMargins(firstPageDataUrl, PIXEL_RATIO);

      const horizontalDiff = Math.abs(margins.left - margins.right);
      const verticalDiff = Math.abs(margins.top - margins.bottom);
      const isCropped =
        margins.left < 0 || margins.right < 0 || margins.top < 0 || margins.bottom < 0;

      if (!isCropped && horizontalDiff <= MARGIN_TOLERANCE && verticalDiff <= MARGIN_TOLERANCE) {
        logger.info(
          `PNG 边距校准完成（第 ${attempt + 1} 次）`,
          `L=${margins.left.toFixed(1)} R=${margins.right.toFixed(1)} ` +
            `T=${margins.top.toFixed(1)} B=${margins.bottom.toFixed(1)}`,
        );
        break;
      }

      // 计算偏移量：right>left 表示内容偏左，需要向右挪（left 增大）
      // 所以 horizontalOffset = (right - left) / 2，方向为正→向右
      const horizontalOffset = (margins.right - margins.left) / 2;
      const verticalOffset = (margins.bottom - margins.top) / 2;

      logger.warn(
        `PNG 边距不达标，第 ${attempt + 1} 次补偿`,
        `L=${margins.left.toFixed(1)} R=${margins.right.toFixed(1)} ` +
          `T=${margins.top.toFixed(1)} B=${margins.bottom.toFixed(1)} ` +
          `offsetX=${horizontalOffset.toFixed(1)} offsetY=${verticalOffset.toFixed(1)}`,
      );

      adjustedLeft += horizontalOffset;
      adjustedTop += verticalOffset;

      // 最后一次尝试也不达标就继续往下走，不抛错
      if (attempt === MAX_RETRY) {
        logger.warn('PNG 边距校准达到最大重试次数，使用最终结果');
      }
    }

    const isSinglePageCert = contentWrap.querySelector('[data-single-page-cert="true"]')
      || contentWrap.hasAttribute('data-single-page-cert');

    if (isSinglePageCert) {
      downloadDataUrl(longDataUrl, `${restOptions.fileName || '导出图片'}.png`);
      setProgress('导出完成');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      return;
    }

    // 10. 像素裁切分页（整页克隆 + 逐页裁切，水平居中，四边 20mm 页边距）
    setProgress('正在裁切分页...');

    const htmlTableInfos = contentWrap ? collectTableInfos(contentWrap) : [];

    const centeredDataUrl = await autoCenterLongImage(
      longDataUrl,
      PAGE_WIDTH_PX,
      PADDING_PX,
      PIXEL_RATIO,
    );

    const pageDataUrls = await paginateByContinuousCrop(
      centeredDataUrl,
      PAGE_WIDTH_PX,
      PAGE_HEIGHT_PX,
      PADDING_PX,
      PADDING_PX,
      PADDING_PX,
      PIXEL_RATIO,
      htmlTableInfos,
    );

    if (pageDataUrls.length === 0) {
      throw new Error('分页后无页面');
    }

    // 11. 下载
    const fileName = restOptions.fileName || '导出图片';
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
    cleanup();
    // 恢复 body 原始边距
    document.body.style.margin = savedBodyMargin;
    document.body.style.padding = savedBodyPadding;
  }
}

/* ============================================================
 * 像素级边距测量工具
 * 扫描 PNG dataUrl，找到第一个非纯白像素的位置，计算四周边距
 * 返回值单位为 CSS 像素（物理像素 / pixelRatio）
 * ========================================================== */

export interface PngMarginInfo {
  left: number;
  right: number;
  top: number;
  bottom: number;
  contentWidth: number;
  contentHeight: number;
}

const isPixelNonWhite = (
  data: Uint8ClampedArray,
  idx: number,
): boolean => {
  const r = data[idx];
  const g = data[idx + 1];
  const b = data[idx + 2];
  const a = data[idx + 3];
  if (a < 10) return false;
  return !(r > 250 && g > 250 && b > 250);
};

/**
 * 扫描 PNG 图片，测量四边到第一个非白像素的距离。
 * - 纯白判定：r > 250 && g > 250 && b > 250（考虑抗锯齿）
 * - 左右方向扫上 1/4、中、下 3/4 三条线，取最小边距
 * - 上下方向扫左 1/4、中、右 3/4 三条线，取最小边距
 */
export async function measurePngMargins(
  dataUrl: string,
  pixelRatio: number,
): Promise<PngMarginInfo> {
  return new Promise<PngMarginInfo>((resolve, reject) => {
    const img = new Image();
    img.onload = (): void => {
      const w = img.width;
      const h = img.height;
      if (w === 0 || h === 0) {
        reject(new Error('measurePngMargins: 图片尺寸为 0'));
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('measurePngMargins: canvas 2d 不可用'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // 先快速扫描整个内容的上下边界（逐行）
      let topRow = -1;
      for (let y = 0; y < h; y += 1) {
        let rowHasContent = false;
        for (let x = 0; x < w; x += 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            rowHasContent = true;
            break;
          }
        }
        if (rowHasContent) {
          topRow = y;
          break;
        }
      }

      let bottomRow = -1;
      for (let y = h - 1; y >= 0; y -= 1) {
        let rowHasContent = false;
        for (let x = 0; x < w; x += 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            rowHasContent = true;
            break;
          }
        }
        if (rowHasContent) {
          bottomRow = y;
          break;
        }
      }

      // 如果全白，返回 0 边距
      if (topRow < 0 || bottomRow < 0) {
        resolve({
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          contentWidth: 0,
          contentHeight: 0,
        });
        return;
      }

      // 左右方向扫三条水平线（上 1/4、中、下 3/4），取最小左边界 & 最大右边界
      const contentHeightPx = bottomRow - topRow + 1;
      const scanY1 = topRow + Math.floor(contentHeightPx * 0.25);
      const scanY2 = topRow + Math.floor(contentHeightPx * 0.5);
      const scanY3 = topRow + Math.floor(contentHeightPx * 0.75);
      const scanRows = [scanY1, scanY2, scanY3];

      let leftCol = w; // 最小左边界（最靠左的非白像素 x）
      let rightCol = -1; // 最大右边界（最靠右的非白像素 x）

      for (const y of scanRows) {
        // 从左往右
        for (let x = 0; x < w; x += 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            if (x < leftCol) leftCol = x;
            break;
          }
        }
        // 从右往左
        for (let x = w - 1; x >= 0; x -= 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            if (x > rightCol) rightCol = x;
            break;
          }
        }
      }

      // 上下方向再做一次精确三线扫描（确认 top/bottom，避免单行噪声）
      const contentLeft = leftCol < w ? leftCol : 0;
      const contentRight = rightCol >= 0 ? rightCol : w - 1;
      const contentWidthPx = contentRight - contentLeft + 1;
      const scanX1 = contentLeft + Math.floor(contentWidthPx * 0.25);
      const scanX2 = contentLeft + Math.floor(contentWidthPx * 0.5);
      const scanX3 = contentLeft + Math.floor(contentWidthPx * 0.75);
      const scanCols = [scanX1, scanX2, scanX3];

      let topCol = h;
      let bottomCol = -1;

      for (const x of scanCols) {
        // 从上往下
        for (let y = 0; y < h; y += 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            if (y < topCol) topCol = y;
            break;
          }
        }
        // 从下往上
        for (let y = h - 1; y >= 0; y -= 1) {
          if (isPixelNonWhite(data, (y * w + x) * 4)) {
            if (y > bottomCol) bottomCol = y;
            break;
          }
        }
      }

      const finalTop = topCol < h ? topCol : 0;
      const finalBottom = bottomCol >= 0 ? bottomCol : h - 1;
      const finalLeft = leftCol < w ? leftCol : 0;
      const finalRight = rightCol >= 0 ? rightCol : w - 1;

      resolve({
        left: finalLeft / pixelRatio,
        right: (w - 1 - finalRight) / pixelRatio,
        top: finalTop / pixelRatio,
        bottom: (h - 1 - finalBottom) / pixelRatio,
        contentWidth: (finalRight - finalLeft + 1) / pixelRatio,
        contentHeight: (finalBottom - finalTop + 1) / pixelRatio,
      });
    };
    img.onerror = (): void => reject(new Error('measurePngMargins: 图片加载失败'));
    img.src = dataUrl;
  });
}

/**
 * 调试函数：诊断一张 PNG 图片的边距与偏移情况。
 * 自动从图片宽度推断 pixelRatio（A4 宽约 794 CSS px）。
 */
export async function __diagnoseMargins(
  dataUrl: string,
): Promise<{
  margins: PngMarginInfo;
  pixelRatio: number;
  imageWidth: number;
  imageHeight: number;
  horizontalDiff: number;
  verticalDiff: number;
  horizontalOffset: number;
  verticalOffset: number;
  isBalanced: boolean;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async (): Promise<void> => {
      const imageWidth = img.width;
      const imageHeight = img.height;
      const pixelRatio = Math.max(1, Math.round(imageWidth / PAGE_WIDTH_PX));
      try {
        const margins = await measurePngMargins(dataUrl, pixelRatio);
        const horizontalDiff = Math.abs(margins.left - margins.right);
        const verticalDiff = Math.abs(margins.top - margins.bottom);
        const horizontalOffset = (margins.right - margins.left) / 2;
        const verticalOffset = (margins.bottom - margins.top) / 2;
        const isBalanced =
          horizontalDiff <= 2 &&
          verticalDiff <= 2 &&
          margins.left >= 0 &&
          margins.right >= 0 &&
          margins.top >= 0 &&
          margins.bottom >= 0;
        resolve({
          margins,
          pixelRatio,
          imageWidth,
          imageHeight,
          horizontalDiff,
          verticalDiff,
          horizontalOffset,
          verticalOffset,
          isBalanced,
        });
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = (): void => reject(new Error('__diagnoseMargins: 图片加载失败'));
    img.src = dataUrl;
  });
}

/* ============================================================
 * 自测工具：生成第一页 dataUrl 并返回，用于像素级边距对称性检测
 * 仅用于开发自测，不供业务调用
 * ========================================================== */
export async function __selftest_exportHtmlGetFirstPage(
  html: string,
): Promise<{ firstPageDataUrl: string; pageWidth: number; pageHeight: number; pixelRatio: number }> {
  let stage: HTMLElement | null = null;

  const cleanup = (): void => {
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
    stage = null;
  };

  try {
    stage = createStage();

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

    const contentWrap = document.createElement('div');
    contentWrap.style.margin = '0';
    contentWrap.style.padding = '0';
    contentWrap.style.boxSizing = 'border-box';
    contentWrap.style.width = `${PAGE_WIDTH_PX}px`;
    contentWrap.style.minWidth = '0';
    contentWrap.style.maxWidth = 'none';
    contentWrap.style.height = 'auto';
    contentWrap.style.minHeight = 'auto';
    contentWrap.style.maxHeight = 'none';
    contentWrap.style.position = 'fixed';
    contentWrap.style.top = '0';
    contentWrap.style.left = '0';
    contentWrap.style.transform = 'none';
    contentWrap.style.display = 'block';
    contentWrap.style.visibility = 'visible';
    contentWrap.style.opacity = '1';
    contentWrap.style.overflow = 'visible';
    contentWrap.style.background = '#fff';

    for (const sc of styleContents) {
      const styleEl = document.createElement('style');
      styleEl.textContent = sc;
      contentWrap.appendChild(styleEl);
    }

    const bodyEl = document.createElement('div');
    bodyEl.innerHTML = bodyContent;
    contentWrap.appendChild(bodyEl);

    stage.appendChild(contentWrap);

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (_e) { /* noop */ }
    }

    walkAndInlineStyles(contentWrap);

    try {
      await preloadImagesToDataUrl(contentWrap);
    } catch (_e) { /* noop */ }

    resetScroll();
    await waitForLayoutStable();

    const paperWidth = PAGE_WIDTH_PX;
    const paperHeight = contentWrap.offsetHeight;

    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio: PIXEL_RATIO,
      width: paperWidth,
      height: paperHeight,
      style: { margin: '0', transform: 'none' },
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: () => {},
    };

    const longDataUrl = await renderLongImage(contentWrap, pngOptions);

    const pageDataUrls = await paginateByContinuousCrop(
      longDataUrl,
      PAGE_WIDTH_PX,
      PAGE_HEIGHT_PX,
      0, 0, 0,
      PIXEL_RATIO,
    );

    if (pageDataUrls.length === 0) {
      throw new Error('裁切后无页面');
    }

    return {
      firstPageDataUrl: pageDataUrls[0],
      pageWidth: PAGE_WIDTH_PX * PIXEL_RATIO,
      pageHeight: PAGE_HEIGHT_PX * PIXEL_RATIO,
      pixelRatio: PIXEL_RATIO,
    };
  } finally {
    cleanup();
  }
}

/* ============================================================
 * 像素级自测：测量第一页非白包围盒的四周边距
 * 返回 left/right/top/bottom 像素值（物理像素）
 * ========================================================== */
export async function __selftest_measureMargins(
  html: string,
): Promise<{
  left: number;
  right: number;
  top: number;
  bottom: number;
  totalPages: number;
  firstPageDataUrl: string;
  pixelRatio: number;
}> {
  const { firstPageDataUrl, pixelRatio } = await __selftest_exportHtmlGetFirstPage(html);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('canvas 2d 不可用'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const data = imageData.data;
      const w = img.width;
      const h = img.height;

      const isNonWhite = (r: number, g: number, b: number, a: number): boolean => {
        if (a < 10) return false;
        return !(r > 250 && g > 250 && b > 250);
      };

      let top = 0;
      let bottom = h - 1;
      let left = 0;
      let right = w - 1;

      outerTop:
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const idx = (y * w + x) * 4;
          if (isNonWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
            top = y;
            break outerTop;
          }
        }
      }

      outerBottom:
      for (let y = h - 1; y >= 0; y -= 1) {
        for (let x = 0; x < w; x += 1) {
          const idx = (y * w + x) * 4;
          if (isNonWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
            bottom = y;
            break outerBottom;
          }
        }
      }

      outerLeft:
      for (let x = 0; x < w; x += 1) {
        for (let y = 0; y < h; y += 1) {
          const idx = (y * w + x) * 4;
          if (isNonWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
            left = x;
            break outerLeft;
          }
        }
      }

      outerRight:
      for (let x = w - 1; x >= 0; x -= 1) {
        for (let y = 0; y < h; y += 1) {
          const idx = (y * w + x) * 4;
          if (isNonWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
            right = x;
            break outerRight;
          }
        }
      }

      resolve({
        left,
        right: w - 1 - right,
        top,
        bottom: h - 1 - bottom,
        totalPages: 1,
        firstPageDataUrl,
        pixelRatio,
      });
    };
    img.onerror = () => reject(new Error('自测图片加载失败'));
    img.src = firstPageDataUrl;
  });
}

/* 自测入口：挂到 window 上供 E2E 调用（仅开发自测用） */
if (typeof window !== 'undefined') {
  (window as unknown as { [key: string]: unknown })['__selftest_exportHtmlGetFirstPage'] = __selftest_exportHtmlGetFirstPage;
  (window as unknown as { [key: string]: unknown })['__selftest_measureMargins'] = __selftest_measureMargins;
  (window as unknown as { [key: string]: unknown })['measurePngMargins'] = measurePngMargins;
  (window as unknown as { [key: string]: unknown })['__diagnoseMargins'] = __diagnoseMargins;
}
