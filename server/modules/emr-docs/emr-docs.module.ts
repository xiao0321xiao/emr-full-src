import { Module } from '@nestjs/common';
import { EmrDocsController } from './emr-docs.controller';
import { EmrTemplatesController } from './emr-templates.controller';
import { EmrDocsService } from './emr-docs.service';

@Module({
  controllers: [EmrDocsController, EmrTemplatesController],
  providers: [EmrDocsService],
})
export class EmrDocsModule {}
