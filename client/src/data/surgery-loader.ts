// 手术编码数据加载模块
// 支持 ICD-9-CM-3 国临版（中文）和 ICD-10-PCS（英文）两套体系
// 数据通过 fetch 懒加载，不进前端 bundle

export type SurgeryCodeSystem = 'icd9cm3' | 'icd10pcs';

export interface SurgeryEntry {
  code: string;
  name: string;
  nameEn?: string;
  system: SurgeryCodeSystem;
  chapter?: string;
  chapterCode?: string;
  level?: string;
  category?: string;
  pinyin?: string;
  bodySystem?: string;
  rootOperation?: string;
}

// ICD-9-CM-3 JSON 原始结构
interface RawIcd9Cm3Item {
  code: string;
  name: string;
  chapter: string;
  chapterCode: string;
  level: string;
  class: string;
  pinyin: string;
  source: string;
}

// ICD-10-PCS JSON 原始结构
interface RawIcd10PcsItem {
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

const cache = new Map<SurgeryCodeSystem, SurgeryEntry[]>();
const loadingPromises = new Map<SurgeryCodeSystem, Promise<SurgeryEntry[]>>();

let pcsBodyPartZhLoaded = false;
let pcsBodyPartZh: Record<string, { body_parts: Record<string, string[]> }> = {};
let icd9GenderAliasesLoaded = false;
let icd9GenderAliases: Record<string, string[]> = {};

async function loadPcsBodyPartZh(): Promise<typeof pcsBodyPartZh> {
  if (pcsBodyPartZhLoaded) return pcsBodyPartZh;
  try {
    const base = getBaseUrl();
    const res = await fetch(`${base}data/pcs-bodypart-zh.json`);
    if (res.ok) {
      pcsBodyPartZh = await res.json();
    }
  } catch {
    // 加载失败不影响主搜索，只是少了中文映射
  }
  pcsBodyPartZhLoaded = true;
  return pcsBodyPartZh;
}

async function loadIcd9GenderAliases(): Promise<typeof icd9GenderAliases> {
  if (icd9GenderAliasesLoaded) return icd9GenderAliases;
  try {
    const base = getBaseUrl();
    const res = await fetch(`${base}data/icd9-gender-aliases.json`);
    if (res.ok) {
      icd9GenderAliases = await res.json();
    }
  } catch {
    // 加载失败不影响主搜索
  }
  icd9GenderAliasesLoaded = true;
  return icd9GenderAliases;
}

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
  // 兜底：从当前脚本路径推断（适用于非 base 场景）
  const path = window.location.pathname;
  // 匹配 /app/<appId>/ 前缀
  const match = path.match(/^(\/app\/[^/]+\/)/);
  if (match) return match[1];
  return '/';
}

function mapIcd9Cm3(raw: RawIcd9Cm3Item[]): SurgeryEntry[] {
  return raw.map((item) => ({
    code: item.code,
    name: item.name,
    system: 'icd9cm3' as const,
    chapter: item.chapter,
    chapterCode: item.chapterCode,
    level: item.level,
    category: item.class,
    pinyin: item.pinyin || undefined,
  }));
}

function mapIcd10Pcs(raw: RawIcd10PcsItem[]): SurgeryEntry[] {
  return raw.map((item) => ({
    code: item.code,
    name: item.name_zh || item.name_en,
    nameEn: item.name_en,
    system: 'icd10pcs' as const,
    chapter: item.section_name_zh || item.section_name,
    chapterCode: item.section,
    category: item.root_operation_name_zh || item.root_operation_name,
    bodySystem: item.body_system_name_zh || item.body_system_name,
    rootOperation: item.root_operation_name_zh || item.root_operation_name,
  }));
}

async function fetchAndParse(system: SurgeryCodeSystem): Promise<SurgeryEntry[]> {
  const base = getBaseUrl();
  const fileName =
    system === 'icd9cm3' ? 'surgery-icd9cm3.json' : 'surgery-icd10pcs.json';
  const url = `${base}data/${fileName}`;

  const [response, _aliasLoad] = await Promise.all([
    fetch(url),
    system === 'icd9cm3' ? loadIcd9GenderAliases() : loadPcsBodyPartZh(),
  ]);
  if (!response.ok) {
    throw new Error(`加载手术数据失败: ${response.status} ${response.statusText}`);
  }
  const raw = await response.json();
  return system === 'icd9cm3' ? mapIcd9Cm3(raw) : mapIcd10Pcs(raw);
}

/**
 * 加载指定体系的手术数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadSurgeryData(system: SurgeryCodeSystem): Promise<SurgeryEntry[]> {
  const cached = cache.get(system);
  if (cached) return Promise.resolve(cached);

  const pending = loadingPromises.get(system);
  if (pending) return pending;

  const promise = fetchAndParse(system)
    .then((data) => {
      cache.set(system, data);
      loadingPromises.delete(system);
      return data;
    })
    .catch((err) => {
      loadingPromises.delete(system);
      throw err;
    });

  loadingPromises.set(system, promise);
  return promise;
}

/**
 * 搜索工具：在给定数据中按关键词（编码/名称/拼音）过滤
 * 不区分大小写，默认返回全部匹配结果（不做条数限制）
 */
