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
  /** 主标题行右侧内容（单号、类型等），绝对定位在标题行右端 */
  titleRightHtml?: string;
  /** 英文院名字母间距上限，单位 em，默认 0.2 */
  enMaxLsEm?: number;
}

import {
  HOSPITAL_CN_NAME,
  HOSPITAL_EN_NAME,
  HEADER_CN_FONT_SIZE,
  HEADER_EN_FONT_SIZE,
  HEADER_TITLE_FONT_SIZE,
  HEADER_TITLE_EN_FONT_SIZE,
  EMBLEM_SIZE_RATIO,
  HEADER_EN_MAX_LETTER_SPACING_EM,
  HEADER_CN_LETTER_SPACING,
} from '@client/src/utils/hospital-constants';
const DEFAULT_CN_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const DEFAULT_EN_FONT = "'Times New Roman', Times, 'SimSun', serif";
const DEFAULT_TITLE_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';

/** 英文院名 / 英文副标题字体（Palatino 斜体） */
export const XIANGYA_EN_FONT = DEFAULT_EN_FONT;

/** 页眉中英文块默认宽度（英文名两端对齐撑到与中文同宽） */
export const XIANGYA_HEADER_BLOCK_WIDTH = 440;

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
    gap: 16px;
    width: 100%;
  }
  .print-emblem {
    object-fit: contain;
    flex-shrink: 0;
    display: block;
    background: transparent;
    max-width: 100%;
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
    font-size: 36px;
    font-weight: bold;
    color: ${XIANGYA_CN_COLOR};
    letter-spacing: 0.35em;
    line-height: 1.2;
    text-align: left;
    width: 100%;
    min-width: 100%;
    display: block;
    height: 43px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en {
    font-family: ${DEFAULT_EN_FONT};
    font-size: 12px;
    font-weight: normal;
    font-style: normal;
    color: ${XIANGYA_EN_COLOR};
    letter-spacing: 0;
    line-height: 1.2;
    margin-top: 2px;
    text-align: left;
    width: 100%;
    display: block;
    height: 15px;
    white-space: nowrap !important;
    overflow: visible !important;
    flex-shrink: 0;
    transform-origin: left center;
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
    font-size: 26px;
    font-weight: bold;
    text-align: center;
    letter-spacing: 0.3em;
    font-family: ${DEFAULT_TITLE_FONT};
    color: #000;
    margin-top: 6px;
    margin-bottom: 2px;
    line-height: 1.3;
  }
  .print-title-en {
    font-size: 11px;
    font-weight: normal;
    font-style: normal;
    text-align: center;
    font-family: "Times New Roman", Times, serif;
    color: #000;
    margin-top: 2px;
    margin-bottom: 8px;
    line-height: 1.3;
    white-space: nowrap;
    display: block;
    transform-origin: center top;
  }
  .print-title-right { position: absolute; right: 0; top: 50%; transform: translateY(-50%); font-size: 13px; color: #333; text-align: right; white-space: nowrap; }
  .print-header-divider {
    border-bottom: 1px solid #000;
    margin-bottom: 10px;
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
    hospitalName = HOSPITAL_CN_NAME,
    hospitalEn = HOSPITAL_EN_NAME,
    title,
    emblemSize,
    cnFontSize = HEADER_CN_FONT_SIZE,
    enFontSize = HEADER_EN_FONT_SIZE,
    titleFontSize = HEADER_TITLE_FONT_SIZE,
    cnLetterSpacing = HEADER_CN_LETTER_SPACING,
    enLetterSpacing = '0',
    showDivider = false,
    dividerWidth = '1px',
    titleLetterSpacing = '0',
    rightContentHtml = '',
    subtitleHtml = '',
    titleEn = '',
    cnFontFamily = DEFAULT_CN_FONT,
    enFontFamily = DEFAULT_EN_FONT,
    titleFontFamily = DEFAULT_TITLE_FONT,
    titleEnFontFamily = '"Times New Roman", Times, serif',
    hospitalBlockWidth = 0,
    titleMarginBottom = 8,
    titleMarginTop = 6,
    cnEnGap = 2,
    bottomInfoHtml = '',
    titleEnFontSize = HEADER_TITLE_EN_FONT_SIZE,
    enMaxLsEm = HEADER_EN_MAX_LETTER_SPACING_EM,
    titleEnLetterSpacing = '0',
    autoLetterSpacing = true,
    titleRightHtml = '',
  } = opts;

  const blockWidth = hospitalBlockWidth;

  const STD_CN_LS = HEADER_CN_LETTER_SPACING;
  const STD_TITLE_LS = '0.3em';
  const finalCnSize = cnFontSize;
  const finalEnSize = enFontSize;
  const finalTitleSize = titleFontSize;
  const finalTitleEnSize = titleEnFontSize;
  const finalEmblemSize = emblemSize > 0 ? emblemSize : Math.round(finalCnSize * EMBLEM_SIZE_RATIO);
  const finalCnLetterSpacing = cnLetterSpacing;
  const finalTitleLetterSpacing = titleLetterSpacing || STD_TITLE_LS;

  const cnHeight = Math.round(finalCnSize * 1.2);
  const enHeight = Math.round(finalEnSize * 1.25);
  // 院徽与中英两行整体垂直居中，不设顶部偏移
  const emblemMarginTop = 0;

  const titleEnHtml = titleEn
    ? `<div class="print-title-en" data-print-title-en style="font-size:${finalTitleEnSize}px;letter-spacing:${titleEnLetterSpacing};font-family:${titleEnFontFamily};margin-bottom:${titleMarginBottom}px;">${titleEn}</div>`
    : '';

  const dividerHtml = showDivider
    ? `<div class="print-header-divider" style="border-bottom-width: ${dividerWidth};"></div>`
    : '';

  // 真等长脚本：测量中文宽度，英文先用 letter-spacing 补足（上限 0.25em），
  // 不够再用 scaleX 横向拉伸/压缩。两端严格对齐，误差 ±2px 内。
  const autoLsScript = autoLetterSpacing
    ? `<script>
(function() {
  function matchWidth(cnSelector, enSelector, align) {
    var cn = document.querySelector(cnSelector);
    var en = document.querySelector(enSelector);
    if (!cn || !en) return;
    var targetW = cn.getBoundingClientRect().width;
    // 先复位
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    var enW = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var gaps = text.length - 1;
    var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 11;
    var maxLsEm = ${enMaxLsEm};
    var maxLsPx = maxLsEm * fontSize;

    if (gaps > 0 && enW > 0 && targetW > 0) {
      var diff = targetW - enW;
      var ls = diff / gaps;
      if (ls > 0 && ls <= maxLsPx) {
        // letter-spacing 能搞定
        en.style.letterSpacing = ls + 'px';
      } else if (ls > maxLsPx) {
        // letter-spacing 到上限还不够，先加满再 scaleX
        en.style.letterSpacing = maxLsPx + 'px';
        var lsW = en.getBoundingClientRect().width;
        if (lsW < targetW) {
          var scale = targetW / lsW;
          en.style.transform = 'scaleX(' + scale.toFixed(4) + ')';
          if (align === 'center') {
            en.style.transformOrigin = 'center top';
          } else {
            en.style.transformOrigin = 'left center';
          }
        }
      } else if (diff < 0) {
        // 英文比中文宽，用 scaleX 压缩
        var scale2 = targetW / enW;
        en.style.transform = 'scaleX(' + scale2.toFixed(4) + ')';
        if (align === 'center') {
          en.style.transformOrigin = 'center top';
        } else {
          en.style.transformOrigin = 'left center';
        }
      }
    }
  }
  function matchWidthEl(cn, en, align) {
    if (!cn || !en) return;
    var targetW = cn.getBoundingClientRect().width;
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    var enW = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var gaps = text.length - 1;
    var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 11;
    var maxLsEm = ${enMaxLsEm};
    var maxLsPx = maxLsEm * fontSize;
    if (gaps > 0 && enW > 0 && targetW > 0) {
      var diff = targetW - enW;
      var ls = diff / gaps;
      if (ls > 0 && ls <= maxLsPx) {
        en.style.letterSpacing = ls + 'px';
      } else if (ls > maxLsPx) {
        en.style.letterSpacing = maxLsPx + 'px';
        var lsW = en.getBoundingClientRect().width;
        if (lsW < targetW) {
          var scale = targetW / lsW;
          en.style.transform = 'scaleX(' + scale.toFixed(4) + ')';
          en.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
        }
      } else if (diff < 0) {
        var scale2 = targetW / enW;
        en.style.transform = 'scaleX(' + scale2.toFixed(4) + ')';
        en.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
      }
    }
  }
  function adjustAll() {
    try {
      matchWidth('.hospital-cn', '.hospital-en', 'left');
      matchWidth('.print-title', '.print-title-en', 'center');
      // 二级/三级/四级 section 标题：逐个匹配 .section-title 与其下一个 .section-title-en 兄弟
      var sectionTitles = document.querySelectorAll('.section-title, .doc-section-title');
      for (var i = 0; i < sectionTitles.length; i++) {
        var cnEl = sectionTitles[i];
        // 找下一个兄弟 .section-title-en / .doc-section-title-en
        var enEl = cnEl.nextElementSibling;
        while (enEl && !enEl.classList.contains('section-title-en') && !enEl.classList.contains('doc-section-title-en')) {
          enEl = enEl.nextElementSibling;
        }
        if (enEl) {
          matchWidthEl(cnEl, enEl, 'left');
        }
      }
    } catch (e) { /* 静默失败 */ }
  }
  // 立即执行一次 + 字体加载完成后重新对齐 + 窗口变化重新对齐
  adjustAll();
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function() { adjustAll(); });
  }
  window.addEventListener('load', function() { adjustAll(); });
})();
<\/script>`
    : '';

  return `
<div class="print-header">
  <div class="print-header-row">
    <img src="${emblemUrl}" class="print-emblem" alt="院徽" style="width:${finalEmblemSize}px;height:${finalEmblemSize}px;margin-top:${emblemMarginTop}px;" />
    <div class="hospital-block"${blockWidth > 0 ? ` style="width:${blockWidth}px;min-width:${blockWidth}px;"` : ''}>
      <div class="hospital-cn" style="font-size:${finalCnSize}px;letter-spacing:${finalCnLetterSpacing};font-family:${cnFontFamily};height:${cnHeight}px;${blockWidth > 0 ? `min-width:${blockWidth}px;` : ''}">${hospitalName}</div>
      <div class="hospital-en" style="font-size:${finalEnSize}px;letter-spacing:${enLetterSpacing};font-family:${enFontFamily};font-style:normal;margin-top:${cnEnGap}px;height:${enHeight}px;${blockWidth > 0 ? `min-width:${blockWidth}px;` : ''}">${hospitalEn}</div>
    </div>
    ${rightContentHtml ? `<div class="print-header-right">${rightContentHtml}</div>` : ''}
  </div>
  <div class="print-title-row" style="position:relative;width:100%;">
    <div class="print-title" style="font-size:${finalTitleSize}px;letter-spacing:${finalTitleLetterSpacing};font-family:${titleFontFamily};margin-top:${titleMarginTop}px;margin-bottom:${titleEn ? 2 : titleMarginBottom}px;">${title}</div>
    ${titleRightHtml ? `<div class="print-title-right" style="position:absolute;right:0;top:50%;transform:translateY(-50%);font-size:13px;color:#333;text-align:right;white-space:nowrap;font-family:'SimSun','宋体',serif;">${titleRightHtml}</div>` : ''}
  </div>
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
    @page { size: A4 portrait; margin: 0; }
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
