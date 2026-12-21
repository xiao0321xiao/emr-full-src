import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  SyncPatientRequest,
  SyncPatientResponse,
} from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';

export async function createClinicRecord(
  data: CreateClinicRecordRequest,
): Promise<{ id: string; recordNo?: string; outpatientNo?: string }> {
  const token = localStorage.getItem('his_token') || localStorage.getItem('admin_token') || '';
  const res = await axiosForBackend.post('/api/clinic/records', data, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return res.data;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * `/api/clinic/records/mine` 与详情接口返回数据库列名（snake_case），
 * 页面统一按 camelCase 读取；这里补一层兼容映射，避免旧记录姓名、
 * 病历号、就诊日期、主诉等字段在「我的门诊病历」里显示为空。
 */
const SNAKE_TO_CAMEL: Array<[string, string]> = [
  ['recordNo', 'record_no'],
  ['patientName', 'patient_name'],
  ['visitDate', 'visit_date'],
  ['visitMethod', 'visit_method'],
  ['chiefComplaint', 'chief_complaint'],
  ['presentIllness', 'present_illness'],
  ['pastHistory', 'past_history'],
  ['personalHistory', 'personal_history'],
  ['familyHistory', 'family_history'],
  ['physicalExam', 'physical_exam'],
  ['auxiliaryExam', 'auxiliary_exam'],
  ['auxiliaryExamSpecialtyExams', 'auxiliary_exam_specialty_exams'],
  ['nonDrugTreatment', 'non_drug_treatment'],
  ['healthEducation', 'health_education'],
  ['doctorName', 'doctor_name'],
  ['signatureHidden', 'signature_hidden'],
  ['preliminaryImpressions', 'preliminary_impressions'],
  ['qcStatus', 'qc_status'],
  ['qcComment', 'qc_comment'],
  ['patientId', 'patient_id'],
  ['patientKey', 'patient_key'],
  ['outpatientNo', 'outpatient_no'],
  ['createdAt', 'created_at'],
  ['updatedAt', 'updated_at'],
];

function normalizeClinicRecord<T>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const source = raw as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };
  for (const [camel, snake] of SNAKE_TO_CAMEL) {
    const current = out[camel];
    const fallback = source[snake];
    if (
      (current === undefined || current === null || current === '') &&
      fallback !== undefined &&
      fallback !== null
    ) {
      out[camel] = fallback;
    }
  }
  if (out.createdAt === undefined || out.createdAt === null) {
    out.createdAt = source.__created_at ?? source._created_at;
  }
  if (out.updatedAt === undefined || out.updatedAt === null) {
    out.updatedAt = source._updated_at;
  }
  return out as T;
}

export async function getClinicRecord(id: string): Promise<ClinicRecord | null> {
  // 非 uuid 格式的 id（如本地临时 id）不打后端，直接返回 null
  if (!UUID_REGEX.test(id)) {
    return null;
  }
  const res = await axiosForBackend.get(`/api/clinic/records/${id}`);
  return normalizeClinicRecord(res.data);
}

/**
 * 患者端（未登录）取「已转患者作答」的量表 key。
 * 详情接口需要登录、患者扫码时拿不到，这里走只吐 key 的公开接口。
 */
