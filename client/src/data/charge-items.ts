export interface ChargeItem {
  id: string;
  name: string;
  code: string;
  category: string;
  subCategory?: string;
  price: number;
  unit: string;
  description?: string;
}

export const CHARGE_CATEGORIES = [
  '挂号费',
  '诊查费',
  '床位费',
  '护理费',
  '检查费',
  '检验费',
  '治疗费',
  '手术费',
  '麻醉费',
  '药品费',
  '材料费',
  '其他',
];

/** 旧分类 code 到中文标签的映射（兼容历史记录） */
export const CATEGORY_CODE_TO_LABEL: Record<string, string> = {
  registration: '挂号费',
  consultation: '诊查费',
  bed: '床位费',
  nursing: '护理费',
  lab: '检验费',
  exam: '检查费',
  drug: '药品费',
  treatment: '治疗费',
  surgery: '手术费',
  anesthesia: '麻醉费',
  material: '材料费',
  other: '其他',
  custom: '自定义项目',
};

export const CHARGE_ITEMS: ChargeItem[] = [
  // ========== 1. 挂号费 (5) ==========
  { id: 'reg_001', code: 'GH001', name: '普通门诊挂号费', category: '挂号费', price: 10, unit: '次' },
  { id: 'reg_002', code: 'GH002', name: '专家门诊挂号费（副主任医师）', category: '挂号费', price: 30, unit: '次' },
  { id: 'reg_003', code: 'GH003', name: '专家门诊挂号费（主任医师）', category: '挂号费', price: 50, unit: '次' },
  { id: 'reg_004', code: 'GH004', name: '知名专家门诊挂号费', category: '挂号费', price: 100, unit: '次' },
  { id: 'reg_005', code: 'GH005', name: '急诊挂号费', category: '挂号费', price: 20, unit: '次' },

  // ========== 2. 诊查费 (8) ==========
  { id: 'con_001', code: 'ZC001', name: '普通门诊诊查费', category: '诊查费', price: 15, unit: '次' },
  { id: 'con_002', code: 'ZC002', name: '副主任医师诊查费', category: '诊查费', price: 30, unit: '次' },
  { id: 'con_003', code: 'ZC003', name: '主任医师诊查费', category: '诊查费', price: 50, unit: '次' },
  { id: 'con_004', code: 'ZC004', name: '知名专家诊查费', category: '诊查费', price: 100, unit: '次' },
  { id: 'con_005', code: 'ZC005', name: '急诊诊查费', category: '诊查费', price: 25, unit: '次' },
  { id: 'con_006', code: 'ZC006', name: '住院诊查费', category: '诊查费', price: 20, unit: '日' },
  { id: 'con_007', code: 'ZC007', name: '多学科会诊费', category: '诊查费', price: 200, unit: '次' },
  { id: 'con_008', code: 'ZC008', name: '远程会诊费', category: '诊查费', price: 300, unit: '次' },

  // ========== 3. 床位费 (10) ==========
  { id: 'bed_001', code: 'CW001', name: '普通病房床位费', category: '床位费', price: 80, unit: '日' },
  { id: 'bed_002', code: 'CW002', name: '双人间床位费', category: '床位费', price: 120, unit: '日' },
  { id: 'bed_003', code: 'CW003', name: '单人间床位费', category: '床位费', price: 200, unit: '日' },
  { id: 'bed_004', code: 'CW004', name: '监护病房（ICU）床位费', category: '床位费', price: 300, unit: '日' },
  { id: 'bed_005', code: 'CW005', name: 'CCU 床位费', category: '床位费', price: 280, unit: '日' },
  { id: 'bed_006', code: 'CW006', name: '精神科封闭病房床位费', category: '床位费', price: 100, unit: '日' },
  { id: 'bed_007', code: 'CW007', name: '精神科开放病房床位费', category: '床位费', price: 90, unit: '日' },
  { id: 'bed_008', code: 'CW008', name: '急诊观察床位费', category: '床位费', price: 50, unit: '日' },
  { id: 'bed_009', code: 'CW009', name: '康复病房床位费', category: '床位费', price: 100, unit: '日' },
  { id: 'bed_010', code: 'CW010', name: 'VIP/特需病房床位费', category: '床位费', price: 500, unit: '日' },

  // ========== 4. 护理费 (12) ==========
  { id: 'nur_001', code: 'HL001', name: '一级护理', category: '护理费', price: 30, unit: '日' },
  { id: 'nur_002', code: 'HL002', name: '二级护理', category: '护理费', price: 20, unit: '日' },
  { id: 'nur_003', code: 'HL003', name: '三级护理', category: '护理费', price: 15, unit: '日' },
  { id: 'nur_004', code: 'HL004', name: '特级护理', category: '护理费', price: 100, unit: '日' },
  { id: 'nur_005', code: 'HL005', name: 'ICU 护理', category: '护理费', price: 150, unit: '日' },
  { id: 'nur_006', code: 'HL006', name: '精神科护理', category: '护理费', price: 40, unit: '日' },
  { id: 'nur_007', code: 'HL007', name: '口腔护理', category: '护理费', price: 10, unit: '次' },
  { id: 'nur_008', code: 'HL008', name: '压疮护理', category: '护理费', price: 30, unit: '次' },
  { id: 'nur_009', code: 'HL009', name: '气管切开护理', category: '护理费', price: 50, unit: '次' },
  { id: 'nur_010', code: 'HL010', name: '吸痰护理', category: '护理费', price: 15, unit: '次' },
  { id: 'nur_011', code: 'HL011', name: '鼻饲护理', category: '护理费', price: 10, unit: '次' },
  { id: 'nur_012', code: 'HL012', name: '导尿护理', category: '护理费', price: 15, unit: '次' },

  // ========== 5. 检查费 (29) ==========
  { id: 'exam_001', code: 'JC001', name: '心电图', category: '检查费', subCategory: '心电检查', price: 30, unit: '次' },
  { id: 'exam_002', code: 'JC002', name: '24小时动态心电图', category: '检查费', subCategory: '心电检查', price: 200, unit: '次' },
  { id: 'exam_003', code: 'JC003', name: '心脏彩超', category: '检查费', subCategory: '超声检查', price: 180, unit: '次' },
  { id: 'exam_004', code: 'JC004', name: '腹部彩超', category: '检查费', subCategory: '超声检查', price: 150, unit: '次' },
  { id: 'exam_005', code: 'JC005', name: '甲状腺彩超', category: '检查费', subCategory: '超声检查', price: 120, unit: '次' },
  { id: 'exam_006', code: 'JC006', name: '头颅CT', category: '检查费', subCategory: 'CT检查', price: 280, unit: '次' },
  { id: 'exam_007', code: 'JC007', name: '胸部CT', category: '检查费', subCategory: 'CT检查', price: 320, unit: '次' },
  { id: 'exam_008', code: 'JC008', name: '腹部CT', category: '检查费', subCategory: 'CT检查', price: 350, unit: '次' },
  { id: 'exam_009', code: 'JC009', name: '头颅MRI', category: '检查费', subCategory: '磁共振检查', price: 600, unit: '次' },
  { id: 'exam_010', code: 'JC010', name: '脊柱MRI', category: '检查费', subCategory: '磁共振检查', price: 700, unit: '次' },
  { id: 'exam_011', code: 'JC011', name: '胸部X光', category: '检查费', subCategory: '放射检查', price: 80, unit: '次' },
  { id: 'exam_012', code: 'JC012', name: '腹部X光', category: '检查费', subCategory: '放射检查', price: 80, unit: '次' },
  { id: 'exam_013', code: 'JC013', name: '骨密度检测', category: '检查费', price: 120, unit: '次' },
  { id: 'exam_014', code: 'JC014', name: '经颅多普勒（TCD）', category: '检查费', subCategory: '脑血流检查', price: 150, unit: '次' },
  { id: 'exam_015', code: 'JC015', name: '脑电图（常规）', category: '检查费', subCategory: '脑电检查', price: 100, unit: '次' },
  { id: 'exam_016', code: 'JC016', name: '24小时动态脑电图', category: '检查费', subCategory: '脑电检查', price: 400, unit: '次' },
  { id: 'exam_017', code: 'JC017', name: '脑电地形图', category: '检查费', subCategory: '脑电检查', price: 150, unit: '次' },
  { id: 'exam_018', code: 'JC018', name: '多导睡眠监测', category: '检查费', subCategory: '睡眠检查', price: 800, unit: '次' },
  { id: 'exam_019', code: 'JC019', name: '胃镜', category: '检查费', subCategory: '内镜检查', price: 350, unit: '次' },
  { id: 'exam_020', code: 'JC020', name: '肠镜', category: '检查费', subCategory: '内镜检查', price: 380, unit: '次' },
  { id: 'exam_021', code: 'JC021', name: '肺功能检查', category: '检查费', price: 150, unit: '次' },
  { id: 'exam_022', code: 'JC022', name: '肌电图', category: '检查费', subCategory: '神经电生理', price: 200, unit: '次' },
  { id: 'exam_023', code: 'JC023', name: '神经传导速度', category: '检查费', subCategory: '神经电生理', price: 180, unit: '次' },
  { id: 'exam_024', code: 'JC024', name: '眼动检测', category: '检查费', price: 80, unit: '次' },
  { id: 'exam_025', code: 'JC025', name: 'P300 检测', category: '检查费', subCategory: '神经电生理', price: 150, unit: '次' },
  { id: 'exam_026', code: 'JC026', name: '事件相关电位（ERP）', category: '检查费', subCategory: '神经电生理', price: 300, unit: '次' },
  { id: 'exam_027', code: 'JC027', name: 'B 超引导下穿刺', category: '检查费', subCategory: '超声检查', price: 300, unit: '次' },
  { id: 'exam_028', code: 'JC028', name: '超声心动图', category: '检查费', subCategory: '超声检查', price: 200, unit: '次' },
  { id: 'exam_029', code: 'JC029', name: '颈动脉彩超', category: '检查费', subCategory: '超声检查', price: 150, unit: '次' },
  { id: 'exam_030', code: 'JC030', name: '心理评估量表测评', category: '检查费', subCategory: '心理测评', price: 80, unit: '次' },
  { id: 'exam_031', code: 'JC031', name: '智力测验（韦氏）', category: '检查费', subCategory: '心理测评', price: 200, unit: '次' },
  { id: 'exam_032', code: 'JC032', name: '人格测验（MMPI）', category: '检查费', subCategory: '心理测评', price: 150, unit: '次' },
  { id: 'exam_033', code: 'JC033', name: '眼底检查', category: '检查费', price: 60, unit: '次' },
  { id: 'exam_034', code: 'JC034', name: '视野检查', category: '检查费', price: 80, unit: '次' },
  { id: 'exam_035', code: 'JC035', name: '纯音测听', category: '检查费', price: 100, unit: '次' },

  // ========== 6. 检验费 (30) ==========
  { id: 'lab_001', code: 'JY001', name: '血常规', category: '检验费', subCategory: '常规检验', price: 25, unit: '项' },
  { id: 'lab_002', code: 'JY002', name: '尿常规', category: '检验费', subCategory: '常规检验', price: 18, unit: '项' },
  { id: 'lab_003', code: 'JY003', name: '便常规', category: '检验费', subCategory: '常规检验', price: 15, unit: '项' },
  { id: 'lab_004', code: 'JY004', name: '肝功能全套', category: '检验费', subCategory: '生化检验', price: 120, unit: '项' },
  { id: 'lab_005', code: 'JY005', name: '肾功能', category: '检验费', subCategory: '生化检验', price: 80, unit: '项' },
  { id: 'lab_006', code: 'JY006', name: '电解质', category: '检验费', subCategory: '生化检验', price: 40, unit: '项' },
  { id: 'lab_007', code: 'JY007', name: '血糖', category: '检验费', subCategory: '生化检验', price: 10, unit: '项' },
  { id: 'lab_008', code: 'JY008', name: '血脂全套', category: '检验费', subCategory: '生化检验', price: 150, unit: '项' },
  { id: 'lab_009', code: 'JY009', name: '心肌酶谱', category: '检验费', subCategory: '生化检验', price: 100, unit: '项' },
  { id: 'lab_010', code: 'JY010', name: '凝血四项', category: '检验费', subCategory: '凝血检验', price: 80, unit: '项' },
  { id: 'lab_011', code: 'JY011', name: '甲状腺功能五项', category: '检验费', subCategory: '免疫检验', price: 180, unit: '项' },
  { id: 'lab_012', code: 'JY012', name: '性激素六项', category: '检验费', subCategory: '免疫检验', price: 240, unit: '项' },
  { id: 'lab_013', code: 'JY013', name: '血药浓度监测（丙戊酸）', category: '检验费', subCategory: '血药浓度', price: 120, unit: '项' },
  { id: 'lab_014', code: 'JY014', name: '血药浓度监测（锂盐）', category: '检验费', subCategory: '血药浓度', price: 100, unit: '项' },
  { id: 'lab_015', code: 'JY015', name: '血药浓度监测（氯氮平）', category: '检验费', subCategory: '血药浓度', price: 150, unit: '项' },
  { id: 'lab_016', code: 'JY016', name: '血药浓度监测（奥氮平）', category: '检验费', subCategory: '血药浓度', price: 180, unit: '项' },
  { id: 'lab_017', code: 'JY017', name: '血药浓度监测（利培酮）', category: '检验费', subCategory: '血药浓度', price: 150, unit: '项' },
  { id: 'lab_018', code: 'JY018', name: '药物基因检测（CYP450）', category: '检验费', subCategory: '基因检测', price: 600, unit: '项' },
  { id: 'lab_019', code: 'JY019', name: '乙肝两对半', category: '检验费', subCategory: '免疫检验', price: 60, unit: '项' },
  { id: 'lab_020', code: 'JY020', name: '梅毒抗体', category: '检验费', subCategory: '免疫检验', price: 30, unit: '项' },
  { id: 'lab_021', code: 'JY021', name: 'HIV抗体', category: '检验费', subCategory: '免疫检验', price: 50, unit: '项' },
  { id: 'lab_022', code: 'JY022', name: '血沉', category: '检验费', subCategory: '常规检验', price: 15, unit: '项' },
  { id: 'lab_023', code: 'JY023', name: 'C反应蛋白', category: '检验费', subCategory: '生化检验', price: 35, unit: '项' },
  { id: 'lab_024', code: 'JY024', name: '降钙素原', category: '检验费', subCategory: '生化检验', price: 120, unit: '项' },
  { id: 'lab_025', code: 'JY025', name: '同型半胱氨酸', category: '检验费', subCategory: '生化检验', price: 80, unit: '项' },
  { id: 'lab_026', code: 'JY026', name: '维生素D', category: '检验费', subCategory: '生化检验', price: 100, unit: '项' },
  { id: 'lab_027', code: 'JY027', name: '叶酸', category: '检验费', subCategory: '生化检验', price: 50, unit: '项' },
  { id: 'lab_028', code: 'JY028', name: '维生素B12', category: '检验费', subCategory: '生化检验', price: 50, unit: '项' },
  { id: 'lab_029', code: 'JY029', name: '血气分析', category: '检验费', subCategory: '生化检验', price: 80, unit: '项' },
  { id: 'lab_030', code: 'JY030', name: '脑脊液检查', category: '检验费', subCategory: '常规检验', price: 100, unit: '项' },

  // ========== 7. 治疗费 (51) ==========
  // 心理/精神治疗 (17)
  { id: 'trt_001', code: 'ZL001', name: '个体心理治疗（50分钟）', category: '治疗费', subCategory: '心理治疗', price: 300, unit: '次' },
  { id: 'trt_002', code: 'ZL002', name: '认知行为治疗（CBT）', category: '治疗费', subCategory: '心理治疗', price: 350, unit: '次' },
  { id: 'trt_003', code: 'ZL003', name: '精神分析治疗', category: '治疗费', subCategory: '心理治疗', price: 400, unit: '次' },
  { id: 'trt_004', code: 'ZL004', name: '家庭治疗', category: '治疗费', subCategory: '心理治疗', price: 500, unit: '次' },
  { id: 'trt_005', code: 'ZL005', name: '团体心理治疗', category: '治疗费', subCategory: '心理治疗', price: 80, unit: '次' },
  { id: 'trt_006', code: 'ZL006', name: '沙盘治疗', category: '治疗费', subCategory: '心理治疗', price: 250, unit: '次' },
  { id: 'trt_007', code: 'ZL007', name: '催眠治疗', category: '治疗费', subCategory: '心理治疗', price: 300, unit: '次' },
  { id: 'trt_008', code: 'ZL008', name: '正念治疗', category: '治疗费', subCategory: '心理治疗', price: 200, unit: '次' },
  { id: 'trt_009', code: 'ZL009', name: '生物反馈治疗', category: '治疗费', subCategory: '心理治疗', price: 150, unit: '次' },
  { id: 'trt_010', code: 'ZL010', name: '脑电生物反馈', category: '治疗费', subCategory: '心理治疗', price: 200, unit: '次' },
  { id: 'trt_011', code: 'ZL011', name: '无抽搐电休克治疗（MECT）', category: '治疗费', subCategory: '物理治疗', price: 800, unit: '次' },
  { id: 'trt_012', code: 'ZL012', name: '重复经颅磁刺激（rTMS）', category: '治疗费', subCategory: '物理治疗', price: 300, unit: '次' },
  { id: 'trt_013', code: 'ZL013', name: '经颅直流电刺激（tDCS）', category: '治疗费', subCategory: '物理治疗', price: 150, unit: '次' },
  { id: 'trt_014', code: 'ZL014', name: '危机干预', category: '治疗费', subCategory: '心理治疗', price: 500, unit: '次' },
  { id: 'trt_015', code: 'ZL015', name: '音乐治疗', category: '治疗费', subCategory: '心理治疗', price: 150, unit: '次' },
  { id: 'trt_016', code: 'ZL016', name: '绘画治疗', category: '治疗费', subCategory: '心理治疗', price: 150, unit: '次' },
  { id: 'trt_017', code: 'ZL017', name: '工娱治疗', category: '治疗费', subCategory: '心理治疗', price: 50, unit: '次' },

  // 注射/输液类 (7)
  { id: 'trt_018', code: 'ZL018', name: '静脉输液（含输液器）', category: '治疗费', subCategory: '注射输液', price: 30, unit: '次' },
  { id: 'trt_019', code: 'ZL019', name: '静脉推注', category: '治疗费', subCategory: '注射输液', price: 15, unit: '次' },
  { id: 'trt_020', code: 'ZL020', name: '肌肉注射', category: '治疗费', subCategory: '注射输液', price: 8, unit: '次' },
  { id: 'trt_021', code: 'ZL021', name: '皮下注射', category: '治疗费', subCategory: '注射输液', price: 6, unit: '次' },
  { id: 'trt_022', code: 'ZL022', name: '皮试', category: '治疗费', subCategory: '注射输液', price: 10, unit: '次' },
  { id: 'trt_023', code: 'ZL023', name: '静脉采血', category: '治疗费', subCategory: '注射输液', price: 15, unit: '次' },
  { id: 'trt_024', code: 'ZL024', name: '静脉置管护理', category: '治疗费', subCategory: '注射输液', price: 20, unit: '日' },

  // 换药/处置类 (17)
  { id: 'trt_025', code: 'ZL025', name: '换药（小）', category: '治疗费', subCategory: '换药处置', price: 25, unit: '次' },
  { id: 'trt_026', code: 'ZL026', name: '换药（中）', category: '治疗费', subCategory: '换药处置', price: 50, unit: '次' },
  { id: 'trt_027', code: 'ZL027', name: '换药（大）', category: '治疗费', subCategory: '换药处置', price: 80, unit: '次' },
  { id: 'trt_028', code: 'ZL028', name: '清创缝合（小）', category: '治疗费', subCategory: '换药处置', price: 200, unit: '次' },
  { id: 'trt_029', code: 'ZL029', name: '清创缝合（中）', category: '治疗费', subCategory: '换药处置', price: 400, unit: '次' },
  { id: 'trt_030', code: 'ZL030', name: '清创缝合（大）', category: '治疗费', subCategory: '换药处置', price: 600, unit: '次' },
  { id: 'trt_031', code: 'ZL031', name: '导尿', category: '治疗费', subCategory: '换药处置', price: 30, unit: '次' },
  { id: 'trt_032', code: 'ZL032', name: '灌肠', category: '治疗费', subCategory: '换药处置', price: 30, unit: '次' },
  { id: 'trt_033', code: 'ZL033', name: '洗胃', category: '治疗费', subCategory: '换药处置', price: 100, unit: '次' },
  { id: 'trt_034', code: 'ZL034', name: '吸痰', category: '治疗费', subCategory: '换药处置', price: 15, unit: '次' },
  { id: 'trt_035', code: 'ZL035', name: '吸氧', category: '治疗费', subCategory: '换药处置', price: 5, unit: '小时' },
  { id: 'trt_036', code: 'ZL036', name: '雾化吸入', category: '治疗费', subCategory: '换药处置', price: 25, unit: '次' },
  { id: 'trt_037', code: 'ZL037', name: '抢救费', category: '治疗费', subCategory: '抢救处置', price: 300, unit: '次' },
  { id: 'trt_038', code: 'ZL038', name: '心肺复苏', category: '治疗费', subCategory: '抢救处置', price: 200, unit: '次' },
  { id: 'trt_039', code: 'ZL039', name: '气管插管', category: '治疗费', subCategory: '抢救处置', price: 300, unit: '次' },
  { id: 'trt_040', code: 'ZL040', name: '心电监护', category: '治疗费', subCategory: '监护治疗', price: 50, unit: '小时' },
  { id: 'trt_041', code: 'ZL041', name: '血氧监测', category: '治疗费', subCategory: '监护治疗', price: 10, unit: '小时' },

  // 中医治疗 (10)
  { id: 'trt_042', code: 'ZL042', name: '普通针刺', category: '治疗费', subCategory: '中医治疗', price: 50, unit: '次' },
  { id: 'trt_043', code: 'ZL043', name: '电针', category: '治疗费', subCategory: '中医治疗', price: 60, unit: '次' },
  { id: 'trt_044', code: 'ZL044', name: '艾灸', category: '治疗费', subCategory: '中医治疗', price: 30, unit: '次' },
  { id: 'trt_045', code: 'ZL045', name: '拔罐', category: '治疗费', subCategory: '中医治疗', price: 25, unit: '次' },
  { id: 'trt_046', code: 'ZL046', name: '推拿治疗', category: '治疗费', subCategory: '中医治疗', price: 100, unit: '次' },
  { id: 'trt_047', code: 'ZL047', name: '中药熏蒸', category: '治疗费', subCategory: '中医治疗', price: 120, unit: '次' },
  { id: 'trt_048', code: 'ZL048', name: '穴位注射', category: '治疗费', subCategory: '中医治疗', price: 50, unit: '次' },
  { id: 'trt_049', code: 'ZL049', name: '耳穴压豆', category: '治疗费', subCategory: '中医治疗', price: 20, unit: '次' },
  { id: 'trt_050', code: 'ZL050', name: '刮痧', category: '治疗费', subCategory: '中医治疗', price: 30, unit: '次' },
  { id: 'trt_051', code: 'ZL051', name: '中药贴敷', category: '治疗费', subCategory: '中医治疗', price: 25, unit: '次' },
  { id: 'trt_052', code: 'ZL052', name: '盆底康复治疗', category: '治疗费', subCategory: '康复治疗', price: 120, unit: '次' },
  { id: 'trt_053', code: 'ZL053', name: '言语治疗', category: '治疗费', subCategory: '康复治疗', price: 80, unit: '次' },
  { id: 'trt_054', code: 'ZL054', name: '作业治疗', category: '治疗费', subCategory: '康复治疗', price: 100, unit: '次' },
  { id: 'trt_055', code: 'ZL055', name: '运动疗法', category: '治疗费', subCategory: '康复治疗', price: 90, unit: '次' },
  { id: 'trt_056', code: 'ZL056', name: '蜡疗', category: '治疗费', subCategory: '康复治疗', price: 40, unit: '次' },

  // ========== 8. 手术费 (20) ==========
  { id: 'sur_001', code: 'SS001', name: '一级手术', category: '手术费', price: 500, unit: '次' },
  { id: 'sur_002', code: 'SS002', name: '二级手术', category: '手术费', price: 1200, unit: '次' },
  { id: 'sur_003', code: 'SS003', name: '三级手术', category: '手术费', price: 2500, unit: '次' },
  { id: 'sur_004', code: 'SS004', name: '四级手术', category: '手术费', price: 5000, unit: '次' },
  { id: 'sur_005', code: 'SS005', name: 'MECT 治疗（含麻醉）', category: '手术费', price: 800, unit: '次' },
  { id: 'sur_006', code: 'SS006', name: '经颅磁刺激治疗术', category: '手术费', price: 300, unit: '次' },
  { id: 'sur_007', code: 'SS007', name: '脑深部电刺激器植入术', category: '手术费', price: 80000, unit: '次' },
  { id: 'sur_008', code: 'SS008', name: '迷走神经刺激术', category: '手术费', price: 50000, unit: '次' },
  { id: 'sur_009', code: 'SS009', name: '慢性硬膜下血肿钻孔引流术', category: '手术费', price: 3000, unit: '次' },
  { id: 'sur_010', code: 'SS010', name: '颅脑外伤清创缝合术', category: '手术费', price: 500, unit: '次' },
  { id: 'sur_011', code: 'SS011', name: '精神障碍立体定向毁损术', category: '手术费', price: 30000, unit: '次' },
  { id: 'sur_012', code: 'SS012', name: '无痛胃镜检查（含麻醉）', category: '手术费', price: 680, unit: '次' },
  { id: 'sur_013', code: 'SS013', name: '无痛肠镜检查（含麻醉）', category: '手术费', price: 780, unit: '次' },
  { id: 'sur_014', code: 'SS014', name: '人工流产术（普通）', category: '手术费', price: 300, unit: '次' },
  { id: 'sur_015', code: 'SS015', name: '人工流产术（无痛）', category: '手术费', price: 800, unit: '次' },
  { id: 'sur_016', code: 'SS016', name: '包皮环切术', category: '手术费', price: 800, unit: '次' },
  { id: 'sur_017', code: 'SS017', name: '腋臭切除术', category: '手术费', price: 1500, unit: '次' },
  { id: 'sur_018', code: 'SS018', name: '脂肪瘤切除术（小）', category: '手术费', price: 500, unit: '次' },
  { id: 'sur_019', code: 'SS019', name: '脂肪瘤切除术（中）', category: '手术费', price: 1000, unit: '次' },
  { id: 'sur_020', code: 'SS020', name: '脂肪瘤切除术（大）', category: '手术费', price: 1500, unit: '次' },

  // ========== 9. 麻醉费 (10) ==========
  { id: 'ane_001', code: 'MZ001', name: '局部麻醉', category: '麻醉费', price: 100, unit: '次' },
  { id: 'ane_002', code: 'MZ002', name: '神经阻滞麻醉', category: '麻醉费', price: 300, unit: '次' },
  { id: 'ane_003', code: 'MZ003', name: '椎管内麻醉', category: '麻醉费', price: 800, unit: '次' },
  { id: 'ane_004', code: 'MZ004', name: '全身麻醉（吸入）', category: '麻醉费', price: 2000, unit: '次' },
  { id: 'ane_005', code: 'MZ005', name: '全身麻醉（静脉）', category: '麻醉费', price: 1500, unit: '次' },
  { id: 'ane_006', code: 'MZ006', name: '全麻+气管插管', category: '麻醉费', price: 2500, unit: '次' },
  { id: 'ane_007', code: 'MZ007', name: '麻醉监测', category: '麻醉费', price: 100, unit: '小时' },
  { id: 'ane_008', code: 'MZ008', name: '术后镇痛（静脉）', category: '麻醉费', price: 300, unit: '次' },
  { id: 'ane_009', code: 'MZ009', name: '术后镇痛（硬膜外）', category: '麻醉费', price: 400, unit: '次' },
  { id: 'ane_010', code: 'MZ010', name: 'MECT 麻醉费', category: '麻醉费', price: 500, unit: '次' },

  // ========== 10. 材料费 (15) ==========
  { id: 'mat_001', code: 'CL001', name: '一次性输液器', category: '材料费', price: 8, unit: '套' },
  { id: 'mat_002', code: 'CL002', name: '一次性注射器（5ml）', category: '材料费', price: 2, unit: '支' },
  { id: 'mat_003', code: 'CL003', name: '一次性注射器（20ml）', category: '材料费', price: 3, unit: '支' },
  { id: 'mat_004', code: 'CL004', name: '留置针', category: '材料费', price: 15, unit: '支' },
  { id: 'mat_005', code: 'CL005', name: '胃管', category: '材料费', price: 30, unit: '根' },
  { id: 'mat_006', code: 'CL006', name: '尿管', category: '材料费', price: 30, unit: '根' },
  { id: 'mat_007', code: 'CL007', name: '一次性换药包', category: '材料费', price: 25, unit: '包' },
  { id: 'mat_008', code: 'CL008', name: '无菌敷料（小）', category: '材料费', price: 5, unit: '片' },
  { id: 'mat_009', code: 'CL009', name: '无菌敷料（中）', category: '材料费', price: 10, unit: '片' },
  { id: 'mat_010', code: 'CL010', name: '缝合线（可吸收）', category: '材料费', price: 80, unit: '根' },
  { id: 'mat_011', code: 'CL011', name: '缝合线（不可吸收）', category: '材料费', price: 30, unit: '根' },
  { id: 'mat_012', code: 'CL012', name: '引流袋', category: '材料费', price: 15, unit: '个' },
  { id: 'mat_013', code: 'CL013', name: '吸氧管', category: '材料费', price: 10, unit: '根' },
  { id: 'mat_014', code: 'CL014', name: '雾化面罩', category: '材料费', price: 25, unit: '个' },
  { id: 'mat_015', code: 'CL015', name: '电极片', category: '材料费', price: 5, unit: '片' },

  // ========== 11. 其他 (10) ==========
  { id: 'oth_001', code: 'QT001', name: '病历工本费', category: '其他', price: 5, unit: '本' },
  { id: 'oth_002', code: 'QT002', name: '健康档案建立', category: '其他', price: 20, unit: '次' },
  { id: 'oth_003', code: 'QT003', name: '救护车费（市内起步）', category: '其他', price: 100, unit: '次' },
  { id: 'oth_004', code: 'QT004', name: '救护车费（每公里）', category: '其他', price: 8, unit: 'km' },
  { id: 'oth_005', code: 'QT005', name: '陪伴费', category: '其他', price: 30, unit: '日' },
  { id: 'oth_006', code: 'QT006', name: '空调费', category: '其他', price: 10, unit: '日' },
  { id: 'oth_007', code: 'QT007', name: '会诊费（院内）', category: '其他', price: 50, unit: '次' },
  { id: 'oth_008', code: 'QT008', name: '会诊费（院外专家）', category: '其他', price: 500, unit: '次' },
  { id: 'oth_009', code: 'QT009', name: '翻译服务费', category: '其他', price: 100, unit: '次' },
  { id: 'oth_010', code: 'QT010', name: '停车费', category: '其他', price: 5, unit: '小时' },
];

/** 按名称/编码/子分类搜索收费项目 */
export function searchChargeItems(keyword: string): ChargeItem[] {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return CHARGE_ITEMS;
  return CHARGE_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(kw) ||
      item.code.toLowerCase().includes(kw) ||
      item.category.toLowerCase().includes(kw) ||
      (item.subCategory && item.subCategory.toLowerCase().includes(kw))
  );
}
