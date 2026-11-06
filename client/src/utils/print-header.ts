/**
 * 信息栏 / 签名区标签统一宽度（5em，分散对齐后冒号始终靠右）
 */
export const LABEL_WIDTH = '5em';

/**
 * 分散对齐标签的内联样式字符串（用于 style="" 属性）
 * 5em 等宽 + text-align: justify 两端分散 + inter-character 字间拉开
 */
export const justifyLabelStyle = `display:inline-block;width:${LABEL_WIDTH};min-width:${LABEL_WIDTH};text-align:justify;text-align-last:justify;text-justify:inter-character;white-space:nowrap;vertical-align:baseline;flex-shrink:0;`;

/**
 * 构建带分散对齐样式的标签 HTML 字符串（用于打印模板）
 * @param labelText 标签文字（含冒号，如 "姓名："）
 */
export function buildJustifiedLabelHtml(labelText: string): string {
  return `<span style="${justifyLabelStyle}">${labelText}</span>`;
}

export interface BuildPrintHeaderOptions {
  emblemUrl: string;
  hospitalName?: string;
  hospitalEn?: string;
  title: string;
  titleEn?: string;
  emblemSize?: number;
  cnFontSize?: number;
  enFontSize?: number;
  titleFontSize?: number;
  cnLetterSpacing?: string;
  enLetterSpacing?: string;
  showDivider?: boolean;
  dividerWidth?: string;
  titleLetterSpacing?: string;
  titleEnFontSize?: number;
  titleEnLetterSpacing?: string;
  rightContentHtml?: string;
  subtitleHtml?: string;
  cnFontFamily?: string;
  enFontFamily?: string;
  titleFontFamily?: string;
  titleEnFontFamily?: string;
  hospitalBlockWidth?: number;
  titleMarginBottom?: number;
  titleMarginTop?: number;
  cnEnGap?: number;
  bottomInfoHtml?: string;
  /** 是否启用动态字距测量脚本，默认 true */
  autoLetterSpacing?: boolean;
}

const DEFAULT_HOSPITAL_NAME = '中南大学湘雅二医院';
const DEFAULT_HOSPITAL_EN = 'THE SECOND XIANGYA HOSPITAL OF CENTRAL SOUTH UNIVERSITY';
const DEFAULT_CN_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const DEFAULT_EN_FONT = "Palatino, 'Palatino Linotype', 'Book Antiqua', Georgia, serif";
const DEFAULT_TITLE_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';

/** 英文院名 / 英文副标题字体（Palatino 斜体） */
export const XIANGYA_EN_FONT = DEFAULT_EN_FONT;

/** 页眉中英文块默认宽度（英文名两端对齐撑到与中文同宽） */
export const XIANGYA_HEADER_BLOCK_WIDTH = 320;

/** 湘雅二院名字色（深蓝） */
export const XIANGYA_CN_COLOR = '#1a365d';

/** 湘雅二英文院名 / 副标题色（灰蓝） */
export const XIANGYA_EN_COLOR = '#4a5568';

export const PRINT_HEADER_CSS = `
  .print-header { position: relative; margin-bottom: 14px; }
  .print-header-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
  }
  .print-emblem {
    width: 67px !important;
    height: 67px !important;
    max-width: 67px !important;
    max-height: 67px !important;
    min-width: 67px !important;
    min-height: 67px !important;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    display: block;
    background: transparent;
  }
  .hospital-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    flex-shrink: 0;
  }
  .hospital-cn {
    font-family: ${DEFAULT_CN_FONT};
    font-size: 22px;
    font-weight: bold;
    color: ${XIANGYA_CN_COLOR};
    letter-spacing: 2px;
    line-height: 1.25;
    text-align: justify;
    text-align-last: justify;
    width: 100%;
    min-width: 100%;
    display: block;
    height: 28px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en {
    font-family: ${DEFAULT_EN_FONT};
    font-size: 11px;
    font-weight: 500;
    color: ${XIANGYA_EN_COLOR};
    letter-spacing: 1.5px;
    word-spacing: 0.18em;
    line-height: 1.25;
    margin-top: 1px;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-word;
    width: 100%;
    display: block;
    height: 16px;
    white-space: nowrap !important;
    overflow: visible !important;
    flex-shrink: 0;
  }
  .print-header-right {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    font-size: 13px;
    color: #333;
    text-align: right;
  }
  .print-title {
    font-size: 24px;
    font-weight: bold;
    text-align: center;
    letter-spacing: 6px;
    font-family: ${DEFAULT_TITLE_FONT};
    color: #000;
    margin-top: 3px;
    margin-bottom: 4px;
    line-height: 1.3;
  }
  .print-title-en {
    font-size: 11px;
    font-weight: 500;
    font-style: normal;
    text-align: center;
    font-family: "Times New Roman", Times, serif;
    color: #000;
    margin-top: 2px;
    margin-bottom: 6px;
    line-height: 1.3;
    white-space: nowrap;
    display: block;
  }
  .print-header-divider {
    border-bottom: 2px solid #1a365d;
    margin-bottom: 12px;
  }
  /* ===== 信息栏等宽分散对齐标签 ===== */
  .info-label {
    display: inline-block;
    width: auto;
    min-width: auto;
    white-space: nowrap;
    vertical-align: baseline;
    flex-shrink: 0;
    text-align: left;
  }
  .info-value {
    flex: 1;
    min-width: 0;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: baseline;
    padding-bottom: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.6;
  }
  .info-field {
    display: flex;
    align-items: baseline;
    flex: 1;
    min-width: 0;
  }
  .info-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 16px;
  }
  /* ===== 签名区等宽分散对齐标签 ===== */
  .sig-label-justified {
    display: inline-block;
    width: 5em;
    min-width: 5em;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-character;
    white-space: nowrap;
    vertical-align: baseline;
    flex-shrink: 0;
    height: 28px;
    line-height: 28px;
    font-size: 10.5pt;
    color: #000;
  }
`;

