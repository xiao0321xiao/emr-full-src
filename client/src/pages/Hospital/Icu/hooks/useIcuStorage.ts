import { useState, useEffect } from 'react';

/**
 * ICU 模块通用 localStorage 持久化 hook
 * 数据存在 localStorage 中，保证刷新不丢失
 */
export function useIcuStorage<T>(key: string, initialValue: T): [T, (v: T | ((prev: T) => T)) => void] {
  const STORAGE_KEY = key;

  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as T;
      }
    } catch {
      // ignore parse errors
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }, [STORAGE_KEY, value]);

  return [value, setValue];
}

export default useIcuStorage;
