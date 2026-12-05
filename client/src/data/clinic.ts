import { logger } from '@lark-apaas/client-toolkit/logger';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { SCALE_LIST_FOR_EXAM, SCALE_CATEGORIES } from './scales';

/**
 * 清理辅助检查文本中重复/内嵌的【待查】/[待查]标记。
 * - 去除每行名称部分内嵌的待查标记
 * - 每行开头的待查标记保留一个（若是待查项）
 * - 处理「拟完善【待查】xxx」这类混入的写法
 */
export function cleanPendingMarkers(text: string): string {
  if (!text) return '';
  const lines = text.split('\n');
  const cleaned = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;
    // 分类标题行（[检验科] 等）不动
    if (/^\[[^\]]+\]$/.test(trimmed)) return line;
    // 心理测评标记行不动
    if (trimmed.startsWith('【心理测评】')) return line;
    // 其他：开头不动，只清理行内的待查标记
    // 先剥掉所有【待查】/[待查]，再根据情况补回开头
    const isPending =
      trimmed.startsWith('【待查】') || trimmed.startsWith('[待查]');
    let pure = trimmed
      .replace(/【待查】/g, '')
      .replace(/\[待查\]/g, '')
      .replace(/拟完善\s*/g, '')
      .trim();
    // 去除连续空格
    pure = pure.replace(/\s+/g, ' ');
    if (!pure) return '';
    return isPending ? `【待查】${pure}` : pure;
  });
  return cleaned.filter((l) => l !== '').join('\n');
}

/**
 * 将辅助检查文本中的 scale-xxx 英文 key 转换为中文量表名。
 * 仅转换行首（含【待查】前缀）的项目名部分，不改动结果内容。
 */
export function translateScaleKeysInText(text: string): string {
  if (!text) return '';
  const scaleMap = new Map<string, string>();
  for (const s of SCALE_LIST_FOR_EXAM) {
    scaleMap.set(s.key, s.name);
  }
  const lines = text.split('\n');
  const translated = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;
    if (/^\[[^\]]+\]$/.test(trimmed)) return line;
    if (trimmed.startsWith('【心理测评】')) return line;
    if (trimmed.startsWith('其他：')) return line;

    let prefix = '';
    let rest = trimmed;
    if (rest.startsWith('【待查】')) {
      prefix = '【待查】';
      rest = rest.slice(4);
    } else if (rest.startsWith('[待查]')) {
      prefix = '[待查]';
      rest = rest.slice(5);
    }

    const colonIdx = rest.indexOf('：');
    const namePart = colonIdx === -1 ? rest : rest.slice(0, colonIdx);
    const resultPart = colonIdx === -1 ? '' : rest.slice(colonIdx);
    const trimmedName = namePart.trim();

    if (trimmedName.startsWith('scale-')) {
      const scaleKeyLower = trimmedName.slice(6).toLowerCase().replace(/[-_\s]/g, '');
      let zhName: string | undefined;
      for (const s of SCALE_LIST_FOR_EXAM) {
        if (s.key.toLowerCase().replace(/[-_\s]/g, '') === scaleKeyLower) {
          zhName = s.name;
          break;
        }
      }
      if (zhName) {
        return `${prefix}${zhName}${resultPart}`;
      }
    }
    return line;
  });
  return translated.join('\n');
}

/**
 * 清理辅助检查文本中重复的【已查】/[已查]标记。
 * - 每行开头的连续重复标记只保留一个
 * - 行内嵌入的已查标记全部移除
 */
export function cleanCheckedMarkers(text: string): string {
  if (!text) return '';
  const lines = text.split('\n');
  const cleaned = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;
    if (/^\[[^\]]+\]$/.test(trimmed)) return line;
    if (trimmed.startsWith('【心理测评】')) return line;
    const isChecked =
      trimmed.startsWith('【已查】') || trimmed.startsWith('[已查]');
    let pure = trimmed
      .replace(/【已查】/g, '')
      .replace(/\[已查\]/g, '')
      .trim();
    pure = pure.replace(/\s+/g, ' ');
    if (!pure) return '';
    return isChecked ? `【已查】${pure}` : pure;
  });
  return cleaned.filter((l) => l !== '').join('\n');
}

/**
 * 统一清理辅助检查文本：去重待查标记 + 去重已查标记 + 量表key转中文名
 */
export function normalizeAuxExamText(text: string): string {
  return translateScaleKeysInText(cleanCheckedMarkers(cleanPendingMarkers(text)));
}

/**
 * 判断辅助检查项是否为心理测评量表（key 以 'scale-' 开头）。
 * 若是，返回 scales.ts 中的原始 key；否则返回 null。
 */
export function getScaleKeyFromAuxExamKey(itemKey: string): string | null {
  if (!itemKey || !itemKey.startsWith('scale-')) return null;
  return itemKey.slice('scale-'.length);
}

export interface SpecialtyExamItem {
  id: string;
  category: string;
  name: string;
  result: string;
  examSite?: string;
  examPurpose?: string;
  clinicalDiagnosis?: string;
}

// 专科检查目的预设（按科室）
export const SPECIALTY_PURPOSE_PRESETS: Record<string, string[]> = {
  '泌尿外科': ['排查发育异常', '排查感染', '评估性功能', '术前评估', '随访复查', '评估生育能力', '排查结石', '排查肿瘤'],
  '肛肠科': ['排查痔疮', '排查肛裂', '排查感染', '评估损伤', '术后复查', '排查直肠病变', '排查肛瘘', '评估排便功能'],
  '消化内科': ['排查溃疡', '排查炎症', '评估肝功能', '排查肿瘤', '随访复查', '评估营养状况', '排查感染', '评估胃肠功能'],
  '神经内科': ['排查脑血管病', '评估认知功能', '排查癫痫', '评估神经损伤', '随访复查', '排查感染', '评估运动功能', '排查头痛原因'],
  '心血管内科': ['排查冠心病', '评估心功能', '排查心律失常', '随访复查', '评估血压控制', '排查心肌病', '排查感染', '评估血管状况'],
  '妇产科': ['排查炎症', '排查肿瘤', '评估生育功能', '孕期检查', '随访复查', '排查内分泌疾病', '评估子宫卵巢功能', '术前评估'],
  '眼科': ['排查近视/屈光不正', '排查青光眼', '排查白内障', '评估眼底', '随访复查', '排查感染', '评估视力', '排查角膜病变'],
  '耳鼻喉科': ['排查炎症', '评估听力', '排查肿瘤', '随访复查', '排查过敏', '评估前庭功能', '排查鼻息肉', '排查声带病变'],
  '骨科': ['排查骨折', '评估关节功能', '排查椎间盘病变', '随访复查', '术前评估', '排查骨肿瘤', '评估骨质疏松', '排查感染'],
  '普外科': ['排查急腹症', '排查肿瘤', '术前评估', '随访复查', '排查感染', '评估伤口愈合', '排查疝气', '评估甲状腺功能'],
  '皮肤科': ['排查感染', '排查过敏', '评估皮损', '随访复查', '排查自身免疫病', '排查肿瘤', '评估治疗效果'],
  '呼吸内科': ['排查感染', '评估肺功能', '排查哮喘', '随访复查', '排查肿瘤', '排查结核', '评估气道状况', '排查间质性肺病'],
  '心理科': ['评估情绪', '评估认知', '评估行为', '评估人格', '评估睡眠', '疗效评估'],
  '精神科': ['评估情绪', '评估认知', '评估行为', '评估人格', '疗效评估', '入院评估'],
  '口腔科': ['牙痛原因待查', '牙龈出血检查', '术前评估', '拔牙评估'],
  '内分泌科': ['血糖评估', '甲状腺功能评估', '激素水平评估'],
  '肾内科': ['肾功能评估', '蛋白尿排查', '血尿原因待查'],
  '血液科': ['贫血原因待查', '血常规异常评估', '凝血功能评估'],
  '儿科': ['发育评估', '营养评估', '常见病排查'],
};

// 专科检查部位预设（按科室）
export const SPECIALTY_SITE_PRESETS: Record<string, string[]> = {
  '泌尿外科': ['阴茎', '包皮', '尿道口', '睾丸', '阴囊', '附睾', '精索', '前列腺', '膀胱', '尿道'],
  '肛肠科': ['肛门', '肛管', '直肠', '肛周皮肤', '括约肌', '肛窦', '肛乳头'],
  '消化内科': ['胃', '食管', '十二指肠', '结肠', '直肠', '肝脏', '胆囊', '胰腺', '脾脏', '腹腔'],
  '神经内科': ['头部', '脑部', '颈椎', '腰椎', '四肢', '周围神经', '脑膜', '脊髓'],
  '心血管内科': ['心脏', '冠状动脉', '颈动脉', '主动脉', '下肢血管', '上肢血管', '心包', '心肌'],
  '妇产科': ['外阴', '阴道', '宫颈', '子宫', '卵巢', '输卵管', '盆腔', '附件'],
  '眼科': ['左眼', '右眼', '双眼', '角膜', '晶状体', '眼底', '视网膜', '眼压', '结膜', '虹膜'],
  '耳鼻喉科': ['左耳', '右耳', '双耳', '鼻腔', '鼻窦', '咽喉', '扁桃体', '声带', '鼓膜', '外耳道'],
  '骨科': ['颈椎', '胸椎', '腰椎', '肩关节', '肘关节', '腕关节', '髋关节', '膝关节', '踝关节', '上肢', '下肢', '脊柱'],
  '普外科': ['腹部', '甲状腺', '乳腺', '腹股沟', '阑尾', '胆囊', '腹壁', '切口'],
  '皮肤科': ['面部', '躯干', '四肢', '头皮', '手掌', '足底', '指（趾）甲', '黏膜'],
  '呼吸内科': ['左肺', '右肺', '双肺', '气管', '支气管', '胸膜', '胸腔', '鼻咽部'],
  '心理科': [],
  '精神科': [],
  '口腔科': ['全口', '上颌', '下颌', '前牙区', '后牙区'],
  '内分泌科': ['甲状腺', '全身'],
  '肾内科': ['左肾', '右肾', '双肾'],
  '血液科': ['全身'],
  '儿科': ['全身'],
};

/**
 * 判断某科室是否需要显示检查部位栏
 */
export function specialtyHasExamSite(category: string): boolean {
  const presets = SPECIALTY_SITE_PRESETS[category];
  // 没有预设的科室默认显示（允许手输）
  if (presets === undefined) return true;
  return presets.length > 0;
}

export interface PhysicalExam {
  general: string;
  consciousness: string[];
  consciousnessNotes: string;
  orientation: string[];
  orientationNotes: string;
  perception: string[];
  perceptionNotes: string;
  thinking: string[];
  thinkingNotes: string;
  emotion: string[];
  emotionNotes: string;
  cognition: string[];
  cognitionNotes: string;
  behavior: string[];
  behaviorNotes: string;
  notes: string;
  customSpecialtyExams: SpecialtyExamItem[];
}

export interface PrescriptionItem {
  drugKey: string;
  customName?: string;
  drugName?: string;
  form?: string;
  specLabel?: string;
  manufacturer?: string;
  dosageAmount?: string;
  frequency?: string;
  timing?: string;
  route?: string;
  usage?: string;
  durationDays?: string;
  quantity?: string;
  quantityUnit?: string;
  dosage: string;
  duration: string;
  dosageUnit?: string;
  // 灵活模式字段
  dosageMode?: 'simple' | 'flexible';
  morningDosage?: string;
  noonDosage?: string;
  eveningDosage?: string;
  bedtimeDosage?: string;
  frequencyPreset?: string;
  remark?: string;
}

export interface DiagnosisItem {
  diseaseKey: string;
  displayName?: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  customName?: string;
  customIcd10?: string;
  isSuspected?: boolean;
}

export interface PreliminaryImpressionItem {
  diseaseKey: string;
  diseaseName: string;
  suspected: boolean;
}

export interface AuxExamCheckedItem {
  checked: boolean;
  result: string;
  examSite: string;
  clinicalPurpose: string;
  clinicalDiagnosis: string;
}

