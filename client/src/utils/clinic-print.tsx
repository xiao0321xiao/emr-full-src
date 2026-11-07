/**
 * 门诊病历打印工具
 * 用于在后台列表等地方直接打开打印预览
 * 逻辑与 ClinicRecordPage.tsx 中的 handlePrint 保持一致
 */
import { logger } from '@lark-apaas/client-toolkit/logger';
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
} from '@shared/api.interface';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { lookupFallbackIcd } from '@client/src/utils/diagnosis-icd';
import { getDiagnosisIcd10, getDiagnosisIcd11 } from '@client/src/data/clinic';
import { getGeneralDiagnosis } from '@client/src/data/general-diagnoses';
import { getDepartmentDisplayName } from './department-map';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getDrugDisplayName } from './drug-name-map';
import { formatAge } from './format-age';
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
  let icd10 = item.icd10;
  if (!icd10) {
    icd10 = getDiagnosisIcd10(item.diseaseKey);
  }
  if (!icd10) {
    const fallback = lookupFallbackIcd(item.customName || item.displayName || getDiagnosisDisplayName(item.diseaseKey));
    if (fallback) icd10 = fallback;
  }
  let icd11: string | undefined;
  if (item.diseaseKey?.startsWith('icd11:')) {
    icd11 = item.subtype || item.diseaseKey.slice(6);
  } else {
    icd11 = getDiagnosisIcd11(item.diseaseKey) || getGeneralDiagnosis(item.diseaseKey)?.icd11;
  }
  const parts: string[] = [];
  if (icd10) parts.push(`ICD-10：${icd10}`);
  if (icd11) parts.push(`ICD-11：${icd11}`);
  if (parts.length > 0) {
    return `${base}（${parts.join('；')}）`;
  }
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

  // 初步印象 HTML
  const preliminaryDiagnosesHtml =
    record.preliminaryImpressions && record.preliminaryImpressions.length > 0
      ? `<div class="section">
           <div class="section-label">初步印象：</div>
           <div class="section-body indent-list">
              ${record.preliminaryImpressions
                .map((item: ClinicPreliminaryImpressionItem) => {
                  const itemExt = item as ClinicPreliminaryImpressionItem & { diseaseName?: string; suspected?: boolean; displayName?: string };
                  const name = itemExt.diseaseName ||
                    getDiseaseName({
                      diseaseKey: item.diseaseKey,
                      displayName: itemExt.displayName,
                    });
                  return `<div>${name}${itemExt.suspected ? '？' : ''}</div>`;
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

  // 诊疗意见 HTML：按治疗计划分类展示
  const treatmentItems: string[] = [];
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

  if (drugs.length > 0) {
    treatmentItems.push(
      `<div>药物治疗：${drugs
        .map((t: ClinicTreatmentItem) => {
          const d = t as { dosage?: string; usage?: string; frequency?: string; specLabel?: string };
          const spec = d.specLabel ? `（${d.specLabel}）` : '';
          const usage = [d.dosage, d.usage, d.frequency].filter(Boolean).join('，');
          return `${t.name}${spec}${usage ? `，${usage}` : ''}`;
        })
        .join('、')}</div>`,
    );
  }

  if (surgeries.length > 0) {
    treatmentItems.push(
      `<div>手术：${surgeries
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
          const base = parts.length > 0
            ? `${s.name}（${parts.join('，')}）`
            : s.name;
          const suffix = sd.refused ? '（患者拒绝）' : '';
          return `${base}${suffix}`;
        })
        .join('、')}</div>`,
    );
  }

  if (psychotherapies.length > 0) {
    treatmentItems.push(
      `<div>心理治疗：${psychotherapies
        .map((t: ClinicTreatmentItem) => t.name)
        .join('、')}</div>`,
    );
  }

  if (physicals.length > 0) {
    treatmentItems.push(
      `<div>物理治疗：${physicals
        .map((t: ClinicTreatmentItem) => t.name)
        .join('、')}</div>`,
    );
  }

  if (nursings.length > 0) {
    treatmentItems.push(
      `<div>护理与照护：${nursings
        .map((t: ClinicTreatmentItem) => t.name)
        .join('、')}</div>`,
    );
  }

  if (exams.length > 0) {
    treatmentItems.push(
      `<div>相关检查：${exams
        .map((t: ClinicTreatmentItem) => t.name)
        .join('、')}</div>`,
    );
  }

  if (generals.length > 0) {
    treatmentItems.push(
      `<div>其他治疗：${generals
        .map((t: ClinicTreatmentItem) => {
          const extra = t as { refused?: boolean };
          const suffix = extra.refused ? '（患者拒绝）' : '';
          return `${t.name}${suffix}`;
        })
        .join('、')}</div>`,
    );
  }

  if (record.nonDrugTreatment) {
    treatmentItems.push(
      `<div class="whitespace-pre-wrap">${record.nonDrugTreatment}</div>`,
    );
  }
  if (record.healthEducation) {
    treatmentItems.push(
      `<div class="whitespace-pre-wrap">${record.healthEducation}</div>`,
    );
  }

  // 心理测评量表：整合进辅助检查（不再作为独立区块）
  // 旧数据兼容：从 treatmentPlan 的 psychological-assessment 项读取量表
  const psychItem = treatmentPlan.find(
    (t: ClinicTreatmentItem) => t.key === 'psychological-assessment',
  );
  // 优先使用 auxiliaryExamScales 字段，兼容旧数据（从 treatmentPlan 的 psychological-assessment 项读取）
  let psychScaleKeys: string[] = effectiveAuxExamScales;
  if (psychScaleKeys.length === 0 && psychItem?.details) {
    const rawDetails = convertScaleDetailsToChinese(psychItem.details);
    psychScaleKeys = extractScaleKeysFromText(rawDetails);
  }
  const safeResults = assessmentResults ?? [];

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
  // 从辅助检查文本中提取所有心理测评量表keys（用于二维码判断）
  const auxExamScaleKeys = extractScaleKeysFromText(auxExamRaw || '');
  // 合并：只有当辅助检查文本中没有量表行时，才添加psychAuxExamLines（兼容旧数据）
  const extraPsychLines = auxExamScaleKeys.length > 0 ? [] : psychAuxExamLines;
  const allAuxExamLines = [...auxExamLines, ...extraPsychLines];
  const auxExamPrintText = allAuxExamLines.join('\n');
  const allScaleKeys = Array.from(new Set([...auxExamScaleKeys, ...psychScaleKeys]));
  const allScalesCompleted =
    allScaleKeys.length > 0 &&
    allScaleKeys.filter((k: string) =>
      safeResults.some((r: ClinicAssessmentResult) =>
        r.scaleKey?.toLowerCase() === k.toLowerCase(),
      ),
    ).length === allScaleKeys.length;
  // 二维码：放到辅助检查区末尾
  let auxExamQrHtml = '';
  if (allScaleKeys.length > 0 && !allScalesCompleted) {
    const auxPatientParams = new URLSearchParams({
      scales: allScaleKeys.join(','),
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

  // 诊疗意见区块：心理测评已移至辅助检查区，诊疗意见区不再显示二维码
  const hasTreatmentContent = treatmentItems.length > 0;
  const treatmentHtml = hasTreatmentContent
    ? `<div class="section">
         <div class="section-label">诊 疗 意 见：</div>
         <div class="section-body indent-list">
           ${treatmentItems.join('')}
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
      .map((item) => `
        <div class="neuro-item">
          <div>${item.category ? `${item.category}：` : ''}${item.name}：${item.result || '待查'}</div>
        </div>`)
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
    .filter((n: string) => n && n !== '未设置');
  const displayDoctors = doctorNames.length > 0 ? doctorNames : ['乐可'];
  const signaturesHtml = `<div class="signatures-wrap">
    <div class="signatures-grid">
      ${displayDoctors
        .map((name: string, idx: number) => {
          const sigUrl = getDoctorSignature(name);
          const sigAbsUrl = sigUrl ? new URL(sigUrl, window.location.href).href : '';
          const hasSig = hasDoctorSignature(name);
          const hiddenSet = new Set(record.signatureHidden ?? []);
          let visible: boolean;
          if (signatureVisible) {
            visible = signatureVisible[name] !== false;
          } else {
            visible = hasSig && !hiddenSet.has(name);
          }
          const showSig = hasSig && visible;
           const total = displayDoctors.length;
           // 最后一行右对齐：不足 3 个的行从右侧开始，与上行对齐
           const lastRowCount = total % 3 === 0 ? 3 : total % 3;
           const isLastRow = idx >= total - lastRowCount;
           const colStart = (3 - lastRowCount + 1) + (idx - (total - lastRowCount));
           return `<div class="signature-item" ${isLastRow && total % 3 !== 0 ? `style="grid-column-start: ${colStart};"` : ''}>
            <span class="sig-label">医师签名：</span>
            <span class="sig-name">${name}</span>
            ${showSig
              ? `<span class="sig-image-box">
                   <img src="${sigAbsUrl}" class="signature-img" alt="${name} 签名" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"/>
                   <span class="signature-fallback-text" style="display:none;font-family:STKaiti,KaiTi,楷体,serif;font-size:20px;color:#1a202c;line-height:1;">${name}</span>
                 </span>`
              : `<span class="signature-blank"></span>`
            }
          </div>`;
        })
        .join('')}
    </div>
  </div>`;

   // 科室显示
   const deptDisplay = getDepartmentDisplayName(record.department);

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
     /* 屏幕显示：灰底画布 + 多页 A4 堆叠 */
     body {
       font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
       font-size: 10.5pt;
       line-height: 1.6;
       color: #1a202c;
       -webkit-print-color-adjust: exact;
       print-color-adjust: exact;
       background: #e5e7eb;
       padding: 24px 0;
     }
     /* A4 纸张：屏幕上堆叠展示 */
     .a4-page {
       width: 794px;
       min-height: 1123px;
       margin: 0 auto 24px auto;
       padding: 20mm;
       background: #fff;
       box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 8px 24px rgba(0, 0, 0, 0.08);
       box-sizing: border-box;
       position: relative;
     }
     .a4-page:last-child {
       margin-bottom: 0;
     }
     /* 分页视口：每页裁剪对应内容区域 */
     .a4-page-viewport {
       position: relative;
       width: 100%;
       overflow: hidden;
     }
     .a4-page-viewport .a4-page-content {
       position: absolute;
       top: 0;
       left: 0;
       width: 100%;
     }
     /* 页码页脚 */
     .page-footer {
       position: absolute;
       bottom: 8mm;
       left: 0;
       right: 0;
       text-align: center;
       font-size: 12px;
       color: #666;
       font-family: SimSun, 宋体, serif;
     }
     /* 打印模式：恢复 A4 打印版式，去掉屏幕堆叠样式 */
     @media print {
       body {
         background: #fff !important;
         padding: 0 !important;
       }
       .a4-page {
         box-shadow: none !important;
         margin: 0 !important;
         padding: 0 !important;
         width: 100% !important;
         min-height: auto !important;
         page-break-after: always;
         break-after: page;
       }
       .a4-page:last-child {
         page-break-after: auto;
         break-after: auto;
       }
       .a4-page-viewport {
         overflow: visible !important;
         height: auto !important;
       }
       .a4-page-viewport .a4-page-content {
         position: static !important;
         transform: none !important;
       }
       .page-footer {
         display: none !important;
       }
     }
    .record-header {
      margin-bottom: 4px;
      break-after: avoid;
      page-break-after: avoid;
      position: relative;
    }
    .hospital-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }
    .hospital-logo {
      height: 70px;
      width: 70px;
      flex-shrink: 0;
      border-radius: 50%;
      object-fit: cover;
    }
    .hospital-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .hospital-name {
      font-size: 24pt;
      font-weight: bold;
      color: #1a202c;
      line-height: 1.2;
      margin: 0;
    }
    .hospital-en {
      font-size: 11pt;
      color: #4a5568;
      letter-spacing: 0.18em;
      font-family: Georgia, serif;
      margin-top: 4px;
      line-height: 1.2;
    }
    .record-title {
      text-align: center;
      font-size: 18pt;
      font-weight: bold;
      letter-spacing: 0.3em;
      color: #1a202c;
      margin-top: 8px;
    }
    .patient-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      font-size: 10pt;
      line-height: 1.3;
      padding: 3px 0;
      border-top: 1px solid #2d3748;
      border-bottom: 1px solid #2d3748;
    }
    .patient-row.second {
      border-top: none;
    }
    .patient-row span {
      white-space: normal;
      word-break: break-all;
      line-height: 1.5;
    }
    .patient-row .dept-cell {
      flex: 1;
      min-width: 0;
      white-space: normal;
      word-break: break-all;
      overflow-wrap: break-word;
      line-height: 1.5;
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
       font-weight: normal;
       color: #1a202c;
       display: inline-block;
       margin-bottom: 2px;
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
      color: #1a202c;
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
      color: #4a5568;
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
      color: #4a5568;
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
          page-break-inside: avoid;
          break-inside: avoid;
          display: flex;
          justify-content: flex-end;
          width: 100%;
        }
       .signatures-wrap {
          display: inline-block;
          text-align: left;
        }
       .signatures-grid {
           display: grid;
           grid-template-columns: repeat(3, 200px);
           gap: 2px 10px;
           align-items: center;
           justify-content: end;
         }
         .signature-item {
           display: grid;
           grid-template-columns: 78px 52px 62px;
           gap: 0 4px;
           align-items: center;
           height: 36px;
           line-height: 1;
           width: 200px;
         }
        .sig-label {
          font-size: 10.5pt;
          color: #1a202c;
          text-align: right;
          height: 36px;
          line-height: 36px;
          white-space: nowrap;
          overflow: visible;
        }
        .sig-name {
          font-size: 10.5pt;
          color: #1a202c;
          font-weight: 600;
          text-align: center;
          height: 36px;
          line-height: 36px;
        }
        .sig-image-box {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          height: 36px;
          overflow: hidden;
        }
        .signature-img {
          height: 28px;
          width: auto;
          max-width: 100%;
          object-fit: contain;
          vertical-align: middle;
          background: transparent;
          filter: none;
        }
        .signature-blank {
          display: inline-block;
          width: 100%;
          height: 36px;
          border-bottom: 1px solid #2d3748;
        }
       .psych-results {
         padding-left: 2em;
         margin-top: 2px;
       }
       .psych-result-item {
          padding: 1px 0;
          color: #1a202c;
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
      color: #4a5568;
      margin-top: 2px;
    }
  </style>
