/**
 * LEKE 门诊病历 A4 HTML 生成器
 *
 * 生成「门（急）诊病历」版式，供打印、导出图片、导出 PDF 共用。
 * 是门诊/急诊/模拟门诊三处共用的 A4 打印 HTML 模板。
 *
 * 版式规范（按原件 1:1）：
 *   - A4 纵向，四边 20mm 内边距
 *   - 正文字号 15px、行高 2.0
 *   - 字体：中文 SimSun/宋体，标题/标签 SimHei/黑体
 *   - 页眉：院徽 + 中文院名（34px 字距 0.3em） + 英文院名（10px，等宽）
 *   - 标题：「门（急）诊病历」22px 字距 0.35em，黑体
 *   - 患者信息块：5 行文字，只有 4 条横线
 *   - 正文小节标题：黑体加粗，只有中文
 */

import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { getClinicDepartmentDisplay } from '@client/src/utils/clinic-dept-display';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { formatTreatmentPlanDisplay } from '@client/src/data/clinic';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import type { ClinicRecord, ClinicDiagnosisItem } from '@shared/api.interface';

const DEFAULT_HOSPITAL_NAME = HOSPITAL_CN_NAME;
const DEFAULT_HOSPITAL_EN = HOSPITAL_EN_NAME;

function escapeHtml(str: string | number | undefined | null): string {
  if (str === undefined || str === null) return '';
  const s = String(str);
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toAbsoluteUrl(url: string): string {
  if (!url) return '';
  if (
    url.startsWith('http') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('//')
  )
    return url;
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }
  return url;
}

export interface BuildLekeOutpatientHtmlOptions {
  hospitalName?: string;
  hospitalEnName?: string;
  showSeal?: boolean;
  showPrintScript?: boolean;
  doctorName?: string;
}

/**
 * 从 buildLekeOutpatientHtml 返回的完整 HTML 中提取 body 内部内容
 * - 移除 <script> 标签（打印脚本、英文院名等宽脚本，页码脚本也移除，页内渲染不需要）
 * - 保留 a4-paper div 及其内部全部内容
 */
export function extractA4opBodyHtml(fullHtml: string): string {
  const bodyMatch = fullHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) return '';
  let bodyInner = bodyMatch[1];
  // 移除所有 <script>...</script>（打印脚本、页码脚本、英文对齐脚本）
  bodyInner = bodyInner.replace(/<script[\s\S]*?<\/script>/gi, '');
  return bodyInner.trim();
}

/**
 * 从完整 HTML 中提取 <style> 标签内的 CSS 文本
 */
export function extractA4opStyles(fullHtml: string): string {
  const styleMatch = fullHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1].trim() : '';
}

// 全局注入标记（浏览器环境下使用 window）
declare global {
  interface Window {
    __lekeA4opCssInjected?: boolean;
  }
}

/**
 * 将 A4 门诊病历 CSS 注入到页面 <head>（只注入一次）
 * @param cssText CSS 文本
 */
export function injectA4opStyles(cssText: string): void {
  if (typeof document === 'undefined') return;
  if (window.__lekeA4opCssInjected) return;
  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-leke-a4op', 'true');
  styleEl.textContent = cssText;
  document.head.appendChild(styleEl);
  window.__lekeA4opCssInjected = true;
}

/**
 * 将日期字符串格式化为中文格式：YYYY年M月D日 H时mm分
 */