export interface AuxExamChecked {
  [itemKey: string]: AuxExamCheckedItem;
}

export interface ParsedAuxExamResult {
  checked: AuxExamChecked;
  customNames: Record<string, string>;
  other: string;
}

const SCALE_SUFFIX = '（扫码测评）';

const AUX_EXAM_SCALES_MARKER = '【心理测评】';

/**
 * 将 auxiliaryExamScales 量表 key 数组编码进 auxiliaryExam 文本末尾。
 * 用于后端持久化（后端没有 auxiliaryExamScales 字段，复用 auxiliaryExam 文本字段）。
 * 格式：在末尾追加一行「【心理测评】量表1、量表2（扫码测评）」
 */
export function encodeAuxExamScalesIntoText(
  auxExamText: string,
  scaleKeys: string[],
): string {
  if (!scaleKeys || scaleKeys.length === 0) {
    // 没有量表时，移除可能存在的旧标记行
    return removeAuxExamScalesFromText(auxExamText);
  }
  const baseText = removeAuxExamScalesFromText(auxExamText);
  const scaleNames = scaleKeys
    .map((k) => getAssessmentScaleDisplayName(k))
    .join('、');
  const scalesLine = `${AUX_EXAM_SCALES_MARKER}${scaleNames}（扫码测评）`;
  if (!baseText.trim()) return scalesLine;
  return `${baseText}\n${scalesLine}`;
}

/**
 * 从 auxiliaryExam 文本中移除心理测评标记行（用于重新生成）。
 */
function removeAuxExamScalesFromText(text: string): string {
  if (!text) return '';
  const lines = text.split('\n').filter((l) => !l.startsWith(AUX_EXAM_SCALES_MARKER));
  return lines.join('\n').trim();
}

/**
 * 从 auxiliaryExam 文本中解码出心理测评量表 key 数组。
 * 同时返回清理后的 auxiliaryExam 文本（移除了标记行）。
 */
export function decodeAuxExamScalesFromText(text: string): {
  cleanedText: string;
  scaleKeys: string[];
} {
  if (!text || !text.includes(AUX_EXAM_SCALES_MARKER)) {
    return { cleanedText: text || '', scaleKeys: [] };
  }
  const lines = text.split('\n');
  const keptLines: string[] = [];
  let scaleKeys: string[] = [];
  for (const line of lines) {
    if (line.startsWith(AUX_EXAM_SCALES_MARKER)) {
      let content = line.slice(AUX_EXAM_SCALES_MARKER.length);
      content = content.replace(/（扫码测评）/g, '').trim();
      scaleKeys = extractScaleKeysFromText(content);
      if (scaleKeys.length === 0) {
        // 兜底：按分隔符拆分
        scaleKeys = content
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } else {
      keptLines.push(line);
    }
  }
  return { cleanedText: keptLines.join('\n'), scaleKeys };
}

export function parseAuxExamText(
  text: string,
  categories: { key: string; items: { key: string; name: string; isScale?: boolean }[] }[],
): ParsedAuxExamResult {
  const result: AuxExamChecked = {};
  const customNames: Record<string, string> = {};
  let other = '';

  if (!text || !text.trim()) {
    return { checked: result, customNames, other };
  }

  const nameToKey = new Map<string, { key: string; isScale?: boolean }>();
  for (const cat of categories) {
    for (const item of cat.items) {
      nameToKey.set(item.name, { key: item.key, isScale: item.isScale });
    }
  }

  const lines = text.split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith('其他：')) {
      other = line.slice('其他：'.length).trim();
      i += 1;
      continue;
    }

    if (line.startsWith('[')) {
      i += 1;
      continue;
    }

    if (line === '（原专科检查）' || line === '【专科检查迁移】' || line === '【专科检查已迁移】') {
      i += 1;
      continue;
    }

    if (/专科检查[：:]/.test(line) || line.endsWith('专科检查')) {
      let j = i + 1;
      while (j < lines.length && lines[j].trim().startsWith('[')) {
        j += 1;
      }
      i = j;
      continue;
    }

    let itemName = '';
    let itemResult = '';
    let isPending = false;
    let examSite = '';
    let clinicalPurpose = '';

    if (line.startsWith('【待查】')) {
      isPending = true;
      let name = line.slice('【待查】'.length).trim();
      if (name.endsWith(SCALE_SUFFIX)) {
        name = name.slice(0, -SCALE_SUFFIX.length);
      }
      itemName = name;
    } else {
      const colonIdx = line.indexOf('：');
      if (colonIdx !== -1) {
        let name = line.slice(0, colonIdx).trim();
        let res = line.slice(colonIdx + 1).trim();
        if (res.endsWith(SCALE_SUFFIX)) {
          res = res.slice(0, -SCALE_SUFFIX.length);
        }
        itemName = name;
        itemResult = res;
      } else {
        let name = line.trim();
        if (name.endsWith(SCALE_SUFFIX)) {
          name = name.slice(0, -SCALE_SUFFIX.length);
        }
        itemName = name;
        isPending = true;
      }
    }

    if (i + 1 < lines.length && lines[i + 1].trim().startsWith('[')) {
      const appendix = lines[i + 1].trim().slice(1, -1);
      const parts = appendix.split('|').map((p) => p.trim());
      for (const p of parts) {
        if (p.startsWith('申请部位：')) {
          examSite = p.slice('申请部位：'.length).trim();
        } else if (p.startsWith('目的：')) {
          clinicalPurpose = p.slice('目的：'.length).trim();
        }
      }
      i += 2;
    } else {
      i += 1;
    }

    const matched = nameToKey.get(itemName);
    if (matched) {
      result[matched.key] = {
        checked: true,
        result: isPending ? '' : itemResult,
        examSite,
        clinicalPurpose,
        clinicalDiagnosis: '',
      };
    } else {
      const customKey = `custom-exam-${itemName}`;
      result[customKey] = {
        checked: true,
        result: isPending ? '' : itemResult,
        examSite,
        clinicalPurpose,
        clinicalDiagnosis: '',
      };
      customNames[customKey] = itemName;
    }
  }

  return { checked: result, customNames, other };
}

export type TreatmentPlanType =
  | 'drug'
  | 'surgery'
  | 'psychotherapy'
  | 'physical'
  | 'nursing'
  | 'assessment'
  | 'exam'
  | 'general';

export const TREATMENT_PLAN_TABS: { key: TreatmentPlanType; label: string }[] = [
  { key: 'drug', label: '药物治疗' },
  { key: 'surgery', label: '手术安排' },
  { key: 'psychotherapy', label: '心理治疗' },
  { key: 'physical', label: '物理治疗' },
  { key: 'nursing', label: '护理与照护' },
  { key: 'assessment', label: '心理测评' },
  { key: 'exam', label: '相关检查' },
];

export interface TreatmentPlanItem {
  key: string;
  name: string;
  details?: string;
  type?: TreatmentPlanType;
  // 手术专用
  surgeryDate?: string;
  anesthesia?: string;
  surgeon?: string;
  refused?: boolean;
  surgeryCode?: string;
  department?: string;
  departments?: string[];
  // 药物专用
  dosage?: string;
  usage?: string;
  frequency?: string;
  quantity?: number;
  unit?: string;
  // 规格/厂家（用于显示）
  specLabel?: string;
  manufacturer?: string;
}

export interface AuxExamState {
  items: AuxExamChecked;
  other: string;
}

export const DIAGNOSIS_COMBO_OPTIONS: Record<string, DiagnosisCombo> = {};

import {
  DIAGNOSIS_COMBO_OPTIONS as FULL_COMBO,
  getDiagnosisFullDisplay,
  getIcd10,
  getIcd11,
  getItemIcd10,
  resolveComboKey,
  type DiagnosisCombo,
} from './diagnosis-combo';

Object.assign(DIAGNOSIS_COMBO_OPTIONS, FULL_COMBO as Record<string, DiagnosisCombo>);

export { resolveComboKey, getItemIcd10 };

export function getDiagnosisDisplay(item: DiagnosisItem, diseaseNameFallback?: string): string {
  let base = '';
  let customIcd: string | undefined;
  if (item.customName) {
    base = item.customName;
    customIcd = item.customIcd10;
    if (!customIcd) {
      const fb = lookupFallbackIcd(item.customName);
      if (fb) customIcd = fb;
    }
  } else {
    const combo = DIAGNOSIS_COMBO_OPTIONS[item.diseaseKey];
    if (combo && 'namePattern' in combo && typeof combo.namePattern === 'function') {
      try {
        base = getDiagnosisFullDisplay(item.diseaseKey, {
          episodeType: item.episodeType,
          severity: item.severity,
          subtype: item.subtype,
          specifiers: item.specifiers,
          course: item.course,
        });
      } catch {
        base = diseaseNameFallback || combo.baseName || getDiagnosisDisplayName(item.diseaseKey);
      }
    } else {
      // 全科疾病（非精神科诊断组合）
      const gen = getGeneralDiagnosis(item.diseaseKey);
      if (gen) {
        base = gen.name;
      } else {
        base = diseaseNameFallback || getDiagnosisDisplayName(item.diseaseKey);
      }
    }
  }
  if (item.isSuspected) {
    base = base + '？';
  }
  return base;
}

export function getDiagnosisIcd10(diseaseKey: string): string | undefined {
  const comboIcd = getIcd10(diseaseKey);
  if (comboIcd) return comboIcd;
  const general = getGeneralDiagnosis(diseaseKey);
  if (general?.icd10) return general.icd10;
  return undefined;
}

export function getDiagnosisItemIcd10(item: DiagnosisItem): string | undefined {
  if (item.customIcd10) return item.customIcd10;
  const comboIcd = getItemIcd10({
    diseaseKey: item.diseaseKey,
    episodeType: item.episodeType,
    severity: item.severity,
    subtype: item.subtype,
  });
  if (comboIcd) return comboIcd;
  const general = getGeneralDiagnosis(item.diseaseKey);
  if (general?.icd10) return general.icd10;
  return undefined;
}

export function getDiagnosisIcd11(diseaseKey: string): string | undefined {
  const comboIcd = getIcd11(diseaseKey);
  if (comboIcd) return comboIcd;
  const general = getGeneralDiagnosis(diseaseKey);
  if (general?.icd11) return general.icd11;
  return undefined;
}

import {
  GENERAL_DIAGNOSES,
  GENERAL_DIAGNOSES_BY_DEPT,
  GENERAL_DEPARTMENTS,
  getGeneralDiagnosis,
  type GeneralDiagnosis,
} from './general-diagnoses';
import { lookupFallbackIcd } from '@client/src/utils/diagnosis-icd';
import { type MedicationInfo } from './medications';
import { MEDICATION_FORM_LABELS, FREQUENCY_PRESETS } from './prescription-meta';

export type {
  GeneralDiagnosis,
};

// 合并精神科诊断组合 + 全科疾病，用于问诊页诊断选择器搜索
// 去重规则：combo 优先；general 中与 combo 同名/同 ICD 的条目跳过（避免同一诊断出现两次导致跳过亚型窗）
export function getAllDiagnosesForSearch(): { key: string; name: string; icd10?: string; icd11?: string; aliases?: string[]; source: 'combo' | 'general'; }[] {
  const results: { key: string; name: string; icd10?: string; icd11?: string; aliases?: string[]; source: 'combo' | 'general'; }[] = [];
  const seenKeys = new Set<string>();
  const seenNames = new Set<string>();
  const seenIcd10 = new Set<string>();
  for (const [key, combo] of Object.entries(DIAGNOSIS_COMBO_OPTIONS)) {
    results.push({
      key,
      name: combo.baseName,
      icd10: combo.icd10,
      icd11: combo.icd11,
      aliases: combo.aliases,
      source: 'combo',
    });
    seenKeys.add(key);
    seenNames.add(combo.baseName);
    if (combo.icd10) seenIcd10.add(combo.icd10);
    if (combo.aliases) {
      for (const alias of combo.aliases) seenNames.add(alias);
    }
  }
  for (const d of GENERAL_DIAGNOSES) {
    if (seenKeys.has(d.key)) continue;
    if (d.name && seenNames.has(d.name)) continue;
    if (d.icd10 && seenIcd10.has(d.icd10)) continue;
    results.push({
      key: d.key,
      name: d.name,
      icd10: d.icd10,
      icd11: d.icd11,
      aliases: d.aliases,
      source: 'general',
    });
    seenKeys.add(d.key);
    if (d.name) seenNames.add(d.name);
    if (d.icd10) seenIcd10.add(d.icd10);
  }
  return results;
}

