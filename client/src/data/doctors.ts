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
  {
    id: '2',
    name: '张明远',
    empNo: '0002',
    department: '精神科',
    title: '主任医师',
    specialty: '精神分裂症、双相情感障碍、抑郁症',
    clinicHours: '周一、周三 全天',
  },
  {
    id: '3',
    name: '李思琪',
    empNo: '0003',
    department: '精神科',
    title: '副主任医师',
    specialty: '焦虑障碍、强迫症、创伤后应激障碍',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '4',
    name: '王建国',
    empNo: '0004',
    department: '泌尿外科',
    title: '主任医师',
    specialty: '前列腺疾病、男性不育、性功能障碍',
    clinicHours: '周一、周四 上午',
  },
  {
    id: '5',
    name: '陈志伟',
    empNo: '0005',
    department: '泌尿外科',
    title: '主治医师',
    specialty: '泌尿系结石、男科常见病',
    clinicHours: '周二、周五 全天',
  },
  {
    id: '6',
    name: '刘桂芳',
    empNo: '0006',
    department: '内科',
    title: '主任医师',
    specialty: '心血管内科、高血压、冠心病',
    clinicHours: '周一至周三 上午',
  },
  {
    id: '7',
    name: '赵晓燕',
    empNo: '0007',
    department: '内科',
    title: '副主任医师',
    specialty: '呼吸内科、慢性阻塞性肺病、哮喘',
    clinicHours: '周四、周五 全天',
  },
  {
    id: '8',
    name: '孙文博',
    empNo: '0008',
    department: '外科',
    title: '副主任医师',
    specialty: '普外科、胆囊疾病、疝修补',
    clinicHours: '周二、周四 上午',
  },
  {
    id: '9',
    name: '周海涛',
    empNo: '0009',
    department: '外科',
    title: '主治医师',
    specialty: '胃肠外科、甲状腺疾病',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '10',
    name: '吴美玲',
    empNo: '0010',
    department: '妇科',
    title: '主任医师',
    specialty: '妇科肿瘤、子宫内膜异位症、不孕不育',
    clinicHours: '周一、周三、周五 上午',
  },
  {
    id: '11',
    name: '郑雅婷',
    empNo: '0011',
    department: '妇科',
    title: '主治医师',
    specialty: '妇科炎症、月经不调、产前检查',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '12',
    name: '黄晓峰',
    empNo: '0012',
    department: '儿科',
    title: '副主任医师',
    specialty: '小儿呼吸、小儿消化、儿童保健',
    clinicHours: '周一至周五 上午',
  },
  {
    id: '13',
    name: '林婉清',
    empNo: '0013',
    department: '儿科',
    title: '住院医师',
    specialty: '新生儿疾病、小儿常见病',
    clinicHours: '周二、周四 下午',
  },
  {
    id: '14',
    name: '马德春',
    empNo: '0014',
    department: '中医科',
    title: '主任医师',
    specialty: '中医内科、针灸推拿、亚健康调理',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '15',
    name: '徐素芬',
    empNo: '0015',
    department: '中医科',
    title: '副主任医师',
    specialty: '中医妇科、不孕不育调理、更年期综合征',
    clinicHours: '周二、周四 上午',
  },
  {
    id: '16',
    name: '何丽娟',
    empNo: '0016',
    department: '皮肤科',
    title: '副主任医师',
    specialty: '过敏性皮肤病、痤疮、银屑病',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '17',
    name: '谢志强',
    empNo: '0017',
    department: '皮肤科',
    title: '主治医师',
    specialty: '皮肤美容、湿疹、真菌感染',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '18',
    name: '高伟明',
    empNo: '0018',
    department: '影像科',
    title: '副主任医师',
    specialty: 'CT、MRI诊断、胸部影像',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '19',
    name: '曹雪梅',
    empNo: '0019',
    department: '检验科',
    title: '副主任医师',
    specialty: '临床检验、生物化学、微生物检验',
    clinicHours: '周一至周五 全天',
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
