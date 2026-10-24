/**
 * 医保药品分类与代码 懒加载搜索模块
 * 数据来源：国家医保局 code.nhsa.gov.cn 公开数据
 * 规模：约 28 万条（西药+中成药）
 * 加载方式：fetch 懒加载 JSON，首屏不阻塞
 */

export interface NhsaDrugItem {
  code: string;           // 医保药品编码
  name: string;           // 药品名称（通用名）
  drugType: '西药' | '中成药'; // 药品类型
  dosageForm?: string;    // 剂型
  spec?: string;          // 规格
  manufacturer?: string;  // 生产企业
  approvalNumber?: string; // 批准文号（如有）
  category?: string;      // 分类/甲乙类
}

let cachedDrugs: NhsaDrugItem[] | null = null;
let loadingPromise: Promise<NhsaDrugItem[]> | null = null;
let loadError: Error | null = null;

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

export function loadNhsaDrugs(): Promise<NhsaDrugItem[]> {
  if (cachedDrugs) return Promise.resolve(cachedDrugs);
  if (loadingPromise) return loadingPromise;

  loadingPromise = fetch(`${getBaseUrl()}data/drugs-nhsa.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载医保药品数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: NhsaDrugItem[]) => {
      cachedDrugs = data;
      loadingPromise = null;
      return data;
    })
    .catch((err) => {
      loadError = err;
      loadingPromise = null;
      cachedDrugs = [];
      return [];
    });

  return loadingPromise;
}

export function getNhsaDrugStatus(): {
  loaded: boolean;
  loading: boolean;
  error: Error | null;
  count: number;
} {
  return {
    loaded: cachedDrugs !== null,
    loading: loadingPromise !== null,
    error: loadError,
    count: cachedDrugs?.length ?? 0,
  };
}

/**
 * 搜索医保药品（同步函数，数据未加载时触发加载并返回空）
 * 匹配优先级：名称精确 > 编码精确 > 名称包含 > 编码包含 > 厂家包含
 */
export function searchNhsaDrugs(
  keyword: string,
  options: { limit?: number; drugType?: '西药' | '中成药' | 'all' } = {}
): NhsaDrugItem[] {
  const { limit = 50, drugType = 'all' } = options;
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];

  if (!cachedDrugs) {
    if (!loadingPromise) void loadNhsaDrugs();
    return [];
  }

  const drugs = drugType === 'all'
    ? cachedDrugs
    : cachedDrugs.filter((d) => d.drugType === drugType);

  const results: Array<{ drug: NhsaDrugItem; score: number }> = [];

  for (let i = 0; i < drugs.length; i++) {
    const d = drugs[i];
    let score = 0;
    const nameLower = d.name.toLowerCase();
    const codeLower = d.code.toLowerCase();

    if (nameLower === kw) {
      score = 1000;
    } else if (codeLower === kw) {
      score = 900;
    } else if (nameLower.startsWith(kw)) {
      score = 200 - nameLower.length * 0.5;
    } else if (nameLower.includes(kw)) {
      const idx = nameLower.indexOf(kw);
      score = 150 - idx * 0.3 - nameLower.length * 0.1;
    } else if (codeLower.includes(kw)) {
      score = 80 - codeLower.length * 0.5;
    } else if (d.manufacturer?.toLowerCase().includes(kw)) {
      score = 30;
    }

    if (score > 0) {
      results.push({ drug: d, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map((r) => r.drug);
}
