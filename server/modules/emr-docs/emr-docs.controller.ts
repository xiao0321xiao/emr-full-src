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
import type { Request } from 'express';
import { EmrDocsService } from './emr-docs.service';
import type {
  DocRecord,
  ListDocRecordsResponse,
  CreateDocRecordRequest,
  CreateDocRecordResponse,
  UpdateDocRecordRequest,
} from '@shared/api.interface';

@Controller('api/emr-docs')
export class EmrDocsController {
  constructor(private readonly emrDocsService: EmrDocsService) {}

  @Get()
  async list(
    @Query('patientId') patientId?: string,
    @Query('docId') docId?: string,
  ): Promise<ListDocRecordsResponse> {
    const [items, total] = await Promise.all([
      this.emrDocsService.list({
        patientId: patientId || undefined,
        docId: docId || undefined,
      }),
      this.emrDocsService.count({
        patientId: patientId || undefined,
        docId: docId || undefined,
      }),
    ]);
    return { items, total };
  }

  @Get('templates')
  async templates(): Promise<{ items: Array<{ docId: string; richHtml: string }>; total: number }> {
    const items = await this.emrDocsService.listTemplates();
    return { items, total: items.length };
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
}
