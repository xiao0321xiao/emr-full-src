import { getAllGlobalPatients } from '@client/src/utils/patient-store';
import { deriveWardFromDept } from '@client/src/utils/patient-info';
import { formatCnDate } from '@client/src/utils/format-cn-datetime';

export interface PatientStayInfo {
  department: string;
  ward: string;
  bedNo: string;
  gender: string;
  age?: number | string;
  admissionDate: string;
  dischargeDate: string;
}

/** 床位编排/转科后立即写入的住院位置缓存，按患者 ID 与住院号双键保存。
    病程记录表头、同意书信息栏都从这里兜底，避免患者上下文还是旧快照时科别病区为空。 */
const STAY_CACHE_KEY = 'patient_stay_cache_v1';

type StayCacheRow = {
  department?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
  dischargeDate?: string;
  updatedAt?: string;
};

function readStayCache(): Record<string, StayCacheRow> {
  try {
    const raw = localStorage.getItem(STAY_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePatientStayInfo(
  keys: Array<string | undefined | null>,
  info: { department?: string; ward?: string; bedNo?: string; admissionDate?: string; dischargeDate?: string },
): void {
  try {
    const cache = readStayCache();
    const row: StayCacheRow = {
      department: info.department || '',
      ward: info.ward || deriveWardFromDept(info.department || ''),
      bedNo: info.bedNo || '',
      admissionDate: info.admissionDate || '',
      dischargeDate: info.dischargeDate || '',
      updatedAt: new Date().toISOString(),
    };
    for (const key of keys) {
      const k = String(key || '').trim();
      if (k) cache[k] = row;
    }
    localStorage.setItem(STAY_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

function pickStayCache(patientId?: string): StayCacheRow {
  if (!patientId) return {};
  const cache = readStayCache();
  return cache[String(patientId)] || {};
}

/** 从全局患者库按患者 ID 解析住院信息，供同意书患者信息栏展示与打印共用 */
export function getPatientStayInfo(patientId?: string): PatientStayInfo {
  const empty: PatientStayInfo = {
    department: '',
    ward: '',
    bedNo: '',
    gender: '',
    admissionDate: '',
    dischargeDate: '',
  };
  if (!patientId) return empty;
  const cached = pickStayCache(patientId);
  let patient: ReturnType<typeof getAllGlobalPatients>[number] | undefined;
  try {
    patient = getAllGlobalPatients().find((item) => item.id === patientId);
  } catch {
    patient = undefined;
  }
  const department = patient?.department || cached.department || '';
  const ward = patient?.ward || cached.ward || deriveWardFromDept(department);
  return {
    department,
    ward,
    bedNo: patient?.bedNo || cached.bedNo || '',
    gender: patient?.gender || '',
    age: patient?.age,
    admissionDate: formatCnDate(patient?.admissionDate || cached.admissionDate || ''),
    dischargeDate: formatCnDate(patient?.dischargeDate || cached.dischargeDate || ''),
  };
}
