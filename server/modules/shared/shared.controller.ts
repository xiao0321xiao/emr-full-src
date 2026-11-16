import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsArray,
  IsObject,
  IsIn,
  IsNotEmpty,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SharedService } from './shared.service';
import { SharedTokenService } from './shared-token.service';
import { SharedTokenGuard, Public } from './shared-token.guard';
import type {
  SharedHealthResponse,
  SharedSnapshotResponse,
  SharedListPatientsResponse,
  SharedPatient,
  SharedListClinicRecordsResponse,
  SharedListAssessmentsResponse,
  SharedListEmrDocumentsResponse,
  SharedEmrDocument,
  SharedListTemplatesResponse,
  SharedPushBatchRequest,
  SharedPushBatchResponse,
  SharedApiToken,
  SharedCreateTokenResponse,
  SharedListTokensResponse,
  SharedEntityKind,
} from '@shared/api.interface';
import { SHARED_ENTITY_KINDS } from '@shared/api.interface';

// ========== DTOs ==========

class SnapshotQueryDto {
  @IsOptional()
  @IsString()
  since?: string;
}

class ListPatientsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @IsOptional()
  @IsString()
  q?: string;
}

class PushBatchEntityDto {
  @IsString()
  @IsIn(SHARED_ENTITY_KINDS)
  @IsNotEmpty()
  kind!: SharedEntityKind;

  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  updatedAt!: string;

  @IsObject()
  data!: Record<string, unknown>;
}

class PushBatchDto implements SharedPushBatchRequest {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PushBatchEntityDto)
  entities!: PushBatchEntityDto[];
}

class CreateTokenDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}

// ========== Controller ==========

@Controller('api/shared')
@UseGuards(SharedTokenGuard)
export class SharedController {
  constructor(
    private readonly sharedService: SharedService,
    private readonly sharedTokenService: SharedTokenService,
  ) {}

  // ========== Health ==========

  @Get('health')
  @Public()
  health(): SharedHealthResponse {
    return { ok: true, version: '1.0' };
  }

  // ========== Snapshot ==========

  @Get('snapshot')
  async getSnapshot(@Query() query: SnapshotQueryDto): Promise<SharedSnapshotResponse> {
    return this.sharedService.getSnapshot(query.since);
  }

  // ========== Push Batch ==========

  @Post('push-batch')
  @HttpCode(HttpStatus.OK)
  async pushBatch(@Body() dto: PushBatchDto): Promise<SharedPushBatchResponse> {
    return this.sharedService.pushBatch({ entities: dto.entities });
  }

  // ========== Patients ==========

  @Get('patients')
  async listPatients(
    @Query() query: ListPatientsQueryDto,
  ): Promise<SharedListPatientsResponse> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const { items, total } = await this.sharedService.listPatients(page, pageSize, query.q);
    return { items, total, page, pageSize };
  }

  @Get('patients/:id')
  async getPatient(@Param('id') id: string): Promise<SharedPatient> {
    return this.sharedService.getPatient(id);
  }

  @Post('patients/:id')
  async createPatient(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ): Promise<SharedPatient> {
    const data = { ...body, id };
    return this.sharedService.createPatient(data);
  }

  @Patch('patients/:id')
  async updatePatient(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ): Promise<SharedPatient> {
    return this.sharedService.updatePatient(id, body);
  }

  // ========== Clinic Records ==========

  @Get('clinic-records')
  async listClinicRecords(
    @Query('patientId') patientId?: string,
  ): Promise<SharedListClinicRecordsResponse> {
    const items = await this.sharedService.listClinicRecords(patientId || undefined);
    return { items };
  }

  @Post('clinic-records/:id')
  async createClinicRecord(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    const data = { ...body, id };
    return this.sharedService.createClinicRecord(data);
  }

  @Put('clinic-records/:id')
  async updateClinicRecord(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.sharedService.updateClinicRecord(id, body);
  }

  // ========== Assessments ==========

  @Get('assessments')
  async listAssessments(
    @Query('patientId') patientId?: string,
  ): Promise<SharedListAssessmentsResponse> {
    const items = await this.sharedService.listAssessments(patientId || undefined);
    return { items };
  }

  @Post('assessments/:id')
  async createAssessment(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    const data = { ...body, id };
    return this.sharedService.createAssessment(data);
  }

  @Put('assessments/:id')
  async updateAssessment(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.sharedService.updateAssessment(id, body);
  }

  // ========== Emr Documents ==========

  @Get('emr-documents')
  async listEmrDocuments(
    @Query('patientId') patientId?: string,
  ): Promise<SharedListEmrDocumentsResponse> {
    const items = await this.sharedService.listEmrDocuments(patientId || undefined);
    return { items };
  }

  @Get('emr-documents/:id')
  async getEmrDocument(@Param('id') id: string): Promise<SharedEmrDocument> {
    return this.sharedService.getEmrDocument(id);
  }

  @Post('emr-documents/:id')
  async createEmrDocument(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ): Promise<SharedEmrDocument> {
    const data = { ...body, id };
    return this.sharedService.createEmrDocument(data);
  }

  @Put('emr-documents/:id')
  async updateEmrDocument(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @Headers('x-if-match-utc') ifMatchUtc?: string,
  ): Promise<SharedEmrDocument> {
    return this.sharedService.updateEmrDocument(id, body, ifMatchUtc);
  }

  // ========== Templates ==========

  @Get('templates')
  listTemplates(): SharedListTemplatesResponse {
    return { items: this.sharedService.listTemplates() };
  }

  // ========== Token Management (admin endpoints under shared) ==========

  @Get('tokens')
  async listTokens(): Promise<SharedListTokensResponse> {
    const items = await this.sharedTokenService.listTokens();
    return { items };
  }

  @Post('tokens')
  async createToken(
    @Req() req: Request,
    @Body() dto: CreateTokenDto,
  ): Promise<SharedCreateTokenResponse> {
    const userId = req.userContext?.userId;
    const result = await this.sharedTokenService.createToken(dto.name, userId);
    const token: SharedApiToken & { tokenValue: string } = {
      id: result.id,
      name: result.name,
      isActive: result.isActive,
      lastUsedAt: null,
      createdAt: result.createdAt,
      tokenValue: result.tokenValue,
    };
    return { token };
  }

  @Post('tokens/:id/revoke')
  @HttpCode(HttpStatus.OK)
  async revokeToken(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.sharedTokenService.revokeToken(id);
    return { success: true };
  }
}
