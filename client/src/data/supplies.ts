/**
 * 医用耗材字典
 * 按分类分组，涵盖临床常用耗材
 */

export interface MedicalSupplyItem {
  id: string;
  name: string;           // 耗材名称
  spec: string;           // 规格
  unit: string;           // 单位（个/包/盒/支/条）
  manufacturer: string;   // 生产厂家
  price: number;          // 单价（元）
  stock: number;          // 库存
  category: string;       // 分类
}

export const SUPPLY_CATEGORIES = [
  '注射穿刺类',
  '输液类',
  '消毒类',
  '敷料类',
  '检查检验类',
  '麻醉类',
  '医用材料类',
  '护理类',
  '口腔类',
  '其他常用',
] as const;

export type SupplyCategory = (typeof SUPPLY_CATEGORIES)[number];

export const SUPPLY_LIST: MedicalSupplyItem[] = [
  // ========== 1. 注射穿刺类 ==========
  { id: 'supply_inject_001', name: '一次性使用无菌注射器', spec: '1ml', unit: '支', manufacturer: '山东威高', price: 0.45, stock: 5000, category: '注射穿刺类' },
  { id: 'supply_inject_002', name: '一次性使用无菌注射器', spec: '2ml', unit: '支', manufacturer: '山东威高', price: 0.5, stock: 8000, category: '注射穿刺类' },
  { id: 'supply_inject_003', name: '一次性使用无菌注射器', spec: '5ml', unit: '支', manufacturer: '山东威高', price: 0.55, stock: 10000, category: '注射穿刺类' },
  { id: 'supply_inject_004', name: '一次性使用无菌注射器', spec: '10ml', unit: '支', manufacturer: '江西洪达', price: 0.65, stock: 6000, category: '注射穿刺类' },
  { id: 'supply_inject_005', name: '一次性使用无菌注射器', spec: '20ml', unit: '支', manufacturer: '江西洪达', price: 0.85, stock: 3000, category: '注射穿刺类' },
  { id: 'supply_inject_006', name: '一次性使用无菌注射器', spec: '50ml', unit: '支', manufacturer: '江西洪达', price: 1.5, stock: 1500, category: '注射穿刺类' },
  { id: 'supply_inject_007', name: '一次性使用静脉输液针', spec: '0.55mm', unit: '支', manufacturer: '康德莱', price: 0.25, stock: 10000, category: '注射穿刺类' },
  { id: 'supply_inject_008', name: '一次性使用静脉输液针', spec: '0.7mm', unit: '支', manufacturer: '康德莱', price: 0.28, stock: 8000, category: '注射穿刺类' },
  { id: 'supply_inject_009', name: '一次性使用静脉留置针', spec: '24G×19mm', unit: '支', manufacturer: '碧迪BD', price: 18.5, stock: 2000, category: '注射穿刺类' },
  { id: 'supply_inject_010', name: '一次性使用静脉留置针', spec: '22G×25mm', unit: '支', manufacturer: '碧迪BD', price: 19.8, stock: 2500, category: '注射穿刺类' },
  { id: 'supply_inject_011', name: '一次性使用静脉留置针', spec: '20G×32mm', unit: '支', manufacturer: '山东威高', price: 15.0, stock: 1500, category: '注射穿刺类' },
  { id: 'supply_inject_012', name: '一次性使用采血针', spec: '0.7mm', unit: '支', manufacturer: '江西洪达', price: 0.3, stock: 15000, category: '注射穿刺类' },
  { id: 'supply_inject_013', name: '一次性使用胰岛素注射笔用针', spec: '31G×5mm', unit: '支', manufacturer: '碧迪BD', price: 2.5, stock: 3000, category: '注射穿刺类' },
  { id: 'supply_inject_014', name: '一次性使用胰岛素注射笔用针', spec: '32G×4mm', unit: '支', manufacturer: '诺和诺德', price: 3.0, stock: 2000, category: '注射穿刺类' },
  { id: 'supply_inject_015', name: '一次性使用无菌注射针', spec: '0.45×16mm', unit: '支', manufacturer: '康德莱', price: 0.15, stock: 20000, category: '注射穿刺类' },
  { id: 'supply_inject_016', name: '一次性使用无菌注射针', spec: '0.7×32mm', unit: '支', manufacturer: '康德莱', price: 0.18, stock: 15000, category: '注射穿刺类' },
  { id: 'supply_inject_017', name: '一次性使用无菌注射针', spec: '1.2×38mm', unit: '支', manufacturer: '山东威高', price: 0.25, stock: 5000, category: '注射穿刺类' },

  // ========== 2. 输液类 ==========
  { id: 'supply_infusion_001', name: '一次性使用输液器', spec: '0.7mm 带针', unit: '套', manufacturer: '山东威高', price: 2.8, stock: 5000, category: '输液类' },
  { id: 'supply_infusion_002', name: '一次性使用输液器', spec: '0.55mm 带针', unit: '套', manufacturer: '山东威高', price: 2.6, stock: 3000, category: '输液类' },
  { id: 'supply_infusion_003', name: '一次性使用精密过滤输液器', spec: '0.2μm', unit: '套', manufacturer: '江西洪达', price: 25.0, stock: 800, category: '输液类' },
  { id: 'supply_infusion_004', name: '一次性使用避光输液器', spec: '0.7mm', unit: '套', manufacturer: '康德莱', price: 12.0, stock: 500, category: '输液类' },
  { id: 'supply_infusion_005', name: '一次性使用输血器', spec: '带针', unit: '套', manufacturer: '山东威高', price: 8.5, stock: 200, category: '输液类' },
  { id: 'supply_infusion_006', name: '一次性使用静脉营养输液袋', spec: '3000ml', unit: '套', manufacturer: '百特', price: 85.0, stock: 100, category: '输液类' },
  { id: 'supply_infusion_007', name: '输液贴', spec: '7×3.5cm', unit: '片', manufacturer: '山东威高', price: 0.2, stock: 20000, category: '输液类' },
  { id: 'supply_infusion_008', name: '一次性使用输液接头', spec: '正压型', unit: '个', manufacturer: '碧迪BD', price: 28.0, stock: 1000, category: '输液类' },
  { id: 'supply_infusion_009', name: '一次性使用输液接头', spec: '肝素帽', unit: '个', manufacturer: '山东威高', price: 3.5, stock: 3000, category: '输液类' },
  { id: 'supply_infusion_010', name: '输液港专用针', spec: '20G×20mm', unit: '支', manufacturer: '巴德', price: 45.0, stock: 100, category: '输液类' },
  { id: 'supply_infusion_011', name: '一次性使用延长管', spec: '150cm', unit: '根', manufacturer: '山东威高', price: 2.5, stock: 1500, category: '输液类' },
  { id: 'supply_infusion_012', name: '一次性使用三通阀', spec: '标准型', unit: '个', manufacturer: '康德莱', price: 3.0, stock: 2000, category: '输液类' },

  // ========== 3. 消毒类 ==========
  { id: 'supply_disinfect_001', name: '碘伏消毒液', spec: '500ml', unit: '瓶', manufacturer: '利尔康', price: 8.5, stock: 500, category: '消毒类' },
  { id: 'supply_disinfect_002', name: '碘伏消毒液', spec: '60ml 喷雾型', unit: '瓶', manufacturer: '利尔康', price: 5.0, stock: 800, category: '消毒类' },
  { id: 'supply_disinfect_003', name: '医用酒精', spec: '75% 500ml', unit: '瓶', manufacturer: '利尔康', price: 7.0, stock: 600, category: '消毒类' },
  { id: 'supply_disinfect_004', name: '医用酒精棉片', spec: '6×3cm 100片/盒', unit: '盒', manufacturer: '海氏海诺', price: 12.0, stock: 300, category: '消毒类' },
  { id: 'supply_disinfect_005', name: '消毒棉签', spec: '10cm 50支/包', unit: '包', manufacturer: '江赫', price: 2.5, stock: 2000, category: '消毒类' },
  { id: 'supply_disinfect_006', name: '碘伏棉棒', spec: '20支/盒', unit: '盒', manufacturer: '海氏海诺', price: 8.0, stock: 500, category: '消毒类' },
  { id: 'supply_disinfect_007', name: '免洗手消毒凝胶', spec: '500ml', unit: '瓶', manufacturer: '洁芙柔', price: 28.0, stock: 200, category: '消毒类' },
  { id: 'supply_disinfect_008', name: '免洗手消毒液', spec: '60ml 便携装', unit: '瓶', manufacturer: '洁芙柔', price: 9.9, stock: 500, category: '消毒类' },
  { id: 'supply_disinfect_009', name: '84消毒液', spec: '500ml', unit: '瓶', manufacturer: '利尔康', price: 6.5, stock: 300, category: '消毒类' },
  { id: 'supply_disinfect_010', name: '一次性消毒湿巾', spec: '80片/包', unit: '包', manufacturer: '稳健', price: 15.0, stock: 400, category: '消毒类' },
  { id: 'supply_disinfect_011', name: '皮肤消毒液', spec: '60ml 喷雾', unit: '瓶', manufacturer: '安尔碘', price: 12.0, stock: 300, category: '消毒类' },
  { id: 'supply_disinfect_012', name: '过氧乙酸消毒液', spec: '500ml', unit: '瓶', manufacturer: '利尔康', price: 18.0, stock: 100, category: '消毒类' },

  // ========== 4. 敷料类 ==========
  { id: 'supply_dressing_001', name: '医用脱脂纱布块', spec: '8×10cm 5片/包', unit: '包', manufacturer: '稳健', price: 4.5, stock: 2000, category: '敷料类' },
  { id: 'supply_dressing_002', name: '医用脱脂纱布块', spec: '6×8cm 10片/包', unit: '包', manufacturer: '稳健', price: 3.8, stock: 2500, category: '敷料类' },
  { id: 'supply_dressing_003', name: '创可贴', spec: '72×19mm 100片/盒', unit: '盒', manufacturer: '云南白药', price: 15.0, stock: 500, category: '敷料类' },
  { id: 'supply_dressing_004', name: '透明敷料贴', spec: '6×7cm', unit: '片', manufacturer: '3M', price: 5.5, stock: 2000, category: '敷料类' },
  { id: 'supply_dressing_005', name: '透明敷料贴', spec: '10×12cm', unit: '片', manufacturer: '3M', price: 8.0, stock: 1500, category: '敷料类' },
  { id: 'supply_dressing_006', name: '自粘无菌敷料', spec: '9×10cm', unit: '片', manufacturer: '安舒妥', price: 6.5, stock: 1000, category: '敷料类' },
  { id: 'supply_dressing_007', name: '自粘无菌敷料', spec: '9×15cm', unit: '片', manufacturer: '安舒妥', price: 9.0, stock: 800, category: '敷料类' },
  { id: 'supply_dressing_008', name: '水胶体敷料', spec: '10×10cm', unit: '片', manufacturer: '康乐保', price: 35.0, stock: 200, category: '敷料类' },
  { id: 'supply_dressing_009', name: '泡沫敷料', spec: '10×10cm', unit: '片', manufacturer: '康乐保', price: 55.0, stock: 150, category: '敷料类' },
  { id: 'supply_dressing_010', name: '藻酸盐敷料', spec: '10×10cm', unit: '片', manufacturer: '康乐保', price: 45.0, stock: 100, category: '敷料类' },
  { id: 'supply_dressing_011', name: '银离子抗菌敷料', spec: '10×10cm', unit: '片', manufacturer: '美即', price: 65.0, stock: 80, category: '敷料类' },
  { id: 'supply_dressing_012', name: '凡士林纱布', spec: '10×20cm', unit: '片', manufacturer: '稳健', price: 3.5, stock: 500, category: '敷料类' },
  { id: 'supply_dressing_013', name: '一次性换药包', spec: '标准配置', unit: '包', manufacturer: '山东威高', price: 8.5, stock: 1000, category: '敷料类' },
  { id: 'supply_dressing_014', name: '拆线包', spec: '一次性使用', unit: '包', manufacturer: '山东威高', price: 12.0, stock: 300, category: '敷料类' },
  { id: 'supply_dressing_015', name: '无菌敷贴', spec: '10×25cm', unit: '片', manufacturer: '海氏海诺', price: 4.5, stock: 600, category: '敷料类' },

  // ========== 5. 检查检验类 ==========
  { id: 'supply_lab_001', name: '一次性使用真空采血管', spec: 'EDTA-K2 2ml 紫色', unit: '支', manufacturer: '碧迪BD', price: 1.2, stock: 10000, category: '检查检验类' },
  { id: 'supply_lab_002', name: '一次性使用真空采血管', spec: '促凝剂 5ml 红色', unit: '支', manufacturer: '碧迪BD', price: 1.0, stock: 8000, category: '检查检验类' },
  { id: 'supply_lab_003', name: '一次性使用真空采血管', spec: '肝素钠 5ml 绿色', unit: '支', manufacturer: '碧迪BD', price: 1.3, stock: 3000, category: '检查检验类' },
  { id: 'supply_lab_004', name: '一次性使用真空采血管', spec: '枸橼酸钠 2ml 蓝色', unit: '支', manufacturer: '碧迪BD', price: 1.5, stock: 4000, category: '检查检验类' },
  { id: 'supply_lab_005', name: '一次性使用真空采血管', spec: '血糖管 2ml 灰色', unit: '支', manufacturer: '山东威高', price: 1.4, stock: 2000, category: '检查检验类' },
  { id: 'supply_lab_006', name: '一次性尿杯', spec: '40ml', unit: '个', manufacturer: '江赫', price: 0.2, stock: 20000, category: '检查检验类' },
  { id: 'supply_lab_007', name: '一次性便盒', spec: '带盖 20ml', unit: '个', manufacturer: '江赫', price: 0.35, stock: 10000, category: '检查检验类' },
  { id: 'supply_lab_008', name: '载玻片', spec: '7105 50片/盒', unit: '盒', manufacturer: '世泰', price: 18.0, stock: 300, category: '检查检验类' },
  { id: 'supply_lab_009', name: '盖玻片', spec: '22×22mm 100片/盒', unit: '盒', manufacturer: '世泰', price: 15.0, stock: 200, category: '检查检验类' },
  { id: 'supply_lab_010', name: '一次性使用医用橡胶检查手套', spec: 'M号 无粉', unit: '副', manufacturer: '英科', price: 0.8, stock: 20000, category: '检查检验类' },
  { id: 'supply_lab_011', name: '一次性使用医用橡胶检查手套', spec: 'L号 无粉', unit: '副', manufacturer: '英科', price: 0.8, stock: 15000, category: '检查检验类' },
  { id: 'supply_lab_012', name: '一次性PE检查手套', spec: '中号 100只/盒', unit: '盒', manufacturer: '蓝帆', price: 6.5, stock: 1000, category: '检查检验类' },
  { id: 'supply_lab_013', name: '一次性使用无菌手术手套', spec: '7号', unit: '副', manufacturer: '奥邦', price: 3.5, stock: 2000, category: '检查检验类' },
  { id: 'supply_lab_014', name: '一次性使用拭子', spec: '咽拭子', unit: '支', manufacturer: '阳普', price: 0.5, stock: 10000, category: '检查检验类' },
  { id: 'supply_lab_015', name: '标本袋', spec: '标本运输袋 自封', unit: '个', manufacturer: '海氏海诺', price: 0.15, stock: 50000, category: '检查检验类' },

  // ========== 6. 麻醉类 ==========
  { id: 'supply_anesthesia_001', name: '一次性使用硬膜外麻醉穿刺包', spec: '18G', unit: '套', manufacturer: '驼人', price: 35.0, stock: 200, category: '麻醉类' },
  { id: 'supply_anesthesia_002', name: '一次性使用腰麻穿刺包', spec: '25G', unit: '套', manufacturer: '驼人', price: 28.0, stock: 200, category: '麻醉类' },
  { id: 'supply_anesthesia_003', name: '一次性使用联合麻醉穿刺包', spec: '16G/25G', unit: '套', manufacturer: '驼人', price: 45.0, stock: 150, category: '麻醉类' },
  { id: 'supply_anesthesia_004', name: '一次性使用气管导管', spec: '7.0mm 带囊', unit: '支', manufacturer: '柯惠', price: 25.0, stock: 300, category: '麻醉类' },
  { id: 'supply_anesthesia_005', name: '一次性使用气管导管', spec: '7.5mm 带囊', unit: '支', manufacturer: '柯惠', price: 25.0, stock: 300, category: '麻醉类' },
  { id: 'supply_anesthesia_006', name: '一次性使用喉罩', spec: '3号', unit: '个', manufacturer: '泰利福', price: 120.0, stock: 50, category: '麻醉类' },
  { id: 'supply_anesthesia_007', name: '一次性使用喉罩', spec: '4号', unit: '个', manufacturer: '泰利福', price: 120.0, stock: 50, category: '麻醉类' },
  { id: 'supply_anesthesia_008', name: '一次性使用麻醉呼吸回路', spec: '成人型', unit: '套', manufacturer: '驼人', price: 15.0, stock: 200, category: '麻醉类' },
  { id: 'supply_anesthesia_009', name: '一次性使用麻醉面罩', spec: '中号', unit: '个', manufacturer: '德尔格', price: 8.0, stock: 300, category: '麻醉类' },
  { id: 'supply_anesthesia_010', name: '一次性使用口咽通气道', spec: '9cm', unit: '个', manufacturer: '驼人', price: 2.5, stock: 500, category: '麻醉类' },
  { id: 'supply_anesthesia_011', name: '一次性使用鼻咽通气道', spec: '7.0mm', unit: '个', manufacturer: '驼人', price: 3.0, stock: 300, category: '麻醉类' },
  { id: 'supply_anesthesia_012', name: '一次性使用神经阻滞穿刺针', spec: '22G×100mm', unit: '支', manufacturer: '贝朗', price: 28.0, stock: 100, category: '麻醉类' },

  // ========== 7. 医用材料类 ==========
  { id: 'supply_material_001', name: '医用胶带', spec: '氧化锌 1.5cm×5m', unit: '卷', manufacturer: '3M', price: 2.5, stock: 2000, category: '医用材料类' },
  { id: 'supply_material_002', name: '医用胶带', spec: '透明 PE 1.25cm×9m', unit: '卷', manufacturer: '3M', price: 3.0, stock: 2000, category: '医用材料类' },
  { id: 'supply_material_003', name: '医用胶带', spec: '丝绸胶带 2.5cm×9m', unit: '卷', manufacturer: '3M', price: 8.5, stock: 500, category: '医用材料类' },
  { id: 'supply_material_004', name: '医用纱布绷带', spec: '8cm×6m', unit: '卷', manufacturer: '稳健', price: 2.0, stock: 3000, category: '医用材料类' },
  { id: 'supply_material_005', name: '医用纱布绷带', spec: '10cm×6m', unit: '卷', manufacturer: '稳健', price: 2.5, stock: 2500, category: '医用材料类' },
  { id: 'supply_material_006', name: '弹力绷带', spec: '10cm×4.5m', unit: '卷', manufacturer: '优力抒', price: 25.0, stock: 500, category: '医用材料类' },
  { id: 'supply_material_007', name: '弹力绷带', spec: '15cm×4.5m', unit: '卷', manufacturer: '优力抒', price: 32.0, stock: 300, category: '医用材料类' },
  { id: 'supply_material_008', name: '止血带', spec: 'TPE 一次性', unit: '条', manufacturer: '海氏海诺', price: 0.8, stock: 10000, category: '医用材料类' },
  { id: 'supply_material_009', name: '医用橡皮膏', spec: '2.5cm×5m', unit: '卷', manufacturer: '稳健', price: 2.0, stock: 1500, category: '医用材料类' },
  { id: 'supply_material_010', name: '自粘弹力绷带', spec: '5cm×4.5m', unit: '卷', manufacturer: '康力迪', price: 6.5, stock: 800, category: '医用材料类' },
  { id: 'supply_material_011', name: '医用三角巾', spec: '90×90×120cm', unit: '包', manufacturer: '稳健', price: 5.0, stock: 200, category: '医用材料类' },
  { id: 'supply_material_012', name: '医用脱脂棉', spec: '500g', unit: '包', manufacturer: '稳健', price: 18.0, stock: 200, category: '医用材料类' },

  // ========== 8. 护理类 ==========
  { id: 'supply_nursing_001', name: '一次性使用鼻氧管', spec: '双鼻架 2m', unit: '根', manufacturer: '山东威高', price: 2.5, stock: 3000, category: '护理类' },
  { id: 'supply_nursing_002', name: '一次性使用吸氧面罩', spec: '成人型', unit: '个', manufacturer: '山东威高', price: 8.0, stock: 500, category: '护理类' },
  { id: 'supply_nursing_003', name: '一次性使用吸痰管', spec: '12号', unit: '根', manufacturer: '江苏康泰', price: 1.5, stock: 3000, category: '护理类' },
  { id: 'supply_nursing_004', name: '一次性使用吸痰管', spec: '14号', unit: '根', manufacturer: '江苏康泰', price: 1.8, stock: 2000, category: '护理类' },
  { id: 'supply_nursing_005', name: '一次性使用双腔导尿管', spec: '16号 硅胶', unit: '根', manufacturer: ' Bard', price: 18.0, stock: 500, category: '护理类' },
  { id: 'supply_nursing_006', name: '一次性使用双腔导尿管', spec: '18号 乳胶', unit: '根', manufacturer: '山东威高', price: 8.5, stock: 800, category: '护理类' },
  { id: 'supply_nursing_007', name: '一次性使用引流袋', spec: '1000ml', unit: '个', manufacturer: '山东威高', price: 3.5, stock: 3000, category: '护理类' },
  { id: 'supply_nursing_008', name: '一次性使用防逆流引流袋', spec: '2000ml', unit: '个', manufacturer: '康乐保', price: 15.0, stock: 500, category: '护理类' },
  { id: 'supply_nursing_009', name: '一次性使用胃管', spec: '16号', unit: '根', manufacturer: '山东威高', price: 4.5, stock: 800, category: '护理类' },
  { id: 'supply_nursing_010', name: '一次性使用鼻饲管', spec: '14号 带导丝', unit: '根', manufacturer: '复尔凯', price: 28.0, stock: 200, category: '护理类' },
  { id: 'supply_nursing_011', name: '一次性使用肠道冲洗袋', spec: '1000ml', unit: '个', manufacturer: '山东威高', price: 5.0, stock: 300, category: '护理类' },
  { id: 'supply_nursing_012', name: '一次性使用雾化面罩', spec: '成人型', unit: '个', manufacturer: '欧姆龙', price: 12.0, stock: 300, category: '护理类' },
  { id: 'supply_nursing_013', name: '一次性使用冰毯冰帽', spec: '医用降温毯', unit: '套', manufacturer: '康康', price: 80.0, stock: 50, category: '护理类' },
  { id: 'supply_nursing_014', name: '备皮刀', spec: '一次性', unit: '个', manufacturer: '海氏海诺', price: 2.0, stock: 1000, category: '护理类' },
  { id: 'supply_nursing_015', name: '尿袋', spec: '500ml 腿袋', unit: '个', manufacturer: '康乐保', price: 12.0, stock: 200, category: '护理类' },

  // ========== 9. 口腔类 ==========
  { id: 'supply_dental_001', name: '一次性口腔器械盒', spec: '标准配置', unit: '套', manufacturer: '康利', price: 3.5, stock: 1000, category: '口腔类' },
  { id: 'supply_dental_002', name: '医用一次性口镜', spec: '独立包装', unit: '支', manufacturer: '尼康', price: 0.5, stock: 5000, category: '口腔类' },
  { id: 'supply_dental_003', name: '医用一次性探针', spec: '独立包装', unit: '支', manufacturer: '尼康', price: 0.5, stock: 5000, category: '口腔类' },
  { id: 'supply_dental_004', name: '一次性牙钻', spec: '高速手机', unit: '支', manufacturer: 'NSK', price: 25.0, stock: 100, category: '口腔类' },
  { id: 'supply_dental_005', name: '牙科印模材料', spec: '藻酸盐', unit: '袋', manufacturer: '贺利氏', price: 45.0, stock: 50, category: '口腔类' },
  { id: 'supply_dental_006', name: '一次性漱口杯', spec: '塑料', unit: '个', manufacturer: '康利', price: 0.2, stock: 10000, category: '口腔类' },
  { id: 'supply_dental_007', name: '牙科围兜', spec: '系带式', unit: '个', manufacturer: '康利', price: 0.3, stock: 8000, category: '口腔类' },
  { id: 'supply_dental_008', name: '口腔治疗巾', spec: '一次性', unit: '包', manufacturer: '稳健', price: 1.5, stock: 2000, category: '口腔类' },

  // ========== 10. 其他常用 ==========
  { id: 'supply_other_001', name: '医用外科口罩', spec: '耳挂式 灭菌级', unit: '只', manufacturer: '稳健', price: 0.8, stock: 50000, category: '其他常用' },
  { id: 'supply_other_002', name: '医用防护口罩（N95）', spec: '折叠式', unit: '只', manufacturer: '3M', price: 5.5, stock: 5000, category: '其他常用' },
  { id: 'supply_other_003', name: '一次性医用防护服', spec: '连体式 无菌', unit: '套', manufacturer: '稳健', price: 45.0, stock: 500, category: '其他常用' },
  { id: 'supply_other_004', name: '一次性使用隔离衣', spec: '反穿式', unit: '件', manufacturer: '稳健', price: 18.0, stock: 1000, category: '其他常用' },
  { id: 'supply_other_005', name: '医用防护面屏', spec: '头戴式', unit: '个', manufacturer: '稳健', price: 12.0, stock: 500, category: '其他常用' },
  { id: 'supply_other_006', name: '一次性使用医用帽', spec: '条形', unit: '个', manufacturer: '海氏海诺', price: 0.3, stock: 20000, category: '其他常用' },
  { id: 'supply_other_007', name: '一次性医用鞋套', spec: '加厚', unit: '双', manufacturer: '海氏海诺', price: 0.5, stock: 10000, category: '其他常用' },
  { id: 'supply_other_008', name: '护目镜', spec: '医用隔离眼罩', unit: '个', manufacturer: '3M', price: 28.0, stock: 300, category: '其他常用' },
  { id: 'supply_other_009', name: '手术衣', spec: '一次性无菌', unit: '件', manufacturer: '稳健', price: 15.0, stock: 800, category: '其他常用' },
  { id: 'supply_other_010', name: '手术洞巾', spec: '一次性使用', unit: '包', manufacturer: '稳健', price: 8.0, stock: 600, category: '其他常用' },

  // ========== 1. 注射穿刺类（追加） ==========
  { id: 'supply_inject_018', name: '一次性使用腰椎穿刺针', spec: '9号', unit: '支', manufacturer: '驼人', price: 15.0, stock: 200, category: '注射穿刺类' },
  { id: 'supply_inject_019', name: '一次性使用胸腔穿刺针', spec: '16号', unit: '支', manufacturer: '驼人', price: 18.0, stock: 150, category: '注射穿刺类' },
  { id: 'supply_inject_020', name: '一次性使用骨髓穿刺针', spec: '16号', unit: '支', manufacturer: '碧迪BD', price: 25.0, stock: 100, category: '注射穿刺类' },
  { id: 'supply_inject_021', name: '一次性使用腹腔穿刺针', spec: '18号', unit: '支', manufacturer: '山东威高', price: 12.0, stock: 200, category: '注射穿刺类' },
  { id: 'supply_inject_022', name: '一次性使用动脉采血针', spec: '22G', unit: '支', manufacturer: '碧迪BD', price: 8.5, stock: 1000, category: '注射穿刺类' },
  { id: 'supply_inject_023', name: '一次性血糖采血针', spec: '28G 按压式', unit: '支', manufacturer: '罗氏', price: 1.2, stock: 5000, category: '注射穿刺类' },
  { id: 'supply_inject_024', name: '一次性胸腔穿刺包', spec: '标准配置', unit: '套', manufacturer: '驼人', price: 55.0, stock: 100, category: '注射穿刺类' },
  { id: 'supply_inject_025', name: '一次性腰椎穿刺包', spec: '标准配置', unit: '套', manufacturer: '驼人', price: 48.0, stock: 120, category: '注射穿刺类' },
  { id: 'supply_inject_026', name: '静脉采血针（蝶形）', spec: '0.7mm 双翼', unit: '支', manufacturer: '康德莱', price: 0.6, stock: 8000, category: '注射穿刺类' },

  // ========== 2. 敷料类（追加） ==========
  { id: 'supply_dressing_016', name: '无菌透明敷贴（PICC专用）', spec: '10×12cm', unit: '片', manufacturer: '3M', price: 12.0, stock: 500, category: '敷料类' },
  { id: 'supply_dressing_017', name: '水胶体溃疡贴', spec: '10×10cm', unit: '片', manufacturer: '康乐保', price: 32.0, stock: 200, category: '敷料类' },
  { id: 'supply_dressing_018', name: '高渗盐敷料', spec: '5×5cm', unit: '片', manufacturer: '美即', price: 28.0, stock: 150, category: '敷料类' },
  { id: 'supply_dressing_019', name: '泡沫敷料（有边型）', spec: '10×10cm', unit: '片', manufacturer: '康乐保', price: 42.0, stock: 180, category: '敷料类' },
  { id: 'supply_dressing_020', name: '自粘伤口敷料', spec: '6×7cm', unit: '片', manufacturer: '安舒妥', price: 4.5, stock: 1500, category: '敷料类' },
  { id: 'supply_dressing_021', name: '烧伤敷料', spec: '20×30cm', unit: '片', manufacturer: '稳健', price: 18.0, stock: 100, category: '敷料类' },
  { id: 'supply_dressing_022', name: '伤口接触层敷料', spec: '7.5×10cm', unit: '片', manufacturer: '优拓', price: 8.5, stock: 300, category: '敷料类' },
  { id: 'supply_dressing_023', name: '含银泡沫敷料', spec: '10×10cm', unit: '片', manufacturer: '美即', price: 58.0, stock: 100, category: '敷料类' },

  // ========== 3. 护理类-导管（追加） ==========
  { id: 'supply_nursing_016', name: '一次性使用T型引流管', spec: '18号 硅胶', unit: '根', manufacturer: '山东威高', price: 25.0, stock: 100, category: '护理类' },
  { id: 'supply_nursing_017', name: '一次性胸腔闭式引流管', spec: '28号', unit: '根', manufacturer: '山东威高', price: 45.0, stock: 80, category: '护理类' },
  { id: 'supply_nursing_018', name: '一次性腹腔引流管', spec: '10号 多侧孔', unit: '根', manufacturer: '江苏康泰', price: 15.0, stock: 200, category: '护理类' },
  { id: 'supply_nursing_019', name: '中心静脉导管（双腔）', spec: '7Fr×20cm', unit: '套', manufacturer: '巴德', price: 180.0, stock: 50, category: '护理类' },
  { id: 'supply_nursing_020', name: 'PICC导管', spec: '4Fr×55cm 单腔', unit: '套', manufacturer: '巴德', price: 220.0, stock: 30, category: '护理类' },
  { id: 'supply_nursing_021', name: '一次性使用鼻空肠管', spec: '10号 带导丝', unit: '根', manufacturer: '复尔凯', price: 65.0, stock: 80, category: '护理类' },
  { id: 'supply_nursing_022', name: '一次性使用气管套管', spec: '7mm 金属', unit: '支', manufacturer: '驼人', price: 35.0, stock: 100, category: '护理类' },
  { id: 'supply_nursing_023', name: '一次性使用肛管', spec: '16号', unit: '根', manufacturer: '山东威高', price: 2.0, stock: 2000, category: '护理类' },

  // ========== 4. 检查检验类（追加） ==========
  { id: 'supply_lab_016', name: '一次性塑料培养皿', spec: '90mm 灭菌', unit: '套', manufacturer: 'Corning', price: 3.5, stock: 2000, category: '检查检验类' },
  { id: 'supply_lab_017', name: '一次性使用离心管', spec: '15ml 50支/包', unit: '包', manufacturer: 'Corning', price: 25.0, stock: 300, category: '检查检验类' },
  { id: 'supply_lab_018', name: '一次性EP管', spec: '1.5ml 500支/包', unit: '包', manufacturer: 'Axygen', price: 35.0, stock: 200, category: '检查检验类' },
  { id: 'supply_lab_019', name: '一次性移液枪头', spec: '1000μL 1000支/包', unit: '包', manufacturer: 'Axygen', price: 55.0, stock: 150, category: '检查检验类' },
  { id: 'supply_lab_020', name: '尿沉渣管', spec: '12ml 带刻度', unit: '支', manufacturer: '江苏康泰', price: 0.8, stock: 5000, category: '检查检验类' },
  { id: 'supply_lab_021', name: '粪便常规采集管', spec: '带采集勺', unit: '支', manufacturer: '阳普', price: 0.6, stock: 5000, category: '检查检验类' },
  { id: 'supply_lab_022', name: '血型检测卡', spec: 'ABO+RhD', unit: '卡', manufacturer: '英科新创', price: 5.0, stock: 1000, category: '检查检验类' },
  { id: 'supply_lab_023', name: '血糖试纸条', spec: '50片/瓶', unit: '瓶', manufacturer: '罗氏', price: 150.0, stock: 200, category: '检查检验类' },
  { id: 'supply_lab_024', name: '早早孕检测试纸', spec: '条型 100条/盒', unit: '盒', manufacturer: '大卫', price: 45.0, stock: 300, category: '检查检验类' },

  // ========== 5. 医用材料类（追加手术耗材） ==========
  { id: 'supply_material_013', name: '医用丝线（不可吸收）', spec: '4-0 12束/盒', unit: '盒', manufacturer: '强生', price: 45.0, stock: 200, category: '医用材料类' },
  { id: 'supply_material_014', name: '可吸收缝线', spec: '4-0 Vicryl 12根/盒', unit: '盒', manufacturer: '强生', price: 280.0, stock: 80, category: '医用材料类' },
  { id: 'supply_material_015', name: '一次性手术刀片（11号）', spec: '碳钢 独立包装', unit: '片', manufacturer: '上海联辉', price: 2.0, stock: 3000, category: '医用材料类' },
  { id: 'supply_material_016', name: '一次性手术刀片（15号）', spec: '碳钢 独立包装', unit: '片', manufacturer: '上海联辉', price: 2.0, stock: 3000, category: '医用材料类' },
  { id: 'supply_material_017', name: '无菌手术贴膜', spec: '30×45cm', unit: '片', manufacturer: '3M', price: 15.0, stock: 500, category: '医用材料类' },
  { id: 'supply_material_018', name: '医用止血纱布', spec: '5×8cm 10片/盒', unit: '盒', manufacturer: '稳健', price: 35.0, stock: 300, category: '医用材料类' },
  { id: 'supply_material_019', name: '一次性洗手刷', spec: '海绵+毛刷 含洗手液', unit: '支', manufacturer: '山东威高', price: 3.5, stock: 2000, category: '医用材料类' },
  { id: 'supply_material_020', name: '医用高分子夹板', spec: '10×40cm', unit: '片', manufacturer: '优力抒', price: 45.0, stock: 100, category: '医用材料类' },
  { id: 'supply_material_021', name: '医用颈托', spec: '成人 可调式', unit: '个', manufacturer: '护脊', price: 65.0, stock: 80, category: '医用材料类' },

  // ========== 6. 其他常用（追加） ==========
  { id: 'supply_other_011', name: '一次性使用引流球', spec: '100ml 负压', unit: '个', manufacturer: '山东威高', price: 12.0, stock: 500, category: '其他常用' },
  { id: 'supply_other_012', name: '一件式造口袋', spec: '开口型 15-60mm', unit: '个', manufacturer: '康乐保', price: 18.0, stock: 300, category: '其他常用' },
  { id: 'supply_other_013', name: '造口底盘', spec: '平面型 50mm', unit: '片', manufacturer: '康乐保', price: 35.0, stock: 200, category: '其他常用' },

  // ========== 7. 口腔类（追加） ==========
  { id: 'supply_dental_009', name: '一次性高速手机', spec: '标准头', unit: '支', manufacturer: 'NSK', price: 30.0, stock: 200, category: '口腔类' },
  { id: 'supply_dental_010', name: '牙科车针', spec: '金刚砂 10支/板', unit: '板', manufacturer: '马尼', price: 50.0, stock: 150, category: '口腔类' },

  // ========== 8. 麻醉类（追加） ==========
  { id: 'supply_anesthesia_013', name: '一次性使用镇痛泵', spec: '静脉型 100ml', unit: '个', manufacturer: '驼人', price: 65.0, stock: 150, category: '麻醉类' },
  { id: 'supply_anesthesia_014', name: '一次性使用硬膜外导管', spec: '20G 100cm', unit: '根', manufacturer: '驼人', price: 8.0, stock: 300, category: '麻醉类' },

  // ========== 9. 输液类（追加） ==========
  { id: 'supply_infusion_013', name: '一次性使用输液港穿刺针', spec: '19G×20mm 无损伤', unit: '支', manufacturer: '巴德', price: 55.0, stock: 100, category: '输液类' },
  { id: 'supply_infusion_014', name: '一次性使用输液港维护包', spec: '标准配置', unit: '套', manufacturer: '巴德', price: 85.0, stock: 80, category: '输液类' },

  // ========== 10. 消毒类（追加） ==========
  { id: 'supply_disinfect_013', name: '一次性使用胃镜消毒槽', spec: '2.5L', unit: '个', manufacturer: '利尔康', price: 25.0, stock: 100, category: '消毒类' },
];

/** 按名称/规格/厂家搜索耗材 */
export function searchSupplies(keyword: string): MedicalSupplyItem[] {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return SUPPLY_LIST;
  return SUPPLY_LIST.filter(
    (item) =>
      item.name.toLowerCase().includes(kw) ||
      item.spec.toLowerCase().includes(kw) ||
      item.manufacturer.toLowerCase().includes(kw) ||
      item.category.includes(kw)
  );
}

/** 按分类获取耗材列表 */
export function getSuppliesByCategory(category: string): MedicalSupplyItem[] {
  return SUPPLY_LIST.filter((item) => item.category === category);
}
