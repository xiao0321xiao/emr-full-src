import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
// 20mm 页边距，按 96dpi 换算：20mm ≈ 75.59px
const PAGE_PADDING_PX = 76;
const SCALE = 2;

interface CapturedDoc {
  html: string;
  css: string;
}

export function collectStyles(): string {
  const parts: string[] = [];

  const styleSheets = document.styleSheets;
  for (let i = 0; i < styleSheets.length; i += 1) {
    const sheet = styleSheets[i];
    try {
      const rules = sheet.cssRules || sheet.rules;
      if (!rules) continue;
      let css = '';
      for (let j = 0; j < rules.length; j += 1) {
        css += rules[j].cssText + '\n';
      }
      if (css) parts.push(css);
    } catch {
      // cross-origin stylesheet, skip
    }
  }

  const styleEls = document.querySelectorAll('style');
  styleEls.forEach((el: HTMLStyleElement) => {
    if (el.textContent && !parts.some((p) => p.slice(0, 200) === el.textContent?.slice(0, 200))) {
      parts.push(el.textContent);
    }
  });

  return parts.join('\n');
}

export function normalizeForPrint(el: HTMLElement): void {
  const style = document.createElement('style');
  style.textContent = `
    .print-normalize input,
    .print-normalize textarea,
    .print-normalize select {
      border: none !important;
      border-bottom: none !important;
      background: transparent !important;
      outline: none !important;
      box-shadow: none !important;
      -webkit-appearance: none !important;
      appearance: none !important;
    }
    .print-normalize input::placeholder,
    .print-normalize textarea::placeholder {
      color: transparent !important;
      opacity: 0 !important;
    }
    .print-normalize [type="radio"],
    .print-normalize [type="checkbox"] {
      display: none !important;
    }
    .print-normalize .upload-icon,
    .print-normalize .calendar-icon,
    .print-normalize .dropdown-icon {
      display: none !important;
    }
    .print-normalize .dashed-border,
    .print-normalize [style*="dashed"] {
      border-style: solid !important;
    }
    .print-normalize ::-webkit-scrollbar {
      display: none !important;
    }
    .print-normalize * {
      scrollbar-width: none !important;
    }
  `;
  el.classList.add('print-normalize');
  el.appendChild(style);
}

export function captureDocDom(sourceEl: HTMLElement): CapturedDoc {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  normalizeForPrint(clone);

  const wrapper = document.createElement('div');
  wrapper.appendChild(clone);
  const html = wrapper.innerHTML;
  const css = collectStyles();

  return { html, css };
}

