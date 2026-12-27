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
let pinyinIndex: Map<string, number[]> | null = null;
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

const PINYIN_MAP: Record<string, string> = {
  '阿': 'a', '艾': 'a', '安': 'a', '氨': 'a', '奥': 'a',
  '八': 'b', '巴': 'b', '白': 'b', '百': 'b', '半': 'b', '保': 'b', '贝': 'b', '苯': 'b', '比': 'b', '吡': 'b', '苄': 'b', '别': 'b', '丙': 'b', '布': 'b',
  '茶': 'c', '柴': 'c', '长春': 'cc', '雌': 'c', '次': 'c', '促': 'c',
  '达': 'd', '大': 'd', '胆': 'd', '地': 'd', '滴': 'd', '碘': 'd', '丁': 'd', '东': 'd', '冬': 'd', '毒': 'd', '度': 'd', '多': 'd',
  '二': 'e', '厄': 'e',
  '法': 'f', '凡': 'f', '反': 'f', '方': 'f', '芬': 'f', '酚': 'f', '呋': 'f', '氟': 'f', '福': 'f', '复': 'f',
  '甘': 'g', '肝': 'g', '高': 'g', '戈': 'g', '格': 'g', '更': 'g', '枸': 'g', '谷': 'g', '骨': 'g', '瓜': 'g', '观': 'g', '冠': 'g', '光': 'g', '桂': 'g',
  '哈': 'h', '海': 'h', '汉': 'h', '蒿': 'h', '合': 'h', '核': 'h', '红': 'h', '琥': 'h', '环': 'h', '黄': 'h', '灰': 'h', '活': 'h',
  '吉': 'j', '激': 'j', '甲': 'j', '间': 'j', '碱': 'j', '降': 'j', '胶': 'j', '焦': 'j', '角': 'j', '结': 'j', '金': 'j', '精': 'j', '酒': 'j', '桔': 'j', '局': 'j', '菊': 'j', '聚': 'j', '决': 'j', '绝': 'j',
  '卡': 'k', '开': 'k', '凯': 'k', '抗': 'k', '可': 'k', '克': 'k', '咳': 'k', '口': 'k', '快': 'k', '喹': 'k',
  '拉': 'l', '莱': 'l', '赖': 'l', '兰': 'l', '雷': 'l', '冷': 'l', '利': 'l', '痢': 'l', '莲': 'l', '联': 'l', '亮': 'l', '林': 'l', '磷': 'l', '灵': 'l', '硫': 'l', '六': 'l', '龙': 'l', '芦': 'l', '氯': 'l', '螺': 'l', '洛': 'l',
  '吗': 'm', '麻': 'm', '马': 'm', '麦': 'm', '毛': 'm', '霉': 'm', '美': 'm', '门': 'm', '咪': 'm', '弥': 'm', '蜜': 'm', '棉': 'm', '灭': 'm', '莫': 'm', '母': 'm',
  '那': 'n', '纳': 'n', '奈': 'n', '脑': 'n', '内': 'n', '尼': 'n', '尿': 'n', '宁': 'n', '牛': 'n', '浓': 'n',
  '帕': 'p', '派': 'p', '泮': 'p', '培': 'p', '喷': 'p', '皮': 'p', '匹': 'p', '片': 'p', '泼': 'p', '扑': 'p', '普': 'p',
  '七': 'q', '齐': 'q', '奇': 'q', '前': 'q', '强': 'q', '青': 'q', '轻': 'q', '氢': 'q', '清': 'q', '庆': 'q', '秋': 'q', '曲': 'q', '去': 'q', '全': 'q', '缺': 'q',
  '人': 'r', '妊': 'r', '溶': 'r', '肉': 'r', '乳': 'r', '瑞': 'r',
  '塞': 's', '三': 's', '色': 's', '沙': 's', '山': 's', '善': 's', '伤': 's', '上': 's', '舍': 's', '射': 's', '肾': 's', '生': 's', '十': 's', '石': 's', '食': 's', '史': 's', '世': 's', '舒': 's', '双': 's', '水': 's', '司': 's', '思': 's', '斯': 's', '松': 's', '苏': 's', '酸': 's', '缩': 's',
  '他': 't', '塔': 't', '太': 't', '碳': 't', '糖': 't', '特': 't', '替': 't', '天': 't', '铁': 't', '通': 't', '酮': 't', '头': 't', '兔': 't',
  '万': 'w', '维': 'w', '伪': 'w', '胃': 'w', '温': 'w', '乌': 'w', '无': 'w', '五': 'w', '戊': 'w',
  '西': 'x', '吸': 'x', '希': 'x', '锡': 'x', '喜': 'x', '细': 'x', '仙': 'x', '腺': 'x', '香': 'x', '消': 'x', '硝': 'x', '小': 'x', '心': 'x', '辛': 'x', '新': 'x', '醒': 'x', '杏': 'x', '雄': 'x', '溴': 'x', '血': 'x',
  '鸦': 'y', '亚': 'y', '烟': 'y', '盐': 'y', '眼': 'y', '羊': 'y', '氧': 'y', '药': 'y', '叶': 'y', '液': 'y', '伊': 'y', '依': 'y', '胰': 'y', '乙': 'y', '异': 'y', '抑': 'y', '益': 'y', '银': 'y', '吲': 'y', '婴': 'y', '硬': 'y', '右': 'y', '鱼': 'y', '育': 'y', '玉': 'y', '愈': 'y', '原': 'y', '月': 'y', '孕': 'y',
  '杂': 'z', '再': 'z', '早': 'z', '枣': 'z', '镇': 'z', '正': 'z', '脂': 'z', '止': 'z', '中': 'z', '重': 'z', '周': 'z', '注': 'z', '柱': 'z', '转': 'z', '子': 'z', '紫': 'z', '左': 'z',
};

