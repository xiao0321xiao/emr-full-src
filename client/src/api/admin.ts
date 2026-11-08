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
  AdminUserAccountListResponse,
  CreateAdminUserRequest,
  UpdateAdminPasswordRequest,
  UpdateAdminStatusRequest,
  BusinessUserAccountListResponse,
  CreateBusinessUserRequest,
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

export async function listAdminUsers(
  page: number,
  pageSize: number
): Promise<AdminUserAccountListResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await axiosForBackend({
      url: `/api/admin/admin-users?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取管理员账号列表失败', error);
    throw error;
  }
}

export async function createAdminUser(
  data: CreateAdminUserRequest
): Promise<{ id: string }> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/admin-users',
      method: 'POST',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('创建管理员账号失败', error);
    throw error;
  }
}

export async function updateAdminPassword(
  id: string,
  data: UpdateAdminPasswordRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/admin-users/${id}/password`,
      method: 'PATCH',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('修改管理员密码失败', error);
    throw error;
  }
}

export async function updateAdminStatus(
  id: string,
  data: UpdateAdminStatusRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/admin-users/${id}/status`,
      method: 'PATCH',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('更新管理员状态失败', error);
    throw error;
  }
}

export async function listBusinessUsers(
  page: number,
  pageSize: number,
  role?: string
): Promise<BusinessUserAccountListResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (role) params.append('role', role);
    const response = await axiosForBackend({
      url: `/api/admin/business-users?${params.toString()}`,
      method: 'GET',
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取业务账号列表失败', error);
    throw error;
  }
}

export async function createBusinessUser(
  data: CreateBusinessUserRequest
): Promise<{ id: string }> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/business-users',
      method: 'POST',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('创建业务账号失败', error);
    throw error;
  }
}

export async function updateBusinessUserPassword(
  id: string,
  data: UpdateAdminPasswordRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/business-users/${id}/password`,
      method: 'PATCH',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('修改业务账号密码失败', error);
    throw error;
  }
}

export async function updateBusinessUserStatus(
  id: string,
  data: UpdateAdminStatusRequest
): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/business-users/${id}/status`,
      method: 'PATCH',
      data,
      headers: getAdminHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('更新业务账号状态失败', error);
    throw error;
  }
}
