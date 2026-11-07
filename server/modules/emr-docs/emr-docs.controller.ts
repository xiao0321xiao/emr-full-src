import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { Request } from 'express';
import { EmrDocsService } from './emr-docs.service';
import type {
  DocRecord,
  ListDocRecordsResponse,
  CreateDocRecordRequest,
  CreateDocRecordResponse,
  UpdateDocRecordRequest,
  QcDocStatus,
} from '@shared/api.interface';

@Controller('api/emr-docs')
export class EmrDocsController {
  constructor(private readonly emrDocsService: EmrDocsService) {}

  @Get()
  async list(
    @Query('patientId') patientId?: string,
    @Query('patientKey') patientKey?: string,
    @Query('docId') docId?: string,
  ): Promise<ListDocRecordsResponse> {
    const items = await this.emrDocsService.list({
      patientId: patientId || undefined,
      patientKey: patientKey || undefined,
      docId: docId || undefined,
    });
    return { items };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<DocRecord> {
    return this.emrDocsService.findOne(id);
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateDocRecordRequest,
  ): Promise<CreateDocRecordResponse> {
    const userId = req.userContext?.userId;
    const id = await this.emrDocsService.create(dto, userId);
    return { id };
  }

  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateDocRecordRequest,
  ): Promise<{ success: boolean }> {
    const userId = req.userContext?.userId;
    await this.emrDocsService.update(id, dto, userId);
    return { success: true };
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.emrDocsService.remove(id);
    return { success: true };
  }

  @NeedLogin()
  @Get('qc/records')
  async listQc(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('doctorName') doctorName?: string,
  ): Promise<{ items: DocRecord[]; total: number; page: number; pageSize: number }> {
    const validStatus = status === 'pending' || status === 'reviewing' || status === 'approved' || status === 'rejected'
      ? status as QcDocStatus
      : undefined;
    const result = await this.emrDocsService.listQc({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      status: validStatus,
      keyword,
      doctorName,
    });
    return {
      items: result.items,
      total: result.total,
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
    };
  }

  @NeedLogin()
  @Post('qc/records/:id/approve')
  async approveQc(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: { comment?: string },
  ): Promise<{ success: boolean }> {
    const reviewer = req.userContext?.userName || undefined;
    await this.emrDocsService.approveQc(id, dto.comment, reviewer);
    return { success: true };
  }

  @NeedLogin()
  @Post('qc/records/:id/reject')
  async rejectQc(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: { comment: string },
  ): Promise<{ success: boolean }> {
    const reviewer = req.userContext?.userName || undefined;
    await this.emrDocsService.rejectQc(id, dto.comment, reviewer);
    return { success: true };
  }
}
