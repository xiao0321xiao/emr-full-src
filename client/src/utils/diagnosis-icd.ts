import { loadIcd10, getIcd10Entries, getIcd11Entries } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';

let icd10LoadPromise: Promise<void> | null = null;

/**
 * 确保 ICD-10 数据已加载（去重触发）
 */
function ensureIcd10Loaded(): Promise<void> {
  if (icd10LoadPromise) return icd10LoadPromise;
  icd10LoadPromise = loadIcd10().then(() => undefined);
  return icd10LoadPromise;
}

/**
 * 通过诊断名精确查找 ICD 编码。
 * - 优先匹配 ICD-10（国临版），其次 ICD-11
 * - 支持名称完全一致或括号内容差异的模糊匹配
 * - 异步返回，首次调用会触发 ICD-10 懒加载
 *
 * @param name 诊断名称
 * @param version 指定版本，默认 'ICD-10'
 * @returns ICD 编码字符串，找不到返回 null
 */
export async function getIcdCodeByName(
  name: string,
  version: 'ICD-10' | 'ICD-11' | 'all' = 'ICD-10',
): Promise<string | null> {
  if (!name || !name.trim()) return null;
  const trimmed = name.trim();

  // 需要 ICD-10 时先确保加载
  if (version === 'ICD-10' || version === 'all') {
    await ensureIcd10Loaded();
  }

  let entries: IcdEntry[] = [];
  if (version === 'ICD-10') entries = getIcd10Entries();
  else if (version === 'ICD-11') entries = getIcd11Entries();
  else entries = [...getIcd10Entries(), ...getIcd11Entries()];

  if (entries.length === 0) return null;

  const nameLower = trimmed.toLowerCase();

  // 1. 完全匹配
  const exact = entries.find((e) => e.name.toLowerCase() === nameLower);
  if (exact) return exact.code;

  // 2. 去掉括号内容后匹配（如 "恋童障碍（男性指向）" → "恋童障碍"）
  const nameNoParen = trimmed.replace(/[（(].*?[)）]/g, '').trim().toLowerCase();
  if (nameNoParen && nameNoParen !== nameLower) {
    const noParenMatch = entries.find((e) => e.name.toLowerCase() === nameNoParen);
    if (noParenMatch) return noParenMatch.code;
  }

  // 3. 前缀匹配（取长度相近的最精确一条）
  const prefixMatches = entries.filter(
    (e) =>
      e.name.toLowerCase().startsWith(nameLower) ||
      nameLower.startsWith(e.name.toLowerCase()),
  );
  if (prefixMatches.length > 0) {
    // 优先返回 ICD-10；取名字长度最接近的一条
    prefixMatches.sort((a, b) => {
      const scoreA =
        (a.version === 'ICD-10' ? 1000 : 0) -
        Math.abs(a.name.length - trimmed.length);
      const scoreB =
        (b.version === 'ICD-10' ? 1000 : 0) -
        Math.abs(b.name.length - trimmed.length);
      return scoreB - scoreA;
    });
    return prefixMatches[0].code;
  }

  return null;
}

/**
 * 同步版本：如果数据已加载则立即返回，未加载则返回 null。
 * 适用于渲染时快速尝试获取，不阻塞渲染。
 */
export function getIcdCodeByNameSync(
  name: string,
  version: 'ICD-10' | 'ICD-11' | 'all' = 'ICD-10',
): string | null {
  if (!name || !name.trim()) return null;
  const trimmed = name.trim();

  let entries: IcdEntry[] = [];
  if (version === 'ICD-10') entries = getIcd10Entries();
  else if (version === 'ICD-11') entries = getIcd11Entries();
  else entries = [...getIcd10Entries(), ...getIcd11Entries()];

  if (entries.length === 0) return null;

  const nameLower = trimmed.toLowerCase();
  const exact = entries.find((e) => e.name.toLowerCase() === nameLower);
  if (exact) return exact.code;

  const nameNoParen = trimmed.replace(/[（(].*?[)）]/g, '').trim().toLowerCase();
  if (nameNoParen && nameNoParen !== nameLower) {
    const noParenMatch = entries.find(
      (e) => e.name.toLowerCase() === nameNoParen,
    );
    if (noParenMatch) return noParenMatch.code;
  }

  return null;
}

/**
 * 格式化诊断名称 + ICD 编码的显示字符串
 * 例："精神分裂症" + "F20.900" → "精神分裂症（F20.900）"
 */
export function formatDiagnosisWithCode(name: string, code?: string | null): string {
  if (!name) return '';
  if (!code) return name;
  return `${name}（${code}）`;
}
