/**
 * 湘雅二医院版式 - 共享打印样式工具
 *
 * 规范：
 * - 页眉：院徽 + 医院中文名（黑体、居中、加粗、较大）
 *        + 英文名（居中、小字、两端对齐到中文名宽度）
 * - 患者信息区：两行式，标签后冒号，内容在横线上
 * - 签名区：签名横线 + 签名图水平居中于横线正中央
 * - 日期在横线上（不掉到线下）
 * - 页码：底部居中"第X页"
 *
 * 三态统一：每个页面抽取 buildXxxPrintHtml 函数，
 * 查看 / 打印 / 导出图片都调用同一套 HTML。
 */

import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { PRINT_HEADER_CSS, buildPrintHeaderHtml } from '@client/src/utils/print-header';

/** 英文副标题 / 英文院名字体：Palatino 斜体 */
export const XIANGYA_EN_FONT = "Palatino, 'Palatino Linotype', 'Book Antiqua', serif";

/** 页眉中英文块宽度（英文名两端对齐撑到与中文同宽） */
const XIANGYA_HEADER_BLOCK_WIDTH = 320;

/** 构建湘雅版式的全局 CSS（A4 打印规范） */
export function xiangyaBaseStyles(): string {
  return `
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    body {
      font-family: "SimHei", "黑体", "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      margin: 0;
      padding: 0;
      background: #fff;
    }
    /* 页眉：院徽 + 中英文院名 */
${PRINT_HEADER_CSS}
    .print-header { margin-bottom: 14px; }
    .print-header .hospital-cn { color: #1a365d; }
    .print-header .hospital-en { color: #4a5568; }

    /* 患者信息区：两行式，横线上填写（统一使用 print-* 类体系） */
    .xy-patient-row,
    .print-label-row {
      display: flex;
      align-items: baseline;
      gap: 4px 12px;
      flex-wrap: wrap;
      margin: 6px 0;
      font-size: 14px;
    }
    .xy-patient-item,
    .print-label-row .print-item {
      display: flex;
      align-items: baseline;
      flex: 1 1 120px;
      min-width: 0;
    }
    .xy-patient-label,
    .print-label {
      white-space: nowrap;
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
      flex-shrink: 0;
      text-align: right;
      padding-right: 4px;
    }
    .xy-patient-value,
    .print-value {
      flex: 1;
      border-bottom: 1px solid #94a3b8;
      margin: 0 4px;
      min-width: 60px;
      min-height: 24px;
      display: inline-block;
      line-height: 24px;
      text-indent: 6px;
      vertical-align: baseline;
      font-family: "SimSun", "宋体", serif;
      word-break: break-all;
      white-space: normal;
    }

    /* 章节标题 */
    .xy-section-title {
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
      font-size: 15px;
      margin: 14px 0 6px;
      padding-bottom: 3px;
      border-bottom: 1px solid #999;
    }

    /* 条款列表 */
    .xy-clauses {
      margin: 8px 0;
    }
    .xy-clause-item {
      margin-bottom: 6px;
      text-indent: 0;
      line-height: 1.9;
      font-family: "SimSun", "宋体", serif;
    }

    /* 签名区（统一使用 print-* 类体系）
     * 格式：打印体名字在左 + 电子签名图在右
     * 日期标签：日　　期：（4个全角空格+冒号）
     */
    .xy-signature-block,
    .print-signature-block {
      margin-top: 28px;
      page-break-inside: avoid;
    }
    .xy-signature-row,
    .print-signature-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 14px;
      gap: 24px;
    }
    .xy-signature-col,
    .print-signature-col {
      flex: 1;
      display: flex;
      align-items: baseline;
    }
    .xy-signature-label,
    .print-signature-label {
      font-family: "SimHei", "黑体", sans-serif;
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: bold;
      text-align: right;
      padding-right: 4px;
    }
    .xy-signature-line,
    .print-signature-line {
      flex: 1;
      display: inline-block;
      min-height: 40px;
      position: relative;
      margin-left: 10px;
      vertical-align: baseline;
      border-bottom: 1px solid #94a3b8;
    }
    /* 签名图：水平居中于横线正上方 */
    .xy-signature-img,
    .print-signature-img {
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
      max-width: 80%;
      max-height: 36px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
    }
    /* 打印体名字：居中显示在横线上方（无签名图时显示） */
    .xy-signature-name,
    .print-signature-name {
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      color: #000;
      white-space: nowrap;
    }
    /* 日期文本：在横线上，左对齐，底部贴线 */
    .xy-date-inline,
    .print-date-inline {
      position: absolute;
      bottom: 2px;
      left: 6px;
      font-size: 13px;
      font-family: "SimSun", "宋体", serif;
      white-space: nowrap;
    }
    .xy-signature-sub,
    .print-signature-sub {
      font-size: 12px;
      margin-top: 6px;
      line-height: 1.4;
      color: #333;
      padding-left: 80px;
    }

    /* 统一输入框样式（print-input 类） */
    .print-input {
      border: 1px solid #1a202c;
      background: transparent;
      padding: 6px 8px;
      font-size: 10.5pt;
      line-height: 1.5;
      border-radius: 0;
      box-sizing: border-box;
      width: 100%;
      vertical-align: middle;
      color: #1a202c;
      outline: none;
      font-family: "SimSun", "宋体", serif;
    }
    textarea.print-input {
      resize: none;
      min-height: 60px;
    }
    .print-input-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .print-input-group .print-input-textarea {
      height: 80px;
      resize: none;
    }

    /* 统一表格样式（print-table 类） */
    .print-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #1a202c;
      margin: 10px 0;
      font-family: "SimSun", "宋体", serif;
    }
    .print-table th,
    .print-table td {
      border: 1px solid #1a202c;
      padding: 6px 8px;
      vertical-align: middle;
      text-align: left;
      word-break: break-word;
      box-sizing: border-box;
    }
    .print-table th {
      font-weight: normal;
      background: transparent;
      text-align: right;
      white-space: nowrap;
      padding-right: 8px;
    }
    @media print {
      .print-table th,
      .print-table td {
        border-width: 0.5pt;
      }
    }

    /* 普通正文段落 */
    .xy-paragraph {
      margin: 6px 0;
      line-height: 1.9;
      text-indent: 2em;
      font-family: "SimSun", "宋体", serif;
    }

    /* 告知/声明框（使用 print-input 统一边框样式） */
    .xy-notice-box {
      border: 1px solid #1a202c;
      padding: 6px 8px;
      background: transparent;
      margin: 12px 0;
      white-space: pre-wrap;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.9;
      font-size: 10.5pt;
      box-sizing: border-box;
    }

    /* 警示框（病危等） */
    .xy-warning-box {
      border: 2px solid #b91c1c;
      padding: 12px 14px;
      background: #fff;
      margin: 12px 0;
      white-space: pre-wrap;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.9;
    }

    /* 打印态：隐藏表单控件装饰元素，用静态文本呈现值 */
    .print-mode .form-select-arrow,
    .print-mode [role="combobox"] svg,
    .print-mode .calendar-icon,
    .print-mode input[type="radio"],
    .print-mode [role="radio"],
    .print-mode .radio-circle,
    .print-mode .badge,
    .print-mode [class*="Badge"] {
      display: none !important;
    }
    /* 打印态：下拉触发器去除边框和箭头，只留文字 */
    .print-mode [role="combobox"] {
      border: none !important;
      background: transparent !important;
      padding: 0 !important;
      box-shadow: none !important;
    }
    /* 打印态：日期输入框去除边框和图标，显示纯文本 */
    .print-mode input[type="date"],
    .print-mode .date-input {
      border: none !important;
      background: transparent !important;
      padding: 0 !important;
      appearance: none !important;
      -webkit-appearance: none !important;
    }
    .print-mode input[type="date"]::-webkit-calendar-picker-indicator {
      display: none !important;
    }

    /* 页码 */
    .xy-page-number {
      position: fixed;
      bottom: 10mm;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 12px;
      color: #666;
      font-family: "SimSun", "宋体", serif;
    }

    /* 表格 */
    table.xy-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-family: "SimSun", "宋体", serif;
    }
    table.xy-table th,
    table.xy-table td {
      border: 1px solid #333;
      padding: 6px 8px;
      text-align: center;
      font-size: 14px;
    }
    table.xy-table th {
      background: #f0f0f0;
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
    }

    /* 避免断行 */
    .xy-avoid-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    /* ===== 打印清理：隐藏装饰横线、花括号、图标、单选圆圈、徽章底色 ===== */
    .input-underline,
    .border-dashed,
    [class*="divider"]:not(table *):not(table),
    .brace-field-trigger > span:first-child,
    .brace-field-trigger > span:last-child,
    .field-placeholder::before,
    .field-placeholder::after,
    input::placeholder,
    textarea::placeholder,
    [class*="calendar-icon"],
    [class*="chevron"]:not(button),
    .select-arrow,
    input[type="radio"],
    .radio-circle,
    .radio-group-item [role="radio"],
    [class*="badge"]:not([class*="sign"]),
    .section-edit-bar,
    .field-toolbar,
    .plus-icon,
    .add-icon,
    .lucide-plus {
      display: none !important;
    }
    input, textarea, select {
      border: none !important;
      background: transparent !important;
      outline: none !important;
      -webkit-appearance: none !important;
      appearance: none !important;
    }
    /* 保留：签名横线 */
    .signature-line,
    .sign-line,
    .consent-sign-line,
    .print-signature-line {
      border-bottom: 1px solid #000 !important;
    }
    /* 保留：表格框线 */
    table, th, td {
      border-color: #000 !important;
    }
    /* 徽章去背景去色但保留文字 */
    [class*="badge"] {
      background: transparent !important;
      border: none !important;
      color: #000 !important;
    }
    .bg-red-500, .bg-red-100, .bg-amber-100, .bg-teal-100, .bg-purple-100 {
      background: transparent !important;
    }
    .text-red-600, .text-red-700, .text-amber-600, .text-teal-600, .text-purple-600 {
      color: #000 !important;
    }
  `;
}

