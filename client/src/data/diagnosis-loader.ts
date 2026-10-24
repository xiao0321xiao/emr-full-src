// ICD-10 诊断编码数据加载模块（国临版，国家医保局）
// 数据通过 fetch 懒加载，不进前端 bundle

export interface DiagnosisEntry {
  code: string;
  name: string;
  chapter: string;
  level: string;
}

interface RawDiagnosisItem {
  code: string;
  name: string;
  chapter: string;
  level: string | number;
}

const cache = new Map<string, DiagnosisEntry[]>();
let loadingPromise: Promise<DiagnosisEntry[]> | null = null;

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

function mapDiagnosis(raw: RawDiagnosisItem[]): DiagnosisEntry[] {
  return raw.map((item) => ({
    code: item.code,
    name: item.name,
    chapter: item.chapter,
    level: String(item.level),
  }));
}

async function fetchAndParse(): Promise<DiagnosisEntry[]> {
  const base = getBaseUrl();
  const url = `${base}data/icd10-nhsa.json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`加载诊断数据失败: ${response.status} ${response.statusText}`);
  }
  const raw = await response.json();
  return mapDiagnosis(raw);
}

/**
 * 加载 ICD-10 诊断数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadDiagnosisData(): Promise<DiagnosisEntry[]> {
  const cached = cache.get('icd10-nhsa');
  if (cached) return Promise.resolve(cached);

  if (loadingPromise) return loadingPromise;

  loadingPromise = fetchAndParse()
    .then((data) => {
      cache.set('icd10-nhsa', data);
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
 * 搜索工具：在给定数据中按关键词（编码/名称）过滤
 * 不区分大小写，结果默认限制 100 条
 */
export function searchDiagnoses(
  data: DiagnosisEntry[],
  keyword: string,
  limit: number = 100,
): DiagnosisEntry[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const lower = trimmed.toLowerCase();

  // 第一阶段：编码前缀匹配（优先级最高）
  const codeMatches: DiagnosisEntry[] = [];
  // 第二阶段：编码包含匹配
  const codeContains: DiagnosisEntry[] = [];
  // 第三阶段：名称模糊匹配
  const nameMatches: DiagnosisEntry[] = [];

  for (const item of data) {
    if (codeMatches.length + codeContains.length + nameMatches.length >= limit) break;

    const codeLower = item.code.toLowerCase();
    if (codeLower.startsWith(lower)) {
      codeMatches.push(item);
      continue;
    }
    if (codeLower.includes(lower)) {
      codeContains.push(item);
      continue;
    }

    const nameLower = item.name.toLowerCase();
    if (nameLower.includes(lower)) {
      nameMatches.push(item);
      continue;
    }
  }

  const result = [...codeMatches, ...codeContains, ...nameMatches];
  return result.slice(0, limit);
}

/**
 * 获取章节列表（含编码范围和计数），按章节编码自然排序
 */
export function getChapterList(
  data: DiagnosisEntry[],
): { chapter: string; chapterCode: string; count: number }[] {
  const map = new Map<string, { chapter: string; chapterCode: string; count: number }>();
  for (const item of data) {
    const key = item.chapter;
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
    } else {
      // 从 chapter 字符串提取编码范围（如 "A00-B99 某些传染病..." → "A00-B99"）
      const codeMatch = item.chapter.match(/^([A-Z]\d+-[A-Z]?\d+)/);
      map.set(key, {
        chapter: key,
        chapterCode: codeMatch ? codeMatch[1] : '',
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