export function getDiagnosisWithIcdDisplay(item: DiagnosisItem | { diseaseKey: string; displayName?: string; customName?: string; customIcd10?: string; icd10?: string; icd11?: string; subtype?: string; isSuspected?: boolean }, diseaseNameFallback?: string): string {
  const baseDisplay = getDiagnosisDisplay(item as DiagnosisItem, diseaseNameFallback);
  return baseDisplay;
}

export function getDiagnosisDepartmentsForBrowse(): { key: string; name: string; diseaseKeys: string[] }[] {
  const depts: { key: string; name: string; diseaseKeys: string[] }[] = [];
  for (const dept of GENERAL_DEPARTMENTS) {
    const items = GENERAL_DIAGNOSES_BY_DEPT[dept] ?? [];
    depts.push({
      key: `general-${dept}`,
      name: dept,
      diseaseKeys: items.map((d) => d.key),
    });
  }
  return depts;
}

export interface PrescriptionDisplay {
  nameLine: string;
  usageLine: string;
  firstLine: string;
  usageLineTwoSpaces: string;
}

export function formatTreatmentPlanDisplay(items: TreatmentPlanItem[]): string {
  if (!items || items.length === 0) return '';
  const surgeryItems = items.filter((t) => t.type === 'surgery');
  const generalItems = items.filter(
    (t) => t.key !== 'psychological-assessment' && t.type !== 'surgery',
  );
  const parts: string[] = [];
  if (generalItems.length > 0) {
    parts.push(`治疗计划：${generalItems.map((t) => t.name).join('、')}`);
  }
  if (surgeryItems.length > 0) {
    const surgeryStr = surgeryItems
      .map((s) => {
        const detailParts: string[] = [];
        if (s.surgeryDate) detailParts.push(s.surgeryDate);
        if (s.anesthesia) detailParts.push(s.anesthesia);
        if (s.surgeon) detailParts.push(`术者：${s.surgeon}`);
        return detailParts.length > 0
          ? `${s.name}（${detailParts.join('，')}）`
          : s.name;
      })
      .join('、');
    parts.push(`手术：${surgeryStr}`);
  }
  return parts.join('；');
}

export const TREATMENT_PLAN_OPTIONS = [
  { key: 'surgery', name: '手术治疗' },
  { key: 'medication', name: '药物治疗' },
  { key: 'conservative', name: '保守治疗' },
  { key: 'inpatient', name: '住院治疗' },
  { key: 'physical-therapy', name: '物理治疗' },
  { key: 'mect', name: 'MECT（无抽搐电休克治疗）' },
  { key: 'rtms', name: 'rTMS（重复经颅磁刺激）' },
  { key: 'biofeedback', name: '生物反馈治疗' },
  { key: 'cbt', name: '认知行为治疗（CBT）' },
  { key: 'ipt', name: '人际关系治疗（IPT）' },
  { key: 'family-therapy', name: '家庭治疗' },
  { key: 'group-therapy', name: '团体心理治疗' },
  { key: 'recreational-therapy', name: '工娱治疗' },
  { key: 'cbt-i', name: '失眠CBT-I' },
  { key: 'relaxation-mindfulness', name: '放松训练/正念治疗' },
  { key: 'psychodynamic', name: '精神分析/心理动力学治疗' },
  { key: 'hypnotherapy', name: '催眠治疗' },
];

export interface PsychologicalScale {
  key: string;
  name: string;
  englishAbbr: string;
  category: string;
}

export const PSYCHOLOGICAL_ASSESSMENT_CATEGORIES = [
  { key: 'mood', name: '心境 / 抑郁' },
  { key: 'anxiety', name: '焦虑 / 强迫' },
  { key: 'psychotic', name: '精神病性' },
  { key: 'cognitive', name: '认知 / 痴呆' },
  { key: 'sleep', name: '睡眠 / 嗜睡' },
  { key: 'stress', name: '应激 / 创伤' },
  { key: 'other', name: '人格 / 其他' },
];

export const PSYCHOLOGICAL_ASSESSMENT_SCALES: PsychologicalScale[] = [
  // 心境 / 抑郁
  { key: 'SDS', name: '抑郁自评量表', englishAbbr: 'SDS', category: 'mood' },
  { key: 'PHQ-9', name: '患者健康问卷抑郁量表', englishAbbr: 'PHQ-9', category: 'mood' },
  { key: 'HRSD', name: '汉密尔顿抑郁量表', englishAbbr: 'HRSD/HAMD', category: 'mood' },
  { key: 'EPDS', name: '爱丁堡产后抑郁量表', englishAbbr: 'EPDS', category: 'mood' },
  { key: 'BDI-2', name: '贝克抑郁量表', englishAbbr: 'BDI-II', category: 'mood' },
  { key: 'MDQ', name: '心境障碍问卷（双相筛查）', englishAbbr: 'MDQ', category: 'mood' },

  // 焦虑 / 强迫
  { key: 'SAS', name: '焦虑自评量表', englishAbbr: 'SAS', category: 'anxiety' },
  { key: 'GAD-7', name: '广泛性焦虑量表', englishAbbr: 'GAD-7', category: 'anxiety' },
  { key: 'HAMA', name: '汉密尔顿焦虑量表', englishAbbr: 'HAMA', category: 'anxiety' },
  { key: 'BAI', name: '贝克焦虑量表', englishAbbr: 'BAI', category: 'anxiety' },
  { key: 'Y-BOCS', name: '耶鲁-布朗强迫量表', englishAbbr: 'Y-BOCS', category: 'anxiety' },

  // 精神病性
  { key: 'PANSS', name: '阳性与阴性症状量表', englishAbbr: 'PANSS', category: 'psychotic' },
  { key: 'BPRS', name: '简明精神病评定量表', englishAbbr: 'BPRS', category: 'psychotic' },
  { key: 'SAPS', name: '阳性症状量表', englishAbbr: 'SAPS', category: 'psychotic' },
  { key: 'BRMS', name: '倍克-拉范森躁狂量表', englishAbbr: 'BRMS', category: 'psychotic' },
  { key: 'YMRS', name: '杨氏躁狂量表', englishAbbr: 'YMRS', category: 'psychotic' },
  { key: 'HCL-32', name: '轻躁狂自评量表', englishAbbr: 'HCL-32', category: 'psychotic' },

  // 认知 / 痴呆
  { key: 'MMSE', name: '简易精神状态检查', englishAbbr: 'MMSE', category: 'cognitive' },
  { key: 'MoCA', name: '蒙特利尔认知评估', englishAbbr: 'MoCA', category: 'cognitive' },

  // 睡眠 / 嗜睡
  { key: 'PSQI', name: '匹兹堡睡眠质量指数', englishAbbr: 'PSQI', category: 'sleep' },
  { key: 'ESS', name: 'Epworth嗜睡量表', englishAbbr: 'ESS', category: 'sleep' },

  // 应激 / 创伤
  { key: 'PCL-5', name: '创伤后应激障碍检查表', englishAbbr: 'PCL-5', category: 'stress' },
  { key: 'SSI', name: '自杀意念量表', englishAbbr: 'SSI', category: 'stress' },

  // 人格 / 其他
  { key: 'SCL-90', name: '90项症状清单', englishAbbr: 'SCL-90', category: 'other' },
  { key: 'EPQ', name: '艾森克人格问卷', englishAbbr: 'EPQ', category: 'other' },
  { key: 'TESS', name: '不良反应量表', englishAbbr: 'TESS', category: 'other' },
  { key: 'ADL', name: '日常生活能力量表', englishAbbr: 'ADL', category: 'other' },
  { key: 'MSSMHS', name: '中学生心理健康量表', englishAbbr: 'MSSMHS', category: 'other' },
  { key: 'IQ测验', name: '韦氏智力量表', englishAbbr: 'IQ', category: 'other' },
  { key: '金赛性学调查', name: '金赛性学量表', englishAbbr: '', category: 'other' },
];

/**
 * 根据量表 key 获取显示名称。
 * 优先从全量量表库（SCALE_LIST_FOR_EXAM，393 个）查找；
 * 找不到时回退到旧版 PSYCHOLOGICAL_ASSESSMENT_SCALES（兼容已保存病历中的旧 key）；
 * 都找不到则直接返回 key。
 */
/**
 * 去掉量表名称中的「（自评）」「（他评）」后缀。
 * 保留「（扫码测评）」等其他后缀。
 */
export function stripSelfClinicianSuffix(name: string): string {
  return name.replace(/[（(](?:自评|他评)[）)]/g, '').trim();
}

export const getAssessmentScaleDisplayName = (key: string): string => {
  const lowerKey = key.toLowerCase();
  const fullMatch = SCALE_LIST_FOR_EXAM.find(
    (s) => s.key.toLowerCase() === lowerKey,
  );
  if (fullMatch) return stripSelfClinicianSuffix(fullMatch.name);

  const legacy = PSYCHOLOGICAL_ASSESSMENT_SCALES.find((x) => x.key === key);
  if (legacy) {
    if (legacy.englishAbbr) return stripSelfClinicianSuffix(`${legacy.name}(${legacy.englishAbbr})`);
    return legacy.name;
  }
  return key;
};

/**
 * 将心理测评量表的临床 key 转换为 scales.ts 中的量表 key（用于 URL 参数）
 *
 * 背景：PSYCHOLOGICAL_ASSESSMENT_SCALES 里的 key 是临床科室使用的命名（如 "SCL-90"、"IQ测验"、"金赛性学调查"），
 * 而 scales.ts 中的 key 是前端测评模块使用的英文 key（如 "scl90"、"iq"、"kinsey"）。
 * 本函数提供两者的显式映射，避免依赖字符串规范化（toLowerCase + 去符号）导致的匹配失败。
 *
 * 规则：
 * 1. 有 englishAbbr 的优先用 englishAbbr 规范化（小写+去符号）
 * 2. 特殊中文 key 用显式映射
 * 3. 其余 key 走规范化兜底
 */
/**
 * 将临床量表 key / 名称转换为 scales.ts 中的 URL key（用于 /assessment/:scaleKey 路由）。
 *
 * 新逻辑（全量 393 量表）：
 * 1. 先在 SCALE_LIST_FOR_EXAM 中按 key 精确匹配 → 直接返回 key
 * 2. 再按 name 模糊匹配 → 返回对应 key
 * 3. 旧版显式映射兜底（兼容已保存病历中的旧 key）
 * 4. 规范化 key 兜底
 */
export function getScaleUrlKey(clinicalKey: string): string {
  if (!clinicalKey) return clinicalKey;
  const lower = clinicalKey.toLowerCase().trim();

  // 1. 精确 key 匹配（全量量表库）
  const exactMatch = SCALE_LIST_FOR_EXAM.find(
    (s) => s.key.toLowerCase() === lower,
  );
  if (exactMatch) return exactMatch.key;

  // 2. 名称匹配：支持中文名称、英文缩写括号形式
  const nameMatch = SCALE_LIST_FOR_EXAM.find((s) => {
    const sLower = s.name.toLowerCase();
    // 名称包含关键词，或关键词包含名称（双向匹配）
    return sLower.includes(lower) || lower.includes(sLower);
  });
  if (nameMatch) return nameMatch.key;

  // 3. 旧版显式映射（兼容已保存病历中的旧 key）
  const explicitMap: Record<string, string> = {
    'IQ测验': 'iq',
    '金赛性学调查': 'kinsey',
    'SCL-90': 'scl90',
    'scl-90': 'scl90',
    'PHQ-9': 'phq9',
    'phq-9': 'phq9',
    'GAD-7': 'gad7',
    'gad-7': 'gad7',
    'HRSD': 'hrsd',
    'HAMD': 'hamd_24',
    'hamd': 'hamd_24',
    'HAMA': 'hama',
    'hama': 'hama',
  };
  if (explicitMap[clinicalKey]) return explicitMap[clinicalKey];

  // 4. 兜底：规范化 key
  return clinicalKey.toLowerCase().replace(/[^a-z0-9]/g, '');
}

