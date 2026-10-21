export interface Doctor {
  id: string;
  name: string;
  department: string;
  deptId?: string;
  title: string;
  level?: string;
  specialty?: string;
  clinicHours?: string;
  hasSignature?: boolean;
  signatureData?: string; // base64 data URL
}

export const DEFAULT_DOCTORS: Doctor[] = [
  { id: '1', name: '乐可', department: '全科医学科', title: '主治医师', hasSignature: true, specialty: '全科医学、常见病诊疗', clinicHours: '周一至周五 上午' },
];

export const DOCTOR_TITLE_OPTIONS = [
  '住院医师',
  '主治医师',
  '副主任医师',
  '主任医师',
];

export const DOCTOR_LEVEL_OPTIONS = [
  '初级',
  '中级',
  '副高级',
  '正高级',
];
