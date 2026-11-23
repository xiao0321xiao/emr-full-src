import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Req,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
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
  ChangePasswordRequest,
  ChangePasswordResponse,
} from '@shared/api.interface';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  async register(@Body() dto: UserRegisterRequest): Promise<UserRegisterResponse> {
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

  @Put('password')
  async changePassword(
    @Req() req: Request,
    @Body() dto: ChangePasswordRequest,
  ): Promise<ChangePasswordResponse> {
    const userId = await this.validateToken(req);
    return this.usersService.changePassword(userId, dto);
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
}
