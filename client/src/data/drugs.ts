// 统一药品规格库（每条记录 = 一个具体的规格+厂家组合）
// 用于门诊处方、医嘱、收费药品费等所有选药场景
// 总规格数：550+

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

  // ========== 抗生素 - 青霉素类 ==========
  { id: did('amoxicillin', 1), genericName: '阿莫西林胶囊', brandName: '阿莫仙', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '珠海联邦', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('amoxicillin', 2), genericName: '阿莫西林胶囊', brandName: '再林', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 15.8, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('amoxicillin', 3), genericName: '阿莫西林胶囊', brandName: '阿莫灵', dosageForm: '胶囊', spec: '0.5g', packageSpec: '24粒/盒', manufacturer: '香港澳美', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('amoxicillin', 4), genericName: '阿莫西林颗粒', brandName: '再林', dosageForm: '颗粒剂', spec: '0.125g', packageSpec: '12袋/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('amoxicillin', 5), genericName: '阿莫西林分散片', brandName: '阿林新', dosageForm: '分散片', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '石药集团', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('amoxicillin', 6), genericName: '阿莫西林克拉维酸钾片', brandName: '安奇', dosageForm: '片剂', spec: '0.375g', packageSpec: '12片/盒', manufacturer: '南京先声', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.375g', category: '抗生素' },
  { id: did('amoxicillin', 7), genericName: '阿莫西林克拉维酸钾分散片', brandName: '奥格门汀', dosageForm: '分散片', spec: '0.2285g', packageSpec: '12片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 68.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.457g', category: '抗生素' },
  { id: did('amoxicillin', 8), genericName: '注射用阿莫西林钠', brandName: '阿莫仙', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '10支/盒', manufacturer: '珠海联邦', unit: '盒', price: 58.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },

  // 青霉素钠 / 氨苄西林
  { id: did('penicillin', 1), genericName: '注射用青霉素钠', brandName: '青霉素', dosageForm: '注射用粉针', spec: '80万单位', packageSpec: '50支/盒', manufacturer: '华北制药', unit: '盒', price: 25.0, stock: 200, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '80万单位', category: '抗生素' },
  { id: did('penicillin', 2), genericName: '注射用青霉素钠', brandName: '青霉素', dosageForm: '注射用粉针', spec: '160万单位', packageSpec: '50支/盒', manufacturer: '华北制药', unit: '盒', price: 45.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '320万单位', category: '抗生素' },
  { id: did('ampicillin', 1), genericName: '氨苄西林胶囊', brandName: '氨苄青霉素', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('ampicillin', 2), genericName: '注射用氨苄西林钠', brandName: '氨苄西林', dosageForm: '注射用粉针', spec: '1g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 38.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '2g', category: '抗生素' },

  // ========== 抗生素 - 头孢类 ==========

  // 头孢氨苄（一代）
  { id: did('cef1', 1), genericName: '头孢氨苄胶囊', brandName: '先锋霉素Ⅳ', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cef1', 2), genericName: '头孢氨苄片', brandName: '头孢氨苄', dosageForm: '片剂', spec: '0.25g', packageSpec: '30片/瓶', manufacturer: '石药集团', unit: '瓶', price: 18.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cef1', 3), genericName: '头孢氨苄颗粒', brandName: '头孢氨苄', dosageForm: '颗粒剂', spec: '0.125g', packageSpec: '12袋/盒', manufacturer: '华北制药', unit: '盒', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.25g', category: '抗生素' },

  // 头孢拉定（一代）
  { id: did('cef1', 4), genericName: '头孢拉定胶囊', brandName: '泛捷复', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cef1', 5), genericName: '头孢拉定胶囊', brandName: '君必青', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '珠海联邦', unit: '盒', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cef1', 6), genericName: '注射用头孢拉定', brandName: '泛捷复', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '10支/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 58.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日4次(QID)', defaultDosage: '1g', category: '抗生素' },

  // 头孢呋辛（二代）
  { id: did('cef2', 1), genericName: '头孢呋辛酯片', brandName: '西力欣', dosageForm: '片剂', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('cef2', 2), genericName: '头孢呋辛酯片', brandName: '西力欣', dosageForm: '片剂', spec: '0.5g', packageSpec: '12片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cef2', 3), genericName: '头孢呋辛酯片', brandName: '巴欣', dosageForm: '片剂', spec: '0.125g', packageSpec: '12片/盒', manufacturer: '成都倍特', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('cef2', 4), genericName: '头孢呋辛酯干混悬剂', brandName: '西力欣', dosageForm: '干混悬剂', spec: '0.125g/5ml', packageSpec: '50ml/瓶', manufacturer: '葛兰素史克', unit: '瓶', price: 65.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '抗生素' },
  { id: did('cef2', 5), genericName: '注射用头孢呋辛钠', brandName: '西力欣', dosageForm: '注射用粉针', spec: '0.75g', packageSpec: '10支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 88.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.75g', category: '抗生素' },
  { id: did('cef2', 6), genericName: '注射用头孢呋辛钠', brandName: '头孢呋辛', dosageForm: '注射用粉针', spec: '1.5g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 65.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1.5g', category: '抗生素' },

  // 头孢克肟（三代口服）
  { id: did('cef3', 1), genericName: '头孢克肟胶囊', brandName: '世福素', dosageForm: '胶囊', spec: '100mg', packageSpec: '6粒/盒', manufacturer: '广州白云山', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗生素' },
  { id: did('cef3', 2), genericName: '头孢克肟分散片', brandName: '天立威', dosageForm: '分散片', spec: '100mg', packageSpec: '6片/盒', manufacturer: '浙江莎普爱思', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗生素' },
  { id: did('cef3', 3), genericName: '头孢克肟颗粒', brandName: '世福素', dosageForm: '颗粒剂', spec: '50mg', packageSpec: '6袋/盒', manufacturer: '广州白云山', unit: '盒', price: 32.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗生素' },
  { id: did('cef3', 4), genericName: '头孢克肟干混悬剂', brandName: '立健克', dosageForm: '干混悬剂', spec: '50mg/袋', packageSpec: '6袋/盒', manufacturer: '深圳立健', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '抗生素' },

  // 头孢曲松（三代注射）
  { id: did('cef3', 5), genericName: '注射用头孢曲松钠', brandName: '罗氏芬', dosageForm: '注射用粉针', spec: '1g', packageSpec: '1支/盒', manufacturer: '上海罗氏', unit: '支', price: 68.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '2g', category: '抗生素' },
  { id: did('cef3', 6), genericName: '注射用头孢曲松钠', brandName: '头孢曲松', dosageForm: '注射用粉针', spec: '1g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 45.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '2g', category: '抗生素' },
  { id: did('cef3', 7), genericName: '注射用头孢曲松钠', brandName: '菌必治', dosageForm: '注射用粉针', spec: '2g', packageSpec: '10支/盒', manufacturer: '石药集团', unit: '盒', price: 75.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '2g', category: '抗生素' },

  // 头孢哌酮舒巴坦（三代复方）
  { id: did('cef3', 8), genericName: '注射用头孢哌酮钠舒巴坦钠', brandName: '舒普深', dosageForm: '注射用粉针', spec: '1.5g', packageSpec: '10支/盒', manufacturer: '辉瑞制药', unit: '盒', price: 280.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '3g', category: '抗生素' },
  { id: did('cef3', 9), genericName: '注射用头孢哌酮钠舒巴坦钠', brandName: '头孢哌酮舒巴坦', dosageForm: '注射用粉针', spec: '1.5g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 120.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '3g', category: '抗生素' },

  // 头孢他啶（三代）
  { id: did('cef3', 10), genericName: '注射用头孢他啶', brandName: '复达欣', dosageForm: '注射用粉针', spec: '1g', packageSpec: '10支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 180.0, stock: 60, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },
  { id: did('cef3', 11), genericName: '注射用头孢他啶', brandName: '头孢他啶', dosageForm: '注射用粉针', spec: '1g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 65.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },

  // 头孢吡肟（四代）
  { id: did('cef4', 1), genericName: '注射用盐酸头孢吡肟', brandName: '马斯平', dosageForm: '注射用粉针', spec: '1g', packageSpec: '1支/盒', manufacturer: '中美上海施贵宝', unit: '支', price: 88.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },
  { id: did('cef4', 2), genericName: '注射用盐酸头孢吡肟', brandName: '头孢吡肟', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 120.0, stock: 60, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },

  // ========== 抗生素 - 大环内酯类 ==========

  // 红霉素
  { id: did('macro', 1), genericName: '红霉素肠溶片', brandName: '红霉素', dosageForm: '肠溶片', spec: '0.125g', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('macro', 2), genericName: '注射用乳糖酸红霉素', brandName: '红霉素', dosageForm: '注射用粉针', spec: '0.25g', packageSpec: '10支/盒', manufacturer: '大连美罗', unit: '盒', price: 45.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },

  // 阿奇霉素
  { id: did('macro', 3), genericName: '阿奇霉素片', brandName: '希舒美', dosageForm: '片剂', spec: '0.25g', packageSpec: '6片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 78.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('macro', 4), genericName: '阿奇霉素片', brandName: '维宏', dosageForm: '片剂', spec: '0.25g', packageSpec: '6片/盒', manufacturer: '石药集团', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('macro', 5), genericName: '阿奇霉素分散片', brandName: '再奇', dosageForm: '分散片', spec: '0.1g', packageSpec: '6片/盒', manufacturer: '南京先声', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('macro', 6), genericName: '阿奇霉素干混悬剂', brandName: '希舒美', dosageForm: '干混悬剂', spec: '100mg/5ml', packageSpec: '15ml/瓶', manufacturer: '辉瑞制药', unit: '瓶', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '抗生素' },
  { id: did('macro', 7), genericName: '阿奇霉素颗粒', brandName: '阿奇霉素', dosageForm: '颗粒剂', spec: '0.1g', packageSpec: '6袋/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('macro', 8), genericName: '注射用阿奇霉素', brandName: '希舒美', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '1支/盒', manufacturer: '辉瑞制药', unit: '支', price: 98.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },

  // 罗红霉素 / 克拉霉素
  { id: did('macro', 9), genericName: '罗红霉素胶囊', brandName: '罗力得', dosageForm: '胶囊', spec: '150mg', packageSpec: '12粒/盒', manufacturer: '赛诺菲', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '150mg', category: '抗生素' },
  { id: did('macro', 10), genericName: '罗红霉素分散片', brandName: '严迪', dosageForm: '分散片', spec: '75mg', packageSpec: '12片/盒', manufacturer: '哈药六厂', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '150mg', category: '抗生素' },
  { id: did('macro', 11), genericName: '克拉霉素片', brandName: '克拉仙', dosageForm: '片剂', spec: '0.25g', packageSpec: '8片/盒', manufacturer: '雅培制药', unit: '盒', price: 85.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('macro', 12), genericName: '克拉霉素缓释片', brandName: '诺邦', dosageForm: '缓释片', spec: '0.5g', packageSpec: '7片/盒', manufacturer: '江苏恒瑞', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },

  // ========== 抗生素 - 喹诺酮类 ==========

  // 左氧氟沙星
  { id: did('quinolone', 1), genericName: '左氧氟沙星片', brandName: '可乐必妥', dosageForm: '片剂', spec: '0.5g', packageSpec: '4片/盒', manufacturer: '第一三共', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('quinolone', 2), genericName: '左氧氟沙星片', brandName: '左克', dosageForm: '片剂', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '扬子江药业', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('quinolone', 3), genericName: '盐酸左氧氟沙星胶囊', brandName: '乐朗', dosageForm: '胶囊', spec: '0.1g', packageSpec: '12粒/盒', manufacturer: '江苏恒瑞', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('quinolone', 4), genericName: '盐酸左氧氟沙星注射液', brandName: '左克', dosageForm: '注射液', spec: '0.2g/100ml', packageSpec: '1瓶/盒', manufacturer: '扬子江药业', unit: '瓶', price: 32.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('quinolone', 5), genericName: '左氧氟沙星氯化钠注射液', brandName: '可乐必妥', dosageForm: '注射液', spec: '0.5g:100ml', packageSpec: '1瓶/盒', manufacturer: '第一三共', unit: '瓶', price: 88.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('quinolone', 6), genericName: '左氧氟沙星滴眼液', brandName: '可乐必妥', dosageForm: '滴眼液', spec: '5ml:24.4mg', packageSpec: '1支/盒', manufacturer: '参天制药', unit: '支', price: 35.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },

  // 环丙沙星 / 诺氟沙星 / 莫西沙星
  { id: did('quinolone', 7), genericName: '盐酸环丙沙星片', brandName: '悉复欢', dosageForm: '片剂', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('quinolone', 8), genericName: '盐酸环丙沙星注射液', brandName: '悉复欢', dosageForm: '注射液', spec: '0.2g/100ml', packageSpec: '1瓶/盒', manufacturer: '拜耳医药', unit: '瓶', price: 45.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('quinolone', 9), genericName: '诺氟沙星胶囊', brandName: '氟哌酸', dosageForm: '胶囊', spec: '0.1g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('quinolone', 10), genericName: '莫西沙星片', brandName: '拜复乐', dosageForm: '片剂', spec: '0.4g', packageSpec: '3片/盒', manufacturer: '拜耳医药', unit: '盒', price: 85.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4g', category: '抗生素' },
  { id: did('quinolone', 11), genericName: '盐酸莫西沙星注射液', brandName: '拜复乐', dosageForm: '注射液', spec: '0.4g:250ml', packageSpec: '1瓶/盒', manufacturer: '拜耳医药', unit: '瓶', price: 280.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4g', category: '抗生素' },

  // ========== 抗生素 - 其他 ==========

  // 克林霉素
  { id: did('antibx', 1), genericName: '盐酸克林霉素胶囊', brandName: '克林霉素', dosageForm: '胶囊', spec: '0.15g', packageSpec: '12粒/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.3g', category: '抗生素' },
  { id: did('antibx', 2), genericName: '注射用克林霉素磷酸酯', brandName: '克林美', dosageForm: '注射用粉针', spec: '0.6g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 55.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.6g', category: '抗生素' },

  // 万古霉素
  { id: did('antibx', 3), genericName: '注射用盐酸万古霉素', brandName: '稳可信', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '1支/盒', manufacturer: '礼来制药', unit: '支', price: 145.0, stock: 40, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('antibx', 4), genericName: '注射用盐酸万古霉素', brandName: '来可信', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '1支/盒', manufacturer: '浙江医药', unit: '支', price: 95.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },

  // 替硝唑 / 奥硝唑
  { id: did('antibx', 5), genericName: '替硝唑片', brandName: '替硝唑', dosageForm: '片剂', spec: '0.5g', packageSpec: '8片/盒', manufacturer: '湖北广济', unit: '盒', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '抗生素' },
  { id: did('antibx', 6), genericName: '替硝唑注射液', brandName: '替硝唑', dosageForm: '注射液', spec: '0.4g/100ml', packageSpec: '1瓶/盒', manufacturer: '四川科伦', unit: '瓶', price: 12.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗生素' },
  { id: did('antibx', 7), genericName: '奥硝唑片', brandName: '奥博林', dosageForm: '片剂', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '四川百利', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('antibx', 8), genericName: '奥硝唑氯化钠注射液', brandName: '圣诺安', dosageForm: '注射液', spec: '0.5g:100ml', packageSpec: '1瓶/盒', manufacturer: '南京圣和', unit: '瓶', price: 35.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },

  // ========== 心血管 - 降压药 ==========

  // 氨氯地平（CCB）
  { id: did('cardio', 1), genericName: '苯磺酸氨氯地平片', brandName: '络活喜', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 2), genericName: '苯磺酸氨氯地平片', brandName: '安内真', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '苏州东瑞', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 3), genericName: '苯磺酸氨氯地平片', brandName: '压氏达', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '赛诺菲', unit: '盒', price: 22.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 4), genericName: '苯磺酸氨氯地平片', brandName: '安内真', dosageForm: '片剂', spec: '2.5mg', packageSpec: '14片/盒', manufacturer: '苏州东瑞', unit: '盒', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },

  // 硝苯地平
  { id: did('cardio', 5), genericName: '硝苯地平控释片', brandName: '拜新同', dosageForm: '控释片', spec: '30mg', packageSpec: '7片/盒', manufacturer: '拜耳医药', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '心血管' },
  { id: did('cardio', 6), genericName: '硝苯地平控释片', brandName: '拜新同', dosageForm: '控释片', spec: '60mg', packageSpec: '7片/盒', manufacturer: '拜耳医药', unit: '盒', price: 68.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '心血管' },
  { id: did('cardio', 7), genericName: '硝苯地平缓释片', brandName: '伲福达', dosageForm: '缓释片', spec: '20mg', packageSpec: '30片/瓶', manufacturer: '青岛黄海', unit: '瓶', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '心血管' },
  { id: did('cardio', 8), genericName: '硝苯地平缓释片', brandName: '圣通平', dosageForm: '缓释片', spec: '10mg', packageSpec: '30片/瓶', manufacturer: '广东环球', unit: '瓶', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio', 9), genericName: '硝苯地平片', brandName: '心痛定', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '华北制药', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '心血管' },

  // 非洛地平 / 尼莫地平
  { id: did('cardio', 10), genericName: '非洛地平缓释片', brandName: '波依定', dosageForm: '缓释片', spec: '5mg', packageSpec: '10片/盒', manufacturer: '阿斯利康', unit: '盒', price: 42.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 11), genericName: '非洛地平缓释片', brandName: '波依定', dosageForm: '缓释片', spec: '2.5mg', packageSpec: '10片/盒', manufacturer: '阿斯利康', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  { id: did('cardio', 12), genericName: '尼莫地平片', brandName: '尼莫地平', dosageForm: '片剂', spec: '20mg', packageSpec: '50片/瓶', manufacturer: '山东新华', unit: '瓶', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '40mg', category: '心血管' },
  { id: did('cardio', 13), genericName: '尼莫地平注射液', brandName: '尼莫同', dosageForm: '注射液', spec: '10mg/50ml', packageSpec: '1瓶/盒', manufacturer: '拜耳医药', unit: '瓶', price: 165.0, stock: 30, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },

  // 缬沙坦（ARB）
  { id: did('cardio', 14), genericName: '缬沙坦胶囊', brandName: '代文', dosageForm: '胶囊', spec: '80mg', packageSpec: '7粒/盒', manufacturer: '北京诺华', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '心血管' },
  { id: did('cardio', 15), genericName: '缬沙坦胶囊', brandName: '代文', dosageForm: '胶囊', spec: '160mg', packageSpec: '7粒/盒', manufacturer: '北京诺华', unit: '盒', price: 72.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '160mg', category: '心血管' },
  { id: did('cardio', 16), genericName: '缬沙坦分散片', brandName: '维尔坦', dosageForm: '分散片', spec: '80mg', packageSpec: '7片/盒', manufacturer: '哈尔滨三联', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '心血管' },
  { id: did('cardio', 17), genericName: '缬沙坦氨氯地平片', brandName: '倍博特', dosageForm: '片剂', spec: '80mg/5mg', packageSpec: '7片/盒', manufacturer: '北京诺华', unit: '盒', price: 65.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1片', category: '心血管' },

  // 氯沙坦 / 厄贝沙坦 / 替米沙坦
  { id: did('cardio', 18), genericName: '氯沙坦钾片', brandName: '科素亚', dosageForm: '片剂', spec: '50mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 55.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '心血管' },
  { id: did('cardio', 19), genericName: '氯沙坦钾片', brandName: '科素亚', dosageForm: '片剂', spec: '100mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 85.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  { id: did('cardio', 20), genericName: '氯沙坦钾氢氯噻嗪片', brandName: '海捷亚', dosageForm: '片剂', spec: '50mg/12.5mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 65.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1片', category: '心血管' },
  { id: did('cardio', 21), genericName: '厄贝沙坦片', brandName: '安博维', dosageForm: '片剂', spec: '150mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '心血管' },
  { id: did('cardio', 22), genericName: '厄贝沙坦片', brandName: '吉加', dosageForm: '片剂', spec: '150mg', packageSpec: '7片/盒', manufacturer: '江苏恒瑞', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '心血管' },
  { id: did('cardio', 23), genericName: '厄贝沙坦氢氯噻嗪片', brandName: '安博诺', dosageForm: '片剂', spec: '150mg/12.5mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1片', category: '心血管' },
  { id: did('cardio', 24), genericName: '替米沙坦片', brandName: '美卡素', dosageForm: '片剂', spec: '80mg', packageSpec: '7片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '心血管' },
  { id: did('cardio', 25), genericName: '替米沙坦片', brandName: '美卡素', dosageForm: '片剂', spec: '40mg', packageSpec: '7片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '心血管' },

  // 依那普利 / 贝那普利 / 培哚普利（ACEI）
  { id: did('cardio', 26), genericName: '马来酸依那普利片', brandName: '依苏', dosageForm: '片剂', spec: '10mg', packageSpec: '16片/盒', manufacturer: '扬子江药业', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio', 27), genericName: '马来酸依那普利片', brandName: '悦宁定', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio', 28), genericName: '盐酸贝那普利片', brandName: '洛汀新', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '北京诺华', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio', 29), genericName: '培哚普利叔丁胺片', brandName: '雅施达', dosageForm: '片剂', spec: '4mg', packageSpec: '10片/盒', manufacturer: '施维雅', unit: '盒', price: 42.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '心血管' },
  { id: did('cardio', 30), genericName: '培哚普利叔丁胺片', brandName: '雅施达', dosageForm: '片剂', spec: '8mg', packageSpec: '15片/盒', manufacturer: '施维雅', unit: '盒', price: 65.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '8mg', category: '心血管' },

  // 美托洛尔 / 比索洛尔（β受体阻滞剂）
  { id: did('cardio', 31), genericName: '酒石酸美托洛尔片', brandName: '倍他乐克', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '心血管' },
  { id: did('cardio', 32), genericName: '酒石酸美托洛尔片', brandName: '倍他乐克', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '心血管' },
  { id: did('cardio', 33), genericName: '琥珀酸美托洛尔缓释片', brandName: '倍他乐克', dosageForm: '缓释片', spec: '47.5mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '47.5mg', category: '心血管' },
  { id: did('cardio', 34), genericName: '琥珀酸美托洛尔缓释片', brandName: '倍他乐克', dosageForm: '缓释片', spec: '95mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '95mg', category: '心血管' },
  { id: did('cardio', 35), genericName: '富马酸比索洛尔片', brandName: '康忻', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '默克制药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 36), genericName: '富马酸比索洛尔片', brandName: '博苏', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '北京华素', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio', 37), genericName: '富马酸比索洛尔片', brandName: '康忻', dosageForm: '片剂', spec: '2.5mg', packageSpec: '10片/盒', manufacturer: '默克制药', unit: '盒', price: 25.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },

  // 氢氯噻嗪 / 螺内酯（利尿剂）
  { id: did('cardio', 38), genericName: '氢氯噻嗪片', brandName: '双氢克尿噻', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '天津力生', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '心血管' },
  { id: did('cardio', 39), genericName: '螺内酯片', brandName: '安体舒通', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '杭州民生', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('cardio', 40), genericName: '呋塞米片', brandName: '速尿', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '上海朝晖', unit: '瓶', price: 12.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('cardio', 41), genericName: '呋塞米注射液', brandName: '速尿', dosageForm: '注射液', spec: '20mg/2ml', packageSpec: '10支/盒', manufacturer: '上海朝晖', unit: '盒', price: 15.0, stock: 150, defaultUsage: '静脉注射', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },

  // ========== 心血管 - 调脂药 ==========

  // 他汀类
  { id: did('lipid', 1), genericName: '阿托伐他汀钙片', brandName: '立普妥', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 2), genericName: '阿托伐他汀钙片', brandName: '立普妥', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('lipid', 3), genericName: '阿托伐他汀钙片', brandName: '立普妥', dosageForm: '片剂', spec: '40mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 85.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '心血管' },
  { id: did('lipid', 4), genericName: '阿托伐他汀钙片', brandName: '阿乐', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '北京嘉林', unit: '盒', price: 32.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 5), genericName: '阿托伐他汀钙片', brandName: '优力平', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '浙江新东港', unit: '盒', price: 28.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 6), genericName: '瑞舒伐他汀钙片', brandName: '可定', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('lipid', 7), genericName: '瑞舒伐他汀钙片', brandName: '可定', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 85.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 8), genericName: '瑞舒伐他汀钙片', brandName: '托妥', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '南京正大天晴', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('lipid', 9), genericName: '辛伐他汀片', brandName: '舒降之', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 10), genericName: '辛伐他汀片', brandName: '辛旨', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '浙江京新', unit: '盒', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 11), genericName: '普伐他汀钠片', brandName: '美百乐镇', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '日本三共', unit: '盒', price: 55.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '20mg', category: '心血管' },
  { id: did('lipid', 12), genericName: '氟伐他汀钠胶囊', brandName: '来适可', dosageForm: '胶囊', spec: '40mg', packageSpec: '7粒/盒', manufacturer: '北京诺华', unit: '盒', price: 42.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '40mg', category: '心血管' },

  // 贝特类 / 依折麦布 / 鱼油
  { id: did('lipid', 13), genericName: '非诺贝特胶囊', brandName: '力平之', dosageForm: '胶囊', spec: '200mg', packageSpec: '10粒/盒', manufacturer: '法国利博福尼', unit: '盒', price: 48.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '200mg', category: '心血管' },
  { id: did('lipid', 14), genericName: '非诺贝特缓释胶囊', brandName: '利必非', dosageForm: '缓释胶囊', spec: '250mg', packageSpec: '10粒/盒', manufacturer: '上海爱的发', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '250mg', category: '心血管' },
  { id: did('lipid', 15), genericName: '依折麦布片', brandName: '益适纯', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 108.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },

  // ========== 心血管 - 抗心绞痛 / 抗血小板 ==========

  { id: did('cardio2', 1), genericName: '硝酸甘油片', brandName: '硝酸甘油', dosageForm: '片剂', spec: '0.5mg', packageSpec: '100片/瓶', manufacturer: '北京益民药业', unit: '瓶', price: 12.0, stock: 300, defaultUsage: '舌下含服', defaultFrequency: '必要时(PRN)', defaultDosage: '0.5mg', category: '心血管' },
  { id: did('cardio2', 2), genericName: '硝酸异山梨酯片', brandName: '消心痛', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '天津力生', unit: '瓶', price: 10.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '心血管' },
  { id: did('cardio2', 3), genericName: '单硝酸异山梨酯片', brandName: '鲁南欣康', dosageForm: '片剂', spec: '20mg', packageSpec: '48片/盒', manufacturer: '鲁南贝特', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '心血管' },
  { id: did('cardio2', 4), genericName: '单硝酸异山梨酯缓释片', brandName: '依姆多', dosageForm: '缓释片', spec: '60mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 55.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '心血管' },
  { id: did('cardio2', 5), genericName: '阿司匹林肠溶片', brandName: '拜阿司匹灵', dosageForm: '肠溶片', spec: '100mg', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 15.8, stock: 400, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  { id: did('cardio2', 6), genericName: '阿司匹林肠溶片', brandName: '拜阿司匹灵', dosageForm: '肠溶片', spec: '100mg', packageSpec: '30片/瓶', manufacturer: '拜耳医药', unit: '瓶', price: 15.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  { id: did('cardio2', 7), genericName: '阿司匹林肠溶片', brandName: '奥吉娜', dosageForm: '肠溶片', spec: '100mg', packageSpec: '36片/盒', manufacturer: '沈阳奥吉娜', unit: '盒', price: 12.0, stock: 350, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  { id: did('cardio2', 8), genericName: '硫酸氢氯吡格雷片', brandName: '波立维', dosageForm: '片剂', spec: '75mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 108.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  { id: did('cardio2', 9), genericName: '硫酸氢氯吡格雷片', brandName: '泰嘉', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/盒', manufacturer: '深圳信立泰', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  { id: did('cardio2', 10), genericName: '替格瑞洛片', brandName: '倍林达', dosageForm: '片剂', spec: '90mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 148.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '90mg', category: '心血管' },
  { id: did('cardio2', 11), genericName: '华法林钠片', brandName: '华法林', dosageForm: '片剂', spec: '2.5mg', packageSpec: '60片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 55.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  { id: did('cardio2', 12), genericName: '利伐沙班片', brandName: '拜瑞妥', dosageForm: '片剂', spec: '10mg', packageSpec: '5片/盒', manufacturer: '拜耳医药', unit: '盒', price: 138.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('cardio2', 13), genericName: '利伐沙班片', brandName: '拜瑞妥', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '拜耳医药', unit: '盒', price: 258.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },

  // 地高辛 / 胺碘酮 / 普罗帕酮
  { id: did('cardio2', 14), genericName: '地高辛片', brandName: '地高辛', dosageForm: '片剂', spec: '0.25mg', packageSpec: '30片/瓶', manufacturer: '赛诺菲', unit: '瓶', price: 52.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25mg', category: '心血管' },
  { id: did('cardio2', 15), genericName: '盐酸胺碘酮片', brandName: '可达龙', dosageForm: '片剂', spec: '0.2g', packageSpec: '10片/盒', manufacturer: '赛诺菲', unit: '盒', price: 38.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心血管' },
  { id: did('cardio2', 16), genericName: '盐酸普罗帕酮片', brandName: '心律平', dosageForm: '片剂', spec: '50mg', packageSpec: '50片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 18.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '心血管' },

  // ========== 内分泌 - 糖尿病 ==========

  // 二甲双胍
  { id: did('dm', 1), genericName: '盐酸二甲双胍片', brandName: '格华止', dosageForm: '片剂', spec: '0.5g', packageSpec: '60片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 32.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '内分泌' },
  { id: did('dm', 2), genericName: '盐酸二甲双胍片', brandName: '格华止', dosageForm: '片剂', spec: '0.85g', packageSpec: '20片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.85g', category: '内分泌' },
  { id: did('dm', 3), genericName: '盐酸二甲双胍缓释片', brandName: '麦特美', dosageForm: '缓释片', spec: '0.5g', packageSpec: '30片/瓶', manufacturer: '青岛黄海', unit: '瓶', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '内分泌' },
  { id: did('dm', 4), genericName: '盐酸二甲双胍缓释片', brandName: '格华止XR', dosageForm: '缓释片', spec: '0.5g', packageSpec: '30片/瓶', manufacturer: '中美上海施贵宝', unit: '瓶', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '内分泌' },
  { id: did('dm', 5), genericName: '盐酸二甲双胍肠溶片', brandName: '美迪康', dosageForm: '肠溶片', spec: '0.25g', packageSpec: '48片/瓶', manufacturer: '深圳中联', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '内分泌' },
  { id: did('dm', 6), genericName: '盐酸二甲双胍胶囊', brandName: '君士达新', dosageForm: '胶囊', spec: '0.25g', packageSpec: '48粒/盒', manufacturer: '河北天成', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '内分泌' },

  // 磺脲类
  { id: did('dm', 7), genericName: '格列美脲片', brandName: '亚莫利', dosageForm: '片剂', spec: '2mg', packageSpec: '15片/盒', manufacturer: '赛诺菲', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  { id: did('dm', 8), genericName: '格列美脲片', brandName: '亚莫利', dosageForm: '片剂', spec: '1mg', packageSpec: '15片/盒', manufacturer: '赛诺菲', unit: '盒', price: 35.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('dm', 9), genericName: '格列美脲片', brandName: '万苏平', dosageForm: '片剂', spec: '2mg', packageSpec: '12片/盒', manufacturer: '江苏万邦', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  { id: did('dm', 10), genericName: '格列齐特缓释片', brandName: '达美康', dosageForm: '缓释片', spec: '30mg', packageSpec: '30片/盒', manufacturer: '法国施维雅', unit: '盒', price: 55.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '内分泌' },
  { id: did('dm', 11), genericName: '格列齐特片', brandName: '达美康', dosageForm: '片剂', spec: '80mg', packageSpec: '60片/盒', manufacturer: '法国施维雅', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '80mg', category: '内分泌' },
  { id: did('dm', 12), genericName: '格列吡嗪片', brandName: '美吡达', dosageForm: '片剂', spec: '5mg', packageSpec: '30片/盒', manufacturer: '海南赞邦', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('dm', 13), genericName: '格列吡嗪缓释片', brandName: '瑞易宁', dosageForm: '缓释片', spec: '5mg', packageSpec: '14片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 42.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('dm', 14), genericName: '格列喹酮片', brandName: '糖适平', dosageForm: '片剂', spec: '30mg', packageSpec: '30片/盒', manufacturer: '北京万辉', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '内分泌' },

  // α糖苷酶抑制剂
  { id: did('dm', 15), genericName: '阿卡波糖片', brandName: '拜唐苹', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('dm', 16), genericName: '阿卡波糖片', brandName: '拜唐苹', dosageForm: '片剂', spec: '100mg', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 85.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '内分泌' },
  { id: did('dm', 17), genericName: '阿卡波糖胶囊', brandName: '贝希', dosageForm: '胶囊', spec: '50mg', packageSpec: '30粒/盒', manufacturer: '四川绿叶', unit: '盒', price: 35.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('dm', 18), genericName: '伏格列波糖片', brandName: '倍欣', dosageForm: '片剂', spec: '0.2mg', packageSpec: '30片/盒', manufacturer: '天津武田', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2mg', category: '内分泌' },

  // DPP-4抑制剂
  { id: did('dm', 19), genericName: '磷酸西格列汀片', brandName: '捷诺维', dosageForm: '片剂', spec: '100mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 128.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '内分泌' },
  { id: did('dm', 20), genericName: '沙格列汀片', brandName: '安立泽', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 68.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('dm', 21), genericName: '维格列汀片', brandName: '佳维乐', dosageForm: '片剂', spec: '50mg', packageSpec: '14片/盒', manufacturer: '诺华制药', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '内分泌' },

  // 胰岛素
  { id: did('dm', 22), genericName: '重组人胰岛素注射液', brandName: '优泌林R', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '礼来制药', unit: '支', price: 65.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 23), genericName: '精蛋白生物合成人胰岛素', brandName: '诺和灵30R', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 58.0, stock: 120, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 24), genericName: '精蛋白生物合成人胰岛素', brandName: '诺和灵N', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 55.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每晚1次', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 25), genericName: '甘精胰岛素注射液', brandName: '来得时', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '赛诺菲', unit: '支', price: 198.0, stock: 80, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 26), genericName: '门冬胰岛素注射液', brandName: '诺和锐', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 128.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 27), genericName: '门冬胰岛素30注射液', brandName: '诺和锐30', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 135.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 28), genericName: '赖脯胰岛素注射液', brandName: '优泌乐', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '礼来制药', unit: '支', price: 118.0, stock: 80, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '10IU', category: '内分泌' },
  { id: did('dm', 29), genericName: '地特胰岛素注射液', brandName: '诺和平', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '支', price: 208.0, stock: 50, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '10IU', category: '内分泌' },

  // 甲状腺 / 甲减
  { id: did('dm', 30), genericName: '左甲状腺素钠片', brandName: '优甲乐', dosageForm: '片剂', spec: '50μg', packageSpec: '100片/盒', manufacturer: '默克制药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50μg', category: '内分泌' },
  { id: did('dm', 31), genericName: '左甲状腺素钠片', brandName: '优甲乐', dosageForm: '片剂', spec: '100μg', packageSpec: '100片/盒', manufacturer: '默克制药', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100μg', category: '内分泌' },
  { id: did('dm', 32), genericName: '甲状腺片', brandName: '甲状腺', dosageForm: '片剂', spec: '40mg', packageSpec: '100片/瓶', manufacturer: '山东莱阳', unit: '瓶', price: 15.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('dm', 33), genericName: '甲巯咪唑片', brandName: '他巴唑', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 18.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('dm', 34), genericName: '甲巯咪唑片', brandName: '赛治', dosageForm: '片剂', spec: '10mg', packageSpec: '50片/盒', manufacturer: '默克制药', unit: '盒', price: 42.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('dm', 35), genericName: '丙硫氧嘧啶片', brandName: '丙赛优', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海朝晖', unit: '瓶', price: 22.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '内分泌' },

  // ========== 消化系统 ==========

  // 质子泵抑制剂(PPI)
  { id: did('gi', 1), genericName: '奥美拉唑肠溶胶囊', brandName: '洛赛克', dosageForm: '肠溶胶囊', spec: '20mg', packageSpec: '14粒/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 2), genericName: '奥美拉唑肠溶胶囊', brandName: '奥克', dosageForm: '肠溶胶囊', spec: '20mg', packageSpec: '14粒/盒', manufacturer: '常州四药', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 3), genericName: '奥美拉唑肠溶片', brandName: '洛赛克', dosageForm: '肠溶片', spec: '20mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 72.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 4), genericName: '注射用奥美拉唑钠', brandName: '洛赛克', dosageForm: '注射用粉针', spec: '40mg', packageSpec: '10支/盒', manufacturer: '阿斯利康', unit: '盒', price: 280.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 5), genericName: '注射用奥美拉唑钠', brandName: '奥美拉唑', dosageForm: '注射用粉针', spec: '40mg', packageSpec: '10支/盒', manufacturer: '江苏奥赛康', unit: '盒', price: 85.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },

  // 雷贝拉唑 / 泮托拉唑 / 埃索美拉唑
  { id: did('gi', 6), genericName: '雷贝拉唑钠肠溶片', brandName: '波利特', dosageForm: '肠溶片', spec: '10mg', packageSpec: '14片/盒', manufacturer: '卫材药业', unit: '盒', price: 88.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '消化系统' },
  { id: did('gi', 7), genericName: '雷贝拉唑钠肠溶片', brandName: '波利特', dosageForm: '肠溶片', spec: '20mg', packageSpec: '7片/盒', manufacturer: '卫材药业', unit: '盒', price: 72.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 8), genericName: '雷贝拉唑钠肠溶片', brandName: '瑞波特', dosageForm: '肠溶片', spec: '10mg', packageSpec: '14片/盒', manufacturer: '江苏豪森', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '消化系统' },
  { id: did('gi', 9), genericName: '泮托拉唑钠肠溶片', brandName: '潘妥洛克', dosageForm: '肠溶片', spec: '40mg', packageSpec: '14片/盒', manufacturer: '德国安达', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 10), genericName: '泮托拉唑钠肠溶片', brandName: '潘舒泰克', dosageForm: '肠溶片', spec: '40mg', packageSpec: '7片/盒', manufacturer: '沈阳东药', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 11), genericName: '注射用泮托拉唑钠', brandName: '潘妥洛克', dosageForm: '注射用粉针', spec: '40mg', packageSpec: '10支/盒', manufacturer: '德国安达', unit: '盒', price: 180.0, stock: 60, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 12), genericName: '艾司奥美拉唑镁肠溶片', brandName: '耐信', dosageForm: '肠溶片', spec: '20mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 13), genericName: '艾司奥美拉唑镁肠溶片', brandName: '耐信', dosageForm: '肠溶片', spec: '40mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 98.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 14), genericName: '艾司奥美拉唑肠溶胶囊', brandName: '耐信', dosageForm: '肠溶胶囊', spec: '20mg', packageSpec: '7粒/盒', manufacturer: '阿斯利康', unit: '盒', price: 72.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },

  // H2受体拮抗剂
  { id: did('gi', 15), genericName: '法莫替丁片', brandName: '法莫替丁', dosageForm: '片剂', spec: '20mg', packageSpec: '30片/盒', manufacturer: '上海信谊', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 16), genericName: '法莫替丁注射液', brandName: '法莫替丁', dosageForm: '注射液', spec: '20mg/2ml', packageSpec: '10支/盒', manufacturer: '上海信谊', unit: '盒', price: 28.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '消化系统' },
  { id: did('gi', 17), genericName: '盐酸雷尼替丁胶囊', brandName: '雷尼替丁', dosageForm: '胶囊', spec: '150mg', packageSpec: '30粒/瓶', manufacturer: '杭州民生', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '150mg', category: '消化系统' },

  // 胃粘膜保护剂
  { id: did('gi', 18), genericName: '铝碳酸镁片', brandName: '达喜', dosageForm: '片剂', spec: '0.5g', packageSpec: '20片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('gi', 19), genericName: '铝碳酸镁咀嚼片', brandName: '达喜', dosageForm: '咀嚼片', spec: '0.5g', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('gi', 20), genericName: '枸橼酸铋钾胶囊', brandName: '德诺', dosageForm: '胶囊', spec: '120mg', packageSpec: '28粒/盒', manufacturer: '山西迈迪', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '120mg', category: '消化系统' },
  { id: did('gi', 21), genericName: '复方铝酸铋片', brandName: '胃必治', dosageForm: '片剂', spec: '复方', packageSpec: '30片/盒', manufacturer: '哈药六厂', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2片', category: '消化系统' },

  // 胃肠动力药 / 止吐药
  { id: did('gi', 22), genericName: '多潘立酮片', brandName: '吗丁啉', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '西安杨森', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '消化系统' },
  { id: did('gi', 23), genericName: '多潘立酮混悬液', brandName: '吗丁啉', dosageForm: '口服混悬液', spec: '1mg/ml', packageSpec: '100ml/瓶', manufacturer: '西安杨森', unit: '瓶', price: 28.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '消化系统' },
  { id: did('gi', 24), genericName: '枸橼酸莫沙必利片', brandName: '快力', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '鲁南贝特', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '消化系统' },
  { id: did('gi', 25), genericName: '盐酸伊托必利片', brandName: '为力苏', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '日本田边三菱', unit: '盒', price: 48.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  { id: did('gi', 26), genericName: '盐酸昂丹司琼片', brandName: '枢复宁', dosageForm: '片剂', spec: '8mg', packageSpec: '10片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 168.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '消化系统' },
  { id: did('gi', 27), genericName: '盐酸昂丹司琼注射液', brandName: '枢复宁', dosageForm: '注射液', spec: '8mg/4ml', packageSpec: '10支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 280.0, stock: 40, defaultUsage: '静脉注射', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '消化系统' },
  { id: did('gi', 28), genericName: '盐酸格拉司琼片', brandName: '凯特瑞', dosageForm: '片剂', spec: '1mg', packageSpec: '10片/盒', manufacturer: '罗氏制药', unit: '盒', price: 128.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '消化系统' },

  // 泻药 / 止泻药 / 益生菌
  { id: did('gi', 29), genericName: '乳果糖口服溶液', brandName: '杜密克', dosageForm: '口服溶液', spec: '10g/15ml', packageSpec: '6袋/盒', manufacturer: '雅培制药', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15ml', category: '消化系统' },
  { id: did('gi', 30), genericName: '聚乙二醇4000散', brandName: '福松', dosageForm: '散剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '博福-益普生', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10g', category: '消化系统' },
  { id: did('gi', 31), genericName: '蒙脱石散', brandName: '思密达', dosageForm: '散剂', spec: '3g', packageSpec: '10袋/盒', manufacturer: '博福-益普生', unit: '盒', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3g', category: '消化系统' },
  { id: did('gi', 32), genericName: '口服酪酸梭菌活菌片', brandName: '米雅', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '日本米雅', unit: '盒', price: 48.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '40mg', category: '消化系统' },
  { id: did('gi', 33), genericName: '枯草杆菌二联活菌颗粒', brandName: '妈咪爱', dosageForm: '颗粒剂', spec: '1g', packageSpec: '15袋/盒', manufacturer: '北京韩美', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '消化系统' },
  { id: did('gi', 34), genericName: '双歧杆菌三联活菌胶囊', brandName: '培菲康', dosageForm: '胶囊', spec: '210mg', packageSpec: '24粒/盒', manufacturer: '上海信谊', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '420mg', category: '消化系统' },

  // 肝胆药
  { id: did('gi', 35), genericName: '多烯磷脂酰胆碱胶囊', brandName: '易善复', dosageForm: '胶囊', spec: '228mg', packageSpec: '24粒/盒', manufacturer: '赛诺菲', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '456mg', category: '消化系统' },
  { id: did('gi', 36), genericName: '多烯磷脂酰胆碱注射液', brandName: '易善复', dosageForm: '注射液', spec: '232.5mg/5ml', packageSpec: '5支/盒', manufacturer: '赛诺菲', unit: '盒', price: 128.0, stock: 60, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '465mg', category: '消化系统' },
  { id: did('gi', 37), genericName: '复方甘草酸苷片', brandName: '美能', dosageForm: '片剂', spec: '复方', packageSpec: '100片/盒', manufacturer: '卫材药业', unit: '盒', price: 128.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2片', category: '消化系统' },
  { id: did('gi', 38), genericName: '复方甘草酸苷注射液', brandName: '美能', dosageForm: '注射液', spec: '20ml', packageSpec: '10支/盒', manufacturer: '卫材药业', unit: '盒', price: 168.0, stock: 50, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40ml', category: '消化系统' },
  { id: did('gi', 39), genericName: '护肝片', brandName: '葵花', dosageForm: '片剂', spec: '0.35g', packageSpec: '100片/瓶', manufacturer: '葵花药业', unit: '瓶', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4片', category: '消化系统' },
  { id: did('gi', 40), genericName: '水飞蓟宾胶囊', brandName: '水林佳', dosageForm: '胶囊', spec: '35mg', packageSpec: '30粒/盒', manufacturer: '天津天士力', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '70mg', category: '消化系统' },
  { id: did('gi', 41), genericName: '熊去氧胆酸胶囊', brandName: '优思弗', dosageForm: '胶囊', spec: '250mg', packageSpec: '25粒/盒', manufacturer: '德国福克', unit: '盒', price: 228.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '250mg', category: '消化系统' },
  { id: did('gi', 42), genericName: '鹅去氧胆酸胶囊', brandName: '鹅去氧胆酸', dosageForm: '胶囊', spec: '0.25g', packageSpec: '30粒/瓶', manufacturer: '上海信谊', unit: '瓶', price: 88.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },

  // ========== 呼吸系统 ==========

  // 支气管扩张剂
  { id: did('resp', 1), genericName: '硫酸沙丁胺醇气雾剂', brandName: '万托林', dosageForm: '气雾剂', spec: '100μg/揿', packageSpec: '200揿/瓶', manufacturer: '葛兰素史克', unit: '瓶', price: 28.0, stock: 200, defaultUsage: '吸入', defaultFrequency: '必要时(PRN)', defaultDosage: '1-2揿', category: '呼吸系统' },
  { id: did('resp', 2), genericName: '硫酸沙丁胺醇片', brandName: '舒喘灵', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '江苏云阳', unit: '瓶', price: 10.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '呼吸系统' },
  { id: did('resp', 3), genericName: '硫酸特布他林片', brandName: '博利康尼', dosageForm: '片剂', spec: '2.5mg', packageSpec: '20片/盒', manufacturer: '阿斯利康', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2.5mg', category: '呼吸系统' },
  { id: did('resp', 4), genericName: '硫酸特布他林雾化液', brandName: '博利康尼', dosageForm: '雾化液', spec: '5mg/2ml', packageSpec: '5支/盒', manufacturer: '阿斯利康', unit: '盒', price: 58.0, stock: 100, defaultUsage: '雾化吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '呼吸系统' },

  // 吸入激素
  { id: did('resp', 5), genericName: '布地奈德气雾剂', brandName: '普米克', dosageForm: '气雾剂', spec: '200μg/揿', packageSpec: '100揿/瓶', manufacturer: '阿斯利康', unit: '瓶', price: 98.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '200μg', category: '呼吸系统' },
  { id: did('resp', 6), genericName: '布地奈德福莫特罗粉吸入剂', brandName: '信必可都保', dosageForm: '粉吸入剂', spec: '160μg/4.5μg', packageSpec: '60吸/支', manufacturer: '阿斯利康', unit: '支', price: 228.0, stock: 80, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '1吸', category: '呼吸系统' },
  { id: did('resp', 7), genericName: '布地奈德福莫特罗粉吸入剂', brandName: '信必可都保', dosageForm: '粉吸入剂', spec: '80μg/4.5μg', packageSpec: '60吸/支', manufacturer: '阿斯利康', unit: '支', price: 168.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '1吸', category: '呼吸系统' },
  { id: did('resp', 8), genericName: '沙美特罗替卡松粉吸入剂', brandName: '舒利迭', dosageForm: '粉吸入剂', spec: '50μg/250μg', packageSpec: '60吸/支', manufacturer: '葛兰素史克', unit: '支', price: 198.0, stock: 80, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '1吸', category: '呼吸系统' },
  { id: did('resp', 9), genericName: '沙美特罗替卡松粉吸入剂', brandName: '舒利迭', dosageForm: '粉吸入剂', spec: '50μg/100μg', packageSpec: '60吸/支', manufacturer: '葛兰素史克', unit: '支', price: 138.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '1吸', category: '呼吸系统' },
  { id: did('resp', 10), genericName: '丙酸氟替卡松吸入气雾剂', brandName: '辅舒酮', dosageForm: '气雾剂', spec: '125μg/揿', packageSpec: '60揿/瓶', manufacturer: '葛兰素史克', unit: '瓶', price: 88.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '2揿', category: '呼吸系统' },

  // 抗胆碱能吸入剂
  { id: did('resp', 11), genericName: '异丙托溴铵气雾剂', brandName: '爱全乐', dosageForm: '气雾剂', spec: '20μg/揿', packageSpec: '200揿/瓶', manufacturer: '勃林格殷格翰', unit: '瓶', price: 58.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日4次', defaultDosage: '2揿', category: '呼吸系统' },
  { id: did('resp', 12), genericName: '噻托溴铵粉吸入剂', brandName: '思力华', dosageForm: '粉吸入剂', spec: '18μg', packageSpec: '10粒/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 128.0, stock: 80, defaultUsage: '吸入', defaultFrequency: '每日1次(QD)', defaultDosage: '18μg', category: '呼吸系统' },

  // 白三烯拮抗剂
  { id: did('resp', 13), genericName: '孟鲁司特钠片', brandName: '顺尔宁', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '10mg', category: '呼吸系统' },
  { id: did('resp', 14), genericName: '孟鲁司特钠咀嚼片', brandName: '顺尔宁', dosageForm: '咀嚼片', spec: '5mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '5mg', category: '呼吸系统' },
  { id: did('resp', 15), genericName: '孟鲁司特钠颗粒', brandName: '顺尔宁', dosageForm: '颗粒剂', spec: '4mg', packageSpec: '7袋/盒', manufacturer: '默沙东', unit: '盒', price: 55.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '4mg', category: '呼吸系统' },

  // 止咳祛痰药
  { id: did('resp', 16), genericName: '盐酸氨溴索口服溶液', brandName: '沐舒坦', dosageForm: '口服溶液', spec: '30mg/5ml', packageSpec: '100ml/瓶', manufacturer: '勃林格殷格翰', unit: '瓶', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '呼吸系统' },
  { id: did('resp', 17), genericName: '盐酸氨溴索片', brandName: '沐舒坦', dosageForm: '片剂', spec: '30mg', packageSpec: '20片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '呼吸系统' },
  { id: did('resp', 18), genericName: '盐酸氨溴索注射液', brandName: '沐舒坦', dosageForm: '注射液', spec: '15mg/2ml', packageSpec: '5支/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 68.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '30mg', category: '呼吸系统' },
  { id: did('resp', 19), genericName: '氨溴特罗口服溶液', brandName: '易坦静', dosageForm: '口服溶液', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '北京韩美', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '呼吸系统' },
  { id: did('resp', 20), genericName: '乙酰半胱氨酸泡腾片', brandName: '富露施', dosageForm: '泡腾片', spec: '0.6g', packageSpec: '4片/盒', manufacturer: '意大利赞邦', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.6g', category: '呼吸系统' },
  { id: did('resp', 21), genericName: '氢溴酸右美沙芬片', brandName: '美可', dosageForm: '片剂', spec: '15mg', packageSpec: '24片/盒', manufacturer: '南京先声', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15mg', category: '呼吸系统' },
  { id: did('resp', 22), genericName: '复方甘草片', brandName: '同仁堂', dosageForm: '片剂', spec: '复方', packageSpec: '100片/瓶', manufacturer: '北京同仁堂', unit: '瓶', price: 8.5, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3片', category: '呼吸系统' },
  { id: did('resp', 23), genericName: '强力枇杷露', brandName: '999', dosageForm: '糖浆', spec: '120ml', packageSpec: '1瓶/盒', manufacturer: '三九医药', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15ml', category: '呼吸系统' },

  // 复方感冒药
  { id: did('resp', 24), genericName: '复方氨酚烷胺胶囊', brandName: '快克', dosageForm: '胶囊', spec: '复方', packageSpec: '10粒/盒', manufacturer: '海南亚洲', unit: '盒', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1粒', category: '呼吸系统' },
  { id: did('resp', 25), genericName: '酚麻美敏片', brandName: '泰诺', dosageForm: '片剂', spec: '复方', packageSpec: '10片/盒', manufacturer: '上海强生', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '呼吸系统' },
  { id: did('resp', 26), genericName: '复方盐酸伪麻黄碱缓释胶囊', brandName: '新康泰克', dosageForm: '缓释胶囊', spec: '复方', packageSpec: '10粒/盒', manufacturer: '中美史克', unit: '盒', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每12小时1次', defaultDosage: '1粒', category: '呼吸系统' },
  { id: did('resp', 27), genericName: '连花清瘟胶囊', brandName: '以岭', dosageForm: '胶囊', spec: '0.35g', packageSpec: '24粒/盒', manufacturer: '石家庄以岭', unit: '盒', price: 15.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4粒', category: '呼吸系统' },

  // ========== 解热镇痛药 ==========

  { id: did('pain', 1), genericName: '布洛芬缓释胶囊', brandName: '芬必得', dosageForm: '缓释胶囊', spec: '0.3g', packageSpec: '20粒/盒', manufacturer: '中美史克', unit: '盒', price: 28.5, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '解热镇痛' },
  { id: did('pain', 2), genericName: '布洛芬片', brandName: '布洛芬', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '新华制药', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '解热镇痛' },
  { id: did('pain', 3), genericName: '布洛芬混悬液', brandName: '美林', dosageForm: '口服混悬液', spec: '100ml:2g', packageSpec: '1瓶/盒', manufacturer: '上海强生', unit: '瓶', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '5ml', category: '解热镇痛' },
  { id: did('pain', 4), genericName: '布洛芬颗粒', brandName: '安瑞克', dosageForm: '颗粒剂', spec: '0.2g', packageSpec: '10袋/盒', manufacturer: '哈尔滨儿童制药', unit: '盒', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '解热镇痛' },
  { id: did('pain', 5), genericName: '对乙酰氨基酚片', brandName: '泰诺林', dosageForm: '片剂', spec: '0.5g', packageSpec: '12片/盒', manufacturer: '上海强生', unit: '盒', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '解热镇痛' },
  { id: did('pain', 6), genericName: '对乙酰氨基酚混悬滴剂', brandName: '泰诺林', dosageForm: '滴剂', spec: '15ml:1.5g', packageSpec: '1瓶/盒', manufacturer: '上海强生', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '1ml', category: '解热镇痛' },
  { id: did('pain', 7), genericName: '对乙酰氨基酚栓', brandName: '小儿退热栓', dosageForm: '栓剂', spec: '0.15g', packageSpec: '10粒/盒', manufacturer: '湖北东信', unit: '盒', price: 12.0, stock: 200, defaultUsage: '直肠给药', defaultFrequency: '必要时(PRN)', defaultDosage: '0.15g', category: '解热镇痛' },
  { id: did('pain', 8), genericName: '双氯芬酸钠缓释片', brandName: '扶他林', dosageForm: '缓释片', spec: '75mg', packageSpec: '10片/盒', manufacturer: '北京诺华', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '解热镇痛' },
  { id: did('pain', 9), genericName: '双氯芬酸钠肠溶片', brandName: '扶他林', dosageForm: '肠溶片', spec: '25mg', packageSpec: '30片/盒', manufacturer: '北京诺华', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '解热镇痛' },
  { id: did('pain', 10), genericName: '双氯芬酸二乙胺乳胶剂', brandName: '扶他林', dosageForm: '乳胶剂', spec: '20g', packageSpec: '1支/盒', manufacturer: '北京诺华', unit: '支', price: 32.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('pain', 11), genericName: '塞来昔布胶囊', brandName: '西乐葆', dosageForm: '胶囊', spec: '0.2g', packageSpec: '6粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 48.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '解热镇痛' },
  { id: did('pain', 12), genericName: '美洛昔康片', brandName: '莫比可', dosageForm: '片剂', spec: '7.5mg', packageSpec: '10片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '7.5mg', category: '解热镇痛' },
  { id: did('pain', 13), genericName: '尼美舒利分散片', brandName: '瑞芝清', dosageForm: '分散片', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '海南康芝', unit: '盒', price: 22.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '解热镇痛' },
  { id: did('pain', 14), genericName: '氨酚待因片', brandName: '安度芬', dosageForm: '片剂', spec: '复方', packageSpec: '12片/盒', manufacturer: '国药集团', unit: '盒', price: 18.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '解热镇痛' },

  // ========== 抗过敏药 ==========

  { id: did('anti', 1), genericName: '氯雷他定片', brandName: '开瑞坦', dosageForm: '片剂', spec: '10mg', packageSpec: '6片/盒', manufacturer: '拜耳医药', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('anti', 2), genericName: '氯雷他定片', brandName: '息斯敏', dosageForm: '片剂', spec: '10mg', packageSpec: '6片/盒', manufacturer: '西安杨森', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('anti', 3), genericName: '氯雷他定糖浆', brandName: '开瑞坦', dosageForm: '糖浆', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '拜耳医药', unit: '瓶', price: 35.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '抗过敏' },
  { id: did('anti', 4), genericName: '盐酸西替利嗪片', brandName: '仙特明', dosageForm: '片剂', spec: '10mg', packageSpec: '5片/盒', manufacturer: '比利时UCB', unit: '盒', price: 25.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('anti', 5), genericName: '盐酸西替利嗪片', brandName: '西可韦', dosageForm: '片剂', spec: '10mg', packageSpec: '12片/盒', manufacturer: '苏州东瑞', unit: '盒', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('anti', 6), genericName: '盐酸西替利嗪滴剂', brandName: '仙特明', dosageForm: '滴剂', spec: '10mg/ml', packageSpec: '5ml/瓶', manufacturer: '比利时UCB', unit: '瓶', price: 38.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5ml', category: '抗过敏' },
  { id: did('anti', 7), genericName: '地氯雷他定片', brandName: '恩理思', dosageForm: '片剂', spec: '5mg', packageSpec: '6片/盒', manufacturer: '默沙东', unit: '盒', price: 48.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗过敏' },
  { id: did('anti', 8), genericName: '枸地氯雷他定片', brandName: '贝雪', dosageForm: '片剂', spec: '8.8mg', packageSpec: '6片/盒', manufacturer: '扬子江药业', unit: '盒', price: 55.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '8.8mg', category: '抗过敏' },
  { id: did('anti', 9), genericName: '盐酸依匹斯汀片', brandName: '凯莱止', dosageForm: '片剂', spec: '10mg', packageSpec: '6片/盒', manufacturer: '重庆药友', unit: '盒', price: 38.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  { id: did('anti', 10), genericName: '盐酸异丙嗪片', brandName: '非那根', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 10.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗过敏' },
  { id: did('anti', 11), genericName: '盐酸异丙嗪注射液', brandName: '非那根', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '上海信谊', unit: '盒', price: 15.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '抗过敏' },
  { id: did('anti', 12), genericName: '马来酸氯苯那敏片', brandName: '扑尔敏', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 6.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '抗过敏' },

  // ========== 维生素与矿物质 ==========

  { id: did('vit', 1), genericName: '维生素C片', brandName: '维生素C', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '东北制药', unit: '瓶', price: 5.5, stock: 500, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '维生素' },
  { id: did('vit', 2), genericName: '维生素C泡腾片', brandName: '力度伸', dosageForm: '泡腾片', spec: '1g', packageSpec: '10片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '维生素' },
  { id: did('vit', 3), genericName: '复合维生素B片', brandName: '复合维B', dosageForm: '片剂', spec: '复方', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 6.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '维生素' },
  { id: did('vit', 4), genericName: '维生素B2片', brandName: '核黄素', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '天津力生', unit: '瓶', price: 5.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '维生素' },
  { id: did('vit', 5), genericName: '维生素B6片', brandName: '维生素B6', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 5.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '维生素' },
  { id: did('vit', 6), genericName: '维生素B12注射液', brandName: '甲钴胺', dosageForm: '注射液', spec: '0.5mg/1ml', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '维生素' },
  { id: did('vit', 7), genericName: '维生素AD滴剂', brandName: '伊可新', dosageForm: '滴剂', spec: '1500U/500U', packageSpec: '30粒/盒', manufacturer: '山东达因', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1粒', category: '维生素' },
  { id: did('vit', 8), genericName: '维生素E软胶囊', brandName: '天然维E', dosageForm: '软胶囊', spec: '100mg', packageSpec: '60粒/瓶', manufacturer: '海南养生堂', unit: '瓶', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '维生素' },
  { id: did('vit', 9), genericName: '碳酸钙D3片', brandName: '钙尔奇', dosageForm: '片剂', spec: '600mg', packageSpec: '30片/瓶', manufacturer: '辉瑞制药', unit: '瓶', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '600mg', category: '维生素' },
  { id: did('vit', 10), genericName: '碳酸钙D3片', brandName: '凯思立D', dosageForm: '片剂', spec: '500mg', packageSpec: '60片/瓶', manufacturer: '上海通用电气', unit: '瓶', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '500mg', category: '维生素' },
  { id: did('vit', 11), genericName: '碳酸钙D3颗粒', brandName: '迪巧', dosageForm: '颗粒剂', spec: '0.3g', packageSpec: '10袋/盒', manufacturer: '安士制药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1袋', category: '维生素' },
  { id: did('vit', 12), genericName: '葡萄糖酸钙口服液', brandName: '三精', dosageForm: '口服液', spec: '10ml', packageSpec: '12支/盒', manufacturer: '哈药三精', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '维生素' },
  { id: did('vit', 13), genericName: '葡萄糖酸锌口服液', brandName: '三精', dosageForm: '口服液', spec: '10ml', packageSpec: '12支/盒', manufacturer: '哈药三精', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '维生素' },
  { id: did('vit', 14), genericName: '铁锌钙氨基酸口服液', brandName: '巨能钙', dosageForm: '口服液', spec: '10ml', packageSpec: '30支/盒', manufacturer: '巨能金匙', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '维生素' },
  { id: did('vit', 15), genericName: '叶酸片', brandName: '斯利安', dosageForm: '片剂', spec: '0.4mg', packageSpec: '30片/盒', manufacturer: '斯利安药业', unit: '盒', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4mg', category: '维生素' },
  { id: did('vit', 16), genericName: '甲钴胺片', brandName: '弥可保', dosageForm: '片剂', spec: '0.5mg', packageSpec: '20片/盒', manufacturer: '卫材药业', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '维生素' },
  { id: did('vit', 17), genericName: '甲钴胺注射液', brandName: '弥可保', dosageForm: '注射液', spec: '0.5mg/1ml', packageSpec: '10支/盒', manufacturer: '卫材药业', unit: '盒', price: 78.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每周3次', defaultDosage: '0.5mg', category: '维生素' },

  // ========== 皮肤科外用药 ==========

  { id: did('derm', 1), genericName: '红霉素软膏', brandName: '红霉素', dosageForm: '软膏', spec: '1%', packageSpec: '10g/支', manufacturer: '上海通用药业', unit: '支', price: 5.0, stock: 400, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 2), genericName: '莫匹罗星软膏', brandName: '百多邦', dosageForm: '软膏', spec: '2%', packageSpec: '5g/支', manufacturer: '中美史克', unit: '支', price: 22.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 3), genericName: '复方醋酸地塞米松乳膏', brandName: '皮炎平', dosageForm: '乳膏', spec: '0.075%', packageSpec: '20g/支', manufacturer: '深圳三九', unit: '支', price: 12.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 4), genericName: '糠酸莫米松乳膏', brandName: '艾洛松', dosageForm: '乳膏', spec: '0.1%', packageSpec: '5g/支', manufacturer: '拜耳医药', unit: '支', price: 35.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 5), genericName: '丁酸氢化可的松乳膏', brandName: '尤卓尔', dosageForm: '乳膏', spec: '0.1%', packageSpec: '10g/支', manufacturer: '天津金耀', unit: '支', price: 18.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 6), genericName: '卤米松乳膏', brandName: '澳能', dosageForm: '乳膏', spec: '0.05%', packageSpec: '10g/支', manufacturer: '澳美制药', unit: '支', price: 28.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 7), genericName: '硝酸咪康唑乳膏', brandName: '达克宁', dosageForm: '乳膏', spec: '2%', packageSpec: '20g/支', manufacturer: '西安杨森', unit: '支', price: 18.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 8), genericName: '酮康唑乳膏', brandName: '皮康王', dosageForm: '乳膏', spec: '2%', packageSpec: '10g/支', manufacturer: '滇虹药业', unit: '支', price: 12.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 9), genericName: '特比萘芬乳膏', brandName: '兰美抒', dosageForm: '乳膏', spec: '1%', packageSpec: '10g/支', manufacturer: '北京诺华', unit: '支', price: 28.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 10), genericName: '联苯苄唑乳膏', brandName: '美克', dosageForm: '乳膏', spec: '1%', packageSpec: '10g/支', manufacturer: '拜耳医药', unit: '支', price: 22.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 11), genericName: '阿昔洛韦乳膏', brandName: '克疱', dosageForm: '乳膏', spec: '3%', packageSpec: '10g/支', manufacturer: '上海通用药业', unit: '支', price: 8.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日4次(QID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 12), genericName: '喷昔洛韦乳膏', brandName: '夫坦', dosageForm: '乳膏', spec: '1%', packageSpec: '10g/支', manufacturer: '重庆华邦', unit: '支', price: 25.0, stock: 100, defaultUsage: '外用', defaultFrequency: '每日4次(QID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 13), genericName: '阿达帕林凝胶', brandName: '达芙文', dosageForm: '凝胶', spec: '0.1%', packageSpec: '30g/支', manufacturer: '高德美', unit: '支', price: 58.0, stock: 120, defaultUsage: '外用', defaultFrequency: '每晚1次', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 14), genericName: '过氧苯甲酰凝胶', brandName: '班赛', dosageForm: '凝胶', spec: '5%', packageSpec: '15g/支', manufacturer: '高德美', unit: '支', price: 42.0, stock: 120, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 15), genericName: '维A酸乳膏', brandName: '迪维', dosageForm: '乳膏', spec: '0.1%', packageSpec: '15g/支', manufacturer: '重庆华邦', unit: '支', price: 18.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每晚1次', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 16), genericName: '炉甘石洗剂', brandName: '炉甘石', dosageForm: '洗剂', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '上海运佳', unit: '瓶', price: 8.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 17), genericName: '尿素软膏', brandName: '尿素', dosageForm: '软膏', spec: '10%', packageSpec: '20g/支', manufacturer: '上海通用药业', unit: '支', price: 5.0, stock: 300, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '皮肤科' },

  // ========== 五官科用药 ==========

  // 眼药
  { id: did('ent', 1), genericName: '左氧氟沙星滴眼液', brandName: '可乐必妥', dosageForm: '滴眼液', spec: '5ml:24.4mg', packageSpec: '1支/盒', manufacturer: '参天制药', unit: '支', price: 35.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 2), genericName: '妥布霉素滴眼液', brandName: '托百士', dosageForm: '滴眼液', spec: '5ml', packageSpec: '1支/盒', manufacturer: '爱尔康', unit: '支', price: 22.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日4次(QID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 3), genericName: '妥布霉素地塞米松滴眼液', brandName: '典必殊', dosageForm: '滴眼液', spec: '5ml', packageSpec: '1支/盒', manufacturer: '爱尔康', unit: '支', price: 48.0, stock: 100, defaultUsage: '滴眼', defaultFrequency: '每日4次(QID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 4), genericName: '氯霉素滴眼液', brandName: '润舒', dosageForm: '滴眼液', spec: '8ml', packageSpec: '1支/盒', manufacturer: '山东博士伦', unit: '支', price: 12.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 5), genericName: '玻璃酸钠滴眼液', brandName: '爱丽', dosageForm: '滴眼液', spec: '5ml', packageSpec: '1支/盒', manufacturer: '参天制药', unit: '支', price: 32.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 6), genericName: '玻璃酸钠滴眼液', brandName: '海露', dosageForm: '滴眼液', spec: '10ml', packageSpec: '1支/盒', manufacturer: '德国URSAPHARM', unit: '支', price: 58.0, stock: 150, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 7), genericName: '萘敏维滴眼液', brandName: '润洁', dosageForm: '滴眼液', spec: '10ml', packageSpec: '1支/盒', manufacturer: '山东博士伦', unit: '支', price: 18.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 8), genericName: '色甘酸钠滴眼液', brandName: '色甘酸钠', dosageForm: '滴眼液', spec: '8ml', packageSpec: '1支/盒', manufacturer: '湖北潜江', unit: '支', price: 10.0, stock: 150, defaultUsage: '滴眼', defaultFrequency: '每日4次(QID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 9), genericName: '红霉素眼膏', brandName: '红霉素', dosageForm: '眼膏', spec: '0.5%', packageSpec: '2g/支', manufacturer: '上海通用药业', unit: '支', price: 5.0, stock: 250, defaultUsage: '涂眼', defaultFrequency: '每晚1次', defaultDosage: '适量', category: '五官科' },
  { id: did('ent', 10), genericName: '金霉素眼膏', brandName: '金霉素', dosageForm: '眼膏', spec: '0.5%', packageSpec: '2g/支', manufacturer: '上海通用药业', unit: '支', price: 5.0, stock: 250, defaultUsage: '涂眼', defaultFrequency: '每晚1次', defaultDosage: '适量', category: '五官科' },

  // 耳鼻喉/口腔
  { id: did('ent', 11), genericName: '盐酸麻黄碱滴鼻液', brandName: '麻黄碱', dosageForm: '滴鼻液', spec: '0.5%', packageSpec: '10ml/支', manufacturer: '北京海德润', unit: '支', price: 5.0, stock: 200, defaultUsage: '滴鼻', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 12), genericName: '呋麻滴鼻液', brandName: '呋麻', dosageForm: '滴鼻液', spec: '10ml', packageSpec: '1支/盒', manufacturer: '上海运佳', unit: '支', price: 8.0, stock: 200, defaultUsage: '滴鼻', defaultFrequency: '每日3次(TID)', defaultDosage: '1滴', category: '五官科' },
  { id: did('ent', 13), genericName: '布地奈德鼻喷雾剂', brandName: '雷诺考特', dosageForm: '鼻喷雾剂', spec: '64μg/喷', packageSpec: '120喷/瓶', manufacturer: '阿斯利康', unit: '瓶', price: 78.0, stock: 120, defaultUsage: '喷鼻', defaultFrequency: '每日2次(BID)', defaultDosage: '1喷', category: '五官科' },
  { id: did('ent', 14), genericName: '糠酸莫米松鼻喷雾剂', brandName: '内舒拿', dosageForm: '鼻喷雾剂', spec: '50μg/喷', packageSpec: '140揿/瓶', manufacturer: '默沙东', unit: '瓶', price: 128.0, stock: 80, defaultUsage: '喷鼻', defaultFrequency: '每日1次(QD)', defaultDosage: '1喷', category: '五官科' },
  { id: did('ent', 15), genericName: '盐酸羟甲唑啉喷雾剂', brandName: '达芬霖', dosageForm: '喷雾剂', spec: '0.05%', packageSpec: '10ml/瓶', manufacturer: '深圳大佛', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '喷鼻', defaultFrequency: '每日2次(BID)', defaultDosage: '1喷', category: '五官科' },
  { id: did('ent', 16), genericName: '复方硼砂溶液', brandName: '朵贝尔', dosageForm: '溶液', spec: '250ml', packageSpec: '1瓶/盒', manufacturer: '北京海德润', unit: '瓶', price: 12.0, stock: 100, defaultUsage: '漱口', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '五官科' },
  { id: did('ent', 17), genericName: '西地碘含片', brandName: '华素片', dosageForm: '含片', spec: '1.5mg', packageSpec: '24片/盒', manufacturer: '北京华素', unit: '盒', price: 18.0, stock: 200, defaultUsage: '含服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '五官科' },
  { id: did('ent', 18), genericName: '西瓜霜润喉片', brandName: '西瓜霜', dosageForm: '含片', spec: '0.6g', packageSpec: '24片/盒', manufacturer: '桂林三金', unit: '盒', price: 8.0, stock: 250, defaultUsage: '含服', defaultFrequency: '每日4次(QID)', defaultDosage: '1片', category: '五官科' },
  { id: did('ent', 19), genericName: '冰硼散', brandName: '冰硼散', dosageForm: '散剂', spec: '3g', packageSpec: '1瓶/盒', manufacturer: '北京同仁堂', unit: '瓶', price: 5.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '五官科' },

  // ========== 泌尿系统 ==========

  { id: did('gu', 1), genericName: '盐酸特拉唑嗪片', brandName: '高特灵', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '雅培制药', unit: '盒', price: 45.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每晚1次', defaultDosage: '2mg', category: '泌尿系统' },
  { id: did('gu', 2), genericName: '盐酸坦索罗辛缓释胶囊', brandName: '哈乐', dosageForm: '缓释胶囊', spec: '0.2mg', packageSpec: '10粒/盒', manufacturer: '安斯泰来', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2mg', category: '泌尿系统' },
  { id: did('gu', 3), genericName: '非那雄胺片', brandName: '保列治', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '泌尿系统' },
  { id: did('gu', 4), genericName: '非那雄胺片', brandName: '保法止', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '默沙东', unit: '盒', price: 168.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '泌尿系统' },
  { id: did('gu', 5), genericName: '度他雄胺软胶囊', brandName: '安福达', dosageForm: '软胶囊', spec: '0.5mg', packageSpec: '10粒/盒', manufacturer: '葛兰素史克', unit: '盒', price: 98.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '泌尿系统' },
  { id: did('gu', 6), genericName: '前列康片', brandName: '普乐安', dosageForm: '片剂', spec: '0.5g', packageSpec: '60片/瓶', manufacturer: '浙江康恩贝', unit: '瓶', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1g', category: '泌尿系统' },
  { id: did('gu', 7), genericName: '三金片', brandName: '三金', dosageForm: '片剂', spec: '0.29g', packageSpec: '54片/盒', manufacturer: '桂林三金', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3片', category: '泌尿系统' },
  { id: did('gu', 8), genericName: '复方金钱草颗粒', brandName: '金钱草', dosageForm: '颗粒剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '广西万通', unit: '盒', price: 18.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1袋', category: '泌尿系统' },

  // ========== 血液系统 ==========

  { id: did('blood', 1), genericName: '硫酸亚铁片', brandName: '硫酸亚铁', dosageForm: '片剂', spec: '0.3g', packageSpec: '100片/瓶', manufacturer: '新华制药', unit: '瓶', price: 10.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '血液系统' },
  { id: did('blood', 2), genericName: '富马酸亚铁片', brandName: '富血铁', dosageForm: '片剂', spec: '0.2g', packageSpec: '60片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 15.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '血液系统' },
  { id: did('blood', 3), genericName: '琥珀酸亚铁片', brandName: '速力菲', dosageForm: '片剂', spec: '0.1g', packageSpec: '20片/盒', manufacturer: '南京金陵', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '血液系统' },
  { id: did('blood', 4), genericName: '多糖铁复合物胶囊', brandName: '红源达', dosageForm: '胶囊', spec: '0.15g', packageSpec: '10粒/盒', manufacturer: '青岛国风', unit: '盒', price: 35.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.15g', category: '血液系统' },
  { id: did('blood', 5), genericName: '甲钴胺片', brandName: '弥可保', dosageForm: '片剂', spec: '0.5mg', packageSpec: '20片/盒', manufacturer: '卫材药业', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '血液系统' },
  { id: did('blood', 6), genericName: '叶酸片', brandName: '叶酸', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '天津力生', unit: '瓶', price: 12.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '血液系统' },
  { id: did('blood', 7), genericName: '维生素B12片', brandName: '维生素B12', dosageForm: '片剂', spec: '25μg', packageSpec: '100片/瓶', manufacturer: '山西云鹏', unit: '瓶', price: 8.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25μg', category: '血液系统' },
  { id: did('blood', 8), genericName: '利可君片', brandName: '利可君', dosageForm: '片剂', spec: '20mg', packageSpec: '48片/盒', manufacturer: '江苏吉贝尔', unit: '盒', price: 38.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '血液系统' },
  { id: did('blood', 9), genericName: '鲨肝醇片', brandName: '鲨肝醇', dosageForm: '片剂', spec: '50mg', packageSpec: '60片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 28.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '血液系统' },
  { id: did('blood', 10), genericName: '盐酸小檗胺片', brandName: '升白安', dosageForm: '片剂', spec: '28mg', packageSpec: '48片/盒', manufacturer: '江苏苏南', unit: '盒', price: 35.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '56mg', category: '血液系统' },
  { id: did('blood', 11), genericName: '低分子肝素钙注射液', brandName: '速碧林', dosageForm: '注射液', spec: '0.4ml:4100IU', packageSpec: '2支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 88.0, stock: 80, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4ml', category: '血液系统' },
  { id: did('blood', 12), genericName: '依诺肝素钠注射液', brandName: '克赛', dosageForm: '注射液', spec: '0.4ml:4000IU', packageSpec: '2支/盒', manufacturer: '赛诺菲', unit: '盒', price: 95.0, stock: 80, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4ml', category: '血液系统' },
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
