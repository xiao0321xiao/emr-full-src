/**
 * 格式化单个手术名称（仅返回纯名称，不再拼接编码）
 */
export function formatSurgery(name: string): string {
  if (!name) return '';
  return name;
}

/**
 * 格式化手术名称+编码显示（兼容旧调用，仅返回名称）
 */
export function formatSurgeryWithCode(
  name: string,
  _code?: string,
): string {
  if (!name) return '';
  return name;
}

/**
 * 批量格式化手术名称列表，用顿号连接（仅名称，无编码）
 */
export function formatSurgeriesList(surgeries: string[]): string {
  if (!surgeries || surgeries.length === 0) return '';
  return surgeries
    .filter((s: string) => s.trim())
    .join('、');
}

/**
 * 批量格式化手术名称+编码列表（兼容旧调用，仅返回名称）
 */
export function formatSurgeriesWithCodes(
  surgeries: string[],
  _codes?: string[],
): string {
  if (!surgeries || surgeries.length === 0) return '';
  return surgeries.join('、');
}

/**
 * 根据手术名称反查 ICD-9-CM-3 编码（保留接口，返回 undefined）
 */
export function getSurgeryCodeByName(_name: string): string | undefined {
  return undefined;
}
