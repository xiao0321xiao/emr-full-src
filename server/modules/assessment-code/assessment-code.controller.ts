import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AssessmentCodeService } from './assessment-code.service';
import type {
  CreateSingleCodeRequest,
  CreateBatchCodeRequest,
  VerifyAssessmentCodeRequest,
  VerifyAssessmentCodeResponse,
  UseAssessmentCodeRequest,
  AssessmentCodeListParams,
  AssessmentCodeListResponse,
  RenewAssessmentCodeRequest,
  AssessmentCodeRecord,
} from '@shared/api.interface';

@Controller('api/assessment-codes')
export class AssessmentCodeController {
  constructor(private readonly service: AssessmentCodeService) {}

  @Post('single')
  async createSingle(
    @Req() req: Request,
    @Body() dto: CreateSingleCodeRequest,
  ): Promise<AssessmentCodeRecord> {
    const userName = req.userContext?.userName;
    return this.service.createSingle(dto, userName);
  }

  @Post('batch')
  async createBatch(
    @Req() req: Request,
    @Body() dto: CreateBatchCodeRequest,
  ): Promise<{ batchId: string; count: number; codes: AssessmentCodeRecord[] }> {
    const userName = req.userContext?.userName;
    return this.service.createBatch(dto, userName);
  }

  @Post('verify')
  @HttpCode(200)
  async verify(
    @Body() dto: VerifyAssessmentCodeRequest,
  ): Promise<VerifyAssessmentCodeResponse> {
    return this.service.verify(dto.code);
  }

  @Post('use')
  @HttpCode(200)
  async use(@Body() dto: UseAssessmentCodeRequest): Promise<{ success: boolean }> {
    await this.service.useCode(dto);
    return { success: true };
  }

  @Get()
  async list(
    @Query() query: AssessmentCodeListParams,
  ): Promise<AssessmentCodeListResponse> {
    return this.service.list(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<AssessmentCodeRecord> {
    return this.service.findOne(id);
  }

  @Patch(':id/void')
  async voidCode(@Param('id') id: string): Promise<AssessmentCodeRecord> {
    return this.service.voidCode(id);
  }

  @Patch(':id/renew')
  async renew(
    @Param('id') id: string,
    @Body() dto: RenewAssessmentCodeRequest,
  ): Promise<AssessmentCodeRecord> {
    return this.service.renew(id, dto.expiresAt);
  }

  @Get('batch/:batchId/list')
  async listByBatch(
    @Param('batchId') batchId: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<AssessmentCodeListResponse> {
    return this.service.list({
      batchId,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }
}
