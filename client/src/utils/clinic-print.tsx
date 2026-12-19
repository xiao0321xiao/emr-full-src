/**
 * 门诊病历打印工具
 * 用于在后台列表等地方直接打开打印预览
 * 逻辑与 ClinicRecordPage.tsx 中的 handlePrint 保持一致
 */
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { resolveShareUrl } from '@client/src/utils/share-url';
import { getClinicDepartmentDisplay } from '@client/src/data/departments-extra';
import { QRCodeSVG } from 'qrcode.react';
import { renderToStaticMarkup } from 'react-dom/server';
import type {
  ClinicRecord,
  ClinicPreliminaryImpressionItem,
  ClinicTreatmentItem,
  ClinicPrescriptionItem,
  ClinicPhysicalExam,
  ClinicAssessmentResult,
  ClinicSpecialtyExamItem,
} from '@shared/api.interface';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { getScaleAssessor } from '@client/src/data/scales';
import { normalizeDiagnosisList, resolveDiagnosisItemName } from '@client/src/utils/icd-diagnosis-map';
import type { CustomDiagnosis } from '@shared/api.interface';
import { buildCustomNameLookup } from '@client/src/hooks/use-custom-diagnoses';
import { getDepartmentDisplayName } from './department-map';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import hospitalStampImg from '@client/src/assets/hospital-stamp.png';
import {
  buildDocumentHeaderHtml,
  DOCUMENT_HEADER_CSS,
} from '@client/src/components/print/DocumentPrintHeader';
import { getDrugDisplayName } from './drug-name-map';
import { formatAge } from './format-age';
import { extractScaleKeysFromText, convertScaleDetailsToChinese, getAssessmentScaleDisplayName, decodeAuxExamScalesFromText, stripSelfClinicianSuffix, cleanPendingMarkers, normalizeAuxExamText, formatPrescriptionDisplay, readScaleSelfKeys, type PrescriptionItem } from '@client/src/data/clinic';
import {
  walkAndInlineStyles,
  preloadImagesToDataUrl,
  resetScroll,
  waitForLayoutStable,
} from './export-a4-image';
import type { OverlayImage } from './export-a4-image';
import { logger } from '@lark-apaas/client-toolkit/logger';

const parseVisitDateParts = (
  value?: string,
): { y: number; mo: number; d: number; h: number | null; mi: number | null } | null => {
  if (!value) return null;
  const match = value.match(
    /(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/,
  );
  if (!match) return null;
  return {
    y: Number(match[1]),
    mo: Number(match[2]),
    d: Number(match[3]),
    h: match[4] !== undefined ? Number(match[4]) : null,
    mi: match[5] !== undefined ? Number(match[5]) : null,
  };
};

const formatVisitDate = (dateStr: string): string => {
  const visit = parseVisitDateParts(dateStr);
  if (!visit) return dateStr || '—';
  const y = visit.y;
  const m = String(visit.mo).padStart(2, '0');
  const d = String(visit.d).padStart(2, '0');
  // 只有就诊日期本身带时间时才显示时分，绝不用当前时钟补时间
  if (visit.h === null || visit.mi === null) return `${y}年${m}月${d}日`;
  const h = String(visit.h).padStart(2, '0');
  const min = String(visit.mi).padStart(2, '0');
  return `${y}年${m}月${d}日 ${h}时${min}分`;
};

const getDiseaseName = (item: {
  diseaseKey: string;
  displayName?: string;
  name?: string;
  customName?: string;
  diseaseName?: string;
  icd10?: string;
  subtype?: string;
  severity?: string;
  episodeType?: string;
}): string => {
  return resolveDiagnosisItemName(item) || item.diseaseKey || '';
};

/**
 * 格式化单个量表结果显示：量表名：分数 级别（日期）
 */
const formatScaleResult = (
  displayName: string,
  result: ClinicAssessmentResult,
): string => {
  // 剥离重复的【已查】/[已查] 前缀
  let cleanName = displayName;
  while (cleanName.startsWith('【已查】') || cleanName.startsWith('[已查]')) {
    if (cleanName.startsWith('【已查】')) {
      cleanName = cleanName.slice(4);
    } else {
      cleanName = cleanName.slice(5);
    }
  }
  const dateStr = result.createdAt
    ? result.createdAt.slice(0, 10)
    : '';
  const dateSuffix = dateStr ? `（${dateStr}）` : '';
  const scoreText = typeof result.totalScore === 'number' ? `${result.totalScore}分` : '-';
  return `【已查】${cleanName}：${scoreText} ${result.resultLevel}${dateSuffix}`;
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

/**
 * 把辅助检查文本里的心理量表行按真实测评结果改写成【已查】+分数/等级/日期。
 * 没有结果的量表行保持【待查】，非量表行原样返回。
 * 供门诊咨询记录等自建文书模板复用，保证与病历页打印口径一致。
 */
export function enrichAuxExamScaleLines(
  text: string,
  results: ClinicAssessmentResult[],
): string {
  if (!text || results.length === 0) return text;
  return text
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      const hasStatus = /^(\d+[.、]\s*)?[【[]?(待查|已查)[】\]]?/.test(trimmed);
      const keys = extractScaleKeysFromText(trimmed);
      if (!hasStatus && keys.length === 0) return line;
      const idx = trimmed.indexOf('：');
      let pureName = (idx === -1 ? trimmed : trimmed.slice(0, idx)).trim();
      pureName = pureName.replace(/^\d+[.、]\s*/, '');
      for (const p of ['【待查】', '[待查]', '【已查】', '[已查]']) {
        if (pureName.startsWith(p)) {
          pureName = pureName.slice(p.length).trim();
          break;
        }
      }
      pureName = pureName.replace(/（扫码测评）$/, '').trim();
      if (!pureName) return line;
      const resultText = appendResultsToScaleNames(pureName, results);
      if (resultText !== pureName) return resultText;
      return /【待查】|\[待查\]/.test(trimmed) ? `【待查】${pureName}` : trimmed;
    })
    .join('\n');
};

/**
 * 正式病历里不出现「（扫码测评）」这类工作流标注，也不出现「（自评）/（他评）」
 * 这类评定角色后缀（角色由检查单状态列表达，且医生可把他评改成患者作答，
 * 落库文本里的「他评」会与实际不符）。
 */
