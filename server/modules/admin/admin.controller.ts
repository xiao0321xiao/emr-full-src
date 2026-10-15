import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AdminService } from './admin.service';
import type {
  AdminListAssessmentsResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminSettingsResponse,
  AdminUpdateSettingsRequest,
  GetAssessmentResponse,
} from '@shared/api.interface';

@Controller('api/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  async login(@Body() dto: AdminLoginRequest): Promise<AdminLoginResponse> {
    return this.adminService.login(dto.username, dto.password);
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
}
