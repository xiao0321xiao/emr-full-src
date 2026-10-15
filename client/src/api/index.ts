import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminListAssessmentsResponse,
  UserRegisterRequest,
  UserRegisterResponse,
  UserLoginRequest,
  UserLoginResponse,
  UserProfileResponse,
  UpdateUserProfileRequest,
  UserAssessmentsResponse,
  PublicSettingsResponse,
  AdminUpdateSettingsRequest,
  AdminSettingsResponse,
  Announcement,
  AdminListAnnouncementsResponse,
  AdminCreateAnnouncementRequest,
  AdminUpdateAnnouncementRequest,
  PublicLatestAnnouncementResponse,
} from '@shared/api.interface';

export async function createAssessment(
  data: CreateAssessmentRequest,
  userToken?: string
): Promise<CreateAssessmentResponse> {
  try {
    const headers: Record<string, string> = {};
    if (userToken) {
      headers['X-App-User-Token'] = userToken;
    }
    const response = await axiosForBackend({
      url: '/api/assessments',
      method: 'POST',
      data,
      headers: Object.keys(headers).length > 0 ? headers : undefined,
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

/* 用户注册登录 */

export async function userRegister(
  data: UserRegisterRequest
): Promise<UserRegisterResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/users/register',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('用户注册失败', error);
    throw error;
  }
}

export async function userLogin(
  data: UserLoginRequest
): Promise<UserLoginResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/users/login',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('用户登录失败', error);
    throw error;
  }
}

export async function getUserProfile(): Promise<UserProfileResponse> {
  try {
    const token = localStorage.getItem('user_token');
    const response = await axiosForBackend({
      url: '/api/users/me',
      method: 'GET',
      headers: token ? { 'X-App-User-Token': token } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取用户信息失败', error);
    throw error;
  }
}

export async function updateUserProfile(
  data: UpdateUserProfileRequest
): Promise<UserProfileResponse> {
  try {
    const token = localStorage.getItem('user_token');
    const response = await axiosForBackend({
      url: '/api/users/profile',
      method: 'PUT',
      data,
      headers: token ? { 'X-App-User-Token': token } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新用户资料失败', error);
    throw error;
  }
}

export async function getUserAssessments(
  page: number,
  pageSize: number
): Promise<UserAssessmentsResponse> {
  try {
    const token = localStorage.getItem('user_token');
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await axiosForBackend({
      url: `/api/users/assessments?${params.toString()}`,
       method: 'GET',
       headers: token ? { 'X-App-User-Token': token } : undefined,
     });
     return response.data;
   } catch (error) {
     logger.error('获取用户测评记录失败', error);
     throw error;
   }
 }

 /* 全局设置 */

export async function getPublicSettings(): Promise<PublicSettingsResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/app-settings/public',
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取公开设置失败', error);
    throw error;
  }
}

export async function adminGetSettings(): Promise<PublicSettingsResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/settings',
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取管理员设置失败', error);
    throw error;
  }
}

export async function adminUpdateSettings(
  data: AdminUpdateSettingsRequest
): Promise<AdminSettingsResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/settings',
      method: 'PUT',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新管理员设置失败', error);
    throw error;
  }
}

/* 公告管理 */

export async function getLatestAnnouncement(): Promise<PublicLatestAnnouncementResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/app-settings/latest-announcement',
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取最新公告失败', error);
    throw error;
  }
}

export async function adminListAnnouncements(
  page: number,
  pageSize: number
): Promise<AdminListAnnouncementsResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/announcements?${params.toString()}`,
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取公告列表失败', error);
    throw error;
  }
}

export async function adminCreateAnnouncement(
  data: AdminCreateAnnouncementRequest
): Promise<Announcement> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/announcements',
      method: 'POST',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('创建公告失败', error);
    throw error;
  }
}

export async function adminUpdateAnnouncement(
  id: string,
  data: AdminUpdateAnnouncementRequest
): Promise<Announcement> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/announcements/${id}`,
      method: 'PUT',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新公告失败', error);
    throw error;
  }
}

export async function adminDeleteAnnouncement(id: string): Promise<void> {
  try {
    const token = localStorage.getItem('admin_token');
    await axiosForBackend({
      url: `/api/admin/announcements/${id}`,
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  } catch (error) {
    logger.error('删除公告失败', error);
    throw error;
  }
}

export async function adminGetDashboard(): Promise<import('@shared/api.interface').AdminDashboardResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/dashboard',
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取看板数据失败', error);
    throw error;
  }
}

export * as admin from './admin';
