import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
  ClinicAssessmentResult,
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
  ForgotPasswordSendCodeRequest,
  ForgotPasswordSendCodeResponse,
  ForgotPasswordVerifyRequest,
  ForgotPasswordVerifyResponse,
  ForgotPasswordResetRequest,
  ForgotPasswordResetResponse,
  AdminUserAccountListResponse,
  CreateAdminUserRequest,
  UpdateAdminPasswordRequest,
  UpdateAdminStatusRequest,
  BusinessUserAccountListResponse,
  CreateBusinessUserRequest,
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

export async function getAssessmentsByClinicRecordId(
  clinicRecordId: string
): Promise<ClinicAssessmentResult[]> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/by-clinic-record/${clinicRecordId}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取病历测评结果失败', error);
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

export async function sendForgotPasswordCode(
  data: ForgotPasswordSendCodeRequest
): Promise<ForgotPasswordSendCodeResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/users/forgot-password/send-code',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('发送重置密码验证码失败', error);
    throw error;
  }
}

export async function verifyForgotPasswordCode(
  data: ForgotPasswordVerifyRequest
): Promise<ForgotPasswordVerifyResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/users/forgot-password/verify-code',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('校验重置密码验证码失败', error);
    throw error;
  }
}

export async function resetPassword(
  data: ForgotPasswordResetRequest
): Promise<ForgotPasswordResetResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/users/forgot-password/reset',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('重置密码失败', error);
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
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (status === 401) {
      // token 过期或未登录，属预期内场景，不打 error
      logger.debug('获取用户信息失败（未授权）', error);
    } else {
      logger.error('获取用户信息失败', error);
    }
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
    // 站点设置为公共可选接口，失败时有降级逻辑（默认开放），不打 error
    logger.debug('获取公开设置失败', error);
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

/* 管理员账号管理 */

export async function adminListAdminUsers(
  page: number,
  pageSize: number
): Promise<AdminUserAccountListResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/admin-users?${params.toString()}`,
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取管理员账号列表失败', error);
    throw error;
  }
}

export async function adminCreateAdminUser(
  data: CreateAdminUserRequest
): Promise<{ id: string }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/admin-users',
      method: 'POST',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('创建管理员账号失败', error);
    throw error;
  }
}

export async function adminUpdateAdminPassword(
  id: string,
  data: UpdateAdminPasswordRequest
): Promise<{ success: boolean }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/admin-users/${id}/password`,
      method: 'PATCH',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('修改管理员密码失败', error);
    throw error;
  }
}

export async function adminUpdateAdminStatus(
  id: string,
  data: UpdateAdminStatusRequest
): Promise<{ success: boolean }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/admin-users/${id}/status`,
      method: 'PATCH',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新管理员状态失败', error);
    throw error;
  }
}

export async function adminListBusinessUsers(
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
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/business-users?${params.toString()}`,
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取业务账号列表失败', error);
    throw error;
  }
}

export async function adminCreateBusinessUser(
  data: CreateBusinessUserRequest
): Promise<{ id: string }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/admin/business-users',
      method: 'POST',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('创建业务账号失败', error);
    throw error;
  }
}

export async function adminUpdateBusinessUserPassword(
  id: string,
  data: UpdateAdminPasswordRequest
): Promise<{ success: boolean }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/business-users/${id}/password`,
      method: 'PATCH',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('修改业务账号密码失败', error);
    throw error;
  }
}

export async function adminUpdateBusinessUserStatus(
  id: string,
  data: UpdateAdminStatusRequest
): Promise<{ success: boolean }> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: `/api/admin/business-users/${id}/status`,
      method: 'PATCH',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新业务账号状态失败', error);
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
    // 公告为可选展示功能，接口异常时页面降级为不显示，不打 error
    logger.debug('获取最新公告失败', error);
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

/* 测评任务管理 */

export async function listTasks(
  params: { page?: number; pageSize?: number },
  adminToken: string
): Promise<import('@shared/api.interface').AssessmentTaskListResponse> {
  try {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const response = await axiosForBackend({
      url: `/api/admin/tasks?${query.toString()}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评任务列表失败', error);
    throw error;
  }
}

export async function createTask(
  data: import('@shared/api.interface').CreateAssessmentTaskRequest,
  adminToken: string
): Promise<import('@shared/api.interface').AssessmentTask> {
  try {
    const response = await axiosForBackend({
      url: '/api/admin/tasks',
      method: 'POST',
      data,
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('创建测评任务失败', error);
    throw error;
  }
}

export async function getTask(
  id: string,
  adminToken: string
): Promise<import('@shared/api.interface').AssessmentTask> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${id}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评任务详情失败', error);
    throw error;
  }
}

export async function updateTask(
  id: string,
  data: import('@shared/api.interface').UpdateAssessmentTaskRequest,
  adminToken: string
): Promise<import('@shared/api.interface').AssessmentTask> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${id}`,
      method: 'PUT',
      data,
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('更新测评任务失败', error);
    throw error;
  }
}

export async function deleteTask(id: string, adminToken: string): Promise<void> {
  try {
    await axiosForBackend({
      url: `/api/admin/tasks/${id}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  } catch (error) {
    logger.error('删除测评任务失败', error);
    throw error;
  }
}

