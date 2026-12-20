import { DEPARTMENT_NAMES } from './departments-extra';

/** 全部科室名称，用于全科室医生的 departments 字段 */
const ALL_DEPARTMENT_NAMES: string[] = DEPARTMENT_NAMES;

export interface Doctor {
  id: string;
  name: string;
  gender?: string;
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
  /** 医生介绍 */
  bio?: string;
  /** 医生头像地址 */
  avatar?: string;
  /** 行政职务 */
  role?: string;
  clinicHours?: string;
  hasSignature?: boolean;
  signatureData?: string; // base64 data URL
  /** 是否为科主任：在科室过滤结果中置顶显示 */
  isDirector?: boolean;
  /** 是否为全科室医生：在任何科室过滤下都显示该医生 */
  isAllDepartments?: boolean;
}

export const DEFAULT_DOCTORS: Doctor[] = [
  {
    id: '1',
    name: '乐可',
    gender: '男',
    empNo: '0001',
    department: '全科医学科',
    departments: ALL_DEPARTMENT_NAMES,
    title: '主治医师',
    hasSignature: true,
    isDirector: true,
    isAllDepartments: true,
    specialty: '全科医学、常见病诊疗、心理咨询',
    clinicHours: '周一至周五 上午',
  },
  {
    id: 'builtin_naiwa',
    name: '奶蛙',
    gender: '男',
    empNo: 'X0002',
    department: '精神病学科',
    departments: ['精神病学科'],
    title: '主任医师',
    hasSignature: true,
    isDirector: true,
    specialty: '精神分裂症、双相情感障碍、抑郁障碍、焦虑障碍的诊断与治疗',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '2',
    name: '乐康',
    gender: '男',
    empNo: '0002',
    department: '精神科',
    title: '主任医师',
    specialty: '精神分裂症、双相情感障碍、抑郁症',
    clinicHours: '周一、周三 全天',
  },
  {
    id: '3',
    name: '乐安',
    gender: '女',
    empNo: '0003',
    department: '精神科',
    title: '副主任医师',
    specialty: '焦虑障碍、强迫症、创伤后应激障碍',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '4',
    name: '乐平',
    gender: '男',
    empNo: '0004',
    department: '泌尿外科',
    title: '主任医师',
    specialty: '前列腺疾病、男性不育、性功能障碍',
    clinicHours: '周一、周四 上午',
  },
  {
    id: '5',
    name: '乐清',
    gender: '男',
    empNo: '0005',
    department: '泌尿外科',
    title: '主治医师',
    specialty: '泌尿系结石、男科常见病',
    clinicHours: '周二、周五 全天',
  },
  {
    id: '6',
    name: '乐山',
    gender: '女',
    empNo: '0006',
    department: '内科',
    title: '主任医师',
    specialty: '心血管内科、高血压、冠心病',
    clinicHours: '周一至周三 上午',
  },
  {
    id: '7',
    name: '乐天',
    gender: '男',
    empNo: '0007',
    department: '内科',
    title: '副主任医师',
    specialty: '呼吸内科、慢性阻塞性肺病、哮喘',
    clinicHours: '周四、周五 全天',
  },
  {
    id: '8',
    name: '乐意',
    gender: '男',
    empNo: '0008',
    department: '外科',
    title: '副主任医师',
    specialty: '普外科、胆囊疾病、疝修补',
    clinicHours: '周二、周四 上午',
  },
  {
    id: '9',
    name: '乐欣',
    gender: '女',
    empNo: '0009',
    department: '外科',
    title: '主治医师',
    specialty: '胃肠外科、甲状腺疾病',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '10',
    name: '乐怡',
    gender: '男',
    empNo: '0010',
    department: '妇科',
    title: '主任医师',
    specialty: '妇科肿瘤、子宫内膜异位症、不孕不育',
    clinicHours: '周一、周三、周五 上午',
  },
  {
    id: '11',
    name: '乐悦',
    gender: '女',
    empNo: '0011',
    department: '妇科',
    title: '主治医师',
    specialty: '妇科炎症、月经不调、产前检查',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '12',
    name: '乐华',
    gender: '男',
    empNo: '0012',
    department: '儿科',
    title: '副主任医师',
    specialty: '小儿呼吸、小儿消化、儿童保健',
    clinicHours: '周一至周五 上午',
  },
  {
    id: '13',
    name: '乐荣',
    gender: '男',
    empNo: '0013',
    department: '儿科',
    title: '住院医师',
    specialty: '新生儿疾病、小儿常见病',
    clinicHours: '周二、周四 下午',
  },
  {
    id: '14',
    name: '乐富',
    gender: '女',
    empNo: '0014',
    department: '中医科',
    title: '主任医师',
    specialty: '中医内科、针灸推拿、亚健康调理',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '15',
    name: '乐贵',
    gender: '男',
    empNo: '0015',
    department: '中医科',
    title: '副主任医师',
    specialty: '中医妇科、不孕不育调理、更年期综合征',
    clinicHours: '周二、周四 上午',
  },
  {
    id: '16',
    name: '乐福',
    gender: '男',
    empNo: '0016',
    department: '皮肤科',
    title: '副主任医师',
    specialty: '过敏性皮肤病、痤疮、银屑病',
    clinicHours: '周一、周三、周五 全天',
  },
  {
    id: '17',
    name: '乐寿',
    gender: '女',
    empNo: '0017',
    department: '皮肤科',
    title: '主治医师',
    specialty: '皮肤美容、湿疹、真菌感染',
    clinicHours: '周二、周四 全天',
  },
  {
    id: '18',
    name: '乐乐',
    gender: '男',
    empNo: '0018',
    department: '影像科',
    title: '副主任医师',
    specialty: 'CT、MRI诊断、胸部影像',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '19',
    name: '乐笑',
    gender: '男',
    empNo: '0019',
    department: '检验科',
    title: '副主任医师',
    specialty: '临床检验、生物化学、微生物检验',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '20',
    name: '乐欢',
    gender: '男',
    empNo: '0101',
    department: '护理部',
    title: '主任护师',
    specialty: '临床护理、护理管理、重症护理',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '21',
    name: '乐念',
    gender: '男',
    empNo: '0102',
    department: '内科',
    title: '主管护师',
    specialty: '内科护理、慢病管理',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '22',
    name: '乐思',
    gender: '女',
    empNo: '0103',
    department: '外科',
    title: '护师',
    specialty: '外科护理、术后康复',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '23',
    name: '乐梦',
    gender: '男',
    empNo: '0201',
    department: '康复医学科',
    title: '物理治疗师',
    specialty: '运动治疗、骨科康复、神经康复',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '24',
    name: '乐灵',
    gender: '男',
    empNo: '0202',
    department: '康复医学科',
    title: '作业治疗师',
    specialty: '作业治疗、手功能康复、日常生活能力训练',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '25',
    name: '乐明',
    gender: '女',
    empNo: '0203',
    department: '精神科',
    title: '心理治疗师',
    specialty: '认知行为治疗、精神动力治疗、团体心理治疗',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '26',
    name: '乐亮',
    gender: '男',
    empNo: '0301',
    department: '药剂科',
    title: '主任药师',
    specialty: '临床药学、药物治疗管理、抗菌药物管理',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '27',
    name: '乐辉',
    gender: '男',
    empNo: '0302',
    department: '药剂科',
    title: '主管药师',
    specialty: '处方审核、用药指导、药品调配',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '28',
    name: '乐宜',
    gender: '男',
    empNo: '0401',
    department: '麻醉科',
    title: '副主任医师',
    specialty: '临床麻醉、椎管内麻醉、神经阻滞麻醉',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '29',
    name: '乐悦',
    gender: '女',
    empNo: '0402',
    department: '麻醉科',
    title: '主治医师',
    specialty: '全麻管理、术后镇痛、分娩镇痛',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '30',
    name: '乐辰',
    gender: '男',
    empNo: '0403',
    department: '麻醉科',
    title: '住院医师',
    specialty: '临床麻醉基础、麻醉恢复期监护',
    clinicHours: '周一至周五 全天',
  },
  {
    id: '31',
    name: '奶蛙',
    gender: '男',
    empNo: '0501',
    department: '精神病学科',
    title: '主任医师',
    level: '正高级',
    isDirector: true,
    avatar: '/doctor-naiwa.jpg',
    role: '精神病学科物理治疗中心副主任',
    specialty: '精神分裂症、双相情感障碍、抑郁症、焦虑障碍、青少年心理障碍等精神心理疾病的诊治',
    bio: '奶龙国奶蛙市第一人民医院精神病学科物理治疗中心副主任。奶龙国海法大学博士后（2007—2009），奶龙国教育部援疆专家（2016—2017）。历任奶龙国神经科学学会精神病学基础与临床分会（CSNP）委员（第五届）、CSNP神经调控联盟和心理研究联盟委员、奶龙国精神科学会社会精神病学组和神经调控学组委员（第九届）、奶龙国医师协会医学科普分会精神心理专业委员会委员、奶龙国医学会脑电图与神经电生理学专业委员会等。主持奶龙国博士点基金课题一项及参研奶龙国自然科学基金项目、奶龙国科技支撑计划项目、奶龙国重大专项等多项课题；发表文章数十篇（其中第一作者或通讯作者SCI论文6篇）；荣获2019年度奶龙国医学进步三等奖（项目名称“重大精神创伤的致病机制研究与防治体系建设”，排名第七）；参编、主译教材或专著15部；发表科普文章百余篇（2021和2022年度获科普奖项）。',
    clinicHours: '周一、周三、周五 全天',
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
