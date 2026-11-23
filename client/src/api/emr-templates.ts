import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

export async function listEmrTemplates(): Promise<{ items: Record<string, unknown>[]; total: number }> {
  const res = await axiosForBackend.get('/api/emr-templates');
  return res.data;
}

export async function createEmrTemplate(data: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await axiosForBackend.post('/api/emr-templates', data);
  return res.data;
}

export async function updateEmrTemplate(id: string, patch: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await axiosForBackend.patch(`/api/emr-templates/${id}`, patch);
  return res.data;
}

export async function deleteEmrTemplate(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/emr-templates/${id}`);
  return res.data;
}
