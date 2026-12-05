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
  const duration = typeof durationMs === 'number' ? durationMs : 0;
  if (list.length === 0 || duration <= 0) return null;
  const step = duration / list.length;
  const timestamps = list.map((_, i) => Math.round(step * (i + 1)));
  const result = evaluateReliability(list, timestamps);
  return { ...result, backfilled: true };
}
