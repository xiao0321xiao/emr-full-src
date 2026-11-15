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
  /** 病区 */
  ward?: string;
  bedNo?: string;
  /** 患者类型：门诊 / 住院 / outpatient / inpatient 等 */
  patientType: string;
  /** 入院日期（住院患者有） */
  admissionDate?: string;
  /** 出院日期（住院患者有） */
  dischargeDate?: string;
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

/**
 * 示例患者数据（全站共享）
 * 用于离线演示、测试和兜底展示
 * 当后端搜索不可用或搜索结果为空时作为 fallback
 */
export const SAMPLE_PATIENTS: Patient[] = [];

/**
 * 按关键词搜索示例患者（前端兜底用）
 */
export function searchSamplePatients(keyword: string): Patient[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return SAMPLE_PATIENTS;
  return SAMPLE_PATIENTS.filter((p) =>
    p.name.toLowerCase().includes(kw) ||
    p.patientNo.toLowerCase().includes(kw) ||
    (p.inpatientNo && p.inpatientNo.toLowerCase().includes(kw)) ||
    (p.outpatientNo && p.outpatientNo.toLowerCase().includes(kw)) ||
    p.phone.includes(kw)
  );
}
