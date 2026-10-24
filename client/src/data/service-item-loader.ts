// 医疗服务价格项目数据加载模块（国家医保局 40 批立项指南）
// 数据通过 fetch 懒加载，不进前端 bundle

export interface ServiceItem {
  code: string;
  name: string;
  category: string;
  unit: string;
  content: string;
  remarks: string;
  batch: number;
  batchTitle: string;
  sheet: string;
  source: string;
}

interface RawServiceItemData {
  items: Array<Omit<ServiceItem, 'batch'> & { batch: number | string }>;
}

const cache = new Map<string, ServiceItem[]>();
let loadingPromise: Promise<ServiceItem[]> | null = null;

function getBaseUrl(): string {
  // 优先使用 <base> 标签（Vite + 平台部署都会设置）
  const baseEl = document.querySelector('base');
  if (baseEl && baseEl.href) {
    try {
      const url = new URL(baseEl.href, window.location.origin);
      return url.pathname;
    } catch {
      // fall through
    }
  }
  // 兜底：从当前路径推断
  const path = window.location.pathname;
  const match = path.match(/^(\/app\/[^/]+\/)/);
  if (match) return match[1];
  return '/';
}

function mapItems(raw: Array<Omit<ServiceItem, 'batch'> & { batch: number | string }>): ServiceItem[] {
  return raw.map((item) => ({
    code: item.code,
    name: item.name,
    category: item.category,
    unit: item.unit,
    content: item.content ?? '',
    remarks: item.remarks ?? '',
    batch: Number(item.batch),
    batchTitle: item.batchTitle ?? '',
    sheet: item.sheet ?? '',
    source: item.source ?? '',
  }));
}

async function fetchAndParse(): Promise<ServiceItem[]> {
  const base = getBaseUrl();
  const url = `${base}data/service-items.json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`加载医疗服务项目数据失败: ${response.status} ${response.statusText}`);
  }
  const raw: RawServiceItemData = await response.json();
  return mapItems(raw.items);
}

/**
 * 加载医疗服务项目数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadServiceItems(): Promise<ServiceItem[]> {
  const cached = cache.get('service-items');
  if (cached) return Promise.resolve(cached);

  if (loadingPromise) return loadingPromise;

  loadingPromise = fetchAndParse()
    .then((data) => {
      cache.set('service-items', data);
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
 * 搜索工具：在给定数据中按关键词（名称/分类）过滤
 * 不区分大小写，结果默认限制 50 条
 */
export function searchServiceItems(
  data: ServiceItem[],
  keyword: string,
  limit: number = 50,
): ServiceItem[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const lower = trimmed.toLowerCase();

  // 第一阶段：名称前缀匹配（优先级最高）
  const namePrefix: ServiceItem[] = [];
  // 第二阶段：名称包含匹配
  const nameMatches: ServiceItem[] = [];
  // 第三阶段：分类匹配
  const categoryMatches: ServiceItem[] = [];

  for (const item of data) {
    if (namePrefix.length + nameMatches.length + categoryMatches.length >= limit) break;

    const nameLower = item.name.toLowerCase();
    if (nameLower.startsWith(lower)) {
      namePrefix.push(item);
      continue;
    }
    if (nameLower.includes(lower)) {
      nameMatches.push(item);
      continue;
    }

    const categoryLower = item.category.toLowerCase();
    if (categoryLower.includes(lower)) {
      categoryMatches.push(item);
      continue;
    }
  }

  const result = [...namePrefix, ...nameMatches, ...categoryMatches];
  return result.slice(0, limit);
}

/**
 * 获取分类列表（含计数），按分类名称排序
 */
export function getCategoryList(
  data: ServiceItem[],
): { category: string; count: number }[] {
  const map = new Map<string, { category: string; count: number }>();
  for (const item of data) {
    const key = item.category;
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
    } else {
      map.set(key, { category: key, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.category.localeCompare(b.category, 'zh-CN'));
}
