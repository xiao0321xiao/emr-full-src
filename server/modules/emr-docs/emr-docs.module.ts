import { Module } from '@nestjs/common';
import { EmrDocsController } from './emr-docs.controller';
import { EmrDocsService } from './emr-docs.service';

@Module({
  controllers: [EmrDocsController],
  providers: [EmrDocsService],
})
export class EmrDocsModule {}
