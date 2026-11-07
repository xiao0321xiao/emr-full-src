import { Controller, Get, Query } from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('api/email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Get('test')
  async test(@Query('to') to: string): Promise<{ success: boolean }> {
    return this.emailService.sendTestEmail(to || 'test@example.com');
  }
}
