import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { EmailService } from './email.service';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogListResponse,
} from '@shared/api.interface';
import {
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

class SendEmailDto implements SendEmailRequest {
  @IsString()
  to!: string;

  @IsString()
  subject!: string;

  @IsString()
  html!: string;

  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  @Type(() => Object)
  attachments?: Array<{ filename: string; contentBase64: string }>;

  @IsOptional()
  @IsString()
  patientId?: string;

  @IsOptional()
  @IsString()
  patientKey?: string;

  @IsOptional()
  @IsString()
  patientName?: string;

  @IsOptional()
  @IsString()
  documentType?: string;

  @IsOptional()
  @IsString()
  recordId?: string;

  @IsOptional()
  @IsString()
  recordNo?: string;

  @IsOptional()
  @IsString()
  sendMode?: 'auto' | 'manual';
}

class EmailLogQueryDto {
  @IsOptional()
  @IsString()
  patientKey?: string;

  @IsOptional()
  @IsString()
  recordId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

@Controller('api/email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  async send(@Body() dto: SendEmailDto): Promise<SendEmailResponse> {
    if (!dto.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.to)) {
      throw new BadRequestException('收件人邮箱格式不正确');
    }
    return this.emailService.sendEmail(dto);
  }

  @Post('test')
  async test(@Body() body: { to?: string }): Promise<SendEmailResponse> {
    return this.emailService.sendTestEmail(body.to || '');
  }

  @Get('logs')
  async getLogs(@Query() query: EmailLogQueryDto): Promise<EmailLogListResponse> {
    const { patientKey, recordId, page = 1, pageSize = 20 } = query;
    return this.emailService.getLogs({ patientKey, recordId, page, pageSize });
  }
}
