export interface Patient {
  id: string;
  name: string;
  /** 性别：'男' | '女' | '其他' | 自定义字符串 */
  gender: string;
  /** 年龄，数字类型 */
  age: number;
  department: string;
  bedNo: string;
  hospitalNo: string;
  diagnosis: string;
}

export const PATIENT_LIST: Patient[] = [];

/** 性别选项（预设值，允许自定义输入） */
export const GENDER_OPTIONS = ['男', '女', '其他'] as const;

export type GenderOption = typeof GENDER_OPTIONS[number];