/**
 * 构建湘雅版式页眉 HTML
 * @param hospitalName 医院中文名
 * @param hospitalEnName 医院英文名
 * @param title 文书大标题
 * @param subtitleEn 英文副标题（可选）
 */
export function xiangyaHeaderHtml(
  hospitalName: string,
  hospitalEnName: string,
  title: string,
  subtitleEn?: string
): string {
  const emblemUrl = getEmblemUrl();
  return buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title,
    cnFontSize: 22,
    enFontSize: 11,
    titleFontSize: 24,
    cnLetterSpacing: '2px',
    titleLetterSpacing: '6px',
    hospitalBlockWidth: XIANGYA_HEADER_BLOCK_WIDTH,
    titleMarginBottom: subtitleEn ? 4 : 8,
    showDivider: false,
    subtitleHtml: subtitleEn
      ? `<div class="print-header-subtitle" style="width:${XIANGYA_HEADER_BLOCK_WIDTH}px;margin:0 auto 6px;font-size:11px;letter-spacing:3px;color:#555;text-align:justify;text-align-last:justify;text-justify:inter-word;font-family:${XIANGYA_EN_FONT};font-style:normal;">${subtitleEn}</div>`
      : '',
  });
}

/**
 * 构建两行式患者信息区 HTML
 * 第一行：姓名 / 性别 / 年龄
 * 第二行：住院号 / 病区 / 床号
 */
