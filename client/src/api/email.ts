import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogListResponse,
  SmtpConfigResponse,
  UpdateSmtpConfigRequest,
  TestEmailResponse,
} from '@shared/api.interface';

export async function getSmtpConfig(): Promise<SmtpConfigResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/email/config',
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('获取 SMTP 配置失败', error);
    throw error;
  }
}

export async function updateSmtpConfig(
  data: UpdateSmtpConfigRequest,
): Promise<SmtpConfigResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/email/config',
      method: 'PUT',
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('更新 SMTP 配置失败', error);
    throw error;
  }
}

export async function sendTestEmail(to: string): Promise<TestEmailResponse> {
  try {
    const token = localStorage.getItem('admin_token');
    const response = await axiosForBackend({
      url: '/api/email/test',
      method: 'POST',
      data: { to },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    logger.error('发送测试邮件失败', error);
    throw error;
  }
}

export async function sendEmail(
  data: SendEmailRequest,
): Promise<SendEmailResponse> {
  try {
    const response = await axiosForBackend({
      url: '/api/email/send',
      method: 'POST',
      data,
    });
    return response.data;
  } catch (error) {
    logger.error('发送邮件失败', error);
    throw error;
  }
}

export async function getEmailLogs(params: {
  patientKey?: string;
  recordId?: string;
  page?: number;
  pageSize?: number;
}): Promise<EmailLogListResponse> {
  try {
    const search = new URLSearchParams();
    if (params.patientKey) search.set('patientKey', params.patientKey);
    if (params.recordId) search.set('recordId', params.recordId);
    if (params.page) search.set('page', String(params.page));
    if (params.pageSize) search.set('pageSize', String(params.pageSize));
    const response = await axiosForBackend({
      url: `/api/email/logs?${search.toString()}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('获取邮件日志失败', error);
    throw error;
  }
}