import { AUXILIARY_EXAM_CATEGORIES } from './auxiliary-exam';

/**
 * 从文本（辅助检查文本、治疗计划详情等）中提取所有勾选中的心理测评量表 key。
 * 基于 AUXILIARY_EXAM_CATEGORIES 中 isScale 项的名称做子串匹配，
 * 覆盖全部 141 个量表，避免正则白名单遗漏。
 */
/**
 * 将心理测评详情字符串中的英文缩写替换为中文名称。
 * 例如："SDS（自评）、SAS（自评）" → "抑郁自评量表（自评）、焦虑自评量表（自评）"
 */
export function convertScaleDetailsToChinese(details: string): string {
  if (!details) return details;
  let result = details;
  const sortedScales = [...PSYCHOLOGICAL_ASSESSMENT_SCALES]
    .filter((s) => s.key && s.name)
    .sort((a, b) => b.key.length - a.key.length);
  for (const scale of sortedScales) {
    const escaped = scale.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(
      `(^|[^（(\w])${escaped}(?=[，、；）)\s]|$)`,
      'g',
    );
    result = result.replace(regex, `$1${scale.name}`);
  }
  for (const scale of sortedScales) {
    const pattern = new RegExp(
      `${scale.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[（(]${scale.name}[）)]`,
      'g',
    );
    result = result.replace(
      pattern,
      `${scale.name}(${scale.englishAbbr || scale.key})`,
    );
  }
  return result;
}

export function extractScaleKeysFromText(text: string): string[] {
  if (!text) return [];
  const found: string[] = [];
  const seen = new Set<string>();

  // 1. 全量量表库（SCALE_LIST_FOR_EXAM，393 个）：名称精确匹配
  //    不依赖 AUXILIARY_EXAM_CATEGORIES 的动态注入，从根源避免匹配遗漏
  for (const s of SCALE_LIST_FOR_EXAM) {
    if (text.includes(s.name)) {
      if (!seen.has(s.key)) {
        seen.add(s.key);
        found.push(s.key);
      }
    }
  }

  // 2. AUXILIARY_EXAM_CATEGORIES 中 isScale 项（兼容辅助检查文本格式）
  for (const cat of AUXILIARY_EXAM_CATEGORIES) {
    for (const item of cat.items) {
      if (!item.isScale || !item.scaleKey) continue;
      if (text.includes(item.name)) {
        if (!seen.has(item.scaleKey)) {
          seen.add(item.scaleKey);
          found.push(item.scaleKey);
        }
      }
    }
  }

  // 3. 旧版量表兼容（28 个）：英文缩写等额外匹配，避免漏匹配
  //    必须做词边界校验：文本里的「PANSS-SR」不能把旧的「PANSS」量表也带出来，
  //    「阳性与阴性症状量表自评版」也不能被较短的「阳性与阴性症状量表」误命中。
  const escapeReg = (token: string) => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matchToken = (hay: string, token: string): boolean => {
    if (!token) return false;
    if (/[A-Za-z0-9]/.test(token)) {
      return new RegExp(`(^|[^A-Za-z0-9])${escapeReg(token)}(?![A-Za-z0-9-])`, 'i').test(hay);
    }
    // 中文名：后面不能再接汉字，否则说明命中的是更长的另一个量表名
    return new RegExp(`${escapeReg(token)}(?![\\u4e00-\\u9fa5])`).test(hay);
  };
  for (const s of PSYCHOLOGICAL_ASSESSMENT_SCALES) {
    if (matchToken(text, s.name) || matchToken(text, s.key) || (s.englishAbbr && matchToken(text, s.englishAbbr))) {
      const urlKey = getScaleUrlKey(s.key);
      if (urlKey && !seen.has(urlKey)) {
        seen.add(urlKey);
        found.push(urlKey);
      }
    }
  }

  return found;
}

export function formatPrescriptionDisplay(
  p: PrescriptionItem,
  med?: MedicationInfo,
): PrescriptionDisplay {
  const genericName = p.customName || med?.genericName || p.drugKey;
  const manufacturer = p.manufacturer || '';
  const specLabel = p.specLabel || '';
  const qty = p.quantity || '1';
  const nameLine =
    `${genericName}${manufacturer ? ` [${manufacturer}]` : ''}` +
    `${specLabel ? `[${specLabel}]` : ''} X ${qty}盒`;

  const days = p.durationDays ? `${p.durationDays}天` : '';
  const routePart = p.route || '';
  const usagePart = p.usage || '';

  let usageBase = '';

  if (p.dosageMode === 'flexible') {
    // 灵活模式：列出非空时段剂量 + 途径 + 疗程
    const m = p.morningDosage || '';
    const n = p.noonDosage || '';
    const e = p.eveningDosage || '';
    const b = p.bedtimeDosage || '';

    const parts2: string[] = [];
    if (m) parts2.push(`早上${m}mg`);
    if (n) parts2.push(`中午${n}mg`);
    if (e) parts2.push(`晚上${e}mg`);
    if (b) parts2.push(`睡前${b}mg`);

    if (parts2.length > 0) {
      usageBase = parts2.join('，');
    }
    // 所有时段都为空 → 后面会 fallback 到"遵医嘱"
  } else {
    // 简单模式：用法 + 每次剂量 + 频次 + 途径（去重）
    const parts: string[] = [];
    if (usagePart) parts.push(usagePart);
    if (p.dosageAmount) parts.push(`每次${p.dosageAmount}`);
    if (p.frequency) parts.push(p.frequency);
    if (routePart && routePart !== usagePart && !parts.some((part) => part === routePart)) {
      parts.push(routePart);
    }
    usageBase = parts.join('，');
  }

  // 灵活模式补上用法+途径（去重）
  if (p.dosageMode === 'flexible') {
    const extra: string[] = [];
    if (usagePart && !usageBase.includes(usagePart)) extra.push(usagePart);
    if (routePart && routePart !== usagePart && !usageBase.includes(routePart)) {
      extra.push(routePart);
    }
    if (extra.length > 0) {
      usageBase = usageBase ? `${usageBase}，${extra.join('，')}` : extra.join('，');
    }
  }

  const usageLine = usageBase
    ? `${usageBase}${days ? '，' + days : ''}`
    : p.dosage
      ? `${p.dosage}${p.duration ? '，' + p.duration : ''}`
      : '遵医嘱';

  const usageLineTwoSpaces = usageLine.replace(/，/g, '  ');

  const qtyVal = p.quantity || '';
  const qtyUnit = p.quantityUnit || (qtyVal ? '盒' : '');
  const firstLine =
    `${genericName}` +
    `${manufacturer ? ` [${manufacturer}]` : ''}` +
    `${specLabel ? `[${specLabel}]` : ''}` +
    `${qtyVal ? ` X ${qtyVal}${qtyUnit}` : ''}`;

  return { nameLine, usageLine, firstLine, usageLineTwoSpaces };
}

// 根据频次预设获取对应时段字段列表
export function getPresetTimeSlots(preset: string): ('morning' | 'noon' | 'evening' | 'bedtime')[] {
  switch (preset) {
    case '每日1次（早上）':
      return ['morning'];
    case '每日1次（中午）':
      return ['noon'];
    case '每日1次（晚上）':
      return ['evening'];
    case '每日1次（睡前）':
      return ['bedtime'];
    case '每日2次（早晚）':
      return ['morning', 'evening'];
    case '每日2次（中晚）':
      return ['noon', 'evening'];
    case '每日2次（早中）':
      return ['morning', 'noon'];
    case '每日3次（早中晚）':
      return ['morning', 'noon', 'evening'];
    case '每日4次（早中晚睡前）':
      return ['morning', 'noon', 'evening', 'bedtime'];
    default:
      return [];
  }
}

export const TIME_SLOT_LABELS: Record<string, string> = {
  morning: '早上',
  noon: '中午',
  evening: '晚上',
  bedtime: '睡前',
};

// 简单模式→灵活模式智能迁移
export function migrateSimpleToFlexible(p: PrescriptionItem): Partial<PrescriptionItem> {
  const dose = p.dosageAmount || '';
  const freq = p.frequency || '';
  const timing = p.timing || '';

  let preset = FREQUENCY_PRESETS[0]; // 默认每日1次（早上）
  let morningDosage = '';
  let noonDosage = '';
  let eveningDosage = '';
  let bedtimeDosage = '';

  if (freq === '每日1次') {
    if (timing === '睡前') {
      preset = '每日1次（睡前）';
      bedtimeDosage = dose;
    } else if (timing === '饭后' || timing === '饭前') {
      preset = '每日1次（早上）';
      morningDosage = dose;
    } else {
      preset = '每日1次（早上）';
      morningDosage = dose;
    }
  } else if (freq === '每日2次') {
    preset = '每日2次（早晚）';
    morningDosage = dose;
    eveningDosage = dose;
  } else if (freq === '每日3次') {
    preset = '每日3次（早中晚）';
    morningDosage = dose;
    noonDosage = dose;
    eveningDosage = dose;
  } else if (freq === '每日4次') {
    preset = '每日4次（早中晚睡前）';
    morningDosage = dose;
    noonDosage = dose;
    eveningDosage = dose;
    bedtimeDosage = dose;
  } else if (freq === '每晚1次') {
    preset = '每日1次（睡前）';
    bedtimeDosage = dose;
  } else {
    preset = '每日1次（早上）';
    morningDosage = dose;
  }

  return {
    dosageMode: 'flexible',
    frequencyPreset: preset,
    morningDosage,
    noonDosage,
    eveningDosage,
    bedtimeDosage,
  };
}

// 灵活模式→简单模式迁移（取最早时段剂量作为每次剂量）
export function migrateFlexibleToSimple(p: PrescriptionItem): Partial<PrescriptionItem> {
  const doses = [p.morningDosage, p.noonDosage, p.eveningDosage, p.bedtimeDosage].filter(Boolean);
  const firstDose = p.morningDosage || p.noonDosage || p.eveningDosage || p.bedtimeDosage || '';

  let frequency = '每日1次';
  const preset = p.frequencyPreset || '';
  if (preset.includes('每日2次')) frequency = '每日2次';
  else if (preset.includes('每日3次')) frequency = '每日3次';
  else if (preset.includes('每日4次')) frequency = '每日4次';
  else if (preset.includes('睡前')) frequency = '每晚1次';

  const allSame = doses.length > 0 && doses.every((d) => d === doses[0]);
  const dosageAmount = allSame ? doses[0] : firstDose;

  return {
    dosageMode: 'simple',
    dosageAmount,
    frequency,
    morningDosage: undefined,
    noonDosage: undefined,
    eveningDosage: undefined,
    bedtimeDosage: undefined,
    frequencyPreset: undefined,
  };
}

function migrateDiagnoses(raw: unknown): DiagnosisItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: unknown) => {
    if (typeof item === 'string') {
      return { diseaseKey: item };
    }
    if (item && typeof item === 'object' && 'diseaseKey' in item) {
      const obj = item as Record<string, unknown>;
      return {
        diseaseKey: String(obj.diseaseKey),
        severity: obj.severity != null ? String(obj.severity) : undefined,
        subtype: obj.subtype != null ? String(obj.subtype) : undefined,
        course: obj.course != null ? String(obj.course) : undefined,
        episodeType: obj.episodeType != null ? String(obj.episodeType) : undefined,
        customName: obj.customName != null ? String(obj.customName) : undefined,
        isSuspected: Boolean(obj.isSuspected),
        specifiers: Array.isArray(obj.specifiers) ? obj.specifiers.map(String) : [],
      } as DiagnosisItem;
    }
    return { diseaseKey: String(item) };
  });
}

