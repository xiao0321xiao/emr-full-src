/**
 * 门诊病历打印工具
 * 用于在后台列表等地方直接打开打印预览
 * 逻辑与 ClinicRecordPage.tsx 中的 handlePrint 保持一致
 */
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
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
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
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
                   <img src="${sigAbsUrl}" class="signature-img" alt="${name} 签名"/>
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

  // 字段行工具函数：标签黑体 + 值宋体 + 下划线
  const LABEL_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
  const VALUE_FONT = '"SimSun", "宋体", serif';
  const LINE_HEIGHT = 2.0;
  const FIELD_GAP = '24px';

  const fieldRow = (label: string, valueHtml: string): string => `
    <div style="display:flex;align-items:baseline;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;font-size:14px;color:#000;">${label}</span>
      <span style="font-family:${VALUE_FONT};flex:1;min-width:0;border-bottom:1px solid #000;padding:0 2px 1px;text-align:left;line-height:${LINE_HEIGHT};font-size:14px;color:#000;word-break:break-all;">${valueHtml}</span>
    </div>
  `;

  const fieldCol = (label: string, valueHtml: string): string => `
    <div style="flex:1;min-width:0;display:flex;align-items:baseline;margin:4px 0;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;font-size:14px;color:#000;">${label}</span>
      <span style="font-family:${VALUE_FONT};flex:1;min-width:0;border-bottom:1px solid #000;padding:0 2px 1px;line-height:${LINE_HEIGHT};font-size:14px;color:#000;word-break:break-all;">${valueHtml}</span>
    </div>
  `;

  const sectionBlock = (label: string, bodyHtml: string, emptyFallback = true): string => {
    const body = bodyHtml || (emptyFallback ? '<span style="color:#a0aec0;">—</span>' : '');
    return `<div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
      <div style="font-family:${LABEL_FONT};font-size:14px;font-weight:normal;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">${label}</div>
      <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;text-indent:2em;white-space:pre-wrap;word-break:break-all;">${body}</div>
    </div>`;
  };

  const ageDisplay = record.age ? formatAge(record.age, '') : '';
  const ethnicity = (record as ClinicRecord & { ethnicity?: string }).ethnicity || '';
  const maritalStatus = (record as ClinicRecord & { maritalStatus?: string }).maritalStatus || '';
  const occupation = record.occupation || '';
  const nativePlace = (record as ClinicRecord & { nativePlace?: string }).nativePlace || '';
  const address = record.address || '';
  const phone = record.phone || '';
  const visitMethod = record.visitMethod || '初诊';

  // 页眉：与住院证完全一致的风格
  const headerHtml = buildPrintHeaderHtml({
    emblemUrl: hospitalEmblem,
    hospitalName: HOSPITAL_CN_NAME,
    hospitalEn: HOSPITAL_EN_NAME,
    title: '门 诊 病 历',
    titleFontSize: 32,
    titleLetterSpacing: '0.8em',
    cnFontSize: 36,
    enFontSize: 14,
    cnLetterSpacing: '0.25em',
    showDivider: true,
    dividerWidth: '1px',
    centered: true,
    hospitalBlockWidth: 420,
    titleMarginTop: 12,
    titleMarginBottom: 4,
    cnEnGap: 3,
    titleRightHtml: `<span style="font-family:'SimSun','宋体',serif;font-size:13px;color:#000;">门诊号：${record.recordNo}</span>`,
    autoLetterSpacing: true,
  });

  // 初步印象调整为 sectionBlock 风格
  const preliminaryDiagnosesFinalHtml =
    record.preliminaryImpressions && record.preliminaryImpressions.length > 0
      ? `<div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
           <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">初步诊断：</div>
           <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;padding-left:2em;">
              ${record.preliminaryImpressions
                .map((item: ClinicPreliminaryImpressionItem) => {
                  const itemExt = item as ClinicPreliminaryImpressionItem & { diseaseName?: string; suspected?: boolean; displayName?: string };
                  const name = itemExt.diseaseName ||
                    getDiseaseName({
                      diseaseKey: item.diseaseKey,
                      displayName: itemExt.displayName,
                    });
                  return `<div style="padding:1px 0;">${name}${itemExt.suspected ? '？' : ''}</div>`;
                })
               .join('')}
           </div>
         </div>`
      : '';

  // 诊断列表调整为 sectionBlock 风格
  const diagnosesFinalHtml =
    record.diagnoses && record.diagnoses.length > 0
      ? `<div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
           <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">诊  断：</div>
           <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;padding-left:2em;">
              ${record.diagnoses
                .map((item: ClinicDiagnosisItem, idx: number) => {
                  const name = getDiseaseName({
                    diseaseKey: item.diseaseKey,
                    displayName: item.displayName,
                    icd10: item.icd10,
                  });
                  return `<div style="display:flex;align-items:baseline;gap:4px;padding:1px 0;page-break-inside:avoid;"><span style="flex-shrink:0;min-width:1.5em;text-align:right;">${idx + 1}.</span><span style="flex:1;word-break:break-all;">${name}${item.isSuspected ? '？' : ''}</span></div>`;
                })
                .join('')}
           </div>
         </div>`
      : '';

  // 诊疗意见调整为 sectionBlock 风格
  const treatmentFinalHtml = hasTreatmentContent
    ? `<div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
         <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">处理意见：</div>
         <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;padding-left:2em;">
           ${treatmentItems.join('')}
         </div>
       </div>`
    : '';

  // 体格检查调整为 sectionBlock 风格
  const physicalExamFinalHtml = hasPhysicalExamContent
    ? `<div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
    <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">体格检查：</div>
    <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;padding-left:2em;">
      ${vitalSigns ? `<div style="padding:1px 0;">${vitalSigns}</div>` : ''}
      ${neuroPsychHtmlItems.length > 0
        ? `<div style="padding-top:2px;">神经精神检查：</div>
        <div style="padding-left:1.5em;">${neuroPsychHtml}</div>`
        : ''
      }
      ${specialtyExamHtml
        ? `<div style="padding-top:2px;">专科检查：</div>
        <div style="padding-left:1.5em;">${specialtyExamHtml}</div>`
        : ''
      }
      ${physExam?.notes?.trim()
        ? `<div style="padding-top:4px;padding-left:1.5em;font-style:italic;">补充说明：${physExam.notes.trim()}</div>`
        : ''
      }
    </div>
  </div>`
    : '';

  const auxExamFinalHtml = `
    <div class="section" style="margin-bottom:6px;page-break-inside:auto;break-inside:auto;">
      <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;page-break-after:avoid;break-after:avoid;margin-bottom:2px;">辅助检查：</div>
      <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;padding-left:2em;overflow:hidden;width:100%;">
        ${auxExamQrHtml
          ? `<div style="float:right;width:120px;margin-left:12px;margin-bottom:8px;text-align:center;page-break-inside:avoid;">
              ${auxExamQrHtml}
            </div>`
          : ''
        }
        ${auxExamPrintText
          ? `<div style="white-space:pre-wrap;word-break:break-all;">${auxExamPrintText}</div>`
          : '<span style="color:#a0aec0;">—</span>'
        }
      </div>
    </div>
  `;

  // 签名区调整为与住院证一致的风格
  const doctorNamesFinal = (record.doctorName || '')
    .split(/[,，、]/)
    .filter((n: string) => n && n !== '未设置');
  const displayDoctorsFinal = doctorNamesFinal.length > 0 ? doctorNamesFinal : ['乐可'];

  const signatureRows = displayDoctorsFinal.map((name: string, idx: number) => {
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

    let signatureInnerHtml: string;
    if (showSig && sigAbsUrl) {
      signatureInnerHtml = `<img src="${sigAbsUrl}" alt="${name} 签名" style="max-width:100%;max-height:36px;width:auto;height:auto;object-fit:contain;background:transparent;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}" /><span style="display:none;font-family:'KaiTi','STKaiti','楷体',serif;font-size:20px;color:#000;line-height:1;white-space:nowrap;">${name}</span>`;
    } else if (name) {
      signatureInnerHtml = `<span style="font-family:'KaiTi','STKaiti','楷体',serif;font-size:20px;color:#000;line-height:1;white-space:nowrap;">${name}</span>`;
    } else {
      signatureInnerHtml = '&nbsp;';
    }

    return `
      <div style="display:flex;align-items:flex-end;gap:0;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;padding-bottom:2px;color:#000;font-size:14px;">医师签名：</span>
        <div style="position:relative;width:150px;">
          <div style="height:44px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;">
            ${signatureInnerHtml}
          </div>
          <div style="border-bottom:1px solid #000;width:150px;"></div>
        </div>
      </div>
    `;
  }).join('');

  const signatureBlockHtml = `
    <div style="margin-top:60px;display:flex;justify-content:flex-end;align-items:flex-end;flex-wrap:wrap;gap:40px;page-break-inside:avoid;break-inside:avoid;">
      ${signatureRows}
    </div>
  `;

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
  <style>
    ${PRINT_HEADER_CSS}
    @page {
      size: A4 portrait;
      margin: 0;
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
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      background: #fff;
      padding: 20mm;
      width: 210mm;
      min-height: 297mm;
      box-sizing: border-box;
    }
    *::before, *::after {
      content: none !important;
    }
    .clinic-record-page {
      width: 100%;
      min-height: 100%;
      display: block;
      position: relative;
      box-sizing: border-box;
    }
    .clinic-record-page .print-header { margin-bottom: 6px; }
    .clinic-record-page .print-header-divider { margin-bottom: 14px; }
    .clinic-body {
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      font-family: "SimSun", "宋体", serif;
    }
    .info-row {
      display: flex;
      align-items: baseline;
      flex-wrap: nowrap;
      justify-content: space-between;
      gap: 4px 24px;
      width: 100%;
      margin: 4px 0;
    }
    .info-field {
      display: flex;
      align-items: baseline;
      flex: 1 1 0;
      min-width: 0;
    }
    .info-label {
      font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
      white-space: nowrap;
      flex-shrink: 0;
      font-size: 14px;
      color: #000;
    }
    .info-value {
      font-family: "SimSun", "宋体", serif;
      flex: 1;
      min-width: 0;
      border-bottom: 1px solid #000;
      padding: 0 2px 1px;
      line-height: 2;
      font-size: 14px;
      color: #000;
      word-break: break-all;
    }
    p {
      orphans: 2;
      widows: 2;
      margin: 0;
      padding: 0;
    }
    .whitespace-pre-wrap {
      white-space: pre-wrap;
    }
    .treatment-qr {
      display: inline-block;
      vertical-align: top;
      text-align: center;
    }
    .treatment-qr svg {
      width: 100px;
      height: 100px;
      display: block;
    }
    .refused-item {
      color: inherit;
      text-decoration: none;
    }
    .treatment-qr-text {
      font-size: 12px;
      color: #4a5568;
      margin-top: 2px;
      line-height: 1.2;
    }
    /* 处方表格 */
    .prescription-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 13px;
      margin-top: 4px;
    }
    .prescription-table th,
    .prescription-table td {
      border: 1px solid #000;
      padding: 3px 6px;
      text-align: left;
      vertical-align: middle;
      font-family: "SimSun", "宋体", serif;
    }
    .prescription-table th {
      font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
      font-weight: bold;
      background: #f7fafc;
    }
    .rx-label-section {
      font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
      font-size: 14px;
      color: #000;
      margin-bottom: 2px;
    }
    .neuro-item {
      margin-bottom: 2px;
    }
    /* 处方样式 */
    .rx-label {
      font-weight: bold;
      font-size: 14px;
      margin: 4px 0 2px 0;
      font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
      color: #000;
    }
    .section {
      margin-bottom: 6px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .section-body {
      font-size: 14px;
      color: #000;
      line-height: 1.8;
      font-family: "SimSun", "宋体", serif;
    }
    .prescription-list {
      padding-left: 1.5em;
    }
    .rx-item {
      margin-bottom: 3px;
    }
    .rx-usage {
      padding-left: 2em;
    }
    .rx-remark {
      padding-left: 2em;
      color: #4a5568;
      font-size: 13px;
    }
  </style>
</head>
<body style="visibility: visible !important; display: block !important;">
  <div class="clinic-record-page">
    <!-- 页眉 + 标题（使用 buildPrintHeaderHtml 统一构建，与住院证一致） -->
    ${headerHtml}

    <!-- 正文字段区 -->
    <div class="clinic-body">

      <!-- 第1行：姓名 / 性别 / 年龄 / 民族 -->
      <div class="info-row">
        ${fieldCol('姓　　名：', record.patientName || '&nbsp;')}
        ${fieldCol('性　　别：', record.gender || '&nbsp;')}
        ${fieldCol('年　　龄：', ageDisplay || '&nbsp;')}
        ${fieldCol('民　　族：', ethnicity || '&nbsp;')}
      </div>

      <!-- 第2行：婚否 / 职业 / 籍贯 -->
      <div class="info-row">
        ${fieldCol('婚　　否：', maritalStatus || '&nbsp;')}
        ${fieldCol('职　　业：', occupation || '&nbsp;')}
        ${fieldCol('籍　　贯：', nativePlace || '&nbsp;')}
      </div>

      <!-- 第3行：住址 / 联系电话 -->
      <div class="info-row">
        <div style="flex:2;min-width:0;display:flex;align-items:baseline;margin:4px 0;">
          <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;font-size:14px;color:#000;">住　　址：</span>
          <span style="font-family:${VALUE_FONT};flex:1;min-width:0;border-bottom:1px solid #000;padding:0 2px 1px;line-height:2;font-size:14px;color:#000;word-break:break-all;">${address || '&nbsp;'}</span>
        </div>
        ${fieldCol('联系电话：', phone || '&nbsp;')}
      </div>

      <!-- 第4行：就诊日期 / 就诊科室 / 病历类型 -->
      <div class="info-row">
        ${fieldCol('就诊日期：', visitDateStr)}
        ${fieldCol('就诊科室：', `${deptDisplay}门诊`)}
        ${fieldCol('病历类型：', visitMethod)}
      </div>

      <!-- 主诉 -->
      ${sectionBlock('主  诉：', record.chiefComplaint || '')}

      <!-- 现病史 -->
      ${sectionBlock('现 病 史：', record.presentIllness || '')}

      <!-- 既往史 -->
      ${sectionBlock('既 往 史：', record.pastHistory || '')}

      <!-- 个人史 / 家族史 两列 -->
      <div style="display:flex;gap:24px;page-break-inside:avoid;break-inside:avoid;margin-bottom:6px;">
        <div style="flex:1;min-width:0;">
          <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;margin-bottom:2px;">个 人 史：</div>
          <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.personalHistory || '<span style="color:#a0aec0;">—</span>'}</div>
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-family:${LABEL_FONT};font-size:14px;color:#000;margin-bottom:2px;">家 族 史：</div>
          <div style="font-family:${VALUE_FONT};font-size:14px;line-height:1.8;color:#000;text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.familyHistory || '<span style="color:#a0aec0;">—</span>'}</div>
        </div>
      </div>

      <!-- 体格检查 -->
      ${physicalExamFinalHtml}

      <!-- 辅助检查 -->
      ${auxExamFinalHtml}

      <!-- 初步印象 -->
      ${preliminaryDiagnosesFinalHtml}

      <!-- 诊断 -->
      ${diagnosesFinalHtml}

      <!-- 处理意见 -->
      ${treatmentFinalHtml}

      <!-- 处方 -->
      ${prescriptionHtml}

      <!-- 签名区 -->
      ${signatureBlockHtml}

    </div>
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
 * 使用 iframe + srcDoc 渲染，与屏幕预览共用同一份 buildPrintHtml，
 * 确保 DOM / CSS / A4 尺寸 / 20mm 边距 / 页眉院徽印章位置完全一致。
 */
