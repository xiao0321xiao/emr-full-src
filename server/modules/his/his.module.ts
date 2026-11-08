import { Module } from '@nestjs/common';
import { HisController } from './his.controller';
import { HisService } from './his.service';
import { PatientModule } from '../patient/patient.module';

@Module({
  imports: [PatientModule],
  controllers: [HisController],
  providers: [HisService],
  exports: [HisService],
})
export class HisModule {}
