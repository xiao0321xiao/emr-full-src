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
  /** 手术等级（一级/二级/三级/四级）——联动字段 */
  surgeryGrade?: '一级' | '二级' | '三级' | '四级';
  /** 手术部位/术区——联动字段 */
  bodySite?: string;
  /** 麻醉方式——联动字段 */
  anesthesiaType?: string;
}

/**
 * 性转变手术特殊规则匹配
 * 名称含"性转变"或编码前缀为 64.5 时，返回固定联动值
 */
function matchSexReassignment(name: string, code: string): {
  surgeryGrade: '四级';
  bodySite: string;
  anesthesiaType: string;
  code: string;
} | null {
  const n = name || '';
  const c = code || '';
  const isSexReassignment =
    n.includes('性转变') ||
    n.includes('性别重置') ||
    n.includes('变性') ||
    /^64\.5/.test(c);
  if (!isSexReassignment) return null;
  return {
    surgeryGrade: '四级',
    bodySite: '会阴部/外生殖器',
    anesthesiaType: '气管插管全身麻醉',
    code: '64.5',
  };
}

/**
 * 手术等级推断（按名称关键词）
 * 优先级：低于特殊规则（如性转变），高于默认值
 */
const GRADE4_KW = [
  '根治术', '移植', '再植', '再造', '延长术', '增粗术', '成形术', '置换术',
  '冠脉搭桥', '心脏手术', '主动脉', '动脉瘤', '脑瘤', '脑肿瘤', '垂体瘤',
  '脊髓', '动脉瘤夹闭', '栓塞术', '胰十二指肠', 'whipple', 'Whipple',
  '肝切除', '肝癌', '肺癌', '食道癌', '食管癌', '胃癌根治', '直肠癌根治',
  '结肠癌根治', '颈清扫', '甲状腺癌', '乳癌根治', '乳腺癌根治',
  '脊柱', '腰椎间盘突出', '颈椎', '人工关节', '全髋', '全膝',
  '显微外科', '游离皮瓣', '皮瓣移植', '断指再植', '断肢再植',
  '法洛', '先天性心脏病', '心内直视', '二尖瓣', '主动脉瓣',
  '阴茎延长', '阴茎增粗', '阴道成形', '变性', '性别重置', '性转变',
  '肝移植', '肾移植', '心肺移植', '骨髓移植',
  '胰头癌', '胆管癌', '胆囊癌',
];

const GRADE3_KW = [
  '切除术', '次全切除', '部分切除', '修补术', '吻合术', '重建术',
  '结肠切除', '胃大部', '脾切除', '胆囊切除', '阑尾切除',
  '疝修补', '甲状腺次全', '乳腺改良', '乳房切除',
  '骨折内固定', '切开复位', '椎间盘', '椎管', '人工晶体',
  '白内障超声乳化', '玻璃体切割', '视网膜脱离',
  '子宫切除', '卵巢切除', '剖腹产', '剖宫产',
  '前列腺切除', '肾癌根治', '膀胱切除',
  '腮腺', '颌下腺', '舌下腺', '颈部',
  'ERCP', 'TACE', '支架植入', '球囊扩张',
  '大隐静脉', '剥脱术',
  '痔疮切除', '痔切除', '肛瘘', '肛裂',
  '胸腔闭式引流', '肺大泡', '气胸',
];

const GRADE2_KW = [
  '切开引流', '脓肿', '清创', '缝合', '修补', '包皮', '环切',
  '脂肪瘤', '皮脂腺', '粉瘤', '纤维瘤', '体表', '皮下',
  '腋臭', '鞘膜积液', '包茎', '嵌顿', '复位',
  '穿刺', '活检', '内镜', '镜检',
  '拔甲', '鸡眼', '胼胝', '痣切除',
  '导尿', '灌肠', '洗胃', '胃肠减压',
  '拆线', '换药', '包扎',
];

const GRADE1_KW = [
  '肌肉注射', '皮下注射', '静脉穿刺', '采血', '测血压',
  '伤口换药', '拆线',
];

function inferGradeByName(name: string): '一级' | '二级' | '三级' | '四级' {
  const n = name || '';
  for (const kw of GRADE4_KW) if (n.includes(kw)) return '四级';
  for (const kw of GRADE3_KW) if (n.includes(kw)) return '三级';
  for (const kw of GRADE2_KW) if (n.includes(kw)) return '二级';
  for (const kw of GRADE1_KW) if (n.includes(kw)) return '一级';
  return '二级';
}

/**
 * ICD-9-CM-3 章节 → 常见术区/部位映射（用于手术部位联动兜底）
 * 编码前缀（章节）到中文术区的粗略映射
 */
const ICD9_CHAPTER_BODY_SITE: Array<[RegExp, string]> = [
  [/^0[0-9]/, '神经系统/头部'],
  [/^1[0-9]/, '内分泌系统'],
  [/^2[0-9]/, '眼部'],
  [/^2[1-9]/, '耳部/乳突'],
  [/^3[0-9]/, '鼻/鼻窦/咽喉'],
  [/^3[0-9]/, '呼吸系统/胸腔'],
  [/^4[0-9]/, '心血管系统/胸腔'],
  [/^5[0-9]/, '造血/淋巴系统'],
  [/^5[0-9]/, '消化系统/腹部'],
  [/^6[0-4]/, '泌尿系统/腹部'],
  [/^6[5-9]/, '男性生殖系统/会阴部'],
  [/^7[0-4]/, '女性生殖系统/盆腔'],
  [/^7[5-9]/, '产科/盆腔'],
  [/^8[0-9]/, '肌肉骨骼系统/四肢脊柱'],
  [/^8[6-9]/, '皮肤/皮下组织'],
  [/^9[0-9]/, '体表/其他'],
];

