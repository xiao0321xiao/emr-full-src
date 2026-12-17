import { useState, useEffect, useCallback } from 'react';

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

/** 清理旧版 HRP 演示物资与出入库流水，只按 seed* 精确匹配，保留真实录入 */
export function purgeHrpSeedData(): void {
  try {
    const inventoryKey = 'his_hrp_inventory';
    const rawInventory = localStorage.getItem(inventoryKey);
    if (rawInventory) {
      const inventory = JSON.parse(rawInventory) as Array<{ id?: string }>;
      if (Array.isArray(inventory)) {
        const filtered = inventory.filter((item) => !String(item?.id || '').startsWith('seed'));
        if (filtered.length !== inventory.length) {
          localStorage.setItem(inventoryKey, JSON.stringify(filtered));
        }
      }
    }
    const recordKey = 'his_hrp_warehouse_records';
    const rawRecords = localStorage.getItem(recordKey);
    if (rawRecords) {
      const records = JSON.parse(rawRecords) as Array<{ id?: string; personId?: string }>;
      if (Array.isArray(records)) {
        const filtered = records.filter(
          (record) => !String(record?.id || '').startsWith('seed') && !String(record?.personId || '').startsWith('seed_'),
        );
        if (filtered.length !== records.length) {
          localStorage.setItem(recordKey, JSON.stringify(filtered));
        }
      }
    }
  } catch {
    // ignore invalid local data
  }
}

export function useHrpStorage<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const prefixedKey = `his_hrp_${key}`;
  const [state, setState] = useState<T>(() => readLS(prefixedKey, initial));

  useEffect(() => {
    writeLS(prefixedKey, state);
  }, [prefixedKey, state]);

  const setValue = useCallback((v: T | ((prev: T) => T)) => {
    setState((prev) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      return next;
    });
  }, []);

  return [state, setValue];
}

export function genId(prefix: string): string {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => {
        const s = String(cell ?? '');
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
      }).join(',')
    ),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ========= 类型定义 =========

export interface HrpUser {
  id: string;
  name: string;
  department: string;
  title: string;
  phone?: string;
  email?: string;
  gender?: '男' | '女';
  joinDate?: string;
  position?: string;
  salary?: number;
  idCard?: string;
  address?: string;
  education?: string;
  status?: '在职' | '离职' | '休假';
}

export interface Equipment {
  id: string;
  name: string;
  model: string;
  dept: string;
  status: 'normal' | 'warning' | 'maintenance' | 'fault';
  purchaseDate: string;
  value: number;
  warranty: string;
  maintainer: string;
  maintainerId?: string;
  serialNo?: string;
  manufacturer?: string;
  remark?: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  warehouse: string;
  stock: number;
  safety: number;
  price: number;
  supplier: string;
}

export interface PurchaseOrder {
  id: string;
  code: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  applicant: string;
  applicantId?: string;
  department: string;
  applyDate: string;
  expectDate: string;
  status: '待审批' | '已审批' | '已入库' | '已驳回';
  reason: string;
  remark?: string;
}

export type WarehouseRecordType = 'in' | 'out' | 'transfer';

export interface WarehouseRecord {
  id: string;
  code: string;
  type: WarehouseRecordType;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  batchNo: string;
  warehouse: string;
  targetWarehouse?: string;
  person: string;
  personId?: string;
  date: string;
  remark: string;
}

export interface CostItem {
  id: string;
  name: string;
  amount: number;
  budget: number;
  dept?: string;
  category: string;
  period: string;
}