function buildFullHtml(captured: CapturedDoc, title: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
@page { size: A4 portrait; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; }
body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
${captured.css}
/* 打印可见性兜底：确保克隆到新窗口的内容在打印时全部可见，
   覆盖可能从主页面收集到的 body * visibility:hidden 全局规则 */
@media print {
  body[data-print-content],
  body[data-print-content] *,
  [data-print-content],
  [data-print-content] * {
    visibility: visible !important;
  }
  /* A4 纸张尺寸锁定，防止浏览器打印时按内容自然流走 */
  .a4-paper {
    width: 210mm !important;
    min-height: 297mm !important;
    max-height: 297mm !important;
    height: 297mm !important;
    box-sizing: border-box !important;
    padding: 20mm !important;
    overflow: hidden !important;
    page-break-after: always;
    break-after: page;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .a4-paper:last-child {
    page-break-after: auto;
    break-after: auto;
  }
}
</style>
</head>
<body data-print-content="true">
${captured.html}
</body>
</html>`;
}

/**
 * 从选择器克隆报告 DOM，并将所有 canvas 转为 dataURL 图片。
 * 用于打印、导出图片、导出 PDF 三出口共用同一份克隆 DOM，
 * 保证图表内容在各导出方式中均可正确呈现。
 *
 * 1. 等待双 rAF + 缓冲，确保 canvas 渲染完成
 * 2. 深克隆源节点
 * 3. 遍历 canvas → dataURL <img> 替换，保留原尺寸
 * 4. 外层包 A4 页面容器（210mm × 297mm，20mm padding，白底）
 */
export async function cloneDomWithCanvas(
  sourceSelector: string,
): Promise<HTMLElement> {
  const source = document.querySelector(sourceSelector) as HTMLElement | null;
  if (!source) {
    throw new Error(`未找到源 DOM: ${sourceSelector}`);
  }

  // 等待 canvas / 图表渲染完成（双 rAF + 缓冲）
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { setTimeout(resolve, 200); });
    });
  });

  const clone = source.cloneNode(true) as HTMLElement;
  clone.classList.add('for-export', 'print-clean-mode');

  // canvas → dataURL 图片替换
  const srcCanvases = source.querySelectorAll('canvas');
  const cloneCanvases = clone.querySelectorAll('canvas');
  const imgLoadPromises: Promise<void>[] = [];
  let emptyChartCount = 0;

  for (let i = 0; i < cloneCanvases.length; i += 1) {
    const cloneCvs = cloneCanvases[i];
    const srcCvs = srcCanvases[i];
    const parent = cloneCvs.parentNode;
    if (!parent) continue;

    let dataUrl = '';
    let naturalW = 0;
    let naturalH = 0;
    try {
      if (srcCvs && srcCvs.width > 0 && srcCvs.height > 0) {
        dataUrl = srcCvs.toDataURL('image/png');
        naturalW = srcCvs.width;
        naturalH = srcCvs.height;
      }
    } catch {
      dataUrl = '';
    }

    if (!dataUrl || dataUrl === 'data:,' || naturalW < 20 || naturalH < 20) {
      emptyChartCount += 1;
    }

    const cssW = srcCvs?.clientWidth || cloneCvs.clientWidth || naturalW;
    const cssH = srcCvs?.clientHeight || cloneCvs.clientHeight || naturalH;

    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = '';
    img.style.width = `${cssW}px`;
    img.style.height = `${cssH}px`;
    img.style.display = 'block';
    img.style.maxWidth = 'none';
    img.style.maxHeight = 'none';
    img.style.objectFit = 'fill';
    img.style.verticalAlign = 'top';

    imgLoadPromises.push(
      new Promise<void>((resolve) => {
        if (img.complete) { resolve(); return; }
        img.onload = () => resolve();
        img.onerror = () => resolve();
      }),
    );

    parent.replaceChild(img, cloneCvs);
  }

  await Promise.all(imgLoadPromises);

  if (emptyChartCount > 0) {
    logger.warn(`cloneDomWithCanvas: 有 ${emptyChartCount} 个图表可能为空`);
  }

  // A4 页面容器：210mm × 297mm，padding 20mm，白底
  const pageEl = document.createElement('div');
  pageEl.style.cssText =
    'width:210mm;min-height:297mm;box-sizing:border-box;'
    + `padding:20mm;background:#fff;`;

  // 追加 @page margin:0 覆盖，避免与打印窗口自身叠加
  const overrideStyle = document.createElement('style');
  overrideStyle.textContent = '@page { size: A4 portrait; margin: 0; }';
  pageEl.appendChild(overrideStyle);

  pageEl.appendChild(clone);
  return pageEl;
}

/**
 * 三出口统一包装：把克隆节点放进离屏容器，执行导出后清理。
 */
async function withExportContainer(
  clone: HTMLElement,
  fn: (pageEl: HTMLElement) => void | Promise<void>,
): Promise<void> {
  const container = document.createElement('div');
  container.style.cssText =
    'position:fixed;left:-9999px;top:0;z-index:-1;background:#fff;';
  container.appendChild(clone);
  document.body.appendChild(container);
  try {
    await fn(clone);
  } finally {
    // 延迟清理，确保打印窗口等异步流程已拿到内容
    setTimeout(() => {
      if (container.parentNode) document.body.removeChild(container);
    }, 3000);
  }
}

/** 打印 — 从选择器克隆 DOM（含 canvas→img），然后调用浏览器打印 */
export async function printFromSelector(
  selector: string,
  title = '打印',
): Promise<void> {
  const clone = await cloneDomWithCanvas(selector);
  await withExportContainer(clone, (pageEl) => {
    printFromDom(pageEl, title);
  });
}

/** 导出图片 — 从选择器克隆 DOM（含 canvas→img），然后 html2canvas 导出 PNG */
export async function exportImageFromSelector(
  selector: string,
  fileName = 'document',
): Promise<void> {
  const clone = await cloneDomWithCanvas(selector);
  await withExportContainer(clone, async (pageEl) => {
    await exportImageFromDom(pageEl, fileName);
  });
}

/** 导出 PDF — 从选择器克隆 DOM（含 canvas→img），然后 jsPDF 导出 */
export async function exportPdfFromSelector(
  selector: string,
  fileName = 'document',
): Promise<void> {
  const clone = await cloneDomWithCanvas(selector);
  await withExportContainer(clone, async (pageEl) => {
    await exportPdfFromDom(pageEl, fileName);
  });
}

/**
 * 从克隆节点中移除 measure 副本（PagedA4Container 等组件的离屏测量节点），
 * 避免打印/导出时出现空白页或重复内容。
 */
function removeMeasureNodes(el: HTMLElement): void {
  // 1) 标记了 data-ignore-print 的节点直接移除（PagedA4Container measure 容器等）
  const marked = el.querySelectorAll('[data-ignore-print]');
  marked.forEach((node) => {
    if (node.parentNode) node.parentNode.removeChild(node);
  });
  // 如果根节点自身就带 data-ignore-print
  if (el.hasAttribute?.('data-ignore-print')) {
    // 不删除根，只清空内容
    el.innerHTML = '';
    return;
  }

  // 2) 兜底：按样式特征识别离屏测量节点（兼容旧版组件）
  const measureSelectors = [
    '[style*="left:-9999px"]',
    '[style*="left: -9999px"]',
  ];
  for (const sel of measureSelectors) {
    const nodes = el.querySelectorAll<HTMLElement>(sel);
    nodes.forEach((node) => {
      if (node.style.visibility === 'hidden') {
        if (node.parentNode) node.parentNode.removeChild(node);
      }
    });
  }
}

/** 判断 .a4-paper 是否为横版 */
function isPaperLandscape(paperEl: HTMLElement): boolean {
  return paperEl.classList.contains('a4-landscape');
}

/** 收集容器内所有 .a4-paper 页面（排除空白 measure 节点等） */
function collectA4Papers(sourceEl: HTMLElement): HTMLElement[] {
  const papers = Array.from(sourceEl.querySelectorAll<HTMLElement>('.a4-paper'));
  // 如果源元素本身就是 .a4-paper
  if (sourceEl.classList?.contains('a4-paper')) {
    papers.unshift(sourceEl);
  }
  return papers.filter((p) => {
    // 排除离屏测量节点
    const left = p.style.left;
    if (left === '-9999px' || left === '-99999px') return false;
    return true;
  });
}

export function printFromDom(sourceEl: HTMLElement, title = '打印'): void {
  const cloneRoot = sourceEl.cloneNode(true) as HTMLElement;
  cloneRoot.setAttribute('data-print-content', 'true');
  // 移除 measure 副本，避免打印出空白页
  removeMeasureNodes(cloneRoot);
  normalizeForPrint(cloneRoot);
  const wrapper = document.createElement('div');
  wrapper.appendChild(cloneRoot);
  const normalizedHtml = wrapper.innerHTML;
  const css = collectStyles();
  const fullHtml = buildFullHtml({ html: normalizedHtml, css }, title);

  const printWindow = window.open('', '_blank', 'width=900,height=1200');
  if (!printWindow) {
    logger.warn('打印窗口被浏览器拦截');
    import('sonner').then(({ toast }) => {
      toast.warning('打印窗口被浏览器拦截，请允许本站点的弹出窗口');
    }).catch(() => {});
    return;
  }
  printWindow.document.open();
  printWindow.document.write(fullHtml);
  printWindow.document.close();

  const trigger = (): void => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      logger.error('打印触发失败', e);
      import('sonner').then(({ toast }) => {
        toast.error('打印触发失败：' + (msg || '未知错误'));
      }).catch(() => {});
    }
  };

  if (printWindow.document.fonts?.ready) {
    printWindow.document.fonts.ready.then(trigger).catch(trigger);
  } else {
    setTimeout(trigger, 500);
  }
}

