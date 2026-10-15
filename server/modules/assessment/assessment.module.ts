import { Module } from '@nestjs/common';
import { AssessmentController } from './assessment.controller';
import { TaskController } from './task.controller';
import { AssessmentService } from './assessment.service';

@Module({
  controllers: [AssessmentController, TaskController],
  providers: [AssessmentService],
})
export class AssessmentModule {}
