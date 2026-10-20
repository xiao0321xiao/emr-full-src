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
}

export interface DiagnosisItem {
  diseaseKey: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  customName?: string;
}

export interface AuxExamChecked {
  [itemKey: string]: { checked: boolean; result: string };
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
  if (item.customName) return item.customName;
  const combo = DIAGNOSIS_COMBO_OPTIONS[item.diseaseKey];
  if (combo && 'namePattern' in combo && typeof combo.namePattern === 'function') {
    try {
      const result = getDiagnosisFullDisplay(item.diseaseKey, {
        episodeType: item.episodeType,
        severity: item.severity,
        subtype: item.subtype,
        specifiers: item.specifiers,
        course: item.course,
      });
      return result;
    } catch {
      return diseaseNameFallback || combo.baseName || item.diseaseKey;
    }
  }
  // 全科疾病（非精神科诊断组合）
  const gen = getGeneralDiagnosis(item.diseaseKey);
  if (gen) {
    return gen.name;
  }
  return diseaseNameFallback || item.diseaseKey;
}

export function getDiagnosisIcd10(diseaseKey: string): string | undefined {
  return getIcd10(diseaseKey);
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
import { MEDICATION_FORM_LABELS } from './prescription-meta';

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

export function formatPrescriptionDisplay(
  p: PrescriptionItem,
  med?: MedicationInfo,
): PrescriptionDisplay {
  const genericName = med?.genericName || p.drugKey;
  const manufacturer = p.manufacturer || '';
  const specLabel = p.specLabel || '';
  const qty = p.quantity || '1';
  const nameLine =
    `${genericName}${manufacturer ? `[${manufacturer}]` : ''}` +
    `${specLabel ? `[${specLabel}]` : ''} X ${qty}盒`;

  const parts: string[] = [];
  if (p.dosageAmount) parts.push(`每次${p.dosageAmount}`);
  if (p.frequency) parts.push(p.frequency);
  if (p.route) parts.push(p.route);
  const days = p.durationDays ? `${p.durationDays}天` : '';
  const usageBase = parts.join('，');
  const usageLine = usageBase
    ? `${usageBase}${days ? '，' + days : ''}`
    : p.dosage
      ? `${p.dosage}${p.duration ? '，' + p.duration : ''}`
      : '遵医嘱';

  return { nameLine, usageLine };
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
  chiefComplaint: string;
}

export const DEPARTMENTS = [
  { key: 'psychiatry', name: '精神科' },
  { key: 'psychology', name: '心理科' },
  { key: 'child-psychiatry', name: '儿童精神科' },
];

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
  return {
    id: generateId(),
    recordNo: generateRecordNo(),
    visitDate,
    department: form.department,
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
      consciousness: ['清醒'],
      orientation: ['完整'],
      perception: ['正常'],
      thinking: ['正常'],
      emotion: ['正常'],
      cognition: ['正常'],
      behavior: ['正常'],
      notes: '',
    },
    auxiliaryExam: '',
    diagnoses: [],
    prescriptions: [],
    nonDrugTreatment: '',
    healthEducation: '',
    createdAt: Date.now(),
  };
}
