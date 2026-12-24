import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CustomDiagnosis,
  ListCustomDiagnosesResponse,
  CreateCustomDiagnosisRequest,
  UpdateCustomDiagnosisRequest,
} from '@shared/api.interface';

const BASE = '/api/clinic/custom-diagnoses';

export async function listCustomDiagnoses(department?: string): Promise<CustomDiagnosis[]> {
  const params: Record<string, string> = {};
  if (department) params.department = department;
  const res = await axiosForBackend.get<ListCustomDiagnosesResponse | CustomDiagnosis[]>('/api/clinic/custom-diagnoses', { params });
  const raw = res.data;
  return Array.isArray(raw) ? raw : raw.items;
}

/** 当前登录医生的姓名（HIS 登录态存在 sessionStorage，旧版存在 localStorage） */
function currentOperatorName(): string | undefined {
  const read = (raw: string | null): string | undefined => {
    if (!raw) return undefined;
    try {
      const u = JSON.parse(raw) as { realName?: string; username?: string; name?: string };
      const nm = String(u.realName || u.name || u.username || '').trim();
      return nm || undefined;
    } catch {
      return undefined;
    }
  };
  try {
    const fromSession = read(sessionStorage.getItem('his_user'));
    if (fromSession) return fromSession;
  } catch {
    /* 忽略 */
  }
  try {
    return read(localStorage.getItem('his_user'));
  } catch {
    return undefined;
  }
}

export async function createCustomDiagnosis(data: CreateCustomDiagnosisRequest): Promise<CustomDiagnosis> {
  const payload: CreateCustomDiagnosisRequest = {
    ...data,
    createdByName: data.createdByName || currentOperatorName(),
  };
  const res = await axiosForBackend.post<CustomDiagnosis>(BASE, payload);
  return res.data;
}

export async function updateCustomDiagnosis(
  id: string,
  data: UpdateCustomDiagnosisRequest,
): Promise<CustomDiagnosis> {
  const res = await axiosForBackend.patch<CustomDiagnosis>(`${BASE}/${id}`, data);
  return res.data;
}

export async function deleteCustomDiagnosis(id: string): Promise<void> {
  await axiosForBackend.delete(`${BASE}/${id}`);
}
