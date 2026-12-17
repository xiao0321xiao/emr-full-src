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
  ChangePasswordRequest,
  ChangePasswordResponse,
  UserAssessmentsResponse,
  PublicSettingsResponse,
  AdminUpdateSettingsRequest,
  AdminSettingsResponse,
  SearchAssessmentsParams,
  SearchAssessmentsResponse,
  GetCompletedScaleKeysResponse,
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
  GetAssessmentBatchResponse,
  ReliabilityResult,
} from '@shared/api.interface';

function parseMaybeJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const text = value.trim();
  if (!text) return value;
  try { return JSON.parse(text); } catch (_e) { return value; }
}

/** 兼容本地旧库/云端历史数据把 answers、factorScores、reliability 存成 JSON 字符串的情况。 */
function normalizeAssessmentPayload<T>(row: T): T {
  if (!row || typeof row !== 'object') return row;
  const source = row as Record<string, unknown>;
  const answersRaw = parseMaybeJson(source.answers);
  const factorRaw = parseMaybeJson(source.factorScores ?? source.factor_scores);
  const reliabilityRaw = parseMaybeJson(source.reliability);
  const durationRaw = source.durationMs ?? source.duration_ms;
  return {
    ...source,
    answers: Array.isArray(answersRaw)
      ? answersRaw.map((v) => Number(v)).filter((v) => Number.isFinite(v))
      : [],
    factorScores: factorRaw && typeof factorRaw === 'object' && !Array.isArray(factorRaw)
      ? factorRaw
      : {},
    reliability: reliabilityRaw && typeof reliabilityRaw === 'object' && !Array.isArray(reliabilityRaw)
      ? reliabilityRaw
      : null,
    durationMs: Number(durationRaw) || 0,
  } as T;
}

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
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (userToken && (status === 401 || status === 403)) {
      try {
        const retry = await axiosForBackend({
          url: '/api/assessments',
          method: 'POST',
          data,
        });
        return retry.data;
      } catch (retryErr) {
        logger.error('创建测评记录失败（去除 token 重试后仍失败）', retryErr);
        throw retryErr;
      }
    }
    logger.error('创建测评记录失败', error);
    throw error;
  }
}

/** 回写测评记录的测试人/复核人双签名（覆盖合并，不影响其余字段） */
export async function saveAssessmentSignatures(
  id: string,
  patch: { testerName?: string; reviewerName?: string }
): Promise<void> {
  await axiosForBackend({
    url: '/api/assessments',
    method: 'POST',
    data: { id, ...patch },
  });
}

export async function getAssessment(
  id: string
): Promise<GetAssessmentResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/${id}`,
      method: 'GET',
    });
    return normalizeAssessmentPayload(response.data as GetAssessmentResponse);
  } catch (error) {
    logger.error('获取测评记录失败', error);
    throw error;
  }
}

export async function searchAssessments(
  params: SearchAssessmentsParams
): Promise<SearchAssessmentsResponse> {
  try {
    const searchParams = new URLSearchParams();
    if (params.userName) searchParams.append('userName', params.userName);
    if (params.scaleKey) searchParams.append('scaleKey', params.scaleKey);
    if (params.page !== undefined) searchParams.append('page', String(params.page));
    if (params.pageSize !== undefined) searchParams.append('pageSize', String(params.pageSize));
    const response = await axiosForBackend({
      url: `/api/assessments?${searchParams.toString()}`,
      method: 'GET',
    });
    return {
      ...(response.data as SearchAssessmentsResponse),
      items: Array.isArray((response.data as SearchAssessmentsResponse).items)
        ? (response.data as SearchAssessmentsResponse).items.map((item) => normalizeAssessmentPayload(item))
        : [],
    };
  } catch (error) {
    logger.error('搜索测评记录失败', error);
    throw error;
  }
}

export async function getAssessmentsByClinicRecordId(
  clinicRecordId: string,
  force = false
): Promise<ClinicAssessmentResult[]> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/by-clinic-record/${clinicRecordId}${force ? '?force=1' : ''}`,
      method: 'GET',
    });
    const rows = Array.isArray(response.data) ? response.data : [];
    return (rows as ClinicAssessmentResult[]).map((row) => normalizeAssessmentPayload(row));
  } catch (error) {
    logger.error('获取病历测评结果失败', error);
    throw error;
  }
}

