import { ICD9_SURGERY_LIST } from '@client/src/data/surgery-icd9cm3';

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

// 手术名称 → ICD-9-CM-3 编码的反查表
const surgeryCodeMap: Map<string, string> = new Map(
  ICD9_SURGERY_LIST.map((item) => [item.name, item.code]),
);

/**
 * 根据手术名称反查 ICD-9-CM-3 编码
 * 查不到时返回 undefined
 */
export function getSurgeryCodeByName(name: string): string | undefined {
  if (!name) return undefined;
  return surgeryCodeMap.get(name);
}

/**
 * 格式化单个手术名称（自动反查编码）
 * - 在库中：名称（编码）
 * - 不在库中：仅名称
 */
export function formatSurgery(name: string): string {
  return formatSurgeryWithCode(name, getSurgeryCodeByName(name));
}

/**
 * 批量格式化手术名称列表（自动反查编码），用顿号连接
 */
export function formatSurgeriesList(surgeries: string[]): string {
  if (!surgeries || surgeries.length === 0) return '';
  return surgeries
    .filter((s: string) => s.trim())
    .map((s: string) => formatSurgery(s))
    .join('、');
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
