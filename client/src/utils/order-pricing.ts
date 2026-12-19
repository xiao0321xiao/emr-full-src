/* 住院医嘱统一价格库：
   1. 药品直接复用医院药品规格库的盒/瓶单价；
   2. 护理、检查、检验、治疗、饮食、监护、手术使用医院预设项目及固定价；
   3. 无法匹配到医院预设项目的自定义医嘱，按类别兜底价计费，保证每条医嘱都有金额。 */
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import { SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { SURGERY_CATALOG } from '@client/src/data/surgery-catalog';
import { EXAM_ITEMS } from '@client/src/data/exam-items';

export type OrderFeeBucket =
  | 'generalService'
  | 'treatmentOp'
  | 'nursing'
  | 'other'
  | 'lab'
  | 'imaging'
  | 'clinical'
  | 'nonSurgery'
  | 'surgery'
  | 'westernDrug'
  | 'anesthesia';

export interface PresetOrderItem {
  key: string;
  type: string;
  name: string;
  specification: string;
  dosage: string;
  frequency: string;
  route: string;
  price: number;
  unit: string;
  feeBucket: OrderFeeBucket;
  searchText: string;
}

const FALLBACK_PRICE: Record<string, number> = {
  药品: 12,
  护理: 10,
  饮食: 15,
  监护: 20,
  检查: 50,
  检验: 30,
  治疗: 60,
  手术: 500,
  其他: 20,
};

type RawPreset = Omit<PresetOrderItem, 'searchText' | 'key'> & { key?: string };

const PRESET_NON_DRUG: RawPreset[] = [
  /* 护理 */
  { type: '护理', name: '一级护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 18, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '二级护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 12, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '三级护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 8, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '精神科监护', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 28, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '防冲动护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 15, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '保护性约束护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 20, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '测血压', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 3, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '测体温', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 2, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '测脉搏', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 2, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '测呼吸', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 2, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '测血氧饱和度', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 8, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '测血糖', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 8, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '口腔护理', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 8, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '会阴擦洗', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 10, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '留置尿管护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 12, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '压疮护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 15, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '翻身拍背', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 8, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '静脉输液护理', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 12, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '肌肉注射护理', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 6, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '皮下注射护理', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 5, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '皮试观察', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 10, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '吸氧护理', specification: '-', dosage: '-', frequency: '每小时', route: '-', price: 6, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '雾化吸入护理', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 10, unit: '次', feeBucket: 'nursing' },
  { type: '护理', name: '记录出入量', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 5, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '晨晚间护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 8, unit: '日', feeBucket: 'nursing' },
  { type: '护理', name: '气垫床护理', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 10, unit: '日', feeBucket: 'nursing' },

  /* 检查 */
  { type: '检查', name: '心电图', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 25, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '脑电图', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 120, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '头颅CT', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 280, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '头颅MRI', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 550, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '胸部正位片', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 60, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '腹部B超', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 120, unit: '次', feeBucket: 'imaging' },
  { type: '检查', name: '心理测评', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 60, unit: '次', feeBucket: 'clinical' },
  { type: '检查', name: '精神科检查', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 40, unit: '次', feeBucket: 'clinical' },

  /* 检验 */
  { type: '检验', name: '血常规', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 25, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '尿常规', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 22, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '肝功能', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 60, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '肾功能', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 45, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '电解质', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 30, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '空腹血糖', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 8, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '凝血功能', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 50, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '甲状腺功能', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 120, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '血药浓度', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 150, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '心肌酶', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 65, unit: '项', feeBucket: 'lab' },
  { type: '检验', name: '血脂', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 55, unit: '项', feeBucket: 'lab' },

  /* 治疗 */
  { type: '治疗', name: '心理治疗', specification: '个体', dosage: '-', frequency: '每次', route: '-', price: 80, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '认知行为治疗', specification: '个体', dosage: '-', frequency: '每次', route: '-', price: 100, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '团体心理治疗', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 50, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '音乐治疗', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 40, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '工娱治疗', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 30, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '康复训练', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 50, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '无抽搐电休克治疗', specification: 'MECT', dosage: '-', frequency: '每次', route: '-', price: 600, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '雾化吸入', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 20, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '氧气吸入', specification: '-', dosage: '-', frequency: '每小时', route: '-', price: 8, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '伤口换药', specification: '小', dosage: '-', frequency: '每次', route: '-', price: 30, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '导尿', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 60, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '灌肠', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 50, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '心电监测', specification: '-', dosage: '-', frequency: '每小时', route: '-', price: 30, unit: '日', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '血氧饱和度监测', specification: '-', dosage: '-', frequency: '每小时', route: '-', price: 8, unit: '次', feeBucket: 'nonSurgery' },
  { type: '治疗', name: '血糖监测', specification: '-', dosage: '-', frequency: '每次', route: '-', price: 8, unit: '次', feeBucket: 'nonSurgery' },

  /* 饮食 */
  { type: '饮食', name: '普食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 15, unit: '日', feeBucket: 'other' },
  { type: '饮食', name: '半流食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 18, unit: '日', feeBucket: 'other' },
  { type: '饮食', name: '流食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 15, unit: '日', feeBucket: 'other' },
  { type: '饮食', name: '糖尿病饮食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 20, unit: '日', feeBucket: 'other' },
  { type: '饮食', name: '低盐饮食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 18, unit: '日', feeBucket: 'other' },
  { type: '饮食', name: '鼻饲饮食', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 30, unit: '日', feeBucket: 'other' },

  /* 监护 */
  { type: '监护', name: '心电监护', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 30, unit: '日', feeBucket: 'other' },
  { type: '监护', name: '血氧监测', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 12, unit: '日', feeBucket: 'other' },
  { type: '监护', name: '精神科防走失监护', specification: '-', dosage: '-', frequency: '每日', route: '-', price: 28, unit: '日', feeBucket: 'other' },

  /* 手术相关 */
  { type: '手术', name: '电休克治疗', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 600, unit: '次', feeBucket: 'surgery' },
  { type: '手术', name: '麻醉', specification: '-', dosage: '-', frequency: '一次', route: '-', price: 300, unit: '次', feeBucket: 'anesthesia' },
];

function normalizeText(value: string): string {
  return String(value || '')
    .replace(/\s+/g, '')
    .replace(/[，,。；;：:（）()【】\[\]\/\\_\-]/g, '')
    .toLowerCase();
}

function coreDrugName(value: string): string {
  return normalizeText(value)
    .replace(/^(盐酸|硫酸|枸橼酸|马来酸|琥珀酸|氢溴酸|醋酸|甲磺酸|富马酸|苯磺酸|酒石酸|葡萄糖酸|乳酸|氯化|碳酸)/, '')
    .replace(/(缓释片|控释片|分散片|肠溶片|薄膜衣片|片|胶囊|注射液|注射剂|颗粒|口服液|糖浆|乳膏|凝胶|喷雾剂|滴剂|贴剂|栓|混悬液|滴眼液)$/, '');
}

function labelOf(item: PresetOrderItem): string {
  const spec = item.specification && item.specification !== '-' ? ` ${item.specification}` : '';
  return `${item.name}${spec}`;
}

function drugToPreset(drug: DrugSpecItem): PresetOrderItem {
  const item: PresetOrderItem = {
    key: `drug:${drug.id}`,
    type: '药品',
    name: drug.genericName,
    specification: drug.spec,
    dosage: drug.defaultDosage,
    frequency: drug.defaultFrequency,
    route: drug.defaultUsage,
    price: Number(drug.price) || 0,
    unit: drug.unit,
    feeBucket: 'westernDrug',
    searchText: normalizeText(`${drug.genericName}${drug.brandName}${drug.spec}${drug.manufacturer}`),
  };
  return item;
}

let drugPresetCache: PresetOrderItem[] | null = null;
function drugPresets(): PresetOrderItem[] {
  if (!drugPresetCache) drugPresetCache = DRUG_SPEC_LIST.map(drugToPreset);
  return drugPresetCache;
}

const nonDrugPresets: PresetOrderItem[] = PRESET_NON_DRUG.map((item, index) => ({
  ...item,
  key: `preset:${index}`,
  searchText: normalizeText(`${item.name}${item.type}${item.specification}`),
}));

const SURGERY_GRADE_PRICE: Record<string, number> = { 一级: 800, 二级: 1500, 三级: 3000, 四级: 5000 };

/** 量表目录：医院在用的全部量表（含别名），开「量表检查」时逐条可选 */
const scalePresets: PresetOrderItem[] = SCALE_LIST_FOR_EXAM.map((scale) => ({
  key: `scale:${scale.key}`,
  type: '量表',
  name: scale.name,
  specification: '心理量表',
  dosage: '-',
  frequency: '一次',
  route: '-',
  price: Number(scale.price) > 0 ? Number(scale.price) : 50,
  unit: '次',
  feeBucket: 'clinical',
  searchText: normalizeText(`${scale.name}${scale.key}${(scale.aliases || []).join('')}量表测评心理测评`),
}));

/** 手术目录：ICD-9-CM-3 全量手术库（含变性/性别肯定手术及别名） */
const surgeryPresets: PresetOrderItem[] = SURGERY_CATALOG.map((surgery) => ({
  key: `surg:${surgery.id}`,
  type: '手术',
  name: surgery.name,
  specification: `${surgery.system}·${surgery.grade}`,
  dosage: '-',
  frequency: '一次',
  route: '-',
  price: Number(surgery.price) > 0 ? Number(surgery.price) : SURGERY_GRADE_PRICE[surgery.grade] || 2000,
  unit: '次',
  feeBucket: /麻醉/.test(surgery.name) ? 'anesthesia' : 'surgery',
  searchText: normalizeText(`${surgery.name}${surgery.icd9Code}${surgery.chapter}${surgery.system}${(surgery.aliases || []).join('')}`),
}));

/** 检查/检验目录：医院检验检查项目全量库 */
const examPresets: PresetOrderItem[] = EXAM_ITEMS.map((exam) => {
  const isLab = exam.type === 'lab';
  return {
    key: `exam:${exam.id}`,
    type: isLab ? '检验' : '检查',
    name: exam.name,
    specification: [exam.category, exam.subCategory].filter(Boolean).join('·') || '-',
    dosage: '-',
    frequency: '一次',
    route: '-',
    price: Number(exam.price) > 0 ? Number(exam.price) : isLab ? 30 : 120,
    unit: exam.unit || '次',
    feeBucket: isLab ? 'lab' : 'imaging',
    searchText: normalizeText(`${exam.name}${exam.code}${exam.category}${exam.subCategory || ''}${(exam.aliases || []).join('')}`),
  };
});

let fullPresetCache: PresetOrderItem[] | null = null;

/** 全院项目库：药品规格 + 量表 + 手术 + 检查/检验 + 护理/治疗等项目，按 类型|名称|规格 去重 */
function allPresets(): PresetOrderItem[] {
  if (fullPresetCache) return fullPresetCache;
  const pool = [...drugPresets(), ...nonDrugPresets, ...scalePresets, ...surgeryPresets, ...examPresets];
  const seen = new Set<string>();
  const deduped: PresetOrderItem[] = [];
  for (const item of pool) {
    if (!item.name || !String(item.name).trim()) continue;
    const key = `${item.type}|${normalizeText(item.name)}|${normalizeText(item.specification)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  fullPresetCache = deduped;
  return deduped;
}

export function listPresetOrderItems(type?: string): PresetOrderItem[] {
  const all = !type || type === '全部' ? allPresets() : allPresets().filter((item) => item.type === type);
  return all.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
}

export function presetItemLabel(item: PresetOrderItem): string {
  return `${labelOf(item)}　¥${Number(item.price).toFixed(2)}/${item.unit}`;
}

/** 按关键词列表检索医院项目库（AI 不可用时的本地兜底推荐用）：命中关键词越多、名称越长越靠前 */
export function searchPresetOrderItems(keywords: string[], type?: string, limit = 10): PresetOrderItem[] {
  const words = keywords.map((w) => normalizeText(w)).filter((w) => w.length >= 2);
  if (words.length === 0) return [];
  const pool = type ? listPresetOrderItems(type) : allPresets();
  const scored: Array<{ item: PresetOrderItem; score: number }> = [];
  for (const item of pool) {
    if (!item.name) continue;
    let score = 0;
    for (const w of words) {
      if (item.searchText.includes(w) || normalizeText(item.name).includes(w)) score += 10 + w.length;
    }
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score || a.item.name.length - b.item.name.length);
  const out: PresetOrderItem[] = [];
  const seen = new Set<string>();
  for (const { item } of scored) {
    const key = `${item.type}|${item.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export function findPresetOrderItem(name: string, type?: string): PresetOrderItem | undefined {
  const text = normalizeText(name);
  if (!text) return undefined;
  const pool = type ? listPresetOrderItems(type) : allPresets();
  let best: { item: PresetOrderItem; score: number } | null = null;
  for (const item of pool) {
    const itemText = normalizeText(labelOf(item));
    let score = 0;
    if (itemText === text) score = 1000;
    else if (text === normalizeText(item.name)) score = 800 + item.name.length;
    else if (text.includes(itemText) || itemText.includes(text)) score = 200 + Math.min(itemText.length, text.length);
    else if (item.searchText.includes(text) || text.includes(normalizeText(item.name))) score = 160 + Math.min(item.name.length, text.length);
    else {
      const core = coreDrugName(name);
      const itemCore = coreDrugName(item.name);
      if (core.length >= 2 && itemCore.length >= 2 && (core.includes(itemCore) || itemCore.includes(core))) {
        score = 100 + Math.min(core.length, itemCore.length);
      }
    }
    if (score > 0 && (!best || score > best.score)) best = { item, score };
  }
  return best?.item;
}

export function resolveOrderPrice(name: string, type?: string, explicitPrice?: number): number {
    const explicit = Number(explicitPrice);
  if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit * 100) / 100;
  const preset = findPresetOrderItem(name, type);
  if (preset) return preset.price;
  return FALLBACK_PRICE[String(type || '')] || FALLBACK_PRICE['其他'];
}

export function orderFeeBucket(type?: string, name?: string): OrderFeeBucket {
  const t = String(type || '');
  if (t === '药品') return 'westernDrug';
  if (t === '护理') return 'nursing';
  if (t === '检验') return 'lab';
  if (t === '检查') return /CT|MRI|磁共振|X线|胸片|超声|B超|心电图|脑电图/.test(String(name || '')) ? 'imaging' : 'clinical';
  if (t === '量表') return 'clinical';
  if (t === '治疗') return 'nonSurgery';
  if (t === '手术') return /麻醉/.test(String(name || '')) ? 'anesthesia' : 'surgery';
  if (t === '饮食' || t === '监护') return 'other';
  return 'other';
}

export function formatMoney(value: number): string {
  return Number(value || 0).toFixed(2);
}

export interface OrderFeeTotals {
  total: number;
  generalService: number;
  treatmentOp: number;
  nursing: number;
  other: number;
  lab: number;
  imaging: number;
  clinical: number;
  nonSurgery: number;
  surgery: number;
  westernDrug: number;
  anesthesia: number;
}

export function emptyFeeTotals(): OrderFeeTotals {
  return {
    total: 0,
    generalService: 0,
    treatmentOp: 0,
    nursing: 0,
    other: 0,
    lab: 0,
    imaging: 0,
    clinical: 0,
    nonSurgery: 0,
    surgery: 0,
    westernDrug: 0,
    anesthesia: 0,
  };
}

/* ============================ 长期医嘱按日计费 ============================
   规则：长期医嘱（尤其护理/监护类，如「精神科防走失监护 每日一次」）按天累计计费，
   开嘱当天算 1 天，之后每天 +1；停嘱当天仍计费，退药/作废不计费。
   临时医嘱、一次性项目（检查/检验/手术/量表）仍按单次计费。 */

const CANCEL_STATUS = new Set(['cancelled', 'void', 'canceled', '已作废', '作废']);
const DAY_BILL_FREQ_RE = /(每日|每天|每晚|每晨|每\d+小时|分时段|持续|q\s*d|q\s*n|q\s*h|b\s*i\s*d|t\s*i\s*d|q\s*i\s*d|q\s*8h|q\s*12h|q\s*6h|q\s*4h|bid|tid|qid|qd|qn|q8h|q12h|q6h|q4h)/i;

export interface DailyBillInput {
  orderType?: string;
  status?: string;
  frequency?: string;
  price?: number;
  startTime?: string;
  stopTime?: string;
}

/* 解析 'YYYY-MM-DD HH:mm' / ISO / 时间戳，取当天 0 点，避免时区与时分误差 */
function parseOrderDate_(value?: string): Date | null {
  if (!value) return null;
  const text = String(value).trim();
  const m = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/* 是否按日计费：长期医嘱 + 每日频次 + 未作废 */
export function isDailyBilledOrder(order: DailyBillInput): boolean {
  const orderType = String(order.orderType || '').toLowerCase();
  if (!(orderType === 'long_term' || orderType === 'long-term' || orderType === '长期')) return false;
  if (CANCEL_STATUS.has(String(order.status || '').toLowerCase())) return false;
  const freq = String(order.frequency || '');
  /* 没有频次时：护理/监护类长期医嘱默认按日计费，其余按单次 */
  if (!freq.trim() || freq.trim() === '-') return false;
  return DAY_BILL_FREQ_RE.test(freq);
}

/* 已计费天数：开嘱日 ~ (停嘱日或今天)，两端都算，至少 1 天 */
export function billedDayCount(order: DailyBillInput, today?: Date): number {
  const start = parseOrderDate_(order.startTime);
  if (!start) return 1;
  const stop = parseOrderDate_(order.stopTime);
  const now = today ? new Date(today.getFullYear(), today.getMonth(), today.getDate()) : (() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  })();
  const end = stop && stop.getTime() < now.getTime() ? stop : now;
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  return days > 0 ? days : 1;
}

/* 医嘱应计金额：按日计费的按 单价 × 天数，其余按单价单次 */
export function orderAccruedAmount(order: DailyBillInput, today?: Date): number {
  const price = Number(order.price) || 0;
  if (price <= 0) return 0;
  if (!isDailyBilledOrder(order)) return price;
  const days = billedDayCount(order, today);
  return Math.round(price * days * 100) / 100;
}

/* 列表用：{ amount, days }，便于界面展示「¥xx（N天）」 */
export function orderAmountDetail(order: DailyBillInput, today?: Date): { amount: number; days: number; daily: boolean } {
  const daily = isDailyBilledOrder(order);
  const days = daily ? billedDayCount(order, today) : 1;
  const price = Number(order.price) || 0;
  const amount = daily ? Math.round(price * days * 100) / 100 : price;
  return { amount, days, daily };
}

export function sumOrderFees(orders: Array<{ content?: string; orderCategory?: string; price?: number; status?: string; orderType?: string; startTime?: string; stopTime?: string; frequency?: string }>): OrderFeeTotals {
  const totals = emptyFeeTotals();
  for (const order of orders) {
    if (String(order.status || '') === 'cancelled') continue;
    const typeMap: Record<string, string> = {
      drug: '药品',
      nursing: '护理',
      diet: '饮食',
      monitor: '监护',
      examination: '检查',
      treatment: '治疗',
    };
    const type = typeMap[String(order.orderCategory || '')] || '其他';
    /* 历史医嘱落库时还没有价格字段：按医院预设价/药品包装价补齐，保证病案首页费用不漏项。 */
    const basePrice = Number(order.price) > 0
      ? Number(order.price)
      : resolveOrderPrice(String(order.content || ''), type);
    if (basePrice <= 0) continue;
    /* 长期每日医嘱按已执行天数累计，避免病案首页费用只算一天 */
    const price = orderAccruedAmount({
      orderType: order.orderType,
      status: order.status,
      frequency: order.frequency,
      price: basePrice,
      startTime: order.startTime,
      stopTime: order.stopTime,
    });
    const bucket = orderFeeBucket(type, order.content);
    totals[bucket] += price;
    totals.total += price;
  }
  return {
    ...totals,
    total: Math.round(totals.total * 100) / 100,
  };
}
