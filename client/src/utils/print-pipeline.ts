import { logger } from '@lark-apaas/client-toolkit/logger';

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

export function printFromDom(sourceEl: HTMLElement, title = '打印'): void {
  const cloneRoot = sourceEl.cloneNode(true) as HTMLElement;
  cloneRoot.setAttribute('data-print-content', 'true');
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
      logger.error('打印触发失败', e);
    }
  };

  if (printWindow.document.fonts?.ready) {
    printWindow.document.fonts.ready.then(trigger).catch(trigger);
  } else {
    setTimeout(trigger, 500);
  }
}

export async function exportImageFromDom(
  sourceEl: HTMLElement,
  fileName = 'document',
): Promise<void> {
  const { toast } = await import('sonner');
  const { default: html2canvas } = await import('html2canvas');

  const clone = sourceEl.cloneNode(true) as HTMLElement;
  normalizeForPrint(clone);

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;';
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(clone, {
      scale: SCALE,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: A4_WIDTH_PX,
      windowWidth: A4_WIDTH_PX,
    });

    const link = document.createElement('a');
    link.download = `${fileName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('导出图片成功');
  } catch (e) {
    logger.error('导出图片失败', e);
    toast.error('导出图片失败');
    throw e;
  } finally {
    document.body.removeChild(container);
  }
}

export async function exportPdfFromDom(
  sourceEl: HTMLElement,
  fileName = 'document',
): Promise<void> {
  const { toast } = await import('sonner');
  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');

  const loadingId = toast.loading('正在导出 PDF...');

  const clone = sourceEl.cloneNode(true) as HTMLElement;
  normalizeForPrint(clone);

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;width:' + A4_WIDTH_PX + 'px;';
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(clone, {
      scale: SCALE,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: A4_WIDTH_PX,
      windowWidth: A4_WIDTH_PX,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const pageHeight = 297;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${fileName}.pdf`);
    toast.success('导出 PDF 成功', { id: loadingId });
  } catch (e) {
    logger.error('导出 PDF 失败', e);
    toast.error('导出 PDF 失败', { id: loadingId });
    throw e;
  } finally {
    document.body.removeChild(container);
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
    toast.error('导出 PDF 失败', { id: loadingId });
    throw e;
  } finally {
    document.body.removeChild(container);
  }
}
