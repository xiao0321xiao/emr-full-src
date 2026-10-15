import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  GetAssessmentResponse,
} from '@shared/api.interface';

@Controller('api/assessments')
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  @Post()
  async create(
    @Body() dto: CreateAssessmentRequest,
  ): Promise<CreateAssessmentResponse> {
    const id = await this.assessmentService.create(dto);
    return { id };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<GetAssessmentResponse> {
    return this.assessmentService.findOne(id);
  }
}
