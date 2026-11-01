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
  Res,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsObject,
  MaxLength,
  ArrayMinSize,
  IsIn,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { Request, Response } from 'express';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import { HisService } from './his.service';
import type {
  CreateHisInpatientRequest,
  DischargeRequest,
  TransferRequest,
  CreateHisOrderRequest,
  CreateHisProgressNoteRequest,
  CreateHisVitalSignRequest,
  CreateHisNursingRecordRequest,
  CreatePharmacyDispenseRequest,
  CreateExamRequestRequest,
  UpdateExamResultRequest,
  CreateFeeRecordRequest,
  CreateDepositRequest,
  HisLoginRequest,
  HisLoginResponse,
  HisCreateUserRequest,
  HisUpdateUserRequest,
  HisUserListResponse,
  HisUser,
  HisBatchDeleteRequest,
  HisBatchDeleteResponse,
  HisBatchGenerateUsersResponse,
  HisCreateDepartmentRequest,
  HisUpdateDepartmentRequest,
  HisDepartment,
  HisCreateDrugRequest,
  HisUpdateDrugRequest,
  HisDrugInventory,
  HisCreatePurchaseOrderRequest,
  HisPurchaseOrderListResponse,
  HisPurchaseOrder,
  HisCreateRequisitionRequest,
  HisRequisitionListResponse,
  HisRequisition,
  HisCreateStocktakeRequest,
  HisStocktakeListResponse,
  HisStocktake,
  HisAnnouncementListResponse,
  HisCreateAnnouncementRequest,
  HisUpdateAnnouncementRequest,
  Announcement,
  HisAuditLogListResponse,
  HisDictItem,
  HisCreateDictItemRequest,
  HisUpdateDictItemRequest,
  HisInsuranceSettlementListResponse,
  HisInsuranceSettlement,
  HisInsuranceDrugDirectoryResponse,
  HisInsurancePoliciesResponse,
  HisSystemLogListResponse,
  HisSystemMetrics,
  HisResetBusinessDataResponse,
  HisAdjustStockRequest,
  HisInventoryOrderListResponse,
  HisInventoryOrder,
  HisCreateInventoryOrderRequest,
  HisUpdateInventoryOrderRequest,
  HisInventoryOrderType,
   ClinicRecord,
   ClinicRecordListResponse,
   UpdateClinicRecordRequest,
   BatchDeleteClinicRecordsRequest,
   BatchDeleteClinicRecordsResponse,
   UpdateHisInpatientDiagnosisRequest,
  HisInpatient,
  CreateClinicRecordRequest,
   PatientSearchResponse,
   PatientListResponse,
   PatientItem,
   CreatePatientRequest,
   UpdatePatientRequest,
    HisAdmissionRequest,
   HisAdmissionRequestListResponse,
   CreateHisAdmissionRequestRequest,
   HisCreateBedRequest,
   HisUpdateBedRequest,
    ExamItemListResponse,
   HisOutpatientSchedule,
   HisInpatientSchedule,
   HisNurseSchedule,
    HisScheduleListResponse,
  HospitalCertificate,
   HospitalCertificateListResponse,
   CreateHospitalCertificateRequest,
   UpdateHospitalCertificateRequest,
   MedicalRecordsStatisticsResponse,
 } from '@shared/api.interface';

// ========== DTO ==========

class CreateClinicRecordDto implements CreateClinicRecordRequest {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  recordNo!: string;

  @IsString()
  @IsNotEmpty({ message: '患者姓名不能为空' })
  @MaxLength(100)
  patientName!: string;

  @IsString()
  @IsNotEmpty({ message: '性别不能为空' })
  @MaxLength(10)
  gender!: string;

  @IsString()
  @IsNotEmpty({ message: '年龄不能为空' })
  @MaxLength(20)
  age!: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  department!: string;

  @IsArray()
  @IsOptional()
  departments!: string[];

  @IsString()
  @IsOptional()
  @MaxLength(30)
  visitDate!: string;

  @IsString()
  @IsOptional()
  chiefComplaint!: string;

  @IsString()
  @IsOptional()
  presentIllness!: string;

  @IsString()
  @IsOptional()
  pastHistory!: string;

  @IsString()
  @IsOptional()
  personalHistory!: string;

  @IsString()
  @IsOptional()
  familyHistory!: string;

  @IsObject()
  @IsOptional()
  physicalExam!: any;

  @IsString()
  @IsOptional()
  auxiliaryExam!: string;

  @IsArray()
  @IsOptional()
  diagnoses!: any[];

  @IsArray()
  @IsOptional()
  treatmentPlan!: any[];

  @IsString()
  @IsOptional()
  nonDrugTreatment!: string;

  @IsString()
  @IsOptional()
  healthEducation!: string;

  @IsArray()
  @IsOptional()
  prescriptions!: any[];

