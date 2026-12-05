import { Controller, Post, Get, Delete, Body, Param, Req, Query } from '@nestjs/common';
import type { Request } from 'express';
import { AssessmentService } from './assessment.service';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
  GetAssessmentCodeResponse,
  ClinicAssessmentResult,
  SearchAssessmentsResponse,
  GetCompletedScaleKeysResponse,
  GetAssessmentBatchResponse,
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

  @Get()
  async search(
    @Query('userName') userName?: string,
    @Query('scaleKey') scaleKey?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<SearchAssessmentsResponse> {
    const pageNum = page ? Number(page) : 1;
    const pageSizeNum = pageSize ? Number(pageSize) : 20;
    return this.assessmentService.search(
      userName || undefined,
      scaleKey || undefined,
      pageNum,
      pageSizeNum,
    );
  }

  @Get('unlinked')
  async listUnlinked(
    @Query('userName') userName?: string,
  ): Promise<ClinicAssessmentResult[]> {
    return this.assessmentService.listUnlinkedByUserName(userName || '');
  }

  @Post(':id/link')
  async linkToClinicRecord(
    @Param('id') id: string,
    @Body() body: { clinicRecordId?: string },
  ): Promise<{ linked: boolean }> {
    const linked = await this.assessmentService.linkToClinicRecord(id, body.clinicRecordId || '');
    return { linked };
  }

  @Post(':id/unlink')
  async unlinkFromClinicRecord(
    @Param('id') id: string,
    @Body() body: { clinicRecordId?: string },
  ): Promise<{ unlinked: boolean }> {
    const unlinked = await this.assessmentService.unlinkFromClinicRecord(id, body.clinicRecordId || '');
    return { unlinked };
  }

  @Delete(':id/redo')
  async deleteForRedo(
    @Param('id') id: string,
    @Query('clinicRecordId') clinicRecordId?: string,
  ): Promise<{ deleted: boolean }> {
    if (!clinicRecordId) {
      return { deleted: false };
    }
    const deleted = await this.assessmentService.deleteForClinicRecord(id, clinicRecordId);
    return { deleted };
  }

  @Get('by-clinic-record/:clinicRecordId')
  async findByClinicRecordId(
    @Param('clinicRecordId') clinicRecordId: string,
  ): Promise<ClinicAssessmentResult[]> {
    return this.assessmentService.findByClinicRecordId(clinicRecordId);
  }

  @Get('completed-scales')
  async getCompletedScaleKeys(
    @Query('clinicRecordId') clinicRecordId?: string,
    @Query('userName') userName?: string,
    @Query('gender') gender?: string,
    @Query('age') age?: string,
    @Query('scales') scales?: string,
    @Query('code') code?: string,
  ): Promise<GetCompletedScaleKeysResponse> {
    const scaleKeys = scales
      ? scales.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const keys = await this.assessmentService.getCompletedScaleKeys({
      clinicRecordId,
      userName,
      gender,
      age,
      scaleKeys,
      code,
    });
    return { scaleKeys: keys };
  }

  @Get('codes/batch/:batchId')
  async getBatch(
    @Param('batchId') batchId: string,
  ): Promise<GetAssessmentBatchResponse> {
    return this.assessmentService.getAssessmentBatch(batchId);
  }

  @Get('codes/:code')
  async getCode(
    @Param('code') code: string,
  ): Promise<GetAssessmentCodeResponse> {
    return this.assessmentService.getAssessmentCode(code);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<GetAssessmentResponse> {
    return this.assessmentService.findOne(id);
  }
}
