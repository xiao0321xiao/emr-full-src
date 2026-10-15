import { Module } from '@nestjs/common';
import { AssessmentController } from './assessment.controller';
import { TaskController } from './task.controller';
import { AssessmentService } from './assessment.service';
import { AppSettingsModule } from '../app-settings/app-settings.module';

@Module({
  imports: [AppSettingsModule],
  controllers: [AssessmentController, TaskController],
  providers: [AssessmentService],
})
export class AssessmentModule {}
