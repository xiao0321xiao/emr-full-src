import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  DocRecord,
  ListDocRecordsResponse,
  CreateDocRecordRequest,
  CreateDocRecordResponse,
  UpdateDocRecordRequest,
  EmrQcListParams,
  EmrQcListResponse,
  EmrQcApproveRequest,
  EmrQcRejectRequest,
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

export async function listQcRecords(
  params: EmrQcListParams
): Promise<EmrQcListResponse> {
  try {
    const searchParams = new URLSearchParams();
    searchParams.append('page', String(params.page));
    searchParams.append('pageSize', String(params.pageSize));
    if (params.status) searchParams.append('status', params.status);
    if (params.keyword) searchParams.append('keyword', params.keyword);
    if (params.doctorName) searchParams.append('doctorName', params.doctorName);
    const response = await axiosForBackend({
      url: `/api/emr-docs/qc/records?${searchParams.toString()}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取质控病历列表失败', error);
    throw error;
  }
}

export async function approveQcRecord(
  id: string,
  data: EmrQcApproveRequest = {}
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/emr-docs/qc/records/${id}/approve`,
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error(`质控通过失败 id=${id}`, error);
    throw error;
  }
}

export async function rejectQcRecord(
  id: string,
  data: EmrQcRejectRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/emr-docs/qc/records/${id}/reject`,
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error(`质控退回失败 id=${id}`, error);
    throw error;
  }
}
