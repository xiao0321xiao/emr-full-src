import { logger } from '@lark-apaas/client-toolkit/logger';
export interface PhysicalExam {
  general: string;
  consciousness: string[];
  orientation: string[];
  perception: string[];
  thinking: string[];
  emotion: string[];
  cognition: string[];
  behavior: string[];
  notes: string;
}

export interface PrescriptionItem {
  drugKey: string;
  customName?: string;
  form?: string;
  specLabel?: string;
  manufacturer?: string;
  dosageAmount?: string;
  frequency?: string;
  timing?: string;
  route?: string;
  durationDays?: string;
  quantity?: string;
  dosage: string;
  duration: string;
  // 灵活模式字段
  dosageMode?: 'simple' | 'flexible';
  morningDosage?: string;
  noonDosage?: string;
  eveningDosage?: string;
  bedtimeDosage?: string;
  frequencyPreset?: string;
}

export interface DiagnosisItem {
  diseaseKey: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  customName?: string;
  customIcd10?: string;
  isSuspected?: boolean;
}

export interface AuxExamChecked {
  [itemKey: string]: { checked: boolean; result: string };
}

export interface TreatmentPlanItem {
  key: string;
  name: string;
  details?: string;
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
  type DiagnosisCombo,
} from './diagnosis-combo';

Object.assign(DIAGNOSIS_COMBO_OPTIONS, FULL_COMBO as Record<string, DiagnosisCombo>);

export function getDiagnosisDisplay(item: DiagnosisItem, diseaseNameFallback?: string): string {
  let base = '';
  if (item.customName) {
    base = item.customName;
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
        base = diseaseNameFallback || combo.baseName || item.diseaseKey;
      }
    } else {
      // 全科疾病（非精神科诊断组合）
      const gen = getGeneralDiagnosis(item.diseaseKey);
      if (gen) {
        base = gen.name;
      } else {
        base = diseaseNameFallback || item.diseaseKey;
      }
    }
  }
  if (item.isSuspected) {
    return base + '？';
  }
  return base;
}

export function getDiagnosisIcd10(diseaseKey: string): string | undefined {
  return getIcd10(diseaseKey);
}

export function getDiagnosisItemIcd10(item: DiagnosisItem): string | undefined {
  if (item.customIcd10) return item.customIcd10;
  return getIcd10(item.diseaseKey);
}

export function getDiagnosisIcd11(diseaseKey: string): string | undefined {
  return getIcd11(diseaseKey);
}

import {
  GENERAL_DIAGNOSES,
  GENERAL_DIAGNOSES_BY_DEPT,
  GENERAL_DEPARTMENTS,
  getGeneralDiagnosis,
  type GeneralDiagnosis,
} from './general-diagnoses';
import { type MedicationInfo } from './medications';
import { MEDICATION_FORM_LABELS, FREQUENCY_PRESETS } from './prescription-meta';

export type {
  GeneralDiagnosis,
};

// 合并精神科诊断组合 + 全科疾病，用于问诊页诊断选择器搜索
export function getAllDiagnosesForSearch(): { key: string; name: string; icd10?: string; icd11?: string; aliases?: string[]; source: 'combo' | 'general'; }[] {
  const results: { key: string; name: string; icd10?: string; icd11?: string; aliases?: string[]; source: 'combo' | 'general'; }[] = [];
  for (const [key, combo] of Object.entries(DIAGNOSIS_COMBO_OPTIONS)) {
    results.push({
      key,
      name: combo.baseName,
      icd10: combo.icd10,
      icd11: combo.icd11,
      aliases: combo.aliases,
      source: 'combo',
    });
  }
  for (const d of GENERAL_DIAGNOSES) {
    results.push({
      key: d.key,
      name: d.name,
      icd10: d.icd10,
      icd11: d.icd11,
      aliases: d.aliases,
      source: 'general',
    });
  }
  return results;
}

export function getDiagnosisWithIcdDisplay(item: DiagnosisItem, diseaseNameFallback?: string): string {
  const baseDisplay = getDiagnosisDisplay(item, diseaseNameFallback);
  const icd10 = getDiagnosisIcd10(item.diseaseKey)
    ?? getGeneralDiagnosis(item.diseaseKey)?.icd10;
  if (icd10) {
    return `${baseDisplay}（ICD-10: ${icd10}）`;
  }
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
}

export function formatTreatmentPlanDisplay(items: TreatmentPlanItem[]): string {
  if (!items || items.length === 0) return '';
  const mainItems = items.filter((t) => t.key !== 'psychological-assessment');
  const assessmentItem = items.find((t) => t.key === 'psychological-assessment');
  const parts: string[] = [];
  if (mainItems.length > 0) {
    parts.push(`治疗计划：${mainItems.map((t) => t.name).join('、')}`);
  }
  if (assessmentItem && assessmentItem.details) {
    parts.push(`心理测评：${assessmentItem.details}`);
  }
  return parts.join('；');
}

export const TREATMENT_PLAN_OPTIONS = [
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
  { key: 'psychological-assessment', name: '心理测评' },
];

export const PSYCHOLOGICAL_ASSESSMENT_SCALES = [
  'SCL-90', 'SDS', 'SAS', 'PHQ-9', 'GAD-7', 'BRMS', 'SAPS',
  'HRSD', 'HAMA', 'MDQ', 'SSI', 'PCL-5', 'MSSMHS', 'EPDS',
  'HCL-32', 'EPQ', 'IQ测验', 'TESS', 'ADL', '金赛性学调查',
];

