/**
 * LEKE 门诊病历 A4 HTML 生成器
 *
 * 生成「门（急）诊病历」版式，供打印、导出图片、导出 PDF 共用。
 * 是门诊病历的唯一真实来源。
 *
 * 版式规范：
 *   - A4 纵向，四边 20mm 内边距
 *   - 正文字号 15px、行高 2.0
 *   - 字体：中文 SimSun/宋体，标题 SimHei/黑体
 *   - 全纸横线：标题下 1 条 + 患者信息区每行上下各 1 条
 */

import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { getClinicDepartmentDisplay } from '@client/src/utils/clinic-dept-display';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { formatTreatmentPlanDisplay } from '@client/src/data/clinic';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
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
 * 将 ClinicRecord 的体格检查对象转为文本描述
 * 按规范：一般状况 + 精神检查（意识/定向力/感知觉/思维/情感/认知功能/意志行为/补充说明）
 */
function physicalExamToText(record: ClinicRecord): string {
  const exam = record.physicalExam;
  if (!exam) return '';
  const parts: string[] = [];
  if (exam.general) parts.push(`一般状况：${exam.general}`);

  const mentalParts: string[] = [];
  if (exam.consciousness?.length)
    mentalParts.push(
      `意识：${exam.consciousness.join('、')}${
        exam.consciousnessNotes ? `（${exam.consciousnessNotes}）` : ''
      }`,
    );
  if (exam.orientation?.length)
    mentalParts.push(
      `定向力：${exam.orientation.join('、')}${
        exam.orientationNotes ? `（${exam.orientationNotes}）` : ''
      }`,
    );
  if (exam.perception?.length)
    mentalParts.push(
      `感知觉：${exam.perception.join('、')}${
        exam.perceptionNotes ? `（${exam.perceptionNotes}）` : ''
      }`,
    );
  if (exam.thinking?.length)
    mentalParts.push(
      `思维：${exam.thinking.join('、')}${
        exam.thinkingNotes ? `（${exam.thinkingNotes}）` : ''
      }`,
    );
  if (exam.emotion?.length)
    mentalParts.push(
      `情感：${exam.emotion.join('、')}${
        exam.emotionNotes ? `（${exam.emotionNotes}）` : ''
      }`,
    );
  if (exam.cognition?.length)
    mentalParts.push(
      `认知功能：${exam.cognition.join('、')}${
        exam.cognitionNotes ? `（${exam.cognitionNotes}）` : ''
      }`,
    );
  if (exam.behavior?.length)
    mentalParts.push(
      `意志行为：${exam.behavior.join('、')}${
        exam.behaviorNotes ? `（${exam.behaviorNotes}）` : ''
      }`,
    );
  if (exam.notes) mentalParts.push(`补充说明：${exam.notes}`);

  if (mentalParts.length > 0) {
    parts.push(`精神检查：${mentalParts.join('；')}`);
  }

  return parts.join('；');
}

/**
 * 合并辅助检查文本 + 量表标记
 * 每项按「【待查】+ 检查名」格式
 */
function buildAuxExamText(record: ClinicRecord): string {
  let content = record.auxiliaryExam || '';
  if (record.auxiliaryExamScales && record.auxiliaryExamScales.length > 0) {
    const scalesText = record.auxiliaryExamScales
      .map((s: string) => `【待查】${s}`)
      .join('、');
    if (content) content = content + '\n' + scalesText;
    else content = scalesText;
  }
  return content;
}

/**
 * 诊断转显示文本（带序号，长诊断悬挂缩进）
 */
