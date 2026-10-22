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
    // ignore quota errors
  }
}

export function useInsuranceStorage<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const prefixedKey = `his_insurance_${key}`;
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

// CSV 导出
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

  // 加 BOM 防止 Excel 中文乱码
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

export interface SettlementItem {
  name: string;
  category: string;
  amount: number;
  insurancePay: number;
  selfRatio: string;
  personalPay: number;
}

export interface Settlement {
  id: string;
  patientName: string;
  patientId?: string;
  visitType: '门诊' | '住院';
  insuranceType: string;
  department: string;
  totalFee: number;
  insurancePay: number;
  personalPay: number;
  date: string;
  status: 'pending' | 'auditing' | 'settled' | 'rejected';
  operator: string;
  operatorId?: string;
  items: SettlementItem[];
}

export interface AuditRecord {
  id: string;
  settlementId: string;
  patientName: string;
  item: string;
  amount: number;
  problemType: string;
  riskLevel: 'high' | 'medium' | 'low';
  status: 'pending' | 'approved' | 'rejected' | 'partial';
  auditor?: string;
  auditorId?: string;
  rejectReason?: string;
  remark?: string;
}

export interface RemoteRecord {
  id: string;
  patientName: string;
  patientId?: string;
  insuredPlace: string;
  medicalPlace: string;
  type: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: 'approved' | 'pending' | 'rejected';
  operator: string;
  operatorId?: string;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  code: string;
  name: string;
  spec?: string;
  type: '甲类' | '乙类' | '丙类';
  price: number;
  unit: string;
  category: 'drug' | 'diagnosis' | 'treatment';
  manufacturer?: string;
  diagCategory?: string;
  level?: string;
  limit: string;
}
