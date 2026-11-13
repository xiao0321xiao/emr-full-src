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
  return res.data;
}

export async function getClinicRecord(id: string): Promise<ClinicRecord> {
  const res = await axiosForBackend.get(`/api/his/clinic-records/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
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
  return res.data;
}

export async function approveClinicRecordQc(
  id: string,
  comment?: string,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.post(`/api/his/qc/clinic-records/${id}/approve`,
    { comment },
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
