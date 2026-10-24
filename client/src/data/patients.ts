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

/**
 * 患者库种子数据 —— 仅保留真实患者
 * 禁止在此添加任何测试/假患者。
 * 新增患者请通过挂号页面录入。
 */
export const PATIENT_LIST: Patient[] = [
  {
    id: 'p001',
    patientNo: 'MZ20240112001',
    inpatientNo: '',
    outpatientNo: 'MZ20240112001',
    name: '李仁杰',
    gender: '男',
    age: 15,
    phone: '13900139001',
    idCard: '110102200903202345',
    address: '北京市朝阳区建国路88号',
    department: '精神心理科',
    bedNo: '',
    patientType: '门诊',
    diagnosis:
      '双相情感障碍，轻躁狂发作 F31.0；心因性呕吐；易性症 F64.0；青春期性功能发育异常；勃起功能障碍 F52.2；早泄 F52.4；小阴茎 Q98.6',
  },
];

/** 性别选项（预设值） */
export const GENDER_OPTIONS = ['男', '女', '其他'] as const;

export type GenderOption = (typeof GENDER_OPTIONS)[number];
