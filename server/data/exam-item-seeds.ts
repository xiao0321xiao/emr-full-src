// 检查检验项目种子数据（服务端）
// 用于 GET /api/his/exam-items 接口，支持按分类筛选和关键词搜索
// 数据与 client/src/data/exam-items.ts 保持一致（检验科/放射科/超声科/功能科/心理测评科/内镜中心/病理科/核医学科）

import type { ExamItem } from '@shared/api.interface';

// —— 检验科（临床检验 LIS）——
const LAB_ITEMS: ExamItem[] = [
  // 血液常规
  { id: 'lab_001', name: '血常规（全血细胞计数+五分群）', code: 'CBC', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_002', name: '白细胞计数+分类', code: 'WBC-DIFF', category: '检验科', type: 'lab', price: 18.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_003', name: '网织红细胞计数', code: 'RET', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_004', name: '血小板计数', code: 'PLT', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_005', name: '血红蛋白测定', code: 'HGB', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_006', name: '血沉（红细胞沉降率）', code: 'ESR', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '全血（枸橼酸钠抗凝）', subCategory: '血常规' },
  { id: 'lab_007', name: '白细胞计数', code: 'WBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_008', name: '红细胞计数', code: 'RBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_009', name: '红细胞压积', code: 'HCT', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_010', name: '平均红细胞体积', code: 'MCV', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_011', name: '平均血红蛋白量', code: 'MCH', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_012', name: '平均血红蛋白浓度', code: 'MCHC', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_013', name: '红细胞分布宽度', code: 'RDW', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_014', name: '血小板分布宽度', code: 'PDW', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_015', name: '中性粒细胞比例', code: 'NEUT%', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_016', name: '淋巴细胞比例', code: 'LYM%', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_017', name: '单核细胞比例', code: 'MON%', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_018', name: '嗜酸细胞比例', code: 'EOS%', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_019', name: '嗜碱细胞比例', code: 'BAS%', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },

  // 尿液检查
  { id: 'lab_020', name: '尿常规（尿沉渣+干化学）', code: 'UA', category: '检验科', type: 'lab', price: 22.0, unit: '项', specimen: '尿液（晨尿/随机尿）', subCategory: '尿常规' },
  { id: 'lab_021', name: '尿蛋白定量（24h）', code: 'UPRO-24h', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '24小时尿液', subCategory: '尿常规' },
  { id: 'lab_022', name: '尿淀粉酶', code: 'UAMY', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '尿液', subCategory: '尿常规', aliases: ['尿淀粉酶测定'] },
  { id: 'lab_023', name: '尿比重', code: 'SG', category: '检验科', type: 'lab', price: 3.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_024', name: '尿pH值', code: 'pH', category: '检验科', type: 'lab', price: 3.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_025', name: '尿蛋白', code: 'PRO', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_026', name: '尿糖', code: 'GLU', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_027', name: '尿酮体', code: 'KET', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_028', name: '尿隐血', code: 'BLD', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_029', name: '尿胆红素', code: 'BIL', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_030', name: '尿胆原', code: 'URO', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_031', name: '亚硝酸盐', code: 'NIT', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_032', name: '白细胞酯酶', code: 'LEU', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_033', name: '镜检红细胞', code: 'URBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_034', name: '镜检白细胞', code: 'UWBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_035', name: '管型', code: 'CAST', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },

  // 粪便检查
  { id: 'lab_036', name: '便常规+潜血', code: 'STOOL-OB', category: '检验科', type: 'lab', price: 18.0, unit: '项', specimen: '粪便', subCategory: '便常规' },
  { id: 'lab_037', name: '便外观', code: 'STOOL-AP', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '粪便', subCategory: '便常规' },
  { id: 'lab_038', name: '便隐血', code: 'FOB', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '粪便', subCategory: '便常规' },
  { id: 'lab_039', name: '便白细胞', code: 'SWBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '粪便', subCategory: '便常规' },
  { id: 'lab_040', name: '便红细胞', code: 'SRBC', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '粪便', subCategory: '便常规' },
  { id: 'lab_041', name: '寄生虫卵', code: 'PARASITE', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '粪便', subCategory: '便常规' },

  // 肝功能
  { id: 'lab_042', name: '肝功能全套', code: 'LFT-FULL', category: '检验科', type: 'lab', price: 120.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_043', name: '谷丙转氨酶（ALT）', code: 'ALT', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_044', name: '谷草转氨酶（AST）', code: 'AST', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_045', name: '总胆红素（TBIL）', code: 'TBIL', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_046', name: '直接胆红素（DBIL）', code: 'DBIL', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_047', name: '间接胆红素（IBIL）', code: 'IBIL', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_048', name: '白蛋白（ALB）', code: 'ALB', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_049', name: '总蛋白（TP）', code: 'TP', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_050', name: '球蛋白（GLB）', code: 'GLB', category: '检验科', type: 'lab', price: 6.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_051', name: '白球比（A/G）', code: 'A/G', category: '检验科', type: 'lab', price: 5.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_052', name: '碱性磷酸酶（ALP）', code: 'ALP', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_053', name: 'γ-谷氨酰转肽酶（GGT）', code: 'GGT', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_054', name: '胆碱酯酶（CHE）', code: 'CHE', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '肝功能' },
  { id: 'lab_055', name: '总胆汁酸（TBA）', code: 'TBA', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '血清', subCategory: '肝功能' },

  // 肾功能
  { id: 'lab_056', name: '肾功能全套', code: 'RFT-FULL', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_057', name: '血肌酐（Cr）', code: 'CREA', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_058', name: '尿素氮（BUN）', code: 'BUN', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_059', name: '尿酸（UA）', code: 'URIC', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_060', name: '胱抑素C（Cys-C）', code: 'CYS-C', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_061', name: 'β2微球蛋白', code: 'β2-MG', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '血清', subCategory: '肾功能' },
  { id: 'lab_062', name: '估算肾小球滤过率（eGFR）', code: 'eGFR', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '肾功能' },

  // 电解质
  { id: 'lab_063', name: '电解质全套', code: 'ELEC-FULL', category: '检验科', type: 'lab', price: 45.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_064', name: '钾（K）', code: 'K', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_065', name: '钠（Na）', code: 'Na', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_066', name: '氯（Cl）', code: 'Cl', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_067', name: '钙（Ca）', code: 'Ca', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_068', name: '磷（P）', code: 'P', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_069', name: '镁（Mg）', code: 'Mg', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '电解质' },
  { id: 'lab_070', name: '二氧化碳结合力', code: 'CO2-CP', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '电解质' },

  // 血糖血脂
  { id: 'lab_071', name: '血脂全套', code: 'LIPID-FULL', category: '检验科', type: 'lab', price: 90.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_072', name: '空腹血糖（FPG）', code: 'FPG', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血浆（空腹）', subCategory: '血糖血脂' },
  { id: 'lab_073', name: '餐后2小时血糖', code: '2hPG', category: '检验科', type: 'lab', price: 8.0, unit: '项', specimen: '血浆（餐后）', subCategory: '血糖血脂' },
  { id: 'lab_074', name: '糖化血红蛋白（HbA1c）', code: 'HbA1c', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '全血', subCategory: '血糖血脂' },
  { id: 'lab_075', name: '总胆固醇（TC）', code: 'TC', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_076', name: '甘油三酯（TG）', code: 'TG', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_077', name: '高密度脂蛋白（HDL-C）', code: 'HDL-C', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_078', name: '低密度脂蛋白（LDL-C）', code: 'LDL-C', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_079', name: '载脂蛋白A1（apoA1）', code: 'apoA1', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_080', name: '载脂蛋白B（apoB）', code: 'apoB', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },
  { id: 'lab_081', name: '脂蛋白(a)（Lp(a)）', code: 'Lp(a)', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血清', subCategory: '血糖血脂' },

  // 心肌酶谱
  { id: 'lab_082', name: '心肌酶谱', code: 'CARDIAC-ENZ', category: '检验科', type: 'lab', price: 120.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_083', name: '肌酸激酶（CK）', code: 'CK', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_084', name: '肌酸激酶同工酶（CK-MB）', code: 'CK-MB', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_085', name: '乳酸脱氢酶（LDH）', code: 'LDH', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_086', name: 'α-羟丁酸脱氢酶（HBDH）', code: 'HBDH', category: '检验科', type: 'lab', price: 12.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_087', name: '肌钙蛋白I（cTnI）', code: 'cTnI', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_088', name: '肌钙蛋白T（cTnT）', code: 'cTnT', category: '检验科', type: 'lab', price: 100.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_089', name: '肌红蛋白（Myo）', code: 'Myo', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },
  { id: 'lab_090', name: 'N末端B型利钠肽前体（NT-proBNP）', code: 'NT-proBNP', category: '检验科', type: 'lab', price: 220.0, unit: '项', specimen: '血浆', subCategory: '心肌酶谱' },

  // 甲状腺功能
  { id: 'lab_091', name: '甲状腺功能全套', code: 'THYROID-FULL', category: '检验科', type: 'lab', price: 280.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_092', name: '促甲状腺激素（TSH）', code: 'TSH', category: '检验科', type: 'lab', price: 40.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_093', name: '游离T3（FT3）', code: 'FT3', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_094', name: '游离T4（FT4）', code: 'FT4', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_095', name: '总T3（TT3）', code: 'TT3', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_096', name: '总T4（TT4）', code: 'TT4', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_097', name: '甲状腺球蛋白（Tg）', code: 'Tg', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_098', name: '抗甲状腺过氧化物酶抗体（TPOAb）', code: 'TPOAb', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_099', name: '抗甲状腺球蛋白抗体（TgAb）', code: 'TgAb', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },
  { id: 'lab_100', name: '促甲状腺素受体抗体（TRAb）', code: 'TRAb', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '甲状腺功能' },

  // 凝血功能
  { id: 'lab_101', name: '凝血功能全套', code: 'COAG-FULL', category: '检验科', type: 'lab', price: 100.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_102', name: '凝血酶原时间（PT）', code: 'PT', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_103', name: '国际标准化比值（INR）', code: 'INR', category: '检验科', type: 'lab', price: 10.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_104', name: '活化部分凝血活酶时间（APTT）', code: 'APTT', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_105', name: '凝血酶时间（TT）', code: 'TT', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_106', name: '纤维蛋白原（FIB）', code: 'FIB', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '血浆（枸橼酸钠抗凝）', subCategory: '凝血功能' },
  { id: 'lab_107', name: 'D-二聚体（D-Dimer）', code: 'D-D', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '血浆', subCategory: '凝血功能' },
  { id: 'lab_108', name: '抗凝血酶Ⅲ（AT-Ⅲ）', code: 'AT-Ⅲ', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血浆', subCategory: '凝血功能' },

  // 传染病筛查
  { id: 'lab_109', name: '传染病筛查全套', code: 'INFECT-FULL', category: '检验科', type: 'lab', price: 200.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_110', name: '乙肝表面抗原（HBsAg）', code: 'HBsAg', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_111', name: '乙肝表面抗体（HBsAb）', code: 'HBsAb', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_112', name: '乙肝e抗原（HBeAg）', code: 'HBeAg', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_113', name: '乙肝e抗体（HBeAb）', code: 'HBeAb', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_114', name: '乙肝核心抗体（HBcAb）', code: 'HBcAb', category: '检验科', type: 'lab', price: 15.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_115', name: '丙肝抗体（HCV-Ab）', code: 'HCV', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_116', name: '梅毒抗体（TP-Ab）', code: 'TP', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_117', name: '艾滋病抗体（HIV-Ab）', code: 'HIV', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },

  // 其他检验
  { id: 'lab_118', name: 'C反应蛋白（CRP）', code: 'CRP', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_119', name: '降钙素原（PCT）', code: 'PCT', category: '检验科', type: 'lab', price: 120.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_120', name: '血气分析', code: 'BG', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '动脉血', subCategory: '其他' },
  { id: 'lab_121', name: '皮质醇', code: 'CORT', category: '检验科', type: 'lab', price: 40.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_122', name: '性激素六项', code: 'SEX-HORMONE', category: '检验科', type: 'lab', price: 240.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_123', name: '甲胎蛋白（AFP）', code: 'AFP', category: '检验科', type: 'lab', price: 40.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_124', name: '癌胚抗原（CEA）', code: 'CEA', category: '检验科', type: 'lab', price: 40.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_125', name: '糖类抗原199（CA199）', code: 'CA199', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_126', name: '糖类抗原125（CA125）', code: 'CA125', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_127', name: '前列腺特异性抗原（PSA）', code: 'PSA', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '血清', subCategory: '其他' },
  { id: 'lab_128', name: '血药浓度监测', code: 'TDM', category: '检验科', type: 'lab', price: 150.0, unit: '项', specimen: '血清', subCategory: '其他' },

  // 生化组合
  { id: 'lab_129', name: '肝肾功能组合（ALT/AST/BUN/Cr）', code: 'LFT-RFT', category: '检验科', type: 'lab', price: 45.0, unit: '项', specimen: '血清', subCategory: '生化' },
  { id: 'lab_130', name: '血清淀粉酶（AMY）', code: 'AMY', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '血清', subCategory: '生化', aliases: ['淀粉酶', '血淀粉酶'] },

  // 内分泌
  { id: 'lab_131', name: '甲状腺功能五项（TSH/FT3/FT4/TT3/TT4）', code: 'Thyroid-5', category: '检验科', type: 'lab', price: 180.0, unit: '项', specimen: '血清', subCategory: '内分泌', aliases: ['甲功五项', '甲状腺功能五项'] },
  { id: 'lab_132', name: '晨起皮质醇', code: 'Cortisol-AM', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清（空腹8:00-10:00采血）', subCategory: '内分泌' },
  { id: 'lab_133', name: '促肾上腺皮质激素（ACTH）', code: 'ACTH', category: '检验科', type: 'lab', price: 280.0, unit: '项', specimen: '血浆（EDTA抗凝，冰浴送检）', subCategory: '内分泌' },

  // 遗传
  { id: 'lab_134', name: '染色体核型分析', code: 'Karyotype', category: '检验科', type: 'lab', price: 680.0, unit: '项', specimen: '外周血（肝素抗凝）', subCategory: '遗传' },
  { id: 'lab_135', name: 'Y染色体微缺失检测', code: 'Y-Microdeletion', category: '检验科', type: 'lab', price: 1200.0, unit: '项', specimen: '外周血（EDTA抗凝）', subCategory: '遗传', aliases: ['Y染色体微缺失', 'Y微缺失', 'AZF微缺失'] },

  // 微量元素与维生素
  { id: 'lab_136', name: '血清锌（Zn）', code: 'SerumZn', category: '检验科', type: 'lab', price: 35.0, unit: '项', specimen: '血清', subCategory: '微量元素', aliases: ['血清锌', '锌', '锌测定'] },
  { id: 'lab_137', name: '25-羟维生素D（25-OH-VD）', code: 'VitaminD', category: '检验科', type: 'lab', price: 120.0, unit: '项', specimen: '血清', subCategory: '维生素' },

  // 内分泌补充
  { id: 'lab_138', name: '皮质醇节律（8:00/16:00/0:00）', code: 'Cortisol-Rhythm', category: '检验科', type: 'lab', price: 120.0, unit: '项', specimen: '血清（三个时间点采血）', subCategory: '内分泌' },
  { id: 'lab_139', name: '生长激素（GH）', code: 'GH', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '血清', subCategory: '内分泌' },
  { id: 'lab_140', name: '空腹胰岛素+C肽', code: 'INS-CP', category: '检验科', type: 'lab', price: 90.0, unit: '项', specimen: '血清（空腹）', subCategory: '内分泌' },

  // 心血管补充
  { id: 'lab_141', name: 'B型利钠肽（BNP）', code: 'BNP', category: '检验科', type: 'lab', price: 180.0, unit: '项', specimen: '血浆', subCategory: '心肌酶谱' },
  { id: 'lab_142', name: '肌酸激酶同工酶质量（CK-MBmass）', code: 'CK-MBmass', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '血清', subCategory: '心肌酶谱' },

  // 肿瘤标志物
  { id: 'lab_143', name: '肿瘤标志物组合（CEA/AFP/CA125/CA199/PSA）', code: 'Tumor-Panel', category: '检验科', type: 'lab', price: 300.0, unit: '项', specimen: '血清', subCategory: '肿瘤标志物' },
  { id: 'lab_144', name: '糖类抗原153（CA153）', code: 'CA153', category: '检验科', type: 'lab', price: 80.0, unit: '项', specimen: '血清', subCategory: '肿瘤标志物' },
  { id: 'lab_145', name: '糖类抗原724（CA724）', code: 'CA724', category: '检验科', type: 'lab', price: 100.0, unit: '项', specimen: '血清', subCategory: '肿瘤标志物' },

  // 传染病筛查补充
  { id: 'lab_146', name: '感染八项（乙肝五项+抗HCV+抗HIV+梅毒）', code: 'Infection-8', category: '检验科', type: 'lab', price: 180.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },
  { id: 'lab_147', name: '乙肝五项（HBsAg/抗HBs/HBeAg/抗HBe/抗HBc）', code: 'HBV-5', category: '检验科', type: 'lab', price: 75.0, unit: '项', specimen: '血清', subCategory: '传染病筛查' },

  // 血型
  { id: 'lab_148', name: 'ABO血型鉴定', code: 'ABO', category: '检验科', type: 'lab', price: 20.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血型' },
  { id: 'lab_149', name: 'Rh血型鉴定', code: 'Rh', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血型' },

  // 组合项目补充
  { id: 'lab_150', name: '血常规+CRP', code: 'CBC-CRP', category: '检验科', type: 'lab', price: 45.0, unit: '项', specimen: '全血（EDTA抗凝）', subCategory: '血常规' },
  { id: 'lab_151', name: '尿常规+尿沉渣', code: 'UA-Sediment', category: '检验科', type: 'lab', price: 30.0, unit: '项', specimen: '尿液', subCategory: '尿常规' },
  { id: 'lab_152', name: '尿微量白蛋白/肌酐比值（ACR）', code: 'ACR', category: '检验科', type: 'lab', price: 50.0, unit: '项', specimen: '随机尿', subCategory: '尿常规' },
  { id: 'lab_153', name: '纤维蛋白（原）降解产物（FDP）', code: 'FDP', category: '检验科', type: 'lab', price: 40.0, unit: '项', specimen: '血浆', subCategory: '凝血功能' },

  // 男科/体液检验
  { id: 'lab_154', name: '精液常规', code: 'Semen-Routine', category: '检验科', type: 'lab', price: 60.0, unit: '项', specimen: '精液（手淫法留取）', subCategory: '体液' },
  { id: 'lab_155', name: '精液分析（含形态学）', code: 'Semen-Analysis', category: '检验科', type: 'lab', price: 150.0, unit: '项', specimen: '精液', subCategory: '体液' },
  { id: 'lab_156', name: '前列腺液常规', code: 'EPS-Routine', category: '检验科', type: 'lab', price: 25.0, unit: '项', specimen: '前列腺液（按摩法留取）', subCategory: '体液' },
  { id: 'lab_157', name: '尿流率测定', code: 'Uroflowmetry', category: '检验科', type: 'lab', price: 40.0, unit: '次', specimen: '尿液', subCategory: '体液' },
];

// —— 放射科（PACS/RIS）——
const RAD_ITEMS: ExamItem[] = [
  // X线
  { id: 'rad_001', name: '胸部正位片（DR）', code: 'CXR-PA', category: '放射科', type: 'imaging', price: 70.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_002', name: '胸部侧位片', code: 'CXR-LAT', category: '放射科', type: 'imaging', price: 50.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_003', name: '腹部平片（KUB）', code: 'KUB', category: '放射科', type: 'imaging', price: 50.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_004', name: '颈椎正侧位片', code: 'C-SPINE', category: '放射科', type: 'imaging', price: 80.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_005', name: '腰椎正侧位片', code: 'L-SPINE', category: '放射科', type: 'imaging', price: 80.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_006', name: '骨盆正位片', code: 'PELVIS', category: '放射科', type: 'imaging', price: 70.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_007', name: '肩关节正位片', code: 'SHOULDER', category: '放射科', type: 'imaging', price: 50.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_008', name: '肘关节正侧位片', code: 'ELBOW', category: '放射科', type: 'imaging', price: 60.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_009', name: '腕关节正位片', code: 'WRIST', category: '放射科', type: 'imaging', price: 50.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_010', name: '髋关节正位片', code: 'HIP', category: '放射科', type: 'imaging', price: 60.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_011', name: '膝关节正侧位片', code: 'KNEE', category: '放射科', type: 'imaging', price: 70.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_012', name: '踝关节正侧位片', code: 'ANKLE', category: '放射科', type: 'imaging', price: 60.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_013', name: '头颅正侧位片', code: 'SKULL', category: '放射科', type: 'imaging', price: 60.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_014', name: '鼻窦片（瓦氏位）', code: 'SINUS', category: '放射科', type: 'imaging', price: 50.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_015', name: '胸部透视', code: 'CHEST-FLUORO', category: '放射科', type: 'imaging', price: 20.0, unit: '次', subCategory: 'X线' },

  // CT
  { id: 'rad_016', name: '头颅CT平扫', code: 'HEAD-CT', category: '放射科', type: 'imaging', price: 280.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_017', name: '胸部CT平扫', code: 'CHEST-CT', category: '放射科', type: 'imaging', price: 320.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_018', name: '腹部CT平扫', code: 'ABD-CT', category: '放射科', type: 'imaging', price: 350.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_019', name: '盆腔CT平扫', code: 'PELVIS-CT', category: '放射科', type: 'imaging', price: 320.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_020', name: '颈椎CT平扫', code: 'C-SPINE-CT', category: '放射科', type: 'imaging', price: 300.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_021', name: '腰椎CT平扫', code: 'L-SPINE-CT', category: '放射科', type: 'imaging', price: 300.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_022', name: '肩关节CT', code: 'SHOULDER-CT', category: '放射科', type: 'imaging', price: 280.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_023', name: '膝关节CT', code: 'KNEE-CT', category: '放射科', type: 'imaging', price: 280.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_024', name: '冠状动脉CTA', code: 'CCTA', category: '放射科', type: 'imaging', price: 1200.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_025', name: '肺动脉CTA', code: 'CTPA', category: '放射科', type: 'imaging', price: 1000.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_026', name: '主动脉CTA', code: 'AORTA-CTA', category: '放射科', type: 'imaging', price: 1500.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_027', name: '胸部CT增强', code: 'CHEST-CECT', category: '放射科', type: 'imaging', price: 520.0, unit: '部位', subCategory: 'CT' },
  { id: 'rad_028', name: '腹部CT增强', code: 'ABD-CECT', category: '放射科', type: 'imaging', price: 550.0, unit: '部位', subCategory: 'CT' },

  // MRI
  { id: 'rad_029', name: '头颅MRI平扫', code: 'HEAD-MRI', category: '放射科', type: 'imaging', price: 680.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_030', name: '垂体MRI', code: 'PITUITARY-MRI', category: '放射科', type: 'imaging', price: 750.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_031', name: '颈椎MRI平扫', code: 'C-SPINE-MRI', category: '放射科', type: 'imaging', price: 700.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_032', name: '胸椎MRI平扫', code: 'T-SPINE-MRI', category: '放射科', type: 'imaging', price: 700.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_033', name: '腰椎MRI平扫', code: 'L-SPINE-MRI', category: '放射科', type: 'imaging', price: 700.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_034', name: '肩关节MRI', code: 'SHOULDER-MRI', category: '放射科', type: 'imaging', price: 680.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_035', name: '膝关节MRI', code: 'KNEE-MRI', category: '放射科', type: 'imaging', price: 680.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_036', name: '髋关节MRI', code: 'HIP-MRI', category: '放射科', type: 'imaging', price: 680.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_037', name: '腹部MRI平扫', code: 'ABD-MRI', category: '放射科', type: 'imaging', price: 800.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_038', name: '盆腔MRI平扫', code: 'PELVIS-MRI', category: '放射科', type: 'imaging', price: 750.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_039', name: '磁共振胰胆管成像（MRCP）', code: 'MRCP', category: '放射科', type: 'imaging', price: 900.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_040', name: '脑血管成像（MRA）', code: 'MRA', category: '放射科', type: 'imaging', price: 850.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_041', name: '头颅MRI增强', code: 'HEAD-CEMRI', category: '放射科', type: 'imaging', price: 980.0, unit: '部位', subCategory: 'MRI' },
  { id: 'rad_042', name: '前列腺MRI（动态增强）', code: 'PROSTATE-MRI', category: '放射科', type: 'imaging', price: 1200.0, unit: '部位', subCategory: 'MRI' },

  // 乳腺钼靶
  { id: 'rad_043', name: '乳腺钼靶（双侧）', code: 'Mammography', category: '放射科', type: 'imaging', price: 200.0, unit: '部位', subCategory: '乳腺钼靶' },

  // 补充DR组合
  { id: 'rad_044', name: '胸部DR（正侧位）', code: 'CXR-PA-LAT', category: '放射科', type: 'imaging', price: 110.0, unit: '部位', subCategory: 'X线' },
  { id: 'rad_045', name: '全脊柱DR（正侧位）', code: 'Full-Spine-DR', category: '放射科', type: 'imaging', price: 180.0, unit: '部位', subCategory: 'X线' },
];

// —— 超声科 ——
const US_ITEMS: ExamItem[] = [
  // 腹部B超
  { id: 'us_001', name: '腹部B超（肝、胆、胰、脾、双肾）', code: 'ABD-US', category: '超声科', type: 'imaging', price: 120.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_002', name: '肝脏B超', code: 'LIVER-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_003', name: '胆囊B超', code: 'GB-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_004', name: '胰腺B超', code: 'PANCREAS-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_005', name: '脾脏B超', code: 'SPLEEN-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_006', name: '双肾B超', code: 'KIDNEY-US', category: '超声科', type: 'imaging', price: 60.0, unit: '部位', subCategory: '腹部B超' },
  { id: 'us_036', name: '肝胆胰脾彩超', code: 'HPBS-US', category: '超声科', type: 'imaging', price: 160.0, unit: '次', subCategory: '腹部超声', aliases: ['肝胆胰脾', '腹部彩超', '腹部彩色多普勒超声'] },

  // 泌尿系超声
  { id: 'us_007', name: '泌尿系超声（双肾、输尿管、膀胱）', code: 'URINARY-US', category: '超声科', type: 'imaging', price: 100.0, unit: '部位', subCategory: '泌尿系超声' },
  { id: 'us_008', name: '输尿管超声', code: 'URETER-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '泌尿系超声' },
  { id: 'us_009', name: '膀胱超声', code: 'BLADDER-US', category: '超声科', type: 'imaging', price: 50.0, unit: '部位', subCategory: '泌尿系超声' },
  { id: 'us_010', name: '前列腺超声（经腹）', code: 'PROSTATE-US', category: '超声科', type: 'imaging', price: 80.0, unit: '部位', subCategory: '泌尿系超声' },

  // 心血管超声
  { id: 'us_011', name: '心脏彩超', code: 'ECHO', category: '超声科', type: 'imaging', price: 280.0, unit: '次', subCategory: '心血管超声' },
  { id: 'us_012', name: '颈动脉彩超', code: 'CAROTID-US', category: '超声科', type: 'imaging', price: 150.0, unit: '次', subCategory: '心血管超声' },
  { id: 'us_013', name: '椎动脉彩超', code: 'VERTEBRAL-US', category: '超声科', type: 'imaging', price: 120.0, unit: '次', subCategory: '心血管超声' },
  { id: 'us_014', name: '下肢血管彩超', code: 'LEG-VASC-US', category: '超声科', type: 'imaging', price: 200.0, unit: '次', subCategory: '心血管超声' },
  { id: 'us_015', name: '上肢血管彩超', code: 'ARM-VASC-US', category: '超声科', type: 'imaging', price: 180.0, unit: '次', subCategory: '心血管超声' },
  { id: 'us_016', name: '腹部大血管彩超', code: 'ABD-VASC-US', category: '超声科', type: 'imaging', price: 220.0, unit: '次', subCategory: '心血管超声' },

  // 妇产科超声
  { id: 'us_017', name: '子宫附件超声', code: 'UTERUS-US', category: '超声科', type: 'imaging', price: 100.0, unit: '次', subCategory: '妇产科超声' },
  { id: 'us_018', name: '产科常规超声（早孕）', code: 'OB-EARLY-US', category: '超声科', type: 'imaging', price: 120.0, unit: '次', subCategory: '妇产科超声' },
  { id: 'us_019', name: '产科常规超声（中晚孕）', code: 'OB-US', category: '超声科', type: 'imaging', price: 150.0, unit: '次', subCategory: '妇产科超声' },
  { id: 'us_020', name: 'NT检查', code: 'NT', category: '超声科', type: 'imaging', price: 200.0, unit: '次', subCategory: '妇产科超声' },
  { id: 'us_021', name: '四维彩超（系统大排畸）', code: '4D-US', category: '超声科', type: 'imaging', price: 450.0, unit: '次', subCategory: '妇产科超声' },
  { id: 'us_022', name: '经阴道超声', code: 'TVS-US', category: '超声科', type: 'imaging', price: 150.0, unit: '次', subCategory: '妇产科超声' },

  // 浅表器官
  { id: 'us_023', name: '甲状腺彩超', code: 'THYROID-US', category: '超声科', type: 'imaging', price: 120.0, unit: '部位', subCategory: '浅表器官' },
  { id: 'us_024', name: '乳腺彩超', code: 'BREAST-US', category: '超声科', type: 'imaging', price: 150.0, unit: '部位', subCategory: '浅表器官' },
  { id: 'us_025', name: '睾丸附睾彩超', code: 'TESTIS-US', category: '超声科', type: 'imaging', price: 120.0, unit: '部位', subCategory: '浅表器官' },
  { id: 'us_026', name: '淋巴结彩超', code: 'LYMPH-US', category: '超声科', type: 'imaging', price: 100.0, unit: '部位', subCategory: '浅表器官' },
  { id: 'us_027', name: '眼部超声', code: 'EYE-US', category: '超声科', type: 'imaging', price: 80.0, unit: '部位', subCategory: '浅表器官' },
  { id: 'us_028', name: '腮腺超声', code: 'PAROTID-US', category: '超声科', type: 'imaging', price: 80.0, unit: '部位', subCategory: '浅表器官' },

  // 其他
  { id: 'us_029', name: '胸腔积液超声定位', code: 'PLEURAL-US', category: '超声科', type: 'imaging', price: 60.0, unit: '次', subCategory: '其他' },
  { id: 'us_030', name: '腹腔积液超声定位', code: 'ASCITES-US', category: '超声科', type: 'imaging', price: 60.0, unit: '次', subCategory: '其他' },
  { id: 'us_031', name: '超声引导下穿刺', code: 'US-BIOPSY', category: '超声科', type: 'imaging', price: 300.0, unit: '次', subCategory: '其他' },

  // 泌尿生殖超声
  { id: 'us_032', name: '睾丸附睾精索静脉彩超', code: 'TesticularUS', category: '超声科', type: 'imaging', price: 180.0, unit: '部位', subCategory: '泌尿生殖' },
  { id: 'us_033', name: '阴茎血流多普勒超声', code: 'PenileDoppler', category: '超声科', type: 'imaging', price: 260.0, unit: '部位', subCategory: '泌尿生殖' },
  { id: 'us_034', name: '经直肠前列腺彩超', code: 'TRUS', category: '超声科', type: 'imaging', price: 200.0, unit: '部位', subCategory: '泌尿生殖' },
  { id: 'us_035', name: '阴囊彩超', code: 'Scrotum-US', category: '超声科', type: 'imaging', price: 120.0, unit: '部位', subCategory: '泌尿生殖' },
];

// —— 功能科 ——
const FUNCTION_ITEMS: ExamItem[] = [
  // 心电图
  { id: 'func_001', name: '常规心电图（12导联）', code: 'ECG-12', category: '功能科', type: 'imaging', price: 30.0, unit: '次', subCategory: '心电图' },
  { id: 'func_002', name: '动态心电图（Holter）', code: 'HOLTER', category: '功能科', type: 'imaging', price: 200.0, unit: '次', subCategory: '心电图' },
  { id: 'func_003', name: '运动平板试验', code: 'TMT', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '心电图' },
  { id: 'func_004', name: '食道调搏', code: 'TEAP', category: '功能科', type: 'imaging', price: 180.0, unit: '次', subCategory: '心电图' },
  { id: 'func_005', name: '心得安试验', code: 'PROPRANOLOL', category: '功能科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心电图' },

  // 脑电
  { id: 'func_006', name: '常规脑电图', code: 'EEG', category: '功能科', type: 'imaging', price: 80.0, unit: '次', subCategory: '脑电' },
  { id: 'func_007', name: '动态脑电图', code: 'AEEG', category: '功能科', type: 'imaging', price: 300.0, unit: '次', subCategory: '脑电' },
  { id: 'func_008', name: '脑电地形图', code: 'BEAM', category: '功能科', type: 'imaging', price: 120.0, unit: '次', subCategory: '脑电' },
  { id: 'func_009', name: '诱发电位（VEP/BAEP/SEP）', code: 'EP', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '脑电' },
  { id: 'func_010', name: '视频脑电图', code: 'VEEG', category: '功能科', type: 'imaging', price: 500.0, unit: '次', subCategory: '脑电' },

  // 肺功能
  { id: 'func_011', name: '肺功能检测（通气+弥散）', code: 'PFT', category: '功能科', type: 'imaging', price: 120.0, unit: '次', subCategory: '肺功能' },
  { id: 'func_012', name: '支气管舒张试验', code: 'BDT', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '肺功能' },
  { id: 'func_013', name: '支气管激发试验', code: 'BPT', category: '功能科', type: 'imaging', price: 200.0, unit: '次', subCategory: '肺功能' },
  { id: 'func_014', name: '呼出气一氧化氮（FeNO）', code: 'FeNO', category: '功能科', type: 'imaging', price: 180.0, unit: '次', subCategory: '肺功能' },

  // 肌电图
  { id: 'func_015', name: '肌电图（EMG）', code: 'EMG', category: '功能科', type: 'imaging', price: 200.0, unit: '次', subCategory: '肌电图' },
  { id: 'func_016', name: '神经传导速度（NCV）', code: 'NCV', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '肌电图' },
  { id: 'func_017', name: '重复神经刺激（RNS）', code: 'RNS', category: '功能科', type: 'imaging', price: 100.0, unit: '次', subCategory: '肌电图' },
  { id: 'func_018', name: 'F波/H反射', code: 'F-WAVE', category: '功能科', type: 'imaging', price: 100.0, unit: '次', subCategory: '肌电图' },

  // 其他
  { id: 'func_019', name: '经颅多普勒（TCD）', code: 'TCD', category: '功能科', type: 'imaging', price: 120.0, unit: '次', subCategory: '其他' },
  { id: 'func_020', name: '眼震电图（ENG）', code: 'ENG', category: '功能科', type: 'imaging', price: 180.0, unit: '次', subCategory: '其他' },
  { id: 'func_021', name: '动态血压监测（ABPM）', code: 'ABPM', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '其他' },
  { id: 'func_022', name: '肺通气功能', code: 'PFT-VENT', category: '功能科', type: 'imaging', price: 80.0, unit: '次', subCategory: '肺功能' },
  { id: 'func_023', name: '动脉硬化检测', code: 'ASI', category: '功能科', type: 'imaging', price: 100.0, unit: '次', subCategory: '其他' },
  { id: 'func_024', name: '骨密度检测', code: 'BMD', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '其他' },
  { id: 'func_025', name: '听性脑干反应（ABR）', code: 'ABR', category: '功能科', type: 'imaging', price: 150.0, unit: '次', subCategory: '脑电' },

  // 男科功能检查
  { id: 'func_026', name: '夜间阴茎勃起监测（NPT）', code: 'NPT', category: '功能科', type: 'imaging', price: 500.0, unit: '次', subCategory: '男科' },
  { id: 'func_027', name: 'RigiScan阴茎硬度监测', code: 'RigiScan', category: '功能科', type: 'imaging', price: 600.0, unit: '次', subCategory: '男科' },

  // 眼科/耳鼻喉功能检查
  { id: 'func_028', name: '纯音测听', code: 'PTA', category: '功能科', type: 'imaging', price: 60.0, unit: '次', subCategory: '听力学' },
  { id: 'func_029', name: '视野检查', code: 'Perimetry', category: '功能科', type: 'imaging', price: 80.0, unit: '次', subCategory: '眼科' },
  { id: 'func_030', name: '眼压检查（非接触式）', code: 'NCT', category: '功能科', type: 'imaging', price: 30.0, unit: '次', subCategory: '眼科' },
];

// —— 心理测评科 ——
const PSYCH_ITEMS: ExamItem[] = [
  { id: 'psy_001', name: 'SCL-90症状自评量表', code: 'SCL-90', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_002', name: 'SDS抑郁自评量表', code: 'SDS', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_003', name: 'SAS焦虑自评量表', code: 'SAS', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_004', name: 'BRMS倍克拉范森躁狂量表', code: 'BRMS', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_005', name: 'SAPS阳性症状量表', code: 'SAPS', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_006', name: 'SANS阴性症状量表', code: 'SANS', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_007', name: 'HRSD汉密尔顿抑郁量表', code: 'HRSD', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_008', name: 'HAMA汉密尔顿焦虑量表', code: 'HAMA', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_009', name: 'PHQ-9抑郁筛查量表', code: 'PHQ-9', category: '心理测评科', type: 'imaging', price: 30.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_010', name: 'GAD-7广泛性焦虑量表', code: 'GAD-7', category: '心理测评科', type: 'imaging', price: 30.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_011', name: 'EPDS爱丁堡产后抑郁量表', code: 'EPDS', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_012', name: 'HCL-32轻躁狂自评量表', code: 'HCL-32', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_013', name: 'MDQ心境障碍问卷', code: 'MDQ', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_014', name: 'SSI自杀意念量表', code: 'SSI', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_015', name: 'PCL-5创伤后应激障碍量表', code: 'PCL-5', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_016', name: 'MSSMHS大学生心理健康量表', code: 'MSSMHS', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_017', name: 'EPQ艾森克人格问卷', code: 'EPQ', category: '心理测评科', type: 'imaging', price: 80.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_018', name: 'IQ智力测验（韦氏/瑞文）', code: 'IQ', category: '心理测评科', type: 'imaging', price: 200.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_019', name: '金赛性学调查', code: 'KINSEY', category: '心理测评科', type: 'imaging', price: 100.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_020', name: 'ADL日常生活能力量表', code: 'ADL', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_021', name: 'TESS治疗副反应量表', code: 'TESS', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_022', name: 'BPRS简明精神病量表', code: 'BPRS', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_023', name: 'PANSS阳性阴性症状量表', code: 'PANSS', category: '心理测评科', type: 'imaging', price: 80.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_024', name: 'YMRS杨氏躁狂量表', code: 'YMRS', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_025', name: 'CGI临床总体印象量表', code: 'CGI', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_026', name: 'PSQI匹兹堡睡眠质量指数', code: 'PSQI', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_027', name: 'IES-R事件影响量表', code: 'IES-R', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_028', name: 'UCLA孤独量表', code: 'UCLA', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_029', name: 'Rosenberg自尊量表', code: 'RSES', category: '心理测评科', type: 'imaging', price: 30.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_030', name: 'DERS情绪调节困难量表', code: 'DERS', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_031', name: 'BAI贝克焦虑量表', code: 'BAI', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_032', name: 'BDI贝克抑郁量表', code: 'BDI', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_033', name: 'STAI状态特质焦虑问卷', code: 'STAI', category: '心理测评科', type: 'imaging', price: 50.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_034', name: 'CTQI童年创伤问卷', code: 'CTQI', category: '心理测评科', type: 'imaging', price: 60.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_035', name: 'Rorschach墨迹测验', code: 'RORSCHACH', category: '心理测评科', type: 'imaging', price: 300.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_036', name: 'MMPI明尼苏达多相人格测验', code: 'MMPI', category: '心理测评科', type: 'imaging', price: 200.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_037', name: 'MBTI性格类型测试', code: 'MBTI', category: '心理测评科', type: 'imaging', price: 80.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_038', name: '大五人格测验（NEO-PI）', code: 'BIG5', category: '心理测评科', type: 'imaging', price: 100.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_039', name: 'LEL生活事件量表', code: 'LEL', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_040', name: 'SSRS社会支持评定量表', code: 'SSRS', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_041', name: 'CSAI考试焦虑量表', code: 'CSAI', category: '心理测评科', type: 'imaging', price: 40.0, unit: '次', subCategory: '心理测评' },
  { id: 'psy_042', name: 'LSR生活满意度量表', code: 'LSR', category: '心理测评科', type: 'imaging', price: 30.0, unit: '次', subCategory: '心理测评' },
];

// —— 内镜中心 ——
const ENDO_ITEMS: ExamItem[] = [
  { id: 'endo_001', name: '胃镜检查（普通）', code: 'Gastroscopy', category: '内镜中心', type: 'imaging', price: 280.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_002', name: '无痛胃镜检查', code: 'Painless-Gastro', category: '内镜中心', type: 'imaging', price: 680.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_003', name: '结肠镜检查（普通）', code: 'Colonoscopy', category: '内镜中心', type: 'imaging', price: 350.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_004', name: '无痛结肠镜检查', code: 'Painless-Colono', category: '内镜中心', type: 'imaging', price: 750.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_005', name: '十二指肠镜（ERCP）', code: 'ERCP', category: '内镜中心', type: 'imaging', price: 1500.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_006', name: '支气管镜检查', code: 'Bronchoscopy', category: '内镜中心', type: 'imaging', price: 500.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_007', name: '喉镜检查', code: 'Laryngoscopy', category: '内镜中心', type: 'imaging', price: 150.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_008', name: '膀胱镜检查', code: 'Cystoscopy', category: '内镜中心', type: 'imaging', price: 400.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_009', name: '关节镜检查', code: 'Arthroscopy', category: '内镜中心', type: 'imaging', price: 800.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_010', name: '胃镜下息肉切除术', code: 'EMR', category: '内镜中心', type: 'imaging', price: 1200.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_011', name: '内镜下粘膜剥离术（ESD）', code: 'ESD', category: '内镜中心', type: 'imaging', price: 5000.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_012', name: '食管胃底静脉曲张套扎', code: 'EVL', category: '内镜中心', type: 'imaging', price: 2500.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_013', name: '鼻内镜检查', code: 'Nasal-Endo', category: '内镜中心', type: 'imaging', price: 120.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_014', name: '胆道镜检查', code: 'Choledochoscopy', category: '内镜中心', type: 'imaging', price: 600.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_015', name: '宫腔镜检查', code: 'Hysteroscopy', category: '内镜中心', type: 'imaging', price: 450.0, unit: '次', subCategory: '内镜' },
  { id: 'endo_016', name: '无痛胃肠镜联合检查', code: 'Painless-GI', category: '内镜中心', type: 'imaging', price: 1380.0, unit: '次', subCategory: '消化道内镜' },
  { id: 'endo_017', name: '输尿管镜检查', code: 'Ureteroscopy', category: '内镜中心', type: 'imaging', price: 600.0, unit: '次', subCategory: '内镜' },
];

// —— 病理科 ——
const PATH_ITEMS: ExamItem[] = [
  { id: 'path_001', name: '常规石蜡切片病理诊断', code: 'H&E', category: '病理科', type: 'imaging', price: 150.0, unit: '例', subCategory: '病理' },
  { id: 'path_002', name: '快速冰冻切片诊断', code: 'Frozen', category: '病理科', type: 'imaging', price: 300.0, unit: '例', subCategory: '病理' },
  { id: 'path_003', name: '细胞学检查（TCT）', code: 'TCT', category: '病理科', type: 'imaging', price: 180.0, unit: '例', subCategory: '病理' },
  { id: 'path_004', name: '细针穿刺细胞学', code: 'FNA', category: '病理科', type: 'imaging', price: 200.0, unit: '例', subCategory: '病理' },
  { id: 'path_005', name: '免疫组化染色（每项）', code: 'IHC', category: '病理科', type: 'imaging', price: 120.0, unit: '项', subCategory: '病理' },
  { id: 'path_006', name: '特殊染色', code: 'Special-Stain', category: '病理科', type: 'imaging', price: 50.0, unit: '项', subCategory: '病理' },
  { id: 'path_007', name: 'HPV-DNA检测', code: 'HPV', category: '病理科', type: 'imaging', price: 280.0, unit: '例', subCategory: '病理' },
  { id: 'path_008', name: '基因检测（FISH）', code: 'FISH', category: '病理科', type: 'imaging', price: 1500.0, unit: '项', subCategory: '病理' },
  { id: 'path_009', name: '分子病理检测', code: 'Molecular', category: '病理科', type: 'imaging', price: 2000.0, unit: '项', subCategory: '病理' },
  { id: 'path_010', name: '尸体解剖病理检查', code: 'Autopsy', category: '病理科', type: 'imaging', price: 5000.0, unit: '例', subCategory: '病理' },
  { id: 'path_011', name: '骨髓涂片检查', code: 'BM-Smear', category: '病理科', type: 'imaging', price: 200.0, unit: '例', subCategory: '病理' },
  { id: 'path_012', name: '病理会诊', code: 'Path-Consult', category: '病理科', type: 'imaging', price: 300.0, unit: '例', subCategory: '病理' },
];

// —— 核医学科 ——
const NUCMED_ITEMS: ExamItem[] = [
  { id: 'nuc_001', name: '全身骨扫描（ECT）', code: 'Bone-Scan', category: '核医学科', type: 'imaging', price: 800.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_002', name: '甲状腺显像', code: 'Thyroid-Scan', category: '核医学科', type: 'imaging', price: 350.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_003', name: '肾动态显像（GFR测定）', code: 'Renogram', category: '核医学科', type: 'imaging', price: 600.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_004', name: '心肌灌注显像', code: 'Myocardial-Perf', category: '核医学科', type: 'imaging', price: 2500.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_005', name: 'PET-CT全身显像', code: 'PET-CT', category: '核医学科', type: 'imaging', price: 7500.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_006', name: '肺灌注显像', code: 'Lung-Perf', category: '核医学科', type: 'imaging', price: 800.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_007', name: '肝胆显像', code: 'Hepatobiliary', category: '核医学科', type: 'imaging', price: 700.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_008', name: '消化道出血显像', code: 'GI-Bleeding', category: '核医学科', type: 'imaging', price: 900.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_009', name: '脑血流灌注显像', code: 'Brain-Perf', category: '核医学科', type: 'imaging', price: 1200.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_010', name: '甲状腺吸碘率测定', code: 'RAIU', category: '核医学科', type: 'imaging', price: 300.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_011', name: '甲状旁腺显像', code: 'Parathyroid-Scan', category: '核医学科', type: 'imaging', price: 800.0, unit: '次', subCategory: '核医学' },
  { id: 'nuc_012', name: 'SPECT-CT断层融合显像', code: 'SPECT-CT', category: '核医学科', type: 'imaging', price: 1500.0, unit: '次', subCategory: '核医学' },
];

// 汇总全部检查项目
export const EXAM_ITEM_SEEDS: ExamItem[] = [
  ...LAB_ITEMS,
  ...RAD_ITEMS,
  ...US_ITEMS,
  ...FUNCTION_ITEMS,
  ...PSYCH_ITEMS,
  ...ENDO_ITEMS,
  ...PATH_ITEMS,
  ...NUCMED_ITEMS,
];

export const EXAM_CATEGORIES = [
  '检验科',
  '放射科',
  '超声科',
  '功能科',
  '心理测评科',
  '内镜中心',
  '病理科',
  '核医学科',
] as const;
