import { useState, useEffect, useCallback } from 'react';
import * as api from '@client/src/api/his';
import type { Patient } from '@client/src/data/patients';

export type { Patient };
import type {
  CreatePatientRequest,
  UpdatePatientRequest,
} from '@shared/api.interface';

const SELECTED_KEY = 'emr_selected_patient_id';

type Listener = (patients: Patient[]) => void;
const listeners = new Set<Listener>();

// ============ 数据层 ============

let inMemoryPatients: Patient[] | null = null;
let loadingPromise: Promise<Patient[]> | null = null;
let hasLoaded = false;

interface ListParams {
  keyword?: string;
  patientType?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

function notifyListeners(patients: Patient[]): void {
  for (const listener of listeners) {
    try {
      listener(patients);
    } catch {
      // ignore
    }
  }
}

/** 将后端 PatientItem 适配为前端 Patient 类型 */
function adaptPatient(item: { id: string; patientNo: string; name: string; gender?: string; age?: string; phone?: string; email?: string; idCard?: string; address?: string; department?: string; diagnosis?: string; patientType?: string; status?: string; createdAt?: string; outpatientNo?: string; inpatientNo?: string; bedNo?: string; admissionDate?: string }): Patient {
  return {
    id: item.id,
    patientNo: item.patientNo,
    outpatientNo: item.outpatientNo,
    inpatientNo: item.inpatientNo,
    name: item.name,
    gender: item.gender || '',
    age: item.age ?? '',
    phone: item.phone || '',
    email: item.email || '',
    idCard: item.idCard || '',
    address: item.address || '',
    department: item.department || '',
    bedNo: item.bedNo,
    diagnosis: item.diagnosis || '',
    patientType: item.patientType || '',
    status: item.status,
    admissionDate: item.admissionDate,
    createdAt: item.createdAt,
  };
}

/**
 * 从后端拉取患者列表并更新内存缓存
 */
export async function fetchPatients(params: ListParams = {}): Promise<Patient[]> {
  const { keyword, patientType, status, page = 1, pageSize = 50 } = params;

  try {
    const res = await api.listPatients({ keyword, patientType, status, page, pageSize });
    inMemoryPatients = (res.items || []).map(adaptPatient);
    hasLoaded = true;
    notifyListeners(inMemoryPatients);
    return inMemoryPatients;
  } catch (err) {
    inMemoryPatients = [];
    hasLoaded = true;
    notifyListeners(inMemoryPatients);
    throw err;
  }
}

/**
 * 懒加载：确保至少加载过一次数据
 */
async function ensureLoaded(): Promise<Patient[]> {
  if (hasLoaded && inMemoryPatients) {
    return inMemoryPatients;
  }
  if (loadingPromise) {
    return loadingPromise;
  }
  loadingPromise = fetchPatients();
  try {
    return await loadingPromise;
  } finally {
    loadingPromise = null;
  }
}

export function getPatients(): Patient[] {
  return inMemoryPatients ?? [];
}

export function isLoaded(): boolean {
  return hasLoaded;
}

/**
 * 搜索患者（优先走后端搜索接口）
 * @param keyword 搜索关键词
 * @param patientType 患者类型：'outpatient' | 'inpatient' | 'all'，默认 'all'
 */
export async function searchPatients(keyword: string, patientType?: string): Promise<Patient[]> {
  const kw = keyword.trim();
  if (!kw) {
    const patients = await ensureLoaded();
    return patients.slice(0, 10);
  }
  try {
    const res = await api.searchPatients({ keyword: kw, patientType, pageSize: 20 });
    const items: Patient[] = (res.items || []).map((item) => ({
      id: item.id,
      patientNo: item.patientNo,
      outpatientNo: item.outpatientNo,
      inpatientNo: item.inpatientNo,
      name: item.name,
      gender: item.gender || '',
      age: item.age || '',
      phone: item.phone || '',
      email: (item as { email?: string }).email || '',
      idCard: item.idCard || '',
      address: item.address || '',
      department: item.department || '',
      diagnosis: item.diagnosis || '',
      patientType: item.patientType || 'outpatient',
      status: item.status || 'active',
      createdAt: item.createdAt || '',
    }));
    return items;
  } catch {
    // 后端搜索失败时，在本地缓存中过滤兜底
    const patients = await ensureLoaded();
    const lowerKw = kw.toLowerCase();
    return patients.filter(
      (p) =>
        p.name?.toLowerCase().includes(lowerKw) ||
        p.patientNo?.toLowerCase().includes(lowerKw) ||
        (p.phone && p.phone.includes(lowerKw)) ||
        (p.department && p.department.toLowerCase().includes(lowerKw)),
    ).slice(0, 20);
  }
}

export async function addPatient(
  data: Partial<Patient> & { name: string },
): Promise<Patient> {
  const payload: CreatePatientRequest = {
    patientNo: data.patientNo,
    outpatientNo: (data as { outpatientNo?: string }).outpatientNo,
    inpatientNo: (data as { inpatientNo?: string }).inpatientNo,
    name: data.name,
    gender: data.gender,
    age: data.age != null ? String(data.age) : undefined,
    phone: data.phone,
    email: (data as { email?: string }).email,
    idCard: data.idCard,
    address: (data as { address?: string }).address,
    department: data.department,
    bedNo: (data as { bedNo?: string }).bedNo,
    diagnosis: data.diagnosis,
    patientType: data.patientType,
    status: data.status,
    admissionDate: (data as { admissionDate?: string }).admissionDate,
  };
  const newPatient = await api.createPatient(payload);
  // 写操作后刷新缓存
  await fetchPatients();
  return adaptPatient(newPatient);
}

export async function updatePatient(
  id: string,
  updates: UpdatePatientRequest,
): Promise<Patient | null> {
  const updated = await api.updatePatient(id, updates);
  // 写操作后刷新缓存
  await fetchPatients();
  return adaptPatient(updated);
}

export async function deletePatient(id: string): Promise<void> {
  await api.deletePatient(id);
  // 写操作后刷新缓存
  await fetchPatients();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ============ Hook ============

export function usePatientStore() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(SELECTED_KEY);
    } catch {
      return null;
    }
  });

  // 订阅中心化 store 的变化
  useEffect(() => {
    return subscribe((ps) => setPatients([...ps]));
  }, []);

  // 初始化：从内存同步当前数据（若已加载）
  useEffect(() => {
    const current = getPatients();
    if (current.length > 0 || isLoaded()) {
      setPatients(current);
    }
  }, []);

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? null;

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

  const fetchData = useCallback(async (params?: ListParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPatients(params);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载失败';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (keyword: string): Promise<Patient[]> => {
    return searchPatients(keyword);
  }, []);

  return {
    patients,
    loading,
    error,
    selectedPatientId,
    selectedPatient,
    selectPatient,
    fetchPatients: fetchData,
    searchPatients: search,
    getPatients,
    addPatient,
    updatePatient,
    deletePatient,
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