export interface ClinicRecord {
  id: string;
  recordNo: string;
  outpatientNo?: string;
  visitDate: string;
  department: string;
  departments: string[];
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  visitMethod: string;
  cooperation: string;
  occupation: string;
  education: string;
  ethnicity: string;
  nativePlace: string;
  address: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: PhysicalExam;
  auxiliaryExam: string;
  auxiliaryExamScales: string[];
  /** 医生手工指定「转患者作答」的量表 key（含原本他评的量表），优先于量表自带的评定角色 */
  scaleSelfKeys?: string[];
  auxiliaryExamSpecialtyExams: SpecialtyExamItem[];
  diagnoses: DiagnosisItem[];
  preliminaryDiagnoses: DiagnosisItem[];
  preliminaryImpressions: PreliminaryImpressionItem[];
  prescriptions: PrescriptionItem[];
  treatmentPlan: TreatmentPlanItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  doctorName: string;
  signatureHidden: string[];
  createdAt: number;
  qcStatus?: 'pending' | 'approved' | 'rejected';
  qcComment?: string;
  status?: string;
  userId?: string;
  updatedAt?: number;
}

export interface RegistrationForm {
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  idCard: string;
  address: string;
  department: string;
  departments: string[];
  chiefComplaint: string;
}

export const DEPARTMENTS = [
  { key: 'internal-medicine-general', name: '内科' },
  { key: 'surgery-general', name: '外科' },
  { key: 'obstetrics-gynecology', name: '妇产科' },
  { key: 'pediatrics', name: '儿科' },
  { key: 'emergency', name: '急诊科' },
  { key: 'general-practice', name: '全科医学科' },
  { key: 'psychiatry', name: '精神科' },
  { key: 'psychology', name: '心理科' },
  { key: 'neurology', name: '神经内科' },
  { key: 'cardiology', name: '心血管内科' },
  { key: 'respiratory', name: '呼吸内科' },
  { key: 'gastroenterology', name: '消化内科' },
  { key: 'endocrinology', name: '内分泌科' },
  { key: 'nephrology', name: '肾内科' },
  { key: 'hematology', name: '血液科' },
  { key: 'rheumatology', name: '风湿免疫科' },
  { key: 'infectious-disease', name: '感染科' },
  { key: 'oncology', name: '肿瘤科' },
  { key: 'orthopedics', name: '骨科' },
  { key: 'general-surgery', name: '普外科' },
  { key: 'neurosurgery', name: '神经外科' },
  { key: 'cardiothoracic-surgery', name: '心胸外科' },
  { key: 'urology', name: '泌尿外科' },
  { key: 'hepatobiliary-surgery', name: '肝胆外科' },
  { key: 'thyroid-breast-surgery', name: '甲状腺乳腺外科' },
  { key: 'ophthalmology', name: '眼科' },
  { key: 'ent', name: '耳鼻喉科' },
  { key: 'stomatology', name: '口腔科' },
  { key: 'dermatology', name: '皮肤科' },
  { key: 'tcm', name: '中医科' },
  { key: 'rehabilitation', name: '康复医学科' },
  { key: 'anesthesiology', name: '麻醉科' },
  { key: 'icu', name: '重症医学科（ICU）' },
  { key: 'operating-room', name: '手术室' },
  { key: 'pharmacy', name: '药剂科' },
  { key: 'laboratory', name: '检验科' },
  { key: 'radiology', name: '放射科' },
  { key: 'ultrasound', name: '超声科' },
  { key: 'pathology', name: '病理科' },
  // —— 以下为细分专科 ——
  { key: 'sleep-medicine', name: '睡眠医学科' },
  { key: 'psychosomatic-medicine', name: '心身医学科' },
  { key: 'pain', name: '疼痛科' },
  { key: 'clinical-nutrition', name: '临床营养科' },
  { key: 'dermatology-std', name: '皮肤性病科' },
  { key: 'infectious-disease', name: '感染科' },
  { key: 'tuberculosis', name: '结核科' },
  { key: 'mental-health-center', name: '精神卫生中心' },
  { key: 'forensic-psychiatry', name: '司法鉴定科' },
  { key: 'psychotherapy-clinic', name: '心理治疗门诊' },
  { key: 'drug-dependence', name: '药物依赖科' },
  { key: 'alcohol-treatment', name: '戒酒门诊' },
  { key: 'smoking-cessation', name: '戒烟门诊' },
  { key: 'methadone-clinic', name: '美沙酮门诊' },
  { key: 'geriatric-psychiatry', name: '老年精神科' },
  { key: 'child-psychiatry', name: '儿童精神科' },
  { key: 'adolescent-psychology', name: '青少年心理门诊' },
  { key: 'psychosomatic-ward', name: '心身病房' },
  { key: 'mood-disorders', name: '情感障碍门诊' },
  { key: 'early-psychosis', name: '早期精神病门诊' },
  { key: 'crisis-intervention', name: '心理危机干预' },
  { key: 'neuropsychology', name: '神经心理门诊' },
  { key: 'brain-function-lab', name: '脑功能检查室' },
  { key: 'mect-treatment', name: 'MECT治疗室' },
  { key: 'rtms-treatment', name: 'rTMS治疗室' },
  { key: 'psychological-counseling', name: '心理咨询门诊' },
  { key: 'marriage-family-therapy', name: '婚姻家庭咨询门诊' },
  { key: 'student-psychology', name: '学生心理门诊' },
  { key: 'occupational-psychology', name: '职业心理门诊' },
  { key: 'hypnotherapy', name: '催眠治疗门诊' },
  { key: 'biofeedback-therapy', name: '生物反馈治疗门诊' },
  { key: 'recreational-therapy', name: '工娱治疗门诊' },
  { key: 'geriatrics', name: '老年病科' },
  { key: 'internal-medicine', name: '普通内科' },
  { key: 'thoracic-surgery', name: '胸外科' },
  { key: 'cardiac-surgery', name: '心脏外科' },
  { key: 'hematology-sub', name: '血液内科' },
  { key: 'burns', name: '烧伤科' },
  { key: 'plastic-surgery', name: '整形外科' },
  { key: 'pediatric-surgery', name: '小儿外科' },
  { key: 'gynecology', name: '妇科' },
  { key: 'obstetrics', name: '产科' },
  { key: 'hepatobiliary-pancreatic-surgery', name: '肝胆胰外科' },
  { key: 'breast-surgery', name: '乳腺外科' },
  { key: 'reproductive-medicine', name: '生殖医学科' },
  { key: 'family-planning', name: '计划生育科' },
  { key: 'neonatology', name: '新生儿科' },
  { key: 'pediatric-respiratory', name: '小儿呼吸科' },
  { key: 'pediatric-gastroenterology', name: '小儿消化科' },
  { key: 'pediatric-cardiology', name: '小儿心血管科' },
  { key: 'pediatric-neurology', name: '小儿神经科' },
  { key: 'pediatric-endocrinology', name: '小儿内分泌科' },
  { key: 'child-healthcare', name: '儿童保健科' },
  { key: 'tcm-internal', name: '中医内科' },
  { key: 'tcm-orthopedics', name: '中医骨伤科' },
  { key: 'tcm-gynecology', name: '中医妇科' },
  { key: 'tcm-acupuncture', name: '针灸科' },
  { key: 'tcm-tuina', name: '推拿科' },
  { key: 'tcm-oncology', name: '中医肿瘤科' },
  { key: 'ophthalmology-sub', name: '眼科专科' },
  { key: 'ent-sub', name: '耳鼻喉科专科' },
  { key: 'tcm-sub', name: '中医科门诊' },
  { key: 'stomatology-endodontics', name: '口腔内科' },
  { key: 'stomatology-surgery', name: '口腔颌面外科' },
  { key: 'stomatology-prosthodontics', name: '口腔修复科' },
  { key: 'stomatology-orthodontics', name: '口腔正畸科' },
  { key: 'stomatology-implantology', name: '口腔种植科' },
  { key: 'stomatology-sub', name: '口腔科门诊' },
  { key: 'dermatology-sub', name: '皮肤科门诊' },
  { key: 'occupational-medicine', name: '职业病科' },
  { key: 'infectious-disease-pediatrics', name: '小儿感染科' },
  { key: 'pediatric-nephrology', name: '小儿肾内科' },
  { key: 'pediatric-hematology', name: '小儿血液科' },
  { key: 'pediatric-rheumatology', name: '小儿风湿免疫科' },
  { key: 'pediatric-oncology', name: '小儿肿瘤科' },
  { key: 'neonatal-intensive-care', name: '新生儿重症监护室' },
  { key: 'pediatric-critical-care', name: '儿童重症医学科' },
  { key: 'pediatric-rehabilitation', name: '儿童康复科' },
  { key: 'developmental-pediatrics', name: '儿童发育行为科' },
  { key: 'perinatal-medicine', name: '围产医学科' },
  { key: 'maternal-fetal-medicine', name: '母胎医学科' },
  { key: 'gynecologic-oncology', name: '妇科肿瘤科' },
  { key: 'urogynecology', name: '妇科泌尿盆底科' },
  { key: 'reproductive-endocrinology', name: '生殖内分泌科' },
  { key: 'menopause-clinic', name: '更年期门诊' },
  { key: 'colorectal-surgery', name: '结直肠外科' },
  { key: 'hepatobiliary-pancreatic-surgery', name: '肝胆胰外科' },
  { key: 'vascular-surgery', name: '血管外科' },
  { key: 'breast-surgery', name: '乳腺外科' },
  { key: 'trauma-surgery', name: '创伤外科' },
  { key: 'spine-surgery', name: '脊柱外科' },
  { key: 'joint-surgery', name: '关节外科' },
  { key: 'sports-medicine', name: '运动医学科' },
  { key: 'hand-surgery', name: '手外科' },
  { key: 'microsurgery', name: '显微外科' },
  { key: 'cardiac-arrhythmia', name: '心律失常科' },
  { key: 'heart-failure', name: '心力衰竭科' },
  { key: 'coronary-heart-disease', name: '冠心病科' },
  { key: 'hypertension', name: '高血压科' },
  { key: 'structural-heart-disease', name: '结构性心脏病科' },
  { key: 'interventional-cardiology', name: '心脏介入科' },
  { key: 'diabetes-center', name: '糖尿病中心' },
  { key: 'thyroid-clinic', name: '甲状腺专科' },
  { key: 'osteoporosis-clinic', name: '骨质疏松专科' },
  { key: 'pituitary-clinic', name: '垂体疾病专科' },
  { key: 'asthma-clinic', name: '哮喘专科' },
  { key: 'copd-clinic', name: '慢阻肺专科' },
  { key: 'sleep-respiratory', name: '睡眠呼吸障碍科' },
  { key: 'interventional-pulmonology', name: '呼吸介入科' },
  { key: 'inflammatory-bowel-disease', name: '炎症性肠病专科' },
  { key: 'hepatology', name: '肝病科' },
  { key: 'pancreatology', name: '胰腺病专科' },
  { key: 'clinical-immunology', name: '临床免疫科' },
  { key: 'allergy', name: '变态反应科' },
  { key: 'stroke-center', name: '卒中中心' },
  { key: 'epilepsy-center', name: '癫痫中心' },
  { key: 'headache-clinic', name: '头痛专科' },
  { key: 'memory-clinic', name: '记忆障碍门诊' },
  { key: 'movement-disorders', name: '运动障碍专科' },
  { key: 'neurointensive-care', name: '神经重症监护室' },
  { key: 'blood-purification', name: '血液净化中心' },
  { key: 'peritoneal-dialysis', name: '腹膜透析中心' },
  { key: 'stem-cell-transplant', name: '造血干细胞移植中心' },
  { key: 'hemophilia-center', name: '血友病中心' },
  { key: 'blood-transfusion', name: '输血科' },
  { key: 'dermatology-cosmetic', name: '皮肤美容科' },
  { key: 'dermatopathology', name: '皮肤病理科' },
  { key: 'sexually-transmitted-disease', name: '性病科' },
  { key: 'ophthalmology-cataract', name: '白内障专科' },
  { key: 'ophthalmology-glaucoma', name: '青光眼专科' },
  { key: 'ophthalmology-retina', name: '眼底病专科' },
  { key: 'ophthalmology-ocular-plastic', name: '眼整形眼眶病科' },
  { key: 'ophthalmology-pediatric', name: '小儿眼科' },
  { key: 'optometry', name: '视光学科' },
  { key: 'ent-rhinology', name: '鼻科' },
  { key: 'ent-otology', name: '耳科' },
  { key: 'ent-laryngology', name: '咽喉头颈外科' },
  { key: 'ent-hearing', name: '听力眩晕中心' },
  { key: 'stomatology-pediatric', name: '儿童口腔科' },
  { key: 'stomatology-orthopedics', name: '口腔颌面外科' },
  { key: 'stomatology-periodontics', name: '牙周科' },
  { key: 'stomatology-endodontics2', name: '牙体牙髓科' },
  { key: 'tcm-pediatrics', name: '中医儿科' },
  { key: 'tcm-dermatology', name: '中医皮肤科' },
  { key: 'tcm-ophthalmology', name: '中医眼科' },
  { key: 'tcm-ent', name: '中医耳鼻喉科' },
  { key: 'tcm-rehabilitation', name: '中医康复科' },
  { key: 'integrative-medicine', name: '中西医结合科' },
  { key: 'radiation-oncology', name: '放射治疗科' },
  { key: 'medical-oncology', name: '肿瘤内科' },
  { key: 'surgical-oncology', name: '肿瘤外科' },
  { key: 'palliative-care', name: '姑息治疗科' },
  { key: 'psychopharmacology', name: '精神药理专科' },
  { key: 'eating-disorders', name: '进食障碍门诊' },
  { key: 'obsessive-compulsive-disorder', name: '强迫症门诊' },
  { key: 'autism-spectrum', name: '孤独症谱系障碍门诊' },
  { key: 'adhd-clinic', name: '注意缺陷多动障碍门诊' },
  { key: 'senile-dementia', name: '老年痴呆门诊' },
  { key: 'sexual-psychology', name: '性心理门诊' },
  { key: 'trauma-psychotherapy', name: '创伤心理治疗门诊' },
  { key: 'sandplay-therapy', name: '沙盘治疗门诊' },
  { key: 'art-therapy', name: '艺术治疗门诊' },
  { key: 'dance-therapy', name: '舞动治疗门诊' },
  { key: 'music-therapy', name: '音乐治疗门诊' },

  // ===== 2026-10-30 扩展补充 =====
  { key: 'preventive-care', name: '预防保健科' },
  { key: 'hyperbaric-oxygen', name: '高压氧科' },
  { key: 'medical-imaging', name: '医学影像科' },
  { key: 'ct-room', name: 'CT室' },
  { key: 'mri-room', name: 'MRI室' },
  { key: 'nuclear-medicine', name: '核医学科' },
  { key: 'nutrition', name: '营养科' },
  { key: 'clinical-psychology', name: '临床心理科' },
  { key: 'day-ward', name: '日间病房' },
  { key: 'day-surgery', name: '日间手术室' },
  { key: 'home-bed-ward', name: '家庭病床科' },
  { key: 'vip-clinic', name: '特需门诊' },
  { key: 'international-medical', name: '国际医疗部' },
  { key: 'health-management-center', name: '健康管理中心' },
  { key: 'physical-examination-center', name: '体检中心' },
  { key: 'fever-clinic', name: '发热门诊' },
  { key: 'diarrhea-clinic', name: '肠道门诊' },
  ];

