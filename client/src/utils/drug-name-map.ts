import { loadCustomClinicDrugs } from '@client/src/utils/custom-clinic-drug-store';

const DRUG_KEY_TO_GENERIC_NAME: Record<string, string> = {
  'sodium-valproate': '丙戊酸钠',
  'magnesium-valproate': '丙戊酸镁缓释片',
  'sodium-valproate-extended': '丙戊酸钠缓释片',
  olanzapine: '奥氮平',
  risperidone: '利培酮片',
  'risperidone-tablet': '利培酮片',
  quetiapine: '喹硫平',
  aripiprazole: '阿立哌唑',
  paliperidone: '帕利哌酮',
  clozapine: '氯氮平',
  ziprasidone: '齐拉西酮',
  lurasidone: '鲁拉西酮',
  blonanserin: '布南色林',
  brexpiprazole: '布瑞哌唑',
  cariprazine: '卡利拉嗪',
  haloperidol: '氟哌啶醇',
  chlorpromazine: '氯丙嗪',
  perphenazine: '奋乃静',
  sulpiride: '舒必利',
  'lithium-carbonate': '碳酸锂',
  carbamazepine: '卡马西平',
  oxcarbazepine: '奥卡西平',
  lamotrigine: '拉莫三嗪',
  topiramate: '托吡酯',
  gabapentin: '加巴喷丁',
  fluoxetine: '氟西汀',
  sertraline: '盐酸舍曲林片',
  'sertraline-hydrochloride': '盐酸舍曲林片',
  benzhexol: '苯海索片',
  'potassium-permanganate': '高锰酸钾片',
  mupirocin: '莫匹罗星软膏',
  'testosterone-undecanoate': '十一酸睾酮软胶囊',
  'mayinglong-hemorrhoid': '马应龙麝香痔疮膏',
  lactulose: '乳果糖口服溶液',
  diosmin: '地奥司明片',
  paroxetine: '帕罗西汀',
  fluvoxamine: '氟伏沙明',
  citalopram: '西酞普兰',
  escitalopram: '艾司西酞普兰',
  venlafaxine: '文拉法辛',
  duloxetine: '度洛西汀',
  mirtazapine: '米氮平',
  trazodone: '曲唑酮',
  bupropion: '安非他酮',
  amitriptyline: '阿米替林',
  clomipramine: '氯米帕明',
  diazepam: '地西泮',
  alprazolam: '阿普唑仑',
  lorazepam: '劳拉西泮',
  clonazepam: '氯硝西泮',
  estazolam: '艾司唑仑',
  zolpidem: '唑吡坦',
  zopiclone: '佐匹克隆',
  eszopiclone: '右佐匹克隆',
  buspirone: '丁螺环酮',
  hydroxyzine: '羟嗪',
  propranolol: '普萘洛尔',
  omeprazole: '奥美拉唑',
  esomeprazole: '艾司奥美拉唑',
  pantoprazole: '泮托拉唑',
  lansoprazole: '兰索拉唑',
  rabeprazole: '雷贝拉唑',
  mosapride: '莫沙必利',
  itopride: '伊托必利',
  domperidone: '多潘立酮',
  'compound-digestive-enzymes': '复方消化酶',
  'compound-glycyrrhizin': '复方甘草酸苷',
  'vitamin-b1': '维生素B1',
  'vitamin-b6': '维生素B6',
  'vitamin-b12': '维生素B12',
  'vitamin-c': '维生素C',
  'vitamin-d': '维生素D',
  'vitamin-e': '维生素E',
  'folic-acid': '叶酸',
  sildenafil: '西地那非',
  tadalafil: '他达拉非',
  vardenafil: '伐地那非',
  finasteride: '非那雄胺',
  tamsulosin: '坦索罗辛',
  atorvastatin: '阿托伐他汀',
  rosuvastatin: '瑞舒伐他汀',
  simvastatin: '辛伐他汀',
  amlodipine: '氨氯地平',
  nifedipine: '硝苯地平',
  metoprolol: '美托洛尔',
  aspirin: '阿司匹林',
  clopidogrel: '氯吡格雷',
  warfarin: '华法林',
  metformin: '二甲双胍',
  'insulin-glargine': '甘精胰岛素',
  levothyroxine: '左甲状腺素钠',
  prednisolone: '泼尼松龙',
  dexamethasone: '地塞米松',
  'amoxicillin-clavulanate': '阿莫西林克拉维酸',
  azithromycin: '阿奇霉素',
  levofloxacin: '左氧氟沙星',
  cefixime: '头孢克肟',
  ibuprofen: '布洛芬',
  diclofenac: '双氯芬酸',
  celecoxib: '塞来昔布',
  pregabalin: '普瑞巴林',
  memantine: '美金刚',
  donepezil: '多奈哌齐',
  rivastigmine: '卡巴拉汀',
  galantamine: '加兰他敏',
  dextromethorphan: '右美沙芬',
  naltrexone: '纳曲酮',
  acamprosate: '阿坎酸',
  disulfiram: '双硫仑',
  buprenorphine: '丁丙诺啡',
  methadone: '美沙酮',
  modafinil: '莫达非尼',
  atomoxetine: '托莫西汀',
  methylphenidate: '哌甲酯',
  clonidine: '可乐定',
  guanfacine: '胍法辛',
  melatonin: '褪黑素',
  'l-theanine': '茶氨酸',
  'omega-3': 'Omega-3 脂肪酸',
  'st-johns-wort': '圣约翰草',
};

