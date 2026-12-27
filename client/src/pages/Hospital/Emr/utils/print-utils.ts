import { printHtml, printHtmlViaBridge } from '@client/src/utils/print-iframe';
import { getSignatureByName, getSigningPeople, splitSigningNames } from '@client/src/utils/signature-utils';
import { buildPrintHeaderHtml } from '@client/src/utils/print-header';
import { formatAge } from '@shared/utils/age';
import { normalizeDepartmentName, resolveWard } from '@client/src/utils/patient-info';
import { formatCnDateTime } from '@client/src/utils/format-cn-datetime';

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
.rich-doc-body, .doc-page, .a4-page { padding: 0 !important; margin: 0 auto !important; }
img { max-width: 100%; }
  `;
  printHtml(bodyHtml, { title, extraCss, removeInputBorders: true, pageMargin: '12mm 14mm' });
}

export function printFullHtml(fullHtml: string, title = '打印'): void {
  // 安卓 WebView：原生打印桥优先，iframe.print() 在 WebView 里静默失效
  if (printHtmlViaBridge(fullHtml, title)) return;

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
    width: max-content;
    max-width: 100%;
    margin-left: auto;
    margin-right: 0;
    margin-top: 18px;
    display: grid;
    grid-template-columns: max-content max-content;
    column-gap: 4px;
    row-gap: 2px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #000;
  }
  .print-sign-row {
    display: contents;
    color: #000;
  }
  .print-sign-label {
    white-space: nowrap;
    text-align: left;
    color: #000;
    font-size: 14px;
    line-height: 24px;
    font-family: "SimSun", "宋体", serif;
  }
  .print-sign-value {
    white-space: nowrap;
    padding: 0;
    text-align: left;
    line-height: 24px;
    min-height: 26px;
    display: flex;
    align-items: flex-end;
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
    height: 38px;
    width: auto;
    max-width: none;
    object-fit: contain;
    vertical-align: bottom;
    background: transparent;
    margin-left: 1px;
  }
  .print-sign-block-multi {
    /* 多医师签名块按内容宽度收缩并整体靠右，不能再写死 520px（否则块从右侧内缩，看起来像居中/靠左） */
    width: max-content;
    max-width: 100%;
    margin-left: auto;
    margin-right: 0;
  }
  .print-sign-value-multi {
    flex: none;
    flex-wrap: wrap;
    gap: 6px 14px;
    white-space: normal;
  }
  .print-sign-person {
    display: inline-flex;
    align-items: flex-end;
    white-space: nowrap;
  }
  .print-sign-sep {
    display: inline-block;
    margin: 0 4px;
    color: #000;
    font-size: 14px;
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
  dateLabel = '日期',
): string {
  /* 签名串可能写成“乐可/黄昕柔”：拆开后每人各自出签名图，避免整串被画成一张打印体图 */
  const names = splitSigningNames(doctorName);
  if (names.length > 1) {
    const doctors = getSigningPeople(doctorName, 'doctor', signImgUrl);
    return buildPrintSignatureBlockMulti(doctors, dateValue, signLabel, dateLabel);
  }
  const name = names[0] || String(doctorName || '');
  const img = getSignatureByName(name, 'doctor') || signImgUrl;
  return `
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">${signLabel}：</span>
        <span class="print-sign-value">
          <span class="print-sign-name">${escapePrintHtml(name)}</span>
          ${img ? `<img class="print-sign-img" src="${img}" alt="医师签名" />` : ''}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${dateLabel}：</span>
        <span class="print-sign-value">${escapePrintHtml(dateValue)}</span>
      </div>
    </div>
  `;
}

export function buildPrintSignatureBlockMulti(
  doctors: Array<{ name: string; img?: string }>,
  dateValue: string,
  signLabel = '医师签名',
  dateLabel = '日期',
): string {
  const people = doctors
    .filter((d) => String(d?.name || '').trim())
    .map(
      (d, idx) => `
        ${idx > 0 ? '<span class="print-sign-sep">/</span>' : ''}
        <span class="print-sign-person">
          <span class="print-sign-name">${escapePrintHtml(d.name)}</span>
          ${d.img ? `<img class="print-sign-img" src="${d.img}" alt="医师签名" />` : ''}
        </span>`,
    )
    .join('');
  return `
    <div class="print-sign-block print-sign-block-multi">
      <div class="print-sign-row">
        <span class="print-sign-label">${signLabel}：</span>
        <span class="print-sign-value print-sign-value-multi">${people}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">${dateLabel}：</span>
        <span class="print-sign-value">${escapePrintHtml(dateValue)}</span>
      </div>
    </div>
  `;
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

function getPrintInfoValueWidth(label: string): string {
  const name = label.replace(/[：:\s]/g, '');
  if (name === '姓名') return '60px';
  if (name === '性别') return '32px';
  if (name === '年龄') return '44px';
  if (name === '科别') return '78px';
  if (name === '病区') return '112px';
  if (name === '床号') return '36px';
  if (name.includes('日期') || name.includes('时间')) return '168px';
  if (name.includes('号')) return '140px';
  return '72px';
}

function renderPrintInfoItem(item: PrintInfoItem): string {
  return `
    <div class="print-info-item" style="display:inline-flex;align-items:center;white-space:nowrap;font-size:11px;line-height:1.65;box-sizing:border-box;">
      <span class="print-info-label" style="font-weight:700;flex:none;">${item.label}：</span>
      <span class="print-info-value" style="flex:none;width:${getPrintInfoValueWidth(item.label)};min-width:${getPrintInfoValueWidth(item.label)};box-sizing:border-box;">${escapePrintHtml(item.value)}</span>
    </div>
  `;
}

const INFO_ROW_STYLE = 'display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;column-gap:8px;row-gap:0;';

/**
 * 构建打印版患者信息栏。
 * 默认前 splitIndex 项排第一行，其余项排第二行，复刻屏幕表头的两行宽松排版（无边框、不截断）。
 */
export function buildPrintInfoBar(items: PrintInfoItem[], splitIndex = 6, withDivider = false): string {
  if (!items || items.length === 0) return '';
  const first = items.slice(0, splitIndex);
  const rest = items.slice(splitIndex);
  const rows: string[] = [];
  if (first.length) rows.push(`<div class="print-info-row" style="${INFO_ROW_STYLE}">${first.map(renderPrintInfoItem).join('')}</div>`);
  if (rest.length) rows.push(`<div class="print-info-row" style="${INFO_ROW_STYLE}margin-top:2px;">${rest.map(renderPrintInfoItem).join('')}</div>`);
  const barStyle = withDivider
    ? "display:block;font-size:13px;color:#000;padding:3px 0 6px;line-height:1.8;font-family:'SimSun','宋体',serif;border-bottom:1.5px solid #000;margin:2px 0 10px;"
    : "display:block;font-size:13px;color:#000;padding:3px 0;line-height:1.8;font-family:'SimSun','宋体',serif;border:none;margin:2px 0 10px;";
  return `<div class="print-patient-bar" style="${barStyle}">${rows.join('')}</div>`;
}

/** 住院文书表头统一入参：患者信息只需可变字段，缺省自动留空 */
export interface EmrLetterheadPatient {
  name?: string | null;
  gender?: string | null;
  age?: string | number | null;
  department?: string | null;
  ward?: string | null;
  bedNo?: string | null;
  patientNo?: string | null;
  inpatientNo?: string | null;
  admissionDate?: string | null;
}

export interface BuildEmrLetterheadOptions {
  emblemUrl: string;
  hospitalName: string;
  hospitalEn: string;
  title: string;
  patient?: EmrLetterheadPatient | null;
  /** 追加到第二行末尾的额外信息项（如手术名称、转科科室） */
  extraItems?: PrintInfoItem[];
}

/**
 * 住院文书统一表头：整张院徽+院名横幅（居中）+ 文书标题 + 两行患者信息栏。
 * 所有住院病历子目录的打印/导出都走这里，避免各页各写一套导致表头错位、文字重叠。
 */
export function buildEmrLetterhead(opts: BuildEmrLetterheadOptions): string {
  const { emblemUrl, hospitalName, hospitalEn, title, patient, extraItems = [] } = opts;
  const patientNo = String(patient?.inpatientNo || patient?.patientNo || '');
  const items: PrintInfoItem[] = [
    { label: '姓名', value: String(patient?.name || '') },
    { label: '性别', value: String(patient?.gender || '') },
    { label: '年龄', value: formatAge(patient?.age) },
    { label: '科别', value: normalizeDepartmentName(patient?.department || '') },
    { label: '病区', value: resolveWard(patient?.ward || '', patient?.department || '') || '' },
    { label: '床号', value: patient?.bedNo || '' },
    { label: '住院号', value: patientNo },
    { label: '入院日期', value: formatCnDateTime(patient?.admissionDate || '') },
    ...extraItems,
  ];
  return `<div class="print-letterhead">${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn,
    title,
  })}${buildPrintInfoBar(items)}</div>`;
}

/**
 * 让表头在每一页重复出现：把表头放进表格 thead，正文放进 tbody。
 * Chrome/Edge 打印时 thead 会自动在每一页顶部重绘，从而第二页及以后都带表头与患者信息栏。
 */
export function buildRepeatingPrintBody(letterheadHtml: string, bodyHtml: string): string {
  return `<table class="print-repeat-table"><thead><tr><td class="print-repeat-head">${letterheadHtml}</td></tr></thead><tbody><tr><td class="print-repeat-body">${bodyHtml}</td></tr></tbody></table>`;
}

export const REPEAT_HEADER_CSS = `
.print-repeat-table { width: 100%; border-collapse: collapse; table-layout: fixed; border: none; margin: 0; }
.print-repeat-table > thead { display: table-header-group; }
.print-repeat-table > tbody { display: table-row-group; }
.print-repeat-table > thead > tr > td,
.print-repeat-table > tbody > tr > td { padding: 0; margin: 0; border: none; vertical-align: top; }
.print-repeat-head .print-letterhead { margin-bottom: 8px; padding-bottom: 0; }
`;

export const EMR_LETTERHEAD_CSS = `
.print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
.print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
.print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
.print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
.print-patient-bar .print-info-value { flex: none; }
`;