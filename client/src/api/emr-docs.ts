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
  params: { patientId?: string; docId?: number } = {}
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
    // 云端返回 { items, total }；本地/平板内置服务直接返回数组，这里统一成同一结构，
    // 否则历史弹窗读 res.items 永远是空数组（表现为“保存成功但历史记录为空”）。
    if (Array.isArray(response.data)) {
      return { items: response.data, total: response.data.length };
    }
    return response.data;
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
