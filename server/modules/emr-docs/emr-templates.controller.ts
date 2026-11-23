import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { EmrDocsService } from './emr-docs.service';

@Controller('api/emr-templates')
export class EmrTemplatesController {
  constructor(private readonly emrDocsService: EmrDocsService) {}

  @Get()
  async list(): Promise<{ items: Record<string, unknown>[]; total: number }> {
    const items = await this.emrDocsService.listEmrTemplates();
    return { items, total: items.length };
  }

  @Post()
  async create(@Body() dto: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.emrDocsService.createEmrTemplate(dto);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return this.emrDocsService.updateEmrTemplate(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ success: true }> {
    await this.emrDocsService.deleteEmrTemplate(id);
    return { success: true };
  }
}