export function xiangyaPatientInfoHtml(params: {
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  patientNoLabel?: string;
  department: string;
  bedNo: string;
}): string {
  const {
    name,
    gender,
    age,
    patientNo,
    patientNoLabel = '住院号',
    department,
    bedNo,
  } = params;
  return `
    <div class="xy-patient-row print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">姓名：</span>
        <span class="xy-patient-value print-value">${name || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">性别：</span>
        <span class="xy-patient-value print-value">${gender || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">年龄：</span>
        <span class="xy-patient-value print-value">${age ? age + '岁' : ''}</span>
      </div>
    </div>
    <div class="xy-patient-row print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">${patientNoLabel}：</span>
        <span class="xy-patient-value print-value">${patientNo || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">病区：</span>
        <span class="xy-patient-value print-value">${department || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">床号：</span>
        <span class="xy-patient-value print-value">${bedNo || ''}</span>
      </div>
    </div>
  `;
}

/**
 * 构建签名行 HTML（标签 + 横线 + 打印体名字 + 签名图/日期）
 * 格式：打印体名字在左 + 电子签名图在右
 * @param label 签名标签
 * @param signatureUrl 签名图 URL（可选，靠右显示）
 * @param dateText 日期文本（可选，放在横线上左侧）
 * @param printedName 打印体名字（可选，靠左显示在横线上方）
 */
