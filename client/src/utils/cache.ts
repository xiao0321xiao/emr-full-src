/**
 * 内存 + localStorage 双层缓存工具
 *
 * 适用场景：诊断、药品、科室、量表等基本不变的下拉选项数据。
 * 默认 TTL：1 小时（3600_000 ms）。
 *
 * 用法：
 *   import { cacheFetch, TTL_1_HOUR } from '@client/src/utils/cache';
 *
 *   const data = await cacheFetch(
 *     'diagnosis:icd10',
 *     () => fetchDiagnosisList(),
 *     TTL_1_HOUR,
 *   );
 */

const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();

export const TTL_5_MIN = 5 * 60 * 1000;
export const TTL_30_MIN = 30 * 60 * 1000;
export const TTL_1_HOUR = 60 * 60 * 1000;
export const TTL_1_DAY = 24 * 60 * 60 * 1000;

const LS_PREFIX = 'cache:';
const LS_MAX_ENTRIES = 50; // 防止 localStorage 膨胀

function readLs<T>(key: string): T | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { value: T; expiresAt: number };
    if (parsed.expiresAt < Date.now()) {
      localStorage.removeItem(LS_PREFIX + key);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
}

function writeLs(key: string, value: unknown, expiresAt: number): void {
  if (typeof localStorage === 'undefined') return;
  try {
    // 简单容量控制：超过上限时清理过期项
    if (localStorage.length >= LS_MAX_ENTRIES) {
      const toRemove: string[] = [];
      const now = Date.now();
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(LS_PREFIX)) continue;
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as { expiresAt: number };
          if (parsed.expiresAt < now) toRemove.push(k);
        } catch {
          toRemove.push(k);
        }
      }
      for (const k of toRemove) localStorage.removeItem(k);
    }
    localStorage.setItem(LS_PREFIX + key, JSON.stringify({ value, expiresAt }));
  } catch {
    // localStorage 不可用或超配额，静默降级到仅内存缓存
  }
}

/**
 * 带双层缓存的 fetch 包装
 *
 * @param key 缓存唯一键
 * @param fetcher 数据获取函数（缓存未命中时调用）
 * @param ttlMs 缓存有效期（毫秒）
 */
export async function cacheFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = TTL_1_HOUR,
): Promise<T> {
  const now = Date.now();

  // 1. 内存缓存
  const memEntry = memoryCache.get(key);
  if (memEntry && memEntry.expiresAt > now) {
    return memEntry.value as T;
  }

  // 2. localStorage 缓存
  const lsValue = readLs<T>(key);
  if (lsValue !== null) {
    // 回填到内存缓存
    memoryCache.set(key, { value: lsValue, expiresAt: now + ttlMs });
    return lsValue;
  }

  // 3. 实际请求
  const value = await fetcher();
  const expiresAt = now + ttlMs;

  memoryCache.set(key, { value, expiresAt });
  writeLs(key, value, expiresAt);

  return value;
}

/**
 * 手动清除指定 key 的缓存（内存 + localStorage）
 */
export function invalidateCache(key: string): void {
  memoryCache.delete(key);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(LS_PREFIX + key);
    } catch {
      // ignore
    }
  }
}

/**
 * 清除所有缓存（用于登出等场景）
 */
export function clearAllCache(): void {
  memoryCache.clear();
  if (typeof localStorage !== 'undefined') {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(LS_PREFIX)) toRemove.push(k);
      }
      for (const k of toRemove) localStorage.removeItem(k);
    } catch {
      // ignore
    }
  }
}
