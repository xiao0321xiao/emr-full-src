export function printDocument(html: string, title = '打印'): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    const { toast } = require('sonner');
    toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.document.title = title;

  const tryPrint = (): void => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      setTimeout(tryPrint, 100);
    }
  };

  if (printWindow.document.readyState === 'complete') {
    setTimeout(tryPrint, 100);
  } else {
    printWindow.onload = () => {
      setTimeout(tryPrint, 100);
    };
  }
}

export function getPrintHeaderCss(): string {
  return `
  .print-hospital-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 4px; }
  .print-hospital-emblem { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-hospital-text { text-align: center; display: flex; flex-direction: column; align-items: center; }
  .print-hospital-cn,
  .print-hospital-en {
    display: inline-block;
    width: 320px;
    text-align: center;
  }
  .print-hospital-cn { font-family: "SimHei", "微软雅黑", sans-serif; font-size: 18px; font-weight: bold; color: #1a365d; line-height: 1.3; letter-spacing: 0.15em; }
  .print-hospital-en { font-family: Georgia, "Times New Roman", serif; font-size: 9px; color: #475569; letter-spacing: 0.15em; line-height: 1.3; margin-top: 2px; }
  `;
}

export function getPrintA4Css(): string {
  return `
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
  `;
}