/**
 * 导出前准备：克隆节点 → 放入视口内可见的离屏容器 → 预加载图片 → 等待字体
 * 离屏容器放在视口右侧外（但仍在渲染树内），确保 html2canvas 能捕获到像素
 */
async function prepareExportContainer(
  sourceEl: HTMLElement,
): Promise<{ container: HTMLDivElement; clone: HTMLElement; cleanup: () => void }> {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  removeMeasureNodes(clone);
  normalizeForPrint(clone);

  const container = document.createElement('div');
  container.style.cssText = [
    'position:fixed',
    'top:0',
    'left:-10000px',
    'width:9000px',
    'height:100vh',
    'overflow:visible',
    'z-index:-1',
    'background:#fff',
    'pointer-events:none',
    'opacity:1',
    'visibility:visible',
  ].join(';') + ';';
  container.appendChild(clone);
  document.body.appendChild(container);

  // 强制 eager 加载所有图片，并等待加载完成
  const imgs = clone.querySelectorAll('img');
  const imgPromises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    img.loading = 'eager';
    img.decoding = 'async';
    if (img.complete && img.naturalWidth > 0) return;
    imgPromises.push(
      new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      }),
    );
  });

  // 等待字体加载完成
  const fontPromise = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

  // 等待两帧 + 图片 + 字体
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await Promise.all([...imgPromises, fontPromise]);
  // 额外等待 150ms 确保渲染稳定
  await new Promise<void>((resolve) => setTimeout(resolve, 150));

  const cleanup = (): void => {
    if (container.parentNode) {
      document.body.removeChild(container);
    }
  };

  return { container, clone, cleanup };
}