export function xiangyaSignatureLineHtml(
  label: string,
  signatureUrl?: string,
  dateText?: string,
  printedName?: string
): string {
  const sigContent = signatureUrl
    ? `<img src="${signatureUrl}" class="xy-signature-img print-signature-img" alt="${label}" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/>${printedName ? `<span class="sig-fallback-text xy-signature-name print-signature-name" style="display:none;">${printedName}</span>` : ''}`
    : (printedName
        ? `<span class="xy-signature-name print-signature-name">${printedName}</span>`
        : '');
  return `
    <div class="xy-signature-col print-signature-col">
      <span class="xy-signature-label print-signature-label">${label}：</span>
      <span class="xy-signature-line print-signature-line">
        ${sigContent}
        ${dateText ? `<span class="xy-date-inline print-date-inline">${dateText}</span>` : ''}
      </span>
    </div>
  `;
}

/** 格式化日期为 "YYYY 年 MM 月 DD 日" 格式 */
export function formatDateChinese(dateStr: string): string {
  if (!dateStr) return '____年__月__日';
  // 支持 YYYY-MM-DD 和完整日期字符串
  const parts = dateStr.split(/[- \/]/);
  const year = parts[0] || '____';
  const month = parts[1] || '__';
  const day = parts[2] ? parts[2].slice(0, 2) : '__';
  return `${year} 年 ${month} 月 ${day} 日`;
}

/** 获取院徽 URL（兼容 SSR 和浏览器环境） */
export function getEmblemUrl(): string {
  // nailongEmblem 是 Vite 处理后的 URL 字符串
  // 在浏览器 iframe 中需要绝对 URL
  if (typeof window !== 'undefined' && window.location) {
    return new URL(nailongEmblem, window.location.href).href;
  }
  return nailongEmblem as unknown as string;
}

/**
 * 包装完整 HTML 文档
 * @param title 页面标题
 * @param styles 额外样式
 * @param bodyContent body 内的 HTML
 */
export function xiangyaWrapHtml(
  title: string,
  styles: string,
  bodyContent: string
): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${title}</title>
<style>
${xiangyaBaseStyles()}
${styles}
</style></head><body>
${bodyContent}
</body></html>`;
}

/** 页眉基础 CSS（院徽 + 中英文院名 + 标题），供沿用 print-* 类体系的文书复用 */
export function xiangyaHeaderStyles(): string {
  return PRINT_HEADER_CSS;
}

/**
 * 住院文书统一覆盖样式（湘雅二风格）
 *
 * 追加在调用方样式之后使用：@page 边距、页眉字体、正文字体行距、表格居中。
 * 页眉中英文名由调用方内联写入，需要 !important 才能覆盖。
 */
export function xiangyaEmrOverrideStyles(): string {
  return `
    @page { size: A4 portrait; margin: 0; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.5;
      color: #000;
      background: #fff;
    }
    body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

    /* 页眉：院名黑体居中、英文名 Palatino 斜体两端对齐 */
    .hospital-cn {
      font-family: "SimHei", "黑体", sans-serif !important;
      letter-spacing: 2px !important;
      color: #1a365d !important;
      text-align: justify;
      text-align-last: justify;
    }
    .hospital-en {
      font-family: ${XIANGYA_EN_FONT} !important;
      font-style: normal !important;
      letter-spacing: 1.5px !important;
      color: #4a5568 !important;
      text-align: justify;
      text-align-last: justify;
      text-justify: inter-word;
    }
    .print-header-subtitle {
      font-family: ${XIANGYA_EN_FONT} !important;
      font-style: normal !important;
      text-align: justify;
      text-align-last: justify;
      text-justify: inter-word;
    }
    .print-title {
      font-family: "SimHei", "黑体", sans-serif !important;
      letter-spacing: 6px !important;
      color: #000 !important;
      text-align: center;
    }
    .print-patient-bar {
      border-bottom: 1px solid #334155;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.5;
    }

    /* 正文：宋体 14px，行距 1.5 */
    .print-body,
    .print-pre,
    .xy-paragraph,
    .xy-clause-item {
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.5;
      color: #000;
    }

    /* 表格：边框合并，文字水平 + 垂直居中 */
    table {
      border-collapse: collapse;
    }
    table th,
    table td {
      text-align: center !important;
      vertical-align: middle !important;
    }

    /* 页脚页码（由 xiangyaPageNumberScript 按页注入） */
    .xy-page-number {
      position: absolute;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 12px;
      font-family: "SimSun", "宋体", serif;
      color: #333;
    }
  `;
}

/**
 * 页脚页码脚本：按 A4 内容区高度分页，注入 "第 N 页 / 共 M 页"
 * 与 @page margin 18mm 16mm 18mm 配套（内容区高 261mm ≈ 987px）
 */
export function xiangyaPageNumberScript(): string {
  return `<script>
