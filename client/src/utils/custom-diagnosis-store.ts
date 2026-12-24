import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listCustomDiagnoses,
  createCustomDiagnosis,
  updateCustomDiagnosis as apiUpdate,
  deleteCustomDiagnosis as apiDelete,
} from '@client/src/api/clinic-custom-diagnoses';
import type { CustomDiagnosis } from '@shared/api.interface';

const STORAGE_KEY = 'clinic_custom_diagnoses';
const MIGRATE_FLAG_KEY = 'clinic_custom_diagnoses_migrated';
/** 自定义诊断 id -> 名称 的持久化映射，保证刷新/重开后打印仍能显示真实名称 */
const NAME_MAP_KEY = 'clinic_custom_diag_names';

export interface LegacyCustomDiagnosisItem {
  key: string;
  name: string;
  icd10?: string;
  createdAt: number;
}

let cache: CustomDiagnosis[] | null = null;
/** 内存登记表：id -> 名称，供打印/只读页同步解析自定义诊断名 */
const nameRegistry = new Map<string, string>();
let cachePromise: Promise<CustomDiagnosis[]> | null = null;

function loadNameMap(): void {
  try {
    const raw = localStorage.getItem(NAME_MAP_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.keys(parsed).forEach((k) => {
        const v = (parsed as Record<string, unknown>)[k];
        if (k && typeof v === 'string' && v) nameRegistry.set(k, v);
      });
    }
  } catch {
    /* 忽略 */
  }
}

function saveNameMap(): void {
  try {
    const obj: Record<string, string> = {};
    nameRegistry.forEach((v, k) => {
      obj[k] = v;
    });
    localStorage.setItem(NAME_MAP_KEY, JSON.stringify(obj));
  } catch {
    /* 忽略 */
  }
}

function registerCustomName(id: string, name: string): void {
  if (!id || !name) return;
  if (nameRegistry.get(String(id)) === String(name)) return;
  nameRegistry.set(String(id), String(name));
  saveNameMap();
}

loadNameMap();

function loadLegacy(): LegacyCustomDiagnosisItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as LegacyCustomDiagnosisItem[];
    return [];
  } catch {
    return [];
  }
}

/** 把本地遗留的自定义诊断补录到云端（按名称去重，可重复执行，不受迁移标志限制） */
async function syncLegacyInto(items: CustomDiagnosis[]): Promise<CustomDiagnosis[]> {
  try {
    const legacy = loadLegacy();
    if (legacy.length === 0) return items;
    const names = new Set(items.map((it) => String(it.name || '').trim()).filter(Boolean));
    const result = items.slice();
    for (const item of legacy) {
      const nm = String(item.name || '').trim();
      if (!nm || names.has(nm)) continue;
      try {
        const created = await createCustomDiagnosis({
          name: nm,
          ...(item.icd10 ? { code: String(item.icd10).trim() } : {}),
        });
        if (created) {
          names.add(nm);
          if (!result.some((r) => r.id === created.id)) result.unshift(created);
        }
      } catch (e) {
        logger.error('补录本地自定义诊断失败', nm, e);
      }
    }
    try {
      localStorage.setItem(MIGRATE_FLAG_KEY, '1');
    } catch {
      /* 忽略 */
    }
    return result;
  } catch (e) {
    logger.error('补录本地自定义诊断异常', e);
    return items;
  }
}

export async function getAllCustomDiagnoses(department?: string): Promise<CustomDiagnosis[]> {
  if (cache && !department) return cache;
  if (cachePromise && !department) return cachePromise;

  const promise = (async () => {
    try {
      let items = await listCustomDiagnoses(department);
      if (!department) {
        items = await syncLegacyInto(items);
      }
      for (const it of items) { if (it && it.id && it.name) registerCustomName(String(it.id), String(it.name)); }
      if (!department) {
        cache = items;
      }
      return items;
    } catch (e) {
      cachePromise = null;
      throw e;
    }
  })();

  if (!department) {
    cachePromise = promise;
    promise.finally(() => {
      cachePromise = null;
    });
  }
  return promise;
}

export function invalidateCustomDiagnosesCache(): void {
  cache = null;
  cachePromise = null;
}

export async function addCustomDiagnosis(
  name: string,
  department?: string,
): Promise<CustomDiagnosis> {
  const item = await createCustomDiagnosis({ name, department });
  if (item && item.id && item.name) registerCustomName(String(item.id), String(item.name));
  invalidateCustomDiagnosesCache();
  return item;
}

export async function updateCustomDiagnosisName(
  id: string,
  name: string,
): Promise<CustomDiagnosis> {
  const item = await apiUpdate(id, { name });
  registerCustomName(String(id), String(name));
  invalidateCustomDiagnosesCache();
  return item;
}

export async function removeCustomDiagnosisById(id: string): Promise<void> {
  await apiDelete(id);
  invalidateCustomDiagnosesCache();
}

export function getCustomDiagnosisById(list: CustomDiagnosis[], id: string): CustomDiagnosis | undefined {
  return list.find((d) => d.id === id);
}

/** 同步按 key 取自定义诊断名：内存登记表 → 本地遗留缓存 → 空 */
export function lookupCustomDiagnosisNameByKeySync(key: string): string | undefined {
  if (!key) return undefined;
  const id = customDiagnosisKeyToId(key);
  if (id && nameRegistry.has(id)) return nameRegistry.get(id);
  try {
    const legacy = loadLegacy();
    for (const item of legacy) {
      if (item.key === key && item.name) return item.name;
    }
  } catch {
    /* 忽略 */
  }
  return undefined;
}

export function customDiagnosisKeyToId(key: string): string | null {
  if (!key) return null;
  if (key.startsWith('cust:')) {
    return key.slice(5);
  }
  return null;
}

export function customDiagnosisIdToKey(id: string): string {
  return `cust:${id}`;
}

export function lookupCustomDiagnosisName(
  list: CustomDiagnosis[],
  key: string,
): string | undefined {
  if (!key) return undefined;
  const id = customDiagnosisKeyToId(key);
  if (!id) return undefined;
  const item = list.find((d) => d.id === id);
  return item?.name;
}

export function isCustomDiagnosisKey(key: string): boolean {
  if (!key) return false;
  return key.startsWith('cust:') || key.startsWith('custom-user-');
}

export { loadLegacy as loadLegacyCustomDiagnoses };

