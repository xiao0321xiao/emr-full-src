import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { PatientPortalService } from './patient-portal.service';

@Controller('api/patient-portal')
export class PatientPortalController {
  constructor(private readonly patientPortalService: PatientPortalService) {}

  @Post('auth/login')
  login(@Body() body: { email?: string; password?: string }) {
    return this.patientPortalService.login(body || {});
  }

  @Post('auth/register')
  register(@Body() body: Record<string, string>) {
    return this.patientPortalService.register(body || {});
  }

  @Post('auth/send-code')
  sendCode(@Body() body: { email?: string; name?: string }) {
    return this.patientPortalService.sendCode(body || {});
  }

  @Get('accounts')
  accounts() {
    return this.patientPortalService.listAccounts();
  }

  @Post('accounts')
  create(@Body() body: Record<string, string>) {
    return this.patientPortalService.createAccount(body || {});
  }

  @Patch('accounts/:id')
  update(@Param('id') id: string, @Body() body: Record<string, string>) {
    return this.patientPortalService.updateAccount(id, body || {});
  }

  @Delete('accounts/:id')
  remove(@Param('id') id: string) {
    return this.patientPortalService.deleteAccount(id);
  }
}
