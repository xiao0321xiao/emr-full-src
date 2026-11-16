import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { SyncService } from './sync.service';

@Controller('api/sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('export-all')
  async exportAll() {
    return this.syncService.exportAll();
  }

  @Post('import')
  async importData(@Body() body: any) {
    return this.syncService.applyImport(body);
  }

  @Get('changes')
  async getChanges(@Query('since') since: string) {
    return this.syncService.getChanges(since);
  }
}
