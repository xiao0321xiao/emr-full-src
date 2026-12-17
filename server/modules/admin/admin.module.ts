import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { ClinicModule } from '../clinic/clinic.module';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [ClinicModule, MailModule],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
