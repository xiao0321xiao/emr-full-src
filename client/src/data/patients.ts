export interface Patient {
  id: string;
  /** 病案号（兼容字段，住院患者=住院号，门诊患者=门诊号） */
  patientNo: string;
  /** 住院号（住院患者有），格式：ZY + 8 位数字 */
  inpatientNo?: string;
  /** 门诊号（门诊患者有），格式：MZ + 8 位数字 */
  outpatientNo?: string;
  name: string;
  /** 性别：'男' | '女' | '其他'（或后端字符串） */
  gender: string;
  /** 年龄，兼容字符串和数字 */
  age: string | number;
  phone: string;
  idCard: string;
  address: string;
  department: string;
  bedNo?: string;
  /** 患者类型：门诊 / 住院 / outpatient / inpatient 等 */
  patientType: string;
  /** 入院日期（住院患者有） */
  admissionDate?: string;
  diagnosis: string;
  /** 状态：active / inactive 等 */
  status?: string;
  /** 创建时间 */
  createdAt?: string;
}

/**
 * 性别选项（预设值）
 */
export const GENDER_OPTIONS = ['男', '女', '其他'] as const;

export type GenderOption = (typeof GENDER_OPTIONS)[number];
