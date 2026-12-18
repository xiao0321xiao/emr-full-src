import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { PortalService } from './portal.service';

@Controller('api/portal')
export class PortalController {
  constructor(private readonly portalService: PortalService) {}

  @Get('service-requests')
  list(@Query('patientName') patientName?: string) {
    return this.portalService.list(patientName);
  }

  @Post('service-requests')
  create(@Body() body: Record<string, unknown>) {
    return this.portalService.create({
      serviceKey: body?.serviceKey as string,
      serviceTitle: body?.serviceTitle as string,
      patientName: body?.patientName as string,
      patientNo: body?.patientNo as string,
      phone: body?.phone as string,
      values: (body?.values || {}) as Record<string, string>,
    });
  }

  @Patch('service-requests/:id')
  update(@Param('id') id: string, @Body() body: { reply?: string; status?: string }) {
    return this.portalService.update(id, body || {});
  }
}
