// 手术部位字典（按解剖部位分类）
// 用于手术申请单手术部位下拉表格选择器

export interface SurgerySite {
  name: string;
  category: string;
  description: string;
}

export const SURGERY_SITES: SurgerySite[] = [
  // 腹部
  { name: '腹部', category: '腹部', description: '全腹/腹腔通用' },
  { name: '右上腹', category: '腹部', description: '肝、胆、结肠肝曲' },
  { name: '右下腹', category: '腹部', description: '阑尾、盲肠、回盲部' },
  { name: '左上腹', category: '腹部', description: '脾、胃、胰体尾' },
  { name: '左下腹', category: '腹部', description: '乙状结肠、左侧附件' },
  { name: '脐部', category: '腹部', description: '脐周、小肠' },
  { name: '上腹部', category: '腹部', description: '胃、十二指肠、肝左外叶' },
  { name: '下腹部', category: '腹部', description: '膀胱、子宫、直肠' },
  { name: '中腹部', category: '腹部', description: '小肠、肠系膜' },
  { name: '腰腹部', category: '腹部', description: '双侧腰部、升/降结肠' },

  // 胸部
  { name: '胸部', category: '胸部', description: '胸廓/胸腔通用' },
  { name: '左胸', category: '胸部', description: '左肺、左侧胸腔' },
  { name: '右胸', category: '胸部', description: '右肺、右侧胸腔' },
  { name: '前纵隔', category: '胸部', description: '胸腺、胸骨后甲状腺' },
  { name: '中纵隔', category: '胸部', description: '心脏、大血管' },
  { name: '后纵隔', category: '胸部', description: '食管、神经源性肿瘤' },

  // 头颈
  { name: '头颅', category: '头颈', description: '颅脑通用' },
  { name: '额叶', category: '头颈', description: '大脑额叶' },
  { name: '顶叶', category: '头颈', description: '大脑顶叶' },
  { name: '颞叶', category: '头颈', description: '大脑颞叶' },
  { name: '枕叶', category: '头颈', description: '大脑枕叶' },
  { name: '小脑', category: '头颈', description: '小脑半球/蚓部' },
  { name: '脑干', category: '头颈', description: '中脑/桥脑/延髓' },
  { name: '甲状腺', category: '头颈', description: '甲状腺左叶/右叶/峡部' },
  { name: '颈部', category: '头颈', description: '颈部肿块、淋巴结' },
  { name: '颌面部', category: '头颈', description: '颌骨、腮腺、颌下腺' },
  { name: '口腔', category: '头颈', description: '舌、牙龈、口底' },
  { name: '耳鼻喉', category: '头颈', description: '耳/鼻/咽喉通用' },

  // 脊柱
  { name: '颈椎', category: '脊柱', description: '颈1-颈7' },
  { name: '胸椎', category: '脊柱', description: '胸1-胸12' },
  { name: '腰椎', category: '脊柱', description: '腰1-腰5' },
  { name: '骶椎', category: '脊柱', description: '骶骨、尾骨' },
  { name: '脊柱', category: '脊柱', description: '全脊柱通用' },

  // 四肢
  { name: '肩关节', category: '上肢', description: '肩关节盂、肱骨头' },
  { name: '肘关节', category: '上肢', description: '肱骨髁、尺桡骨近端' },
  { name: '腕关节', category: '上肢', description: '腕骨、尺桡骨远端' },
  { name: '手部', category: '上肢', description: '掌骨、指骨、肌腱' },
  { name: '髋关节', category: '下肢', description: '髋臼、股骨头' },
  { name: '膝关节', category: '下肢', description: '股骨髁、胫骨平台、半月板' },
  { name: '踝关节', category: '下肢', description: '胫腓骨远端、距骨' },
  { name: '足部', category: '下肢', description: '跖骨、趾骨、跟腱' },
  { name: '上肢', category: '上肢', description: '上肢通用' },
  { name: '下肢', category: '下肢', description: '下肢通用' },

  // 泌尿生殖
  { name: '肾脏', category: '泌尿生殖', description: '左肾/右肾' },
  { name: '输尿管', category: '泌尿生殖', description: '输尿管上段/中段/下段' },
  { name: '膀胱', category: '泌尿生殖', description: '膀胱' },
  { name: '前列腺', category: '泌尿生殖', description: '前列腺' },
  { name: '睾丸', category: '泌尿生殖', description: '左侧/右侧睾丸' },
  { name: '附睾', category: '泌尿生殖', description: '左侧/右侧附睾' },
  { name: '阴茎', category: '泌尿生殖', description: '阴茎' },
  { name: '阴囊', category: '泌尿生殖', description: '阴囊' },
  { name: '腹股沟', category: '泌尿生殖', description: '腹股沟斜疝/直疝' },
  { name: '子宫', category: '泌尿生殖', description: '子宫体/子宫颈' },
  { name: '卵巢', category: '泌尿生殖', description: '左侧/右侧卵巢' },
  { name: '输卵管', category: '泌尿生殖', description: '左侧/右侧输卵管' },

  // 会阴部
  { name: '会阴部', category: '会阴部', description: '会阴区通用' },
  { name: '肛周', category: '会阴部', description: '肛门直肠周围' },
  { name: '肛门', category: '会阴部', description: '肛管' },

  // 乳腺及体表
  { name: '乳腺', category: '体表/乳腺', description: '左侧/右侧乳腺' },
  { name: '腋窝', category: '体表/乳腺', description: '左侧/右侧腋窝淋巴结' },
  { name: '体表肿物', category: '体表/乳腺', description: '脂肪瘤、纤维瘤等' },
  { name: '腹壁', category: '体表/乳腺', description: '腹壁疝、腹壁肿物' },

  // 其他
  { name: '其他', category: '其他', description: '其他部位' },
];

export const SURGERY_SITE_CATEGORIES = Array.from(
  new Set(SURGERY_SITES.map((s) => s.category)),
);
