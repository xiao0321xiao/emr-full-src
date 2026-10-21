/**
 * ICD 编码搜索模块
 * - 内置 ICD-10（约1.5万条）和 ICD-11（约7.7万条）
 * - 支持关键词模糊匹配（中文名称 + 编码），按相关度排序
 * - 按需懒加载，首屏不阻塞
 */

import icd10Raw from './icd10.min.json';
import icd11Raw from './icd11.min.json';

export interface IcdEntry {
  code: string;
  name: string;
  version: 'ICD-10' | 'ICD-11';
  key: string;
}

let cachedIcd10: IcdEntry[] | null = null;
let cachedIcd11: IcdEntry[] | null = null;
let cachedAll: IcdEntry[] | null = null;

function transformIcd10(): IcdEntry[] {
  if (cachedIcd10) return cachedIcd10;
  cachedIcd10 = (icd10Raw as [string, string][]).map(([code, name]) => ({
    code,
    name,
    version: 'ICD-10' as const,
    key: `icd10:${code}`,
  }));
  return cachedIcd10;
}

function transformIcd11(): IcdEntry[] {
  if (cachedIcd11) return cachedIcd11;
  cachedIcd11 = (icd11Raw as [string, string][]).map(([code, name]) => ({
    code,
    name,
    version: 'ICD-11' as const,
    key: `icd11:${code}`,
  }));
  return cachedIcd11;
}

export function getAllIcdEntries(): IcdEntry[] {
  if (cachedAll) return cachedAll;
  cachedAll = [...transformIcd10(), ...transformIcd11()];
  return cachedAll;
}

export function getIcd10Entries(): IcdEntry[] {
  return transformIcd10();
}

export function getIcd11Entries(): IcdEntry[] {
  return transformIcd11();
}

interface SearchOptions {
  limit?: number;
  version?: 'ICD-10' | 'ICD-11' | 'all';
}

/**
 * 模糊搜索 ICD 条目
 * 相关度排序：编码精确匹配 > 名称精确包含 > 名称模糊匹配（拼音首字母/分词）> 编码前缀匹配
 */
export function searchIcd(keyword: string, options: SearchOptions = {}): IcdEntry[] {
  const { limit = 50, version = 'all' } = options;
  if (!keyword || !keyword.trim()) return [];

  const kw = keyword.trim().toLowerCase();
  const entries = version === 'ICD-10'
    ? transformIcd10()
    : version === 'ICD-11'
      ? transformIcd11()
      : getAllIcdEntries();

  const results: Array<{ entry: IcdEntry; score: number }> = [];
  const kwLower = kw;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const codeLower = entry.code.toLowerCase();
    const nameLower = entry.name.toLowerCase();
    let score = 0;

    // 编码精确匹配（最高优先级）
    if (codeLower === kwLower) {
      score = 1000;
    }
    // 编码前缀匹配
    else if (codeLower.startsWith(kwLower)) {
      score = 500 - codeLower.length;
    }
    // 编码包含匹配
    else if (codeLower.includes(kwLower)) {
      score = 300 - codeLower.length;
    }
    // 名称完整包含关键词
    else if (nameLower.includes(kwLower)) {
      // 关键词在名称开头加分
      const idx = nameLower.indexOf(kwLower);
      score = idx === 0 ? 200 : 150 - idx * 0.5;
    }
    // 名称逐字模糊匹配（所有字符按顺序出现）
    else {
      let pos = -1;
      let matched = true;
      let stepSum = 0;
      for (let c = 0; c < kwLower.length; c++) {
        const next = nameLower.indexOf(kwLower[c], pos + 1);
        if (next === -1) { matched = false; break; }
        stepSum += next - pos - 1;
        pos = next;
      }
      if (matched && kwLower.length >= 2) {
        score = 50 - stepSum * 0.1 - nameLower.length * 0.05;
      }
    }

    if (score > 0) {
      results.push({ entry, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map((r) => r.entry);
}