   @IsString()
   @IsOptional()
   @MaxLength(50)
   doctorName!: string;
 }

  class BatchDeleteClinicRecordsDto implements BatchDeleteClinicRecordsRequest {
   @IsArray()
   @ArrayMinSize(1, { message: '至少选择一条记录' })
   @IsString({ each: true })
   ids!: string[];
 }

 class CreatePatientDto implements CreatePatientRequest {
   @IsString()
   @IsOptional()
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
    birthDate!: string;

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
    @MaxLength(20)
    patientType!: string;
  }

  class UpdatePatientDto implements UpdatePatientRequest {
   @IsString()
   @IsOptional()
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
    birthDate!: string;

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
    @MaxLength(20)
    patientType!: string;

    @IsString()
    @IsOptional()
    @MaxLength(20)
    status!: string;
  }

  class CreateHisAdmissionRequestDto implements CreateHisAdmissionRequestRequest {
  @IsString()
  @IsNotEmpty({ message: '患者ID不能为空' })
  patientId!: string;

  @IsString()
  @IsNotEmpty({ message: '患者姓名不能为空' })
  @MaxLength(100)
  patientName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  gender?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  age?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @IsString()
  @IsOptional()
  fromDepartmentId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  fromDepartment?: string;

  @IsString()
  @IsNotEmpty({ message: '目标科室ID不能为空' })
  toDepartmentId!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  toDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  admittingDoctor?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  admittingDoctorId?: string;

  @IsString()
  @IsOptional()
  admissionReason?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  preliminaryDiagnosis?: string;

  @IsString()
  @IsOptional()
  clinicRecordId?: string;

   @IsString()
   @IsOptional()
   @MaxLength(20)
   priority?: string;
 }

// ========== 住院证 DTO ==========

class CreateHospitalCertificateDto implements CreateHospitalCertificateRequest {
  @IsString()
  @IsOptional()
  clinicRecordId?: string;

  @IsString()
  @IsNotEmpty({ message: '患者姓名不能为空' })
  @MaxLength(100)
  patientName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  patientGender?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  patientAge?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  contactPhone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  contactPerson?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  contactPersonPhone?: string;

  @IsString()
  @IsOptional()
  preliminaryDiagnosis?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  appointmentDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  appointmentWard?: string;

  @IsString()
  @IsOptional()
  outpatientDate?: string;

  @IsString()
  @IsOptional()
  @IsIn(['normal', 'urgent'])
  @MaxLength(20)
  condition?: 'normal' | 'urgent';

  @IsOptional()
  isDaycare?: boolean;

  @IsOptional()
  @Type(() => Number)
  depositAmount?: number;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  applyDepartment?: string;

  @IsString()
  @IsOptional()
  prescribingDoctorId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  prescribingDoctorName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  doctorSignature?: string;
}

class UpdateHospitalCertificateDto implements UpdateHospitalCertificateRequest {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  patientName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  patientGender?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  patientAge?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  contactPhone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  contactPerson?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  contactPersonPhone?: string;

  @IsString()
  @IsOptional()
  preliminaryDiagnosis?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  appointmentDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  appointmentWard?: string;

  @IsString()
  @IsOptional()
  outpatientDate?: string;

  @IsString()
  @IsOptional()
  @IsIn(['normal', 'urgent'])
  @MaxLength(20)
  condition?: 'normal' | 'urgent';

  @IsOptional()
  isDaycare?: boolean;

  @IsOptional()
  @Type(() => Number)
  depositAmount?: number;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  applyDepartment?: string;

  @IsString()
  @IsOptional()
  prescribingDoctorId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  prescribingDoctorName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  doctorSignature?: string;
}

 class CreateBedDto implements HisCreateBedRequest {
  @IsString()
  @IsNotEmpty({ message: '科室不能为空' })
  deptId!: string;

  @IsString()
  @IsNotEmpty({ message: '床号不能为空' })
  @MaxLength(20)
  bedNo!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  roomNo?: string;

  @IsString()
  @IsOptional()
  @IsIn(['general', 'icu', 'vip', 'isolation', 'single', 'double'])
  bedType?: 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';

  @IsString()
  @IsOptional()
  @IsIn(['empty', 'occupied', 'reserved', 'cleaning', 'maintenance'])
  status?: 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
}

class UpdateBedDto implements HisUpdateBedRequest {
  @IsString()
  @IsOptional()
  deptId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  bedNo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  roomNo?: string;

  @IsString()
  @IsOptional()
  @IsIn(['general', 'icu', 'vip', 'isolation', 'single', 'double'])
  bedType?: 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';

  @IsString()
  @IsOptional()
  @IsIn(['empty', 'occupied', 'reserved', 'cleaning', 'maintenance'])
  status?: 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
}

class ReserveBedDto {
  @IsString()
  @IsOptional()
  reservedBy?: string;

  @IsString()
  @IsOptional()
  admissionId?: string;

  @IsString()
  @IsOptional()
  patientId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  patientName?: string;
}

class OccupyBedDto {
  @IsString()
  @IsOptional()
  patientId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  patientName?: string;

  @IsString()
  @IsOptional()
  inpatientId?: string;
}

class ReleaseBedDto {
  @IsString()
  @IsOptional()
  @IsIn(['discharge', 'cancel_reserve', 'transfer_out'])
  reason?: 'discharge' | 'cancel_reserve' | 'transfer_out';
}