export async function exportClinicRecordImage(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
): Promise<void> {
  const fullHtml = buildPrintHtml(record, assessmentResults, signatureVisible);

  const iframe = document.createElement('iframe');
  iframe.style.cssText =
    'position:fixed;left:-9999px;top:0;width:794px;height:0;opacity:0;pointer-events:none;z-index:-1;';
  iframe.title = '导出-门诊病历';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (!doc) {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    throw new Error('无法创建导出容器');
  }
  doc.open();
  doc.write(fullHtml);
  doc.close();

  const doExport = async () => {
    try {
      const body = iframe.contentDocument?.body;
      if (!body) throw new Error('导出内容未加载');
      body.style.height = 'auto';
      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      await exportA4PagedImages(body, { fileName: '门诊病历记录' });
      toast.success('导出图片成功');
    } catch (e: unknown) {
      logger.error('导出病历图片失败', e);
      toast.error('导出图片失败');
      throw e;
    } finally {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }
  };

  await new Promise<void>((resolve) => {
    if (iframe.contentDocument?.readyState === 'complete') {
      setTimeout(() => resolve(), 300);
    } else {
      iframe.onload = () => {
        setTimeout(() => resolve(), 300);
      };
    }
  });

  await doExport();
}

export async function exportClinicRecordPdf(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
): Promise<void> {
  const fullHtml = buildPrintHtml(record, assessmentResults, signatureVisible);

  const iframe = document.createElement('iframe');
  iframe.style.cssText =
    'position:fixed;left:-9999px;top:0;width:794px;height:0;opacity:0;pointer-events:none;z-index:-1;';
  iframe.title = '导出PDF-门诊病历';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (!doc) {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    throw new Error('无法创建导出容器');
  }
  doc.open();
  doc.write(fullHtml);
  doc.close();

  const doExport = async () => {
    try {
      const body = iframe.contentDocument?.body;
      if (!body) throw new Error('导出内容未加载');
      body.style.height = 'auto';
      const { exportPdfFromDom } = await import('@client/src/utils/print-pipeline');
      await exportPdfFromDom(body, '门诊病历记录');
      toast.success('导出PDF成功');
    } catch (e: unknown) {
      logger.error('导出病历PDF失败', e);
      toast.error('导出PDF失败');
      throw e;
    } finally {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }
  };

  await new Promise<void>((resolve) => {
    if (iframe.contentDocument?.readyState === 'complete') {
      setTimeout(() => resolve(), 300);
    } else {
      iframe.onload = () => {
        setTimeout(() => resolve(), 300);
      };
    }
  });

  await doExport();
}

export default printClinicRecord;
