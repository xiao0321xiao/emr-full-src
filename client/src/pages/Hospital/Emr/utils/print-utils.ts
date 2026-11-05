/**
 * 打印 body 片段（自动包一层 HTML 骨架）
 * 注意：传入的 bodyHtml 只能是 body 内部的内容，不能是完整 HTML 文档
 */
export function printDocument(bodyHtml: string, title = '打印'): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return;
  }
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
@page { size: A4 portrait; margin: 20mm 25mm; }
html, body { margin: 0; padding: 0; width: 100%; min-height: 100%; }
body { font-family: "SimSun", "宋体", serif; font-size: 12pt; line-height: 1.5; color: #000; background: #fff; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style>
</head>
<body>
${bodyHtml}
<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>
</body>
</html>`;
  printWindow.document.open();
  printWindow.document.write(fullHtml);
  printWindow.document.close();

  // Fallback: 外部也做一次延迟打印，双重保险
  const tryPrintFallback = (): void => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      // ignore
    }
  };
  setTimeout(tryPrintFallback, 500);
}

/**
 * 打印完整 HTML 文档（直接写入，不再额外包裹）
 * 适用于传入的 html 已经是完整的 <!DOCTYPE html>...</html> 文档
 */
export function printFullHtml(fullHtml: string, title = '打印'): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return;
  }
  printWindow.document.open();
  printWindow.document.write(fullHtml);
  printWindow.document.close();

  // 确保标题正确（即使传入的 HTML 里有 title 也同步一下窗口标题）
  if (title && printWindow.document.title === '') {
    printWindow.document.title = title;
  }

  // 触发打印（等待资源加载）
  const doPrint = (): void => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      // ignore
    }
  };
  if (printWindow.document.readyState === 'complete') {
    setTimeout(doPrint, 200);
  } else {
    printWindow.addEventListener('load', () => setTimeout(doPrint, 200));
  }
  // Fallback：1 秒后强制打印
  setTimeout(doPrint, 1000);
}

export function getPrintHeaderCss(): string {
  return `
  .print-hospital-row { display: flex; align-items: center; justify-content: center; gap: 4px; margin-bottom: 4px; }
  .print-hospital-emblem { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-hospital-text { text-align: center; display: flex; flex-direction: column; align-items: stretch; min-width: 380px; }
  .print-hospital-cn {
    display: block;
    width: 100%;
    text-align: justify;
    text-align-last: justify;
    font-family: "SimSun", "宋体", serif;
    font-size: 22px;
    font-weight: bold;
    color: #000;
    line-height: 1.3;
    letter-spacing: 2px;
  }
  .print-hospital-en {
    display: block;
    width: 100%;
    text-align: justify;
    text-align-last: justify;
    font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif';
    font-size: 11px;
    color: #475569;
    letter-spacing: 0.08em;
    line-height: 1.3;
    margin-top: 6px;
    font-style: italic;
    font-weight: 500;
    padding-left: 2px;
  }
  .print-patient-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 11.5px;
    color: #334155;
    padding: 4px 0;
    line-height: 1.6;
    font-family: "SimSun", "宋体", serif;
    gap: 6px;
    border-bottom: 1.5px solid #334155;
    overflow: hidden;
  }
  .print-patient-bar span { white-space: nowrap; }
  `;
}

export function getPrintA4Css(): string {
  return `
  @page { size: A4 portrait; margin: 20mm 25mm; }
  body { font-family: "SimSun", "宋体", serif; font-size: 12pt; line-height: 1.5; color: #000; margin: 0; padding: 0; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #000; padding: 4px 8px; text-align: center; vertical-align: middle; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  img { max-width: 100%; }
  `;
}
