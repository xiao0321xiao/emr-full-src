import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { Request } from 'express';
import { ClinicService } from './clinic.service';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
} from '@shared/api.interface';

@Controller('api/clinic/records')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) {}

  @NeedLogin()
  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateClinicRecordRequest,
  ): Promise<{ id: string }> {
    const { userId } = req.userContext;
    return this.clinicService.create(userId, dto);
  }

  @NeedLogin()
  @Get('mine')
  async listMine(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
  ): Promise<ClinicRecordListResponse> {
    const { userId } = req.userContext;
    return this.clinicService.listByUser(userId, {
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      department,
    });
  }

  @NeedLogin()
  @Get(':id')
  async getOne(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<ClinicRecord> {
    const { userId } = req.userContext;
    const record = await this.clinicService.getById(id);
    if (record.userId !== userId) {
      throw new NotFoundException('病历不存在');
    }
    return record;
  }

  @NeedLogin()
  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const { userId } = req.userContext;
    await this.clinicService.update(id, userId, dto);
  }

  @NeedLogin()
  @Delete(':id')
  async remove(@Req() req: Request, @Param('id') id: string): Promise<void> {
    const { userId } = req.userContext;
    await this.clinicService.delete(id, userId);
  }

  @NeedLogin()
  @Post('batch-delete')
  async batchRemove(
    @Req() req: Request,
    @Body() dto: BatchDeleteClinicRecordsRequest,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    const { userId } = req.userContext;
    return this.clinicService.batchDelete(dto.ids, userId);
  }
}
