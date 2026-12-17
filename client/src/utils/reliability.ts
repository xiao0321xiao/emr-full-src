import type { ReliabilityResult } from '@shared/api.interface';

/**
 * 评估作答可靠性
 * @param answers 答案数组（选项索引）
 * @param timestamps 每道题的答题时间戳数组（毫秒，题目被看到的时间戳或作答时间戳）
 * @returns 可靠性评估结果
 */
export function evaluateReliability(
  answers: number[],
  timestamps: number[],
): ReliabilityResult {
  if (answers.length === 0) {
    return {
      score: 0,
      level: 'low',
      avgTimePerQuestion: 0,
      patternConsistency: 0,
      straightLineDetected: false,
      details: '无作答数据',
    };
  }

  // 1. 答题速度评估
  const avgTimeMs = computeAvgTimePerQuestion(timestamps);
  const speedScore = computeSpeedScore(avgTimeMs);

  // 2. 答题模式规律性检测
  const straightLineDetected = detectStraightLine(answers);
  const patternConsistency = computePatternConsistency(answers);
  const patternScore = computePatternScore(
    straightLineDetected,
    patternConsistency,
    answers.length,
  );

  // 3. 一致性（标准差检测）
  const stdDevScore = computeStdDevScore(answers);

  // 4. 综合得分
  const totalScore = Math.round(
    speedScore * 0.4 + patternScore * 0.3 + stdDevScore * 0.3,
  );
  const clampedScore = Math.max(0, Math.min(100, totalScore));

  let level: ReliabilityResult['level'];
  if (clampedScore >= 80) {
    level = 'high';
  } else if (clampedScore >= 50) {
    level = 'medium';
  } else {
    level = 'low';
  }

  const details = generateDetails(avgTimeMs, straightLineDetected, level);

  return {
    score: clampedScore,
    level,
    avgTimePerQuestion: avgTimeMs,
    patternConsistency,
    straightLineDetected,
    details,
  };
}

/**
 * 计算平均每题答题时间（毫秒）
 * timestamps 是每题作答完成的时间戳数组
 */
function computeAvgTimePerQuestion(timestamps: number[]): number {
  if (timestamps.length <= 1) return 0;
  const sorted = [...timestamps].sort((a, b) => a - b);
  const totalDuration = sorted[sorted.length - 1] - sorted[0];
  return totalDuration / timestamps.length;
}

/**
 * 速度得分（满分 100）
 * < 1秒/题 → 快速作答（可疑）低分
 * 1-3秒/题 → 偏快 中等分
 * 3秒以上 → 正常 高分
 */
function computeSpeedScore(avgTimeMs: number): number {
  if (avgTimeMs <= 0) return 0;
  const avgSeconds = avgTimeMs / 1000;

  if (avgSeconds < 1) {
    // 0-1秒: 0-30分
    return Math.round(avgSeconds * 30);
  } else if (avgSeconds < 3) {
    // 1-3秒: 30-70分
    return Math.round(30 + ((avgSeconds - 1) / 2) * 40);
  } else if (avgSeconds < 30) {
    // 3-30秒: 70-100分
    return Math.round(70 + ((avgSeconds - 3) / 27) * 30);
  } else {
    // 30秒以上：时间太长也可能分心，但还是给较高分
    return 100;
  }
}

/**
 * 直线作答检测：连续10题以上选择相同选项
 */
function detectStraightLine(answers: number[]): boolean {
  if (answers.length < 10) return false;

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < answers.length; i++) {
    if (answers[i] === answers[i - 1]) {
      currentStreak += 1;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 1;
    }
  }

  return maxStreak >= 10;
}

/**
 * 计算模式一致性指数（0-1，越高越规律/越可疑）
 * 检测交替模式（ABAB）等规律性模式
 */
function computePatternConsistency(answers: number[]): number {
  if (answers.length < 6) return 0;

  let patternCount = 0;

  // 检测 ABAB 模式（周期为2）
  for (let i = 2; i < answers.length; i++) {
    if (answers[i] === answers[i - 2]) {
      patternCount += 1;
    }
  }
  const ababRatio = patternCount / (answers.length - 2);

  // 检测 ABCABC 模式（周期为3）
  let abcCount = 0;
  for (let i = 3; i < answers.length; i++) {
    if (answers[i] === answers[i - 3]) {
      abcCount += 1;
    }
  }
  const abcRatio = abcCount / (answers.length - 3);

  // 取最大规律性比率
  return Math.max(ababRatio, abcRatio);
}

/**
 * 模式得分（满分 100）
 * 规律性越高得分越低
 */
function computePatternScore(
  straightLine: boolean,
  patternConsistency: number,
  totalQuestions: number,
): number {
  if (straightLine) {
    return 10; // 直线作答直接低分
  }

  // patternConsistency 接近 1 表示高度规律（可疑），接近 0.5 表示随机
  // 真实随机序列的规律性大约在 1/numOptions 附近
  // 这里简化：规律性 > 0.8 → 20分；0.5 → 60分；0.3 → 80分；<0.2 → 100分
  if (patternConsistency >= 0.8) {
    return 20;
  } else if (patternConsistency >= 0.6) {
    return Math.round(20 + ((0.8 - patternConsistency) / 0.2) * 30);
  } else if (patternConsistency >= 0.3) {
    return Math.round(50 + ((0.6 - patternConsistency) / 0.3) * 30);
  } else {
    return Math.round(80 + ((0.3 - patternConsistency) / 0.3) * 20);
  }
}

/**
 * 答案序列标准差得分（满分 100）
 * 标准差过低说明回答过于一致
 */
function computeStdDevScore(answers: number[]): number {
  if (answers.length < 2) return 100;

  const mean = answers.reduce((s, v) => s + v, 0) / answers.length;
  const variance =
    answers.reduce((s, v) => s + (v - mean) ** 2, 0) / answers.length;
  const stdDev = Math.sqrt(variance);

  // 标准差太小（< 0.5）→ 过于一致，低分
  // 标准差适中 → 高分
  if (stdDev < 0.3) {
    return 10;
  } else if (stdDev < 0.5) {
    return Math.round(10 + ((stdDev - 0.3) / 0.2) * 20);
  } else if (stdDev < 1) {
    return Math.round(30 + ((stdDev - 0.5) / 0.5) * 40);
  } else {
    // 标准差大于 1 → 变异性足够
    return Math.min(100, Math.round(70 + (stdDev - 1) * 10));
  }
}

/**
 * 生成详细说明文字
 */
function generateDetails(
  avgTimeMs: number,
  straightLine: boolean,
  level: ReliabilityResult['level'],
): string {
  const avgSeconds = (avgTimeMs / 1000).toFixed(1);
  const parts: string[] = [];

  parts.push(`平均答题时间：${avgSeconds}秒/题`);

  if (straightLine) {
    parts.push('检测到连续相同选项作答模式');
  }

  if (level === 'high') {
    parts.push('作答态度认真，结果可靠性高');
  } else if (level === 'medium') {
    parts.push('作答存在一定规律性，结果仅供参考');
  } else {
    parts.push('作答模式较随意，结果可靠性较低，请谨慎参考');
  }

  return parts.join('；');
}
