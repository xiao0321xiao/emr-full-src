/**
 * 自定义诊断 localStorage 持久化
 * key: clinic_custom_diagnoses
 */

const STORAGE_KEY = 'clinic_custom_diagnoses';

export interface CustomDiagnosisItem {
  /** 唯一 key，格式 cust:<uuid> 或 custom-user-<hash> */
  key: string;
  /** 疾病名称 */
  name: string;
  /** ICD-10 编码（选填） */
  icd10?: string;
  /** 添加时间戳 */
  createdAt: number;
}

/**
 * 从 localStorage 加载自定义诊断列表
 */
export function loadCustomDiagnoses(): CustomDiagnosisItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CustomDiagnosisItem[];
    return [];
  } catch {
    return [];
  }
}

/**
 * 保存一个自定义诊断到 localStorage（按名称去重，不区分大小写）
 */
export function saveCustomDiagnosis(item: Omit<CustomDiagnosisItem, 'createdAt'>): void {
  const list = loadCustomDiagnoses();
  // 按名称去重（大小写不敏感）
  const existingIdx = list.findIndex(
    (d) => d.name.toLowerCase() === item.name.toLowerCase(),
  );
  if (existingIdx >= 0) {
    // 更新已有项（刷新时间戳 + 更新 icd10）
    list[existingIdx] = {
      ...list[existingIdx],
      icd10: item.icd10,
      createdAt: Date.now(),
    };
  } else {
    list.unshift({ ...item, createdAt: Date.now() });
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage 满或不可用时静默失败
  }
}

/**
 * 搜索自定义诊断：按名称或 ICD 编码模糊匹配
 */
export function searchCustomDiagnoses(keyword: string): CustomDiagnosisItem[] {
  const list = loadCustomDiagnoses();
  const trimmed = keyword.trim().toLowerCase();
  if (!trimmed) return list;
  return list.filter(
    (d) =>
      d.name.toLowerCase().includes(trimmed) ||
      (d.icd10 && d.icd10.toLowerCase().includes(trimmed)),
  );
}

/**
 * 按 key 查找自定义诊断
 */
export function getCustomDiagnosisByKey(key: string): CustomDiagnosisItem | undefined {
  if (!key) return undefined;
  const list = loadCustomDiagnoses();
  return list.find((d) => d.key === key);
}

/**
 * 更新一个自定义诊断的名称和 ICD 编码
 */
export function updateCustomDiagnosis(key: string, patch: { name?: string; icd10?: string }): boolean {
  const list = loadCustomDiagnoses();
  const idx = list.findIndex((d) => d.key === key);
  if (idx < 0) return false;
  list[idx] = { ...list[idx], ...patch, createdAt: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

/**
 * 删除一个自定义诊断
 */
export function removeCustomDiagnosis(key: string): void {
  const list = loadCustomDiagnoses().filter((d) => d.key !== key);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * 清除所有自定义诊断
 */
export function clearCustomDiagnoses(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
