export interface Doctor {
  id: string;
  name: string;
  /** 工号 */
  empNo?: string;
  /** 主科室（兼容字段，等价于 departments[0]；新代码优先使用 departments） */
  department: string;
  /** 全部科室（支持多科室归属；未设置时等价于 [department]） */
  departments?: string[];
  deptId?: string;
  /** 全部科室ID数组（与 departments 对应） */
  deptIds?: string[];
  title: string;
  level?: string;
  specialty?: string;
  clinicHours?: string;
  hasSignature?: boolean;
  signatureData?: string; // base64 data URL
}

export const DEFAULT_DOCTORS: Doctor[] = [
  {
    id: '1',
    name: '乐可',
    empNo: '0001',
    department: '全科医学科',
    departments: ['全科医学科', '精神科'],
    title: '主治医师',
    hasSignature: true,
    specialty: '全科医学、常见病诊疗、心理咨询',
    clinicHours: '周一至周五 上午',
  },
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
