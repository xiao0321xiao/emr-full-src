import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { CallbackDataParams } from 'echarts/types/dist/shared';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';

export interface ReportContentProps {
  scaleKey: string;
  scale: ScaleConfig;
  record: GetAssessmentResponse;
  showReliability?: boolean;
}

const getLevelColor = (level: string): string => {
  const l = level;
  if (l.includes('阴性') || l.includes('无') || l.includes('正常') || l.includes('良好')) {
    return '#28a745';
  }
  if (l.includes('轻度') || l.includes('中等') || l.includes('中度') || l.includes('可能')) {
    return '#f0a020';
  }
  if (l.includes('重度') || l.includes('严重') || l.includes('阳性') || l.includes('高') || l.includes('极重')) {
    return '#dc3545';
  }
  return '#2b4b80';
};

const getReliabilityText = (level: string): string => {
  switch (level) {
    case 'high':
      return '可靠';
    case 'medium':
      return '基本可靠';
    case 'low':
      return '不可靠';
    default:
      return '未知';
  }
};

const getReliabilityColor = (level: string): string => {
  switch (level) {
    case 'high':
      return '#28a745';
    case 'medium':
      return '#f0a020';
    case 'low':
      return '#dc3545';
    default:
      return '#666';
  }
};

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}小时${m}分${s}秒`;
  }
  if (m > 0) {
    return `${m}分${s}秒`;
  }
  return `${s}秒`;
};

const PRIMARY_COLOR = '#2b4b80';
const BORDER_COLOR = '#000';
const TABLE_HEAD_BG = '#f5f5f5';
const DIAGNOSIS_BG = '#e6f0fa';

const computeStandardScore = (raw: number, toStandard?: string): number | null => {
  if (!toStandard) return null;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return ${toStandard}`)();
    if (typeof fn === 'function') {
      const result = fn(raw);
      return typeof result === 'number' && !Number.isNaN(result) ? result : null;
    }
  } catch {
    // ignore
  }
  return null;
};

const extractNormSd = (factor: ScaleFactor): string => {
  // 优先用 normText 中的 ± 后面部分（如 "1.37±0.48" → "0.48"）
  if (factor.normText && factor.normText.includes('±')) {
    const parts = factor.normText.split('±');
    if (parts.length === 2 && parts[1]) {
      return parts[1];
    }
  }
  return '-';
};

const getFactorSeverity = (
  name: string,
  score: number,
  factors: Record<string, ScaleFactor> | undefined,
  factorCutOff: number | undefined,
  optionCount: number | 'yesno' | 'item' | undefined,
): { level: string; color: string } => {
  const factor = factors?.[name];
  const count = factor?.count ?? 1;
  const options = typeof optionCount === 'number' ? optionCount : 0;
  const maxScore = count * Math.max(options - 1, 1);

  if (factorCutOff !== undefined && factorCutOff > 0) {
    if (score < factorCutOff) return { level: '正常', color: '#28a745' };
    if (score < factorCutOff * 1.5) return { level: '轻度', color: '#f0a020' };
    if (score < factorCutOff * 2) return { level: '中度', color: '#dd6b20' };
    return { level: '重度', color: '#dc3545' };
  }

  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio <= 0.25) return { level: '正常', color: '#28a745' };
  if (ratio <= 0.5) return { level: '轻度', color: '#f0a020' };
  if (ratio <= 0.75) return { level: '中度', color: '#dd6b20' };
  return { level: '重度', color: '#dc3545' };
};

const getOverallMaxScore = (scale: ScaleConfig): number => {
  if (scale.scoreRule.maxScore !== undefined) return scale.scoreRule.maxScore;
  const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
  const qCount = scale.questions?.length ?? 0;
  // 金赛等"单题索引即总分"量表：满分 = 选项数 - 1（索引最大值）
  // 判断依据：levels 最高级别的 max 远小于题目数 × 选项最大值
  const derivedMax = qCount * Math.max(optionCount - 1, 1);
  const levels = scale.scoreRule.levels ?? [];
  if (levels.length > 0) {
    const levelMax = Math.max(...levels.map((l) => l.max ?? 0));
    if (levelMax > 0 && levelMax < derivedMax * 0.5) {
      return levelMax;
    }
  }
  return derivedMax;
};

