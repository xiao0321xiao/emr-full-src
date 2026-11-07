import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

export async function sendTestEmail(to: string): Promise<{ success: boolean }> {
  try {
    const response = await axiosForBackend({
      url: `/api/email/test?to=${encodeURIComponent(to)}`,
      method: 'GET',
    });
    return response.data;
  } catch (error) {
    logger.error('发送测试邮件失败', error);
    throw error;
  }
}
