import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { MailModule } from '../mail/mail.module';
import { AdminModule } from '../admin/admin.module';

@Module({
  imports: [MailModule, AdminModule],
  controllers: [UsersController],
  providers: [UsersService],
   exports: [UsersService],
 })

 export class UsersModule {}
