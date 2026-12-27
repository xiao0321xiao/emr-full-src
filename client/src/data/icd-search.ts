/**
 * ICD 编码搜索模块
 * - ICD-10：国家医保局国临版（10,635 条叶子编码），fetch 懒加载
 * - ICD-11：WHO ICD-11 MMS 2026 线性化全集（35,692 条），fetch 懒加载
 * - 支持关键词模糊匹配（中文名称 + 编码），按相关度排序
 * - 按需懒加载，首屏不阻塞
 */

import { icd11Extra } from './icd11-extra';
import { icd10Extra } from './icd10-extra';

export interface IcdEntry {
  code: string;
  name: string;
  version: 'ICD-10' | 'ICD-11';
  key: string;
  chapter?: string;
  py?: string;
}

let cachedIcd10: IcdEntry[] | null = null;
let icd10LoadingPromise: Promise<IcdEntry[]> | null = null;
let icd10LoadError: Error | null = null;
let cachedIcd11: IcdEntry[] | null = null;
let icd11LoadingPromise: Promise<IcdEntry[]> | null = null;
let icd11LoadError: Error | null = null;
let cachedAll: IcdEntry[] | null = null;

/* ---- 搜索性能优化 ----
 * 门诊「选择诊断」每敲一个字都会走一遍全库（ICD-10 1 万 + ICD-11 3.5 万）匹配，
 * 原实现对每条记录现算 toLowerCase()，一次输入就是近十万次字符串分配，输入明显卡顿。
 * 这里做两件事：① 每条记录的小写形式算一次就缓存；② 相同关键词的结果整体缓存。
 */
interface IcdLowerEntry {
  code: string;
  name: string;
  py: string;
}
const lowerCache = new WeakMap<IcdEntry, IcdLowerEntry>();

function lowerOf(entry: IcdEntry): IcdLowerEntry {
  let cached = lowerCache.get(entry);
  if (!cached) {
    cached = {
      code: entry.code.toLowerCase(),
      name: entry.name.toLowerCase(),
      py: entry.py ? entry.py.toLowerCase() : '',
    };
    lowerCache.set(entry, cached);
  }
  return cached;
}

const SEARCH_CACHE_MAX = 200;
const searchResultCache = new Map<string, IcdEntry[]>();

/* 合并后的检索数组（ICD-10 + ICD-11），库未变时复用 */
let combinedCache: { a: IcdEntry[]; b: IcdEntry[]; list: IcdEntry[] } | null = null;

function clearSearchResultCache(): void {
  searchResultCache.clear();
  combinedCache = null;
}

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
 * 加载 ICD-10 国临版数据（fetch 懒加载，带缓存）
 */
