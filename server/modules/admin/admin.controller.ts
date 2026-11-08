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
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AdminService } from './admin.service';
import { ClinicService } from '../clinic/clinic.service';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsBoolean,
  IsArray,
  IsOptional,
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
  UpdateClinicRecordRequest,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  AdminUserAccountListResponse,
  CreateAdminUserRequest,
  BusinessUserAccountListResponse,
  CreateBusinessUserRequest,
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

class CreateAdminUserDto implements CreateAdminUserRequest {
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(50)
  username!: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MaxLength(100)
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  realName?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  role?: string[];
}

class CreateBusinessUserDto implements CreateBusinessUserRequest {
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(50)
  username!: string;

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MaxLength(100)
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  realName?: string;

  @IsArray()
  @IsString({ each: true })
  role!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  empNo?: string;
}

class UpdateAdminPasswordDto {
  @IsString()
  @IsNotEmpty({ message: '新密码不能为空' })
  @MaxLength(100)
  newPassword!: string;
}

class UpdateAdminStatusDto {
  @IsBoolean()
  isActive!: boolean;
}

@Controller('api/admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly clinicService: ClinicService,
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

  // ===== Admin Users =====

  @Get('admin-users')
  async listAdminUsers(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<AdminUserAccountListResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listAdminUsers(pageNum, pageSizeNum);
  }

  @Post('admin-users')
  async createAdminUser(
    @Req() req: Request,
    @Body() dto: CreateAdminUserDto,
  ): Promise<{ id: string }> {
    await this.validateToken(req);
    return this.adminService.createAdminUser(dto);
  }

  @Patch('admin-users/:id/password')
  async updateAdminPassword(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateAdminPasswordDto,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.updateAdminPassword(id, dto.newPassword);
    return { success: true };
  }

  @Patch('admin-users/:id/status')
  async updateAdminStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateAdminStatusDto,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    const currentUsername = await this.getCurrentAdminUsername(req);
    await this.adminService.updateAdminStatus(id, dto.isActive, currentUsername);
    return { success: true };
  }

  // ===== Business Users =====

  @Get('business-users')
  async listBusinessUsers(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('role') role?: string,
  ): Promise<BusinessUserAccountListResponse> {
    await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 20;
    return this.adminService.listBusinessUsers(pageNum, pageSizeNum, role);
  }

  @Post('business-users')
  async createBusinessUser(
    @Req() req: Request,
    @Body() dto: CreateBusinessUserDto,
  ): Promise<{ id: string }> {
    await this.validateToken(req);
    return this.adminService.createBusinessUser(dto);
  }

  @Patch('business-users/:id/password')
  async updateBusinessUserPassword(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateAdminPasswordDto,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.updateBusinessUserPassword(id, dto.newPassword);
    return { success: true };
  }

  @Patch('business-users/:id/status')
  async updateBusinessUserStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateAdminStatusDto,
  ): Promise<{ success: boolean }> {
    await this.validateToken(req);
    await this.adminService.updateBusinessUserStatus(id, dto.isActive);
    return { success: true };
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
    @Query('patientKey') patientKey?: string,
  ): Promise<ClinicRecordListResponse> {
    await this.validateToken(req);
    return this.clinicService.listAllForAdmin({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      department,
      patientKey,
    });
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

  private async getCurrentAdminUsername(req: Request): Promise<string> {
    const token = req.headers.authorization?.slice(7) ?? '';
    return this.adminService.getAdminUsernameByToken(token);
  }
}
