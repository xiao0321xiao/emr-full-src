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
  emblemSize?: number;
  cnFontSize?: number;
  enFontSize?: number;
  titleFontSize?: number;
  cnLetterSpacing?: string;
  enLetterSpacing?: string;
  showDivider?: boolean;
  dividerWidth?: string;
  titleLetterSpacing?: string;
  rightContentHtml?: string;
  subtitleHtml?: string;
  cnFontFamily?: string;
  enFontFamily?: string;
  titleFontFamily?: string;
  hospitalBlockWidth?: number;
  titleMarginBottom?: number;
  titleMarginTop?: number;
  cnEnGap?: number;
  bottomInfoHtml?: string;
}

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";
const DEFAULT_CN_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const DEFAULT_EN_FONT = "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif";
const DEFAULT_TITLE_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';

export const PRINT_HEADER_CSS = `
  .print-header { position: relative; margin-bottom: 12px; }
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
    font-size: 24px;
    font-weight: bold;
    color: #000;
    letter-spacing: 2px;
    line-height: 1.25;
    text-align: justify;
    text-align-last: justify;
    width: 100%;
    min-width: 100%;
    display: block;
    height: 30px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en {
    font-family: ${DEFAULT_EN_FONT};
    font-size: 13px;
    font-weight: 600;
    color: #000;
    font-style: italic;
    letter-spacing: 1.5px;
    word-spacing: 0.18em;
    line-height: 1.25;
    margin-top: 2px;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-word;
    width: 100%;
    display: block;
    height: 18px;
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
    font-size: 22px;
    font-weight: bold;
    text-align: center;
    letter-spacing: 0.15em;
    font-family: ${DEFAULT_TITLE_FONT};
    color: #000;
    margin-top: 4px;
    margin-bottom: 6px;
    line-height: 1.3;
  }
  .print-header-divider {
    border-bottom: 2px solid #000;
    margin-bottom: 12px;
  }
  /* ===== 信息栏等宽分散对齐标签 ===== */
  .info-label {
    display: inline-block;
    width: 5em;
    min-width: 5em;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-character;
    white-space: nowrap;
    vertical-align: baseline;
    flex-shrink: 0;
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
    gap: 1em;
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
    cnFontSize = 24,
    enFontSize = 13,
    titleFontSize = 22,
    cnLetterSpacing = '2px',
    enLetterSpacing = '1.5px',
    showDivider = true,
    dividerWidth = '2px',
    titleLetterSpacing = '0.15em',
    rightContentHtml = '',
    subtitleHtml = '',
    cnFontFamily = DEFAULT_CN_FONT,
    enFontFamily = DEFAULT_EN_FONT,
    titleFontFamily = DEFAULT_TITLE_FONT,
    hospitalBlockWidth,
    titleMarginBottom = 6,
    titleMarginTop = 3,
    cnEnGap = 1,
    bottomInfoHtml = '',
  } = opts;

  const blockWidth = hospitalBlockWidth ?? cnFontSize * 9 + 24;
  const cnHeight = Math.round(cnFontSize * 1.25);
  const enHeight = Math.round(enFontSize * 1.4);

  const dividerHtml = showDivider
    ? `<div class="print-header-divider" style="border-bottom-width: ${dividerWidth};"></div>`
    : '';

  return `
<div class="print-header">
  <div class="print-header-row">
    <img src="${emblemUrl}" class="print-emblem" alt="院徽" style="width:${emblemSize}px;height:${emblemSize}px;" />
    <div class="hospital-block" style="width:${blockWidth}px;min-width:${blockWidth}px;">
      <div class="hospital-cn" style="font-size:${cnFontSize}px;letter-spacing:${cnLetterSpacing};font-family:${cnFontFamily};height:${cnHeight}px;min-width:${blockWidth}px;">${hospitalName}</div>
      <div class="hospital-en" style="font-size:${enFontSize}px;letter-spacing:${enLetterSpacing};font-family:${enFontFamily};margin-top:${cnEnGap}px;height:${enHeight}px;min-width:${blockWidth}px;">${hospitalEn}</div>
    </div>
    ${rightContentHtml ? `<div class="print-header-right">${rightContentHtml}</div>` : ''}
  </div>
  <div class="print-title" style="font-size:${titleFontSize}px;letter-spacing:${titleLetterSpacing};font-family:${titleFontFamily};margin-top:${titleMarginTop}px;margin-bottom:${titleMarginBottom}px;">${title}</div>
  ${subtitleHtml}
  ${bottomInfoHtml ? `<div class="print-header-bottom-info" style="margin-top:2px;margin-bottom:8px;">${bottomInfoHtml}</div>` : ''}
  ${dividerHtml}
</div>`;
}

export default buildPrintHeaderHtml;
