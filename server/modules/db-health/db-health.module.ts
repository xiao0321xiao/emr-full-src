import { Module } from '@nestjs/common';
import { DbRetryService } from './db-retry.service';
import { DbHealthController } from './db-health.controller';

@Module({
  controllers: [DbHealthController],
  providers: [DbRetryService],
  exports: [DbRetryService],
})
export class DbHealthModule {}
