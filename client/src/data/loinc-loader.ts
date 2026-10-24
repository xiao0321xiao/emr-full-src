// LOINC 检验项目数据加载模块
// 数据通过 fetch 懒加载，不进前端 bundle

export interface LoincItem {
  code: string;
  component: string;
  property: string;
  time: string;
  system: string;
  scale: string;
  method: string;
  loincClass: string;
  longName: string;
  shortName: string;
  status: string;
  propertyZh?: string;
  timeZh?: string;
  systemZh?: string;
  scaleZh?: string;
  methodZh?: string;
  classZh?: string;
  nameZh?: string;
}

interface RawLoincItem {
  code: string;
  component: string;
  property: string;
  time: string;
  system: string;
  scale: string;
  method: string;
  loincClass: string;
  longName: string;
  shortName: string;
  status: string;
  propertyZh?: string;
  timeZh?: string;
  systemZh?: string;
  scaleZh?: string;
  methodZh?: string;
  classZh?: string;
  nameZh?: string;
}

let cachedData: LoincItem[] | null = null;
let loadingPromise: Promise<LoincItem[]> | null = null;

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

function mapLoincItem(raw: RawLoincItem): LoincItem {
  return {
    code: raw.code,
    component: raw.component,
    property: raw.property,
    time: raw.time,
    system: raw.system,
    scale: raw.scale,
    method: raw.method,
    loincClass: raw.loincClass,
    longName: raw.longName,
    shortName: raw.shortName,
    status: raw.status,
    propertyZh: raw.propertyZh,
    timeZh: raw.timeZh,
    systemZh: raw.systemZh,
    scaleZh: raw.scaleZh,
    methodZh: raw.methodZh,
    classZh: raw.classZh,
    nameZh: raw.nameZh,
  };
}

async function fetchAndParse(): Promise<LoincItem[]> {
  const base = getBaseUrl();
  const url = `${base}data/loinc-items.json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`加载 LOINC 数据失败: ${response.status} ${response.statusText}`);
  }
  const raw: RawLoincItem[] = await response.json();
  return raw.map(mapLoincItem);
}

/**
 * 加载 LOINC 检验项目数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadLoincItems(): Promise<LoincItem[]> {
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
 * 搜索 LOINC 项目
 * 匹配字段：code, component, longName, shortName, nameZh, classZh, systemZh, propertyZh, methodZh
 * 英文不区分大小写
 */
export function searchLoincItems(
  data: LoincItem[],
  keyword: string,
  limit: number = 50,
): LoincItem[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const lower = trimmed.toLowerCase();

  // 第一阶段：编码前缀匹配（优先级最高）
  const codePrefixMatches: LoincItem[] = [];
  // 第二阶段：编码包含匹配
  const codeContainsMatches: LoincItem[] = [];
  // 第三阶段：英文名精确/前缀匹配（component / shortName）
  const namePrefixMatches: LoincItem[] = [];
  // 第四阶段：各字段模糊匹配
  const fuzzyMatches: LoincItem[] = [];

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

    const componentLower = item.component.toLowerCase();
    if (componentLower.startsWith(lower)) {
      namePrefixMatches.push(item);
      continue;
    }
    const shortNameLower = item.shortName.toLowerCase();
    if (shortNameLower.startsWith(lower)) {
      namePrefixMatches.push(item);
      continue;
    }

    // 模糊匹配：搜索所有相关字段
    const longNameLower = item.longName.toLowerCase();
    if (longNameLower.includes(lower)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (componentLower.includes(lower)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (shortNameLower.includes(lower)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.nameZh && item.nameZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.classZh && item.classZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.systemZh && item.systemZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.propertyZh && item.propertyZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.methodZh && item.methodZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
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

export interface LoincClassInfo {
  loincClass: string;
  classZh: string;
  count: number;
}

/**
 * 按 LOINC 分类（loincClass / classZh）分组统计
 */
export function getLoincClassList(data: LoincItem[]): LoincClassInfo[] {
  const map = new Map<string, LoincClassInfo>();
  for (const item of data) {
    const key = item.loincClass;
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
    } else {
      map.set(key, {
        loincClass: key,
        classZh: item.classZh || key,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.classZh.localeCompare(b.classZh, 'zh'));
}
