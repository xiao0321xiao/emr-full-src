/**
 * 门诊病历打印工具
 * 用于在后台列表等地方直接打开打印预览
 * 逻辑与 ClinicRecordPage.tsx 中的 handlePrint 保持一致
 */
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { QRCodeSVG } from 'qrcode.react';
import { renderToStaticMarkup } from 'react-dom/server';
import type {
  ClinicRecord,
  ClinicDiagnosisItem,
  ClinicPreliminaryImpressionItem,
  ClinicTreatmentItem,
  ClinicPrescriptionItem,
  ClinicPhysicalExam,
  ClinicAssessmentResult,
  ClinicSpecialtyExamItem,
} from '@shared/api.interface';
import { getDoctorSignature, hasDoctorSignature, buildSignatureImgHtml } from '@client/src/utils/doctor-signature';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { getDepartmentDisplayName } from './department-map';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { getDrugDisplayName } from './drug-name-map';
import { formatAge } from './format-age';
import { PRINT_HEADER_CSS, buildPrintHeaderHtml } from '@client/src/utils/print-header';
import { extractScaleKeysFromText, convertScaleDetailsToChinese, getAssessmentScaleDisplayName, decodeAuxExamScalesFromText, stripSelfClinicianSuffix, cleanPendingMarkers, normalizeAuxExamText } from '@client/src/data/clinic';

