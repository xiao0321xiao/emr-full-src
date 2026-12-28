import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import { normalizeClinicRecord } from '@client/src/api/clinic';

const http = axiosForBackend;

export interface PortalAccountPatient {
  id: string;
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  inpatientNo?: string;
  idCard?: string;
  phone?: string;
  department?: string;
  bedNo?: string;
}

export interface PortalAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  maskedPassword?: string;
  relation?: string;
  patientId?: string;
  patientNo?: string;
  gender?: string;
  age?: string;
  status: 'active' | 'disabled';
  /** 图文咨询永久拒诊 */
  consultBlocked?: boolean;
  /** 挂号永久拒诊 */
  registrationBlocked?: boolean;
  blockedAt?: string;
  createdAt?: string;
  lastLoginAt?: string;
  patient?: PortalAccountPatient | null;
}

/** 把接口异常翻译成中文提示，避免把 axios 的英文原文抛给患者 */
export function portalErrorMessage(error: unknown, fallback: string): string {
  const err = error as {
    response?: { status?: number; data?: { error?: { message?: string } } };
    message?: string;
  } | null;
  const status = err?.response?.status;
  const serverMsg = err?.response?.data?.error?.message;
  const hasChinese = (text?: string) => !!text && /[\u4e00-\u9fa5]/.test(text);
  if (status === 401) return hasChinese(serverMsg) ? String(serverMsg) : '邮箱或密码不正确，请重新输入';
  if (status === 404) return hasChinese(serverMsg) ? String(serverMsg) : '账号不存在，请先申领电子健康卡';
  if (status === 403) return hasChinese(serverMsg) ? String(serverMsg) : '该账号已被停用，请联系门诊服务台';
  if (status === 400 || status === 422) return hasChinese(serverMsg) ? String(serverMsg) : '填写的信息有误，请检查后重试';
  if (typeof status === 'number' && status >= 500) return '服务暂时不可用，请稍后重试';
  const raw = String(err?.message || '');
  if (/Network Error|timeout|Failed to fetch|ERR_NETWORK/i.test(raw)) return '网络连接失败，请检查网络后重试';
  return hasChinese(serverMsg) ? String(serverMsg) : fallback;
}

export async function sendRegisterCode(payload: { email: string; name: string }): Promise<{ success: boolean; message?: string; error?: string; debugCode?: string }> {
  const res = await http.post('/api/patient-portal/auth/send-code', payload);
  return res.data;
}

export async function registerPortalAccount(payload: {
  name: string;
  idCard: string;
  email: string;
  code: string;
  password: string;
  relation?: string;
}): Promise<{ success: boolean; account: PortalAccount; patient: PortalAccountPatient; error?: string }> {
  const res = await http.post('/api/patient-portal/auth/register', payload);
  return res.data;
}

export async function loginPortalAccount(payload: { email: string; password: string }): Promise<{ success: boolean; account: PortalAccount; patient: PortalAccountPatient | null; patients?: PortalAccountPatient[]; error?: string }> {
  const res = await http.post('/api/patient-portal/auth/login', payload);
  return res.data;
}

/** 查询某账号下已绑定的全部就诊人（用于「我的就诊人」多卡切换） */
export async function listPortalAccountPatients(accountId: string): Promise<{ items: PortalAccountPatient[]; total: number }> {
  const res = await http.get(`/api/patient-portal/accounts/${accountId}/patients`);
  return res.data;
}

/** 实名申领电子健康卡并绑定到已有账号：按身份证号+姓名核验，不再按姓名模糊搜索 */
export async function bindPortalPatient(accountId: string, payload: {
  name: string;
  email?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  relation?: string;
  noId?: boolean;
}): Promise<{ success: boolean; patient: PortalAccountPatient; items?: PortalAccountPatient[]; error?: string }> {
  const res = await http.post(`/api/patient-portal/accounts/${accountId}/patients`, payload);
  return res.data;
}

export async function listPortalAccounts(): Promise<{ items: PortalAccount[]; total: number }> {
  const res = await http.get('/api/patient-portal/accounts');
  return res.data;
}

export async function createPortalAccount(payload: {
  name: string;
  email: string;
  password: string;
  idCard?: string;
  relation?: string;
  status?: 'active' | 'disabled';
  gender?: string;
  age?: string;
}): Promise<{ success: boolean; account: PortalAccount; patient?: PortalAccountPatient }> {
  const res = await http.post('/api/patient-portal/accounts', payload);
  return res.data;
}

