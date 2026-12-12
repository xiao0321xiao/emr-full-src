import type { ReliabilityResult } from '@shared/api.interface';
import { evaluateReliability } from './reliability';

/**
 * 历史报告补算可靠性：原始逐题时间戳已丢失，只能用总答题时长回填等间隔时间戳。
 * 结果标记 backfilled，报告中必须显示“历史补算”，不能伪装成实时采集。
 */
export function buildBackfilledReliability(
  answers: number[] | null | undefined,
  durationMs: number | null | undefined,
): ReliabilityResult | null {
  const list = Array.isArray(answers) ? answers.filter((v) => typeof v === 'number') : [];
  if (list.length === 0) return null;
  // 老记录可能只存了逐题答案、没有总时长；按每题 8 秒的保守估计补算，
  // 仍标记为 backfilled，报告里不会伪装成实时采集数据。
  const duration = typeof durationMs === 'number' && durationMs > 0 ? durationMs : list.length * 8000;
  const step = duration / list.length;
  const timestamps = list.map((_, i) => Math.round(step * (i + 1)));
  const result = evaluateReliability(list, timestamps);
  return { ...result, backfilled: true };
}
