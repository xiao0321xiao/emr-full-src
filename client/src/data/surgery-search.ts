/**
 * 手术搜索模块
 * - ICD-9-CM-3 国临版全量（17054 条），fetch 懒加载
 * - ICD-10-PCS 全量（79115 条），fetch 懒加载
 * - 支持编码、名称（中英文）、章节模糊搜索，按相关度排序
 * - 按需懒加载，首屏不阻塞
 */

export interface SurgeryEntry {
  code: string;        // 编码
  name: string;        // 中文名称
  system: 'ICD-9-CM-3' | 'ICD-10-PCS';  // 编码体系
  key: string;         // 唯一键，如 'icd9:00.01' 或 'icd10pcs:0016070'
  chapter?: string;    // 章节
  grade?: string;      // 级别（ICD-9-CM-3才有）
  price?: number;      // 参考价格（元），部分条目才有
  nameEn?: string;     // 英文名（ICD-10-PCS才有）
}

// === ICD-9-CM-3 JSON 原始结构 ===
interface Icd9Cm3Raw {
  code: string;
  name: string;
  chapter: string;
  chapterCode: string;
  level: string;
  class: string;
  pinyin: string;
  source: string;
  price?: number;
}

// === ICD-10-PCS JSON 原始结构 ===
interface Icd10PcsRaw {
  code: string;
  name_en: string;
  name_zh: string;
  section: string;
  section_name: string;
  section_name_zh: string;
  body_system: string;
  body_system_name: string;
  body_system_name_zh: string;
  root_operation: string;
  root_operation_name: string;
  root_operation_name_zh: string;
  approach: string;
  device: string;
  qualifier: string;
  short_name_en: string;
}

// === 缓存 ===
let cachedIcd9: SurgeryEntry[] | null = null;
let icd9LoadingPromise: Promise<SurgeryEntry[]> | null = null;
let icd9LoadError: Error | null = null;

let cachedIcd10Pcs: SurgeryEntry[] | null = null;
let icd10PcsLoadingPromise: Promise<SurgeryEntry[]> | null = null;
let icd10PcsLoadError: Error | null = null;

function getBaseUrl(): string {
  const baseEl = document.querySelector('base');
  if (baseEl && baseEl.href) {
    try {
      const url = new URL(baseEl.href, window.location.origin);
      return url.pathname;
    } catch {
      // fall through
    }
  }
  const path = window.location.pathname;
  const match = path.match(/^(\/app\/[^/]+\/)/);
  if (match) return match[1];
  return '/';
}

/**
 * 加载 ICD-9-CM-3 全量数据（fetch 懒加载，带缓存）
 */
export function loadSurgeryIcd9(): Promise<SurgeryEntry[]> {
  if (cachedIcd9) return Promise.resolve(cachedIcd9);
  if (icd9LoadingPromise) return icd9LoadingPromise;

  icd9LoadingPromise = fetch(`${getBaseUrl()}data/surgery-icd9cm3.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载ICD-9-CM-3数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: Icd9Cm3Raw[]) => {
      cachedIcd9 = data.map((item) => ({
        code: item.code,
        name: item.name,
        system: 'ICD-9-CM-3' as const,
        key: `icd9:${item.code}`,
        chapter: item.chapter,
        grade: item.level,
        price: item.price,
      }));
      icd9LoadingPromise = null;
      return cachedIcd9;
    })
    .catch((err) => {
      icd9LoadError = err;
      icd9LoadingPromise = null;
      cachedIcd9 = [];
      return cachedIcd9;
    });

  return icd9LoadingPromise;
}

/**
 * 加载 ICD-10-PCS 全量数据（fetch 懒加载，带缓存）
 */
export function loadSurgeryIcd10Pcs(): Promise<SurgeryEntry[]> {
  if (cachedIcd10Pcs) return Promise.resolve(cachedIcd10Pcs);
  if (icd10PcsLoadingPromise) return icd10PcsLoadingPromise;

  icd10PcsLoadingPromise = fetch(`${getBaseUrl()}data/surgery-icd10pcs.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载ICD-10-PCS数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: Icd10PcsRaw[]) => {
      cachedIcd10Pcs = data.map((item) => ({
        code: item.code,
        name: item.name_zh,
        system: 'ICD-10-PCS' as const,
        key: `icd10pcs:${item.code}`,
        chapter: item.body_system_name_zh,
        nameEn: item.name_en,
      }));
      icd10PcsLoadingPromise = null;
      return cachedIcd10Pcs;
    })
    .catch((err) => {
      icd10PcsLoadError = err;
      icd10PcsLoadingPromise = null;
      cachedIcd10Pcs = [];
      return cachedIcd10Pcs;
    });

  return icd10PcsLoadingPromise;
}

export function getSurgeryIcd9Status(): {
  loaded: boolean;
  loading: boolean;
  error: Error | null;
  count: number;
} {
  return {
    loaded: cachedIcd9 !== null,
    loading: icd9LoadingPromise !== null,
    error: icd9LoadError,
    count: cachedIcd9?.length ?? 0,
  };
}