function formatVisitDateCn(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const mo = d.getMonth() + 1;
  const day = d.getDate();
  const h = d.getHours();
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${y}年${mo}月${day}日 ${h}时${mi}分`;
}

/**
 * 去掉就诊科室末尾重复的"门诊"后缀
 * 例："精神心理科门诊" → "精神心理科"；"门诊" → "门诊"（保留）
 */
function stripTrailingMenzhen(deptName: string): string {
  if (!deptName) return '';
  if (deptName === '门诊') return deptName;
  if (deptName.endsWith('门诊')) {
    return deptName.slice(0, -2);
  }
  return deptName;
}

/**
 * 将 ClinicRecord 的体格检查对象转为文本描述
 * 按原件版式：
 *   - 一般状况：... （缩进 2em）
 *   - 神经精神检查：  （缩进 2em）
 *     - 意识：... （缩进 4em）
 *     - 定向力：...
 *     - ...
 *   - 补充说明：... （缩进 2em）
 */
function physicalExamToText(record: ClinicRecord): string {
  const exam = record.physicalExam;
  if (!exam) return '';
  const lines: string[] = [];

  if (exam.general) {
    lines.push(`一般状况：${exam.general}`);
  }

  const mentalItems: string[] = [];
  if (exam.consciousness?.length) {
    mentalItems.push(
      `意识：${exam.consciousness.join('、')}${
        exam.consciousnessNotes ? `（${exam.consciousnessNotes}）` : ''
      }`,
    );
  }
  if (exam.orientation?.length) {
    mentalItems.push(
      `定向力：${exam.orientation.join('、')}${
        exam.orientationNotes ? `（${exam.orientationNotes}）` : ''
      }`,
    );
  }
  if (exam.perception?.length) {
    mentalItems.push(
      `感知觉：${exam.perception.join('、')}${
        exam.perceptionNotes ? `（${exam.perceptionNotes}）` : ''
      }`,
    );
  }
  if (exam.thinking?.length) {
    mentalItems.push(
      `思维：${exam.thinking.join('、')}${
        exam.thinkingNotes ? `（${exam.thinkingNotes}）` : ''
      }`,
    );
  }
  if (exam.emotion?.length) {
    mentalItems.push(
      `情感：${exam.emotion.join('、')}${
        exam.emotionNotes ? `（${exam.emotionNotes}）` : ''
      }`,
    );
  }
  if (exam.cognition?.length) {
    mentalItems.push(
      `认知功能：${exam.cognition.join('、')}${
        exam.cognitionNotes ? `（${exam.cognitionNotes}）` : ''
      }`,
    );
  }
  if (exam.behavior?.length) {
    mentalItems.push(
      `意志行为：${exam.behavior.join('、')}${
        exam.behaviorNotes ? `（${exam.behaviorNotes}）` : ''
      }`,
    );
  }

  if (mentalItems.length > 0) {
    lines.push('神经精神检查：');
    for (const item of mentalItems) {
      lines.push(item);
    }
  }

  if (exam.notes) {
    lines.push(`补充说明：${exam.notes}`);
  }

  // 每行行首加缩进：一级项（一般状况、神经精神检查、补充说明）2em 缩进
  // 二级项（意识、定向力等子项）4em 缩进
  const INDENT_2 = '\u3000\u3000';
  const INDENT_4 = '\u3000\u3000\u3000\u3000';
  let inMental = false;
  const resultLines: string[] = [];
  for (const line of lines) {
    if (line === '神经精神检查：') {
      resultLines.push(INDENT_2 + line);
      inMental = true;
    } else if (inMental && line.startsWith('补充说明：')) {
      inMental = false;
      resultLines.push(INDENT_2 + line);
    } else if (inMental) {
      resultLines.push(INDENT_4 + line);
    } else {
      resultLines.push(INDENT_2 + line);
    }
  }

  return resultLines.join('\n');
}

/**
 * 合并辅助检查文本 + 量表标记
 * 每项按「【待查】+ 检查名」格式，每项一行，2em 缩进
 */
function buildAuxExamText(record: ClinicRecord): string {
  const raw = record.auxiliaryExam || '';
  const scales = record.auxiliaryExamScales || [];

  const lines: string[] = [];

  // 处理已有文本（每行前面加【待查】前缀，如已有则保留；分类标题行不动）
  if (raw.trim()) {
    const rawLines = raw.split('\n');
    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      // 分类标题行（[检验科]等）不动
      if (/^\[[^\]]+\]$/.test(trimmed)) {
        lines.push(trimmed);
        continue;
      }
      // 已经以【待查】/[待查] 开头的，统一成【待查】
      if (trimmed.startsWith('【待查】') || trimmed.startsWith('[待查]')) {
        const pure = trimmed
          .replace(/^【待查】/, '')
          .replace(/^\[待查\]/, '')
          .trim();
        if (pure) lines.push(`【待查】${pure}`);
      } else {
        lines.push(`【待查】${trimmed}`);
      }
    }
  }

  // 量表标记
  if (scales.length > 0) {
    for (const s of scales) {
      if (!s) continue;
      lines.push(`【待查】${s}`);
    }
  }

  // 每行前面加 2em 缩进（用全角空格）
  return lines.map((l) => `\u3000\u3000${l}`).join('\n');
}

/**
 * 诊断转显示文本（带序号，长诊断悬挂缩进）
 * 格式：每条编号 "1. " "2. " ... 左对齐
 * 单行时去掉编号（与现有逻辑一致）
 */
function buildDiagnosisHtml(record: ClinicRecord): string {
  const diagnoses = record.diagnoses || [];
  if (diagnoses.length === 0) return '\u3000';
  const lines = diagnoses.map((d: ClinicDiagnosisItem, i: number) => {
    const name =
      d.displayName ||
      getDiagnosisDisplayName(d.diseaseKey) ||
      d.diseaseKey;
    return `${i + 1}. ${escapeHtml(name)}`;
  });
  if (lines.length === 1)
    return lines[0].replace(/^\d+\.\s*/, '') || '\u3000';
  return lines.join('\n');
}

/**
 * Rx 处方区 HTML
 * 序号 + 药名[厂家][规格] X 数量，换行「用法：…」4em 缩进
 */
function buildRxHtml(treatmentPlanText: string): string {
  if (!treatmentPlanText) return '';
  const rawLines = treatmentPlanText.split('\n').filter((s) => s.trim());
  if (rawLines.length === 0) return '';

  const items: { name: string; usage: string }[] = [];
  let i = 0;
  let seq = 1;
  while (i < rawLines.length) {
    const line = rawLines[i].trim();
    const nextLine = rawLines[i + 1]?.trim() || '';
    if (/^用法[：:]/.test(nextLine)) {
      items.push({
        name: `${seq}. ${line}`,
        usage: nextLine.replace(/^用法[：：]\s*/, ''),
      });
      i += 2;
      seq += 1;
    } else if (/^用法[：:]/.test(line)) {
      i += 1;
    } else {
      items.push({ name: `${seq}. ${line}`, usage: '' });
      i += 1;
      seq += 1;
    }
  }

  if (items.length === 0) return '';

  const itemsHtml = items
    .map((item) => {
      const usageHtml = item.usage
        ? `<div class="a4op-rx-usage">用法：${escapeHtml(item.usage)}</div>`
        : '';
      return `
        <div>
          <div class="a4op-rx-item">${escapeHtml(item.name)}</div>
          ${usageHtml}
        </div>`;
    })
    .join('');

  return `
    <div class="a4op-rx-section">
      <div class="a4op-rx-label">Rx:</div>
      ${itemsHtml}
    </div>`;
}

/**
 * 生成完整的 A4 门诊病历 HTML 字符串
 * 标题固定为「门（急）诊病历」
 */
export function buildLekeOutpatientHtml(
  record: ClinicRecord,
  options: BuildLekeOutpatientHtmlOptions = {},
): string {
  const hospitalName = options.hospitalName || DEFAULT_HOSPITAL_NAME;
  const hospitalEnName = options.hospitalEnName || DEFAULT_HOSPITAL_EN;
  const showSeal = options.showSeal ?? false;
  const showPrintScript = options.showPrintScript ?? false;

  const emblemUrl = toAbsoluteUrl(nailongEmblem);
  const sealUrl = toAbsoluteUrl(hospitalSeal);

  // 就诊日期：中文格式
  const visitDateStr = formatVisitDateCn(record.visitDate || new Date().toISOString());

  // 当前日期时间（签名区）
  const now = new Date();
  const dateTimeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // 就诊科室：去掉末尾重复的"门诊"
  const rawDeptName = getClinicDepartmentDisplay(
    record.department,
    record.departments,
  );
  const deptName = stripTrailingMenzhen(rawDeptName);

  // 签名：取第一位医生
  const doctorNames = (options.doctorName || record.doctorName || '')
    .split(/[,，、]/)
    .filter((n) => n && n !== '未设置');
  const primaryDoctor = doctorNames[0] || '';
  const sigUrl = primaryDoctor
    ? getSignatureByName(primaryDoctor, 'doctor')
    : '';
  const sigImgUrl = sigUrl ? toAbsoluteUrl(sigUrl) : '';
  const sigInnerHtml = sigImgUrl
    ? `<img src="${sigImgUrl}" alt="${escapeHtml(
        primaryDoctor,
      )}签名" style="height:38px;width:auto;object-fit:contain;background:transparent;vertical-align:bottom;" />`
    : primaryDoctor
      ? `<span style="font-family:&quot;KaiTi&quot;,&quot;STKaiti&quot;,&quot;楷体&quot;,serif;font-size:22px;color:#000;line-height:1;vertical-align:bottom;">${escapeHtml(
          primaryDoctor,
        )}</span>`
      : '';

  const sealHtml = showSeal
    ? `<img src="${sealUrl}" alt="医院公章" class="a4op-seal" />`
    : '';

  // 诊断
  const diagnosisText = buildDiagnosisHtml(record);
  const diagnosisHtml = `
    <div class="a4op-section a4op-diagnosis-section">
      <div class="a4op-section-title">诊\u3000断：</div>
      <div class="a4op-diagnosis-content" style="white-space:pre-wrap;">${diagnosisText}</div>
    </div>`;

  // 治疗意见 + Rx
  const planText = formatTreatmentPlanDisplay((record.treatmentPlan || []) as unknown as Parameters<typeof formatTreatmentPlanDisplay>[0]);
  const rxHtml = buildRxHtml(planText);

  // 从治疗计划中提取治疗计划 / 手术 / 心理测评各项
  const treatmentPlanItems = record.treatmentPlan || [];
  const assessmentItem = treatmentPlanItems.find(
    (t) => t.key === 'psychological-assessment',
  );
  const generalItems = treatmentPlanItems.filter(
    (t) => t.key !== 'psychological-assessment' && t.type !== 'surgery',
  );
  const surgeryItems = treatmentPlanItems.filter((t) => t.type === 'surgery');

  const treatmentPlanDisplay = generalItems.length > 0
    ? generalItems.map((t) => t.name).join('、')
    : '';
  const surgeryDisplay = surgeryItems.length > 0
    ? surgeryItems
        .map((s) => {
          const detailParts: string[] = [];
          if (s.surgeryDate) detailParts.push(s.surgeryDate);
          if (s.anesthesia) detailParts.push(s.anesthesia);
          if (s.surgeon) detailParts.push(`术者：${s.surgeon}`);
          return detailParts.length > 0
            ? `${s.name}（${detailParts.join('，')}）`
            : s.name;
        })
        .join('、')
    : '';
  const assessmentDisplay = assessmentItem?.name || '';

  // 治疗意见健康建议（非药物治疗 + 健康教育，编号 1/2/3/4）
  const adviceItems: string[] = [];
  if (record.nonDrugTreatment) adviceItems.push(record.nonDrugTreatment);
  if (record.healthEducation) adviceItems.push(record.healthEducation);
  // 从 treatmentPlan 中非药物/非手术/非测评的也并入建议
  const otherAdvice = treatmentPlanItems.filter(
    (t) =>
      t.key !== 'psychological-assessment' &&
      t.type !== 'surgery' &&
      t.key !== 'medication' &&
      t.name &&
      t.name !== '药物治疗',
  );
  for (const a of otherAdvice) {
    if (!adviceItems.includes(a.name)) adviceItems.push(a.name);
  }
  const adviceNumbered = adviceItems.length > 0
    ? adviceItems.map((item, idx) => `${idx + 1}. ${item}`).join('\n')
    : '';

  const treatmentSectionHtml = `
    <div class="a4op-section">
      <div class="a4op-section-title">诊\u3000疗\u3000意\u3000见：</div>
      <div class="a4op-treatment-content">
        ${treatmentPlanDisplay ? `<div class="a4op-treat-line">治疗计划：${escapeHtml(treatmentPlanDisplay)}</div>` : ''}
        ${surgeryDisplay ? `<div class="a4op-treat-line">手术：${escapeHtml(surgeryDisplay)}</div>` : ''}
        ${assessmentDisplay ? `
          <div class="a4op-treat-line">心理测评：${escapeHtml(assessmentDisplay)}</div>
          <div class="a4op-qr-block">
            <div class="a4op-qr-top">待测评</div>
            <div class="a4op-qr-img">（二维码位置）</div>
            <div class="a4op-qr-bottom">扫码完成全部测评</div>
          </div>
        ` : ''}
        ${adviceNumbered ? `<div class="a4op-advice-list" style="white-space:pre-wrap;">${escapeHtml(adviceNumbered)}</div>` : ''}
      </div>
    </div>
    ${rxHtml}`;

  // 体格检查文本
  const physicalExamText = physicalExamToText(record);
  const auxExamText = buildAuxExamText(record);

  const printScript = showPrintScript
    ? `<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>`
    : '';

  // 页码脚本：按 A4 内容区分页，注入 "第 N 页 / 共 M 页"
  // 内容区高度 = 297mm - 2*20mm = 257mm ≈ 971px
  const pageNumberScriptHtml = `<script>
(function () {
  function buildPageNumbers() {
    try {
      var PAGE_CONTENT_HEIGHT = 971;
      var body = document.body;
      if (!body || body.querySelector('.a4op-page-number')) return;
      var contentHeight = body.scrollHeight || 0;
      var pages = Math.max(1, Math.ceil(contentHeight / PAGE_CONTENT_HEIGHT));
      for (var i = 0; i < pages; i++) {
        var el = document.createElement('div');
        el.className = 'a4op-page-number';
        el.style.top = ((i + 1) * PAGE_CONTENT_HEIGHT - 16) + 'px';
        el.textContent = '\u7b2c ' + (i + 1) + ' \u9875 / \u5171 ' + pages + ' \u9875';
        body.appendChild(el);
      }
    } catch (e) {
      /* 页码注入失败不影响打印 */
    }
  }
  if (document.readyState === 'complete') {
    setTimeout(buildPageNumbers, 0);
  } else {
    window.addEventListener('load', function () { setTimeout(buildPageNumbers, 0); });
  }
})();
<\/script>`;

  // 英文院名等宽脚本：测量中文宽度，英文先用 letter-spacing 补足（上限 0.12em），
  // 不够再用 scaleX 横向拉伸/压缩。两端严格对齐，误差 ±2px 内。
  const enMatchScript = `<script>
(function() {
  function matchEnWidth() {
    var cn = document.querySelector('.a4op-hospital-cn');
    var en = document.querySelector('.a4op-hospital-en');
    if (!cn || !en) return;
    var targetW = cn.getBoundingClientRect().width;
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    var enW = en.getBoundingClientRect().width;
    var text = en.textContent || '';
    var gaps = text.length - 1;
    var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 12;
    var maxLsEm = 0.12;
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
          en.style.transformOrigin = 'center top';
        }
      } else if (diff < 0) {
        var scale2 = targetW / enW;
        en.style.transform = 'scaleX(' + scale2.toFixed(4) + ')';
        en.style.transformOrigin = 'center top';
      }
    }
  }
  function adjustAll() {
    try { matchEnWidth(); } catch (e) { /* 测量失败不影响打印 */ }
  }
  if (document.readyState === 'complete') {
    setTimeout(adjustAll, 10);
  } else {
    window.addEventListener('load', function () { setTimeout(adjustAll, 10); });
  }
  // 字体加载后再校正一次
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(adjustAll, 10); });
  }
  window.addEventListener('resize', adjustAll);
})();
<\/script>`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>门（急）诊病历</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    margin: 0;
    padding: 0;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 15px;
    line-height: 2;
    color: #000;
  }

  /* ===== A4 纸张 ===== */
  .a4-paper {
    width: 210mm;
    min-height: 297mm;
    padding: 20mm;
    margin: 0 auto;
    background: #ffffff;
    box-sizing: border-box;
    page-break-after: always;
    break-after: page;
    position: relative;
  }
  .a4-paper:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  @media screen {
    .a4-paper {
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1), 0 4px 24px rgba(0, 0, 0, 0.06);
    }
  }

  /* ===== 页眉 ===== */
  .a4op-header {
    position: relative;
    margin-bottom: 8px;
    text-align: center;
  }
  .a4op-header-inner {
    display: inline-flex;
    align-items: flex-start;
    justify-content: center;
    gap: 10px;
  }
  .a4op-emblem {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    display: block;
    background: transparent;
    margin-top: -2px;
  }
  .a4op-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    flex-shrink: 0;
  }
  .a4op-hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 36px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.35em;
    line-height: 1.2;
    white-space: nowrap;
    display: block;
    transform-origin: center top;
  }
  .a4op-hospital-en {
    font-family: "Times New Roman", Times, serif;
    font-size: 12px;
    font-weight: normal;
    color: #000;
    letter-spacing: 0;
    line-height: 1.2;
    margin-top: 2px;
    white-space: nowrap;
    display: block;
    transform-origin: center top;
    text-align: left;
  }

  /* ===== 标题 ===== */
  .a4op-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 26px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.3em;
    text-align: center;
    line-height: 1.4;
    margin-top: 10px;
    margin-bottom: 6px;
  }
  .a4op-title-divider {
    border-bottom: 1px solid #000;
    margin-bottom: 2px;
  }

  /* ===== 患者信息区（5 行，只有 4 条横线） ===== */
  .a4op-patient-info {
    margin-bottom: 12px;
  }
  .a4op-info-line {
    /* 横线类，独立于行内容 */
    border-bottom: 1px solid #000;
    padding-top: 2px;
    padding-bottom: 2px;
  }
  .a4op-info-row {
    display: flex;
    align-items: baseline;
    flex-wrap: nowrap;
    gap: 4px;
    padding-top: 2px;
    padding-bottom: 2px;
  }
  .a4op-info-field {
    display: flex;
    align-items: baseline;
    flex: 1;
    min-width: 0;
  }
  .a4op-info-field + .a4op-info-field {
    /* 无竖线分隔 */
  }
  .a4op-info-label {
    display: inline-block;
    flex-shrink: 0;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-weight: bold;
    font-size: 15px;
    color: #000;
    white-space: nowrap;
    margin-right: 2px;
    line-height: 2;
  }
  .a4op-info-value {
    flex: 1;
    min-width: 0;
    text-align: left;
    font-size: 15px;
    color: #000;
    word-break: normal;
    overflow-wrap: normal;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    line-height: 2;
  }
  /* 登记号：一整串完整显示，不折行 */
  .a4op-info-value.a4op-info-value-recordno {
    white-space: nowrap;
    flex-shrink: 0;
    font-family: "SimSun", "宋体", serif;
    font-size: 15px;
    overflow: visible;
    text-overflow: clip;
    letter-spacing: 0;
    flex: 0 0 auto;
  }
  /* 住址：通栏 */
  .a4op-info-field.a4op-info-field-full { flex: 1 1 100%; }
  .a4op-info-value.a4op-info-value-address { text-align: left; }
  /* 第5行：就诊科室（左） + 就诊日期（右） */
  .a4op-info-row.a4op-info-row-dept-date .a4op-info-field:first-child { flex: 2; }
  .a4op-info-row.a4op-info-row-dept-date .a4op-info-field:last-child {
    flex: 0 0 auto;
    justify-content: flex-end;
  }
  .a4op-info-row.a4op-info-row-dept-date .a4op-info-field:last-child .a4op-info-value {
    text-align: right;
    flex: 0 1 auto;
    white-space: nowrap;
  }

  /* ===== 正文 ===== */
  .a4op-body {
    font-size: 15px;
    line-height: 2;
    color: #000;
    text-align: left;
  }
  .a4op-section {
    margin-bottom: 2px;
    text-align: left;
  }
  /* 小节标题（黑体加粗） */
  .a4op-section-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-weight: bold;
    font-size: 15px;
    color: #000;
    display: block;
    line-height: 2;
  }
  /* 主诉：标签 + 内容同一行 */
  .a4op-section.a4op-chief-complaint .a4op-section-title {
    display: inline;
    margin-right: 0;
  }
  .a4op-section.a4op-chief-complaint .a4op-section-content {
    display: inline;
  }
  .a4op-section-content {
    display: block;
    font-size: 15px;
    color: #000;
    line-height: 2;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: normal;
  }
  /* 现病史/既往史等：内容首行缩进 2 字符 */
  .a4op-section.a4op-indent-section .a4op-section-content {
    text-indent: 2em;
  }

  /* 体格检查：多级缩进已在文本中用全角空格实现 */
  .a4op-section.a4op-physical-section .a4op-section-content {
    white-space: pre-wrap;
  }

  /* 辅助检查：每项 2em 缩进，已在文本中用全角空格实现 */
  .a4op-section.a4op-aux-section .a4op-section-content {
    white-space: pre-wrap;
  }

  /* 诊断：编号 + 悬挂缩进 */
  .a4op-diagnosis-section .a4op-diagnosis-content {
    padding-left: 2em;
    text-indent: -2em;
    white-space: normal;
    line-height: 2;
  }

  /* 诊疗意见 */
  .a4op-treatment-content {
    line-height: 2;
  }
  .a4op-treat-line {
    text-indent: 2em;
    line-height: 2;
  }
  .a4op-qr-block {
    text-align: center;
    margin: 8px 0;
  }
  .a4op-qr-top {
    font-size: 14px;
    color: #000;
    margin-bottom: 4px;
  }
  .a4op-qr-img {
    width: 80px;
    height: 80px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #ccc;
    font-size: 12px;
    color: #999;
  }
  .a4op-qr-bottom {
    font-size: 13px;
    color: #000;
    margin-top: 4px;
  }
  .a4op-advice-list {
    padding-left: 2em;
    text-indent: -2em;
    white-space: pre-wrap;
    line-height: 2;
  }

  /* Rx 处方区 */
  .a4op-rx-section {
    margin-top: 6px;
    margin-bottom: 4px;
  }
  .a4op-rx-label {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-weight: bold;
    font-size: 15px;
    color: #000;
    display: block;
    margin-bottom: 2px;
    line-height: 2;
  }
  .a4op-rx-item {
    padding-left: 2em;
    font-size: 15px;
    line-height: 2;
    color: #000;
    word-break: normal;
  }
  .a4op-rx-usage {
    padding-left: 4em;
    font-size: 15px;
    line-height: 2;
    color: #000;
  }

  /* ===== 签名区（右下角） ===== */
  .a4op-signature-wrap {
    position: relative;
    margin-top: 30px;
    width: 100%;
    display: flex;
    justify-content: flex-end;
    page-break-inside: avoid;
    break-inside: avoid;
    clear: both;
  }
  .a4op-signature-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    position: relative;
    z-index: 1;
  }
  .a4op-signature-line {
    width: 200px;
    border-bottom: 1px solid #000;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    height: 48px;
    padding-bottom: 1px;
  }
  .a4op-signature-line img,
  .a4op-signature-line span {
    /* 签名坐落在线上不压线 */
    margin-bottom: -1px;
  }
  .a4op-signature-date {
    font-size: 14px;
    color: #000;
    margin-top: 4px;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    white-space: nowrap;
    align-self: flex-end;
  }
  .a4op-seal {
    position: absolute;
    right: 0;
    top: -30px;
    width: 100px;
    height: 100px;
    opacity: 0.85;
    pointer-events: none;
    object-fit: contain;
    z-index: 0;
  }

  /* ===== 页脚页码 ===== */
  .a4op-page-number {
    position: absolute;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 10px;
    color: #999;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    pointer-events: none;
  }

  /* 分页保护 */
  .a4op-section,
  .a4op-rx-section,
  .a4op-signature-wrap {
    page-break-inside: avoid;
    break-inside: avoid;
  }
