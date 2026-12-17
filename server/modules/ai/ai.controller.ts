import { Controller, Post, Get, Body, HttpCode } from '@nestjs/common';
import { AiService, type AiChatMessage } from './ai.service';

interface AiChatDto {
  message?: string;
  messages?: AiChatMessage[];
  system?: string;
  temperature?: number;
  maxTokens?: number;
}

@Controller('api/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('health')
  health() {
    return { enabled: this.aiService.isConfigured() };
  }

  @Post('chat')
  @HttpCode(200)
  async chat(@Body() dto: AiChatDto) {
    const messages: AiChatMessage[] =
      Array.isArray(dto.messages) && dto.messages.length > 0
        ? dto.messages
        : [{ role: 'user', content: dto.message || '' }];

    return this.aiService.chat(messages, {
      system: dto.system,
      temperature: dto.temperature,
      maxTokens: dto.maxTokens,
    });
  }
}