function getPinyinInitials(text: string): string {
  let result = '';
  for (const ch of text) {
    const pinyin = PINYIN_MAP[ch];
    if (pinyin) {
      result += pinyin[0];
    } else if (/[a-zA-Z0-9]/.test(ch)) {
      result += ch.toLowerCase();
    }
  }
  return result;
}

function buildPinyinIndex(drugs: NhsaDrugItem[]): Map<string, number[]> {
  const index = new Map<string, number[]>();
  for (let i = 0; i < drugs.length; i++) {
    const d = drugs[i];
    const genericPy = getPinyinInitials(d.genericName);
    const tradePy = getPinyinInitials(d.tradeName);
    const mfPy = getPinyinInitials(d.manufacturer);
    const allPys = new Set<string>();
    if (genericPy) allPys.add(genericPy);
    if (tradePy) allPys.add(tradePy);
    if (mfPy) allPys.add(mfPy);
    for (const py of allPys) {
      for (let len = 2; len <= py.length; len++) {
        const prefix = py.slice(0, len);
        const existing = index.get(prefix);
        if (existing) {
          existing.push(i);
        } else {
          index.set(prefix, [i]);
        }
      }
    }
  }
  return index;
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
      pinyinIndex = buildPinyinIndex(mapped);
      loadingPromise = null;
      return mapped;
    })
    .catch((err) => {
      loadError = err;
      loadingPromise = null;
      cachedDrugs = [];
      pinyinIndex = new Map();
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

export interface NhsaSearchResult {
  items: NhsaDrugItem[];
  total: number;
}

/**
 * 搜索医保药品（同步函数，数据未加载时触发加载并返回空）
 * 搜索字段：通用名、商品名、剂型、规格、厂家、批准文号、医保编码 + 拼音首字母
 * 结果按匹配度排序，默认 limit 200 条，返回结果含 total 总数
 */
export function searchNhsaDrugs(
  keyword: string,
  options: { limit?: number } = {}
): NhsaSearchResult {
  const { limit = 200 } = options;
  const kw = keyword.trim().toLowerCase();
  if (!kw || !cachedDrugs) {
    if (!cachedDrugs && !loadingPromise) void loadNhsaDrugs();
    return { items: [], total: 0 };
  }

  const isPinyin = /^[a-z]+$/.test(kw);
  let candidates: number[] | null = null;

  if (isPinyin && pinyinIndex && kw.length >= 2) {
    candidates = pinyinIndex.get(kw) || null;
  }

  const results: Array<{ drug: NhsaDrugItem; score: number }> = [];
  const searchSpace = candidates ? candidates : cachedDrugs.map((_, i) => i);

  for (const idx of searchSpace) {
    const d = cachedDrugs[idx];
    let score = 0;
    const genericLower = d.genericName.toLowerCase();
    const tradeLower = d.tradeName.toLowerCase();
    const codeLower = d.code.toLowerCase();
    const mfLower = d.manufacturer.toLowerCase();
    const formLower = d.dosageForm.toLowerCase();
    const specLower = d.spec.toLowerCase();
    const approvalLower = d.approvalNumber.toLowerCase();

    if (genericLower === kw) {
      score = 1000;
    } else if (tradeLower === kw) {
      score = 950;
    } else if (codeLower === kw) {
      score = 900;
    } else if (genericLower.startsWith(kw)) {
      score = 200 - genericLower.length * 0.3;
    } else if (tradeLower.startsWith(kw)) {
      score = 180 - tradeLower.length * 0.3;
    } else if (genericLower.includes(kw)) {
      const pos = genericLower.indexOf(kw);
      score = 150 - pos * 0.3 - genericLower.length * 0.1;
    } else if (tradeLower.includes(kw)) {
      const pos = tradeLower.indexOf(kw);
      score = 130 - pos * 0.3 - tradeLower.length * 0.1;
    } else if (codeLower.includes(kw)) {
      score = 80 - codeLower.length * 0.3;
    } else if (approvalLower.includes(kw)) {
      score = 60;
    } else if (mfLower.includes(kw)) {
      score = 40;
    } else if (formLower.includes(kw)) {
      score = 20;
    } else if (specLower.includes(kw)) {
      score = 15;
    }

    if (score > 0) {
      results.push({ drug: d, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return {
    items: results.slice(0, limit).map((r) => r.drug),
    total: results.length,
  };
}
