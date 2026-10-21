// 手术名称库
// 按科室分类的常见手术名称，用于门诊/住院手术申请时的搜索与选择
// 每个手术包含：编码、名称、所属科室、手术等级（一级/二级/三级/四级）

export interface SurgeryItem {
  code: string;
  name: string;
  department: string;
  level: string;
}

export const SURGERY_CATALOG: SurgeryItem[] = [
  // 普外科
  { code: 'PWK001', name: '阑尾切除术', department: '普外科', level: '二级' },
  { code: 'PWK002', name: '胆囊切除术', department: '普外科', level: '三级' },
  { code: 'PWK003', name: '腹股沟疝修补术', department: '普外科', level: '二级' },
  { code: 'PWK004', name: '胃大部切除术', department: '普外科', level: '三级' },
  { code: 'PWK005', name: '结肠癌根治术', department: '普外科', level: '四级' },
  { code: 'PWK006', name: '直肠癌根治术', department: '普外科', level: '四级' },
  { code: 'PWK007', name: '甲状腺切除术', department: '普外科', level: '三级' },
  { code: 'PWK008', name: '脾切除术', department: '普外科', level: '三级' },
  { code: 'PWK009', name: '肠粘连松解术', department: '普外科', level: '二级' },
  { code: 'PWK010', name: '腹腔探查术', department: '普外科', level: '三级' },

  // 骨科
  { code: 'GK001', name: '全髋关节置换术', department: '骨科', level: '四级' },
  { code: 'GK002', name: '全膝关节置换术', department: '骨科', level: '四级' },
  { code: 'GK003', name: '股骨头置换术', department: '骨科', level: '三级' },
  { code: 'GK004', name: '脊柱内固定术', department: '骨科', level: '四级' },
  { code: 'GK005', name: '腰椎间盘突出髓核摘除术', department: '骨科', level: '三级' },
  { code: 'GK006', name: '骨折切开复位内固定术', department: '骨科', level: '三级' },
  { code: 'GK007', name: '骨髓炎病灶清除术', department: '骨科', level: '二级' },
  { code: 'GK008', name: '关节镜检查术', department: '骨科', level: '二级' },
  { code: 'GK009', name: '半月板切除术', department: '骨科', level: '三级' },
  { code: 'GK010', name: '跟腱修复术', department: '骨科', level: '二级' },

  // 神经外科
  { code: 'SJW001', name: '颅内血肿清除术', department: '神经外科', level: '三级' },
  { code: 'SJW002', name: '脑肿瘤切除术', department: '神经外科', level: '四级' },
  { code: 'SJW003', name: '脑积水脑室腹腔分流术', department: '神经外科', level: '三级' },
  { code: 'SJW004', name: '颅骨修补术', department: '神经外科', level: '二级' },
  { code: 'SJW005', name: '椎管内肿瘤切除术', department: '神经外科', level: '四级' },
  { code: 'SJW006', name: '颈动脉内膜剥脱术', department: '神经外科', level: '四级' },
  { code: 'SJW007', name: '脑动脉瘤夹闭术', department: '神经外科', level: '四级' },
  { code: 'SJW008', name: '癫痫灶切除术', department: '神经外科', level: '四级' },
  { code: 'SJW009', name: '三叉神经痛微血管减压术', department: '神经外科', level: '四级' },
  { code: 'SJW010', name: 'chiari畸形减压术', department: '神经外科', level: '三级' },

  // 心胸外科
  { code: 'XXW001', name: '房间隔缺损修补术', department: '心胸外科', level: '四级' },
  { code: 'XXW002', name: '室间隔缺损修补术', department: '心胸外科', level: '四级' },
  { code: 'XXW003', name: '瓣膜置换术', department: '心胸外科', level: '四级' },
  { code: 'XXW004', name: '冠脉搭桥术', department: '心胸外科', level: '四级' },
  { code: 'XXW005', name: '肺叶切除术', department: '心胸外科', level: '三级' },
  { code: 'XXW006', name: '食管癌根治术', department: '心胸外科', level: '四级' },
  { code: 'XXW007', name: '纵隔肿瘤切除术', department: '心胸外科', level: '三级' },
  { code: 'XXW008', name: '胸腔闭式引流术', department: '心胸外科', level: '二级' },
  { code: 'XXW009', name: '心包开窗术', department: '心胸外科', level: '三级' },
  { code: 'XXW010', name: '漏斗胸矫正术', department: '心胸外科', level: '三级' },

  // 泌尿外科
  { code: 'MNW001', name: '经尿道前列腺电切术', department: '泌尿外科', level: '三级' },
  { code: 'MNW002', name: '肾癌根治术', department: '泌尿外科', level: '四级' },
  { code: 'MNW003', name: '膀胱癌根治术', department: '泌尿外科', level: '四级' },
  { code: 'MNW004', name: '输尿管结石碎石取石术', department: '泌尿外科', level: '三级' },
  { code: 'MNW005', name: '肾切除术', department: '泌尿外科', level: '三级' },
  { code: 'MNW006', name: '阴茎癌根治术', department: '泌尿外科', level: '三级' },
  { code: 'MNW007', name: '睾丸鞘膜积液翻转术', department: '泌尿外科', level: '二级' },
  { code: 'MNW008', name: '精索静脉曲张高位结扎术', department: '泌尿外科', level: '二级' },
  { code: 'MNW009', name: '尿道下裂修复术', department: '泌尿外科', level: '三级' },
  { code: 'MNW010', name: '肾上腺肿瘤切除术', department: '泌尿外科', level: '四级' },

  // 妇产科
  { code: 'FCK001', name: '子宫切除术', department: '妇产科', level: '三级' },
  { code: 'FCK002', name: '子宫肌瘤剔除术', department: '妇产科', level: '二级' },
  { code: 'FCK003', name: '卵巢囊肿剥除术', department: '妇产科', level: '二级' },
  { code: 'FCK004', name: '剖宫产术', department: '妇产科', level: '二级' },
  { code: 'FCK005', name: '人工流产术', department: '妇产科', level: '一级' },
  { code: 'FCK006', name: '宫腔镜检查术', department: '妇产科', level: '二级' },
  { code: 'FCK007', name: '腹腔镜探查术', department: '妇产科', level: '二级' },
  { code: 'FCK008', name: '宫外孕手术', department: '妇产科', level: '三级' },
  { code: 'FCK009', name: '阴道前后壁修补术', department: '妇产科', level: '二级' },
  { code: 'FCK010', name: '盆底重建术', department: '妇产科', level: '三级' },

  // 眼科
  { code: 'YK001', name: '白内障超声乳化+人工晶体植入术', department: '眼科', level: '三级' },
  { code: 'YK002', name: '青光眼小梁切除术', department: '眼科', level: '二级' },
  { code: 'YK003', name: '视网膜脱离复位术', department: '眼科', level: '三级' },
  { code: 'YK004', name: '斜视矫正术', department: '眼科', level: '二级' },
  { code: 'YK005', name: '玻璃体切割术', department: '眼科', level: '四级' },
  { code: 'YK006', name: '角膜移植术', department: '眼科', level: '四级' },
  { code: 'YK007', name: '翼状胬肉切除术', department: '眼科', level: '一级' },
  { code: 'YK008', name: '眼睑下垂矫正术', department: '眼科', level: '二级' },
  { code: 'YK009', name: '泪囊鼻腔吻合术', department: '眼科', level: '二级' },
  { code: 'YK010', name: '眼眶肿瘤切除术', department: '眼科', level: '三级' },

  // 耳鼻喉科
  { code: 'EBH001', name: '扁桃体切除术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH002', name: '腺样体切除术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH003', name: '鼻中隔矫正术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH004', name: '鼻息肉切除术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH005', name: '鼻窦开放术', department: '耳鼻喉科', level: '三级' },
  { code: 'EBH006', name: '鼓膜修补术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH007', name: '人工耳蜗植入术', department: '耳鼻喉科', level: '四级' },
  { code: 'EBH008', name: '声带息肉切除术', department: '耳鼻喉科', level: '二级' },
  { code: 'EBH009', name: '喉癌根治术', department: '耳鼻喉科', level: '四级' },
  { code: 'EBH010', name: '乳突根治术', department: '耳鼻喉科', level: '三级' },

  // 口腔颌面
  { code: 'KQHM001', name: '拔牙术', department: '口腔颌面', level: '一级' },
  { code: 'KQHM002', name: '种植牙手术', department: '口腔颌面', level: '二级' },
  { code: 'KQHM003', name: '颌骨囊肿刮除术', department: '口腔颌面', level: '二级' },
  { code: 'KQHM004', name: '唇腭裂修复术', department: '口腔颌面', level: '三级' },
  { code: 'KQHM005', name: '正颌手术', department: '口腔颌面', level: '四级' },
  { code: 'KQHM006', name: '颞下颌关节手术', department: '口腔颌面', level: '三级' },
  { code: 'KQHM007', name: '腮腺切除术', department: '口腔颌面', level: '三级' },
  { code: 'KQHM008', name: '颌面部外伤清创缝合术', department: '口腔颌面', level: '二级' },
  { code: 'KQHM009', name: '舌部分切除术', department: '口腔颌面', level: '二级' },
  { code: 'KQHM010', name: '颌面骨折复位内固定术', department: '口腔颌面', level: '三级' },
];

// 手术搜索函数：支持按名称和科室模糊匹配，默认最多返回20条
export function searchSurgeries(keyword: string): SurgeryItem[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  return SURGERY_CATALOG.filter(
    (item) =>
      item.name.toLowerCase().includes(kw) ||
      item.department.toLowerCase().includes(kw) ||
      item.code.toLowerCase().includes(kw),
  ).slice(0, 20);
}
