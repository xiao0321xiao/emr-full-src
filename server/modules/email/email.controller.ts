import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Query,
  Param,
  Res,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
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
  IsIn,
  ValidateNested,
  IsEmail,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import {
  EMAIL_DOC_TYPES,
  EMAIL_TRIGGER_MODES,
} from '@shared/api.interface';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogListResponse,
  EmailConfigResponse,
  UpdateEmailConfigRequest,
  EmailConfigFullResponse,
  UpdateEmailConfigFullRequest,
  EmailConnectionTestResponse,
  EmailLogStatsResponse,
  EmailRuleListResponse,
  UpdateEmailRuleRequest,
  EmailTemplateListResponse,
  EmailTemplate,
  UpdateEmailTemplateRequest,
  EmailLogListResponseV2,
  EmailLogResendResponse,
  EmailLogBatchResendResponse,
  EmailRecipientListResponse,
  UpdateEmailRecipientRequest,
  EmailRecipientImportResponse,
  EmailRecipientDeleteResponse,
  EmailRecipientBatchDeleteRequest,
  EmailRecipientBatchDeleteResponse,
  ClearTestDataResponse,
  EmailDocType,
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
  @IsOptional()
  @IsString()
  to?: string;
}

// ========== 增强版配置 ==========

class UpdateEmailConfigFullDto implements UpdateEmailConfigFullRequest {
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
  @IsIn(['ssl', 'starttls', 'none'])
  encryption?: 'ssl' | 'starttls' | 'none';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1000)
  @Max(60000)
  connectionTimeout?: number;

  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  enabled?: boolean;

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
  @IsString()
  replyTo?: string;

  @IsOptional()
  @IsString()
  ccAddress?: string;
}

// ========== 通知规则 ==========

class UpdateEmailRuleDto implements UpdateEmailRuleRequest {
  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  enabled?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(EMAIL_TRIGGER_MODES as readonly string[])
  triggerMode?: (typeof EMAIL_TRIGGER_MODES)[number];

  @IsOptional()
  @IsString()
  @IsIn(['patient_email', 'guardian_email', 'both'])
  recipientSource?: 'patient_email' | 'guardian_email' | 'both';

  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  attachPdf?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  retryCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  retryInterval?: number;

  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  fallbackGuardian?: boolean;
}

// ========== 邮件模板 ==========

class UpdateEmailTemplateDto implements UpdateEmailTemplateRequest {
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  bodyHtml?: string;
}

class TemplatePreviewDto {
  @IsString()
  @IsIn(EMAIL_DOC_TYPES as readonly string[])
  docType!: EmailDocType;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  bodyHtml?: string;
}

class TemplateTestByContentDto {
  @IsString()
  @IsIn(EMAIL_DOC_TYPES as readonly string[])
  docType!: EmailDocType;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  bodyHtml?: string;

  @IsOptional()
  @IsString()
  to?: string;
}

// ========== 发送记录 V2 ==========

class EmailLogQueryV2Dto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize?: number;

  @IsOptional()
  @IsString()
  patientName?: string;

  @IsOptional()
  @IsString()
  docType?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @IsString()
  trigger?: string;

  @IsOptional()
  @IsString()
  patientKey?: string;

  @IsOptional()
  @IsString()
  recordId?: string;
}

class BatchResendDto {
  @IsArray()
  @IsString({ each: true })
  ids!: string[];
}

// ========== 收件人管理 ==========

class EmailRecipientQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize?: number;

  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ obj, key }) => {
    const val = obj[key];
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  })
  hasEmail?: boolean;
}

class UpdateEmailRecipientDto implements UpdateEmailRecipientRequest {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  guardianEmail?: string;
}

class EmailRecipientImportItemDto {
  @IsOptional()
  @IsString()
  patientKey?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  guardianEmail?: string;
}

class EmailRecipientImportDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmailRecipientImportItemDto)
  items!: EmailRecipientImportItemDto[];
}

class BatchDeleteRecipientDto implements EmailRecipientBatchDeleteRequest {
  @IsArray()
  @IsString({ each: true })
  ids!: string[];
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

  // ========== 增强版配置接口 ==========

  @NeedLogin()
  @Get('config-full')
  async getConfigFull(): Promise<EmailConfigFullResponse> {
    return this.emailService.getEmailConfigFull();
  }

  @NeedLogin()
  @Put('config-full')
  async updateConfigFull(
    @Body() dto: UpdateEmailConfigFullDto,
  ): Promise<EmailConfigFullResponse> {
    return this.emailService.updateEmailConfigFull(dto);
  }

  @NeedLogin()
  @Post('config/connection-test')
  async connectionTest(): Promise<EmailConnectionTestResponse> {
    return this.emailService.testConnection();
  }

  @NeedLogin()
  @Get('config/stats')
  async getStats(): Promise<EmailLogStatsResponse> {
    return this.emailService.getLogStats();
  }

  // ========== 通知规则接口 ==========

  @NeedLogin()
  @Get('rules')
  async getRules(): Promise<EmailRuleListResponse> {
    return this.emailService.getRules();
  }

  @NeedLogin()
  @Put('rules/:id')
  async updateRule(
    @Param('id') id: string,
    @Body() dto: UpdateEmailRuleDto,
  ): Promise<{ id: string; docType: EmailDocType; docName: string; enabled: boolean; triggerMode: string; recipientSource: string; attachPdf: boolean; retryCount: number; retryInterval: number; fallbackGuardian: boolean; updatedAt: string }> {
    const result = await this.emailService.updateRule(id, dto);
    if (!result) {
      throw new NotFoundException('规则不存在');
    }
    return result;
  }