class UpdateInpatientBedDto {
  @IsString()
  @IsNotEmpty({ message: '床位ID不能为空' })
  bedId!: string;

  @IsString()
  @IsNotEmpty({ message: '床号不能为空' })
  @MaxLength(20)
  bedNo!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsNotEmpty({ message: '科室ID不能为空' })
  deptId!: string;

  @IsString()
  @IsNotEmpty({ message: '科室名称不能为空' })
  @MaxLength(100)
  deptName!: string;
}

class BatchGenerateUsersDto {
  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(5000)
  @Type(() => Number)
  count?: number;

  @IsString()
  @IsOptional()
  @IsIn(['admin', 'doctor', 'nurse', 'pharmacist', 'cashier', 'therapist', 'medtech'])
  role?: 'admin' | 'doctor' | 'nurse' | 'pharmacist' | 'cashier' | 'therapist' | 'medtech';
}

@Controller('api/his')
export class HisController {
  constructor(private readonly hisService: HisService) {}

  // 获取院区列表
  @Get('campuses')
  async listCampuses() {
    return this.hisService.listCampuses();
  }

  // 获取科室列表，deptType 可按类型过滤（clinical/medical_tech/functional）
  @Get('departments')
  async listDepartments(@Query('deptType') deptType?: string) {
    return this.hisService.listDepartments(deptType);
  }

  // 分页查询床位列表，支持科室、状态、关键词筛选
  @Get('beds')
  async listBeds(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('deptId') deptId?: string,
    @Query('ward') ward?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
  ) {
    return this.hisService.listBeds({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      deptId,
      ward,
      status,
      keyword,
    });
  }

  // 新增床位
  @NeedLogin()
  @Post('beds')
  async createBed(@Body() dto: CreateBedDto) {
    return this.hisService.createBed(dto);
  }

  // 更新床位
  @NeedLogin()
  @Patch('beds/:id')
  async updateBed(@Param('id') id: string, @Body() dto: UpdateBedDto) {
    return this.hisService.updateBed(id, dto);
  }

  // 删除床位
  @NeedLogin()
  @Delete('beds/:id')
  async deleteBed(@Param('id') id: string) {
    await this.hisService.deleteBed(id);
    return { success: true };
  }

  // 预约床位（empty → reserved）
  @NeedLogin()
  @Post('beds/:id/reserve')
  async reserveBed(@Param('id') id: string, @Body() dto: ReserveBedDto) {
    return this.hisService.reserveBed(id, dto);
  }

  // 占用床位（入院时，reserved/empty → occupied）
  @NeedLogin()
  @Post('beds/:id/occupy')
  async occupyBed(@Param('id') id: string, @Body() dto: OccupyBedDto) {
    return this.hisService.occupyBed(id, dto);
  }

  // 释放床位（出院/退床，occupied/reserved → empty）
  @NeedLogin()
  @Post('beds/:id/release')
  async releaseBed(@Param('id') id: string, @Body() dto: ReleaseBedDto) {
    return this.hisService.releaseBed(id, dto);
  }

  // 分页查询住院患者列表，支持按姓名、住院号、科室、状态筛选
  @Get('inpatients')
  async listInpatients(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
    @Query('keyword') keyword?: string,
    @Query('deptId') deptId?: string,
    @Query('status') status?: string,
  ) {
    return this.hisService.listInpatients({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      keyword,
      deptId,
      status,
    });
  }

  // 获取单个住院患者详情
  @Get('inpatients/:id')
  async getInpatient(@Param('id') id: string) {
    return this.hisService.getInpatient(id);
  }

  // 办理入院登记，返回患者 id 和住院号
  @Post('inpatients')
  async admitInpatient(@Body() dto: CreateHisInpatientRequest) {
    return this.hisService.admitInpatient(dto);
  }

  // 患者出院，更新状态、释放床位、写入出院小结
  @Post('inpatients/:id/discharge')
  async dischargeInpatient(
    @Param('id') id: string,
    @Body() dto: DischargeRequest,
  ) {
    await this.hisService.dischargeInpatient(id, dto);
    return { success: true };
  }

  // 患者转科或转床，记录流转记录
  @Post('inpatients/:id/transfer')
  async transferInpatient(
    @Param('id') id: string,
    @Body() dto: TransferRequest,
  ) {
    await this.hisService.transferInpatient(id, dto);
    return { success: true };
  }

  // 修改住院患者床位（含病区调整），同时联动更新新旧床位状态
  @NeedLogin()
  @Patch('inpatients/:id/bed')
  async updateInpatientBed(
    @Param('id') id: string,
    @Body() dto: UpdateInpatientBedDto,
  ) {
    return this.hisService.updateInpatientBed(id, dto);
  }

  // 更新住院患者诊断
  @Patch('inpatients/:id/diagnosis')
  async updateInpatientDiagnosis(
    @Param('id') id: string,
    @Body() dto: UpdateHisInpatientDiagnosisRequest,
  ): Promise<HisInpatient> {
    return this.hisService.updateInpatientDiagnosis(id, dto.diagnosis);
  }

