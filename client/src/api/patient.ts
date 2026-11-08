import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  PatientMaster,
  PatientMatchRequest,
  PatientMatchResponse,
  PatientCreateRequest,
  PatientHistoryResponse,
  PatientReassignRequest,
  PatientReassignLog,
  MrNoGenerateResponse,
  ProgressNoteDetail,
} from '@shared/api.interface';

export async function matchPatient(
  params: PatientMatchRequest
): Promise<PatientMatchResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/patients/match',
      method: 'POST',
      data: params,
    });
    return response.data;
  } catch (error) {
    logger.error('匹配患者失败', error);
    throw error;
  }
}

export async function createPatient(
  data: PatientCreateRequest
): Promise<PatientMaster> {
  try {
    const response = await axiosForBackend({
      url: '/api/patients',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('创建患者失败', error);
    throw error;
  }
}

export async function getPatient(patientKey: string): Promise<PatientMaster> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients/${patientKey}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error(`获取患者失败 key=${patientKey}`, error);
    throw error;
  }
}

export async function listPatients(params: { limit?: number; offset?: number } = {}): Promise<PatientMaster[]> {
  try {
    const searchParams = new URLSearchParams();
    if (params.limit !== undefined) searchParams.set('limit', String(params.limit));
    if (params.offset !== undefined) searchParams.set('offset', String(params.offset));
    const qs = searchParams.toString();
    const response = await axiosForBackend({
      url: `/api/patients/list${qs ? `?${qs}` : ''}`,
      method: 'GET',
    });
    return response.data.items || response.data || [];
  } catch (error) {
    logger.error('获取患者列表失败', error);
    throw error;
  }
}

export async function searchPatients(keyword: string): Promise<PatientMaster[]> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients?keyword=${encodeURIComponent(keyword)}`,
      method: 'GET',
    });
    return response.data.items || response.data || [];
  } catch (error) {
    logger.error(`搜索患者失败 keyword=${keyword}`, error);
    throw error;
  }
}

export async function getPatientHistory(
  patientKey: string
): Promise<PatientHistoryResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients/${patientKey}/history`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error(`获取患者历史文书失败 key=${patientKey}`, error);
    throw error;
  }
}

export async function generateMrNo(
  patientKey: string,
  docTypeCode: string
): Promise<MrNoGenerateResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients/${patientKey}/generate-mr-no?docTypeCode=${encodeURIComponent(docTypeCode)}`,
      method: 'POST',
    });
    return response.data;
  } catch (error) {
    logger.error(`生成病历号失败 patientKey=${patientKey} code=${docTypeCode}`, error);
    throw error;
  }
}

export async function reassignPatient(
  data: PatientReassignRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: '/api/patients/reassign',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('改绑患者失败', error);
    throw error;
  }
}

export async function listReassignLogs(
  recordId: string
): Promise<PatientReassignLog[]> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients/${recordId}/reassign-logs`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error(`获取改绑日志失败 recordId=${recordId}`, error);
    throw error;
  }
}

export async function getProgressNoteDetail(
  progressId: string
): Promise<ProgressNoteDetail> {
  try {
    const response = await axiosForBackend({
      url: `/api/patients/progress-note/${progressId}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error(`获取病程记录详情失败 id=${progressId}`, error);
    throw error;
  }
}
