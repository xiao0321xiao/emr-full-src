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

/** 构建湘雅版式的全局 CSS（A4 打印规范） */
export function xiangyaBaseStyles(): string {
  return `
    @page { size: A4 portrait; margin: 18mm 16mm 18mm; }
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
    .xy-header {
      text-align: center;
      margin-bottom: 18px;
      padding-bottom: 10px;
      border-bottom: 2px solid #000;
    }
    .xy-header-row {
      display: inline-flex;
      align-items: center;
      gap: 14px;
    }
    .xy-emblem {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      object-fit: cover;
      flex-shrink: 0;
    }
    .xy-hospital-col {
      text-align: center;
      min-width: 340px;
    }
    .xy-hospital-name {
      font-size: 20pt;
      font-weight: bold;
      color: #1a365d;
      font-family: "SimHei", "黑体", sans-serif;
      letter-spacing: 2px;
      line-height: 1.2;
      text-align: justify;
      text-align-last: justify;
      width: 100%;
      display: block;
    }
    .xy-hospital-en {
      font-size: 9pt;
      color: #4a5568;
      letter-spacing: 1.5px;
      margin-top: 4px;
      font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif;
      font-style: italic;
      line-height: 1.2;
      text-align: justify;
      text-align-last: justify;
      width: 100%;
      display: block;
      padding-left: 2px;
    }
    .xy-title {
      font-family: "SimHei", "黑体", sans-serif;
      font-size: 24px;
      font-weight: bold;
      letter-spacing: 6px;
      text-align: center;
      margin: 14px 0 4px;
      color: #000;
      padding-left: 6px; /* 视觉居中补偿 */
    }
    .xy-subtitle-en {
      font-size: 11px;
      letter-spacing: 3px;
      color: #555;
      text-align: center;
      margin-bottom: 6px;
      font-family: "Times New Roman", Georgia, serif;
    }

    /* 患者信息区：两行式，横线上填写 */
    .xy-patient-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 4px 12px;
      margin: 6px 0;
      font-size: 14px;
    }
    .xy-patient-item {
      display: flex;
      align-items: baseline;
      flex: 1 1 120px;
      min-width: 0;
    }
    .xy-patient-label {
      white-space: nowrap;
      font-family: "SimHei", "黑体", sans-serif;
      font-weight: bold;
      flex-shrink: 0;
    }
    .xy-patient-value {
      flex: 1;
      border-bottom: 1px solid #000;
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

    /* 签名区 */
    .xy-signature-block {
      margin-top: 28px;
      page-break-inside: avoid;
    }
    .xy-signature-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 14px;
      gap: 24px;
    }
    .xy-signature-col {
      flex: 1;
      display: flex;
      align-items: baseline;
    }
    .xy-signature-label {
      font-family: "SimHei", "黑体", sans-serif;
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: bold;
    }
    .xy-signature-line {
      flex: 1;
      display: inline-block;
      min-height: 40px;
      position: relative;
      margin-left: 10px;
      vertical-align: baseline;
    }
    /* 签名图：水平居中于横线正中央，底部贴线 */
    .xy-signature-img {
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
      max-width: 100%;
      max-height: 32px;
      width: auto;
      height: auto;
      object-fit: contain;
    }
    /* 日期文本：在横线上，左对齐，底部贴线 */
    .xy-date-inline {
      position: absolute;
      bottom: 2px;
      left: 6px;
      font-size: 13px;
      font-family: "SimSun", "宋体", serif;
      white-space: nowrap;
    }
    .xy-signature-sub {
      font-size: 12px;
      margin-top: 6px;
      line-height: 1.4;
      color: #333;
      padding-left: 80px;
    }

    /* 普通正文段落 */
    .xy-paragraph {
      margin: 6px 0;
      line-height: 1.9;
      text-indent: 2em;
      font-family: "SimSun", "宋体", serif;
    }

    /* 告知/声明框 */
    .xy-notice-box {
      border: 1px solid #999;
      padding: 12px 14px;
      background: #fafafa;
      margin: 12px 0;
      white-space: pre-wrap;
      font-family: "SimSun", "宋体", serif;
      line-height: 1.9;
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
  return `
    <div class="xy-header">
      <div class="xy-header-row">
        <img src="${emblemUrl}" class="xy-emblem" alt="院徽" />
        <div class="xy-hospital-col">
          <div class="xy-hospital-name">${hospitalName}</div>
          <div class="xy-hospital-en">${hospitalEnName}</div>
        </div>
      </div>
      <div class="xy-title">${title}</div>
      ${subtitleEn ? `<div class="xy-subtitle-en">${subtitleEn}</div>` : ''}
    </div>
  `;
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
    <div class="xy-patient-row">
      <div class="xy-patient-item">
        <span class="xy-patient-label">姓名：</span>
        <span class="xy-patient-value">${name || ''}</span>
      </div>
      <div class="xy-patient-item">
        <span class="xy-patient-label">性别：</span>
        <span class="xy-patient-value">${gender || ''}</span>
      </div>
      <div class="xy-patient-item">
        <span class="xy-patient-label">年龄：</span>
        <span class="xy-patient-value">${age ? age + '岁' : ''}</span>
      </div>
    </div>
    <div class="xy-patient-row">
      <div class="xy-patient-item">
        <span class="xy-patient-label">${patientNoLabel}：</span>
        <span class="xy-patient-value">${patientNo || ''}</span>
      </div>
      <div class="xy-patient-item">
        <span class="xy-patient-label">病区：</span>
        <span class="xy-patient-value">${department || ''}</span>
      </div>
      <div class="xy-patient-item">
        <span class="xy-patient-label">床号：</span>
        <span class="xy-patient-value">${bedNo || ''}</span>
      </div>
    </div>
  `;
}

/**
 * 构建签名行 HTML（标签 + 横线 + 签名图/日期）
 * @param label 签名标签
 * @param signatureUrl 签名图 URL（可选）
 * @param dateText 日期文本（可选，放在横线上左侧）
 * @param sigOnRight 签名图是否靠右（默认居中）
 */
export function xiangyaSignatureLineHtml(
  label: string,
  signatureUrl?: string,
  dateText?: string
): string {
  return `
    <div class="xy-signature-col">
      <span class="xy-signature-label">${label}：</span>
      <span class="xy-signature-line">
        ${signatureUrl ? `<img src="${signatureUrl}" class="xy-signature-img" alt="${label}" />` : ''}
        ${dateText ? `<span class="xy-date-inline">${dateText}</span>` : ''}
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
