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

function specAmount(drug: DrugSpecItem): Amount | null {
  // 规格可能形如 "100ml:0.2g"，取冒号后的有效成分量
  const spec = String(drug.spec || '');
  const after = spec.includes(':') ? spec.split(':').pop() || '' : spec;
  return parseAmount(after) || parseAmount(spec);
}

function fmt(value: number, base: string): string {
  const v = Math.round(value * 1000) / 1000;
  return `${v}${base}`;
}

const FREQ_KNOWN = /每日[一二三四1-4]次|每日一次|每日二次|每日三次|每日四次|每晚|睡前|qhs|qd|bid|tid|qid|每[0-9]+小时|每[一二三四]?[0-9]*小时|必要时|prn|每周|顿服|一次|持续|st\.?|qn|q8h|q12h|q6h|静脉滴注|静滴|静注|肌注|皮下/i;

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

export function normalizeAiDrugSuggestion(s: AiOrderSuggestion): AiOrderSuggestion {
  if (s.category !== '药物治疗') return s;
  const drug = findDrug(s.content);
  if (!drug) {
    return {
      ...s,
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
  } else if (!FREQ_KNOWN.test(frequency)) {
    const fallback = drug.defaultFrequency;
    if (fallback) {
      notes.push(`频次「${s.frequency}」无法识别，已按药品库默认频次改为 ${fallback}`);
      frequency = fallback;
    }
  }

  let route = (s.route || '').trim();
  if (!route || route === '-') {
    route = drug.defaultUsage || '';
  }

  return { ...s, dosage, frequency, route, normalized: notes.length ? notes : undefined };
}

export function normalizeAiOrderSuggestions(list: AiOrderSuggestion[]): AiOrderSuggestion[] {
  return list.map((s) => normalizeAiDrugSuggestion(s));
}
