import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  PatientSearchItem,
  PatientSearchResponse,
} from '@shared/api.interface';

export async function createClinicRecord(
  data: CreateClinicRecordRequest,
): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/clinic/records', data);
  return res.data;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getClinicRecord(id: string): Promise<ClinicRecord | null> {
  // 非 uuid 格式的 id（如本地临时 id）不打后端，直接返回 null
  if (!UUID_REGEX.test(id)) {
    return null;
  }
  const res = await axiosForBackend.get(`/api/clinic/records/${id}`);
  return res.data;
}

export async function listMyClinicRecords(params: {
  page: number;
  pageSize: number;
  patientName?: string;
  patientKey?: string;
  department?: string;
}): Promise<ClinicRecordListResponse> {
  const res = await axiosForBackend.get('/api/clinic/records/mine', { params });
  return res.data;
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

export async function adminListClinicRecords(params: {
  page: number;
  pageSize: number;
  patientName?: string;
  patientKey?: string;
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
    params: { clinicRecordId, page: 1, pageSize: 50 },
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

export async function searchPatients(params: {
  keyword: string;
  page?: number;
  pageSize?: number;
  patientType?: string;
}): Promise<PatientSearchItem[]> {
  const query = new URLSearchParams({
    keyword: params.keyword,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 20),
  });
  if (params.patientType) query.set('patientType', params.patientType);
  const res = await axiosForBackend.get<PatientSearchResponse>(`/api/his/patients/search?${query.toString()}`);
  return res.data.items;
}