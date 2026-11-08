import { Module } from '@nestjs/common';
import { AssessmentCodeController } from './assessment-code.controller';
import { AssessmentCodeService } from './assessment-code.service';

@Module({
  controllers: [AssessmentCodeController],
  providers: [AssessmentCodeService],
})
export class AssessmentCodeModule {}