function inferBodySiteByCode(code: string, chapter?: string): string {
  if (chapter && chapter.trim()) return chapter;
  for (const [re, site] of ICD9_CHAPTER_BODY_SITE) {
    if (re.test(code)) return site;
  }
  return '';
}

/**
 * ICD-9-CM-3 章节 → 常见麻醉方式映射（兜底联动）
 */
const ICD9_CHAPTER_ANESTHESIA: Array<[RegExp, string]> = [
  [/^0[0-9]/, '全身麻醉'],
  [/^1[0-9]/, '全身麻醉'],
  [/^2[0-9]/, '局部麻醉'],
  [/^3[0-9]/, '全身麻醉'],
  [/^4[0-9]/, '气管插管全身麻醉'],
  [/^5[0-9]/, '全身麻醉'],
  [/^6[0-4]/, '椎管内麻醉'],
  [/^6[5-9]/, '椎管内麻醉'],
  [/^7[0-4]/, '全身麻醉'],
  [/^7[5-9]/, '椎管内麻醉'],
  [/^8[0-9]/, '椎管内麻醉'],
  [/^8[6-9]/, '局部麻醉'],
  [/^9[0-9]/, '局部麻醉'],
];

function inferAnesthesiaByCode(code: string): string {
  for (const [re, anes] of ICD9_CHAPTER_ANESTHESIA) {
    if (re.test(code)) return anes;
  }
  return '全身麻醉';
}

/**
 * 丰富手术条目详情（等级/部位/麻醉方式）
 * 规则优先级：
 *   1. 性转变手术（特殊规则）
 *   2. 条目自带字段（如已配置）
 *   3. 名称关键词推断手术等级
 *   4. 编码章节推断术区/麻醉方式
 */
export function enrichSurgeryDetails(entry: SurgeryEntry): SurgeryEntry {
  const result: SurgeryEntry = { ...entry };

  // 1. 性转变手术特殊规则（最高优先级）
  const sexReassignment = matchSexReassignment(entry.name, entry.code);
  if (sexReassignment) {
    result.surgeryGrade = sexReassignment.surgeryGrade;
    result.bodySite = sexReassignment.bodySite;
    result.anesthesiaType = sexReassignment.anesthesiaType;
    if (!result.code || result.code === '') {
      result.code = sexReassignment.code;
    }
    return result;
  }

  // 2. 手术等级：先看自带字段，再按名称推断
  if (entry.surgeryGrade) {
    result.surgeryGrade = entry.surgeryGrade;
  } else if (entry.level && /^[一二三四]级$/.test(entry.level)) {
    result.surgeryGrade = entry.level as '一级' | '二级' | '三级' | '四级';
  } else {
    result.surgeryGrade = inferGradeByName(entry.name);
  }

  // 3. 手术部位/术区：先看自带，再按编码/章节推断
  if (entry.bodySite) {
    result.bodySite = entry.bodySite;
  } else if (entry.system === 'icd9cm3') {
    result.bodySite = inferBodySiteByCode(entry.code, entry.chapter);
  } else if (entry.bodySystem) {
    result.bodySite = entry.bodySystem;
  } else {
    result.bodySite = '';
  }

  // 4. 麻醉方式：先看自带，再按编码/名称推断
  if (entry.anesthesiaType) {
    result.anesthesiaType = entry.anesthesiaType;
  } else if (entry.system === 'icd9cm3') {
    result.anesthesiaType = inferAnesthesiaByCode(entry.code);
  } else {
    result.anesthesiaType = '全身麻醉';
  }

  return result;
}

/**
 * 根据手术名称和编码获取联动详情（通用函数，不依赖具体类型）
 * 返回 { surgeryGrade, bodySite, anesthesiaType, code }，用于页面表单自动填充
 */
export interface SurgeryDetailInfo {
  surgeryGrade: '一级' | '二级' | '三级' | '四级';
  bodySite: string;
  anesthesiaType: string;
  code: string;
}

export function getSurgeryDetails(
  name: string,
  code?: string,
  system: SurgeryCodeSystem = 'icd9cm3',
): SurgeryDetailInfo {
  const safeCode = code || '';
  // 1. 性转变特殊规则
  const sr = matchSexReassignment(name, safeCode);
  if (sr) {
    return {
      surgeryGrade: sr.surgeryGrade,
      bodySite: sr.bodySite,
      anesthesiaType: sr.anesthesiaType,
      code: sr.code,
    };
  }
  // 2. 等级：名称推断
  const surgeryGrade = inferGradeByName(name);
  // 3. 术区：编码/体系推断
  let bodySite = '';
  if (system === 'icd9cm3') {
    bodySite = inferBodySiteByCode(safeCode);
  }
  // 4. 麻醉方式：编码/名称推断
  let anesthesiaType = '全身麻醉';
  if (system === 'icd9cm3') {
    anesthesiaType = inferAnesthesiaByCode(safeCode);
  }
  return { surgeryGrade, bodySite, anesthesiaType, code: safeCode };
}

/**
 * 批量丰富手术详情
 */
export function enrichSurgeryList(list: SurgeryEntry[]): SurgeryEntry[] {
  return list.map((item) => enrichSurgeryDetails(item));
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
