import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

const http = axiosForBackend;

export interface ConsultMessage {
  id: string;
  sender: 'patient' | 'doctor';
  senderName?: string;
  text: string;
  image?: string;
  /** 批量图片（最多 9 张） */
  images?: string[];
  /** 批量视频（最多 3 个） */
  videos?: string[];
  /** 检查报告单（医生回填检查报告时写入，前端按 A4 报告单版式展示与打印） */
  report?: {
    item?: string;
    findings?: string;
    conclusion?: string;
    doctor?: string;
    reviewer?: string;
    date?: string;
    patientName?: string;
    patientNo?: string;
    gender?: string;
    age?: string;
    dept?: string;
  };
  at: string;
}

export interface ConsultThread {
  id: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  dept?: string;
  service?: string;
  doctorName?: string;
  subject?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  messages: ConsultMessage[];
  /** 患者可发送消息上限（默认 20，医生可赠送提高） */
  messageLimit?: number;
  /** 医生累计赠送条数 */
  giftMessages?: number;
}

/** 医生端提醒邮箱：患者发来图文消息时自动转发到这里 */
export async function getDoctorNotifyEmail(): Promise<string> {
  try {
    const res = await http.get('/api/portal/doctor-notify-email');
    return String(res.data?.email || '');
  } catch {
    return '';
  }
}

export async function listConsultThreads(params: { patientName?: string } = {}): Promise<ConsultThread[]> {
  const res = await http.get('/api/portal/consult-threads', { params });
  return Array.isArray(res.data) ? res.data : [];
}

export async function getConsultThread(id: string): Promise<ConsultThread | null> {
  const res = await http.get(`/api/portal/consult-threads/${encodeURIComponent(id)}`);
  return res.data || null;
}

export async function createConsultThread(payload: {
  patientName: string;
  patientNo?: string;
  phone?: string;
  dept?: string;
  service?: string;
  doctorName?: string;
  subject?: string;
  symptom?: string;
}): Promise<ConsultThread> {
  const res = await http.post('/api/portal/consult-threads', payload);
  return res.data;
}

export async function sendConsultMessage(
  id: string,
  payload: { sender: 'patient' | 'doctor'; text: string; senderName?: string; image?: string; images?: string[]; videos?: string[]; report?: Record<string, unknown> },
): Promise<ConsultThread | null> {
  const res = await http.post(`/api/portal/consult-threads/${encodeURIComponent(id)}/messages`, payload);
  return res.data || null;
}

/** 医生回复邮件通知状态：发给谁、邮件服务是否可用、最近一次发送结果 */
export interface ReplyNotifyStatus {
  email: string;
  fallback: boolean;
  smtpConfigured: boolean;
  last: { to: string; ok: boolean; error?: string; at: string } | null;
}

export async function getReplyNotifyStatus(params: { patientNo?: string; patientName?: string } = {}): Promise<ReplyNotifyStatus> {
  const res = await http.get('/api/portal/notify-status', { params });
  return res.data;
}

/** 医生拒诊：置为已拒诊、退号退费，并发邮件告知患者 */
/** 医生赠送对话次数：提高患者可发送消息上限，并在会话里留一条系统提示 */
export async function grantConsultMessages(
  id: string,
  payload: { extra: number; doctorName?: string; note?: string },
): Promise<ConsultThread | null> {
  const res = await http.post(`/api/portal/consult-threads/${encodeURIComponent(id)}/grant-messages`, payload);
  return res.data || null;
}

export async function rejectConsultThread(
  id: string,
  payload: { reason?: string; doctorName?: string; refundFee?: boolean } = {},
): Promise<{ thread: ConsultThread | null; refunded: boolean; fee: number; regNo: string }> {
  const res = await http.post(`/api/portal/consult-threads/${encodeURIComponent(id)}/reject`, payload);
  return res.data;
}

/** 医生取消拒诊：会话恢复对话，并撤回该次拒诊自动做的退号 */
export async function cancelConsultReject(
  id: string,
  payload: { doctorName?: string } = {},
): Promise<{ thread: ConsultThread | null; restored: boolean; regNo: string }> {
  const res = await http.post(`/api/portal/consult-threads/${encodeURIComponent(id)}/cancel-reject`, payload);
  return res.data;
}

/** 医生撤回自己发出的消息 */
export async function recallConsultMessage(threadId: string, messageId: string): Promise<ConsultThread | null> {
  const res = await http.post(
    `/api/portal/consult-threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(messageId)}/recall`,
  );
  return res.data || null;
}
