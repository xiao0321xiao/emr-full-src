import { logger } from '@lark-apaas/client-toolkit/logger';
export interface PhysicalExam {
  general: string;
  consciousness: string;
  orientation: string;
  perception: string;
  thinking: string;
  emotion: string;
  cognition: string;
  behavior: string;
  notes: string;
}

export interface PrescriptionItem {
  drugKey: string;
  dosage: string;
  duration: string;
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
  diagnoses: string[];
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

export const CONSCIOUSNESS_OPTIONS = ['清晰', '嗜睡', '昏睡', '昏迷', '谵妄'];
export const ORIENTATION_OPTIONS = ['准', '不全', '丧失'];
export const PERCEPTION_OPTIONS = ['正常', '幻听', '幻视', '其他幻觉', '感知综合障碍'];
export const THINKING_OPTIONS = ['正常', '思维奔逸', '思维迟缓', '思维贫乏', '妄想', '强迫观念'];
export const EMOTION_OPTIONS = ['正常', '情感高涨', '情感低落', '焦虑', '情感淡漠', '情感不稳'];
export const COGNITION_OPTIONS = ['正常', '记忆力下降', '注意力不集中', '智能减退'];
export const BEHAVIOR_OPTIONS = ['正常', '意志增强', '意志减退', '行为紊乱', '冲动', '木僵'];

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
    return Array.isArray(data) ? data : [];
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
      consciousness: '清晰',
      orientation: '准',
      perception: '正常',
      thinking: '正常',
      emotion: '正常',
      cognition: '正常',
      behavior: '正常',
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