  // 查询医嘱列表，可按患者、状态、类型过滤
  @Get('orders')
  async listOrders(
    @Query('inpatientId') inpatientId?: string,
    @Query('status') status?: string,
    @Query('orderType') orderType?: string,
  ) {
    return this.hisService.listOrders(inpatientId, status, orderType);
  }

  // 创建新医嘱（长期或临时）
  @Post('orders')
  async createOrder(@Body() dto: CreateHisOrderRequest) {
    return this.hisService.createOrder(dto);
  }

  // 执行医嘱，记录执行护士和执行时间
  @Post('orders/:id/execute')
  async executeOrder(
    @Param('id') id: string,
    @Body('nurseName') nurseName: string,
  ) {
    await this.hisService.executeOrder(id, nurseName || '护士');
    return { success: true };
  }

  // 停止（作废）医嘱
  @Post('orders/:id/stop')
  async stopOrder(@Param('id') id: string) {
    await this.hisService.stopOrder(id);
    return { success: true };
  }

  // 查询病程记录列表（按患者）
  @Get('progress-notes')
  async listProgressNotes(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listProgressNotes(inpatientId);
  }

  // 创建病程记录（首次病程、日常病程、上级查房等）
  @Post('progress-notes')
  async createProgressNote(@Body() dto: CreateHisProgressNoteRequest) {
    return this.hisService.createProgressNote(dto);
  }

  // 查询生命体征记录，可按日期过滤
  @Get('vital-signs')
  async listVitalSigns(
    @Query('inpatientId') inpatientId: string,
    @Query('date') date?: string,
  ) {
    return this.hisService.listVitalSigns(inpatientId, date);
  }

  // 录入生命体征（体温、脉搏、呼吸、血压等）
  @Post('vital-signs')
  async createVitalSign(@Body() dto: CreateHisVitalSignRequest) {
    return this.hisService.createVitalSign(dto);
  }

  // 查询护理记录列表（按患者）
  @Get('nursing-records')
  async listNursingRecords(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listNursingRecords(inpatientId);
  }

  // 创建护理记录（含出入量、护理措施等）
  @Post('nursing-records')
  async createNursingRecord(@Body() dto: CreateHisNursingRecordRequest) {
    return this.hisService.createNursingRecord(dto);
  }

  // 查询药品库存，支持关键词搜索和低库存过滤
  @Get('drug-inventory')
  async listDrugInventory(
    @Query('keyword') keyword?: string,
    @Query('lowStockOnly') lowStockOnly?: string,
  ) {
    return this.hisService.listDrugInventory(keyword, lowStockOnly === 'true');
  }

  // 查询发药单列表，可按状态过滤
  @Get('dispenses')
  async listDispenses(@Query('status') status?: string) {
    return this.hisService.listDispenses(status);
  }

  // 创建发药单（药房发药申请）
  @Post('dispenses')
  async createDispense(@Body() dto: CreatePharmacyDispenseRequest) {
    return this.hisService.createDispense(dto);
  }

  // 确认发药，更新状态并记录药师和发药时间
  @Post('dispenses/:id/dispense')
  async dispenseDrug(
    @Param('id') id: string,
    @Body('pharmacistName') pharmacistName: string,
  ) {
    await this.hisService.dispenseDrug(id, pharmacistName || '药师');
    return { success: true };
  }

  // 获取检查检验项目列表，支持按分类筛选和关键词搜索
  @Get('exam-items')
  async listExamItems(
    @Query('category') category?: string,
    @Query('keyword') keyword?: string,
  ): Promise<ExamItemListResponse> {
    return this.hisService.listExamItems({
      category,
      keyword,
    });
  }

  // 查询检查申请单列表，可按类型、状态、患者过滤
  @Get('exam-requests')
  async listExamRequests(
    @Query('requestType') requestType?: string,
    @Query('status') status?: string,
    @Query('inpatientId') inpatientId?: string,
  ) {
    return this.hisService.listExamRequests(requestType, status, inpatientId);
  }

  // 创建检查申请（检验/影像/病理等）
  @Post('exam-requests')
  async createExamRequest(@Body() dto: CreateExamRequestRequest) {
    return this.hisService.createExamRequest(dto);
  }

  // 回填检查结果，更新状态为已出结果
  @Patch('exam-requests/:id/result')
  async updateExamResult(
    @Param('id') id: string,
    @Body() dto: UpdateExamResultRequest,
  ) {
    await this.hisService.updateExamResult(id, dto);
    return { success: true };
  }

  // 查询费用记录，可按来源、患者、费用类型过滤
  @Get('fee-records')
  async listFeeRecords(
    @Query('sourceType') sourceType?: string,
    @Query('inpatientId') inpatientId?: string,
    @Query('feeType') feeType?: string,
  ) {
    return this.hisService.listFeeRecords(sourceType, inpatientId, feeType);
  }

  // 创建费用记录（挂号、药品、检查、床位费等），住院费用自动累加
  @Post('fee-records')
  async createFeeRecord(@Body() dto: CreateFeeRecordRequest) {
    return this.hisService.createFeeRecord(dto);
  }

