import { logger } from '@lark-apaas/client-toolkit/logger';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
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
</style>
</head>
<body>
${captured.html}
</body>
</html>`;
}

export function printFromDom(sourceEl: HTMLElement, title = '打印'): void {
  const captured = captureDocDom(sourceEl);
  const fullHtml = buildFullHtml(captured, title);

  const printWindow = window.open('', '_blank', 'width=900,height=1200');
  if (!printWindow) {
    logger.warn('打印窗口被拦截');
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
