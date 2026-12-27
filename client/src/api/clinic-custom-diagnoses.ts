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

export async function createCustomDiagnosis(data: CreateCustomDiagnosisRequest): Promise<CustomDiagnosis> {
  const res = await axiosForBackend.post<CustomDiagnosis>(BASE, data);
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
