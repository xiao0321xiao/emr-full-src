  import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  IsNotEmpty,
  IsIn,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ClinicService } from './clinic.service';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsRequest,
  BatchDeleteClinicRecordsResponse,
  PatientSearchResponse,
  SyncPatientRequest,
  SyncPatientResponse,
  CustomDiagnosis,
  ListCustomDiagnosesResponse,
  CreateCustomDiagnosisRequest,
  UpdateCustomDiagnosisRequest,
} from '@shared/api.interface';

class CreateClinicRecordDto implements CreateClinicRecordRequest {
  @IsString()
  @IsNotEmpty()
  recordNo!: string;

  @IsString()
  @IsNotEmpty()
  patientName!: string;

  @IsOptional()
  @IsString()
  gender!: string;

  @IsOptional()
  @IsString()
  age!: string;

  @IsOptional()
  @IsString()
  phone!: string;

  @IsOptional()
  @IsString()
  visitMethod?: string;

  @IsOptional()
  @IsString()
  cooperation?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  education?: string;

  @IsOptional()
  @IsString()
  ethnicity?: string;

  @IsOptional()
  @IsString()
  nativePlace?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  department!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments!: string[];

  @IsOptional()
  @IsString()
  visitDate!: string;

  @IsOptional()
  @IsString()
  chiefComplaint!: string;

  @IsOptional()
  @IsString()
  presentIllness!: string;

  @IsOptional()
  @IsString()
  pastHistory!: string;

  @IsOptional()
  @IsString()
  personalHistory!: string;

  @IsOptional()
  @IsString()
  familyHistory!: string;

  @IsOptional()
  @IsObject()
  @Type(() => Object)
  physicalExam!: CreateClinicRecordRequest['physicalExam'];

