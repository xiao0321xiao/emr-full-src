import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  EmailTemplate,
  EmailTemplateListResponse,
  UpdateEmailTemplateRequest,
  TestEmailSendRequest,
  EmailSendResult,
  EmailSendLog,
  EmailLogListParams,
  EmailLogListResponse,
  PatientEmailItem,
  PatientEmailListParams,
  PatientEmailListResponse,
  UpsertPatientEmailRequest,
  EmailRule,
  EmailRuleListResponse,
  UpdateEmailRuleRequest,
  SmtpConfigStatus,
  SendDocEmailRequest,
} from '@shared/api.interface';

const PREFIX = '/api/his/email';

export async function getSmtpConfigStatus(): Promise<SmtpConfigStatus> {
  const res = await axiosForBackend.get(`${PREFIX}/config-status`);
  return res.data;
}

function getHisHeaders(): Record<string, string> {
  const token = localStorage.getItem('his_token');
  return token ? { 'x-his-token': token } : {};
}

/** 邮件模板列表 */
export async function listEmailTemplates(): Promise<EmailTemplate[]> {
  const res = await axiosForBackend.get(`${PREFIX}/templates`, {
    headers: getHisHeaders(),
  });
  const data = res.data as EmailTemplateListResponse;
  return data.items;
}

/** 邮件模板详情 */
export async function getEmailTemplate(id: string): Promise<EmailTemplate> {
  const res = await axiosForBackend.get(`${PREFIX}/templates/${id}`, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 更新邮件模板 */
export async function updateEmailTemplate(
  id: string,
  data: UpdateEmailTemplateRequest,
): Promise<EmailTemplate> {
  const res = await axiosForBackend.patch(`${PREFIX}/templates/${id}`, data, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 测试发送邮件模板 */
export async function testSendEmailTemplate(
  id: string,
  recipient: string,
  data?: Record<string, string>,
): Promise<EmailSendResult> {
  const body: TestEmailSendRequest = { recipient, data: data || {} };
  const res = await axiosForBackend.post(
    `${PREFIX}/templates/${id}/test-send`,
    body,
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 启用/停用邮件模板（后端翻转默认标记，返回完整模板） */
export async function toggleEmailTemplate(
  id: string,
  _enabled?: boolean,
): Promise<EmailTemplate> {
  const res = await axiosForBackend.post(
    `${PREFIX}/templates/${id}/toggle`,
    {},
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 发送记录列表 */
export async function listEmailLogs(
  params: EmailLogListParams,
): Promise<EmailLogListResponse> {
  const res = await axiosForBackend.get(`${PREFIX}/logs`, {
    params,
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 重发邮件 */
export async function resendEmailLog(id: string): Promise<EmailSendLog> {
  const res = await axiosForBackend.post(
    `${PREFIX}/logs/${id}/resend`,
    undefined,
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 患者邮箱列表 */
export async function listPatientEmails(
  params: PatientEmailListParams,
): Promise<PatientEmailListResponse> {
  const res = await axiosForBackend.get(`${PREFIX}/patient-emails`, {
    params,
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 更新患者邮箱 */
export async function updatePatientEmail(
  patientKey: string,
  data: UpsertPatientEmailRequest,
): Promise<PatientEmailItem> {
  const res = await axiosForBackend.patch(
    `${PREFIX}/patient-emails/${patientKey}`,
    data,
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 删除患者邮箱 */
export async function deletePatientEmail(
  patientKey: string,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(
    `${PREFIX}/patient-emails/${patientKey}`,
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 按患者标识读取已记忆的邮箱 */
export async function getPatientEmailByKey(
  patientKey: string,
): Promise<string> {
  const res = await axiosForBackend.get(
    `${PREFIX}/patient-emails/by-key/${encodeURIComponent(patientKey)}`,
    { headers: getHisHeaders() },
  );
  return (res.data as { email: string | null }).email || '';
}

/** 保存/更新患者邮箱 */
export async function upsertPatientEmail(
  data: UpsertPatientEmailRequest,
): Promise<PatientEmailItem> {
  const res = await axiosForBackend.post(`${PREFIX}/patient-emails`, data, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 发送心理量表检查单网页邮件（成功后自动记忆患者邮箱） */
export async function sendScaleOrderEmail(data: {
  recipientEmail: string;
  subject?: string;
  html: string;
  patientKey?: string;
  patientName?: string;
  gender?: string;
  age?: string;
  phone?: string;
}): Promise<EmailSendResult> {
  const res = await axiosForBackend.post(`${PREFIX}/scale-order/send`, data, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 发送心理测评结果长图邮件（报告长图作为内嵌附件） */
export async function sendScaleReportEmail(data: {
  recipientEmail: string;
  subject?: string;
  html: string;
  imageBase64: string;
  imagesBase64?: string[];
  patientKey?: string;
  patientName?: string;
  recordId?: string;
}): Promise<EmailSendResult> {
  const res = await axiosForBackend.post(`${PREFIX}/scale-report/send`, data, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 自动发送规则列表 */
export async function listEmailRules(): Promise<EmailRule[]> {
  const res = await axiosForBackend.get(`${PREFIX}/rules`, {
    headers: getHisHeaders(),
  });
  const data = res.data as EmailRuleListResponse;
  return data.items;
}

/** 更新自动发送规则 */
export async function updateEmailRule(
  id: string,
  data: UpdateEmailRuleRequest,
): Promise<EmailRule> {
  const res = await axiosForBackend.patch(`${PREFIX}/rules/${id}`, data, {
    headers: getHisHeaders(),
  });
  return res.data;
}

/** 手动发送手术申请单邮件 */
export async function sendSurgeryRequestEmail(
  id: string,
  data: SendDocEmailRequest,
): Promise<EmailSendResult> {
  const res = await axiosForBackend.post(
    `${PREFIX}/surgery-request/${id}/send`,
    data,
    { headers: getHisHeaders() },
  );
  return res.data;
}

/** 手动发送手术记录邮件 */
export async function sendSurgeryRecordEmail(
  id: string,
  data: SendDocEmailRequest & { recordData?: Record<string, string> },
): Promise<EmailSendResult> {
  const res = await axiosForBackend.post(
    `${PREFIX}/surgery-record/${id}/send`,
    data,
    { headers: getHisHeaders() },
  );
  return res.data;
}