/**
 * 解析 html2canvas 导出失败的具体原因，并返回可读消息 + 修复建议
 */
function diagnoseExportError(err: unknown, context: string): string {
  const msg = err instanceof Error ? err.message : String(err ?? '未知错误');
  const lower = msg.toLowerCase();
  let reason = msg;
  let suggestion = '';

  if (lower.includes('tainted') || lower.includes('cross-origin') || lower.includes('cors')) {
    reason = '图片跨域污染（CORS）：部分图片来自外部域名且未允许跨域';
    suggestion = '建议：将图片上传到应用内存储，或为外部图片配置 CORS 头';
  } else if (lower.includes('canvas') && lower.includes('empty')) {
    reason = '画布为空：导出的页面内容可能是空白或不可见';
    suggestion = '建议：确认页面内容已渲染、容器可见、无 visibility:hidden / opacity:0';
  } else if (lower.includes('security') || lower.includes('安全')) {
    reason = '浏览器安全策略阻止了画布读取';
    suggestion = '建议：检查页面内是否有跨域 iframe 或 SVG 引用外部资源';
  } else if (lower.includes('timeout') || lower.includes('超时')) {
    reason = '导出超时：页面内容过大或资源加载过慢';
    suggestion = '建议：减少内容长度，或等待图片/字体加载完成后再导出';
  } else if (lower.includes('memory') || lower.includes('内存')) {
    reason = '内存不足：导出页面过大导致浏览器内存不足';
    suggestion = '建议：降低导出清晰度，或分批导出';
  } else if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('加载失败')) {
    reason = '资源加载失败：部分图片或字体资源加载失败';
    suggestion = '建议：检查图片 URL 是否可访问，网络是否正常';
  }

  if (suggestion) {
    return `${context}失败：${reason}。${suggestion}`;
  }
  return `${context}失败：${msg}`;
}

/**
 * 导出图片：逐个 .a4-paper 截图，每页一张 PNG，不带灰底和间距。
 * - 如果容器内有 .a4-paper：逐页截图，依次下载（第 1 页用原名，后续加 _页号）
 * - 如果没有 .a4-paper（兼容旧调用方）：对整块节点截图
 * 每页图片尺寸就是 a4-paper 的实际尺寸（794×1123px 左右）
 */
