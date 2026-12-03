import {
  Controller,
  Post,
  Get,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AdminService } from './admin.service';
import { ClinicService } from '../clinic/clinic.service';
import { MailService } from '../mail/mail.service';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsBoolean,
  IsArray,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsObject,
  IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  AdminListAssessmentsResponse,
  AdminListUsersResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminSettingsResponse,
  AdminUpdateSettingsRequest,
  GetAssessmentResponse,
  AdminListAnnouncementsResponse,
  AdminCreateAnnouncementRequest,
  AdminUpdateAnnouncementRequest,
  Announcement,
  AdminDashboardResponse,
  AssessmentTaskListResponse,
  CreateAssessmentTaskRequest,
  UpdateAssessmentTaskRequest,
  AssessmentTask,
   TaskResultItem,
   TaskParticipantAssessmentsResponse,
   TaskParticipantListResponse,
  ClinicRecordListResponse,
  ClinicRecord,
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  EmailTemplateListResponse,
  EmailTemplate,
  CreateEmailTemplateRequest,
  UpdateEmailTemplateRequest,
  EmailLogListResponse,
  EmailLogListParams,
  EmailLogStatus,
  EmailSendResult,
  TestEmailSendRequest,
  PatientEmailListResponse,
  PatientEmailListParams,
  PatientEmailItem,
  UpsertPatientEmailRequest,
  EmailRuleListResponse,
  UpdateEmailRuleRequest,
  AdminCreateAssessmentCodeRequest,
  AdminCreateAssessmentCodeResponse,
  AdminListAssessmentCodesResponse,
  GetPatientAssessedScalesResponse,
} from '@shared/api.interface';

class LoginDto {
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(50)
  username!: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MaxLength(100)
  password!: string
}

class CreateTaskDto implements CreateAssessmentTaskRequest {
  @IsString()
  @IsNotEmpty({ message: '任务名称不能为空' })
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  scaleKeys!: string[];

  @IsBoolean()
  requireInfo!: boolean;

  @IsBoolean()
  isActive!: boolean;
}

class UpdateTaskDto implements UpdateAssessmentTaskRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scaleKeys?: string[];

  @IsOptional()
  @IsBoolean()
  requireInfo?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ===== 邮件 DTO =====

class CreateEmailTemplateDto implements CreateEmailTemplateRequest {
  @IsString()
  @IsNotEmpty({ message: '文档类型不能为空' })
  @MaxLength(50)
  docType!: string;

  @IsString()
  @IsNotEmpty({ message: '文档名称不能为空' })
  @MaxLength(100)
  docName!: string;

  @IsString()
  @IsNotEmpty({ message: '邮件主题不能为空' })
  @MaxLength(500)
  subject!: string;

  @IsString()
  @IsNotEmpty({ message: '邮件正文不能为空' })
  bodyHtml!: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

class UpdateEmailTemplateDto implements UpdateEmailTemplateRequest {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subject?: string;

  @IsOptional()
  @IsString()
  bodyHtml?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  docName?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

class TestEmailSendDto implements TestEmailSendRequest {
  @IsString()
  @IsNotEmpty({ message: '收件人不能为空' })
  @MaxLength(200)
  recipient!: string;

  @IsObject()
  @IsOptional()
  data!: Record<string, string>;
}

class UpsertPatientEmailDto implements UpsertPatientEmailRequest {
  @IsString()
  @IsNotEmpty({ message: '患者标识不能为空' })
  @MaxLength(64)
  patientKey!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  email!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  gender?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  age?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  phone?: string;
}

class UpdateEmailRuleDto implements UpdateEmailRuleRequest {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  recipientSource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  triggerMode?: string;

  @IsOptional()
  @IsBoolean()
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
  fallbackGuardian?: boolean;
}

class CreateAssessmentCodeDto implements AdminCreateAssessmentCodeRequest {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  scaleKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  scaleName?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scaleKeys?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scaleNames?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(64)
  patientKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  patientName?: string;

  @IsOptional()
  @IsString()
  expiresAt?: string;

  @IsOptional()
  @IsString()
  remark?: string;
}

@Controller('api/admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly clinicService: ClinicService,
    private readonly mailService: MailService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto): Promise<AdminLoginResponse> {
    if (!dto.username || !dto.password) {
      throw new BadRequestException('用户名和密码不能为空');
    }
    return this.adminService.login(dto.username.trim(), dto.password);
  }

  @Get('assessments')
  async listAssessments(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('scaleKey') scaleKey?: string,
  ): Promise<AdminListAssessmentsResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 10;
    return this.adminService.listAssessments(pageNum, pageSizeNum, scaleKey);
  }

  @Get('users')
  async listUsers(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<AdminListUsersResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listUsers(pageNum, pageSizeNum);
  }

  @Get('users/:userId/assessments')
  async listUserAssessments(
    @Req() req: Request,
    @Param('userId') userId: string,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<AdminListAssessmentsResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listUserAssessments(userId, pageNum, pageSizeNum);
  }

  @Get('assessments/export')
  async exportAssessments(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.validateToken(req);
    const csv = await this.adminService.exportAssessmentsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="assessments.csv"');
    res.send(csv);
  }