export function formatPrescriptionDisplay(
  p: PrescriptionItem,
  med?: MedicationInfo,
): PrescriptionDisplay {
  const genericName = p.customName || med?.genericName || p.drugKey;
  const manufacturer = p.manufacturer || '';
  const specLabel = p.specLabel || '';
  const qty = p.quantity || '1';
  const nameLine =
    `${genericName}${manufacturer ? `[${manufacturer}]` : ''}` +
    `${specLabel ? `[${specLabel}]` : ''} X ${qty}盒`;

  const days = p.durationDays ? `${p.durationDays}天` : '';
  const routePart = p.route || '';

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
    // 简单模式：保持原有逻辑
    const parts: string[] = [];
    if (p.dosageAmount) parts.push(`每次${p.dosageAmount}`);
    if (p.frequency) parts.push(p.frequency);
    if (p.route) parts.push(p.route);
    usageBase = parts.join('，');
  }

  // 加上途径（灵活模式下上面没拼途径，这里补上）
  if (p.dosageMode === 'flexible' && routePart && !usageBase.includes(routePart)) {
    usageBase = usageBase ? `${usageBase}，${routePart}` : routePart;
  }

  const usageLine = usageBase
    ? `${usageBase}${days ? '，' + days : ''}`
    : p.dosage
      ? `${p.dosage}${p.duration ? '，' + p.duration : ''}`
      : '遵医嘱';

  return { nameLine, usageLine };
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
      return item as DiagnosisItem;
    }
    return { diseaseKey: String(item) };
  });
}

export interface ClinicRecord {
  id: string;
  recordNo: string;
  visitDate: string;
  department: string;
  departments: string[];
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: PhysicalExam;
  auxiliaryExam: string;
  diagnoses: DiagnosisItem[];
  prescriptions: PrescriptionItem[];
  treatmentPlan: TreatmentPlanItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  createdAt: number;
}

export interface RegistrationForm {
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  department: string;
  departments: string[];
  chiefComplaint: string;
}

export const DEPARTMENTS = [
  { key: 'psychiatry', name: '精神科' },
  { key: 'psychology', name: '心理科' },
  { key: 'neurology', name: '神经内科' },
  { key: 'internal-medicine', name: '内科' },
  { key: 'cardiology', name: '心血管内科' },
  { key: 'respiratory', name: '呼吸内科' },
  { key: 'gastroenterology', name: '消化内科' },
  { key: 'nephrology', name: '肾内科' },
  { key: 'hematology', name: '血液内科' },
  { key: 'endocrinology', name: '内分泌科' },
  { key: 'rheumatology', name: '风湿免疫科' },
  { key: 'infectious-disease', name: '感染科' },
  { key: 'geriatrics', name: '老年病科' },
  { key: 'general-surgery', name: '外科' },
  { key: 'orthopedics', name: '骨科' },
  { key: 'neurosurgery', name: '神经外科' },
  { key: 'cardiothoracic-surgery', name: '心胸外科' },
  { key: 'urology', name: '泌尿外科' },
  { key: 'plastic-surgery', name: '整形外科' },
  { key: 'gynecology', name: '妇科' },
  { key: 'obstetrics', name: '产科' },
  { key: 'reproductive-medicine', name: '生殖医学科' },
  { key: 'pediatrics', name: '儿科' },
  { key: 'dermatology', name: '皮肤科' },
  { key: 'ophthalmology', name: '眼科' },
  { key: 'ent', name: '耳鼻喉科' },
  { key: 'stomatology', name: '口腔科' },
  { key: 'tcm', name: '中医科' },
  { key: 'rehabilitation', name: '康复医学科' },
  { key: 'emergency', name: '急诊科' },
  { key: 'icu', name: '重症医学科' },
  { key: 'oncology', name: '肿瘤科' },
  { key: 'clinical-nutrition', name: '临床营养科' },
  { key: 'occupational-medicine', name: '职业病科' },
  { key: 'pain', name: '疼痛科' },
  { key: 'sleep-medicine', name: '睡眠医学科' },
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
const PENDING_KEY = 'clinic_pending_registration';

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
    return data.map((r) => ({
      ...r,
      departments: r.departments && r.departments.length > 0
        ? r.departments
        : r.department
          ? r.department.includes(',')
            ? r.department.split(',').filter(Boolean)
            : [r.department]
          : [],
      diagnoses: migrateDiagnoses(r.diagnoses),
    }));
  } catch (e) {
    return [];
  }
}

export function getRecordById(id: string): ClinicRecord | undefined {
  const records = getAllRecords();
  return records.find((r) => r.id === id);
}

export function deleteRecord(id: string): void {
  const records = getAllRecords().filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('删除病历失败', String(e));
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
    chiefComplaint: form.chiefComplaint,
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: {
      general: '',
      consciousness: [],
      orientation: [],
      perception: [],
      thinking: [],
      emotion: [],
      cognition: [],
      behavior: [],
      notes: '',
    },
    auxiliaryExam: '',
    diagnoses: [],
    prescriptions: [],
    treatmentPlan: [],
    nonDrugTreatment: '',
    healthEducation: '',
    createdAt: Date.now(),
  };
}