const DEPARTMENT_NAME_MAP: Record<string, string> = DEPARTMENTS.reduce(
  (acc, d) => ({ ...acc, [d.key]: d.name }),
  {} as Record<string, string>,
);

export function getDepartmentName(key: string): string {
  return DEPARTMENT_NAME_MAP[key] || key;
}

export function getDepartmentDisplay(
  department: string,
  departments?: string[],
): string {
  // 优先使用 departments 数组（多科室）
  if (departments && departments.length > 0) {
    const names = departments.map((k) => getDepartmentName(k));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  // 兼容旧数据：department 可能是逗号分隔的多个 key
  if (department && department.includes(',')) {
    const keys = department.split(',').filter(Boolean);
    const names = keys.map((k) => getDepartmentName(k.trim()));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  // 单个科室（可能是 key 也可能直接是中文名）
  return department ? getDepartmentName(department) || department : '';
}

export function isMultiConsult(department: string, departments?: string[]): boolean {
  if (departments && departments.length > 1) return true;
  if (department && department.includes(',')) {
    return department.split(',').filter(Boolean).length > 1;
  }
  return false;
}

export const CONSCIOUSNESS_OPTIONS = ['清醒', '嗜睡', '昏睡', '昏迷', '谵妄'];
export const ORIENTATION_OPTIONS = [
  '完整',
  '时间定向障碍',
  '地点定向障碍',
  '人物定向障碍',
];
export const PERCEPTION_OPTIONS = [
  '正常',
  '错觉',
  '幻听',
  '幻视',
  '幻触',
  '幻嗅',
  '幻味',
  '内脏性幻觉',
  '感知综合障碍',
];
export const THINKING_OPTIONS = [
  '正常',
  '思维奔逸',
  '思维迟缓',
  '思维贫乏',
  '思维散漫',
  '思维破裂',
  '关系妄想',
  '被害妄想',
  '夸大妄想',
  '嫉妒妄想',
  '钟情妄想',
  '疑病妄想',
  '强迫观念',
  '思维被插入',
  '思维被洞悉',
  '思维中断',
];
export const EMOTION_OPTIONS = [
  '正常',
  '情感高涨',
  '情感低落',
  '焦虑',
  '恐惧',
  '易激惹',
  '情感淡漠',
  '情感倒错',
  '矛盾情感',
  '情感不稳',
  '病理性激情',
];
export const COGNITION_OPTIONS = [
  '正常',
  '记忆增强',
  '记忆减退',
  '顺行性遗忘',
  '逆行性遗忘',
  '错构',
  '虚构',
  '注意增强',
  '注意涣散',
  '注意减退',
  '智能损害',
];
export const BEHAVIOR_OPTIONS = [
  '正常',
  '意志增强',
  '意志减退',
  '意志缺乏',
  '刻板动作',
  '模仿动作',
  '作态',
  '强迫动作',
  '冲动行为',
  '木僵',
  '蜡样屈曲',
  '违拗',
  '缄默',
];

const STORAGE_KEY = 'clinic_records';
const UPLOADED_STORAGE_KEY = 'clinic_uploaded_records';
const PENDING_KEY = 'clinic_pending_registration';

/* 门诊病历测试记录隔离：只按患者姓名/患者记录 ID 过滤；doctorName 等署名字段不在此列。 */
const TEST_CLINIC_PATIENT_NAMES = new Set(['猫猫头', '小乖', '乐可', '乐乐可可', 'LEKE', '李依晗', '啊文']);
const TEST_CLINIC_PATIENT_IDS = new Set([
  '676427aa-f662-4cf7-afcd-9cade385afc2',
  'd3389dba-b418-4978-9aa8-644f89345b13',
  '51b1f38e-66ee-4679-9ce3-338053fa684c',
]);

function isTestClinicRecord(r: ClinicRecord | undefined | null): boolean {
  if (!r) return false;
  const name = String(r.patientName || '').trim();
  const id = String(r.id || '');
  if (TEST_CLINIC_PATIENT_IDS.has(id)) return true;
  if (TEST_CLINIC_PATIENT_NAMES.has(name)) return true;
  if (name.startsWith('测试') || name === 't' || /^用户\d+$/.test(name)) return true;
  return false;
}

export function generateRecordNo(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `MZ${y}${m}${d}${rand}`;
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 量表「转患者作答」标记的持久化载体。
 *
 * 病历表没有独立的 scale_self_keys 列（云端库结构由库反向生成，不能靠加列解决），
 * 因此把标记以 `scale-self:<量表key>` 的形式附在 signature_hidden 文本数组里：
 * 该列是 text[]、编辑页保存时不会重写、印章/签名逻辑按医生姓名比对不会命中，
 * 可以同时落本地 JSON 台账与云端库，刷新后仍然有效。
 */
export const SCALE_SELF_FLAG_PREFIX = 'scale-self:';

export function readScaleSelfKeys(record: { scaleSelfKeys?: string[]; signatureHidden?: string[] } | null | undefined): string[] {
  if (!record) return [];
  const fromField = Array.isArray(record.scaleSelfKeys) ? record.scaleSelfKeys : [];
  const fromFlags = (Array.isArray(record.signatureHidden) ? record.signatureHidden : [])
    .filter((v) => typeof v === 'string' && v.startsWith(SCALE_SELF_FLAG_PREFIX))
    .map((v) => v.slice(SCALE_SELF_FLAG_PREFIX.length))
    .filter(Boolean);
  return Array.from(new Set([...fromField, ...fromFlags]));
}

/** 把量表标记写回 scaleSelfKeys + signatureHidden，返回新对象（不修改入参） */
export function applyScaleSelfKeys(record: ClinicRecord, keys: string[]): ClinicRecord {
  const next = Array.from(new Set(keys.filter(Boolean)));
  const flags = Array.isArray(record.signatureHidden)
    ? record.signatureHidden.filter((v) => typeof v !== 'string' || !v.startsWith(SCALE_SELF_FLAG_PREFIX))
    : [];
  return {
    ...record,
    scaleSelfKeys: next,
    signatureHidden: [...flags, ...next.map((k) => `${SCALE_SELF_FLAG_PREFIX}${k}`)],
  };
}

export function saveRecord(record: ClinicRecord): void {
  const records = getAllRecords();
  const existingIndex = records.findIndex((r) => r.id === record.id);
  if (existingIndex >= 0) {
    records[existingIndex] = record;
  } else {
    records.unshift(record);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('保存病历失败', String(e));
  }
}

export function getAllRecords(): ClinicRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as ClinicRecord[];
    if (!Array.isArray(data)) return [];
    const testCount = data.filter(isTestClinicRecord).length;
    if (testCount > 0) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data.filter((r) => !isTestClinicRecord(r)))); } catch { /* ignore */ }
    }
    return data.map((r) => {
      const departments = r.departments && r.departments.length > 0
        ? r.departments
        : r.department
          ? r.department.includes(',')
            ? r.department.split(',').filter(Boolean)
            : [r.department]
          : [];
      const diagnoses = migrateDiagnoses(r.diagnoses);
      const treatmentPlan = migrateTreatmentPlan(r.treatmentPlan);
      const migrated = migrateSpecialtyExamsToAuxiliary(r);
      return {
        ...r,
        departments,
        diagnoses,
        treatmentPlan,
        physicalExam: migrated.physicalExam,
        auxiliaryExam: migrated.auxiliaryExam,
        auxiliaryExamSpecialtyExams: migrated.auxiliaryExamSpecialtyExams,
      };
    }).filter((r) => !isTestClinicRecord(r));
  } catch (e) {
    return [];
  }
}

/**
 * 迁移治疗计划项：确保每项都有正确的 type 字段
 * - key 以 'surgery-' 开头 → type: 'surgery'
 * - key 为 'psychological-assessment' → type: 'assessment'
 * - 其余（含 key 为 'surgery' 的大类） → type: 'general'
 */
export function migrateTreatmentPlan(items: TreatmentPlanItem[] | undefined | null): TreatmentPlanItem[] {
  if (!Array.isArray(items)) return [];
  return items.map((t) => {
    if (t.type === 'surgery' || t.type === 'general' || t.type === 'assessment') {
      return t;
    }
    let type: TreatmentPlanItem['type'] = 'general';
    if (t.key && t.key.startsWith('surgery-')) {
      type = 'surgery';
    } else if (t.key === 'psychological-assessment') {
      type = 'assessment';
    }
    return { ...t, type };
  });
}

