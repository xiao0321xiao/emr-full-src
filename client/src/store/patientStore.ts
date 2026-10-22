import { useState, useEffect, useCallback } from 'react';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

const STORAGE_KEY = 'emr_patients';
const SELECTED_KEY = 'emr_selected_patient_id';

type Listener = (patients: Patient[]) => void;
const listeners = new Set<Listener>();

// ============ 数据层 ============

let inMemoryPatients: Patient[] | null = null;

function loadPatients(): Patient[] {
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
}

export function getPatients(): Patient[] {
  if (!inMemoryPatients) {
    inMemoryPatients = loadPatients();
  }
  return inMemoryPatients;
}

function persistPatients(patients: Patient[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch {
    // ignore
  }
}

function notifyListeners(patients: Patient[]) {
  for (const listener of listeners) {
    try { listener(patients); } catch { /* ignore */ }
  }
}

export function searchPatients(keyword: string): Patient[] {
  const patients = getPatients();
  const kw = keyword.trim().toLowerCase();
  if (!kw) return patients.slice(0, 10);
  return patients.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) ||
      p.patientNo.toLowerCase().includes(kw) ||
      p.phone.includes(kw) ||
      p.department.toLowerCase().includes(kw),
  ).slice(0, 20);
}

export function addPatient(data: Partial<Patient> & { name: string }): Patient {
  const patients = getPatients();
  const newPatient: Patient = {
    id: data.id || `p_${Date.now()}`,
    patientNo: data.patientNo || `MZ${Date.now().toString().slice(-8)}`,
    name: data.name,
    gender: data.gender || '男',
    age: data.age ?? 0,
    phone: data.phone || '',
    idCard: data.idCard || '',
    address: data.address || '',
    department: data.department || '',
    bedNo: data.bedNo || '',
    patientType: data.patientType || '门诊',
    admissionDate: data.admissionDate,
    diagnosis: data.diagnosis || '',
  };
  inMemoryPatients = [newPatient, ...patients];
  persistPatients(inMemoryPatients);
  notifyListeners(inMemoryPatients);
  return newPatient;
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// ============ Hook ============

export function usePatientStore() {
  const [patients, setPatients] = useState<Patient[]>(() => loadPatients());
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(SELECTED_KEY);
    } catch {
      return null;
    }
  });

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) ?? null;

  useEffect(() => {
    persistPatients(patients);
  }, [patients]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (selectedPatientId) {
        localStorage.setItem(SELECTED_KEY, selectedPatientId);
      } else {
        localStorage.removeItem(SELECTED_KEY);
      }
    } catch {
      // ignore
    }
  }, [selectedPatientId]);

  const selectPatient = useCallback((patient: Patient | null) => {
    setSelectedPatientId(patient ? patient.id : null);
  }, []);

  const searchPatients = useCallback(
    (keyword: string) => {
      const kw = keyword.trim().toLowerCase();
      if (!kw) return patients.slice(0, 10);
      return patients.filter(
        (p) =>
          p.name.toLowerCase().includes(kw) ||
          p.patientNo.toLowerCase().includes(kw) ||
          p.phone.includes(kw) ||
          p.department.toLowerCase().includes(kw),
      ).slice(0, 20);
    },
    [patients],
  );

  return {
    patients,
    setPatients,
    selectedPatientId,
    selectedPatient,
    selectPatient,
    searchPatients,
  };
}

// ============ EMR 文书 localStorage 工具 ============

export function saveEmrRecord<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function loadEmrRecord<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved) as T;
    }
  } catch {
    // ignore
  }
  return null;
}

export function removeEmrRecord(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// 生成 EMR 文书 localStorage key
export function emrRecordKey(docType: string, patientId: string): string {
  return `emr_${docType}_${patientId}`;
}

export default usePatientStore;
