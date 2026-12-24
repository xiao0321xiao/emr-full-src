/**
 * AI 医嘱/处方剂量校准：把模型给出的剂量、频次与本地药品规格库对齐。
 *
 * 只做“可实现性”校验，不引入任何说明书药理上限：
 * 1. 剂量必须能由该药某个在库规格（或该规格的 1/4、1/2、1、2 倍）实现，
 *    超出「最小规格×1/4 ～ 最大规格×2」即视为不可实现，按最近规格校正；
 * 2. 单位必须与规格单位一致（mg/g 归一到 mg，片/粒/袋/支/单位按原样比较）；
 * 3. 频次无法识别时回落到该药库内默认频次；
 * 4. 库内查不到的药品不改动，只标注需人工核对。
 * 所有校正都记录在 normalized 里，供医生在勾选弹窗上确认。
 */

import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import type { AiOrderSuggestion } from './ai-orders';
import { resolveOrderPrice } from './order-pricing';

const AI_CATEGORY_TO_ORDER_TYPE: Record<string, string> = {
  药物治疗: '药品',
  护理常规: '护理',
  护理: '护理',
  饮食: '饮食',
  检查化验: '检查',
  检查: '检查',
  检验: '检验',
  化验: '检验',
  量表: '量表',
  心理量表: '量表',
  心理测评: '量表',
  手术相关: '手术',
  手术: '手术',
  术前准备: '手术',
  监护: '监护',
  治疗: '治疗',
  其他: '其他',
};

/** 「检查化验」这一类里同时混着检查、检验和心理量表：按项目名细分，避免量表被标成药品 */
export const classifyAiOrderType = (category: string, content: string): string => {
  const mapped = AI_CATEGORY_TO_ORDER_TYPE[String(category || '').trim()];
  if (mapped && mapped !== '检查') return mapped;
  const text = String(content || '');
  if (/量表|问卷|自评|他评|测评|心理测查|评定表|筛查表/.test(text)) return '量表';
  if (/血|尿|便|粪|痰|生化|常规|培养|涂片|抗体|抗原|免疫|凝血|肝肾功|电解质|血糖|血脂|甲功|激素|微生物|PCR/.test(text)) return '检验';
  if (/CT|核磁|MRI|B超|彩超|超声|X线|胸片|DR|心电|脑电|肌电|内镜|胃镜|肠镜|造影|影像|放射|X光/.test(text)) return '检查';
  return mapped || '其他';
};

interface Amount {
  /** 归一到基准单位后的数值 */
  value: number;
  /** 基准单位（mg / ml / 片 / 粒 / 袋 / 支 / 单位） */
  base: string;
  /** 原始文本 */
  raw: string;
}

const UNIT_MAP: Array<{ re: string; base: string; factor: number }> = [
  { re: 'mg|毫克', base: 'mg', factor: 1 },
  { re: 'g|克', base: 'mg', factor: 1000 },
  { re: 'μg|ug|mcg|微克', base: 'mg', factor: 0.001 },
  { re: 'ml|毫升', base: 'ml', factor: 1 },
  { re: '片', base: '片', factor: 1 },
  { re: '粒', base: '粒', factor: 1 },
  { re: '袋', base: '袋', factor: 1 },
  { re: '支', base: '支', factor: 1 },
  { re: '单位|IU|iu', base: '单位', factor: 1 },
];