export function migrateSpecialtyExamsToAuxiliary(
  r: ClinicRecord,
): { physicalExam: ClinicRecord['physicalExam']; auxiliaryExam: string; auxiliaryExamSpecialtyExams: SpecialtyExamItem[] } {
  const items = r.physicalExam?.customSpecialtyExams;
  const existingAuxSpecialtyExams = Array.isArray((r as { auxiliaryExamSpecialtyExams?: unknown }).auxiliaryExamSpecialtyExams)
    ? ((r as { auxiliaryExamSpecialtyExams: SpecialtyExamItem[] }).auxiliaryExamSpecialtyExams)
    : [];
  if (!Array.isArray(items) || items.length === 0) {
    return {
      physicalExam: r.physicalExam as ClinicRecord['physicalExam'],
      auxiliaryExam: r.auxiliaryExam ?? '',
      auxiliaryExamSpecialtyExams: existingAuxSpecialtyExams,
    };
  }
  const existing = r.auxiliaryExam?.trim() ?? '';
  const validItems = items.filter((e) => e && e.name);
  const lines = validItems.map((e) => `${e.name}：${e.result || ''}`.trim());
  const migratedStructured: SpecialtyExamItem[] = validItems.map((e, idx) => ({
    id: e.id || `migrated-aux-se-${Date.now()}-${idx}`,
    category: e.category || '',
    name: e.name,
    result: e.result || '',
    examSite: e.examSite || '',
    examPurpose: e.examPurpose || '',
    clinicalDiagnosis: e.clinicalDiagnosis || '',
  }));
  const mergedStructured = [...existingAuxSpecialtyExams, ...migratedStructured];
  if (lines.length === 0) {
    return {
      physicalExam: { ...(r.physicalExam as ClinicRecord['physicalExam']), customSpecialtyExams: [] },
      auxiliaryExam: existing,
      auxiliaryExamSpecialtyExams: mergedStructured,
    };
  }
  const migratedText = lines.join('\n');
  const nextAuxiliary = existing ? `${existing}\n\n${migratedText}` : migratedText;
  return {
    physicalExam: { ...(r.physicalExam as ClinicRecord['physicalExam']), customSpecialtyExams: [] },
    auxiliaryExam: nextAuxiliary,
    auxiliaryExamSpecialtyExams: mergedStructured,
  };
}

export function getRecordById(id: string): ClinicRecord | undefined {
  const records = getAllRecords();
  return records.find((r) => r.id === id);
}

/**
 * 更新记录 ID（用于本地草稿 ID → 后端真实 UUID 的迁移）
 * 加号草稿先写入 localStorage 时使用本地 ID，后端创建成功后用真实 UUID 替换，
 * 避免 LEKE 门诊列表中同时出现本地草稿和后端记录两条重复数据。
 */
export function updateRecordId(oldId: string, newId: string): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const records = JSON.parse(raw) as ClinicRecord[];
    if (!Array.isArray(records)) return;
    const idx = records.findIndex((r) => r.id === oldId);
    if (idx < 0) return;
    records[idx] = { ...records[idx], id: newId };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('更新记录ID失败', String(e));
  }
}

/**
 * 从手动上传记录（clinic_uploaded_records）中删除指定 id 的记录
 */
export function deleteUploadedRecord(id: string): void {
  try {
    const raw = localStorage.getItem(UPLOADED_STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as Array<{ id: string }>;
    if (!Array.isArray(data)) return;
    const remaining = data.filter((r) => r.id !== id);
    if (remaining.length === 0) {
      localStorage.removeItem(UPLOADED_STORAGE_KEY);
    } else {
      localStorage.setItem(UPLOADED_STORAGE_KEY, JSON.stringify(remaining));
    }
  } catch (e) {
    logger.error('删除上传病历失败', String(e));
  }
}

/**
 * 统一删除本地病历：同时从 clinic_records 和 clinic_uploaded_records 两个 key 中清除
 * 保证删除后刷新页面不会再出现
 */
export function deleteRecord(id: string): void {
  // 1. 删除 clinic_records 中的记录
  const records = getAllRecords().filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('删除病历失败', String(e));
  }
  // 2. 同步删除 clinic_uploaded_records 中的记录（如果存在）
  deleteUploadedRecord(id);
}

/**
 * 批量删除本地病历：同时从 clinic_records 和 clinic_uploaded_records 两个 key 中清除
 */
export function batchDeleteRecords(ids: string[]): void {
  if (!ids || ids.length === 0) return;
  const idSet = new Set(ids);

  // 1. 删除 clinic_records 中的记录
  const records = getAllRecords().filter((r) => !idSet.has(r.id));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('批量删除病历失败', String(e));
  }

  // 2. 同步删除 clinic_uploaded_records 中的记录
  try {
    const raw = localStorage.getItem(UPLOADED_STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as Array<{ id: string }>;
      if (Array.isArray(data)) {
        const remaining = data.filter((r) => !idSet.has(r.id));
        if (remaining.length === 0) {
          localStorage.removeItem(UPLOADED_STORAGE_KEY);
        } else {
          localStorage.setItem(UPLOADED_STORAGE_KEY, JSON.stringify(remaining));
        }
      }
    }
  } catch (e) {
    logger.error('批量删除上传病历失败', String(e));
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function cleanupOrphanServerRecords(validServerIds: Set<string>): void {
  const allLocal = getAllRecords();
  const orphanIds = allLocal
    .filter((r) => UUID_REGEX.test(r.id) && !validServerIds.has(r.id))
    .map((r) => r.id);
  if (orphanIds.length === 0) return;
  const remaining = allLocal.filter((r) => !orphanIds.includes(r.id));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
    logger.info(`清理了 ${orphanIds.length} 条本地僵尸病历记录`);
  } catch (e) {
    logger.error('清理僵尸病历失败', String(e));
  }
}

export function savePendingRegistration(form: RegistrationForm): void {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(form));
  } catch (e) {
    logger.error('保存挂号信息失败', String(e));
  }
}

export function getPendingRegistration(): RegistrationForm | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RegistrationForm;
  } catch (e) {
    return null;
  }
}

export function clearPendingRegistration(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch (e) {
    // ignore
  }
}

export function createEmptyRecord(form: RegistrationForm): ClinicRecord {
  const now = new Date();
  const visitDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const deptKeys = form.departments && form.departments.length > 0
    ? form.departments
    : form.department ? [form.department] : [];
  const primaryDept = deptKeys.length > 0 ? deptKeys[0] : form.department;

  return {
    id: generateId(),
    recordNo: generateRecordNo(),
    visitDate,
    department: primaryDept,
    departments: deptKeys,
    patientName: form.patientName,
    gender: form.gender,
    age: form.age,
    phone: form.phone,
    doctorName: '乐可',
    visitMethod: '',
    cooperation: '',
    occupation: '',
    education: '',
    ethnicity: '',
    nativePlace: '',
    address: '',
    chiefComplaint: form.chiefComplaint,
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
     physicalExam: {
       general: '',
       consciousness: [],
       consciousnessNotes: '',
       orientation: [],
       orientationNotes: '',
       perception: [],
       perceptionNotes: '',
       thinking: [],
       thinkingNotes: '',
       emotion: [],
       emotionNotes: '',
       cognition: [],
       cognitionNotes: '',
       behavior: [],
       behaviorNotes: '',
       notes: '',
       customSpecialtyExams: [],
     },
    auxiliaryExam: '',
    auxiliaryExamScales: [],
    auxiliaryExamSpecialtyExams: [],
    diagnoses: [],
    preliminaryDiagnoses: [],
    preliminaryImpressions: [],
    prescriptions: [],
    treatmentPlan: [],
    nonDrugTreatment: '',
    healthEducation: '',
    signatureHidden: [],
    createdAt: Date.now(),
  };
}

// ==================== EMR ↔ LEKE 双向同步 ====================

/** EMR 门诊病历列表项类型（与 EmrOutpatientListPage 对齐） */
export interface EmrOutpatientRecord {
  id: string;
  patientName: string;
  gender: string;
  age: number;
  department: string;
  diagnosis: string;
  visitDate: string;
  status: '已完成' | '草稿' | '书写中' | '待质控';
  doctor: string;
  /** 病历号（对应 recordNo） */
  recordNo?: string;
  /** 来源标识：leke=LEKE门诊 / emr=EMR系统 */
  source?: 'leke' | 'emr';
}

/**
 * 将 LEKE ClinicRecord 转换为 EMR 列表展示格式
 */
export function convertClinicToEmrRecord(record: ClinicRecord): EmrOutpatientRecord {
  const diagnosisText = (record.diagnoses ?? [])
    .map((d: DiagnosisItem) => getDiagnosisDisplay(d))
    .filter(Boolean)
    .join('、');

  const ageNum = record.age ? Number.parseInt(String(record.age), 10) : 0;

  // 状态推断：有诊断+有主诉 → 已完成；有主诉无诊断 → 书写中；空 → 草稿
  let status: EmrOutpatientRecord['status'] = '草稿';
  if (record.diagnoses && record.diagnoses.length > 0) {
    status = '已完成';
  } else if (record.chiefComplaint || record.presentIllness) {
    status = '书写中';
  }

  return {
    id: record.id,
    recordNo: record.recordNo,
    patientName: record.patientName || '未命名患者',
    gender: record.gender || '未填',
    age: Number.isFinite(ageNum) ? ageNum : 0,
    department: record.department || '未填科室',
    diagnosis: diagnosisText || '未诊断',
    visitDate: record.visitDate || new Date().toISOString().slice(0, 10),
    status,
    doctor: record.doctorName || '',
    source: 'leke',
  };
}

/**
 * 将 EMR 表单数据转换为 LEKE ClinicRecord 并保存
 * @param emrData EMR 新建页表单数据
 * @param patientInfo 患者信息
 * @param department 就诊科室
 * @param status 状态
 * @param existingId 编辑时传已有 id
 */
export function saveEmrAsClinicRecord(params: {
  emrData: {
    chiefComplaint: string;
    presentIllness: string;
    pastHistory: string;
    personalHistory: string;
    familyHistory: string;
    physicalExam: string;
    auxiliaryExam: string;
    preliminaryDiagnosis: string;
    diagnosis: string;
    treatmentPlan: string;
  };
  patientInfo: { id: string; name: string; gender: string; age: number; idCard?: string; phone?: string };
  department: string;
  status: '草稿' | '待质控';
  existingId?: string;
}): ClinicRecord {
  const { emrData, patientInfo, department, status, existingId } = params;

  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);

  // 诊断文本 → DiagnosisItem 数组（简单按顿号/逗号拆分）
  const diagnosisNames = emrData.diagnosis
    ? emrData.diagnosis.split(/[、,，\n]+/).map((s) => s.trim()).filter(Boolean)
    : [];
  const diagnoses: DiagnosisItem[] = diagnosisNames.map((name: string): DiagnosisItem => ({
    diseaseKey: name,
    customName: name,
  }));

  // 治疗计划文本 → TreatmentPlanItem 数组（按行拆分）
  const treatmentPlanLines = emrData.treatmentPlan
    ? emrData.treatmentPlan.split('\n').map((s) => s.trim()).filter(Boolean)
    : [];
  const treatmentPlan = treatmentPlanLines.map((line: string, idx: number) => ({
    key: `emr-plan-${idx}`,
    name: line,
    type: 'general' as const,
  }));

  const record: ClinicRecord = {
    id: existingId || generateId(),
    recordNo: existingId
      ? (getRecordById(existingId)?.recordNo || generateRecordNo())
      : generateRecordNo(),
    visitDate: today,
    department,
    departments: [department],
    patientName: patientInfo.name,
    gender: patientInfo.gender,
    age: String(patientInfo.age),
    phone: patientInfo.phone || '',
    visitMethod: '',
    cooperation: '',
    occupation: '',
    education: '',
    ethnicity: '',
    nativePlace: '',
    address: '',
    chiefComplaint: emrData.chiefComplaint,
    presentIllness: emrData.presentIllness,
    pastHistory: emrData.pastHistory,
    personalHistory: emrData.personalHistory,
    familyHistory: emrData.familyHistory,
    physicalExam: {
      general: emrData.physicalExam,
      consciousness: [],
      consciousnessNotes: '',
      orientation: [],
      orientationNotes: '',
      perception: [],
      perceptionNotes: '',
      thinking: [],
      thinkingNotes: '',
      emotion: [],
      emotionNotes: '',
      cognition: [],
      cognitionNotes: '',
      behavior: [],
      behaviorNotes: '',
      notes: '',
      customSpecialtyExams: [],
    },
    auxiliaryExam: emrData.auxiliaryExam,
    auxiliaryExamScales: [],
    auxiliaryExamSpecialtyExams: [],
    diagnoses,
    preliminaryDiagnoses: emrData.preliminaryDiagnosis
      ? [{ diseaseKey: emrData.preliminaryDiagnosis, customName: emrData.preliminaryDiagnosis }]
      : [],
    preliminaryImpressions: [],
    prescriptions: [],
    treatmentPlan,
    nonDrugTreatment: '',
    healthEducation: '',
    doctorName: '乐可',
    signatureHidden: [],
    createdAt: now,
    _emrSource: true,
    _emrStatus: status,
  } as ClinicRecord & { _emrSource?: boolean; _emrStatus?: string };

  saveRecord(record);
  return record;
}