export async function getSelfScaleKeys(id: string): Promise<string[]> {
  if (!UUID_REGEX.test(id)) return [];
  try {
    const res = await axiosForBackend.get(`/api/clinic/records/${id}/self-scales`);
    const keys = (res.data as { keys?: unknown })?.keys;
    return Array.isArray(keys) ? keys.map((k) => String(k)).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export async function listMyClinicRecords(params: {
  page: number;
  pageSize: number;
  patientName?: string;
  department?: string;
}): Promise<ClinicRecordListResponse> {
  const res = await axiosForBackend.get('/api/clinic/records/mine', { params });
  const data = res.data as ClinicRecordListResponse;
  if (data && Array.isArray(data.items)) {
    return {
      ...data,
      items: data.items.map((item) => normalizeClinicRecord(item)),
    };
  }
  return data;
}

export async function updateClinicRecord(
  id: string,
  data: UpdateClinicRecordRequest,
): Promise<void> {
  await axiosForBackend.patch(`/api/clinic/records/${id}`, data);
}

export async function deleteClinicRecord(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/clinic/records/${id}`);
}

export async function batchDeleteClinicRecords(
  ids: string[],
): Promise<BatchDeleteClinicRecordsResponse> {
  const res = await axiosForBackend.post('/api/clinic/records/batch-delete', {
    ids,
  } as BatchDeleteClinicRecordsRequest);
  return res.data;
}

function getAdminToken(): string {
  return localStorage.getItem('admin_token') || localStorage.getItem('his_token') || '';
}

export async function adminCreateClinicRecord(
  data: CreateClinicRecordRequest,
): Promise<{ id: string }> {
  const token = getAdminToken();
  const res = await axiosForBackend.post('/api/admin/clinic/records', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function adminListClinicRecords(params: {  page: number;
  pageSize: number;
  patientName?: string;
  department?: string;
}): Promise<ClinicRecordListResponse> {
  const token = getAdminToken();
  const res = await axiosForBackend.get('/api/admin/clinic/records', {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function adminGetClinicRecord(id: string): Promise<ClinicRecord> {
  const token = getAdminToken();
  const res = await axiosForBackend.get(`/api/admin/clinic/records/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function adminUpdateClinicRecord(
  id: string,
  data: UpdateClinicRecordRequest,
): Promise<void> {
  const token = getAdminToken();
  await axiosForBackend.patch(`/api/admin/clinic/records/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminDeleteClinicRecord(id: string): Promise<void> {
  const token = getAdminToken();
  await axiosForBackend.delete(`/api/admin/clinic/records/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminBatchDeleteClinicRecords(
  ids: string[],
): Promise<BatchDeleteClinicRecordsResponse> {
  const token = getAdminToken();
  const res = await axiosForBackend.post(
    '/api/admin/clinic/records/batch-delete',
    { ids } as BatchDeleteClinicRecordsRequest,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
}

// ========== 住院证 ==========

export async function listHospitalCertificatesByClinic(
  clinicRecordId: string,
): Promise<import('@shared/api.interface').HospitalCertificateListResponse> {
  const res = await axiosForBackend.get('/api/his/hospital-certificates', {
    params: { clinicRecordId, page: 1, pageSize: 200 },
  });
  return res.data;
}

export async function createHospitalCertificate(
  data: import('@shared/api.interface').CreateHospitalCertificateRequest,
): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.post('/api/his/hospital-certificates', data);
  return res.data;
}

export async function getHospitalCertificate(
  id: string,
): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.get(`/api/his/hospital-certificates/${id}`);
  return res.data;
}

// ========== 患者搜索 ==========

interface ClinicPatientSearchItem {
  id: string;
  patientNo?: string;
  outpatientNo?: string;
  inpatientNo?: string;
  name: string;
  gender?: string;
  age?: string | number;
  phone?: string;
  department?: string;
  bedNo?: string;
  patientType?: string;
  diagnosis?: string;
}

interface ClinicPatientSearchResponse {
  items: ClinicPatientSearchItem[];
  total: number;
}

export async function searchPatients(params: {
  keyword: string;
  page?: number;
  pageSize?: number;
}): Promise<Patient[]> {
  const res = await axiosForBackend.get<ClinicPatientSearchResponse>(
    '/api/clinic/patients/search',
    { params },
  );
  return (res.data.items || []).map(
    (item: ClinicPatientSearchItem): Patient => ({
      id: item.id,
      patientNo: item.patientNo || item.id,
      outpatientNo: item.outpatientNo,
      inpatientNo: item.inpatientNo,
      name: item.name,
      gender: item.gender || '男',
      age: item.age ?? 0,
      phone: item.phone || '',
      idCard: '',
      address: '',
      department: item.department || '',
      bedNo: item.bedNo || '',
      patientType: item.patientType || '门诊',
      diagnosis: item.diagnosis || '',
    }),
  );
}

// ========== 患者同步（门诊 → EMR）==========

export async function syncPatient(data: SyncPatientRequest): Promise<SyncPatientResponse> {
  const res = await axiosForBackend.post('/api/clinic/patients/sync', data);
  return res.data;
}