/** 同名但尚未关联病历的测评；只返回候选，由医生在病历页手动确认关联 */
export async function listUnlinkedAssessments(userName: string): Promise<ClinicAssessmentResult[]> {
  const response = await axiosForBackend({
    url: `/api/assessments/unlinked?userName=${encodeURIComponent(userName)}`,
    method: 'GET',
  });
  return response.data;
}

/** 给历史报告补算并保存可靠性评估（标记 backfilled，不伪装成实时采集） */
export async function saveAssessmentReliability(
  id: string,
  reliability: ReliabilityResult,
): Promise<boolean> {
  const response = await axiosForBackend({
    url: `/api/assessments/${encodeURIComponent(id)}/reliability`,
    method: 'POST',
    data: { reliability },
  });
  return Boolean((response.data as { updated?: boolean })?.updated);
}

/** 手动把一条历史测评关联到病历；不做姓名/日期自动绑定 */
export async function linkAssessmentToClinicRecord(
  assessmentId: string,
  clinicRecordId: string,
  patientName?: string,
): Promise<boolean> {
  const response = await axiosForBackend({
    url: `/api/assessments/${encodeURIComponent(assessmentId)}/link`,
    method: 'POST',
    data: { clinicRecordId, patientName },
  });
  return Boolean((response.data as { linked?: boolean })?.linked);
}

/** 取消医生手动关联；仅手动关联的报告可取消 */
export async function unlinkAssessmentFromClinicRecord(
  assessmentId: string,
  clinicRecordId: string,
): Promise<boolean> {
  const response = await axiosForBackend({
    url: `/api/assessments/${encodeURIComponent(assessmentId)}/unlink`,
    method: 'POST',
    data: { clinicRecordId },
  });
  return Boolean((response.data as { unlinked?: boolean })?.unlinked);
}

export async function getCompletedScaleKeys(
  clinicRecordId: string,
  identity?: { userName?: string; gender?: string; age?: string; scaleKeys?: string[]; code?: string }
): Promise<GetCompletedScaleKeysResponse> {
  try {
    const params = new URLSearchParams();
    if (clinicRecordId) params.set('clinicRecordId', clinicRecordId);
    if (identity?.userName) params.set('userName', identity.userName);
    if (identity?.gender) params.set('gender', identity.gender);
    if (identity?.age) params.set('age', identity.age);
    if (identity?.scaleKeys?.length) params.set('scales', identity.scaleKeys.join(','));
    if (identity?.code) params.set('code', identity.code);
    const query = params.toString();
    const response = await axiosForBackend({
      url: `/api/assessments/completed-scales${query ? `?${query}` : ''}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取已完成量表列表失败', error);
    throw error;
  }
}

export async function getAssessmentCode(
  code: string
): Promise<import('@shared/api.interface').GetAssessmentCodeResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/codes/${encodeURIComponent(code)}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评码状态失败', error);
    throw error;
  }
}

export async function getAssessmentBatch(
  batchId: string
): Promise<GetAssessmentBatchResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/assessments/codes/batch/${encodeURIComponent(batchId)}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取测评码批次失败', error);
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

/** 病历页重新测量：删除该病历下指定量表旧记录后再重新作答 */
export async function deleteClinicAssessmentForRedo(
  id: string,
  clinicRecordId: string,
): Promise<boolean> {
  const response = await axiosForBackend({
    url: `/api/assessments/${encodeURIComponent(id)}/redo?clinicRecordId=${encodeURIComponent(clinicRecordId)}`,
    method: 'DELETE',
  });
  return Boolean((response.data as { deleted?: boolean })?.deleted);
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

export async function changePassword(
  data: ChangePasswordRequest
): Promise<ChangePasswordResponse> {
  const token = localStorage.getItem('user_token');
  const response = await axiosForBackend({
    url: '/api/users/password',
    method: 'PUT',
    data,
    headers: token ? { 'X-App-User-Token': token } : undefined,
  });
  return response.data;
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