  // 查询预交金记录（按患者）
  @Get('deposits')
  async listDeposits(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listDeposits(inpatientId);
  }

  // 新增预交金（缴费/退款），自动更新患者预交金余额
  @Post('deposits')
  async createDeposit(@Body() dto: CreateDepositRequest) {
    return this.hisService.createDeposit(dto);
  }

  // 获取出院小结
  @Get('discharge-summary/:inpatientId')
  async getDischargeSummary(@Param('inpatientId') inpatientId: string) {
    return this.hisService.getDischargeSummary(inpatientId);
  }

  // 获取病案首页信息
  @Get('record-home/:inpatientId')
  async getInpatientRecordHome(@Param('inpatientId') inpatientId: string) {
    return this.hisService.getInpatientRecordHome(inpatientId);
  }

  // 保存/更新病案首页（upsert，不存在则创建）
  @Post('record-home/:inpatientId')
  async upsertInpatientRecordHome(
    @Param('inpatientId') inpatientId: string,
    @Body() data: any,
  ) {
    await this.hisService.upsertInpatientRecordHome(inpatientId, data);
    return { success: true };
  }

  // 获取 HIS 统计概览（患者数、在院数、费用等指标）
  @Get('statistics/overview')
  async getStatisticsOverview() {
    return this.hisService.getStatisticsOverview();
  }

  // 病案管理统计：在架病历、本月出院、待归档、借阅中
  @NeedLogin()
  @Get('statistics/medical-records')
  async getMedicalRecordsStatistics(): Promise<MedicalRecordsStatisticsResponse> {
    return this.hisService.getMedicalRecordsStatistics();
  }

  // ========== HIS 登录 / 登出 ==========

