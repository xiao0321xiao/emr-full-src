import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Patient } from '@client/src/data/patients';
import { sanitizeStoredPatient } from '@client/src/utils/patient-sanitize';

const STORAGE_KEY = 'emr_selected_patient';

interface EmrPatientContextValue {
  patient: Patient | null;
  setPatient: (p: Patient | null) => void;
}

const EmrPatientContext = createContext<EmrPatientContextValue | null>(null);

export function EmrPatientProvider({ children }: { children: ReactNode }) {
  const [patient, setPatientState] = useState<Patient | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return sanitizeStoredPatient(raw, STORAGE_KEY);
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (patient) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(patient));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [patient]);

  const setPatient = (p: Patient | null) => {
    setPatientState(p);
  };

  return (
    <EmrPatientContext.Provider value={{ patient, setPatient }}>
      {children}
    </EmrPatientContext.Provider>
  );
}

export function useEmrPatient(): [Patient | null, (p: Patient | null) => void] {
  const ctx = useContext(EmrPatientContext);
  if (!ctx) {
    throw new Error('useEmrPatient must be used within EmrPatientProvider');
  }
  return [ctx.patient, ctx.setPatient];
}

/**
 * 安全版本：不在 Provider 内时返回 [null, noop]
 * 供可在 EMR 内外复用的 PatientSelect 等组件使用
 */
export function useEmrPatientSafe(): [Patient | null, (p: Patient | null) => void] {
  const ctx = useContext(EmrPatientContext);
  if (!ctx) {
    return [null, () => { /* noop */ }];
  }
  return [ctx.patient, ctx.setPatient];
}
