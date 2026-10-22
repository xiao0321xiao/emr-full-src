// 统一药品规格库（每条记录 = 一个具体的规格+厂家组合）
// 用于门诊处方、医嘱、收费药品费等所有选药场景
// 总规格数：200+

export interface DrugSpecItem {
  id: string;
  genericName: string;      // 通用名（如 "喹硫平片"）
  brandName: string;        // 商品名（如 "思瑞康"，无则填通用名简称）
  dosageForm: string;       // 剂型（片剂/缓释片/胶囊/注射液/颗粒 等）
  spec: string;             // 规格（如 "25mg"、"100ml:0.2g"）
  packageSpec: string;      // 包装规格（如 "20片/盒"、"10支/盒"）
  manufacturer: string;     // 生产厂家
  unit: string;             // 计价单位（盒/瓶/支/袋）
  price: number;            // 单价（元）
  stock: number;            // 库存数量
  defaultUsage: string;     // 默认用法
  defaultFrequency: string; // 默认频次
  defaultDosage: string;    // 默认用量
  category: string;         // 药品分类（精神科/抗生素/消化系统等）
  controlledSubstance?: '第一类' | '第二类'; // 精神药品类别
}

// 辅助函数：生成药品ID
const did = (prefix: string, n: number): string => `drug_${prefix}_${String(n).padStart(3, '0')}`;

