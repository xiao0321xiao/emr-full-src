/**
 * 自定义辅助检查项 localStorage 持久化
 * key: clinic_custom_exam_items
 */

const STORAGE_KEY = 'clinic_custom_exam_items';

export interface CustomExamItem {
  /** 唯一 key，格式 custom-exam-<hash> */
  key: string;
  /** 检查项目名称 */
  name: string;
  /** 添加时间戳 */
  createdAt: number;
}

/**
 * 从 localStorage 加载自定义检查项列表
 */
export function loadCustomExamItems(): CustomExamItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CustomExamItem[];
    return [];
  } catch {
    return [];
  }
}

/**
 * 保存一个自定义检查项到 localStorage（按名称去重）
 */
export function saveCustomExamItem(item: Omit<CustomExamItem, 'createdAt'>): void {
  const list = loadCustomExamItems();
  const existingIdx = list.findIndex(
    (e) => e.name.trim() === item.name.trim(),
  );
  if (existingIdx >= 0) {
    // 更新已有项（刷新时间戳）
    list[existingIdx].createdAt = Date.now();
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
 * 搜索自定义检查项
 */
export function searchCustomExamItems(keyword: string): CustomExamItem[] {
  const list = loadCustomExamItems();
  const trimmed = keyword.trim().toLowerCase();
  if (!trimmed) return list;
  return list.filter((e) => e.name.toLowerCase().includes(trimmed));
}

/**
 * 删除一个自定义检查项
 */
export function removeCustomExamItem(key: string): void {
  const list = loadCustomExamItems().filter((e) => e.key !== key);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

/**
 * 清除所有自定义检查项
 */
export function clearCustomExamItems(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
