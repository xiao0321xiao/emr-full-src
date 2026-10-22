import { useState, useMemo, useCallback, useEffect } from 'react';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';
import {
  getPatients,
  addPatient as storeAddPatient,
  subscribe as storeSubscribe,
} from '@client/src/store/patientStore';

// 种子患者数据（兼容旧引用，现已统一由 patientStore 提供）
// 保留导出供收费/药房等页面合并搜索使用
export const SEED_PATIENTS: Patient[] = PATIENT_LIST;

/**
 * 从 localStorage 读取自定义患者（统一使用 patientStore）
 */
function loadLocalPatients(): Patient[] {
  // 从统一 patientStore 读取，保证与 HIS 分诊/门诊工作站等页面数据一致
  return getPatients().filter((p) => p.id.startsWith('p_') || p.id.startsWith('pt_') || p.id.startsWith('custom_'));
}

/**
 * 保存患者到 localStorage（统一使用 patientStore）
 */
export function saveLocalPatient(patient: Patient): void {
  storeAddPatient(patient);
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
  const [localPatients, setLocalPatients] = useState<Patient[]>(() => loadLocalPatients());

  useEffect(() => {
    return storeSubscribe(() => setLocalPatients(loadLocalPatients()));
  }, []);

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
