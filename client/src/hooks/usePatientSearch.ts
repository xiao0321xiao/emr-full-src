import { useState, useCallback } from 'react';
import type { Patient } from '@client/src/data/patients';
import * as api from '@client/src/api/his';
import { addPatient as storeAddPatient } from '@client/src/store/patientStore';
import type { PatientSearchItem } from '@shared/api.interface';

/** 将后端 PatientSearchItem 适配为前端 Patient 类型 */
function searchItemToPatient(item: PatientSearchItem): Patient {
  return {
    id: item.id,
    patientNo: item.patientNo,
    inpatientNo: item.inpatientNo,
    outpatientNo: item.outpatientNo,
    name: item.name,
    gender: item.gender || '',
    age: item.age || '',
    phone: item.phone || '',
    idCard: item.idCard || '',
    address: item.address || '',
    department: '',
    diagnosis: '',
    patientType: item.patientType || '',
    status: item.status,
  };
}

export interface UsePatientSearchOptions {
  /** 额外的患者列表（如后端返回的住院患者） */
  extraPatients?: Patient[];
  /** 结果最大数量 */
  limit?: number;
}

/**
 * 统一患者搜索 Hook
 * 直接走后端患者搜索 API，不再依赖 localStorage 种子数据
 */
export function usePatientSearch(options: UsePatientSearchOptions = {}) {
  const { extraPatients = [], limit = 50 } = options;
  const [loading, setLoading] = useState(false);

  const search = useCallback(
    async (keyword: string): Promise<Patient[]> => {
      const kw = keyword.trim();
      if (!kw) return [];
      setLoading(true);
      try {
        const res = await api.searchPatients({ keyword: kw, pageSize: limit });
        const apiPatients: Patient[] = (res.items || []).map(searchItemToPatient);
        // 去重合并 extraPatients
        const seenIds = new Set(apiPatients.map((p) => p.id));
        const extras = extraPatients.filter((p) => !seenIds.has(p.id));
        return [...apiPatients, ...extras].slice(0, limit);
      } catch {
        // 后端搜索失败时，仅返回 extraPatients 过滤结果
        return extraPatients
          .filter((p) => {
            const lowerKw = kw.toLowerCase();
            return (
              p.name?.toLowerCase().includes(lowerKw) ||
              p.patientNo?.toLowerCase().includes(lowerKw) ||
              p.department?.toLowerCase().includes(lowerKw) ||
              p.phone?.toLowerCase().includes(lowerKw)
            );
          })
          .slice(0, limit);
      } finally {
        setLoading(false);
      }
    },
    [extraPatients, limit],
  );

  const addPatient = useCallback(
    async (data: Partial<Patient> & { name: string }): Promise<Patient> => {
      return storeAddPatient(data);
    },
    [],
  );

  return { loading, search, addPatient };
}

export default usePatientSearch;