/**
 * 获取所有 EMR 门诊病历（LEKE + EMR 来源合并，统一从 clinic_records 读取）
 */
export function getAllEmrOutpatientRecords(): EmrOutpatientRecord[] {
  const allRecords = getAllRecords();
  return allRecords.map(convertClinicToEmrRecord);
}

/**
 * 删除 EMR 门诊病历（同步删除 LEKE 存储中的记录）
 */
export function deleteEmrOutpatientRecord(id: string): void {
  deleteRecord(id);
}

// ==================== HIS 门诊 → LEKE 双向同步 ====================

/**
 * HIS 加号/挂号信息 → LEKE ClinicRecord 草稿
 * 加号时立即在 clinic_records 创建一条草稿病历，确保 LEKE 门诊列表可见。
 */
export function saveRegistrationAsClinicDraft(params: {
  patientName: string;
  gender: string;
  age: number | string;
  phone?: string;
  department: string;
  chiefComplaint?: string;
  diagnosis?: string;
  doctorName?: string;
  existingId?: string;
}): ClinicRecord {
  const { patientName, gender, age, phone, department, chiefComplaint, diagnosis, doctorName, existingId } = params;
  const today = new Date().toISOString().slice(0, 10);

  const diagnoses: DiagnosisItem[] = diagnosis
    ? diagnosis.split(/[、,，\n]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name: string): DiagnosisItem => ({
          diseaseKey: name,
          customName: name,
        }))
    : [];

  const record: ClinicRecord = {
    id: existingId || generateId(),
    recordNo: existingId
      ? (getRecordById(existingId)?.recordNo || generateRecordNo())
      : generateRecordNo(),
    visitDate: today,
    department,
    departments: [department],
    patientName,
    gender: gender || '',
    age: String(age),
    phone: phone || '',
    visitMethod: '',
    cooperation: '',
    occupation: '',
    education: '',
    ethnicity: '',
    nativePlace: '',
    address: '',
    chiefComplaint: chiefComplaint || '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: {
      consciousness: [],
      orientation: [],
      perception: [],
      thinking: [],
      emotion: [],
      cognition: [],
      behavior: [],
      general: '',
      notes: '',
      consciousnessNotes: '',
      orientationNotes: '',
      perceptionNotes: '',
      thinkingNotes: '',
      emotionNotes: '',
      cognitionNotes: '',
      behaviorNotes: '',
      customSpecialtyExams: [],
    },
    auxiliaryExam: '',
    auxiliaryExamScales: [],
    auxiliaryExamSpecialtyExams: [],
    diagnoses,
    preliminaryDiagnoses: diagnoses.map((d) => ({ ...d })),
    preliminaryImpressions: [],
    prescriptions: [],
    treatmentPlan: [],
    nonDrugTreatment: '',
    healthEducation: '',
    doctorName: doctorName || '',
    signatureHidden: [],
    createdAt: Date.now(),
    _hisSource: true,
    _hisStatus: '候诊',
  } as ClinicRecord & { _hisSource?: boolean; _hisStatus?: string };

  saveRecord(record);
  return record;
}

/**
 * HIS 门诊接诊记录（OutpatientRecord 格式）→ 更新到 LEKE clinic_records
 * 接诊保存/完成时调用，确保 HIS 写的病历在 LEKE 门诊列表可见。
 * @param hisRecord HIS 本地保存的 OutpatientRecord 对象
 * @param existingClinicId 对应已存在的 clinic_records 记录ID（加号草稿），有则更新，无则新建
 */
export function saveHisOutpatientAsClinicRecord(
  hisRecord: {
    id: string;
    patientId: string;
    patientName: string;
    gender: string;
    age: number;
    department: string;
    visitNo: string;
    regNo: string;
    visitTime: string;
    chiefComplaint: string;
    presentIllness: string;
    pastHistory: {
      diseaseHistory: string;
      surgeryHistory: string;
      transfusionHistory: string;
      allergyHistory: string;
    };
    personalHistory: string;
    familyHistory: string;
    physicalExam: {
      general: string;
      head: string;
      neck: string;
      chest: string;
      abdomen: string;
      extremities: string;
      nervous: string;
    };
    diagnosis: string;
    treatmentOpinion: string;
    doctorName: string;
  },
  existingClinicId?: string,
): ClinicRecord {
  const visitDate = hisRecord.visitTime
    ? hisRecord.visitTime.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  // 诊断文本 → DiagnosisItem
  const diagnosisLines = hisRecord.diagnosis
    ? hisRecord.diagnosis.split('\n').map((s) => s.trim()).filter(Boolean)
    : [];
  const diagnoses: DiagnosisItem[] = diagnosisLines.map((line: string, idx: number): DiagnosisItem => {
    const clean = line.replace(/^\d+\.\s*/, '').trim();
    return { diseaseKey: `his-diag-${idx}`, customName: clean };
  });

  // 既往史拼接
  const pastHistoryText = [
    hisRecord.pastHistory.diseaseHistory && `既往史：${hisRecord.pastHistory.diseaseHistory}`,
    hisRecord.pastHistory.surgeryHistory && `手术史：${hisRecord.pastHistory.surgeryHistory}`,
    hisRecord.pastHistory.transfusionHistory && `输血史：${hisRecord.pastHistory.transfusionHistory}`,
    hisRecord.pastHistory.allergyHistory && `过敏史：${hisRecord.pastHistory.allergyHistory}`,
  ].filter(Boolean).join('；');

  // 体格检查拼接
  const peNotes = [
    hisRecord.physicalExam.head && `头颈部：${hisRecord.physicalExam.head}`,
    hisRecord.physicalExam.neck && `颈部：${hisRecord.physicalExam.neck}`,
    hisRecord.physicalExam.chest && `胸肺：${hisRecord.physicalExam.chest}`,
    hisRecord.physicalExam.abdomen && `腹部：${hisRecord.physicalExam.abdomen}`,
    hisRecord.physicalExam.extremities && `四肢脊柱：${hisRecord.physicalExam.extremities}`,
    hisRecord.physicalExam.nervous && `神经系统：${hisRecord.physicalExam.nervous}`,
  ].filter(Boolean).join('\n');

  const id = existingClinicId || `his_${hisRecord.id}`;
  const existing = existingClinicId ? getRecordById(existingClinicId) : undefined;

  const record: ClinicRecord = {
    id,
    recordNo: existing?.recordNo || hisRecord.regNo || generateRecordNo(),
    visitDate,
    department: hisRecord.department,
    departments: [hisRecord.department],
    patientName: hisRecord.patientName,
    gender: hisRecord.gender || '',
    age: String(hisRecord.age),
    phone: '',
    visitMethod: '',
    cooperation: '',
    occupation: '',
    education: '',
    ethnicity: '',
    nativePlace: '',
    address: '',
    chiefComplaint: hisRecord.chiefComplaint,
    presentIllness: hisRecord.presentIllness,
    pastHistory: pastHistoryText,
    personalHistory: hisRecord.personalHistory,
    familyHistory: hisRecord.familyHistory,
    physicalExam: {
      consciousness: [],
      orientation: [],
      perception: [],
      thinking: [],
      emotion: [],
      cognition: [],
      behavior: [],
      general: hisRecord.physicalExam.general || '',
      notes: peNotes,
      consciousnessNotes: '',
      orientationNotes: '',
      perceptionNotes: '',
      thinkingNotes: '',
      emotionNotes: '',
      cognitionNotes: '',
      behaviorNotes: '',
      customSpecialtyExams: [],
    },
    auxiliaryExam: '',
    auxiliaryExamScales: [],
    auxiliaryExamSpecialtyExams: [],
    diagnoses,
    preliminaryDiagnoses: diagnoses.map((d) => ({ ...d })),
    preliminaryImpressions: [],
    prescriptions: [],
    treatmentPlan: [],
    nonDrugTreatment: hisRecord.treatmentOpinion,
    healthEducation: '',
    doctorName: hisRecord.doctorName || '',
    signatureHidden: [],
    createdAt: existing?.createdAt || Date.now(),
    _hisSource: true,
    _hisStatus: '已完成',
    _hisRecordId: hisRecord.id,
  } as ClinicRecord & { _hisSource?: boolean; _hisStatus?: string; _hisRecordId?: string };

  saveRecord(record);
  return record;
}

const HIS_STORAGE_KEY = 'his_outpatient_records';
const HIS_SYNCED_IDS_KEY = 'his_outpatient_synced_ids_to_clinic';

/**
 * 将 HIS 本地门诊病历（his_outpatient_records）增量同步到 LEKE clinic_records
 * 每次加载列表时调用，仅同步尚未同步过的新增记录，确保 HIS 的全部病历在 LEKE 门诊列表可见。
 * 用已同步 ID 集合做去重，而非一次性标记位，支持持续增量。
 * @returns 本次同步的记录数量
 */
export function syncHisOutpatientToClinicRecords(): number {
  try {
    // 读取已同步的 HIS 记录 ID 集合
    const syncedRaw = localStorage.getItem(HIS_SYNCED_IDS_KEY);
    const syncedIds = new Set<string>(syncedRaw ? JSON.parse(syncedRaw) : []);

    const raw = localStorage.getItem(HIS_STORAGE_KEY);
    if (!raw) {
      return 0;
    }

    const hisRecords = JSON.parse(raw) as Array<{
      id: string;
      patientId: string;
      patientName: string;
      gender: string;
      age: number;
      department: string;
      visitNo: string;
      regNo: string;
      visitTime: string;
      chiefComplaint: string;
      presentIllness: string;
      pastHistory: {
        diseaseHistory: string;
        surgeryHistory: string;
        transfusionHistory: string;
        allergyHistory: string;
      };
      personalHistory: string;
      familyHistory: string;
      physicalExam: {
        general: string;
        head: string;
        neck: string;
        chest: string;
        abdomen: string;
        extremities: string;
        nervous: string;
      };
      diagnosis: string;
      treatmentOpinion: string;
      doctorName: string;
    }>;

    if (!Array.isArray(hisRecords) || hisRecords.length === 0) {
      return 0;
    }

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let syncedCount = 0;
    const newlySynced: string[] = [];

    for (const hr of hisRecords) {
      // 后端 UUID 记录：已通过 API 出现在 LEKE 列表，跳过避免重复
      if (UUID_REGEX.test(hr.id)) {
        syncedIds.add(hr.id);
        continue;
      }
      // 已同步过的跳过
      if (syncedIds.has(hr.id)) continue;
      // 已存在则跳过（兼容旧数据）
      const existingId = `his_${hr.id}`;
      if (getRecordById(existingId)) {
        syncedIds.add(hr.id);
        continue;
      }
      try {
        saveHisOutpatientAsClinicRecord(hr);
        syncedCount += 1;
        newlySynced.push(hr.id);
      } catch (e) {
        logger.warn('同步 HIS 病历失败', hr.id, e);
      }
    }

    // 更新已同步 ID 集合
    for (const id of newlySynced) {
      syncedIds.add(id);
    }
    localStorage.setItem(HIS_SYNCED_IDS_KEY, JSON.stringify(Array.from(syncedIds)));
    return syncedCount;
  } catch (e) {
    logger.error('同步 HIS 病历到 LEKE 失败', e);
    return 0;
  }
}
