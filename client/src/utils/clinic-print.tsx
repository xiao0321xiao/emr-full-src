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
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { getDepartmentDisplayName } from './department-map';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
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

function loadImageAsDataUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 160;
        canvas.height = img.naturalHeight || 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(url);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch (e) {
        resolve(url);
      }
    };
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = url;
  });
}

export async function preloadEmblemDataUrl(): Promise<string> {
  return loadImageAsDataUrl(nailongEmblem);
}

export async function preloadSignatureDataUrls(names: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const uniqueNames = [...new Set(names.filter(Boolean))];
  const entries = uniqueNames
    .map((name: string) => ({ name, url: getDoctorSignature(name) }))
    .filter((e) => e.url);
  if (entries.length === 0) return result;
  const dataUrls = await Promise.all(entries.map((e) => loadImageAsDataUrl(e.url)));
  entries.forEach((e, i) => {
    result[e.name] = dataUrls[i];
  });
  return result;
}

/**
 * 构建病历打印/导出用的完整 HTML 字符串（含 <head> 样式和 <body> 内容）
 */
export function buildPrintHtml(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
  signatureDataUrls?: Record<string, string>,
  options?: { autoPrint?: boolean; emblemDataUrl?: string; stamped?: boolean },
): string {
  const { autoPrint = false, emblemDataUrl, stamped = false } = options ?? {};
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

  // 医生签名（支持多医生 MDT）——右对齐，两列 grid，每位医生内部用子 grid 固定列宽，确保各行严格垂直对齐
  const doctorNames = (record.doctorName || '')
    .split(/[,，、]/)
    .filter((n: string) => n && n !== '未设置' && n.trim());
  const displayDoctors = doctorNames.length > 0 ? doctorNames : [];
  const stampAbsUrl = new URL(hospitalStampImg, window.location.href).href;
  const resolveSigSrc = (name: string): string => {
    if (signatureDataUrls?.[name]) return signatureDataUrls[name];
    const sigUrl = getDoctorSignature(name);
    return sigUrl ? new URL(sigUrl, window.location.href).href : '';
  };
  const signaturesHtml = `<div class="signatures-wrap" style="position: relative; overflow: visible;">
    <div class="signatures-grid">
      ${displayDoctors.length > 0
        ? displayDoctors
          .map((name: string, idx: number) => {
            const sigAbsUrl = resolveSigSrc(name);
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
            // 最后一行右对齐：不足 2 个的行从右侧开始，与上行对齐
            const lastRowCount = total % 2 === 0 ? 2 : total % 2;
            const isLastRow = idx >= total - lastRowCount;
            const colStart = (2 - lastRowCount + 1) + (idx - (total - lastRowCount));
            return `<div class="signature-item" ${isLastRow && total % 2 !== 0 ? `style="grid-column-start: ${colStart};"` : ''}>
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
          .join('')
        : `<div class="signature-item">
            <span class="sig-label">医师签名：</span>
            <span class="sig-name">&nbsp;</span>
            <span class="signature-blank"></span>
          </div>`
      }
    </div>
    ${stamped && displayDoctors.length > 0
      ? `<img src="${stampAbsUrl}" class="record-stamp" alt="医院业务专用章"/>`
      : ''
    }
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
         margin: 20mm;
       }
       @page :first {
         margin: 20mm;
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
       color: #1a202c;
       -webkit-print-color-adjust: exact;
       print-color-adjust: exact;
       background: #fff;
       width: 100%;
       padding: 0;
       box-sizing: border-box;
       margin: 0;
      }
     .a4-scroll {
       overflow-y: auto;
       overflow-x: hidden;
       scrollbar-width: none;
       -ms-overflow-style: none;
     }
     .a4-scroll::-webkit-scrollbar {
       width: 0;
       height: 0;
       display: none;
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
      gap: 10px;
    }
    .hospital-logo {
      height: 64px;
      width: 64px;
      flex: 0 0 auto;
      border-radius: 50%;
      object-fit: cover;
    }
    .hospital-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
    }
    .hospital-name {
      font-size: 24pt;
      font-weight: bold;
      color: #1a202c;
      line-height: 1.2;
      margin: 0;
      text-align: center;
      letter-spacing: 0;
      padding-left: 0;
      display: inline-block;
      font-family: "SimHei", "黑体", "STHeiti", sans-serif;
    }
    .hospital-en {
      font-size: 11pt;
      color: #4a5568;
      letter-spacing: 0.08em;
      font-family: Georgia, serif;
      margin-top: 4px;
      line-height: 1.2;
      white-space: nowrap;
      display: inline-block;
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
      white-space: nowrap;
      line-height: 1.6;
      flex-shrink: 0;
    }
    .patient-row .dept-cell {
      flex: 1 1 auto;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.6;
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
       table-layout: fixed;
       width: 100%;
       word-break: break-all;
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
          padding-bottom: 28mm;
          page-break-inside: avoid;
          break-inside: avoid;
          display: flex;
          justify-content: flex-end;
          width: 100%;
          position: relative;
          box-sizing: border-box;
        }
       .signatures-wrap {
         display: block;
         width: 100%;
         text-align: left;
       }
       .signatures-grid {
         display: grid;
           grid-template-columns: repeat(2, 1fr);
           gap: 8px 24px;
           align-items: center;
           width: 100%;
         }
         .signature-item {
           display: grid;
           grid-template-columns: auto auto auto;
           justify-content: end;
           gap: 0 6px;
           align-items: center;
           height: 62px;
           line-height: 1;
           width: 100%;
           position: relative;
           z-index: 2;
           overflow: visible;
         }
        .sig-label {
          font-size: 10.5pt;
           color: #1a202c;
          text-align: right;
          height: 60px;
          line-height: 60px;
          white-space: nowrap;
          overflow: visible;
        }
        .sig-name {
          font-size: 10.5pt;
          color: #1a202c;
          font-weight: 600;
          text-align: left;
          height: 60px;
          line-height: 60px;
          position: relative;
          z-index: 1;
        }
         .sig-image-box {
          display: flex;
          align-items: center;
          justify-content: center;
          width: auto;
          min-width: 60px;
          height: 60px;
          overflow: visible;
        }
        .signature-img {
          max-height: 60px;
          height: 60px;
          width: auto;
          object-fit: contain;
          vertical-align: middle;
          background: transparent;
          filter: contrast(1.15) brightness(0.95);
        }
        .signature-blank {
          display: inline-block;
          width: 124px;
          height: 60px;
          border-bottom: 1px solid #2d3748;
          position: relative;
          z-index: 1;
        }
       .record-stamp {
         position: absolute;
         right: 0;
         bottom: -8mm;
         width: 90px;
         height: 90px;
         z-index: 0;
         opacity: 0.85;
         pointer-events: none;
         object-fit: contain;
       }
       .signatures-wrap {
         overflow: visible !important;
         min-height: 50mm;
         padding-bottom: 30mm;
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
    .clinic-preview-scope * {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .clinic-preview-scope *::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
    }
  </style>
</head>
 <body style="visibility: visible !important; display: block !important;">
   <div class="record-header">
     <div class="hospital-row">
      <img src="${emblemDataUrl || nailongEmblem}" class="hospital-logo" alt="医院院徽" />
      <div class="hospital-text">
        <div class="hospital-name">奶龙国第一人民医院</div>
        <div class="hospital-en">NAILONGGUO FIRST PEOPLE'S HOSPITAL</div>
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
  ${prescriptionHtml}

    <div class="signatures-row">
      ${signaturesHtml}
    </div>
 <script>
(function() {
  // 中英文院名运行时等宽对齐（查看与打印模式都执行）
  // 迭代法：先保证英文基线 0.08em 不压缩，若中文更宽则逐步加宽英文；再微调中文字距
  function alignHospitalName() {
    var cnEl = document.querySelector('.hospital-name');
    var enEl = document.querySelector('.hospital-en');
    if (!cnEl || !enEl) return;

    // 重置
    cnEl.style.letterSpacing = '0';
    enEl.style.letterSpacing = '0.08em';

    var wCn = cnEl.getBoundingClientRect().width;
    var wEn = enEl.getBoundingClientRect().width;

    // 阶段1：若中文 > 英文，用迭代法加宽英文字距（英文不压缩，只扩展）
    if (wCn > wEn) {
      var enText = (enEl.textContent || '').trim();
      var enLen = enText.length;
      if (enLen > 1) {
        var enLS = parseFloat(getComputedStyle(enEl).letterSpacing) || 0;
        var enStep = 1;
        var maxIter = 50;
        while (wEn < wCn && maxIter-- > 0) {
          enLS += enStep;
          enEl.style.letterSpacing = enLS + 'px';
          wEn = enEl.getBoundingClientRect().width;
          if (wEn > wCn + 2 && enStep > 0.1) {
            enStep = enStep / 5;
          }
        }
      }
    }

    // 阶段2：迭代调整中文字距，使中文宽 ≈ 英文宽（差值 ≤ 0.3px）
    wCn = cnEl.getBoundingClientRect().width;
    wEn = enEl.getBoundingClientRect().width;
    var cnLS = 0;
    var step = 2;
    var iter = 40;
    var prevDiff = wEn - wCn;

    while (iter-- > 0 && Math.abs(wEn - wCn) > 0.3) {
      var diff = wEn - wCn;
      if (Math.abs(diff) < Math.abs(step) * 4) {
        step = step / 4;
      }
      if (diff > 0) {
        cnLS += step;
      } else {
        cnLS = Math.max(0, cnLS - step);
      }
      cnEl.style.letterSpacing = cnLS + 'px';
      wCn = cnEl.getBoundingClientRect().width;
      prevDiff = diff;
    }
  }
  function waitForReady(onReady) {
    alignHospitalName();
    var imgs = document.images;
    var imgPromises = [];
    for (var i = 0; i < imgs.length; i++) {
      (function(img) {
        imgPromises.push(new Promise(function(resolve) {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
          } else {
            img.onload = img.onerror = function() { resolve(); };
          }
          setTimeout(function() { resolve(); }, 3000);
        }));
      })(imgs[i]);
    }
    Promise.all(imgPromises).then(function() {
      if (document.fonts && document.fonts.ready) {
        return document.fonts.ready.catch(function() { return; });
      }
    }).then(function() {
      alignHospitalName();
      if (onReady) onReady();
    });
  }
  if (document.readyState === 'complete') {
    waitForReady(${autoPrint ? 'function() { setTimeout(function() { try { window.focus(); window.print(); } catch(e) {} }, 100); }' : 'null'});
  } else {
    window.addEventListener('load', function() {
      waitForReady(${autoPrint ? 'function() { setTimeout(function() { try { window.focus(); window.print(); } catch(e) {} }, 100); }' : 'null'});
    });
    document.addEventListener('DOMContentLoaded', function() {
      alignHospitalName();
      requestAnimationFrame(function() {
        requestAnimationFrame(alignHospitalName);
      });
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function() {
      alignHospitalName();
      requestAnimationFrame(alignHospitalName);
    });
  }
})();
<\script>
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
  signatureDataUrls?: Record<string, string>,
  options?: { emblemDataUrl?: string },
): void {
  const printWin = window.open('', '_blank', 'width=900,height=1200');
  if (!printWin) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return;
  }

  const htmlContent = buildPrintHtml(
    record,
    assessmentResults,
    signatureVisible,
    signatureDataUrls,
    { autoPrint: true, emblemDataUrl: options?.emblemDataUrl },
  );

  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();
}

