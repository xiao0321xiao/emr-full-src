import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiChatOptions {
  system?: string;
  temperature?: number;
  maxTokens?: number;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger('AiService');
  private readonly baseURL = process.env.LLM_API_URL || '';
  private readonly model = process.env.LLM_MODEL || 'deepseek-r1:14b';
  private readonly apiKey = process.env.LLM_API_KEY || 'ollama';

  isConfigured(): boolean {
    return Boolean(this.baseURL);
  }

  private stripThink(text: string): string {
    return String(text ?? '')
      .replace(/<think>[\s\S]*?<\/think>/g, '')
      .trim();
  }

  async chat(
    messages: AiChatMessage[],
    options?: AiChatOptions,
  ): Promise<{ reply: string; model: string }> {
    if (!this.baseURL) {
      throw new ServiceUnavailableException('云端大模型未配置：请在平台环境变量设置 LLM_API_URL');
    }

    const msgs: AiChatMessage[] = [...messages];
    if (options?.system && !msgs.some((m) => m.role === 'system')) {
      msgs.unshift({ role: 'system', content: options.system });
    }

    const endpoint = `${this.baseURL.replace(/\/$/, '')}/chat/completions`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: msgs,
          temperature: options?.temperature ?? 0.3,
          max_tokens: Math.min(Math.max(options?.maxTokens ?? 4096, 256), 32768),
          stream: false,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        const detail = await resp.text().catch(() => `HTTP ${resp.status}`);
        throw new Error(detail || `HTTP ${resp.status}`);
      }

      const data = await resp.json();
      const content: string = data?.choices?.[0]?.message?.content || '';
      return { reply: this.stripThink(content), model: this.model };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`调用云端大模型失败: ${msg}`);
      throw new ServiceUnavailableException(`大模型暂不可用: ${msg}`);
    } finally {
      clearTimeout(timer);
    }
  }
}