export function searchSurgeries(
  data: SurgeryEntry[],
  keyword: string,
  limit: number = Infinity,
): SurgeryEntry[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return Number.isFinite(limit) ? data.slice(0, limit) : data.slice();
  }

  const lower = trimmed.toLowerCase();

  // 中文常见简称归一化（搜索侧扩展，让简称命中规范中文名）
  const SEARCH_EXPANSIONS: Array<[string, string[]]> = [
    ['冠脉', ['冠状动脉', '冠脉']],
    ['心脏搭桥', ['冠状动脉旁路', '冠状动脉搭桥']],
    ['搭桥', ['旁路', '搭桥']],
    ['支架', ['支架', '置入', '扩张']],
    ['介入', ['介入', '扩张', '成形']],
    ['换瓣', ['瓣膜置换', '换瓣']],
    ['胆囊切除', ['胆囊切除', '胆囊摘除']],
    ['阑尾切除', ['阑尾切除', '阑尾摘除']],
    ['子宫切除', ['子宫切除', '子宫摘除']],
    ['甲状腺切除', ['甲状腺切除', '甲状腺摘除']],
    ['乳房切除', ['乳房切除', '乳腺切除']],
    ['乳腺切除', ['乳房切除', '乳腺切除']],
    ['骨折', ['骨折', '复位', '内固定']],
    ['人流', ['人工流产', '人流']],
    ['剖腹产', ['剖宫产', '剖腹产']],
    ['剖宫产', ['剖宫产', '剖腹产']],
    ['截肢', ['截肢', '离断']],
    ['关节置换', ['关节置换', '关节置换术']],
    ['换关节', ['关节置换', '换关节']],
    ['甲状腺切除', ['甲状腺叶切除', '甲状腺切除']],
    ['脑梗', ['脑梗死', '脑梗', '脑血栓']],
    ['脑出血', ['脑出血', '颅内出血', '血肿']],
    ['开颅', ['开颅', '颅骨切开']],
  ];
  const expandKw = (kw: string): string[] => {
    const exts = new Set<string>([kw]);
    for (const [abbr, fulls] of SEARCH_EXPANSIONS) {
      if (kw.includes(abbr)) {
        for (const f of fulls) exts.add(kw.replace(abbr, f));
      }
    }
    return Array.from(exts);
  };
  const searchVariants = /^[a-z]+$/.test(lower) ? [lower] : expandKw(trimmed);

  // 第一阶段：编码前缀匹配（优先级最高）
  const codeMatches: SurgeryEntry[] = [];
  // 第二阶段：名称模糊匹配
  const nameMatches: SurgeryEntry[] = [];
  // 第三阶段：拼音首字母匹配（仅 icd9cm3）
  const pinyinMatches: SurgeryEntry[] = [];

  const hasLimit = Number.isFinite(limit);

  for (const item of data) {
    if (hasLimit && codeMatches.length + nameMatches.length + pinyinMatches.length >= limit) break;

    const codeLower = item.code.toLowerCase();
    if (codeLower.startsWith(lower) || codeLower.includes(lower)) {
      codeMatches.push(item);
      continue;
    }

    const nameLower = item.name.toLowerCase();
    if (searchVariants.some(v => nameLower.includes(v.toLowerCase()))) {
      nameMatches.push(item);
      continue;
    }

    if (item.nameEn) {
      const nameEnLower = item.nameEn.toLowerCase();
      if (searchVariants.some(v => nameEnLower.includes(v.toLowerCase()))) {
        nameMatches.push(item);
        continue;
      }
    }

    if (item.pinyin && item.system === 'icd9cm3') {
      const pinyinLower = item.pinyin.toLowerCase();
      if (pinyinLower.startsWith(lower) || pinyinLower.includes(lower)) {
        pinyinMatches.push(item);
        continue;
      }
    }

    if (item.system === 'icd9cm3' && icd9GenderAliasesLoaded) {
      const aliases = icd9GenderAliases[item.code];
      if (aliases && aliases.some((a: string) => a.toLowerCase().includes(lower))) {
        pinyinMatches.push(item);
        continue;
      }
    }

    if (item.system === 'icd10pcs' && pcsBodyPartZhLoaded) {
      const bodySys = item.chapterCode || '';
      const bodyPartChar = item.code[3] || '';
      const sysMap = pcsBodyPartZh[bodySys];
      if (sysMap?.body_parts?.[bodyPartChar]) {
        const aliases = sysMap.body_parts[bodyPartChar];
        if (searchVariants.some(v => aliases.some((a: string) => a.includes(v)))) {
          nameMatches.push(item);
          continue;
        }
      }
    }
  }

  const result = [...codeMatches, ...nameMatches, ...pinyinMatches];
  return hasLimit ? result.slice(0, limit) : result;
}

/**
 * 按章节/section 分组
 */
export function groupSurgeriesByChapter(
  data: SurgeryEntry[],
): Record<string, SurgeryEntry[]> {
  const groups: Record<string, SurgeryEntry[]> = {};
  for (const item of data) {
    const key = item.chapter || '未分类';
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  }
  return groups;
}

/**
 * 获取章节列表（含编码和计数），按 chapterCode 排序
 */
export function getChapterList(
  data: SurgeryEntry[],
): { chapter: string; chapterCode: string; count: number }[] {
  const map = new Map<string, { chapter: string; chapterCode: string; count: number }>();
  for (const item of data) {
    const key = item.chapter || '未分类';
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
    } else {
      map.set(key, {
        chapter: key,
        chapterCode: item.chapterCode || '',
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    // 按 chapterCode 字符串排序，空值放最后
    if (!a.chapterCode && !b.chapterCode) return 0;
    if (!a.chapterCode) return 1;
    if (!b.chapterCode) return -1;
    return a.chapterCode.localeCompare(b.chapterCode);
  });
}