/**
 * 导出门诊病历为图片（单张完整长图，格式与打印完全一致）
 */
export async function exportClinicRecordImage(
  record: ClinicRecord,
  assessmentResults?: ClinicAssessmentResult[],
  signatureVisible?: Record<string, boolean>,
  signatureDataUrls?: Record<string, string>,
  options?: { emblemDataUrl?: string; fileName?: string },
): Promise<void> {
  const fullHtml = buildPrintHtml(
    record,
    assessmentResults,
    signatureVisible,
    signatureDataUrls,
    { autoPrint: false, emblemDataUrl: options?.emblemDataUrl },
  );

  const styleMatch = fullHtml.match(/<style[\s\S]*?>([\s\S]*?)<\/style>/i);
  const styleContent = styleMatch ? styleMatch[1] : '';
  const bodyMatch = fullHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : '';

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;padding:20mm;box-sizing:border-box;background:#fff;z-index:-1;';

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
    const imgs = container.querySelectorAll('img');
    await Promise.all(
      Array.from(imgs).map(
        (img: HTMLImageElement) =>
          new Promise<void>((resolve) => {
            if (img.complete && img.naturalWidth > 0) {
              resolve();
              return;
            }
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }),
      ),
    );

    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_e) { /* noop */ }
    }

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => setTimeout(resolve, 300));

    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(container, {
      pixelRatio: 3,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });

    const fileName = options?.fileName || '门诊病历记录';
    const link = document.createElement('a');
    link.download = `${fileName}.png`;
    link.href = dataUrl;
    link.click();
  } finally {
    if (container.parentNode) container.parentNode.removeChild(container);
  }
}

export default printClinicRecord;
