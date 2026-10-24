import { Controller, Post, Get, Body, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AssessmentService } from './assessment.service';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
  ClinicAssessmentResult,
} from '@shared/api.interface';

@Controller('api/assessments')
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateAssessmentRequest,
  ): Promise<CreateAssessmentResponse> {
    const appUserToken = req.headers['x-app-user-token'];
    const token = typeof appUserToken === 'string' ? appUserToken : undefined;
    const id = await this.assessmentService.create(dto, token);
    return { id };
  }

  @Get('by-clinic-record/:clinicRecordId')
  async findByClinicRecordId(
    @Param('clinicRecordId') clinicRecordId: string,
  ): Promise<ClinicAssessmentResult[]> {
    return this.assessmentService.findByClinicRecordId(clinicRecordId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<GetAssessmentResponse> {
    return this.assessmentService.findOne(id);
  }
}
