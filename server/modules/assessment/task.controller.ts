import { Controller, Get, Param, Post, Body, NotFoundException, UnauthorizedException, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AssessmentService } from './assessment.service';
import { AppSettingsService } from '../app-settings/app-settings.service';
import { UsersService } from '../users/users.service';
import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  AssessmentTask,
  TaskSubmitAssessmentRequest,
  ReliabilityResult,
} from '@shared/api.interface';

class SubmitTaskDto implements TaskSubmitAssessmentRequest {
  @IsString()
  @IsNotEmpty()
  taskId!: string;

  @IsString()
  @IsNotEmpty()
  scaleKey!: string;

  @IsString()
  @IsNotEmpty()
  scaleName!: string;

  @IsString()
  @IsNotEmpty()
  userName!: string;

  @IsString()
  gender!: string;

  @IsString()
  age!: string;

  @IsString()
  education!: string;

  @IsString()
  maritalStatus!: string;

  @IsBoolean()
  isAnonymous!: boolean;

  @IsArray()
  @IsNumber({}, { each: true })
  answers!: number[];

  @IsNumber()
  totalScore!: number;

  @IsObject()
  factorScores!: Record<string, number>;

  @IsString()
  resultLevel!: string;

  @IsString()
  resultDiagnosis!: string;

  @IsString()
  resultSuggestion!: string;

  @IsOptional()
  @IsString()
  symptomDescription?: string;

  @IsOptional()
  reliability!: ReliabilityResult | null;

  @IsNumber()
  durationMs!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  participantKey!: string;
}

@Controller('api/tasks')
export class TaskController {
  constructor(
    private readonly assessmentService: AssessmentService,
    private readonly appSettingsService: AppSettingsService,
    private readonly usersService: UsersService,
  ) {}

  private async enforceLoginIfRequired(req: Request): Promise<void> {
    const settings = await this.appSettingsService.getPublicSettings();
    if (!settings.requireLogin) return;
    const token = req.headers['x-app-user-token'];
    if (!token || typeof token !== 'string') {
      throw new UnauthorizedException('请先登录或注册后再参与测评');
    }
    const userId = await this.usersService.verifyToken(token);
    if (!userId) {
      throw new UnauthorizedException('请先登录或注册后再参与测评');
    }
  }

  @Get(':id')
  async getTask(@Req() req: Request, @Param('id') id: string): Promise<AssessmentTask> {
    await this.enforceLoginIfRequired(req);
    return this.assessmentService.getActiveTask(id);
  }

  @Post(':id/submit')
  async submit(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: SubmitTaskDto,
  ): Promise<{ assessmentId: string }> {
    await this.enforceLoginIfRequired(req);
    if (id !== dto.taskId) {
      throw new NotFoundException('任务ID不匹配');
    }
    const appUserToken = req.headers['x-app-user-token'];
    const token = typeof appUserToken === 'string' ? appUserToken : undefined;
    return this.assessmentService.submitTaskAssessment(dto, token);
  }
}
