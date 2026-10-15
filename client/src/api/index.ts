import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminListAssessmentsResponse,
} from '@shared/api.interface';

export async function createAssessment(
  data: CreateAssessmentRequest
): Promise<CreateAssessmentResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/assessments',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('创建测评记录失败', error);
    throw error;
  }
}

export async function getAssessment(
  id: string
): Promise<GetAssessmentResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/${id}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评记录失败', error);
    throw error;
  }
}

export async function adminLogin(
  data: AdminLoginRequest
): Promise<AdminLoginResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/login',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('管理员登录失败', error);
    throw error;
  }
}

export async function adminListAssessments(
  page: number,
  pageSize: number,
  scaleKey?: string
): Promise<AdminListAssessmentsResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (scaleKey) params.append('scaleKey', scaleKey);
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/assessments?${params.toString()}`,
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评记录列表失败', error);
    throw error;
  }
}

export async function adminDeleteAssessment(id: string): Promise<void> {
  try {
    const token = localStorage.getItem('admin_token');
    await axiosForBackend({
      url: `/api/admin/assessments/${id}`,
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  } catch (error) {
    logger.error('删除测评记录失败', error);
    throw error;
  }
}

export async function adminGetAssessment(
  id: string
): Promise<GetAssessmentResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/assessments/${id}`,
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评详情失败', error);
    throw error;
  }
}
