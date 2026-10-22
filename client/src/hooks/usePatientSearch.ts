import { useState, useMemo, useCallback } from 'react';
import type { Patient } from '@client/src/data/patients';

// 种子患者数据（统一提供）
export const SEED_PATIENTS: Patient[] = [
  {
    id: 'seed_001',
    patientNo: 'MZ20251001',
    name: '李仁杰',
    gender: '男',
    age: 58,
    phone: '13800138001',
    idCard: '',
    address: '',
    department: '心血管内科',
    bedNo: 'NYK-001-2',
    patientType: '门诊',
    diagnosis: '冠心病、高血压3级',
  },
  {
    id: 'seed_002',
    patientNo: 'MZ20251002',
    name: '王秀兰',
    gender: '女',
    age: 62,
    phone: '13800138002',
    idCard: '',
    address: '',
    department: '内分泌科',
    bedNo: 'NFM-003-1',
    patientType: '门诊',
    diagnosis: '2型糖尿病、糖尿病肾病',
  },
  {
    id: 'seed_003',
    patientNo: 'MZ20251003',
    name: '张小明',
    gender: '男',
    age: 35,
    phone: '13800138003',
    idCard: '',
    address: '',
    department: '呼吸内科',
    bedNo: 'HX-005-3',
    patientType: '门诊',
    diagnosis: '慢性支气管炎、肺气肿',
  },
  {
    id: 'seed_004',
    patientNo: 'MZ20251004',
    name: '刘春花',
    gender: '女',
    age: 45,
    phone: '13800138004',
    idCard: '',
    address: '',
    department: '消化内科',
    bedNo: 'XH-002-4',
    patientType: '门诊',
    diagnosis: '胃溃疡、慢性胃炎',
  },
  {
    id: 'seed_005',
    patientNo: 'MZ20251005',
    name: '赵建国',
    gender: '男',
    age: 70,
    phone: '13800138005',
    idCard: '',
    address: '',
    department: '神经内科',
    bedNo: 'SJ-008-2',
    patientType: '门诊',
    diagnosis: '脑梗死、高血压2级',
  },
];

const STORAGE_KEY = 'his_patients';

/**
 * 从 localStorage 读取自定义患者
 */
function loadLocalPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Patient[];
  } catch {
    return [];
  }
}

/**
 * 保存患者到 localStorage
 */
export function saveLocalPatient(patient: Patient): void {
  try {
    const list = loadLocalPatients();
    list.push(patient);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export interface UsePatientSearchOptions {
  /** 额外的患者列表（如后端返回的住院患者） */
  extraPatients?: Patient[];
  /** 结果最大数量 */
  limit?: number;
}

/**
 * 统一患者搜索 Hook
 * 合并：种子患者 + localStorage 患者 + 额外传入患者
 */
export function usePatientSearch(options: UsePatientSearchOptions = {}) {
  const { extraPatients = [], limit = 50 } = options;
  const [localPatients] = useState<Patient[]>(() => loadLocalPatients());

  const allPatients = useMemo<Patient[]>(() => {
    const seen = new Set<string>();
    const result: Patient[] = [];
    // 种子患者（最优先，保证能搜到李仁杰等）
    for (const p of SEED_PATIENTS) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    // 额外传入（后端等）
    for (const p of extraPatients) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    // localStorage
    for (const p of localPatients) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    }
    return result;
  }, [extraPatients, localPatients]);

  const search = useCallback(
    (keyword: string): Patient[] => {
      const kw = keyword.trim().toLowerCase();
      if (!kw) return allPatients.slice(0, limit);
      const result = allPatients.filter(
        (p) =>
          p.name.toLowerCase().includes(kw) ||
          p.patientNo?.toLowerCase().includes(kw) ||
          p.department?.toLowerCase().includes(kw) ||
          p.phone?.toLowerCase().includes(kw),
      );
      return result.slice(0, limit);
    },
    [allPatients, limit],
  );

  return { allPatients, search };
}

export default usePatientSearch;
