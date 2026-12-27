import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { PatientPortalService } from './patient-portal.service';

@Controller('api/patient-portal')
export class PatientPortalController {
  constructor(private readonly service: PatientPortalService) {}

  /** 患者端门诊病历自助查询：按姓名（可带身份证收敛）只读取本人病历 */
  @Get('clinic-records')
  clinicRecords(@Query('name') name: string, @Query('idCard') idCard?: string) {
    return this.service.listClinicRecords(String(name || ''), idCard);
  }

  @Post('auth/send-code')
  sendCode(@Body() body: Record<string, unknown>) {
    return this.service.sendCode(String(body?.email || ''), String(body?.name || ''));
  }

  @Post('auth/register')
  register(@Body() body: Record<string, unknown>) {
    return this.service.register(body || {});
  }

  @Post('auth/login')
  login(@Body() body: Record<string, unknown>) {
    return this.service.login(String(body?.email || ''), String(body?.password || ''));
  }

  @Get('accounts')
  list() {
    return this.service.list();
  }

  @Post('accounts')
  create(@Body() body: Record<string, unknown>) {
    return this.service.create(body || {});
  }

  /** 会话状态：账号被停用后前端轮询到这里后立即踢出并弹窗 */
  @Get('accounts/:id/session-state')
  async sessionState(@Param('id') id: string) {
    return this.service.getAccountSessionState(id);
  }

  @Get('accounts/:id/patients')
  listPatients(@Param('id') id: string) {
    return this.service.listPatients(id);
  }

  @Post('accounts/:id/patients')
  bindPatient(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.service.bindPatient(id, body || {});
  }

  @Patch('accounts/:id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.service.update(id, body || {});
  }

  @Delete('accounts/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
