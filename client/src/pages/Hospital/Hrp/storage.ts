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

// ==================== 种子数据 ====================

export const SEED_WAREHOUSE_RECORDS: WarehouseRecord[] = [
  { id: 'seed_in1', code: 'RK20261101001', type: 'in', name: '一次性医用口罩', spec: '17.5cm×9.5cm', qty: 2000, unit: '个', batchNo: 'B202610001', warehouse: '耗材库', person: '张管理员', personId: 'seed_m1', date: '2026-11-01', remark: '常规补货入库' },
  { id: 'seed_in2', code: 'RK20261102001', type: 'in', name: '一次性注射器', spec: '5ml', qty: 1000, unit: '支', batchNo: 'B202610015', warehouse: '耗材库', person: '张管理员', personId: 'seed_m1', date: '2026-11-02', remark: '新进批次' },
  { id: 'seed_in3', code: 'RK20261103001', type: 'in', name: '血常规试剂', spec: '100测试/盒', qty: 10, unit: '盒', batchNo: 'R202610008', warehouse: '试剂库', person: '李管理员', personId: 'seed_m2', date: '2026-11-03', remark: '试剂库存补充' },
  { id: 'seed_out1', code: 'CK20261101001', type: 'out', name: '一次性医用口罩', spec: '17.5cm×9.5cm', qty: 500, unit: '个', batchNo: 'B202610001', warehouse: '耗材库', person: '王护士', personId: 'seed_n1', date: '2026-11-02', remark: '内科门诊领用' },
  { id: 'seed_out2', code: 'CK20261102001', type: 'out', name: '一次性手套', spec: 'M号 无粉', qty: 200, unit: '副', batchNo: 'B202610003', warehouse: '耗材库', person: '李护士', personId: 'seed_n2', date: '2026-11-03', remark: '手术室领用' },
  { id: 'seed_out3', code: 'CK20261103001', type: 'out', name: '医用酒精', spec: '75% 500ml', qty: 50, unit: '瓶', batchNo: 'B202609012', warehouse: '耗材库', person: '赵护士', personId: 'seed_n3', date: '2026-11-03', remark: '全院消毒领用' },
  { id: 'seed_tr1', code: 'DB20261101001', type: 'transfer', name: '一次性输液器', spec: '0.7mm', qty: 200, unit: '套', batchNo: 'B202610020', warehouse: '耗材库', targetWarehouse: '总务库', person: '张管理员', personId: 'seed_m1', date: '2026-11-01', remark: '科室调拨' },
  { id: 'seed_tr2', code: 'DB20261102001', type: 'transfer', name: '无菌纱布', spec: '8cm×10cm', qty: 100, unit: '包', batchNo: 'B202610010', warehouse: '耗材库', targetWarehouse: '试剂库', person: '李管理员', personId: 'seed_m2', date: '2026-11-02', remark: '检验科申请调拨' },
];
