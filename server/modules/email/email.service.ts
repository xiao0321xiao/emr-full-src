import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendTestEmail(to: string): Promise<{ success: boolean }> {
    this.logger.log(`sendTestEmail to=${to}`);
    return { success: true };
  }
}
