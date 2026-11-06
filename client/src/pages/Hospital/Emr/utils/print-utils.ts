/**
 * 住院文书统一打印工具（湘雅二风格）
 *
 * 对外函数签名保持不变：
 *   printDocument(bodyHtml, title?)
 *   printFullHtml(fullHtml, title?)
 *   getPrintHeaderCss()
 *   getPrintA4Css()
 *
 * 内部统一使用 @client/src/utils/xiangya-print 的页眉 / 页脚 / 基础样式，
 * 34 个住院文书页面自动获得湘雅二打印风格，无需各自修改。
 */

import {
  applyXiangyaStyleToEmrHtml,
  xiangyaEmrOverrideStyles,
  xiangyaHeaderStyles,
  xiangyaWrapHtml,
} from '@client/src/utils/xiangya-print';

/** 判断传入内容是否为完整 HTML 文档 */
function isFullDocument(html: string): boolean {
  return /<html[\s>]|<!doctype/i.test(html);
}

function openPrintWindow(): Window | null {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return null;
  }
  return printWindow;
}

/**
 * 写入 HTML 并触发打印
 * load 事件 + 兜底定时器双重触发，确保样式与图片就绪后再打印
 */
function writeAndPrint(
  printWindow: Window,
  fullHtml: string,
  title: string,
  fallbackDelay: number,
): void {
  printWindow.document.open();
  printWindow.document.write(fullHtml);
  printWindow.document.close();

  if (title && printWindow.document.title === '') {
    printWindow.document.title = title;
  }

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
  setTimeout(doPrint, fallbackDelay);
}

/**
 * 打印 body 片段（自动包一层 HTML 骨架）
 * 注意：传入的 bodyHtml 若是完整 <!DOCTYPE html> 文档则直接使用；
 * 否则按 body 内部片段包一层湘雅二风格骨架。
 */
export function printDocument(bodyHtml: string, title = '打印'): void {
  const printWindow = openPrintWindow();
  if (!printWindow) return;

  // 完整文档：直接追加湘雅二覆盖样式与页脚页码
  // body 片段：先包一层湘雅二文档骨架，再追加覆盖样式与页码
  const fullHtml = applyXiangyaStyleToEmrHtml(
    isFullDocument(bodyHtml) ? bodyHtml : xiangyaWrapHtml(title, '', bodyHtml),
  );
  writeAndPrint(printWindow, fullHtml, title, 800);
}

/**
 * 打印完整 HTML 文档（直接写入，不再额外包裹）
 * 适用于传入的 html 已经是完整的 <!DOCTYPE html>...</html> 文档
 */
export function printFullHtml(fullHtml: string, title = '打印'): void {
  const printWindow = openPrintWindow();
  if (!printWindow) return;

  writeAndPrint(printWindow, applyXiangyaStyleToEmrHtml(fullHtml), title, 1200);
}

/**
 * 打印页眉 CSS（湘雅二风格）
 * 供仍在页面内手写 print-* 类体系的业务代码复用
 */
export function getPrintHeaderCss(): string {
  return `${xiangyaHeaderStyles()}\n${xiangyaEmrOverrideStyles()}`;
}

/**
 * A4 打印基础 CSS（湘雅二风格：18mm 边距、宋体、表格居中）
 */
export function getPrintA4Css(): string {
  return `
  @page { size: A4 portrait; margin: 18mm 16mm 18mm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.5; color: #000; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #000; padding: 4px 8px; text-align: center; vertical-align: middle; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  img { max-width: 100%; }
  ${xiangyaEmrOverrideStyles()}
  `;
}
