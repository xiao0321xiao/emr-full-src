// 统一药品规格库（每条记录 = 一个具体的规格+厂家组合）
// 用于门诊处方、医嘱、收费药品费等所有选药场景
// 总规格数：740+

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
  needSkinTest?: boolean;   // 是否需要皮试
  approvalNumber?: string;   // 批准文号（国药准字），优先用于去重
}

// 辅助函数：生成药品ID
const did = (prefix: string, n: number): string => `drug_${prefix}_${String(n).padStart(3, '0')}`;

const RAW_DRUG_SPEC_LIST: DrugSpecItem[] = [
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
  { id: did('amoxicillin', 1), genericName: '阿莫西林胶囊', brandName: '阿莫仙', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '珠海联邦', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 2), genericName: '阿莫西林胶囊', brandName: '再林', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 15.8, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 3), genericName: '阿莫西林胶囊', brandName: '阿莫灵', dosageForm: '胶囊', spec: '0.5g', packageSpec: '24粒/盒', manufacturer: '香港澳美', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 4), genericName: '阿莫西林颗粒', brandName: '再林', dosageForm: '颗粒剂', spec: '0.125g', packageSpec: '12袋/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 5), genericName: '阿莫西林分散片', brandName: '阿林新', dosageForm: '分散片', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '石药集团', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 6), genericName: '阿莫西林克拉维酸钾片', brandName: '安奇', dosageForm: '片剂', spec: '0.375g', packageSpec: '12片/盒', manufacturer: '南京先声', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.375g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 7), genericName: '阿莫西林克拉维酸钾分散片', brandName: '奥格门汀', dosageForm: '分散片', spec: '0.2285g', packageSpec: '12片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 68.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.457g', category: '抗生素', needSkinTest: true },
  { id: did('amoxicillin', 8), genericName: '注射用阿莫西林钠', brandName: '阿莫仙', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '10支/盒', manufacturer: '珠海联邦', unit: '盒', price: 58.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素', needSkinTest: true },

  // 青霉素钠 / 氨苄西林
  { id: did('penicillin', 1), genericName: '注射用青霉素钠', brandName: '青霉素', dosageForm: '注射用粉针', spec: '80万单位', packageSpec: '50支/盒', manufacturer: '华北制药', unit: '盒', price: 25.0, stock: 200, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '80万单位', category: '抗生素', needSkinTest: true },
  { id: did('penicillin', 2), genericName: '注射用青霉素钠', brandName: '青霉素', dosageForm: '注射用粉针', spec: '160万单位', packageSpec: '50支/盒', manufacturer: '华北制药', unit: '盒', price: 45.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '320万单位', category: '抗生素', needSkinTest: true },
  { id: did('ampicillin', 1), genericName: '氨苄西林胶囊', brandName: '氨苄青霉素', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.5g', category: '抗生素', needSkinTest: true },
  { id: did('ampicillin', 2), genericName: '注射用氨苄西林钠', brandName: '氨苄西林', dosageForm: '注射用粉针', spec: '1g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 38.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '2g', category: '抗生素', needSkinTest: true },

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

  // 甲硝唑（抗厌氧菌）
  { id: did('antibx', 9), genericName: '甲硝唑片', brandName: '灭滴灵', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('antibx', 10), genericName: '甲硝唑片', brandName: '灭滴灵', dosageForm: '片剂', spec: '0.4g', packageSpec: '30片/盒', manufacturer: '上海信谊', unit: '盒', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗生素' },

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

  // 肛肠科外用
  { id: did('gi', 43), genericName: '复方角菜酸酯栓', brandName: '太宁', dosageForm: '栓剂', spec: '0.34g', packageSpec: '6枚/盒', manufacturer: '西安杨森', unit: '盒', price: 28.0, stock: 150, defaultUsage: '直肠给药', defaultFrequency: '每日2次(BID)', defaultDosage: '1枚', category: '消化系统' },
  { id: did('gi', 44), genericName: '乳果糖口服溶液', brandName: '杜密克', dosageForm: '口服溶液', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '雅培制药', unit: '瓶', price: 58.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15ml', category: '消化系统' },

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

  // 外用消毒与创面修复
  { id: did('derm', 18), genericName: '高锰酸钾外用片', brandName: '高锰酸钾', dosageForm: '外用片剂', spec: '0.1g', packageSpec: '24片/盒', manufacturer: '济南康福生', unit: '盒', price: 12.0, stock: 200, defaultUsage: '外用（配制成1:5000溶液）', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('derm', 19), genericName: '康复新液', brandName: '好医生', dosageForm: '口服液', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '四川好医生', unit: '瓶', price: 35.0, stock: 150, defaultUsage: '口服或外用', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '皮肤科' },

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

  // ===== 抗精神病药（扩充） =====
  // 氨磺必利（帕可 / 氨磺必利 / 索里昂）
  { id: did('amisulpride', 1), genericName: '氨磺必利', brandName: '帕可', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 78.0, stock: 270, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  { id: did('amisulpride', 2), genericName: '氨磺必利', brandName: '索里昂', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 68.0, stock: 425, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗精神病药' },
  { id: did('amisulpride', 3), genericName: '氨磺必利', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 42.0, stock: 178, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  // 鲁拉西酮（鲁拉西酮）
  { id: did('lurasidone', 1), genericName: '鲁拉西酮', brandName: '鲁拉西酮', dosageForm: '片剂', spec: '40mg', packageSpec: '14片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 96.0, stock: 424, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('lurasidone', 2), genericName: '鲁拉西酮', brandName: '鲁拉西酮', dosageForm: '片剂', spec: '80mg', packageSpec: '14片/盒', manufacturer: '住友制药(苏州)', unit: '盒', price: 218.0, stock: 237, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '抗精神病药' },
  // 布南色林（善其 / 布南色林）
  { id: did('blonanserin', 1), genericName: '布南色林', brandName: '善其', dosageForm: '片剂', spec: '4mg', packageSpec: '10片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 58.0, stock: 106, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('blonanserin', 2), genericName: '布南色林', brandName: '布南色林', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 68.0, stock: 410, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  // 哌罗匹隆（哌罗匹隆）
  { id: did('perospirone', 1), genericName: '哌罗匹隆', brandName: '哌罗匹隆', dosageForm: '片剂', spec: '4mg', packageSpec: '12片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 48.0, stock: 236, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '抗精神病药' },
  // 伊潘立酮（伊潘立酮）
  { id: did('iloperidone', 1), genericName: '伊潘立酮', brandName: '伊潘立酮', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '四川科瑞德制药', unit: '盒', price: 98.0, stock: 202, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('iloperidone', 2), genericName: '伊潘立酮', brandName: '伊潘立酮', dosageForm: '片剂', spec: '8mg', packageSpec: '30片/盒', manufacturer: '四川科瑞德制药', unit: '盒', price: 158.0, stock: 394, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '抗精神病药' },
  // 阿塞那平（阿塞那平）
  { id: did('asenapine', 1), genericName: '阿塞那平', brandName: '阿塞那平', dosageForm: '舌下片', spec: '5mg', packageSpec: '10片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 148.0, stock: 385, defaultUsage: '舌下含服', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '抗精神病药' },
  { id: did('asenapine', 2), genericName: '阿塞那平', brandName: '阿塞那平', dosageForm: '舌下片', spec: '10mg', packageSpec: '10片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 208.0, stock: 371, defaultUsage: '舌下含服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '抗精神病药' },
  // 氯普噻吨（氯普噻吨 / 泰尔登）
  { id: did('chlorprothixene', 1), genericName: '氯普噻吨', brandName: '泰尔登', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('chlorprothixene', 2), genericName: '氯普噻吨', brandName: '氯普噻吨', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '常州四药制药', unit: '盒', price: 45.0, stock: 446, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '抗精神病药' },

  // ===== 抗焦虑药（扩充） =====
  // 氟哌噻吨美利曲辛（氟哌噻吨美利曲辛 / 黛力新）
  { id: did('flupentixol', 1), genericName: '氟哌噻吨美利曲辛', brandName: '黛力新', dosageForm: '片剂', spec: '0.5mg/10mg', packageSpec: '20片/盒', manufacturer: '丹麦灵北制药', unit: '盒', price: 42.0, stock: 420, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5mg/10mg', category: '抗焦虑药' },
  { id: did('flupentixol', 2), genericName: '氟哌噻吨美利曲辛', brandName: '氟哌噻吨美利曲辛', dosageForm: '片剂', spec: '0.5mg/10mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 26.0, stock: 208, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5mg/10mg', category: '抗焦虑药' },
  // 氟哌噻吨癸酸酯（孚岚素 / 氟哌噻吨癸酸酯）
  { id: did('flupentixol_dec', 1), genericName: '氟哌噻吨癸酸酯', brandName: '孚岚素', dosageForm: '注射液', spec: '20mg/1ml', packageSpec: '1支/盒', manufacturer: '丹麦灵北制药', unit: '盒', price: 68.0, stock: 264, defaultUsage: '肌内注射', defaultFrequency: '每2周1次', defaultDosage: '20mg/1ml', category: '抗精神病药' },
  { id: did('flupentixol_dec', 2), genericName: '氟哌噻吨癸酸酯', brandName: '氟哌噻吨癸酸酯', dosageForm: '注射液', spec: '20mg/1ml', packageSpec: '1支/盒', manufacturer: '湖南洞庭药业', unit: '盒', price: 32.0, stock: 257, defaultUsage: '肌内注射', defaultFrequency: '每2周1次', defaultDosage: '20mg/1ml', category: '抗精神病药' },
  // 舒必利（舒必利）
  { id: did('sulpiridex', 1), genericName: '舒必利', brandName: '舒必利', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '江苏恩华药业', unit: '盒', price: 28.0, stock: 274, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗精神病药' },
  { id: did('sulpiridex', 2), genericName: '舒必利', brandName: '舒必利', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '10支/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 36.0, stock: 159, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g/2ml', category: '抗精神病药' },
  // 硫必利（泰必利 / 硫必利）
  { id: did('tiapride', 1), genericName: '硫必利', brandName: '泰必利', dosageForm: '片剂', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 32.0, stock: 326, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '抗精神病药' },
  { id: did('tiapride', 2), genericName: '硫必利', brandName: '硫必利', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '6支/盒', manufacturer: '山东新华制药', unit: '盒', price: 38.0, stock: 353, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g/2ml', category: '抗精神病药' },

  // ===== 抗抑郁药（扩充） =====
  // 氢溴酸伏硫西汀（心达悦）
  { id: did('vortioxetine', 1), genericName: '氢溴酸伏硫西汀', brandName: '心达悦', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '丹麦灵北制药', unit: '盒', price: 218.0, stock: 394, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  // 维拉佐酮（维拉佐酮）
  { id: did('vilazodone', 1), genericName: '维拉佐酮', brandName: '维拉佐酮', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '浙江华海药业', unit: '盒', price: 168.0, stock: 446, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗抑郁药' },
  { id: did('vilazodone', 2), genericName: '维拉佐酮', brandName: '维拉佐酮', dosageForm: '片剂', spec: '20mg', packageSpec: '30片/盒', manufacturer: '浙江华海药业', unit: '盒', price: 228.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗抑郁药' },
  // 左旋米那普仑（左旋米那普仑）
  { id: did('levomilnacipran', 1), genericName: '左旋米那普仑', brandName: '左旋米那普仑', dosageForm: '缓释胶囊', spec: '40mg', packageSpec: '30粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 168.0, stock: 486, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '抗抑郁药' },
  { id: did('levomilnacipran', 2), genericName: '左旋米那普仑', brandName: '左旋米那普仑', dosageForm: '缓释胶囊', spec: '80mg', packageSpec: '30粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 248.0, stock: 222, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '80mg', category: '抗抑郁药' },
  // 米那普仑（米那普仑）
  { id: did('milnacipran', 1), genericName: '米那普仑', brandName: '米那普仑', dosageForm: '胶囊', spec: '25mg', packageSpec: '20粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 78.0, stock: 380, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('milnacipran', 2), genericName: '米那普仑', brandName: '米那普仑', dosageForm: '胶囊', spec: '50mg', packageSpec: '20粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 128.0, stock: 335, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗抑郁药' },
  // 去甲替林（去甲替林）
  { id: did('nortriptyline', 1), genericName: '去甲替林', brandName: '去甲替林', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 42.0, stock: 224, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('nortriptyline', 2), genericName: '去甲替林', brandName: '去甲替林', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '常州四药制药', unit: '盒', price: 32.0, stock: 183, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗抑郁药' },
  // 普罗替林（普罗替林）
  { id: did('protriptyline', 1), genericName: '普罗替林', brandName: '普罗替林', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 58.0, stock: 185, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗抑郁药' },
  { id: did('protriptyline', 2), genericName: '普罗替林', brandName: '普罗替林', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '常州四药制药', unit: '盒', price: 45.0, stock: 115, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '抗抑郁药' },
  // 多塞平（多塞平）
  { id: did('doxepin', 1), genericName: '多塞平', brandName: '多塞平', dosageForm: '乳膏', spec: '5%', packageSpec: '20g/支', manufacturer: '北京双吉制药', unit: '盒', price: 28.0, stock: 185, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5%', category: '抗抑郁药' },
  // 阿米替林（阿米替林）
  { id: did('amitriptyline', 1), genericName: '阿米替林', brandName: '阿米替林', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 218, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '抗抑郁药' },
  // 氯米帕明（氯米帕明）
  { id: did('clomipramine', 1), genericName: '氯米帕明', brandName: '氯米帕明', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华药业', unit: '盒', price: 28.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗抑郁药' },
  // 丙米嗪（丙米嗪）
  { id: did('imipramine', 1), genericName: '丙米嗪', brandName: '丙米嗪', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 36.0, stock: 156, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('imipramine', 2), genericName: '丙米嗪', brandName: '丙米嗪', dosageForm: '片剂', spec: '12.5mg', packageSpec: '100片/瓶', manufacturer: '常州四药制药', unit: '盒', price: 28.0, stock: 310, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '12.5mg', category: '抗抑郁药' },
  // 马普替林（马普替林）
  { id: did('maprotiline', 1), genericName: '马普替林', brandName: '马普替林', dosageForm: '片剂', spec: '25mg', packageSpec: '30片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 48.0, stock: 162, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('maprotiline', 2), genericName: '马普替林', brandName: '马普替林', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 38.0, stock: 492, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '50mg', category: '抗抑郁药' },
  // 奈法唑酮（奈法唑酮）
  { id: did('nefazodone', 1), genericName: '奈法唑酮', brandName: '奈法唑酮', dosageForm: '片剂', spec: '0.1g', packageSpec: '60片/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 98.0, stock: 495, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗抑郁药' },
  { id: did('nefazodone', 2), genericName: '奈法唑酮', brandName: '奈法唑酮', dosageForm: '片剂', spec: '0.2g', packageSpec: '60片/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 158.0, stock: 203, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗抑郁药' },
  // 噻奈普汀（噻奈普汀钠 / 达体朗）
  { id: did('tianeptine', 1), genericName: '噻奈普汀', brandName: '达体朗', dosageForm: '片剂', spec: '12.5mg', packageSpec: '30片/盒', manufacturer: '法国施维雅', unit: '盒', price: 68.0, stock: 396, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '12.5mg', category: '抗抑郁药' },
  { id: did('tianeptine', 2), genericName: '噻奈普汀', brandName: '噻奈普汀钠', dosageForm: '片剂', spec: '12.5mg', packageSpec: '40片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 38.0, stock: 181, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '12.5mg', category: '抗抑郁药' },

  // ===== 心境稳定剂（扩充） =====
  // 加巴喷丁（加巴喷丁）
  { id: did('gabapentin', 1), genericName: '加巴喷丁', brandName: '加巴喷丁', dosageForm: '胶囊', spec: '0.3g', packageSpec: '50粒/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 78.0, stock: 441, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '心境稳定剂' },
  { id: did('gabapentin', 2), genericName: '加巴喷丁', brandName: '加巴喷丁', dosageForm: '胶囊', spec: '0.1g', packageSpec: '50粒/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 38.0, stock: 178, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心境稳定剂' },
  // 托吡酯（妥泰 / 托吡酯）
  { id: did('topiramate', 1), genericName: '托吡酯', brandName: '妥泰', dosageForm: '片剂', spec: '25mg', packageSpec: '60片/盒', manufacturer: '西安杨森', unit: '盒', price: 68.0, stock: 278, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '心境稳定剂' },
  { id: did('topiramate', 2), genericName: '托吡酯', brandName: '妥泰', dosageForm: '片剂', spec: '100mg', packageSpec: '60片/盒', manufacturer: '西安杨森', unit: '盒', price: 188.0, stock: 349, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '心境稳定剂' },
  { id: did('topiramate', 3), genericName: '托吡酯', brandName: '托吡酯', dosageForm: '胶囊', spec: '25mg', packageSpec: '60粒/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 38.0, stock: 255, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '心境稳定剂' },
  // 奥卡西平（仁澳 / 奥卡西平 / 曲莱）
  { id: did('oxcarbazepine', 1), genericName: '奥卡西平', brandName: '曲莱', dosageForm: '片剂', spec: '0.3g', packageSpec: '30片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 96.0, stock: 299, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '心境稳定剂' },
  { id: did('oxcarbazepine', 2), genericName: '奥卡西平', brandName: '仁澳', dosageForm: '片剂', spec: '0.3g', packageSpec: '30片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 58.0, stock: 499, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '心境稳定剂' },
  { id: did('oxcarbazepine', 3), genericName: '奥卡西平', brandName: '奥卡西平', dosageForm: '口服混悬液', spec: '60mg/ml', packageSpec: '100ml/瓶', manufacturer: '北京诺华制药', unit: '盒', price: 128.0, stock: 288, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '60mg/ml', category: '心境稳定剂' },
  // 丙戊酸镁（丙戊酸镁）
  { id: did('magnesium_valproate', 1), genericName: '丙戊酸镁缓释片', brandName: '丙戊酸镁', dosageForm: '缓释片', spec: '250mg', packageSpec: '100片/瓶', manufacturer: '湖南湘中制药', unit: '瓶', price: 42.0, stock: 455, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '250mg', category: '心境稳定剂' },
  { id: did('magnesium_valproate', 2), genericName: '丙戊酸镁片', brandName: '丙戊酸镁', dosageForm: '片剂', spec: '200mg', packageSpec: '100片/瓶', manufacturer: '湖南湘中制药', unit: '瓶', price: 32.0, stock: 260, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200mg', category: '心境稳定剂' },
  // 丙戊酰胺（丙戊酰胺）
  { id: did('valpromide', 1), genericName: '丙戊酰胺', brandName: '丙戊酰胺', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '湖南洞庭药业', unit: '盒', price: 45.0, stock: 245, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '心境稳定剂' },
  { id: did('valpromide', 2), genericName: '丙戊酰胺', brandName: '丙戊酰胺', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 402, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '心境稳定剂' },

  // ===== 催眠药（扩充） =====
  // 扎来普隆（扎来普隆）
  { id: did('zaleplon', 1), genericName: '扎来普隆', brandName: '扎来普隆', dosageForm: '胶囊', spec: '5mg', packageSpec: '14粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 42.0, stock: 479, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '催眠药' },
  { id: did('zaleplon', 2), genericName: '扎来普隆', brandName: '扎来普隆', dosageForm: '胶囊', spec: '10mg', packageSpec: '14粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 68.0, stock: 242, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '催眠药' },
  // 咪达唑仑（力月西 / 咪达唑仑）
  { id: did('midazolamx', 1), genericName: '咪达唑仑', brandName: '力月西', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '5支/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 38.0, stock: 372, defaultUsage: '肌内注射', defaultFrequency: '单次给药', defaultDosage: '5mg/1ml', category: '催眠药' },
  { id: did('midazolamx', 2), genericName: '咪达唑仑', brandName: '咪达唑仑', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '浙江九旭药业', unit: '盒', price: 32.0, stock: 169, defaultUsage: '肌内注射', defaultFrequency: '单次给药', defaultDosage: '5mg/1ml', category: '催眠药' },
  // 马来酸咪达唑仑（马来酸咪达唑仑）
  { id: did('midazolam_tab', 1), genericName: '马来酸咪达唑仑', brandName: '马来酸咪达唑仑', dosageForm: '片剂', spec: '15mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华药业', unit: '盒', price: 68.0, stock: 391, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '15mg', category: '催眠药' },
  { id: did('midazolam_tab', 2), genericName: '马来酸咪达唑仑', brandName: '马来酸咪达唑仑', dosageForm: '片剂', spec: '7.5mg', packageSpec: '20片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 26.0, stock: 247, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '7.5mg', category: '催眠药' },
  // 氯硝西泮（氯硝西泮）
  { id: did('clonazepamx', 1), genericName: '氯硝西泮', brandName: '氯硝西泮', dosageForm: '片剂', spec: '0.5mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华药业', unit: '盒', price: 15.0, stock: 164, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '0.5mg', category: '抗焦虑药' },
  { id: did('clonazepamx', 2), genericName: '氯硝西泮', brandName: '氯硝西泮', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '常州四药制药', unit: '盒', price: 38.0, stock: 187, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '2mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  // 阿普唑仑（阿普唑仑）
  { id: did('alprazolamx', 1), genericName: '阿普唑仑', brandName: '阿普唑仑', dosageForm: '片剂', spec: '0.4mg', packageSpec: '100片/瓶', manufacturer: '江苏恩华药业', unit: '盒', price: 15.0, stock: 233, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.4mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('alprazolamx', 2), genericName: '阿普唑仑', brandName: '阿普唑仑', dosageForm: '片剂', spec: '0.25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 451, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  // 奥沙西泮（奥沙西泮）
  { id: did('oxazepam', 1), genericName: '奥沙西泮', brandName: '奥沙西泮', dosageForm: '片剂', spec: '15mg', packageSpec: '20片/盒', manufacturer: '北京益民药业', unit: '盒', price: 26.0, stock: 109, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  { id: did('oxazepam', 2), genericName: '奥沙西泮', brandName: '奥沙西泮', dosageForm: '片剂', spec: '15mg', packageSpec: '30片/盒', manufacturer: '湖南洞庭药业', unit: '盒', price: 32.0, stock: 221, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15mg', category: '抗焦虑药', controlledSubstance: '第二类' },
  // 硝西泮（硝西泮）
  { id: did('nitrazepam', 1), genericName: '硝西泮', brandName: '硝西泮', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '山东信谊制药', unit: '盒', price: 12.0, stock: 435, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('nitrazepam', 2), genericName: '硝西泮', brandName: '硝西泮', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 492, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '催眠药', controlledSubstance: '第二类' },
  // 氟西泮（氟西泮）
  { id: did('flurazepam', 1), genericName: '氟西泮', brandName: '氟西泮', dosageForm: '胶囊', spec: '15mg', packageSpec: '20粒/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 242, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '15mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('flurazepam', 2), genericName: '氟西泮', brandName: '氟西泮', dosageForm: '胶囊', spec: '30mg', packageSpec: '20粒/盒', manufacturer: '常州四药制药', unit: '盒', price: 48.0, stock: 476, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '30mg', category: '催眠药', controlledSubstance: '第二类' },
  // 夸西泮（夸西泮）
  { id: did('quazepam', 1), genericName: '夸西泮', brandName: '夸西泮', dosageForm: '片剂', spec: '15mg', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 68.0, stock: 464, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '15mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('quazepam', 2), genericName: '夸西泮', brandName: '夸西泮', dosageForm: '片剂', spec: '7.5mg', packageSpec: '20片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 48.0, stock: 285, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '7.5mg', category: '催眠药', controlledSubstance: '第二类' },
  // 三唑仑（三唑仑）
  { id: did('triazolam', 1), genericName: '三唑仑', brandName: '三唑仑', dosageForm: '片剂', spec: '0.25mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 18.0, stock: 477, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '0.25mg', category: '催眠药', controlledSubstance: '第一类' },
  { id: did('triazolam', 2), genericName: '三唑仑', brandName: '三唑仑', dosageForm: '片剂', spec: '0.125mg', packageSpec: '20片/盒', manufacturer: '山东信谊制药', unit: '盒', price: 15.0, stock: 201, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '0.125mg', category: '催眠药', controlledSubstance: '第一类' },
  // 哌甲酯（专注达 / 利他林）
  { id: did('methylphenidate', 1), genericName: '哌甲酯', brandName: '专注达', dosageForm: '缓释片', spec: '18mg', packageSpec: '15片/盒', manufacturer: '西安杨森', unit: '盒', price: 168.0, stock: 359, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '18mg', category: '抗精神病药', controlledSubstance: '第一类' },
  { id: did('methylphenidate', 2), genericName: '哌甲酯', brandName: '专注达', dosageForm: '缓释片', spec: '36mg', packageSpec: '15片/盒', manufacturer: '西安杨森', unit: '盒', price: 238.0, stock: 234, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '36mg', category: '抗精神病药', controlledSubstance: '第一类' },
  { id: did('methylphenidate', 3), genericName: '哌甲酯', brandName: '利他林', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '苏州第壹制药', unit: '盒', price: 38.0, stock: 389, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '抗精神病药', controlledSubstance: '第一类' },
  // 托莫西汀（择思达 / 正丁）
  { id: did('atomoxetine', 1), genericName: '托莫西汀', brandName: '择思达', dosageForm: '胶囊', spec: '25mg', packageSpec: '7粒/盒', manufacturer: '礼来苏州制药', unit: '盒', price: 128.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('atomoxetine', 2), genericName: '托莫西汀', brandName: '择思达', dosageForm: '胶囊', spec: '10mg', packageSpec: '7粒/盒', manufacturer: '礼来苏州制药', unit: '盒', price: 98.0, stock: 317, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗精神病药' },
  { id: did('atomoxetine', 3), genericName: '托莫西汀', brandName: '正丁', dosageForm: '胶囊', spec: '25mg', packageSpec: '14粒/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 58.0, stock: 479, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '抗精神病药' },
  // 可乐定透皮贴（可乐定透皮贴片）
  { id: did('clonidine_patch', 1), genericName: '可乐定透皮贴', brandName: '可乐定透皮贴片', dosageForm: '贴剂', spec: '0.1mg/日', packageSpec: '2贴/盒', manufacturer: '北京泰德制药', unit: '盒', price: 68.0, stock: 194, defaultUsage: '贴皮', defaultFrequency: '每周1次', defaultDosage: '0.1mg/日', category: '抗精神病药' },
  { id: did('clonidine_patch', 2), genericName: '可乐定透皮贴', brandName: '可乐定透皮贴片', dosageForm: '贴剂', spec: '0.2mg/日', packageSpec: '2贴/盒', manufacturer: '北京泰德制药', unit: '盒', price: 98.0, stock: 473, defaultUsage: '贴皮', defaultFrequency: '每周1次', defaultDosage: '0.2mg/日', category: '抗精神病药' },
  // 胍法辛（胍法辛）
  { id: did('guanfacine', 1), genericName: '胍法辛', brandName: '胍法辛', dosageForm: '缓释片', spec: '1mg', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 128.0, stock: 477, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '1mg', category: '抗精神病药' },
  { id: did('guanfacine', 2), genericName: '胍法辛', brandName: '胍法辛', dosageForm: '缓释片', spec: '2mg', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 188.0, stock: 486, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '2mg', category: '抗精神病药' },

  // ===== 抗痴呆药（扩充） =====
  // 多奈哌齐（安理申 / 诗乐普）
  { id: did('donepezil', 1), genericName: '多奈哌齐', brandName: '安理申', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 68.0, stock: 438, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '抗痴呆药' },
  { id: did('donepezil', 2), genericName: '多奈哌齐', brandName: '安理申', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 108.0, stock: 195, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '抗痴呆药' },
  { id: did('donepezil', 3), genericName: '多奈哌齐', brandName: '诗乐普', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 48.0, stock: 164, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '抗痴呆药' },
  // 利伐斯的明（利伐斯的明 / 艾斯能）
  { id: did('rivastigmine', 1), genericName: '利伐斯的明', brandName: '艾斯能', dosageForm: '胶囊', spec: '1.5mg', packageSpec: '28粒/盒', manufacturer: '北京诺华制药', unit: '盒', price: 128.0, stock: 373, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1.5mg', category: '抗痴呆药' },
  { id: did('rivastigmine', 2), genericName: '利伐斯的明', brandName: '艾斯能', dosageForm: '透皮贴剂', spec: '4.6mg/24h', packageSpec: '30贴/盒', manufacturer: '北京诺华制药', unit: '盒', price: 288.0, stock: 249, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4.6mg/24h', category: '抗痴呆药' },
  { id: did('rivastigmine', 3), genericName: '利伐斯的明', brandName: '利伐斯的明', dosageForm: '胶囊', spec: '3mg', packageSpec: '28粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 68.0, stock: 449, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '3mg', category: '抗痴呆药' },
  // 加兰他敏（加兰他敏）
  { id: did('galantamine', 1), genericName: '加兰他敏', brandName: '加兰他敏', dosageForm: '片剂', spec: '4mg', packageSpec: '28片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 68.0, stock: 347, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗痴呆药' },
  { id: did('galantamine', 2), genericName: '加兰他敏', brandName: '加兰他敏', dosageForm: '片剂', spec: '8mg', packageSpec: '28片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 108.0, stock: 142, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '抗痴呆药' },
  // 美金刚（易倍清 / 易倍申 / 美金刚）
  { id: did('memantine', 1), genericName: '美金刚', brandName: '易倍申', dosageForm: '片剂', spec: '10mg', packageSpec: '28片/盒', manufacturer: '丹麦灵北制药', unit: '盒', price: 188.0, stock: 442, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '抗痴呆药' },
  { id: did('memantine', 2), genericName: '美金刚', brandName: '易倍清', dosageForm: '片剂', spec: '10mg', packageSpec: '28片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 98.0, stock: 198, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '抗痴呆药' },
  { id: did('memantine', 3), genericName: '美金刚', brandName: '美金刚', dosageForm: '口服溶液', spec: '10mg/ml', packageSpec: '100ml/瓶', manufacturer: '珠海联邦制药', unit: '盒', price: 148.0, stock: 188, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg/ml', category: '抗痴呆药' },
  // 胞磷胆碱（胞磷胆碱钠）
  { id: did('citicoline', 1), genericName: '胞磷胆碱', brandName: '胞磷胆碱钠', dosageForm: '片剂', spec: '0.2g', packageSpec: '24片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 453, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '抗痴呆药' },
  { id: did('citicoline', 2), genericName: '胞磷胆碱', brandName: '胞磷胆碱钠', dosageForm: '注射液', spec: '0.25g/2ml', packageSpec: '6支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 28.0, stock: 495, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g/2ml', category: '抗痴呆药' },
  // 奥拉西坦（奥拉西坦）
  { id: did('oxiracetam', 1), genericName: '奥拉西坦', brandName: '奥拉西坦', dosageForm: '胶囊', spec: '0.4g', packageSpec: '30粒/盒', manufacturer: '石药集团欧意药业', unit: '盒', price: 68.0, stock: 349, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗痴呆药' },
  { id: did('oxiracetam', 2), genericName: '奥拉西坦', brandName: '奥拉西坦', dosageForm: '注射液', spec: '1g/5ml', packageSpec: '6支/盒', manufacturer: '石药集团欧意药业', unit: '盒', price: 88.0, stock: 166, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1g/5ml', category: '抗痴呆药' },
  // 吡拉西坦（吡拉西坦）
  { id: did('piracetam', 1), genericName: '吡拉西坦', brandName: '吡拉西坦', dosageForm: '片剂', spec: '0.4g', packageSpec: '100片/瓶', manufacturer: '宜昌人福药业', unit: '盒', price: 28.0, stock: 286, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.4g', category: '抗痴呆药' },
  { id: did('piracetam', 2), genericName: '吡拉西坦', brandName: '吡拉西坦', dosageForm: '注射液', spec: '4g/20ml', packageSpec: '5支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 32.0, stock: 347, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4g/20ml', category: '抗痴呆药' },
  // 茴拉西坦（茴拉西坦）
  { id: did('aniracetam', 1), genericName: '茴拉西坦', brandName: '茴拉西坦', dosageForm: '胶囊', spec: '0.2g', packageSpec: '30粒/盒', manufacturer: '石药集团欧意药业', unit: '盒', price: 42.0, stock: 289, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '抗痴呆药' },
  { id: did('aniracetam', 2), genericName: '茴拉西坦', brandName: '茴拉西坦', dosageForm: '分散片', spec: '0.1g', packageSpec: '24片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 32.0, stock: 185, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '抗痴呆药' },
  // 石杉碱甲（哈伯因 / 石杉碱甲）
  { id: did('huperzine_a', 1), genericName: '石杉碱甲', brandName: '哈伯因', dosageForm: '片剂', spec: '50μg', packageSpec: '24片/盒', manufacturer: '浙江医学科学院', unit: '盒', price: 42.0, stock: 335, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50μg', category: '抗痴呆药' },
  { id: did('huperzine_a', 2), genericName: '石杉碱甲', brandName: '石杉碱甲', dosageForm: '片剂', spec: '100μg', packageSpec: '24片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 58.0, stock: 128, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100μg', category: '抗痴呆药' },
  // 普萘洛尔（普萘洛尔）
  { id: did('propranolol_anz', 1), genericName: '普萘洛尔', brandName: '普萘洛尔', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '江苏亚邦制药', unit: '盒', price: 8.0, stock: 463, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },
  { id: did('propranolol_anz', 2), genericName: '普萘洛尔', brandName: '普萘洛尔', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 196, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '抗焦虑药' },
  // 谷维素（谷维素）
  { id: did('oryzanol', 1), genericName: '谷维素', brandName: '谷维素', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '浙江昂利康制药', unit: '盒', price: 8.0, stock: 282, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },
  { id: did('oryzanol', 2), genericName: '谷维素', brandName: '谷维素', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '浙江昂利康制药', unit: '盒', price: 12.0, stock: 179, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '抗焦虑药' },
  // 九味镇心颗粒（九味镇心颗粒）
  { id: did('jiuwei_zhenxin', 1), genericName: '九味镇心颗粒', brandName: '九味镇心颗粒', dosageForm: '颗粒剂', spec: '6g', packageSpec: '9袋/盒', manufacturer: '成都康弘药业', unit: '盒', price: 48.0, stock: 233, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6g', category: '抗焦虑药' },
  { id: did('jiuwei_zhenxin', 2), genericName: '九味镇心颗粒', brandName: '九味镇心颗粒', dosageForm: '颗粒剂', spec: '4g', packageSpec: '12袋/盒', manufacturer: '成都康弘药业', unit: '盒', price: 58.0, stock: 341, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4g', category: '抗焦虑药' },

  // ===== 抗生素（扩充） =====
  // 青霉素钠（青霉素钠）
  { id: did('penicillin_g', 1), genericName: '青霉素钠', brandName: '青霉素钠', dosageForm: '注射剂', spec: '80万IU', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 2.5, stock: 420, defaultUsage: '静脉滴注', defaultFrequency: '每6小时1次', defaultDosage: '80万IU', category: '抗生素' },
  { id: did('penicillin_g', 2), genericName: '青霉素钠', brandName: '青霉素钠', dosageForm: '注射剂', spec: '160万IU', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 4.2, stock: 464, defaultUsage: '静脉滴注', defaultFrequency: '每6小时1次', defaultDosage: '160万IU', category: '抗生素' },
  { id: did('penicillin_g', 3), genericName: '青霉素钠', brandName: '青霉素钠', dosageForm: '注射剂', spec: '400万IU', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 9.8, stock: 108, defaultUsage: '静脉滴注', defaultFrequency: '每6小时1次', defaultDosage: '400万IU', category: '抗生素' },
  // 哌拉西林他唑巴坦（哌拉西林钠他唑巴坦钠 / 特治星）
  { id: did('pip_tazo', 1), genericName: '哌拉西林他唑巴坦', brandName: '特治星', dosageForm: '注射剂', spec: '4.5g', packageSpec: '1支/瓶', manufacturer: '惠氏制药', unit: '盒', price: 168.0, stock: 189, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '4.5g', category: '抗生素' },
  { id: did('pip_tazo', 2), genericName: '哌拉西林他唑巴坦', brandName: '哌拉西林钠他唑巴坦钠', dosageForm: '注射剂', spec: '4.5g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 58.0, stock: 142, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '4.5g', category: '抗生素' },
  { id: did('pip_tazo', 3), genericName: '哌拉西林他唑巴坦', brandName: '哌拉西林钠他唑巴坦钠', dosageForm: '注射剂', spec: '2.25g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 38.0, stock: 275, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '2.25g', category: '抗生素' },
  // 美洛西林（美洛西林钠）
  { id: did('mezlocillin', 1), genericName: '美洛西林', brandName: '美洛西林钠', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 38.0, stock: 211, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '2g', category: '抗生素' },
  { id: did('mezlocillin', 2), genericName: '美洛西林', brandName: '美洛西林钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '苏州二叶制药', unit: '盒', price: 22.0, stock: 333, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },
  // 阿洛西林（阿洛西林钠）
  { id: did('azlocillin', 1), genericName: '阿洛西林', brandName: '阿洛西林钠', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '山东鲁抗医药', unit: '盒', price: 42.0, stock: 493, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '2g', category: '抗生素' },
  { id: did('azlocillin', 2), genericName: '阿洛西林', brandName: '阿洛西林钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 25.0, stock: 471, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },
  // 呋布西林（呋布西林钠）
  { id: did('furbenicillin', 1), genericName: '呋布西林', brandName: '呋布西林钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '山东鲁抗医药', unit: '盒', price: 28.0, stock: 375, defaultUsage: '静脉滴注', defaultFrequency: '每日4次', defaultDosage: '1g', category: '抗生素' },
  { id: did('furbenicillin', 2), genericName: '呋布西林', brandName: '呋布西林钠', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '苏州二叶制药', unit: '盒', price: 18.0, stock: 300, defaultUsage: '静脉滴注', defaultFrequency: '每日4次', defaultDosage: '0.5g', category: '抗生素' },
  // 头孢唑林（头孢唑林钠）
  { id: did('cefazolin', 1), genericName: '头孢唑林', brandName: '头孢唑林钠', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 8.0, stock: 167, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('cefazolin', 2), genericName: '头孢唑林', brandName: '头孢唑林钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 15.0, stock: 161, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  { id: did('cefazolin', 3), genericName: '头孢唑林', brandName: '头孢唑林钠', dosageForm: '注射剂', spec: '1.5g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 20.0, stock: 222, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1.5g', category: '抗生素' },
  // 头孢羟氨苄（头孢羟氨苄 / 欧意）
  { id: did('cefadroxil', 1), genericName: '头孢羟氨苄', brandName: '欧意', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '石药集团欧意药业', unit: '盒', price: 32.0, stock: 139, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('cefadroxil', 2), genericName: '头孢羟氨苄', brandName: '头孢羟氨苄', dosageForm: '片剂', spec: '0.5g', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 22.0, stock: 323, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  // 头孢呋辛（达力新）
  { id: did('cefuroxime_abx', 1), genericName: '头孢呋辛', brandName: '达力新', dosageForm: '胶囊', spec: '0.25g', packageSpec: '12粒/盒', manufacturer: '深圳致君制药', unit: '盒', price: 32.0, stock: 223, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  // 头孢克洛（头孢克洛 / 希刻劳）
  { id: did('cefaclor', 1), genericName: '头孢克洛', brandName: '希刻劳', dosageForm: '胶囊', spec: '0.25g', packageSpec: '12粒/盒', manufacturer: '礼来苏州制药', unit: '盒', price: 58.0, stock: 192, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('cefaclor', 2), genericName: '头孢克洛', brandName: '头孢克洛', dosageForm: '干混悬剂', spec: '0.125g', packageSpec: '6袋/盒', manufacturer: '深圳致君制药', unit: '盒', price: 26.0, stock: 106, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.125g', category: '抗生素' },
  // 头孢丙烯（头孢丙烯）
  { id: did('cefprozil', 1), genericName: '头孢丙烯', brandName: '头孢丙烯', dosageForm: '片剂', spec: '0.25g', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 42.0, stock: 159, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('cefprozil', 2), genericName: '头孢丙烯', brandName: '头孢丙烯', dosageForm: '干混悬剂', spec: '0.125g', packageSpec: '6袋/盒', manufacturer: '深圳致君制药', unit: '盒', price: 32.0, stock: 177, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.125g', category: '抗生素' },
  // 头孢替安（盐酸头孢替安）
  { id: did('cefotiam', 1), genericName: '头孢替安', brandName: '盐酸头孢替安', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 45.0, stock: 374, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1g', category: '抗生素' },
  { id: did('cefotiam', 2), genericName: '头孢替安', brandName: '盐酸头孢替安', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 28.0, stock: 231, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  // 头孢噻肟（头孢噻肟钠）
  { id: did('cefotaxime', 1), genericName: '头孢噻肟', brandName: '头孢噻肟钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 18.0, stock: 187, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  { id: did('cefotaxime', 2), genericName: '头孢噻肟', brandName: '头孢噻肟钠', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '山东鲁抗医药', unit: '盒', price: 30.0, stock: 400, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '2g', category: '抗生素' },
  // 头孢曲松（头孢曲松钠）
  { id: did('ceftriaxone_abx', 1), genericName: '头孢曲松', brandName: '头孢曲松钠', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 26.0, stock: 183, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '2g', category: '抗生素' },
  // 头孢他啶（复达欣 / 头孢他啶）
  { id: did('ceftazidime_abx', 1), genericName: '头孢他啶', brandName: '复达欣', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '葛兰素史克', unit: '盒', price: 68.0, stock: 136, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  { id: did('ceftazidime_abx', 2), genericName: '头孢他啶', brandName: '头孢他啶', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '齐鲁制药', unit: '盒', price: 22.0, stock: 256, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  // 头孢哌酮舒巴坦（头孢哌酮钠舒巴坦钠）
  { id: did('cefoperazone_sul', 1), genericName: '头孢哌酮舒巴坦', brandName: '头孢哌酮钠舒巴坦钠', dosageForm: '注射剂', spec: '3g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 48.0, stock: 302, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '3g', category: '抗生素' },
  // 头孢地尼（头孢地尼）
  { id: did('cefdinir', 1), genericName: '头孢地尼', brandName: '头孢地尼', dosageForm: '胶囊', spec: '0.1g', packageSpec: '12粒/盒', manufacturer: '天津医药集团', unit: '盒', price: 68.0, stock: 335, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('cefdinir', 2), genericName: '头孢地尼', brandName: '头孢地尼', dosageForm: '分散片', spec: '50mg', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 48.0, stock: 406, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '抗生素' },
  // 头孢泊肟酯（头孢泊肟酯）
  { id: did('cefpodoxime', 1), genericName: '头孢泊肟酯', brandName: '头孢泊肟酯', dosageForm: '片剂', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 58.0, stock: 385, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('cefpodoxime', 2), genericName: '头孢泊肟酯', brandName: '头孢泊肟酯', dosageForm: '干混悬剂', spec: '50mg', packageSpec: '6袋/盒', manufacturer: '珠海联邦制药', unit: '盒', price: 42.0, stock: 446, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗生素' },
  // 头孢吡肟（盐酸头孢吡肟 / 马斯平）
  { id: did('cefepime_abx', 1), genericName: '头孢吡肟', brandName: '马斯平', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '中美上海施贵宝', unit: '盒', price: 108.0, stock: 198, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '1g', category: '抗生素' },
  { id: did('cefepime_abx', 2), genericName: '头孢吡肟', brandName: '盐酸头孢吡肟', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 42.0, stock: 196, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '2g', category: '抗生素' },
  // 头孢匹罗（硫酸头孢匹罗）
  { id: did('cefpirome', 1), genericName: '头孢匹罗', brandName: '硫酸头孢匹罗', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 68.0, stock: 165, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '1g', category: '抗生素' },
  { id: did('cefpirome', 2), genericName: '头孢匹罗', brandName: '硫酸头孢匹罗', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 45.0, stock: 305, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.5g', category: '抗生素' },
  // 亚胺培南西司他丁（注射用亚胺培南西司他丁钠 / 泰能）
  { id: did('imipenem', 1), genericName: '亚胺培南西司他丁', brandName: '泰能', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '默沙东', unit: '盒', price: 188.0, stock: 392, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('imipenem', 2), genericName: '亚胺培南西司他丁', brandName: '注射用亚胺培南西司他丁钠', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 128.0, stock: 412, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  // 美罗培南（美平 / 美罗培南）
  { id: did('meropenem', 1), genericName: '美罗培南', brandName: '美平', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '住友制药', unit: '盒', price: 168.0, stock: 423, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('meropenem', 2), genericName: '美罗培南', brandName: '美罗培南', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 78.0, stock: 410, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('meropenem', 3), genericName: '美罗培南', brandName: '美罗培南', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '齐鲁制药', unit: '盒', price: 148.0, stock: 399, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  // 厄他培南（怡万之）
  { id: did('ertapenem', 1), genericName: '厄他培南', brandName: '怡万之', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '默沙东', unit: '盒', price: 398.0, stock: 242, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '抗生素' },
  // 比阿培南（比阿培南）
  { id: did('biapenem', 1), genericName: '比阿培南', brandName: '比阿培南', dosageForm: '注射剂', spec: '0.3g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 168.0, stock: 311, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.3g', category: '抗生素' },
  // 诺氟沙星（诺氟沙星）
  { id: did('norfloxacin_abx', 1), genericName: '诺氟沙星', brandName: '诺氟沙星', dosageForm: '胶囊', spec: '0.1g', packageSpec: '24粒/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 12.0, stock: 227, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('norfloxacin_abx', 2), genericName: '诺氟沙星', brandName: '诺氟沙星', dosageForm: '胶囊', spec: '0.1g', packageSpec: '12粒/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 8.0, stock: 128, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  // 加替沙星（加替沙星）
  { id: did('gatifloxacin', 1), genericName: '加替沙星', brandName: '加替沙星', dosageForm: '片剂', spec: '0.2g', packageSpec: '12片/盒', manufacturer: '南京优科制药', unit: '盒', price: 58.0, stock: 134, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('gatifloxacin', 2), genericName: '加替沙星', brandName: '加替沙星', dosageForm: '注射液', spec: '0.2g/100ml', packageSpec: '1袋/袋', manufacturer: '扬子江药业', unit: '盒', price: 48.0, stock: 117, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g/100ml', category: '抗生素' },
  // 帕珠沙星（甲磺酸帕珠沙星）
  { id: did('pazufloxacin', 1), genericName: '帕珠沙星', brandName: '甲磺酸帕珠沙星', dosageForm: '注射液', spec: '0.3g/100ml', packageSpec: '1袋/袋', manufacturer: '南京优科制药', unit: '盒', price: 38.0, stock: 311, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g/100ml', category: '抗生素' },
  { id: did('pazufloxacin', 2), genericName: '帕珠沙星', brandName: '甲磺酸帕珠沙星', dosageForm: '注射液', spec: '0.5g/100ml', packageSpec: '1袋/袋', manufacturer: '扬子江药业', unit: '盒', price: 58.0, stock: 199, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g/100ml', category: '抗生素' },
  // 乙酰螺旋霉素（乙酰螺旋霉素）
  { id: did('acetylspiramycin', 1), genericName: '乙酰螺旋霉素', brandName: '乙酰螺旋霉素', dosageForm: '片剂', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 12.0, stock: 305, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('acetylspiramycin', 2), genericName: '乙酰螺旋霉素', brandName: '乙酰螺旋霉素', dosageForm: '片剂', spec: '0.2g', packageSpec: '12片/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 466, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.2g', category: '抗生素' },
  // 万古霉素（盐酸万古霉素 / 稳可信）
  { id: did('vancomycin_abx', 1), genericName: '万古霉素', brandName: '稳可信', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '礼来苏州制药', unit: '盒', price: 188.0, stock: 242, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('vancomycin_abx', 2), genericName: '万古霉素', brandName: '盐酸万古霉素', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 98.0, stock: 406, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.5g', category: '抗生素' },
  // 去甲万古霉素（盐酸去甲万古霉素）
  { id: did('norvancomycin', 1), genericName: '去甲万古霉素', brandName: '盐酸去甲万古霉素', dosageForm: '注射剂', spec: '0.4g', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 88.0, stock: 346, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.4g', category: '抗生素' },
  { id: did('norvancomycin', 2), genericName: '去甲万古霉素', brandName: '盐酸去甲万古霉素', dosageForm: '注射剂', spec: '0.8g', packageSpec: '1支/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 158.0, stock: 318, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.8g', category: '抗生素' },
  // 替考拉宁（他格适 / 替考拉宁）
  { id: did('teicoplanin', 1), genericName: '替考拉宁', brandName: '他格适', dosageForm: '注射剂', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 388.0, stock: 303, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('teicoplanin', 2), genericName: '替考拉宁', brandName: '替考拉宁', dosageForm: '注射剂', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 268.0, stock: 219, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  // 利奈唑胺（利奈唑胺葡萄糖注射液 / 斯沃）
  { id: did('linezolid', 1), genericName: '利奈唑胺', brandName: '斯沃', dosageForm: '片剂', spec: '0.6g', packageSpec: '10片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 588.0, stock: 348, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.6g', category: '抗生素' },
  { id: did('linezolid', 2), genericName: '利奈唑胺', brandName: '利奈唑胺葡萄糖注射液', dosageForm: '注射剂', spec: '0.6g/300ml', packageSpec: '1袋/袋', manufacturer: '江苏豪森药业', unit: '盒', price: 268.0, stock: 123, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.6g/300ml', category: '抗生素' },
  // 夫西地酸（夫西地酸乳膏 / 注射用夫西地酸钠）
  { id: did('fusidic_acid', 1), genericName: '夫西地酸', brandName: '夫西地酸乳膏', dosageForm: '乳膏', spec: '2%', packageSpec: '15g/支', manufacturer: '澳美制药', unit: '盒', price: 28.0, stock: 182, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '2%', category: '抗生素' },
  { id: did('fusidic_acid', 2), genericName: '夫西地酸', brandName: '注射用夫西地酸钠', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 48.0, stock: 264, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  // 克林霉素（克林霉素磷酸酯凝胶 / 盐酸克林霉素）
  { id: did('clindamycin_abx', 1), genericName: '克林霉素', brandName: '盐酸克林霉素', dosageForm: '胶囊', spec: '0.3g', packageSpec: '12粒/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 22.0, stock: 455, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '抗生素' },
  { id: did('clindamycin_abx', 2), genericName: '克林霉素', brandName: '克林霉素磷酸酯凝胶', dosageForm: '凝胶', spec: '1%', packageSpec: '10g/支', manufacturer: '珠海联邦制药', unit: '盒', price: 18.0, stock: 383, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1%', category: '抗生素' },
  // 林可霉素（盐酸林可霉素）
  { id: did('lincomycin', 1), genericName: '林可霉素', brandName: '盐酸林可霉素', dosageForm: '注射液', spec: '0.6g/2ml', packageSpec: '5支/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 329, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.6g/2ml', category: '抗生素' },
  { id: did('lincomycin', 2), genericName: '林可霉素', brandName: '盐酸林可霉素', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 15.0, stock: 275, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  // 甲硝唑（甲硝唑 / 甲硝唑氯化钠注射液）
  { id: did('metronidazole_abx', 1), genericName: '甲硝唑', brandName: '甲硝唑', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 8.0, stock: 491, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('metronidazole_abx', 2), genericName: '甲硝唑', brandName: '甲硝唑氯化钠注射液', dosageForm: '注射剂', spec: '0.5g/100ml', packageSpec: '1瓶/瓶', manufacturer: '山东鲁抗医药', unit: '盒', price: 6.0, stock: 114, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g/100ml', category: '抗生素' },
  // 奥硝唑（奥硝唑 / 奥硝唑氯化钠注射液）
  { id: did('ornidazole_abx', 1), genericName: '奥硝唑', brandName: '奥硝唑', dosageForm: '片剂', spec: '0.5g', packageSpec: '12片/盒', manufacturer: '南京圣和药业', unit: '盒', price: 42.0, stock: 114, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('ornidazole_abx', 2), genericName: '奥硝唑', brandName: '奥硝唑氯化钠注射液', dosageForm: '注射剂', spec: '0.5g/100ml', packageSpec: '1瓶/瓶', manufacturer: '南京圣和药业', unit: '盒', price: 28.0, stock: 485, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g/100ml', category: '抗生素' },
  // 复方磺胺甲噁唑（复方磺胺甲噁唑）
  { id: did('smz_tmp', 1), genericName: '复方磺胺甲噁唑', brandName: '复方磺胺甲噁唑', dosageForm: '片剂', spec: '0.4g/80mg', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 327, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g/80mg', category: '抗生素' },
  { id: did('smz_tmp', 2), genericName: '复方磺胺甲噁唑', brandName: '复方磺胺甲噁唑', dosageForm: '片剂', spec: '0.4g/80mg', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 5.0, stock: 242, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g/80mg', category: '抗生素' },
  // 米诺环素（盐酸米诺环素 / 美满霉素）
  { id: did('minocycline', 1), genericName: '米诺环素', brandName: '美满霉素', dosageForm: '胶囊', spec: '50mg', packageSpec: '20粒/盒', manufacturer: '惠氏制药', unit: '盒', price: 42.0, stock: 239, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗生素' },
  { id: did('minocycline', 2), genericName: '米诺环素', brandName: '盐酸米诺环素', dosageForm: '胶囊', spec: '0.1g', packageSpec: '12粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 38.0, stock: 373, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  // 多西环素（盐酸多西环素）
  { id: did('doxycycline', 1), genericName: '多西环素', brandName: '盐酸多西环素', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 25.0, stock: 128, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('doxycycline', 2), genericName: '多西环素', brandName: '盐酸多西环素', dosageForm: '肠溶胶囊', spec: '0.1g', packageSpec: '12粒/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 32.0, stock: 241, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  // 氯霉素（氯霉素）
  { id: did('chloramphenicol', 1), genericName: '氯霉素', brandName: '氯霉素', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 199, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('chloramphenicol', 2), genericName: '氯霉素', brandName: '氯霉素', dosageForm: '注射液', spec: '0.25g/2ml', packageSpec: '10支/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 12.0, stock: 325, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.25g/2ml', category: '抗生素' },
  // 磷霉素（注射用磷霉素钠 / 磷霉素氨丁三醇散）
  { id: did('fosfomycin', 1), genericName: '磷霉素', brandName: '磷霉素氨丁三醇散', dosageForm: '散剂', spec: '3g', packageSpec: '1袋/盒', manufacturer: '江苏正大天晴', unit: '盒', price: 42.0, stock: 402, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '3g', category: '抗生素' },
  { id: did('fosfomycin', 2), genericName: '磷霉素', brandName: '注射用磷霉素钠', dosageForm: '注射剂', spec: '2g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 22.0, stock: 194, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2g', category: '抗生素' },
  // 氨曲南（注射用氨曲南）
  { id: did('aztreonam', 1), genericName: '氨曲南', brandName: '注射用氨曲南', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 42.0, stock: 340, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('aztreonam', 2), genericName: '氨曲南', brandName: '注射用氨曲南', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 68.0, stock: 217, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '1g', category: '抗生素' },
  // 异烟肼（异烟肼）
  { id: did('isoniazid', 1), genericName: '异烟肼', brandName: '异烟肼', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '沈阳红旗制药', unit: '盒', price: 12.0, stock: 237, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('isoniazid', 2), genericName: '异烟肼', brandName: '异烟肼', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '10支/盒', manufacturer: '沈阳红旗制药', unit: '盒', price: 8.0, stock: 144, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g/2ml', category: '抗生素' },
  // 利福平（利福平）
  { id: did('rifampicin', 1), genericName: '利福平', brandName: '利福平', dosageForm: '胶囊', spec: '0.15g', packageSpec: '100粒/瓶', manufacturer: '沈阳红旗制药', unit: '盒', price: 28.0, stock: 349, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.15g', category: '抗生素' },
  { id: did('rifampicin', 2), genericName: '利福平', brandName: '利福平', dosageForm: '注射液', spec: '0.3g/5ml', packageSpec: '1支/盒', manufacturer: '沈阳红旗制药', unit: '盒', price: 38.0, stock: 251, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.3g/5ml', category: '抗生素' },
  // 乙胺丁醇（盐酸乙胺丁醇）
  { id: did('ethambutol', 1), genericName: '乙胺丁醇', brandName: '盐酸乙胺丁醇', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '沈阳红旗制药', unit: '盒', price: 22.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('ethambutol', 2), genericName: '乙胺丁醇', brandName: '盐酸乙胺丁醇', dosageForm: '片剂', spec: '0.4g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 32.0, stock: 133, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4g', category: '抗生素' },
  // 吡嗪酰胺（吡嗪酰胺）
  { id: did('pyrazinamide', 1), genericName: '吡嗪酰胺', brandName: '吡嗪酰胺', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '沈阳红旗制药', unit: '盒', price: 26.0, stock: 484, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('pyrazinamide', 2), genericName: '吡嗪酰胺', brandName: '吡嗪酰胺', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 42.0, stock: 211, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  // 链霉素（硫酸链霉素）
  { id: did('streptomycin', 1), genericName: '链霉素', brandName: '硫酸链霉素', dosageForm: '注射剂', spec: '0.75g', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 8.0, stock: 130, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '0.75g', category: '抗生素' },
  { id: did('streptomycin', 2), genericName: '链霉素', brandName: '硫酸链霉素', dosageForm: '注射剂', spec: '1g', packageSpec: '1支/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 10.0, stock: 106, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '1g', category: '抗生素' },
  // 对氨基水杨酸（对氨基水杨酸钠）
  { id: did('pas', 1), genericName: '对氨基水杨酸', brandName: '对氨基水杨酸钠', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/瓶', manufacturer: '沈阳红旗制药', unit: '盒', price: 28.0, stock: 229, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '抗生素' },
  // 利福喷丁（利福喷丁）
  { id: did('rifapentine', 1), genericName: '利福喷丁', brandName: '利福喷丁', dosageForm: '胶囊', spec: '0.15g', packageSpec: '10粒/盒', manufacturer: '沈阳红旗制药', unit: '盒', price: 68.0, stock: 463, defaultUsage: '口服', defaultFrequency: '每周2次', defaultDosage: '0.15g', category: '抗生素' },
  { id: did('rifapentine', 2), genericName: '利福喷丁', brandName: '利福喷丁', dosageForm: '胶囊', spec: '0.3g', packageSpec: '10粒/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 118.0, stock: 159, defaultUsage: '口服', defaultFrequency: '每周2次', defaultDosage: '0.3g', category: '抗生素' },
  // 氟康唑（大扶康 / 氟康唑氯化钠注射液）
  { id: did('fluconazole', 1), genericName: '氟康唑', brandName: '大扶康', dosageForm: '胶囊', spec: '50mg', packageSpec: '7粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 68.0, stock: 144, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗生素' },
  { id: did('fluconazole', 2), genericName: '氟康唑', brandName: '氟康唑氯化钠注射液', dosageForm: '注射剂', spec: '0.2g/100ml', packageSpec: '1瓶/瓶', manufacturer: '扬子江药业', unit: '盒', price: 28.0, stock: 135, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g/100ml', category: '抗生素' },
  // 伊曲康唑（伊曲康唑 / 斯皮仁诺）
  { id: did('itraconazole', 1), genericName: '伊曲康唑', brandName: '斯皮仁诺', dosageForm: '胶囊', spec: '0.1g', packageSpec: '4粒/盒', manufacturer: '西安杨森', unit: '盒', price: 128.0, stock: 203, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('itraconazole', 2), genericName: '伊曲康唑', brandName: '伊曲康唑', dosageForm: '口服液', spec: '10mg/ml', packageSpec: '150ml/瓶', manufacturer: '西安杨森', unit: '盒', price: 188.0, stock: 454, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg/ml', category: '抗生素' },
  // 伏立康唑（威凡 / 注射用伏立康唑）
  { id: did('voriconazole', 1), genericName: '伏立康唑', brandName: '威凡', dosageForm: '片剂', spec: '50mg', packageSpec: '10片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 398.0, stock: 173, defaultUsage: '口服', defaultFrequency: '每12小时1次', defaultDosage: '50mg', category: '抗生素' },
  { id: did('voriconazole', 2), genericName: '伏立康唑', brandName: '注射用伏立康唑', dosageForm: '注射剂', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '晋城海斯药业', unit: '盒', price: 168.0, stock: 454, defaultUsage: '口服', defaultFrequency: '每12小时1次', defaultDosage: '0.2g', category: '抗生素' },
  // 卡泊芬净（科赛斯）
  { id: did('caspofungin', 1), genericName: '卡泊芬净', brandName: '科赛斯', dosageForm: '注射剂', spec: '50mg', packageSpec: '1支/瓶', manufacturer: '默沙东', unit: '盒', price: 1180.0, stock: 275, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗生素' },
  { id: did('caspofungin', 2), genericName: '卡泊芬净', brandName: '科赛斯', dosageForm: '注射剂', spec: '70mg', packageSpec: '1支/瓶', manufacturer: '默沙东', unit: '盒', price: 1480.0, stock: 182, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '70mg', category: '抗生素' },
  // 米卡芬净（米卡芬净钠）
  { id: did('micafungin', 1), genericName: '米卡芬净', brandName: '米卡芬净钠', dosageForm: '注射剂', spec: '50mg', packageSpec: '1支/瓶', manufacturer: '安斯泰来制药', unit: '盒', price: 588.0, stock: 404, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗生素' },
  // 两性霉素B（注射用两性霉素B / 注射用两性霉素B脂质体）
  { id: did('amphotericin_b', 1), genericName: '两性霉素B', brandName: '注射用两性霉素B', dosageForm: '注射剂', spec: '25mg', packageSpec: '1支/瓶', manufacturer: '华北制药', unit: '盒', price: 68.0, stock: 183, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '抗生素' },
  { id: did('amphotericin_b', 2), genericName: '两性霉素B', brandName: '注射用两性霉素B脂质体', dosageForm: '注射剂', spec: '50mg', packageSpec: '1支/瓶', manufacturer: '上海上药新亚', unit: '盒', price: 498.0, stock: 151, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '抗生素' },
  // 特比萘芬（兰美抒 / 特比萘芬）
  { id: did('terbinafine', 1), genericName: '特比萘芬', brandName: '兰美抒', dosageForm: '片剂', spec: '0.25g', packageSpec: '7片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 68.0, stock: 117, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('terbinafine', 2), genericName: '特比萘芬', brandName: '特比萘芬', dosageForm: '片剂', spec: '0.125g', packageSpec: '14片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 38.0, stock: 340, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.125g', category: '抗生素' },
  // 氟胞嘧啶（氟胞嘧啶）
  { id: did('flucytosine', 1), genericName: '氟胞嘧啶', brandName: '氟胞嘧啶', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 128.0, stock: 458, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.5g', category: '抗生素' },
  { id: did('flucytosine', 2), genericName: '氟胞嘧啶', brandName: '氟胞嘧啶', dosageForm: '注射液', spec: '2.5g/250ml', packageSpec: '1瓶/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 188.0, stock: 340, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '2.5g/250ml', category: '抗生素' },
  // 阿昔洛韦（注射用阿昔洛韦 / 阿昔洛韦）
  { id: did('aciclovir_antiviral', 1), genericName: '阿昔洛韦', brandName: '阿昔洛韦', dosageForm: '片剂', spec: '0.2g', packageSpec: '24片/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 354, defaultUsage: '口服', defaultFrequency: '每日5次', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('aciclovir_antiviral', 2), genericName: '阿昔洛韦', brandName: '注射用阿昔洛韦', dosageForm: '注射剂', spec: '0.25g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 12.0, stock: 489, defaultUsage: '口服', defaultFrequency: '每日5次', defaultDosage: '0.25g', category: '抗生素' },
  // 更昔洛韦（更昔洛韦 / 注射用更昔洛韦）
  { id: did('ganciclovir', 1), genericName: '更昔洛韦', brandName: '更昔洛韦', dosageForm: '胶囊', spec: '0.25g', packageSpec: '36粒/盒', manufacturer: '宜昌东阳光药业', unit: '盒', price: 132.0, stock: 124, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('ganciclovir', 2), genericName: '更昔洛韦', brandName: '注射用更昔洛韦', dosageForm: '注射剂', spec: '0.25g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 42.0, stock: 391, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素' },
  // 伐昔洛韦（盐酸伐昔洛韦）
  { id: did('valaciclovir', 1), genericName: '伐昔洛韦', brandName: '盐酸伐昔洛韦', dosageForm: '片剂', spec: '0.3g', packageSpec: '6片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 42.0, stock: 222, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '抗生素' },
  { id: did('valaciclovir', 2), genericName: '伐昔洛韦', brandName: '盐酸伐昔洛韦', dosageForm: '分散片', spec: '0.3g', packageSpec: '12片/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 38.0, stock: 346, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '抗生素' },
  // 泛昔洛韦（泛昔洛韦）
  { id: did('famciclovir', 1), genericName: '泛昔洛韦', brandName: '泛昔洛韦', dosageForm: '片剂', spec: '0.125g', packageSpec: '12片/盒', manufacturer: '山东罗欣药业', unit: '盒', price: 68.0, stock: 163, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.125g', category: '抗生素' },
  { id: did('famciclovir', 2), genericName: '泛昔洛韦', brandName: '泛昔洛韦', dosageForm: '片剂', spec: '0.25g', packageSpec: '6片/盒', manufacturer: '扬子江药业', unit: '盒', price: 58.0, stock: 347, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '抗生素' },
  // 阿糖腺苷（注射用阿糖腺苷）
  { id: did('vidarabine', 1), genericName: '阿糖腺苷', brandName: '注射用阿糖腺苷', dosageForm: '注射剂', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 28.0, stock: 242, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  // 利巴韦林（利巴韦林）
  { id: did('ribavirin', 1), genericName: '利巴韦林', brandName: '利巴韦林', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 376, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('ribavirin', 2), genericName: '利巴韦林', brandName: '利巴韦林', dosageForm: '注射液', spec: '0.1g/1ml', packageSpec: '10支/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 12.0, stock: 362, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g/1ml', category: '抗生素' },
  // 奥司他韦（磷酸奥司他韦 / 达菲）
  { id: did('oseltamivir', 1), genericName: '奥司他韦', brandName: '达菲', dosageForm: '胶囊', spec: '75mg', packageSpec: '10粒/盒', manufacturer: '上海罗氏制药', unit: '盒', price: 168.0, stock: 436, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '75mg', category: '抗生素' },
  { id: did('oseltamivir', 2), genericName: '奥司他韦', brandName: '磷酸奥司他韦', dosageForm: '胶囊', spec: '75mg', packageSpec: '10粒/盒', manufacturer: '宜昌东阳光药业', unit: '盒', price: 58.0, stock: 401, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '75mg', category: '抗生素' },
  { id: did('oseltamivir', 3), genericName: '奥司他韦', brandName: '磷酸奥司他韦', dosageForm: '颗粒', spec: '15mg', packageSpec: '10袋/盒', manufacturer: '宜昌东阳光药业', unit: '盒', price: 42.0, stock: 164, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '15mg', category: '抗生素' },
  // 扎那米韦（扎那米韦吸入粉雾剂）
  { id: did('zanamivir', 1), genericName: '扎那米韦', brandName: '扎那米韦吸入粉雾剂', dosageForm: '吸入粉雾剂', spec: '5mg', packageSpec: '4泡/盒', manufacturer: '葛兰素史克', unit: '盒', price: 168.0, stock: 192, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '抗生素' },
  // 金刚烷胺（盐酸金刚烷胺）
  { id: did('amantadine_antiviral', 1), genericName: '金刚烷胺', brandName: '盐酸金刚烷胺', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('amantadine_antiviral', 2), genericName: '金刚烷胺', brandName: '盐酸金刚烷胺', dosageForm: '胶囊', spec: '0.1g', packageSpec: '24粒/盒', manufacturer: '山东鲁抗医药', unit: '盒', price: 22.0, stock: 160, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  // 拉米夫定（拉米夫定 / 贺普丁）
  { id: did('lamivudine', 1), genericName: '拉米夫定', brandName: '贺普丁', dosageForm: '片剂', spec: '0.1g', packageSpec: '14片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 98.0, stock: 434, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('lamivudine', 2), genericName: '拉米夫定', brandName: '拉米夫定', dosageForm: '片剂', spec: '0.1g', packageSpec: '28片/盒', manufacturer: '湖南千金湘江药业', unit: '盒', price: 58.0, stock: 475, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '抗生素' },
  // 阿德福韦酯（贺维力 / 阿德福韦酯）
  { id: did('adefovir', 1), genericName: '阿德福韦酯', brandName: '贺维力', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 158.0, stock: 235, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗生素' },
  { id: did('adefovir', 2), genericName: '阿德福韦酯', brandName: '阿德福韦酯', dosageForm: '胶囊', spec: '10mg', packageSpec: '30粒/盒', manufacturer: '湖南千金湘江药业', unit: '盒', price: 68.0, stock: 321, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗生素' },
  // 恩替卡韦（博路定 / 恩替卡韦）
  { id: did('entecavir', 1), genericName: '恩替卡韦', brandName: '博路定', dosageForm: '片剂', spec: '0.5mg', packageSpec: '7片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 128.0, stock: 357, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '抗生素' },
  { id: did('entecavir', 2), genericName: '恩替卡韦', brandName: '恩替卡韦', dosageForm: '分散片', spec: '0.5mg', packageSpec: '28片/盒', manufacturer: '苏州东瑞制药', unit: '盒', price: 68.0, stock: 133, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '抗生素' },
  // 替诺福韦（富马酸替诺福韦二吡呋酯）
  { id: did('tenofovir', 1), genericName: '替诺福韦', brandName: '富马酸替诺福韦二吡呋酯', dosageForm: '片剂', spec: '0.3g', packageSpec: '30片/瓶', manufacturer: '葛兰素史克', unit: '盒', price: 158.0, stock: 172, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.3g', category: '抗生素' },
  { id: did('tenofovir', 2), genericName: '替诺福韦', brandName: '富马酸替诺福韦二吡呋酯', dosageForm: '片剂', spec: '0.3g', packageSpec: '28片/盒', manufacturer: '成都倍特药业', unit: '盒', price: 48.0, stock: 249, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.3g', category: '抗生素' },
  // 齐多夫定（齐多夫定）
  { id: did('zidovudine', 1), genericName: '齐多夫定', brandName: '齐多夫定', dosageForm: '胶囊', spec: '0.1g', packageSpec: '60粒/瓶', manufacturer: '东北制药', unit: '盒', price: 128.0, stock: 173, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('zidovudine', 2), genericName: '齐多夫定', brandName: '齐多夫定', dosageForm: '片剂', spec: '0.3g', packageSpec: '60片/瓶', manufacturer: '上海迪赛诺生物', unit: '盒', price: 168.0, stock: 380, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '抗生素' },
  // 拉替拉韦（拉替拉韦钾）
  { id: did('raltegravir', 1), genericName: '拉替拉韦', brandName: '拉替拉韦钾', dosageForm: '片剂', spec: '0.4g', packageSpec: '60片/瓶', manufacturer: '默沙东', unit: '盒', price: 980.0, stock: 272, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗生素' },

  // ===== 心血管（扩充） =====
  // 左旋氨氯地平（施慧达 / 苯磺酸左氨氯地平）
  { id: did('levamlodipine', 1), genericName: '左旋氨氯地平', brandName: '施慧达', dosageForm: '片剂', spec: '2.5mg', packageSpec: '14片/盒', manufacturer: '施慧达药业', unit: '盒', price: 38.0, stock: 301, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  { id: did('levamlodipine', 2), genericName: '左旋氨氯地平', brandName: '苯磺酸左氨氯地平', dosageForm: '片剂', spec: '2.5mg', packageSpec: '20片/盒', manufacturer: '浙江昂利康制药', unit: '盒', price: 22.0, stock: 161, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  // 维拉帕米（盐酸维拉帕米）
  { id: did('verapamil', 1), genericName: '维拉帕米', brandName: '盐酸维拉帕米', dosageForm: '片剂', spec: '40mg', packageSpec: '30片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 111, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '40mg', category: '心血管' },
  { id: did('verapamil', 2), genericName: '维拉帕米', brandName: '盐酸维拉帕米', dosageForm: '缓释片', spec: '0.24g', packageSpec: '30片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 221, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.24g', category: '心血管' },
  // 地尔硫卓（合心爽 / 地尔硫卓）
  { id: did('diltiazem', 1), genericName: '地尔硫卓', brandName: '合心爽', dosageForm: '片剂', spec: '30mg', packageSpec: '50片/盒', manufacturer: '天津田边制药', unit: '盒', price: 26.0, stock: 176, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '心血管' },
  { id: did('diltiazem', 2), genericName: '地尔硫卓', brandName: '地尔硫卓', dosageForm: '缓释胶囊', spec: '90mg', packageSpec: '14粒/盒', manufacturer: '上海爱的发制药', unit: '盒', price: 38.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '90mg', category: '心血管' },
  // 卡托普利（卡托普利 / 开博通）
  { id: did('captopril', 1), genericName: '卡托普利', brandName: '开博通', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '中美上海施贵宝', unit: '盒', price: 58.0, stock: 365, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '心血管' },
  { id: did('captopril', 2), genericName: '卡托普利', brandName: '卡托普利', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 18.0, stock: 439, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '心血管' },
  // 赖诺普利（赖诺普利）
  { id: did('lisinopril', 1), genericName: '赖诺普利', brandName: '赖诺普利', dosageForm: '片剂', spec: '10mg', packageSpec: '28片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 444, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('lisinopril', 2), genericName: '赖诺普利', brandName: '赖诺普利', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '江苏黄河药业', unit: '盒', price: 22.0, stock: 423, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  // 雷米普利（瑞泰 / 雷米普利）
  { id: did('ramipril', 1), genericName: '雷米普利', brandName: '瑞泰', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 48.0, stock: 289, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('ramipril', 2), genericName: '雷米普利', brandName: '雷米普利', dosageForm: '片剂', spec: '2.5mg', packageSpec: '14片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 32.0, stock: 194, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  // 福辛普利（福辛普利钠 / 蒙诺）
  { id: did('fosinopril', 1), genericName: '福辛普利', brandName: '蒙诺', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 52.0, stock: 156, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('fosinopril', 2), genericName: '福辛普利', brandName: '福辛普利钠', dosageForm: '片剂', spec: '10mg', packageSpec: '28片/盒', manufacturer: '浙江华海药业', unit: '盒', price: 38.0, stock: 196, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  // 培哚普利（培哚普利叔丁胺）
  { id: did('perindopril_cardio', 1), genericName: '培哚普利', brandName: '培哚普利叔丁胺', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '上药东英药业', unit: '盒', price: 32.0, stock: 475, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '心血管' },
  // 氯沙坦（氯沙坦钾）
  { id: did('losartan_cardio', 1), genericName: '氯沙坦', brandName: '氯沙坦钾', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '浙江华海药业', unit: '盒', price: 32.0, stock: 106, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '心血管' },
  // 坎地沙坦（坎地沙坦酯 / 必洛斯）
  { id: did('candesartan', 1), genericName: '坎地沙坦', brandName: '必洛斯', dosageForm: '片剂', spec: '8mg', packageSpec: '7片/盒', manufacturer: '天津武田药品', unit: '盒', price: 48.0, stock: 487, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '8mg', category: '心血管' },
  { id: did('candesartan', 2), genericName: '坎地沙坦', brandName: '坎地沙坦酯', dosageForm: '片剂', spec: '8mg', packageSpec: '14片/盒', manufacturer: '重庆圣华曦药业', unit: '盒', price: 32.0, stock: 126, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '8mg', category: '心血管' },
  // 奥美沙坦（奥坦 / 奥美沙坦酯）
  { id: did('olmesartan', 1), genericName: '奥美沙坦', brandName: '奥坦', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '第一三共制药', unit: '盒', price: 58.0, stock: 498, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('olmesartan', 2), genericName: '奥美沙坦', brandName: '奥美沙坦酯', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '南京正大天晴', unit: '盒', price: 28.0, stock: 224, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  // 阿利沙坦（信立坦 / 阿利沙坦酯）
  { id: did('alisartan', 1), genericName: '阿利沙坦', brandName: '信立坦', dosageForm: '片剂', spec: '0.24g', packageSpec: '7片/盒', manufacturer: '深圳信立泰药业', unit: '盒', price: 68.0, stock: 199, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.24g', category: '心血管' },
  { id: did('alisartan', 2), genericName: '阿利沙坦', brandName: '阿利沙坦酯', dosageForm: '片剂', spec: '0.24g', packageSpec: '14片/盒', manufacturer: '深圳信立泰药业', unit: '盒', price: 128.0, stock: 136, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.24g', category: '心血管' },
  // 阿替洛尔（阿替洛尔）
  { id: did('atenolol', 1), genericName: '阿替洛尔', brandName: '阿替洛尔', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 383, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '心血管' },
  { id: did('atenolol', 2), genericName: '阿替洛尔', brandName: '阿替洛尔', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '常州四药制药', unit: '盒', price: 18.0, stock: 492, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '心血管' },
  // 卡维地洛（达利全 / 金络）
  { id: did('carvedilol', 1), genericName: '卡维地洛', brandName: '金络', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('carvedilol', 2), genericName: '卡维地洛', brandName: '达利全', dosageForm: '片剂', spec: '6.25mg', packageSpec: '30片/盒', manufacturer: '罗氏制药', unit: '盒', price: 48.0, stock: 262, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6.25mg', category: '心血管' },
  // 阿罗洛尔（盐酸阿罗洛尔 / 阿尔马尔）
  { id: did('arotinolol', 1), genericName: '阿罗洛尔', brandName: '阿尔马尔', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '住友制药', unit: '盒', price: 42.0, stock: 244, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('arotinolol', 2), genericName: '阿罗洛尔', brandName: '盐酸阿罗洛尔', dosageForm: '片剂', spec: '5mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 32.0, stock: 424, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '心血管' },
  // 拉贝洛尔（盐酸拉贝洛尔）
  { id: did('labetalol', 1), genericName: '拉贝洛尔', brandName: '盐酸拉贝洛尔', dosageForm: '片剂', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '江苏迪赛诺制药', unit: '盒', price: 42.0, stock: 439, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心血管' },
  { id: did('labetalol', 2), genericName: '拉贝洛尔', brandName: '盐酸拉贝洛尔', dosageForm: '注射液', spec: '50mg/10ml', packageSpec: '5支/盒', manufacturer: '江苏迪赛诺制药', unit: '盒', price: 58.0, stock: 323, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg/10ml', category: '心血管' },
  // 氢氯噻嗪（氢氯噻嗪）
  { id: did('hctz', 1), genericName: '氢氯噻嗪', brandName: '氢氯噻嗪', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 6.0, stock: 301, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '心血管' },
  { id: did('hctz', 2), genericName: '氢氯噻嗪', brandName: '氢氯噻嗪', dosageForm: '片剂', spec: '12.5mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 5.0, stock: 128, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '12.5mg', category: '心血管' },
  // 吲达帕胺（吲达帕胺 / 纳催离）
  { id: did('indapamide', 1), genericName: '吲达帕胺', brandName: '纳催离', dosageForm: '缓释片', spec: '1.5mg', packageSpec: '30片/盒', manufacturer: '施维雅(天津)', unit: '盒', price: 38.0, stock: 440, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1.5mg', category: '心血管' },
  { id: did('indapamide', 2), genericName: '吲达帕胺', brandName: '吲达帕胺', dosageForm: '片剂', spec: '2.5mg', packageSpec: '30片/盒', manufacturer: '天津力生制药', unit: '盒', price: 18.0, stock: 386, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  // 托拉塞米（托拉塞米）
  { id: did('torasemide', 1), genericName: '托拉塞米', brandName: '托拉塞米', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '南京海辰药业', unit: '盒', price: 42.0, stock: 123, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('torasemide', 2), genericName: '托拉塞米', brandName: '托拉塞米', dosageForm: '注射液', spec: '20mg/2ml', packageSpec: '6支/盒', manufacturer: '南京海辰药业', unit: '盒', price: 68.0, stock: 271, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg/2ml', category: '心血管' },
  // 螺内酯（螺内酯）
  { id: did('spironolactone_cardio', 1), genericName: '螺内酯', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 258, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  // 氨苯蝶啶（氨苯蝶啶）
  { id: did('triamterene', 1), genericName: '氨苯蝶啶', brandName: '氨苯蝶啶', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 182, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '心血管' },
  { id: did('triamterene', 2), genericName: '氨苯蝶啶', brandName: '氨苯蝶啶', dosageForm: '片剂', spec: '50mg', packageSpec: '24片/盒', manufacturer: '常州制药厂', unit: '盒', price: 9.0, stock: 129, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '心血管' },
  // 阿米洛利（盐酸阿米洛利）
  { id: did('amiloride', 1), genericName: '阿米洛利', brandName: '盐酸阿米洛利', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '杭州民生药业', unit: '盒', price: 36.0, stock: 153, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '心血管' },
  { id: did('amiloride', 2), genericName: '阿米洛利', brandName: '盐酸阿米洛利', dosageForm: '片剂', spec: '2.5mg', packageSpec: '24片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 28.0, stock: 450, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  // 哌唑嗪（盐酸哌唑嗪）
  { id: did('prazosin', 1), genericName: '哌唑嗪', brandName: '盐酸哌唑嗪', dosageForm: '片剂', spec: '1mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 442, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1mg', category: '心血管' },
  { id: did('prazosin', 2), genericName: '哌唑嗪', brandName: '盐酸哌唑嗪', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 26.0, stock: 151, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '心血管' },
  // 特拉唑嗪（盐酸特拉唑嗪）
  { id: did('terazosin_cardio', 1), genericName: '特拉唑嗪', brandName: '盐酸特拉唑嗪', dosageForm: '胶囊', spec: '2mg', packageSpec: '14粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 22.0, stock: 175, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '2mg', category: '心血管' },
  // 可乐定（盐酸可乐定）
  { id: did('clonidine_cardio', 1), genericName: '可乐定', brandName: '盐酸可乐定', dosageForm: '片剂', spec: '0.075mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 18.0, stock: 464, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.075mg', category: '心血管' },
  { id: did('clonidine_cardio', 2), genericName: '可乐定', brandName: '盐酸可乐定', dosageForm: '注射液', spec: '0.15mg/1ml', packageSpec: '5支/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 22.0, stock: 294, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.15mg/1ml', category: '心血管' },
  // 甲基多巴（甲基多巴）
  { id: did('methyldopa', 1), genericName: '甲基多巴', brandName: '甲基多巴', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 48.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '心血管' },
  { id: did('methyldopa', 2), genericName: '甲基多巴', brandName: '甲基多巴', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 78.0, stock: 291, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '心血管' },
  // 利血平（利血平 / 复方利血平）
  { id: did('reserpine', 1), genericName: '利血平', brandName: '利血平', dosageForm: '片剂', spec: '0.25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 306, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25mg', category: '心血管' },
  { id: did('reserpine', 2), genericName: '利血平', brandName: '复方利血平', dosageForm: '片剂', spec: '复方', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 15.0, stock: 382, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '复方', category: '心血管' },
  // 硝普钠（注射用硝普钠）
  { id: did('nitroprusside', 1), genericName: '硝普钠', brandName: '注射用硝普钠', dosageForm: '注射剂', spec: '50mg', packageSpec: '1支/瓶', manufacturer: '湖南科伦制药', unit: '盒', price: 22.0, stock: 469, defaultUsage: '静脉滴注', defaultFrequency: '持续泵入', defaultDosage: '50mg', category: '心血管' },
  // 硝酸甘油（硝酸甘油）
  { id: did('nitroglycerin_cardio', 1), genericName: '硝酸甘油', brandName: '硝酸甘油', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '北京益民药业', unit: '盒', price: 28.0, stock: 228, defaultUsage: '舌下含服', defaultFrequency: '按需', defaultDosage: '5mg/1ml', category: '心血管' },
  // 硝酸异山梨酯（硝酸异山梨酯）
  { id: did('isosorbide_dinitrate', 1), genericName: '硝酸异山梨酯', brandName: '硝酸异山梨酯', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 15.0, stock: 143, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '心血管' },
  // 曲美他嗪（万爽力 / 盐酸曲美他嗪）
  { id: did('trimetazidine', 1), genericName: '曲美他嗪', brandName: '万爽力', dosageForm: '片剂', spec: '20mg', packageSpec: '30片/盒', manufacturer: '施维雅(天津)', unit: '盒', price: 58.0, stock: 471, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '心血管' },
  { id: did('trimetazidine', 2), genericName: '曲美他嗪', brandName: '盐酸曲美他嗪', dosageForm: '缓释片', spec: '35mg', packageSpec: '14片/盒', manufacturer: '鲁南贝特制药', unit: '盒', price: 42.0, stock: 381, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '35mg', category: '心血管' },
  // 尼可地尔（喜格迈 / 尼可地尔）
  { id: did('nicorandil', 1), genericName: '尼可地尔', brandName: '喜格迈', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '日本中外制药', unit: '盒', price: 88.0, stock: 164, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '心血管' },
  { id: did('nicorandil', 2), genericName: '尼可地尔', brandName: '尼可地尔', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '鲁南贝特制药', unit: '盒', price: 42.0, stock: 245, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '心血管' },
  // 普罗帕酮（盐酸普罗帕酮）
  { id: did('propafenone_cardio', 1), genericName: '普罗帕酮', brandName: '盐酸普罗帕酮', dosageForm: '片剂', spec: '0.15g', packageSpec: '20片/盒', manufacturer: '常州制药厂', unit: '盒', price: 26.0, stock: 356, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.15g', category: '心血管' },
  // 美西律（慢心律 / 盐酸美西律）
  { id: did('mexiletine', 1), genericName: '美西律', brandName: '慢心律', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 32.0, stock: 225, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '心血管' },
  { id: did('mexiletine', 2), genericName: '美西律', brandName: '盐酸美西律', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 42.0, stock: 272, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心血管' },
  // 胺碘酮（盐酸胺碘酮）
  { id: did('amiodarone_cardio', 1), genericName: '胺碘酮', brandName: '盐酸胺碘酮', dosageForm: '注射液', spec: '0.15g/3ml', packageSpec: '6支/盒', manufacturer: '珠海同源药业', unit: '盒', price: 48.0, stock: 465, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.15g/3ml', category: '心血管' },
  // 利多卡因（盐酸利多卡因）
  { id: did('lidocaine', 1), genericName: '利多卡因', brandName: '盐酸利多卡因', dosageForm: '注射液', spec: '0.1g/5ml', packageSpec: '5支/盒', manufacturer: '上海朝晖药业', unit: '盒', price: 12.0, stock: 130, defaultUsage: '静脉注射', defaultFrequency: '按需', defaultDosage: '0.1g/5ml', category: '心血管' },
  { id: did('lidocaine', 2), genericName: '利多卡因', brandName: '盐酸利多卡因', dosageForm: '注射液', spec: '0.4g/20ml', packageSpec: '5支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 28.0, stock: 466, defaultUsage: '静脉注射', defaultFrequency: '按需', defaultDosage: '0.4g/20ml', category: '心血管' },
  // 普鲁卡因胺（盐酸普鲁卡因胺）
  { id: did('procainamide', 1), genericName: '普鲁卡因胺', brandName: '盐酸普鲁卡因胺', dosageForm: '注射液', spec: '0.1g/1ml', packageSpec: '10支/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 28.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '按需', defaultDosage: '0.1g/1ml', category: '心血管' },
  // 伊布利特（富马酸伊布利特）
  { id: did('ibutilide', 1), genericName: '伊布利特', brandName: '富马酸伊布利特', dosageForm: '注射液', spec: '1mg/10ml', packageSpec: '1支/盒', manufacturer: '成都天台山制药', unit: '盒', price: 588.0, stock: 126, defaultUsage: '静脉注射', defaultFrequency: '单次给药', defaultDosage: '1mg/10ml', category: '心血管' },
  // 决奈达隆（盐酸决奈达隆）
  { id: did('dronedarone', 1), genericName: '决奈达隆', brandName: '盐酸决奈达隆', dosageForm: '片剂', spec: '0.4g', packageSpec: '10片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 268.0, stock: 269, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '心血管' },
  // 地高辛（地高辛）
  { id: did('digoxin_cardio', 1), genericName: '地高辛', brandName: '地高辛', dosageForm: '口服溶液', spec: '0.05mg/ml', packageSpec: '30ml/瓶', manufacturer: '北京双鹤药业', unit: '盒', price: 48.0, stock: 350, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.05mg/ml', category: '心血管' },
  // 米力农（米力农）
  { id: did('milrinone', 1), genericName: '米力农', brandName: '米力农', dosageForm: '注射液', spec: '5mg/5ml', packageSpec: '1支/盒', manufacturer: '鲁南贝特制药', unit: '盒', price: 68.0, stock: 235, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '5mg/5ml', category: '心血管' },
  // 多巴酚丁胺（盐酸多巴酚丁胺）
  { id: did('dobutamine', 1), genericName: '多巴酚丁胺', brandName: '盐酸多巴酚丁胺', dosageForm: '注射液', spec: '20mg/2ml', packageSpec: '10支/盒', manufacturer: '上海第一生化', unit: '盒', price: 12.0, stock: 279, defaultUsage: '静脉滴注', defaultFrequency: '持续泵入', defaultDosage: '20mg/2ml', category: '心血管' },
  // 重组人脑利钠肽（新活素）
  { id: did('nesiritide', 1), genericName: '重组人脑利钠肽', brandName: '新活素', dosageForm: '注射剂', spec: '0.5mg', packageSpec: '1支/盒', manufacturer: '成都诺迪康生物', unit: '盒', price: 1080.0, stock: 205, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '0.5mg', category: '心血管' },
  // 沙库巴曲缬沙坦（诺欣妥）
  { id: did('sacubitril_valsartan', 1), genericName: '沙库巴曲缬沙坦', brandName: '诺欣妥', dosageForm: '片剂', spec: '100mg', packageSpec: '28片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 398.0, stock: 143, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '心血管' },
  { id: did('sacubitril_valsartan', 2), genericName: '沙库巴曲缬沙坦', brandName: '诺欣妥', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 288.0, stock: 343, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '心血管' },
  // 阿托伐他汀（阿托伐他汀钙）
  { id: did('atorvastatin_cardio', 1), genericName: '阿托伐他汀', brandName: '阿托伐他汀钙', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 28.0, stock: 358, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '20mg', category: '心血管' },
  // 瑞舒伐他汀（瑞旨）
  { id: did('rosuvastatin_cardio', 1), genericName: '瑞舒伐他汀', brandName: '瑞旨', dosageForm: '片剂', spec: '10mg', packageSpec: '12片/盒', manufacturer: '南京正大天晴', unit: '盒', price: 38.0, stock: 171, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '心血管' },
  // 普伐他汀（普伐他汀钠 / 普拉固）
  { id: did('pravastatin_cardio', 1), genericName: '普伐他汀', brandName: '普拉固', dosageForm: '片剂', spec: '20mg', packageSpec: '5片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 48.0, stock: 274, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '20mg', category: '心血管' },
  { id: did('pravastatin_cardio', 2), genericName: '普伐他汀', brandName: '普伐他汀钠', dosageForm: '片剂', spec: '20mg', packageSpec: '10片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 32.0, stock: 254, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '20mg', category: '心血管' },
  // 氟伐他汀（氟伐他汀钠）
  { id: did('fluvastatin_cardio', 1), genericName: '氟伐他汀', brandName: '氟伐他汀钠', dosageForm: '胶囊', spec: '40mg', packageSpec: '10粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 38.0, stock: 133, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '40mg', category: '心血管' },
  // 洛伐他汀（洛伐他汀）
  { id: did('lovastatin', 1), genericName: '洛伐他汀', brandName: '洛伐他汀', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '北京双鹤药业', unit: '盒', price: 22.0, stock: 350, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '20mg', category: '心血管' },
  { id: did('lovastatin', 2), genericName: '洛伐他汀', brandName: '洛伐他汀', dosageForm: '胶囊', spec: '20mg', packageSpec: '20粒/盒', manufacturer: '浙江海正药业', unit: '盒', price: 26.0, stock: 184, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '20mg', category: '心血管' },
  // 匹伐他汀（匹伐他汀钙）
  { id: did('pitavastatin', 1), genericName: '匹伐他汀', brandName: '匹伐他汀钙', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 58.0, stock: 427, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '2mg', category: '心血管' },
  { id: did('pitavastatin', 2), genericName: '匹伐他汀', brandName: '匹伐他汀钙', dosageForm: '片剂', spec: '1mg', packageSpec: '14片/盒', manufacturer: '南京长澳制药', unit: '盒', price: 42.0, stock: 118, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '1mg', category: '心血管' },
  // 苯扎贝特（苯扎贝特）
  { id: did('bezafibrate', 1), genericName: '苯扎贝特', brandName: '苯扎贝特', dosageForm: '片剂', spec: '0.2g', packageSpec: '30片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 151, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心血管' },
  { id: did('bezafibrate', 2), genericName: '苯扎贝特', brandName: '苯扎贝特', dosageForm: '片剂', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '常州制药厂', unit: '盒', price: 22.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心血管' },
  // 吉非罗齐（吉非罗齐）
  { id: did('gemfibrozil', 1), genericName: '吉非罗齐', brandName: '吉非罗齐', dosageForm: '胶囊', spec: '0.3g', packageSpec: '30粒/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 38.0, stock: 442, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '心血管' },
  { id: did('gemfibrozil', 2), genericName: '吉非罗齐', brandName: '吉非罗齐', dosageForm: '胶囊', spec: '0.3g', packageSpec: '24粒/盒', manufacturer: '常州制药厂', unit: '盒', price: 32.0, stock: 462, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '心血管' },
  // 烟酸（烟酸）
  { id: did('niacin', 1), genericName: '烟酸', brandName: '烟酸', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 380, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心血管' },
  { id: did('niacin', 2), genericName: '烟酸', brandName: '烟酸', dosageForm: '缓释片', spec: '0.5g', packageSpec: '30片/盒', manufacturer: '北京双鹤药业', unit: '盒', price: 28.0, stock: 463, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '心血管' },
  // 依折麦布（依折麦布）
  { id: did('ezetimibe_cardio', 1), genericName: '依折麦布', brandName: '依折麦布', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 38.0, stock: 411, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  // 普罗布考（普罗布考）
  { id: did('probucol', 1), genericName: '普罗布考', brandName: '普罗布考', dosageForm: '片剂', spec: '0.25g', packageSpec: '32片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 42.0, stock: 402, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '心血管' },
  // PCSK9抑制剂（依洛尤单抗 / 阿利西尤单抗）
  { id: did('pcsk9', 1), genericName: 'PCSK9抑制剂', brandName: '依洛尤单抗', dosageForm: '注射液', spec: '140mg/1ml', packageSpec: '1支/盒', manufacturer: '安进生物', unit: '盒', price: 1680.0, stock: 481, defaultUsage: '皮下注射', defaultFrequency: '每2周1次', defaultDosage: '140mg/1ml', category: '心血管' },
  { id: did('pcsk9', 2), genericName: 'PCSK9抑制剂', brandName: '阿利西尤单抗', dosageForm: '注射液', spec: '150mg/1ml', packageSpec: '1支/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 1380.0, stock: 168, defaultUsage: '皮下注射', defaultFrequency: '每2周1次', defaultDosage: '150mg/1ml', category: '心血管' },
  // 氯吡格雷（氯吡格雷 / 泰嘉）
  { id: did('clopidogrel_cardio', 1), genericName: '氯吡格雷', brandName: '泰嘉', dosageForm: '片剂', spec: '75mg', packageSpec: '7片/盒', manufacturer: '深圳信立泰药业', unit: '盒', price: 32.0, stock: 352, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  { id: did('clopidogrel_cardio', 2), genericName: '氯吡格雷', brandName: '氯吡格雷', dosageForm: '片剂', spec: '75mg', packageSpec: '28片/盒', manufacturer: '乐普药业', unit: '盒', price: 38.0, stock: 189, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  // 替格瑞洛（替格瑞洛）
  { id: did('ticagrelor_cardio', 1), genericName: '替格瑞洛', brandName: '替格瑞洛', dosageForm: '片剂', spec: '90mg', packageSpec: '14片/盒', manufacturer: '深圳信立泰药业', unit: '盒', price: 88.0, stock: 439, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '90mg', category: '心血管' },
  // 替罗非班（盐酸替罗非班氯化钠）
  { id: did('tirofiban', 1), genericName: '替罗非班', brandName: '盐酸替罗非班氯化钠', dosageForm: '注射液', spec: '5mg/100ml', packageSpec: '1袋/袋', manufacturer: '鲁南贝特制药', unit: '盒', price: 588.0, stock: 192, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '5mg/100ml', category: '心血管' },
  // 华法林（华法林钠）
  { id: did('warfarin_cardio', 1), genericName: '华法林', brandName: '华法林钠', dosageForm: '片剂', spec: '2.5mg', packageSpec: '60片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 26.0, stock: 453, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  { id: did('warfarin_cardio', 2), genericName: '华法林', brandName: '华法林钠', dosageForm: '片剂', spec: '3mg', packageSpec: '100片/瓶', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 480, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '3mg', category: '心血管' },
  // 达比加群（泰毕全 / 达比加群酯）
  { id: did('dabigatran', 1), genericName: '达比加群', brandName: '泰毕全', dosageForm: '胶囊', spec: '110mg', packageSpec: '10粒/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 148.0, stock: 279, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '110mg', category: '心血管' },
  { id: did('dabigatran', 2), genericName: '达比加群', brandName: '达比加群酯', dosageForm: '胶囊', spec: '110mg', packageSpec: '30粒/盒', manufacturer: '南京正大天晴', unit: '盒', price: 98.0, stock: 482, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '110mg', category: '心血管' },
  // 阿哌沙班（阿哌沙班）
  { id: did('apixaban', 1), genericName: '阿哌沙班', brandName: '阿哌沙班', dosageForm: '片剂', spec: '2.5mg', packageSpec: '14片/盒', manufacturer: '中美上海施贵宝', unit: '盒', price: 168.0, stock: 130, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '心血管' },
  // 依诺肝素（依诺肝素钠 / 克赛）
  { id: did('enoxaparin', 1), genericName: '依诺肝素', brandName: '克赛', dosageForm: '注射液', spec: '4000IU/0.4ml', packageSpec: '1支/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 48.0, stock: 116, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '4000IU/0.4ml', category: '心血管' },
  { id: did('enoxaparin', 2), genericName: '依诺肝素', brandName: '依诺肝素钠', dosageForm: '注射液', spec: '4000IU/0.4ml', packageSpec: '6支/盒', manufacturer: '杭州九源基因', unit: '盒', price: 98.0, stock: 417, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '4000IU/0.4ml', category: '心血管' },
  // 低分子肝素钙（低分子肝素钙 / 速碧林）
  { id: did('lmwh_calcium', 1), genericName: '低分子肝素钙', brandName: '速碧林', dosageForm: '注射液', spec: '4100IU/0.4ml', packageSpec: '1支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 52.0, stock: 472, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '4100IU/0.4ml', category: '心血管' },
  { id: did('lmwh_calcium', 2), genericName: '低分子肝素钙', brandName: '低分子肝素钙', dosageForm: '注射液', spec: '4100IU/0.4ml', packageSpec: '6支/盒', manufacturer: '常山生化药业', unit: '盒', price: 108.0, stock: 431, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '4100IU/0.4ml', category: '心血管' },
  // 肝素钠（肝素钠）
  { id: did('heparin', 1), genericName: '肝素钠', brandName: '肝素钠', dosageForm: '注射液', spec: '12500IU/2ml', packageSpec: '10支/盒', manufacturer: '上海第一生化', unit: '盒', price: 8.0, stock: 325, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '12500IU/2ml', category: '心血管' },
  // 尿激酶（注射用尿激酶）
  { id: did('urokinase', 1), genericName: '尿激酶', brandName: '注射用尿激酶', dosageForm: '注射剂', spec: '10万IU', packageSpec: '1支/瓶', manufacturer: '南京南大药业', unit: '盒', price: 88.0, stock: 462, defaultUsage: '静脉滴注', defaultFrequency: '单次给药', defaultDosage: '10万IU', category: '心血管' },
  // 链激酶（注射用链激酶）
  { id: did('streptokinase', 1), genericName: '链激酶', brandName: '注射用链激酶', dosageForm: '注射剂', spec: '150万IU', packageSpec: '1支/瓶', manufacturer: '上海第一生化', unit: '盒', price: 588.0, stock: 168, defaultUsage: '静脉滴注', defaultFrequency: '单次给药', defaultDosage: '150万IU', category: '心血管' },
  // 阿替普酶（爱通立）
  { id: did('alteplase', 1), genericName: '阿替普酶', brandName: '爱通立', dosageForm: '注射剂', spec: '50mg', packageSpec: '1支/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 3280.0, stock: 417, defaultUsage: '静脉泵入', defaultFrequency: '单次给药', defaultDosage: '50mg', category: '心血管' },
  // 前列地尔（凯时 / 前列地尔）
  { id: did('alprostadil', 1), genericName: '前列地尔', brandName: '凯时', dosageForm: '注射液', spec: '10μg/2ml', packageSpec: '1支/盒', manufacturer: '北京泰德制药', unit: '盒', price: 68.0, stock: 402, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10μg/2ml', category: '心血管' },
  { id: did('alprostadil', 2), genericName: '前列地尔', brandName: '前列地尔', dosageForm: '注射液', spec: '10μg/2ml', packageSpec: '10支/盒', manufacturer: '哈药集团生物工程', unit: '盒', price: 128.0, stock: 307, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10μg/2ml', category: '心血管' },
  // 倍他司汀（敏使朗 / 盐酸倍他司汀）
  { id: did('betahistine', 1), genericName: '倍他司汀', brandName: '敏使朗', dosageForm: '片剂', spec: '6mg', packageSpec: '20片/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 28.0, stock: 329, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6mg', category: '心血管' },
  { id: did('betahistine', 2), genericName: '倍他司汀', brandName: '盐酸倍他司汀', dosageForm: '注射液', spec: '10mg/2ml', packageSpec: '10支/盒', manufacturer: '山东新华制药', unit: '盒', price: 42.0, stock: 327, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg/2ml', category: '心血管' },
  // 氟桂利嗪（盐酸氟桂利嗪 / 西比灵）
  { id: did('flunarizine', 1), genericName: '氟桂利嗪', brandName: '西比灵', dosageForm: '胶囊', spec: '5mg', packageSpec: '20粒/盒', manufacturer: '西安杨森', unit: '盒', price: 26.0, stock: 487, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '心血管' },
  { id: did('flunarizine', 2), genericName: '氟桂利嗪', brandName: '盐酸氟桂利嗪', dosageForm: '胶囊', spec: '5mg', packageSpec: '20粒/盒', manufacturer: '山东信谊制药', unit: '盒', price: 12.0, stock: 129, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '心血管' },
  // 尼麦角林（尼麦角林 / 思尔明）
  { id: did('nicergoline', 1), genericName: '尼麦角林', brandName: '思尔明', dosageForm: '片剂', spec: '10mg', packageSpec: '24片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 68.0, stock: 125, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '心血管' },
  { id: did('nicergoline', 2), genericName: '尼麦角林', brandName: '尼麦角林', dosageForm: '片剂', spec: '10mg', packageSpec: '24片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 38.0, stock: 403, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '心血管' },
  // 银杏叶（银杏叶提取物 / 银杏叶片）
  { id: did('ginkgo', 1), genericName: '银杏叶', brandName: '银杏叶片', dosageForm: '片剂', spec: '19.2mg', packageSpec: '24片/盒', manufacturer: '扬子江药业', unit: '盒', price: 28.0, stock: 207, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '19.2mg', category: '心血管' },
  { id: did('ginkgo', 2), genericName: '银杏叶', brandName: '银杏叶提取物', dosageForm: '注射液', spec: '17.5mg/5ml', packageSpec: '5支/盒', manufacturer: '德国威玛舒培', unit: '盒', price: 128.0, stock: 287, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '17.5mg/5ml', category: '心血管' },

  // ===== 消化系统（扩充） =====
  // 兰索拉唑（兰索拉唑 / 达克普隆）
  { id: did('lansoprazole', 1), genericName: '兰索拉唑', brandName: '达克普隆', dosageForm: '肠溶片', spec: '30mg', packageSpec: '7片/盒', manufacturer: '天津武田药品', unit: '盒', price: 88.0, stock: 407, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '消化系统' },
  { id: did('lansoprazole', 2), genericName: '兰索拉唑', brandName: '兰索拉唑', dosageForm: '肠溶片', spec: '30mg', packageSpec: '14片/盒', manufacturer: '山东罗欣药业', unit: '盒', price: 32.0, stock: 370, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '消化系统' },
  // 泮托拉唑（泮托拉唑钠）
  { id: did('pantoprazole_gi', 1), genericName: '泮托拉唑', brandName: '泮托拉唑钠', dosageForm: '肠溶片', spec: '40mg', packageSpec: '14片/盒', manufacturer: '杭州中美华东', unit: '盒', price: 32.0, stock: 367, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '消化系统' },
  // 注射用泮托拉唑（泮托拉唑钠）
  { id: did('pantoprazole_iv', 1), genericName: '注射用泮托拉唑', brandName: '泮托拉唑钠', dosageForm: '注射剂', spec: '40mg', packageSpec: '1支/瓶', manufacturer: '杭州中美华东', unit: '盒', price: 28.0, stock: 461, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '40mg', category: '消化系统' },
  { id: did('pantoprazole_iv', 2), genericName: '注射用泮托拉唑', brandName: '泮托拉唑钠', dosageForm: '注射剂', spec: '80mg', packageSpec: '1支/瓶', manufacturer: '山东罗欣药业', unit: '盒', price: 42.0, stock: 166, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '80mg', category: '消化系统' },
  // 雷贝拉唑（雷贝拉唑钠）
  { id: did('rabeprazole_gi', 1), genericName: '雷贝拉唑', brandName: '雷贝拉唑钠', dosageForm: '肠溶片', spec: '10mg', packageSpec: '14片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 32.0, stock: 117, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '消化系统' },
  // 艾司奥美拉唑（艾司奥美拉唑镁）
  { id: did('esomeprazole_gi', 1), genericName: '艾司奥美拉唑', brandName: '艾司奥美拉唑镁', dosageForm: '肠溶片', spec: '20mg', packageSpec: '14片/盒', manufacturer: '杭州中美华东', unit: '盒', price: 42.0, stock: 268, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  // 雷尼替丁（盐酸雷尼替丁 / 雷尼替丁）
  { id: did('ranitidine_gi', 1), genericName: '雷尼替丁', brandName: '盐酸雷尼替丁', dosageForm: '胶囊', spec: '0.15g', packageSpec: '20粒/盒', manufacturer: '杭州民生药业', unit: '盒', price: 12.0, stock: 232, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.15g', category: '消化系统' },
  { id: did('ranitidine_gi', 2), genericName: '雷尼替丁', brandName: '雷尼替丁', dosageForm: '片剂', spec: '0.15g', packageSpec: '30片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 15.0, stock: 244, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.15g', category: '消化系统' },
  // 西咪替丁（西咪替丁）
  { id: did('cimetidine', 1), genericName: '西咪替丁', brandName: '西咪替丁', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 416, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '消化系统' },
  { id: did('cimetidine', 2), genericName: '西咪替丁', brandName: '西咪替丁', dosageForm: '注射液', spec: '0.2g/2ml', packageSpec: '10支/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 10.0, stock: 204, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g/2ml', category: '消化系统' },
  // 枸橼酸铋钾（枸橼酸铋钾）
  { id: did('bismuth_citrate', 1), genericName: '枸橼酸铋钾', brandName: '枸橼酸铋钾', dosageForm: '胶囊', spec: '0.3g', packageSpec: '24粒/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 20.0, stock: 249, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '消化系统' },
  { id: did('bismuth_citrate', 2), genericName: '枸橼酸铋钾', brandName: '枸橼酸铋钾', dosageForm: '颗粒', spec: '1.2g', packageSpec: '20袋/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 26.0, stock: 413, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1.2g', category: '消化系统' },
  // 胶体果胶铋（胶体果胶铋）
  { id: did('bismuth_pectin', 1), genericName: '胶体果胶铋', brandName: '胶体果胶铋', dosageForm: '胶囊', spec: '50mg', packageSpec: '36粒/盒', manufacturer: '山西振东制药', unit: '盒', price: 22.0, stock: 432, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  { id: did('bismuth_pectin', 2), genericName: '胶体果胶铋', brandName: '胶体果胶铋', dosageForm: '干混悬剂', spec: '0.15g', packageSpec: '12袋/盒', manufacturer: '山西振东制药', unit: '盒', price: 26.0, stock: 435, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.15g', category: '消化系统' },
  // 硫糖铝（硫糖铝）
  { id: did('sucralfate', 1), genericName: '硫糖铝', brandName: '硫糖铝', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 197, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '0.25g', category: '消化系统' },
  { id: did('sucralfate', 2), genericName: '硫糖铝', brandName: '硫糖铝', dosageForm: '混悬液', spec: '1g/10ml', packageSpec: '12支/盒', manufacturer: '常州四药制药', unit: '盒', price: 32.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日4次', defaultDosage: '1g/10ml', category: '消化系统' },
  // 替普瑞酮（施维舒）
  { id: did('teprenone', 1), genericName: '替普瑞酮', brandName: '施维舒', dosageForm: '胶囊', spec: '50mg', packageSpec: '20粒/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 48.0, stock: 391, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  // 瑞巴派特（瑞巴派特）
  { id: did('rebamipide', 1), genericName: '瑞巴派特', brandName: '瑞巴派特', dosageForm: '片剂', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '浙江大冢制药', unit: '盒', price: 42.0, stock: 492, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '消化系统' },
  { id: did('rebamipide', 2), genericName: '瑞巴派特', brandName: '瑞巴派特', dosageForm: '片剂', spec: '0.1g', packageSpec: '24片/盒', manufacturer: '山东罗欣药业', unit: '盒', price: 68.0, stock: 358, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '消化系统' },
  // 吉法酯（惠加强-G）
  { id: did('gefarnate', 1), genericName: '吉法酯', brandName: '惠加强-G', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '日本生晃荣养药品', unit: '盒', price: 42.0, stock: 112, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  // 伊托必利（盐酸伊托必利）
  { id: did('itopride_gi', 1), genericName: '伊托必利', brandName: '盐酸伊托必利', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 22.0, stock: 290, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  // 曲美布汀（舒丽启能 / 马来酸曲美布汀）
  { id: did('trimebutine', 1), genericName: '曲美布汀', brandName: '舒丽启能', dosageForm: '片剂', spec: '0.1g', packageSpec: '20片/盒', manufacturer: '天津田边制药', unit: '盒', price: 32.0, stock: 405, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '消化系统' },
  { id: did('trimebutine', 2), genericName: '曲美布汀', brandName: '马来酸曲美布汀', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '山西亚宝药业', unit: '盒', price: 42.0, stock: 214, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '消化系统' },
  // 甲氧氯普胺（甲氧氯普胺 / 胃复安）
  { id: did('metoclopramide', 1), genericName: '甲氧氯普胺', brandName: '胃复安', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 252, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '消化系统' },
  { id: did('metoclopramide', 2), genericName: '甲氧氯普胺', brandName: '甲氧氯普胺', dosageForm: '注射液', spec: '10mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 10.0, stock: 373, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg/1ml', category: '消化系统' },
  // 格拉司琼（盐酸格拉司琼）
  { id: did('granisetron_gi', 1), genericName: '格拉司琼', brandName: '盐酸格拉司琼', dosageForm: '注射液', spec: '3mg/3ml', packageSpec: '5支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 88.0, stock: 279, defaultUsage: '静脉注射', defaultFrequency: '每日1次(QD)', defaultDosage: '3mg/3ml', category: '消化系统' },
  { id: did('granisetron_gi', 2), genericName: '格拉司琼', brandName: '盐酸格拉司琼', dosageForm: '片剂', spec: '1mg', packageSpec: '6片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 68.0, stock: 419, defaultUsage: '静脉注射', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '消化系统' },
  // 托烷司琼（盐酸托烷司琼）
  { id: did('tropisetron', 1), genericName: '托烷司琼', brandName: '盐酸托烷司琼', dosageForm: '胶囊', spec: '5mg', packageSpec: '6粒/盒', manufacturer: '齐鲁制药', unit: '盒', price: 88.0, stock: 352, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '消化系统' },
  { id: did('tropisetron', 2), genericName: '托烷司琼', brandName: '盐酸托烷司琼', dosageForm: '注射液', spec: '5mg/5ml', packageSpec: '5支/盒', manufacturer: '山东罗欣药业', unit: '盒', price: 98.0, stock: 390, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg/5ml', category: '消化系统' },
  // 阿扎司琼（盐酸阿扎司琼）
  { id: did('azasetron', 1), genericName: '阿扎司琼', brandName: '盐酸阿扎司琼', dosageForm: '注射液', spec: '10mg/2ml', packageSpec: '6支/盒', manufacturer: '南京正大天晴', unit: '盒', price: 68.0, stock: 204, defaultUsage: '静脉注射', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg/2ml', category: '消化系统' },
  // 帕洛诺司琼（盐酸帕洛诺司琼）
  { id: did('palonosetron', 1), genericName: '帕洛诺司琼', brandName: '盐酸帕洛诺司琼', dosageForm: '注射液', spec: '0.25mg/5ml', packageSpec: '1支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 288.0, stock: 321, defaultUsage: '静脉注射', defaultFrequency: '单次给药', defaultDosage: '0.25mg/5ml', category: '消化系统' },
  // 熊去氧胆酸（优思弗 / 熊去氧胆酸）
  { id: did('ursodeoxycholic', 1), genericName: '熊去氧胆酸', brandName: '优思弗', dosageForm: '胶囊', spec: '0.25g', packageSpec: '24粒/盒', manufacturer: '德国福克大药厂', unit: '盒', price: 128.0, stock: 432, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },
  { id: did('ursodeoxycholic', 2), genericName: '熊去氧胆酸', brandName: '熊去氧胆酸', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '常州制药厂', unit: '盒', price: 42.0, stock: 164, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  // 腺苷蛋氨酸（丁二磺酸腺苷蛋氨酸 / 思美泰）
  { id: did('ademetionine', 1), genericName: '腺苷蛋氨酸', brandName: '思美泰', dosageForm: '注射剂', spec: '0.5g', packageSpec: '1支/盒', manufacturer: '雅培制药', unit: '盒', price: 88.0, stock: 396, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('ademetionine', 2), genericName: '腺苷蛋氨酸', brandName: '丁二磺酸腺苷蛋氨酸', dosageForm: '肠溶片', spec: '0.5g', packageSpec: '10片/盒', manufacturer: '雅培制药', unit: '盒', price: 98.0, stock: 184, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '消化系统' },
  // 还原型谷胱甘肽（还原型谷胱甘肽）
  { id: did('glutathione', 1), genericName: '还原型谷胱甘肽', brandName: '还原型谷胱甘肽', dosageForm: '片剂', spec: '0.1g', packageSpec: '36片/盒', manufacturer: '重庆药友制药', unit: '盒', price: 38.0, stock: 327, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '消化系统' },
  // 水飞蓟宾（水飞蓟宾 / 水飞蓟宾葡甲胺）
  { id: did('silibinin', 1), genericName: '水飞蓟宾', brandName: '水飞蓟宾葡甲胺', dosageForm: '片剂', spec: '50mg', packageSpec: '60片/盒', manufacturer: '江苏中兴药业', unit: '盒', price: 38.0, stock: 286, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  { id: did('silibinin', 2), genericName: '水飞蓟宾', brandName: '水飞蓟宾', dosageForm: '胶囊', spec: '35mg', packageSpec: '20粒/盒', manufacturer: '黑龙江澳利达', unit: '盒', price: 28.0, stock: 201, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '35mg', category: '消化系统' },
  // 联苯双酯（联苯双酯）
  { id: did('bifendate', 1), genericName: '联苯双酯', brandName: '联苯双酯', dosageForm: '滴丸', spec: '1.5mg', packageSpec: '250丸/瓶', manufacturer: '北京协和药厂', unit: '盒', price: 22.0, stock: 221, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1.5mg', category: '消化系统' },
  // 双环醇（双环醇）
  { id: did('bicyclol', 1), genericName: '双环醇', brandName: '双环醇', dosageForm: '片剂', spec: '25mg', packageSpec: '18片/盒', manufacturer: '北京协和药厂', unit: '盒', price: 88.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '消化系统' },
  // 门冬氨酸鸟氨酸（门冬氨酸鸟氨酸）
  { id: did('ornithine', 1), genericName: '门冬氨酸鸟氨酸', brandName: '门冬氨酸鸟氨酸', dosageForm: '颗粒', spec: '3g', packageSpec: '10袋/盒', manufacturer: '武汉启瑞药业', unit: '盒', price: 68.0, stock: 471, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3g', category: '消化系统' },
  { id: did('ornithine', 2), genericName: '门冬氨酸鸟氨酸', brandName: '门冬氨酸鸟氨酸', dosageForm: '注射液', spec: '10g/10ml', packageSpec: '5支/盒', manufacturer: '武汉启瑞药业', unit: '盒', price: 168.0, stock: 309, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g/10ml', category: '消化系统' },
  // 支链氨基酸（复方氨基酸(3AA)）
  { id: did('bcaa', 1), genericName: '支链氨基酸', brandName: '复方氨基酸(3AA)', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/瓶', manufacturer: '湖北一半天制药', unit: '盒', price: 28.0, stock: 320, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '消化系统' },
  // 乳果糖（乳果糖 / 杜密克）
  { id: did('lactulose', 1), genericName: '乳果糖', brandName: '杜密克', dosageForm: '口服溶液', spec: '15ml', packageSpec: '6袋/盒', manufacturer: '雅培制药', unit: '盒', price: 42.0, stock: 335, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15ml', category: '消化系统' },
  { id: did('lactulose', 2), genericName: '乳果糖', brandName: '乳果糖', dosageForm: '口服溶液', spec: '100ml:50g', packageSpec: '1瓶/瓶', manufacturer: '北京韩美药品', unit: '盒', price: 28.0, stock: 389, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100ml:50g', category: '消化系统' },
  // 生长抑素（思他宁 / 注射用生长抑素）
  { id: did('somatostatin', 1), genericName: '生长抑素', brandName: '思他宁', dosageForm: '注射剂', spec: '3mg', packageSpec: '1支/盒', manufacturer: '瑞士雪兰诺', unit: '盒', price: 188.0, stock: 162, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '3mg', category: '消化系统' },
  { id: did('somatostatin', 2), genericName: '生长抑素', brandName: '注射用生长抑素', dosageForm: '注射剂', spec: '3mg', packageSpec: '1支/瓶', manufacturer: '武汉华龙生物', unit: '盒', price: 68.0, stock: 248, defaultUsage: '静脉泵入', defaultFrequency: '持续泵入', defaultDosage: '3mg', category: '消化系统' },
  // 奥曲肽（善宁 / 善龙）
  { id: did('octreotide', 1), genericName: '奥曲肽', brandName: '善宁', dosageForm: '注射液', spec: '0.1mg/1ml', packageSpec: '5支/盒', manufacturer: '北京诺华制药', unit: '盒', price: 748.0, stock: 243, defaultUsage: '皮下注射', defaultFrequency: '每8小时1次', defaultDosage: '0.1mg/1ml', category: '消化系统' },
  { id: did('octreotide', 2), genericName: '奥曲肽', brandName: '善龙', dosageForm: '注射剂', spec: '30mg', packageSpec: '1支/瓶', manufacturer: '北京诺华制药', unit: '盒', price: 2880.0, stock: 152, defaultUsage: '皮下注射', defaultFrequency: '每8小时1次', defaultDosage: '30mg', category: '消化系统' },
  // 胰酶（得美通 / 胰酶肠溶胶囊）
  { id: did('pancreatin', 1), genericName: '胰酶', brandName: '得美通', dosageForm: '肠溶胶囊', spec: '0.3g', packageSpec: '20粒/盒', manufacturer: '德国苏威制药', unit: '盒', price: 68.0, stock: 296, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '消化系统' },
  { id: did('pancreatin', 2), genericName: '胰酶', brandName: '胰酶肠溶胶囊', dosageForm: '肠溶胶囊', spec: '0.15g', packageSpec: '24粒/盒', manufacturer: '重庆华森制药', unit: '盒', price: 32.0, stock: 136, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.15g', category: '消化系统' },
  // 枯草杆菌二联活菌（枯草杆菌二联活菌 / 美常安）
  { id: did('bacillus_subtilis', 1), genericName: '枯草杆菌二联活菌', brandName: '美常安', dosageForm: '胶囊', spec: '0.25g', packageSpec: '20粒/盒', manufacturer: '北京韩美药品', unit: '盒', price: 48.0, stock: 454, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },
  { id: did('bacillus_subtilis', 2), genericName: '枯草杆菌二联活菌', brandName: '枯草杆菌二联活菌', dosageForm: '颗粒', spec: '1g', packageSpec: '10袋/盒', manufacturer: '北京韩美药品', unit: '盒', price: 42.0, stock: 113, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1g', category: '消化系统' },
  // 地衣芽孢杆菌（整肠生）
  { id: did('licheniformis', 1), genericName: '地衣芽孢杆菌', brandName: '整肠生', dosageForm: '胶囊', spec: '0.25g', packageSpec: '20粒/盒', manufacturer: '东北制药', unit: '盒', price: 32.0, stock: 409, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },
  { id: did('licheniformis', 2), genericName: '地衣芽孢杆菌', brandName: '整肠生', dosageForm: '颗粒', spec: '0.5g', packageSpec: '10袋/盒', manufacturer: '东北制药', unit: '盒', price: 38.0, stock: 281, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  // 布拉氏酵母菌（布拉氏酵母菌）
  { id: did('saccharomyces', 1), genericName: '布拉氏酵母菌', brandName: '布拉氏酵母菌', dosageForm: '散剂', spec: '0.25g', packageSpec: '6袋/盒', manufacturer: '法国百科达制药', unit: '盒', price: 32.0, stock: 497, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '消化系统' },
  // 聚乙二醇4000（聚乙二醇4000）
  { id: did('peg4000', 1), genericName: '聚乙二醇4000', brandName: '聚乙二醇4000', dosageForm: '散剂', spec: '10g', packageSpec: '20袋/盒', manufacturer: '湖南华纳大药厂', unit: '盒', price: 38.0, stock: 106, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10g', category: '消化系统' },
  // 硫酸镁（硫酸镁）
  { id: did('magnesium_sulfate', 1), genericName: '硫酸镁', brandName: '硫酸镁', dosageForm: '注射液', spec: '2.5g/10ml', packageSpec: '5支/盒', manufacturer: '杭州民生药业', unit: '盒', price: 12.0, stock: 400, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5g/10ml', category: '消化系统' },
  { id: did('magnesium_sulfate', 2), genericName: '硫酸镁', brandName: '硫酸镁', dosageForm: '散剂', spec: '50g', packageSpec: '1袋/袋', manufacturer: '湖南尔康制药', unit: '盒', price: 8.0, stock: 395, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50g', category: '消化系统' },
  // 酚酞（酚酞）
  { id: did('phenolphthalein', 1), genericName: '酚酞', brandName: '酚酞', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 467, defaultUsage: '口服', defaultFrequency: '睡前1次', defaultDosage: '0.1g', category: '消化系统' },
  // 番泻叶（番泻叶）
  { id: did('senna', 1), genericName: '番泻叶', brandName: '番泻叶', dosageForm: '颗粒', spec: '3g', packageSpec: '10袋/盒', manufacturer: '江西济民可信', unit: '盒', price: 18.0, stock: 428, defaultUsage: '口服', defaultFrequency: '睡前1次', defaultDosage: '3g', category: '消化系统' },
  // 开塞露（开塞露）
  { id: did('glycerin_enema', 1), genericName: '开塞露', brandName: '开塞露', dosageForm: '溶液剂', spec: '20ml', packageSpec: '10支/盒', manufacturer: '上海运佳黄浦制药', unit: '盒', price: 12.0, stock: 203, defaultUsage: '直肠给药', defaultFrequency: '按需', defaultDosage: '20ml', category: '消化系统' },
  { id: did('glycerin_enema', 2), genericName: '开塞露', brandName: '开塞露', dosageForm: '溶液剂', spec: '20ml', packageSpec: '20支/盒', manufacturer: '湖南尔康制药', unit: '盒', price: 18.0, stock: 459, defaultUsage: '直肠给药', defaultFrequency: '按需', defaultDosage: '20ml', category: '消化系统' },
  // 洛哌丁胺（易蒙停 / 盐酸洛哌丁胺）
  { id: did('loperamide', 1), genericName: '洛哌丁胺', brandName: '易蒙停', dosageForm: '胶囊', spec: '2mg', packageSpec: '6粒/盒', manufacturer: '西安杨森', unit: '盒', price: 18.0, stock: 175, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '消化系统' },
  { id: did('loperamide', 2), genericName: '洛哌丁胺', brandName: '盐酸洛哌丁胺', dosageForm: '胶囊', spec: '2mg', packageSpec: '12粒/盒', manufacturer: '重庆华森制药', unit: '盒', price: 26.0, stock: 314, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '消化系统' },
  // 复方地芬诺酯（复方地芬诺酯）
  { id: did('diphenoxylate', 1), genericName: '复方地芬诺酯', brandName: '复方地芬诺酯', dosageForm: '片剂', spec: '复方', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 22.0, stock: 442, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '复方', category: '消化系统' },
  // 消旋卡多曲（消旋卡多曲）
  { id: did('racecadotril', 1), genericName: '消旋卡多曲', brandName: '消旋卡多曲', dosageForm: '颗粒', spec: '10mg', packageSpec: '10袋/盒', manufacturer: '重庆药友制药', unit: '盒', price: 38.0, stock: 241, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '消化系统' },
  { id: did('racecadotril', 2), genericName: '消旋卡多曲', brandName: '消旋卡多曲', dosageForm: '片剂', spec: '0.1g', packageSpec: '12片/盒', manufacturer: '扬子江药业', unit: '盒', price: 42.0, stock: 441, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '消化系统' },
  // 柳氮磺吡啶（柳氮磺吡啶）
  { id: did('sulfasalazine', 1), genericName: '柳氮磺吡啶', brandName: '柳氮磺吡啶', dosageForm: '肠溶片', spec: '0.25g', packageSpec: '60片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 38.0, stock: 413, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },
  { id: did('sulfasalazine', 2), genericName: '柳氮磺吡啶', brandName: '柳氮磺吡啶', dosageForm: '栓剂', spec: '0.5g', packageSpec: '10枚/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 42.0, stock: 184, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  // 美沙拉嗪（美沙拉嗪 / 艾迪莎 / 颇得斯安）
  { id: did('mesalazine', 1), genericName: '美沙拉嗪', brandName: '艾迪莎', dosageForm: '颗粒', spec: '0.5g', packageSpec: '30袋/盒', manufacturer: '法国益普生制药', unit: '盒', price: 288.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('mesalazine', 2), genericName: '美沙拉嗪', brandName: '颇得斯安', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/盒', manufacturer: '瑞士辉凌制药', unit: '盒', price: 398.0, stock: 392, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '消化系统' },
  { id: did('mesalazine', 3), genericName: '美沙拉嗪', brandName: '美沙拉嗪', dosageForm: '栓剂', spec: '1g', packageSpec: '7枚/盒', manufacturer: '德国霍伊特制药', unit: '盒', price: 168.0, stock: 151, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1g', category: '消化系统' },
  // 奥沙拉嗪（奥沙拉嗪钠）
  { id: did('olsalazine', 1), genericName: '奥沙拉嗪', brandName: '奥沙拉嗪钠', dosageForm: '胶囊', spec: '0.25g', packageSpec: '60粒/瓶', manufacturer: '浙江海正药业', unit: '盒', price: 128.0, stock: 185, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '消化系统' },
  // 巴柳氮（巴柳氮钠）
  { id: did('balsalazide', 1), genericName: '巴柳氮', brandName: '巴柳氮钠', dosageForm: '颗粒', spec: '2.25g', packageSpec: '10袋/盒', manufacturer: '上海爱的发制药', unit: '盒', price: 168.0, stock: 284, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2.25g', category: '消化系统' },

  // ===== 呼吸系统（扩充） =====
  // 特布他林（博利康尼）
  { id: did('terbutaline_resp', 1), genericName: '特布他林', brandName: '博利康尼', dosageForm: '雾化溶液', spec: '5mg/2ml', packageSpec: '20支/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 445, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg/2ml', category: '呼吸系统' },
  // 福莫特罗（奥克斯都保 / 富马酸福莫特罗）
  { id: did('formoterol', 1), genericName: '福莫特罗', brandName: '奥克斯都保', dosageForm: '粉吸入剂', spec: '4.5μg', packageSpec: '60吸/支', manufacturer: '阿斯利康', unit: '盒', price: 168.0, stock: 350, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '4.5μg', category: '呼吸系统' },
  { id: did('formoterol', 2), genericName: '福莫特罗', brandName: '富马酸福莫特罗', dosageForm: '粉吸入剂', spec: '12μg', packageSpec: '30粒/盒', manufacturer: '江苏正大天晴', unit: '盒', price: 98.0, stock: 224, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '12μg', category: '呼吸系统' },
  // 沙美特罗（沙美特罗替卡松）
  { id: did('salmeterol', 1), genericName: '沙美特罗', brandName: '沙美特罗替卡松', dosageForm: '粉吸入剂', spec: '50μg/100μg', packageSpec: '60泡/盒', manufacturer: '葛兰素史克', unit: '盒', price: 198.0, stock: 274, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '50μg/100μg', category: '呼吸系统' },
  // 异丙托溴铵（异丙托溴铵 / 爱全乐）
  { id: did('ipratropium', 1), genericName: '异丙托溴铵', brandName: '爱全乐', dosageForm: '雾化溶液', spec: '500μg/2ml', packageSpec: '20支/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 58.0, stock: 463, defaultUsage: '雾化吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '500μg/2ml', category: '呼吸系统' },
  { id: did('ipratropium', 2), genericName: '异丙托溴铵', brandName: '异丙托溴铵', dosageForm: '气雾剂', spec: '20μg', packageSpec: '200揿/支', manufacturer: '勃林格殷格翰', unit: '盒', price: 42.0, stock: 422, defaultUsage: '雾化吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '20μg', category: '呼吸系统' },
  // 噻托溴铵（噻托溴铵）
  { id: did('tiotropium', 1), genericName: '噻托溴铵', brandName: '噻托溴铵', dosageForm: '吸入粉雾剂', spec: '18μg', packageSpec: '10粒/盒', manufacturer: '正大天晴', unit: '盒', price: 88.0, stock: 223, defaultUsage: '吸入', defaultFrequency: '每日1次(QD)', defaultDosage: '18μg', category: '呼吸系统' },
  // 氨茶碱（氨茶碱）
  { id: did('aminophylline', 1), genericName: '氨茶碱', brandName: '氨茶碱', dosageForm: '注射液', spec: '0.25g/2ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 10.0, stock: 438, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g/2ml', category: '呼吸系统' },
  { id: did('aminophylline', 2), genericName: '氨茶碱', brandName: '氨茶碱', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 253, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '呼吸系统' },
  // 茶碱（茶碱）
  { id: did('theophylline', 1), genericName: '茶碱', brandName: '茶碱', dosageForm: '缓释片', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '广州迈特兴华制药', unit: '盒', price: 22.0, stock: 383, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '呼吸系统' },
  { id: did('theophylline', 2), genericName: '茶碱', brandName: '茶碱', dosageForm: '缓释胶囊', spec: '0.2g', packageSpec: '24粒/盒', manufacturer: '常州四药制药', unit: '盒', price: 32.0, stock: 469, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '呼吸系统' },
  // 多索茶碱（多索茶碱）
  { id: did('doxofylline', 1), genericName: '多索茶碱', brandName: '多索茶碱', dosageForm: '片剂', spec: '0.2g', packageSpec: '12片/盒', manufacturer: '黑龙江福和华星制药', unit: '盒', price: 38.0, stock: 138, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '呼吸系统' },
  { id: did('doxofylline', 2), genericName: '多索茶碱', brandName: '多索茶碱', dosageForm: '注射液', spec: '0.2g/10ml', packageSpec: '6支/盒', manufacturer: '黑龙江福和华星制药', unit: '盒', price: 48.0, stock: 446, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g/10ml', category: '呼吸系统' },
  // 布地奈德（普米克令舒）
  { id: did('budesonide_resp', 1), genericName: '布地奈德', brandName: '普米克令舒', dosageForm: '雾化溶液', spec: '0.5mg/2ml', packageSpec: '5支/盒', manufacturer: '阿斯利康', unit: '盒', price: 58.0, stock: 279, defaultUsage: '雾化吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5mg/2ml', category: '呼吸系统' },
  { id: did('budesonide_resp', 2), genericName: '布地奈德', brandName: '普米克令舒', dosageForm: '雾化溶液', spec: '1mg/2ml', packageSpec: '5支/盒', manufacturer: '阿斯利康', unit: '盒', price: 88.0, stock: 389, defaultUsage: '雾化吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg/2ml', category: '呼吸系统' },
  // 氟替卡松（丙酸氟替卡松 / 辅舒酮）
  { id: did('fluticasone', 1), genericName: '氟替卡松', brandName: '辅舒酮', dosageForm: '气雾剂', spec: '125μg', packageSpec: '60揿/支', manufacturer: '葛兰素史克', unit: '盒', price: 128.0, stock: 341, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '125μg', category: '呼吸系统' },
  { id: did('fluticasone', 2), genericName: '氟替卡松', brandName: '丙酸氟替卡松', dosageForm: '气雾剂', spec: '50μg', packageSpec: '120揿/支', manufacturer: '葛兰素史克', unit: '盒', price: 88.0, stock: 269, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '50μg', category: '呼吸系统' },
  // 倍氯米松（丙酸倍氯米松 / 必可酮）
  { id: did('beclomethasone', 1), genericName: '倍氯米松', brandName: '必可酮', dosageForm: '气雾剂', spec: '250μg', packageSpec: '80揿/支', manufacturer: '葛兰素史克', unit: '盒', price: 48.0, stock: 272, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '250μg', category: '呼吸系统' },
  { id: did('beclomethasone', 2), genericName: '倍氯米松', brandName: '丙酸倍氯米松', dosageForm: '鼻喷雾剂', spec: '50μg', packageSpec: '200揿/支', manufacturer: '葛兰素史克', unit: '盒', price: 38.0, stock: 233, defaultUsage: '吸入', defaultFrequency: '每日2次(BID)', defaultDosage: '50μg', category: '呼吸系统' },
  // 孟鲁司特（孟鲁司特钠）
  { id: did('montelukast', 1), genericName: '孟鲁司特', brandName: '孟鲁司特钠', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '鲁南贝特制药', unit: '盒', price: 28.0, stock: 272, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '呼吸系统' },
  // 扎鲁司特（扎鲁司特）
  { id: did('zafirlukast', 1), genericName: '扎鲁司特', brandName: '扎鲁司特', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 68.0, stock: 157, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '呼吸系统' },
  // 色甘酸钠（色甘酸钠）
  { id: did('cromoglicate', 1), genericName: '色甘酸钠', brandName: '色甘酸钠', dosageForm: '气雾剂', spec: '3.5mg', packageSpec: '200揿/支', manufacturer: '上海信谊药厂', unit: '盒', price: 28.0, stock: 398, defaultUsage: '吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '3.5mg', category: '呼吸系统' },
  // 酮替芬（富马酸酮替芬 / 酮替芬）
  { id: did('ketotifen', 1), genericName: '酮替芬', brandName: '富马酸酮替芬', dosageForm: '片剂', spec: '1mg', packageSpec: '60片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 296, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '呼吸系统' },
  { id: did('ketotifen', 2), genericName: '酮替芬', brandName: '酮替芬', dosageForm: '鼻喷雾剂', spec: '0.15%', packageSpec: '10ml/支', manufacturer: '北京双鹤药业', unit: '盒', price: 22.0, stock: 290, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.15%', category: '呼吸系统' },
  // 右美沙芬（右美沙芬愈创甘油醚 / 氢溴酸右美沙芬）
  { id: did('dextromethorphan', 1), genericName: '右美沙芬', brandName: '氢溴酸右美沙芬', dosageForm: '糖浆', spec: '0.15%', packageSpec: '100ml/瓶', manufacturer: '哈尔滨泰华药业', unit: '盒', price: 18.0, stock: 496, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.15%', category: '呼吸系统' },
  { id: did('dextromethorphan', 2), genericName: '右美沙芬', brandName: '右美沙芬愈创甘油醚', dosageForm: '糖浆', spec: '复方', packageSpec: '100ml/瓶', manufacturer: '上海强生制药', unit: '盒', price: 28.0, stock: 121, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '复方', category: '呼吸系统' },
  // 喷托维林（咳必清 / 枸橼酸喷托维林）
  { id: did('pentoxyverine', 1), genericName: '喷托维林', brandName: '咳必清', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 463, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '呼吸系统' },
  { id: did('pentoxyverine', 2), genericName: '喷托维林', brandName: '枸橼酸喷托维林', dosageForm: '糖浆', spec: '0.2%', packageSpec: '100ml/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 12.0, stock: 406, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2%', category: '呼吸系统' },
  // 可待因（磷酸可待因）
  { id: did('codeine', 1), genericName: '可待因', brandName: '磷酸可待因', dosageForm: '片剂', spec: '30mg', packageSpec: '20片/盒', manufacturer: '青海制药', unit: '盒', price: 28.0, stock: 274, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '呼吸系统' },
  { id: did('codeine', 2), genericName: '可待因', brandName: '磷酸可待因', dosageForm: '糖浆', spec: '0.5%', packageSpec: '100ml/瓶', manufacturer: '北京双鹤药业', unit: '盒', price: 26.0, stock: 318, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5%', category: '呼吸系统' },
  // 溴己新（盐酸溴己新 / 盐酸溴己新葡萄糖）
  { id: did('bromhexine', 1), genericName: '溴己新', brandName: '盐酸溴己新', dosageForm: '片剂', spec: '8mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 324, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '8mg', category: '呼吸系统' },
  { id: did('bromhexine', 2), genericName: '溴己新', brandName: '盐酸溴己新葡萄糖', dosageForm: '注射液', spec: '4mg/100ml', packageSpec: '1瓶/瓶', manufacturer: '山西振东制药', unit: '盒', price: 26.0, stock: 409, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg/100ml', category: '呼吸系统' },
  // 乙酰半胱氨酸（乙酰半胱氨酸）
  { id: did('acetylcysteine', 1), genericName: '乙酰半胱氨酸', brandName: '乙酰半胱氨酸', dosageForm: '颗粒', spec: '0.2g', packageSpec: '12袋/盒', manufacturer: '浙江华海药业', unit: '盒', price: 38.0, stock: 381, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '呼吸系统' },
  // 羧甲司坦（羧甲司坦）
  { id: did('carbocisteine', 1), genericName: '羧甲司坦', brandName: '羧甲司坦', dosageForm: '口服溶液', spec: '0.5g/10ml', packageSpec: '10支/盒', manufacturer: '北京双鹤药业', unit: '盒', price: 38.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g/10ml', category: '呼吸系统' },
  { id: did('carbocisteine', 2), genericName: '羧甲司坦', brandName: '羧甲司坦', dosageForm: '片剂', spec: '0.25g', packageSpec: '24片/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 18.0, stock: 274, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '呼吸系统' },
  // 厄多司坦（厄多司坦）
  { id: did('erdosteine', 1), genericName: '厄多司坦', brandName: '厄多司坦', dosageForm: '胶囊', spec: '0.3g', packageSpec: '12粒/盒', manufacturer: '山东罗欣药业', unit: '盒', price: 58.0, stock: 239, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '呼吸系统' },
  // 愈创甘油醚（愈创甘油醚）
  { id: did('guaifenesin', 1), genericName: '愈创甘油醚', brandName: '愈创甘油醚', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 15.0, stock: 483, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '呼吸系统' },
  { id: did('guaifenesin', 2), genericName: '愈创甘油醚', brandName: '愈创甘油醚', dosageForm: '糖浆', spec: '1%', packageSpec: '100ml/瓶', manufacturer: '哈药集团制药总厂', unit: '盒', price: 16.0, stock: 185, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1%', category: '呼吸系统' },
  // 复方甘草（复方甘草 / 复方甘草合剂）
  { id: did('licorice_mixture', 1), genericName: '复方甘草', brandName: '复方甘草合剂', dosageForm: '合剂', spec: '100ml', packageSpec: '1瓶/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 207, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100ml', category: '呼吸系统' },
  { id: did('licorice_mixture', 2), genericName: '复方甘草', brandName: '复方甘草', dosageForm: '口服溶液', spec: '100ml', packageSpec: '1瓶/瓶', manufacturer: '北京双鹤药业', unit: '盒', price: 15.0, stock: 259, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100ml', category: '呼吸系统' },
  // 桉柠蒎（桉柠蒎）
  { id: did('eucalyptol', 1), genericName: '桉柠蒎', brandName: '桉柠蒎', dosageForm: '肠溶软胶囊', spec: '0.3g', packageSpec: '18粒/盒', manufacturer: '北京九和药业', unit: '盒', price: 42.0, stock: 292, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '呼吸系统' },
  // 标准桃金娘油（标准桃金娘油）
  { id: did('myrtol', 1), genericName: '标准桃金娘油', brandName: '标准桃金娘油', dosageForm: '肠溶胶囊', spec: '0.3g', packageSpec: '20粒/盒', manufacturer: '德国希尔制药', unit: '盒', price: 48.0, stock: 174, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '呼吸系统' },
  // 猪肺磷脂（固尔苏）
  { id: did('poractant', 1), genericName: '猪肺磷脂', brandName: '固尔苏', dosageForm: '注射液', spec: '120mg/1.5ml', packageSpec: '1支/盒', manufacturer: '意大利凯西制药', unit: '盒', price: 3880.0, stock: 228, defaultUsage: '气管内滴入', defaultFrequency: '单次给药', defaultDosage: '120mg/1.5ml', category: '呼吸系统' },

  // ===== 内分泌（扩充） =====
  // 胰岛素（普通胰岛素）
  { id: did('insulin_regular', 1), genericName: '胰岛素', brandName: '普通胰岛素', dosageForm: '注射液', spec: '400IU/10ml', packageSpec: '1支/瓶', manufacturer: '江苏万邦生化', unit: '盒', price: 28.0, stock: 360, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '400IU/10ml', category: '内分泌' },
  { id: did('insulin_regular', 2), genericName: '胰岛素', brandName: '普通胰岛素', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 58.0, stock: 411, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 低精蛋白锌胰岛素（低精蛋白锌胰岛素NPH）
  { id: did('insulin_nph', 1), genericName: '低精蛋白锌胰岛素', brandName: '低精蛋白锌胰岛素NPH', dosageForm: '注射液', spec: '400IU/10ml', packageSpec: '1支/瓶', manufacturer: '江苏万邦生化', unit: '盒', price: 48.0, stock: 206, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '400IU/10ml', category: '内分泌' },
  // 预混胰岛素（精蛋白生物合成人胰岛素30R / 精蛋白锌重组人胰岛素混合50R）
  { id: did('insulin_premix', 1), genericName: '预混胰岛素', brandName: '精蛋白生物合成人胰岛素30R', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 58.0, stock: 189, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '300IU/3ml', category: '内分泌' },
  { id: did('insulin_premix', 2), genericName: '预混胰岛素', brandName: '精蛋白锌重组人胰岛素混合50R', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '礼来苏州制药', unit: '盒', price: 62.0, stock: 498, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 门冬胰岛素（门冬胰岛素30）
  { id: did('insulin_aspart', 1), genericName: '门冬胰岛素', brandName: '门冬胰岛素30', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 72.0, stock: 425, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 赖脯胰岛素（优泌乐25）
  { id: did('insulin_lispro', 1), genericName: '赖脯胰岛素', brandName: '优泌乐25', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '礼来苏州制药', unit: '盒', price: 72.0, stock: 443, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 甘精胰岛素（长秀霖）
  { id: did('insulin_glargine', 1), genericName: '甘精胰岛素', brandName: '长秀霖', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '甘李药业', unit: '盒', price: 68.0, stock: 255, defaultUsage: '皮下注射', defaultFrequency: '每晚1次(QN)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 德谷胰岛素（德谷胰岛素）
  { id: did('insulin_degludec', 1), genericName: '德谷胰岛素', brandName: '德谷胰岛素', dosageForm: '注射液', spec: '300IU/3ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 168.0, stock: 218, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '300IU/3ml', category: '内分泌' },
  // 苯乙双胍（苯乙双胍）
  { id: did('phenformin', 1), genericName: '苯乙双胍', brandName: '苯乙双胍', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 243, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '内分泌' },
  // 格列本脲（优降糖 / 格列本脲）
  { id: did('glibenclamide', 1), genericName: '格列本脲', brandName: '优降糖', dosageForm: '片剂', spec: '2.5mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 439, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '内分泌' },
  { id: did('glibenclamide', 2), genericName: '格列本脲', brandName: '格列本脲', dosageForm: '片剂', spec: '2.5mg', packageSpec: '100片/瓶', manufacturer: '天津力生制药', unit: '盒', price: 6.0, stock: 172, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '内分泌' },
  // 瑞格列奈（瑞格列奈 / 诺和龙）
  { id: did('repaglinide', 1), genericName: '瑞格列奈', brandName: '诺和龙', dosageForm: '片剂', spec: '1mg', packageSpec: '30片/盒', manufacturer: '诺和诺德', unit: '盒', price: 68.0, stock: 145, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('repaglinide', 2), genericName: '瑞格列奈', brandName: '瑞格列奈', dosageForm: '片剂', spec: '0.5mg', packageSpec: '30片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 32.0, stock: 400, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '内分泌' },
  // 那格列奈（唐力 / 那格列奈）
  { id: did('nateglinide', 1), genericName: '那格列奈', brandName: '唐力', dosageForm: '片剂', spec: '0.12g', packageSpec: '12片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 42.0, stock: 228, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.12g', category: '内分泌' },
  { id: did('nateglinide', 2), genericName: '那格列奈', brandName: '那格列奈', dosageForm: '片剂', spec: '0.12g', packageSpec: '24片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 32.0, stock: 214, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.12g', category: '内分泌' },
  // 伏格列波糖（伏格列波糖）
  { id: did('voglibose', 1), genericName: '伏格列波糖', brandName: '伏格列波糖', dosageForm: '片剂', spec: '0.2mg', packageSpec: '30片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 32.0, stock: 254, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2mg', category: '内分泌' },
  // 米格列醇（米格列醇）
  { id: did('miglitol', 1), genericName: '米格列醇', brandName: '米格列醇', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 68.0, stock: 472, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  // 罗格列酮（文迪雅 / 马来酸罗格列酮）
  { id: did('rosiglitazone', 1), genericName: '罗格列酮', brandName: '文迪雅', dosageForm: '片剂', spec: '4mg', packageSpec: '7片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 48.0, stock: 467, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '内分泌' },
  { id: did('rosiglitazone', 2), genericName: '罗格列酮', brandName: '马来酸罗格列酮', dosageForm: '片剂', spec: '4mg', packageSpec: '14片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 32.0, stock: 266, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '内分泌' },
  // 吡格列酮（盐酸吡格列酮 / 艾可拓）
  { id: did('pioglitazone', 1), genericName: '吡格列酮', brandName: '艾可拓', dosageForm: '片剂', spec: '15mg', packageSpec: '7片/盒', manufacturer: '天津武田药品', unit: '盒', price: 58.0, stock: 450, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15mg', category: '内分泌' },
  { id: did('pioglitazone', 2), genericName: '吡格列酮', brandName: '盐酸吡格列酮', dosageForm: '片剂', spec: '15mg', packageSpec: '14片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 32.0, stock: 335, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15mg', category: '内分泌' },
  // 西格列汀（捷诺维 / 磷酸西格列汀）
  { id: did('sitagliptin', 1), genericName: '西格列汀', brandName: '捷诺维', dosageForm: '片剂', spec: '0.1g', packageSpec: '14片/盒', manufacturer: '杭州默沙东', unit: '盒', price: 128.0, stock: 371, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '内分泌' },
  { id: did('sitagliptin', 2), genericName: '西格列汀', brandName: '磷酸西格列汀', dosageForm: '片剂', spec: '0.1g', packageSpec: '14片/盒', manufacturer: '正大天晴', unit: '盒', price: 48.0, stock: 448, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '内分泌' },
  // 沙格列汀（沙格列汀）
  { id: did('saxagliptin', 1), genericName: '沙格列汀', brandName: '沙格列汀', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 48.0, stock: 246, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  // 维格列汀（维格列汀）
  { id: did('vildagliptin', 1), genericName: '维格列汀', brandName: '维格列汀', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 48.0, stock: 274, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '内分泌' },
  // 利格列汀（利格列汀 / 欧唐宁）
  { id: did('linagliptin', 1), genericName: '利格列汀', brandName: '欧唐宁', dosageForm: '片剂', spec: '5mg', packageSpec: '7片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 68.0, stock: 206, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('linagliptin', 2), genericName: '利格列汀', brandName: '利格列汀', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '正大天晴', unit: '盒', price: 48.0, stock: 225, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  // 阿格列汀（苯甲酸阿格列汀）
  { id: did('alogliptin', 1), genericName: '阿格列汀', brandName: '苯甲酸阿格列汀', dosageForm: '片剂', spec: '25mg', packageSpec: '14片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 88.0, stock: 461, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '25mg', category: '内分泌' },
  // 达格列净（安达唐 / 达格列净）
  { id: did('dapagliflozin', 1), genericName: '达格列净', brandName: '安达唐', dosageForm: '片剂', spec: '10mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 168.0, stock: 218, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('dapagliflozin', 2), genericName: '达格列净', brandName: '达格列净', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '鲁南贝特制药', unit: '盒', price: 68.0, stock: 260, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '内分泌' },
  // 恩格列净（恩格列净 / 欧唐静）
  { id: did('empagliflozin', 1), genericName: '恩格列净', brandName: '欧唐静', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 118.0, stock: 430, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('empagliflozin', 2), genericName: '恩格列净', brandName: '恩格列净', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 58.0, stock: 353, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '内分泌' },
  // 卡格列净（卡格列净 / 怡可安）
  { id: did('canagliflozin', 1), genericName: '卡格列净', brandName: '怡可安', dosageForm: '片剂', spec: '0.1g', packageSpec: '10片/盒', manufacturer: '西安杨森', unit: '盒', price: 98.0, stock: 127, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '内分泌' },
  { id: did('canagliflozin', 2), genericName: '卡格列净', brandName: '卡格列净', dosageForm: '片剂', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '正大天晴', unit: '盒', price: 48.0, stock: 192, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '内分泌' },
  // 艾塞那肽（百泌达）
  { id: did('exenatide', 1), genericName: '艾塞那肽', brandName: '百泌达', dosageForm: '注射液', spec: '10μg/2.4ml', packageSpec: '1支/盒', manufacturer: '礼来苏州制药', unit: '盒', price: 588.0, stock: 351, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '10μg/2.4ml', category: '内分泌' },
  // 利拉鲁肽（诺和力）
  { id: did('liraglutide', 1), genericName: '利拉鲁肽', brandName: '诺和力', dosageForm: '注射液', spec: '18mg/3ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 398.0, stock: 378, defaultUsage: '皮下注射', defaultFrequency: '每日1次(QD)', defaultDosage: '18mg/3ml', category: '内分泌' },
  // 度拉糖肽（度易达）
  { id: did('dulaglutide', 1), genericName: '度拉糖肽', brandName: '度易达', dosageForm: '注射液', spec: '1.5mg/0.5ml', packageSpec: '1支/盒', manufacturer: '礼来苏州制药', unit: '盒', price: 488.0, stock: 357, defaultUsage: '皮下注射', defaultFrequency: '每周1次', defaultDosage: '1.5mg/0.5ml', category: '内分泌' },
  // 司美格鲁肽（诺和泰）
  { id: did('semaglutide', 1), genericName: '司美格鲁肽', brandName: '诺和泰', dosageForm: '注射液', spec: '1.34mg/1.5ml', packageSpec: '1支/支', manufacturer: '诺和诺德', unit: '盒', price: 688.0, stock: 362, defaultUsage: '皮下注射', defaultFrequency: '每周1次', defaultDosage: '1.34mg/1.5ml', category: '内分泌' },
  // 贝那鲁肽（贝那鲁肽）
  { id: did('benaglutide', 1), genericName: '贝那鲁肽', brandName: '贝那鲁肽', dosageForm: '注射液', spec: '0.1mg/0.4ml', packageSpec: '1支/盒', manufacturer: '上海仁会生物', unit: '盒', price: 288.0, stock: 105, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1mg/0.4ml', category: '内分泌' },
  // 聚乙二醇洛塞那肽（聚乙二醇洛塞那肽）
  { id: did('peg_loxenatide', 1), genericName: '聚乙二醇洛塞那肽', brandName: '聚乙二醇洛塞那肽', dosageForm: '注射液', spec: '0.2mg/0.5ml', packageSpec: '1支/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 388.0, stock: 353, defaultUsage: '皮下注射', defaultFrequency: '每周1次', defaultDosage: '0.2mg/0.5ml', category: '内分泌' },
  // 甲状腺片（甲状腺片）
  { id: did('thyroid_tablet', 1), genericName: '甲状腺片', brandName: '甲状腺片', dosageForm: '片剂', spec: '40mg', packageSpec: '100片/瓶', manufacturer: '上海长城药业', unit: '盒', price: 18.0, stock: 308, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('thyroid_tablet', 2), genericName: '甲状腺片', brandName: '甲状腺片', dosageForm: '片剂', spec: '60mg', packageSpec: '100片/瓶', manufacturer: '山东维尔康制药', unit: '盒', price: 22.0, stock: 261, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '内分泌' },
  // 丙硫氧嘧啶（丙硫氧嘧啶）
  { id: did('ptu', 1), genericName: '丙硫氧嘧啶', brandName: '丙硫氧嘧啶', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 488, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('ptu', 2), genericName: '丙硫氧嘧啶', brandName: '丙硫氧嘧啶', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 26.0, stock: 415, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '内分泌' },
  // 碘化钾（复方碘溶液 / 碘化钾）
  { id: did('potassium_iodide', 1), genericName: '碘化钾', brandName: '碘化钾', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 22.0, stock: 299, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('potassium_iodide', 2), genericName: '碘化钾', brandName: '复方碘溶液', dosageForm: '溶液剂', spec: '10ml', packageSpec: '1瓶/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 394, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '内分泌' },
  // 戊酸雌二醇（补佳乐 / 雌二醇凝胶）
  { id: did('estradiol', 1), genericName: '戊酸雌二醇', brandName: '补佳乐', dosageForm: '片剂', spec: '1mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 38.0, stock: 500, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('estradiol', 2), genericName: '戊酸雌二醇', brandName: '雌二醇凝胶', dosageForm: '凝胶', spec: '0.06%', packageSpec: '30g/支', manufacturer: '江苏康缘药业', unit: '盒', price: 58.0, stock: 204, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.06%', category: '内分泌' },
  // 结合雌激素（倍美力）
  { id: did('conjugated_estrogen', 1), genericName: '结合雌激素', brandName: '倍美力', dosageForm: '片剂', spec: '0.625mg', packageSpec: '28片/盒', manufacturer: '惠氏制药', unit: '盒', price: 58.0, stock: 465, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.625mg', category: '内分泌' },
  // 黄体酮（黄体酮）
  { id: did('progesterone', 1), genericName: '黄体酮', brandName: '黄体酮', dosageForm: '胶囊', spec: '50mg', packageSpec: '24粒/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 42.0, stock: 195, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('progesterone', 2), genericName: '黄体酮', brandName: '黄体酮', dosageForm: '注射液', spec: '20mg/1ml', packageSpec: '10支/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 18.0, stock: 172, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg/1ml', category: '内分泌' },
  // 地屈孕酮（地屈孕酮 / 达芙通）
  { id: did('dydrogesterone', 1), genericName: '地屈孕酮', brandName: '达芙通', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '雅培制药', unit: '盒', price: 78.0, stock: 116, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('dydrogesterone', 2), genericName: '地屈孕酮', brandName: '地屈孕酮', dosageForm: '片剂', spec: '10mg', packageSpec: '20片/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 48.0, stock: 196, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '内分泌' },
  // 甲羟孕酮（醋酸甲羟孕酮）
  { id: did('medroxyprogesterone', 1), genericName: '甲羟孕酮', brandName: '醋酸甲羟孕酮', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '盒', price: 22.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  { id: did('medroxyprogesterone', 2), genericName: '甲羟孕酮', brandName: '醋酸甲羟孕酮', dosageForm: '片剂', spec: '0.25g', packageSpec: '30片/瓶', manufacturer: '普强苏州制药', unit: '盒', price: 88.0, stock: 464, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25g', category: '内分泌' },
  // 甲地孕酮（醋酸甲地孕酮）
  { id: did('megestrol', 1), genericName: '甲地孕酮', brandName: '醋酸甲地孕酮', dosageForm: '分散片', spec: '0.16g', packageSpec: '30片/盒', manufacturer: '青岛国海生物', unit: '盒', price: 388.0, stock: 269, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.16g', category: '内分泌' },
  // 炔雌醇（炔雌醇）
  { id: did('ethinylestradiol', 1), genericName: '炔雌醇', brandName: '炔雌醇', dosageForm: '片剂', spec: '12.5μg', packageSpec: '60片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 323, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '12.5μg', category: '内分泌' },
  // 睾酮（丙酸睾酮 / 安特尔）
  { id: did('testosterone', 1), genericName: '睾酮', brandName: '安特尔', dosageForm: '软胶囊', spec: '40mg', packageSpec: '20粒/盒', manufacturer: '南京欧加农制药', unit: '盒', price: 88.0, stock: 482, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('testosterone', 2), genericName: '睾酮', brandName: '丙酸睾酮', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 28.0, stock: 189, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg/1ml', category: '内分泌' },
  // 苯丙酸诺龙（苯丙酸诺龙）
  { id: did('nandrolone', 1), genericName: '苯丙酸诺龙', brandName: '苯丙酸诺龙', dosageForm: '注射液', spec: '25mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 18.0, stock: 456, defaultUsage: '肌内注射', defaultFrequency: '每周1次', defaultDosage: '25mg/1ml', category: '内分泌' },
  // 达那唑（达那唑）
  { id: did('danazol', 1), genericName: '达那唑', brandName: '达那唑', dosageForm: '胶囊', spec: '0.2g', packageSpec: '30粒/盒', manufacturer: '江苏联环药业', unit: '盒', price: 68.0, stock: 116, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '内分泌' },
  // 氯米芬（枸橼酸氯米芬）
  { id: did('clomiphene', 1), genericName: '氯米芬', brandName: '枸橼酸氯米芬', dosageForm: '胶囊', spec: '50mg', packageSpec: '10粒/盒', manufacturer: '塞浦路斯高特制药', unit: '盒', price: 32.0, stock: 156, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  // 他莫昔芬（枸橼酸他莫昔芬）
  { id: did('tamoxifen', 1), genericName: '他莫昔芬', brandName: '枸橼酸他莫昔芬', dosageForm: '片剂', spec: '10mg', packageSpec: '60片/瓶', manufacturer: '上海复旦复华药业', unit: '盒', price: 58.0, stock: 109, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '内分泌' },
  // 短效口服避孕药（优思明 / 妈富隆 / 达英-35）
  { id: did('ocp_short', 1), genericName: '短效口服避孕药', brandName: '妈富隆', dosageForm: '片剂', spec: '复方', packageSpec: '21片/盒', manufacturer: '荷兰欧加农', unit: '盒', price: 48.0, stock: 175, defaultUsage: '口服', defaultFrequency: '每日1片', defaultDosage: '复方', category: '内分泌' },
  { id: did('ocp_short', 2), genericName: '短效口服避孕药', brandName: '优思明', dosageForm: '片剂', spec: '复方', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 68.0, stock: 303, defaultUsage: '口服', defaultFrequency: '每日1片', defaultDosage: '复方', category: '内分泌' },
  { id: did('ocp_short', 3), genericName: '短效口服避孕药', brandName: '达英-35', dosageForm: '片剂', spec: '复方', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 58.0, stock: 381, defaultUsage: '口服', defaultFrequency: '每日1片', defaultDosage: '复方', category: '内分泌' },
  // 左炔诺孕酮（毓婷 / 金毓婷）
  { id: did('levonorgestrel', 1), genericName: '左炔诺孕酮', brandName: '毓婷', dosageForm: '片剂', spec: '0.75mg', packageSpec: '2片/盒', manufacturer: '北京紫竹药业', unit: '盒', price: 22.0, stock: 410, defaultUsage: '口服', defaultFrequency: '单次给药', defaultDosage: '0.75mg', category: '内分泌' },
  { id: did('levonorgestrel', 2), genericName: '左炔诺孕酮', brandName: '金毓婷', dosageForm: '片剂', spec: '1.5mg', packageSpec: '1片/盒', manufacturer: '北京紫竹药业', unit: '盒', price: 18.0, stock: 221, defaultUsage: '口服', defaultFrequency: '单次给药', defaultDosage: '1.5mg', category: '内分泌' },
  // 溴隐亭（甲磺酸溴隐亭）
  { id: did('bromocriptine', 1), genericName: '溴隐亭', brandName: '甲磺酸溴隐亭', dosageForm: '片剂', spec: '2.5mg', packageSpec: '30片/盒', manufacturer: '匈牙利吉瑞制药', unit: '盒', price: 88.0, stock: 482, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '内分泌' },
  // 卡麦角林（卡麦角林）
  { id: did('cabergoline', 1), genericName: '卡麦角林', brandName: '卡麦角林', dosageForm: '片剂', spec: '0.5mg', packageSpec: '8片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 288.0, stock: 289, defaultUsage: '口服', defaultFrequency: '每周1次', defaultDosage: '0.5mg', category: '内分泌' },
  // 生长激素（重组人生长激素）
  { id: did('somatropin', 1), genericName: '生长激素', brandName: '重组人生长激素', dosageForm: '注射液', spec: '4IU/1ml', packageSpec: '1支/盒', manufacturer: '长春金赛药业', unit: '盒', price: 288.0, stock: 162, defaultUsage: '皮下注射', defaultFrequency: '每晚1次(QN)', defaultDosage: '4IU/1ml', category: '内分泌' },
  { id: did('somatropin', 2), genericName: '生长激素', brandName: '重组人生长激素', dosageForm: '注射液', spec: '10IU/1ml', packageSpec: '1支/盒', manufacturer: '安徽安科生物', unit: '盒', price: 588.0, stock: 228, defaultUsage: '皮下注射', defaultFrequency: '每晚1次(QN)', defaultDosage: '10IU/1ml', category: '内分泌' },
  // 泼尼松（醋酸泼尼松）
  { id: did('prednisone', 1), genericName: '泼尼松', brandName: '醋酸泼尼松', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '盒', price: 12.0, stock: 163, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('prednisone', 2), genericName: '泼尼松', brandName: '醋酸泼尼松', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '天津天药药业', unit: '盒', price: 10.0, stock: 161, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  // 地塞米松（地塞米松 / 地塞米松磷酸钠）
  { id: did('dexamethasone', 1), genericName: '地塞米松', brandName: '地塞米松', dosageForm: '片剂', spec: '0.75mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '盒', price: 12.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.75mg', category: '内分泌' },
  { id: did('dexamethasone', 2), genericName: '地塞米松', brandName: '地塞米松磷酸钠', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 10.0, stock: 203, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg/1ml', category: '内分泌' },
  // 甲泼尼龙（注射用甲泼尼龙琥珀酸钠 / 美卓乐）
  { id: did('methylprednisolone', 1), genericName: '甲泼尼龙', brandName: '美卓乐', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 48.0, stock: 221, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '内分泌' },
  { id: did('methylprednisolone', 2), genericName: '甲泼尼龙', brandName: '注射用甲泼尼龙琥珀酸钠', dosageForm: '注射剂', spec: '40mg', packageSpec: '1支/瓶', manufacturer: '辉瑞制药', unit: '盒', price: 38.0, stock: 433, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '内分泌' },
  // 氢化可的松（氢化可的松）
  { id: did('hydrocortisone', 1), genericName: '氢化可的松', brandName: '氢化可的松', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '天津天药药业', unit: '盒', price: 18.0, stock: 407, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '内分泌' },
  { id: did('hydrocortisone', 2), genericName: '氢化可的松', brandName: '氢化可的松', dosageForm: '注射液', spec: '25mg/5ml', packageSpec: '5支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 22.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg/5ml', category: '内分泌' },
  // 倍他米松（倍他米松）
  { id: did('betamethasone', 1), genericName: '倍他米松', brandName: '倍他米松', dosageForm: '片剂', spec: '0.5mg', packageSpec: '100片/瓶', manufacturer: '天津天药药业', unit: '盒', price: 18.0, stock: 397, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '内分泌' },
  // 曲安奈德（醋酸曲安奈德）
  { id: did('triamcinolone', 1), genericName: '曲安奈德', brandName: '醋酸曲安奈德', dosageForm: '注射液', spec: '40mg/1ml', packageSpec: '1支/盒', manufacturer: '昆明积大制药', unit: '盒', price: 18.0, stock: 391, defaultUsage: '肌内注射', defaultFrequency: '每月1次', defaultDosage: '40mg/1ml', category: '内分泌' },

  // ===== 神经系统（扩充） =====
  // 苯妥英钠（苯妥英钠）
  { id: did('phenytoin', 1), genericName: '苯妥英钠', brandName: '苯妥英钠', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 22.0, stock: 435, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '神经系统' },
  { id: did('phenytoin', 2), genericName: '苯妥英钠', brandName: '苯妥英钠', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 16.0, stock: 351, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '神经系统' },
  // 乙琥胺（乙琥胺）
  { id: did('ethosuximide', 1), genericName: '乙琥胺', brandName: '乙琥胺', dosageForm: '糖浆', spec: '5%', packageSpec: '100ml/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 88.0, stock: 283, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '5%', category: '神经系统' },
  // 苯巴比妥（苯巴比妥 / 苯巴比妥钠）
  { id: did('phenobarbital', 1), genericName: '苯巴比妥', brandName: '苯巴比妥', dosageForm: '片剂', spec: '30mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 167, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '30mg', category: '神经系统', controlledSubstance: '第二类' },
  { id: did('phenobarbital', 2), genericName: '苯巴比妥', brandName: '苯巴比妥钠', dosageForm: '注射剂', spec: '0.1g', packageSpec: '1支/瓶', manufacturer: '天津金耀药业', unit: '盒', price: 8.0, stock: 201, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '0.1g', category: '神经系统', controlledSubstance: '第二类' },
  // 扑米酮（扑米酮）
  { id: did('primidone', 1), genericName: '扑米酮', brandName: '扑米酮', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 48.0, stock: 353, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '神经系统' },
  { id: did('primidone', 2), genericName: '扑米酮', brandName: '扑米酮', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 32.0, stock: 306, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '神经系统' },
  // 左乙拉西坦（左乙拉西坦 / 开浦兰）
  { id: did('levetiracetam', 1), genericName: '左乙拉西坦', brandName: '开浦兰', dosageForm: '片剂', spec: '0.5g', packageSpec: '30片/盒', manufacturer: '优时比制药', unit: '盒', price: 168.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '神经系统' },
  { id: did('levetiracetam', 2), genericName: '左乙拉西坦', brandName: '左乙拉西坦', dosageForm: '片剂', spec: '0.25g', packageSpec: '30片/盒', manufacturer: '浙江京新药业', unit: '盒', price: 42.0, stock: 264, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '神经系统' },
  { id: did('levetiracetam', 3), genericName: '左乙拉西坦', brandName: '左乙拉西坦', dosageForm: '口服溶液', spec: '10%', packageSpec: '300ml/瓶', manufacturer: '优时比制药', unit: '盒', price: 128.0, stock: 288, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10%', category: '神经系统' },
  // 普瑞巴林（乐瑞卡 / 普瑞巴林）
  { id: did('pregabalin', 1), genericName: '普瑞巴林', brandName: '乐瑞卡', dosageForm: '胶囊', spec: '75mg', packageSpec: '8粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 78.0, stock: 237, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '75mg', category: '神经系统' },
  { id: did('pregabalin', 2), genericName: '普瑞巴林', brandName: '普瑞巴林', dosageForm: '胶囊', spec: '75mg', packageSpec: '20粒/盒', manufacturer: '齐鲁制药', unit: '盒', price: 48.0, stock: 187, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '75mg', category: '神经系统' },
  // 多巴丝肼（美多芭）
  { id: did('levodopa_benserazide', 1), genericName: '多巴丝肼', brandName: '美多芭', dosageForm: '片剂', spec: '0.25g', packageSpec: '40片/盒', manufacturer: '上海罗氏制药', unit: '盒', price: 88.0, stock: 195, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25g', category: '神经系统' },
  { id: did('levodopa_benserazide', 2), genericName: '多巴丝肼', brandName: '美多芭', dosageForm: '片剂', spec: '0.125g', packageSpec: '40片/盒', manufacturer: '上海罗氏制药', unit: '盒', price: 68.0, stock: 418, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.125g', category: '神经系统' },
  // 卡左双多巴（息宁）
  { id: did('levodopa_carbidopa', 1), genericName: '卡左双多巴', brandName: '息宁', dosageForm: '控释片', spec: '50mg/200mg', packageSpec: '30片/盒', manufacturer: '杭州默沙东', unit: '盒', price: 88.0, stock: 215, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg/200mg', category: '神经系统' },
  // 培高利特（培高利特）
  { id: did('pergolide', 1), genericName: '培高利特', brandName: '培高利特', dosageForm: '片剂', spec: '50μg', packageSpec: '30片/盒', manufacturer: '天津华津制药', unit: '盒', price: 128.0, stock: 111, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50μg', category: '神经系统' },
  // 吡贝地尔（泰舒达）
  { id: did('piribedil', 1), genericName: '吡贝地尔', brandName: '泰舒达', dosageForm: '缓释片', spec: '50mg', packageSpec: '30片/盒', manufacturer: '施维雅(天津)', unit: '盒', price: 98.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '神经系统' },
  // 普拉克索（普拉克索 / 森福罗）
  { id: did('pramipexole', 1), genericName: '普拉克索', brandName: '森福罗', dosageForm: '片剂', spec: '0.25mg', packageSpec: '30片/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 88.0, stock: 459, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25mg', category: '神经系统' },
  { id: did('pramipexole', 2), genericName: '普拉克索', brandName: '普拉克索', dosageForm: '片剂', spec: '1mg', packageSpec: '30片/盒', manufacturer: '浙江京新药业', unit: '盒', price: 68.0, stock: 373, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1mg', category: '神经系统' },
  // 罗匹尼罗（罗匹尼罗）
  { id: did('ropinirole', 1), genericName: '罗匹尼罗', brandName: '罗匹尼罗', dosageForm: '片剂', spec: '0.25mg', packageSpec: '21片/盒', manufacturer: '葛兰素史克', unit: '盒', price: 98.0, stock: 136, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25mg', category: '神经系统' },
  // 司来吉兰（盐酸司来吉兰）
  { id: did('selegiline', 1), genericName: '司来吉兰', brandName: '盐酸司来吉兰', dosageForm: '片剂', spec: '5mg', packageSpec: '30片/盒', manufacturer: '山东绿叶制药', unit: '盒', price: 68.0, stock: 277, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '5mg', category: '神经系统' },
  // 雷沙吉兰（甲磺酸雷沙吉兰）
  { id: did('rasagiline', 1), genericName: '雷沙吉兰', brandName: '甲磺酸雷沙吉兰', dosageForm: '片剂', spec: '1mg', packageSpec: '30片/盒', manufacturer: '丹麦灵北制药', unit: '盒', price: 288.0, stock: 393, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '神经系统' },
  // 恩他卡朋（珂丹）
  { id: did('entacapone', 1), genericName: '恩他卡朋', brandName: '珂丹', dosageForm: '片剂', spec: '0.2g', packageSpec: '30片/盒', manufacturer: '诺华制药', unit: '盒', price: 188.0, stock: 286, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '神经系统' },
  // 托卡朋（托卡朋）
  { id: did('tolcapone', 1), genericName: '托卡朋', brandName: '托卡朋', dosageForm: '片剂', spec: '0.1g', packageSpec: '30片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 188.0, stock: 466, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '神经系统' },
  // 苯海索（盐酸苯海索）
  { id: did('trihexyphenidyl', 1), genericName: '苯海索', brandName: '盐酸苯海索', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '常州制药厂', unit: '盒', price: 10.0, stock: 321, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '神经系统' },
  // 桂哌齐特（马来酸桂哌齐特）
  { id: did('cinepazide', 1), genericName: '桂哌齐特', brandName: '马来酸桂哌齐特', dosageForm: '注射液', spec: '0.32g/10ml', packageSpec: '1支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 88.0, stock: 132, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.32g/10ml', category: '神经系统' },
  // 丁苯酞（丁苯酞氯化钠 / 恩必普）
  { id: did('butylphthalide', 1), genericName: '丁苯酞', brandName: '恩必普', dosageForm: '软胶囊', spec: '0.1g', packageSpec: '24粒/盒', manufacturer: '石药集团恩必普药业', unit: '盒', price: 268.0, stock: 376, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '神经系统' },
  { id: did('butylphthalide', 2), genericName: '丁苯酞', brandName: '丁苯酞氯化钠', dosageForm: '注射液', spec: '25mg/100ml', packageSpec: '1瓶/瓶', manufacturer: '石药集团恩必普药业', unit: '盒', price: 188.0, stock: 412, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg/100ml', category: '神经系统' },
  // 依达拉奉（依达拉奉 / 依达拉奉右莰醇）
  { id: did('edaravone', 1), genericName: '依达拉奉', brandName: '依达拉奉', dosageForm: '注射液', spec: '10mg/5ml', packageSpec: '6支/盒', manufacturer: '南京先声东元制药', unit: '盒', price: 88.0, stock: 135, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg/5ml', category: '神经系统' },
  { id: did('edaravone', 2), genericName: '依达拉奉', brandName: '依达拉奉右莰醇', dosageForm: '注射液', spec: '15ml', packageSpec: '1支/盒', manufacturer: '南京先声东元制药', unit: '盒', price: 128.0, stock: 457, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '15ml', category: '神经系统' },
  // 脑蛋白水解物（注射用脑蛋白水解物 / 脑蛋白水解物）
  { id: did('cerebrolysin', 1), genericName: '脑蛋白水解物', brandName: '注射用脑蛋白水解物', dosageForm: '注射剂', spec: '30mg', packageSpec: '1支/瓶', manufacturer: '哈尔滨三联药业', unit: '盒', price: 68.0, stock: 112, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '神经系统' },
  { id: did('cerebrolysin', 2), genericName: '脑蛋白水解物', brandName: '脑蛋白水解物', dosageForm: '片剂', spec: '10mg', packageSpec: '24片/盒', manufacturer: '吉林敖东药业', unit: '盒', price: 42.0, stock: 292, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '神经系统' },
  // 小牛血去蛋白提取物（小牛血去蛋白提取物）
  { id: did('deproteinized_calf', 1), genericName: '小牛血去蛋白提取物', brandName: '小牛血去蛋白提取物', dosageForm: '注射液', spec: '400mg/5ml', packageSpec: '5支/盒', manufacturer: '黑龙江江世药业', unit: '盒', price: 42.0, stock: 401, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '400mg/5ml', category: '神经系统' },
  // 丹参（丹参）
  { id: did('danshen', 1), genericName: '丹参', brandName: '丹参', dosageForm: '注射液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '山东丹红制药', unit: '盒', price: 28.0, stock: 237, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '神经系统' },
  // 川芎嗪（盐酸川芎嗪）
  { id: did('ligustrazine', 1), genericName: '川芎嗪', brandName: '盐酸川芎嗪', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '10支/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 22.0, stock: 437, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g/2ml', category: '神经系统' },
  // 葛根素（葛根素）
  { id: did('puerarin', 1), genericName: '葛根素', brandName: '葛根素', dosageForm: '注射液', spec: '0.2g/2ml', packageSpec: '10支/盒', manufacturer: '山东方明药业', unit: '盒', price: 26.0, stock: 218, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g/2ml', category: '神经系统' },

  // ===== 解热镇痛（扩充） =====
  // 双氯芬酸（双氯芬酸钠 / 扶他林）
  { id: did('diclofenac_pain', 1), genericName: '双氯芬酸', brandName: '扶他林', dosageForm: '片剂', spec: '25mg', packageSpec: '30片/盒', manufacturer: '北京诺华制药', unit: '盒', price: 32.0, stock: 431, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '解热镇痛' },
  { id: did('diclofenac_pain', 2), genericName: '双氯芬酸', brandName: '双氯芬酸钠', dosageForm: '肠溶片', spec: '25mg', packageSpec: '30片/盒', manufacturer: '南京先声药业', unit: '盒', price: 12.0, stock: 110, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '解热镇痛' },
  // 萘普生（萘普生）
  { id: did('naproxen', 1), genericName: '萘普生', brandName: '萘普生', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 309, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '解热镇痛' },
  { id: did('naproxen', 2), genericName: '萘普生', brandName: '萘普生', dosageForm: '缓释胶囊', spec: '0.5g', packageSpec: '12粒/盒', manufacturer: '浙江南洋药业', unit: '盒', price: 28.0, stock: 232, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '解热镇痛' },
  // 吲哚美辛（吲哚美辛）
  { id: did('indomethacin', 1), genericName: '吲哚美辛', brandName: '吲哚美辛', dosageForm: '肠溶片', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 279, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '解热镇痛' },
  { id: did('indomethacin', 2), genericName: '吲哚美辛', brandName: '吲哚美辛', dosageForm: '栓剂', spec: '50mg', packageSpec: '10枚/盒', manufacturer: '湖北东信药业', unit: '盒', price: 18.0, stock: 235, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '解热镇痛' },
  // 美洛昔康（美洛昔康）
  { id: did('meloxicam', 1), genericName: '美洛昔康', brandName: '美洛昔康', dosageForm: '片剂', spec: '7.5mg', packageSpec: '20片/盒', manufacturer: '浙江海正药业', unit: '盒', price: 18.0, stock: 153, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '7.5mg', category: '解热镇痛' },
  // 塞来昔布（塞来昔布）
  { id: did('celecoxib', 1), genericName: '塞来昔布', brandName: '塞来昔布', dosageForm: '胶囊', spec: '0.2g', packageSpec: '12粒/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 38.0, stock: 430, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '解热镇痛' },
  // 依托考昔（依托考昔 / 安康信）
  { id: did('etoricoxib', 1), genericName: '依托考昔', brandName: '安康信', dosageForm: '片剂', spec: '60mg', packageSpec: '5片/盒', manufacturer: '杭州默沙东', unit: '盒', price: 48.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '解热镇痛' },
  { id: did('etoricoxib', 2), genericName: '依托考昔', brandName: '依托考昔', dosageForm: '片剂', spec: '60mg', packageSpec: '10片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 213, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '解热镇痛' },
  // 尼美舒利（尼美舒利）
  { id: did('nimesulide', 1), genericName: '尼美舒利', brandName: '尼美舒利', dosageForm: '片剂', spec: '0.1g', packageSpec: '20片/盒', manufacturer: '天津药物研究院', unit: '盒', price: 18.0, stock: 258, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '解热镇痛' },
  { id: did('nimesulide', 2), genericName: '尼美舒利', brandName: '尼美舒利', dosageForm: '颗粒', spec: '50mg', packageSpec: '12袋/盒', manufacturer: '海南康芝药业', unit: '盒', price: 22.0, stock: 115, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '解热镇痛' },
  // 秋水仙碱（秋水仙碱）
  { id: did('colchicine', 1), genericName: '秋水仙碱', brandName: '秋水仙碱', dosageForm: '片剂', spec: '0.5mg', packageSpec: '20片/盒', manufacturer: '昆明制药集团', unit: '盒', price: 22.0, stock: 388, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '解热镇痛' },
  { id: did('colchicine', 2), genericName: '秋水仙碱', brandName: '秋水仙碱', dosageForm: '片剂', spec: '0.5mg', packageSpec: '60片/瓶', manufacturer: '西双版纳版纳药业', unit: '盒', price: 48.0, stock: 308, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5mg', category: '解热镇痛' },
  // 别嘌醇（别嘌醇）
  { id: did('allopurinol', 1), genericName: '别嘌醇', brandName: '别嘌醇', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 32.0, stock: 170, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '解热镇痛' },
  { id: did('allopurinol', 2), genericName: '别嘌醇', brandName: '别嘌醇', dosageForm: '缓释胶囊', spec: '0.25g', packageSpec: '12粒/盒', manufacturer: '重庆药友制药', unit: '盒', price: 48.0, stock: 451, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '解热镇痛' },
  // 非布司他（优立通 / 非布司他）
  { id: did('febuxostat', 1), genericName: '非布司他', brandName: '非布司他', dosageForm: '片剂', spec: '40mg', packageSpec: '14片/盒', manufacturer: '江苏万邦生化', unit: '盒', price: 128.0, stock: 353, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '解热镇痛' },
  { id: did('febuxostat', 2), genericName: '非布司他', brandName: '优立通', dosageForm: '片剂', spec: '40mg', packageSpec: '14片/盒', manufacturer: '江苏万邦生化', unit: '盒', price: 108.0, stock: 228, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '解热镇痛' },
  // 苯溴马隆（苯溴马隆）
  { id: did('benzbromarone', 1), genericName: '苯溴马隆', brandName: '苯溴马隆', dosageForm: '片剂', spec: '50mg', packageSpec: '10片/盒', manufacturer: '德国赫曼大药厂', unit: '盒', price: 38.0, stock: 230, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '解热镇痛' },
  // 丙磺舒（丙磺舒）
  { id: did('probenecid', 1), genericName: '丙磺舒', brandName: '丙磺舒', dosageForm: '片剂', spec: '0.25g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 22.0, stock: 111, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '解热镇痛' },
  // 甲氨蝶呤（注射用甲氨蝶呤 / 甲氨蝶呤）
  { id: did('methotrexate', 1), genericName: '甲氨蝶呤', brandName: '甲氨蝶呤', dosageForm: '片剂', spec: '2.5mg', packageSpec: '16片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 42.0, stock: 244, defaultUsage: '口服', defaultFrequency: '每周1次', defaultDosage: '2.5mg', category: '解热镇痛' },
  { id: did('methotrexate', 2), genericName: '甲氨蝶呤', brandName: '注射用甲氨蝶呤', dosageForm: '注射剂', spec: '5mg', packageSpec: '1支/瓶', manufacturer: '广东岭南制药', unit: '盒', price: 18.0, stock: 450, defaultUsage: '口服', defaultFrequency: '每周1次', defaultDosage: '5mg', category: '解热镇痛' },
  // 来氟米特（来氟米特）
  { id: did('leflunomide', 1), genericName: '来氟米特', brandName: '来氟米特', dosageForm: '片剂', spec: '10mg', packageSpec: '30片/盒', manufacturer: '苏州长征-欣凯制药', unit: '盒', price: 148.0, stock: 245, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '解热镇痛' },
  // 羟氯喹（硫酸羟氯喹）
  { id: did('hydroxychloroquine', 1), genericName: '羟氯喹', brandName: '硫酸羟氯喹', dosageForm: '片剂', spec: '0.1g', packageSpec: '20片/盒', manufacturer: '上海中西三维药业', unit: '盒', price: 48.0, stock: 367, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1g', category: '解热镇痛' },
  { id: did('hydroxychloroquine', 2), genericName: '羟氯喹', brandName: '硫酸羟氯喹', dosageForm: '片剂', spec: '0.2g', packageSpec: '10片/盒', manufacturer: '上海中西三维药业', unit: '盒', price: 38.0, stock: 103, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '解热镇痛' },
  // 硫唑嘌呤（硫唑嘌呤）
  { id: did('azathioprine', 1), genericName: '硫唑嘌呤', brandName: '硫唑嘌呤', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 88.0, stock: 188, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '解热镇痛' },
  // 环磷酰胺（注射用环磷酰胺 / 环磷酰胺）
  { id: did('cyclophosphamide', 1), genericName: '环磷酰胺', brandName: '环磷酰胺', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '江苏恒瑞医药', unit: '盒', price: 68.0, stock: 308, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '解热镇痛' },
  { id: did('cyclophosphamide', 2), genericName: '环磷酰胺', brandName: '注射用环磷酰胺', dosageForm: '注射剂', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '江苏恒瑞医药', unit: '盒', price: 22.0, stock: 369, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '解热镇痛' },
  // 环孢素（环孢素）
  { id: did('cyclosporine', 1), genericName: '环孢素', brandName: '环孢素', dosageForm: '软胶囊', spec: '25mg', packageSpec: '50粒/盒', manufacturer: '杭州中美华东', unit: '盒', price: 288.0, stock: 367, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '解热镇痛' },
  { id: did('cyclosporine', 2), genericName: '环孢素', brandName: '环孢素', dosageForm: '口服溶液', spec: '100mg/ml', packageSpec: '50ml/瓶', manufacturer: '北京双鹭药业', unit: '盒', price: 368.0, stock: 480, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg/ml', category: '解热镇痛' },
  // 他克莫司（他克莫司）
  { id: did('tacrolimus', 1), genericName: '他克莫司', brandName: '他克莫司', dosageForm: '胶囊', spec: '1mg', packageSpec: '50粒/盒', manufacturer: '安斯泰来制药', unit: '盒', price: 588.0, stock: 484, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '解热镇痛' },
  { id: did('tacrolimus', 2), genericName: '他克莫司', brandName: '他克莫司', dosageForm: '软膏', spec: '0.03%', packageSpec: '10g/支', manufacturer: '安斯泰来制药', unit: '盒', price: 128.0, stock: 319, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.03%', category: '解热镇痛' },
  // 吗替麦考酚酯（吗替麦考酚酯 / 骁悉）
  { id: did('mycophenolate', 1), genericName: '吗替麦考酚酯', brandName: '骁悉', dosageForm: '胶囊', spec: '0.25g', packageSpec: '40粒/盒', manufacturer: '上海罗氏制药', unit: '盒', price: 388.0, stock: 323, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '解热镇痛' },
  { id: did('mycophenolate', 2), genericName: '吗替麦考酚酯', brandName: '吗替麦考酚酯', dosageForm: '分散片', spec: '0.5g', packageSpec: '20片/盒', manufacturer: '杭州中美华东', unit: '盒', price: 188.0, stock: 380, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '解热镇痛' },
  // 雷公藤多苷（雷公藤多苷）
  { id: did('tripterygium', 1), genericName: '雷公藤多苷', brandName: '雷公藤多苷', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 68.0, stock: 147, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '解热镇痛' },
  // 白芍总苷（白芍总苷）
  { id: did('tgp', 1), genericName: '白芍总苷', brandName: '白芍总苷', dosageForm: '胶囊', spec: '0.3g', packageSpec: '36粒/盒', manufacturer: '宁波立华制药', unit: '盒', price: 88.0, stock: 318, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '解热镇痛' },

  // ===== 抗过敏（扩充） =====
  // 氯苯那敏（马来酸氯苯那敏）
  { id: did('chlorphenamine', 1), genericName: '氯苯那敏', brandName: '马来酸氯苯那敏', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 6.0, stock: 191, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '抗过敏' },
  { id: did('chlorphenamine', 2), genericName: '氯苯那敏', brandName: '马来酸氯苯那敏', dosageForm: '注射液', spec: '10mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 10.0, stock: 389, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg/1ml', category: '抗过敏' },
  // 苯海拉明（盐酸苯海拉明）
  { id: did('diphenhydramine', 1), genericName: '苯海拉明', brandName: '盐酸苯海拉明', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 143, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗过敏' },
  { id: did('diphenhydramine', 2), genericName: '苯海拉明', brandName: '盐酸苯海拉明', dosageForm: '注射液', spec: '20mg/1ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 15.0, stock: 424, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg/1ml', category: '抗过敏' },
  // 赛庚啶（盐酸赛庚啶）
  { id: did('cyproheptadine', 1), genericName: '赛庚啶', brandName: '盐酸赛庚啶', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 454, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2mg', category: '抗过敏' },
  // 左西替利嗪（盐酸左西替利嗪）
  { id: did('levocetirizine', 1), genericName: '左西替利嗪', brandName: '盐酸左西替利嗪', dosageForm: '片剂', spec: '5mg', packageSpec: '12片/盒', manufacturer: '杭州中美华东', unit: '盒', price: 38.0, stock: 322, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗过敏' },
  { id: did('levocetirizine', 2), genericName: '左西替利嗪', brandName: '盐酸左西替利嗪', dosageForm: '口服溶液', spec: '0.05%', packageSpec: '100ml/瓶', manufacturer: '南京先声药业', unit: '盒', price: 32.0, stock: 191, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.05%', category: '抗过敏' },
  // 地氯雷他定（地氯雷他定 / 枸地氯雷他定）
  { id: did('desloratadine', 1), genericName: '地氯雷他定', brandName: '地氯雷他定', dosageForm: '片剂', spec: '5mg', packageSpec: '6片/盒', manufacturer: '广东东阳光药业', unit: '盒', price: 28.0, stock: 378, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '抗过敏' },
  { id: did('desloratadine', 2), genericName: '地氯雷他定', brandName: '枸地氯雷他定', dosageForm: '片剂', spec: '8.8mg', packageSpec: '6片/盒', manufacturer: '扬子江药业', unit: '盒', price: 42.0, stock: 475, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '8.8mg', category: '抗过敏' },
  // 咪唑斯汀（咪唑斯汀）
  { id: did('mizolastine', 1), genericName: '咪唑斯汀', brandName: '咪唑斯汀', dosageForm: '缓释片', spec: '10mg', packageSpec: '7片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 42.0, stock: 149, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  // 依巴斯汀（依巴斯汀）
  { id: did('ebastine', 1), genericName: '依巴斯汀', brandName: '依巴斯汀', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '江苏黄河药业', unit: '盒', price: 42.0, stock: 138, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '抗过敏' },
  // 氯马斯汀（富马酸氯马斯汀）
  { id: did('clemastine', 1), genericName: '氯马斯汀', brandName: '富马酸氯马斯汀', dosageForm: '片剂', spec: '1mg', packageSpec: '20片/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 18.0, stock: 318, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1mg', category: '抗过敏' },
  // 葡萄糖酸钙（葡萄糖酸钙）
  { id: did('calcium_gluconate', 1), genericName: '葡萄糖酸钙', brandName: '葡萄糖酸钙', dosageForm: '口服液', spec: '10%', packageSpec: '10支/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 15.0, stock: 225, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10%', category: '抗过敏' },
  { id: did('calcium_gluconate', 2), genericName: '葡萄糖酸钙', brandName: '葡萄糖酸钙', dosageForm: '注射液', spec: '1g/10ml', packageSpec: '5支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 12.0, stock: 416, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1g/10ml', category: '抗过敏' },

  // ===== 皮肤科（扩充） =====
  // 氢化可的松乳膏（丁酸氢化可的松乳膏 / 氢化可的松乳膏）
  { id: did('hydrocortisone_cream', 1), genericName: '氢化可的松乳膏', brandName: '氢化可的松乳膏', dosageForm: '乳膏', spec: '1%', packageSpec: '10g/支', manufacturer: '天津药业集团', unit: '盒', price: 12.0, stock: 221, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '1%', category: '皮肤科' },
  { id: did('hydrocortisone_cream', 2), genericName: '氢化可的松乳膏', brandName: '丁酸氢化可的松乳膏', dosageForm: '乳膏', spec: '0.1%', packageSpec: '10g/支', manufacturer: '天津药业集团', unit: '盒', price: 18.0, stock: 469, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '0.1%', category: '皮肤科' },
  // 异维A酸（异维A酸）
  { id: did('isotretinoin', 1), genericName: '异维A酸', brandName: '异维A酸', dosageForm: '软胶囊', spec: '10mg', packageSpec: '20粒/盒', manufacturer: '上海信谊药厂', unit: '盒', price: 88.0, stock: 480, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '皮肤科' },
  // 阿达帕林（阿达帕林）
  { id: did('adapalene_derm', 1), genericName: '阿达帕林', brandName: '阿达帕林', dosageForm: '凝胶', spec: '0.1%', packageSpec: '15g/支', manufacturer: '黑龙江天龙药业', unit: '盒', price: 32.0, stock: 253, defaultUsage: '外用', defaultFrequency: '每晚1次', defaultDosage: '0.1%', category: '皮肤科' },
  // 过氧苯甲酰（过氧苯甲酰）
  { id: did('benzoyl_peroxide', 1), genericName: '过氧苯甲酰', brandName: '过氧苯甲酰', dosageForm: '凝胶', spec: '5%', packageSpec: '10g/支', manufacturer: '湖北科田药业', unit: '盒', price: 22.0, stock: 443, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '5%', category: '皮肤科' },
  // 克霉唑（克霉唑）
  { id: did('clotrimazole', 1), genericName: '克霉唑', brandName: '克霉唑', dosageForm: '乳膏', spec: '1%', packageSpec: '10g/支', manufacturer: '哈药集团制药总厂', unit: '盒', price: 8.0, stock: 246, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '1%', category: '皮肤科' },
  { id: did('clotrimazole', 2), genericName: '克霉唑', brandName: '克霉唑', dosageForm: '阴道片', spec: '0.5g', packageSpec: '1片/盒', manufacturer: '德国拜耳制药', unit: '盒', price: 32.0, stock: 218, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '皮肤科' },
  // 莫匹罗星（莫匹罗星）
  { id: did('mupirocin', 1), genericName: '莫匹罗星', brandName: '莫匹罗星', dosageForm: '软膏', spec: '2%', packageSpec: '10g/支', manufacturer: '湖北科田药业', unit: '盒', price: 18.0, stock: 368, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '2%', category: '皮肤科' },

  // ===== 维生素（扩充） =====
  // 维生素B1（维生素B1）
  { id: did('vitamin_b1', 1), genericName: '维生素B1', brandName: '维生素B1', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 6.0, stock: 262, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '维生素' },
  { id: did('vitamin_b1', 2), genericName: '维生素B1', brandName: '维生素B1', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '10支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 8.0, stock: 299, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g/2ml', category: '维生素' },
  // 维生素B2（维生素B2）
  { id: did('vitamin_b2', 1), genericName: '维生素B2', brandName: '维生素B2', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 6.0, stock: 382, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '维生素' },
  { id: did('vitamin_b2', 2), genericName: '维生素B2', brandName: '维生素B2', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '华中药业', unit: '盒', price: 9.0, stock: 494, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '维生素' },
  // 维生素A（维生素A / 维生素AD）
  { id: did('vitamin_a', 1), genericName: '维生素A', brandName: '维生素A', dosageForm: '软胶囊', spec: '2.5万IU', packageSpec: '100粒/瓶', manufacturer: '上海东海制药', unit: '盒', price: 18.0, stock: 467, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5万IU', category: '维生素' },
  { id: did('vitamin_a', 2), genericName: '维生素A', brandName: '维生素AD', dosageForm: '滴剂', spec: '复方', packageSpec: '20ml/瓶', manufacturer: '厦门星鲨制药', unit: '盒', price: 22.0, stock: 310, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '复方', category: '维生素' },
  // 维生素D3（维生素D3）
  { id: did('vitamin_d3', 1), genericName: '维生素D3', brandName: '维生素D3', dosageForm: '滴剂', spec: '400IU', packageSpec: '30ml/瓶', manufacturer: '青岛双鲸药业', unit: '盒', price: 28.0, stock: 269, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '400IU', category: '维生素' },
  // 维生素E（维生素E）
  { id: did('vitamin_e_nut', 1), genericName: '维生素E', brandName: '维生素E', dosageForm: '软胶囊', spec: '0.1g', packageSpec: '60粒/盒', manufacturer: '浙江医药新昌制药', unit: '盒', price: 22.0, stock: 241, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '维生素' },
  // 维生素K1（维生素K1）
  { id: did('vitamin_k1', 1), genericName: '维生素K1', brandName: '维生素K1', dosageForm: '注射液', spec: '10mg/1ml', packageSpec: '10支/盒', manufacturer: '上海第一生化', unit: '盒', price: 18.0, stock: 468, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg/1ml', category: '维生素' },
  // 烟酰胺（烟酰胺）
  { id: did('niacinamide', 1), genericName: '烟酰胺', brandName: '烟酰胺', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 442, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '维生素' },
  // 泛酸钙（泛酸钙）
  { id: did('calcium_pantothenate', 1), genericName: '泛酸钙', brandName: '泛酸钙', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 12.0, stock: 168, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '维生素' },
  // 骨化三醇（罗盖全）
  { id: did('calcitriol', 1), genericName: '骨化三醇', brandName: '罗盖全', dosageForm: '胶丸', spec: '0.25μg', packageSpec: '10粒/盒', manufacturer: '上海罗氏制药', unit: '盒', price: 58.0, stock: 384, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25μg', category: '维生素' },
  // 阿法骨化醇（阿法骨化醇）
  { id: did('alfacalcidol', 1), genericName: '阿法骨化醇', brandName: '阿法骨化醇', dosageForm: '软胶囊', spec: '0.25μg', packageSpec: '20粒/盒', manufacturer: '重庆药友制药', unit: '盒', price: 42.0, stock: 197, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.25μg', category: '维生素' },
  // 右旋糖酐铁（右旋糖酐铁）
  { id: did('iron_dextran', 1), genericName: '右旋糖酐铁', brandName: '右旋糖酐铁', dosageForm: '注射液', spec: '50mg/2ml', packageSpec: '10支/盒', manufacturer: '上海第一生化', unit: '盒', price: 28.0, stock: 301, defaultUsage: '肌内注射', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg/2ml', category: '维生素' },
  // 腺苷钴胺（腺苷钴胺）
  { id: did('adenosylcobalamin', 1), genericName: '腺苷钴胺', brandName: '腺苷钴胺', dosageForm: '片剂', spec: '0.25mg', packageSpec: '48片/盒', manufacturer: '华北制药', unit: '盒', price: 38.0, stock: 423, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.25mg', category: '维生素' },
  // 氯化钾（氯化钾）
  { id: did('potassium_chloride', 1), genericName: '氯化钾', brandName: '氯化钾', dosageForm: '缓释片', spec: '0.5g', packageSpec: '24片/盒', manufacturer: '上海爱的发制药', unit: '盒', price: 18.0, stock: 217, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '维生素' },
  { id: did('potassium_chloride', 2), genericName: '氯化钾', brandName: '氯化钾', dosageForm: '注射液', spec: '1g/10ml', packageSpec: '5支/盒', manufacturer: '天津金耀药业', unit: '盒', price: 12.0, stock: 499, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1g/10ml', category: '维生素' },
  // 碳酸氢钠（碳酸氢钠）
  { id: did('sodium_bicarbonate', 1), genericName: '碳酸氢钠', brandName: '碳酸氢钠', dosageForm: '片剂', spec: '0.5g', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '盒', price: 8.0, stock: 445, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '维生素' },
  { id: did('sodium_bicarbonate', 2), genericName: '碳酸氢钠', brandName: '碳酸氢钠', dosageForm: '注射液', spec: '0.5g/10ml', packageSpec: '5支/盒', manufacturer: '哈药集团制药总厂', unit: '盒', price: 7.0, stock: 201, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g/10ml', category: '维生素' },
  // 门冬氨酸钾镁（门冬氨酸钾镁）
  { id: did('potassium_magnesium_aspartate', 1), genericName: '门冬氨酸钾镁', brandName: '门冬氨酸钾镁', dosageForm: '片剂', spec: '140mg', packageSpec: '50片/盒', manufacturer: '杭州民生药业', unit: '盒', price: 22.0, stock: 450, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '140mg', category: '维生素' },
  { id: did('potassium_magnesium_aspartate', 2), genericName: '门冬氨酸钾镁', brandName: '门冬氨酸钾镁', dosageForm: '注射液', spec: '10ml', packageSpec: '5支/盒', manufacturer: '杭州民生药业', unit: '盒', price: 28.0, stock: 432, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '维生素' },
  // 复方氨基酸（复方氨基酸注射液(18AA)）
  { id: did('amino_acid_18', 1), genericName: '复方氨基酸', brandName: '复方氨基酸注射液(18AA)', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/瓶', manufacturer: '青岛金峰制药', unit: '盒', price: 28.0, stock: 158, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '维生素' },
  // 脂肪乳（脂肪乳注射液）
  { id: did('fat_emulsion', 1), genericName: '脂肪乳', brandName: '脂肪乳注射液', dosageForm: '注射液', spec: '20% 250ml', packageSpec: '1瓶/瓶', manufacturer: '华瑞制药', unit: '盒', price: 68.0, stock: 357, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '20% 250ml', category: '维生素' },
  // 人血白蛋白（人血白蛋白）
  { id: did('albumin', 1), genericName: '人血白蛋白', brandName: '人血白蛋白', dosageForm: '注射剂', spec: '10g/50ml', packageSpec: '1瓶/瓶', manufacturer: '华兰生物工程', unit: '盒', price: 498.0, stock: 487, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '10g/50ml', category: '维生素' },
  // 静注人免疫球蛋白（静注人免疫球蛋白）
  { id: did('ivig', 1), genericName: '静注人免疫球蛋白', brandName: '静注人免疫球蛋白', dosageForm: '注射剂', spec: '2.5g/50ml', packageSpec: '1瓶/瓶', manufacturer: '华兰生物工程', unit: '盒', price: 688.0, stock: 361, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5g/50ml', category: '维生素' },
  // 肠内营养（安素 / 肠内营养乳剂）
  { id: did('enteral_nutrition', 1), genericName: '肠内营养', brandName: '安素', dosageForm: '粉剂', spec: '400g', packageSpec: '1罐/罐', manufacturer: '雅培制药', unit: '盒', price: 128.0, stock: 474, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '400g', category: '维生素' },
  { id: did('enteral_nutrition', 2), genericName: '肠内营养', brandName: '肠内营养乳剂', dosageForm: '乳剂', spec: '500ml', packageSpec: '1袋/袋', manufacturer: '华瑞制药', unit: '盒', price: 78.0, stock: 347, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '500ml', category: '维生素' },

  // ===== 中成药（扩充） =====
  // 感冒清热颗粒（感冒清热颗粒）
  { id: did('ganmao_qingre', 1), genericName: '感冒清热颗粒', brandName: '感冒清热颗粒', dosageForm: '颗粒剂', spec: '12g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 18.0, stock: 334, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '12g', category: '中成药' },
  { id: did('ganmao_qingre', 2), genericName: '感冒清热颗粒', brandName: '感冒清热颗粒', dosageForm: '颗粒剂', spec: '6g', packageSpec: '12袋/盒', manufacturer: '广州白云山和记黄埔', unit: '盒', price: 22.0, stock: 171, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 板蓝根颗粒（板蓝根颗粒）
  { id: did('banlangen', 1), genericName: '板蓝根颗粒', brandName: '板蓝根颗粒', dosageForm: '颗粒剂', spec: '10g', packageSpec: '20袋/袋', manufacturer: '广州白云山制药', unit: '盒', price: 15.0, stock: 444, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g', category: '中成药' },
  { id: did('banlangen', 2), genericName: '板蓝根颗粒', brandName: '板蓝根颗粒', dosageForm: '颗粒剂', spec: '3g', packageSpec: '20袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 22.0, stock: 290, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3g', category: '中成药' },
  // 连花清瘟（连花清瘟胶囊 / 连花清瘟颗粒）
  { id: did('lianhua_qingwen', 1), genericName: '连花清瘟', brandName: '连花清瘟胶囊', dosageForm: '胶囊', spec: '0.35g', packageSpec: '24粒/盒', manufacturer: '石家庄以岭药业', unit: '盒', price: 26.0, stock: 456, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.35g', category: '中成药' },
  { id: did('lianhua_qingwen', 2), genericName: '连花清瘟', brandName: '连花清瘟颗粒', dosageForm: '颗粒剂', spec: '6g', packageSpec: '10袋/盒', manufacturer: '石家庄以岭药业', unit: '盒', price: 32.0, stock: 406, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6g', category: '中成药' },
  // 藿香正气（藿香正气水 / 藿香正气软胶囊）
  { id: did('huoxiang_zhengqi', 1), genericName: '藿香正气', brandName: '藿香正气水', dosageForm: '酊剂', spec: '10ml', packageSpec: '10支/盒', manufacturer: '太极集团', unit: '盒', price: 12.0, stock: 281, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '中成药' },
  { id: did('huoxiang_zhengqi', 2), genericName: '藿香正气', brandName: '藿香正气软胶囊', dosageForm: '软胶囊', spec: '0.45g', packageSpec: '12粒/盒', manufacturer: '天津中新药业', unit: '盒', price: 18.0, stock: 375, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.45g', category: '中成药' },
  // 双黄连口服液（双黄连口服液）
  { id: did('shuanghuanglian', 1), genericName: '双黄连口服液', brandName: '双黄连口服液', dosageForm: '口服液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '哈药集团三精制药', unit: '盒', price: 22.0, stock: 401, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '中成药' },
  // 小柴胡颗粒（小柴胡颗粒）
  { id: did('xiaochaihu', 1), genericName: '小柴胡颗粒', brandName: '小柴胡颗粒', dosageForm: '颗粒剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '广州白云山制药', unit: '盒', price: 18.0, stock: 392, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g', category: '中成药' },
  // 银翘解毒片（银翘解毒片）
  { id: did('yinqiao_jiedu', 1), genericName: '银翘解毒片', brandName: '银翘解毒片', dosageForm: '片剂', spec: '0.5g', packageSpec: '24片/盒', manufacturer: '北京同仁堂', unit: '盒', price: 12.0, stock: 277, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '中成药' },
  // 牛黄解毒片（牛黄解毒片）
  { id: did('niuhuang_jiedu', 1), genericName: '牛黄解毒片', brandName: '牛黄解毒片', dosageForm: '片剂', spec: '0.3g', packageSpec: '24片/盒', manufacturer: '北京同仁堂', unit: '盒', price: 8.0, stock: 454, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '中成药' },
  { id: did('niuhuang_jiedu', 2), genericName: '牛黄解毒片', brandName: '牛黄解毒片', dosageForm: '片剂', spec: '0.3g', packageSpec: '30片/瓶', manufacturer: '哈尔滨中药二厂', unit: '盒', price: 12.0, stock: 227, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '中成药' },
  // 黄连上清片（黄连上清片）
  { id: did('huanglian_shangqing', 1), genericName: '黄连上清片', brandName: '黄连上清片', dosageForm: '片剂', spec: '0.3g', packageSpec: '48片/盒', manufacturer: '太极集团', unit: '盒', price: 12.0, stock: 491, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.3g', category: '中成药' },
  // 蒲地蓝消炎口服液（蒲地蓝消炎口服液）
  { id: did('pudilan', 1), genericName: '蒲地蓝消炎口服液', brandName: '蒲地蓝消炎口服液', dosageForm: '口服液', spec: '10ml', packageSpec: '12支/盒', manufacturer: '济川药业', unit: '盒', price: 42.0, stock: 390, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '中成药' },
  // 蓝芩口服液（蓝芩口服液）
  { id: did('lanqin', 1), genericName: '蓝芩口服液', brandName: '蓝芩口服液', dosageForm: '口服液', spec: '10ml', packageSpec: '6支/盒', manufacturer: '扬子江药业', unit: '盒', price: 32.0, stock: 336, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '中成药' },
  // 金银花颗粒（金银花颗粒）
  { id: did('jinyinhua_keli', 1), genericName: '金银花颗粒', brandName: '金银花颗粒', dosageForm: '颗粒剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '广州白云山制药', unit: '盒', price: 18.0, stock: 392, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g', category: '中成药' },
  // 川贝枇杷膏（川贝枇杷膏）
  { id: did('chuanbei_pipa', 1), genericName: '川贝枇杷膏', brandName: '川贝枇杷膏', dosageForm: '煎膏剂', spec: '138ml', packageSpec: '1瓶/瓶', manufacturer: '京都念慈菴总厂', unit: '盒', price: 32.0, stock: 146, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '138ml', category: '中成药' },
  // 急支糖浆（急支糖浆）
  { id: did('jizhi_tangjiang', 1), genericName: '急支糖浆', brandName: '急支糖浆', dosageForm: '糖浆剂', spec: '100ml', packageSpec: '1瓶/瓶', manufacturer: '太极集团', unit: '盒', price: 18.0, stock: 118, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100ml', category: '中成药' },
  // 复方鲜竹沥液（复方鲜竹沥液）
  { id: did('xianzhuli', 1), genericName: '复方鲜竹沥液', brandName: '复方鲜竹沥液', dosageForm: '口服液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '杭州胡庆余堂', unit: '盒', price: 22.0, stock: 490, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '中成药' },
  // 通宣理肺丸（通宣理肺丸）
  { id: did('tongxuan_lifei', 1), genericName: '通宣理肺丸', brandName: '通宣理肺丸', dosageForm: '蜜丸', spec: '6g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 15.0, stock: 309, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 养阴清肺丸（养阴清肺丸）
  { id: did('yangyin_qingfei', 1), genericName: '养阴清肺丸', brandName: '养阴清肺丸', dosageForm: '蜜丸', spec: '9g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 18.0, stock: 208, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '9g', category: '中成药' },
  // 保和丸（保和丸）
  { id: did('baohe_wan', 1), genericName: '保和丸', brandName: '保和丸', dosageForm: '水丸', spec: '6g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 12.0, stock: 168, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 香砂养胃丸（香砂养胃丸）
  { id: did('xiangsha_yangwei', 1), genericName: '香砂养胃丸', brandName: '香砂养胃丸', dosageForm: '水丸', spec: '6g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 14.0, stock: 113, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 六味安消胶囊（六味安消胶囊）
  { id: did('liuwei_anxiao', 1), genericName: '六味安消胶囊', brandName: '六味安消胶囊', dosageForm: '胶囊', spec: '0.5g', packageSpec: '36粒/盒', manufacturer: '贵州信邦制药', unit: '盒', price: 22.0, stock: 254, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.5g', category: '中成药' },
  // 麻仁润肠丸（麻仁润肠丸）
  { id: did('maren_runchang', 1), genericName: '麻仁润肠丸', brandName: '麻仁润肠丸', dosageForm: '蜜丸', spec: '6g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 15.0, stock: 355, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 复方丹参（复方丹参滴丸 / 复方丹参片）
  { id: did('fufang_danshen', 1), genericName: '复方丹参', brandName: '复方丹参滴丸', dosageForm: '滴丸', spec: '27mg', packageSpec: '180丸/瓶', manufacturer: '天士力制药', unit: '盒', price: 38.0, stock: 475, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '27mg', category: '中成药' },
  { id: did('fufang_danshen', 2), genericName: '复方丹参', brandName: '复方丹参片', dosageForm: '片剂', spec: '0.3g', packageSpec: '60片/瓶', manufacturer: '广州白云山制药', unit: '盒', price: 15.0, stock: 359, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.3g', category: '中成药' },
  // 速效救心丸（速效救心丸）
  { id: did('suxiao_jiuxin', 1), genericName: '速效救心丸', brandName: '速效救心丸', dosageForm: '滴丸', spec: '40mg', packageSpec: '120丸/盒', manufacturer: '天津中新药业', unit: '盒', price: 32.0, stock: 210, defaultUsage: '含服', defaultFrequency: '每日3次(TID)', defaultDosage: '40mg', category: '中成药' },
  // 稳心颗粒（稳心颗粒）
  { id: did('wenxin_keli', 1), genericName: '稳心颗粒', brandName: '稳心颗粒', dosageForm: '颗粒剂', spec: '9g', packageSpec: '9袋/盒', manufacturer: '山东步长制药', unit: '盒', price: 42.0, stock: 153, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '9g', category: '中成药' },
  // 参松养心胶囊（参松养心胶囊）
  { id: did('shensong_yangxin', 1), genericName: '参松养心胶囊', brandName: '参松养心胶囊', dosageForm: '胶囊', spec: '0.4g', packageSpec: '36粒/盒', manufacturer: '石家庄以岭药业', unit: '盒', price: 48.0, stock: 393, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.4g', category: '中成药' },
  // 麝香保心丸（麝香保心丸）
  { id: did('shexiang_baoxin', 1), genericName: '麝香保心丸', brandName: '麝香保心丸', dosageForm: '水丸', spec: '22.5mg', packageSpec: '42丸/盒', manufacturer: '上海和黄药业', unit: '盒', price: 32.0, stock: 101, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '22.5mg', category: '中成药' },
  // 天王补心（天王补心丸）
  { id: did('tianwang_buxin', 1), genericName: '天王补心', brandName: '天王补心丸', dosageForm: '蜜丸', spec: '9g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 16.0, stock: 391, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '9g', category: '中成药' },
  // 枣仁安神颗粒（枣仁安神颗粒）
  { id: did('zaoren_anshen_keli', 1), genericName: '枣仁安神颗粒', brandName: '枣仁安神颗粒', dosageForm: '颗粒剂', spec: '5g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 22.0, stock: 497, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5g', category: '中成药' },
  // 乌灵胶囊（乌灵胶囊 / 百乐眠胶囊）
  { id: did('wuling_jiaonang', 1), genericName: '乌灵胶囊', brandName: '乌灵胶囊', dosageForm: '胶囊', spec: '0.33g', packageSpec: '36粒/盒', manufacturer: '浙江佐力药业', unit: '盒', price: 48.0, stock: 462, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.33g', category: '中成药' },
  { id: did('wuling_jiaonang', 2), genericName: '乌灵胶囊', brandName: '百乐眠胶囊', dosageForm: '胶囊', spec: '0.4g', packageSpec: '24粒/盒', manufacturer: '扬子江药业', unit: '盒', price: 38.0, stock: 108, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.4g', category: '中成药' },
  // 舒眠胶囊（舒眠胶囊）
  { id: did('shumian_jiaonang', 1), genericName: '舒眠胶囊', brandName: '舒眠胶囊', dosageForm: '胶囊', spec: '0.4g', packageSpec: '24粒/盒', manufacturer: '北京北大维信生物', unit: '盒', price: 42.0, stock: 396, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '0.4g', category: '中成药' },
  // 六味地黄丸（六味地黄丸）
  { id: did('liuwei_dihuang', 1), genericName: '六味地黄丸', brandName: '六味地黄丸', dosageForm: '浓缩丸', spec: '每8丸相当于原药材3g', packageSpec: '200丸/瓶', manufacturer: '北京同仁堂', unit: '盒', price: 22.0, stock: 176, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '每8丸相当于原药材3g', category: '中成药' },
  { id: did('liuwei_dihuang', 2), genericName: '六味地黄丸', brandName: '六味地黄丸', dosageForm: '水蜜丸', spec: '6g', packageSpec: '10袋/盒', manufacturer: '河南宛西制药', unit: '盒', price: 16.0, stock: 194, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 金匮肾气丸（金匮肾气丸）
  { id: did('jinkui_shenqi', 1), genericName: '金匮肾气丸', brandName: '金匮肾气丸', dosageForm: '蜜丸', spec: '6g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 16.0, stock: 306, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 补中益气丸（补中益气丸）
  { id: did('buzhong_yiqi', 1), genericName: '补中益气丸', brandName: '补中益气丸', dosageForm: '水丸', spec: '6g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 14.0, stock: 446, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 归脾丸（归脾丸）
  { id: did('guipi_wan', 1), genericName: '归脾丸', brandName: '归脾丸', dosageForm: '浓缩丸', spec: '200丸', packageSpec: '200丸/瓶', manufacturer: '河南宛西制药', unit: '盒', price: 18.0, stock: 107, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200丸', category: '中成药' },
  // 逍遥丸（逍遥丸）
  { id: did('xiaoyao_wan', 1), genericName: '逍遥丸', brandName: '逍遥丸', dosageForm: '水丸', spec: '6g', packageSpec: '10袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 12.0, stock: 367, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 阿胶（阿胶）
  { id: did('ejiao', 1), genericName: '阿胶', brandName: '阿胶', dosageForm: '胶剂', spec: '250g', packageSpec: '1盒/盒', manufacturer: '山东东阿阿胶', unit: '盒', price: 398.0, stock: 377, defaultUsage: '烊化服用', defaultFrequency: '每日1次(QD)', defaultDosage: '250g', category: '中成药' },

  // ===== 男科药物 =====
  // 枸橼酸西地那非
  { id: did('sildenafil', 1), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '25mg', packageSpec: '7片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 168.0, stock: 120, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '25mg', category: '男科用药' },
  { id: did('sildenafil', 2), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '50mg', packageSpec: '5片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 238.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '男科用药' },
  { id: did('sildenafil', 3), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '100mg', packageSpec: '5片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 398.0, stock: 100, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '100mg', category: '男科用药' },
  { id: did('sildenafil', 4), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '50mg', packageSpec: '10片/盒', manufacturer: '白云山制药', unit: '盒', price: 238.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '男科用药' },
  { id: did('sildenafil', 5), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '100mg', packageSpec: '10片/盒', manufacturer: '白云山制药', unit: '盒', price: 368.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '100mg', category: '男科用药' },
  // 他达拉非
  { id: did('tadalafil', 1), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '5mg', packageSpec: '14片/盒', manufacturer: '礼来制药', unit: '盒', price: 268.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '男科用药' },
  { id: did('tadalafil', 2), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '10mg', packageSpec: '4片/盒', manufacturer: '礼来制药', unit: '盒', price: 198.0, stock: 100, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '10mg', category: '男科用药' },
  { id: did('tadalafil', 3), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '20mg', packageSpec: '8片/盒', manufacturer: '礼来制药', unit: '盒', price: 388.0, stock: 80, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },
  { id: did('tadalafil', 4), genericName: '他达拉非片', brandName: '神度', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 328.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '男科用药' },
  { id: did('tadalafil', 5), genericName: '他达拉非片', brandName: '神度', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 198.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },
  // 盐酸达泊西汀
  { id: did('dapoxetine', 1), genericName: '盐酸达泊西汀片', brandName: '必利劲', dosageForm: '片剂', spec: '30mg', packageSpec: '3片/盒', manufacturer: '美纳里尼', unit: '盒', price: 248.0, stock: 100, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '30mg', category: '男科用药' },
  { id: did('dapoxetine', 2), genericName: '盐酸达泊西汀片', brandName: '艾时达', dosageForm: '片剂', spec: '30mg', packageSpec: '6片/盒', manufacturer: '四川科伦药业', unit: '盒', price: 198.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '30mg', category: '男科用药' },
  // 盐酸伐地那非
  { id: did('vardenafil', 1), genericName: '盐酸伐地那非片', brandName: '艾力达', dosageForm: '片剂', spec: '10mg', packageSpec: '4片/盒', manufacturer: '拜耳医药', unit: '盒', price: 268.0, stock: 80, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '10mg', category: '男科用药' },
  { id: did('vardenafil', 2), genericName: '盐酸伐地那非片', brandName: '艾力达', dosageForm: '片剂', spec: '20mg', packageSpec: '4片/盒', manufacturer: '拜耳医药', unit: '盒', price: 358.0, stock: 60, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },
  // 十一酸睾酮
  { id: did('testosterone-undecanoate', 1), genericName: '十一酸睾酮胶丸', brandName: '安特尔', dosageForm: '软胶囊', spec: '40mg', packageSpec: '16粒/盒', manufacturer: '欧加农制药', unit: '盒', price: 138.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '男科用药' },
  { id: did('testosterone-undecanoate', 2), genericName: '十一酸睾酮软胶囊', brandName: '安特尔', dosageForm: '软胶囊', spec: '40mg', packageSpec: '24粒/盒', manufacturer: '南京欧加农', unit: '盒', price: 168.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '男科用药' },
  // 锯叶棕提取物
  { id: did('serenoa-repens', 1), genericName: '锯叶棕提取物胶囊', brandName: '柏诺特', dosageForm: '胶囊', spec: '160mg', packageSpec: '12粒/盒', manufacturer: '德国柏罗', unit: '盒', price: 128.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '160mg', category: '男科用药' },
  { id: did('serenoa-repens', 2), genericName: '锯叶棕果实提取物软胶囊', brandName: '沙芭特', dosageForm: '软胶囊', spec: '160mg', packageSpec: '12粒/盒', manufacturer: '德国泰德', unit: '盒', price: 148.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '160mg', category: '男科用药' },
  // 甲磺酸酚妥拉明片
  { id: did('phentolamine', 1), genericName: '甲磺酸酚妥拉明片', brandName: '酚妥拉明', dosageForm: '片剂', spec: '40mg', packageSpec: '2片/盒', manufacturer: '重庆科瑞', unit: '盒', price: 38.0, stock: 100, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '40mg', category: '男科用药' },
  // 枸橼酸西地那非（补充规格）
  { id: did('sildenafil', 6), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '50mg', packageSpec: '1片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 98.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '男科用药' },
  { id: did('sildenafil', 7), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '25mg', packageSpec: '3片/盒', manufacturer: '广州白云山', unit: '盒', price: 68.0, stock: 250, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '25mg', category: '男科用药' },
  { id: did('sildenafil', 8), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '50mg', packageSpec: '10片/盒', manufacturer: '广州白云山', unit: '盒', price: 228.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '男科用药' },
  { id: did('sildenafil', 9), genericName: '西地那非片', brandName: '西地那非', dosageForm: '片剂', spec: '50mg', packageSpec: '2片/盒', manufacturer: '江苏亚邦爱普森', unit: '盒', price: 45.0, stock: 180, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '50mg', category: '男科用药' },
  // 盐酸达泊西汀（补充规格）
  { id: did('dapoxetine', 3), genericName: '盐酸达泊西汀片', brandName: '艾时达', dosageForm: '片剂', spec: '30mg', packageSpec: '3片/盒', manufacturer: '四川科伦', unit: '盒', price: 98.0, stock: 180, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '30mg', category: '男科用药' },
  { id: did('dapoxetine', 4), genericName: '盐酸达泊西汀片', brandName: '艾时达', dosageForm: '片剂', spec: '60mg', packageSpec: '2片/盒', manufacturer: '四川科伦', unit: '盒', price: 128.0, stock: 120, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '60mg', category: '男科用药' },
  { id: did('dapoxetine', 5), genericName: '盐酸达泊西汀片', brandName: '盐酸达泊西汀', dosageForm: '片剂', spec: '30mg', packageSpec: '3片/盒', manufacturer: '山东朗诺', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '30mg', category: '男科用药' },
  // 他达拉非（补充规格）
  { id: did('tadalafil', 6), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '20mg', packageSpec: '1片/盒', manufacturer: '礼来制药', unit: '盒', price: 118.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },
  { id: did('tadalafil', 7), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '礼来制药', unit: '盒', price: 398.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '男科用药' },
  { id: did('tadalafil', 8), genericName: '他达拉非片', brandName: '神度', dosageForm: '片剂', spec: '20mg', packageSpec: '1片/盒', manufacturer: '长春海悦', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },
  { id: did('tadalafil', 9), genericName: '他达拉非片', brandName: '他达拉非', dosageForm: '片剂', spec: '20mg', packageSpec: '1片/盒', manufacturer: '南京正大天晴', unit: '盒', price: 48.0, stock: 180, defaultUsage: '口服', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '男科用药' },

  // ===== 褪黑素 =====
  // 褪黑素
  { id: did('melatonin', 1), genericName: '褪黑素片', brandName: '褪黑素', dosageForm: '片剂', spec: '1mg', packageSpec: '60片/瓶', manufacturer: '汤臣倍健', unit: '瓶', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '1mg', category: '维生素' },
  { id: did('melatonin', 2), genericName: '褪黑素片', brandName: '褪黑素', dosageForm: '片剂', spec: '3mg', packageSpec: '60片/瓶', manufacturer: '汤臣倍健', unit: '瓶', price: 88.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '维生素' },
  { id: did('melatonin', 3), genericName: '褪黑素片', brandName: '褪黑素', dosageForm: '片剂', spec: '5mg', packageSpec: '60片/瓶', manufacturer: '康恩贝', unit: '瓶', price: 98.0, stock: 180, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '5mg', category: '维生素' },
  { id: did('melatonin', 4), genericName: '褪黑素维生素B6片', brandName: '褪黑素维B6', dosageForm: '片剂', spec: '3mg', packageSpec: '60片/瓶', manufacturer: '汤臣倍健', unit: '瓶', price: 98.0, stock: 150, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '维生素' },

  // ===== 输液/注射剂（基础输液） =====
  // 5%葡萄糖注射液（补充更多规格）
  { id: did('glucose-5', 1), genericName: '5%葡萄糖注射液', brandName: '葡萄糖注射液', dosageForm: '注射液', spec: '5% 100ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 4.8, stock: 600, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '100ml', category: '注射剂' },
  { id: did('glucose-5', 2), genericName: '5%葡萄糖注射液', brandName: '葡萄糖注射液', dosageForm: '注射液', spec: '5% 250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 5.5, stock: 500, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('glucose-5', 3), genericName: '5%葡萄糖注射液', brandName: '葡萄糖注射液', dosageForm: '注射液', spec: '5% 500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 7.0, stock: 400, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  // 葡萄糖氯化钠注射液
  { id: did('glucose-saline', 1), genericName: '葡萄糖氯化钠注射液', brandName: '糖盐水', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 5.8, stock: 400, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('glucose-saline', 2), genericName: '葡萄糖氯化钠注射液', brandName: '糖盐水', dosageForm: '注射液', spec: '500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 7.5, stock: 300, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  // 复方氯化钠注射液
  { id: did('compound-sodium-chloride', 1), genericName: '复方氯化钠注射液', brandName: '林格液', dosageForm: '注射液', spec: '500ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '袋', price: 8.5, stock: 300, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '500ml', category: '注射剂' },
  // 甘露醇注射液
  { id: did('mannitol-20', 1), genericName: '甘露醇注射液', brandName: '甘露醇', dosageForm: '注射液', spec: '20% 250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '静脉滴注', defaultFrequency: '每6-8小时1次', defaultDosage: '250ml', category: '注射剂' },
  // 甘油果糖注射液
  { id: did('glycerol-fructose', 1), genericName: '甘油果糖注射液', brandName: '甘油果糖', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/袋', manufacturer: '四川科伦', unit: '瓶', price: 28.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1-2次', defaultDosage: '250ml', category: '注射剂' },
  // 脂肪乳注射液
  { id: did('fat-emulsion-20', 1), genericName: '脂肪乳注射液', brandName: '英脱利匹特', dosageForm: '注射液', spec: '20% 250ml', packageSpec: '1瓶/袋', manufacturer: '华瑞制药', unit: '瓶', price: 68.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('fat-emulsion-20', 2), genericName: '脂肪乳注射液', brandName: '力能', dosageForm: '注射液', spec: '20% 250ml', packageSpec: '1瓶/袋', manufacturer: '费森尤斯卡比', unit: '瓶', price: 78.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  // 复方氨基酸注射液
  { id: did('compound-amino-acid', 1), genericName: '复方氨基酸注射液', brandName: '凡命', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/袋', manufacturer: '华瑞制药', unit: '瓶', price: 38.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },
  { id: did('compound-amino-acid', 2), genericName: '复方氨基酸注射液(18AA)', brandName: '乐凡命', dosageForm: '注射液', spec: '250ml', packageSpec: '1瓶/袋', manufacturer: '费森尤斯卡比', unit: '瓶', price: 45.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '250ml', category: '注射剂' },

  // ===== 抗生素（补充规格） =====
  // 注射用阿莫西林钠克拉维酸钾
  { id: did('amoxicillin-clav', 1), genericName: '注射用阿莫西林钠克拉维酸钾', brandName: '安灭菌', dosageForm: '注射用粉针', spec: '1.2g', packageSpec: '10支/盒', manufacturer: '华北制药', unit: '盒', price: 88.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '1.2g', category: '抗生素', needSkinTest: true },
  // 注射用头孢呋辛钠
  { id: did('cefuroxime-inj', 1), genericName: '注射用头孢呋辛钠', brandName: '西力欣', dosageForm: '注射用粉针', spec: '0.75g', packageSpec: '10支/盒', manufacturer: '葛兰素史克', unit: '盒', price: 128.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.75g', category: '抗生素', needSkinTest: true },
  // 盐酸左氧氟沙星氯化钠注射液（另规格）
  { id: did('levofloxacin-inj', 1), genericName: '盐酸左氧氟沙星氯化钠注射液', brandName: '来立信', dosageForm: '注射液', spec: '0.2g/100ml', packageSpec: '1瓶/袋', manufacturer: '浙江医药', unit: '袋', price: 32.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗生素' },
  // 阿奇霉素注射液
  { id: did('azithromycin-inj', 1), genericName: '阿奇霉素注射液', brandName: '阿奇霉素', dosageForm: '注射液', spec: '0.5g/250ml', packageSpec: '1瓶/袋', manufacturer: '石药集团', unit: '袋', price: 45.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },
  // 克拉霉素
  { id: did('clarithromycin', 1), genericName: '克拉霉素片', brandName: '克拉仙', dosageForm: '片剂', spec: '0.25g', packageSpec: '8片/盒', manufacturer: '雅培制药', unit: '盒', price: 78.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },
  { id: did('clarithromycin', 2), genericName: '克拉霉素片', brandName: '诺邦', dosageForm: '片剂', spec: '0.25g', packageSpec: '6片/盒', manufacturer: '江苏恒瑞', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '抗生素' },

  // ===== 降压药（补充） =====
  // 盐酸特拉唑嗪
  { id: did('terazosin', 1), genericName: '盐酸特拉唑嗪片', brandName: '高特灵', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '雅培制药', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '心血管' },
  { id: did('terazosin', 2), genericName: '盐酸特拉唑嗪片', brandName: '马沙尼', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '北京赛科', unit: '盒', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '心血管' },
  // 可乐定
  { id: did('clonidine', 1), genericName: '盐酸可乐定片', brandName: '可乐定', dosageForm: '片剂', spec: '75μg', packageSpec: '100片/瓶', manufacturer: '常州制药', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '75μg', category: '心血管' },

  // ===== 降糖药（补充胰岛素） =====
  // 胰岛素注射液（动物胰岛素/常规胰岛素）
  { id: did('insulin-injection', 1), genericName: '胰岛素注射液', brandName: '普通胰岛素', dosageForm: '注射液', spec: '400U/10ml', packageSpec: '1瓶/盒', manufacturer: '江苏万邦', unit: '瓶', price: 28.0, stock: 200, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '4U', category: '内分泌' },
  // 门冬胰岛素
  { id: did('insulin-aspart', 1), genericName: '门冬胰岛素注射液', brandName: '诺和锐', dosageForm: '注射液', spec: '300U/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '盒', price: 108.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '6U', category: '内分泌' },
  { id: did('insulin-aspart', 2), genericName: '门冬胰岛素30注射液', brandName: '诺和锐30', dosageForm: '注射液', spec: '300U/3ml', packageSpec: '1支/盒', manufacturer: '诺和诺德', unit: '盒', price: 118.0, stock: 120, defaultUsage: '皮下注射', defaultFrequency: '每日2次(BID)', defaultDosage: '10U', category: '内分泌' },

  // ===== 维生素及营养（补充） =====
  // 维生素B6
  { id: did('vitamin_b6', 1), genericName: '维生素B6片', brandName: '维生素B6', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '瓶', price: 5.5, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '维生素' },
  // 维生素B12
  { id: did('vitamin_b12', 1), genericName: '维生素B12片', brandName: '维生素B12', dosageForm: '片剂', spec: '500μg', packageSpec: '100片/瓶', manufacturer: '山西云鹏制药', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '500μg', category: '维生素' },
  // 叶酸
  { id: did('folic_acid', 1), genericName: '叶酸片', brandName: '斯利安', dosageForm: '片剂', spec: '0.4mg', packageSpec: '93片/盒', manufacturer: '斯利安药业', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4mg', category: '维生素' },
  { id: did('folic_acid', 2), genericName: '叶酸片', brandName: '叶酸', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '江苏联环药业', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '维生素' },
  // 维生素C
  { id: did('vitamin_c', 1), genericName: '维生素C片', brandName: '维生素C', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '东北制药', unit: '瓶', price: 5.0, stock: 400, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '维生素' },
  // 维生素E
  { id: did('vitamin_e', 1), genericName: '维生素E软胶囊', brandName: '维生素E', dosageForm: '软胶囊', spec: '0.1g', packageSpec: '60粒/瓶', manufacturer: '浙江医药', unit: '瓶', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.1g', category: '维生素' },
  // 维生素D3
  { id: did('vitamin_d3', 1), genericName: '维生素D3滴剂', brandName: '伊可新', dosageForm: '滴剂', spec: '400IU', packageSpec: '30粒/盒', manufacturer: '山东达因海洋', unit: '盒', price: 45.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '400IU', category: '维生素' },
  { id: did('vitamin_d3', 2), genericName: '维生素D3滴剂', brandName: '星鲨', dosageForm: '滴剂', spec: '400IU', packageSpec: '30粒/盒', manufacturer: '厦门星鲨', unit: '盒', price: 38.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '400IU', category: '维生素' },
  { id: did('vitamin_d3', 3), genericName: '维生素D3滴剂', brandName: '星鲨', dosageForm: '滴剂', spec: '800IU', packageSpec: '30粒/盒', manufacturer: '厦门星鲨', unit: '盒', price: 55.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '800IU', category: '维生素' },
  // 钙剂
  { id: did('calcium_carbonate', 1), genericName: '碳酸钙D3片', brandName: '钙尔奇', dosageForm: '片剂', spec: '600mg', packageSpec: '60片/瓶', manufacturer: '惠氏制药', unit: '瓶', price: 68.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1-2次', defaultDosage: '600mg', category: '维生素' },
  { id: did('calcium_carbonate', 2), genericName: '碳酸钙D3片', brandName: '迪巧', dosageForm: '片剂', spec: '600mg', packageSpec: '60片/瓶', manufacturer: '安士制药', unit: '瓶', price: 58.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '600mg', category: '维生素' },
  // 锌剂（葡萄糖酸锌）
  { id: did('zinc_gluconate', 1), genericName: '葡萄糖酸锌片', brandName: '葡萄糖酸锌', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '瓶', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '维生素' },
  // 复合维生素B
  { id: did('vitamin_b_complex', 1), genericName: '复合维生素B片', brandName: '复合维生素B', dosageForm: '片剂', spec: '100片', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '维生素' },

  // ===== 心境稳定剂（丙戊酸镁 - 用户点名追加） =====
  // 丙戊酸镁缓释片（神泰 / 0.25g / 0.5g）
  { id: did('valproate-magnesium', 1), genericName: '丙戊酸镁缓释片', brandName: '神泰', dosageForm: '缓释片', spec: '0.25g', packageSpec: '30片/盒', manufacturer: '湖南省湘中制药', unit: '盒', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '心境稳定剂' },
  { id: did('valproate-magnesium', 2), genericName: '丙戊酸镁缓释片', brandName: '神泰', dosageForm: '缓释片', spec: '0.5g', packageSpec: '30片/盒', manufacturer: '湖南省湘中制药', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '心境稳定剂' },
  { id: did('valproate-magnesium', 3), genericName: '丙戊酸镁缓释片', brandName: '丙戊酸镁', dosageForm: '缓释片', spec: '0.25g', packageSpec: '48片/瓶', manufacturer: '江苏恒瑞医药', unit: '瓶', price: 55.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '心境稳定剂' },
  { id: did('valproate-magnesium', 4), genericName: '丙戊酸镁片', brandName: '丙戊酸镁', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '湖南省湘中制药', unit: '瓶', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心境稳定剂' },
  { id: did('valproate-magnesium', 5), genericName: '丙戊酸镁片', brandName: '丙戊酸镁', dosageForm: '片剂', spec: '0.2g', packageSpec: '60片/瓶', manufacturer: '江苏恩华药业', unit: '瓶', price: 18.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心境稳定剂' },

  // ===== 抗精神病药（补充） =====
  // 齐拉西酮（卓乐定 / 力复君安）
  { id: did('ziprasidone', 1), genericName: '盐酸齐拉西酮胶囊', brandName: '卓乐定', dosageForm: '胶囊', spec: '40mg', packageSpec: '10粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 128.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('ziprasidone', 2), genericName: '盐酸齐拉西酮片', brandName: '力复君安', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '重庆圣华曦', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('ziprasidone', 3), genericName: '注射用齐拉西酮', brandName: '卓乐定', dosageForm: '注射用粉针', spec: '20mg', packageSpec: '1支/盒', manufacturer: '辉瑞制药', unit: '支', price: 68.0, stock: 60, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '20mg', category: '抗精神病药' },
  // 硫利达嗪
  { id: did('thioridazine', 1), genericName: '盐酸硫利达嗪片', brandName: '硫利达嗪', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '湖南洞庭药业', unit: '瓶', price: 35.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '抗精神病药' },
  { id: did('thioridazine', 2), genericName: '盐酸硫利达嗪片', brandName: '利达新', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 48.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '抗精神病药' },

  // ===== 抗抑郁药（补充） =====
  // 阿戈美拉汀（维度新 / 阿美宁）
  { id: did('agomelatine', 1), genericName: '阿戈美拉汀片', brandName: '维度新', dosageForm: '片剂', spec: '25mg', packageSpec: '14片/盒', manufacturer: '法国施维雅', unit: '盒', price: 268.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('agomelatine', 2), genericName: '阿戈美拉汀片', brandName: '阿美宁', dosageForm: '片剂', spec: '25mg', packageSpec: '14片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 148.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '25mg', category: '抗抑郁药' },
  // 氟伏沙明（兰释 / 瑞必乐）
  { id: did('fluvoxamine', 1), genericName: '马来酸氟伏沙明片', brandName: '兰释', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '雅培制药', unit: '盒', price: 98.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '50mg', category: '抗抑郁药' },
  { id: did('fluvoxamine', 2), genericName: '马来酸氟伏沙明片', brandName: '兰释', dosageForm: '片剂', spec: '100mg', packageSpec: '30片/盒', manufacturer: '雅培制药', unit: '盒', price: 158.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '100mg', category: '抗抑郁药' },
  { id: did('fluvoxamine', 3), genericName: '马来酸氟伏沙明片', brandName: '瑞必乐', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '丽珠集团', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '50mg', category: '抗抑郁药' },
  // 瑞波西汀
  { id: did('reboxetine', 1), genericName: '甲磺酸瑞波西汀片', brandName: '瑞波西汀', dosageForm: '片剂', spec: '4mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 68.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗抑郁药' },
  { id: did('reboxetine', 2), genericName: '甲磺酸瑞波西汀胶囊', brandName: '瑞波西汀', dosageForm: '胶囊', spec: '4mg', packageSpec: '24粒/盒', manufacturer: '重庆药友', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗抑郁药' },

  // ===== 催眠中成药（补充） =====
  // 甜梦胶囊
  { id: did('tianmeng', 1), genericName: '甜梦胶囊', brandName: '甜梦胶囊', dosageForm: '胶囊', spec: '0.4g', packageSpec: '36粒/盒', manufacturer: '烟台荣昌制药', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '中成药' },
  { id: did('tianmeng', 2), genericName: '甜梦口服液', brandName: '甜梦', dosageForm: '口服液', spec: '10ml', packageSpec: '10支/盒', manufacturer: '烟台荣昌制药', unit: '盒', price: 45.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '中成药' },

  // ===== 抗生素（补充 - 氨基糖苷类 / 其他） =====
  // 阿米卡星
  { id: did('amikacin', 1), genericName: '硫酸阿米卡星注射液', brandName: '阿米卡星', dosageForm: '注射液', spec: '0.2g/2ml', packageSpec: '10支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 28.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每12小时1次', defaultDosage: '0.2g', category: '抗生素' },
  { id: did('amikacin', 2), genericName: '注射用硫酸阿米卡星', brandName: '阿米卡星', dosageForm: '注射用粉针', spec: '0.4g', packageSpec: '1支/瓶', manufacturer: '四川科伦', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.4g', category: '抗生素' },
  // 庆大霉素
  { id: did('gentamicin', 1), genericName: '硫酸庆大霉素注射液', brandName: '庆大霉素', dosageForm: '注射液', spec: '8万U/2ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 12.0, stock: 300, defaultUsage: '肌内注射', defaultFrequency: '每8小时1次', defaultDosage: '8万U', category: '抗生素' },
  { id: did('gentamicin', 2), genericName: '硫酸庆大霉素片', brandName: '庆大霉素', dosageForm: '片剂', spec: '40mg', packageSpec: '100片/瓶', manufacturer: '山西云鹏制药', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '80mg', category: '抗生素' },
  // 依替米星
  { id: did('etimicin', 1), genericName: '硫酸依替米星注射液', brandName: '悉能', dosageForm: '注射液', spec: '0.1g/2ml', packageSpec: '1支/盒', manufacturer: '无锡济民可信', unit: '支', price: 48.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每12小时1次', defaultDosage: '0.1g', category: '抗生素' },
  { id: did('etimicin', 2), genericName: '注射用硫酸依替米星', brandName: '爱大', dosageForm: '注射用粉针', spec: '0.2g', packageSpec: '1支/瓶', manufacturer: '杭州爱大制药', unit: '瓶', price: 68.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '抗生素' },
  // 呋喃妥因
  { id: did('nitrofurantoin', 1), genericName: '呋喃妥因肠溶片', brandName: '呋喃妥因', dosageForm: '肠溶片', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '天津力生制药', unit: '瓶', price: 12.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '50mg', category: '抗生素' },
  { id: did('nitrofurantoin', 2), genericName: '呋喃妥因肠溶胶囊', brandName: '呋喃妥因', dosageForm: '肠溶胶囊', spec: '0.1g', packageSpec: '30粒/瓶', manufacturer: '山西云鹏制药', unit: '瓶', price: 25.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日4次(QID)', defaultDosage: '0.1g', category: '抗生素' },
  // 达托霉素
  { id: did('daptomycin', 1), genericName: '注射用达托霉素', brandName: '达托霉素', dosageForm: '注射用粉针', spec: '0.5g', packageSpec: '1支/瓶', manufacturer: '恒瑞医药', unit: '瓶', price: 880.0, stock: 30, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5g', category: '抗生素' },

  // ===== 心血管 - 抗心绞痛 / 抗心律失常 / 抗凝抗血小板（补充） =====
  // 硝酸甘油
  { id: did('nitroglycerin', 1), genericName: '硝酸甘油片', brandName: '硝酸甘油', dosageForm: '片剂', spec: '0.5mg', packageSpec: '100片/瓶', manufacturer: '北京益民药业', unit: '瓶', price: 12.0, stock: 300, defaultUsage: '舌下含服', defaultFrequency: '必要时(PRN)', defaultDosage: '0.5mg', category: '心血管' },
  { id: did('nitroglycerin', 2), genericName: '硝酸甘油注射液', brandName: '硝酸甘油', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '北京益民药业', unit: '盒', price: 28.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '持续泵入', defaultDosage: '5mg', category: '心血管' },
  // 单硝酸异山梨酯
  { id: did('isosorbide-mononitrate', 1), genericName: '单硝酸异山梨酯片', brandName: '鲁南欣康', dosageForm: '片剂', spec: '20mg', packageSpec: '48片/盒', manufacturer: '鲁南贝特', unit: '盒', price: 45.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '心血管' },
  { id: did('isosorbide-mononitrate', 2), genericName: '单硝酸异山梨酯缓释片', brandName: '依姆多', dosageForm: '缓释片', spec: '60mg', packageSpec: '7片/盒', manufacturer: '阿斯利康', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '心血管' },
  { id: did('isosorbide-mononitrate', 3), genericName: '单硝酸异山梨酯缓释胶囊', brandName: '异乐定', dosageForm: '缓释胶囊', spec: '50mg', packageSpec: '20粒/盒', manufacturer: '珠海许瓦兹', unit: '盒', price: 48.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '心血管' },
  // 硝酸异山梨酯
  { id: did('isosorbide-dinitrate', 1), genericName: '硝酸异山梨酯片', brandName: '消心痛', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '天津力生制药', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '舌下含服', defaultFrequency: '必要时(PRN)', defaultDosage: '5mg', category: '心血管' },
  // 曲美他嗪
  { id: did('trimetazidine', 1), genericName: '盐酸曲美他嗪片', brandName: '万爽力', dosageForm: '片剂', spec: '20mg', packageSpec: '30片/盒', manufacturer: '施维雅(天津)', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '心血管' },
  { id: did('trimetazidine', 2), genericName: '盐酸曲美他嗪缓释片', brandName: '万爽力', dosageForm: '缓释片', spec: '35mg', packageSpec: '30片/盒', manufacturer: '施维雅(天津)', unit: '盒', price: 72.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '35mg', category: '心血管' },
  // 尼可地尔
  { id: did('nicorandil', 1), genericName: '尼可地尔片', brandName: '喜格迈', dosageForm: '片剂', spec: '5mg', packageSpec: '30片/盒', manufacturer: '日本中外制药', unit: '盒', price: 78.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '心血管' },
  { id: did('nicorandil', 2), genericName: '尼可地尔片', brandName: '尼可地尔', dosageForm: '片剂', spec: '5mg', packageSpec: '24片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 42.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '心血管' },
  // 华法林
  { id: did('warfarin', 1), genericName: '华法林钠片', brandName: '华法林', dosageForm: '片剂', spec: '2.5mg', packageSpec: '60片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5mg', category: '心血管' },
  { id: did('warfarin', 2), genericName: '华法林钠片', brandName: '华法林', dosageForm: '片剂', spec: '3mg', packageSpec: '100片/瓶', manufacturer: '齐鲁制药', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '3mg', category: '心血管' },
  // 利伐沙班
  { id: did('rivaroxaban', 1), genericName: '利伐沙班片', brandName: '拜瑞妥', dosageForm: '片剂', spec: '10mg', packageSpec: '5片/盒', manufacturer: '拜耳医药', unit: '盒', price: 138.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  { id: did('rivaroxaban', 2), genericName: '利伐沙班片', brandName: '拜瑞妥', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '拜耳医药', unit: '盒', price: 198.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '心血管' },
  { id: did('rivaroxaban', 3), genericName: '利伐沙班片', brandName: '利伐沙班', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '正大天晴', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '心血管' },
  // 达比加群酯
  { id: did('dabigatran', 1), genericName: '达比加群酯胶囊', brandName: '泰毕全', dosageForm: '胶囊', spec: '110mg', packageSpec: '10粒/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 168.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '110mg', category: '心血管' },
  { id: did('dabigatran', 2), genericName: '达比加群酯胶囊', brandName: '泰毕全', dosageForm: '胶囊', spec: '150mg', packageSpec: '10粒/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 198.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '150mg', category: '心血管' },
  // 阿哌沙班
  { id: did('apixaban', 1), genericName: '阿哌沙班片', brandName: '艾乐妥', dosageForm: '片剂', spec: '2.5mg', packageSpec: '10片/盒', manufacturer: '百时美施贵宝', unit: '盒', price: 168.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '心血管' },
  // 氯吡格雷
  { id: did('clopidogrel', 1), genericName: '硫酸氢氯吡格雷片', brandName: '波立维', dosageForm: '片剂', spec: '75mg', packageSpec: '7片/盒', manufacturer: '赛诺菲', unit: '盒', price: 98.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  { id: did('clopidogrel', 2), genericName: '硫酸氢氯吡格雷片', brandName: '泰嘉', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/瓶', manufacturer: '深圳信立泰', unit: '瓶', price: 48.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '心血管' },
  // 替格瑞洛
  { id: did('ticagrelor', 1), genericName: '替格瑞洛片', brandName: '倍林达', dosageForm: '片剂', spec: '90mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 138.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '90mg', category: '心血管' },
  { id: did('ticagrelor', 2), genericName: '替格瑞洛片', brandName: '替格瑞洛', dosageForm: '片剂', spec: '90mg', packageSpec: '14片/盒', manufacturer: '正大天晴', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '90mg', category: '心血管' },
  // 阿司匹林肠溶片
  { id: did('aspirin', 1), genericName: '阿司匹林肠溶片', brandName: '拜阿司匹灵', dosageForm: '肠溶片', spec: '100mg', packageSpec: '30片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  { id: did('aspirin', 2), genericName: '阿司匹林肠溶片', brandName: '阿司匹林', dosageForm: '肠溶片', spec: '100mg', packageSpec: '30片/瓶', manufacturer: '石药集团', unit: '瓶', price: 15.0, stock: 350, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100mg', category: '心血管' },
  // 西洛他唑
  { id: did('cilostazol', 1), genericName: '西洛他唑片', brandName: '培达', dosageForm: '片剂', spec: '50mg', packageSpec: '12片/盒', manufacturer: '中国大冢', unit: '盒', price: 58.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '50mg', category: '心血管' },
  // 普罗帕酮（心律平）
  { id: did('propafenone', 1), genericName: '盐酸普罗帕酮片', brandName: '心律平', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '心血管' },
  { id: did('propafenone', 2), genericName: '盐酸普罗帕酮注射液', brandName: '心律平', dosageForm: '注射液', spec: '35mg/10ml', packageSpec: '5支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 32.0, stock: 100, defaultUsage: '静脉注射', defaultFrequency: '必要时(PRN)', defaultDosage: '35mg', category: '心血管' },
  // 美西律
  { id: did('mexiletine', 1), genericName: '盐酸美西律片', brandName: '慢心律', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '石药集团', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '心血管' },
  // 胺碘酮
  { id: did('amiodarone', 1), genericName: '盐酸胺碘酮片', brandName: '可达龙', dosageForm: '片剂', spec: '200mg', packageSpec: '10片/盒', manufacturer: '赛诺菲', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '200mg', category: '心血管' },
  { id: did('amiodarone', 2), genericName: '盐酸胺碘酮注射液', brandName: '可达龙', dosageForm: '注射液', spec: '150mg/3ml', packageSpec: '6支/盒', manufacturer: '赛诺菲', unit: '盒', price: 128.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '必要时(PRN)', defaultDosage: '150mg', category: '心血管' },
  // 维拉帕米
  { id: did('verapamil', 1), genericName: '盐酸维拉帕米片', brandName: '异搏定', dosageForm: '片剂', spec: '40mg', packageSpec: '30片/瓶', manufacturer: '广东华南制药', unit: '瓶', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '40mg', category: '心血管' },
  { id: did('verapamil', 2), genericName: '盐酸维拉帕米缓释片', brandName: '盖衡', dosageForm: '缓释片', spec: '120mg', packageSpec: '30片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '120mg', category: '心血管' },
  // 地尔硫卓
  { id: did('diltiazem', 1), genericName: '盐酸地尔硫卓片', brandName: '合心爽', dosageForm: '片剂', spec: '30mg', packageSpec: '50片/盒', manufacturer: '天津田边', unit: '盒', price: 32.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '心血管' },
  { id: did('diltiazem', 2), genericName: '盐酸地尔硫卓缓释胶囊', brandName: '合贝爽', dosageForm: '缓释胶囊', spec: '90mg', packageSpec: '10粒/盒', manufacturer: '天津田边', unit: '盒', price: 48.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '90mg', category: '心血管' },
  // 丹参滴丸 / 速效救心丸
  { id: did('danshen-drops', 1), genericName: '复方丹参滴丸', brandName: '丹参滴丸', dosageForm: '滴丸', spec: '27mg', packageSpec: '180丸/瓶', manufacturer: '天士力制药', unit: '瓶', price: 38.0, stock: 300, defaultUsage: '口服或舌下含服', defaultFrequency: '每日3次(TID)', defaultDosage: '10丸', category: '中成药' },
  { id: did('jiuxin', 1), genericName: '速效救心丸', brandName: '速效救心丸', dosageForm: '滴丸', spec: '40mg', packageSpec: '120丸/瓶', manufacturer: '天津中新药业', unit: '瓶', price: 48.0, stock: 300, defaultUsage: '舌下含服', defaultFrequency: '必要时(PRN)', defaultDosage: '6丸', category: '中成药' },

  // ===== 内分泌 - 甲状腺 / 激素（补充） =====
  // 左甲状腺素钠
  { id: did('levothyroxine', 1), genericName: '左甲状腺素钠片', brandName: '优甲乐', dosageForm: '片剂', spec: '50μg', packageSpec: '100片/盒', manufacturer: '德国默克', unit: '盒', price: 38.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50μg', category: '内分泌' },
  { id: did('levothyroxine', 2), genericName: '左甲状腺素钠片', brandName: '优甲乐', dosageForm: '片剂', spec: '100μg', packageSpec: '100片/盒', manufacturer: '德国默克', unit: '盒', price: 58.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '100μg', category: '内分泌' },
  // 甲巯咪唑
  { id: did('methimazole', 1), genericName: '甲巯咪唑片', brandName: '他巴唑', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '内分泌' },
  { id: did('methimazole', 2), genericName: '甲巯咪唑片', brandName: '赛治', dosageForm: '片剂', spec: '10mg', packageSpec: '50片/盒', manufacturer: '德国默克', unit: '盒', price: 38.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10mg', category: '内分泌' },
  // 丙硫氧嘧啶
  { id: did('propylthiouracil', 1), genericName: '丙硫氧嘧啶片', brandName: '丙硫氧嘧啶', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '上海朝晖药业', unit: '瓶', price: 25.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '内分泌' },
  // 泼尼松
  { id: did('prednisone', 1), genericName: '醋酸泼尼松片', brandName: '强的松', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '瓶', price: 10.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  // 甲泼尼龙
  { id: did('methylprednisolone', 1), genericName: '甲泼尼龙片', brandName: '美卓乐', dosageForm: '片剂', spec: '4mg', packageSpec: '30片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '内分泌' },
  { id: did('methylprednisolone', 2), genericName: '注射用甲泼尼龙琥珀酸钠', brandName: '甲强龙', dosageForm: '注射用粉针', spec: '40mg', packageSpec: '1支/瓶', manufacturer: '辉瑞制药', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '内分泌' },
  // 地塞米松
  { id: did('dexamethasone', 1), genericName: '地塞米松片', brandName: '地塞米松', dosageForm: '片剂', spec: '0.75mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '瓶', price: 12.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.75mg', category: '内分泌' },
  { id: did('dexamethasone', 2), genericName: '地塞米松磷酸钠注射液', brandName: '地塞米松', dosageForm: '注射液', spec: '5mg/1ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 18.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  // 氢化可的松
  { id: did('hydrocortisone', 1), genericName: '氢化可的松片', brandName: '氢化可的松', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '天津信谊津津', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '内分泌' },
  // 溴隐亭
  { id: did('bromocriptine', 1), genericName: '甲磺酸溴隐亭片', brandName: '溴隐亭', dosageForm: '片剂', spec: '2.5mg', packageSpec: '30片/盒', manufacturer: '匈牙利吉瑞', unit: '盒', price: 138.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2.5mg', category: '内分泌' },

  // ===== 雌激素 / 孕激素（性别肯定治疗 & 妇科内分泌） =====
  // 戊酸雌二醇片
  { id: did('estradiol-val', 1), genericName: '戊酸雌二醇片', brandName: '补佳乐', dosageForm: '片剂', spec: '1mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('estradiol-val', 2), genericName: '戊酸雌二醇片', brandName: '戊酸雌二醇', dosageForm: '片剂', spec: '1mg', packageSpec: '21片/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('estradiol-val', 3), genericName: '戊酸雌二醇片', brandName: '补佳乐', dosageForm: '片剂', spec: '2mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 58.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  // 雌二醇凝胶
  { id: did('estradiol-gel', 1), genericName: '雌二醇凝胶', brandName: '雌二醇凝胶', dosageForm: '凝胶剂', spec: '40g:24mg', packageSpec: '1支/盒', manufacturer: '健民药业', unit: '支', price: 88.0, stock: 100, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '1.5g(含雌二醇0.9mg)', category: '内分泌' },
  { id: did('estradiol-gel', 2), genericName: '雌二醇凝胶', brandName: '爱斯妥', dosageForm: '凝胶剂', spec: '0.06% 80g', packageSpec: '1支/盒', manufacturer: 'Besins Healthcare', unit: '支', price: 168.0, stock: 60, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5g(含雌二醇1.5mg)', category: '内分泌' },
  // 雌二醇片
  { id: did('estradiol-tab', 1), genericName: '雌二醇片', brandName: '雌二醇', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 58.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('estradiol-tab', 2), genericName: '雌二醇片', brandName: '诺坤复', dosageForm: '片剂', spec: '2mg', packageSpec: '28片/盒', manufacturer: 'Novo Nordisk', unit: '盒', price: 128.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '内分泌' },
  // 苯甲酸雌二醇注射液
  { id: did('estradiol-benzoate', 1), genericName: '苯甲酸雌二醇注射液', brandName: '苯甲酸雌二醇', dosageForm: '注射液', spec: '1ml:2mg', packageSpec: '10支/盒', manufacturer: '华润双鹤', unit: '盒', price: 68.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每周2-3次', defaultDosage: '2mg', category: '内分泌' },
  { id: did('estradiol-benzoate', 2), genericName: '苯甲酸雌二醇注射液', brandName: '苯甲酸雌二醇', dosageForm: '注射液', spec: '1ml:2mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 58.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '每周2-3次', defaultDosage: '2mg', category: '内分泌' },
  // 丙酸雌二醇注射液
  { id: did('estradiol-propionate', 1), genericName: '丙酸雌二醇注射液', brandName: '丙酸雌二醇', dosageForm: '注射液', spec: '1ml:1mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 48.0, stock: 120, defaultUsage: '肌内注射', defaultFrequency: '每周2-3次', defaultDosage: '1mg', category: '内分泌' },
  { id: did('estradiol-propionate', 2), genericName: '丙酸雌二醇注射液', brandName: '丙酸雌二醇', dosageForm: '注射液', spec: '1ml:2mg', packageSpec: '10支/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 55.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '每周2-3次', defaultDosage: '2mg', category: '内分泌' },
  { id: did('estradiol-propionate', 3), genericName: '丙酸雌二醇注射液', brandName: '丙酸雌二醇', dosageForm: '注射液', spec: '1ml:5mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 88.0, stock: 60, defaultUsage: '肌内注射', defaultFrequency: '每周1次', defaultDosage: '5mg', category: '内分泌' },
  // 雌二醇片/雌二醇地屈孕酮片复合包装（芬吗通）
  { id: did('estradiol-dydrogesterone', 1), genericName: '雌二醇片/雌二醇地屈孕酮片复合包装', brandName: '芬吗通', dosageForm: '片剂', spec: '1mg/10mg', packageSpec: '28片/盒', manufacturer: '雅培制药', unit: '盒', price: 128.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1片', category: '内分泌' },
  { id: did('estradiol-dydrogesterone', 2), genericName: '雌二醇片/雌二醇地屈孕酮片复合包装', brandName: '芬吗通', dosageForm: '片剂', spec: '2mg/10mg', packageSpec: '28片/盒', manufacturer: '雅培制药', unit: '盒', price: 158.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1片', category: '内分泌' },
  // 结合雌激素片
  { id: did('conjugated-estrogen', 1), genericName: '结合雌激素片', brandName: '倍美力', dosageForm: '片剂', spec: '0.625mg', packageSpec: '28片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 158.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.625mg', category: '内分泌' },

  // ===== 抗雄激素类 =====
  // 螺内酯片（抗雄用途）
  { id: did('spironolactone-endo', 1), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '江苏正大天晴', unit: '瓶', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('spironolactone-endo', 2), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '杭州民生药业', unit: '瓶', price: 22.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('spironolactone-endo', 3), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '上海信谊', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('spironolactone-endo', 4), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '广州康和药业', unit: '瓶', price: 20.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  // 醋酸环丙孕酮片
  { id: did('cyproterone', 1), genericName: '醋酸环丙孕酮片', brandName: '色普龙', dosageForm: '片剂', spec: '50mg', packageSpec: '50片/盒', manufacturer: '德国拜耳', unit: '盒', price: 498.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('cyproterone', 2), genericName: '醋酸环丙孕酮片', brandName: '醋酸环丙孕酮', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/盒', manufacturer: '上海信谊', unit: '盒', price: 268.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  // 比卡鲁胺片
  { id: did('bicalutamide', 1), genericName: '比卡鲁胺片', brandName: '康士得', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '阿斯利康', unit: '盒', price: 680.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('bicalutamide', 2), genericName: '比卡鲁胺片', brandName: '比卡鲁胺', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '上海复旦复华', unit: '盒', price: 158.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  { id: did('bicalutamide', 3), genericName: '比卡鲁胺片', brandName: '比卡鲁胺', dosageForm: '片剂', spec: '50mg', packageSpec: '14片/盒', manufacturer: '山西振东', unit: '盒', price: 88.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '内分泌' },
  // 非那雄胺片（抗雄/脱发）
  { id: did('finasteride-endo', 1), genericName: '非那雄胺片', brandName: '保列治', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 68.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('finasteride-endo', 2), genericName: '非那雄胺片', brandName: '保法止', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '默沙东', unit: '盒', price: 168.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '内分泌' },
  { id: did('finasteride-endo', 3), genericName: '非那雄胺片', brandName: '非那雄胺', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '杭州默沙东', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },
  { id: did('finasteride-endo', 4), genericName: '非那雄胺片', brandName: '非那雄胺', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '江苏天士力', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '内分泌' },

  // ===== 促性腺激素释放激素类似物（GnRH-a） =====
  // 注射用亮丙瑞林微球
  { id: did('leuprorelin', 1), genericName: '注射用亮丙瑞林微球', brandName: '贝依', dosageForm: '注射用微球', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '上海丽珠', unit: '支', price: 1280.0, stock: 40, defaultUsage: '皮下注射', defaultFrequency: '每月1次(QM)', defaultDosage: '3.75mg', category: '内分泌' },
  { id: did('leuprorelin', 2), genericName: '注射用亮丙瑞林微球', brandName: '抑那通', dosageForm: '注射用微球', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '天津武田', unit: '支', price: 1680.0, stock: 30, defaultUsage: '皮下注射', defaultFrequency: '每月1次(QM)', defaultDosage: '3.75mg', category: '内分泌' },
  { id: did('leuprorelin', 3), genericName: '注射用亮丙瑞林微球', brandName: '博恩诺康', dosageForm: '注射用微球', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '北京博恩特', unit: '支', price: 1180.0, stock: 40, defaultUsage: '皮下注射', defaultFrequency: '每月1次(QM)', defaultDosage: '3.75mg', category: '内分泌' },
  // 戈舍瑞林植入剂
  { id: did('goserelin', 1), genericName: '戈舍瑞林植入剂', brandName: '诺雷德', dosageForm: '植入剂', spec: '3.6mg', packageSpec: '1支/盒', manufacturer: '阿斯利康', unit: '支', price: 1980.0, stock: 30, defaultUsage: '皮下注射', defaultFrequency: '每月1次(QM)', defaultDosage: '3.6mg', category: '内分泌' },
  { id: did('goserelin', 2), genericName: '戈舍瑞林植入剂', brandName: '诺雷德', dosageForm: '植入剂', spec: '10.8mg', packageSpec: '1支/盒', manufacturer: '阿斯利康', unit: '支', price: 4980.0, stock: 20, defaultUsage: '皮下注射', defaultFrequency: '每3个月1次', defaultDosage: '10.8mg', category: '内分泌' },

  // ===== 雄激素类 =====
  // 十一酸睾酮软胶囊
  { id: did('testosterone-undecanoate-endo', 1), genericName: '十一酸睾酮软胶囊', brandName: '安特尔', dosageForm: '软胶囊', spec: '40mg', packageSpec: '16粒/盒', manufacturer: '浙江医药', unit: '盒', price: 128.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  { id: did('testosterone-undecanoate-endo', 2), genericName: '十一酸睾酮软胶囊', brandName: '安雄', dosageForm: '软胶囊', spec: '40mg', packageSpec: '16粒/盒', manufacturer: '南京欧加农', unit: '盒', price: 138.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '内分泌' },
  // 丙酸睾酮注射液
  { id: did('testosterone-propionate', 1), genericName: '丙酸睾酮注射液', brandName: '丙酸睾酮', dosageForm: '注射液', spec: '1ml:25mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 45.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '每周2-3次', defaultDosage: '25mg', category: '内分泌' },
  { id: did('testosterone-propionate', 2), genericName: '丙酸睾酮注射液', brandName: '丙酸睾酮', dosageForm: '注射液', spec: '1ml:50mg', packageSpec: '10支/盒', manufacturer: '华润双鹤', unit: '盒', price: 68.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每周2次', defaultDosage: '50mg', category: '内分泌' },

  // ===== 消化系统（补充） =====
  // 甲氧氯普胺（胃复安）
  { id: did('metoclopramide', 1), genericName: '盐酸甲氧氯普胺片', brandName: '胃复安', dosageForm: '片剂', spec: '5mg', packageSpec: '100片/瓶', manufacturer: '上海金不换', unit: '瓶', price: 10.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '消化系统' },
  { id: did('metoclopramide', 2), genericName: '盐酸甲氧氯普胺注射液', brandName: '胃复安', dosageForm: '注射液', spec: '10mg/1ml', packageSpec: '10支/盒', manufacturer: '上海金不换', unit: '盒', price: 15.0, stock: 200, defaultUsage: '肌内注射', defaultFrequency: '必要时(PRN)', defaultDosage: '10mg', category: '消化系统' },
  // 格拉司琼
  { id: did('granisetron', 1), genericName: '盐酸格拉司琼片', brandName: '格拉司琼', dosageForm: '片剂', spec: '1mg', packageSpec: '10片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 42.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '消化系统' },
  { id: did('granisetron', 2), genericName: '盐酸格拉司琼注射液', brandName: '格拉司琼', dosageForm: '注射液', spec: '3mg/3ml', packageSpec: '5支/盒', manufacturer: '齐鲁制药', unit: '盒', price: 68.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '3mg', category: '消化系统' },
  // 昂丹司琼
  { id: did('ondansetron', 1), genericName: '盐酸昂丹司琼片', brandName: '枢复宁', dosageForm: '片剂', spec: '4mg', packageSpec: '10片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '消化系统' },
  { id: did('ondansetron', 2), genericName: '盐酸昂丹司琼注射液', brandName: '昂丹司琼', dosageForm: '注射液', spec: '4mg/2ml', packageSpec: '5支/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 58.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '4mg', category: '消化系统' },
  // 托烷司琼
  { id: did('tropisetron', 1), genericName: '盐酸托烷司琼注射液', brandName: '托烷司琼', dosageForm: '注射液', spec: '5mg/5ml', packageSpec: '5支/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 88.0, stock: 60, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '消化系统' },
  // 乳果糖
  { id: did('lactulose', 1), genericName: '乳果糖口服溶液', brandName: '杜密克', dosageForm: '口服溶液', spec: '15ml', packageSpec: '6袋/盒', manufacturer: '荷兰雅培', unit: '盒', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '15ml', category: '消化系统' },
  { id: did('lactulose', 2), genericName: '乳果糖口服溶液', brandName: '利动', dosageForm: '口服溶液', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '北京韩美药品', unit: '瓶', price: 38.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10ml', category: '消化系统' },
  // 聚乙二醇4000
  { id: did('macrogol4000', 1), genericName: '聚乙二醇4000散', brandName: '福松', dosageForm: '散剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '博福-益普生', unit: '盒', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1-2次', defaultDosage: '10g', category: '消化系统' },
  { id: did('macrogol4000', 2), genericName: '聚乙二醇4000散', brandName: '长松', dosageForm: '散剂', spec: '10g', packageSpec: '10袋/盒', manufacturer: '重庆华森制药', unit: '盒', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1-2次', defaultDosage: '10g', category: '消化系统' },
  // 开塞露
  { id: did('glycerin-enema', 1), genericName: '开塞露(含甘油)', brandName: '开塞露', dosageForm: '灌肠剂', spec: '20ml', packageSpec: '20支/盒', manufacturer: '上海运佳黄浦', unit: '盒', price: 18.0, stock: 300, defaultUsage: '直肠给药', defaultFrequency: '必要时(PRN)', defaultDosage: '20ml', category: '消化系统' },
  // 复方甘草酸苷
  { id: did('glycyrrhizin', 1), genericName: '复方甘草酸苷片', brandName: '美能', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/盒', manufacturer: '深圳健安医药', unit: '盒', price: 128.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '消化系统' },
  { id: did('glycyrrhizin', 2), genericName: '注射用复方甘草酸苷', brandName: '美能', dosageForm: '注射用粉针', spec: '20mg', packageSpec: '1支/瓶', manufacturer: '深圳健安医药', unit: '瓶', price: 28.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '消化系统' },
  // 谷胱甘肽
  { id: did('glutathione', 1), genericName: '注射用还原型谷胱甘肽', brandName: '古拉定', dosageForm: '注射用粉针', spec: '0.6g', packageSpec: '1支/瓶', manufacturer: '意大利凯西', unit: '瓶', price: 48.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.6g', category: '消化系统' },
  { id: did('glutathione', 2), genericName: '谷胱甘肽片', brandName: '阿拓莫兰', dosageForm: '片剂', spec: '0.1g', packageSpec: '24片/盒', manufacturer: '重庆药友', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '消化系统' },
  // 水飞蓟宾
  { id: did('silybin', 1), genericName: '水飞蓟宾胶囊', brandName: '水林佳', dosageForm: '胶囊', spec: '35mg', packageSpec: '20粒/盒', manufacturer: '天士力制药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '70mg', category: '消化系统' },
  { id: did('silybin', 2), genericName: '水飞蓟素片', brandName: '利加隆', dosageForm: '片剂', spec: '140mg', packageSpec: '10片/盒', manufacturer: '德国马博士', unit: '盒', price: 42.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '140mg', category: '消化系统' },
  // 熊去氧胆酸
  { id: did('ursodeoxycholic', 1), genericName: '熊去氧胆酸胶囊', brandName: '优思弗', dosageForm: '胶囊', spec: '250mg', packageSpec: '25粒/盒', manufacturer: '德国福克', unit: '盒', price: 228.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '250mg', category: '消化系统' },
  { id: did('ursodeoxycholic', 2), genericName: '熊去氧胆酸片', brandName: '熊去氧胆酸', dosageForm: '片剂', spec: '50mg', packageSpec: '30片/瓶', manufacturer: '上海中西药业', unit: '瓶', price: 28.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '消化系统' },
  // 奥曲肽
  { id: did('octreotide', 1), genericName: '醋酸奥曲肽注射液', brandName: '善宁', dosageForm: '注射液', spec: '0.1mg/1ml', packageSpec: '5支/盒', manufacturer: '诺华制药', unit: '盒', price: 1580.0, stock: 30, defaultUsage: '皮下注射', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1mg', category: '消化系统' },
  { id: did('octreotide', 2), genericName: '注射用醋酸奥曲肽', brandName: '奥曲肽', dosageForm: '注射用粉针', spec: '0.1mg', packageSpec: '1支/瓶', manufacturer: '上海第一生化', unit: '瓶', price: 98.0, stock: 80, defaultUsage: '静脉滴注', defaultFrequency: '每8小时1次', defaultDosage: '0.1mg', category: '消化系统' },

  // ===== 呼吸系统（补充） =====
  // 噻托溴铵
  { id: did('tiotropium', 1), genericName: '噻托溴铵粉吸入剂', brandName: '思力华', dosageForm: '粉吸入剂', spec: '18μg', packageSpec: '10粒/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 128.0, stock: 80, defaultUsage: '吸入', defaultFrequency: '每日1次(QD)', defaultDosage: '18μg', category: '呼吸系统' },
  { id: did('tiotropium', 2), genericName: '噻托溴铵喷雾剂', brandName: '思力华能倍乐', dosageForm: '吸入喷雾剂', spec: '2.5μg', packageSpec: '60揿/瓶', manufacturer: '勃林格殷格翰', unit: '瓶', price: 168.0, stock: 60, defaultUsage: '吸入', defaultFrequency: '每日1次(QD)', defaultDosage: '2.5μg', category: '呼吸系统' },
  // 异丙托溴铵
  { id: did('ipratropium', 1), genericName: '异丙托溴铵气雾剂', brandName: '爱全乐', dosageForm: '气雾剂', spec: '20μg', packageSpec: '200揿/瓶', manufacturer: '勃林格殷格翰', unit: '瓶', price: 68.0, stock: 120, defaultUsage: '吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '2揿', category: '呼吸系统' },
  { id: did('ipratropium', 2), genericName: '吸入用异丙托溴铵溶液', brandName: '爱全乐', dosageForm: '雾化吸入溶液', spec: '500μg/2ml', packageSpec: '10支/盒', manufacturer: '勃林格殷格翰', unit: '盒', price: 78.0, stock: 100, defaultUsage: '雾化吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '500μg', category: '呼吸系统' },
  // 孟鲁司特钠
  { id: did('montelukast', 1), genericName: '孟鲁司特钠片', brandName: '顺尔宁', dosageForm: '片剂', spec: '10mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '10mg', category: '呼吸系统' },
  { id: did('montelukast', 2), genericName: '孟鲁司特钠咀嚼片', brandName: '顺尔宁', dosageForm: '咀嚼片', spec: '5mg', packageSpec: '7片/盒', manufacturer: '默沙东', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '5mg', category: '呼吸系统' },
  { id: did('montelukast', 3), genericName: '孟鲁司特钠颗粒', brandName: '顺尔宁', dosageForm: '颗粒剂', spec: '4mg', packageSpec: '7袋/盒', manufacturer: '默沙东', unit: '盒', price: 58.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每晚1次(QN)', defaultDosage: '4mg', category: '呼吸系统' },
  // 扎鲁司特
  { id: did('zafirlukast', 1), genericName: '扎鲁司特片', brandName: '安可来', dosageForm: '片剂', spec: '20mg', packageSpec: '14片/盒', manufacturer: '阿斯利康', unit: '盒', price: 88.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '呼吸系统' },
  // 色甘酸钠
  { id: did('cromoglicate', 1), genericName: '色甘酸钠气雾剂', brandName: '色甘酸钠', dosageForm: '气雾剂', spec: '14g', packageSpec: '1瓶/盒', manufacturer: '上海医药', unit: '瓶', price: 28.0, stock: 100, defaultUsage: '吸入', defaultFrequency: '每日3次(TID)', defaultDosage: '1揿', category: '呼吸系统' },
  // 氨茶碱 / 多索茶碱
  { id: did('aminophylline', 1), genericName: '氨茶碱片', brandName: '氨茶碱', dosageForm: '片剂', spec: '100mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 8.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '100mg', category: '呼吸系统' },
  { id: did('aminophylline', 2), genericName: '氨茶碱注射液', brandName: '氨茶碱', dosageForm: '注射液', spec: '0.25g/2ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 15.0, stock: 200, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '呼吸系统' },
  { id: did('doxofylline', 1), genericName: '多索茶碱片', brandName: '安塞玛', dosageForm: '片剂', spec: '200mg', packageSpec: '10片/盒', manufacturer: '宁波市天衡制药', unit: '盒', price: 32.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '200mg', category: '呼吸系统' },
  { id: did('doxofylline', 2), genericName: '多索茶碱注射液', brandName: '多索茶碱', dosageForm: '注射液', spec: '0.2g/10ml', packageSpec: '6支/盒', manufacturer: '浙江北生药业', unit: '盒', price: 48.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2g', category: '呼吸系统' },
  // 茶碱缓释片
  { id: did('theophylline-sr', 1), genericName: '茶碱缓释片', brandName: '舒弗美', dosageForm: '缓释片', spec: '100mg', packageSpec: '24片/盒', manufacturer: '广州迈特兴华', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '呼吸系统' },
  // 可待因
  { id: did('codeine', 1), genericName: '磷酸可待因片', brandName: '可待因', dosageForm: '片剂', spec: '30mg', packageSpec: '20片/瓶', manufacturer: '青海制药厂', unit: '瓶', price: 18.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '30mg', category: '呼吸系统', controlledSubstance: '第二类' },
  // 右美沙芬
  { id: did('dextromethorphan', 1), genericName: '氢溴酸右美沙芬片', brandName: '右美沙芬', dosageForm: '片剂', spec: '15mg', packageSpec: '24片/盒', manufacturer: '珠海联邦制药', unit: '盒', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15mg', category: '呼吸系统' },
  { id: did('dextromethorphan', 2), genericName: '氢溴酸右美沙芬糖浆', brandName: '右美沙芬', dosageForm: '糖浆剂', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '江苏汉晨药业', unit: '瓶', price: 18.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10ml', category: '呼吸系统' },
  // 喷托维林 / 苯丙哌林
  { id: did('pentoxyverine', 1), genericName: '枸橼酸喷托维林片', brandName: '咳必清', dosageForm: '片剂', spec: '25mg', packageSpec: '100片/瓶', manufacturer: '广东华南药业', unit: '瓶', price: 10.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '呼吸系统' },
  { id: did('benproperine', 1), genericName: '磷酸苯丙哌林片', brandName: '咳快好', dosageForm: '片剂', spec: '20mg', packageSpec: '48片/盒', manufacturer: '广东华南药业', unit: '盒', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '呼吸系统' },

  // ===== 泌尿系统（补充） =====
  // 坦索罗辛
  { id: did('tamsulosin', 1), genericName: '盐酸坦索罗辛缓释胶囊', brandName: '哈乐', dosageForm: '缓释胶囊', spec: '0.2mg', packageSpec: '10粒/盒', manufacturer: '安斯泰来制药', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2mg', category: '泌尿系统' },
  { id: did('tamsulosin', 2), genericName: '盐酸坦索罗辛缓释胶囊', brandName: '齐索', dosageForm: '缓释胶囊', spec: '0.2mg', packageSpec: '20粒/盒', manufacturer: '浙江海力生', unit: '盒', price: 48.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.2mg', category: '泌尿系统' },
  // 非那雄胺
  { id: did('finasteride', 1), genericName: '非那雄胺片', brandName: '保列治', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '泌尿系统' },
  { id: did('finasteride', 2), genericName: '非那雄胺片', brandName: '保法止', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '默沙东', unit: '盒', price: 168.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '泌尿系统' },
  { id: did('finasteride', 3), genericName: '非那雄胺片', brandName: '启悦', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '河南天方药业', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '泌尿系统' },
  // 度他雄胺
  { id: did('dutasteride', 1), genericName: '度他雄胺软胶囊', brandName: '安福达', dosageForm: '软胶囊', spec: '0.5mg', packageSpec: '10粒/盒', manufacturer: '葛兰素史克', unit: '盒', price: 128.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '泌尿系统' },
  // 托特罗定
  { id: did('tolterodine', 1), genericName: '酒石酸托特罗定片', brandName: '舍尼亭', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '南京美瑞制药', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '2mg', category: '泌尿系统' },
  // 索利那新
  { id: did('solifenacin', 1), genericName: '琥珀酸索利那新片', brandName: '卫喜康', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '安斯泰来制药', unit: '盒', price: 98.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '泌尿系统' },
  { id: did('solifenacin', 2), genericName: '琥珀酸索利那新片', brandName: '卫喜康', dosageForm: '片剂', spec: '10mg', packageSpec: '10片/盒', manufacturer: '安斯泰来制药', unit: '盒', price: 128.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '10mg', category: '泌尿系统' },
  // 米拉贝隆
  { id: did('mirabegron', 1), genericName: '米拉贝隆缓释片', brandName: '贝坦利', dosageForm: '缓释片', spec: '50mg', packageSpec: '10片/盒', manufacturer: '安斯泰来制药', unit: '盒', price: 78.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '泌尿系统' },

  // ===== 血液系统（补充） =====
  // 铁剂 - 琥珀酸亚铁 / 硫酸亚铁 / 多糖铁复合物 / 蔗糖铁
  { id: did('ferrous-succinate', 1), genericName: '琥珀酸亚铁片', brandName: '速力菲', dosageForm: '片剂', spec: '0.1g', packageSpec: '20片/盒', manufacturer: '金陵药业', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '血液系统' },
  { id: did('ferrous-sulfate', 1), genericName: '硫酸亚铁片', brandName: '硫酸亚铁', dosageForm: '片剂', spec: '300mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 12.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '300mg', category: '血液系统' },
  { id: did('polysaccharide-iron', 1), genericName: '多糖铁复合物胶囊', brandName: '力蜚能', dosageForm: '胶囊', spec: '150mg', packageSpec: '10粒/盒', manufacturer: '珠海许瓦兹', unit: '盒', price: 48.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '血液系统' },
  { id: did('iron-sucrose', 1), genericName: '蔗糖铁注射液', brandName: '森铁能', dosageForm: '注射液', spec: '100mg/5ml', packageSpec: '5支/盒', manufacturer: '四川科伦', unit: '盒', price: 88.0, stock: 100, defaultUsage: '静脉滴注', defaultFrequency: '每周2-3次', defaultDosage: '100mg', category: '血液系统' },
  // 甲钴胺（维生素B12活性形式）
  { id: did('mecobalamin', 1), genericName: '甲钴胺片', brandName: '弥可保', dosageForm: '片剂', spec: '500μg', packageSpec: '20片/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 38.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '500μg', category: '血液系统' },
  { id: did('mecobalamin', 2), genericName: '甲钴胺注射液', brandName: '弥可保', dosageForm: '注射液', spec: '500μg/1ml', packageSpec: '10支/盒', manufacturer: '卫材(中国)药业', unit: '盒', price: 68.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每周3次', defaultDosage: '500μg', category: '血液系统' },
  // 促红素
  { id: did('epoetin', 1), genericName: '重组人促红素注射液', brandName: '益比奥', dosageForm: '注射液', spec: '3000IU', packageSpec: '1支/瓶', manufacturer: '沈阳三生制药', unit: '支', price: 48.0, stock: 100, defaultUsage: '皮下注射', defaultFrequency: '每周3次', defaultDosage: '3000IU', category: '血液系统' },
  { id: did('epoetin', 2), genericName: '重组人促红素注射液', brandName: '宁红欣', dosageForm: '注射液', spec: '6000IU', packageSpec: '1支/瓶', manufacturer: '南京华欣药业', unit: '支', price: 68.0, stock: 80, defaultUsage: '静脉注射', defaultFrequency: '每周3次', defaultDosage: '6000IU', category: '血液系统' },
  // 利可君 / 鲨肝醇 / 维生素B4（升白药）
  { id: did('leucogen', 1), genericName: '利可君片', brandName: '利可君', dosageForm: '片剂', spec: '20mg', packageSpec: '48片/盒', manufacturer: '江苏吉贝尔药业', unit: '盒', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20mg', category: '血液系统' },
  { id: did('batilol', 1), genericName: '鲨肝醇片', brandName: '鲨肝醇', dosageForm: '片剂', spec: '50mg', packageSpec: '100片/瓶', manufacturer: '江苏鹏鹞药业', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '血液系统' },
  { id: did('vitamin_b4', 1), genericName: '维生素B4片', brandName: '磷酸腺嘌呤', dosageForm: '片剂', spec: '10mg', packageSpec: '100片/瓶', manufacturer: '天津力生制药', unit: '瓶', price: 15.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '血液系统' },
  // 止血药：氨甲环酸 / 酚磺乙胺 / 氨甲苯酸
  { id: did('tranexamic-acid', 1), genericName: '氨甲环酸片', brandName: '妥塞敏', dosageForm: '片剂', spec: '500mg', packageSpec: '20片/盒', manufacturer: '日本第一三共', unit: '盒', price: 228.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '500mg', category: '血液系统' },
  { id: did('tranexamic-acid', 2), genericName: '氨甲环酸注射液', brandName: '氨甲环酸', dosageForm: '注射液', spec: '0.5g/5ml', packageSpec: '5支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 28.0, stock: 120, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '血液系统' },
  { id: did('etamsylate', 1), genericName: '酚磺乙胺注射液', brandName: '止血敏', dosageForm: '注射液', spec: '0.5g/2ml', packageSpec: '10支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 18.0, stock: 150, defaultUsage: '肌内注射', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '血液系统' },
  { id: did('aminomethylbenzoic', 1), genericName: '氨甲苯酸注射液', brandName: '止血芳酸', dosageForm: '注射液', spec: '100mg/10ml', packageSpec: '5支/盒', manufacturer: '上海上药信谊', unit: '盒', price: 12.0, stock: 150, defaultUsage: '静脉滴注', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '血液系统' },
  // 去氨加压素
  { id: did('desmopressin', 1), genericName: '醋酸去氨加压素片', brandName: '弥凝', dosageForm: '片剂', spec: '0.1mg', packageSpec: '30片/瓶', manufacturer: '辉凌制药', unit: '瓶', price: 188.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1mg', category: '血液系统' },
  { id: did('desmopressin', 2), genericName: '醋酸去氨加压素注射液', brandName: '弥柠', dosageForm: '注射液', spec: '15μg/1ml', packageSpec: '10支/盒', manufacturer: '辉凌制药', unit: '盒', price: 268.0, stock: 40, defaultUsage: '静脉注射', defaultFrequency: '每日2次(BID)', defaultDosage: '15μg', category: '血液系统' },

  // ===== 皮肤科外用药（补充） =====
  // 莫匹罗星软膏
  { id: did('mupirocin', 1), genericName: '莫匹罗星软膏', brandName: '百多邦', dosageForm: '软膏', spec: '2% 15g', packageSpec: '1支/盒', manufacturer: '中美史克', unit: '支', price: 32.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 夫西地酸乳膏
  { id: did('fusidic-acid', 1), genericName: '夫西地酸乳膏', brandName: '立思丁', dosageForm: '乳膏', spec: '2% 15g', packageSpec: '1支/盒', manufacturer: '爱尔兰利奥制药', unit: '支', price: 28.0, stock: 180, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 特比萘芬乳膏
  { id: did('terbinafine', 1), genericName: '盐酸特比萘芬乳膏', brandName: '兰美抒', dosageForm: '乳膏', spec: '1% 15g', packageSpec: '1支/盒', manufacturer: '诺华制药', unit: '支', price: 28.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '适量', category: '皮肤科' },
  // 地奈德乳膏
  { id: did('desonide', 1), genericName: '地奈德乳膏', brandName: '力言卓', dosageForm: '乳膏', spec: '0.05% 15g', packageSpec: '1支/盒', manufacturer: '重庆华邦制药', unit: '支', price: 28.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 卤米松乳膏
  { id: did('halometasone', 1), genericName: '卤米松乳膏', brandName: '澳能', dosageForm: '乳膏', spec: '0.05% 10g', packageSpec: '1支/盒', manufacturer: '香港澳美制药', unit: '支', price: 38.0, stock: 150, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 丁酸氢化可的松乳膏
  { id: did('hydrocortisone-butyrate', 1), genericName: '丁酸氢化可的松乳膏', brandName: '尤卓尔', dosageForm: '乳膏', spec: '0.1% 20g', packageSpec: '1支/盒', manufacturer: '天津金耀药业', unit: '支', price: 22.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 他克莫司软膏
  { id: did('tacrolimus-ointment', 1), genericName: '他克莫司软膏', brandName: '普特彼', dosageForm: '软膏', spec: '0.1% 10g', packageSpec: '1支/盒', manufacturer: '安斯泰来制药', unit: '支', price: 128.0, stock: 100, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('tacrolimus-ointment', 2), genericName: '他克莫司软膏', brandName: '普特彼', dosageForm: '软膏', spec: '0.03% 10g', packageSpec: '1支/盒', manufacturer: '安斯泰来制药', unit: '支', price: 108.0, stock: 80, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 吡美莫司乳膏
  { id: did('pimecrolimus', 1), genericName: '吡美莫司乳膏', brandName: '爱宁达', dosageForm: '乳膏', spec: '1% 15g', packageSpec: '1支/盒', manufacturer: '诺华制药', unit: '支', price: 158.0, stock: 80, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  // 炉甘石洗剂
  { id: did('calamine', 1), genericName: '炉甘石洗剂', brandName: '炉甘石', dosageForm: '洗剂', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '上海运佳黄浦', unit: '瓶', price: 8.0, stock: 300, defaultUsage: '外用', defaultFrequency: '每日3次(TID)', defaultDosage: '适量', category: '皮肤科' },
  // 维A酸乳膏
  { id: did('tretinoin', 1), genericName: '维A酸乳膏', brandName: '迪维', dosageForm: '乳膏', spec: '0.1% 30g', packageSpec: '1支/盒', manufacturer: '重庆华邦制药', unit: '支', price: 22.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每晚1次(QN)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('tretinoin', 2), genericName: '维A酸乳膏', brandName: '全反式维A酸', dosageForm: '乳膏', spec: '0.025% 15g', packageSpec: '1支/盒', manufacturer: '山东良福制药', unit: '支', price: 18.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每晚1次(QN)', defaultDosage: '适量', category: '皮肤科' },
  // 阿达帕林凝胶
  { id: did('adapalene', 1), genericName: '阿达帕林凝胶', brandName: '达芙文', dosageForm: '凝胶', spec: '0.1% 30g', packageSpec: '1支/盒', manufacturer: '法国高德美', unit: '支', price: 48.0, stock: 180, defaultUsage: '外用', defaultFrequency: '每晚1次(QN)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('adapalene', 2), genericName: '阿达帕林凝胶', brandName: '阿达帕林', dosageForm: '凝胶', spec: '0.1% 30g', packageSpec: '1支/盒', manufacturer: '江苏福邦药业', unit: '支', price: 28.0, stock: 250, defaultUsage: '外用', defaultFrequency: '每晚1次(QN)', defaultDosage: '适量', category: '皮肤科' },
  // 过氧苯甲酰凝胶
  { id: did('benzoyl-peroxide', 1), genericName: '过氧苯甲酰凝胶', brandName: '班赛', dosageForm: '凝胶', spec: '5% 60g', packageSpec: '1支/盒', manufacturer: '法国高德美', unit: '支', price: 38.0, stock: 180, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },
  { id: did('benzoyl-peroxide', 2), genericName: '过氧苯甲酰凝胶', brandName: '明必欣', dosageForm: '凝胶', spec: '5% 30g', packageSpec: '1支/盒', manufacturer: '四川明欣药业', unit: '支', price: 22.0, stock: 200, defaultUsage: '外用', defaultFrequency: '每日2次(BID)', defaultDosage: '适量', category: '皮肤科' },

  // ===== 眼科用药（补充） =====
  // 妥布霉素滴眼液
  { id: did('tobramycin-eye', 1), genericName: '妥布霉素滴眼液', brandName: '托百士', dosageForm: '滴眼液', spec: '0.3% 5ml', packageSpec: '1支/盒', manufacturer: '诺华制药', unit: '支', price: 18.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 氯霉素滴眼液
  { id: did('chloramphenicol-eye', 1), genericName: '氯霉素滴眼液', brandName: '润舒', dosageForm: '滴眼液', spec: '0.25% 8ml', packageSpec: '1支/盒', manufacturer: '山东博士伦福瑞达', unit: '支', price: 12.0, stock: 250, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 阿昔洛韦滴眼液
  { id: did('acyclovir-eye', 1), genericName: '阿昔洛韦滴眼液', brandName: '阿昔洛韦', dosageForm: '滴眼液', spec: '0.1% 8ml', packageSpec: '1支/盒', manufacturer: '湖北远大天天明', unit: '支', price: 8.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每2小时1次', defaultDosage: '1-2滴', category: '眼科' },
  // 普拉洛芬滴眼液
  { id: did('pranoprofen-eye', 1), genericName: '普拉洛芬滴眼液', brandName: '普南扑灵', dosageForm: '滴眼液', spec: '0.1% 5ml', packageSpec: '1支/盒', manufacturer: '日本千寿制药', unit: '支', price: 38.0, stock: 150, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 玻璃酸钠滴眼液 / 人工泪液
  { id: did('hyaluronate-eye', 1), genericName: '玻璃酸钠滴眼液', brandName: '海露', dosageForm: '滴眼液', spec: '0.1% 10ml', packageSpec: '1支/盒', manufacturer: '德国URSAPHARM', unit: '支', price: 68.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1-2滴', category: '眼科' },
  { id: did('hyaluronate-eye', 2), genericName: '玻璃酸钠滴眼液', brandName: '爱丽', dosageForm: '滴眼液', spec: '0.1% 5ml', packageSpec: '1支/盒', manufacturer: '日本参天制药', unit: '支', price: 28.0, stock: 250, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1-2滴', category: '眼科' },
  { id: did('artificial-tears', 1), genericName: '羟丙甲纤维素滴眼液', brandName: '泪然', dosageForm: '滴眼液', spec: '0.5% 15ml', packageSpec: '1支/盒', manufacturer: '爱尔康', unit: '支', price: 32.0, stock: 200, defaultUsage: '滴眼', defaultFrequency: '每日3次(TID)', defaultDosage: '1-2滴', category: '眼科' },
  // 妥布霉素地塞米松滴眼液
  { id: did('tobradex-eye', 1), genericName: '妥布霉素地塞米松滴眼液', brandName: '典必殊', dosageForm: '滴眼液', spec: '0.3%/0.1% 5ml', packageSpec: '1支/盒', manufacturer: '诺华制药', unit: '支', price: 42.0, stock: 100, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 色甘酸钠滴眼液
  { id: did('cromoglycate-eye', 1), genericName: '色甘酸钠滴眼液', brandName: '色甘酸钠', dosageForm: '滴眼液', spec: '2% 8ml', packageSpec: '1支/盒', manufacturer: '湖北远大天天明', unit: '支', price: 15.0, stock: 150, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 布林佐胺滴眼液（派立明）
  { id: did('brinzolamide-eye', 1), genericName: '布林佐胺滴眼液', brandName: '派立明', dosageForm: '滴眼液', spec: '1% 5ml', packageSpec: '1支/盒', manufacturer: '爱尔康', unit: '支', price: 78.0, stock: 80, defaultUsage: '滴眼', defaultFrequency: '每日2次(BID)', defaultDosage: '1-2滴', category: '眼科' },
  // 毛果芸香碱滴眼液
  { id: did('pilocarpine-eye', 1), genericName: '硝酸毛果芸香碱滴眼液', brandName: '毛果芸香碱', dosageForm: '滴眼液', spec: '1% 5ml', packageSpec: '1支/盒', manufacturer: '上海信谊金朱', unit: '支', price: 18.0, stock: 100, defaultUsage: '滴眼', defaultFrequency: '每日4次', defaultDosage: '1-2滴', category: '眼科' },
  // 噻吗洛尔滴眼液
  { id: did('timolol-eye', 1), genericName: '马来酸噻吗洛尔滴眼液', brandName: '噻吗心安', dosageForm: '滴眼液', spec: '0.25% 5ml', packageSpec: '1支/盒', manufacturer: '武汉五景药业', unit: '支', price: 12.0, stock: 150, defaultUsage: '滴眼', defaultFrequency: '每日2次(BID)', defaultDosage: '1-2滴', category: '眼科' },

  // ===== 耳鼻喉 / 口腔（补充） =====
  // 生理性海水鼻腔喷雾
  { id: did('saline-nasal', 1), genericName: '生理性海水鼻腔喷雾器', brandName: '诺斯清', dosageForm: '喷雾剂', spec: '60ml', packageSpec: '1瓶/盒', manufacturer: '上海诺斯清生物', unit: '瓶', price: 58.0, stock: 200, defaultUsage: '喷鼻', defaultFrequency: '每日3次(TID)', defaultDosage: '每侧1-2喷', category: '耳鼻喉口腔' },
  { id: did('saline-nasal', 2), genericName: '生理性海水鼻腔喷雾器', brandName: '菲丝摩尔', dosageForm: '喷雾剂', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '菲丝摩尔', unit: '瓶', price: 78.0, stock: 150, defaultUsage: '喷鼻', defaultFrequency: '每日3次(TID)', defaultDosage: '每侧1-2喷', category: '耳鼻喉口腔' },
  // 西地碘含片
  { id: did('cydiodine', 1), genericName: '西地碘含片', brandName: '华素片', dosageForm: '含片', spec: '1.5mg', packageSpec: '15片/盒', manufacturer: '北京华素制药', unit: '盒', price: 18.0, stock: 250, defaultUsage: '含服', defaultFrequency: '每日3次(TID)', defaultDosage: '1.5mg', category: '耳鼻喉口腔' },
  // 氯己定含漱液
  { id: did('chlorhexidine-mouthwash', 1), genericName: '复方氯己定含漱液', brandName: '洗必泰', dosageForm: '含漱液', spec: '200ml', packageSpec: '1瓶/盒', manufacturer: '江苏知原药业', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '含漱', defaultFrequency: '每日2次(BID)', defaultDosage: '15ml', category: '耳鼻喉口腔' },
  // 利多卡因胶浆
  { id: did('lidocaine-gel', 1), genericName: '盐酸利多卡因胶浆', brandName: '利多卡因', dosageForm: '胶浆', spec: '2% 10g', packageSpec: '1支/盒', manufacturer: '河北一品制药', unit: '支', price: 8.0, stock: 200, defaultUsage: '外用', defaultFrequency: '必要时(PRN)', defaultDosage: '适量', category: '耳鼻喉口腔' },

  // ===== 中成药（补充） =====
  // 连花清瘟
  { id: did('lianhua-qingwen', 1), genericName: '连花清瘟胶囊', brandName: '以岭', dosageForm: '胶囊', spec: '0.35g', packageSpec: '24粒/盒', manufacturer: '石家庄以岭药业', unit: '盒', price: 22.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4粒', category: '中成药' },
  { id: did('lianhua-qingwen', 2), genericName: '连花清瘟颗粒', brandName: '以岭', dosageForm: '颗粒剂', spec: '6g', packageSpec: '10袋/盒', manufacturer: '石家庄以岭药业', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6g', category: '中成药' },
  // 板蓝根颗粒
  { id: did('banlangen', 1), genericName: '板蓝根颗粒', brandName: '白云山', dosageForm: '颗粒剂', spec: '10g', packageSpec: '20袋/包', manufacturer: '广州白云山', unit: '包', price: 15.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g', category: '中成药' },
  // 感冒灵颗粒
  { id: did('ganmaoling', 1), genericName: '感冒灵颗粒', brandName: '999', dosageForm: '颗粒剂', spec: '10g', packageSpec: '9袋/盒', manufacturer: '三九医药', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10g', category: '中成药' },
  // 藿香正气水 / 胶囊
  { id: did('huoxiang-zhengqi', 1), genericName: '藿香正气水', brandName: '藿香正气', dosageForm: '酊剂', spec: '10ml', packageSpec: '10支/盒', manufacturer: '云南白药', unit: '盒', price: 12.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '10ml', category: '中成药' },
  { id: did('huoxiang-zhengqi', 2), genericName: '藿香正气胶囊', brandName: '藿香正气', dosageForm: '胶囊', spec: '0.3g', packageSpec: '24粒/盒', manufacturer: '天津天士力', unit: '盒', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4粒', category: '中成药' },
  // 六味地黄丸
  { id: did('liuwei-dihuang', 1), genericName: '六味地黄丸', brandName: '同仁堂', dosageForm: '浓缩丸', spec: '200丸/瓶', packageSpec: '1瓶/盒', manufacturer: '北京同仁堂', unit: '瓶', price: 28.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8丸', category: '中成药' },
  { id: did('liuwei-dihuang', 2), genericName: '六味地黄丸', brandName: '仲景', dosageForm: '浓缩丸', spec: '200丸/瓶', packageSpec: '1瓶/盒', manufacturer: '宛西制药', unit: '瓶', price: 22.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8丸', category: '中成药' },
  // 金匮肾气丸
  { id: did('jingui-shenqi', 1), genericName: '金匮肾气丸', brandName: '同仁堂', dosageForm: '大蜜丸', spec: '6g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1丸', category: '中成药' },
  // 逍遥丸
  { id: did('xiaoyao', 1), genericName: '逍遥丸', brandName: '仲景', dosageForm: '浓缩丸', spec: '200丸/瓶', packageSpec: '1瓶/盒', manufacturer: '宛西制药', unit: '瓶', price: 25.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8丸', category: '中成药' },
  // 归脾丸
  { id: did('guipi', 1), genericName: '归脾丸', brandName: '同仁堂', dosageForm: '大蜜丸', spec: '9g', packageSpec: '10丸/盒', manufacturer: '北京同仁堂', unit: '盒', price: 16.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '1丸', category: '中成药' },
  // 补中益气丸
  { id: did('buzhong-yiqi', 1), genericName: '补中益气丸', brandName: '同仁堂', dosageForm: '浓缩丸', spec: '200丸/瓶', packageSpec: '1瓶/盒', manufacturer: '北京同仁堂', unit: '瓶', price: 22.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8丸', category: '中成药' },
  // 参苓白术散
  { id: did('shenling-baizhu', 1), genericName: '参苓白术散', brandName: '同仁堂', dosageForm: '散剂', spec: '6g', packageSpec: '12袋/盒', manufacturer: '北京同仁堂', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '6g', category: '中成药' },
  // 川贝枇杷膏
  { id: did('chuanbei-pipa', 1), genericName: '川贝枇杷膏', brandName: '京都念慈菴', dosageForm: '煎膏剂', spec: '150ml', packageSpec: '1瓶/盒', manufacturer: '京都念慈菴', unit: '瓶', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '15ml', category: '中成药' },
  // 急支糖浆
  { id: did('jizhi', 1), genericName: '急支糖浆', brandName: '太极', dosageForm: '糖浆剂', spec: '100ml', packageSpec: '1瓶/盒', manufacturer: '太极集团', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '20ml', category: '中成药' },
  // 复方丹参片
  { id: did('fusheng-danshen', 1), genericName: '复方丹参片', brandName: '白云山', dosageForm: '片剂', spec: '60片/瓶', packageSpec: '60片/瓶', manufacturer: '广州白云山', unit: '瓶', price: 18.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '3片', category: '中成药' },
  // 血塞通
  { id: did('xuesaitong', 1), genericName: '血塞通片', brandName: '血塞通', dosageForm: '片剂', spec: '50mg', packageSpec: '20片/盒', manufacturer: '云南维和药业', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '50mg', category: '中成药' },
  // 银杏叶片
  { id: did('yinxingye', 1), genericName: '银杏叶片', brandName: '依康宁', dosageForm: '片剂', spec: '19.2mg', packageSpec: '24片/盒', manufacturer: '扬子江药业', unit: '盒', price: 32.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '2片', category: '中成药' },
  { id: did('yinxingye', 2), genericName: '银杏叶提取物片', brandName: '金纳多', dosageForm: '片剂', spec: '40mg', packageSpec: '20片/盒', manufacturer: '德国威玛舒培', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '1片', category: '中成药' },
  // 腰痛宁 / 颈复康
  { id: did('yaotongning', 1), genericName: '腰痛宁胶囊', brandName: '颈复康', dosageForm: '胶囊', spec: '0.3g', packageSpec: '20粒/盒', manufacturer: '颈复康药业', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '4粒', category: '中成药' },
  { id: did('jingfukang', 1), genericName: '颈复康颗粒', brandName: '颈复康', dosageForm: '颗粒剂', spec: '5g', packageSpec: '10袋/盒', manufacturer: '颈复康药业', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '5g', category: '中成药' },

  // ========== 雌激素类（性别肯定激素治疗 / 内分泌） ==========
  // 戊酸雌二醇片
  { id: did('estradiol_valerate', 1), genericName: '戊酸雌二醇片', brandName: '补佳乐', dosageForm: '片剂', spec: '1mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 28.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '激素及内分泌' },
  { id: did('estradiol_valerate', 2), genericName: '戊酸雌二醇片', brandName: '补佳乐', dosageForm: '片剂', spec: '2mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '激素及内分泌' },
  { id: did('estradiol_valerate', 3), genericName: '戊酸雌二醇片', brandName: '戊酸雌二醇', dosageForm: '片剂', spec: '1mg', packageSpec: '21片/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 15.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '激素及内分泌' },
  // 戊酸雌二醇注射液
  { id: did('estradiol_valerate', 4), genericName: '戊酸雌二醇注射液', brandName: '戊酸雌二醇', dosageForm: '注射液', spec: '1ml:5mg', packageSpec: '10支/盒', manufacturer: '华润双鹤药业', unit: '盒', price: 35.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每周1次', defaultDosage: '5mg', category: '激素及内分泌' },
  { id: did('estradiol_valerate', 5), genericName: '戊酸雌二醇注射液', brandName: '戊酸雌二醇', dosageForm: '注射液', spec: '1ml:10mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 58.0, stock: 50, defaultUsage: '肌内注射', defaultFrequency: '每周1次', defaultDosage: '10mg', category: '激素及内分泌' },
  // 雌二醇凝胶
  { id: did('estradiol_gel', 1), genericName: '雌二醇凝胶', brandName: '爱斯妥', dosageForm: '凝胶剂', spec: '80g:24mg', packageSpec: '1支/盒', manufacturer: '法杏制药', unit: '支', price: 168.0, stock: 60, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '1.5mg', category: '激素及内分泌' },
  { id: did('estradiol_gel', 2), genericName: '雌二醇凝胶', brandName: '健民', dosageForm: '凝胶剂', spec: '30g:18mg', packageSpec: '1支/盒', manufacturer: '健民集团', unit: '支', price: 88.0, stock: 100, defaultUsage: '外用', defaultFrequency: '每日1次(QD)', defaultDosage: '1.5mg', category: '激素及内分泌' },
  // 结合雌激素片
  { id: did('conjugated_estrogen', 2), genericName: '结合雌激素片', brandName: '倍美力', dosageForm: '片剂', spec: '0.625mg', packageSpec: '28片/盒', manufacturer: '惠氏制药', unit: '盒', price: 85.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.625mg', category: '激素及内分泌' },
  // 尼尔雌醇片
  { id: did('nilestriol', 1), genericName: '尼尔雌醇片', brandName: '维尼安', dosageForm: '片剂', spec: '2mg', packageSpec: '6片/盒', manufacturer: '上海新华联制药', unit: '盒', price: 55.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每2周1次', defaultDosage: '2mg', category: '激素及内分泌' },
  // 炔雌醇片
  { id: did('ethinylestradiol', 2), genericName: '炔雌醇片', brandName: '信谊', dosageForm: '片剂', spec: '0.02mg', packageSpec: '20片/盒', manufacturer: '上海信谊天平', unit: '盒', price: 25.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.02mg', category: '激素及内分泌' },

  // ========== 抗雄激素类 ==========
  // 螺内酯片
  { id: did('spironolactone', 1), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '江苏正大天晴药业', unit: '瓶', price: 18.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '激素及内分泌' },
  { id: did('spironolactone', 2), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '杭州民生药业', unit: '瓶', price: 15.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '激素及内分泌' },
  { id: did('spironolactone', 3), genericName: '螺内酯片', brandName: '螺内酯', dosageForm: '片剂', spec: '20mg', packageSpec: '100片/瓶', manufacturer: '上海信谊药厂', unit: '瓶', price: 16.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '激素及内分泌' },
  { id: did('spironolactone', 4), genericName: '螺内酯片', brandName: '安体舒通', dosageForm: '片剂', spec: '25mg', packageSpec: '20片/瓶', manufacturer: '辉瑞制药', unit: '瓶', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '25mg', category: '激素及内分泌' },
  // 醋酸环丙孕酮片
  { id: did('cyproterone', 3), genericName: '醋酸环丙孕酮片', brandName: '达英-35', dosageForm: '片剂', spec: '2mg', packageSpec: '21片/盒', manufacturer: '拜耳医药', unit: '盒', price: 65.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '激素及内分泌' },
  { id: did('cyproterone', 4), genericName: '醋酸环丙孕酮片', brandName: '和双', dosageForm: '片剂', spec: '50mg', packageSpec: '50片/瓶', manufacturer: '德国拜耳', unit: '瓶', price: 398.0, stock: 30, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '激素及内分泌' },
  // 比卡鲁胺片
  { id: did('bicalutamide', 4), genericName: '比卡鲁胺片', brandName: '朝晖先', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '上海朝晖药业', unit: '盒', price: 198.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '激素及内分泌' },
  { id: did('bicalutamide', 5), genericName: '比卡鲁胺片', brandName: '康士得', dosageForm: '片剂', spec: '50mg', packageSpec: '28片/盒', manufacturer: '阿斯利康', unit: '盒', price: 1180.0, stock: 30, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '50mg', category: '激素及内分泌' },
  // 非那雄胺片
  { id: did('finasteride', 4), genericName: '非那雄胺片', brandName: '保列治', dosageForm: '片剂', spec: '5mg', packageSpec: '10片/盒', manufacturer: '默沙东', unit: '盒', price: 68.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '激素及内分泌' },
  { id: did('finasteride', 5), genericName: '非那雄胺片', brandName: '启悦', dosageForm: '片剂', spec: '1mg', packageSpec: '28片/盒', manufacturer: '河南天方药业', unit: '盒', price: 45.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '1mg', category: '激素及内分泌' },
  // 度他雄胺软胶囊
  { id: did('dutasteride', 2), genericName: '度他雄胺软胶囊', brandName: '安福达', dosageForm: '软胶囊', spec: '0.5mg', packageSpec: '30粒/盒', manufacturer: '葛兰素史克', unit: '盒', price: 258.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '0.5mg', category: '激素及内分泌' },
  // 醋酸甲羟孕酮片
  { id: did('medroxyprogesterone', 3), genericName: '醋酸甲羟孕酮片', brandName: '安宫黄体酮', dosageForm: '片剂', spec: '2mg', packageSpec: '100片/瓶', manufacturer: '浙江仙琚制药', unit: '瓶', price: 12.0, stock: 400, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '2mg', category: '激素及内分泌' },
  { id: did('medroxyprogesterone', 4), genericName: '醋酸甲羟孕酮片', brandName: '法禄达', dosageForm: '片剂', spec: '500mg', packageSpec: '30片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 880.0, stock: 20, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '500mg', category: '激素及内分泌' },

  // ========== 促性腺激素释放激素类似物（GnRH激动剂） ==========
  // 注射用亮丙瑞林微球
  { id: did('leuprorelin', 4), genericName: '注射用亮丙瑞林微球', brandName: '抑那通', dosageForm: '注射用微球', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '武田药品', unit: '盒', price: 1380.0, stock: 30, defaultUsage: '皮下注射', defaultFrequency: '每4周1次', defaultDosage: '3.75mg', category: '激素及内分泌' },
  { id: did('leuprorelin', 5), genericName: '注射用亮丙瑞林微球', brandName: '贝依', dosageForm: '注射用微球', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '上海丽珠制药', unit: '盒', price: 980.0, stock: 40, defaultUsage: '皮下注射', defaultFrequency: '每4周1次', defaultDosage: '3.75mg', category: '激素及内分泌' },
  // 戈舍瑞林植入剂
  { id: did('goserelin', 3), genericName: '戈舍瑞林植入剂', brandName: '诺雷德', dosageForm: '植入剂', spec: '3.6mg', packageSpec: '1支/盒', manufacturer: '阿斯利康', unit: '盒', price: 1680.0, stock: 25, defaultUsage: '皮下注射', defaultFrequency: '每4周1次', defaultDosage: '3.6mg', category: '激素及内分泌' },
  { id: did('goserelin', 4), genericName: '戈舍瑞林植入剂', brandName: '诺雷德', dosageForm: '植入剂', spec: '10.8mg', packageSpec: '1支/盒', manufacturer: '阿斯利康', unit: '盒', price: 4500.0, stock: 15, defaultUsage: '皮下注射', defaultFrequency: '每12周1次', defaultDosage: '10.8mg', category: '激素及内分泌' },
  // 注射用曲普瑞林
  { id: did('triptorelin', 1), genericName: '注射用曲普瑞林', brandName: '达菲林', dosageForm: '注射液', spec: '3.75mg', packageSpec: '1支/盒', manufacturer: '益普生', unit: '盒', price: 1450.0, stock: 25, defaultUsage: '肌内注射', defaultFrequency: '每4周1次', defaultDosage: '3.75mg', category: '激素及内分泌' },

  // 促性腺激素（HCG）
  { id: did('hcg', 1), genericName: '注射用绒促性素', brandName: 'HCG', dosageForm: '注射用粉针', spec: '1000单位', packageSpec: '10支/盒', manufacturer: '丽珠制药', unit: '盒', price: 45.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '遵医嘱', defaultDosage: '1000单位', category: '激素及内分泌' },
  { id: did('hcg', 2), genericName: '注射用绒促性素', brandName: '人绒毛膜促性腺激素', dosageForm: '注射用粉针', spec: '2000单位', packageSpec: '10支/盒', manufacturer: '上海第一生化', unit: '盒', price: 78.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '遵医嘱', defaultDosage: '2000单位', category: '激素及内分泌' },
  { id: did('hcg', 3), genericName: '注射用绒促性素', brandName: 'HCG', dosageForm: '注射用粉针', spec: '5000单位', packageSpec: '10支/盒', manufacturer: '丽珠制药', unit: '盒', price: 128.0, stock: 50, defaultUsage: '肌内注射', defaultFrequency: '遵医嘱', defaultDosage: '5000单位', category: '激素及内分泌' },

  // ========== 雄激素类（性别肯定治疗） ==========
  // 十一酸睾酮
  { id: did('testosterone_undecanoate', 1), genericName: '十一酸睾酮软胶囊', brandName: '安特尔', dosageForm: '软胶囊', spec: '40mg', packageSpec: '16粒/盒', manufacturer: '欧加农', unit: '盒', price: 98.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '激素及内分泌' },
  { id: did('testosterone_undecanoate', 2), genericName: '十一酸睾酮注射液', brandName: '思特龙', dosageForm: '注射液', spec: '2ml:250mg', packageSpec: '1支/盒', manufacturer: '浙江仙琚制药', unit: '支', price: 68.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每4周1次', defaultDosage: '250mg', category: '激素及内分泌' },
  // 丙酸睾酮注射液
  { id: did('testosterone_propionate', 1), genericName: '丙酸睾酮注射液', brandName: '丙酸睾酮', dosageForm: '注射液', spec: '1ml:25mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 25.0, stock: 120, defaultUsage: '肌内注射', defaultFrequency: '每周2次', defaultDosage: '25mg', category: '激素及内分泌' },
  { id: did('testosterone_propionate', 2), genericName: '丙酸睾酮注射液', brandName: '丙酸睾酮', dosageForm: '注射液', spec: '1ml:50mg', packageSpec: '10支/盒', manufacturer: '华润双鹤药业', unit: '盒', price: 38.0, stock: 100, defaultUsage: '肌内注射', defaultFrequency: '每周2次', defaultDosage: '50mg', category: '激素及内分泌' },
  // 庚酸睾酮注射液
  { id: did('testosterone_enanthate', 1), genericName: '庚酸睾酮注射液', brandName: '仙琚', dosageForm: '注射液', spec: '1ml:100mg', packageSpec: '10支/盒', manufacturer: '浙江仙琚制药', unit: '盒', price: 85.0, stock: 60, defaultUsage: '肌内注射', defaultFrequency: '每1-2周1次', defaultDosage: '100mg', category: '激素及内分泌' },
  // 苯丙酸诺龙注射液
  { id: did('nandrolone', 2), genericName: '苯丙酸诺龙注射液', brandName: '苯丙酸诺龙', dosageForm: '注射液', spec: '1ml:25mg', packageSpec: '10支/盒', manufacturer: '上海通用药业', unit: '盒', price: 32.0, stock: 80, defaultUsage: '肌内注射', defaultFrequency: '每周1次', defaultDosage: '25mg', category: '激素及内分泌' },
  // 达那唑胶囊
  { id: did('danazol', 2), genericName: '达那唑胶囊', brandName: '联环', dosageForm: '胶囊', spec: '100mg', packageSpec: '30粒/盒', manufacturer: '江苏联环药业', unit: '盒', price: 45.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '100mg', category: '激素及内分泌' },

  // ========== 男性科 / 性功能障碍用药 ==========
  // 枸橼酸西地那非片
  { id: did('sildenafil', 10), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '50mg', packageSpec: '5片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 498.0, stock: 100, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '50mg', category: '泌尿生殖系统用药' },
  { id: did('sildenafil', 11), genericName: '枸橼酸西地那非片', brandName: '万艾可', dosageForm: '片剂', spec: '100mg', packageSpec: '5片/盒', manufacturer: '辉瑞制药', unit: '盒', price: 888.0, stock: 80, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '100mg', category: '泌尿生殖系统用药' },
  { id: did('sildenafil', 12), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '25mg', packageSpec: '3片/盒', manufacturer: '广州白云山', unit: '盒', price: 88.0, stock: 150, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '25mg', category: '泌尿生殖系统用药' },
  { id: did('sildenafil', 13), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '50mg', packageSpec: '5片/盒', manufacturer: '广州白云山', unit: '盒', price: 198.0, stock: 180, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '50mg', category: '泌尿生殖系统用药' },
  { id: did('sildenafil', 14), genericName: '枸橼酸西地那非片', brandName: '金戈', dosageForm: '片剂', spec: '100mg', packageSpec: '5片/盒', manufacturer: '广州白云山', unit: '盒', price: 348.0, stock: 120, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '100mg', category: '泌尿生殖系统用药' },
  // 他达拉非片
  { id: did('tadalafil', 10), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '20mg', packageSpec: '4片/盒', manufacturer: '礼来制药', unit: '盒', price: 348.0, stock: 100, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '20mg', category: '泌尿生殖系统用药' },
  { id: did('tadalafil', 11), genericName: '他达拉非片', brandName: '希爱力', dosageForm: '片剂', spec: '5mg', packageSpec: '28片/盒', manufacturer: '礼来制药', unit: '盒', price: 598.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '5mg', category: '泌尿生殖系统用药' },
  { id: did('tadalafil', 12), genericName: '他达拉非片', brandName: '神度', dosageForm: '片剂', spec: '20mg', packageSpec: '2片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 78.0, stock: 150, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '20mg', category: '泌尿生殖系统用药' },
  // 盐酸达泊西汀片
  { id: did('dapoxetine', 6), genericName: '盐酸达泊西汀片', brandName: '必利劲', dosageForm: '片剂', spec: '30mg', packageSpec: '3片/盒', manufacturer: '美纳里尼', unit: '盒', price: 248.0, stock: 150, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '30mg', category: '泌尿生殖系统用药' },
  { id: did('dapoxetine', 7), genericName: '盐酸达泊西汀片', brandName: '必利劲', dosageForm: '片剂', spec: '60mg', packageSpec: '3片/盒', manufacturer: '美纳里尼', unit: '盒', price: 388.0, stock: 80, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '60mg', category: '泌尿生殖系统用药' },
  { id: did('dapoxetine', 8), genericName: '盐酸达泊西汀片', brandName: '艾时达', dosageForm: '片剂', spec: '30mg', packageSpec: '3片/盒', manufacturer: '四川科伦', unit: '盒', price: 98.0, stock: 200, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '30mg', category: '泌尿生殖系统用药' },
  { id: did('dapoxetine', 9), genericName: '盐酸达泊西汀片', brandName: '艾时达', dosageForm: '片剂', spec: '60mg', packageSpec: '3片/盒', manufacturer: '四川科伦', unit: '盒', price: 158.0, stock: 120, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '60mg', category: '泌尿生殖系统用药' },
  // 甲磺酸酚妥拉明片
  { id: did('phentolamine', 2), genericName: '甲磺酸酚妥拉明片', brandName: '伟哥', dosageForm: '片剂', spec: '40mg', packageSpec: '3片/盒', manufacturer: '北京曙光药业', unit: '盒', price: 58.0, stock: 120, defaultUsage: '口服', defaultFrequency: '按需', defaultDosage: '40mg', category: '泌尿生殖系统用药' },
  // 盐酸阿扑吗啡舌下片
  { id: did('apomorphine', 1), genericName: '盐酸阿扑吗啡舌下片', brandName: '威尼乐', dosageForm: '舌下片', spec: '2mg', packageSpec: '2片/盒', manufacturer: '天方药业', unit: '盒', price: 88.0, stock: 80, defaultUsage: '舌下含服', defaultFrequency: '按需', defaultDosage: '2mg', category: '泌尿生殖系统用药' },
  // 前列地尔尿道栓
  { id: did('alprostadil', 3), genericName: '前列地尔尿道栓', brandName: '比法尔', dosageForm: '栓剂', spec: '0.1mg', packageSpec: '1枚/盒', manufacturer: '美国NexMed', unit: '盒', price: 128.0, stock: 50, defaultUsage: '尿道给药', defaultFrequency: '按需', defaultDosage: '0.1mg', category: '泌尿生殖系统用药' },

  // ===== 精神科药品补充（原研+国内厂家全规格补齐）=====

  // --- 抗精神病药：齐拉西酮（卓乐定 / 原研辉瑞 + 国内四家） ---
  { id: did('ziprasidone', 4), genericName: '盐酸齐拉西酮胶囊', brandName: '卓乐定', dosageForm: '胶囊', spec: '20mg', packageSpec: '10粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 88.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('ziprasidone', 5), genericName: '盐酸齐拉西酮胶囊', brandName: '卓乐定', dosageForm: '胶囊', spec: '60mg', packageSpec: '10粒/盒', manufacturer: '辉瑞制药', unit: '盒', price: 178.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '60mg', category: '抗精神病药' },
  { id: did('ziprasidone', 6), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '重庆药友制药', unit: '盒', price: 32.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('ziprasidone', 7), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '40mg', packageSpec: '20片/盒', manufacturer: '重庆药友制药', unit: '盒', price: 52.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('ziprasidone', 8), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 35.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('ziprasidone', 9), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '40mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 58.0, stock: 160, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('ziprasidone', 10), genericName: '盐酸齐拉西酮胶囊', brandName: '齐拉西酮', dosageForm: '胶囊', spec: '60mg', packageSpec: '10粒/盒', manufacturer: '齐鲁制药', unit: '盒', price: 48.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '60mg', category: '抗精神病药' },
  { id: did('ziprasidone', 11), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '20mg', packageSpec: '20片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 30.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('ziprasidone', 12), genericName: '盐酸齐拉西酮片', brandName: '齐拉西酮', dosageForm: '片剂', spec: '40mg', packageSpec: '20片/盒', manufacturer: '成都康弘药业', unit: '盒', price: 45.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '40mg', category: '抗精神病药' },

  // --- 抗精神病药：氨磺必利（索里昂 / 原研赛诺菲 + 国内四家） ---
  { id: did('amisulpride', 4), genericName: '氨磺必利片', brandName: '索里昂', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 178.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  { id: did('amisulpride', 5), genericName: '氨磺必利片', brandName: '索里昂', dosageForm: '片剂', spec: '0.4g', packageSpec: '20片/盒', manufacturer: '赛诺菲(杭州)', unit: '盒', price: 308.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗精神病药' },
  { id: did('amisulpride', 6), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 68.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  { id: did('amisulpride', 7), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.4g', packageSpec: '20片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 118.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗精神病药' },
  { id: did('amisulpride', 8), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '石药集团', unit: '盒', price: 62.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  { id: did('amisulpride', 9), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.4g', packageSpec: '20片/盒', manufacturer: '石药集团', unit: '盒', price: 105.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗精神病药' },
  { id: did('amisulpride', 10), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.2g', packageSpec: '20片/盒', manufacturer: '成都康弘药业', unit: '盒', price: 72.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '抗精神病药' },
  { id: did('amisulpride', 11), genericName: '氨磺必利片', brandName: '氨磺必利', dosageForm: '片剂', spec: '0.4g', packageSpec: '20片/盒', manufacturer: '江苏豪森药业', unit: '盒', price: 98.0, stock: 160, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.4g', category: '抗精神病药' },

  // --- 抗精神病药：布南色林（洛珊 / 原研日本住友 + 国内两家） ---
  { id: did('blonanserin', 3), genericName: '布南色林片', brandName: '洛珊', dosageForm: '片剂', spec: '8mg', packageSpec: '10片/盒', manufacturer: '日本住友制药', unit: '盒', price: 268.0, stock: 60, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '抗精神病药' },
  { id: did('blonanserin', 4), genericName: '布南色林片', brandName: '布南色林', dosageForm: '片剂', spec: '4mg', packageSpec: '10片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 48.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('blonanserin', 5), genericName: '布南色林片', brandName: '布南色林', dosageForm: '片剂', spec: '8mg', packageSpec: '10片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 82.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '抗精神病药' },
  { id: did('blonanserin', 6), genericName: '布南色林片', brandName: '布南色林', dosageForm: '片剂', spec: '4mg', packageSpec: '10片/盒', manufacturer: '华海药业', unit: '盒', price: 42.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '4mg', category: '抗精神病药' },
  { id: did('blonanserin', 7), genericName: '布南色林片', brandName: '布南色林', dosageForm: '片剂', spec: '8mg', packageSpec: '10片/盒', manufacturer: '华海药业', unit: '盒', price: 72.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '8mg', category: '抗精神病药' },

  // --- 抗精神病药：鲁拉西酮（罗舒达 / 原研日本住友 + 国内华海） ---
  { id: did('lurasidone', 3), genericName: '盐酸鲁拉西酮片', brandName: '罗舒达', dosageForm: '片剂', spec: '20mg', packageSpec: '7片/盒', manufacturer: '日本住友制药', unit: '盒', price: 168.0, stock: 80, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('lurasidone', 4), genericName: '盐酸鲁拉西酮片', brandName: '罗舒达', dosageForm: '片剂', spec: '60mg', packageSpec: '7片/盒', manufacturer: '日本住友制药', unit: '盒', price: 358.0, stock: 50, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '抗精神病药' },
  { id: did('lurasidone', 5), genericName: '盐酸鲁拉西酮片', brandName: '鲁拉西酮', dosageForm: '片剂', spec: '20mg', packageSpec: '10片/盒', manufacturer: '华海药业', unit: '盒', price: 68.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '20mg', category: '抗精神病药' },
  { id: did('lurasidone', 6), genericName: '盐酸鲁拉西酮片', brandName: '鲁拉西酮', dosageForm: '片剂', spec: '40mg', packageSpec: '10片/盒', manufacturer: '华海药业', unit: '盒', price: 118.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '40mg', category: '抗精神病药' },
  { id: did('lurasidone', 7), genericName: '盐酸鲁拉西酮片', brandName: '鲁拉西酮', dosageForm: '片剂', spec: '60mg', packageSpec: '10片/盒', manufacturer: '华海药业', unit: '盒', price: 168.0, stock: 100, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '抗精神病药' },

  // --- 心境稳定剂：卡马西平（得理多 / 原研北京诺华 + 国内多家） ---
  { id: did('carbamazepine', 3), genericName: '卡马西平片', brandName: '卡马西平', dosageForm: '片剂', spec: '0.1g', packageSpec: '100片/瓶', manufacturer: '江苏鹏鹞药业', unit: '瓶', price: 10.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.1g', category: '心境稳定剂' },
  { id: did('carbamazepine', 4), genericName: '卡马西平片', brandName: '卡马西平', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '上海中西三维', unit: '瓶', price: 18.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心境稳定剂' },
  { id: did('carbamazepine', 5), genericName: '卡马西平缓释片', brandName: '卡马西平', dosageForm: '缓释片', spec: '0.2g', packageSpec: '30片/盒', manufacturer: '江苏联环药业', unit: '盒', price: 28.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.2g', category: '心境稳定剂' },

  // --- 心境稳定剂：丙戊酸钠（德巴金 / 原研赛诺菲 + 国内补充） ---
  { id: did('sodium-valproate', 1), genericName: '丙戊酸钠片', brandName: '丙戊酸钠', dosageForm: '片剂', spec: '0.2g', packageSpec: '100片/瓶', manufacturer: '湖南湘中制药', unit: '瓶', price: 16.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '0.2g', category: '心境稳定剂' },
  { id: did('sodium-valproate', 2), genericName: '丙戊酸钠缓释片', brandName: '丙戊酸钠', dosageForm: '缓释片', spec: '0.5g', packageSpec: '30片/盒', manufacturer: '江苏恒瑞医药', unit: '盒', price: 58.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.5g', category: '心境稳定剂' },
  { id: did('sodium-valproate', 3), genericName: '丙戊酸钠缓释片', brandName: '丙戊酸钠', dosageForm: '缓释片', spec: '0.25g', packageSpec: '30片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '0.25g', category: '心境稳定剂' },

  // --- 抗抑郁药：文拉法辛（怡诺思 / 原研辉瑞 + 国内补充） ---
  { id: did('venlafaxine', 5), genericName: '盐酸文拉法辛缓释片', brandName: '博乐欣', dosageForm: '缓释片', spec: '150mg', packageSpec: '14片/盒', manufacturer: '成都康弘药业', unit: '盒', price: 108.0, stock: 120, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '150mg', category: '抗抑郁药' },
  { id: did('venlafaxine', 6), genericName: '盐酸文拉法辛胶囊', brandName: '文拉法辛', dosageForm: '胶囊', spec: '25mg', packageSpec: '24粒/盒', manufacturer: '江苏万邦生化', unit: '盒', price: 28.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '25mg', category: '抗抑郁药' },
  { id: did('venlafaxine', 7), genericName: '盐酸文拉法辛缓释片', brandName: '文拉法辛', dosageForm: '缓释片', spec: '75mg', packageSpec: '14片/盒', manufacturer: '华海药业', unit: '盒', price: 55.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '75mg', category: '抗抑郁药' },

  // --- 抗抑郁药：度洛西汀（欣百达 / 原研礼来 + 国内补充） ---
  { id: did('duloxetine', 5), genericName: '盐酸度洛西汀肠溶胶囊', brandName: '奥思平', dosageForm: '肠溶胶囊', spec: '60mg', packageSpec: '14粒/盒', manufacturer: '上海中西', unit: '盒', price: 108.0, stock: 150, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '60mg', category: '抗抑郁药' },
  { id: did('duloxetine', 6), genericName: '盐酸度洛西汀肠溶片', brandName: '度洛西汀', dosageForm: '肠溶片', spec: '20mg', packageSpec: '20片/盒', manufacturer: '江苏恩华药业', unit: '盒', price: 42.0, stock: 220, defaultUsage: '口服', defaultFrequency: '每日2次(BID)', defaultDosage: '20mg', category: '抗抑郁药' },
  { id: did('duloxetine', 7), genericName: '盐酸度洛西汀肠溶胶囊', brandName: '度洛西汀', dosageForm: '肠溶胶囊', spec: '30mg', packageSpec: '14粒/盒', manufacturer: '齐鲁制药', unit: '盒', price: 52.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日1次(QD)', defaultDosage: '30mg', category: '抗抑郁药' },

  // --- 抗焦虑药：丁螺环酮（一舒 / 北大医药 + 国内补充） ---
  { id: did('buspirone', 3), genericName: '盐酸丁螺环酮片', brandName: '一舒', dosageForm: '片剂', spec: '10mg', packageSpec: '24片/盒', manufacturer: '北大医药', unit: '盒', price: 48.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '10mg', category: '抗焦虑药' },
  { id: did('buspirone', 4), genericName: '盐酸丁螺环酮片', brandName: '丁螺环酮', dosageForm: '片剂', spec: '5mg', packageSpec: '40片/瓶', manufacturer: '江苏恩华药业', unit: '瓶', price: 32.0, stock: 250, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '5mg', category: '抗焦虑药' },

  // --- 催眠药：右佐匹克隆（文飞 / 原研美国太阳药业 + 国内多家） ---
  { id: did('eszopiclone', 2), genericName: '右佐匹克隆片', brandName: '文飞', dosageForm: '片剂', spec: '3mg', packageSpec: '7片/盒', manufacturer: '美国太阳药业', unit: '盒', price: 88.0, stock: 100, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('eszopiclone', 3), genericName: '右佐匹克隆片', brandName: '文飞', dosageForm: '片剂', spec: '2mg', packageSpec: '7片/盒', manufacturer: '美国太阳药业', unit: '盒', price: 68.0, stock: 120, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('eszopiclone', 4), genericName: '右佐匹克隆片', brandName: '右佐匹克隆', dosageForm: '片剂', spec: '3mg', packageSpec: '14片/盒', manufacturer: '江苏天士力', unit: '盒', price: 48.0, stock: 220, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '3mg', category: '催眠药', controlledSubstance: '第二类' },
  { id: did('eszopiclone', 5), genericName: '右佐匹克隆片', brandName: '右佐匹克隆', dosageForm: '片剂', spec: '2mg', packageSpec: '14片/盒', manufacturer: '齐鲁制药', unit: '盒', price: 38.0, stock: 200, defaultUsage: '口服', defaultFrequency: '睡前(qn)', defaultDosage: '2mg', category: '催眠药', controlledSubstance: '第二类' },

  // --- 心血管：倍他司汀（贝泰灵 / 上海上药信谊、河南太龙药业等） ---
  { id: did('betahistine', 3), genericName: '倍他司汀片', brandName: '贝泰灵', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 18.0, stock: 300, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '心血管' },
  { id: did('betahistine', 4), genericName: '倍他司汀片', brandName: '贝泰灵', dosageForm: '片剂', spec: '6mg', packageSpec: '60片/瓶', manufacturer: '上海上药信谊', unit: '瓶', price: 22.0, stock: 280, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6mg', category: '心血管' },
  { id: did('betahistine', 5), genericName: '倍他司汀片', brandName: '贝泰灵', dosageForm: '片剂', spec: '12mg', packageSpec: '30片/盒', manufacturer: '上海上药信谊', unit: '盒', price: 25.0, stock: 200, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '12mg', category: '心血管' },
  { id: did('betahistine', 6), genericName: '倍他司汀片', brandName: '倍他司汀', dosageForm: '片剂', spec: '4mg', packageSpec: '100片/瓶', manufacturer: '河南太龙药业', unit: '瓶', price: 15.0, stock: 320, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '4mg', category: '心血管' },
  { id: did('betahistine', 7), genericName: '倍他司汀片', brandName: '倍他司汀', dosageForm: '片剂', spec: '6mg', packageSpec: '100片/瓶', manufacturer: '河南太龙药业', unit: '瓶', price: 22.0, stock: 260, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '6mg', category: '心血管' },
  { id: did('betahistine', 8), genericName: '盐酸倍他司汀片', brandName: '倍他司汀', dosageForm: '片剂', spec: '12mg', packageSpec: '24片/盒', manufacturer: '河南太龙药业', unit: '盒', price: 20.0, stock: 180, defaultUsage: '口服', defaultFrequency: '每日3次(TID)', defaultDosage: '12mg', category: '心血管' },

];

// 按「通用名 + 规格 + 厂家」去重：优先保留有库存的，其次保留 id 最小的稳定条目
export function dedupDrugSpecs(list: DrugSpecItem[]): DrugSpecItem[] {
  const map = new Map<string, DrugSpecItem>();
  for (const drug of list) {
    // 优先用「批准文号 + 规格 + 厂家」去重；无批准文号时回退到「通用名 + 规格 + 厂家」
    const key = drug.approvalNumber
      ? `apr:${drug.approvalNumber}|${drug.spec}|${drug.manufacturer}`
      : `gen:${drug.genericName}|${drug.spec}|${drug.manufacturer}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, drug);
    } else {
      // 优先保留有库存的；库存相同则保留有批准文号的；都相同时保留 id 较小的稳定条目
      if (existing.stock !== drug.stock) {
        map.set(key, existing.stock > drug.stock ? existing : drug);
      } else if (!!existing.approvalNumber !== !!drug.approvalNumber) {
        map.set(key, existing.approvalNumber ? existing : drug);
      } else {
        map.set(key, existing.id <= drug.id ? existing : drug);
      }
    }
  }
  return Array.from(map.values());
}

export const DRUG_SPEC_LIST: DrugSpecItem[] = dedupDrugSpecs(RAW_DRUG_SPEC_LIST);

// 获取药品总数（去重后）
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

// 皮试药品关键词（用于needSkinTest字段缺失时的兜底判断）
const SKIN_TEST_KEYWORDS = [
  '青霉素', '阿莫西林', '氨苄西林', '哌拉西林', '苄星青霉素', '普鲁卡因青霉素',
  '头孢', '头孢氨苄', '头孢拉定', '头孢呋辛', '头孢克洛', '头孢克肟', '头孢曲松',
  '头孢哌酮', '头孢他啶', '头孢吡肟', '头孢噻肟', '头孢唑林', '头孢替安',
  '破伤风抗毒素', '破伤风', 'TAT',
];

// 判断药品是否需要皮试
export function isSkinTestRequired(drug: DrugSpecItem): boolean {
  if (drug.needSkinTest !== undefined) return drug.needSkinTest;
  const name = drug.genericName.toLowerCase();
  return SKIN_TEST_KEYWORDS.some((kw) => name.includes(kw.toLowerCase()));
}

// 获取皮试药品对应的皮试医嘱内容
export function getSkinTestOrderContent(drug: DrugSpecItem): string {
  return `${drug.genericName}皮试`;
}

// 检查药品是否与过敏史匹配（简化：关键词匹配）
export function checkDrugAllergy(drug: DrugSpecItem, allergyHistory: string): boolean {
  if (!allergyHistory || allergyHistory.trim() === '') return false;
  const allergyLower = allergyHistory.toLowerCase();
  const drugName = drug.genericName.toLowerCase();
  const keywords = allergyLower.split(/[、,，;；/\s]+/).filter(Boolean);
  return keywords.some((kw) => {
    if (!kw || kw.length < 2) return false;
    return drugName.includes(kw) || kw.includes(drugName.slice(0, 2));
  });
}

// 格式化药品显示名：通用名（商品名）剂型 规格 厂家，空字段不显示
export function formatDrugDisplayName(drug: DrugSpecItem): string {
  const parts: string[] = [];
  if (drug.brandName && drug.brandName !== drug.genericName) {
    parts.push(`${drug.genericName}（${drug.brandName}）`);
  } else {
    parts.push(drug.genericName);
  }
  if (drug.dosageForm) parts.push(drug.dosageForm);
  if (drug.spec) parts.push(drug.spec);
  if (drug.manufacturer) parts.push(drug.manufacturer);
  return parts.join(' ');
}

export default DRUG_SPEC_LIST;
