import { Module } from '@nestjs/common';
import { HisController } from './his.controller';
import { HisService } from './his.service';
import { MailModule } from '../mail/mail.module';
import { DbHealthModule } from '../db-health/db-health.module';

@Module({
  imports: [MailModule, DbHealthModule],
  controllers: [HisController],
  providers: [HisService],
  exports: [HisService],
})
export class HisModule {}
