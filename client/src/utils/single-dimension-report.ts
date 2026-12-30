import type { ScaleConfig } from '@client/src/data/scales';
import { findLevel } from '@client/src/utils/scoring';
import { isTypeScale } from './scale-type-report';

/**
 * 单维度量表在报告里补的一行维度结果。
 * 本系统 275 个量表中有 110 多个只有总分、没有拆维度，
 * 报告里就会出现「只有总分和解读、没有任何维度明细」的空白，
 * 这里统一补一行「量表总分」维度行，分数与分档全部取该量表自身口径。
 */
export interface SingleDimensionRow {
  /** 维度名称：量表只有一个维度时用该维度名，否则用「量表总分」 */
  name: string;
  /** 该行得分（原始分，与该量表 scoreRule.levels 同一口径） */
  raw: number;
  /** 条目均分，题目数未知时为 null */
  avg: number | null;
  /** 该维度覆盖的题目数，未知时为 0 */
  count: number;
  /** 该得分落在量表自身分档的哪一级 */
  level: string;
  /** 该等级对应的颜色（量表 levels[].color 优先） */
  color: string;
}

/**
 * 为「没有 ≥2 个可计分维度」的量表生成一行维度结果。
 * 有 ≥2 个维度的量表返回 null，继续走原有维度表，避免重复输出。
 * 分档一律使用该量表自身的 scoreRule.levels，绝不套通用「轻/中/重」模板。
 */
export function buildSingleDimensionRow(
  scale: ScaleConfig,
  factorScores?: Record<string, number> | null,
): SingleDimensionRow | null {
  if (!scale) return null;
  if (isTypeScale(scale)) return null;
  if (scale.specialReport && scale.specialReport !== 'default') return null;

  const factorEntries = Object.entries(scale.factors ?? {}).filter(
    ([, f]) => Array.isArray(f?.index) && (f?.index?.length ?? 0) > 0,
  );
  if (factorEntries.length >= 2) return null;

  const levels = scale.scoreRule?.levels ?? [];
  if (levels.length === 0) return null;

  const onlyName = factorEntries.length === 1 ? factorEntries[0][0] : '';
  const raw = onlyName && typeof factorScores?.[onlyName] === 'number'
    ? Number(factorScores[onlyName])
    : Number(factorScores?.__total__);
  if (!Number.isFinite(raw)) return null;

  const count = onlyName
    ? factorEntries[0][1].count || factorEntries[0][1].index?.length || 0
    : scale.questions?.length || scale.total || 0;

  const matched = findLevel(raw, levels);
  return {
    name: onlyName || '量表总分',
    raw,
    avg: count > 0 ? raw / count : null,
    count,
    level: matched?.level || '—',
    color: matched?.color || '#2b6cb0',
  };
}
