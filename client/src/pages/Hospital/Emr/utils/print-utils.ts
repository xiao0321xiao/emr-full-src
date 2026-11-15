import { printHtml } from '@client/src/utils/print-iframe';

export function printDocument(bodyHtml: string, title = '打印'): void {
  const trimmed = bodyHtml.trim();
  const isFullHtml = /^<!DOCTYPE\s|<html[\s>]/i.test(trimmed);

  if (isFullHtml) {
    printFullHtml(bodyHtml, title);
    return;
  }

  const extraCss = `
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; background: #fff; width: 210mm; }
img { max-width: 100%; }
  `;
  printHtml(bodyHtml, { title, extraCss, removeInputBorders: true });
}

export function printFullHtml(fullHtml: string, title = '打印'): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '-1';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(fullHtml);
  doc.close();

  const doPrint = (): void => {
    try {
      win.focus();
      win.print();
    } catch (_) { /* ignore */ }
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 500);
  };

  const waitForAll = (): void => {
    const fontsReady = doc.fonts && doc.fonts.ready
      ? doc.fonts.ready
      : Promise.resolve();

    const imgs = Array.from(doc.images);
    const imgPromises = imgs.map((img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all([fontsReady, ...imgPromises])
      .then(() => {
        setTimeout(doPrint, 200);
      })
      .catch(() => {
        setTimeout(doPrint, 300);
      });
  };

  if (doc.readyState === 'complete') {
    setTimeout(waitForAll, 100);
  } else {
    iframe.onload = () => {
      setTimeout(waitForAll, 100);
    };
  }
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
    font-family: "SimHei", "微软雅黑", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #1a365d;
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
  .print-patient-bar { display: flex; justify-content: space-between; align-items: stretch; font-size: 11.5px; color: #1a202c; padding: 4px 0; line-height: 1.5; font-family: "SimSun", "宋体", serif; gap: 0; border-bottom: 1.5px solid #334155; }
  .print-patient-bar .print-info-item {
    flex: 1 1 0;
    border: 1px solid #334155;
    border-right: none;
    padding: 2px 6px;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 11.5px;
    line-height: 1.5;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .print-patient-bar .print-info-item:first-child { border-left: 1px solid #334155; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  `;
}

export function getPrintA4Css(): string {
  return `
  @page { size: A4 portrait; margin: 20mm; }
  @page { @bottom-center { content: "第 " counter(page) " 页 共 " counter(pages) " 页"; font-size: 9pt; color: #666; } }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
  `;
}

/**
 * 统一病程文书打印版签名区 CSS
 * 与 EmrSignatureBlock 屏幕组件保持一致的视觉风格：
 * - 标签固定 80px 右对齐 + 冒号
 * - 值区固定 210px，底部黑色下划线
 * - 两行间距 7px
 * - 字体：宋体 14px 黑色
 * - 签名图高度 38px
 */
export function getPrintSignBlockCss(): string {
  return `
  .print-sign-block {
    width: 298px;
    margin-left: auto;
    margin-right: 0;
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #000;
  }
  .print-sign-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    color: #000;
  }
  .print-sign-label {
    width: 80px;
    min-width: 80px;
    max-width: 80px;
    flex: none;
    white-space: nowrap;
    text-align: right;
    color: #000;
    font-size: 14px;
    line-height: 28px;
    font-family: "SimSun", "宋体", serif;
  }
  .print-sign-value {
    width: 210px;
    min-width: 210px;
    max-width: 210px;
    flex: none;
    border-bottom: 1px solid #000;
    padding: 0 4px 2px 4px;
    text-align: left;
    line-height: 28px;
    min-height: 30px;
    white-space: nowrap;
    display: flex;
    align-items: flex-end;
    color: #000;
    font-size: 14px;
    font-family: "SimSun", "宋体", serif;
    overflow: visible;
    box-sizing: border-box;
  }
  .print-sign-name {
    white-space: nowrap;
    color: #000;
    font-size: 14px;
    line-height: 28px;
  }
  .print-sign-img {
    height: 38px;
    width: auto;
    max-width: none;
    object-fit: contain;
    vertical-align: bottom;
    background: transparent;
    margin-left: 5px;
  }
  `;
}

/**
 * 构建打印版签名区 HTML
 * @param doctorName 医师姓名
 * @param signImgUrl 签名图片 URL（空则不显示）
 * @param dateValue 日期值（完整日期时间字符串）
 * @param signLabel 签名行标签，默认"医师签名"
 * @param dateLabel 日期行标签，默认"日　　期"（6个全角空格占位）
 */
export function buildPrintSignatureBlock(
  doctorName: string,
  signImgUrl: string,
  dateValue: string,
  signLabel = '医师签名',
  dateLabel = '日　　期',
): string {
  return `
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">${signLabel}：</span>
        <span class="print-sign-value">
          <span class="print-sign-name">${doctorName || ''}</span>
          ${signImgUrl ? `<img class="print-sign-img" src="${signImgUrl}" alt="医师签名" />` : ''}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${dateLabel}：</span>
        <span class="print-sign-value">${dateValue || ''}</span>
      </div>
    </div>
  `;
}

export interface PrintInfoItem {
  label: string;
  value: string | number;
}

export function buildPrintInfoBar(items: PrintInfoItem[]): string {
  if (!items || items.length === 0) return '';
  const cells = items.map((item: PrintInfoItem): string => `
    <div class="print-info-item">
      <span class="print-info-label">${item.label}：</span>
      <span class="print-info-value">${item.value ?? ''}</span>
    </div>
  `).join('');
  return `<div class="print-patient-bar">${cells}</div>`;
}
