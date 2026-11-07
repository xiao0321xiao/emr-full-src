import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { getClinicDepartmentDisplay } from '@client/src/utils/clinic-dept-display';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { medications } from '@client/src/data/medications';
import { GENERAL_MEDS_BY_KEY } from '@client/src/data/general-medications';
import { getDrugDisplayName as getDrugDisplayNameMap } from '@client/src/utils/drug-name-map';
import {
  getDiagnosisDisplay,
  getDiagnosisIcd10,
  formatPrescriptionDisplay,
  formatTreatmentPlanDisplay,
  type ClinicRecord,
  type DiagnosisItem,
  type PrescriptionItem,
} from '@client/src/data/clinic';

const HOSPITAL_NAME = HOSPITAL_CN_NAME;
const HOSPITAL_EN = HOSPITAL_EN_NAME;

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface BuildLekePrintHtmlOptions {
  hospitalName?: string;
  hospitalEnName?: string;
  showPrintScript?: boolean;
}

export function buildLekePrintHtml(
  record: ClinicRecord,
  options: BuildLekePrintHtmlOptions = {},
): string {
  const hName = options.hospitalName || HOSPITAL_NAME;
  const hEn = options.hospitalEnName || HOSPITAL_EN;
  const emblemUrl =
    typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

  const isPsychology =
    record.department === 'psychology' ||
    record.department === 'psychiatry' ||
    record.department === 'psychotherapy-clinic' ||
    (record.departments &&
      record.departments.some(
        (d: string) =>
          d === 'psychology' ||
          d === 'psychiatry' ||
          d === 'psychotherapy-clinic',
      ));
  const docTitle = isPsychology ? '心理咨询记录' : '门诊咨询记录';

  const deptName = getClinicDepartmentDisplay(
    record.department,
    record.departments,
  );

  const diagnosisHtml =
    record.diagnoses && record.diagnoses.length > 0
      ? record.diagnoses
          .map((d: DiagnosisItem, i: number) => {
            const name = getDiagnosisDisplay(d);
            const icd = getDiagnosisIcd10(d.diseaseKey);
            return `<div style="margin-bottom:4px;">${i + 1}. ${escapeHtml(name)}${icd ? ` <span style="color:#64748b;font-size:12px;">（${escapeHtml(icd)}）</span>` : ''}</div>`;
          })
          .join('')
      : '<div style="color:#94a3b8;">暂无</div>';

  const planText = formatTreatmentPlanDisplay(record.treatmentPlan || []);
  const planHtml = planText
    ? `<pre class="print-pre">${escapeHtml(planText)}</pre>`
    : '<div style="color:#94a3b8;">暂无</div>';

  const prescriptionHtml =
    record.prescriptions && record.prescriptions.length > 0
      ? `<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:8%;">序号</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:30%;">药品名称</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:15%;">规格</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:12%;">数量</th>
              <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:35%;">用法用量</th>
            </tr>
          </thead>
          <tbody>
            ${record.prescriptions
              .map((p: PrescriptionItem, i: number) => {
                const psychMed = medications[p.drugKey];
                const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
                const drugName = getDrugDisplayNameMap(
                  p.customName ||
                    psychMed?.genericName ||
                    genMed?.name ||
                    p.drugKey,
                );
                const spec = p.specLabel || '';
                const qty = p.quantity
                  ? `${p.quantity} ${p.dosageUnit || ''}`
                  : '';
                const usage = formatPrescriptionDisplay(p).usageLine;
                return `<tr>
                <td style="border:1px solid #cbd5e1;padding:6px 8px;">${i + 1}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 8px;">${escapeHtml(drugName)}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 8px;">${escapeHtml(spec)}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 8px;">${escapeHtml(qty)}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 8px;">${escapeHtml(usage)}</td>
              </tr>`;
              })
              .join('')}
          </tbody>
        </table>`
      : '<div style="color:#94a3b8;">暂无处方</div>';

  let auxExamContent = record.auxiliaryExam || '';
  if (
    record.auxiliaryExamScales &&
    record.auxiliaryExamScales.length > 0
  ) {
    const scalesText = record.auxiliaryExamScales.join('、');
    if (auxExamContent) {
      auxExamContent = auxExamContent + '\n心理测评量表：' + scalesText;
    } else {
      auxExamContent = '心理测评量表：' + scalesText;
    }
  }

  const doctorNames = (record.doctorName || '')
    .split(/[,，、]/)
    .filter((n: string) => n && n !== '未设置');
  const signHtml =
    doctorNames.length > 0
      ? doctorNames
          .map((name: string) => {
            const sigUrl = getSignatureByName(name, 'doctor');
            return `<div style="display:inline-flex;flex-direction:column;align-items:center;margin-left:32px;">
            <img src="${sigUrl}" alt="${escapeHtml(name)}签名" style="height:38px;width:auto;object-fit:contain;background:transparent;" />
            <span style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtml(name)}</span>
          </div>`;
          })
          .join('')
      : '';

  const visitDateStr =
    record.visitDate || new Date().toLocaleDateString('zh-CN');

  const printScript =
    options.showPrintScript === false
      ? ''
      : `<script>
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
<\/script>`;

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${docTitle}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 20mm; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 42px; height: 42px; max-width: 42px; max-height: 42px; object-fit: contain; flex-shrink: 0; }
  .print-hospital-block { display: flex; flex-direction: column; justify-content: center; }
  .print-hospital-name { font-size: 36px; font-weight: bold; color: #1a365d; line-height: 1.2; letter-spacing: 0.35em; font-family: "SimHei", "微软雅黑", "黑体", sans-serif; white-space: nowrap; }
  .print-hospital-en { font-size: 12px; color: #4a5568; letter-spacing: 0; margin-top: 2px; font-family: "Times New Roman", Times, 'SimSun', serif; white-space: nowrap; transform-origin: left center; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; flex-shrink: 0; margin-left: 16px; }
  .print-title { text-align: center; font-size: 26px; font-weight: bold; color: #1e293b; margin: 6px 0 24px 0; letter-spacing: 0.3em; font-family: "SimHei", "微软雅黑", "黑体", sans-serif; }
  .print-section { margin-bottom: 16px; }
  .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 6px; font-size: 15px; border-left: 3px solid #2b6cb0; padding-left: 8px; }
  .print-section-body { padding-left: 11px; font-size: 14px; line-height: 1.8; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 4px 0; }
  .print-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 16px; font-size: 13px; }
  .print-info-item { display: flex; }
  .print-info-label { color: #64748b; flex-shrink: 0; }
  .print-info-value { color: #1a202c; flex: 1; }
  .print-sign-area { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-date { text-align: right; font-size: 13px; color: #475569; margin-top: 8px; padding-right: 11px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
  table { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; }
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
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div class="print-hospital-block">
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(record.patientName || '')} &nbsp; 性别：${escapeHtml(record.gender || '')} &nbsp; 年龄：${escapeHtml(record.age || '')}岁</div>
      <div>科室：${escapeHtml(deptName)} &nbsp; 病历号：${escapeHtml(record.recordNo || '')}</div>
      <div>就诊日期：${escapeHtml(visitDateStr)}</div>
    </div>
  </div>
  <h1 class="print-title">${docTitle}</h1>
  <script>
  (function() {
    function matchEnWidth() {
      var cn = document.querySelector('.print-hospital-name');
      var en = document.querySelector('.print-hospital-en');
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
            en.style.transformOrigin = 'left center';
          }
        } else if (diff < 0) {
          var scale2 = targetW / enW;
          en.style.transform = 'scaleX(' + scale2.toFixed(4) + ')';
          en.style.transformOrigin = 'left center';
        }
      }
    }
    if (document.readyState === 'complete') {
      setTimeout(matchEnWidth, 10);
    } else {
      window.addEventListener('load', function() { setTimeout(matchEnWidth, 10); });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function() { setTimeout(matchEnWidth, 10); });
    }
  })();
  <\/script>

  <div class="print-section">
    <div class="print-section-title">患者基本信息</div>
    <div class="print-section-body">
      <div class="print-info-grid">
        <div class="print-info-item"><span class="print-info-label">姓&#12288;&#12288;名：</span><span class="print-info-value">${escapeHtml(record.patientName || '')}</span></div>
        <div class="print-info-item"><span class="print-info-label">性&#12288;&#12288;别：</span><span class="print-info-value">${escapeHtml(record.gender || '')}</span></div>
        <div class="print-info-item"><span class="print-info-label">年&#12288;&#12288;龄：</span><span class="print-info-value">${escapeHtml(record.age || '')}岁</span></div>
        <div class="print-info-item"><span class="print-info-label">民&#12288;&#12288;族：</span><span class="print-info-value">${escapeHtml(record.ethnicity || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">文化程度：</span><span class="print-info-value">${escapeHtml(record.education || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">职&#12288;&#12288;业：</span><span class="print-info-value">${escapeHtml(record.occupation || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">就诊方式：</span><span class="print-info-value">${escapeHtml(record.visitMethod || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">科&#12288;&#12288;室：</span><span class="print-info-value">${escapeHtml(deptName)}</span></div>
        <div class="print-info-item"><span class="print-info-label">病历号：</span><span class="print-info-value">${escapeHtml(record.recordNo || '')}</span></div>
      </div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">主&#12288;&#12288;诉</div>
    <div class="print-section-body">
      <pre class="print-pre">${escapeHtml(record.chiefComplaint || '暂无')}</pre>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">咨询问题 / 现病史</div>
    <div class="print-section-body">
      <pre class="print-pre">${escapeHtml(record.presentIllness || '暂无')}</pre>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">既往史</div>
    <div class="print-section-body">
      <pre class="print-pre">${escapeHtml(record.pastHistory || '暂无')}</pre>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">个人史 / 家族史</div>
    <div class="print-section-body">
      <div style="margin-bottom:8px;"><strong>个人史：</strong>${escapeHtml(record.personalHistory || '暂无')}</div>
      <div><strong>家族史：</strong>${escapeHtml(record.familyHistory || '暂无')}</div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">辅助检查 / 评估结果</div>
    <div class="print-section-body">
      <pre class="print-pre">${escapeHtml(auxExamContent || '暂无')}</pre>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">初步诊断</div>
    <div class="print-section-body">
      ${diagnosisHtml}
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">建议方案</div>
    <div class="print-section-body">
      ${planHtml}
      ${record.nonDrugTreatment ? `<div style="margin-top:8px;"><strong>非药物治疗：</strong>${escapeHtml(record.nonDrugTreatment)}</div>` : ''}
      ${record.healthEducation ? `<div style="margin-top:6px;"><strong>健康教育：</strong>${escapeHtml(record.healthEducation)}</div>` : ''}
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">处方明细</div>
    <div class="print-section-body">
      ${prescriptionHtml}
    </div>
  </div>

  <div class="print-sign-area">
    ${signHtml}
  </div>
  <div class="print-date">咨询时间：${escapeHtml(visitDateStr)}</div>
  ${printScript}
</body></html>
    `;
}
