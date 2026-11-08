import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Req,
  Query,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
import { AdminService } from '../admin/admin.service';
import type {
  UserRegisterRequest,
  UserRegisterResponse,
  UserLoginRequest,
  UserLoginResponse,
  UserProfileResponse,
  UpdateUserProfileRequest,
  UserAssessmentsResponse,
  ForgotPasswordSendCodeRequest,
  ForgotPasswordSendCodeResponse,
  ForgotPasswordVerifyRequest,
  ForgotPasswordVerifyResponse,
  ForgotPasswordResetRequest,
  ForgotPasswordResetResponse,
} from '@shared/api.interface';

@Controller('api/users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly adminService: AdminService,
  ) {}

  @Post('register')
  async register(
    @Req() req: Request,
    @Body() dto: UserRegisterRequest,
  ): Promise<UserRegisterResponse> {
    await this.validateAdminToken(req);
    if (!dto.role || dto.role.length === 0) {
      dto.role = ['user'];
    }
    return this.usersService.register(dto);
  }

  @Post('login')
  async login(@Body() dto: UserLoginRequest): Promise<UserLoginResponse> {
    return this.usersService.login(dto);
  }

  @Post('forgot-password/send-code')
  async sendForgotPasswordCode(
    @Body() dto: ForgotPasswordSendCodeRequest,
  ): Promise<ForgotPasswordSendCodeResponse> {
    return this.usersService.sendForgotPasswordCode(dto);
  }

  @Post('forgot-password/verify-code')
  async verifyForgotPasswordCode(
    @Body() dto: ForgotPasswordVerifyRequest,
  ): Promise<ForgotPasswordVerifyResponse> {
    return this.usersService.verifyForgotPasswordCode(dto);
  }

  @Post('forgot-password/reset')
  async resetPassword(
    @Body() dto: ForgotPasswordResetRequest,
  ): Promise<ForgotPasswordResetResponse> {
    return this.usersService.resetPassword(dto);
  }

  @Get('me')
  async me(@Req() req: Request): Promise<UserProfileResponse> {
    const userId = await this.validateToken(req);
    return this.usersService.getProfile(userId);
  }

  @Put('profile')
  async updateProfile(
    @Req() req: Request,
    @Body() dto: UpdateUserProfileRequest,
  ): Promise<UserProfileResponse> {
    const userId = await this.validateToken(req);
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('assessments')
  async getAssessments(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<UserAssessmentsResponse> {
    const userId = await this.validateToken(req);
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 10;
    return this.usersService.getUserAssessments(userId, pageNum, pageSizeNum);
  }

  private async validateToken(req: Request): Promise<string> {
    const token = req.headers['x-app-user-token'];
    if (!token || typeof token !== 'string') {
      throw new UnauthorizedException('未提供有效的用户令牌');
    }

    const userId = await this.usersService.verifyToken(token);
    if (!userId) {
      throw new UnauthorizedException('用户令牌无效或已过期');
    }

    return userId;
  }

  private async validateAdminToken(req: Request): Promise<void> {
    const authHeader = req.headers['authorization'];
    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('需要管理员权限');
    }
    const token = authHeader.slice(7);
    const valid = await this.adminService.verifyToken(token);
    if (!valid) {
      throw new UnauthorizedException('管理员令牌无效或已过期');
    }
  }
}
