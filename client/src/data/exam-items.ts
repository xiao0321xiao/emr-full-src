// 检验/检查项目数据库（mock）
// 用于检查申请、检验申请时的项目搜索与选择

export interface ExamItem {
  id: string;
  name: string;        // 项目名称
  code: string;        // 项目编码
  category: string;    // 所属大类
  type: 'lab' | 'imaging';  // 类型：检验/影像
  price: number;       // 价格（元）
  unit: string;        // 单位（项/次/部位）
}

export const EXAM_ITEMS: ExamItem[] = [
  // ========== 检验项目（LIS） ==========
  // 血常规
  { id: 'lab_001', name: '血常规（全血细胞计数）', code: 'CBC', category: '血常规', type: 'lab', price: 25.0, unit: '项' },
  { id: 'lab_002', name: '白细胞计数+分类', code: 'WBC-DIFF', category: '血常规', type: 'lab', price: 18.0, unit: '项' },
  { id: 'lab_003', name: '网织红细胞计数', code: 'RET', category: '血常规', type: 'lab', price: 15.0, unit: '项' },
  { id: 'lab_004', name: '血小板计数', code: 'PLT', category: '血常规', type: 'lab', price: 10.0, unit: '项' },
  { id: 'lab_005', name: '血红蛋白测定', code: 'HGB', category: '血常规', type: 'lab', price: 8.0, unit: '项' },

  // 尿常规
  { id: 'lab_006', name: '尿常规（尿沉渣+干化学）', code: 'UA', category: '尿常规', type: 'lab', price: 22.0, unit: '项' },
  { id: 'lab_007', name: '尿蛋白定量（24h）', code: 'UPRO-24h', category: '尿常规', type: 'lab', price: 15.0, unit: '项' },
  { id: 'lab_008', name: '尿淀粉酶', code: 'UAMY', category: '尿常规', type: 'lab', price: 12.0, unit: '项' },

  // 肝功能
  { id: 'lab_009', name: '肝功能全套', code: 'LFT-FULL', category: '肝功能', type: 'lab', price: 120.0, unit: '项' },
  { id: 'lab_010', name: '谷丙转氨酶（ALT）', code: 'ALT', category: '肝功能', type: 'lab', price: 10.0, unit: '项' },
  { id: 'lab_011', name: '谷草转氨酶（AST）', code: 'AST', category: '肝功能', type: 'lab', price: 10.0, unit: '项' },
  { id: 'lab_012', name: '总胆红素（TBIL）', code: 'TBIL', category: '肝功能', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_013', name: '白蛋白（ALB）', code: 'ALB', category: '肝功能', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_014', name: '总蛋白（TP）', code: 'TP', category: '肝功能', type: 'lab', price: 6.0, unit: '项' },
  { id: 'lab_015', name: 'γ-谷氨酰转肽酶（GGT）', code: 'GGT', category: '肝功能', type: 'lab', price: 12.0, unit: '项' },

  // 肾功能
  { id: 'lab_016', name: '肾功能全套', code: 'RFT-FULL', category: '肾功能', type: 'lab', price: 80.0, unit: '项' },
  { id: 'lab_017', name: '血肌酐（Cr）', code: 'CREA', category: '肾功能', type: 'lab', price: 10.0, unit: '项' },
  { id: 'lab_018', name: '尿素氮（BUN）', code: 'BUN', category: '肾功能', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_019', name: '尿酸（UA）', code: 'URIC', category: '肾功能', type: 'lab', price: 10.0, unit: '项' },
  { id: 'lab_020', name: '估算肾小球滤过率（eGFR）', code: 'eGFR', category: '肾功能', type: 'lab', price: 15.0, unit: '项' },

  // 血脂
  { id: 'lab_021', name: '血脂全套', code: 'LIPID-FULL', category: '血脂', type: 'lab', price: 90.0, unit: '项' },
  { id: 'lab_022', name: '总胆固醇（TC）', code: 'TC', category: '血脂', type: 'lab', price: 12.0, unit: '项' },
  { id: 'lab_023', name: '甘油三酯（TG）', code: 'TG', category: '血脂', type: 'lab', price: 12.0, unit: '项' },
  { id: 'lab_024', name: '高密度脂蛋白（HDL-C）', code: 'HDL', category: '血脂', type: 'lab', price: 15.0, unit: '项' },
  { id: 'lab_025', name: '低密度脂蛋白（LDL-C）', code: 'LDL', category: '血脂', type: 'lab', price: 18.0, unit: '项' },

  // 血糖
  { id: 'lab_026', name: '空腹血糖（FPG）', code: 'FPG', category: '血糖', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_027', name: '糖化血红蛋白（HbA1c）', code: 'HbA1c', category: '血糖', type: 'lab', price: 65.0, unit: '项' },
  { id: 'lab_028', name: '口服葡萄糖耐量试验（OGTT）', code: 'OGTT', category: '血糖', type: 'lab', price: 45.0, unit: '项' },
  { id: 'lab_029', name: '胰岛素释放试验', code: 'INS-RELEASE', category: '血糖', type: 'lab', price: 180.0, unit: '项' },

  // 电解质
  { id: 'lab_030', name: '电解质五项', code: 'ELEC-5', category: '电解质', type: 'lab', price: 35.0, unit: '项' },
  { id: 'lab_031', name: '血清钾（K+）', code: 'K', category: '电解质', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_032', name: '血清钠（Na+）', code: 'Na', category: '电解质', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_033', name: '血清氯（Cl-）', code: 'Cl', category: '电解质', type: 'lab', price: 8.0, unit: '项' },
  { id: 'lab_034', name: '血清钙（Ca2+）', code: 'Ca', category: '电解质', type: 'lab', price: 10.0, unit: '项' },

  // 心肌酶谱
  { id: 'lab_035', name: '心肌酶谱', code: 'MYO-ENZ', category: '心肌酶谱', type: 'lab', price: 120.0, unit: '项' },
  { id: 'lab_036', name: '肌钙蛋白I（cTnI）', code: 'cTnI', category: '心肌酶谱', type: 'lab', price: 85.0, unit: '项' },
  { id: 'lab_037', name: '肌酸激酶同工酶（CK-MB）', code: 'CKMB', category: '心肌酶谱', type: 'lab', price: 45.0, unit: '项' },
  { id: 'lab_038', name: '肌红蛋白（Myo）', code: 'MYO', category: '心肌酶谱', type: 'lab', price: 50.0, unit: '项' },
  { id: 'lab_039', name: 'B型脑钠肽（BNP）', code: 'BNP', category: '心肌酶谱', type: 'lab', price: 180.0, unit: '项' },

  // 凝血功能
  { id: 'lab_040', name: '凝血四项', code: 'COAG-4', category: '凝血功能', type: 'lab', price: 85.0, unit: '项' },
  { id: 'lab_041', name: '凝血酶原时间（PT）', code: 'PT', category: '凝血功能', type: 'lab', price: 20.0, unit: '项' },
  { id: 'lab_042', name: '活化部分凝血活酶时间（APTT）', code: 'APTT', category: '凝血功能', type: 'lab', price: 22.0, unit: '项' },
  { id: 'lab_043', name: '纤维蛋白原（FIB）', code: 'FIB', category: '凝血功能', type: 'lab', price: 18.0, unit: '项' },
  { id: 'lab_044', name: 'D-二聚体（D-Dimer）', code: 'D-DIMER', category: '凝血功能', type: 'lab', price: 95.0, unit: '项' },

  // 甲状腺功能
  { id: 'lab_045', name: '甲状腺功能五项', code: 'THYROID-5', category: '甲状腺功能', type: 'lab', price: 180.0, unit: '项' },
  { id: 'lab_046', name: '促甲状腺激素（TSH）', code: 'TSH', category: '甲状腺功能', type: 'lab', price: 35.0, unit: '项' },
  { id: 'lab_047', name: '游离T3（FT3）', code: 'FT3', category: '甲状腺功能', type: 'lab', price: 35.0, unit: '项' },
  { id: 'lab_048', name: '游离T4（FT4）', code: 'FT4', category: '甲状腺功能', type: 'lab', price: 35.0, unit: '项' },
  { id: 'lab_049', name: '甲状腺球蛋白抗体（TgAb）', code: 'TgAb', category: '甲状腺功能', type: 'lab', price: 60.0, unit: '项' },

  // 肿瘤标志物
  { id: 'lab_050', name: '肿瘤标志物五项', code: 'TM-5', category: '肿瘤标志物', type: 'lab', price: 350.0, unit: '项' },
  { id: 'lab_051', name: '甲胎蛋白（AFP）', code: 'AFP', category: '肿瘤标志物', type: 'lab', price: 45.0, unit: '项' },
  { id: 'lab_052', name: '癌胚抗原（CEA）', code: 'CEA', category: '肿瘤标志物', type: 'lab', price: 45.0, unit: '项' },
  { id: 'lab_053', name: '前列腺特异性抗原（PSA）', code: 'PSA', category: '肿瘤标志物', type: 'lab', price: 80.0, unit: '项' },
  { id: 'lab_054', name: '糖类抗原125（CA125）', code: 'CA125', category: '肿瘤标志物', type: 'lab', price: 75.0, unit: '项' },
  { id: 'lab_055', name: '糖类抗原19-9（CA19-9）', code: 'CA199', category: '肿瘤标志物', type: 'lab', price: 75.0, unit: '项' },

  // ========== 检查项目（RIS / 影像 / 功能检查） ==========
  // 普通放射
  { id: 'img_001', name: '胸部正位片（DR）', code: 'CHEST-DR', category: '普通放射', type: 'imaging', price: 80.0, unit: '次' },
  { id: 'img_002', name: '胸部侧位片（DR）', code: 'CHEST-LAT', category: '普通放射', type: 'imaging', price: 80.0, unit: '次' },
  { id: 'img_003', name: '腹部立位平片', code: 'ABD-UPRIGHT', category: '普通放射', type: 'imaging', price: 70.0, unit: '次' },
  { id: 'img_004', name: '颈椎正侧位片', code: 'C-SPINE', category: '普通放射', type: 'imaging', price: 90.0, unit: '次' },
  { id: 'img_005', name: '腰椎正侧位片', code: 'L-SPINE', category: '普通放射', type: 'imaging', price: 90.0, unit: '次' },
  { id: 'img_006', name: '骨盆正位片', code: 'PELVIS-AP', category: '普通放射', type: 'imaging', price: 85.0, unit: '次' },

  // CT
  { id: 'img_007', name: '胸部CT平扫', code: 'CHEST-CT', category: 'CT', type: 'imaging', price: 350.0, unit: '部位' },
  { id: 'img_008', name: '胸部CT增强', code: 'CHEST-CE-CT', category: 'CT', type: 'imaging', price: 650.0, unit: '部位' },
  { id: 'img_009', name: '头颅CT平扫', code: 'HEAD-CT', category: 'CT', type: 'imaging', price: 320.0, unit: '部位' },
  { id: 'img_010', name: '腹部CT平扫', code: 'ABD-CT', category: 'CT', type: 'imaging', price: 380.0, unit: '部位' },
  { id: 'img_011', name: '腹部CT增强', code: 'ABD-CE-CT', category: 'CT', type: 'imaging', price: 700.0, unit: '部位' },
  { id: 'img_012', name: '腰椎CT平扫', code: 'LUMBAR-CT', category: 'CT', type: 'imaging', price: 350.0, unit: '部位' },
  { id: 'img_013', name: '冠状动脉CTA', code: 'CCTA', category: 'CT', type: 'imaging', price: 1200.0, unit: '部位' },

  // MRI
  { id: 'img_014', name: '头颅MRI平扫', code: 'HEAD-MRI', category: 'MRI', type: 'imaging', price: 680.0, unit: '部位' },
  { id: 'img_015', name: '头颅MRI增强', code: 'HEAD-CE-MRI', category: 'MRI', type: 'imaging', price: 1080.0, unit: '部位' },
  { id: 'img_016', name: '腰椎MRI平扫', code: 'LUMBAR-MRI', category: 'MRI', type: 'imaging', price: 720.0, unit: '部位' },
  { id: 'img_017', name: '膝关节MRI平扫', code: 'KNEE-MRI', category: 'MRI', type: 'imaging', price: 700.0, unit: '部位' },
  { id: 'img_018', name: '腹部MRI平扫', code: 'ABD-MRI', category: 'MRI', type: 'imaging', price: 780.0, unit: '部位' },
  { id: 'img_019', name: '磁共振胰胆管成像（MRCP）', code: 'MRCP', category: 'MRI', type: 'imaging', price: 950.0, unit: '部位' },
  { id: 'img_020', name: '头颅MRA', code: 'HEAD-MRA', category: 'MRI', type: 'imaging', price: 880.0, unit: '部位' },

  // 超声
  { id: 'img_021', name: '腹部B超（肝胆胰脾肾）', code: 'ABD-US', category: '超声', type: 'imaging', price: 120.0, unit: '次' },
  { id: 'img_022', name: '甲状腺彩超', code: 'THYROID-US', category: '超声', type: 'imaging', price: 130.0, unit: '次' },
  { id: 'img_023', name: '心脏彩超（超声心动图）', code: 'ECHO', category: '超声', type: 'imaging', price: 280.0, unit: '次' },
  { id: 'img_024', name: '泌尿系彩超', code: 'URINARY-US', category: '超声', type: 'imaging', price: 140.0, unit: '次' },
  { id: 'img_025', name: '妇科彩超（经腹）', code: 'GYN-US', category: '超声', type: 'imaging', price: 150.0, unit: '次' },
  { id: 'img_026', name: '颈动脉彩超', code: 'CAROTID-US', category: '超声', type: 'imaging', price: 180.0, unit: '次' },
  { id: 'img_027', name: '下肢血管彩超', code: 'LEG-VASC-US', category: '超声', type: 'imaging', price: 220.0, unit: '次' },

  // 心电图/功能检查
  { id: 'img_028', name: '常规心电图（12导联）', code: 'ECG-12', category: '功能检查', type: 'imaging', price: 30.0, unit: '次' },
  { id: 'img_029', name: '24小时动态心电图（Holter）', code: 'HOLTER', category: '功能检查', type: 'imaging', price: 200.0, unit: '次' },
  { id: 'img_030', name: '24小时动态血压监测', code: 'ABPM', category: '功能检查', type: 'imaging', price: 150.0, unit: '次' },
  { id: 'img_031', name: '运动平板试验', code: 'TMT', category: '功能检查', type: 'imaging', price: 180.0, unit: '次' },
  { id: 'img_032', name: '肺功能检查', code: 'PFT', category: '功能检查', type: 'imaging', price: 160.0, unit: '次' },
  { id: 'img_033', name: '经颅多普勒（TCD）', code: 'TCD', category: '功能检查', type: 'imaging', price: 120.0, unit: '次' },
  { id: 'img_034', name: '脑电图（EEG）', code: 'EEG', category: '功能检查', type: 'imaging', price: 150.0, unit: '次' },
];

// 按类型分组
export const LAB_ITEMS = EXAM_ITEMS.filter((item) => item.type === 'lab');
export const IMAGING_ITEMS = EXAM_ITEMS.filter((item) => item.type === 'imaging');

// 搜索
export function searchExamItems(
  keyword: string,
  typeFilter?: 'lab' | 'imaging'
): ExamItem[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return typeFilter ? EXAM_ITEMS.filter((i) => i.type === typeFilter) : EXAM_ITEMS;
  return EXAM_ITEMS.filter(
    (item) =>
      (!typeFilter || item.type === typeFilter) &&
      (item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw))
  );
}
