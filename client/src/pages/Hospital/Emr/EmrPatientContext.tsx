import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Patient } from '@client/src/data/patients';
import { getAllGlobalPatients, syncGlobalPatientsFromApi } from '@client/src/utils/patient-store';
import { listInpatients } from '@client/src/api/his';
import { savePatientStayInfo } from '@client/src/utils/patient-stay-info';
import type { HisInpatient } from '@shared/api.interface';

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

/** 用住院在院记录补当前患者的科别/病区/床号/住院号。
 *  患者主档不随床位编排、转科实时更新，只有住院记录才是当前住院事实。 */
function enrichPatientFromInpatient(p: Patient | null, inpatients: HisInpatient[]): Patient | null {
  if (!p || !inpatients.length) return p;
  const candidates = inpatients.filter(
    (ip) =>
      (p.id && (ip.patientId === p.id || ip.id === p.id)) ||
      (p.inpatientNo && ip.inpatientNo === p.inpatientNo) ||
      (p.name && ip.patientName === p.name),
  );
  // 同一患者可能残留多条住院记录（含科别/病区全空的旧记录）。
  // 不能取第一条：优先选有当前科室、病区、床号的记录，再按住院号/更新时间排序。
  const score = (ip: HisInpatient): number => {
    let s = 0;
    if (ip.currentDeptName || ip.admittingDeptName) s += 8;
    if (ip.ward) s += 4;
    if (ip.bedNo || ip.bedId) s += 3;
    if (ip.admissionDate) s += 2;
    if ((ip as any).status === 'admitted') s += 1;
    if (p.id && ip.patientId === p.id) s += 1;
    return s;
  };
  const hit = candidates.slice().sort((a, b) => score(b) - score(a))[0];
  if (!hit) return p;
  const merged: Patient = {
    ...p,
    inpatientNo: p.inpatientNo || hit.inpatientNo,
    patientNo: p.patientNo || hit.inpatientNo,
    department: hit.currentDeptName || hit.admittingDeptName || p.department,
    ward: hit.ward || p.ward,
    bedNo: hit.bedNo || hit.bedId || p.bedNo,
    admissionDate: hit.admissionDate || p.admissionDate,
    dischargeDate: hit.dischargeDate || p.dischargeDate,
    diagnosis: hit.diagnosis || p.diagnosis,
  };
  // 把在院记录里的科别/病区/床号写入住院位置缓存，同意书、病程表头等
  // 只拿 patientId 查询的页面也能立即带出，不用依赖患者对象是否已刷新。
  savePatientStayInfo([p.id, hit.patientId, hit.id, hit.inpatientNo], {
    department: merged.department || '',
    ward: merged.ward || '',
    bedNo: merged.bedNo || '',
    admissionDate: merged.admissionDate || '',
    dischargeDate: merged.dischargeDate || '',
  });

  const changed = (Object.keys(merged) as Array<keyof Patient>).some((k) => merged[k] !== p[k]);
  return changed ? merged : p;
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
    const refresh = async () => {
      await syncGlobalPatientsFromApi().catch(() => undefined);
      if (!alive) return;
      setPatientState((prev) => enrichPatientFromStore(prev));
      // 患者主档不含最新床位/转科结果，再取在院记录补当前科别、病区、床号
      try {
        const res = await listInpatients({ page: 1, pageSize: 500 });
        if (alive) setPatientState((prev) => enrichPatientFromInpatient(prev, res.items || []));
      } catch {
        // 后端不可用时保留主档信息
      }
    };
    const timer = setTimeout(refresh, 1500);
    const onChanged = () => { void refresh(); };
    // 在住院管理里编排床位/转科后，立刻把最新科别、病区、床号补进当前病历患者
    window.addEventListener('emr-patient-changed', onChanged);
    window.addEventListener('focus', onChanged);
    return () => {
      alive = false;
      clearTimeout(timer);
      window.removeEventListener('emr-patient-changed', onChanged);
      window.removeEventListener('focus', onChanged);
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
    if (!p) {
      setPatientState(null);
      return;
    }
    // 选择患者时立刻用患者主档补全，再异步用“在院记录”补当前科别/病区/床号。
    // 否则刚选中的患者对象往往只有姓名/性别，表头科别病区会一直是空。
    const base = enrichPatientFromStore(p) || p;
    setPatientState(base);
    const targetId = base.id;
    void listInpatients({ page: 1, pageSize: 500 })
      .then((res) => {
        setPatientState((prev) =>
          prev && prev.id === targetId ? enrichPatientFromInpatient(prev, res.items || []) : prev,
        );
      })
      .catch(() => undefined);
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