</style></head><body>
  <div class="a4-paper">
    <!-- ===== 页眉（内联，不使用 buildPrintHeaderHtml） ===== -->
    <div class="a4op-header">
      <div class="a4op-header-inner">
        <img class="a4op-emblem" src="${emblemUrl}" alt="院徽" />
        <div class="a4op-hospital-block">
          <div class="a4op-hospital-cn">${escapeHtml(hospitalName)}</div>
          <div class="a4op-hospital-en">${escapeHtml(hospitalEnName)}</div>
        </div>
      </div>
    </div>

    <!-- ===== 标题 ===== -->
    <div class="a4op-title">门（急）诊病历</div>
    <div class="a4op-title-divider"></div>

    <!-- ===== 患者信息（5行，只有4条横线） ===== -->
    <div class="a4op-patient-info">
      <!-- 第1行：姓名/年龄/性别/登记号（下方有横线） -->
      <div class="a4op-info-line">
        <div class="a4op-info-row">
          <div class="a4op-info-field">
            <span class="a4op-info-label">姓名：</span>
            <span class="a4op-info-value">${
              escapeHtml(record.patientName) || '\u3000'
            }</span>
          </div>
          <div class="a4op-info-field">
            <span class="a4op-info-label">年龄：</span>
            <span class="a4op-info-value">${
              record.age ? escapeHtml(record.age) + '岁' : '\u3000'
            }</span>
          </div>
          <div class="a4op-info-field">
            <span class="a4op-info-label">性别：</span>
            <span class="a4op-info-value">${
              escapeHtml(record.gender) || '\u3000'
            }</span>
          </div>
          <div class="a4op-info-field" style="flex: 0 0 auto;">
            <span class="a4op-info-label">登记号：</span>
            <span class="a4op-info-value a4op-info-value-recordno">${
              escapeHtml(record.recordNo) || '\u3000'
            }</span>
          </div>
        </div>
      </div>

      <!-- 第2行：就诊方式/查体合作度/职业（无横线） -->
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">就诊方式：</span>
          <span class="a4op-info-value">${
            escapeHtml(record.visitMethod) || '门诊'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">查体合作度：</span>
          <span class="a4op-info-value">${
            escapeHtml(record.cooperation) || '合作'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">职业：</span>
          <span class="a4op-info-value">${
            escapeHtml(record.occupation) || '\u3000'
          }</span>
        </div>
      </div>

      <!-- 第3行：民族/籍贯（无横线，标签用全角空格对齐） -->
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">民\u3000族：</span>
          <span class="a4op-info-value">${
            escapeHtml(record.ethnicity) || '汉族'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">籍\u3000贯：</span>
          <span class="a4op-info-value">${
            escapeHtml(record.nativePlace) || '\u3000'
          }</span>
        </div>
      </div>

      <!-- 第4行：住址（通栏，下方有横线） -->
      <div class="a4op-info-line">
        <div class="a4op-info-row">
          <div class="a4op-info-field a4op-info-field-full">
            <span class="a4op-info-label">住址：</span>
            <span class="a4op-info-value a4op-info-value-address">${
              escapeHtml(record.address) || '\u3000'
            }</span>
          </div>
        </div>
      </div>

      <!-- 第5行：就诊科室/就诊日期（下方有横线） -->
      <div class="a4op-info-line">
        <div class="a4op-info-row a4op-info-row-dept-date">
          <div class="a4op-info-field">
            <span class="a4op-info-label">就诊科室：</span>
            <span class="a4op-info-value">${
              escapeHtml(deptName) || '\u3000'
            }</span>
          </div>
          <div class="a4op-info-field">
            <span class="a4op-info-label">就诊日期：</span>
            <span class="a4op-info-value" style="white-space:nowrap;">${escapeHtml(visitDateStr)}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 正文 ===== -->
    <div class="a4op-body">
      <!-- 主诉：标签 + 内容同一行 -->
      <div class="a4op-section a4op-chief-complaint">
        <div class="a4op-section-title">主\u3000诉：</div>
        <div class="a4op-section-content">${
          escapeHtml(record.chiefComplaint) || '\u3000'
        }</div>
      </div>

      <!-- 现病史：标题独占一行，内容首行缩进 -->
      <div class="a4op-section a4op-indent-section">
        <div class="a4op-section-title">现病史：</div>
        <div class="a4op-section-content">${
          escapeHtml(record.presentIllness) || '\u3000'
        }</div>
      </div>

      <!-- 既往史 -->
      <div class="a4op-section a4op-indent-section">
        <div class="a4op-section-title">既\u3000往\u3000史：</div>
        <div class="a4op-section-content">${
          escapeHtml(record.pastHistory) || '\u3000'
        }</div>
      </div>

      <!-- 个人史 -->
      <div class="a4op-section a4op-indent-section">
        <div class="a4op-section-title">个\u3000人\u3000史：</div>
        <div class="a4op-section-content">${
          escapeHtml(record.personalHistory) || '\u3000'
        }</div>
      </div>

      <!-- 家族史 -->
      <div class="a4op-section a4op-indent-section">
        <div class="a4op-section-title">家\u3000族\u3000史：</div>
        <div class="a4op-section-content">${
          escapeHtml(record.familyHistory) || '\u3000'
        }</div>
      </div>

      <!-- 体格检查 -->
      <div class="a4op-section a4op-physical-section">
        <div class="a4op-section-title">体格检查：</div>
        <div class="a4op-section-content">${
          escapeHtml(physicalExamText) || '\u3000'
        }</div>
      </div>

      <!-- 辅助检查结果 -->
      <div class="a4op-section a4op-aux-section">
        <div class="a4op-section-title">辅助检查结果：</div>
        <div class="a4op-section-content">${
          escapeHtml(auxExamText) || '\u3000'
        }</div>
      </div>

      <!-- 诊断 -->
      ${diagnosisHtml}

      <!-- 诊疗意见 + Rx -->
      ${treatmentSectionHtml}
    </div>

    <!-- ===== 签名区（右下角） ===== -->
    <div class="a4op-signature-wrap">
      ${sealHtml}
      <div class="a4op-signature-block">
        <div class="a4op-signature-line">
          ${sigInnerHtml}
        </div>
        <div class="a4op-signature-date">${escapeHtml(dateTimeStr)}</div>
      </div>
    </div>
  </div>
  ${enMatchScript}
  ${pageNumberScriptHtml}
  ${printScript}
</body></html>`;
}

export default buildLekeOutpatientHtml;
