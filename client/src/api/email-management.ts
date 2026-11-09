import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type {
  EmailConfigFullResponse,
  UpdateEmailConfigFullRequest,
  EmailConnectionTestResponse,
  EmailLogStatsResponse,
  TestEmailResponse,
  SendEmailResponse,
  EmailRuleListResponse,
  EmailRule,
  UpdateEmailRuleRequest,
  EmailTemplateListResponse,
  EmailTemplate,
  UpdateEmailTemplateRequest,
  EmailLogListParams,
  EmailLogListResponseV2,
  EmailLogResendResponse,
  EmailLogBatchResendResponse,
  EmailRecipientListParams,
  EmailRecipientListResponse,
  EmailRecipientItem,
  UpdateEmailRecipientRequest,
  EmailRecipientImportItem,
  EmailRecipientImportResponse,
  DeleteEmailRecipientResponse,
  BatchDeleteEmailRecipientsResponse,
  ClearTestRecipientsResponse,
} from '@shared/api.interface';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getEmailConfigFull(): Promise<EmailConfigFullResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/config-full',
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取完整邮件配置失败', error);
    throw error;
  }
}

export async function updateEmailConfigFull(
  data: UpdateEmailConfigFullRequest,
): Promise<EmailConfigFullResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/config-full',
      method: 'PUT',
      data,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('更新完整邮件配置失败', error);
    throw error;
  }
}

export async function testEmailConnection(): Promise<EmailConnectionTestResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/config/connection-test',
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('测试邮件连接失败', error);
    throw error;
  }
}

export async function getEmailConfigStats(): Promise<EmailLogStatsResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/config/stats',
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取邮件统计失败', error);
    throw error;
  }
}

export async function sendTestEmail(to: string): Promise<TestEmailResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/test',
      method: 'POST',
      data: { to },
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('发送测试邮件失败', error);
    throw error;
  }
}

export async function getEmailRules(): Promise<EmailRuleListResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/rules',
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取邮件规则失败', error);
    throw error;
  }
}

export async function updateEmailRule(
  id: string,
  data: UpdateEmailRuleRequest,
): Promise<EmailRule> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/rules/${id}`,
      method: 'PUT',
      data,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`更新邮件规则失败 id=${id}`, error);
    throw error;
  }
}

export async function getEmailTemplates(): Promise<EmailTemplateListResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/templates',
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取邮件模板列表失败', error);
    throw error;
  }
}

export async function getEmailTemplate(id: string): Promise<EmailTemplate> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/templates/${id}`,
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`获取邮件模板失败 id=${id}`, error);
    throw error;
  }
}

export async function updateEmailTemplate(
  id: string,
  data: UpdateEmailTemplateRequest,
): Promise<EmailTemplate> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/templates/${id}`,
      method: 'PUT',
      data,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`更新邮件模板失败 id=${id}`, error);
    throw error;
  }
}

export async function resetEmailTemplate(id: string): Promise<EmailTemplate> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/templates/${id}/reset`,
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`重置邮件模板失败 id=${id}`, error);
    throw error;
  }
}

export async function previewEmailTemplate(data: {
  docType: string;
  subject?: string;
  bodyHtml?: string;
}): Promise<{ subject: string; bodyHtml: string }> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/templates/preview',
      method: 'POST',
      data,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('预览邮件模板失败', error);
    throw error;
  }
}