  // ========== 邮件模板接口 ==========

  @NeedLogin()
  @Get('templates')
  async getTemplates(): Promise<EmailTemplateListResponse> {
    return this.emailService.getTemplates();
  }

  @NeedLogin()
  @Get('templates/:id')
  async getTemplate(@Param('id') id: string): Promise<EmailTemplate> {
    const result = await this.emailService.getTemplateById(id);
    if (!result) {
      throw new NotFoundException('模板不存在');
    }
    return result;
  }

  @NeedLogin()
  @Put('templates/:id')
  async updateTemplate(
    @Param('id') id: string,
    @Body() dto: UpdateEmailTemplateDto,
  ): Promise<EmailTemplate> {
    const result = await this.emailService.updateTemplate(id, dto);
    if (!result) {
      throw new NotFoundException('模板不存在');
    }
    return result;
  }

  @NeedLogin()
  @Post('templates/:id/reset')
  async resetTemplate(@Param('id') id: string): Promise<EmailTemplate> {
    const result = await this.emailService.resetTemplate(id);
    if (!result) {
      throw new NotFoundException('模板不存在');
    }
    return result;
  }

  @NeedLogin()
  @Post('templates/preview')
  async previewTemplate(
    @Body() dto: TemplatePreviewDto,
  ): Promise<{ subject: string; bodyHtml: string }> {
    return this.emailService.previewTemplate(dto);
  }

  @NeedLogin()
  @Post('templates/:id/test')
  async testTemplate(
    @Param('id') id: string,
    @Body() dto: TestEmailDto,
  ): Promise<SendEmailResponse> {
    return this.emailService.testTemplateById(id, dto.to);
  }

  @NeedLogin()
  @Post('templates/test-by-content')
  async testTemplateByContent(
    @Body() dto: TemplateTestByContentDto,
  ): Promise<SendEmailResponse> {
    return this.emailService.testTemplateByContent(dto);
  }

  // ========== 发送记录 V2 接口 ==========

  @NeedLogin()
  @Get('logs-v2')
  async getLogsV2(
    @Query() query: EmailLogQueryV2Dto,
  ): Promise<EmailLogListResponseV2> {
    const { page = 1, pageSize = 20, ...filters } = query;
    return this.emailService.getLogsV2({ page, pageSize, ...filters });
  }

  @NeedLogin()
  @Post('logs/:id/resend')
  async resendLog(@Param('id') id: string): Promise<EmailLogResendResponse> {
    return this.emailService.resendLogById(id);
  }

  @NeedLogin()
  @Post('logs/batch-resend')
  async batchResendLogs(
    @Body() dto: BatchResendDto,
  ): Promise<EmailLogBatchResendResponse> {
    return this.emailService.batchResendLogs(dto.ids);
  }

  @NeedLogin()
  @Get('logs/export.csv')
  async exportLogsCsv(
    @Query() query: EmailLogQueryV2Dto,
    @Res() res: Response,
  ): Promise<void> {
    const csvContent = await this.emailService.exportLogsCsv(query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="email_logs_${Date.now()}.csv"`,
    );
    // 添加 BOM 以便 Excel 正确识别 UTF-8
    res.send('\uFEFF' + csvContent);
  }

  // ========== 收件人管理接口 ==========

  @NeedLogin()
  @Get('recipients')
  async getRecipients(
    @Query() query: EmailRecipientQueryDto,
  ): Promise<EmailRecipientListResponse> {
    const { page = 1, pageSize = 20, keyword, hasEmail } = query;
    return this.emailService.getRecipients({ page, pageSize, keyword, hasEmail });
  }

  @NeedLogin()
  @Put('recipients/:id')
  async updateRecipient(
    @Param('id') id: string,
    @Body() dto: UpdateEmailRecipientDto,
  ): Promise<{ id: string; patientKey: string; name: string; gender?: string; age?: string; outpatientNos: string[]; inpatientNos: string[]; email?: string; guardianEmail?: string; lastSentAt: string | null }> {
    // 校验邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (dto.email !== undefined && dto.email !== '' && !emailRegex.test(dto.email)) {
      throw new BadRequestException('患者邮箱格式不正确');
    }
    if (dto.guardianEmail !== undefined && dto.guardianEmail !== '' && !emailRegex.test(dto.guardianEmail)) {
      throw new BadRequestException('监护人邮箱格式不正确');
    }
    const result = await this.emailService.updateRecipient(id, dto);
    if (!result) {
      throw new NotFoundException('患者不存在');
    }
    return result;
  }

  @NeedLogin()
  @Post('recipients/import')
  async importRecipients(
    @Body() dto: EmailRecipientImportDto,
  ): Promise<EmailRecipientImportResponse> {
    return this.emailService.importRecipients(dto.items);
  }

  @NeedLogin()
  @Delete('recipients/:id')
  async deleteRecipient(
    @Param('id') id: string,
  ): Promise<EmailRecipientDeleteResponse> {
    return this.emailService.deleteRecipient(id);
  }

  @NeedLogin()
  @Post('recipients/batch-delete')
  async batchDeleteRecipients(
    @Body() dto: BatchDeleteRecipientDto,
  ): Promise<EmailRecipientBatchDeleteResponse> {
    return this.emailService.batchDeleteRecipients(dto.ids);
  }

  @NeedLogin()
  @Post('recipients/clear-test-data')
  async clearTestData(): Promise<ClearTestDataResponse> {
    return this.emailService.clearTestData();
  }
}