const formatVisitDate = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const baseDate = isNaN(date.getTime()) ? now : date;
  const y = baseDate.getFullYear();
  const m = String(baseDate.getMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${y}年${m}月${d}日 ${h}时${min}分`;
};

const getDiseaseName = (item: {
  diseaseKey: string;
  displayName?: string;
  customName?: string;
  icd10?: string;
  subtype?: string;
  severity?: string;
  episodeType?: string;
}): string => {
  const base = item.customName || getDiagnosisDisplayName(item.diseaseKey, item.displayName);
  return base;
};

/**
 * 格式化单个量表结果显示：量表名：分数 级别（日期）
 */
const formatScaleResult = (
  displayName: string,
  result: ClinicAssessmentResult,
): string => {
  const dateStr = result.createdAt
    ? new Date(result.createdAt).toISOString().slice(0, 10)
    : '';
  const dateSuffix = dateStr ? `（${dateStr}）` : '';
  return `${displayName}：${result.totalScore}分 ${result.resultLevel}${dateSuffix}`;
};

/**
 * 将心理测评详情文本中每个量表名后追加对应的测评结果（分数+级别+日期）。
 * 匹配优先级：scaleKey 精确匹配 > scaleName 包含匹配 > 去括号后匹配
 */
const appendResultsToScaleNames = (
  detailsText: string,
  results: ClinicAssessmentResult[],
): string => {
  if (!detailsText || results.length === 0) return detailsText;

  // 建 key→result / name→result 的 map 便于快速查找
  const resultByKey = new Map<string, ClinicAssessmentResult>();
  for (const r of results) {
    if (r.scaleKey) resultByKey.set(r.scaleKey.toLowerCase(), r);
  }

  const scales = detailsText.split('、');
  const appended = scales.map((scaleDisplay: string) => {
    const trimmed = scaleDisplay.trim();
    // 去掉末尾的"（扫码测评）"等后缀再做名称匹配
    const cleanName = trimmed.replace(/（扫码测评）/g, '').trim();

    // 1. 优先用 scaleKey 匹配：从文本中提取 key
    const keys = extractScaleKeysFromText(cleanName);
    if (keys.length > 0) {
      const matched = resultByKey.get(keys[0].toLowerCase());
      if (matched) {
        return formatScaleResult(trimmed, matched);
      }
    }

    // 2. scaleName 精确/包含匹配
    const matched = results.find((r: ClinicAssessmentResult) => {
      if (!r.scaleName) return false;
      const stripped = cleanName.replace(/[（(].*?[）)]/g, '').trim();
      return (
        trimmed.includes(r.scaleName) ||
        r.scaleName.includes(stripped) ||
        stripped.includes(r.scaleName)
      );
    });
    if (matched) {
      return formatScaleResult(trimmed, matched);
    }

    return scaleDisplay;
  });
  return appended.join('、');
};

const dedupAuxExam = (text: string): string => {
  if (!text) return text;
  const lines = text.split('\n').filter((l) => l.trim());
  const seen = new Map<string, { name: string; line: string; nameLen: number }>();
  for (const line of lines) {
    const idx = line.indexOf('：');
    if (idx === -1) {
      seen.set(line, { name: line, line, nameLen: line.length });
      continue;
    }
    const name = line.slice(0, idx).trim();
    const shortKey = name.replace(/（.*?）/g, '').trim().toLowerCase();
    const existing = seen.get(shortKey);
    if (!existing || name.length > existing.nameLen) {
      seen.set(shortKey, { name, line, nameLen: name.length });
    }
  }
  return Array.from(seen.values()).map((v) => v.line).join('\n');
};

/**
 * 打开病历打印预览窗口
 */

// 解析术者姓名：如果存的是ID/编号，返回原名（打印层保持与数据一致，名称由上游保证）
const resolveSurgeonName = (surgeon: string | undefined): string => {
  if (!surgeon) return '';
  // 中文名直接返回
  if (/^[\u4e00-\u9fa5]{2,4}$/.test(surgeon)) return surgeon;
  // 非中文名（可能是ID/编号）原样返回，上游应已转换
  return surgeon;
};

/**
 * 构建病历打印/导出用的完整 HTML 字符串（含 <head> 样式和 <body> 内容）
 */
export function buildPrintHtml(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
): string {
  // 从 auxiliaryExam 文本中解码心理测评量表（兼容后端无 auxiliaryExamScales 字段）
  // 同时清理 auxiliaryExam 文本，避免量表名重复显示
  const recordWithScales = record as ClinicRecord & { auxiliaryExamScales?: string[] };
  let effectiveAuxExamScales = recordWithScales.auxiliaryExamScales ?? [];
  let effectiveAuxExamText = record.auxiliaryExam || '';
  if (effectiveAuxExamScales.length === 0 && effectiveAuxExamText) {
    const decoded = decodeAuxExamScalesFromText(effectiveAuxExamText);
    if (decoded.scaleKeys.length > 0) {
      effectiveAuxExamScales = decoded.scaleKeys;
      effectiveAuxExamText = decoded.cleanedText;
    }
  }
  // 使用处理后的值（替换 record 上的引用，避免修改原对象）
  const effectiveRecord = { ...record, auxiliaryExam: effectiveAuxExamText };

  const visitDateStr = formatVisitDate(record.visitDate);

  // 初步印象 HTML（数字编号，与诊断一致）
  const preliminaryDiagnosesHtml =
    record.preliminaryImpressions && record.preliminaryImpressions.length > 0
      ? `<div class="section">
           <div class="section-label">初步印象：</div>
           <div class="section-body indent-list number-list">
              ${record.preliminaryImpressions
                .map((item: ClinicPreliminaryImpressionItem, idx: number) => {
                  const itemExt = item as ClinicPreliminaryImpressionItem & { diseaseName?: string; suspected?: boolean; displayName?: string };
                  const name = itemExt.diseaseName ||
                    getDiseaseName({
                      diseaseKey: item.diseaseKey,
                      displayName: itemExt.displayName,
                    });
                  return `<div><span class="diag-num">${idx + 1}.</span><span class="diag-name">${name}${itemExt.suspected ? '？' : ''}</span></div>`;
                })
               .join('')}
           </div>
         </div>`
      : '';

  // 诊断列表 HTML
  const diagnosesHtml =
    record.diagnoses && record.diagnoses.length > 0
      ? `<div class="section">
           <div class="section-label">诊  断：</div>
           <div class="section-body indent-list number-list">
              ${record.diagnoses
                .map((item: ClinicDiagnosisItem, idx: number) => {
                  const name = getDiseaseName({
                    diseaseKey: item.diseaseKey,
                    displayName: item.displayName,
                    icd10: item.icd10,
                  });
                  return `<div><span class="diag-num">${idx + 1}.</span><span class="diag-name">${name}${item.isSuspected ? '？' : ''}</span></div>`;
                })
                .join('')}
           </div>
         </div>`
      : '';

  // 诊疗意见 HTML：分三小节——治疗计划 / 手术 / 心理测评
  const treatmentPlanItems: string[] = [];
  const surgeryItems: string[] = [];
  const psychologicalAssessmentItems: string[] = [];

  const treatmentPlan = record.treatmentPlan ?? [];
  type TreatmentPlanType = 'drug' | 'surgery' | 'psychotherapy' | 'physical' | 'nursing' | 'assessment' | 'exam' | 'general';

  const normalizeType = (t: ClinicTreatmentItem): TreatmentPlanType => {
    const typeField = (t as ClinicTreatmentItem & { type?: string }).type;
    if (typeField === 'drug' || typeField === 'surgery' || typeField === 'psychotherapy'
      || typeField === 'physical' || typeField === 'nursing' || typeField === 'assessment'
      || typeField === 'exam' || typeField === 'general') {
      return typeField;
    }
    // 向后兼容
    if (t.key === 'psychological-assessment') return 'assessment';
    if (t.key && t.key.startsWith('surgery-')) return 'surgery';
    return 'general';
  };

  const drugs = treatmentPlan.filter((t) => normalizeType(t) === 'drug');
  const surgeries = treatmentPlan.filter((t) => normalizeType(t) === 'surgery');
  const psychotherapies = treatmentPlan.filter((t) => normalizeType(t) === 'psychotherapy');
  const physicals = treatmentPlan.filter((t) => normalizeType(t) === 'physical');
  const nursings = treatmentPlan.filter((t) => normalizeType(t) === 'nursing');
  const exams = treatmentPlan.filter((t) => normalizeType(t) === 'exam');
  const generals = treatmentPlan.filter(
    (t) => normalizeType(t) === 'general' && t.key !== 'psychological-assessment',
  );

  // 治疗计划小节：药物、物理、护理、其他等
  if (drugs.length > 0) {
    treatmentPlanItems.push(
      `药物治疗：${drugs
        .map((t: ClinicTreatmentItem) => {
          const d = t as { dosage?: string; usage?: string; frequency?: string; specLabel?: string };
          const spec = d.specLabel ? `（${d.specLabel}）` : '';
          const usage = [d.dosage, d.usage, d.frequency].filter(Boolean).join('，');
          return `${t.name}${spec}${usage ? `，${usage}` : ''}`;
        })
        .join('、')}`,
    );
  }

  if (psychotherapies.length > 0) {
    treatmentPlanItems.push(
      `心理治疗：${psychotherapies.map((t: ClinicTreatmentItem) => t.name).join('、')}`,
    );
  }

  if (physicals.length > 0) {
    treatmentPlanItems.push(
      `物理治疗：${physicals.map((t: ClinicTreatmentItem) => t.name).join('、')}`,
    );
  }

  if (nursings.length > 0) {
    treatmentPlanItems.push(
      `护理与照护：${nursings.map((t: ClinicTreatmentItem) => t.name).join('、')}`,
    );
  }

  if (exams.length > 0) {
    treatmentPlanItems.push(
      `相关检查：${exams.map((t: ClinicTreatmentItem) => t.name).join('、')}`,
    );
  }

  if (generals.length > 0) {
    treatmentPlanItems.push(
      `其他治疗：${generals
        .map((t: ClinicTreatmentItem) => {
          const extra = t as { refused?: boolean };
          const suffix = extra.refused ? '（患者拒绝）' : '';
          return `${t.name}${suffix}`;
        })
        .join('、')}`,
    );
  }

  if (record.nonDrugTreatment) {
    treatmentPlanItems.push(record.nonDrugTreatment);
  }

  // 手术小节
  if (surgeries.length > 0) {
    surgeryItems.push(
      surgeries
        .map((s: ClinicTreatmentItem) => {
          const parts: string[] = [];
          const sd = s as {
            surgeryDate?: string;
            anesthesia?: string;
            surgeon?: string;
            refused?: boolean;
            department?: string;
            departments?: string[];
          };
          if (sd.surgeryDate) parts.push(sd.surgeryDate);
          if (sd.anesthesia) parts.push(sd.anesthesia);
          if (sd.surgeon) parts.push(`术者：${resolveSurgeonName(sd.surgeon)}`);
          const depts = sd.departments && sd.departments.length > 0
            ? sd.departments.join('、')
            : sd.department;
          if (depts) parts.push(`${depts}`);
          const base = parts.length > 0 ? `${s.name}（${parts.join('，')}）` : s.name;
          const suffix = sd.refused ? '（患者拒绝）' : '';
          return `${base}${suffix}`;
        })
        .join('、'),
    );
  }

  // 心理测评小节
  const psychItem = treatmentPlan.find(
    (t: ClinicTreatmentItem) => t.key === 'psychological-assessment',
  );
  let psychScaleKeys: string[] = effectiveAuxExamScales;
  if (psychScaleKeys.length === 0 && psychItem?.details) {
    const rawDetails = convertScaleDetailsToChinese(psychItem.details);
    psychScaleKeys = extractScaleKeysFromText(rawDetails);
  }
  const safeResults = assessmentResults ?? [];

  if (psychScaleKeys.length > 0) {
    const scaleDisplayNames = psychScaleKeys.map((k: string) => {
      const displayName = getAssessmentScaleDisplayName(k);
      const resultText = appendResultsToScaleNames(displayName, safeResults);
      if (resultText === displayName) {
        return `【待测评】${displayName}`;
      }
      return resultText;
    });
    psychologicalAssessmentItems.push(`测评量表：${scaleDisplayNames.join('、')}`);
  }

  // 心理测评二维码（诊疗意见-心理测评小节右侧）
  const allScaleKeys = Array.from(new Set([
    ...effectiveAuxExamScales,
    ...(psychItem?.details ? extractScaleKeysFromText(convertScaleDetailsToChinese(psychItem.details)) : []),
  ]));
  const allScalesCompleted =
    allScaleKeys.length > 0 &&
    allScaleKeys.filter((k: string) =>
      safeResults.some((r: ClinicAssessmentResult) =>
        r.scaleKey?.toLowerCase() === k.toLowerCase(),
      ),
    ).length === allScaleKeys.length;

  let treatmentQrHtml = '';
  if (allScaleKeys.length > 0 && !allScalesCompleted) {
    const treatmentPatientParams = new URLSearchParams({
      scales: allScaleKeys.join(','),
      clinicRecordId: record.id,
    });
    if (record.patientName) treatmentPatientParams.set('name', record.patientName);
    if (record.gender) treatmentPatientParams.set('gender', record.gender);
    if (record.age) treatmentPatientParams.set('age', String(record.age));
    if (record.department) treatmentPatientParams.set('department', record.department);
    const treatmentBatchUrl = resolveAppUrl(
      `/clinic/assessment-task?${treatmentPatientParams.toString()}`,
    );
    const treatmentQrSvg = renderToStaticMarkup(
      <QRCodeSVG
        value={treatmentBatchUrl}
        size={200}
        level="Q"
        includeMargin={false}
      />,
    );
    treatmentQrHtml = `
      <div class="treatment-qr-block">
        ${treatmentQrSvg}
        <div class="treatment-qr-text">扫码完成全部测评</div>
      </div>
    `;
  }

  // 疾病知识宣教编号（兼容扩展字段，ClinicRecord 主类型中仅有 healthEducation）
  const recordExt = record as ClinicRecord & { healthEducationNumber?: string };
  let healthEducationHtml = '';
  if (recordExt.healthEducationNumber) {
    healthEducationHtml = `<div class="section">
      <div class="section-label">疾病知识宣教：</div>
      <div class="section-body">第 ${recordExt.healthEducationNumber} 号</div>
    </div>`;
  } else if (record.healthEducation && typeof record.healthEducation === 'string') {
    // 兼容旧字段：纯文本健康宣教内容
    healthEducationHtml = `<div class="section">
      <div class="section-label">疾病知识宣教：</div>
      <div class="section-body whitespace-pre-wrap">${record.healthEducation}</div>
    </div>`;
  }

  // 心理测评量表：整合进辅助检查（复用诊疗意见区计算的 psychScaleKeys / safeResults）
  // 生成心理测评量表在辅助检查中的显示文本（含结果）
  let psychAuxExamLines: string[] = [];
  if (psychScaleKeys.length > 0) {
    psychAuxExamLines = psychScaleKeys.map((k: string) => {
      const displayName = getAssessmentScaleDisplayName(k);
      const resultText = appendResultsToScaleNames(displayName, safeResults);
      // 如果没有结果（名称未变化），标记为待测评
      if (resultText === displayName) {
        return `【待测评】${displayName}（扫码测评）`;
      }
      return `${resultText}（扫码测评）`;
    });
  }

  // 辅助检查 + 心理测评量表 + 二维码
  const auxExamRawBase = normalizeAuxExamText(dedupAuxExam(effectiveRecord.auxiliaryExam) || '');
  const auxExamRaw = auxExamRawBase
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('【心理测评】'))
    .join('\n');
  const auxExamLines = auxExamRaw
    .split('\n')
    .filter((l) => l.trim())
    .map((line: string) => {
      if (!line.includes('（扫码测评）')) {
        const idx = line.indexOf('：');
        if (idx === -1 || !line.slice(idx + 1).trim()) {
          const rawName = idx === -1 ? line.trim() : line.slice(0, idx).trim();
          const name = rawName.replace(/^【待查】/, '').replace(/^\[待查\]/, '').trim();
          return name ? `【待查】${name}` : '';
        }
        return line;
      }
      // 心理测评量表行：去掉名称中的（自评）（他评）后缀
      const cleanLine = line.replace('（扫码测评）', '').trim();
      let name = '';
      let rest = '';
      const idx = cleanLine.indexOf('：');
      if (idx > 0) {
        name = cleanLine.slice(0, idx).trim();
        rest = cleanLine.slice(idx);
      } else {
        name = cleanLine;
      }
      let prefix = '';
      let pureName = name;
      if (pureName.startsWith('【待查】')) {
        prefix = '【待查】';
        pureName = pureName.slice(4);
      } else if (pureName.startsWith('[待查]')) {
        prefix = '[待查]';
        pureName = pureName.slice(5);
      }
      const strippedName = stripSelfClinicianSuffix(pureName);
      return `${prefix}${strippedName}${rest}（扫码测评）`;
    })
    .filter((l) => l);
  const auxExamScaleKeys = extractScaleKeysFromText(auxExamRaw || '');
  // 合并：只有当辅助检查文本中没有量表行时，才添加psychAuxExamLines（兼容旧数据）
  const extraPsychLines = auxExamScaleKeys.length > 0 ? [] : psychAuxExamLines;
  const allAuxExamLines = [...auxExamLines, ...extraPsychLines];
  const auxExamPrintText = allAuxExamLines.join('\n');

  // 辅助检查-专科检查
  const auxSpecialtyExamItems = (record as { auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[] }).auxiliaryExamSpecialtyExams ?? [];
  const auxSpecialtyExamHtml = auxSpecialtyExamItems.length > 0
    ? `<div class="neuro-section">专科检查：</div>
      <div class="neuro-list">${
        auxSpecialtyExamItems
          .filter((e) => e.name)
          .map((item) => {
            const subFields: string[] = [];
            if (item.examSite) subFields.push(`部位：${item.examSite}`);
            if (item.examPurpose) subFields.push(`目的：${item.examPurpose}`);
            if (item.clinicalDiagnosis) subFields.push(`诊断：${item.clinicalDiagnosis}`);
            const subInfo = subFields.length > 0 ? `（${subFields.join('；')}）` : '';
            return `<div class="neuro-item"><div>${item.name}：${item.result || '待查'}${subInfo}</div></div>`;
          })
          .join('')
      }</div>`
    : '';
  // 诊疗意见区块：分治疗计划 / 手术 / 心理测评 三小节
  const hasTreatmentPlan = treatmentPlanItems.length > 0;
  const hasSurgery = surgeryItems.length > 0;
  const hasPsychAssessment = psychologicalAssessmentItems.length > 0 || treatmentQrHtml !== '';
  const hasTreatmentContent = hasTreatmentPlan || hasSurgery || hasPsychAssessment;

  // 辅助检查区二维码（保留原位置，复用 psychScaleKeys / safeResults）
  const auxExamScaleKeysForQr = extractScaleKeysFromText(auxExamRaw || '');
  const allAuxExamScaleKeys = Array.from(new Set([...auxExamScaleKeysForQr, ...psychScaleKeys]));
  const allAuxExamScalesCompleted =
    allAuxExamScaleKeys.length > 0 &&
    allAuxExamScaleKeys.filter((k: string) =>
      safeResults.some((r: ClinicAssessmentResult) =>
        r.scaleKey?.toLowerCase() === k.toLowerCase(),
      ),
    ).length === allAuxExamScaleKeys.length;

  let auxExamQrHtml = '';
  if (allAuxExamScaleKeys.length > 0 && !allAuxExamScalesCompleted) {
    const auxPatientParams = new URLSearchParams({
      scales: allAuxExamScaleKeys.join(','),
      clinicRecordId: record.id,
    });
    if (record.patientName) auxPatientParams.set('name', record.patientName);
    if (record.gender) auxPatientParams.set('gender', record.gender);
    if (record.age) auxPatientParams.set('age', String(record.age));
    if (record.department) auxPatientParams.set('department', record.department);
    const auxBatchUrl = resolveAppUrl(
      `/clinic/assessment-task?${auxPatientParams.toString()}`,
    );
    const auxQrSvg = renderToStaticMarkup(
      <QRCodeSVG
        value={auxBatchUrl}
        size={200}
        level="Q"
        includeMargin={false}
      />,
    );
    auxExamQrHtml = `
      <div class="treatment-qr">
        ${auxQrSvg}
        <div class="treatment-qr-text">扫码完成该病历专属测评</div>
      </div>
    `;
  }

  const treatmentSubsectionsHtml = [
    hasTreatmentPlan
      ? `<div class="treatment-subsection">
           <div class="treatment-subtitle">治疗计划：</div>
           <div class="treatment-subsection-body">
             ${treatmentPlanItems.map((item: string) => `<div>${item}</div>`).join('')}
           </div>
         </div>`
      : '',
    hasSurgery
      ? `<div class="treatment-subsection">
           <div class="treatment-subtitle">手术：</div>
           <div class="treatment-subsection-body">
             ${surgeryItems.map((item: string) => `<div>${item}</div>`).join('')}
           </div>
         </div>`
      : '',
    hasPsychAssessment
      ? `<div class="treatment-subsection">
           <div class="treatment-subtitle">心理测评：</div>
           <div class="treatment-assessment-row">
             <div class="treatment-assessment-lines">
               ${psychologicalAssessmentItems.length > 0
                 ? psychologicalAssessmentItems.map((item: string) => `<div>${item}</div>`).join('')
                 : '<div>—</div>'}
             </div>
             ${treatmentQrHtml}
           </div>
         </div>`
      : '',
  ].filter(Boolean).join('');

  const treatmentHtml = hasTreatmentContent
    ? `<div class="section">
         <div class="section-label">诊 疗 意 见：</div>
         <div class="section-body treatment-subsections">
           ${treatmentSubsectionsHtml}
         </div>
       </div>`
    : '';

  // 处方 HTML
  const prescriptionHtml =
    record.prescriptions && record.prescriptions.length > 0
      ? `<div class="section">
           <div class="rx-label">Rx:</div>
           <div class="section-body prescription-list">
             ${record.prescriptions
               .map((p: ClinicPrescriptionItem, index: number) => {
                 const drugName = getDrugDisplayName(p.drugKey, p.drugName);
                 const usageLine = [p.usage, p.dosage, p.frequency]
                   .filter(Boolean)
                   .join('，');
                 return `
                   <div class="rx-item">
                      <div>${index + 1}. ${drugName}${
                    p.quantity ? ` × ${p.quantity}` : ''
                  }</div>
                     ${p.remark ? `<div class="rx-remark">（${p.remark}）</div>` : ''}
                     ${
                       usageLine
                         ? `<div class="rx-usage">用法：${usageLine}</div>`
                         : ''
                     }
                   </div>
                 `;
               })
               .join('')}
           </div>
         </div>`
      : '';

  // 纯文本段落
  const textSection = (
    label: string,
    text: string,
    indent: boolean,
  ): string => {
    if (!text) return '';
    const cls = indent ? 'section-body indent-text' : 'section-body';
    return `<div class="section">
      <div class="section-label">${label}</div>
      <div class="${cls} whitespace-pre-wrap">${text}</div>
    </div>`;
  };

  // 体格检查
  const physExam = record.physicalExam as ClinicPhysicalExam | undefined;
  const consciousness = physExam?.consciousness ?? [];
  const orientation = physExam?.orientation ?? [];
  const perception = physExam?.perception ?? [];
  const thinking = physExam?.thinking ?? [];
  const emotion = physExam?.emotion ?? [];
  const cognition = physExam?.cognition ?? [];
  const behavior = physExam?.behavior ?? [];

  const neuroPsychHtmlItems = [
    {
      label: '意识',
      items: consciousness,
      notes: physExam?.consciousnessNotes ?? '',
    },
    {
      label: '定向力',
      items: orientation,
      notes: physExam?.orientationNotes ?? '',
    },
    {
      label: '感知觉',
      items: perception,
      notes: physExam?.perceptionNotes ?? '',
    },
    {
      label: '思维',
      items: thinking,
      notes: physExam?.thinkingNotes ?? '',
    },
    {
      label: '情感',
      items: emotion,
      notes: physExam?.emotionNotes ?? '',
    },
    {
      label: '认知功能',
      items: cognition,
      notes: physExam?.cognitionNotes ?? '',
    },
    {
      label: '意志行为',
      items: behavior,
      notes: physExam?.behaviorNotes ?? '',
    },
  ].filter((item) => item.items.length > 0 || item.notes);

  const neuroPsychHtml =
    neuroPsychHtmlItems.length > 0
      ? neuroPsychHtmlItems
          .map(
            (item) => {
              const mainContent = item.items.join('、') || '';
              const fullContent = item.notes
                ? mainContent
                  ? `${mainContent}，${item.notes}`
                  : item.notes
                : mainContent;
              return `
        <div class="neuro-item">
          <div>${item.label}：${fullContent}</div>
        </div>`;
            },
          )
          .join('')
      : '';

  const vitalSigns = physExam?.general?.trim()
    ? `一般状况：${physExam.general.trim()}`
    : '';

  const specialtyExamItems = (physExam?.customSpecialtyExams ?? [])
    .filter((e) => e.name);
  const specialtyExamHtml = specialtyExamItems.length > 0
    ? specialtyExamItems
      .map((item) => {
        const subFields: string[] = [];
        if ((item as { examSite?: string }).examSite) subFields.push(`部位：${(item as { examSite?: string }).examSite}`);
        if ((item as { examPurpose?: string }).examPurpose) subFields.push(`目的：${(item as { examPurpose?: string }).examPurpose}`);
        if ((item as { clinicalDiagnosis?: string }).clinicalDiagnosis) subFields.push(`诊断：${(item as { clinicalDiagnosis?: string }).clinicalDiagnosis}`);
        const subInfo = subFields.length > 0 ? `（${subFields.join('；')}）` : '';
        return `
        <div class="neuro-item">
          <div>${item.category ? `${item.category}：` : ''}${item.name}：${item.result || '待查'}${subInfo}</div>
        </div>`;
      })
      .join('')
    : '';

  const hasPhysicalExamContent =
    !!vitalSigns
    || neuroPsychHtmlItems.length > 0
    || specialtyExamItems.length > 0
    || !!physExam?.notes?.trim();

  const physicalExamHtml = hasPhysicalExamContent
    ? `<div class="section">
    <div class="section-label">体 格 检 查：</div>
    <div class="section-body indent-text">
      ${vitalSigns ? `<div>${vitalSigns}</div>` : ''}
      ${neuroPsychHtmlItems.length > 0
        ? `<div class="neuro-section">神经精神检查：</div>
        <div class="neuro-list">${neuroPsychHtml}</div>`
        : ''
      }
      ${specialtyExamHtml
        ? `<div class="neuro-section">专科检查：</div>
        <div class="neuro-list">${specialtyExamHtml}</div>`
        : ''
      }
      ${physExam?.notes?.trim()
        ? `<div class="total-notes">补充说明：${physExam.notes.trim()}</div>`
        : ''
      }
    </div>
  </div>`
    : '';

  // 医生签名（支持多医生 MDT）——右对齐，三列 grid，每位医生内部用子 grid 固定列宽，确保各行严格垂直对齐
  const doctorNames = (record.doctorName || '')
    .split(/[,，、]/)
    .filter((n: string) => n && n !== '未设置' && n.trim());
  const displayDoctors = doctorNames.length > 0 ? doctorNames : [];
  const stampAbsUrl = new URL(hospitalStampImg, window.location.href).href;

  // 签名日期（取就诊日期，格式 YYYY-MM-DD）
  const visitDateObj = new Date(record.visitDate);
  const sigDateBase = isNaN(visitDateObj.getTime()) ? new Date() : visitDateObj;
  const signatureDateStr = `${sigDateBase.getFullYear()}-${String(sigDateBase.getMonth() + 1).padStart(2, '0')}-${String(sigDateBase.getDate()).padStart(2, '0')}`;

  const signaturesHtml = `<div class="signatures-wrap" style="position: relative; overflow: visible;">
    <div class="signature-blocks">
      ${displayDoctors.length > 0
        ? displayDoctors
          .map((name: string) => {
            const sigUrl = getDoctorSignature(name);
            const hasSig = hasDoctorSignature(name);
            const hiddenSet = new Set(record.signatureHidden ?? []);
            let visible: boolean;
            if (signatureVisible) {
              visible = signatureVisible[name] !== false;
            } else {
              visible = hasSig && !hiddenSet.has(name);
            }
            const showSig = hasSig && visible;
            return `<div class="signature-block">
              <div class="signature-row">
                <span class="sig-label">医师签名：</span>
                <span class="sig-underline">
                  <span class="sig-name">${name}</span>
                  ${showSig
                    ? buildSignatureImgHtml(sigUrl, name, { className: 'signature-img', alt: `${name} 签名`, heightPx: 28 })
                    : ''
                  }
                </span>
              </div>
              <div class="signature-row">
                <span class="sig-label">日　　期：</span>
                <span class="sig-underline">
                  <span class="sig-date">${signatureDateStr}</span>
                </span>
              </div>
            </div>`;
          })
          .join('')
        : `<div class="signature-block">
            <div class="signature-row">
              <span class="sig-label">医师签名：</span>
              <span class="sig-underline"></span>
            </div>
            <div class="signature-row">
              <span class="sig-label">日　　期：</span>
              <span class="sig-underline"></span>
            </div>
          </div>`
      }
    </div>
    ${displayDoctors.length > 0
      ? `<img src="${stampAbsUrl}" class="record-stamp" alt="医院业务专用章"/>`
      : ''
    }
  </div>`;

   // 科室显示
   const deptRaw = getDepartmentDisplayName(record.department);
   const deptDisplay = deptRaw.endsWith('门诊') ? deptRaw : `${deptRaw}门诊`;

   return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
  <style>
      @page {
         size: A4 portrait;
         margin: 8mm 15mm 15mm 15mm;
       }
       @page :first {
         margin: 8mm 15mm 15mm 15mm;
       }
     * {
       box-sizing: border-box;
     }
     html, body {
       margin: 0;
       padding: 0;
       height: auto;
       min-height: auto;
     }
     body {
       font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
       font-size: 10.5pt;
       line-height: 1.6;
       color: #000;
       -webkit-print-color-adjust: exact;
       print-color-adjust: exact;
       background: #fff;
       padding: 20mm;
     }
     @media print {
       body { padding: 0; }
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
     }
${PRINT_HEADER_CSS}
    .print-header {
      margin-bottom: 4px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .patient-info {
      font-size: 10pt;
      line-height: 1.6;
      padding: 4px 2px;
      border-bottom: 1px solid #2d3748;
      box-sizing: border-box;
      width: 100%;
    }
    .patient-info-row {
      display: flex;
      align-items: baseline;
      gap: 1em;
      margin-bottom: 8px;
    }
    .patient-info-row:last-child {
      margin-bottom: 4px;
    }
    .patient-field {
      display: flex;
      align-items: baseline;
      flex: 1;
      min-width: 0;
    }
    .patient-label {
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
    .patient-value {
      flex: 1;
      min-width: 0;
      border-bottom: 1px solid #000;
      text-align: center;
      vertical-align: baseline;
      padding-bottom: 1px;
      white-space: normal;
      word-break: break-all;
      line-height: 1.6;
    }
    .patient-value.dept {
      text-align: left;
    }
     .section {
       margin-bottom: 6px;
       page-break-inside: auto;
       break-inside: auto;
     }
     .section-label,
     .section > div:first-child {
       page-break-after: avoid;
       break-after: avoid;
     }
     .section-label {
       font-weight: bold;
       color: #000;
       display: inline-block;
       margin-bottom: 2px;
       padding-bottom: 2px;
       border-bottom: 1px solid #000;
     }
     h1, h2, h3, h4 {
       page-break-after: avoid;
       break-after: avoid;
       page-break-inside: avoid;
       break-inside: avoid;
     }
     table {
       page-break-inside: avoid;
       break-inside: avoid;
     }
    .section-body {
      font-size: 10.5pt;
      color: #000;
      line-height: 1.35;
    }
    .indent-text {
      text-indent: 2em;
    }
    .indent-list {
      padding-left: 2em;
    }
    .indent-list > div {
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .treatment-subsections {
      padding-left: 2em;
    }
    .treatment-subsection {
      margin-bottom: 3px;
    }
    .treatment-subtitle {
      font-weight: bold;
      font-size: 10.5pt;
      margin-top: 2px;
    }
    .treatment-subsection-body {
      padding-left: 2em;
    }
    .treatment-subsection-body > div {
      padding: 1px 0;
    }
    .treatment-assessment-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      padding-left: 2em;
    }
    .treatment-assessment-lines {
      flex: 1;
      min-width: 0;
    }
    .treatment-assessment-lines > div {
      padding: 1px 0;
    }
    .treatment-qr-block {
      flex-shrink: 0;
      width: 80px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
    }
    .treatment-qr-block svg,
    .treatment-qr-block canvas,
    .treatment-qr-block img {
      width: 72px !important;
      height: 72px !important;
      display: block;
    }
    .treatment-qr-block .treatment-qr-text {
      font-size: 9pt;
      text-align: center;
      line-height: 1.2;
    }
    .number-list {
      padding-left: 0;
    }
    .number-list > div {
      display: flex;
      align-items: baseline;
      gap: 4px;
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .number-list .diag-num {
      flex-shrink: 0;
      min-width: 1.5em;
      text-align: right;
    }
    .number-list .diag-name {
      flex: 1;
    }
    .rx-label {
      font-weight: bold;
      font-size: 12pt;
      margin: 3px 0 1px 0;
      font-family: Georgia, serif;
    }
    .prescription-list {
      padding-left: 1.5em;
    }
    .rx-item {
      margin-bottom: 2px;
    }
    .rx-usage {
      padding-left: 2em;
    }
    .rx-remark {
      padding-left: 2em;
      color: #000;
      font-size: 10.5pt;
    }
    .neuro-list {
      padding-left: 1.5em;
    }
    .neuro-item {
      margin-bottom: 2px;
    }
    .neuro-notes {
      padding-left: 2em;
      color: #000;
      font-size: 10.5pt;
    }
    .total-notes {
      margin-top: 4px;
      padding-left: 1.5em;
      font-style: italic;
    }
       .signatures-row {
           margin-top: 12px;
          margin-bottom: 4px;
          padding-bottom: 28mm;
          padding-right: 60px;
          page-break-inside: avoid;
          break-inside: avoid;
          display: flex;
          justify-content: flex-end;
          width: 100%;
          position: relative;
          box-sizing: border-box;
        }
       .signatures-wrap {
          display: inline-block;
          text-align: left;
          overflow: visible !important;
          min-height: 30mm;
          padding-bottom: 20mm;
          position: relative;
        }
       .signature-blocks {
           display: flex;
           flex-direction: column;
           gap: 10px;
           align-items: flex-start;
         }
       .signature-block {
           display: flex;
           flex-direction: column;
           gap: 2px;
         }
       .signature-row {
           display: flex;
           align-items: baseline;
           height: 28px;
           line-height: 28px;
         }
        .sig-label {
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
        .sig-underline {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 220px;
          height: 28px;
          border-bottom: 1px solid #000;
          gap: 10px;
          vertical-align: baseline;
        }
        .sig-name {
          font-size: 10.5pt;
          color: #000;
          font-weight: 600;
        }
        .sig-date {
          font-size: 10.5pt;
          color: #000;
        }
        .signature-img {
          max-height: 22px;
          max-width: 80px;
          width: auto;
          height: auto;
          object-fit: contain;
          vertical-align: middle;
          background: transparent;
          filter: none;
        }
       .record-stamp {
         position: absolute;
         top: -20px;
         right: -50px;
         width: 50mm;
         height: 50mm;
         z-index: 10;
         opacity: 0.85;
         transform: rotate(-15deg);
         pointer-events: none;
         object-fit: contain;
       }
       .psych-results {
         padding-left: 2em;
         margin-top: 2px;
       }
       .psych-result-item {
          padding: 1px 0;
          color: #000;
        }
    p {
      orphans: 2;
      widows: 2;
      margin: 0;
    }
    .whitespace-pre-wrap {
      white-space: pre-wrap;
    }
    .qr-line-break {
      display: block;
      margin-top: 6px;
      text-align: left;
    }
    .treatment-qr {
      display: inline-block;
      vertical-align: top;
      text-align: center;
      margin-right: 12px;
      margin-top: 4px;
      margin-bottom: 2px;
    }
     .treatment-qr svg {
       width: 100px;
       height: 100px;
       display: block;
     }
     /* 患者拒绝项目 — 普通文字显示，不加红不加删除线 */
     .refused-item {
       color: inherit;
       text-decoration: none;
     }
    .treatment-qr-text {
      font-size: 9pt;
      color: #000;
      margin-top: 2px;
    }
  </style>
</head>
 <body style="visibility: visible !important; display: block !important;">
   ${buildPrintHeaderHtml({
    emblemUrl: nailongEmblem as unknown as string,
    title: '门诊病历',
    cnFontSize: 26,
    enFontSize: 13,
    titleFontSize: 24,
    cnLetterSpacing: '4px',
    titleLetterSpacing: '0.3em',
    hospitalBlockWidth: 340,
    titleMarginBottom: 6,
    showDivider: true,
  })}

  <div class="patient-info">
    <div class="patient-info-row">
      <div class="patient-field">
        <span class="patient-label">姓名：</span>
        <span class="patient-value">${record.patientName || ''}</span>
      </div>
      <div class="patient-field">
        <span class="patient-label">性别：</span>
        <span class="patient-value">${record.gender || ''}</span>
      </div>
      <div class="patient-field">
        <span class="patient-label">年龄：</span>
        <span class="patient-value">${record.age ? formatAge(record.age, '') : ''}</span>
      </div>
      <div class="patient-field">
        <span class="patient-label">登记号：</span>
        <span class="patient-value">${record.recordNo}</span>
      </div>
    </div>
    <div class="patient-info-row">
      <div class="patient-field">
        <span class="patient-label">科别：</span>
         <span class="patient-value dept">${deptDisplay}</span>
      </div>
      <div class="patient-field">
        <span class="patient-label">就诊日期：</span>
        <span class="patient-value">${visitDateStr}</span>
      </div>
    </div>
  </div>

   ${textSection('主　　诉：', record.chiefComplaint, true)}
  ${textSection('现　病　史：', record.presentIllness, true)}
  ${textSection('既　往　史：', record.pastHistory, true)}
  ${textSection('个　人　史：', record.personalHistory, true)}
  ${textSection('家　族　史：', record.familyHistory, true)}
  ${physicalExamHtml}
   ${(() => {
     const hasAuxText = !!auxExamPrintText;
     const hasAuxSpecialty = auxSpecialtyExamItems.length > 0;
     if (!hasAuxText && !hasAuxSpecialty) return '';
     return `<div class="section">
       <div class="section-label">辅 助 检 查：</div>
       <div class="section-body indent-text">
         ${hasAuxText ? `<div class="whitespace-pre-wrap">${auxExamPrintText}</div>` : ''}
         ${hasAuxSpecialty ? auxSpecialtyExamHtml : ''}
       </div>
     </div>`;
   })()}
   ${auxExamQrHtml ? `<div class="section"><div class="section-body indent-list"><div class="qr-line-break">${auxExamQrHtml}</div></div></div>` : ''}
  ${preliminaryDiagnosesHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
  ${healthEducationHtml}
  ${prescriptionHtml}

    <div class="signatures-row">
      ${signaturesHtml}
    </div>
  </body>
 </html>
  `;
}

