export interface SurgeryAnesthesiaRule {
  keywords: string[];
  recommendedAnesthesia: string;
  suggestedPosition?: string;
}

export const SURGERY_ANESTHESIA_RULES: SurgeryAnesthesiaRule[] = [
  {
    keywords: ['mect', '无抽搐电休克', '精神科mect', '电休克治疗'],
    recommendedAnesthesia: '静脉全身麻醉（基础麻醉）',
  },
  {
    keywords: ['开颅', '颅内', '脑肿瘤', '脑出血', '脑外科', '神经外科', '脑部手术', '颅脑'],
    recommendedAnesthesia: '全身麻醉（气管插管）',
    suggestedPosition: '仰卧位/侧卧位/俯卧位（依术式）',
  },
  {
    keywords: ['腹腔', '胃肠', '肝胆', '胰腺', '脾', '阑尾', '胆囊', '疝修补', '剖腹', '腹腔镜', '胃癌', '结肠癌', '直肠癌', '胆道'],
    recommendedAnesthesia: '全身麻醉（气管插管）',
    suggestedPosition: '仰卧位',
  },
  {
    keywords: ['骨科', '四肢', '骨折', '关节', '脊柱', '肱骨', '股骨', '胫腓骨', '桡骨', '尺骨', '髌骨', '人工关节', '椎间盘'],
    recommendedAnesthesia: '椎管内麻醉',
    suggestedPosition: '侧卧位/俯卧位（依术式）',
  },
  {
    keywords: ['体表肿物', '清创缝合', '包皮', '腋臭', '皮脂腺', '脂肪瘤', '拔甲', '腱鞘囊肿', '皮肤良性肿瘤', '脓肿切开'],
    recommendedAnesthesia: '局部麻醉',
    suggestedPosition: '依部位而定',
  },
  {
    keywords: ['内镜', '胃镜', '肠镜', '支气管镜', '宫腔镜', '膀胱镜', '结肠镜', '十二指肠镜', 'ERCP'],
    recommendedAnesthesia: '静脉麻醉',
    suggestedPosition: '侧卧位/截石位（依术式）',
  },
  {
    keywords: ['剖宫产', '妇科', '子宫', '卵巢', '宫颈', '宫外孕', '卵巢囊肿', '子宫肌瘤', '全子宫', '附件'],
    recommendedAnesthesia: '椎管内麻醉',
    suggestedPosition: '仰卧位（左倾）',
  },
  {
    keywords: ['胸腔', '肺叶', '食道', '纵隔', '开胸', '肺癌', '食管癌', '肺大疱', '胸膜', '胸廓'],
    recommendedAnesthesia: '全身麻醉（双腔气管插管）',
    suggestedPosition: '侧卧位',
  },
  {
    keywords: ['儿童', '小儿', '不配合', '婴幼儿', '儿科'],
    recommendedAnesthesia: '基础麻醉',
  },
  {
    keywords: ['介入', '冠脉造影', '射频消融', '介入治疗', '支架植入', 'PCI', '心导管'],
    recommendedAnesthesia: '局部麻醉',
    suggestedPosition: '仰卧位',
  },
  {
    keywords: ['甲状腺', '颈部', '乳腺', '甲亢', '甲癌', '乳腺癌', '乳腺肿物', '甲状旁腺'],
    recommendedAnesthesia: '全身麻醉（气管插管）',
    suggestedPosition: '仰卧位，颈后仰',
  },
  {
    keywords: ['眼科', '白内障', '青光眼', '玻璃体', '视网膜', '斜视', '泪道', '眼外伤'],
    recommendedAnesthesia: '表面麻醉',
    suggestedPosition: '仰卧位',
  },
  {
    keywords: ['耳鼻喉', '扁桃体', '腺样体', '鼻窦', '中耳炎', '鼓膜', '喉', '鼻息肉', '鼻中隔', '乳突'],
    recommendedAnesthesia: '全身麻醉（气管插管）',
    suggestedPosition: '仰卧位，头后仰',
  },
  {
    keywords: ['口腔', '拔牙', '种植牙', '颌骨', '颌面', '智齿', '腮腺', '颌下腺'],
    recommendedAnesthesia: '局部麻醉',
  },
  {
    keywords: ['泌尿外科', '前列腺', '肾', '膀胱', '输尿管', '肾结石', '肾肿瘤', '前列腺增生', '膀胱肿瘤', '精索'],
    recommendedAnesthesia: '椎管内麻醉',
    suggestedPosition: '截石位/侧卧位（依术式）',
  },
  {
    keywords: ['痔疮', '肛瘘', '肛周', '肛裂', '肛周脓肿', '直肠息肉'],
    recommendedAnesthesia: '椎管内麻醉',
    suggestedPosition: '截石位/侧卧位',
  },
  {
    keywords: ['整形', '美容', '双眼皮', '隆鼻', '吸脂', '隆胸', '除皱', '眼袋', '自体脂肪'],
    recommendedAnesthesia: '局部麻醉',
    suggestedPosition: '仰卧位',
  },
];

export function matchAnesthesiaBySurgery(surgeryName: string): {
  recommended: string | null;
  position: string | null;
  matched: boolean;
} {
  if (!surgeryName || !surgeryName.trim()) {
    return { recommended: null, position: null, matched: false };
  }
  const lower = surgeryName.toLowerCase();
  for (const rule of SURGERY_ANESTHESIA_RULES) {
    for (const kw of rule.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return {
          recommended: rule.recommendedAnesthesia,
          position: rule.suggestedPosition ?? null,
          matched: true,
        };
      }
    }
  }
  return { recommended: null, position: null, matched: false };
}