function buildDiagnosisHtml(record: ClinicRecord): string {
  const diagnoses = record.diagnoses || [];
  if (diagnoses.length === 0) return '\u3000'; // 全角空格占位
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
 * 序号 + 药名【厂家】【规格】【剂型】×数量，换行「用法：…」缩进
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

  const dateStr =
    record.visitDate || new Date().toLocaleDateString('zh-CN');
  const dateTimeStr = new Date()
    .toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(/\//g, '-');

  const deptName = getClinicDepartmentDisplay(
    record.department,
    record.departments,
  );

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
      )}签名" style="height:38px;width:auto;object-fit:contain;background:transparent;" />`
    : primaryDoctor
      ? `<span style="font-family:&quot;KaiTi&quot;,&quot;STKaiti&quot;,&quot;楷体&quot;,serif;font-size:18px;color:#000;line-height:1;">${escapeHtml(
          primaryDoctor,
        )}</span>`
      : '';

  const sealHtml = showSeal
    ? `<img src="${sealUrl}" alt="医院公章" class="a4op-seal" />`
    : '';

  // 诊断
  const diagnosisText = buildDiagnosisHtml(record);
  const diagnosisHtml = `
    <div class="a4op-section a4op-section-diagnosis">
      <div class="a4op-section-label">诊\u3000断</div>
      <div class="a4op-section-content" style="white-space:pre-wrap;">${diagnosisText}</div>
    </div>`;

  // 治疗意见 + Rx
  const planText = formatTreatmentPlanDisplay((record.treatmentPlan || []) as unknown as Parameters<typeof formatTreatmentPlanDisplay>[0]);
  const rxHtml = buildRxHtml(planText);
  const treatmentSection = planText
    ? `
    <div class="a4op-section">
      <div class="a4op-section-label">诊\u3000疗\u3000意\u3000见</div>
      <div class="a4op-section-content">治疗计划详见下方处方</div>
    </div>
    ${rxHtml}`
    : '';

  // 体格检查文本
  const physicalExamText = physicalExamToText(record);
  const auxExamText = buildAuxExamText(record);

  // 正文 inline section 辅助函数（标签 + 内容同一行）
  const renderSection = (label: string, content: string) => {
    if (!content) return '';
    return `
    <div class="a4op-section">
      <div class="a4op-section-label">${label}</div>
      <div class="a4op-section-content">${escapeHtml(content)}</div>
    </div>`;
  };

  // 主诉始终显示（即使空也占位）
  const chiefComplaintHtml = `
    <div class="a4op-section">
      <div class="a4op-section-label">主\u3000诉</div>
      <div class="a4op-section-content">${
        escapeHtml(record.chiefComplaint) || '\u3000'
      }</div>
    </div>`;

  // 页眉 HTML（走 print-header 统一实现）
  const headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: '门诊病历记录',
    titleEn: '',
    emblemSize: 42,
    showDivider: true,
    dividerWidth: '1px',
    titleLetterSpacing: '0.3em',
  });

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

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>门诊病历记录</title>
<style>
  ${PRINT_HEADER_CSS}

  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    margin: 0;
    padding: 0;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 15px;
    line-height: 2;
    color: #000;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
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

  /* ===== 患者信息区（五行表格，每行上下各 1 条横线，行内字段竖线分隔） ===== */
  .a4op-patient-info {
    margin-bottom: 12px;
    border-top: 1px solid #000;
  }
  .a4op-info-row {
    display: flex;
    align-items: stretch;
    border-bottom: 1px solid #000;
  }
  .a4op-info-field {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    padding: 2px 0;
  }
  .a4op-info-field + .a4op-info-field {
    border-left: 1px solid #000;
    padding-left: 6px;
    margin-left: 6px;
  }
  .a4op-info-label {
    display: inline-block;
    flex-shrink: 0;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-weight: bold;
    font-size: 14px;
    color: #000;
    white-space: nowrap;
    margin-right: 4px;
  }
  .a4op-info-value {
    flex: 1;
    min-width: 0;
    text-align: left;
    font-size: 14px;
    color: #000;
    word-break: normal;
    overflow-wrap: normal;
    font-family: "SimSun", "宋体", "Songti SC", serif;
  }
  /* 登记号：一整串完整显示，不拆行 */
  .a4op-info-value.a4op-info-value-recordno {
    white-space: nowrap;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
    font-family: Consolas, "Courier New", monospace;
    font-size: 13px;
    overflow: visible;
    text-overflow: clip;
    letter-spacing: 0;
  }
  /* 就诊科室：整词换行 */
  .a4op-info-value.a4op-info-value-dept {
    word-break: normal;
    overflow-wrap: normal;
    white-space: normal;
    line-height: 1.4;
    font-size: 14px;
    text-align: left;
  }
  /* 住址：通栏 */
  .a4op-info-field.a4op-info-field-full { flex: 1 1 100%; }
  .a4op-info-value.a4op-info-value-address { text-align: left; }
  /* 第5行：就诊科室（左） + 就诊日期（右） */
  .a4op-info-row.a4op-info-row-dept-date .a4op-info-field:first-child { flex: 2; }
  .a4op-info-row.a4op-info-row-dept-date .a4op-info-field:last-child { flex: 1; justify-content: flex-end; }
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
  .a4op-section-label {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-weight: bold;
    font-size: 15px;
    color: #000;
    display: inline;
    margin-right: 4px;
  }
  .a4op-section-content {
    display: inline;
    font-size: 15px;
    color: #000;
    line-height: 2;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: normal;
  }

  /* 诊断：悬挂缩进（长诊断第二行起缩进对齐） */
  .a4op-section.a4op-section-diagnosis .a4op-section-label {
    display: block;
    margin-right: 0;
  }
  .a4op-section.a4op-section-diagnosis .a4op-section-content {
    display: block;
    padding-left: 1.5em;
    text-indent: -1.5em;
    white-space: normal;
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
    align-items: center;
    position: relative;
    z-index: 1;
  }
  .a4op-signature-line {
    width: 220px;
    border-bottom: 1px solid #000;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    height: 50px;
    padding-bottom: 2px;
  }
  .a4op-signature-date {
    font-size: 14px;
    color: #000;
    margin-top: 4px;
    font-family: "SimSun", "宋体", "Songti SC", serif;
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
  .consent-sign-line {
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
</style></head><body>
  <div class="a4-paper">
    <!-- ===== 页眉（统一构建） ===== -->
    ${headerHtml}

    <!-- ===== 患者信息 ===== -->
    <div class="a4op-patient-info">
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">姓\u3000\u3000名</span>
          <span class="a4op-info-value">${
            escapeHtml(record.patientName) || '\u3000'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">性\u3000\u3000别</span>
          <span class="a4op-info-value">${
            escapeHtml(record.gender) || '\u3000'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">年\u3000\u3000龄</span>
          <span class="a4op-info-value">${
            record.age ? escapeHtml(record.age) + '岁' : '\u3000'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">登\u3000记\u3000号</span>
          <span class="a4op-info-value a4op-info-value-recordno">${
            escapeHtml(record.recordNo) || '\u3000'
          }</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">就\u3000诊\u3000方\u3000式</span>
          <span class="a4op-info-value">${
            escapeHtml(record.visitMethod) || '门诊'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">查\u3000体\u3000合\u3000作\u3000度</span>
          <span class="a4op-info-value">${
            escapeHtml(record.cooperation) || '合作'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">职\u3000\u3000业</span>
          <span class="a4op-info-value">${
            escapeHtml(record.occupation) || '\u3000'
          }</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">民\u3000\u3000族</span>
          <span class="a4op-info-value">${
            escapeHtml(record.ethnicity) || '汉族'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">籍\u3000\u3000贯</span>
          <span class="a4op-info-value">${
            escapeHtml(record.nativePlace) || '\u3000'
          }</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field a4op-info-field-full">
          <span class="a4op-info-label">住\u3000\u3000址</span>
          <span class="a4op-info-value a4op-info-value-address">${
            escapeHtml(record.address) || '\u3000'
          }</span>
        </div>
      </div>
      <div class="a4op-info-row a4op-info-row-dept-date">
        <div class="a4op-info-field">
          <span class="a4op-info-label">就\u3000诊\u3000科\u3000室</span>
          <span class="a4op-info-value a4op-info-value-dept">${
            escapeHtml(deptName) || '\u3000'
          }</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">就\u3000诊\u3000日\u3000期</span>
          <span class="a4op-info-value">${escapeHtml(dateStr)}</span>
        </div>
      </div>
    </div>

    <!-- ===== 正文 ===== -->
    <div class="a4op-body">
      ${chiefComplaintHtml}
      ${renderSection('现\u3000病\u3000史', record.presentIllness)}
      ${renderSection('既\u3000往\u3000史', record.pastHistory)}
      ${renderSection('个\u3000人\u3000史', record.personalHistory)}
      ${renderSection('家\u3000族\u3000史', record.familyHistory)}
      ${renderSection('体\u3000格\u3000检\u3000查', physicalExamText)}
      ${renderSection('辅\u3000助\u3000检\u3000查', auxExamText)}
      ${diagnosisHtml}
      ${treatmentSection}
    </div>

    <!-- ===== 签名区 ===== -->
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
  ${pageNumberScriptHtml}
  ${printScript}
</body></html>`;
}

export default buildLekeOutpatientHtml;
