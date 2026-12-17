import type { DrugSpecItem } from '@client/src/data/drugs';

const STORAGE_KEY = 'his_custom_drugs';

// 兼容旧 key：如果旧 key 有数据且新 key 没有，迁移一次
(function migrateLegacyKey() {
  if (typeof localStorage === 'undefined') return;
  try {
    const legacy = localStorage.getItem('custom_drugs');
    const current = localStorage.getItem(STORAGE_KEY);
    if (legacy && !current) {
      localStorage.setItem(STORAGE_KEY, legacy);
    }
  } catch {
    // ignore
  }
})();

/**
 * 从 localStorage 加载自定义药品列表
 */
export function loadCustomDrugs(): DrugSpecItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as DrugSpecItem[];
    return [];
  } catch {
    return [];
  }
}

/**
 * 保存一个自定义药品到 localStorage（按 id 去重）
 */
export function saveCustomDrug(drug: DrugSpecItem): void {
  const list = loadCustomDrugs();
  const idx = list.findIndex((d) => d.id === drug.id);
  if (idx >= 0) {
    list[idx] = drug;
  } else {
    list.unshift(drug);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage 满或不可用时静默失败
  }
}

/**
 * 搜索自定义药品：按通用名/商品名/规格/厂家模糊匹配
 */
export function searchCustomDrugs(keyword: string): DrugSpecItem[] {
  const list = loadCustomDrugs();
  const trimmed = keyword.trim().toLowerCase();
  if (!trimmed) return list;
  return list.filter(
    (drug) =>
      drug.genericName.toLowerCase().includes(trimmed) ||
      drug.brandName.toLowerCase().includes(trimmed) ||
      drug.spec.toLowerCase().includes(trimmed) ||
      drug.manufacturer.toLowerCase().includes(trimmed),
  );
}

/**
 * 按通用名查找自定义药品（用于规格分组弹窗）
 */
export function findCustomDrugsByGenericName(genericName: string): DrugSpecItem[] {
  const list = loadCustomDrugs();
  const exact = list.filter((d) => d.genericName === genericName);
  if (exact.length > 0) return exact;
  return list.filter(
    (d) =>
      d.genericName.includes(genericName) || genericName.includes(d.genericName),
  );
}

/**
 * 删除一个自定义药品
 */
export function removeCustomDrug(id: string): void {
  const list = loadCustomDrugs().filter((d) => d.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * 清除所有自定义药品
 */
export function clearCustomDrugs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
