import { useState, useEffect } from 'react';
import type { Patient } from '@client/src/data/patients';
import {
  getPatients,
  addPatient as storeAddPatient,
  updatePatient as storeUpdatePatient,
  deletePatient as storeDeletePatient,
  subscribe as storeSubscribe,
} from '@client/src/store/patientStore';

/**
 * 统一患者 Hook —— 底层复用 patientStore.ts（emr_patients）
 * 作为 HIS 侧的薄封装，保证 HIS/EMR 读写同一份数据
 */
export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>(() => getPatients());

  useEffect(() => {
    return storeSubscribe((ps) => setPatients([...ps]));
  }, []);

  const addPatient = (data: Partial<Patient> & { name: string }): Patient => {
    return storeAddPatient(data);
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    storeUpdatePatient(id, updates);
  };

  const removePatient = (id: string) => {
    storeDeletePatient(id);
  };

  const findPatient = (id: string): Patient | undefined => {
    return patients.find((p) => p.id === id);
  };

  return {
    patients,
    addPatient,
    updatePatient,
    removePatient,
    findPatient,
    setPatients,
  };
}

export default usePatients;