export function getCustomClinicDrugName(
  drugKey: string,
): string | undefined {
  const rawKey = (drugKey || '').trim();
  if (!rawKey || !rawKey.startsWith('custom-drug-')) return undefined;
  const list = loadCustomClinicDrugs();
  const found = list.find((d) => d.key === rawKey);
  return found?.name;
}

export function getDrugDisplayName(
  drugKey: string,
  drugName?: string,
): string {
  // custom-drug- 前缀：优先返回已有中文名，否则查自定义药物表
  if (drugKey && drugKey.startsWith('custom-drug-')) {
    if (
      drugName &&
      drugName.trim() &&
      (/[\u4e00-\u9fa5]/.test(drugName.trim()) || !drugName.trim().startsWith('custom-drug-'))
    ) {
      return drugName.trim();
    }
    const customName = getCustomClinicDrugName(drugKey);
    if (customName) return customName;
  }

  // 已有明确中文名称直接返回
  if (drugName && drugName.trim() && !/^[a-z][a-z0-9-]*$/i.test(drugName.trim())) {
    return drugName.trim();
  }

  const rawKey = (drugKey || '').trim();
  if (!rawKey) return drugName || drugKey || '';

  // 已经是中文（含中文字符）直接返回
  if (/[\u4e00-\u9fa5]/.test(rawKey)) {
    return rawKey;
  }

  const key = rawKey.toLowerCase();

  // 1. 精确匹配
  if (DRUG_KEY_TO_GENERIC_NAME[key]) {
    return DRUG_KEY_TO_GENERIC_NAME[key];
  }

  // 2. 去掉 custom- 前缀再匹配
  if (key.startsWith('custom-')) {
    const withoutCustom = key.slice(7);
    if (DRUG_KEY_TO_GENERIC_NAME[withoutCustom]) {
      return DRUG_KEY_TO_GENERIC_NAME[withoutCustom];
    }
    // 去掉 custom-drug- 前缀再匹配
    if (withoutCustom.startsWith('drug-')) {
      const withoutDrug = withoutCustom.slice(5);
      if (DRUG_KEY_TO_GENERIC_NAME[withoutDrug]) {
        return DRUG_KEY_TO_GENERIC_NAME[withoutDrug];
      }
    }
  }

  // 3. 把连字符替换成空格再匹配（先精确，再去掉 custom-）
  const spaceKey = key.replace(/-/g, ' ');
  if (DRUG_KEY_TO_GENERIC_NAME[spaceKey]) {
    return DRUG_KEY_TO_GENERIC_NAME[spaceKey];
  }
  if (spaceKey.startsWith('custom ')) {
    const withoutCustom = spaceKey.slice(7);
    if (DRUG_KEY_TO_GENERIC_NAME[withoutCustom]) {
      return DRUG_KEY_TO_GENERIC_NAME[withoutCustom];
    }
  }

  // 4. 归一化比较（去掉所有连字符/下划线/空格后匹配）
  const normKey = key.replace(/[-_\s]/g, '');
  for (const [k, v] of Object.entries(DRUG_KEY_TO_GENERIC_NAME)) {
    if (normKey === k.replace(/[-_\s]/g, '')) return v;
  }

  // 5. 兜底：返回 drugName 或原 key
  return drugName || drugKey || '';
}

export default getDrugDisplayName;