  @Get('assessments/:id')
  async getAssessment(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<GetAssessmentResponse> {
    await this.validateToken(req);
    return this.adminService.findOneAssessment(id);
  }

  @Delete('assessments/:id')
  async deleteAssessment(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.deleteAssessment(id);
    return { success: true };
  }

  @Get('settings')
  async getSettings(@Req() req: Request): Promise<AdminSettingsResponse> {
    await this.validateToken(req);
    return this.adminService.getSettings();
  }

  @Put('settings')
  async updateSettings(
    @Req() req: Request,
    @Body() dto: AdminUpdateSettingsRequest,
  ): Promise<AdminSettingsResponse> {
    await this.validateToken(req);
    return this.adminService.updateSettings(dto);
  }

  // ===== Announcements =====

  @Get('announcements')
  async listAnnouncements(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<AdminListAnnouncementsResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listAnnouncements(pageNum, pageSizeNum);
  }

  @Post('announcements')
  async createAnnouncement(
    @Req() req: Request,
    @Body() dto: AdminCreateAnnouncementRequest,
  ): Promise<Announcement> {
    await this.validateToken(req);
    return this.adminService.createAnnouncement(dto);
  }

  @Put('announcements/:id')
  async updateAnnouncement(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: AdminUpdateAnnouncementRequest,
  ): Promise<Announcement> {
    await this.validateToken(req);
    return this.adminService.updateAnnouncement(id, dto);
  }

  @Delete('announcements/:id')
  async deleteAnnouncement(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.deleteAnnouncement(id);
    return { success: true };
  }

  @Get('dashboard')
  async getDashboard(@Req() req: Request): Promise<AdminDashboardResponse> {
    await this.validateToken(req);
    return this.adminService.getDashboard();
  }

  // ===== Assessment Codes =====

  @Post('assessment-codes')
  async createAssessmentCode(
    @Req() req: Request,
    @Body() dto: CreateAssessmentCodeDto,
  ): Promise<AdminCreateAssessmentCodeResponse> {
    await this.validateToken(req);
    const username = this.getAdminUsername(req);
    return this.adminService.createAssessmentCode(dto, username);
  }

  @Get('assessment-codes')
  async listAssessmentCodes(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('scaleKey') scaleKey?: string,
    @Query('status') status?: string,
  ): Promise<AdminListAssessmentCodesResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listAssessmentCodes(
      pageNum,
      pageSizeNum,
      scaleKey || undefined,
      status || undefined,
    );
  }

  @Delete('assessment-codes/:id')
  async deleteAssessmentCode(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.deleteAssessmentCode(id);
    return { success: true };
  }

  @Get('patient-assessed-scales')
  async getPatientAssessedScales(
    @Req() req: Request,
    @Query('patientKey') patientKey?: string,
  ): Promise<GetPatientAssessedScalesResponse> {
    await this.validateToken(req);
    if (!patientKey) {
      return { assessedScales: [] };
    }
    const scales = await this.adminService.getPatientAssessedScales(patientKey);
    return { assessedScales: scales };
  }

  // ===== Assessment Tasks =====

  @Get('tasks')
  async listTasks(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<AssessmentTaskListResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listTasks(pageNum, pageSizeNum);
  }

  @Post('tasks')
  async createTask(
    @Req() req: Request,
    @Body() dto: CreateTaskDto,
  ): Promise<{ id: string }> {
    await this.validateToken(req);
    return this.adminService.createTask(dto);
  }

  @Get('tasks/:id')
  async getTask(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<AssessmentTask & { recordCount: number }> {
    await this.validateToken(req);
    return this.adminService.getTask(id);
  }

  @Put('tasks/:id')
  async updateTask(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<{ id: string }> {
    await this.validateToken(req);
    return this.adminService.updateTask(id, dto);
  }

  @Delete('tasks/:id')
  async deleteTask(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.deleteTask(id);
    return { success: true };
  }

  @Get('tasks/:id/records')
  async listTaskRecords(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<{ items: TaskResultItem[]; total: number; page: number; pageSize: number }> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listTaskRecords(id, pageNum, pageSizeNum);
  }

  @Get('tasks/:id/participants')
  async listTaskParticipants(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<TaskParticipantListResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listTaskParticipants(id, pageNum, pageSizeNum);
  }

  @Get('tasks/:taskId/records/:participantKey/assessments')
  async getTaskParticipantAssessments(
    @Req() req: Request,
    @Param('taskId') taskId: string,
    @Param('participantKey') participantKey: string,
  ): Promise<TaskParticipantAssessmentsResponse> {
    await this.validateToken(req);
    return this.adminService.getTaskParticipantAssessments(taskId, participantKey);
  }

  @Delete('tasks/:taskId/participants/:participantKey')
  async deleteTaskParticipant(
    @Req() req: Request,
    @Param('taskId') taskId: string,
    @Param('participantKey') participantKey: string,
  ): Promise<{ success: boolean; deletedCount: number }> {
    await this.validateToken(req);
    return this.adminService.deleteTaskParticipant(taskId, participantKey);
  }

  @Get('clinic/records')
  async listClinicRecords(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
  ): Promise<ClinicRecordListResponse> {
    await this.validateToken(req);
    return this.clinicService.listAllForAdmin({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      department,
    });
  }

  @Post('clinic/records')
  async createClinicRecord(
    @Req() req: Request,
    @Body() dto: CreateClinicRecordRequest,
  ): Promise<{ id: string }> {
    await this.validateToken(req);
    return this.clinicService.createForAdmin(dto);
  }

  @Get('clinic/records/:id')
  async getClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<ClinicRecord> {
    await this.validateToken(req);
    return this.clinicService.getById(id);
  }

  @Patch('clinic/records/:id')
  async updateClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    await this.validateToken(req);
    await this.clinicService.updateByAdmin(id, dto);
  }

  @Delete('clinic/records/:id')
  async deleteClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.validateToken(req);
    await this.clinicService.deleteByAdmin(id);
  }

