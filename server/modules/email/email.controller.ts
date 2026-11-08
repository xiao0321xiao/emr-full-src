import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import { EmailService } from './email.service';
import {
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  IsInt,
  IsBoolean,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogListResponse,
  EmailConfigResponse,
  UpdateEmailConfigRequest,
} from '@shared/api.interface';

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

class UpdateEmailConfigDto implements UpdateEmailConfigRequest {
  @IsOptional()
  @IsString()
  host?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  port?: number;

  @IsOptional()
  @IsString()
  user?: string;

  @IsOptional()
  @IsString()
  /** 为空表示不修改密码 */
  password?: string;

  @IsOptional()
  @IsString()
  fromName?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  secure?: boolean;
}

class TestEmailDto {
  @IsString()
  @IsNotEmpty()
  to!: string;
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

  @NeedLogin()
  @Get('config')
  async getConfig(): Promise<EmailConfigResponse> {
    return this.emailService.getEmailConfig();
  }

  @NeedLogin()
  @Put('config')
  async updateConfig(
    @Body() dto: UpdateEmailConfigDto,
  ): Promise<EmailConfigResponse> {
    return this.emailService.updateEmailConfig(dto);
  }

  @NeedLogin()
  @Post('test')
  async test(@Body() dto: TestEmailDto): Promise<SendEmailResponse> {
    return this.emailService.sendTestEmailWithConfig(dto.to);
  }

  @Get('logs')
  async getLogs(@Query() query: EmailLogQueryDto): Promise<EmailLogListResponse> {
    const { patientKey, recordId, page = 1, pageSize = 20 } = query;
    return this.emailService.getLogs({ patientKey, recordId, page, pageSize });
  }
}
