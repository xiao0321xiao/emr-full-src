import { useState, useEffect } from 'react';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

const STORAGE_KEY = 'his_patients';

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>(() => {
    if (typeof window === 'undefined') return PATIENT_LIST;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Patient[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return PATIENT_LIST;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // ignore
    }
  }, [patients]);

  const addPatient = (data: Partial<Patient> & { name: string }): Patient => {
    const newPatient: Patient = {
      id: `pt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: data.name,
      gender: data.gender || '男',
      age: data.age || 0,
      patientNo: data.patientNo || `MZ${Date.now().toString().slice(-8)}`,
      department: data.department || '',
      bedNo: data.bedNo || '',
      diagnosis: data.diagnosis || '',
      phone: data.phone || '',
      idCard: data.idCard || '',
      address: data.address || '',
      patientType: data.patientType || '门诊',
    };
    setPatients((prev) => [...prev, newPatient]);
    return newPatient;
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const findPatient = (id: string): Patient | undefined => {
    return patients.find((p) => p.id === id);
  };

  return {
    patients,
    addPatient,
    updatePatient,
    findPatient,
    setPatients,
  };
}

export default usePatients;