  @Post('clinic/records/batch-delete')
  async batchDeleteClinicRecords(
    @Req() req: Request,
    @Body() dto: BatchDeleteClinicRecordsRequest,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    await this.validateToken(req);
    return this.clinicService.batchDeleteByAdmin(dto.ids);
  }

  // ====================== 邮件模板管理 ======================

  @Get('email/templates')
  async listEmailTemplates(
    @Req() req: Request,
  ): Promise<EmailTemplateListResponse> {
    await this.validateToken(req);
    const items = await this.mailService.listTemplates();
    return { items };
  }

  @Get('email/templates/:id')
  async getEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailTemplate> {
    await this.validateToken(req);
    const tpl = await this.mailService.getTemplate(id);
    if (!tpl) throw new NotFoundException('模板不存在');
    return tpl;
  }

  @Post('email/templates')
  async createEmailTemplate(
    @Req() req: Request,
    @Body() dto: CreateEmailTemplateDto,
  ): Promise<EmailTemplate> {
    await this.validateToken(req);
    return this.mailService.createTemplate(dto);
  }

  @Patch('email/templates/:id')
  async updateEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateEmailTemplateDto,
  ): Promise<EmailTemplate> {
    await this.validateToken(req);
    return this.mailService.updateTemplate(id, dto);
  }

  @Post('email/templates/:id/test-send')
  async testSendEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: TestEmailSendDto,
  ): Promise<EmailSendResult> {
    await this.validateToken(req);
    return this.mailService.testSendTemplate(id, dto.recipient, dto.data);
  }

  @Post('email/templates/:id/toggle')
  async toggleEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailTemplate> {
    await this.validateToken(req);
    return this.mailService.toggleTemplate(id);
  }

  // ====================== 发送记录 ======================

  @Get('email/logs')
  async listEmailLogs(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('documentType') documentType?: string,
    @Query('status') status?: EmailLogStatus,
    @Query('recipientEmail') recipientEmail?: string,
  ): Promise<EmailLogListResponse> {
    await this.validateToken(req);
    return this.mailService.listLogs({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      documentType,
      status,
      recipientEmail,
    });
  }

  @Post('email/logs/:id/resend')
  async resendEmailLog(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailSendResult> {
    await this.validateToken(req);
    return this.mailService.resendLog(id);
  }

  // ====================== 患者联系邮箱 ======================

  @Get('email/patient-emails')
  async listPatientEmails(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
  ): Promise<PatientEmailListResponse> {
    await this.validateToken(req);
    return this.mailService.listPatientEmails({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      patientName,
    });
  }

  @Post('email/patient-emails')
  async upsertPatientEmail(
    @Req() req: Request,
    @Body() dto: UpsertPatientEmailDto,
  ): Promise<PatientEmailItem> {
    await this.validateToken(req);
    return this.mailService.upsertPatientEmail(dto);
  }

  @Delete('email/patient-emails/:patientKey')
  async clearPatientEmail(
    @Req() req: Request,
    @Param('patientKey') patientKey: string,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.mailService.clearPatientEmail(patientKey);
    return { success: true };
  }

  // ====================== 自动发送规则 ======================

  @Get('email/rules')
  async listEmailRules(
    @Req() req: Request,
  ): Promise<EmailRuleListResponse> {
    await this.validateToken(req);
    return this.mailService.listRules();
  }

  @Patch('email/rules/:id')
  async updateEmailRule(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateEmailRuleDto,
  ) {
    await this.validateToken(req);
    return this.mailService.updateRule(id, dto);
  }

  private async validateToken(req: Request): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('未提供有效的认证令牌');
    }

    const token = authHeader.slice(7);
    const valid = await this.adminService.verifyToken(token);
    if (!valid) {
      throw new UnauthorizedException('认证令牌无效或已过期');
    }
  }

  private getAdminUsername(req: Request): string {
    const token = req.headers.authorization?.slice(7) ?? '';
    // 从 session 中查用户名（简单降级，单管理员场景直接用常量）
    return ADMIN_USERNAME_FALLBACK;
  }
}

const ADMIN_USERNAME_FALLBACK = 'XYH';
