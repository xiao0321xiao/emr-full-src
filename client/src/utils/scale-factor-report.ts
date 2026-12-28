import type { ScaleConfig } from '@client/src/data/scales';

export interface FactorLine {
  name: string;
  raw: number;
  count: number;
  /** 该维度在本量表内的相对位置：突出 / 中等 / 较低 */
  position: string;
  /** 量表自带的维度说明（factor.desc） */
  desc: string;
}

/**
 * 按每个量表自身的因子定义生成维度结果行。
 * 只使用该量表的因子名称、题量和 desc，不套用跨量表的通用分级。
 */
export function buildFactorLines(
  scale: Pick<ScaleConfig, 'factors'> | null | undefined,
  factorScores: Record<string, number> | null | undefined,
): FactorLine[] {
  const factors = scale?.factors;
  if (!factors || !factorScores) return [];
  const names = Object.keys(factors).filter((n) => typeof factorScores[n] === 'number' && Number.isFinite(factorScores[n]));
  if (!names.length) return [];
  const values = names.map((n) => factorScores[n]);
  const max = Math.max(...values);
  const min = Math.min(...values);
  /* 各维度原始分完全相同时，相对位置没有区分度（例如三联风险三项都是满分），
     改用「条目均分 / 条目满分」判定绝对水平，避免总分极高却显示「中等」的矛盾。 */
  const sameAll = max === min;
  return names.map((name) => {
    const factor = factors[name] as { index?: number[]; count?: number; desc?: string; positive?: boolean; maxScore?: number };
    const score = factorScores[name];
    const count = factor.count || (Array.isArray(factor.index) ? factor.index.length : 0);
    let position = '中等';
    if (sameAll) {
      const full = (factor.maxScore && factor.maxScore > 0)
        ? factor.maxScore
        : (count > 0 ? count * 3 : 0);
      const ratio = full > 0 ? score / full : 0;
      if (ratio >= 0.75) position = factor.positive ? '较好' : '突出';
      else if (ratio <= 0.25) position = factor.positive ? '偏低' : '较低';
    } else if (max !== min) {
      const ratio = (score - min) / (max - min);
      if (ratio >= 0.66) position = factor.positive ? '较好' : '突出';
      else if (ratio <= 0.33) position = factor.positive ? '偏低' : '较低';
    }
    return {
      name,
      raw: score,
      count,
      position,
      desc: factor.desc || '',
    };
  });
}