  // HIS 系统登录，验证用户名密码，返回 token 和用户信息
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: HisLoginRequest): Promise<HisLoginResponse> {
    if (!dto.username || !dto.password) {
      throw new BadRequestException('用户名和密码不能为空');
    }
    return this.hisService.login(dto.username.trim(), dto.password);
  }

  // HIS 系统登出，销毁 session token
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '');
    await this.hisService.logout(token || '');
    return { success: true };
  }

  // ========== HIS Auth（标准路径 api/his/auth/*） ==========

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  async authLogin(@Body() dto: HisLoginRequest): Promise<HisLoginResponse> {
    if (!dto.username || !dto.password) {
      throw new BadRequestException('用户名和密码不能为空');
    }
    return this.hisService.login(dto.username.trim(), dto.password);
  }

  @Post('auth/logout')
  @HttpCode(HttpStatus.OK)
  async authLogout(@Req() req: Request): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '');
    await this.hisService.logout(token || '');
    return { success: true };
  }

  // 获取当前登录用户信息（通过 token）
  @Get('auth/me')
  async authMe(@Req() req: Request): Promise<HisUser> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    return this.hisService.getCurrentUser(token);
  }

  // ========== HIS 账号管理 ==========

  // 分页查询用户列表，可按角色、科室过滤
  @Get('users')
  async listUsers(
    @Query('role') role?: string,
    @Query('departmentId') departmentId?: string,
  ): Promise<HisUserListResponse> {
    return this.hisService.listUsers(role, departmentId);
  }

  // 创建新用户（医生/护士/药师/管理员等）
  @Post('users')
  async createUser(@Body() dto: HisCreateUserRequest): Promise<HisUser> {
    return this.hisService.createUser(dto);
  }

  // 批量生成乐姓医务人员
  @NeedLogin()
  @Post('users/batch-generate')
  async batchGenerateUsers(
    @Body() dto: BatchGenerateUsersDto,
  ): Promise<HisBatchGenerateUsersResponse> {
    return this.hisService.batchGenerateUsers(dto.count ?? 1000, dto.role);
  }

  // 更新用户信息（基本信息 + 角色/科室/职称等扩展字段）
  @Patch('users/:id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: HisUpdateUserRequest,
  ): Promise<HisUser> {
    return this.hisService.updateUser(id, dto);
  }

  // 删除用户
  @Delete('users/:id')
  async deleteUser(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteUser(id);
    return { success: true };
  }

  // ========== 患者批量删除 ==========

  // 批量删除住院患者（级联删除关联数据，释放床位）
  @Delete('inpatients')
  async batchDeleteInpatients(
    @Body() dto: HisBatchDeleteRequest,
  ): Promise<HisBatchDeleteResponse> {
    return this.hisService.deleteInpatients(dto.ids || []);
  }

  // 删除单个住院患者
  @Delete('inpatients/:id')
  async deleteInpatient(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInpatient(id);
    return { success: true };
  }

  // ========== 科室管理 ==========

  // 新增科室
  @Post('departments')
  async createDepartment(@Body() dto: HisCreateDepartmentRequest): Promise<HisDepartment> {
    return this.hisService.createDepartment(dto);
  }

  // 更新科室信息
  @Patch('departments/:id')
  async updateDepartment(
    @Param('id') id: string,
    @Body() dto: HisUpdateDepartmentRequest,
  ): Promise<HisDepartment> {
    return this.hisService.updateDepartment(id, dto);
  }

  // 删除科室
  @Delete('departments/:id')
  async deleteDepartment(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteDepartment(id);
    return { success: true };
  }

  // ========== 药品库存管理 ==========

  // 新增药品库存
  @Post('drug-inventory')
  async createDrug(@Body() dto: HisCreateDrugRequest): Promise<HisDrugInventory> {
    return this.hisService.createDrug(dto);
  }

  // 更新药品信息和库存
  @Patch('drug-inventory/:id')
  async updateDrug(
    @Param('id') id: string,
    @Body() dto: HisUpdateDrugRequest,
  ): Promise<HisDrugInventory> {
    return this.hisService.updateDrug(id, dto);
  }

  // 手动调整药品库存（增加/减少/设置）
  @Post('drug-inventory/:id/adjust-stock')
  async adjustStock(
    @Param('id') id: string,
    @Body() dto: HisAdjustStockRequest,
  ): Promise<HisDrugInventory> {
    return this.hisService.adjustStock(id, dto);
  }

  // ========== 库存单据（统一单据） ==========

  // 查询库存单据列表（采购/出库/盘点），支持按类型和状态过滤
  @Get('inventory-orders')
  async listInventoryOrders(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('type') type?: HisInventoryOrderType,
    @Query('status') status?: string,
  ): Promise<HisInventoryOrderListResponse> {
    return this.hisService.listInventoryOrders(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
      type,
      status,
    );
  }

  // 创建库存单据（草稿状态）
  @Post('inventory-orders')
  async createInventoryOrder(@Body() dto: HisCreateInventoryOrderRequest): Promise<HisInventoryOrder> {
    return this.hisService.createInventoryOrder(dto);
  }

  // 更新库存单据（仅草稿状态可编辑）
  @Patch('inventory-orders/:id')
  async updateInventoryOrder(
    @Param('id') id: string,
    @Body() dto: HisUpdateInventoryOrderRequest,
  ): Promise<HisInventoryOrder> {
    return this.hisService.updateInventoryOrder(id, dto);
  }

  // 删除库存单据
  @Delete('inventory-orders/:id')
  async deleteInventoryOrder(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInventoryOrder(id);
    return { success: true };
  }

  // 提交库存单据（采购入库/出库生效，库存同步变更）
  @Post('inventory-orders/:id/submit')
  async submitInventoryOrder(@Param('id') id: string): Promise<HisInventoryOrder> {
    return this.hisService.submitInventoryOrder(id);
  }

  // 查询采购入库单列表（旧接口，兼容用）
  @Get('purchase-orders')
  async listPurchaseOrders(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisPurchaseOrderListResponse> {
    return this.hisService.listPurchaseOrders(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 创建采购入库单（旧接口，兼容用）
  @Post('purchase-orders')
  async createPurchaseOrder(@Body() dto: HisCreatePurchaseOrderRequest): Promise<HisPurchaseOrder> {
    return this.hisService.createPurchaseOrder(dto);
  }

  // 查询请领单列表（旧接口，兼容用）
  @Get('requisitions')
  async listRequisitions(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisRequisitionListResponse> {
    return this.hisService.listRequisitions(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 创建请领单（旧接口，兼容用）
  @Post('requisitions')
  async createRequisition(@Body() dto: HisCreateRequisitionRequest): Promise<HisRequisition> {
    return this.hisService.createRequisition(dto);
  }

  // 查询盘点单列表（旧接口，兼容用）
  @Get('stocktakes')
  async listStocktakes(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisStocktakeListResponse> {
    return this.hisService.listStocktakes(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 创建盘点单（旧接口，兼容用）
  @Post('stocktakes')
  async createStocktake(@Body() dto: HisCreateStocktakeRequest): Promise<HisStocktake> {
    return this.hisService.createStocktake(dto);
  }

  // ========== 公告管理 ==========

  // 查询公告列表（分页）
  @Get('announcements')
  async listAnnouncements(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisAnnouncementListResponse> {
    return this.hisService.listAnnouncements(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 创建公告
  @Post('announcements')
  async createAnnouncement(@Body() dto: HisCreateAnnouncementRequest): Promise<Announcement> {
    return this.hisService.createAnnouncement(dto);
  }

  // 更新公告
  @Patch('announcements/:id')
  async updateAnnouncement(
    @Param('id') id: string,
    @Body() dto: HisUpdateAnnouncementRequest,
  ): Promise<Announcement> {
    return this.hisService.updateAnnouncement(id, dto);
  }

  // 删除公告
  @Delete('announcements/:id')
  async deleteAnnouncement(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteAnnouncement(id);
    return { success: true };
  }

  // ========== 审计日志 ==========

  // 分页查询审计日志
  @Get('audit-logs')
  async listAuditLogs(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisAuditLogListResponse> {
    return this.hisService.listAuditLogs(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 清空审计日志
  @Delete('audit-logs')
  async clearAuditLogs(): Promise<{ success: boolean }> {
    await this.hisService.clearAuditLogs();
    return { success: true };
  }

  // ========== 系统字典 ==========

  // 获取指定分类的系统字典项
  @Get('dict/:category')
  async getDictItems(@Param('category') category: string): Promise<{ items: HisDictItem[]; total: number }> {
    return this.hisService.listDictItems(category);
  }

  // 新增字典项
  @Post('dict')
  async createDictItem(@Body() dto: HisCreateDictItemRequest): Promise<HisDictItem> {
    return this.hisService.createDictItem(dto);
  }

  // 更新字典项
  @Patch('dict/:id')
  async updateDictItem(
    @Param('id') id: string,
    @Body() dto: HisUpdateDictItemRequest,
  ): Promise<HisDictItem> {
    return this.hisService.updateDictItem(id, dto);
  }

  // 删除字典项
  @Delete('dict/:id')
  async deleteDictItem(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteDictItem(id);
    return { success: true };
  }

  // ========== 医保结算 ==========

  // 查询医保结算记录列表（分页）
  @Get('insurance/settlements')
  async listInsuranceSettlements(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisInsuranceSettlementListResponse> {
    return this.hisService.listInsuranceSettlements(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // 获取单条医保结算记录详情
  @Get('insurance/settlements/:id')
  async getInsuranceSettlement(@Param('id') id: string): Promise<HisInsuranceSettlement> {
    return this.hisService.getInsuranceSettlement(id);
  }

  // 删除医保结算记录
  @Delete('insurance/settlements/:id')
  async deleteInsuranceSettlement(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInsuranceSettlement(id);
    return { success: true };
  }

  // 查询医保药品目录，支持关键词搜索
  @Get('insurance/drug-directory')
  async listInsuranceDrugDirectory(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('keyword') keyword?: string,
  ): Promise<HisInsuranceDrugDirectoryResponse> {
    return this.hisService.listInsuranceDrugDirectory(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
      keyword,
    );
  }

  // 获取医保政策列表（报销比例、起付线等）
  @Get('insurance/policies')
  async listInsurancePolicies(): Promise<HisInsurancePoliciesResponse> {
    return this.hisService.listInsurancePolicies();
  }

  // ========== 运维 / 日志 ==========

  // 查询系统日志（分页，可按级别/模块过滤）
  @Get('ops/logs')
  async listSystemLogs(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '50',
    @Query('level') level?: string,
    @Query('module') module?: string,
  ): Promise<HisSystemLogListResponse> {
    return this.hisService.listSystemLogs(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 50,
      level,
      module,
    );
  }

  // 导出系统日志为 CSV 文件
  @Get('ops/logs/export')
  async exportSystemLogs(
    @Res() res: Response,
    @Query('level') level?: string,
    @Query('module') module?: string,
  ): Promise<void> {
    const csv = await this.hisService.exportSystemLogs(level, module);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="system-logs.csv"');
    res.send(csv);
  }

  // 获取系统运行指标（CPU、内存、请求量等）
  @Get('ops/metrics')
  async getSystemMetrics(): Promise<HisSystemMetrics> {
    return this.hisService.getSystemMetrics();
  }

  // ========== 管理员：业务数据重置 ==========

  // 管理员重置业务数据（清空患者/医嘱/费用等，保留基础字典和用户）
  @Post('admin/reset-business-data')
  async resetBusinessData(): Promise<HisResetBusinessDataResponse> {
    return this.hisService.resetBusinessData();
  }

  // ========== 模拟门诊病历管理 ==========

  // 分页查询所有模拟门诊病历（支持按姓名/病历号搜索、按科室筛选）
  @NeedLogin()
  @Get('clinic-records')
  async listClinicRecords(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('keyword') keyword?: string,
    @Query('department') department?: string,
  ): Promise<ClinicRecordListResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.listClinicRecords(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
      keyword,
      department,
    );
  }

  // 获取单条模拟门诊病历详情
  @NeedLogin()
  @Get('clinic-records/:id')
  async getClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<ClinicRecord> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.getClinicRecordById(id);
  }

  // 更新模拟门诊病历
  @NeedLogin()
  @Patch('clinic-records/:id')
  async updateClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateClinicRecordRequest,
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.updateClinicRecord(id, dto);
    return { success: true };
  }

  // 批量删除门诊病历（必须在 /:id 之前，否则 batch 会被当作 id 匹配）
  @NeedLogin()
  @Delete('clinic-records/batch')
  async batchDeleteClinicRecords(
    @Req() req: Request,
    @Body() dto: BatchDeleteClinicRecordsDto,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    const deletedCount = await this.hisService.batchDeleteClinicRecords(dto.ids);
    return { deletedCount };
  }

  // 删除门诊病历
  @NeedLogin()
  @Delete('clinic-records/:id')
  async deleteClinicRecord(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.deleteClinicRecord(id);
    return { success: true };
  }

  // 新增门诊病历
  @NeedLogin()
  @Post('clinic-records')
  async createClinicRecord(
    @Req() req: Request,
    @Body() dto: CreateClinicRecordDto,
  ): Promise<{ id: string; recordNo: string; success: true }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    if (token) {
      await this.hisService.getCurrentUser(token);
    } else if (!req.userContext?.userId) {
      throw new UnauthorizedException('未登录');
    }
    const result = await this.hisService.createClinicRecord(dto);
    return { id: result.id, recordNo: result.recordNo, success: true };
  }

  // ========== 全局患者搜索 ==========

  @Get('patients/search')
  async searchPatients(
    @Req() req: Request,
    @Query('keyword') keyword?: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<PatientSearchResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.searchPatients(
      keyword,
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
    );
  }

  // ========== 患者 CRUD ==========

  @Get('patients')
  async listPatients(
    @Req() req: Request,
    @Query('keyword') keyword?: string,
    @Query('patientType') patientType?: string,
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<PatientListResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.listPatients({
      keyword,
      patientType,
      status,
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
    });
  }

  @Get('patients/:id')
  async getPatient(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<PatientItem> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.getPatient(id);
  }

  @Post('patients')
  async createPatient(
    @Req() req: Request,
    @Body() dto: CreatePatientDto,
  ): Promise<PatientItem> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.createPatient(dto);
  }

  @Patch('patients/:id')
  async updatePatient(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdatePatientDto,
  ): Promise<PatientItem> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.updatePatient(id, dto);
  }

  @Delete('patients/:id')
  async deletePatient(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.deletePatient(id);
    return { success: true };
  }

  // ========== 入院申请 ==========

  // 创建入院申请
  @Post('admission-requests')
  async createAdmissionRequest(
    @Req() req: Request,
    @Body() dto: CreateHisAdmissionRequestDto,
  ): Promise<{ id: string; requestNo: string; success: true }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    const result = await this.hisService.createAdmissionRequest(dto);
    return { id: result.id, requestNo: result.requestNo, success: true };
  }

  // 入院申请列表
  @Get('admission-requests')
  async listAdmissionRequests(
    @Req() req: Request,
    @Query('status') status: string = 'pending',
    @Query('toDepartmentId') toDepartmentId?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<HisAdmissionRequestListResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.listAdmissionRequests({
      status,
      toDepartmentId,
      keyword,
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
    });
  }

  // 确认入院
  @Post('admission-requests/:id/confirm')
  async confirmAdmissionRequest(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.confirmAdmissionRequest(id);
    return { success: true };
  }

  // 拒绝入院
  @Post('admission-requests/:id/reject')
  async rejectAdmissionRequest(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.rejectAdmissionRequest(id);
    return { success: true };
  }

  // ========== 住院证 ==========

  // 住院证列表
  @Get('hospital-certificates')
  async listHospitalCertificates(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
    @Query('clinicRecordId') clinicRecordId?: string,
  ): Promise<HospitalCertificateListResponse> {
    return this.hisService.listHospitalCertificates({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      patientName,
      department,
      clinicRecordId,
    });
  }

  // 住院证详情
  @Get('hospital-certificates/:id')
  async getHospitalCertificate(
    @Param('id') id: string,
  ): Promise<HospitalCertificate> {
    return this.hisService.getHospitalCertificate(id);
  }

  // 创建住院证
  @Post('hospital-certificates')
  async createHospitalCertificate(
    @Body() dto: CreateHospitalCertificateDto,
  ): Promise<HospitalCertificate> {
    return this.hisService.createHospitalCertificate(dto);
  }

  // 更新住院证
  @Patch('hospital-certificates/:id')
  async updateHospitalCertificate(
    @Param('id') id: string,
    @Body() dto: UpdateHospitalCertificateDto,
  ): Promise<HospitalCertificate> {
    return this.hisService.updateHospitalCertificate(id, dto);
  }

  // 删除住院证
  @Delete('hospital-certificates/:id')
  async deleteHospitalCertificate(
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.hisService.deleteHospitalCertificate(id);
    return { success: true };
  }

  // 门诊排班列表，支持按科室、医生、星期几过滤
  @Get('schedules/outpatient')
  async listOutpatientSchedules(
    @Query('departmentId') departmentId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('dayOfWeek') dayOfWeek?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<HisScheduleListResponse<HisOutpatientSchedule>> {
    return this.hisService.listOutpatientSchedules({
      departmentId,
      doctorId,
      dayOfWeek: dayOfWeek !== undefined ? parseInt(dayOfWeek, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    });
  }

  // 住院医生排班列表，支持按科室、医生、日期范围过滤
  @Get('schedules/inpatient')
  async listInpatientSchedules(
    @Query('departmentId') departmentId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<HisScheduleListResponse<HisInpatientSchedule>> {
    return this.hisService.listInpatientSchedules({
      departmentId,
      doctorId,
      startDate,
      endDate,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    });
  }

  // 护士排班列表，支持按科室、护士、日期范围过滤
  @Get('schedules/nurse')
  async listNurseSchedules(
    @Query('departmentId') departmentId?: string,
    @Query('nurseId') nurseId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<HisScheduleListResponse<HisNurseSchedule>> {
    return this.hisService.listNurseSchedules({
      departmentId,
      nurseId,
      startDate,
      endDate,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    });
  }
}
