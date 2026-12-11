import { getAllGlobalPatients, upsertGlobalPatient } from '@client/src/utils/patient-store';
import { deriveWardFromDept } from '@client/src/utils/patient-info';
import { formatCnDate } from '@client/src/utils/format-cn-datetime';
import { listInpatients } from '@client/src/api/his';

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

    // 同步回全局患者库：只靠缓存时，页面若拿患者主档快照仍会显示空科别/病区。
    // 按患者 ID、住院记录 ID、住院号匹配，把最新的住院位置写回主档。
    const validKeys = keys.map((k) => String(k || '').trim()).filter(Boolean);
    if (validKeys.length) {
      for (const p of getAllGlobalPatients()) {
        const anyP = p as typeof p & { inpatientNo?: string; inpatientId?: string };
        const hit = validKeys.some(
          (k) => k === String(p.id || '') || k === String(anyP.inpatientNo || '') || k === String(anyP.inpatientId || ''),
        );
        if (!hit) continue;
        upsertGlobalPatient({
          ...p,
          department: row.department || p.department,
          ward: row.ward || p.ward,
          bedNo: row.bedNo || p.bedNo,
          admissionDate: row.admissionDate || p.admissionDate,
          dischargeDate: row.dischargeDate || p.dischargeDate,
        });
      }
    }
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
  let patient: ReturnType<typeof getAllGlobalPatients>[number] | undefined;
  let all: ReturnType<typeof getAllGlobalPatients> = [];
  try {
    all = getAllGlobalPatients();
    patient = all.find((item) => {
      const anyItem = item as typeof item & { inpatientNo?: string; inpatientId?: string };
      return (
        String(item.id || '') === String(patientId) ||
        String(anyItem.inpatientNo || '') === String(patientId) ||
        String(anyItem.inpatientId || '') === String(patientId)
      );
    });
  } catch {
    patient = undefined;
  }
  // 只按当前患者自己的几个键查缓存：患者主档 ID、住院号、住院记录 ID。
  // 不能用“全部患者的 inpatientId”兜底，否则某个患者没有缓存时会拿到
  // 另一个患者的科室/病区，出现病程表头串患者。
  const cacheKeys = [
    patientId,
    patient?.id,
    (patient as any)?.inpatientNo,
    (patient as any)?.inpatientId,
  ];
  let cached: StayCacheRow = {};
  for (const key of cacheKeys) {
    const row = pickStayCache(key ? String(key) : '');
    if (row.department || row.ward || row.bedNo) {
      cached = row;
      break;
    }
  }
  // 住院位置以最近一次住院设置为准：缓存是本次住院写入的，患者主档可能还是旧科室/旧床位。
  const department = cached.department || patient?.department || '';
  const ward = cached.ward || patient?.ward || deriveWardFromDept(department);
  return {
    department,
    ward,
    bedNo: cached.bedNo || patient?.bedNo || '',
    gender: patient?.gender || '',
    age: patient?.age,
    admissionDate: formatCnDate(patient?.admissionDate || cached.admissionDate || ''),
    dischargeDate: formatCnDate(patient?.dischargeDate || cached.dischargeDate || ''),
  };
}

/**
 * 患者主档只存姓名/性别/住院号时（没有 department/ward/bedNo），
 * 从住院记录 his_inpatients 反查科室、病区和床号，并回写缓存与全局患者库。
 * 同意书选择患者后调用，避免出现“性别对了、科室病区床号全空”。
 */
export async function hydratePatientStayInfo(patientId?: string): Promise<PatientStayInfo> {
  const base = getPatientStayInfo(patientId);
  if (!patientId) return base;
  if (base.department && base.ward && base.bedNo) return base;

  try {
    const res = await listInpatients({ page: 1, pageSize: 200 });
    const list: any[] = Array.isArray(res) ? res : ((res as any)?.items || []);
    const row = list.find(
      (item) =>
        String(item.patientId || item.patient_id || '') === String(patientId),
    );
    if (!row) return base;

    const department = String(
      row.currentDeptName || row.current_dept_name || row.admittingDeptName ||
      row.admitting_dept_name || row.department || '',
    ).trim();
    const ward = String(row.ward || row.wardName || row.ward_name || '').trim();
    const bedNo = String(row.bedNo || row.bed_no || '').trim();
    const merged: PatientStayInfo = {
      department: base.department || department,
      ward: base.ward || ward || (department ? deriveWardFromDept(department) : ''),
      bedNo: base.bedNo || bedNo,
      gender: base.gender || String(row.gender || ''),
      age: base.age || row.age,
      admissionDate: base.admissionDate || formatCnDate(String(row.admissionDate || row.createdAt || '')),
      dischargeDate: base.dischargeDate || formatCnDate(String(row.dischargeDate || '')),
    };
    if (merged.department || merged.ward || merged.bedNo) {
      savePatientStayInfo(
        [patientId, row.id, row.inpatientNo, row.inpatient_no, row.patientId, row.patient_id],
        merged,
      );
    }
    return merged;
  } catch {
    return base;
  }
}
