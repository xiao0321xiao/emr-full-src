/**
 * 医保药品分类与代码 懒加载搜索模块
 * 数据来源：国家医保局 code.nhsa.gov.cn 公开数据
 * 规模：约 26.2 万条
 * 加载方式：fetch 懒加载 JSON，首屏不阻塞
 *
 * 原始数据字段（短名，节省体积）：
 *   c: 医保编码
 *   n: 通用名
 *   t: 商品名
 *   f: 剂型
 *   s: 规格
 *   m: 生产厂家
 *   a: 批准文号
 *   o: OTC标识（0=处方, 1=OTC）
 *
 * 加载后映射为长名字段（NhsaDrugItem），组件侧使用长名，可读性好。
 */

export interface NhsaDrugItem {
  code: string;           // 医保药品编码
  genericName: string;    // 通用名
  tradeName: string;      // 商品名（无则空字符串）
  dosageForm: string;     // 剂型
  spec: string;           // 规格
  manufacturer: string;   // 生产企业
  approvalNumber: string; // 批准文号
  otc: 0 | 1;             // OTC标识：0=处方, 1=OTC
}

/** 原始 JSON 中的短名字段类型 */
interface RawNhsaDrug {
  c: string;
  n: string;
  t: string;
  f: string;
  s: string;
  m: string;
  a: string;
  o: 0 | 1;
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

/** 将短名字段的原始数据映射为长名的 NhsaDrugItem */
function mapRawDrug(raw: RawNhsaDrug): NhsaDrugItem {
  return {
    code: raw.c,
    genericName: raw.n,
    tradeName: raw.t || '',
    dosageForm: raw.f || '',
    spec: raw.s || '',
    manufacturer: raw.m || '',
    approvalNumber: raw.a || '',
    otc: raw.o === 1 ? 1 : 0,
  };
}

export function loadNhsaDrugs(): Promise<NhsaDrugItem[]> {
  if (cachedDrugs) return Promise.resolve(cachedDrugs);
  if (loadingPromise) return loadingPromise;

  loadingPromise = fetch(`${getBaseUrl()}data/drugs-nhsa.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载医保药品数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: RawNhsaDrug[]) => {
      const mapped = data.map(mapRawDrug);
      cachedDrugs = mapped;
      loadingPromise = null;
      return mapped;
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
 * 搜索字段：通用名、商品名、剂型、规格、厂家、批准文号、医保编码
 * 结果按匹配度排序，默认 limit 50 条
 */
export function searchNhsaDrugs(
  keyword: string,
  options: { limit?: number } = {}
): NhsaDrugItem[] {
  const { limit = 50 } = options;
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];

  if (!cachedDrugs) {
    if (!loadingPromise) void loadNhsaDrugs();
    return [];
  }

  const results: Array<{ drug: NhsaDrugItem; score: number }> = [];

  for (let i = 0; i < cachedDrugs.length; i++) {
    const d = cachedDrugs[i];
    let score = 0;
    const genericLower = d.genericName.toLowerCase();
    const tradeLower = d.tradeName.toLowerCase();
    const codeLower = d.code.toLowerCase();

    // 精确匹配（最高分）
    if (genericLower === kw) {
      score = 1000;
    } else if (tradeLower === kw) {
      score = 950;
    } else if (codeLower === kw) {
      score = 900;
    }
    // 前缀匹配
    else if (genericLower.startsWith(kw)) {
      score = 200 - genericLower.length * 0.3;
    } else if (tradeLower.startsWith(kw)) {
      score = 180 - tradeLower.length * 0.3;
    }
    // 包含匹配
    else if (genericLower.includes(kw)) {
      const idx = genericLower.indexOf(kw);
      score = 150 - idx * 0.3 - genericLower.length * 0.1;
    } else if (tradeLower.includes(kw)) {
      const idx = tradeLower.indexOf(kw);
      score = 130 - idx * 0.3 - tradeLower.length * 0.1;
    } else if (codeLower.includes(kw)) {
      score = 80 - codeLower.length * 0.3;
    } else if (d.approvalNumber.toLowerCase().includes(kw)) {
      score = 60;
    } else if (d.manufacturer.toLowerCase().includes(kw)) {
      score = 40;
    } else if (d.dosageForm.toLowerCase().includes(kw)) {
      score = 20;
    } else if (d.spec.toLowerCase().includes(kw)) {
      score = 15;
    }

    if (score > 0) {
      results.push({ drug: d, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map((r) => r.drug);
}
