/**
 * LEKE 门诊病历 A4 HTML 生成器
 *
 * 生成与 LekeOutpatientRecordA4 组件完全一致的「门（急）诊病历」版式，
 * 供打印、导出图片、页内预览三处共用。
 *
 * 版式规范（仿旧模板 1:1）：
 *   - 四边 20mm 页边距
 *   - 院徽 42px、中文院名 30px 粗体、英文小字等长居中
 *   - 「门（急）诊病历」24px 字距 0.3em 居中，下通栏横线
 *   - 患者信息五行表格、全有横线
 *   - 正文标签全角空格对齐、无英文副标题
 *   - Rx 格式正确
 *   - 签名右下角
 */

import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { getClinicDepartmentDisplay } from '@client/src/utils/clinic-dept-display';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { formatTreatmentPlanDisplay } from '@client/src/data/clinic';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import type { ClinicRecord, DiagnosisItem } from '@client/src/data/clinic';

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
 */
function physicalExamToText(record: ClinicRecord): string {
  const exam = record.physicalExam;
  if (!exam) return '';
  const parts: string[] = [];
  if (exam.general) parts.push(`一般情况：${exam.general}`);
  if (exam.consciousness?.length)
    parts.push(`意识：${exam.consciousness.join('、')}${exam.consciousnessNotes ? `（${exam.consciousnessNotes}）` : ''}`);
  if (exam.orientation?.length)
    parts.push(`定向力：${exam.orientation.join('、')}${exam.orientationNotes ? `（${exam.orientationNotes}）` : ''}`);
  if (exam.perception?.length)
    parts.push(`感知觉：${exam.perception.join('、')}${exam.perceptionNotes ? `（${exam.perceptionNotes}）` : ''}`);
  if (exam.thinking?.length)
    parts.push(`思维：${exam.thinking.join('、')}${exam.thinkingNotes ? `（${exam.thinkingNotes}）` : ''}`);
  if (exam.emotion?.length)
    parts.push(`情感：${exam.emotion.join('、')}${exam.emotionNotes ? `（${exam.emotionNotes}）` : ''}`);
  if (exam.cognition?.length)
    parts.push(`认知：${exam.cognition.join('、')}${exam.cognitionNotes ? `（${exam.cognitionNotes}）` : ''}`);
  if (exam.behavior?.length)
    parts.push(`行为：${exam.behavior.join('、')}${exam.behaviorNotes ? `（${exam.behaviorNotes}）` : ''}`);
  if (exam.notes) parts.push(`备注：${exam.notes}`);
  return parts.join('；');
}

/**
 * 合并辅助检查文本 + 量表标记
 */
function buildAuxExamText(record: ClinicRecord): string {
  let content = record.auxiliaryExam || '';
  if (record.auxiliaryExamScales && record.auxiliaryExamScales.length > 0) {
    const scalesText = '心理测评量表：' + record.auxiliaryExamScales.join('、');
    if (content) content = content + '\n' + scalesText;
    else content = scalesText;
  }
  return content;
}

/**
 * 诊断转显示文本（带序号）
 */
function buildDiagnosisHtml(record: ClinicRecord): string {
  const diagnoses = record.diagnoses || [];
  if (diagnoses.length === 0) return '\u3000'; // 全角空格占位
  const lines = diagnoses.map((d: DiagnosisItem, i: number) => {
    const name = d.displayName || getDiagnosisDisplayName(d.diseaseKey, d.customName) || d.diseaseKey;
    return `${i + 1}. ${escapeHtml(name)}`;
  });
  if (lines.length === 1) return lines[0].replace(/^\d+\.\s*/, '') || '\u3000';
  return lines.join('\n');
}