export function buildPrintHeaderHtml(opts: BuildPrintHeaderOptions): string {
  const {
    emblemUrl,
    hospitalName = DEFAULT_HOSPITAL_NAME,
    hospitalEn = DEFAULT_HOSPITAL_EN,
    title,
    emblemSize = 67,
    cnFontSize = 22,
    enFontSize = 11,
    titleFontSize = 24,
    cnLetterSpacing = '2px',
    enLetterSpacing = '1.5px',
    showDivider = false,
    dividerWidth = '2px',
    titleLetterSpacing = '6px',
    rightContentHtml = '',
    subtitleHtml = '',
    titleEn = '',
    cnFontFamily = DEFAULT_CN_FONT,
    enFontFamily = DEFAULT_EN_FONT,
    titleFontFamily = DEFAULT_TITLE_FONT,
    titleEnFontFamily = '"Times New Roman", Times, serif',
    hospitalBlockWidth = XIANGYA_HEADER_BLOCK_WIDTH,
    titleMarginBottom = 8,
    titleMarginTop = 3,
    cnEnGap = 1,
    bottomInfoHtml = '',
    titleEnFontSize = 11,
    titleEnLetterSpacing = '0.3em',
    autoLetterSpacing = true,
  } = opts;

  const blockWidth = hospitalBlockWidth;
  const cnHeight = Math.round(cnFontSize * 1.25);
  const enHeight = Math.round(enFontSize * 1.4);

  const titleEnHtml = titleEn
    ? `<div class="print-title-en" data-print-title-en style="font-size:${titleEnFontSize}px;letter-spacing:${titleEnLetterSpacing};font-family:${titleEnFontFamily};margin-bottom:${titleMarginBottom}px;">${titleEn}</div>`
    : '';

  const dividerHtml = showDivider
    ? `<div class="print-header-divider" style="border-bottom-width: ${dividerWidth};"></div>`
    : '';

  // 动态字距测量脚本：量中文行宽度，反算英文字距使两端严格对齐
  const autoLsScript = autoLetterSpacing
    ? `<script>
(function() {
  function adjustEnLetterSpacing(cnSelector, enSelector) {
    var cn = document.querySelector(cnSelector);
    var en = document.querySelector(enSelector);
    if (!cn || !en) return;
    var cnW = cn.getBoundingClientRect().width;
    var origLs = en.style.letterSpacing;
    en.style.letterSpacing = '0';
    var enW = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var chars = text.length;
    if (chars > 1 && enW > 0 && cnW > enW) {
      var ls = (cnW - enW) / (chars - 1);
      en.style.letterSpacing = ls + 'px';
    } else {
      en.style.letterSpacing = origLs || '';
    }
  }
  function adjustAll() {
    try {
      adjustEnLetterSpacing('.hospital-cn', '.hospital-en');
      adjustEnLetterSpacing('.print-title', '.print-title-en');
    } catch (e) { /* 测量失败不影响打印 */ }
  }
  if (document.readyState === 'complete') {
    setTimeout(adjustAll, 0);
  } else {
    window.addEventListener('load', function () { setTimeout(adjustAll, 0); });
  }
})();
<\/script>`
    : '';

  return `
<div class="print-header">
  <div class="print-header-row">
    <img src="${emblemUrl}" class="print-emblem" alt="院徽" style="width:${emblemSize}px;height:${emblemSize}px;" />
    <div class="hospital-block" style="width:${blockWidth}px;min-width:${blockWidth}px;">
      <div class="hospital-cn" style="font-size:${cnFontSize}px;letter-spacing:${cnLetterSpacing};font-family:${cnFontFamily};height:${cnHeight}px;min-width:${blockWidth}px;">${hospitalName}</div>
      <div class="hospital-en" style="font-size:${enFontSize}px;letter-spacing:${enLetterSpacing};font-family:${enFontFamily};font-style:normal;margin-top:${cnEnGap}px;height:${enHeight}px;min-width:${blockWidth}px;">${hospitalEn}</div>
    </div>
    ${rightContentHtml ? `<div class="print-header-right">${rightContentHtml}</div>` : ''}
  </div>
  <div class="print-title" style="font-size:${titleFontSize}px;letter-spacing:${titleLetterSpacing};font-family:${titleFontFamily};margin-top:${titleMarginTop}px;margin-bottom:${titleEn ? 2 : titleMarginBottom}px;">${title}</div>
  ${titleEnHtml}
  ${subtitleHtml}
  ${bottomInfoHtml ? `<div class="print-header-bottom-info" style="margin-top:2px;margin-bottom:8px;">${bottomInfoHtml}</div>` : ''}
  ${dividerHtml}
  ${autoLsScript}
</div>`;
}

/**
 * 湘雅二风格统一正文打印基础样式（A4 页边距 + 宋体正文 + 行距 1.5 + 表格居中）
 *
 * 调用方可以按需叠加到自己的打印样式中，获得与 xiangya-print 一致的湘雅二正文风格。
 * 纯额外导出，不影响原有调用。
 */
export function getPrintBaseStyles(): string {
  return `
    @page { size: A4 portrait; margin: 18mm 16mm 18mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.5;
      color: #000;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    /* 表格：边框合并，文字水平 + 垂直居中 */
    table {
      border-collapse: collapse;
    }
    table th,
    table td {
      text-align: center;
      vertical-align: middle;
    }
    /* 页码：底部居中 "第 N 页 / 共 M 页" 格式 */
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
 *
 * 纯额外导出，不影响原有调用。
 */
export function pageNumberScript(): string {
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

export default buildPrintHeaderHtml;