export function getSurgeryIcd10PcsStatus(): {
  loaded: boolean;
  loading: boolean;
  error: Error | null;
  count: number;
} {
  return {
    loaded: cachedIcd10Pcs !== null,
    loading: icd10PcsLoadingPromise !== null,
    error: icd10PcsLoadError,
    count: cachedIcd10Pcs?.length ?? 0,
  };
}

export function getIcd9Data(): SurgeryEntry[] {
  return cachedIcd9 ?? [];
}

export function getIcd10PcsData(): SurgeryEntry[] {
  return cachedIcd10Pcs ?? [];
}

interface SearchOptions {
  limit?: number;
  system?: 'ICD-9-CM-3' | 'ICD-10-PCS' | 'all';
}

/**
 * 模糊搜索手术条目
 * 相关度排序（从高到低）：
 *   1. 编码精确匹配
 *   2. 名称开头匹配
 *   3. 编码前缀匹配
 *   4. 名称包含匹配
 *   5. 编码包含匹配
 *   6. 英文名包含（仅 ICD-10-PCS）
 *
 * 混合体系结果时，同分数下 ICD-9-CM-3 排前面（国内主要使用）。
 *
 * 注意：数据为懒加载，首次调用时若尚未加载完成，会触发加载并返回空数组。
 * 建议在组件 mount 时调用 loadSurgeryIcd9() 预加载。
 */
export function searchSurgeries(
  keyword: string,
  options: SearchOptions = {},
): SurgeryEntry[] {
  const { limit = 50, system: systemFilter = 'all' } = options;
  if (!keyword || !keyword.trim()) return [];

  const kw = keyword.trim().toLowerCase();

  let icd9Entries: SurgeryEntry[] = [];
  let icd10PcsEntries: SurgeryEntry[] = [];

  if (systemFilter === 'ICD-9-CM-3' || systemFilter === 'all') {
    if (cachedIcd9) {
      icd9Entries = cachedIcd9;
    } else if (!icd9LoadingPromise) {
      void loadSurgeryIcd9();
    }
  }
  if (systemFilter === 'ICD-10-PCS' || systemFilter === 'all') {
    if (cachedIcd10Pcs) {
      icd10PcsEntries = cachedIcd10Pcs;
    } else if (!icd10PcsLoadingPromise) {
      void loadSurgeryIcd10Pcs();
    }
  }

  const entries: SurgeryEntry[] = [...icd9Entries, ...icd10PcsEntries];
  if (entries.length === 0) return [];

  const results: Array<{ entry: SurgeryEntry; score: number }> = [];
  const kwLower = kw;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const codeLower = entry.code.toLowerCase();
    const nameLower = entry.name.toLowerCase();
    const nameEnLower = entry.nameEn?.toLowerCase() || '';
    const chapterLower = entry.chapter?.toLowerCase() || '';
    // ICD-9-CM-3 体系作为加分（同分时排前面）
    const systemBonus = entry.system === 'ICD-9-CM-3' ? 0.5 : 0;
    let score = 0;

    // 1. 编码精确匹配（最高优先级）
    if (codeLower === kwLower) {
      score = 1000;
    }
    // 2. 名称开头匹配
    else if (nameLower.startsWith(kwLower)) {
      score = 800 - nameLower.length * 0.1;
    }
    // 3. 编码前缀匹配
    else if (codeLower.startsWith(kwLower)) {
      score = 600 - codeLower.length;
    }
    // 4. 名称包含匹配
    else if (nameLower.includes(kwLower)) {
      const idx = nameLower.indexOf(kwLower);
      score = 400 - idx * 0.5 - nameLower.length * 0.05;
    }
    // 5. 编码包含匹配
    else if (codeLower.includes(kwLower)) {
      score = 200 - codeLower.length;
    }
    // 6. 英文名包含（仅 ICD-10-PCS）
    else if (nameEnLower && nameEnLower.includes(kwLower)) {
      const idx = nameEnLower.indexOf(kwLower);
      score = 100 - idx * 0.3 - nameEnLower.length * 0.02;
    }
    // 7. 章节包含（弱匹配）
    else if (chapterLower && chapterLower.includes(kwLower)) {
      score = 50;
    }
    // 8. 逐字模糊匹配（名称）
    else {
      let pos = -1;
      let matched = true;
      let stepSum = 0;
      for (let c = 0; c < kwLower.length; c++) {
        const next = nameLower.indexOf(kwLower[c], pos + 1);
        if (next === -1) {
          matched = false;
          break;
        }
        stepSum += next - pos - 1;
        pos = next;
      }
      if (matched && kwLower.length >= 2) {
        score = 30 - stepSum * 0.1 - nameLower.length * 0.05;
      }
    }

    if (score > 0) {
      results.push({ entry, score: score + systemBonus });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map((r) => r.entry);
}
