import { printHtml } from '@client/src/utils/print-iframe';

export function printDocument(bodyHtml: string, title = '打印'): void {
  const trimmed = bodyHtml.trim();
  const isFullHtml = /^<!DOCTYPE\s|<html[\s>]/i.test(trimmed);

  if (isFullHtml) {
    printFullHtml(bodyHtml, title);
    return;
  }

  const extraCss = `
@page { size: A4 portrait; margin: 12mm 14mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; background: #fff; width: 100%; margin: 0; }
.rich-doc-body, .doc-page, .a4-page { padding: 0 !important; margin: 0 auto !important; min-height: 0 !important; height: auto !important; width: 100% !important; }
img { max-width: 100%; }
  `;
  printHtml(bodyHtml, { title, extraCss, removeInputBorders: true, pageMargin: '12mm 14mm' });
}

export function printFullHtml(fullHtml: string, title = '打印'): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '0';
  iframe.style.opacity = '1';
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

  let printed = false;
  const doPrint = (): void => {
    if (printed) return;
    printed = true;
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

    const ready = Promise.all([fontsReady, ...imgPromises])
      .catch(() => undefined);

    Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 1200))])
      .then(() => {
        setTimeout(doPrint, 100);
      });
    setTimeout(doPrint, 1500);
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
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-info-row { display: flex; flex-wrap: wrap; align-items: center; }
  .print-info-row + .print-info-row { margin-top: 2px; }
  .print-info-item {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    margin-right: 16px;
    font-size: 13px;
    line-height: 1.8;
    box-sizing: border-box;
  }
  .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-info-value { flex: none; }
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
    break-inside: avoid;
    page-break-inside: avoid;
    width: fit-content;
    min-width: 320px;
    max-width: 100%;
    margin-left: auto;
    margin-right: 0;
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #000;
  }
  .print-sign-row {
    display: grid;
    grid-template-columns: 5.8em minmax(0, 1fr);
    column-gap: 0;
    align-items: center;
    min-height: 34px;
    color: #000;
  }
  .print-sign-label {
    width: auto;
    min-width: 0;
    max-width: none;
    white-space: nowrap;
    text-align: left;
    color: #000;
    font-size: 14px;
    line-height: 30px;
    font-family: "SimSun", "宋体", serif;
  }
  .print-sign-value {
    width: auto;
    min-width: 0;
    padding: 0 4px 2px 2px;
    text-align: left;
    line-height: 30px;
    min-height: 34px;
    white-space: nowrap;
    display: flex;
    align-items: center;
    color: #000;
    font-size: 14px;
    font-family: "SimSun", "宋体", serif;
    box-sizing: border-box;
  }
  .print-sign-name {
    white-space: nowrap;
    color: #000;
    font-size: 14px;
    line-height: 28px;
  }
  .print-sign-img {
    height: 30px;
    width: auto;
    max-width: 140px;
    object-fit: contain;
    vertical-align: bottom;
    background: transparent;
    margin-left: 2px;
  }
  .print-sign-multi {
    flex-wrap: wrap;
    white-space: normal;
    row-gap: 2px;
  }
  .print-sign-img-multi {
    max-width: 96px;
    margin: 0 2px;
  }
  .print-sign-sep {
    color: #000;
    font-size: 14px;
    line-height: 28px;
    margin: 0 2px;
  }
  `;
}

/** 病程类文书签名日期：年月日 + 时分秒，缺秒补 00 */
function signDateTime(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const p = (n: number | string) => String(n).padStart(2, '0');
  const cn = s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})[：:时](\d{1,2})分?(?:[：:]?(\d{1,2})秒?)?)?/);
  if (cn) {
    const [, y, m, d, hh, mi, ss] = cn;
    return `${y}年${p(m)}月${p(d)}日 ${p(hh || 0)}:${p(mi || 0)}:${p(ss || 0)}`;
  }
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2})[：:](\d{1,2})(?:[：:](\d{1,2}))?)?/);
  if (iso) {
    const [, y, m, d, hh, mi, ss] = iso;
    return `${y}年${p(m)}月${p(d)}日 ${p(hh || 0)}:${p(mi || 0)}:${p(ss || 0)}`;
  }
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return s;
  return `${dt.getFullYear()}年${p(dt.getMonth() + 1)}月${p(dt.getDate())}日 ${p(dt.getHours())}:${p(dt.getMinutes())}:${p(dt.getSeconds())}`;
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
  showTime = false,
): string {
  return `
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">${signLabel}：</span>
        <span class="print-sign-value">
          <span class="print-sign-name">${escapePrintHtml(doctorName)}</span>
          ${signImgUrl ? `<img class="print-sign-img" src="${signImgUrl}" alt="${escapePrintHtml(doctorName)}签名" title="${escapePrintHtml(doctorName)}" />` : ''}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${dateLabel}：</span>
        <span class="print-sign-value">${escapePrintHtml(showTime ? signDateTime(dateValue) : signDateOnly(dateValue))}</span>
      </div>
    </div>
  `;
}

/** 多名医师联合签名：姓名/签名图按“/”并列，日期可带时分秒 */
export function buildPrintMultiSignatureBlock(
  doctorNames: string,
  dateValue: string,
  resolveSignature: (name: string) => string,
  showTime = true,
): string {
  const names = String(doctorNames || '')
    .split(/[\/、,，]/)
    .map((n) => n.trim())
    .filter(Boolean);
  if (names.length === 0) return '';
  const valueHtml = names
    .map((name) => {
      const img = resolveSignature(name);
      const nameHtml = `<span class="print-sign-name">${escapePrintHtml(name)}</span>`;
      const imgHtml = img
        ? `<img class="print-sign-img print-sign-img-multi" src="${img}" alt="${escapePrintHtml(name)}签名" title="${escapePrintHtml(name)}" />`
        : '';
      return nameHtml + imgHtml;
    })
    .join('<span class="print-sign-sep">/</span>');
  return `
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value print-sign-multi">${valueHtml}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">日　　期：</span>
        <span class="print-sign-value">${escapePrintHtml(showTime ? signDateTime(dateValue) : signDateOnly(dateValue))}</span>
      </div>
    </div>
  `;
}

/** 落款日期只保留年月日，避免把“16时36分”或秒级时间打进签名区 */
function signDateOnly(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const cn = s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (cn) {
    const [, y, m, d] = cn;
    return `${y}年${m.padStart(2, '0')}月${d.padStart(2, '0')}日`;
  }
  const exact = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (exact) {
    const [, y, m, d] = exact;
    return `${y}年${m.padStart(2, '0')}月${d.padStart(2, '0')}日`;
  }
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return s;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}年${p(dt.getMonth() + 1)}月${p(dt.getDate())}日`;
}

