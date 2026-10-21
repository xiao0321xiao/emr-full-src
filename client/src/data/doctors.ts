export interface Doctor {
  id: string;
  name: string;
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
    department: '全科医学科',
    departments: ['全科医学科', '精神科'],
    title: '主治医师',
    hasSignature: true,
    specialty: '全科医学、常见病诊疗、心理咨询',
    clinicHours: '周一至周五 上午',
  },
  {
    id: '2',
    name: '张明',
    department: '心血管内科',
    departments: ['心血管内科', '全科医学科'],
    title: '副主任医师',
    level: '副高级',
    specialty: '高血压、冠心病、心律失常诊治',
    clinicHours: '周一、周三 全天',
  },
  {
    id: '3',
    name: '李华',
    department: '内分泌科',
    departments: ['内分泌科', '全科医学科'],
    title: '主任医师',
    level: '正高级',
    specialty: '糖尿病、甲状腺疾病诊治',
    clinicHours: '周二、周四 上午',
  },
  {
    id: '4',
    name: '王芳',
    department: '呼吸内科',
    departments: ['呼吸内科', '全科医学科'],
    title: '主治医师',
    level: '中级',
    specialty: '慢性阻塞性肺疾病、哮喘诊治',
    clinicHours: '周一至周五 下午',
  },
  {
    id: '5',
    name: '陈刚',
    department: '消化内科',
    departments: ['消化内科'],
    title: '副主任医师',
    level: '副高级',
    specialty: '胃肠疾病、肝胆疾病诊治',
    clinicHours: '周三、周五 全天',
  },
  {
    id: '6',
    name: '赵雪',
    department: '神经内科',
    departments: ['神经内科', '精神科'],
    title: '主任医师',
    level: '正高级',
    specialty: '脑血管病、癫痫、头痛诊治',
    clinicHours: '周一、周四 全天',
  },
  {
    id: '7',
    name: '孙伟',
    department: '精神科',
    departments: ['精神科', '心理科'],
    title: '副主任医师',
    level: '副高级',
    specialty: '精神分裂症、双相情感障碍诊治',
    clinicHours: '周二、周五 全天',
  },
  {
    id: '8',
    name: '周敏',
    department: '心理科',
    departments: ['心理科', '精神科'],
    title: '主治医师',
    level: '中级',
    specialty: '抑郁症、焦虑症、睡眠障碍心理咨询',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '9',
    name: '吴磊',
    department: '普外科',
    departments: ['普外科'],
    title: '主任医师',
    level: '正高级',
    specialty: '胃肠外科、肝胆外科手术',
    clinicHours: '周二 上午',
  },
  {
    id: '10',
    name: '郑丽',
    department: '妇产科',
    departments: ['妇产科'],
    title: '副主任医师',
    level: '副高级',
    specialty: '妇科常见病、围产期保健',
    clinicHours: '周一、周三 上午',
  },
  {
    id: '11',
    name: '黄涛',
    department: '儿科',
    departments: ['儿科', '全科医学科'],
    title: '主治医师',
    level: '中级',
    specialty: '小儿常见病、儿童保健',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '12',
    name: '林静',
    department: '皮肤科',
    departments: ['皮肤科'],
    title: '副主任医师',
    level: '副高级',
    specialty: '皮炎湿疹、痤疮、银屑病诊治',
    clinicHours: '周三、周五 上午',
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
