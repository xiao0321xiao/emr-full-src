import { Controller, Get, Post, Body, Param, NotFoundException } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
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
  constructor(private readonly assessmentService: AssessmentService) {}

  @Get(':id')
  async getTask(@Param('id') id: string): Promise<AssessmentTask> {
    return this.assessmentService.getActiveTask(id);
  }

  @Post(':id/submit')
  async submit(
    @Param('id') id: string,
    @Body() dto: SubmitTaskDto,
  ): Promise<{ assessmentId: string }> {
    if (id !== dto.taskId) {
      throw new NotFoundException('任务ID不匹配');
    }
    return this.assessmentService.submitTaskAssessment(dto);
  }
}
