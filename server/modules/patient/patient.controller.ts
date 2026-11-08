import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { IsString, IsNotEmpty } from 'class-validator';
import { PatientService } from './patient.service';
import type {
  PatientMaster,
  PatientMatchRequest,
  PatientMatchResponse,
  PatientCreateRequest,
  PatientHistoryResponse,
  PatientReassignRequest,
  PatientReassignLog,
  MrNoGenerateResponse,
  ProgressNoteDetail,
  UpdatePatientEmailRequest,
} from '@shared/api.interface';

class UpdatePatientEmailDto implements UpdatePatientEmailRequest {
  @IsString()
  @IsNotEmpty()
  email!: string;
}

@Controller('api/patients')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get('progress-note/:id')
  async getProgressNote(
    @Param('id') id: string,
  ): Promise<ProgressNoteDetail> {
    return this.patientService.getProgressNoteDetail(id);
  }

  @Post('match')
  async match(@Body() dto: PatientMatchRequest): Promise<PatientMatchResponse> {
    return this.patientService.matchPatient(dto);
  }

  @Post()
  async create(@Body() dto: PatientCreateRequest): Promise<PatientMaster> {
    return this.patientService.createPatient(dto);
  }

  @Get(':patientKey')
  async findOne(@Param('patientKey') patientKey: string): Promise<PatientMaster> {
    return this.patientService.getPatient(patientKey);
  }

  @Patch(':patientKey/email')
  async updateEmail(
    @Param('patientKey') patientKey: string,
    @Body() dto: UpdatePatientEmailDto,
  ): Promise<PatientMaster> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(dto.email)) {
      throw new BadRequestException('邮箱格式不正确');
    }
    return this.patientService.updatePatientEmail(patientKey, dto.email);
  }

  @Get()
  async search(
    @Query('keyword') keyword?: string,
  ): Promise<{ items: PatientMaster[] }> {
    const items = await this.patientService.searchPatients(keyword || '');
    return { items };
  }

  @Get(':patientKey/history')
  async getHistory(
    @Param('patientKey') patientKey: string,
  ): Promise<PatientHistoryResponse> {
    return this.patientService.getPatientHistory(patientKey);
  }

  @Post(':patientKey/generate-mr-no')
  async generateMrNo(
    @Param('patientKey') patientKey: string,
    @Query('docTypeCode') docTypeCode: string,
  ): Promise<MrNoGenerateResponse> {
    // 先校验患者存在
    await this.patientService.getPatient(patientKey);
    const mrNo = await this.patientService.generateMrNo(docTypeCode);
    return { mrNo };
  }

  @Post('reassign')
  async reassign(@Body() dto: PatientReassignRequest): Promise<{ success: boolean }> {
    await this.patientService.reassignPatient(dto);
    return { success: true };
  }

  @Get(':recordId/reassign-logs')
  async listReassignLogs(
    @Param('recordId') recordId: string,
  ): Promise<{ items: PatientReassignLog[] }> {
    const items = await this.patientService.listReassignLogs(recordId);
    return { items };
  }
}