/**
 * 打开病历打印预览窗口
 */
export function printClinicRecord(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
): void {
  const printWin = window.open('', '_blank', 'width=900,height=1200');
  if (!printWin) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return;
  }

  const htmlContent = buildPrintHtml(record, assessmentResults, signatureVisible);

  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();
  printWin.onload = () => {
    setTimeout(() => {
      try { printWin.focus(); printWin.print(); } catch { /* ignore */ }
    }, 200);
  };
}

/**
 * 导出门诊病历为 A4 分页图片
 */
export async function exportClinicRecordImage(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
): Promise<void> {
  const fullHtml = buildPrintHtml(record, assessmentResults, signatureVisible);

  // 提取 <style> 内容和 <body> innerHTML
  const styleMatch = fullHtml.match(/<style[\s\S]*?>([\s\S]*?)<\/style>/i);
  const styleContent = styleMatch ? styleMatch[1] : '';
  const bodyMatch = fullHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : '';

  const container = document.createElement('div');
  container.style.cssText = 'position:absolute;left:-9999px;top:0;width:210mm;padding:20mm;box-sizing:border-box;background:#fff;';

  if (styleContent) {
    const styleEl = document.createElement('style');
    styleEl.textContent = styleContent;
    container.appendChild(styleEl);
  }

  const contentWrap = document.createElement('div');
  contentWrap.innerHTML = bodyHtml;
  container.appendChild(contentWrap);

  document.body.appendChild(container);

  try {
    const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
    await exportA4PagedImages(container, { fileName: '门诊病历记录' });
  } finally {
    if (container.parentNode) container.parentNode.removeChild(container);
  }
}

export default printClinicRecord;
