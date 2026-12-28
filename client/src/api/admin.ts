import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  AdminListAssessmentsResponse,
  AdminListUsersResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminUpdateSettingsRequest,
  GetAssessmentResponse,
  PublicSettingsResponse,
  AdminCreateAssessmentCodeRequest,
  AdminCreateAssessmentCodeResponse,
  AdminListAssessmentCodesResponse,
  GetPatientAssessedScalesResponse,
} from '@shared/api.interface';

function getAdminHeaders(): Record<string, string> | undefined {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

export async function login(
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

/** 校验当前管理员会话是否仍然有效（令牌过期/被清空时接口返回 401） */
export async function getMe(): Promise<{ username: string }> {
  const response = await axiosForBackend({
    url: '/api/admin/me',
    method: 'GET',
    headers: getAdminHeaders(),
  });
  return response.data;
}

export async function listAssessments(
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
    const response = await axiosForBackend({
      url: `/api/admin/assessments?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评记录列表失败', error);
    throw error;
  }
}

export async function listUsers(
  page: number,
  pageSize: number
): Promise<AdminListUsersResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await axiosForBackend({
      url: `/api/admin/users?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取管理员用户列表失败', error);
    throw error;
  }
}

export async function listUserAssessments(
  userId: string,
  page: number,
  pageSize: number
): Promise<AdminListAssessmentsResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await axiosForBackend({
      url: `/api/admin/users/${userId}/assessments?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取用户测评记录失败', error);
    throw error;
  }
}

export async function deleteAssessment(id: string): Promise<void> {
  try {
    await axiosForBackend({
      url: `/api/admin/assessments/${id}`,
      method: 'DELETE',
      headers: getAdminHeaders(),
    });
  } catch (error) {
    logger.error('删除测评记录失败', error);
    throw error;
  }
}

export async function getAssessment(
  id: string
): Promise<GetAssessmentResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/assessments/${id}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评详情失败', error);
    throw error;
  }
}

export async function getSettings(): Promise<PublicSettingsResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/settings',
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取管理员设置失败', error);
    throw error;
  }
}

export async function updateSettings(
  data: AdminUpdateSettingsRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/settings',
      method: 'PUT',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('更新管理员设置失败', error);
    throw error;
  }
}

// ===== Assessment Codes =====

export async function createAssessmentCode(
  data: AdminCreateAssessmentCodeRequest
): Promise<AdminCreateAssessmentCodeResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/assessment-codes',
      method: 'POST',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('创建测评码失败', error);
    throw error;
  }
}

export async function listAssessmentCodes(
  page: number,
  pageSize: number,
  scaleKey?: string,
  status?: string
): Promise<AdminListAssessmentCodesResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (scaleKey) params.append('scaleKey', scaleKey);
    if (status) params.append('status', status);
    const response = await axiosForBackend({
      url: `/api/admin/assessment-codes?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评码列表失败', error);
    throw error;
  }
}

export async function deleteAssessmentCode(id: string): Promise<void> {
  try {
    await axiosForBackend({
      url: `/api/admin/assessment-codes/${id}`,
      method: 'DELETE',
      headers: getAdminHeaders(),
    });
  } catch (error) {
    logger.error('删除测评码失败', error);
    throw error;
  }
}

export async function getPatientAssessedScales(
  patientKey: string
): Promise<GetPatientAssessedScalesResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/patient-assessed-scales?patientKey=${encodeURIComponent(patientKey)}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取患者已测量表列表失败', error);
    throw error;
  }
}
