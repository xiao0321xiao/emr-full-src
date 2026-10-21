export interface FeeItem {
  key: string;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  unit: string;
  pinyin: string;
}

export const FEE_CATEGORIES = [
  { value: 'registration', label: '挂号费' },
  { value: 'consultation', label: '诊查费' },
  { value: 'bed', label: '床位费' },
  { value: 'nursing', label: '护理费' },
  { value: 'lab', label: '化验费' },
  { value: 'exam', label: '检查费' },
  { value: 'drug', label: '药品费' },
  { value: 'surgery', label: '手术费' },
  { value: 'anesthesia', label: '麻醉费' },
  { value: 'material', label: '材料费' },
];

export const FEE_ITEMS: FeeItem[] = [
  // 挂号费
  { key: 'reg_normal', name: '普通号', category: 'registration', categoryLabel: '挂号费', price: 20, unit: '次', pinyin: 'putonghao' },
  { key: 'reg_expert', name: '专家号', category: 'registration', categoryLabel: '挂号费', price: 50, unit: '次', pinyin: 'zhuanjiahao' },
  { key: 'reg_vip', name: '特需号', category: 'registration', categoryLabel: '挂号费', price: 200, unit: '次', pinyin: 'texuhao' },
  // 诊查费
  { key: 'con_normal', name: '普通诊查', category: 'consultation', categoryLabel: '诊查费', price: 15, unit: '次', pinyin: 'putongzhencha' },
  { key: 'con_expert', name: '专家诊查', category: 'consultation', categoryLabel: '诊查费', price: 50, unit: '次', pinyin: 'zhuanjiazhencha' },
  // 床位费
  { key: 'bed_normal', name: '普通床位', category: 'bed', categoryLabel: '床位费', price: 80, unit: '天', pinyin: 'putongchuangwei' },
  { key: 'bed_icu', name: 'ICU床位', category: 'bed', categoryLabel: '床位费', price: 500, unit: '天', pinyin: 'icuchuangwei' },
  // 护理费
  { key: 'nur_level1', name: '一级护理', category: 'nursing', categoryLabel: '护理费', price: 30, unit: '天', pinyin: 'yijihuli' },
  { key: 'nur_level2', name: '二级护理', category: 'nursing', categoryLabel: '护理费', price: 20, unit: '天', pinyin: 'erjihuli' },
  { key: 'nur_level3', name: '三级护理', category: 'nursing', categoryLabel: '护理费', price: 10, unit: '天', pinyin: 'sanjihuli' },
  // 化验费
  { key: 'lab_cbc', name: '血常规', category: 'lab', categoryLabel: '化验费', price: 25, unit: '项', pinyin: 'xuechanggui' },
  { key: 'lab_urine', name: '尿常规', category: 'lab', categoryLabel: '化验费', price: 18, unit: '项', pinyin: 'niaochanggui' },
  { key: 'lab_stool', name: '便常规', category: 'lab', categoryLabel: '化验费', price: 12, unit: '项', pinyin: 'bianchanggui' },
  { key: 'lab_liver', name: '肝功能', category: 'lab', categoryLabel: '化验费', price: 80, unit: '项', pinyin: 'gangongneng' },
  { key: 'lab_kidney', name: '肾功能', category: 'lab', categoryLabel: '化验费', price: 60, unit: '项', pinyin: 'shengongneng' },
  { key: 'lab_lipid', name: '血脂', category: 'lab', categoryLabel: '化验费', price: 65, unit: '项', pinyin: 'xuezhi' },
  { key: 'lab_glucose', name: '血糖', category: 'lab', categoryLabel: '化验费', price: 15, unit: '项', pinyin: 'xuetang' },
  // 检查费
  { key: 'exam_ecg', name: '心电图', category: 'exam', categoryLabel: '检查费', price: 30, unit: '次', pinyin: 'xindiantu' },
  { key: 'exam_xray', name: '胸部X线', category: 'exam', categoryLabel: '检查费', price: 80, unit: '次', pinyin: 'xiongbuxxian' },
  { key: 'exam_bus', name: '腹部B超', category: 'exam', categoryLabel: '检查费', price: 120, unit: '次', pinyin: 'fubuchao' },
  { key: 'exam_ct', name: 'CT平扫', category: 'exam', categoryLabel: '检查费', price: 350, unit: '部位', pinyin: 'ctpingsao' },
  { key: 'exam_mri', name: 'MRI平扫', category: 'exam', categoryLabel: '检查费', price: 800, unit: '部位', pinyin: 'mripingsao' },
  // 药品费
  { key: 'drug_amoxicillin', name: '阿莫西林', category: 'drug', categoryLabel: '药品费', price: 15.8, unit: '盒', pinyin: 'amoxilin' },
  { key: 'drug_ibuprofen', name: '布洛芬', category: 'drug', categoryLabel: '药品费', price: 28.5, unit: '盒', pinyin: 'buluofen' },
  { key: 'drug_omeprazole', name: '奥美拉唑', category: 'drug', categoryLabel: '药品费', price: 68, unit: '盒', pinyin: 'aomeilazuo' },
  // 手术费
  { key: 'sur_appendix', name: '阑尾炎手术', category: 'surgery', categoryLabel: '手术费', price: 3000, unit: '次', pinyin: 'lanweiyanshoushu' },
  { key: 'sur_cataract', name: '白内障手术', category: 'surgery', categoryLabel: '手术费', price: 5000, unit: '次', pinyin: 'baineizhangshoushu' },
  // 麻醉费
  { key: 'ane_local', name: '局部麻醉', category: 'anesthesia', categoryLabel: '麻醉费', price: 200, unit: '次', pinyin: 'jubumazui' },
  { key: 'ane_general', name: '全身麻醉', category: 'anesthesia', categoryLabel: '麻醉费', price: 1500, unit: '次', pinyin: 'quanshenmazui' },
  // 材料费
  { key: 'mat_syringe', name: '一次性注射器', category: 'material', categoryLabel: '材料费', price: 5, unit: '支', pinyin: 'yicixingzhusheqi' },
  { key: 'mat_cannula', name: '留置针', category: 'material', categoryLabel: '材料费', price: 25, unit: '支', pinyin: 'liuzhizhen' },
  { key: 'mat_infusion', name: '输液器', category: 'material', categoryLabel: '材料费', price: 8, unit: '套', pinyin: 'shuyeqi' },
];
