/**
 * 安全格式化年龄显示，避免"岁岁"重复
 * 数据中 age 可能是纯数字（如 "15"），也可能已经带"岁"（如 "15岁"）
 * 本函数确保最终输出只含一个"岁"字
 */
export function formatAge(
  age: string | number | undefined | null,
  emptyPlaceholder = '-',
): string {
  if (age === undefined || age === null || age === '' || age === 0 || age === '0') {
    return emptyPlaceholder;
  }
  const ageStr = String(age).trim();
  if (!ageStr) return emptyPlaceholder;
  // 已经以"岁"结尾则直接返回
  if (ageStr.endsWith('岁')) return ageStr;
  // 否则追加一个"岁"
  return `${ageStr}岁`;
}

export default formatAge;