export async function updatePortalAccount(id: string, payload: {
  password?: string;
  status?: 'active' | 'disabled';
  consultBlocked?: boolean;
  registrationBlocked?: boolean;
  name?: string;
  patientNo?: string;
  gender?: string;
  age?: string;
}): Promise<{ success: boolean; account: PortalAccount }> {
  const res = await http.patch(`/api/patient-portal/accounts/${id}`, payload);
  return res.data;
}

export async function deletePortalAccount(id: string): Promise<{ success: boolean }> {
  const res = await http.delete(`/api/patient-portal/accounts/${id}`);
  return res.data;
}

export interface PortalServiceRequestRecord {
  id: string;
  requestNo?: string;
  serviceKey: string;
  serviceTitle: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  values: Record<string, string>;
  status: string;
  reply?: string;
  createdAt: string;
  repliedAt?: string;
}

export async function listPortalServiceRequests(params: { patientName?: string } = {}): Promise<PortalServiceRequestRecord[]> {
  const res = await http.get('/api/portal/service-requests', { params });
  return Array.isArray(res.data) ? res.data : [];
}

/**
 * 患者端门诊病历查询：走患者端专用接口，按就诊人姓名取医生开具的病历。
 * 不能用 /api/clinic/records/mine——那接口按开单医生 userId 过滤，患者登录后永远是空。
 */
export async function listPortalClinicRecords(params: { name: string; idCard?: string }): Promise<{ items: any[]; total: number }> {
  const res = await http.get('/api/patient-portal/clinic-records', { params });
  const data = res.data || {};
  const items = (Array.isArray(data.items) ? data.items : []).map((item: unknown) => normalizeClinicRecord(item));
  return { items, total: Number(data.total) || items.length };
}

export async function createPortalServiceRequest(payload: {
  serviceKey: string;
  serviceTitle: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  values: Record<string, string>;
}): Promise<PortalServiceRequestRecord> {
  const res = await http.post('/api/portal/service-requests', payload);
  return res.data;
}

export async function replyPortalServiceRequest(id: string, payload: { reply?: string; status?: string }): Promise<PortalServiceRequestRecord> {
  const res = await http.patch(`/api/portal/service-requests/${id}`, payload);
  return res.data;
}


/** 会话状态：账号被停用/删除时返回 disabled，患者端据此立即踢出并弹窗 */
export async function getAccountSessionState(
  accountId: string,
): Promise<{ exists: boolean; status: 'active' | 'disabled'; message: string }> {
  const res = await http.get(`/api/patient-portal/accounts/${encodeURIComponent(accountId)}/session-state`);
  return res.data;
}

/* 任何接口返回「账号已停用」类 403 时，广播事件，患者端立即整站拦截 */
if (!(http as unknown as { __portalDisabledHooked?: boolean }).__portalDisabledHooked) {
  (http as unknown as { __portalDisabledHooked?: boolean }).__portalDisabledHooked = true;
  http.interceptors.response.use(
    (response) => response,
    (error: { response?: { status?: number; data?: { error?: { message?: string } } } }) => {
      const status = error?.response?.status;
      const message = String(error?.response?.data?.error?.message || '');
      if (status === 403 && /停用|禁用/.test(message)) {
        window.dispatchEvent(new CustomEvent('portal-account-disabled', { detail: { message: '你的账号因违规已被停用' } }));
      }
      return Promise.reject(error);
    },
  );
}

/* ---------------- 全科停诊开关（停诊期间患者端不可预约、不可发起图文咨询） ---------------- */
export interface PortalServiceStatus {
  suspended: boolean;
  reason: string;
  updatedAt?: string;
  updatedBy?: string;
}

export async function getPortalServiceStatus(): Promise<PortalServiceStatus> {
  try {
    const res = await http.get('/api/portal/service-status');
    const data = (res.data || {}) as PortalServiceStatus;
    return { suspended: !!data.suspended, reason: String(data.reason || ''), updatedAt: data.updatedAt, updatedBy: data.updatedBy };
  } catch {
    /* 取不到状态时按「正常开诊」处理，避免误拦患者 */
    return { suspended: false, reason: '' };
  }
}

export async function setPortalServiceStatus(payload: { suspended: boolean; reason?: string; updatedBy?: string }): Promise<PortalServiceStatus> {
  const res = await http.post('/api/portal/service-status', payload);
  return res.data as PortalServiceStatus;
}

