// 常用药品数据库（mock）
// 用于门诊处方开具时的药品搜索与选择

export interface DrugItem {
  id: string;
  genericName: string;      // 通用名
  brandName: string;        // 商品名
  spec: string;             // 规格
  manufacturer: string;     // 厂家
  price: number;            // 单价（元）
  unit: string;             // 包装单位（盒/瓶/袋/片）
  defaultUsage: string;     // 默认用法
  defaultFrequency: string; // 默认频次
  defaultDosage: string;    // 默认用量
}

export const DRUG_LIST: DrugItem[] = [
  {
    id: 'drug_001',
    genericName: '阿莫西林胶囊',
    brandName: '华北制药',
    spec: '0.25g*24粒',
    manufacturer: '华北制药股份有限公司',
    price: 15.8,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '0.5g',
  },
  {
    id: 'drug_002',
    genericName: '头孢呋辛酯片',
    brandName: '西力欣',
    spec: '0.25g*12片',
    manufacturer: '葛兰素史克',
    price: 45.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日2次(BID)',
    defaultDosage: '0.25g',
  },
  {
    id: 'drug_003',
    genericName: '布洛芬缓释胶囊',
    brandName: '芬必得',
    spec: '0.3g*20粒',
    manufacturer: '中美史克',
    price: 28.5,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日2次(BID)',
    defaultDosage: '0.3g',
  },
  {
    id: 'drug_004',
    genericName: '奥美拉唑肠溶胶囊',
    brandName: '洛赛克',
    spec: '20mg*14粒',
    manufacturer: '阿斯利康',
    price: 68.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '20mg',
  },
  {
    id: 'drug_005',
    genericName: '硝苯地平缓释片',
    brandName: '拜新同',
    spec: '20mg*30片',
    manufacturer: '拜耳医药',
    price: 35.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '20mg',
  },
  {
    id: 'drug_006',
    genericName: '二甲双胍片',
    brandName: '格华止',
    spec: '0.5g*60片',
    manufacturer: '中美上海施贵宝',
    price: 32.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '0.5g',
  },
  {
    id: 'drug_007',
    genericName: '阿托伐他汀钙片',
    brandName: '立普妥',
    spec: '20mg*7片',
    manufacturer: '辉瑞制药',
    price: 58.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '20mg',
  },
  {
    id: 'drug_008',
    genericName: '氯雷他定片',
    brandName: '开瑞坦',
    spec: '10mg*6片',
    manufacturer: '拜耳医药',
    price: 22.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '10mg',
  },
  {
    id: 'drug_009',
    genericName: '左氧氟沙星片',
    brandName: '可乐必妥',
    spec: '0.5g*4片',
    manufacturer: '第一三共制药',
    price: 78.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '0.5g',
  },
  {
    id: 'drug_010',
    genericName: '复方甘草片',
    brandName: '同仁堂',
    spec: '100片',
    manufacturer: '北京同仁堂',
    price: 8.5,
    unit: '瓶',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '3片',
  },
  {
    id: 'drug_011',
    genericName: '氨溴索口服液',
    brandName: '沐舒坦',
    spec: '100ml',
    manufacturer: '勃林格殷格翰',
    price: 32.0,
    unit: '瓶',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '10ml',
  },
  {
    id: 'drug_012',
    genericName: '蒙脱石散',
    brandName: '思密达',
    spec: '3g*10袋',
    manufacturer: '博福-益普生',
    price: 25.0,
    unit: '盒',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '3g',
  },
  {
    id: 'drug_013',
    genericName: '维生素C片',
    brandName: '东北制药',
    spec: '0.1g*100片',
    manufacturer: '东北制药总厂',
    price: 5.5,
    unit: '瓶',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '0.1g',
  },
  {
    id: 'drug_014',
    genericName: '甲硝唑片',
    brandName: '华中药业',
    spec: '0.2g*100片',
    manufacturer: '华中药业股份有限公司',
    price: 12.0,
    unit: '瓶',
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '0.4g',
  },
  {
    id: 'drug_015',
    genericName: '地西泮片',
    brandName: '益民药业',
    spec: '2.5mg*100片',
    manufacturer: '北京益民药业',
    price: 8.0,
    unit: '瓶',
    defaultUsage: '口服',
    defaultFrequency: '睡前(qn)',
    defaultDosage: '2.5mg',
  },
];

// 用法选项
export const USAGE_OPTIONS = [
  '口服',
  '舌下含服',
  '皮下注射',
  '肌内注射',
  '静脉注射',
  '静脉滴注',
  '外用',
  '雾化吸入',
  '直肠给药',
];

// 频次选项
export const FREQUENCY_OPTIONS = [
  '每日1次(QD)',
  '每日2次(BID)',
  '每日3次(TID)',
  '每日4次(QID)',
  '每6小时1次(q6h)',
  '每8小时1次(q8h)',
  '每12小时1次(q12h)',
  '每周1次(qw)',
  '每周2次(biw)',
  '每月1次(qm)',
  '必要时(PRN)',
  '睡前(qn)',
  '即刻(st)',
];

// 搜索药品
export function searchDrugs(keyword: string): DrugItem[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  return DRUG_LIST.filter(
    (drug) =>
      drug.genericName.toLowerCase().includes(kw) ||
      drug.brandName.toLowerCase().includes(kw) ||
      drug.spec.toLowerCase().includes(kw)
  ).slice(0, 10);
}
