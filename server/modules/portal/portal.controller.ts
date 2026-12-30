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

  /** 医生端提醒邮箱：患者发来图文消息时自动转发到这里 */
  @Get('doctor-notify-email')
  doctorNotifyEmail() {
    return { email: this.portalService.getDoctorNotifyEmail() };
  }

  @Get('notify-email')
  notifyEmail(@Query('patientNo') patientNo?: string, @Query('patientName') patientName?: string) {
    return this.portalService.getReplyNotifyEmail({ patientNo, patientName });
  }

  @Get('notify-status')
  notifyStatus(@Query('patientNo') patientNo?: string, @Query('patientName') patientName?: string) {
    return this.portalService.getNotifyStatus({ patientNo, patientName });
  }

  /** 全科停诊开关：患者端据此显示「停诊中 / 不可预约」 */
  @Get('service-status')
  serviceStatus() {
    return this.portalService.getServiceStatus();
  }

  @Post('service-status')
  setServiceStatus(@Body() body: { suspended?: boolean; reason?: string; updatedBy?: string }) {
    return this.portalService.setServiceStatus(body || {});
  }

  @Get('restriction')
  restriction(
    @Query('patientName') patientName?: string,
    @Query('patientNo') patientNo?: string,
    @Query('phone') phone?: string,
    @Query('patientId') patientId?: string,
    @Query('accountId') accountId?: string,
    @Query('idCard') idCard?: string,
  ) {
    return this.portalService.getRestriction({ patientName, patientNo, phone, patientId, accountId, idCard });
  }

  @Post('consult-threads/:id/reject')
  rejectConsult(
    @Param('id') id: string,
    @Body() body: { reason?: string; doctorName?: string; refundFee?: boolean },
  ) {
    return this.portalService.rejectConsultThread(id, body || {});
  }

  @Post('consult-threads/:id/grant-messages')
  grantConsultMessages(
    @Param('id') id: string,
    @Body() body: { extra?: number; doctorName?: string; note?: string },
  ) {
    return this.portalService.grantConsultMessages(id, body || {});
  }

  @Post('consult-threads/:id/cancel-reject')
  cancelRejectConsult(
    @Param('id') id: string,
    @Body() body: { doctorName?: string },
  ) {
    return this.portalService.cancelConsultReject(id, body || {});
  }

  @Get('consult-threads')
  listConsults(@Query('patientName') patientName?: string) {
    return this.portalService.listConsults(patientName);
  }

  @Get('consult-threads/:id')
  getConsult(@Param('id') id: string) {
    return this.portalService.getConsult(id);
  }

  @Post('consult-threads')
  createConsult(@Body() body: Record<string, unknown>) {
    return this.portalService.createConsult({
      patientName: body?.patientName as string,
      patientNo: body?.patientNo as string,
      phone: body?.phone as string,
      dept: body?.dept as string,
      service: body?.service as string,
      doctorName: body?.doctorName as string,
      subject: body?.subject as string,
      symptom: body?.symptom as string,
    });
  }

  @Post('consult-threads/:id/messages')
  appendConsultMessage(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.portalService.appendConsultMessage(id, {
      sender: body?.sender as string,
      text: body?.text as string,
      senderName: body?.senderName as string,
      image: body?.image as string,
      images: Array.isArray(body?.images) ? (body.images as string[]) : undefined,
      videos: Array.isArray(body?.videos) ? (body.videos as string[]) : undefined,
      report: (body?.report as Record<string, unknown>) || undefined,
    });
  }

  /* 医生撤回自己发出的消息 */
  @Post('consult-threads/:id/messages/:msgId/recall')
  recallConsultMessage(@Param('id') id: string, @Param('msgId') msgId: string) {
    return this.portalService.recallConsultMessage(id, msgId);
  }
}