(function () {
  function build() {
    try {
      var PAGE_CONTENT_HEIGHT = 987;
      var body = document.body;
      if (!body || body.querySelector('.xy-page-number')) return;
      var pages = Math.max(1, Math.ceil((body.scrollHeight || 0) / PAGE_CONTENT_HEIGHT));
      for (var i = 0; i < pages; i++) {
        var el = document.createElement('div');
        el.className = 'xy-page-number';
        el.style.top = (i * PAGE_CONTENT_HEIGHT + PAGE_CONTENT_HEIGHT - 26) + 'px';
        el.textContent = '\u7b2c ' + (i + 1) + ' \u9875 / \u5171 ' + pages + ' \u9875';
        body.appendChild(el);
      }
    } catch (e) {
      /* 页码注入失败不影响打印 */
    }
  }
  if (document.readyState === 'complete') {
    setTimeout(build, 0);
  } else {
    window.addEventListener('load', function () { setTimeout(build, 0); });
  }
})();
<\/script>`;
}

/**
 * 给已生成的完整 HTML 文档套上湘雅二统一打印样式与页脚页码
 * 不改变原有正文内容，仅追加 <style> 与页脚脚本
 */
export function applyXiangyaStyleToEmrHtml(fullHtml: string): string {
  const styleBlock = `<style>\n${xiangyaEmrOverrideStyles()}\n</style>`;
  const footerScript = xiangyaPageNumberScript();
  let result = fullHtml;
  if (/<\/head>/i.test(result)) {
    result = result.replace(/<\/head>/i, `${styleBlock}</head>`);
  } else if (/<body[^>]*>/i.test(result)) {
    result = result.replace(/<body[^>]*>/i, (matched) => `${matched}${styleBlock}`);
  } else {
    result = `${styleBlock}${result}`;
  }
  if (/<\/body>/i.test(result)) {
    result = result.replace(/<\/body>/i, `${footerScript}</body>`);
  } else {
    result = `${result}${footerScript}`;
  }
  return result;
}

/**
 * 执行导出图片（统一的 iframe 方式）
 * @param html 要导出的 HTML 内容
 * @param fileName 导出文件名
 */
export async function exportXiangyaImage(html: string, fileName: string): Promise<void> {
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: 794px; /* A4 标准宽度 210mm ≈ 794px @ 96dpi，与 print-pipeline / a4-stacking 保持一致 */
    background: #fff;
    padding: 0;
    box-sizing: border-box;
    visibility: hidden;
    pointer-events: none;
    z-index: -1;
  `;
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width: 100%; border: none;';
  container.appendChild(iframe);
  document.body.appendChild(container);

  const doc = iframe.contentDocument;
  if (!doc) {
    document.body.removeChild(container);
    throw new Error('无法创建 iframe');
  }
  doc.open();
  doc.write(html);
  doc.close();

  return new Promise((resolve, reject) => {
    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) {
        reject(new Error('iframe body 未就绪'));
        return;
      }
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName });
        })
        .then(() => {
          if (container.parentNode) container.parentNode.removeChild(container);
          resolve();
        })
        .catch((err) => {
          if (container.parentNode) container.parentNode.removeChild(container);
          reject(err);
        });
    };

    let done = false;
    const tryExport = (): void => {
      if (done) return;
      done = true;
      doExport();
    };

    iframe.onload = () => {
      setTimeout(tryExport, 300);
    };
    setTimeout(() => {
      if (!done) tryExport();
    }, 1500);
  });
}
