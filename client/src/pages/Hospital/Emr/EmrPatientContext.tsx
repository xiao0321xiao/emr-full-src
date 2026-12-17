import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Patient } from '@client/src/data/patients';
import { getAllGlobalPatients, syncGlobalPatientsFromApi } from '@client/src/utils/patient-store';

const STORAGE_KEY = 'emr_selected_patient';

/** 用全局患者主档补齐住院号/床号/入院日期：localStorage 里的旧选中患者只有姓名性别年龄，
 *  不补的话医嘱工作台等信息栏一直显示「住院号 -、床 -、入院日期 -」。 */
function enrichPatientFromStore(p: Patient | null): Patient | null {
  if (!p) return p;
  try {
    const all = getAllGlobalPatients();
    let hit = p.id ? all.find((x) => x.id === p.id) : undefined;
    // 旧本地迁移患者可能保留 leke_ 前缀 ID，后端同步后 ID 不一致；按姓名+电话兜底匹配，补回病区/诊断/编号。
    if (!hit && p.name) {
      hit = all.find((x) => x.name === p.name && (!p.phone || x.phone === p.phone));
    }
    if (!hit) return p;
    const merged: Patient = {
      ...p,
      patientKey: p.patientKey || hit.patientKey,
      patientNo: p.patientNo || hit.patientNo,
      inpatientNo: p.inpatientNo || hit.inpatientNo,
      inpatientNos: p.inpatientNos?.length ? p.inpatientNos : hit.inpatientNos,
      outpatientNo: p.outpatientNo || hit.outpatientNo,
      outpatientNos: p.outpatientNos?.length ? p.outpatientNos : hit.outpatientNos,
      admissions: p.admissions?.length ? p.admissions : hit.admissions,
      bedNo: p.bedNo || hit.bedNo,
      ward: p.ward || hit.ward,
      department: p.department || hit.department,
      admissionDate: p.admissionDate || hit.admissionDate,
      dischargeDate: p.dischargeDate || hit.dischargeDate,
      diagnosis: p.diagnosis || hit.diagnosis,
      patientType: p.patientType || hit.patientType,
    };
    const changed = (Object.keys(merged) as Array<keyof Patient>).some((k) => merged[k] !== p[k]);
    return changed ? merged : p;
  } catch {
    return p;
  }
}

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
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) return enrichPatientFromStore(parsed as Patient);
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    let alive = true;
    // 全局患者主档是异步从后端拉回的：拉回后再补一次住院号/床号/入院日期/病区/诊断
    const timer = setTimeout(async () => {
      await syncGlobalPatientsFromApi().catch(() => undefined);
      if (alive) setPatientState((prev) => enrichPatientFromStore(prev));
    }, 1500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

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