export async function exportImageFromDom(
  sourceEl: HTMLElement,
  fileName = 'document',
): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');

  const loadingId = toast.loading('正在生成图片...');

  const { clone, cleanup } = await prepareExportContainer(sourceEl);

  try {
    const papers = collectA4Papers(clone);

    if (papers.length > 0) {
      // ===== 有 .a4-paper：逐张截图，单张超高时按 A4 高度切片分成多张 =====
      let pageIndex = 0;
      let totalPages = 0;

      // 先估算总页数
      for (const paper of papers) {
        const isLandscape = isPaperLandscape(paper);
        const pageHpx = isLandscape ? A4_WIDTH_PX : A4_HEIGHT_PX;
        const h = paper.offsetHeight || pageHpx;
        totalPages += Math.max(1, Math.ceil(h / pageHpx));
      }

      for (let i = 0; i < papers.length; i += 1) {
        const paper = papers[i];
        const isLandscape = isPaperLandscape(paper);
        const pageWpx = isLandscape ? A4_HEIGHT_PX : A4_WIDTH_PX;
        const pageHpx = isLandscape ? A4_WIDTH_PX : A4_HEIGHT_PX;
        const paperHpx = paper.offsetHeight || pageHpx;

        toast.loading(`正在生成图片（第 ${pageIndex + 1}/${totalPages} 页）...`, { id: loadingId });

        const canvas = await html2canvas(paper, {
          scale: SCALE,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          width: paper.offsetWidth || pageWpx,
          height: paperHpx,
          windowWidth: paper.offsetWidth || pageWpx,
          scrollX: 0,
          scrollY: 0,
        });

        if (!canvas || canvas.width === 0 || canvas.height === 0) {
          throw new Error(`第 ${i + 1} 张纸生成的画布为空`);
        }

        // 按 A4 高度切分
        const subPages = Math.max(1, Math.ceil(canvas.height / (pageHpx * SCALE)));
        const sliceHeightPx = pageHpx * SCALE;

        for (let s = 0; s < subPages; s += 1) {
          const yStart = s * sliceHeightPx;
          const remaining = canvas.height - yStart;
          const sliceH = Math.min(sliceHeightPx, remaining);

          let pageDataUrl: string;
          if (subPages === 1) {
            pageDataUrl = canvas.toDataURL('image/png');
          } else {
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sliceH;
            const sctx = sliceCanvas.getContext('2d');
            if (!sctx) throw new Error('无法创建切片画布');
            sctx.drawImage(
              canvas,
              0, yStart, canvas.width, sliceH,
              0, 0, sliceCanvas.width, sliceH,
            );
            pageDataUrl = sliceCanvas.toDataURL('image/png');
          }

          const link = document.createElement('a');
          const suffix = totalPages === 1 ? '' : `_第${pageIndex + 1}页`;
          link.download = `${fileName}${suffix}.png`;
          link.href = pageDataUrl;
          link.click();
          pageIndex += 1;
        }

        // 每张纸之间让一帧，避免浏览器卡死
        if (i < papers.length - 1) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
      }

      toast.success(`成功导出 ${pageIndex} 张图片`, { id: loadingId });
    } else {
      // ===== 无 .a4-paper：兼容旧调用方，整块截图 =====
      const fullWidth = Math.max(clone.scrollWidth, A4_WIDTH_PX);
      const fullHeight = clone.scrollHeight;

      clone.style.overflow = 'visible';
      clone.style.height = 'auto';
      clone.style.position = 'relative';
      clone.style.transform = 'none';
      clone.style.webkitTransform = 'none';
      clone.style.width = `${fullWidth}px`;
      clone.style.minHeight = `${fullHeight}px`;

      const canvas = await html2canvas(clone, {
        scale: SCALE,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: fullWidth,
        height: fullHeight,
        windowWidth: fullWidth,
        scrollX: 0,
        scrollY: 0,
      });

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('生成的画布为空');
      }

      const link = document.createElement('a');
      link.download = `${fileName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('导出图片成功', { id: loadingId });
    }
  } catch (e) {
    const err = e as Error;
    logger.error('导出图片失败', {
      message: err?.message,
      stack: err?.stack,
      sourceTag: sourceEl?.tagName,
      sourceClass: sourceEl?.className,
    });
    const errorMsg = diagnoseExportError(err, '导出图片');
    toast.error(errorMsg, { id: loadingId });
    throw e;
  } finally {
    cleanup();
  }
}

/**
 * 导出 PDF：逐个 .a4-paper 截图后逐页放进 jsPDF（A4 210×297mm）。
 * - 每页图片按比例缩放填满整页
 * - 横版页（.a4-landscape）用 landscape 方向（297×210mm）
 * - 无 .a4-paper 时兼容旧调用方：整块截图 + 按 297mm 切分（保留原有行为）
 */
export async function exportPdfFromDom(
  sourceEl: HTMLElement,
  fileName = 'document',
): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');

  const loadingId = toast.loading('正在导出 PDF...');

  const { clone, cleanup } = await prepareExportContainer(sourceEl);

  try {
    const papers = collectA4Papers(clone);

    if (papers.length > 0) {
      // ===== 有 .a4-paper：逐张截图，单张超高时按 A4 高度切片分成多页 =====
      let pdf: InstanceType<typeof jsPDF> | null = null;
      let pageIndex = 0;
      let totalPages = 0;

      // 先估算总页数用于进度提示
      for (const paper of papers) {
        const isLandscape = isPaperLandscape(paper);
        const pageHpx = isLandscape ? A4_WIDTH_PX : A4_HEIGHT_PX;
        const h = paper.offsetHeight || pageHpx;
        totalPages += Math.max(1, Math.ceil(h / pageHpx));
      }

      for (let i = 0; i < papers.length; i += 1) {
        const paper = papers[i];
        const isLandscape = isPaperLandscape(paper);
        const orientation: 'portrait' | 'landscape' = isLandscape ? 'landscape' : 'portrait';
        const pageWmm = isLandscape ? 297 : 210;
        const pageHmm = isLandscape ? 210 : 297;
        const pageWpx = isLandscape ? A4_HEIGHT_PX : A4_WIDTH_PX;
        const pageHpx = isLandscape ? A4_WIDTH_PX : A4_HEIGHT_PX;
        const paperHpx = paper.offsetHeight || pageHpx;

        toast.loading(`正在生成 PDF（第 ${pageIndex + 1}/${totalPages} 页）...`, { id: loadingId });

        const canvas = await html2canvas(paper, {
          scale: SCALE,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          width: paper.offsetWidth || pageWpx,
          height: paperHpx,
          windowWidth: paper.offsetWidth || pageWpx,
          scrollX: 0,
          scrollY: 0,
        });

        if (!canvas || canvas.width === 0 || canvas.height === 0) {
          throw new Error(`第 ${i + 1} 张纸生成的画布为空`);
        }

        // 按 A4 高度切分：一张纸可能对应多页 PDF
        const subPages = Math.max(1, Math.ceil(canvas.height / (pageHpx * SCALE)));
        const sliceHeightPx = pageHpx * SCALE; // 每页在画布上的像素高度
        const imgWmm = pageWmm;
        const imgHmmPerPage = pageHmm;

        for (let s = 0; s < subPages; s += 1) {
          const yStart = s * sliceHeightPx;
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          const remaining = canvas.height - yStart;
          sliceCanvas.height = Math.min(sliceHeightPx, remaining);
          const sctx = sliceCanvas.getContext('2d');
          if (!sctx) throw new Error('无法创建切片画布');
          sctx.drawImage(
            canvas,
            0, yStart, canvas.width, sliceCanvas.height,
            0, 0, sliceCanvas.width, sliceCanvas.height,
          );
          const imgData = sliceCanvas.toDataURL('image/jpeg', 0.92);

          if (pageIndex === 0) {
            pdf = new jsPDF({
              orientation,
              unit: 'mm',
              format: 'a4',
            });
          } else {
            if (!pdf) throw new Error('PDF 实例未初始化');
            pdf.addPage([pageWmm, pageHmm], orientation);
          }

          pdf.addImage(imgData, 'JPEG', 0, 0, imgWmm, imgHmmPerPage);
          pageIndex += 1;
        }

        // 每张纸之间让一帧，避免浏览器卡死
        if (i < papers.length - 1) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
      }

      if (pdf) {
        pdf.save(`${fileName}.pdf`);
        toast.success(`成功导出 ${pageIndex} 页 PDF`, { id: loadingId });
      }
    } else {
      // ===== 无 .a4-paper：兼容旧调用方，整块截图 + 按页切分 =====
      const fullWidth = Math.max(clone.scrollWidth, A4_WIDTH_PX);
      const fullHeight = clone.scrollHeight;

      clone.style.overflow = 'visible';
      clone.style.height = 'auto';
      clone.style.position = 'relative';
      clone.style.transform = 'none';
      clone.style.webkitTransform = 'none';
      clone.style.width = `${fullWidth}px`;
      clone.style.minHeight = `${fullHeight}px`;

      const canvas = await html2canvas(clone, {
        scale: SCALE,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: fullWidth,
        height: fullHeight,
        windowWidth: fullWidth,
        scrollX: 0,
        scrollY: 0,
      });

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('生成的画布为空');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const pageHeight = 297;

      const imgData = canvas.toDataURL('image/jpeg', 0.92);

      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      } else {
        const totalPages = Math.ceil(imgHeight / pageHeight);
        for (let i = 0; i < totalPages; i += 1) {
          const yOffset = -i * pageHeight;
          const remainingHeight = imgHeight - i * pageHeight;
          if (remainingHeight < pageHeight * 0.05) {
            continue;
          }
          if (i > 0) pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, imgHeight);
        }
      }

      pdf.save(`${fileName}.pdf`);
      toast.success('导出 PDF 成功', { id: loadingId });
    }
  } catch (e) {
    const err = e as Error;
    logger.error('导出 PDF 失败', {
      message: err?.message,
      stack: err?.stack,
      sourceTag: sourceEl?.tagName,
      sourceClass: sourceEl?.className,
    });
    const errorMsg = diagnoseExportError(err, '导出 PDF');
    toast.error(errorMsg, { id: loadingId });
    throw e;
  } finally {
    cleanup();
  }
}

export async function exportMultiDocPdf(
  sourceEls: HTMLElement[],
  fileName = 'documents',
): Promise<void> {
  const { toast } = await import('sonner');
  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');

  const loadingId = toast.loading(`正在导出 ${sourceEls.length} 份文书 PDF...`);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;';
  document.body.appendChild(container);

  try {
    for (let i = 0; i < sourceEls.length; i += 1) {
      const sourceEl = sourceEls[i];
      const clone = sourceEl.cloneNode(true) as HTMLElement;
      normalizeForPrint(clone);
      container.appendChild(clone);

      const canvas = await html2canvas(clone, {
        scale: SCALE,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: A4_WIDTH_PX,
        windowWidth: A4_WIDTH_PX,
      });

      container.removeChild(clone);

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, imgWidth, imgHeight);

      if (imgHeight > 297) {
        let heightLeft = imgHeight - 297;
        while (heightLeft > 0) {
          pdf.addPage();
          const y = 297 - imgHeight + (imgHeight - heightLeft - 297);
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, y, imgWidth, imgHeight);
          heightLeft -= 297;
        }
      }
    }

    pdf.save(`${fileName}.pdf`);
    toast.success(`成功导出 ${sourceEls.length} 份文书`, { id: loadingId });
  } catch (e) {
    logger.error('批量导出 PDF 失败', e);
    const msg = e instanceof Error ? e.message : String(e);
    toast.error(`导出 PDF 失败：${msg || '未知错误'}`, { id: loadingId });
    throw e;
  } finally {
    document.body.removeChild(container);
  }
}
