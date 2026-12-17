import {
  axiosForBackend,
} from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  ClinicRecord,
  ClinicRecordListResponse,
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  QcStatus,
  DuplicateClinicRecordsResponse,
  MergeDuplicateClinicRecordsRequest,
  MergeDuplicateClinicRecordsResponse,
} from '@shared/api.interface';

function getHisToken(): string {
  return localStorage.getItem('his_token') || '';
}

function getAuthHeaders(): Record<string, string> {
  const token = getHisToken();
  return token ? { 'x-his-token': token } : {};
}

/**
 * 后端部分接口（列表/详情）直接返回数据库列名（snake_case），
 * 前端统一按 camelCase 使用。这里做一层兼容映射，避免老记录
 * 姓名/病历号/就诊日期等字段在页面上显示为空。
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
];

function normalizeClinicRecord<T>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const source = raw as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };
  for (const [camel, snake] of SNAKE_TO_CAMEL) {
    const current = out[camel];
    const fallback = source[snake];
    if ((current === undefined || current === null || current === '') && fallback !== undefined && fallback !== null) {
      out[camel] = fallback;
    }
  }
  if (out.createdAt === undefined || out.createdAt === null) {
    out.createdAt = source.__created_at ?? source._created_at ?? source.created_at;
  }
  if (out.updatedAt === undefined || out.updatedAt === null) {
    out.updatedAt = source._updated_at ?? source.updated_at;
  }
  if (out.age !== undefined && out.age !== null) out.age = String(out.age);
  return out as T;
}

export async function listClinicRecords(params: {
  page: number;
  pageSize: number;
  keyword?: string;
  department?: string;
}): Promise<ClinicRecordListResponse> {
  const res = await axiosForBackend.get('/api/his/clinic-records', {
    params,
    headers: getAuthHeaders(),
  });
  const data = res.data as ClinicRecordListResponse;
  if (data && Array.isArray(data.items)) {
    return { ...data, items: data.items.map((item) => normalizeClinicRecord(item)) };
  }
  return data;
}

export async function getClinicRecord(id: string): Promise<ClinicRecord> {
  const res = await axiosForBackend.get(`/api/his/clinic-records/${id}`, {
    headers: getAuthHeaders(),
  });
  return normalizeClinicRecord(res.data);
}

export async function updateClinicRecord(
  id: string,
  data: UpdateClinicRecordRequest,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.patch(`/api/his/clinic-records/${id}`, data, {
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function createClinicRecord(
  data: CreateClinicRecordRequest,
): Promise<{ id: string; recordNo: string }> {
  const res = await axiosForBackend.post('/api/his/clinic-records', data, {
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function deleteClinicRecord(
  id: string,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/clinic-records/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function batchDeleteClinicRecords(
  ids: string[],
): Promise<BatchDeleteClinicRecordsResponse> {
  const res = await axiosForBackend.delete('/api/his/clinic-records/batch', {
    data: { ids } satisfies BatchDeleteClinicRecordsRequest,
    headers: getAuthHeaders(),
  });
  return res.data;
}

// ========== 重复病历合并相关 API ==========

export async function getDuplicateClinicRecords(): Promise<DuplicateClinicRecordsResponse> {
  const res = await axiosForBackend.get('/api/his/clinic-records/duplicates', {
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function mergeDuplicateClinicRecords(
  params: MergeDuplicateClinicRecordsRequest,
): Promise<MergeDuplicateClinicRecordsResponse> {
  const res = await axiosForBackend.post('/api/his/clinic-records/merge', params, {
    headers: getAuthHeaders(),
  });
  return res.data;
}

// ========== 质控相关 API ==========

export async function listQcClinicRecords(params: {
  page: number;
  pageSize: number;
  status?: QcStatus;
  keyword?: string;
  department?: string;
}): Promise<ClinicRecordListResponse> {
  const res = await axiosForBackend.get('/api/his/qc/clinic-records', {
    params,
    headers: getAuthHeaders(),
  });
  const data = res.data as ClinicRecordListResponse;
  if (data && Array.isArray(data.items)) {
    return { ...data, items: data.items.map((item) => normalizeClinicRecord(item)) };
  }
  return data;
}

export async function listClinicQcScores(): Promise<Record<string, {
  score?: number;
  qcLevel?: string;
  qcOpinion?: string;
  qcDoctor?: string;
  suggestions?: string;
  qcTime?: string;
}>> {
  const res = await axiosForBackend.get('/api/his/qc/clinic-scores', {
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function approveClinicRecordQc(
  id: string,
  comment?: string,
  meta?: { score?: number; qcLevel?: string; qcDoctor?: string; suggestions?: string },
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.post(`/api/his/qc/clinic-records/${id}/approve`,
    { comment, ...(meta || {}) },
    { headers: getAuthHeaders() },
  );
  return res.data;
}

export async function rejectClinicRecordQc(
  id: string,
  comment: string,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.post(`/api/his/qc/clinic-records/${id}/reject`,
    { comment },
    { headers: getAuthHeaders() },
  );
  return res.data;
}

export async function listHospitalCertificates(params: {
  page?: number;
  pageSize?: number;
  clinicRecordId?: string;
}): Promise<import('@shared/api.interface').HospitalCertificateListResponse> {
  const res = await axiosForBackend.get('/api/his/hospital-certificates', {
    params,
    headers: getAuthHeaders(),
  });
  return res.data;
}

export async function getHospitalCertificate(
  id: string,
): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.get(`/api/his/hospital-certificates/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
}
