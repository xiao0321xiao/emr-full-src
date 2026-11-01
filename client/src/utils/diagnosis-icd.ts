import { loadIcd10, getIcd10Entries, getIcd11Entries } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';

let icd10LoadPromise: Promise<void> | null = null;

/**
 * Fallback ICD-10 编码映射表
 * 用于补充 ICD-10 库中缺失的临床常用诊断名
 * 在精确匹配、去括号匹配、前缀匹配均失败后作为兜底
 */
export const FALLBACK_ICD_MAP: Readonly<Record<string, string>> = {
  '性偏好障碍': 'F65.9',
  '性偏好障碍？': 'F65.9',
  '自恋型人格特质': 'F60.8',
  '自恋型人格特质？': 'F60.8',
  '冲动控制障碍': 'F63.8',
  '冲动控制障碍（待排查）？': 'F63.8',
  '冲动控制障碍（重度）': 'F63.8',
  '轻躁狂发作': 'F30.0',
  '轻躁狂发作？': 'F30.0',
  '先天性阴茎发育不全': 'Q55.6',
  '先天性阴茎发育不全（小阴茎）': 'Q55.62',
  '小阴茎': 'Q55.62',
  '包皮龟头炎': 'N48.1',
  '龟头包皮炎': 'N48.1',
  '勃起功能障碍': 'N48.4',
  '阳痿': 'N48.4',
  '早泄': 'F52.400',
  '早泄，终生型': 'F52.400',
  '肛门瘙痒': 'L29.0',
  '肛门瘙痒症': 'L29.0',
  '肛门和直肠出血': 'K92.1',
  '便血': 'K92.1',
  '包皮过长': 'N47.1',
  '包茎': 'N47.3',
  '窥阴症': 'F65.300',
  '窥阴症，终生型': 'F65.300',
  '露阴症': 'F65.100',
  '露阴症，终生型': 'F65.100',
  '性受虐症': 'F65.500',
  '性受虐症，终生型': 'F65.500',
  '恋童症': 'F65.402',
  '恋童症，仅男性': 'F65.402',
  '男性性欲减退障碍': 'F52.000',
  '男性性欲减退障碍，终生型': 'F52.000',
  '性别烦躁': 'F64.9',
  '性别烦躁（青少年和成人期）': 'F64.9',
  '兴奋状态': 'R45.8',
  '痔疮': 'I84.9',
  '痔': 'I84.9',
  '肛门狭窄': 'K62.4',
  '月经失调（月经过多）': 'N92.000',
  '月经过多': 'N92.0',
  '便秘（功能性）': 'K59.0',
  '功能性便秘': 'K59.0',
  '阴茎折断': 'S38.2',
  '阴茎外伤': 'S38.2',
  '阴茎异常勃起': 'N48.3',
  '阴茎发育异常': 'Q55.6',
  '男性生殖器官发育异常': 'Q55.6',
  '男性生殖器官发育异常（含小阴茎）': 'Q55.6',
  '痔疮出血': 'I84.9',
  '产后出血': 'O72.9',
  '月经失调': 'N92.6',
  '肛门直肠出血': 'K92.1',
  '肛周湿疹': 'L30.9',
  '肛裂': 'K60.2',
  '肛瘘': 'K60.3',
  '肛周脓肿': 'K61.0',
  '直肠息肉': 'K62.1',
  '龟头炎': 'N48.1',
  '包皮炎': 'N48.1',
  '阴茎发育不全': 'Q55.6',
  '内痔出血': 'I84.3',
  '自恋型人格障碍': 'F60.8',
  '轻躁狂': 'F30.0',
  '直肠炎': 'K52.9',
  '肛窦炎': 'K62.8',
  '肛周毛囊炎': 'L02.91',
};

/**
 * 在 FALLBACK_ICD_MAP 中查找 ICD 编码
 * 查找顺序：原名 → 去括号 → 去末尾问号
 */
export function lookupFallbackIcd(name: string): string | null {
  const trimmed = name.trim();

  // 1. 原名直接查
  if (FALLBACK_ICD_MAP[trimmed]) return FALLBACK_ICD_MAP[trimmed];

  // 2. 去掉括号内容后查
  const nameNoParen = trimmed.replace(/[（(].*?[)）]/g, '').trim();
  if (nameNoParen && nameNoParen !== trimmed && FALLBACK_ICD_MAP[nameNoParen]) {
    return FALLBACK_ICD_MAP[nameNoParen];
  }

  // 3. 去掉末尾的问号（中文？或英文?）后查
  const nameNoQ = trimmed.replace(/[？?]+$/, '').trim();
  if (nameNoQ && nameNoQ !== trimmed && FALLBACK_ICD_MAP[nameNoQ]) {
    return FALLBACK_ICD_MAP[nameNoQ];
  }

  return null;
}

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

  // 4. Fallback：查手动维护的映射表
  const fallback = lookupFallbackIcd(trimmed);
  if (fallback) return fallback;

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

  // 3. Fallback：查手动维护的映射表
  const fallback = lookupFallbackIcd(trimmed);
  if (fallback) return fallback;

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