const getScoreGradientLevels = (scale: ScaleConfig): Array<{ min: number; max: number; label: string; color: string }> => {
  const levels = scale.scoreRule.levels ?? [];
  return levels.map((l) => ({
    min: l.min ?? 0,
    max: l.max ?? 100,
    label: l.level,
    color: l.color || getLevelColor(l.level),
  }));
};

const ReportContent: React.FC<ReportContentProps> = ({ scale, record, showReliability }) => {
  const levelColor = getLevelColor(record.resultLevel);

  // 基于答案重算因子分，作为权威数据源
  // （数据库中 factorScores 可能为空、键名不匹配或版本不一致，一律以答案重算为准）
  const recalculatedFactors = useMemo<Record<string, number>>(() => {
    if (!record.answers || record.answers.length === 0) return record.factorScores ?? {};
    try {
      const result = calculateScore(scale, record.answers, record.gender);
      return result.factorScores ?? {};
    } catch {
      return record.factorScores ?? {};
    }
  }, [scale, record.answers, record.gender, record.factorScores]);

  const factorScores = recalculatedFactors;

  // 标准分计算
  const standardScore = computeStandardScore(record.totalScore, scale.scoreRule.toStandard);

  // 维度列表（按 scale.factors 顺序），仅保留有 index 且能实际计分的因子
  const factorEntries = scale.factors
    ? Object.entries(scale.factors).filter(([, f]: [string, ScaleFactor]) =>
        Array.isArray(f.index) && f.index.length > 0
      )
    : [];

  // 已有因子分数据（后端/前端已算出）——不论配置里有没有 index
  const computedFactorNames = Object.keys(factorScores || {}).filter(
    (k: string) => (factorScores[k] ?? 0) !== 0 || scale.factors?.[k]?.norm !== undefined
  );

  // 展示用的因子列表：优先用 factorEntries 的顺序，补充 factorScores 里已有的
  const displayFactorEntries: Array<[string, ScaleFactor | null]> = [];
  const seen = new Set<string>();
  for (const [name, f] of factorEntries) {
    displayFactorEntries.push([name, f]);
    seen.add(name);
  }
  for (const name of computedFactorNames) {
    if (!seen.has(name)) {
      displayFactorEntries.push([name, scale.factors?.[name] ?? null]);
      seen.add(name);
    }
  }

  // 是否展示维度分析表+图：至少有 2 个有分的维度
  const hasValidFactors = displayFactorEntries.length >= 2;

  // 单因子/小题量量表：是否展示条目得分分布
  const showItemDistribution = scale.questions && scale.questions.length > 0
    && scale.questions.length <= 20
    && record.answers && record.answers.length > 0
    && !hasValidFactors;

  // SCL-90 专用：在前端计算额外汇总指标（0-based 计分，≥2 为阳性）
  const scl90Summary = useMemo(() => {
    if (scale.specialReport !== 'scl90') return null;
    if (!record.answers || record.answers.length === 0) return null;
    const answers = record.answers;
    const total = answers.reduce((s: number, v: number) => s + v, 0);
    const totalAvg = total / 90;
    const positiveItems = answers.filter((s: number) => s >= 2).length;
    const positiveSum = answers
      .filter((s: number) => s >= 2)
      .reduce((s: number, v: number) => s + v, 0);
    const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
    const isPositive = total >= 160 || positiveItems >= 43;
    return { totalAvg, positiveItems, positiveSymptomAvg, isPositive };
  }, [record.answers, scale.specialReport]);

  // 维度得分柱状图配置（仅通用报告）
  const chartOption = useMemo<EChartsOption | null>(() => {
    if (!hasValidFactors) return null;

    const factorCutOff = scale.scoreRule.factorCutOff;
    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
    const hasNorm = displayFactorEntries.some(([, f]) => f?.norm !== undefined);

    // 计算每个因子的严重程度颜色（统一四档：正常绿/轻度黄/中度橙/重度红）
    const getSeverityColor = (name: string, score: number): string => {
      const factor = scale.factors?.[name];
      const count = factor?.count ?? 1;

      if (factorCutOff !== undefined && factorCutOff > 0) {
        if (score < factorCutOff) return '#28a745'; // 正常-绿
        if (score < factorCutOff * 1.5) return '#ffc107'; // 轻度-黄
        if (score < factorCutOff * 2) return '#fd7e14'; // 中度-橙
        return '#dc3545'; // 重度-红
      }

      const maxScore = count * Math.max(optionCount - 1, 1);
      const ratio = maxScore > 0 ? score / maxScore : 0;
      if (ratio <= 0.33) return '#28a745'; // 正常-绿
      if (ratio <= 0.66) return '#ffc107'; // 轻度-黄
      if (ratio <= 0.85) return '#fd7e14'; // 中度-橙
      return '#dc3545'; // 重度-红
    };

    const categories = displayFactorEntries.map(([name]) => name);
    const data = displayFactorEntries.map(([name]) => {
      const score = factorScores[name] ?? 0;
      return score;
    });

    // markLine 数据：有 factorCutOff 时画临床分界参考线
    const markLine = factorCutOff && factorCutOff > 0 ? {
      symbol: 'none',
      lineStyle: {
        type: 'dashed' as const,
        color: '#c53030',
        width: 1.5,
      },
      label: {
        fontSize: 11,
        color: '#c53030',
        formatter: `分界值${factorCutOff}`,
        position: 'end' as const,
      },
      data: [{ xAxis: factorCutOff }],
    } : undefined;

    // 计算 x 轴最大值：每个因子的实际满分（factor.count * (optionType-1)），取最大值
    const optionCountNum = typeof scale.optionType === 'number' ? scale.optionType : 2;
    const factorMaxScores: number[] = displayFactorEntries.map(([, f]) => {
      const count = f?.count ?? 1;
      return count * Math.max(optionCountNum - 1, 1);
    });
    const maxFactorMax = Math.max(...factorMaxScores, 1);
    const xAxisDataMax = Math.max(maxFactorMax, ...data, 1);

    // 计算整数刻度间隔
    let xInterval: number;
    if (xAxisDataMax <= 5) {
      xInterval = 1;
    } else if (xAxisDataMax <= 10) {
      xInterval = 2;
    } else if (xAxisDataMax <= 30) {
      xInterval = 5;
    } else if (xAxisDataMax <= 60) {
      xInterval = 10;
    } else {
      xInterval = Math.ceil(xAxisDataMax / 6);
    }
    const xMax = Math.ceil(xAxisDataMax / xInterval) * xInterval;
    const rawInterval = xInterval;

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: { show: false },
      grid: {
        left: '3%',
        right: '8%',
        top: 20,
        bottom: 28,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: xMax,
        interval: rawInterval,
        axisLabel: {
          fontSize: 11,
          formatter: (val: number) => String(Math.round(val)),
        },
        axisLine: { lineStyle: { color: '#bbb' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: categories,
        axisLabel: { fontSize: 12, color: '#333' },
        axisLine: { lineStyle: { color: '#999' } },
      },
      series: [
        {
          type: 'bar',
          data,
          barWidth: '60%',
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
            color: (params: CallbackDataParams) => {
              const idx = params.dataIndex as number;
              const name = categories[idx];
              const score = data[idx];
              return getSeverityColor(name, score);
            },
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 12,
            fontWeight: 'bold',
            formatter: (params: CallbackDataParams) => {
              const val = params.value as number;
              return Number.isInteger(val) ? String(val) : val.toFixed(2);
            },
          },
          markLine,
        },
      ],
    };
  }, [hasValidFactors, displayFactorEntries, factorScores, scale.factors, scale.optionType, scale.scoreRule.factorCutOff]);

  const getGaugeDisplayScore = (s: ScaleConfig, total: number): number => {
    if (standardScore !== null && s.scoreRule.toStandard) {
      return Math.round(standardScore * 10) / 10;
    }
    return total;
  };

  // 总分刻度（得分梯度图）配置 — 225° 圆弧速度表（更饱满）
  const scoreGaugeOption = useMemo<EChartsOption | null>(() => {
    const rawMax = getOverallMaxScore(scale);
    if (rawMax <= 0) return null;

    // 若有标准分转换，仪表盘刻度最大值也用标准分，保证指针位置正确
    let finalMax = rawMax;
    const rawScore = record.totalScore;
    let displayScore = rawScore;
    if (standardScore !== null && scale.scoreRule.toStandard) {
      displayScore = Math.round(standardScore * 10) / 10;
      try {
        // eslint-disable-next-line no-new-func
        const fn = new Function(`return ${scale.scoreRule.toStandard}`)();
        if (typeof fn === 'function') {
          const maxStandard = fn(rawMax);
          if (typeof maxStandard === 'number' && !Number.isNaN(maxStandard) && maxStandard > 0) {
            finalMax = maxStandard;
          }
        }
      } catch {
        // ignore
      }
    }
    const score = displayScore;
    const gradientLevels = getScoreGradientLevels(scale);

    // 刻度算法：max = 量表真实满分（或标准分满分）；优先找能整除的整齐步长
    // 刻度数控制在 5-8 档之间（ECharts gauge 标签数 = splitNumber + 1，档数过多易错位）
    // 步长取 1/2/4/5/10 等整齐数，保证每个 split line 都有对应 label
    const candidates = [10, 5, 20, 4, 8, 25, 15, 2, 1];
    let bestInterval = 10;
    let bestSplitCount = Math.ceil(finalMax / bestInterval);
    for (const c of candidates) {
      const count = finalMax / c;
      if (count >= 5 && count <= 8 && Math.abs(count - Math.round(count)) < 0.001) {
        bestInterval = c;
        bestSplitCount = Math.round(count);
        break;
      }
    }
    // 若没找到整齐步长，退化为 6 档均匀分割（刻度值 formatter 取整显示）
    if (bestSplitCount > 8 || bestSplitCount < 5) {
      bestSplitCount = 6;
      bestInterval = finalMax / bestSplitCount;
    }
    const splitNumber = bestSplitCount;
    void bestInterval;

    // 分段颜色：严格按 levels 分界值比例划分，铺满整段 225° 弧
    // ECharts gauge axisLine.color 格式：[[累积终点比例, 颜色], ...]，比例必须递增且最后一段为 1
    const axisColors: [number, string][] = gradientLevels.length > 0
      ? gradientLevels.map((l, idx) => {
          // level 的 max 是原始分阈值，有标准分时需等比例换算
          const levelRawMax = Math.min(l.max, rawMax);
          const levelRatio = rawMax > 0 ? levelRawMax / rawMax : 0;
          const isLast = idx === gradientLevels.length - 1;
          const ratio = isLast ? 1 : Math.min(Math.max(levelRatio, 0.001), 0.999);
          return [ratio, l.color] as [number, string];
        })
      : [[1, '#ddd']];

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: { show: false },
      series: [
        {
          type: 'gauge',
          startAngle: 202.5,
          endAngle: -22.5,
          center: ['50%', '72%'],
          radius: '82%',
          min: 0,
          max: finalMax,
          splitNumber,
          axisLine: {
            lineStyle: {
              width: 28,
              color: axisColors,
            },
          },
          pointer: {
            icon: 'triangle',
            length: '65%',
            width: 10,
            itemStyle: {
              color: '#333',
            },
          },
          anchor: {
            show: true,
            showAbove: true,
            size: 18,
            itemStyle: {
              color: '#333',
            },
          },
          axisTick: {
            distance: -28,
            length: 5,
            lineStyle: { color: '#fff', width: 1 },
          },
          splitLine: {
            distance: -28,
            length: 10,
            lineStyle: { color: '#fff', width: 2 },
          },
          axisLabel: {
            show: false,
          },
          detail: {
            valueAnimation: false,
            formatter: () => `${score}分`,
            fontSize: 30,
            fontWeight: 'bold',
            color: levelColor,
            offsetCenter: [0, '10%'],
          },
          title: { show: false },
          data: [{ value: score }],
        },
        {
          type: 'gauge',
          startAngle: 202.5,
          endAngle: -22.5,
          center: ['50%', '72%'],
          radius: '106%',
          min: 0,
          max: finalMax,
          splitNumber,
          axisLine: { show: false },
          pointer: { show: false },
          anchor: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: {
            show: true,
            color: '#444',
            distance: 0,
            fontSize: 13,
            fontWeight: 600,
            hideOverlap: false,
            overflow: 'none',
            formatter: (val: number) => {
              const rounded = Math.round(val * 100) / 100;
              return Number.isInteger(rounded) ? String(rounded) : val.toFixed(1);
            },
          },
          detail: { show: false },
          title: { show: false },
          data: [],
        },
      ],
    };
  }, [record.totalScore, record.resultLevel, scale, levelColor, standardScore]);

  // 计算每题实际得分（考虑反向计分、1-based/0-based等）
  const computeItemScoresForChart = (): number[] => {
    if (!record.answers || !scale.questions) return [];
    const answers = record.answers;
    const reverseSet = new Set(scale.reverse ?? []);
    const result: number[] = [];

    // 判断计分基准：有 reverse 且有 toStandard 且 optionType=4 → 1-based (SDS/SAS)
    // 否则 0-based（PHQ-9, GAD-7, EPDS, SCL-90 等）
    const isOneBased =
      scale.optionType === 4 &&
      scale.reverse &&
      scale.reverse.length > 0 &&
      !!scale.scoreRule.toStandard;
    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 2;

    for (let i = 0; i < answers.length; i++) {
      let score: number;
      if (scale.optionType === 'yesno') {
        score = answers[i] === 1 ? 1 : 0;
      } else if (typeof scale.optionType === 'number') {
        score = isOneBased ? answers[i] + 1 : answers[i];
        if (reverseSet.has(i)) {
          const maxOptionScore = isOneBased ? optionCount : optionCount - 1;
          score = maxOptionScore - score;
        }
      } else {
        score = answers[i];
      }
      result.push(score);
    }
    return result;
  };

  // 各条目得分分布柱状图（单因子/小题量量表用）
  const itemScoreOption = useMemo<EChartsOption | null>(() => {
    if (!showItemDistribution) return null;
    if (!scale.questions || scale.questions.length === 0) return null;

    const itemScores = computeItemScoresForChart();
    if (itemScores.length === 0) return null;

    // 计算 y 轴最大值
    let maxVal: number;
    if (scale.optionType === 'yesno') {
      maxVal = 1;
    } else if (typeof scale.optionType === 'number') {
      const isOneBased =
        scale.optionType === 4 &&
        scale.reverse &&
        scale.reverse.length > 0 &&
        !!scale.scoreRule.toStandard;
      maxVal = isOneBased ? scale.optionType : scale.optionType - 1;
    } else {
      maxVal = 3;
    }

    const labels = scale.questions.map((_, idx: number) => `${idx + 1}`);
    const qCount = scale.questions.length;

    // 临床分界参考线（单题层面一般用均分来判断，这里画 maxVal 的 1/2 作为参考）
    const itemRefLine = {
      symbol: 'none',
      lineStyle: {
        type: 'dashed' as const,
        color: '#999',
        width: 1,
      },
      label: { show: false },
      data: [{ yAxis: maxVal / 2 }],
    };

    const yInterval = maxVal <= 3 ? 1 : Math.ceil(maxVal / 5);
    const yMax = Math.ceil(maxVal / yInterval) * yInterval;

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: { show: false },
      grid: {
        left: 36,
        right: 24,
        top: 30,
        bottom: 48,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: labels,
        name: '题目编号',
        nameLocation: 'middle' as const,
        nameGap: 24,
        nameTextStyle: { fontSize: 11, color: '#666' },
        axisLabel: {
          fontSize: 11,
          color: '#666',
          interval: qCount > 15 ? 'auto' : 0,
        },
        axisLine: { lineStyle: { color: '#bbb' } },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: yMax,
        interval: yInterval,
        name: '',
        axisLabel: {
          fontSize: 11,
          color: '#666',
          formatter: (val: number) => String(Math.round(val)),
        },
        axisLine: { lineStyle: { color: '#bbb' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      series: [
        {
          type: 'bar',
          data: itemScores.map((v: number) => ({
            value: v,
            itemStyle: {
              color: v <= maxVal / 3 ? '#28a745' : v <= (maxVal * 2) / 3 ? '#ffc107' : '#dc3545',
              borderRadius: [4, 4, 0, 0] as [number, number, number, number],
            },
          })),
          barWidth: qCount > 15 ? '45%' : qCount > 10 ? '55%' : '65%',
          markLine: itemRefLine,
        },
      ],
    };
  }, [showItemDistribution, record.answers, scale]);

  const chartHeight = Math.max(200, displayFactorEntries.length * 36 + 60);

  // SCL-90 专用：10 因子柱状图高度加大
  const scl90ChartHeight = displayFactorEntries.length >= 9 ? 340 : chartHeight;

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    background: '#fff',
    padding: '20mm 18mm',
    width: '210mm',
    minHeight: 'auto',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  };

  const reportIdStyle: React.CSSProperties = {
    textAlign: 'right',
    fontSize: '12px',
    marginBottom: '6px',
    color: '#333',
  };

  const mainTitleStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '8px',
    color: '#000',
    letterSpacing: '4px',
  };

  const subTitleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '16px',
    color: '#333',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '15px',
    fontWeight: 'bold',
    margin: '16px 0 8px',
    color: '#000',
  };

  const infoRowStyle: React.CSSProperties = {
    fontSize: '13px',
    lineHeight: '2',
    marginBottom: '8px',
    color: '#333',
  };

  const infoSpanStyle: React.CSSProperties = {
    marginRight: '20px',
  };

  return (
    <div id="report-content" style={reportStyles}>
      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: #fff !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            width: auto !important;
          }
          /* 清除所有祖先容器的最小高度和背景，避免产生空白页 */
          body * {
            min-height: auto !important;
            max-height: none !important;
          }
          /* 隐藏所有非报告内容 */
          header,
          nav,
          footer,
          aside,
          .print\:hidden,
          [data-print="hide"] {
            display: none !important;
          }
          /* 报告直接父容器清理 padding */
          #report-content {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            page-break-after: auto !important;
            page-break-inside: auto !important;
            font-size: 12px !important;
            line-height: 1.5 !important;
            break-after: auto !important;
            break-inside: auto !important;
          }
          /* 报告所有祖先容器重置 */
          body:has(#report-content),
          #report-content,
          #report-content * {
            box-sizing: border-box;
          }
          /* 报告头部（编号+标题+量表名+信息行）尽量整组不拆页 */
          #report-content .report-header {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          /* section 标题不与内容分离 */
          #report-content .report-section > div:first-child {
            page-break-after: avoid;
            break-after: avoid;
          }
          /* 每个 section 尽量不拆页，但内容过长时允许 */
          #report-content .report-section {
            page-break-inside: avoid;
            break-inside: avoid;
            margin-top: 6px !important;
            margin-bottom: 4px !important;
          }
          /* 表格不拆行 */
          #report-content table {
            font-size: 12px !important;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          #report-content table th,
          #report-content table td {
            padding: 4px 6px !important;
          }
          #report-content tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          /* 图表不被切断，打印时限制高度 */
          #report-content canvas {
            max-height: 160px !important;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          #report-content img {
            page-break-inside: avoid;
            break-inside: avoid;
            max-width: 100% !important;
          }
          /* 诊断提示框 */
          #report-content .report-diagnosis {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          /* 页脚签名区 */
          #report-content .report-footer {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          /* 段落：防止单行孤立 */
          #report-content p {
            margin: 0 !important;
            orphans: 3;
            widows: 3;
          }
          /* 底部注释不单独成页 */
          #report-content .report-note {
            page-break-before: avoid;
            break-before: avoid;
          }
        }
      `}</style>

      {/* 报告头部 - 打印时不拆页 */}
      <div className="report-header">
        {/* 1. 右上角编号 */}
        <div style={reportIdStyle}>编号：{record.id.slice(-12).toUpperCase()}</div>

        {/* 2. 主标题 */}
        <div style={mainTitleStyle}>心理测评报告单</div>

        {/* 3. 量表名称 */}
        <div style={subTitleStyle}>{scale.name}</div>

        {/* 4. 信息行 */}
        <div style={infoRowStyle}>
          <span style={infoSpanStyle}>
            姓名：{record.isAnonymous ? '匿名' : record.userName}
          </span>
          <span style={infoSpanStyle}>性别：{record.gender || '-'}</span>
          <span style={infoSpanStyle}>年龄：{record.age ? `${record.age}岁` : '-'}</span>
          <span style={infoSpanStyle}>文化程度：{record.education || '-'}</span>
          <span style={infoSpanStyle}>婚姻状况：{record.maritalStatus || '-'}</span>
          <span>测验耗时：{formatDuration(record.durationMs)}</span>
        </div>
      </div>

      {/* 作答可靠性评估 */}
      {showReliability === true && record.reliability && (
        <div className="report-section">
          <div style={sectionTitleStyle}>作答可靠性评估</div>
          <div
            style={{
              border: '1px solid #ddd',
              padding: '10px 15px',
              marginBottom: '4px',
              fontSize: '13px',
              lineHeight: '1.8',
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '4px', color: getReliabilityColor(record.reliability.level) }}>
              整体可靠性：{getReliabilityText(record.reliability.level)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>答题速度</span>
              <span>平均每题{(record.reliability.avgTimePerQuestion / 1000).toFixed(1)}秒</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>作答模式</span>
              <span>一致性{(record.reliability.patternConsistency * 100).toFixed(0)}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>规律性检测</span>
              <span>{record.reliability.straightLineDetected ? '存在规律模式' : '未发现明显规律'}</span>
            </div>
            <div style={{ marginTop: '4px', color: '#666', fontSize: '12px' }}>
              {record.reliability.details}
            </div>
          </div>
        </div>
      )}

      {/* 5. 测验结果 四列表格 */}
      <div className="report-section">
      <div style={sectionTitleStyle}>测验结果</div>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
          marginBottom: '4px',
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '25%',
              }}
            >
              项目
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '20%',
              }}
            >
              总粗分
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '20%',
              }}
            >
              标准分
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '35%',
              }}
            >
              严重程度
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              测评结果
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              {record.totalScore}
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              {standardScore !== null ? standardScore : '-'}
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                color: levelColor,
              }}
            >
              {record.resultLevel}
            </td>
          </tr>
        </tbody>
      </table>
      </div>

       {/* SCL-90 专用：五项汇总表 */}
       {scl90Summary && (
         <>
           <div style={sectionTitleStyle}>测验结果汇总</div>
           <table
             style={{
               width: '100%',
               borderCollapse: 'collapse',
               fontSize: '13px',
               marginBottom: '8px',
             }}
           >
             <thead>
               <tr>
                 <th
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     backgroundColor: TABLE_HEAD_BG,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '20%',
                   }}
                 >
                   总分
                 </th>
                 <th
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     backgroundColor: TABLE_HEAD_BG,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '20%',
                   }}
                 >
                   总均分
                 </th>
                 <th
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     backgroundColor: TABLE_HEAD_BG,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '20%',
                   }}
                 >
                   阳性项目数
                 </th>
                 <th
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     backgroundColor: TABLE_HEAD_BG,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '20%',
                   }}
                 >
                   阳性症状均分
                 </th>
                 <th
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     backgroundColor: TABLE_HEAD_BG,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '20%',
                   }}
                 >
                   筛查结果
                 </th>
               </tr>
             </thead>
             <tbody>
               <tr>
                 <td
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                   }}
                 >
                   {record.totalScore}
                 </td>
                 <td
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                   }}
                 >
                   {scl90Summary.totalAvg.toFixed(2)}
                 </td>
                 <td
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                   }}
                 >
                   {scl90Summary.positiveItems}
                 </td>
                 <td
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                   }}
                 >
                   {scl90Summary.positiveSymptomAvg.toFixed(2)}
                 </td>
                 <td
                   style={{
                     border: `1px solid ${BORDER_COLOR}`,
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     color: scl90Summary.isPositive ? '#dc3545' : '#28a745',
                   }}
                 >
                   {scl90Summary.isPositive ? '筛查阳性' : '筛查阴性'}
                 </td>
               </tr>
             </tbody>
           </table>
         </>
       )}

       {/* 6. 临床诊断提示 */}
       <div>
         <div style={sectionTitleStyle}>临床诊断提示</div>
         <div
          style={{
            borderLeft: `5px solid ${PRIMARY_COLOR}`,
            backgroundColor: DIAGNOSIS_BG,
            padding: '10px 15px',
            margin: '4px 0 8px',
            fontSize: '14px',
            lineHeight: '1.7',
            color: '#333',
          }}
        >
          <p style={{ margin: 0, textIndent: '2em' }}>{record.resultDiagnosis}</p>
        </div>
      </div>

      {/* 6.5 得分梯度图（所有量表都有） */}
      {scoreGaugeOption && (
        <div className="report-section" style={{ marginBottom: '8px' }}>
          <div style={sectionTitleStyle}>得分梯度</div>
          <div style={{ margin: '6px 0 4px', textAlign: 'center' }}>
            <ReactECharts
              option={scoreGaugeOption}
              style={{ height: 280, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: levelColor, marginTop: '-10px', marginBottom: '4px' }}>
              {record.resultLevel}
            </div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '8px', lineHeight: '2', textAlign: 'left', padding: '0 12px' }}>
              <span style={{ fontWeight: 'bold' }}>临床分界值参考：</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', marginTop: '2px', justifyContent: 'flex-start' }}>
                {getScoreGradientLevels(scale).map((l) => (
                  <span
                    key={l.label}
                    style={{ display: 'inline-flex', alignItems: 'center', fontSize: '12px', whiteSpace: 'nowrap', minWidth: 'auto' }}
                  >
                    <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: l.color, marginRight: '5px', flexShrink: 0 }} />
                    {l.label}（{l.min}-{l.max}分）
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. 维度分析：表格 + 柱状图 */}
      {hasValidFactors && (
        <>
          <div style={sectionTitleStyle}>维度分析</div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '8px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '8%',
                  }}
                >
                  序号
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    width: '28%',
                  }}
                >
                  因子名称
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '14%',
                  }}
                >
                  原始分
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '18%',
                  }}
                >
                  均分/标准分
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '16%',
                  }}
                >
                  参考常模
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '16%',
                  }}
                >
                  严重程度
                </th>
              </tr>
            </thead>
            <tbody>
              {displayFactorEntries.map(([name, factor], idx: number) => {
                const rawScore = factorScores[name] ?? 0;
                const count = factor?.count || 1;
                const avgScore = (factor?.norm !== undefined || scale.scoreRule.factorCutOff !== undefined)
                  ? rawScore
                  : rawScore / count;
                const sd = factor ? extractNormSd(factor) : '';
                const normText = factor?.normText || '-';
                const sev = getFactorSeverity(name, rawScore, scale.factors, scale.scoreRule.factorCutOff, scale.optionType);
                return (
                  <tr key={name}>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 4px',
                        textAlign: 'center',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 6px',
                        textAlign: 'left',
                      }}
                    >
                      {name}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                      }}
                    >
                      {Number.isInteger(rawScore) ? rawScore : rawScore.toFixed(1)}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                      }}
                    >
                      {factor.norm !== undefined || scale.scoreRule.factorCutOff !== undefined
                        ? rawScore.toFixed(2)
                        : avgScore.toFixed(2)}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 4px',
                        textAlign: 'center',
                        color: '#666',
                      }}
                    >
                      {normText}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '5px 4px',
                        textAlign: 'center',
                        color: sev.color,
                        fontWeight: 'bold',
                      }}
                    >
                      {sev.level}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* 维度分析柱状图 */}
          {chartOption && (
            <div style={{ margin: '8px 0 12px' }}>
              <ReactECharts
                option={chartOption}
                style={{ height: scl90ChartHeight, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          )}
        </>
      )}

      {/* 各条目得分分布（小题量量表） */}
      {itemScoreOption && (
        <>
          <div style={sectionTitleStyle}>条目得分分布</div>
          <div style={{ margin: '4px 0 12px' }}>
            <ReactECharts
              option={itemScoreOption}
              style={{ height: 240, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
            <div style={{ fontSize: '11px', color: '#888', textAlign: 'center', marginTop: '2px' }}>
              虚线为中等程度参考线；柱色：绿-轻 / 黄-中 / 红-重
            </div>
          </div>
        </>
      )}

      {/* 8. 症状描述段落 */}
      {record.symptomDescription && (
        <div className="report-section">
          <div style={sectionTitleStyle}>症状描述</div>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.8',
              textIndent: '2em',
              margin: '8px 0',
              textAlign: 'justify',
              color: '#333',
            }}
          >
            <p style={{ margin: 0 }}>{record.symptomDescription}</p>
          </div>
        </div>
      )}

      {/* 9. 专业建议（纯文本，无背景色） */}
      <div className="report-section">
        <div style={sectionTitleStyle}>专业建议</div>
        <div
          style={{
            fontSize: '14px',
            lineHeight: '1.8',
            textIndent: '2em',
            marginBottom: '20px',
            textAlign: 'justify',
            color: '#333',
          }}
        >
          <p style={{ margin: 0 }}>{record.resultSuggestion}</p>
        </div>
      </div>

      {/* 10. 页脚 */}
      <div className="report-section report-footer">
        <div
          style={{
            borderTop: `1px solid ${BORDER_COLOR}`,
            marginTop: '20px',
            paddingTop: '10px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '13px',
            lineHeight: '1.8',
            color: '#333',
          }}
        >
          <div style={{ width: '33%', textAlign: 'left' }}>心理咨询师：乐可</div>
          <div style={{ width: '34%', textAlign: 'center' }}>评定者：乐可</div>
          <div style={{ width: '33%', textAlign: 'right' }}>报告日期：{formatDate(record.createdAt)}</div>
        </div>

        {/* 底部注释 */}
        <div
          className="report-note"
          style={{
            fontSize: '11px',
            textAlign: 'center',
            marginTop: '12px',
            color: '#666',
            lineHeight: '1.4',
          }}
        >
          注：本报告仅为自评筛查参考，不构成最终临床诊断，异常请立即前往正规精神科/心理科就诊
        </div>
      </div>
    </div>
  );
};

export default ReportContent;