export function loadIcd10(): Promise<IcdEntry[]> {
  if (cachedIcd10) return Promise.resolve(cachedIcd10);
  if (icd10LoadingPromise) return icd10LoadingPromise;

  icd10LoadingPromise = fetch(`${getBaseUrl()}data/icd10-nhsa.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载ICD-10数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: Array<{ code: string; name: string; chapter: string; level: number; py?: string }>) => {
      const baseEntries: IcdEntry[] = data.map((item) => ({
        code: item.code,
        name: item.name,
        version: 'ICD-10' as const,
        key: `icd10:${item.code}`,
        chapter: item.chapter,
        py: item.py,
      }));
      // 合并补充编码，去重（以编码为准）
      const codeSet = new Set(baseEntries.map((e) => e.code));
      const extraEntries: IcdEntry[] = icd10Extra
        .filter(([code]) => !codeSet.has(code))
        .map(([code, name]) => ({
          code,
          name,
          version: 'ICD-10' as const,
          key: `icd10:${code}`,
        }));
      cachedIcd10 = [...baseEntries, ...extraEntries];
      clearSearchResultCache();
      cachedAll = null;
      icd10LoadingPromise = null;
      return cachedIcd10;
    })
    .catch((err) => {
      icd10LoadError = err;
      icd10LoadingPromise = null;
      // 主数据加载失败时，仍保留 extra 补充数据作为兜底
      cachedIcd10 = icd10Extra.map(([code, name]) => ({
        code,
        name,
        version: 'ICD-10' as const,
        key: `icd10:${code}`,
      }));
      return cachedIcd10;
    });

  return icd10LoadingPromise;
}

export function getIcd10Status(): { loaded: boolean; loading: boolean; error: Error | null; count: number } {
  return {
    loaded: cachedIcd10 !== null,
    loading: icd10LoadingPromise !== null,
    error: icd10LoadError,
    count: cachedIcd10?.length ?? 0,
  };
}

// 合并基础数据和扩充数据，去重（以编码为准）
function mergeData(base: [string, string][], extra: [string, string][]): [string, string][] {
  const map = new Map<string, string>();
  for (const [code, name] of base) {
    map.set(code, name);
  }
  for (const [code, name] of extra) {
    if (!map.has(code)) {
      map.set(code, name);
    }
  }
  return Array.from(map.entries()) as [string, string][];
}
const searchAliases: Record<string, string[]> = {
  '小阴茎': ['N48.5'],
  '阴茎发育不全': ['N48.5'],
  '阳萎': ['F52.2', 'N48.4'],
  '勃起障碍': ['F52.2', 'N48.4'],
  'ED': ['F52.2', 'N48.4'],
  '高血压': ['I10', 'I11', 'I12', 'I13', 'I15'],
  '高血压病': ['I10'],
  '原发性高血压': ['I10'],
  '糖尿病': ['E10', 'E11', 'E12', 'E13', 'E14'],
  '消渴': ['E11'],
  '糖网': ['E11.3', 'H20'],
  '糖尿病视网膜病变': ['E11.3', 'H20'],
  '糖尿病肾病': ['E11.2', 'N08.0'],
  '甲亢': ['E05'],
  '甲状腺功能亢进': ['E05'],
  '甲减': ['E03'],
  '甲状腺功能减退': ['E03'],
  '卒中': ['I63', 'I64', 'I60', 'I61'],
  '中风': ['I63', 'I64'],
  '脑梗': ['I63'],
  '脑梗死': ['I63'],
  '脑出血': ['I61'],
  '冠心病': ['I25', 'I20', 'I21'],
  '心梗': ['I21'],
  '心肌梗死': ['I21'],
  '心绞痛': ['I20'],
  '心衰': ['I50'],
  '心力衰竭': ['I50'],
  '房颤': ['I48'],
  '心房颤动': ['I48'],
  '心律失常': ['I49', 'I45', 'I47'],
  '早搏': ['I45.1', 'I45.6'],
  '心悸': ['R00.2', 'I49.9'],
  '肺炎': ['J18', 'J15', 'J12', 'J13'],
  '慢阻肺': ['J44'],
  'COPD': ['J44'],
  '哮喘': ['J45'],
  '支气管哮喘': ['J45'],
  '支气管炎': ['J20', 'J21', 'J40'],
  '胃炎': ['K29'],
  '胃溃疡': ['K25'],
  '十二指肠溃疡': ['K26'],
  '肝硬化': ['K74'],
  '肝炎': ['B15', 'B16', 'B17', 'B18'],
  '胆囊炎': ['K81'],
  '胆结石': ['K80'],
  '胆囊结石': ['K80'],
  '胰腺炎': ['K85'],
  '阑尾炎': ['K35', 'K36', 'K37'],
  '便秘': ['K59.0'],
  '腹泻': ['A09', 'K59.1'],
  '肾炎': ['N00', 'N01', 'N03'],
  '肾结石': ['N20', 'N13'],
  '尿路感染': ['N39.0'],
  '尿感': ['N39.0'],
  '贫血': ['D50', 'D51', 'D52', 'D53', 'D59', 'D60'],
  '缺铁性贫血': ['D50'],
  '白血病': ['C91', 'C92', 'C93', 'C94', 'C95'],
  '血小板减少': ['D69'],
  '类风湿': ['M06', 'M05'],
  '类风湿关节炎': ['M06'],
  '红斑狼疮': ['M32'],
  'SLE': ['M32'],
  '痛风': ['M10'],
  '骨质疏松': ['M81', 'M80'],
  '骨松': ['M81'],
  '腰椎间盘突出': ['M51.2', 'M51.1'],
  '腰突': ['M51.2'],
  '颈椎病': ['M47', 'M50'],
  '肩周炎': ['M75.0'],
  '五十肩': ['M75.0'],
  '抑郁症': ['F32', 'F33'],
  '抑郁': ['F32', 'F33'],
  '精神分裂症': ['F20'],
  '精神分裂': ['F20'],
  '精神科': ['F00', 'F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F09'],
  '双相': ['F31'],
  '双相情感障碍': ['F31'],
  '双相障碍': ['F31'],
  '躁狂发作': ['F30', 'F31.1', 'F31.2'],
  '躁郁症': ['F31'],
  '双相混合发作': ['F31.5', 'F31.6'],
  '混合性发作': ['F31.5', 'F31.6'],
  '混合发作': ['F31.5', 'F31.6'],
  '双相抑郁': ['F31.3', 'F31.4', 'F31.5'],
  '双相躁狂': ['F31.0', 'F31.1', 'F31.2'],
  '伴精神病性症状': ['F31.2', 'F31.5'],
  '不伴精神病性症状': ['F31.1', 'F31.4'],
  '心因性呕吐': ['F50.5', 'F45.3'],
  '功能性呕吐': ['F50.5'],
  '进食障碍': ['F50'],
  '焦虑症': ['F41.1', 'F40'],
  '焦虑': ['F41', 'F40'],
  '强迫症': ['F42'],
  '强迫障碍': ['F42'],
  '惊恐发作': ['F41.0'],
  '惊恐障碍': ['F41.0'],
  '恐惧症': ['F40'],
  '社交恐惧': ['F40.1'],
  '广场恐惧': ['F40.0'],
  '创伤后应激障碍': ['F43.1'],
  'PTSD': ['F43.1'],
  '适应障碍': ['F43.2'],
  '躯体形式障碍': ['F45'],
  '躯体化障碍': ['F45.0'],
  '神经衰弱': ['F48.0'],
  '失眠': ['F51.0', 'G47.0'],
  '睡眠障碍': ['F51', 'G47'],
  '嗜睡': ['F51.1', 'G47.1'],
  '儿童多动': ['F90.0'],
  '多动症': ['F90.0'],
  '注意缺陷': ['F90.0'],
  'ADHD': ['F90.0'],
  '孤独症': ['F84.0'],
  '自闭症': ['F84.0'],
  '阿斯伯格': ['F84.5'],
  '抽动障碍': ['F95'],
  '抽动秽语': ['F95.2'],
  '品行障碍': ['F91'],
  '对立违抗': ['F91.3'],
  '痴呆': ['F00', 'F01', 'F02', 'F03'],
  '阿尔茨海默': ['F00'],
  '老年痴呆': ['F00', 'F03'],
  '物质依赖': ['F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19'],
  '酒依赖': ['F10'],
  '酒精依赖': ['F10'],
  '人格障碍': ['F60'],
  '边缘型人格': ['F60.3'],
  '性心理障碍': ['F65'],
  '性别烦躁': ['F64.0', 'F64.1', 'F64.2', 'F64.8', 'F64.9'],
  '性别焦虑': ['F64.0', 'F64.9'],
  '易性症': ['F64.0'],
  '易性癖': ['F64.0'],
  '性别认同障碍': ['F64.0', 'F64.9'],
  '儿童性别烦躁': ['F64.2'],
  '轻躁狂发作': ['F30.0', 'F31.0'],
  '轻躁狂': ['F30.0', 'F31.0'],
  '神经性呕吐': ['F50.5'],
  '阴茎短小': ['N48.5'],
  '勃起功能障碍': ['F52.2', 'N48.4'],
  '阳痿': ['F52.2', 'N48.4'],
  '早泄': ['F52.4', 'N48.8'],
  '过早射精': ['F52.4'],
  '男性性欲低下': ['F52.0'],
  '男性性欲减退': ['F52.0'],
  '恋童障碍（男性指向）': ['F65.4'],
  '恋童障碍': ['F65.4'],
  '恋童癖': ['F65.4'],
  '性受虐障碍': ['F65.5'],
  '性受虐癖': ['F65.5'],
  '强迫性性行为障碍': ['F63.8'],
  '强迫性性行为': ['F63.8'],
  '过度色情观看': ['F63.8'],
  '色情成瘾': ['F63.8'],
  '性成瘾': ['F63.8'],
  '性瘾': ['F63.8'],
  '性强迫症': ['F63.8'],
  '性冲动控制障碍': ['F63.8'],
  '强迫性色情观看': ['F63.8'],
  '包皮过长': ['N47.1'],
  '包茎': ['N47.0'],
  '龟头包皮炎': ['N47.6', 'N48.2'],
  '产后出血': ['O72', 'O72.0', 'O72.1', 'O72.2'],
  '痔': ['I84', 'I84.0', 'I84.1', 'I84.2', 'I84.3', 'I84.4', 'I84.5', 'K64'],
  '痔疮': ['I84', 'K64'],
  '痔核': ['I84', 'K64'],
  '肛裂': ['K60.0', 'K60.2'],
  '异食癖': ['F50.8', 'F98.3'],
  '异食症': ['F50.8', 'F98.3'],
  '忧郁症': ['F32', 'F33', 'F34.1'],
  '抑郁障碍': ['F32', 'F33'],
  '急性焦虑发作': ['F41.0'],
  '强迫性神经症': ['F42'],
  '恋童症': ['F65.4'],
  '性别不安': ['F64.0', 'F64.9'],
  '焦虑障碍': ['F40', 'F41'],
  '失眠症': ['F51.0', 'G47.0'],
  '厌食症': ['F50.0', 'F50.1'],
  '神经性厌食': ['F50.0'],
  '贪食症': ['F50.2', 'F50.3'],
  '神经性贪食': ['F50.2'],
  '口吃': ['F80.0', 'F98.5'],
  '遗尿症': ['F98.0', 'N39.4', 'R32'],
  '尿床': ['F98.0'],
  '近视': ['H52.0', 'H52.1'],
  '近视眼': ['H52.1'],
  '散光': ['H52.2'],
  '性早熟': ['E30.1'],
  '中枢性性早熟': ['E30.1'],
  '精神发育迟滞': ['F70', 'F71', 'F72', 'F73', 'F78', 'F79'],
  '智力障碍': ['F70', 'F71', 'F72', 'F73', 'F78', 'F79'],
  '头痛': ['G44', 'R51'],
  '偏头痛': ['G43'],
  '癫痫': ['G40'],
  '帕金森': ['G20'],
  '过敏': ['T78.4'],
  '过敏性鼻炎': ['J30'],
  '荨麻疹': ['L50'],
  '湿疹': ['L20', 'L23', 'L30'],
  '皮炎': ['L20', 'L21', 'L23', 'L24', 'L25', 'L27', 'L30'],
  '银屑病': ['L40'],
  '牛皮癣': ['L40'],
  '痤疮': ['L70'],
  '青春痘': ['L70'],
  '脱发': ['L63', 'L64', 'L65'],
  '斑秃': ['L63'],
  '老花': ['H33.4'],
  '白内障': ['H25', 'H26', 'H28'],
  '青光眼': ['H40'],
  '干眼症': ['H04.1'],
  '结膜炎': ['H10'],
  '耳鸣': ['H93.1'],
  '耳聋': ['H90', 'H91'],
  '中耳炎': ['H65', 'H66', 'H67'],
  '鼻炎': ['J30', 'J31'],
  '鼻窦炎': ['J32'],
  '咽炎': ['J02', 'J31'],
  '扁桃体炎': ['J03', 'J35'],
  '喉炎': ['J04', 'J37'],
  '不孕不育': ['N46', 'N97'],
  '不育': ['N46'],
  '不孕': ['N97'],
  '前列腺炎': ['N41'],
  '前列腺增生': ['N40'],
  '月经不调': ['N91', 'N92', 'N93', 'N94'],
  '痛经': ['N94.4', 'N94.5'],
  '闭经': ['N91.0', 'N91.1'],
  '更年期': ['N95'],
  '绝经': ['N95'],
  '子宫肌瘤': ['D25'],
  '卵巢囊肿': ['N83.0'],
  '子宫内膜异位': ['N80'],
  '多囊卵巢': ['E28.2'],
  '乳腺增生': ['N60'],
  '乳腺炎': ['N61'],
  '宫颈癌': ['C53'],
  '乳腺癌': ['C50'],
  '前列腺癌': ['C61'],
  '肺癌': ['C34'],
  '胃癌': ['C16'],
  '肠癌': ['C18', 'C20', 'C19'],
  '肝癌': ['C22'],
  '淋巴瘤': ['C81', 'C82', 'C83', 'C84', 'C85'],
  'HPV': ['B97.7'],
  '人乳头瘤病毒': ['B97.7'],
  '新冠': ['U07.1', 'U09.9'],
  '新型冠状病毒': ['U07.1'],
  'COVID': ['U07.1'],
  '流感': ['J09', 'J10', 'J11'],
  '流行性感冒': ['J10', 'J11'],
  '普通感冒': ['J00'],
  '感冒': ['J00', 'J06'],
  '发烧': ['R50.9'],
  '发热': ['R50.9'],
  '咳嗽': ['R05'],
  '咳痰': ['R09.3'],
  '胸痛': ['R07.9'],
  '呼吸困难': ['R06.0'],
  '胸闷': ['R07.4'],
  '恶心': ['R11'],
  '呕吐': ['R11'],
  '腹痛': ['R10'],
  '腹胀': ['R14.0'],
  '消化不良': ['K30'],
  '食欲不振': ['R63.0'],
  '体重下降': ['R63.4'],
  '乏力': ['R53.1'],
  '疲劳': ['R53.1'],
  '眩晕': ['R42'],
  '头晕': ['R42'],
  '晕厥': ['R55'],
  '抽搐': ['R56'],
  '麻木': ['R20'],
  '皮肤瘙痒': ['L29'],
  '关节痛': ['M25.5'],
  '肌肉痛': ['M79.1'],
  '腰痛': ['M54.5'],
  '水肿': ['R60'],
  '浮肿': ['R60'],
  '黄疸': ['R17'],
  '贫血貌': ['D50-D64'],
  '淋巴结肿大': ['R59', 'I88', 'L04'],
  '甲状腺结节': ['E04.1', 'E04.2'],
  '结节性甲状腺肿': ['E04'],
};

// 根据别名扩展搜索关键词（将别名映射到对应编码的名称）
let aliasEntryCache: Array<{ lower: string; codes: string[] }> | null = null;
function expandKeywordByAlias(keyword: string): string[] {
  const lower = keyword.trim().toLowerCase();
  if (!lower) return [];
  if (!aliasEntryCache) {
    aliasEntryCache = Object.entries(searchAliases).map(([alias, codes]) => ({
      lower: alias.toLowerCase(),
      codes,
    }));
  }
  const expanded: string[] = [];
  for (const item of aliasEntryCache) {
    if (item.lower.includes(lower) || lower.includes(item.lower)) {
      expanded.push(...item.codes);
    }
  }
  return expanded;
}

function transformIcd11(): IcdEntry[] {
  if (cachedIcd11) return cachedIcd11;
  if (!icd11LoadingPromise) {
    void loadIcd11();
  }
  return icd11Extra.map(([code, name]) => ({
    code,
    name,
    version: 'ICD-11' as const,
    key: `icd11:${code}`,
  }));
}

export function loadIcd11(): Promise<IcdEntry[]> {
  if (cachedIcd11) return Promise.resolve(cachedIcd11);
  if (icd11LoadingPromise) return icd11LoadingPromise;

  icd11LoadingPromise = fetch(`${getBaseUrl()}data/icd11-mms-zh.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`加载ICD-11数据失败: ${res.status}`);
      return res.json();
    })
    .then((data: Array<{ code: string; name: string; chapter?: string }>) => {
      const baseMap = new Map<string, IcdEntry>();
      for (const item of data) {
        baseMap.set(item.code, {
          code: item.code,
          name: item.name,
          version: 'ICD-11' as const,
          key: `icd11:${item.code}`,
          chapter: item.chapter,
        });
      }
      for (const [code, name] of icd11Extra) {
        if (!baseMap.has(code)) {
          baseMap.set(code, {
            code,
            name,
            version: 'ICD-11' as const,
            key: `icd11:${code}`,
          });
        }
      }
      cachedIcd11 = Array.from(baseMap.values());
      icd11LoadingPromise = null;
      cachedAll = null;
      clearSearchResultCache();
      return cachedIcd11;
    })
    .catch((err) => {
      icd11LoadError = err;
      icd11LoadingPromise = null;
      cachedIcd11 = icd11Extra.map(([code, name]) => ({
        code,
        name,
        version: 'ICD-11' as const,
        key: `icd11:${code}`,
      }));
      return cachedIcd11;
    });

  return icd11LoadingPromise;
}

