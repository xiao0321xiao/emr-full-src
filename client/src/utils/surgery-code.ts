/**
 * 格式化手术名称+编码显示
 * - 有编码时：手术名称（编码）
 * - 无编码时：手术名称
 */
export function formatSurgeryWithCode(
  name: string,
  code?: string,
): string {
  if (!name) return '';
  if (!code) return name;
  return `${name}（${code}）`;
}

/**
 * 批量格式化手术名称+编码列表
 * - 如果 codes 数组与 surgeries 数组长度一致且一一对应，每个都加编码后用顿号连接
 * - 否则直接用顿号连接手术名称
 */
export function formatSurgeriesWithCodes(
  surgeries: string[],
  codes?: string[],
): string {
  if (!surgeries || surgeries.length === 0) return '';
  if (!codes || codes.length !== surgeries.length) {
    return surgeries.join('、');
  }
  return surgeries
    .map((name: string, i: number) => formatSurgeryWithCode(name, codes[i]))
    .join('、');
}
