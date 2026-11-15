import { Module } from '@nestjs/common';
import { ClinicController, ClinicPatientsController, ClinicCustomDiagnosesController } from './clinic.controller';
import { ClinicService } from './clinic.service';
import { DbHealthModule } from '../db-health/db-health.module';

@Module({
  imports: [DbHealthModule],
  controllers: [ClinicController, ClinicPatientsController, ClinicCustomDiagnosesController],
  providers: [ClinicService],
  exports: [ClinicService],
})
export class ClinicModule {}