</head>
 <body style="visibility: visible !important; display: block !important;">
   <div class="a4-page">
     <div id="doc-content" class="a4-doc-inner">
   <div class="record-header">
    <div class="hospital-row">
      <img src="${nailongEmblem}" class="hospital-logo" alt="医院院徽" />
      <div class="hospital-text">
        <div class="hospital-name">奶龙国第一人民医院</div>
        <div class="hospital-en">奶龙国第一人民医院</div>
      </div>
    </div>
    <div class="record-title">门（急）诊病历</div>
  </div>

  <div class="patient-row">
    <span>姓名：${record.patientName || '____________'}</span>
    <span>年龄：${record.age ? formatAge(record.age, '') : '________'}</span>
    <span style="white-space: nowrap;">性别：${record.gender || '____'}</span>
    <span>登记号：${record.recordNo}</span>
  </div>
     <div class="patient-row second">
       <span class="dept-cell">就诊科室：${deptDisplay}门诊</span>
       <span>就诊日期：${visitDateStr}</span>
     </div>

   ${textSection('主　　诉：', record.chiefComplaint, true)}
  ${textSection('现　病　史：', record.presentIllness, true)}
  ${textSection('既　往　史：', record.pastHistory, true)}
  ${textSection('个　人　史：', record.personalHistory, true)}
  ${textSection('家　族　史：', record.familyHistory, true)}
  ${physicalExamHtml}
   ${textSection('辅 助 检 查：', auxExamPrintText || '', true)}
   ${auxExamQrHtml ? `<div class="section"><div class="section-body indent-list"><div class="qr-line-break">${auxExamQrHtml}</div></div></div>` : ''}
  ${preliminaryDiagnosesHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
  ${prescriptionHtml}

    <div class="signatures-row">
      ${signaturesHtml}
    </div>
     </div><!-- /#doc-content -->
     <div class="page-footer">第 1 页 / 共 1 页</div>
   </div><!-- /.a4-page -->

   <script>
   (function() {
     var isIframe = false;
     try {
       isIframe = window.top !== window.self && !!window.frameElement;
     } catch (_e) {
       // 跨域时默认按非 iframe 处理
       isIframe = false;
     }

     function afterImagesLoaded(callback) {
       var imgs = document.querySelectorAll('img');
       if (imgs.length === 0) {
         callback();
         return;
       }
       var pending = imgs.length;
       var done = false;
       function check() {
         if (done) return;
         pending -= 1;
         if (pending <= 0) {
           done = true;
           callback();
         }
       }
       imgs.forEach(function(img) {
         if (img.complete) {
           check();
         } else {
           img.addEventListener('load', check);
           img.addEventListener('error', check);
         }
       });
       // 最多等 3 秒，避免某张图卡住
       setTimeout(function() {
         if (!done) {
           done = true;
           callback();
         }
       }, 3000);
     }

     function resizeIframe() {
       if (!isIframe) return;
       try {
         var iframe = window.frameElement;
         if (iframe && iframe.style) {
           requestAnimationFrame(function() {
             try {
               var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) + 20;
               iframe.style.height = h + 'px';
             } catch (_e) { /* ignore */ }
           });
         }
       } catch (_e) { /* ignore */ }
     }

     function paginate() {
       try {
         var content = document.getElementById('doc-content');
         if (!content) return;

         var PAPER_HEIGHT = 1123;
         var PADDING_TOP_BOTTOM = 2 * 76;
         var FOOTER_SPACE = 32;
         var pageInnerHeight = PAPER_HEIGHT - PADDING_TOP_BOTTOM - FOOTER_SPACE;

         var contentHeight = content.scrollHeight;
         var totalPages = Math.max(1, Math.ceil(contentHeight / pageInnerHeight));

         // 单页：更新页码即可
         if (totalPages <= 1) {
           var footer = document.querySelector('.a4-page .page-footer');
           if (footer) footer.textContent = '第 1 页 / 共 1 页';
           resizeIframe();
           return;
         }

         // 多页：视口裁剪 + translateY 堆叠
         var firstPage = document.querySelector('.a4-page');
         var stackContainer = document.createElement('div');
         stackContainer.className = 'a4-stack';

         for (var i = 0; i < totalPages; i++) {
           var page = document.createElement('div');
           page.className = 'a4-page';

           var viewport = document.createElement('div');
           viewport.className = 'a4-page-viewport';
           viewport.style.height = pageInnerHeight + 'px';

           var contentClone = content.cloneNode(true);
           contentClone.id = '';
           contentClone.className = 'a4-page-content';
           contentClone.style.transform = 'translateY(' + (-i * pageInnerHeight) + 'px)';

           viewport.appendChild(contentClone);
           page.appendChild(viewport);

           var pageFooter = document.createElement('div');
           pageFooter.className = 'page-footer';
           pageFooter.textContent = '第 ' + (i + 1) + ' 页 / 共 ' + totalPages + ' 页';
           page.appendChild(pageFooter);

           stackContainer.appendChild(page);
         }

         firstPage.parentNode.replaceChild(stackContainer, firstPage);
         resizeIframe();
       } catch (_err) {
         // 分页失败时保持原单页展示，仍尝试自适应高度
         resizeIframe();
       }
     }

     function init() {
       if (isIframe) {
         // iframe 内嵌模式：等图片加载完再分页（保证高度测量准确）
         afterImagesLoaded(paginate);
       } else {
         // 独立窗口/打印模式：不做 JS 分页，保持原生 @page 打印分页
         // 隐藏屏幕页脚（打印时由浏览器控制分页）
         var footer = document.querySelector('.page-footer');
         if (footer) footer.style.display = 'none';
       }
     }

     if (document.readyState === 'complete') {
       init();
     } else {
       window.addEventListener('load', init);
     }
   })();
   </script>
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
    logger.warn('打印窗口被浏览器拦截');
    window.print();
    return;
  }

  const htmlContent = buildPrintHtml(record, assessmentResults, signatureVisible);

  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();

  const tryPrint = (): void => {
    if (printWin.closed) return;
    // 内容未写入完成时不打印（防止空白页）
    try {
      if (!printWin.document.body || printWin.document.body.innerHTML.length < 50) {
        return;
      }
    } catch (_e) {
      return;
    }
    try {
      printWin.focus();
      printWin.print();
    } catch (e) {
      logger.warn('打印窗口打印失败', e);
    }
  };

  // 即时尝试：document.close 后下一帧立即检查是否可打印
  // （不会打印空白因为 tryPrint 会检查 body 内容长度）
  setTimeout(tryPrint, 0);

  let onloadTimer: ReturnType<typeof setTimeout> | null = null;
  let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
  let hasPrinted = false;

  const cleanupAndClose = (): void => {
    if (onloadTimer) {
      clearTimeout(onloadTimer);
      onloadTimer = null;
    }
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    try {
      printWin.removeEventListener('afterprint', closeAfterPrint);
    } catch (_e) {
      // ignore
    }
    try {
      printWin.close();
    } catch (_e) {
      // ignore
    }
  };

  const closeAfterPrint = (): void => {
    if (hasPrinted) return;
    hasPrinted = true;
    cleanupAndClose();
  };

  printWin.addEventListener('afterprint', closeAfterPrint);

  printWin.onload = () => {
    // 等待所有图片（含签名图）加载完成后再打印
    const imgs = printWin.document.querySelectorAll('img');
    let pending = imgs.length;
    const tryPrintWhenReady = (): void => {
      if (pending <= 0) {
        tryPrint();
        return;
      }
      // 有未加载的图片，等它们 onload
      imgs.forEach((img) => {
        if (img.complete) {
          pending -= 1;
        } else {
          img.onload = () => {
            pending -= 1;
            if (pending <= 0) tryPrint();
          };
          img.onerror = () => {
            pending -= 1;
            if (pending <= 0) tryPrint();
          };
        }
      });
      // 所有都已 complete 的情况
      if (pending <= 0) tryPrint();
    };
    // 最多等 2s，避免某张图卡住
    onloadTimer = setTimeout(() => {
      if (!hasPrinted) tryPrint();
    }, 2000);
    tryPrintWhenReady();
  };
  fallbackTimer = setTimeout(() => {
    if (!printWin.closed) {
      tryPrint();
    }
  }, 1500);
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
  container.style.cssText = 'position:absolute;left:-9999px;top:0;width:210mm;padding:18mm 20mm;box-sizing:border-box;background:#fff;';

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
