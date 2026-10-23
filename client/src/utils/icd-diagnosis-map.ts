/**
 * ICD 诊断 key → 中文名映射字典
 * 用于在展示诊断名时，当 displayName 缺失时兜底映射为中文
 * 避免裸英文 key（如 bipolar-disorder）直接显示给用户
 */

export const ICD_DIAGNOSIS_MAP: Record<string, string> = {
  'bipolar-disorder': '双相情感障碍',
  'nervous-vomiting': '神经性呕吐',
  'erectile-disorder': '勃起功能障碍',
  'premature-ejaculation': '早泄',
  'depression': '抑郁症',
  'anxiety': '焦虑症',
  'schizophrenia': '精神分裂症',
  'ocd': '强迫症',
  'ptsd': '创伤后应激障碍',
  'insomnia': '失眠症',
  'panic-disorder': '惊恐障碍',
  'social-anxiety': '社交焦虑障碍',
  'adhd': '注意缺陷多动障碍',
  'dementia': '痴呆',
  'somatoform': '躯体形式障碍',
};

/**
 * 获取诊断展示名
 * 优先用映射字典中的中文名，兜底用传入的 fallback，最后用原始 key
 */
export function getDiagnosisDisplayName(diseaseKey: string, fallback?: string): string {
  return ICD_DIAGNOSIS_MAP[diseaseKey] || fallback || diseaseKey;
}