/**
 * Rx 处方区 HTML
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

  const dateStr = record.visitDate || new Date().toLocaleDateString('zh-CN');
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

  const deptName = getClinicDepartmentDisplay(record.department, record.departments);

  // 签名
  const doctorNames = (options.doctorName || record.doctorName || '')
    .split(/[,，、]/)
    .filter((n) => n && n !== '未设置');
  const signHtml =
    doctorNames.length > 0
      ? doctorNames
          .map((name) => {
            const sigUrl = getSignatureByName(name, 'doctor');
            const sigImgUrl = toAbsoluteUrl(sigUrl);
            const sigDisplay = sigImgUrl
              ? `<img src="${sigImgUrl}" alt="${escapeHtml(name)}签名" style="height:38px;width:auto;object-fit:contain;background:transparent;display:block;" />`
              : `<span style="font-family:cursive;font-style:italic;color:#666;font-size:20px;line-height:1;">${escapeHtml(name)}</span>`;
            return `
              <div style="display:inline-flex;flex-direction:column;align-items:center;margin-left:32px;">
                ${sigDisplay}
                <span style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtml(name)}</span>
              </div>`;
          })
          .join('')
      : '';

  const sealHtml = showSeal
    ? `<img src="${sealUrl}" alt="医院公章" class="a4op-seal" />`
    : '';

  // 诊断
  const diagnosisText = buildDiagnosisHtml(record);
  const diagnosisHtml = `
    <div class="a4op-section a4op-section-block a4op-section-diagnosis">
      <div class="a4op-section-label">诊\u3000\u3000断</div>
      <div class="a4op-section-content" style="white-space:pre-wrap;">${diagnosisText}</div>
    </div>`;

  // 治疗意见 + Rx
  const planText = formatTreatmentPlanDisplay(record.treatmentPlan || []);
  const rxHtml = buildRxHtml(planText);
  const treatmentSection = planText
    ? `
    <div class="a4op-section a4op-section-block">
      <div class="a4op-section-label">诊 疗 意 见</div>
    </div>
    ${rxHtml}`
    : '';

  // 体格检查文本
  const physicalExamText = physicalExamToText(record);
  const auxExamText = buildAuxExamText(record);

  // 正文 section 辅助函数
  const renderSection = (label: string, content: string, block = false) => {
    if (!content) return '';
    return `
    <div class="a4op-section ${block ? 'a4op-section-block' : ''}">
      <div class="a4op-section-label">${label}</div>
      <div class="a4op-section-content">${escapeHtml(content)}</div>
    </div>`;
  };

  // 主诉始终显示（即使空也占位）
  const chiefComplaintHtml = `
    <div class="a4op-section">
      <div class="a4op-section-label">主\u3000\u3000诉</div>
      <div class="a4op-section-content">${escapeHtml(record.chiefComplaint) || '\u3000'}</div>
    </div>`;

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
  .a4op-header { margin-bottom: 8px; }
  .a4op-header-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .a4op-emblem {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    object-fit: contain;
    flex-shrink: 0;
    display: block;
    background: transparent;
  }
  .a4op-hospital-block {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
  }
  .a4op-hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 30px;
    font-weight: bold;
    color: #000;
    line-height: 1.2;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .a4op-hospital-en {
    font-family: "Times New Roman", Times, "SimSun", serif;
    font-size: 10px;
    font-weight: normal;
    font-style: normal;
    color: #000;
    line-height: 1.2;
    margin-top: 2px;
    white-space: nowrap;
    flex-shrink: 0;
    letter-spacing: 0.12em;
    transform-origin: center top;
  }

  /* ===== 标题 ===== */
  .a4op-title-block { text-align: center; margin-top: 10px; margin-bottom: 0; }
  .a4op-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.3em;
    line-height: 1.3;
    text-indent: 0.3em;
  }
  .a4op-title-divider {
    border-bottom: 1px solid #000;
    margin-top: 6px;
    margin-bottom: 10px;
  }

  /* ===== 患者信息区 ===== */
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
  .a4op-info-value.a4op-info-value-dept {
    word-break: normal;
    overflow-wrap: normal;
    white-space: normal;
    line-height: 1.4;
    font-size: 14px;
    text-align: left;
  }
  .a4op-info-field.a4op-info-field-full { flex: 1 1 100%; }
  .a4op-info-value.a4op-info-value-address { text-align: left; }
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
  .a4op-section.a4op-section-block .a4op-section-label {
    display: block;
    margin-right: 0;
  }
  .a4op-section.a4op-section-block .a4op-section-content {
    display: block;
    text-indent: 2em;
  }
  .a4op-section.a4op-section-diagnosis .a4op-section-content {
    display: block;
    text-indent: 0;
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

  /* ===== 签名区 ===== */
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

  /* 分页保护 */
  .a4op-section,
  .a4op-rx-section,
  .a4op-signature-wrap {
    page-break-inside: avoid;
    break-inside: avoid;
  }
</style></head><body>
  <div class="a4-paper">
    <!-- ===== 页眉 ===== -->
    <div class="a4op-header">
      <div class="a4op-header-row">
        <img src="${emblemUrl}" alt="院徽" class="a4op-emblem" />
        <div class="a4op-hospital-block">
          <div class="a4op-hospital-cn">${escapeHtml(hospitalName)}</div>
          <div class="a4op-hospital-en">${escapeHtml(hospitalEnName)}</div>
        </div>
      </div>
      <div class="a4op-title-block">
        <div class="a4op-title">门（急）诊病历</div>
      </div>
      <div class="a4op-title-divider"></div>
    </div>

    <!-- ===== 患者信息 ===== -->
    <div class="a4op-patient-info">
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">姓名</span>
          <span class="a4op-info-value">${escapeHtml(record.patientName) || '\u3000'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">年龄</span>
          <span class="a4op-info-value">${record.age ? escapeHtml(record.age) + '岁' : '\u3000'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">性别</span>
          <span class="a4op-info-value">${escapeHtml(record.gender) || '\u3000'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">登记号</span>
          <span class="a4op-info-value a4op-info-value-recordno">${escapeHtml(record.recordNo) || '\u3000'}</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">就诊方式</span>
          <span class="a4op-info-value">${escapeHtml(record.visitMethod) || '门诊'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">查体合作度</span>
          <span class="a4op-info-value">${escapeHtml(record.cooperation) || '合作'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">职业</span>
          <span class="a4op-info-value">${escapeHtml(record.occupation) || '\u3000'}</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field">
          <span class="a4op-info-label">民族</span>
          <span class="a4op-info-value">${escapeHtml(record.ethnicity) || '汉族'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">籍贯</span>
          <span class="a4op-info-value">${escapeHtml(record.nativePlace) || '\u3000'}</span>
        </div>
      </div>
      <div class="a4op-info-row">
        <div class="a4op-info-field a4op-info-field-full">
          <span class="a4op-info-label">住址</span>
          <span class="a4op-info-value a4op-info-value-address">${escapeHtml(record.address) || '\u3000'}</span>
        </div>
      </div>
      <div class="a4op-info-row a4op-info-row-dept-date">
        <div class="a4op-info-field">
          <span class="a4op-info-label">就诊科室</span>
          <span class="a4op-info-value a4op-info-value-dept">${escapeHtml(deptName) || '\u3000'}</span>
        </div>
        <div class="a4op-info-field">
          <span class="a4op-info-label">就诊日期</span>
          <span class="a4op-info-value">${escapeHtml(dateStr)}</span>
        </div>
      </div>
    </div>

    <!-- ===== 正文 ===== -->
    <div class="a4op-body">
      ${chiefComplaintHtml}
      ${renderSection('现\u3000病\u3000史', record.presentIllness, true)}
      ${renderSection('既\u3000往\u3000史', record.pastHistory, true)}
      ${renderSection('个\u3000人\u3000史', record.personalHistory, true)}
      ${renderSection('家\u3000族\u3000史', record.familyHistory, true)}
      ${renderSection('体 格 检 查', physicalExamText, true)}
      ${renderSection('辅助检查结果', auxExamText, true)}
      ${diagnosisHtml}
      ${treatmentSection}
    </div>

    <!-- ===== 签名区 ===== -->
    <div class="a4op-signature-wrap">
      ${sealHtml}
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="font-size:14px;color:#000;font-family:&quot;SimHei&quot;, &quot;微软雅黑&quot;, &quot;黑体&quot;, sans-serif;font-weight:bold;">医师签名：</span>
          ${signHtml || '<span style="display:inline-block;width:120px;border-bottom:1px solid #000;"></span>'}
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="font-size:14px;color:#000;font-family:&quot;SimHei&quot;, &quot;微软雅黑&quot;, &quot;黑体&quot;, sans-serif;font-weight:bold;">日\u3000\u3000期：</span>
          <span style="font-size:14px;color:#000;">${escapeHtml(dateTimeStr)}</span>
        </div>
      </div>
    </div>
  </div>
  ${printScript}
</body></html>`;
}

export default buildLekeOutpatientHtml;