export function getIcd11Status(): { loaded: boolean; loading: boolean; error: Error | null; count: number } {
  return {
    loaded: cachedIcd11 !== null,
    loading: icd11LoadingPromise !== null,
    error: icd11LoadError,
    count: cachedIcd11?.length ?? 0,
  };
}

export function getAllIcdEntries(): IcdEntry[] {
  if (cachedAll && cachedIcd10) return cachedAll;
  cachedAll = [...(cachedIcd10 || []), ...transformIcd11()];
  return cachedAll;
}

export function getIcd10Entries(): IcdEntry[] {
  return cachedIcd10 || [];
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
 * 相关度排序：编码精确匹配 > 别名匹配 > 名称精确包含 > 拼音首字母匹配 > 编码前缀匹配 > 名称模糊匹配 > 编码包含匹配
 * 
 * 注意：ICD-10 和 ICD-11 均为懒加载，首次调用时若数据尚未加载完成，会触发加载并返回部分结果。
 * 建议在组件 mount 时调用 loadIcd10() / loadIcd11() 预加载。
 */
export function searchIcd(keyword: string, options: SearchOptions = {}): IcdEntry[] {
  const { limit = 50, version = 'all' } = options;
  if (!keyword || !keyword.trim()) return [];

  const kw = keyword.trim().toLowerCase();
  const isPureLetters = /^[a-zA-Z]+$/.test(kw);

  const cacheKey = `${version}|${limit}|${kw}`;
  const cachedResult = searchResultCache.get(cacheKey);
  if (cachedResult) return cachedResult;

  let icd10Entries: IcdEntry[] = [];
  let icd11Entries: IcdEntry[] = [];

  if (version === 'ICD-10' || version === 'all') {
    if (cachedIcd10) {
      icd10Entries = cachedIcd10;
    } else if (!icd10LoadingPromise) {
      void loadIcd10();
    }
  }
  if (version === 'ICD-11' || version === 'all') {
    icd11Entries = transformIcd11();
  }

  /* 合并数组按引用缓存：库没变就不重建 4.6 万元的数组 */
  let entries: IcdEntry[];
  if (combinedCache && combinedCache.a === icd10Entries && combinedCache.b === icd11Entries) {
    entries = combinedCache.list;
  } else {
    entries = icd10Entries.length === 0
      ? icd11Entries
      : (icd11Entries.length === 0 ? icd10Entries : [...icd10Entries, ...icd11Entries]);
    combinedCache = { a: icd10Entries, b: icd11Entries, list: entries };
  }
  if (entries.length === 0) return [];

  // 别名扩展匹配
  const aliasCodes = expandKeywordByAlias(keyword);
  const aliasMatched: IcdEntry[] = [];
  if (aliasCodes.length > 0) {
    for (const code of aliasCodes) {
      const entry = entries.find((e: IcdEntry) => e.code.toLowerCase() === code.toLowerCase());
      if (entry) aliasMatched.push(entry);
    }
  }

  const results: Array<{ entry: IcdEntry; score: number }> = [];
  const kwLower = kw;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const lower = lowerOf(entry);
    const codeLower = lower.code;
    const nameLower = lower.name;
    let score = 0;

    // 编码精确匹配（最高优先级）
    if (codeLower === kwLower) {
      score = 1000;
    }
    // 编码前缀匹配
    else if (codeLower.startsWith(kwLower)) {
      score = 500 - codeLower.length;
    }
    // 名称完整包含关键词
    else if (nameLower.includes(kwLower)) {
      const idx = nameLower.indexOf(kwLower);
      score = idx === 0 ? 400 : 300 - idx * 0.5;
    }
    // 拼音首字母匹配（纯字母关键词时）
    else if (isPureLetters && lower.py && lower.py.startsWith(kwLower)) {
      score = 250 - lower.py.length * 0.1;
    }
    // 拼音包含匹配（纯字母关键词时）
    else if (isPureLetters && lower.py && lower.py.includes(kwLower)) {
      score = 180 - lower.py.length * 0.1;
    }
    // 编码包含匹配（比名称模糊优先级高，因为编码精确）
    else if (codeLower.includes(kwLower)) {
      score = 150 - codeLower.length;
    }
    // 名称逐字模糊匹配（所有字符按顺序出现）
    else if (!isPureLetters) {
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
  const top = results.slice(0, limit).map((r) => r.entry);
  /* 只缓存非空结果，避免 ICD 尚在加载时把「无结果」写进缓存 */
  if (top.length > 0) {
    if (searchResultCache.size >= SEARCH_CACHE_MAX) {
      const firstKey = searchResultCache.keys().next().value;
      if (firstKey !== undefined) searchResultCache.delete(firstKey);
    }
    searchResultCache.set(cacheKey, top);
  }
  return top;
}

export interface GroupedIcdEntry {
  key: string;
  name: string;
  icd10Code?: string;
  icd11Code?: string;
  version: 'ICD-10' | 'ICD-11' | 'both';
}

/**
 * 双版本搜索并按诊断名分组，合并 ICD-10 和 ICD-11 编码
 * 返回每个诊断名一条，同时携带两个版本的编码
 */
export function searchIcdGrouped(
  keyword: string,
  options: { limit?: number; version?: 'ICD-10' | 'ICD-11' | 'all' } = {},
): GroupedIcdEntry[] {
  const { limit = 20, version = 'all' } = options;
  const rawResults = searchIcd(keyword, { limit: limit * 3, version });
  const map = new Map<string, GroupedIcdEntry>();

  for (const entry of rawResults) {
    const existing = map.get(entry.name);
    if (existing) {
      if (entry.version === 'ICD-10') existing.icd10Code = entry.code;
      if (entry.version === 'ICD-11') existing.icd11Code = entry.code;
      if (existing.icd10Code && existing.icd11Code) existing.version = 'both';
    } else {
      map.set(entry.name, {
        key: `group_${entry.name}`,
        name: entry.name,
        icd10Code: entry.version === 'ICD-10' ? entry.code : undefined,
        icd11Code: entry.version === 'ICD-11' ? entry.code : undefined,
        version: entry.version,
      });
    }
  }

  return Array.from(map.values()).slice(0, limit);
}

/**
 * 根据诊断名称在 ICD-11 中查找精确或近似匹配的编码
 * 用于 ICD-10 条目查找对应的 ICD-11 编码以实现双码显示
 */
export function lookupIcd11ByName(name: string): string | undefined {
  if (!name || !name.trim()) return undefined;
  const icd11Entries = transformIcd11();
  const trimmed = name.trim();
  // 精确名称匹配优先
  const exact = icd11Entries.find((e) => e.name === trimmed);
  if (exact) return exact.code;
  // 去除括号内容的匹配（如 "急性阑尾炎（伴穿孔）" → "急性阑尾炎"）
  const simplified = trimmed.replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
  if (simplified && simplified !== trimmed) {
    const simple = icd11Entries.find((e) => e.name === simplified);
    if (simple) return simple.code;
  }
  // 名称开头匹配
  const prefix = icd11Entries.find((e) => e.name.startsWith(trimmed));
  if (prefix) return prefix.code;
  return undefined;
}

/**
 * 根据诊断名称在 ICD-10 中查找精确或近似匹配的编码
 * 注意：ICD-10 为懒加载，数据未加载完成时返回 undefined
 */
export function lookupIcd10ByName(name: string): string | undefined {
  if (!name || !name.trim() || !cachedIcd10) return undefined;
  const trimmed = name.trim();
  const exact = cachedIcd10.find((e) => e.name === trimmed);
  if (exact) return exact.code;
  const simplified = trimmed.replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
  if (simplified && simplified !== trimmed) {
    const simple = cachedIcd10.find((e) => e.name === simplified);
    if (simple) return simple.code;
  }
  const prefix = cachedIcd10.find((e) => e.name.startsWith(trimmed));
  if (prefix) return prefix.code;
  return undefined;
}

/**
 * 格式化诊断名称显示
 * 仅返回疾病名本身，不附带 ICD 编码后缀
 * （编码字段保留在数据中，搜索仍可按编码匹配，仅显示时不拼接）
 */
export function formatDiagnosisDualCode(
  name: string,
  _icd10?: string,
  _icd11?: string,
): string {
  if (!name) return '';
  return name;
}

/**
 * 纯文本诊断信息标准化
 * 去除可能存在的 ICD 编码后缀，仅返回疾病名本身
 * （编码字段保留在数据中，搜索仍可按编码匹配，仅显示时不拼接）
 */
export function enrichDiagnosisText(text: string): string {
  if (!text || !text.trim()) return text;
  const trimmed = text.trim();

  // 去掉可能附带的 ICD 编码后缀
  const cleaned = trimmed.replace(/[（(]ICD-1[01][^）)]*[）)]/g, '').trim();
  return cleaned || trimmed;
}