  @IsOptional()
  @IsString()
  auxiliaryExam!: string;

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  auxiliaryExamSpecialtyExams!: CreateClinicRecordRequest['auxiliaryExamSpecialtyExams'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  diagnoses!: CreateClinicRecordRequest['diagnoses'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  preliminaryImpressions!: CreateClinicRecordRequest['preliminaryImpressions'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  treatmentPlan!: CreateClinicRecordRequest['treatmentPlan'];

  @IsOptional()
  @IsString()
  nonDrugTreatment!: string;

  @IsOptional()
  @IsString()
  healthEducation!: string;

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  prescriptions!: CreateClinicRecordRequest['prescriptions'];

  @IsOptional()
  @IsString()
  doctorName!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signatureHidden!: string[];
}

class UpdateClinicRecordDto implements UpdateClinicRecordRequest {
  @IsOptional()
  @IsString()
  patientName?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  age?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  visitMethod?: string;

  @IsOptional()
  @IsString()
  cooperation?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  education?: string;

  @IsOptional()
  @IsString()
  ethnicity?: string;

  @IsOptional()
  @IsString()
  nativePlace?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @IsOptional()
  @IsString()
  visitDate?: string;

  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @IsOptional()
  @IsString()
  presentIllness?: string;

  @IsOptional()
  @IsString()
  pastHistory?: string;

  @IsOptional()
  @IsString()
  personalHistory?: string;

  @IsOptional()
  @IsString()
  familyHistory?: string;

  @IsOptional()
  @IsObject()
  @Type(() => Object)
  physicalExam?: UpdateClinicRecordRequest['physicalExam'];

  @IsOptional()
  @IsString()
  auxiliaryExam?: string;

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  auxiliaryExamSpecialtyExams?: UpdateClinicRecordRequest['auxiliaryExamSpecialtyExams'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  diagnoses?: UpdateClinicRecordRequest['diagnoses'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  preliminaryImpressions?: UpdateClinicRecordRequest['preliminaryImpressions'];

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  treatmentPlan?: UpdateClinicRecordRequest['treatmentPlan'];

  @IsOptional()
  @IsString()
  nonDrugTreatment?: string;

  @IsOptional()
  @IsString()
  healthEducation?: string;

  @IsOptional()
  @IsArray()
  @Type(() => Object)
  prescriptions?: UpdateClinicRecordRequest['prescriptions'];

  @IsOptional()
  @IsString()
  doctorName?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signatureHidden?: string[];
}

class BatchDeleteDto implements BatchDeleteClinicRecordsRequest {
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  ids!: string[];
}

@Controller('api/clinic/records')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) {}

  /**
   * 兼容两种登录态：HIS 工号 token 换取平台用户 ID，平台登录直接用 userContext。
   */
  private async resolveUserId(req: Request): Promise<string | undefined> {
    const token = (req.headers['x-his-token'] as string)
      || req.headers['authorization']?.replace('Bearer ', '')
      || '';
    if (token) {
      const hisUserId = await this.clinicService.resolveHisUserId(token);
      if (hisUserId) return hisUserId;
    }
    return req.userContext?.userId;
  }

  /** 门诊病历是患者隐私数据：必须有 HIS 工号或平台登录态，匿名请求一律拒绝。 */
  private async requireUserId(req: Request): Promise<string> {
    const userId = await this.resolveUserId(req);
    if (!userId) throw new UnauthorizedException('请先登录后再访问门诊病历');
    return userId;
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateClinicRecordDto,
  ): Promise<{ id: string }> {
    const userId = await this.requireUserId(req);
    return this.clinicService.create({ userId, dto });
  }

  /**
   * 一次性归属迁移：把「医师签名=当前医生姓名」的历史无归属病历划给本人。
   * 幂等，只处理当前医生自己的旧病历。
   */
  @Post('claim-legacy-owner')
  async claimLegacyOwner(@Req() req: Request): Promise<{ updated: number; doctorName: string }> {
    const userId = await this.requireUserId(req);
    return this.clinicService.claimUnownedRecords(userId);
  }

  @Get('mine')
  async listMine(
    @Req() req: Request,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
  ): Promise<ClinicRecordListResponse> {
    const userId = await this.requireUserId(req);
    return this.clinicService.listByUser(userId, {
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      department,
    });
  }

  /**
   * 患者端（未登录）只取「医生已转患者作答」的量表 key，不含病历正文。
   * 不加 @NeedLogin()：手机扫码作答时通常没有登录态。
   */
  @Get(':id/self-scales')
  async getSelfScales(@Param('id') id: string): Promise<{ keys: string[] }> {
    const keys = await this.clinicService.getSelfScaleKeys(id);
    return { keys };
  }

  @Get(':id')
  async getOne(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<ClinicRecord> {
    const userId = await this.requireUserId(req);
    return this.clinicService.getById(id, userId);
  }

  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateClinicRecordDto,
  ): Promise<void> {
    const userId = await this.requireUserId(req);
    await this.clinicService.update({ id, userId, dto });
  }

  @Delete(':id')
  async remove(@Req() req: Request, @Param('id') id: string): Promise<void> {
    const userId = await this.requireUserId(req);
    await this.clinicService.delete(id, userId);
  }

  @Post('batch-delete')
  async batchRemove(
    @Req() req: Request,
    @Body() dto: BatchDeleteDto,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    const userId = await this.requireUserId(req);
    return this.clinicService.batchDelete(dto.ids, userId);
  }
}

class SyncPatientDto implements SyncPatientRequest {
  @IsString()
  @IsNotEmpty({ message: '门诊号不能为空' })
  @MaxLength(30)
  patientNo!: string;

  @IsString()
  @IsNotEmpty({ message: '患者姓名不能为空' })
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  gender!: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  age!: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone!: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  idCard!: string;

  @IsString()
  @IsOptional()
  address!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  department!: string;

  @IsString()
  @IsOptional()
  diagnosis!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  occupation!: string;

  @IsString()
  @IsOptional()
  pastHistory!: string;

  @IsString()
  @IsOptional()
  @IsIn(['outpatient', 'inpatient'])
  patientType!: 'outpatient' | 'inpatient';
}

@Controller('api/clinic/patients')
export class ClinicPatientsController {
  constructor(private readonly clinicService: ClinicService) {}

  @Get('search')
  async search(
    @Req() req: Request,
    @Query('keyword') keyword: string,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ): Promise<PatientSearchResponse> {
    const userId = req.userContext?.userId;
    return this.clinicService.searchPatients(userId, {
      keyword: keyword ?? '',
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
    });
  }

  /**
   * 同步门诊患者信息到 EMR 患者库（his_patients）
   * 按 patient_no 匹配：存在则更新，不存在则创建
   */
  @Post('sync')
  async sync(
    @Body() dto: SyncPatientDto,
  ): Promise<SyncPatientResponse> {
    return this.clinicService.syncPatient(dto);
  }
}

// ========== 自定义诊断 ==========

class CreateCustomDiagnosisDto implements CreateCustomDiagnosisRequest {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsString()
  department?: string;
}

class UpdateCustomDiagnosisDto implements UpdateCustomDiagnosisRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  department?: string;
}

@Controller('api/clinic/custom-diagnoses')
export class ClinicCustomDiagnosesController {
  constructor(private readonly clinicService: ClinicService) {}

  @Get()
  async list(
    @Query('department') department?: string,
  ): Promise<ListCustomDiagnosesResponse> {
    const items = await this.clinicService.listCustomDiagnoses(department);
    return { items };
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateCustomDiagnosisDto,
  ): Promise<CustomDiagnosis> {
    const userId = req.userContext?.userId;
    return this.clinicService.createCustomDiagnosis(userId, dto);
  }

  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateCustomDiagnosisDto,
  ): Promise<CustomDiagnosis> {
    const userId = req.userContext?.userId;
    return this.clinicService.updateCustomDiagnosis(userId, id, dto);
  }

  @Delete(':id')
  async remove(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    const userId = req.userContext?.userId;
    await this.clinicService.deleteCustomDiagnosis(userId, id);
  }
}

