export interface Patient {
  id: string;
  /** 病案号（兼容字段，住院患者=住院号，门诊患者=门诊号） */
  patientNo: string;
  /** 住院号（住院患者有），格式：ZY + 8 位数字 */
  inpatientNo?: string;
  /** 门诊号（门诊患者有），格式：MZ + 8 位数字 */
  outpatientNo?: string;
  name: string;
  /** 性别：'男' | '女' | '其他' */
  gender: '男' | '女' | '其他';
  /** 年龄，数字类型 */
  age: number;
  phone: string;
  idCard: string;
  address: string;
  department: string;
  bedNo: string;
  /** 患者类型：门诊 / 住院 */
  patientType: '门诊' | '住院';
  /** 入院日期（住院患者有） */
  admissionDate?: string;
  diagnosis: string;
}

export const PATIENT_LIST: Patient[] = [
  {
    id: 'p002',
    patientNo: 'ZY20240112001',
    inpatientNo: 'ZY20240112001',
    outpatientNo: 'MZ20240112001',
    name: '李仁杰',
    gender: '男',
    age: 15,
    phone: '13900139002',
    idCard: '110102200903202345',
    address: '北京市朝阳区建国路88号',
    department: '精神科',
    bedNo: '5F-501-03',
    patientType: '住院',
    admissionDate: '2024-01-12',
    diagnosis: '精神分裂症 偏执型',
  },
];

/** 性别选项（预设值） */
export const GENDER_OPTIONS = ['男', '女', '其他'] as const;

export type GenderOption = (typeof GENDER_OPTIONS)[number];
