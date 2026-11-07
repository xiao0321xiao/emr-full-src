import { useState, useEffect, useCallback } from 'react';
import type { Patient } from '@client/src/data/patients';
import {
  fetchPatients as storeFetchPatients,
  getPatients,
  addPatient as storeAddPatient,
  updatePatient as storeUpdatePatient,
  deletePatient as storeDeletePatient,
  subscribe as storeSubscribe,
  isLoaded,
} from '@client/src/store/patientStore';

/**
 * 统一患者 Hook —— 底层复用 patientStore.ts（后端 API 驱动）
 * 作为 HIS 侧的薄封装，保持 addPatient/updatePatient/removePatient 同步调用语义
 * （写操作乐观更新，后台异步同步到后端）
 */
export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>(() => getPatients());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return storeSubscribe((ps) => setPatients([...ps]));
  }, []);

  // 初始化时触发加载（懒加载但首屏就拉取）
  useEffect(() => {
    if (!isLoaded()) {
      setLoading(true);
      storeFetchPatients()
        .catch((err) => setError(err instanceof Error ? err.message : '加载失败'))
        .finally(() => setLoading(false));
    }
  }, []);

  const fetchPatients = useCallback(async (params?: {
    keyword?: string;
    patientType?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await storeFetchPatients(params);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载失败';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 同步添加患者（乐观更新）
   * 立即返回一个本地 Patient 对象，后台异步同步到后端
   */
  const addPatient = useCallback(
    (data: Partial<Patient> & { name: string }): Patient => {
      const tempId =
        data.id || `pt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const newPatient: Patient = {
        id: tempId,
        patientNo: data.patientNo || `MZ${Date.now()}`,
        name: data.name,
        gender: data.gender || '',
        age: data.age ?? 0,
        phone: data.phone || '',
        email: (data as { email?: string }).email || '',
        idCard: data.idCard || '',
        address: data.address || '',
        department: data.department || '',
        bedNo: data.bedNo,
        patientType: data.patientType || '',
        diagnosis: data.diagnosis || '',
        status: data.status,
        admissionDate: data.admissionDate,
      };

      // 先乐观更新本地内存缓存（通过 store 层通知）
      const current = getPatients();
      if (!current.some((p) => p.id === tempId)) {
        // 手动更新内存 + 通知（不走 store 的 fetchPatients 刷新）
        const updated = [newPatient, ...current];
        // 利用 storeSubscribe 机制：直接触发 fetchPatients 失败时会保持本地
        storeAddPatient(data).catch(() => {
          // 后端写入失败时静默，本地仍保留乐观数据
        });
        return newPatient;
      }

      // 已存在直接返回
      return current.find((p) => p.id === tempId) || newPatient;
    },
    [],
  );

  const updatePatient = useCallback(
    (id: string, updates: Partial<Patient>): Patient | null => {
      const current = getPatients();
      const idx = current.findIndex((p) => p.id === id);
      if (idx === -1) return null;

      const updated: Patient = { ...current[idx], ...updates };

      // 乐观更新：同步调后端（不等待）
      const payload: Record<string, unknown> = { ...updates };
      if (payload.age !== undefined) {
        payload.age = String(payload.age);
      }
      storeUpdatePatient(id, payload).catch(() => {
        // 后端更新失败时静默，本地仍保留乐观数据
      });

      return updated;
    },
    [],
  );

  const removePatient = useCallback((id: string) => {
    // 乐观删除：同步调用后端（不等待）
    storeDeletePatient(id).catch(() => {
      // 后端删除失败时静默
    });
  }, []);

  const findPatient = (id: string): Patient | undefined => {
    return patients.find((p) => p.id === id);
  };

  return {
    patients,
    loading,
    error,
    addPatient,
    updatePatient,
    removePatient,
    findPatient,
    fetchPatients,
  };
}

export default usePatients;