export const DRUG_SPEC_LIST: DrugSpecItem[] = [
  // ========== 抗精神病药 - 第二代（非典型） ==========

  // 喹硫平（思瑞康/启维/舒思/平强等）
  { id: did('quetiapine', 1), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('quetiapine', 2), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '片剂', spec: '100mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 145.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗精神病药' },
  { id: did('quetiapine', 3), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '片剂', spec: '200mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 228.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200mg', category: '抗精神病药' },
  { id: did('quetiapine', 4), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '缓释片', spec: '50mg', packageSpec: '10片/盒', manufacturer: '阿斯利康', unit: '盒', price: 96.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗精神病药' },
  { id: did('quetiapine', 5), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '缓释片', spec: '200mg', packageSpec: '10片/盒', manufacturer: '阿斯利康', unit: '盒', price: 218.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '200mg', category: '抗精神病药' },
  { id: did('quetiapine', 6), genericName: '喹硫平片', brandName: '思瑞康', dosageForm: '缓释片', spec: '300mg', packageSpec: '10片/盒', manufacturer: '阿斯利康', unit: '盒', price: 285.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '300mg', category: '抗精神病药' },
  { id: did('quetiapine', 7), genericName: '喹硫平片', brandName: '启维', dosageForm: '片剂', spec: '100mg', packageSpec: '30片/盒', manufacturer: '湖南洞庭药业', unit: '盒', price: 48.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗精神病药' },
  { id: did('quetiapine', 8), genericName: '喹硫平片', brandName: '舒思', dosageForm: '片剂', spec: '100mg', packageSpec: '30片/盒', manufacturer: '苏州第壹制药', unit: '盒', price: 42.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗精神病药' },
  { id: did('quetiapine', 9), genericName: '喹硫平片', brandName: '舒思', dosageForm: '片剂', spec: '200mg', packageSpec: '30片/盒', manufacturer: '苏州第壹制药', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200mg', category: '抗精神病药' },
  { id: did('quetiapine', 10), genericName: '喹硫平片', brandName: '平强', dosageForm: '缓释片', spec: '300mg', packageSpec: '10片/盒', manufacturer: '江苏豪森', unit: '盒', price: 128.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '300mg', category: '抗精神病药' },

  // 利培酮
  { id: did('risperidone', 1), genericName: '利培酮片', brandName: '维思通', dosageForm: '片剂', spec: '1mg', packageSpec: '20片/盒', manufacturer: '西安杨森', unit: '盒', price: 72.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '抗精神病药' },
  { id: did('risperidone', 2), genericName: '利培酮片', brandName: '维思通', dosageForm: '片剂', spec: '2mg', packageSpec: '20片/盒', manufacturer: '西安杨森', unit: '盒', price: 125.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '抗精神病药' },
  { id: did('risperidone', 3), genericName: '利培酮片', brandName: '维思通', dosageForm: '口服液', spec: '1mg/ml', packageSpec: '30ml/瓶', manufacturer: '西安杨森', unit: '瓶', price: 158.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1ml', category: '抗精神病药' },
  { id: did('risperidone', 4), genericName: '利培酮片', brandName: '思利舒', dosageForm: '片剂', spec: '1mg', packageSpec: '30片/盒', manufacturer: '江苏恩华', unit: '盒', price: 28.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '抗精神病药' },
  { id: did('risperidone', 5), genericName: '利培酮片', brandName: '卓夫', dosageForm: '片剂', spec: '1mg', packageSpec: '30片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 25.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '抗精神病药' },
  { id: did('risperidone', 6), genericName: '利培酮片', brandName: '可同', dosageForm: '片剂', spec: '2mg', packageSpec: '20片/盒', manufacturer: '常州四药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '抗精神病药' },
  { id: did('risperidone', 7), genericName: '利培酮微球', brandName: '恒德', dosageForm: '注射用微球', spec: '25mg', packageSpec: '1支/盒', manufacturer: '西安杨森', unit: '盒', price: 980.0, stock: 30, defaultUsage: '肌内注射', defaultFrequency: '每2周1次', defaultDosage: '25mg', category: '抗精神病药' },

  // 奥氮平
  { id: did('olanzapine', 1), genericName: '奥氮平片', brandName: '再普乐', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '礼来制药', unit: '盒', price: 368.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('olanzapine', 2), genericName: '奥氮平片', brandName: '再普乐', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '礼来制药', unit: '盒', price: 218.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗精神病药' },
  { id: did('olanzapine', 3), genericName: '奥氮平片', brandName: '再普乐', dosageForm: '片剂', spec: '2.5mg', packageSpec: '28片/盒', manufacturer: '礼来制药', unit: '盒', price: 245.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '抗精神病药' },
  { id: did('olanzapine', 4), genericName: '奥氮平片', brandName: '欧兰宁', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '江苏豪森', unit: '盒', price: 88.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('olanzapine', 5), genericName: '奥氮平片', brandName: '欧兰宁', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '江苏豪森', unit: '盒', price: 138.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗精神病药' },
  { id: did('olanzapine', 6), genericName: '奥氮平片', brandName: '悉敏', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '常州华生', unit: '盒', price: 72.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗精神病药' },

  // 阿立哌唑
  { id: did('aripiprazole', 1), genericName: '阿立哌唑片', brandName: '安律凡', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '大冢制药', unit: '盒', price: 108.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('aripiprazole', 2), genericName: '阿立哌唑片', brandName: '安律凡', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '大冢制药', unit: '盒', price: 185.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗精神病药' },
  { id: did('aripiprazole', 3), genericName: '阿立哌唑片', brandName: '博思清', dosageForm: '片剂', spec: '5mg', packageSpec: '20片/盒', manufacturer: '成都康弘', unit: '盒', price: 55.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('aripiprazole', 4), genericName: '阿立哌唑片', brandName: '博思清', dosageForm: '口服溶液', spec: '1mg/ml', packageSpec: '150ml/瓶', manufacturer: '成都康弘', unit: '瓶', price: 98.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5ml', category: '抗精神病药' },
  { id: did('aripiprazole', 5), genericName: '阿立哌唑片', brandName: '奥派', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '上海中西', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗精神病药' },

  // 帕利哌酮
  { id: did('paliperidone', 1), genericName: '帕利哌酮缓释片', brandName: '芮达', dosageForm: '控释片', spec: '3mg', packageSpec: '7片/盒', manufacturer: '西安杨森', unit: '盒', price: 168.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '3mg', category: '抗精神病药' },
  { id: did('paliperidone', 2), genericName: '帕利哌酮缓释片', brandName: '芮达', dosageForm: '控释片', spec: '6mg', packageSpec: '7片/盒', manufacturer: '西安杨森', unit: '盒', price: 258.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '6mg', category: '抗精神病药' },
  { id: did('paliperidone', 3), genericName: '帕利哌酮缓释片', brandName: '芮达', dosageForm: '控释片', spec: '9mg', packageSpec: '7片/盒', manufacturer: '西安杨森', unit: '盒', price: 328.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '9mg', category: '抗精神病药' },
  { id: did('paliperidone', 4), genericName: '棕榈酸帕利哌酮', brandName: '善思达', dosageForm: '注射液', spec: '150mg', packageSpec: '1支/盒', manufacturer: '西安杨森', unit: '盒', price: 1580.0, stock: 20, defaultUsage: '肌内注射', defaultFrequency: '每月1次', defaultDosage: '150mg', category: '抗精神病药' },

  // 氯氮平
  { id: did('clozapine', 1), genericName: '氯氮平片', brandName: '氯氮平', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华', unit: '瓶', price: 18.0, stock: 400, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('clozapine', 2), genericName: '氯氮平片', brandName: '氯氮平', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '广东彼迪药业', unit: '瓶', price: 28.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗精神病药' },
  { id: did('clozapine', 3), genericName: '氯氮平片', brandName: '氯氮平', dosageForm: '片剂', spec: '100mg', packageSpec: '60片/瓶', manufacturer: '湖南洞庭药业', unit: '瓶', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗精神病药' },
  { id: did('clozapine', 4), genericName: '氯氮平注射液', brandName: '氯氮平', dosageForm: '注射液', spec: '25mg/2ml', packageSpec: '10支/盒', manufacturer: '上海信谊', unit: '盒', price: 45.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },

  // ========== 抗精神病药 - 第一代（典型） ==========

  // 氯丙嗪
  { id: did('chlorpromazine', 1), genericName: '盐酸氯丙嗪片', brandName: '冬眠灵', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('chlorpromazine', 2), genericName: '盐酸氯丙嗪片', brandName: '冬眠灵', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '抗精神病药' },
  { id: did('chlorpromazine', 3), genericName: '盐酸氯丙嗪注射液', brandName: '冬眠灵', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 22.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('chlorpromazine', 4), genericName: '盐酸氯丙嗪注射液', brandName: '冬眠灵', dosageForm: '注射液', spec: '50mg/2ml', packageSpec: '10支/盒', manufacturer: '江苏恩华', unit: '盒', price: 32.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗精神病药' },

  // 氟哌啶醇
  { id: did('haloperidol', 1), genericName: '氟哌啶醇片', brandName: '氟哌啶醇', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '抗精神病药' },
  { id: did('haloperidol', 2), genericName: '氟哌啶醇片', brandName: '氟哌啶醇', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华', unit: '瓶', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('haloperidol', 3), genericName: '氟哌啶醇注射液', brandName: '氟哌啶醇', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 28.0, stock: 120, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('haloperidol', 4), genericName: '癸酸氟哌啶醇注射液', brandName: '安度利可', dosageForm: '长效注射液', spec: '50mg/1ml', packageSpec: '1支/盒', manufacturer: '比利时杨森', unit: '支', price: 168.0, stock: 30, defaultUsage: '肌内注射', defaultFrequency: '每4周1次', defaultDosage: '50mg', category: '抗精神病药' },

  // 奋乃静 / 舒必利 / 五氟利多
  { id: did('perphenazine', 1), genericName: '奋乃静片', brandName: '奋乃静', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '抗精神病药' },
  { id: did('perphenazine', 2), genericName: '奋乃静片', brandName: '奋乃静', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '山东信谊', unit: '瓶', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('sulpiride', 1), genericName: '舒必利片', brandName: '舒必利', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 12.0, stock: 350, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗精神病药' },
  { id: did('pimozide', 1), genericName: '五氟利多片', brandName: '五氟利多', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/瓶', manufacturer: '湖南洞庭药业', unit: '瓶', price: 35.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每周1次', defaultDosage: '20mg', category: '抗精神病药' },

  // ========== 心境稳定剂 ==========

  // 丙戊酸钠
  { id: did('valproate', 1), genericName: '丙戊酸钠缓释片', brandName: '德巴金', dosageForm: '缓释片', spec: '500mg', packageSpec: '30片/瓶', manufacturer: '赛诺菲', unit: '瓶', price: 88.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '500mg', category: '心境稳定剂' },
  { id: did('valproate', 2), genericName: '丙戊酸钠片', brandName: '神泰', dosageForm: '片剂', spec: '200mg', packageSpec: '100片/瓶', manufacturer: '湖南湘中制药', unit: '瓶', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '200mg', category: '心境稳定剂' },
  { id: did('valproate', 3), genericName: '丙戊酸钠口服溶液', brandName: '德巴金', dosageForm: '口服溶液', spec: '40mg/ml', packageSpec: '300ml/瓶', manufacturer: '赛诺菲', unit: '瓶', price: 128.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '心境稳定剂' },
  { id: did('valproate', 4), genericName: '注射用丙戊酸钠', brandName: '德巴金', dosageForm: '注射剂', spec: '400mg', packageSpec: '1支/盒', manufacturer: '赛诺菲', unit: '支', price: 145.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '400mg', category: '心境稳定剂' },

  // 碳酸锂
  { id: did('lithium', 1), genericName: '碳酸锂片', brandName: '碳酸锂', dosageForm: '片剂', spec: '250mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '250mg', category: '心境稳定剂' },
  { id: did('lithium', 2), genericName: '碳酸锂缓释片', brandName: '碳酸锂', dosageForm: '缓释片', spec: '300mg', packageSpec: '100片/瓶', manufacturer: '江苏联环药业', unit: '瓶', price: 45.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '300mg', category: '心境稳定剂' },

  // 拉莫三嗪 / 卡马西平
  { id: did('lamotrigine', 1), genericName: '拉莫三嗪片', brandName: '利必通', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 98.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '心境稳定剂' },
  { id: did('lamotrigine', 2), genericName: '拉莫三嗪片', brandName: '利必通', dosageForm: '片剂', spec: '100mg', packageSpec: '30片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 158.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心境稳定剂' },
  { id: did('lamotrigine', 3), genericName: '拉莫三嗪片', brandName: '安闲', dosageForm: '片剂', spec: '25mg', packageSpec: '48片/盒', manufacturer: '三金制药', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '心境稳定剂' },
  { id: did('carbamazepine', 1), genericName: '卡马西平片', brandName: '得理多', dosageForm: '片剂', spec: '200mg', packageSpec: '30片/盒', manufacturer: '北京诺华', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200mg', category: '心境稳定剂' },
  { id: did('carbamazepine', 2), genericName: '卡马西平片', brandName: '卡马西平', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '上海复旦复华', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '心境稳定剂' },

  // ========== 抗抑郁药 - SSRI ==========

  // 舍曲林
  { id: did('sertraline', 1), genericName: '盐酸舍曲林片', brandName: '左洛复', dosageForm: '片剂', spec: '50mg', packageSpec: '14片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 92.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗抑郁药' },
  { id: did('sertraline', 2), genericName: '盐酸舍曲林片', brandName: '左洛复', dosageForm: '片剂', spec: '100mg', packageSpec: '14片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 158.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '抗抑郁药' },
  { id: did('sertraline', 3), genericName: '盐酸舍曲林片', brandName: '唯他停', dosageForm: '片剂', spec: '50mg', packageSpec: '14片/盒', manufacturer: '成都康弘', unit: '盒', price: 45.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗抑郁药' },
  { id: did('sertraline', 4), genericName: '盐酸舍曲林片', brandName: '曲优', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '华海药业', unit: '盒', price: 68.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗抑郁药' },

  // 氟西汀
  { id: did('fluoxetine', 1), genericName: '盐酸氟西汀胶囊', brandName: '百忧解', dosageForm: '胶囊', spec: '20mg', packageSpec: '28粒/盒', manufacturer: '礼来制药', unit: '盒', price: 258.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('fluoxetine', 2), genericName: '盐酸氟西汀片', brandName: '开克', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '常州华生', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('fluoxetine', 3), genericName: '盐酸氟西汀胶囊', brandName: '奥麦伦', dosageForm: '胶囊', spec: '20mg', packageSpec: '14粒/盒', manufacturer: '山西仟源', unit: '盒', price: 42.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },

  // 帕罗西汀
  { id: did('paroxetine', 1), genericName: '盐酸帕罗西汀片', brandName: '赛乐特', dosageForm: '片剂', spec: '20mg', packageSpec: '10片/盒', manufacturer: '中美史克', unit: '盒', price: 88.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('paroxetine', 2), genericName: '盐酸帕罗西汀片', brandName: '乐友', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '浙江华海', unit: '盒', price: 55.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('paroxetine', 3), genericName: '盐酸帕罗西汀肠溶缓释片', brandName: '赛乐特', dosageForm: '缓释片', spec: '25mg', packageSpec: '10片/盒', manufacturer: '中美史克', unit: '盒', price: 108.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '抗抑郁药' },

  // 度洛西汀
  { id: did('duloxetine', 1), genericName: '盐酸度洛西汀肠溶胶囊', brandName: '欣百达', dosageForm: '肠溶胶囊', spec: '60mg', packageSpec: '14粒/盒', manufacturer: '礼来制药', unit: '盒', price: 228.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '抗抑郁药' },
  { id: did('duloxetine', 2), genericName: '盐酸度洛西汀肠溶胶囊', brandName: '欣百达', dosageForm: '肠溶胶囊', spec: '30mg', packageSpec: '14粒/盒', manufacturer: '礼来制药', unit: '盒', price: 158.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '抗抑郁药' },
  { id: did('duloxetine', 3), genericName: '盐酸度洛西汀肠溶胶囊', brandName: '奥思平', dosageForm: '肠溶胶囊', spec: '20mg', packageSpec: '20粒/盒', manufacturer: '上海中西', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('duloxetine', 4), genericName: '盐酸度洛西汀肠溶片', brandName: '优必罗', dosageForm: '肠溶片', spec: '30mg', packageSpec: '14片/盒', manufacturer: '江苏恩华', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '抗抑郁药' },

  // 文拉法辛
  { id: did('venlafaxine', 1), genericName: '盐酸文拉法辛缓释胶囊', brandName: '怡诺思', dosageForm: '缓释胶囊', spec: '75mg', packageSpec: '14粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 138.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '抗抑郁药' },
  { id: did('venlafaxine', 2), genericName: '盐酸文拉法辛缓释胶囊', brandName: '怡诺思', dosageForm: '缓释胶囊', spec: '150mg', packageSpec: '14粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 228.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '抗抑郁药' },
  { id: did('venlafaxine', 3), genericName: '盐酸文拉法辛缓释片', brandName: '博乐欣', dosageForm: '缓释片', spec: '75mg', packageSpec: '14片/盒', manufacturer: '成都康弘', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '抗抑郁药' },
  { id: did('venlafaxine', 4), genericName: '盐酸文拉法辛片', brandName: '博乐欣', dosageForm: '片剂', spec: '25mg', packageSpec: '16片/盒', manufacturer: '成都康弘', unit: '盒', price: 35.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗抑郁药' },

  // 米氮平
  { id: did('mirtazapine', 1), genericName: '米氮平片', brandName: '瑞美隆', dosageForm: '片剂', spec: '30mg', packageSpec: '10片/盒', manufacturer: '荷兰欧加农', unit: '盒', price: 138.0, stock: 120, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '30mg', category: '抗抑郁药' },
  { id: did('mirtazapine', 2), genericName: '米氮平片', brandName: '瑞美隆', dosageForm: '片剂', spec: '15mg', packageSpec: '20片/盒', manufacturer: '荷兰欧加农', unit: '盒', price: 158.0, stock: 80, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '15mg', category: '抗抑郁药' },
  { id: did('mirtazapine', 3), genericName: '米氮平片', brandName: '米尔宁', dosageForm: '片剂', spec: '30mg', packageSpec: '20片/盒', manufacturer: '哈尔滨三联', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '30mg', category: '抗抑郁药' },
  { id: did('mirtazapine', 4), genericName: '米氮平片', brandName: '山德士', dosageForm: '片剂', spec: '15mg', packageSpec: '20片/盒', manufacturer: '山德士制药', unit: '盒', price: 55.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '15mg', category: '抗抑郁药' },

  // ========== 抗焦虑药与催眠药 ==========

  // 苯二氮䓬类
  { id: did('diazepam', 1), genericName: '地西泮片', brandName: '安定', dosageForm: '片剂', spec: '2.5mg', packageSpec: '100片/瓶', manufacturer: '北京益民药业', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2.5mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('diazepam', 2), genericName: '地西泮注射液', brandName: '安定', dosageForm: '注射液', spec: '10mg/2ml', packageSpec: '10支/盒', manufacturer: '天津金耀', unit: '盒', price: 18.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '10mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('estazolam', 1), genericName: '艾司唑仑片', brandName: '舒乐安定', dosageForm: '片剂', spec: '1mg', packageSpec: '100片/瓶', manufacturer: '山东信谊', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '1mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('estazolam', 2), genericName: '艾司唑仑片', brandName: '舒乐安定', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '北京益民药业', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('alprazolam', 1), genericName: '阿普唑仑片', brandName: '佳静安定', dosageForm: '片剂', spec: '0.4mg', packageSpec: '100片/瓶', manufacturer: '北京益民药业', unit: '瓶', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.4mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('clonazepam', 1), genericName: '氯硝西泮片', brandName: '氯硝安定', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '湖南洞庭药业', unit: '瓶', price: 22.0, stock: 150, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('lorazepam', 1), genericName: '劳拉西泮片', brandName: '罗拉', dosageForm: '片剂', spec: '0.5mg', packageSpec: '30片/盒', manufacturer: '泰国大西洋', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('midazolam', 1), genericName: '马来酸咪达唑仑片', brandName: '多美康', dosageForm: '片剂', spec: '7.5mg', packageSpec: '6片/盒', manufacturer: '瑞士罗氏', unit: '盒', price: 38.0, stock: 80, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '7.5mg', category: '抗焦虑药', controlledSubstance: '第二类' },

  // Z药（非苯二氮䓬类催眠药）
  { id: did('zolpidem', 1), genericName: '酒石酸唑吡坦片', brandName: '思诺思', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '10mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('zolpidem', 2), genericName: '酒石酸唑吡坦片', brandName: '诺宾', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '湖南洞庭药业', unit: '盒', price: 32.0, stock: 250, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '10mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('zopiclone', 1), genericName: '右佐匹克隆片', brandName: '文飞', dosageForm: '片剂', spec: '3mg', packageSpec: '14片/盒', manufacturer: '江苏天士力', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('zopiclone', 2), genericName: '佐匹克隆片', brandName: '佐匹克隆', dosageForm: '片剂', spec: '7.5mg', packageSpec: '12片/盒', manufacturer: '吉林制药', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '7.5mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('eszopiclone', 1), genericName: '右佐匹克隆片', brandName: '右佐匹克隆', dosageForm: '片剂', spec: '3mg', packageSpec: '6片/盒', manufacturer: '广东逸舒', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '催眠药', controlledSubstance: '第二类' },

  // 5-HT1A 部分激动剂
  { id: did('buspirone', 1), genericName: '盐酸丁螺环酮片', brandName: '一舒', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '北大医药', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '抗焦虑药' },
  { id: did('buspirone', 2), genericName: '盐酸丁螺环酮片', brandName: '奇比特', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '西南药业', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },
  { id: did('tandospirone', 1), genericName: '枸橼酸坦度螺酮片', brandName: '希德', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '日本住友', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },
  { id: did('tandospirone', 2), genericName: '枸橼酸坦度螺酮胶囊', brandName: '律康', dosageForm: '胶囊', spec: '5mg', packageSpec: '24粒/盒', manufacturer: '四川科瑞德', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '抗焦虑药' },
  { id: did('tandospirone', 3), genericName: '枸橼酸坦度螺酮胶囊', brandName: '律康', dosageForm: '胶囊', spec: '10mg', packageSpec: '24粒/盒', manufacturer: '四川科瑞德', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },

  // ========== 注射剂类（精神科常用） ==========

  { id: did('injection', 1), genericName: '东莨菪碱注射液', brandName: '东莨菪碱', dosageForm: '注射液', spec: '0.3mg/1ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 35.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '0.3mg', category: '注射剂' },
  { id: did('injection', 2), genericName: '盐酸异丙嗪注射液', brandName: '非那根', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 18.0, stock: 200, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '25mg', category: '注射剂' },
  { id: did('injection', 3), genericName: '盐酸异丙嗪注射液', brandName: '非那根', dosageForm: '注射液', spec: '50mg/2ml', packageSpec: '10支/盒', manufacturer: '天津金耀', unit: '盒', price: 25.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '注射剂' },
  { id: did('injection', 4), genericName: '维生素B6注射液', brandName: '维生素B6', dosageForm: '注射液', spec: '100mg/2ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 12.0, stock: 300, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '注射剂' },
  { id: did('injection', 5), genericName: '氯化钠注射液', brandName: '生理盐水', dosageForm: '注射液', spec: '0.9% 250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 5.5, stock: 500, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('injection', 6), genericName: '氯化钠注射液', brandName: '生理盐水', dosageForm: '注射液', spec: '0.9% 500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 7.5, stock: 400, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  { id: did('injection', 7), genericName: '氯化钠注射液', brandName: '生理盐水', dosageForm: '注射液', spec: '0.9% 100ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 4.5, stock: 600, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '100ml', category: '注射剂' },
  { id: did('injection', 8), genericName: '葡萄糖注射液', brandName: 'GS', dosageForm: '注射液', spec: '5% 250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 5.0, stock: 400, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('injection', 9), genericName: '葡萄糖注射液', brandName: 'GS', dosageForm: '注射液', spec: '5% 500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 6.8, stock: 350, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  { id: did('injection', 10), genericName: '葡萄糖注射液', brandName: 'GS', dosageForm: '注射液', spec: '10% 500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 8.5, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  { id: did('injection', 11), genericName: '甘露醇注射液', brandName: '甘露醇', dosageForm: '注射液', spec: '20% 250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 12.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1-2次', defaultDosage: '250ml', category: '注射剂' },
  { id: did('injection', 12), genericName: '氟哌啶醇注射液', brandName: '氟哌啶醇', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 28.0, stock: 120, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('injection', 13), genericName: '地西泮注射液', brandName: '安定', dosageForm: '注射液', spec: '10mg/2ml', packageSpec: '10支/盒', manufacturer: '天津金耀', unit: '盒', price: 18.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '10mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('injection', 14), genericName: '氯丙嗪注射液', brandName: '冬眠灵', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 22.0, stock: 120, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('injection', 15), genericName: '东莨菪碱注射液', brandName: '海俄辛', dosageForm: '注射液', spec: '0.3mg/1ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 32.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '0.3mg', category: '注射剂' },
  { id: did('injection', 16), genericName: '盐酸苯海拉明注射液', brandName: '苯海拉明', dosageForm: '注射液', spec: '20mg/1ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 15.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每日1-2次', defaultDosage: '20mg', category: '注射剂' },

  // ========== 其他抗抑郁药 ==========

  // 曲唑酮
  { id: did('trazodone', 1), genericName: '盐酸曲唑酮片', brandName: '每素玉', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '常州华生', unit: '盒', price: 45.0, stock: 180, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '50mg', category: '抗抑郁药' },
  { id: did('trazodone', 2), genericName: '盐酸曲唑酮片', brandName: '美抒玉', dosageForm: '片剂', spec: '100mg', packageSpec: '20片/盒', manufacturer: '美时化学', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '100mg', category: '抗抑郁药' },
  { id: did('trazodone', 3), genericName: '盐酸曲唑酮缓释片', brandName: '每素玉', dosageForm: '缓释片', spec: '150mg', packageSpec: '10片/盒', manufacturer: '常州华生', unit: '盒', price: 65.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '抗抑郁药' },

  // 伏硫西汀 / 阿戈美拉汀 / 米安色林
  { id: did('other-ad', 1), genericName: '氢溴酸伏硫西汀片', brandName: '心达悦', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '灵北制药', unit: '盒', price: 368.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗抑郁药' },
  { id: did('other-ad', 2), genericName: '阿戈美拉汀片', brandName: '维度新', dosageForm: '片剂', spec: '25mg', packageSpec: '14片/盒', manufacturer: '施维雅', unit: '盒', price: 258.0, stock: 80, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('other-ad', 3), genericName: '阿戈美拉汀片', brandName: '阿美宁', dosageForm: '片剂', spec: '25mg', packageSpec: '14片/盒', manufacturer: '江苏豪森', unit: '盒', price: 158.0, stock: 100, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('other-ad', 4), genericName: '盐酸米安色林片', brandName: '脱尔烦', dosageForm: '片剂', spec: '30mg', packageSpec: '14片/盒', manufacturer: '荷兰欧加农', unit: '盒', price: 128.0, stock: 80, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '30mg', category: '抗抑郁药' },
  { id: did('other-ad', 5), genericName: '盐酸安非他酮缓释片', brandName: '悦亭', dosageForm: '缓释片', spec: '150mg', packageSpec: '14片/盒', manufacturer: '万特制药', unit: '盒', price: 98.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '抗抑郁药' },
  { id: did('other-ad', 6), genericName: '氢溴酸西酞普兰片', brandName: '喜普妙', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '灵北制药', unit: '盒', price: 168.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('other-ad', 7), genericName: '草酸艾司西酞普兰片', brandName: '来士普', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '灵北制药', unit: '盒', price: 118.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗抑郁药' },
  { id: did('other-ad', 8), genericName: '草酸艾司西酞普兰片', brandName: '百适可', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '山东京卫', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗抑郁药' },
  { id: did('other-ad', 9), genericName: '草酸艾司西酞普兰片', brandName: '百适可', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '山东京卫', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗抑郁药' },

  // 齐拉西酮、鲁拉西酮、布南色林、依匹哌唑、卡利拉嗪
  { id: did('other-ap', 1), genericName: '盐酸齐拉西酮胶囊', brandName: '卓乐定', dosageForm: '胶囊', spec: '40mg', packageSpec: '10粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 138.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('other-ap', 2), genericName: '盐酸齐拉西酮片', brandName: '力复君安', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '重庆圣华曦', unit: '盒', price: 58.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('other-ap', 3), genericName: '盐酸鲁拉西酮片', brandName: '罗舒达', dosageForm: '片剂', spec: '40mg', packageSpec: '10片/盒', manufacturer: '住友制药', unit: '盒', price: 188.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('other-ap', 4), genericName: '布南色林片', brandName: '洛珊', dosageForm: '片剂', spec: '4mg', packageSpec: '20片/盒', manufacturer: '住友制药', unit: '盒', price: 168.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('other-ap', 5), genericName: '依匹哌唑片', brandName: '罗舒达', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '灵北制药', unit: '盒', price: 228.0, stock: 40, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '抗精神病药' },
  { id: did('other-ap', 6), genericName: '盐酸哌罗匹隆片', brandName: '康尔汀', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '丽珠集团', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '抗精神病药' },

  // 其他注射剂与精神科辅助用药
  { id: did('injection', 17), genericName: '注射用头孢呋辛钠', brandName: '西力欣', dosageForm: '注射剂', spec: '0.75g', packageSpec: '1支/盒', manufacturer: '葛兰素史克', unit: '支', price: 28.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.75g', category: '抗生素' },
  { id: did('injection', 18), genericName: '注射用头孢哌酮钠舒巴坦钠', brandName: '舒普深', dosageForm: '注射剂', spec: '1.5g', packageSpec: '1支/盒', manufacturer: '辉瑞制药', unit: '支', price: 68.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1.5g', category: '抗生素' },
  { id: did('injection', 19), genericName: '注射用奥美拉唑钠', brandName: '洛赛克', dosageForm: '注射剂', spec: '40mg', packageSpec: '1支/盒', manufacturer: '阿斯利康', unit: '支', price: 88.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('injection', 20), genericName: '注射用还原型谷胱甘肽', brandName: '阿拓莫兰', dosageForm: '注射剂', spec: '0.6g', packageSpec: '1支/盒', manufacturer: '重庆药友', unit: '支', price: 25.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.6g', category: '消化系统' },
  { id: did('injection', 21), genericName: '肌苷注射液', brandName: '肌苷', dosageForm: '注射液', spec: '100mg/2ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 15.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '200mg', category: '注射剂' },
  { id: did('injection', 22), genericName: '三磷酸腺苷二钠注射液', brandName: 'ATP', dosageForm: '注射液', spec: '20mg/2ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 18.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '注射剂' },
  { id: did('injection', 23), genericName: '辅酶A注射液', brandName: '辅酶A', dosageForm: '注射剂', spec: '100单位', packageSpec: '1支/盒', manufacturer: '上海生化', unit: '支', price: 8.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '100单位', category: '注射剂' },
  { id: did('injection', 24), genericName: '维生素C注射液', brandName: '维生素C', dosageForm: '注射液', spec: '1g/5ml', packageSpec: '10支/盒', manufacturer: '上海禾丰', unit: '盒', price: 12.0, stock: 300, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '维生素' },

  // 口服降糖、降压、降脂药（补充规格）
  { id: did('cardio', 1), genericName: '硝苯地平控释片', brandName: '拜新同', dosageForm: '控释片', spec: '30mg', packageSpec: '7片/盒', manufacturer: '拜耳医药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '心血管' },
  { id: did('cardio', 2), genericName: '缬沙坦胶囊', brandName: '代文', dosageForm: '胶囊', spec: '80mg', packageSpec: '7粒/盒', manufacturer: '诺华制药', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '心血管' },
  { id: did('cardio', 3), genericName: '美托洛尔缓释片', brandName: '倍他乐克', dosageForm: '缓释片', spec: '47.5mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '47.5mg', category: '心血管' },
  { id: did('cardio', 4), genericName: '瑞舒伐他汀钙片', brandName: '可定', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },

  // 抗胆碱能（锥体外系副反应用药）
  { id: did('eps', 1), genericName: '盐酸苯海索片', brandName: '安坦', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '抗胆碱能' },
  { id: did('eps', 2), genericName: '氢溴酸东莨菪碱片', brandName: '海俄辛', dosageForm: '片剂', spec: '0.3mg', packageSpec: '30片/瓶', manufacturer: '上海禾丰', unit: '瓶', price: 25.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3mg', category: '抗胆碱能' },
  { id: did('eps', 3), genericName: '普萘洛尔片', brandName: '心得安', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 8.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '心血管' },

  // 更多精神科中成药与辅助用药
  { id: did('tcm', 1), genericName: '乌灵胶囊', brandName: '乌灵', dosageForm: '胶囊', spec: '0.33g', packageSpec: '36粒/盒', manufacturer: '浙江佐力', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.99g', category: '中成药' },
  { id: did('tcm', 2), genericName: '百乐眠胶囊', brandName: '百乐眠', dosageForm: '胶囊', spec: '0.27g', packageSpec: '24粒/盒', manufacturer: '扬子江药业', unit: '盒', price: 42.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1.08g', category: '中成药' },
  { id: did('tcm', 3), genericName: '舒肝解郁胶囊', brandName: '舒肝解郁', dosageForm: '胶囊', spec: '0.36g', packageSpec: '28粒/盒', manufacturer: '成都康弘', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.72g', category: '中成药' },
  { id: did('tcm', 4), genericName: '解郁安神颗粒', brandName: '解郁安神', dosageForm: '颗粒', spec: '5g', packageSpec: '10袋/盒', manufacturer: '神威药业', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '5g', category: '中成药' },
  { id: did('tcm', 5), genericName: '枣仁安神液', brandName: '枣仁安神', dosageForm: '口服液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '北京同仁堂', unit: '盒', price: 35.0, stock: 120, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '10ml', category: '中成药' },

  // 三环类抗抑郁药
  { id: did('tca', 1), genericName: '盐酸氯米帕明片', brandName: '安拿芬尼', dosageForm: '片剂', spec: '25mg', packageSpec: '30片/盒', manufacturer: '诺华制药', unit: '盒', price: 48.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('tca', 2), genericName: '盐酸阿米替林片', brandName: '阿米替林', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 15.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('tca', 3), genericName: '盐酸多塞平片', brandName: '多塞平', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 12.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('tca', 4), genericName: '盐酸马普替林片', brandName: '路滴美', dosageForm: '片剂', spec: '25mg', packageSpec: '30片/盒', manufacturer: '诺华制药', unit: '盒', price: 55.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },

  // 注射剂（更多）
  { id: did('injection', 25), genericName: '注射用头孢曲松钠', brandName: '罗氏芬', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/盒', manufacturer: '上海罗氏', unit: '支', price: 65.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '抗生素' },
  { id: did('injection', 26), genericName: '盐酸左氧氟沙星氯化钠注射液', brandName: '可乐必妥', dosageForm: '注射液', spec: '0.5g/100ml', packageSpec: '1瓶/袋', manufacturer: '第一三共', unit: '袋', price: 58.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '100ml', category: '抗生素' },
  { id: did('injection', 27), genericName: '注射用阿莫西林钠克拉维酸钾', brandName: '安灭菌', dosageForm: '注射剂', spec: '1.2g', packageSpec: '1支/盒', manufacturer: '华北制药', unit: '支', price: 28.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1.2g', category: '抗生素' },
  { id: did('injection', 28), genericName: '阿奇霉素注射液', brandName: '希舒美', dosageForm: '注射液', spec: '0.5g/5ml', packageSpec: '1支/盒', manufacturer: '辉瑞制药', unit: '支', price: 78.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('injection', 29), genericName: '氯化钠注射液', brandName: '生理盐水', dosageForm: '注射液', spec: '0.9% 10ml', packageSpec: '1支/盒', manufacturer: '四川科伦', unit: '盒', price: 2.5, stock: 1000, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '注射剂' },
  { id: did('injection', 30), genericName: '灭菌注射用水', brandName: '注射用水', dosageForm: '注射液', spec: '5ml', packageSpec: '10支/盒', manufacturer: '四川科伦', unit: '盒', price: 5.0, stock: 500, defaultUsage: '静脉注射', defaultFrequency: '按需', defaultDosage: '5ml', category: '注射剂' },

  // 消化系统
  { id: did('gi', 1), genericName: '铝碳酸镁咀嚼片', brandName: '达喜', dosageForm: '咀嚼片', spec: '0.5g', packageSpec: '20片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('gi', 2), genericName: '莫沙必利片', brandName: '加斯清', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '住友制药', unit: '盒', price: 35.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '消化系统' },
  { id: did('gi', 3), genericName: '蒙脱石散', brandName: '思密达', dosageForm: '散剂', spec: '3g', packageSpec: '10袋/盒', manufacturer: '博福-益普生', unit: '盒', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3g', category: '消化系统' },
  { id: did('gi', 4), genericName: '双歧杆菌三联活菌胶囊', brandName: '培菲康', dosageForm: '胶囊', spec: '0.21g', packageSpec: '24粒/盒', manufacturer: '上海信谊', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.42g', category: '消化系统' },

  // 心血管
  { id: did('cardio', 5), genericName: '盐酸贝那普利片', brandName: '洛汀新', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '诺华制药', unit: '盒', price: 42.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio', 6), genericName: '厄贝沙坦片', brandName: '安博维', dosageForm: '片剂', spec: '150mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '心血管' },
  { id: did('cardio', 7), genericName: '非诺贝特胶囊', brandName: '力平之', dosageForm: '胶囊', spec: '200mg', packageSpec: '10粒/盒', manufacturer: '利博福尼', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '200mg', category: '心血管' },
  { id: did('cardio', 8), genericName: '单硝酸异山梨酯缓释片', brandName: '依姆多', dosageForm: '缓释片', spec: '60mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '心血管' },

  // 内分泌
  { id: did('endo', 1), genericName: '格列美脲片', brandName: '亚莫利', dosageForm: '片剂', spec: '2mg', packageSpec: '15片/盒', manufacturer: '赛诺菲', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  { id: did('endo', 2), genericName: '阿卡波糖片', brandName: '拜唐苹', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('endo', 3), genericName: '胰岛素注射液', brandName: '诺和灵R', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 65.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '10IU', category: '内分泌' },

  // 呼吸、皮肤
  { id: did('resp', 1), genericName: '布地奈德鼻喷雾剂', brandName: '雷诺考特', dosageForm: '喷雾剂', spec: '64μg/喷', packageSpec: '120喷/瓶', manufacturer: '阿斯利康', unit: '瓶', price: 68.0, stock: 150, defaultUsage: '鼻腔喷雾', defaultFrequency: '每日2次(BID)', defaultDosage: '64μg', category: '呼吸系统' },
  { id: did('resp', 2), genericName: '孟鲁司特钠咀嚼片', brandName: '顺尔宁', dosageForm: '咀嚼片', spec: '5mg', packageSpec: '5片/盒', manufacturer: '默沙东', unit: '盒', price: 38.0, stock: 180, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '5mg', category: '呼吸系统' },
  { id: did('resp', 3), genericName: '硫酸沙丁胺醇气雾剂', brandName: '万托林', dosageForm: '气雾剂', spec: '100μg/揿', packageSpec: '200揿/瓶', manufacturer: '葛兰素史克', unit: '瓶', price: 32.0, stock: 150, defaultUsage: '吸入', defaultFrequency: '必要时(PRN)', defaultDosage: '100μg', category: '呼吸系统' },
  { id: did('derm', 1), genericName: '卤米松乳膏', brandName: '澳能', dosageForm: '乳膏', spec: '0.05%', packageSpec: '10g/支', manufacturer: '香港澳美', unit: '支', price: 28.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 2), genericName: '丁酸氢化可的松乳膏', brandName: '尤卓尔', dosageForm: '乳膏', spec: '0.1%', packageSpec: '10g/支', manufacturer: '天津金耀', unit: '支', price: 18.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },

  // 中成药更多
  { id: did('tcm', 6), genericName: '逍遥丸', brandName: '逍遥丸', dosageForm: '丸剂', spec: '浓缩丸', packageSpec: '200丸/瓶', manufacturer: '仲景宛西', unit: '瓶', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '8丸', category: '中成药' },
  { id: did('tcm', 7), genericName: '归脾丸', brandName: '归脾丸', dosageForm: '丸剂', spec: '浓缩丸', packageSpec: '200丸/瓶', manufacturer: '仲景宛西', unit: '瓶', price: 20.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '8丸', category: '中成药' },
  { id: did('tcm', 8), genericName: '六味地黄丸', brandName: '六味地黄丸', dosageForm: '丸剂', spec: '浓缩丸', packageSpec: '200丸/瓶', manufacturer: '仲景宛西', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '8丸', category: '中成药' },
  { id: did('tcm', 9), genericName: '安神补脑液', brandName: '安神补脑', dosageForm: '口服液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '吉林敖东', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '中成药' },
  { id: did('tcm', 10), genericName: '天王补心丹', brandName: '天王补心', dosageForm: '丸剂', spec: '浓缩丸', packageSpec: '200丸/瓶', manufacturer: '北京同仁堂', unit: '瓶', price: 25.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8丸', category: '中成药' },

  // ========== 其他常用药（精简） ==========

  // 解热镇痛
  { id: did('other', 1), genericName: '布洛芬缓释胶囊', brandName: '芬必得', dosageForm: '缓释胶囊', spec: '0.3g', packageSpec: '20粒/盒', manufacturer: '中美史克', unit: '盒', price: 28.5, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '解热镇痛' },
  { id: did('other', 2), genericName: '对乙酰氨基酚片', brandName: '泰诺林', dosageForm: '片剂', spec: '0.5g', packageSpec: '12片/盒', manufacturer: '上海强生', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '解热镇痛' },
  // 抗生素
  { id: did('other', 3), genericName: '阿莫西林胶囊', brandName: '阿莫仙', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '珠海联邦', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('other', 4), genericName: '头孢克肟胶囊', brandName: '世福素', dosageForm: '胶囊', spec: '100mg', packageSpec: '6粒/盒', manufacturer: '广州白云山', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗生素' },
  { id: did('other', 5), genericName: '左氧氟沙星片', brandName: '可乐必妥', dosageForm: '片剂', spec: '0.5g', packageSpec: '4片/盒', manufacturer: '第一三共', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  // 胃药
  { id: did('other', 6), genericName: '奥美拉唑肠溶胶囊', brandName: '洛赛克', dosageForm: '肠溶胶囊', spec: '20mg', packageSpec: '14粒/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('other', 7), genericName: '雷贝拉唑钠肠溶片', brandName: '波利特', dosageForm: '肠溶片', spec: '10mg', packageSpec: '14片/盒', manufacturer: '卫材药业', unit: '盒', price: 88.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '消化系统' },
  { id: did('other', 8), genericName: '多潘立酮片', brandName: '吗丁啉', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '西安杨森', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '消化系统' },
  // 抗过敏
  { id: did('other', 9), genericName: '氯雷他定片', brandName: '开瑞坦', dosageForm: '片剂', spec: '10mg', packageSpec: '6片/盒', manufacturer: '拜耳医药', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  // 降压降糖
  { id: did('other', 10), genericName: '苯磺酸氨氯地平片', brandName: '络活喜', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('other', 11), genericName: '二甲双胍片', brandName: '格华止', dosageForm: '片剂', spec: '0.5g', packageSpec: '60片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 32.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '内分泌' },
  { id: did('other', 12), genericName: '阿托伐他汀钙片', brandName: '立普妥', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  // 呼吸
  { id: did('other', 13), genericName: '氨茶碱片', brandName: '氨茶碱', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '呼吸系统' },
  { id: did('other', 14), genericName: '氨溴特罗口服溶液', brandName: '易坦静', dosageForm: '口服溶液', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '北京韩美', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '呼吸系统' },
  // 维生素/营养
  { id: did('other', 15), genericName: '维生素C片', brandName: '维生素C', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '东北制药', unit: '瓶', price: 5.5, stock: 500, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '维生素' },
  { id: did('other', 16), genericName: '复合维生素B片', brandName: '复合维B', dosageForm: '片剂', spec: '复方', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 6.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '维生素' },
  // 补充常用药
  { id: did('other', 17), genericName: '甲钴胺片', brandName: '弥可保', dosageForm: '片剂', spec: '0.5mg', packageSpec: '20片/盒', manufacturer: '卫材药业', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '维生素' },
  { id: did('other', 18), genericName: '叶酸片', brandName: '斯利安', dosageForm: '片剂', spec: '0.4mg', packageSpec: '30片/盒', manufacturer: '斯利安药业', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4mg', category: '维生素' },
  { id: did('other', 19), genericName: '碳酸钙D3片', brandName: '钙尔奇', dosageForm: '片剂', spec: '600mg', packageSpec: '30片/瓶', manufacturer: '辉瑞制药', unit: '瓶', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '600mg', category: '维生素' },
  { id: did('other', 20), genericName: '布洛芬混悬液', brandName: '美林', dosageForm: '口服混悬液', spec: '100ml:2g', packageSpec: '1瓶/盒', manufacturer: '上海强生', unit: '瓶', price: 22.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '5ml', category: '解热镇痛' },
  { id: did('other', 21), genericName: '盐酸西替利嗪片', brandName: '仙特明', dosageForm: '片剂', spec: '10mg', packageSpec: '5片/盒', manufacturer: '比利时UCB', unit: '盒', price: 25.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('other', 22), genericName: '氯雷他定糖浆', brandName: '开瑞坦', dosageForm: '糖浆', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '拜耳医药', unit: '瓶', price: 35.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '抗过敏' },
  { id: did('other', 23), genericName: '甲硝唑片', brandName: '灭滴灵', dosageForm: '片剂', spec: '200mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '200mg', category: '抗生素' },
  { id: did('other', 24), genericName: '红霉素软膏', brandName: '红霉素', dosageForm: '软膏', spec: '1%', packageSpec: '10g/支', manufacturer: '上海通用药业', unit: '支', price: 5.0, stock: 400, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('other', 25), genericName: '双氯芬酸钠缓释片', brandName: '扶他林', dosageForm: '缓释片', spec: '75mg', packageSpec: '10片/盒', manufacturer: '北京诺华', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '解热镇痛' },
];

// 获取药品总数
export const DRUG_SPEC_COUNT = DRUG_SPEC_LIST.length;

// 按通用名分组查找（用于规格选择弹窗）
export function findDrugSpecsByGenericName(genericName: string): DrugSpecItem[] {
  // 精确匹配优先
  const exact = DRUG_SPEC_LIST.filter((d) => d.genericName === genericName);
  if (exact.length > 0) return exact;
  // 模糊匹配（包含关系）
  return DRUG_SPEC_LIST.filter((d) =>
    d.genericName.includes(genericName) || genericName.includes(d.genericName)
  );
}

// 搜索药品（按通用名+商品名+规格+厂家搜索）
export function searchDrugSpecs(keyword: string): DrugSpecItem[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  return DRUG_SPEC_LIST.filter(
    (drug) =>
      drug.genericName.toLowerCase().includes(kw) ||
      drug.brandName.toLowerCase().includes(kw) ||
      drug.spec.toLowerCase().includes(kw) ||
      drug.manufacturer.toLowerCase().includes(kw) ||
      drug.dosageForm.toLowerCase().includes(kw)
  ).slice(0, 30);
}

// 获取所有通用名（用于分类展示）
export function getUniqueGenericNames(): string[] {
  return Array.from(new Set(DRUG_SPEC_LIST.map((d) => d.genericName)));
}

// 从规格中提取剂量单位
export function extractDoseUnitFromSpec(spec: string): string {
  const match = spec.match(/\d+(?:\.\d+)?\s*(g|mg|μg|mcg|ml|mg\/ml|g\/ml|万单位|IU|U)\b/i);
  if (!match) return '';
  const unit = match[1];
  if (/^(mg|g|ml)$/i.test(unit)) return unit.toLowerCase();
  return unit;
}

// 格式化药品显示名：通用名（商品名）剂型 规格 厂家
export function formatDrugDisplayName(drug: DrugSpecItem): string {
  const parts: string[] = [];
  if (drug.brandName && drug.brandName !== drug.genericName) {
    parts.push(`${drug.genericName}（${drug.brandName}）`);
  } else {
    parts.push(drug.genericName);
  }
  parts.push(drug.dosageForm);
  parts.push(drug.spec);
  parts.push(drug.manufacturer);
  return parts.join(' ');
}

export default DRUG_SPEC_LIST;
