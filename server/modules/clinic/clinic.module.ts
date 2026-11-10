import { Module } from '@nestjs/common';
import { ClinicController, ClinicPatientsController } from './clinic.controller';
import { ClinicService } from './clinic.service';

@Module({
  controllers: [ClinicController, ClinicPatientsController],
  providers: [ClinicService],
  exports: [ClinicService],
})
export class ClinicModule {}
