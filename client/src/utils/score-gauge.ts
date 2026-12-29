/**
 * 得分梯度仪表盘模型：每个量表按自身满分与自身分档阈值生成刻度与色段，
 * 不允许多个量表共用 0-100 的通用四段色带（否则 45 分在 45 分制量表上已属极高风险，
 * 通用色带却还停在黄色区）。
 */

export interface GaugeLevelLike {
  min?: number;
  max?: number;
  level?: string;
  color?: string;
}

export interface GaugeBand {
  from: number;
  to: number;
  color: string;
  label?: string;
}

export interface ScoreGaugeModel {
  /** 仪表盘满量程 */
  max: number;
  /** 按量表自身阈值切出的色段（连续、铺满整段弧） */
  bands: GaugeBand[];
  /** 刻度数值（0、各分档边界、满分） */
  ticks: number[];
}

const FALLBACK_COLORS = ['#2fbf5c', '#f2c200', '#ef8a1f', '#d92b3a', '#a61b29'];

const isNum = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/**
 * @param levels  量表自身的分档（min/max/level/color）
 * @param score   当前得分（总分或标准分）
 * @param maxScore 量表声明的满分（可选）
 */
export const buildScoreGaugeModel = (
  levels: GaugeLevelLike[] | undefined,
  score: number,
  maxScore?: number,
): ScoreGaugeModel => {
  const safeScore = isNum(score) ? score : 0;
  const cleaned = (Array.isArray(levels) ? levels : [])
    .filter((lv) => lv && isNum(lv.max) && lv.max > 0)
    .map((lv) => ({ max: lv.max as number, color: lv.color, label: lv.level }))
    .sort((a, b) => a.max - b.max);

  const levelMax = cleaned.length ? cleaned[cleaned.length - 1].max : 0;
  let domainMax = levelMax > 0 ? levelMax : isNum(maxScore) && maxScore > 0 ? maxScore : 100;
  if (safeScore > domainMax) {
    domainMax = Math.ceil(safeScore * 1.05);
  }

  const bands: GaugeBand[] = [];
  let prev = 0;
  cleaned.forEach((lv, idx) => {
    const to = Math.min(lv.max, domainMax);
    if (to > prev + 1e-6) {
      bands.push({
        from: prev,
        to,
        color: lv.color || FALLBACK_COLORS[Math.min(idx, FALLBACK_COLORS.length - 1)],
        label: lv.label,
      });
      prev = to;
    }
  });
  if (prev < domainMax - 1e-6) {
    bands.push({
      from: prev,
      to: domainMax,
      color: FALLBACK_COLORS[Math.min(bands.length, FALLBACK_COLORS.length - 1)],
    });
  }
  if (!bands.length) {
    // 量表没有分档阈值时，退回四等分通用色带（仅兜底，正常量表都走自身阈值）
    const step = domainMax / 4;
    for (let i = 0; i < 4; i += 1) {
      bands.push({
        from: step * i,
        to: i === 3 ? domainMax : step * (i + 1),
        color: FALLBACK_COLORS[i],
      });
    }
  }

  let ticks = [0];
  bands.forEach((b) => {
    const v = Math.round(b.to * 10) / 10;
    if (v > 0 && v < domainMax) ticks.push(v);
  });
  ticks.push(Math.round(domainMax * 10) / 10);
  if (ticks.length > 6) {
    const keep: number[] = [];
    ticks.forEach((v, i) => {
      if (i === 0 || i === ticks.length - 1 || i % 2 === 0) keep.push(v);
    });
    if (keep.length < 2) keep.push(ticks[ticks.length - 1]);
    ticks = keep;
  }

  return { max: domainMax, bands, ticks };
};