export async function listTaskRecords(
  id: string,
  params: { page?: number; pageSize?: number },
  adminToken: string
): Promise<{
  items: import('@shared/api.interface').TaskResultItem[];
  total: number;
  page: number;
  pageSize: number;
}> {
  try {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${id}/records?${query.toString()}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('获取任务测评记录失败', error);
    throw error;
  }
}

export async function listTaskParticipants(
  id: string,
  params: { page?: number; pageSize?: number },
  adminToken: string
): Promise<import('@shared/api.interface').TaskParticipantListResponse> {
  try {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${id}/participants?${query.toString()}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('获取任务参与者列表失败', error);
    throw error;
  }
}

export async function getTaskParticipantAssessments(
  taskId: string,
  participantKey: string,
  adminToken: string
): Promise<import('@shared/api.interface').TaskParticipantAssessmentsResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${taskId}/records/${encodeURIComponent(participantKey)}/assessments`,
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('获取任务参与者测评记录失败', error);
    throw error;
  }
}

export async function deleteTaskParticipant(
  taskId: string,
  participantKey: string,
  adminToken: string
): Promise<{ success: boolean; deletedCount: number }> {
  try {
    const response = await axiosForBackend({
      url: `/api/admin/tasks/${taskId}/participants/${encodeURIComponent(participantKey)}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return response.data;
  } catch (error) {
    logger.error('删除任务参与者失败', error);
    throw error;
  }
}

export async function getPublicTask(
  taskId: string,
  userToken?: string,
): Promise<import('@shared/api.interface').AssessmentTask> {
  try {
    const headers: Record<string, string> = {};
    if (userToken) {
      headers['X-App-User-Token'] = userToken;
    }
    const response = await axiosForBackend({
      url: `/api/tasks/${taskId}`,
      method: 'GET',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取任务详情失败', error);
    throw error;
  }
}

export async function submitTaskAssessment(
  taskId: string,
  data: import('@shared/api.interface').TaskSubmitAssessmentRequest,
  userToken?: string,
): Promise<{ assessmentId: string }> {
  try {
    const headers: Record<string, string> = {};
    if (userToken) {
      headers['X-App-User-Token'] = userToken;
    }
    const response = await axiosForBackend({
      url: `/api/tasks/${taskId}/submit`,
      method: 'POST',
      data,
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('提交任务测评失败', error);
    throw error;
  }
}

export * as admin from './admin';
export * as his from './his';
export * as emrDocs from './emr-docs';
export * as email from './email';
export * as patient from './patient';

// ========== 测评码 ==========

export async function verifyAssessmentCode(
  code: string,
): Promise<import('@shared/api.interface').VerifyAssessmentCodeResponse> {
  const response = await axiosForBackend({
    url: '/api/assessment-codes/verify',
    method: 'POST',
    data: { code },
  });
  return response.data;
}

export async function useAssessmentCode(
  code: string,
  assessmentId: string,
  patientKey?: string,
  patientName?: string,
): Promise<{ success: boolean }> {
  const response = await axiosForBackend({
    url: '/api/assessment-codes/use',
    method: 'POST',
    data: { code, assessmentId, patientKey, patientName },
  });
  return response.data;
}

export async function getAssessmentCodeDetail(id: string): Promise<import('@shared/api.interface').AssessmentCodeRecord> {
  const response = await axiosForBackend({
    url: `/api/assessment-codes/${id}`,
    method: 'GET',
  });
  return response.data;
}

export async function listAssessmentCodes(
  params: import('@shared/api.interface').AssessmentCodeListParams,
): Promise<import('@shared/api.interface').AssessmentCodeListResponse> {
  const response = await axiosForBackend({
    url: '/api/assessment-codes',
    method: 'GET',
    params,
  });
  return response.data;
}

export async function createSingleAssessmentCode(
  data: import('@shared/api.interface').CreateSingleCodeRequest,
): Promise<import('@shared/api.interface').AssessmentCodeRecord> {
  const response = await axiosForBackend({
    url: '/api/assessment-codes/single',
    method: 'POST',
    data,
  });
  return response.data;
}

export async function createBatchAssessmentCode(
  data: import('@shared/api.interface').CreateBatchCodeRequest,
): Promise<{ batchId: string; count: number; codes: import('@shared/api.interface').AssessmentCodeRecord[] }> {
  const response = await axiosForBackend({
    url: '/api/assessment-codes/batch',
    method: 'POST',
    data,
  });
  return response.data;
}

export async function voidAssessmentCode(id: string): Promise<import('@shared/api.interface').AssessmentCodeRecord> {
  const response = await axiosForBackend({
    url: `/api/assessment-codes/${id}/void`,
    method: 'PATCH',
  });
  return response.data;
}

export async function renewAssessmentCode(
  id: string,
  expiresAt: string,
): Promise<import('@shared/api.interface').AssessmentCodeRecord> {
  const response = await axiosForBackend({
    url: `/api/assessment-codes/${id}/renew`,
    method: 'PATCH',
    data: { id, expiresAt },
  });
  return response.data;
}
