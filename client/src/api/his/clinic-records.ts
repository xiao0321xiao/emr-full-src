import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  ClinicRecord,
  ClinicRecordListResponse,
  UpdateClinicRecordRequest,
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
