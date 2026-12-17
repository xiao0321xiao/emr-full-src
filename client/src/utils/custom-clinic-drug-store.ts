/**
 * 自定义药物（门诊处方系统用）localStorage 持久化
 * key: clinic_custom_drugs
 *
 * 说明：与 DrugSelect 组件的 custom-drug-store 不同，
 * 此处保存的是门诊处方系统的自定义药物精简信息（名称 + 常用用法），
 * 用于刷新后仍可在药物搜索结果中找到并快速复用。
 */

const STORAGE_KEY = 'clinic_custom_drugs';

export interface CustomClinicDrug {
  /** 唯一 key，格式 custom-drug-<hash> */
  key: string;
  /** 药物名称（通用名/商品名） */
  name: string;
  /** 生产厂家 */
  manufacturer: string;
  /** 剂型 */
  form: string;
  /** 规格 */
  specLabel: string;
  /** 默认剂量 */
  defaultDosage?: string;
  /** 默认频次 */
  defaultFrequency?: string;
  /** 默认用法 */
  defaultUsage?: string;
  /** 默认给药途径 */
  defaultRoute?: string;
  /** 添加时间戳 */
  createdAt: number;
}

/**
 * 从 localStorage 加载自定义药物列表
 */
export function loadCustomClinicDrugs(): CustomClinicDrug[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CustomClinicDrug[];
    return [];
  } catch {
    return [];
  }
}

/**
 * 保存一个自定义药物到 localStorage（按名称去重）
 */
export function saveCustomClinicDrug(
  drug: Omit<CustomClinicDrug, 'createdAt'>,
): void {
  const list = loadCustomClinicDrugs();
  const existingIdx = list.findIndex(
    (d) => d.name.trim() === drug.name.trim(),
  );
  if (existingIdx >= 0) {
    // 更新已有项（刷新时间戳，更新其他字段）
    list[existingIdx] = {
      ...list[existingIdx],
      ...drug,
      createdAt: Date.now(),
    };
  } else {
    list.unshift({ ...drug, createdAt: Date.now() });
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage 满或不可用时静默失败
  }
}

/**
 * 搜索自定义药物
 */
export function searchCustomClinicDrugs(keyword: string): CustomClinicDrug[] {
  const list = loadCustomClinicDrugs();
  const trimmed = keyword.trim().toLowerCase();
  if (!trimmed) return list;
  return list.filter(
    (d) =>
      d.name.toLowerCase().includes(trimmed) ||
      (d.manufacturer && d.manufacturer.toLowerCase().includes(trimmed)) ||
      (d.specLabel && d.specLabel.toLowerCase().includes(trimmed)),
  );
}

/**
 * 删除一个自定义药物
 */
export function removeCustomClinicDrug(key: string): void {
  const list = loadCustomClinicDrugs().filter((d) => d.key !== key);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * 清除所有自定义药物
 */
export function clearCustomClinicDrugs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
