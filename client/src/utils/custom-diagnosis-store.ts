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

export interface LegacyCustomDiagnosisItem {
  key: string;
  name: string;
  icd10?: string;
  createdAt: number;
}

let cache: CustomDiagnosis[] | null = null;
let cachePromise: Promise<CustomDiagnosis[]> | null = null;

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

async function migrateLegacyIfNeeded(): Promise<void> {
  try {
    const flag = localStorage.getItem(MIGRATE_FLAG_KEY);
    if (flag === '1') return;
    const legacy = loadLegacy();
    if (legacy.length > 0) {
      for (const item of legacy) {
        try {
          await createCustomDiagnosis({ name: item.name });
        } catch (e) {
          logger.error('迁移自定义诊断失败', item.name, e);
        }
      }
    }
    localStorage.setItem(MIGRATE_FLAG_KEY, '1');
  } catch (e) {
    logger.error('检查自定义诊断迁移状态失败', e);
  }
}

export async function getAllCustomDiagnoses(department?: string): Promise<CustomDiagnosis[]> {
  if (cache && !department) return cache;
  if (cachePromise && !department) return cachePromise;

  const promise = (async () => {
    try {
      await migrateLegacyIfNeeded();
      const items = await listCustomDiagnoses(department);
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
  invalidateCustomDiagnosesCache();
  return item;
}

export async function updateCustomDiagnosisName(
  id: string,
  name: string,
): Promise<CustomDiagnosis> {
  const item = await apiUpdate(id, { name });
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