export const stripAuxScaleAnnotations = (line: string): string =>
  line
    .replace(/[（(]扫码测评[）)]/g, '')
    .replace(/[（(](?:自评|他评)[）)]/g, '')
    .replace(/[ \t]+$/g, '');

const dedupAuxExam = (text: string): string => {
  if (!text) return text;
  const lines = text.split('\n').filter((l) => l.trim());
  const seen = new Map<
    string,
    { name: string; line: string; nameLen: number; hasResult: boolean }
  >();
  for (const line of lines) {
    const idx = line.indexOf('：');
    const rawName = (idx === -1 ? line : line.slice(0, idx)).trim();
    // 先剥掉【待查】/【已查】等状态前缀，避免同一检查项因状态不同被当成两条
    const cleanName = rawName
      .replace(/^【待查】|^\[待查\]|^【已查】|^\[已查\]/g, '')
      .replace(/（扫码测评）/g, '')
      .trim();
    if (!cleanName) continue;
    const shortKey = cleanName.replace(/（.*?）/g, '').trim().toLowerCase();
    const hasResult = idx !== -1 && line.slice(idx + 1).trim().length > 0;
    const existing = seen.get(shortKey);
    if (
      !existing ||
      cleanName.length > existing.nameLen ||
      (hasResult && !existing.hasResult)
    ) {
      seen.set(shortKey, {
        name: cleanName,
        line,
        nameLen: cleanName.length,
        hasResult,
      });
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
  return loadImageAsDataUrl(NAILONG_EMBLEM_DATA_URL);
}

async function overlayEmblemOnPng(pngDataUrl: string, canvasWidth: number, canvasHeight: number): Promise<string> {
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(pngDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

      const emblemImg = new Image();
      emblemImg.onload = () => {
        if (emblemImg.naturalWidth > 0) {
          // 院徽坐标：按 A4 页眉左侧位置，pixelRatio=3 时换算
          // 64px (CSS) * 3 = 192px (canvas)，位置 x≈151*(canvasWidth/794) 附近
          const pixelRatio = canvasWidth / 794;
          const emblemSize = Math.round(64 * pixelRatio);
          const emblemX = Math.round(60 * pixelRatio);
          const emblemY = Math.round(52 * pixelRatio);
          ctx.globalCompositeOperation = 'source-over';
          ctx.drawImage(emblemImg, emblemX, emblemY, emblemSize, emblemSize);
        }
        resolve(canvas.toDataURL('image/png'));
      };
      emblemImg.onerror = () => {
        resolve(canvas.toDataURL('image/png'));
      };
      emblemImg.src = NAILONG_EMBLEM_DATA_URL;
    };
    img.onerror = () => resolve(pngDataUrl);
    img.src = pngDataUrl;
  });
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
  options?: {
    autoPrint?: boolean;
    emblemDataUrl?: string;
    stamped?: boolean;
    customDiagnoses?: CustomDiagnosis[];
  },
): string {
  const { autoPrint = false, emblemDataUrl, stamped = false, customDiagnoses } = options ?? {};
  const customNameLookup = buildCustomNameLookup(customDiagnoses);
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
  // 兼容历史数据：初步印象可能是数组、单个对象，或已经存成字符串。
  const prelimToList = (value: unknown): ClinicPreliminaryImpressionItem[] => {
    if (Array.isArray(value)) return value as ClinicPreliminaryImpressionItem[];
    if (typeof value === 'string') {
      const text = value.trim();
      if (!text) return [];
      // 旧数据把初步印象序列化成了 JSON 字符串，直接当文本会打印出一整段 JSON
      if ((text.startsWith('[') && text.endsWith(']')) || (text.startsWith('{') && text.endsWith('}'))) {
        try {
          return prelimToList(JSON.parse(text));
        } catch {
          return [{ customName: text } as ClinicPreliminaryImpressionItem];
        }
      }
      return [{ customName: text } as ClinicPreliminaryImpressionItem];
    }
    return value && typeof value === 'object' ? [value as ClinicPreliminaryImpressionItem] : [];
  };
  const prelimFromMain = prelimToList(record.preliminaryImpressions);
  const prelimFromLegacy = prelimToList(
    (record as unknown as { preliminaryDiagnoses?: unknown }).preliminaryDiagnoses,
  );
  const prelimRaw = prelimFromMain.length > 0 ? prelimFromMain : prelimFromLegacy;
  const normalizedPrelim = normalizeDiagnosisList(
    prelimRaw.map((item: ClinicPreliminaryImpressionItem) => {
      const ext = item as ClinicPreliminaryImpressionItem & { displayName?: string; diseaseName?: string; suspected?: boolean; isSuspected?: boolean; customName?: string; name?: string };
      return {
        diseaseKey: item.diseaseKey || '',
        diseaseName: ext.diseaseName,
        displayName: ext.displayName,
        name: ext.name,
        customName: ext.customName,
        isSuspected: ext.suspected ?? ext.isSuspected ?? false,
      };
    }),
    { customNameLookup },
  );
  const prelimListHtml = normalizedPrelim.length > 0
    ? normalizedPrelim
      .map((item, idx: number) => {
        return `<div><span class="diag-num">${idx + 1}.</span><span class="diag-name">${item.name}${item.isSuspected && !/[？?]$/.test(item.name) ? '？' : ''}</span></div>`;
      })
      .join('')
    : '';
  const preliminaryDiagnosesHtml = normalizedPrelim.length > 0
    ? `
    <div class="section">
      <div class="section-label">初步印象：</div>
      <div class="section-body number-list">
        ${prelimListHtml}
      </div>
    </div>`
    : '';

  // 诊断列表 HTML
  // 旧数据里 diagnoses / treatmentPlan / prescriptions 可能被存成对象或字符串，
  // 统一先规整成数组，避免打印页整页渲染失败。
  const asArray = <T,>(value: unknown): T[] => {
    if (Array.isArray(value)) return value as T[];
    if (typeof value === 'string') return value.trim() ? [value as T] : [];
    return value && typeof value === 'object' ? [value as T] : [];
  };
  const normalizedDiagnoses = normalizeDiagnosisList(asArray(record.diagnoses), { customNameLookup });
  const diagnosisList = normalizedDiagnoses.length > 0
    ? normalizedDiagnoses
      .map((item, idx: number) => {
        return `<div><span class="diag-num">${idx + 1}.</span><span class="diag-name">${item.name}${item.isSuspected && !/[？?]$/.test(item.name) ? '？' : ''}</span></div>`;
      })
      .join('')
    : '';
  const diagnosesHtml = normalizedDiagnoses.length > 0
    ? `
    <div class="section">
      <div class="section-label">诊  断：</div>
      <div class="section-body number-list">
        ${diagnosisList}
      </div>
    </div>`
    : '';

  // 诊疗意见 HTML：按治疗计划分类展示，旧数据 type=general 时按 key/name 归入对应小节
  const treatmentPlan = asArray<ClinicTreatmentItem>(record.treatmentPlan);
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

  const treatmentSections = new Map<string, string[]>();
  const addTreatmentSection = (label: string, body: string) => {
    const text = String(body || '').trim();
    if (!text) return;
    const list = treatmentSections.get(label) ?? [];
    list.push(text);
    treatmentSections.set(label, list);
  };

  const inferGeneralLabel = (t: ClinicTreatmentItem): string => {
    const key = String((t as ClinicTreatmentItem & { key?: string }).key || '').toLowerCase();
    const name = String(t.name || '');
    if (key === 'exam' || name.includes('检查')) return '相关检查';
    if (key === 'medication' || name.includes('药物')) return '药物治疗';
    if (key === 'psychotherapy' || name.includes('心理治疗')) return '心理治疗';
    if (key === 'nursing' || name.includes('护理')) return '护理与照护';
    if (key === 'followup' || name.includes('复诊')) return '复诊安排';
    if (key === 'rtms' || name.includes('经颅磁')) return '物理治疗';
    if (key === 'mect' || name.includes('电休克')) return '物理治疗';
    return '其他治疗';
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
    addTreatmentSection('药物治疗', drugs
      .map((t: ClinicTreatmentItem) => {
        const d = t as { dosage?: string; usage?: string; frequency?: string; specLabel?: string };
        const spec = d.specLabel ? `（${d.specLabel}）` : '';
        const usage = [d.dosage, d.usage, d.frequency].filter(Boolean).join('，');
        return `${t.name}${spec}${usage ? `，${usage}` : ''}`;
      })
      .join('、'));
  }

  if (surgeries.length > 0) {
    addTreatmentSection('手术', surgeries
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
      .join('、'));
  }

  if (psychotherapies.length > 0) {
    addTreatmentSection('心理治疗', psychotherapies
      .map((t: ClinicTreatmentItem) => t.name)
      .join('、'));
  }

  if (physicals.length > 0) {
    addTreatmentSection('物理治疗', physicals
      .map((t: ClinicTreatmentItem) => t.name)
      .join('、'));
  }

  if (nursings.length > 0) {
    addTreatmentSection('护理与照护', nursings
      .map((t: ClinicTreatmentItem) => t.name)
      .join('、'));
  }

  if (exams.length > 0) {
    addTreatmentSection('相关检查', exams
      .map((t: ClinicTreatmentItem) => t.name)
      .join('、'));
  }

  // 旧数据里大量 type=general 的治疗项，按 key/name 归入对应小节，避免全部堆成“其他治疗”
  for (const t of generals) {
    const extra = t as { details?: string; refused?: boolean };
    const label = inferGeneralLabel(t);
    const details = String(extra.details || '').trim();
    const refused = extra.refused ? '（患者拒绝）' : '';
    const body = details
      ? `${details}${refused}`
      : (String(t.name || '').trim() !== label ? `${t.name}${refused}` : '');
    addTreatmentSection(label, body);
  }

  const treatmentItems = Array.from(treatmentSections.entries())
    .map(([label, parts]) => `<div><span class="treatment-label">${label}：</span>${parts.join('；')}</div>`);

  // 非药物治疗/健康教育是独立叙述块；按要求不再输出“非药物治疗”内联标题，仅保留正文
  if (record.nonDrugTreatment) {
    const isHtml = /^\s*</.test(record.nonDrugTreatment);
    treatmentItems.push(
      `<div><span class="${isHtml ? '' : 'whitespace-pre-wrap'}">${record.nonDrugTreatment}</span></div>`,
    );
  }
  if (record.healthEducation) {
    const isHtml = /^\s*</.test(record.healthEducation);
    treatmentItems.push(
      `<div><span class="treatment-label">健康教育：</span><span class="${isHtml ? '' : 'whitespace-pre-wrap'}">${record.healthEducation}</span></div>`,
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
  const safeResults = asArray<ClinicAssessmentResult>(assessmentResults);

  // 兜底：无量表配置但已有测评结果时，从结果中反推量表列表
  if (psychScaleKeys.length === 0 && safeResults.length > 0) {
    psychScaleKeys = safeResults
      .filter((r: ClinicAssessmentResult) => r.scaleKey)
      .map((r: ClinicAssessmentResult) => r.scaleKey!);
  }

  // 生成心理测评量表在辅助检查中的显示文本（含结果）
  let psychAuxExamLines: string[] = [];
  if (psychScaleKeys.length > 0) {
    psychAuxExamLines = psychScaleKeys.map((k: string) => {
      const displayName = getAssessmentScaleDisplayName(k);
      const resultText = appendResultsToScaleNames(displayName, safeResults);
      if (resultText === displayName) {
        return `【待查】${displayName}`;
      }
      return resultText;
    });
  }

  // 辅助检查 + 心理测评量表 + 二维码
  // 已迁移到体格检查「专科检查」结构化项的内容，不再在辅助检查文本里重复出现，避免同一条目两遍显示。
  const specialtyNameSet = new Set<string>(
    [...(effectiveRecord.auxiliaryExamSpecialtyExams ?? []), ...((effectiveRecord.physicalExam?.customSpecialtyExams ?? []))]
      .map((e) => e?.name)
      .filter((n): n is string => Boolean(n)),
  );
  const auxExamRawBase = normalizeAuxExamText(dedupAuxExam(effectiveRecord.auxiliaryExam) || '');
  const auxExamRaw = auxExamRawBase
    .split('\n')
    .filter((l) => {
      const t = l.trim();
      if (!t || t.startsWith('【心理测评】')) return false;
      const idx = t.indexOf('：');
      const name = idx > 0 ? t.slice(0, idx).trim() : t;
      if (specialtyNameSet.has(name)) return false;
      return true;
    })
    .join('\n');
  const auxExamLines = auxExamRaw
    .split('\n')
    .filter((l) => l.trim())
    .map((line: string) => {
      if (!line.includes('（扫码测评）')) {
        const idx = line.indexOf('：');
        const restText = idx > 0 ? line.slice(idx + 1).trim() : '';
        const onlyPending = !restText || /^[【\[]?待查[】\]]?$/.test(restText);
        if (idx === -1 || onlyPending) {
          const rawName = (idx === -1 ? line : line.slice(0, idx)).trim();
          const prefix = (rawName.match(/^([0-9]+[.、]\s*)/) || [])[1] || '';
          const pendingName = rawName
            .replace(/^[0-9]+[.、]\s*/, '')
            .replace(/^【待查】/, '')
            .replace(/^\[待查\]/, '')
            .replace(/【待查】$/, '')
            .replace(/\[待查\]$/, '')
            .trim();
          // 旧版/手工录入的心理量表行常写成“1. 抑郁自评量表（SDS）【待查】”，
          // 有的在进入打印前已被 normalize 去掉【待查】。这类行没有“（扫码测评）”
          // 后缀，但同样要按已关联的真实结果替换，否则病历会一直显示【待查】。
          if (pendingName && safeResults.length > 0) {
            const pendingResult = appendResultsToScaleNames(pendingName, safeResults);
            if (pendingResult !== pendingName) return `${prefix}${pendingResult}`;
          }
          return pendingName ? `${prefix}【待查】${pendingName}` : '';
        }
        return line;
      }
      // 心理测评量表行：根据真实测评结果更新状态与摘要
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
      let pureName = name;
      while (pureName.startsWith('【待查】') || pureName.startsWith('[待查]') || pureName.startsWith('【已查】') || pureName.startsWith('[已查]')) {
        if (pureName.startsWith('【待查】')) {
          pureName = pureName.slice(4);
        } else if (pureName.startsWith('[待查]')) {
          pureName = pureName.slice(5);
        } else if (pureName.startsWith('【已查】')) {
          pureName = pureName.slice(4);
        } else if (pureName.startsWith('[已查]')) {
          pureName = pureName.slice(5);
        }
      }
      // 用真实测评结果匹配：有结果则替换为已查+摘要，无结果保持待查
      const resultText = appendResultsToScaleNames(pureName, safeResults);
      const hasResult = resultText !== pureName;
      if (hasResult) return resultText;
      const displayName = stripSelfClinicianSuffix(pureName);
      return `【待查】${displayName}`;
    })
    .filter((l) => l);
  // 从辅助检查文本中提取所有心理测评量表keys（用于二维码判断）
  const auxExamScaleKeys = extractScaleKeysFromText(auxExamRaw || '');
  // 合并：只有当辅助检查文本中没有量表行时，才添加psychAuxExamLines（兼容旧数据）
  const extraPsychLines = auxExamScaleKeys.length > 0 ? [] : psychAuxExamLines;
  const allAuxExamLines = [...auxExamLines, ...extraPsychLines].map(stripAuxScaleAnnotations);
  const auxExamPrintText = allAuxExamLines.join('\n');

  const allScaleKeys = Array.from(new Set([...auxExamScaleKeys, ...psychScaleKeys]));
  // 二维码只带尚未出结果的「患者自评」量表（含医生手工转给患者作答的他评量表），
  // 已完成的量表不再让患者重复扫码，医师/护士他评量表也不进患者二维码
  const selfOverrideKeys = new Set(
    readScaleSelfKeys(
      record as ClinicRecord & { scaleSelfKeys?: string[]; signatureHidden?: string[] },
    ),
  );
  const pendingScaleKeys = allScaleKeys.filter(
    (k: string) =>
      !safeResults.some(
        (r: ClinicAssessmentResult) => r.scaleKey?.toLowerCase() === k.toLowerCase(),
      ) &&
      (selfOverrideKeys.has(k) ||
        getScaleAssessor(getAssessmentScaleDisplayName(k)) === 'self'),
  );
  // 二维码：放到辅助检查区末尾
  let auxExamQrHtml = '';
  if (pendingScaleKeys.length > 0) {
    const auxPatientParams = new URLSearchParams({
      scales: pendingScaleKeys.join(','),
      clinicRecordId: record.id,
    });
    if (record.patientName) auxPatientParams.set('name', record.patientName);
    if (record.gender) auxPatientParams.set('gender', record.gender);
    if (record.age) auxPatientParams.set('age', String(record.age));
    if (record.department) auxPatientParams.set('department', record.department);
    // 未登录患者读不到病历详情，把「转患者作答」的 key 直接带进二维码
    const selfKeysForQr = Array.from(selfOverrideKeys);
    if (selfKeysForQr.length > 0) auxPatientParams.set('self', selfKeysForQr.join(','));
    const auxBatchUrl = resolveShareUrl(
      `/clinic/assessment-task?${auxPatientParams.toString()}`,
    );
    const auxQrSvg = renderToStaticMarkup(
      <QRCodeSVG
        value={auxBatchUrl}
        size={200}
        level="M"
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

  // HTML 转义（纯文本用）
  const escapeHtml = (str: string): string => {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // 判断是否为 HTML 内容（用于富文本向后兼容纯文本）
  const isHtmlContent = (text: string): boolean => {
    if (!text) return false;
    return /^\s*</.test(text);
  };

  // 处方 HTML
  const prescriptions = asArray<ClinicPrescriptionItem>(record.prescriptions);
  const prescriptionHtml =
    prescriptions.length > 0
      ? `<div class="section">
           <div class="rx-label">Rⅹ</div>
           <div class="section-body prescription-list">
             ${prescriptions
               .map((p: ClinicPrescriptionItem, index: number) => {
                 const pAny = p as unknown as Record<string, unknown>;
                 const rawKey = String(p.drugKey ?? pAny.drug_key ?? '').trim();
                 const rawName = String(p.drugName ?? pAny.drug_name ?? pAny.customName ?? pAny.custom_name ?? pAny.name ?? '').trim();
                 const drugName = getDrugDisplayName(rawKey, rawName);
                 const manufacturer = String(p.manufacturer ?? pAny.factory ?? pAny.producer ?? '').trim();
                 const spec = String(pAny.specification ?? pAny.spec ?? p.specLabel ?? '').trim();
                 const qtyUnit = p.quantityUnit || (p.quantity ? '盒' : '');
                 const display = formatPrescriptionDisplay(p as unknown as PrescriptionItem);
                 const usageLine = display.usageLineTwoSpaces || '';
                 const firstLine =
                   `${drugName}` +
                   `${manufacturer ? ` [${manufacturer}]` : ''}` +
                   `${spec ? `[${spec}]` : ''}` +
                   `${p.quantity ? ` X ${p.quantity}${qtyUnit}` : ''}`;
                 return `
                   <div class="rx-item">
                      <div class="rx-line1">
                        <span class="rx-index">${index + 1}.</span>
                        <span class="rx-line1-content">${escapeHtml(firstLine)}</span>
                      </div>
                      ${usageLine ? `<div class="rx-line2">用法：${escapeHtml(usageLine)}</div>` : ''}
                   </div>
                 `;
               })
               .join('')}
           </div>
         </div>`
      : '';

  // 段落文本：HTML 内容直接渲染，纯文本保留 whitespace-pre-wrap
  const textSection = (
    label: string,
    text: string,
    indent: boolean,
  ): string => {
    if (!text) return '';
    const cls = indent ? 'section-body indent-text' : 'section-body';
    const html = isHtmlContent(text);
    const wrapperCls = html ? cls : `${cls} whitespace-pre-wrap`;
    const content = html ? text : escapeHtml(text);
    return `<div class="section">
      <div class="section-label">${label}</div>
      <div class="${wrapperCls}">${content}</div>
    </div>`;
  };

  // 体格检查
  const physExam = record.physicalExam as ClinicPhysicalExam | undefined;

  const neuroPsychFields = [
    { label: '意识', items: physExam?.consciousness ?? [], notes: physExam?.consciousnessNotes ?? '' },
    { label: '定向力', items: physExam?.orientation ?? [], notes: physExam?.orientationNotes ?? '' },
    { label: '感知觉', items: physExam?.perception ?? [], notes: physExam?.perceptionNotes ?? '' },
    { label: '思维', items: physExam?.thinking ?? [], notes: physExam?.thinkingNotes ?? '' },
    { label: '情感', items: physExam?.emotion ?? [], notes: physExam?.emotionNotes ?? '' },
    { label: '认知功能', items: physExam?.cognition ?? [], notes: physExam?.cognitionNotes ?? '' },
    { label: '意志行为', items: physExam?.behavior ?? [], notes: physExam?.behaviorNotes ?? '' },
  ];

  const fieldHasValue = (items: string[], notes: string): boolean => {
    return items.some((s: string) => s.trim().length > 0) || (notes?.trim().length ?? 0) > 0;
  };

  const neuroPsychItems = neuroPsychFields.filter((f) => fieldHasValue(f.items, f.notes));
  const hasSupplementary = !!(physExam?.notes && physExam.notes.trim().length > 0);

  const showNeuroBlock = neuroPsychItems.length > 0 || hasSupplementary;

  const neuroPsychListHtml = neuroPsychItems
    .map((item) => {
      const validItems = item.items.filter((s: string) => s.trim().length > 0);
      const mainContent = validItems.join('、') || '';
      const fullContent = item.notes && item.notes.trim()
        ? mainContent
          ? `${mainContent}，${item.notes.trim()}`
          : item.notes.trim()
        : mainContent;
      return `
        <div class="neuro-item">
          <div>${item.label}：${fullContent}</div>
        </div>`;
    })
    .join('');

  const supplementaryHtml = hasSupplementary
    ? `
        <div class="neuro-item">
          <div>补充说明：${physExam!.notes!.trim()}</div>
        </div>`
    : '';

  const neuroPsychHtml = showNeuroBlock
    ? `<div class="neuro-section">神经精神检查：</div>
        <div class="neuro-list">${neuroPsychListHtml}${supplementaryHtml}</div>`
    : '';

  /* 一般状况可能是一整段多行文本（含神经精神检查），换行要保留，否则挤成一行 */
  const generalText = physExam?.general?.trim() ? physExam.general.trim() : '';
  const vitalSigns = generalText
    ? `一般状况：${generalText.replace(/\r\n|\r|\n/g, '<br>')}`
    : '';

  // 合并 auxiliaryExamSpecialtyExams（新字段）和 customSpecialtyExams（旧字段，兼容旧数据），按 name 去重，auxiliary 优先
  const auxSpecialty = record.auxiliaryExamSpecialtyExams ?? [];
  const oldSpecialty = physExam?.customSpecialtyExams ?? [];
  const seenSpecialtyNames = new Set<string>();
  const specialtyExamItems = [...auxSpecialty, ...oldSpecialty].filter((e) => {
    if (!e.name) return false;
    if (seenSpecialtyNames.has(e.name)) return false;
    seenSpecialtyNames.add(e.name);
    return true;
  });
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
    || showNeuroBlock
    || specialtyExamItems.length > 0;

  const physicalExamHtml = hasPhysicalExamContent
    ? `<div class="section">
    <div class="section-label">体 格 检 查：</div>
    <div class="section-body indent-text">
      ${vitalSigns ? `<div>${vitalSigns}</div>` : ''}
      ${neuroPsychHtml}
      ${specialtyExamHtml
        ? `<div class="neuro-section">专科检查：</div>
        <div class="neuro-list">${specialtyExamHtml}</div>`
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
  // 未盖公章时不需要为 42mm 印章区预留高度：留 42mm 会让内容差一点点放不下，
  // 整块签名被顶到第 2 页，打印出来第二页只有一行「医师签名」。
  const signaturesHtml = `<div class="signatures-wrap${stamped ? '' : ' no-stamp'}" style="position: relative; overflow: visible;">
    <div class="signatures-grid" style="display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;width:100%;">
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
            const isLastSingle = isLastRow && total % 2 !== 0;
            const itemStyle = [
              'display:flex',
              'align-items:center',
              'justify-content:flex-end',
              'gap:6px',
              'height:44px',
              'line-height:1',
              'white-space:nowrap',
              'word-break:keep-all',
              'writing-mode:horizontal-tb',
              'flex-wrap:nowrap',
              'position:relative',
              'z-index:2',
              'overflow:visible',
              'padding-right:12px',
              `flex:0 0 calc(50% - 12px)`,
              isLastSingle ? 'margin-left:auto' : '',
            ].filter(Boolean).join(';');
            return `<div class="signature-item" style="${itemStyle};">
              <span class="sig-label" style="flex-shrink:0;font-size:10.5pt;color:#000;text-align:right;height:42px;line-height:42px;white-space:nowrap;overflow:visible;position:relative;">医师签名<span class="sig-colon-anchor" style="display:inline-block;position:relative;z-index:1;line-height:42px;overflow:visible;">：</span></span>
              <span class="sig-name" style="flex-shrink:0;font-size:10.5pt;color:#000;font-weight:600;text-align:left;height:42px;line-height:42px;position:relative;z-index:1;">${name}${stamped ? `<img src="${stampAbsUrl}" class="per-sig-stamp" style="position:absolute;left:0;top:50%;transform:translate(-50%,-50%);width:42mm!important;height:42mm!important;max-width:none!important;z-index:-1;opacity:0.82;mix-blend-mode:multiply;pointer-events:none;object-fit:contain;" alt="医院业务专用章"/>` : ''}</span>
              ${showSig
                ? `<span class="sig-image-box" style="flex-shrink:0;display:inline-flex;align-items:center;justify-content:flex-start;width:auto;height:42px;overflow:visible;position:relative;">
                     <img src="${sigAbsUrl}" class="signature-img" style="height:36px;width:auto;display:block;object-fit:contain;vertical-align:middle;background:transparent;filter:contrast(1.15) brightness(0.95);" alt="${name} 签名" onerror="this.style.display='none';"/>
                   </span>`
                : `<span class="sig-image-box" style="flex-shrink:0;display:inline-flex;align-items:center;justify-content:flex-start;width:124px;height:42px;overflow:visible;position:relative;">
                     <span class="signature-blank" style="display:inline-block;width:124px;height:42px;border-bottom:1px solid #2d3748;position:relative;z-index:1;"></span>
                   </span>`
              }
            </div>`;
          })
          .join('')
        : `<div class="signature-item" style="display:flex;align-items:center;justify-content:flex-end;gap:6px;height:44px;line-height:1;white-space:nowrap;word-break:keep-all;writing-mode:horizontal-tb;flex-wrap:nowrap;position:relative;z-index:2;overflow:visible;padding-right:12px;flex:0 0 calc(50% - 12px);margin-left:auto;">
            <span class="sig-label" style="flex-shrink:0;font-size:10.5pt;color:#000;text-align:right;height:42px;line-height:42px;white-space:nowrap;overflow:visible;position:relative;">医师签名<span class="sig-colon-anchor" style="display:inline-block;position:relative;z-index:1;line-height:42px;overflow:visible;">：</span></span>
            <span class="sig-name" style="flex-shrink:0;font-size:10.5pt;color:#000;font-weight:600;text-align:left;height:42px;line-height:42px;position:relative;z-index:1;">&nbsp;${stamped ? `<img src="${stampAbsUrl}" class="per-sig-stamp" style="position:absolute;left:0;top:50%;transform:translate(-50%,-50%);width:42mm!important;height:42mm!important;max-width:none!important;z-index:-1;opacity:0.82;mix-blend-mode:multiply;pointer-events:none;object-fit:contain;" alt="医院业务专用章"/>` : ''}</span>
            <span class="signature-blank" style="display:inline-block;width:124px;height:42px;border-bottom:1px solid #2d3748;position:relative;z-index:1;"></span>
          </div>`
      }
    </div>

  </div>`;

   // 科室显示：优先多选 departments，回退单选 department；统一走中文映射
   const deptDisplay = getClinicDepartmentDisplay(record.department, record.departments);

   // 病史全空时（草稿/只开了检查单的病历）仍把五段病史印出来写「暂无」，
   // 免得打印件只剩抬头和诊疗意见；只要有任意一段有内容，空段照旧省略，
   // 避免凭空多出几行把短病历挤到第二页。
   const historyEmptyFill =
     !record.chiefComplaint && !record.presentIllness && !record.pastHistory &&
     !record.personalHistory && !record.familyHistory
       ? '暂无'
       : '';

   return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
  <style>
      ${DOCUMENT_HEADER_CSS}
      @page {
         size: A4 portrait;
         margin: 20mm;
         @bottom-center {
           content: "第 " counter(page) " 页 共 " counter(pages) " 页";
           font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif;
           font-size: 10px;
           color: #94a3b8;
         }
       }
     * {
       box-sizing: border-box;
     }
     html, body {
       margin: 0;
       padding: 0;
       height: auto;
       min-height: auto;
       scrollbar-width: none;
       -ms-overflow-style: none;
     }
     html::-webkit-scrollbar,
     body::-webkit-scrollbar {
       width: 0;
       height: 0;
       display: none;
     }
     body {
       font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
       font-size: 10.5pt;
       line-height: 1.6;
       color: #000;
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
    .doc-print-header {
      margin-bottom: 4px;
    }
    .patient-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      font-size: 9.8pt;
      line-height: 1.3;
      padding: 3px 1.5mm 3px 0;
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
       color: #000;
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
      color: #000;
      line-height: 1.35;
    }
    .indent-text {
      text-indent: 2em;
    }
    .indent-list {
      padding-left: 2em;
    }
    .treatment-label {
      font-weight: 600;
    }
    .indent-list > div {
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .empty-placeholder {
      color: #bbb;
      font-style: normal;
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
      padding-left: 0;
      font-size: 10.5pt;
      line-height: 1.6;
    }
    .rx-item {
      margin-bottom: 2px;
      page-break-inside: avoid;
    }
    .rx-line1 {
      display: flex;
      align-items: flex-start;
    }
    .rx-index {
      flex: 0 0 auto;
      width: 2.2em;
      white-space: nowrap;
    }
    .rx-line1-content {
      flex: 1 1 auto;
      min-width: 0;
      word-break: break-all;
    }
    .rx-line2 {
      padding-left: 2.2em;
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
      font-style: normal;
    }
       .signatures-row {
          margin-top: 2px;
          margin-bottom: 0;
          padding-bottom: 0;
          page-break-inside: avoid;
          break-inside: avoid;
          display: flex;
          justify-content: flex-end;
          width: 100%;
          position: relative;
          box-sizing: border-box;
          overflow: visible;
        }
       .signatures-wrap {
         display: flex;
         align-items: center;
         width: 100%;
         /* 盖章时按 42mm 公章的国标排版留 40mm，保证印章不被页边裁切；
            不盖章时走 .no-stamp 分支（14mm），避免把内容顶到第 2 页只剩签名。 */
         min-height: 40mm;
         padding-bottom: 0;
         text-align: left;
         page-break-inside: avoid;
         break-inside: avoid;
         position: relative;
         box-sizing: border-box;
         overflow: visible;
       }
       .signatures-wrap.no-stamp {
         min-height: 14mm;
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
           height: 44px;
           line-height: 1;
           width: 100%;
           position: relative;
           z-index: 2;
           overflow: visible;
         }
        .sig-label {
          font-size: 10.5pt;
          color: #000 !important;
          text-align: right;
          height: 42px;
          line-height: 42px;
          white-space: nowrap;
          overflow: visible;
        }
        .sig-name {
          font-size: 10.5pt;
          color: #000 !important;
          font-weight: 600;
          text-align: left;
          height: 42px;
          line-height: 42px;
          position: relative;
          z-index: 1;
        }
         .sig-image-box {
           display: flex;
          align-items: center;
          justify-content: flex-start;
          width: auto;
          height: 42px;
          overflow: visible;
        }
        .per-sig-stamp {
          width: 60mm !important;
          height: 60mm !important;
          min-height: 60mm !important;
          max-width: none !important;
          max-height: none !important;
          object-fit: contain !important;
        }
        .signature-img {
          max-height: 42px;
          height: 42px;
          width: auto;
          object-fit: contain;
          vertical-align: middle;
          background: transparent;
          filter: contrast(1.15) brightness(0.95);
        }
        .signature-blank {
          display: inline-block;
          width: 124px;
          height: 42px;
          border-bottom: 1px solid #2d3748;
          position: relative;
          z-index: 1;
        }
       .record-stamp {
         position: absolute;
         right: 0;
         bottom: 4mm;
         width: 90px;
         height: 90px;
         z-index: 0;
         opacity: 0.85;
         pointer-events: none;
         object-fit: contain;
       }
       .print-paper {
         padding: 20mm;
         box-sizing: border-box;
         width: 100%;
         max-width: 794px;
         margin: 0 auto;
         background: #fff;
       }
       @media print {
         .print-paper {
           /* 页边距由 @page 的 20mm 提供；这里再留内边距会变成双层留白，
              把只差一点点的病历顶出第二页（第 2 页只剩医师签名）。 */
           padding: 0;
           width: 100%;
           margin: 0;
           background: transparent;
           box-sizing: border-box;
         }
         .signatures-row,
         .signatures-wrap,
         .signature-item,
         .sig-image-box {
           overflow: visible !important;
         }
         .signatures-wrap {
           padding-bottom: 0;
         }
         /* 自然分页时避免把签名行、表格行从中间切断；标题不落在页底。 */
         .signatures-wrap,
         .signatures-row,
         .signature-item,
         table,
         tr,
         .row {
           break-inside: avoid;
           page-break-inside: avoid;
         }
         .section-title,
         .section-heading {
           break-after: avoid;
           page-break-after: avoid;
         }
         .section-body p {
           orphans: 2;
           widows: 2;
         }
       }
       .signatures-wrap {
         overflow: visible !important;
         min-height: 40mm;
         padding-bottom: 0;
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
    /* 富文本内容样式（DCWriter 输出的 HTML） */
    .section-body p { margin: 0.4em 0; }
    .section-body ul,
    .section-body ol {
      padding-left: 1.5em;
      margin: 0.4em 0;
    }
    .section-body ul { list-style: disc; }
    .section-body ol { list-style: decimal; }
    .section-body blockquote {
      border-left: 3px solid #ccc;
      padding-left: 1em;
      margin: 0.4em 0;
      color: #666;
    }
    .section-body table {
      border-collapse: collapse;
      width: 100%;
      margin: 0.4em 0;
    }
    .section-body table td,
    .section-body table th {
      border: 1px solid #999;
      padding: 4px 6px;
    }
    .section-body table th {
      background: #f5f5f5;
      font-weight: bold;
    }
    .section-body img { max-width: 100%; height: auto; }
    .section-body h1 { font-size: 18pt; font-weight: bold; margin: 0.6em 0; }
    .section-body h2 { font-size: 15pt; font-weight: bold; margin: 0.6em 0; }
    .section-body h3 { font-size: 12pt; font-weight: bold; margin: 0.5em 0; }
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
       width: 140px;
       height: 140px;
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
   <div class="print-paper${stamped ? '' : ' no-stamp'}">
   ${buildDocumentHeaderHtml({
     title: '门（急）诊病历',
     showDivider: false,
     emblemUrl: emblemDataUrl || NAILONG_EMBLEM_DATA_URL,
   })}

  <div class="patient-row">
    <span>姓名：${record.patientName || '____________'}</span>
    <span>年龄：${record.age ? formatAge(record.age, '') : '________'}</span>
    <span style="white-space: nowrap;">性别：${record.gender || '____'}</span>
    <span>登记号：${record.recordNo || '—'}</span>
  </div>
     <div class="patient-row second">
       <span class="dept-cell">就诊科室：${deptDisplay}${deptDisplay.endsWith('门诊') || deptDisplay === '-' ? '' : '门诊'}</span>
       <span>就诊日期：${visitDateStr}</span>
     </div>

   ${textSection('主　　诉：', record.chiefComplaint || historyEmptyFill, true)}
  ${textSection('现　病　史：', record.presentIllness || historyEmptyFill, true)}
  ${textSection('既　往　史：', record.pastHistory || historyEmptyFill, true)}
  ${textSection('个　人　史：', record.personalHistory || historyEmptyFill, true)}
  ${textSection('家　族　史：', record.familyHistory || historyEmptyFill, true)}
  ${physicalExamHtml}
   ${auxExamPrintText ? `<div class="section">
     <div class="section-label">辅 助 检 查：</div>
     <div class="section-body" style="padding-left:2em;">
       <div class="whitespace-pre-wrap">${auxExamPrintText}</div>
     </div>
   </div>` : ''}
   ${auxExamQrHtml ? `<div class="section"><div class="section-body indent-list"><div class="qr-line-break">${auxExamQrHtml}</div></div></div>` : ''}
  ${preliminaryDiagnosesHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
  ${prescriptionHtml}

    <div class="signatures-row">
      ${signaturesHtml}
    </div>
   </div>
 <script>
(function() {
  function waitForReady(onReady) {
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
      if (onReady) onReady();
    });
  }
  var autoPrintCallback = ${autoPrint ? 'function() { setTimeout(function() { try { window.focus(); window.print(); } catch(e) {} }, 100); }' : 'null'};
  /* 一页 A4 的可用正文高度（238mm，给签名行留余量）。
     仅当溢出量较小（≤30mm）时收紧行距与段距把内容收回一页；
     溢出超过 30mm 说明本来就是多页病历，保持正常行距让浏览器自然分页，
     保证长短病历的字号与行距观感一致。任何情况下都不缩小字号——正文恒定 10.5pt。 */
  var A4_CONTENT_HEIGHT_PX = 238 * 96 / 25.4;
  var MAX_COMPACT_EXCESS_PX = 45 * 96 / 25.4;
  function compactForPrint() {
    var paper = document.querySelector('.print-paper');
    if (!paper) return;
    function currentHeight() { return paper.scrollHeight; }
    var excess = currentHeight() - A4_CONTENT_HEIGHT_PX;
    if (excess <= 1) return;
    if (excess > MAX_COMPACT_EXCESS_PX) return;
    paper.style.setProperty('padding-bottom', '0', 'important');
    var sections = paper.querySelectorAll('.section');
    sections.forEach(function(el) { el.style.setProperty('margin-bottom', '1px', 'important'); });
    var bodies = paper.querySelectorAll('.section-body');
    bodies.forEach(function(el) {
      el.style.setProperty('line-height', '1.17', 'important');
    });
    var paragraphs = paper.querySelectorAll('.section-body p, .section-body div');
    paragraphs.forEach(function(el) {
      el.style.setProperty('margin-top', '0', 'important');
      el.style.setProperty('margin-bottom', '0', 'important');
    });
  }
  window.addEventListener('beforeprint', compactForPrint);
  if (document.readyState === 'complete') {
    waitForReady(function() { compactForPrint(); if (autoPrintCallback) autoPrintCallback(); });
  } else {
    window.addEventListener('load', function() {
      waitForReady(function() { compactForPrint(); if (autoPrintCallback) autoPrintCallback(); });
    });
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

  const stage = document.createElement('div');
  stage.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'margin:0',
    'padding:0',
    'transform:none',
    'width:794px',
    'height:auto',
    'min-height:1123px',
    'box-sizing:border-box',
    'background:#fff',
    'z-index:-1',
    'pointer-events:none',
    'overflow:visible',
  ].join(';') + ';';

  if (styleContent) {
    const styleEl = document.createElement('style');
    styleEl.textContent = styleContent;
    stage.appendChild(styleEl);
  }

  const contentWrap = document.createElement('div');
  contentWrap.innerHTML = bodyHtml;
  stage.appendChild(contentWrap);

  const printPaper = contentWrap.querySelector('.print-paper') as HTMLElement | null;
  if (printPaper) {
    printPaper.style.width = 'auto';
    printPaper.style.margin = '0';
    printPaper.style.padding = '0';
    printPaper.style.minHeight = 'auto';
  }

  document.body.appendChild(stage);

  try {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_e) { /* noop */ }
    }

    try {
      await preloadImagesToDataUrl(contentWrap);
    } catch (_e) { /* noop */ }

    walkAndInlineStyles(contentWrap);

    resetScroll();
    await waitForLayoutStable();

    // 断言院徽图片已加载完成（最多重试 3 次，每次 300ms）
    const assertEmblemLoaded = async (retries = 3): Promise<boolean> => {
      const imgs = contentWrap.querySelectorAll<HTMLImageElement>('img[data-emblem], img.doc-hospital-emblem, img.print-emblem-visible');
      if (imgs.length === 0) {
        // 没找到院徽节点，可能是老模板，跳过检查
        return true;
      }
      let allLoaded = true;
      imgs.forEach((img: HTMLImageElement) => {
        if (!img.complete || img.naturalWidth <= 0) allLoaded = false;
      });
      if (allLoaded) return true;
      if (retries <= 0) {
        // 失败：控制台报错，不阻断导出（用占位）
        logger.error('[export] 院徽图片加载失败，naturalWidth=0，count=', String(imgs.length));
        return false;
      }
      await new Promise((r) => setTimeout(r, 300));
      return assertEmblemLoaded(retries - 1);
    };
    await assertEmblemLoaded();

    const stageWidth = stage.offsetWidth;
    const stageHeight = stage.offsetHeight;

    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(stage, {
      pixelRatio: 3,
      backgroundColor: '#ffffff',
      cacheBust: false,
      width: stageWidth,
      height: stageHeight,
      canvasWidth: stageWidth * 3,
      canvasHeight: stageHeight * 3,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: () => {},
    });

    // 院徽 canvas 叠加（双保险：即使 DOM 图片丢失，成品也一定有院徽）
    const finalDataUrl = await overlayEmblemOnPng(dataUrl, stageWidth * 3, stageHeight * 3);

    const fileName = options?.fileName || '门诊病历记录';
    const link = document.createElement('a');
    link.download = `${fileName}.png`;
    link.href = finalDataUrl;
    link.click();
  } finally {
    if (stage.parentNode) stage.parentNode.removeChild(stage);
  }
}

export default printClinicRecord;