const AMOUNT_RE = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(${UNIT_MAP.map((u) => u.re).join('|')})`, 'i');

function parseAmount(text?: string): Amount | null {
  if (!text) return null;
  const m = String(text).match(AMOUNT_RE);
  if (!m) return null;
  const rawUnit = m[2].toLowerCase();
  const unit = UNIT_MAP.find((u) => new RegExp(`^(${u.re})$`, 'i').test(rawUnit) || u.re.split('|').includes(rawUnit));
  if (!unit) return null;
  return { value: Number(m[1]) * unit.factor, base: unit.base, raw: m[0] };
}

function textAmount(spec: string): Amount | null {
  // 规格可能形如 "100ml:0.2g"，取冒号后的有效成分量
  const raw = String(spec || '');
  const after = raw.includes(':') ? raw.split(':').pop() || '' : raw;
  return parseAmount(after) || parseAmount(raw);
}

function specAmount(drug: DrugSpecItem): Amount | null {
  return textAmount(String(drug.spec || ''));
}

function fmt(value: number, base: string): string {
  const v = Math.round(value * 1000) / 1000;
  return `${v}${base}`;
}

const FREQ_KNOWN = /每日[一二三四1-4]次|每日一次|每日二次|每日三次|每日四次|每晚|睡前|qhs|qd|bid|tid|qid|每[0-9]+小时|每[一二三四]?[0-9]*小时|必要时|prn|每周|顿服|一次|持续|st\.?|qn|q8h|q12h|q6h|静脉滴注|静滴|静注|肌注|皮下/i;

/** 每日给药次数对应的标准频次写法（与药品库默认频次同一格式） */
const FREQ_BY_TIMES: Record<number, string> = {
  1: '每日1次(QD)',
  2: '每日2次(BID)',
  3: '每日3次(TID)',
  4: '每日4次(QID)',
};

/** 模型常把频次写成纯数字（1/2/3/4 或 一/二/三/四，可能带「次」「每日」前缀），
 *  这里按每日给药次数还原成标准写法，避免被当成无法识别而回落到药品库默认值。 */
function freqFromTimes(raw: string): string | null {
  const s = String(raw || '').trim().replace(/[（(].*?[)）]/g, '').replace(/\s+/g, '');
  if (!s) return null;
  const m = s.match(/^(?:每(?:日|天)|一(?:日|天)|1日)?([1-4一二三四])(?:次)?(?:\/(?:日|天|d))?$/i);
  if (!m) return null;
  const cn: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4 };
  const n = cn[m[1]] ?? Number(m[1]);
  return FREQ_BY_TIMES[n] || null;
}

const SALT_PREFIX = /^(盐酸|硫酸|枸橼酸|马来酸|琥珀酸|氢溴酸|醋酸|甲磺酸|富马酸|苯磺酸|酒石酸|葡萄糖酸|乳酸|氯化|碳酸)/;
const FORM_SUFFIX = /(缓释片|控释片|分散片|肠溶片|薄膜衣片|片|胶囊|注射液|注射剂|颗粒|口服液|糖浆|乳膏|凝胶|喷雾剂|滴剂|贴剂|栓|混悬液|滴眼液)$/;

/** 去掉盐根与剂型后的核心药名，用于「盐酸舍曲林片」对「舍曲林片」这类简称匹配 */
function coreName(name: string): string {
  return String(name || '').replace(SALT_PREFIX, '').replace(FORM_SUFFIX, '');
}

/** 在药品规格库中找该条医嘱对应的药（同名通用名/商品名优先，取匹配最长的） */
function findDrug(content: string): DrugSpecItem | null {
  const text = String(content || '');
  if (!text) return null;
  let best: { drug: DrugSpecItem; score: number } | null = null;
  const textCore = coreName(text);
  for (const d of DRUG_SPEC_LIST) {
    let score = 0;
    if (d.genericName && text.includes(d.genericName)) score = 100 + d.genericName.length;
    else if (d.brandName && d.brandName.length >= 2 && text.includes(d.brandName)) score = 60 + d.brandName.length;
    else {
      const dc = coreName(d.genericName);
      if (dc.length >= 3 && (text.includes(dc) || (textCore.length >= 3 && textCore.includes(dc)))) {
        score = 30 + dc.length;
      }
    }
    if (score > 0 && (!best || score > best.score)) best = { drug: d, score };
  }
  return best ? best.drug : null;
}

function sameGeneric(drug: DrugSpecItem): DrugSpecItem[] {
  const list = DRUG_SPEC_LIST.filter((d) => d.genericName === drug.genericName);
  return list.length ? list : [drug];
}

/**
 * 按最终剂量挑选最贴合的规格/厂家：
 * 剂量恰好等于规格量 > 剂量为规格整数倍 > 与规格差值最小；无剂量时取库内默认规格。
 */
function pickSpec(specs: DrugSpecItem[], dosageText: string): DrugSpecItem {
  const withAmount = specs
    .map((drug) => ({ drug, amount: specAmount(drug) }))
    .filter((x): x is { drug: DrugSpecItem; amount: Amount } => Boolean(x.amount));
  if (withAmount.length === 0) return specs[0];

  const ai = parseAmount(dosageText);
  if (!ai) {
    const byDefault = withAmount.find((x) => x.drug.defaultDosage === dosageText);
    return (byDefault || withAmount[0]).drug;
  }

  const sameBase = withAmount.filter((x) => x.amount.base === ai.base);
  if (sameBase.length === 0) return withAmount[0].drug;

  const exact = sameBase.find((x) => Math.abs(x.amount.value - ai.value) < 1e-6);
  if (exact) return exact.drug;

  const multiples = sameBase.filter((x) => {
    const ratio = ai.value / x.amount.value;
    return ratio >= 1 && Math.abs(ratio - Math.round(ratio)) < 1e-6;
  });
  if (multiples.length > 0) {
    return multiples.sort((a, b) => b.amount.value - a.amount.value)[0].drug;
  }

  return sameBase.sort(
    (a, b) => Math.abs(a.amount.value - ai.value) - Math.abs(b.amount.value - ai.value),
  )[0].drug;
}

/**
 * 按剂量在任意「强度 + 厂家」规格表里选最贴合的规格（门诊处方规格表复用）。
 * 规则与 pickSpec 相同：剂量恰等 > 整数倍 > 差值最小；无剂量取第一条。
 */
export function pickSpecByDose<T extends { strength: string }>(items: T[], dosageText?: string): T | undefined {
  if (!items.length) return undefined;
  const withAmount = items
    .map((item) => ({ item, amount: textAmount(item.strength) }))
    .filter((x): x is { item: T; amount: Amount } => Boolean(x.amount));
  if (withAmount.length === 0) return items[0];

  const ai = parseAmount(dosageText);
  if (!ai) return withAmount[0].item;

  const sameBase = withAmount.filter((x) => x.amount.base === ai.base);
  if (sameBase.length === 0) return withAmount[0].item;

  const exact = sameBase.find((x) => Math.abs(x.amount.value - ai.value) < 1e-6);
  if (exact) return exact.item;

  const multiples = sameBase.filter((x) => {
    const ratio = ai.value / x.amount.value;
    return ratio >= 1 && Math.abs(ratio - Math.round(ratio)) < 1e-6;
  });
  if (multiples.length > 0) {
    return multiples.sort((a, b) => b.amount.value - a.amount.value)[0].item;
  }

  return sameBase.sort(
    (a, b) => Math.abs(a.amount.value - ai.value) - Math.abs(b.amount.value - ai.value),
  )[0].item;
}

export function normalizeAiDrugSuggestion(s: AiOrderSuggestion): AiOrderSuggestion {
  const orderType = classifyAiOrderType(s.category, s.content);
  const price = resolveOrderPrice(s.content, orderType, s.price);
  if (s.category !== '药物治疗') {
    return { ...s, price };
  }
  const drug = findDrug(s.content);
  if (!drug) {
    return {
      ...s,
      price,
      normalized: ['未在药品规格库匹配到该药，剂量需人工核对'],
    };
  }

  const notes: string[] = [];
  const specs = sameGeneric(drug);
  const amounts = specs
    .map((d) => ({ drug: d, amount: specAmount(d) }))
    .filter((x): x is { drug: DrugSpecItem; amount: Amount } => Boolean(x.amount));

  let dosage = (s.dosage || '').trim();
  if (!dosage || dosage === '-') {
    if (drug.defaultDosage) {
      dosage = drug.defaultDosage;
      notes.push(`AI 未给剂量，已按药品库默认用量补为 ${dosage}`);
    }
  } else if (amounts.length > 0) {
    const ai = parseAmount(dosage);
    if (!ai) {
      dosage = drug.defaultDosage || dosage;
      notes.push(`剂量「${s.dosage}」无法解析，已按药品库默认用量改为 ${dosage}`);
    } else {
      const sameBase = amounts.filter((x) => x.amount.base === ai.base);
      if (sameBase.length === 0) {
        const fallback = amounts[0];
        dosage = fallback.drug.defaultDosage || fmt(fallback.amount.value, fallback.amount.base);
        notes.push(`剂量单位「${ai.base}」与规格单位「${fallback.amount.base}」不一致，已按药品库改为 ${dosage}`);
      } else {
        const min = Math.min(...sameBase.map((x) => x.amount.value));
        const max = Math.max(...sameBase.map((x) => x.amount.value));
        const exact = sameBase.some((x) => Math.abs(x.amount.value - ai.value) < 1e-6);
        if (!exact && (ai.value < min * 0.25 || ai.value > max * 2)) {
          const target = sameBase.find((x) => x.amount.value === max) || sameBase[0];
          dosage = target.drug.defaultDosage || fmt(target.amount.value, target.amount.base);
          notes.push(`剂量 ${ai.raw} 超出该药在库规格可实现范围（${fmt(min, ai.base)}～${fmt(max * 2, ai.base)}/次），已按 ${dosage} 校正`);
        }
      }
    }
  }

  let frequency = (s.frequency || '').trim();
  if (!frequency || frequency === '-') {
    if (drug.defaultFrequency) {
      frequency = drug.defaultFrequency;
      notes.push(`AI 未给频次，已按药品库默认频次补为 ${frequency}`);
    }
  } else {
    const byTimes = freqFromTimes(frequency);
    if (byTimes) {
      frequency = byTimes;
    } else if (!FREQ_KNOWN.test(frequency)) {
      const fallback = drug.defaultFrequency;
      if (fallback) {
        notes.push(`频次「${s.frequency}」无法识别，已按药品库默认频次改为 ${fallback}`);
        frequency = fallback;
      }
    }
  }

  let route = (s.route || '').trim();
  if (!route || route === '-') {
    route = drug.defaultUsage || '';
  }

  // 按最终剂量选出规格与厂家，勾选后直接带出，避免落库时规格为空
  const picked = pickSpec(specs, dosage);
  const pickedAmount = specAmount(picked);
  // 剂量与在库片剂强度既不相等、也不是整数片/半片关系时，按最近规格校正，
  // 否则会出现「规格 25mg」却开「50mg」这类无法拆分的片剂剂量。
  const aiDose = parseAmount(dosage);
  if (aiDose && pickedAmount && aiDose.base === pickedAmount.base) {
    const ratio = aiDose.value / pickedAmount.value;
    const fitsTablet =
      Math.abs(ratio - Math.round(ratio)) < 1e-6 ||
      (ratio > 0 && ratio < 1 && Math.abs(ratio * 4 - Math.round(ratio * 4)) < 1e-6);
    if (!fitsTablet) {
      const snapped = `${Math.round(pickedAmount.value * 1000) / 1000}${pickedAmount.base}`;
      notes.push(`剂量 ${aiDose.raw} 无法由在库规格拆分，已按最近规格 ${snapped} 校正`);
      dosage = snapped;
    }
  }
  const specification = String(picked.spec || '').trim() || undefined;
  const manufacturer = String(picked.manufacturer || '').trim() || undefined;

  return { ...s, dosage, frequency, route, specification, manufacturer, price, normalized: notes.length ? notes : undefined };
}

export function normalizeAiOrderSuggestions(list: AiOrderSuggestion[]): AiOrderSuggestion[] {
  return list.map((s) => normalizeAiDrugSuggestion(s));
}
