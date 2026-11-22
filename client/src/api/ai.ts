import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiChatOptions {
  message?: string;
  messages?: AiMessage[];
  system?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AiChatResult {
  reply: string;
  model: string;
}

/** 查询云端大模型代理是否已配置；未配置时前端隐藏 AI 入口 */
export async function getAiHealth(): Promise<{ enabled: boolean }> {
  const response = await axiosForBackend({ url: '/api/ai/health', method: 'GET' });
  return response.data as { enabled: boolean };
}

/** 云端大模型对话代理；模型地址由服务端环境变量 LLM_API_URL 配置 */
export async function aiChat(options: AiChatOptions): Promise<AiChatResult> {
  try {
    const response = await axiosForBackend({
      url: '/api/ai/chat',
      method: 'POST',
      data: options,
    });
    return response.data as AiChatResult;
  } catch (error) {
    logger.error('调用云端大模型失败', error);
    throw error;
  }
}
