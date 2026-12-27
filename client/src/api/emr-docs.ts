import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  DocRecord,
  ListDocRecordsResponse,
  CreateDocRecordRequest,
  CreateDocRecordResponse,
  UpdateDocRecordRequest,
} from '@shared/api.interface';

export async function listDocRecords(
  params: { patientId?: string; docId?: number | string } = {}
): Promise<ListDocRecordsResponse> {
  try {
    const searchParams = new URLSearchParams();
    if (params.patientId) searchParams.append('patientId', params.patientId);
    if (params.docId !== undefined) searchParams.append('docId', String(params.docId));
    const qs = searchParams.toString();
    const response = await axiosForBackend({
      url: `/api/emr-docs${qs ? `?${qs}` : ''}`,
      method: 'GET',
    });
    const data = response.data;
    /* 后端实际返回的是数组（曾按 {items,total} 读取，导致右侧“该患者历史文书”永远空列表） */
    if (Array.isArray(data)) {
      return { items: data, total: data.length } as ListDocRecordsResponse;
    }
    return data;
  } catch (error) {
    logger.error('获取文书记录列表失败', error);
    throw error;
  }
}

export async function getDocRecord(id: string): Promise<DocRecord> {
  try {
    const response = await axiosForBackend({
      url: `/api/emr-docs/${id}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取文书记录详情失败', error);
    throw error;
  }
}

export async function createDocRecord(
  data: CreateDocRecordRequest
): Promise<CreateDocRecordResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/emr-docs',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('创建文书记录失败', error);
    throw error;
  }
}

export async function updateDocRecord(
  id: string,
  data: UpdateDocRecordRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/emr-docs/${id}`,
      method: 'PATCH',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('更新文书记录失败', error);
    throw error;
  }
}

export async function deleteDocRecord(id: string): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/emr-docs/${id}`,
      method: 'DELETE',
    });
    return response.data;
  } catch (error) {
    logger.error('删除文书记录失败', error);
    throw error;
  }
}
