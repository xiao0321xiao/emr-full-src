/**
 * 科室英文 → 中文映射表
 * 用于将数据库中存储的英文科室代码转换为中文显示
 */

const DEPARTMENT_MAP: Record<string, string> = {
  // 精神心理相关
  psychiatry: '精神科',
  psychopharmacology: '精神药理学',
  psychopharma: '精神药理学',
  psychology: '心理科',
  psychotherapy: '心理治疗',
  psychothe: '心理治疗',
  'child-psychiatry': '儿童精神科',

  // 物理治疗与专项治疗
  'mect-treatment': '无抽搐电休克治疗',
  'mect-treatme': '无抽搐电休克治疗',
  'mect-treat': '无抽搐电休克治疗',
  mect: 'MECT',
  'no-convulsive-ect': '无抽搐电休克治疗',
  ect: '电休克治疗',
  rtms: '重复经颅磁刺激',
  'rtms-treatment': '重复经颅磁刺激治疗',
  tms: '经颅磁刺激',
  tdcs: '经颅直流电刺激',
  cbt: '认知行为治疗',
  'cbt-therapy': '认知行为治疗',
  dbt: '辩证行为治疗',
  act: '接纳承诺疗法',
  'biofeedback': '生物反馈治疗',
  'sleep-treatment': '睡眠治疗',
  'substance-abuse': '物质依赖科',
  'addiction': '成瘾医学科',
  'geriatric-psychiatry': '老年精神科',
  'adolescent-psychiatry': '青少年精神科',
  'forensic-psychiatry': '司法精神科',
  'consultation-liaison': '联络会诊科',
  'crisis-intervention': '危机干预科',
  'early-intervention': '早期干预科',
  'rehabilitation-psychiatry': '精神康复科',
  'community-psychiatry': '社区精神科',

  // 内科系统
  'internal-medicine': '内科',
  cardiology: '心血管内科',
  neurology: '神经内科',
  gastroenterology: '消化内科',
  respirology: '呼吸内科',
  endocrinology: '内分泌科',
  nephrology: '肾内科',
  hematology: '血液科',
  rheumatology: '风湿免疫科',
  infectious: '感染科',

  // 外科系统
  surgery: '外科',
  'general-surgery': '普外科',
  orthopedics: '骨科',
  neurosurgery: '神经外科',
  'cardiothoracic-surgery': '心胸外科',
  urology: '泌尿外科',
  andrology: '男科',
  'plastic-surgery': '整形外科',
  'burn-surgery': '烧伤外科',

  // 妇儿
  gynecology: '妇科',
  obstetrics: '产科',
  pediatrics: '儿科',
  'neonatology': '新生儿科',

  // 其他科室
  dermatology: '皮肤科',
  ophthalmology: '眼科',
  'ent': '耳鼻喉科',
  'otorhinolaryngology': '耳鼻喉科',
  stomatology: '口腔科',
  'dental': '口腔科',
  tcm: '中医科',
  'traditional-chinese-medicine': '中医科',
  rehabilitation: '康复科',
  oncology: '肿瘤科',
  radiology: '放射科',
  'medical-imaging': '医学影像科',
  'laboratory-medicine': '检验科',
  pathology: '病理科',
  emergency: '急诊科',
  'intensive-care': '重症医学科',
  icu: 'ICU',
  anesthesia: '麻醉科',
  nutrition: '营养科',
};

/**
 * 将逗号分隔的英文科室串转换为中文显示
 * @param department 逗号分隔的英文科室代码，如 "psychiatry,psychology"
 * @returns 中文逗号分隔的科室名称，如 "精神科,心理科"
 */
export function getDepartmentDisplayName(department: string): string {
  if (!department) return '-';

  const parts = department.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return '-';

  const displayNames = parts.map((key) => {
    const lowerKey = key.toLowerCase();
    if (DEPARTMENT_MAP[lowerKey]) return DEPARTMENT_MAP[lowerKey];
    const hyphenKey = key.replace(/\s+/g, '-').toLowerCase();
    if (DEPARTMENT_MAP[hyphenKey]) return DEPARTMENT_MAP[hyphenKey];
    for (const [mapKey, mapVal] of Object.entries(DEPARTMENT_MAP)) {
      if (mapKey.startsWith(lowerKey) && lowerKey.length >= 6) return mapVal;
    }
    return key;
  });

  return displayNames.join('、');
}

export default getDepartmentDisplayName;
