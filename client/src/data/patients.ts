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
export const SAMPLE_PATIENTS: Patient[] = [
  {
    id: 'patient_lirenjie',
    patientNo: 'MZ202610242199',
    inpatientNo: 'ZY0978545449',
    outpatientNo: 'MZ202610242199',
    name: '李仁杰',
    gender: '男',
    age: 15,
    phone: '13800138000',
    idCard: '431024201001011234',
    address: '湖南省郴州市嘉禾县天平苑小区',
    department: '精神心理科',
    ward: '一病区',
    bedNo: '016',
    patientType: '住院',
    admissionDate: '2026-10-24',
    diagnosis: '双相情感障碍、性别烦躁、神经性呕吐、反社会型人格障碍',
    status: 'active',
  },
  {
    id: 'patient_leiqiyuan',
    patientNo: 'MZ20261025018',
    inpatientNo: 'ZY2206104954',
    outpatientNo: 'MZ20261025018',
    name: '雷琪媛',
    gender: '女',
    age: 24,
    phone: '13900139000',
    idCard: '430102199905151234',
    address: '湖南省长沙市雨花区桂花二村',
    department: '妇科',
    ward: '妇一病区',
    bedNo: '006',
    patientType: '住院',
    admissionDate: '2026-10-25',
    diagnosis: '月经不调、多囊卵巢综合征、面部痤疮',
    status: 'active',
  },
];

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
