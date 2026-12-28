import { scales, type ScaleConfig } from '@client/src/data/scales';
import { calculateScore } from './scoring';

/** 按 scaleKey / 量表名找到量表定义（列表接口只给名字时也能命中） */
export function findScaleByKeyOrName(
  scaleKey?: string | null,
  scaleName?: string | null,
): ScaleConfig | undefined {
  if (scaleKey && scales[scaleKey]) return scales[scaleKey];
  if (!scaleName) return undefined;
  const clean = scaleName.replace(/（.*?）|\(.*?\)/g, '').trim();
  return Object.values(scales).find(
    (s) => s.name === scaleName || s.name === clean || clean.startsWith(s.name) || s.name.startsWith(clean),
  );
}

export interface ResolvedRecordResult {
  level: string;
  diagnosis?: string;
  suggestion?: string;
}

/**
 * 列表/看板展示用的等级：按当前量表定义重算，而不是直接读库里的历史 resultLevel。
 * 旧记录里可能残留已废弃的通用模板结论（例如 MBTI 存成「重度」），
 * 报告详情页一直是重算的，列表也必须同一口径，否则外面显示「重度」、点进去却是人格类型。
 */
export function resolveRecordResult(record: {
  scaleKey?: string | null;
  scaleName?: string | null;
  answers?: number[];
  gender?: string;
  resultLevel?: string;
}): ResolvedRecordResult {
  const fallback = (record.resultLevel || '').trim();
  const scale = findScaleByKeyOrName(record.scaleKey, record.scaleName);
  if (!scale || !Array.isArray(record.answers) || record.answers.length === 0) {
    return { level: fallback || '—' };
  }
  try {
    const result = calculateScore(scale, record.answers, record.gender || '');
    return {
      level: (result.resultLevel || fallback || '—').trim(),
      diagnosis: result.resultDiagnosis,
      suggestion: result.resultSuggestion,
    };
  } catch {
    return { level: fallback || '—' };
  }
}