export async function testEmailTemplate(
  id: string,
  to?: string,
): Promise<SendEmailResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/templates/${id}/test`,
      method: 'POST',
      data: to ? { to } : {},
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`模板测试发送失败 id=${id}`, error);
    throw error;
  }
}

export async function testEmailTemplateByContent(params: {
  docType: string;
  subject?: string;
  bodyHtml?: string;
  to?: string;
}): Promise<SendEmailResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/templates/test-by-content',
      method: 'POST',
      data: params,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('按内容测试发送失败', error);
    throw error;
  }
}

export async function getEmailLogs(
  params: EmailLogListParams,
): Promise<EmailLogListResponseV2> {
  try {
    const search = new URLSearchParams();
    if (params.page !== undefined) search.set('page', String(params.page));
    if (params.pageSize !== undefined)
      search.set('pageSize', String(params.pageSize));
    if (params.patientName) search.set('patientName', params.patientName);
    if (params.docType) search.set('docType', params.docType);
    if (params.status) search.set('status', params.status);
    if (params.startDate) search.set('startDate', params.startDate);
    if (params.endDate) search.set('endDate', params.endDate);
    if (params.trigger) search.set('trigger', params.trigger);
    const response = await axiosForBackend({
      url: `/api/email/logs-v2?${search.toString()}`,
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取邮件日志列表失败', error);
    throw error;
  }
}

export async function resendEmailLog(id: string): Promise<EmailLogResendResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/logs/${id}/resend`,
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`重发邮件失败 id=${id}`, error);
    throw error;
  }
}

export async function batchResendEmailLogs(
  ids: string[],
): Promise<EmailLogBatchResendResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/logs/batch-resend',
      method: 'POST',
      data: { ids },
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('批量重发邮件失败', error);
    throw error;
  }
}

export async function exportEmailLogsCsv(
  params: EmailLogListParams,
): Promise<string> {
  try {
    const search = new URLSearchParams();
    if (params.page !== undefined) search.set('page', String(params.page));
    if (params.pageSize !== undefined)
      search.set('pageSize', String(params.pageSize));
    if (params.patientName) search.set('patientName', params.patientName);
    if (params.docType) search.set('docType', params.docType);
    if (params.status) search.set('status', params.status);
    if (params.startDate) search.set('startDate', params.startDate);
    if (params.endDate) search.set('endDate', params.endDate);
    if (params.trigger) search.set('trigger', params.trigger);
    const response = await axiosForBackend({
      url: `/api/email/logs/export.csv?${search.toString()}`,
      method: 'GET',
      responseType: 'blob',
      headers: getAuthHeaders(),
    });
    const blob: Blob = response.data;
    const url: string = URL.createObjectURL(blob);
    return url;
  } catch (error) {
    logger.error('导出邮件日志 CSV 失败', error);
    throw error;
  }
}

export async function getEmailRecipients(
  params: EmailRecipientListParams,
): Promise<EmailRecipientListResponse> {
  try {
    const search = new URLSearchParams();
    if (params.page !== undefined) search.set('page', String(params.page));
    if (params.pageSize !== undefined)
      search.set('pageSize', String(params.pageSize));
    if (params.keyword) search.set('keyword', params.keyword);
    if (params.hasEmail !== undefined)
      search.set('hasEmail', String(params.hasEmail));
    const response = await axiosForBackend({
      url: `/api/email/recipients?${search.toString()}`,
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('获取收件人列表失败', error);
    throw error;
  }
}

export async function updateEmailRecipient(
  id: string,
  data: UpdateEmailRecipientRequest,
): Promise<EmailRecipientItem> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/recipients/${id}`,
      method: 'PUT',
      data,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`更新收件人失败 id=${id}`, error);
    throw error;
  }
}

export async function importEmailRecipients(
  items: EmailRecipientImportItem[],
): Promise<EmailRecipientImportResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/recipients/import',
      method: 'POST',
      data: { items },
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('导入收件人失败', error);
    throw error;
  }
}

export async function deleteEmailRecipient(
  id: string,
): Promise<DeleteEmailRecipientResponse> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/recipients/${id}`,
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error(`删除收件人失败 id=${id}`, error);
    throw error;
  }
}

export async function batchDeleteEmailRecipients(
  ids: string[],
): Promise<BatchDeleteEmailRecipientsResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/recipients/batch-delete',
      method: 'POST',
      data: { ids },
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('批量删除收件人失败', error);
    throw error;
  }
}

export async function clearTestRecipients(): Promise<ClearTestRecipientsResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/recipients/clear-test-data',
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    logger.error('清理测试收件人失败', error);
    throw error;
  }
}
