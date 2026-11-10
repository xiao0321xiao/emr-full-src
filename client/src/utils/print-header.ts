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
  /** 页眉整体是否居中（院徽+院名+标题一起居中），默认 false */
  centered?: boolean;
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
  .print-header { position: relative; margin-bottom: 14px; text-align: center; }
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
    overflow: visible;
    border-radius: 50%;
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
    color: #000;
    letter-spacing: 0.35em;
    line-height: 1.2;
    width: auto;
    display: inline-block;
    height: 43px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en {
    font-family: ${DEFAULT_EN_FONT};
    font-size: 12px;
    font-weight: normal;
    font-style: normal;
    color: #000;
    letter-spacing: 0;
    line-height: 1.2;
    margin-top: 2px;
    width: auto;
    display: inline-block;
    height: 15px;
    white-space: nowrap !important;
    overflow: visible !important;
    flex-shrink: 0;
  }
  .print-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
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
    max-width: 280px;
    white-space: nowrap;
    overflow: visible;
    line-height: 1.6;
  }
  .print-title {
    font-size: 26px;
    font-weight: bold;
    text-align: center;
    letter-spacing: 0.1em;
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
    display: inline-block;
    transform-origin: center center;
  }
  .print-title-en-wrap {
    text-align: center;
    line-height: 0;
    overflow: visible;
  }
  .print-title-right { position: absolute; right: 0; top: 50%; transform: translateY(-50%); font-size: 13px; color: #333; text-align: right; white-space: nowrap; }
  .print-header-divider {
    border-bottom: 1px solid #000;
    margin-bottom: 10px;
  }
  /* ===== 信息栏等宽分散对齐标签 ===== */
  .info-label {
    display: inline-block;
    width: 4em;
    min-width: 4em;
    white-space: nowrap;
    vertical-align: baseline;
    flex-shrink: 0;
    text-align: right;
    font-size: 12px;
    color: #000;
  }
  .info-value {
    flex: 1;
    min-width: 0;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: baseline;
    padding: 0 4px 1px;
    white-space: normal;
    word-break: break-all;
    overflow-wrap: break-word;
    line-height: 1.6;
    font-size: 12px;
    color: #000;
  }
  .info-field {
    display: flex;
    align-items: baseline;
    flex: 1 1 calc(33.33% - 12px);
    min-width: 0;
  }
  .info-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 16px;
    width: 100%;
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
    centered = false,
  } = opts;

  const blockWidth = hospitalBlockWidth;

  const STD_CN_LS = HEADER_CN_LETTER_SPACING;
  const STD_TITLE_LS = '0.1em';
  const finalCnSize = cnFontSize;
  const finalEnSize = enFontSize;
  const finalTitleSize = titleFontSize;
  const finalTitleEnSize = titleEnFontSize;
  const finalEmblemSize = emblemSize > 0 ? emblemSize : Math.round(finalCnSize * EMBLEM_SIZE_RATIO);
  const finalCnLetterSpacing = cnLetterSpacing;
  const finalTitleLetterSpacing = titleLetterSpacing || STD_TITLE_LS;

  /**
   * 服务端近似计算：让英文院名宽度 ≈ 中文院名宽度
   * （autoLsScript 在 DOM 就绪后会用真实测量值精确覆盖，这里只是首帧近似）
   *
   * 公式：
   *   cnWidth = cnCharCount × cnFontSize + (cnCharCount - 1) × cnLsPx
   *   enNativeWidth = enCharCount × enFontSize × 0.6 （英文平均字宽比约 0.6em）
   *   letterSpacing = (cnWidth - enNativeWidth) / (enCharCount - 1)
   *
   * 约束：字距不超过 enMaxLsEm × enFontSize，避免字距过大显得松散
   */
  function calcEnLsApprox(
    cnText: string,
    enText: string,
    cnSize: number,
    enSize: number,
    cnLsStr: string,
    maxLsEm: number,
  ): string {
    const cnChars = cnText.replace(/\s/g, '').length;
    const enChars = enText.replace(/\s/g, '').length;
    if (cnChars <= 0 || enChars <= 1) return '0';

    // 解析 cnLetterSpacing：支持 '0.35em' / '4px' / '0' 等格式
    let cnLsPx = 0;
    const emMatch = cnLsStr.match(/^([\d.]+)em$/);
    const pxMatch = cnLsStr.match(/^([\d.]+)px$/);
    if (emMatch) {
      cnLsPx = parseFloat(emMatch[1]) * cnSize;
    } else if (pxMatch) {
      cnLsPx = parseFloat(pxMatch[1]);
    }

    const cnWidth = cnChars * cnSize + (cnChars - 1) * cnLsPx;
    const enNativeWidth = enChars * enSize * 0.6;
    const targetLs = (cnWidth - enNativeWidth) / (enChars - 1);

    const maxLsPx = maxLsEm * enSize;
    const finalLs = Math.max(-enSize * 0.2, Math.min(targetLs, maxLsPx));

    return `${finalLs.toFixed(2)}px`;
  }

  const finalEnLetterSpacing = enLetterSpacing !== '0'
    ? enLetterSpacing
    : calcEnLsApprox(
        hospitalName || '',
        hospitalEn || '',
        finalCnSize,
        finalEnSize,
        finalCnLetterSpacing,
        enMaxLsEm,
      );

  const cnHeight = Math.round(finalCnSize * 1.2);
  const enHeight = Math.round(finalEnSize * 1.25);
  // 院徽与中英两行整体垂直居中，不设顶部偏移
  const emblemMarginTop = 0;

  const titleEnHtml = titleEn
    ? `<div class="print-title-en-wrap" style="text-align:center;line-height:0;overflow:visible;"><div class="print-title-en" data-print-title-en style="font-size:${finalTitleEnSize}px;letter-spacing:0;font-family:${titleEnFontFamily};margin-bottom:${titleMarginBottom}px;text-align:center;display:inline-block;transform-origin:center center;">${titleEn}</div></div>`
    : '';

  const dividerHtml = showDivider
    ? `<div class="print-header-divider" style="border-bottom-width: ${dividerWidth};"></div>`
    : '';

  // 动态等宽脚本：
  // 1. 院名：测量 .hospital-cn 与 .hospital-en 宽度，英文用 letter-spacing 精确等宽
  // 2. 标题：测量 .print-title 与 .print-title-en 宽度，英文用 scaleX 拉伸
  // 多触发源去重 + 双 rAF 确保布局稳定，兼容 iframe / 打印预览 / 导出场景。
  const autoLsScript = autoLetterSpacing ? `<script>
(function() {
  var scheduled = false;
  function fitHospitalEn() {
    var blocks = document.querySelectorAll('.hospital-block');
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var cn = block.querySelector('.hospital-cn');
      var en = block.querySelector('.hospital-en');
      if (!cn || !en) continue;
      en.style.letterSpacing = '0';
      en.style.fontSize = '';
      var cnW = cn.getBoundingClientRect().width;
      var enW = en.getBoundingClientRect().width;
      if (enW <= 0 || cnW <= 0) continue;
      var text = en.textContent || '';
      var gapCount = text.replace(/\s/g, '').length - 1;
      if (gapCount <= 0) continue;
      var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 12;
      // 英文用 letter-spacing 精确撑到与中文同宽
      // 英文比中文窄 → 正字距撑开；英文比中文宽 → 负字距压缩
      var targetLs = (cnW - enW) / gapCount;
      // 压缩下限：-0.2em（再压会让字母叠在一起）
      var minLs = -fontSize * 0.2;
      if (targetLs < minLs) {
        // 负字距到 -0.2em 仍压不下 → 缩小字号保证等宽
        var maxCompress = enW + minLs * gapCount;
        var scale = cnW / maxCompress;
        en.style.fontSize = (fontSize * scale) + 'px';
        en.style.letterSpacing = (minLs * scale) + 'px';
      } else {
        en.style.letterSpacing = targetLs + 'px';
      }
    }
  }
  function fitTitleEn() {
    var rows = document.querySelectorAll('.print-title-row');
    for (var i = 0; i < rows.length; i++) {
      var cn = rows[i].querySelector('.print-title');
      var parent = rows[i].parentElement;
      if (!parent) continue;
      var en = parent.querySelector('.print-title-en');
      if (!cn || !en) continue;
      en.style.transform = 'none';
      en.style.display = 'inline-block';
      var cnW = cn.getBoundingClientRect().width;
      var enW = en.getBoundingClientRect().width;
      if (enW <= 0 || cnW <= 0) continue;
      if (Math.abs(enW - cnW) > 2) {
        en.style.transform = 'scaleX(' + (cnW / enW) + ')';
        en.style.transformOrigin = 'center center';
      }
    }
  }
  function fitAll() {
    fitHospitalEn();
    fitTitleEn();
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    // 双 rAF 确保布局与首帧渲染完成后再测量
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        scheduled = false;
        try { fitAll(); } catch (e) { /* 等宽失败不影响打印 */ }
      });
    });
  }
  // DOM 解析完成（早于 load）
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    schedule();
  } else {
    document.addEventListener('DOMContentLoaded', schedule);
  }
  // 所有资源加载完成（图片/字体等）
  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule);
  }
  // 字体就绪后再测一次（字体加载可能改变宽度）
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedule).catch(function(){});
  }
  // 窗口尺寸变化时重测（打印缩放 / iframe 尺寸变更）
  window.addEventListener('resize', function () {
    clearTimeout(window.__printHeaderFitTimer);
    window.__printHeaderFitTimer = setTimeout(schedule, 150);
  });
})();
<\script>` : '';


  const hasRight = !!rightContentHtml;
  const leftBlockStyle = !hasRight ? 'margin:0 auto;' : '';

  return `
<div class="print-header"${centered ? ' style="text-align:center;"' : ''}>
  <div class="print-header-row"${centered && !hasRight ? ' style="justify-content:center;"' : ''}>
    <div class="print-header-left" style="${leftBlockStyle}">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" style="width:${finalEmblemSize}px;height:${finalEmblemSize}px;margin-top:${emblemMarginTop}px;object-fit:contain;overflow:visible;display:block;" />
      <div class="hospital-block" style="align-items:stretch;text-align:center;${blockWidth > 0 ? `width:${blockWidth}px;min-width:${blockWidth}px;` : ''}">
        <div class="hospital-cn" style="font-size:${finalCnSize}px;letter-spacing:${finalCnLetterSpacing};font-family:${cnFontFamily};height:${cnHeight}px;line-height:1.2;text-align:center;">${hospitalName}</div>
        <div class="hospital-en" style="font-size:${finalEnSize}px;letter-spacing:${finalEnLetterSpacing};font-family:${enFontFamily};font-style:normal;color:#000;margin-top:${cnEnGap}px;height:${enHeight}px;line-height:1.2;text-align:center;">${hospitalEn}</div>
      </div>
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
