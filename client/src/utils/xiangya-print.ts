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

import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import { PRINT_HEADER_CSS, buildPrintHeaderHtml } from '@client/src/utils/print-header';
import { getPatientNoLabel } from '@client/src/utils/patient-info';

/** 构建湘雅版式的全局 CSS（A4 打印规范） */
export function xiangyaBaseStyles(): string {
  return `
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "SimHei", "黑体", "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      margin: 0;
      /* 屏幕预览用与打印一致的页边距；打印时由 @page 承担，body 内边距归零 */
      padding: 10mm;
      background: #fff;
    }
    @media print {
      body { padding: 0; margin: 0; }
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
    .xy-patient-row-6 .xy-patient-item,
    .xy-patient-row-5 .xy-patient-item,
    .xy-patient-row-4 .xy-patient-item,
    .xy-patient-row-3 .xy-patient-item,
    .xy-patient-row-1 .xy-patient-item {
      flex: 1 1 0%;
      min-width: 0;
    }
    /* 非自愿住院通知书：五个字段按二级标题横线等宽分散对齐 */
    .xy-patient-row.xy-involuntary-row {
      display: grid;
      grid-template-columns: 1fr 0.65fr 0.65fr 1.45fr 2fr;
      align-items: baseline;
      gap: 10px;
      width: 100%;
      flex-wrap: nowrap;
      white-space: nowrap;
    }
    .xy-involuntary-row .xy-patient-item {
      display: flex;
      align-items: baseline;
      flex: initial;
      min-width: 0;
      width: 100%;
      white-space: nowrap;
      overflow: visible;
    }
    .xy-involuntary-row .xy-patient-value {
      min-width: 0;
      flex: 1 1 auto;
      white-space: nowrap;
      word-break: keep-all;
      text-indent: 2px;
      margin: 0 2px;
    }
    /* 门诊号：下划线铺满所在列，文字完整显示 */
    .xy-involuntary-row .xy-patient-item:nth-child(5) .xy-patient-value {
      flex: 1 1 auto;
      width: auto;
      max-width: none;
      min-width: 0;
      padding: 0 6px;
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
      line-height: 1.25;
      margin: 10px 0 5px;
      padding: 0 0 2px;
      border-bottom: 1.5px solid #000 !important;
      display: block;
      width: 100%;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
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
      align-items: center;
      margin-bottom: 14px;
      gap: 24px;
    }
    .xy-signature-col,
    .print-signature-col {
      flex: 1;
      display: flex;
      align-items: center;
    }
    .xy-signature-label,
    .print-signature-label {
      font-family: "SimHei", "黑体", sans-serif;
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: bold;
      text-align: left;
      padding-right: 4px;
      line-height: 32px;
    }
    .xy-date-label {
      width: auto;
      min-width: 0;
      display: inline;
    }
    .xy-signature-line,
    .print-signature-line {
      flex: 1;
      display: flex;
      align-items: center;
      min-height: 32px;
      line-height: 32px;
      margin-left: 10px;
    }
    /* 签名图：紧跟姓名右侧 */
    .xy-signature-img,
    .print-signature-img {
      max-width: 60%;
      max-height: 36px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      margin-left: 8px;
      flex-shrink: 0;
    }
    /* 打印体名字：靠左显示 */
    .xy-signature-name,
    .print-signature-name {
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      color: #000;
      white-space: nowrap;
      flex-shrink: 0;
    }
    /* 日期文本：在横线上，左对齐，底部贴线 */
    .xy-date-inline,
    .print-date-inline {
      font-size: 13px;
      font-family: "SimSun", "宋体", serif;
      white-space: nowrap;
      flex-shrink: 0;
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
    hospitalBlockWidth: 320,
    titleMarginBottom: subtitleEn ? 4 : 8,
    showDivider: true,
    subtitleHtml: subtitleEn
      ? `<div style="font-size:11px;letter-spacing:3px;color:#555;text-align:center;margin-bottom:6px;font-family:'Times New Roman',Georgia,serif;">${subtitleEn}</div>`
      : '',
  });
}

/** 知情同意书专用页眉：与全站统一为同一张院名横幅，并去掉标题下的粗横线 */
export function consentHeaderHtml(
  hospitalName: string,
  hospitalEnName: string,
  title: string,
  subtitleEn?: string
): string {
  return xiangyaHeaderHtml(hospitalName, hospitalEnName, title, subtitleEn).replace(
    /<div class="doc-header-divider"[^>]*><\/div>/g,
    '',
  );
}

/**
 * 构建两行式患者信息区 HTML（图 2 版式）
 * 第一行：姓名 / 性别 / 年龄 / 科别 / 病区 / 床号
 * 第二行：门诊号或住院号 / 入院日期 / 出院日期
 */
export function xiangyaPatientInfoHtml(params: {
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  patientNoLabel?: string;
  department: string;
  ward?: string;
  bedNo: string;
  admissionDate?: string;
  dischargeDate?: string;
  hideStayFields?: boolean;
}): string {
  const {
    name,
    gender,
    age,
    patientNo,
    patientNoLabel,
    department,
    ward,
    bedNo,
    admissionDate,
    dischargeDate,
    hideStayFields,
  } = params;
  const noLabel = patientNoLabel || getPatientNoLabel(patientNo);
  const wardText = ward || department || '';
  if (hideStayFields) {
    return `
    <div class="xy-patient-row xy-patient-row-5 xy-involuntary-row print-label-row">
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
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">科别：</span>
        <span class="xy-patient-value print-value">${department || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">门诊号：</span>
        <span class="xy-patient-value print-value">${patientNo || ''}</span>
      </div>
    </div>
  `;
  }
  return `
    <div class="xy-patient-row xy-patient-row-6 print-label-row">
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
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">科别：</span>
        <span class="xy-patient-value print-value">${department || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">病区：</span>
        <span class="xy-patient-value print-value">${wardText}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">床号：</span>
        <span class="xy-patient-value print-value">${bedNo || ''}</span>
      </div>
    </div>
    <div class="xy-patient-row xy-patient-row-3 print-label-row">
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">${noLabel}：</span>
        <span class="xy-patient-value print-value">${patientNo || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">入院日期：</span>
        <span class="xy-patient-value print-value">${admissionDate || ''}</span>
      </div>
      <div class="xy-patient-item print-item">
        <span class="xy-patient-label print-label">出院日期：</span>
        <span class="xy-patient-value print-value">${dischargeDate || ''}</span>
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
  const isDate = label.replace(/[：:\s]/g, '') === '日期';
  const labelHtml = isDate
    ? '<span class="xy-signature-label print-signature-label xy-date-label">日　　期：</span>'
    : `<span class="xy-signature-label print-signature-label">${label}：</span>`;
  return `
    <div class="xy-signature-col print-signature-col">
      ${labelHtml}
      <span class="xy-signature-line print-signature-line">
        ${printedName ? `<span class="xy-signature-name print-signature-name">${printedName}</span>` : ''}
        ${signatureUrl ? `<img src="${signatureUrl}" class="xy-signature-img print-signature-img" alt="${label}" />` : ''}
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

/** 获取院徽 URL（直接返回 base64 data URL，避免离屏 iframe 加载失败） */
export function getEmblemUrl(): string {
  return NAILONG_EMBLEM_DATA_URL;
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
    width: 755px;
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