/**
 * 打印/导出 HTML 字符串前的通用转义：先转义 &，再转 < > 与引号，
 * 避免正文里的特殊字符破坏打印 HTML 结构或被当成标签解析。
 */
export function escapePrintHtml(str: string | number | undefined | null): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface PrintInfoItem {
  label: string;
  value: string | number;
}

function renderPrintInfoItem(item: PrintInfoItem): string {
  const text = String(item.value ?? '').trim();
  const value = item.label === '出院日期' && (text === '' || /^[-—–]+$/.test(text))
    ? '未出院'
    : text;
  return `
    <div class="print-info-item" style="display:inline-flex;align-items:center;white-space:nowrap;margin-right:16px;font-size:13px;line-height:1.8;box-sizing:border-box;">
      <span class="print-info-label" style="font-weight:700;flex:none;">${item.label}：</span>
      <span class="print-info-value" style="flex:none;">${escapePrintHtml(value)}</span>
    </div>
  `;
}

const INFO_ROW_STYLE = 'display:flex;flex-wrap:wrap;align-items:center;row-gap:2px;';

/**
 * 构建打印版患者信息栏。
 * 默认前 splitIndex 项排第一行，其余项排第二行，复刻屏幕表头的两行宽松排版（无边框、不截断）。
 */
export function buildPrintInfoBar(items: PrintInfoItem[], splitIndex = 6): string {
  if (!items || items.length === 0) return '';
  /* 空值字段（如在院患者还没有出院日期）不打印“出院日期：”这样的空标签，
     避免信息栏出现只有标签没有内容的多余项。 */
  const visible = items.filter((item) => {
    const text = String(item.value ?? '').trim();
    /* 出院日期必须始终出现在住院文书表头：在院患者还没有出院日期时显示“未出院”，
       不能因为值为空就把整项过滤掉（用户会认为出院日期字段被删了）。 */
    if (item.label === '出院日期') return true;
    return text !== '' && !/^[-—–]+$/.test(text);
  });
  if (visible.length === 0) return '';
  const first = visible.slice(0, splitIndex);
  const rest = visible.slice(splitIndex);
  const rows: string[] = [];
  if (first.length) rows.push(`<div class="print-info-row" style="${INFO_ROW_STYLE}">${first.map(renderPrintInfoItem).join('')}</div>`);
  if (rest.length) rows.push(`<div class="print-info-row" style="${INFO_ROW_STYLE}margin-top:2px;">${rest.map(renderPrintInfoItem).join('')}</div>`);
  return `<div class="print-patient-bar" style="display:block;font-size:13px;color:#000;padding:4px 0;line-height:1.8;font-family:'SimSun','宋体',serif;">${rows.join('')}</div>`;
}
