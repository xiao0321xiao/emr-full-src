// RadLex Playbook 影像检查数据加载模块
// 数据通过 fetch 懒加载，不进前端 bundle

export interface RadLexItem {
  code: string;
  longName: string;
  partName: string;
  partType: string;
  rid: string;
  rpid: string;
  preferredName: string;
}

interface RawRadLexItem {
  code: string;
  longName: string;
  partName: string;
  partType: string;
  rid: string;
  rpid: string;
  preferredName: string;
}

let cachedData: RadLexItem[] | null = null;
let loadingPromise: Promise<RadLexItem[]> | null = null;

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

function mapRadLexItem(raw: RawRadLexItem): RadLexItem {
  return {
    code: raw.code,
    longName: raw.longName,
    partName: raw.partName,
    partType: raw.partType,
    rid: raw.rid,
    rpid: raw.rpid,
    preferredName: raw.preferredName,
  };
}

async function fetchAndParse(): Promise<RadLexItem[]> {
  const base = getBaseUrl();
  const url = `${base}data/radlex-playbook.json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `加载 RadLex 数据失败: ${response.status} ${response.statusText}`,
    );
  }
  const raw: RawRadLexItem[] = await response.json();
  return raw.map(mapRadLexItem);
}

/**
 * 加载 RadLex Playbook 影像检查数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadRadLexItems(): Promise<RadLexItem[]> {
  if (cachedData) return Promise.resolve(cachedData);

  if (loadingPromise) return loadingPromise;

  loadingPromise = fetchAndParse()
    .then((data) => {
      cachedData = data;
      loadingPromise = null;
      return data;
    })
    .catch((err) => {
      loadingPromise = null;
      throw err;
    });

  return loadingPromise;
}

/**
 * 搜索 RadLex 项目
 * 匹配字段：code, longName, partName, preferredName
 * 英文不区分大小写
 */
export function searchRadLexItems(
  data: RadLexItem[],
  keyword: string,
  limit: number = 50,
): RadLexItem[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const lower = trimmed.toLowerCase();

  // 第一阶段：编码前缀匹配
  const codePrefixMatches: RadLexItem[] = [];
  // 第二阶段：编码包含匹配
  const codeContainsMatches: RadLexItem[] = [];
  // 第三阶段：名称前缀匹配（longName）
  const namePrefixMatches: RadLexItem[] = [];
  // 第四阶段：各字段模糊匹配
  const fuzzyMatches: RadLexItem[] = [];

  for (const item of data) {
    if (
      codePrefixMatches.length +
        codeContainsMatches.length +
        namePrefixMatches.length +
        fuzzyMatches.length >=
      limit
    )
      break;

    const codeLower = item.code.toLowerCase();
    if (codeLower.startsWith(lower)) {
      codePrefixMatches.push(item);
      continue;
    }
    if (codeLower.includes(lower)) {
      codeContainsMatches.push(item);
      continue;
    }

    const longNameLower = item.longName.toLowerCase();
    if (longNameLower.startsWith(lower)) {
      namePrefixMatches.push(item);
      continue;
    }
    if (longNameLower.includes(lower)) {
      fuzzyMatches.push(item);
      continue;
    }

    if (item.partName) {
      const partNameLower = item.partName.toLowerCase();
      if (partNameLower.includes(lower)) {
        fuzzyMatches.push(item);
        continue;
      }
    }

    if (item.preferredName) {
      const prefLower = item.preferredName.toLowerCase();
      if (prefLower.includes(lower)) {
        fuzzyMatches.push(item);
        continue;
      }
    }
  }

  const result = [
    ...codePrefixMatches,
    ...codeContainsMatches,
    ...namePrefixMatches,
    ...fuzzyMatches,
  ];
  return result.slice(0, limit);
}

export interface RadLexModalityInfo {
  modality: string;
  count: number;
}

// 常见影像模态前缀（从 longName 或 partName 中提取）
const MODALITY_PREFIXES = [
  'CT',
  'MRI',
  'XR',
  'US',
  'NM',
  'PET',
  'MR',
  'DX',
  'RF',
  'FL',
  'MG',
  'PT',
  'XA',
  'ES',
  'OP',
] as const;

const MODALITY_LABELS: Record<string, string> = {
  CT: 'CT',
  MRI: 'MRI',
  MR: 'MRI',
  XR: 'X线',
  DX: 'X线摄影',
  RF: 'X线透视',
  FL: '透视',
  US: '超声',
  NM: '核医学',
  PET: 'PET',
  PT: 'PET',
  MG: '钼靶',
  XA: '血管造影',
  ES: '内镜',
  OP: '其他',
};

export function extractModality(item: RadLexItem): string {
  // 优先从 partName 提取
  if (item.partName) {
    const upper = item.partName.trim();
    for (const mod of MODALITY_PREFIXES) {
      if (upper.startsWith(mod + ' ') || upper === mod) {
        return MODALITY_LABELS[mod] || mod;
      }
    }
  }
  // 从 longName 前缀提取
  if (item.longName) {
    const upper = item.longName.trim();
    for (const mod of MODALITY_PREFIXES) {
      if (upper.startsWith(mod + ' ') || upper.startsWith(mod + '-')) {
        return MODALITY_LABELS[mod] || mod;
      }
    }
  }
  return '其他';
}

/**
 * 按影像模态分组统计
 * 模态从 partName 或 longName 前缀提取（CT/MRI/XR/US/NM/PET 等）
 */
export function getRadLexModalityList(
  data: RadLexItem[],
): RadLexModalityInfo[] {
  const map = new Map<string, number>();
  for (const item of data) {
    const modality = extractModality(item);
    map.set(modality, (map.get(modality) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([modality, count]) => ({ modality, count }))
    .sort((a, b) => b.count - a.count);
}
