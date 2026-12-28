/**
 * 图文咨询消息次数：患者每条消息算 1 条，默认上限 20 条，医生可赠送提高上限。
 * 医生端（电脑端 + 手机端）都按这个口径显示「患者还剩多少次对话次数」。
 */
export const DEFAULT_CONSULT_LIMIT = 20;

export interface ConsultQuota {
  /** 本次咨询允许患者发送的总条数 */
  limit: number;
  /** 患者已经发出的消息条数 */
  sent: number;
  /** 还可以继续发送的条数 */
  remain: number;
}

export function consultQuota(thread: {
  messages?: Array<{ sender?: string }>;
  messageLimit?: number;
} | null | undefined): ConsultQuota {
  const rawLimit = Number(thread?.messageLimit) || 0;
  const limit = rawLimit > 0 ? rawLimit : DEFAULT_CONSULT_LIMIT;
  const sent = (thread?.messages || []).filter((msg) => msg && msg.sender === 'patient').length;
  return { limit, sent, remain: Math.max(0, limit - sent) };
}

/** 医生端统一展示文案 */
export function consultQuotaText(quota: ConsultQuota): string {
  return `患者剩余 ${quota.remain} 条对话（已发 ${quota.sent}/${quota.limit}）`;
}
