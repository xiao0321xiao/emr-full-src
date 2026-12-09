import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  RequestMethod,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PATH_METADATA, METHOD_METADATA } from '@nestjs/common/constants';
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
  IsBoolean,
  ValidateNested,
  IsNumber,
  Matches,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import type { Request, Response } from 'express';

import { Logger } from '@nestjs/common';
import { HisService } from './his.service';
import type {
  CreateHisInpatientRequest,
  DischargeRequest,
  TransferRequest,
  CreateHisOrderRequest,
  CreateHisProgressNoteRequest,
  UpdateHisProgressNoteRequest,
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
   UpdateHisInpatientRequest,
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
  HisPrescription,
  HisPrescriptionListParams,
  HisPrescriptionListResponse,
  CreateHisPrescriptionRequest,
  UpdateHisPrescriptionRequest,
  SendPrescriptionToPaymentRequest,
  ConfirmPrescriptionPaymentRequest,
  SendExamToPaymentRequest,
  ConfirmExamPaymentRequest,
  HisSurgeryRequest,
  HisSurgeryRequestListParams,
  HisSurgeryRequestListResponse,
  CreateHisSurgeryRequestRequest,
  UpdateHisSurgeryRequestRequest,
  ApproveSurgeryRequestRequest,
  ScheduleSurgeryRequest,
  CompleteSurgeryRequest,
  HisBloodRequest,
  HisBloodRequestListParams,
  HisBloodRequestListResponse,
  CreateHisBloodRequestRequest,
  UpdateHisBloodRequestRequest,
  AuditBloodRequestRequest,
  IssueBloodRequestRequest,
  TransfuseBloodRequestRequest,
  HisConsultation,
  HisConsultationListParams,
  HisConsultationListResponse,
  CreateHisConsultationRequest,
  UpdateHisConsultationRequest,
  ReplyConsultationRequest,
  HospitalCertificate,
   HospitalCertificateListResponse,
   CreateHospitalCertificateRequest,
   UpdateHospitalCertificateRequest,
  MedicalRecordsStatisticsResponse,
  ListDocumentRecordsResponse,
  DocumentRecordType,
  EmailTemplateListResponse,
  EmailTemplate,
  UpdateEmailTemplateRequest,
  EmailLogListResponse,
  EmailLogListParams,
  EmailLogStatus,
  EmailSendResult,
  TestEmailSendRequest,
  PatientEmailListResponse,
  PatientEmailListParams,
  PatientEmailItem,
  UpsertPatientEmailRequest,
  EmailRuleListResponse,
  EmailRule,
  UpdateEmailRuleRequest,
  SmtpConfigStatus,
  EmailConfigStatus,
} from '@shared/api.interface';
import { MailService } from '../mail/mail.service';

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

  @IsArray()
  @IsOptional()
  preliminaryImpressions!: any[];

  @IsArray()
  @IsOptional()
  auxiliaryExamSpecialtyExams!: any[];
 }

  class BatchDeleteClinicRecordsDto implements BatchDeleteClinicRecordsRequest {
   @IsArray()
   @ArrayMinSize(1, { message: '至少选择一条记录' })
   @IsString({ each: true })
   ids!: string[];
 }

class MergeDuplicateClinicRecordsDto {
  @IsString()
  @IsNotEmpty({ message: 'groupKey 不能为空' })
  groupKey!: string;

  @IsString()
  @IsNotEmpty({ message: 'keepId 不能为空' })
  keepId!: string;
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

    @IsString()
    @IsOptional()
    @MaxLength(50)
    bedId?: string;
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
  @MaxLength(50)
  appointmentBed?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '门诊日期格式必须为 YYYY-MM-DD' })
  outpatientDate?: string;

  @IsString()
  @IsOptional()
  @IsIn(['normal', 'urgent'])
  @MaxLength(20)
  condition?: 'normal' | 'urgent';

  @IsOptional()
  @Transform(({ obj, key }) => {
    const raw = obj[key];
    if (typeof raw === 'boolean') return raw;
    if (typeof raw === 'string') {
      if (raw === '是' || raw === 'true' || raw === '1' || raw === 'yes') return true;
      if (raw === '否' || raw === 'false' || raw === '0' || raw === 'no' || raw === '') return false;
    }
    return Boolean(raw);
  })
  @IsBoolean()
  isDaycare?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: '押金金额必须是数字' })
  @Min(0, { message: '押金金额不能为负数' })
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
  @MaxLength(50)
  appointmentBed?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '门诊日期格式必须为 YYYY-MM-DD' })
  outpatientDate?: string;

  @IsString()
  @IsOptional()
  @IsIn(['normal', 'urgent'])
  @MaxLength(20)
  condition?: 'normal' | 'urgent';

  @IsOptional()
  @Transform(({ obj, key }) => {
    const raw = obj[key];
    if (typeof raw === 'boolean') return raw;
    if (typeof raw === 'string') {
      if (raw === '是' || raw === 'true' || raw === '1' || raw === 'yes') return true;
      if (raw === '否' || raw === 'false' || raw === '0' || raw === 'no' || raw === '') return false;
    }
    return Boolean(raw);
  })
  @IsBoolean()
  isDaycare?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: '押金金额必须是数字' })
  @Min(0, { message: '押金金额不能为负数' })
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

class UpdateInpatientDto implements UpdateHisInpatientRequest {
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
  admittingDeptId?: string;

  @IsString()
  @IsOptional()
  currentDeptId?: string;

  @IsString()
  @IsOptional()
  bedId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  diagnosis?: string;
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

// ===== 处方 DTO =====

class PrescriptionItemDto {
  @IsString()
  @IsOptional()
  drugKey?: string;

  @IsString()
  @IsNotEmpty({ message: '药品名称不能为空' })
  @MaxLength(200)
  drugName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  specLabel?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  dosage?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  frequency?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  route?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  unit?: string;

  @Type(() => Number)
  @IsOptional()
  unitPrice?: number;

  @Type(() => Number)
  @IsOptional()
  durationDays?: number;

  @IsString()
  @IsOptional()
  remark?: string;

  @Type(() => Number)
  @IsOptional()
  sortOrder?: number;
}

class CreatePrescriptionDto implements CreateHisPrescriptionRequest {
  @IsString()
  @IsIn(['outpatient', 'inpatient', 'emergency'])
  prescriptionType!: 'outpatient' | 'inpatient' | 'emergency';

  @IsString()
  @IsOptional()
  clinicRecordId?: string;

  @IsString()
  @IsOptional()
  inpatientId?: string;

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
  @MaxLength(100)
  department?: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  prescribingDoctor?: string;

  @IsArray()
  @ArrayMinSize(1, { message: '处方至少需要一条药品明细' })
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items!: PrescriptionItemDto[];

  @IsString()
  @IsOptional()
  remark?: string;
}

class UpdatePrescriptionDto implements UpdateHisPrescriptionRequest {
  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  prescribingDoctor?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items?: PrescriptionItemDto[];

  @IsString()
  @IsOptional()
  remark?: string;
}

class SendPrescriptionToPaymentDto implements SendPrescriptionToPaymentRequest {
  @IsArray()
  @ArrayMinSize(1, { message: '处方ID列表不能为空' })
  @IsString({ each: true })
  prescriptionIds!: string[];
}

class ConfirmPrescriptionPaymentDto implements ConfirmPrescriptionPaymentRequest {
  @IsArray()
  @ArrayMinSize(1, { message: '处方ID列表不能为空' })
  @IsString({ each: true })
  prescriptionIds!: string[];

  @IsString()
  @IsOptional()
  @MaxLength(20)
  paymentMethod?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  cashierName?: string;

  @IsOptional()
  @Type(() => Boolean)
  autoSendToPharmacy?: boolean;
}

class DispensePrescriptionDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  pharmacistName?: string;
}

class CancelPrescriptionDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

// ========== 手术申请 DTO ==========

class SurgeryItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  code?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  level?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  type?: string;
}

class CreateSurgeryRequestDto implements CreateHisSurgeryRequestRequest {
  @IsString()
  @IsOptional()
  inpatientId?: string;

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
  @MaxLength(100)
  department?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  surgeryDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  bedNo?: string;

  @IsString()
  @IsNotEmpty({ message: '手术名称不能为空' })
  @MaxLength(200)
  surgeryName!: string;

  @IsString()
  @IsOptional()
  @IsIn(['level_1', 'level_2', 'level_3', 'level_4'])
  surgeryLevel?: 'level_1' | 'level_2' | 'level_3' | 'level_4';

  @IsString()
  @IsOptional()
  @IsIn(['elective', 'emergency'])
  surgeryType?: 'elective' | 'emergency';

  @IsString()
  @IsOptional()
  @MaxLength(200)
  surgerySite?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  surgeryPosition?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  surgeryCode?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => SurgeryItemDto)
  surgeryItems?: SurgeryItemDto[];

  @IsString()
  @IsOptional()
  @MaxLength(50)
  incisionType?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  needIcu?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  bloodPreparation?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  bloodAmount?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  bloodLoss?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  skinTest?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  isDaySurgery?: string;

  @IsString()
  @IsOptional()
  patientCondition?: string;

  @IsString()
  @IsOptional()
  pastHistory?: string;

  @IsString()
  @IsOptional()
  pastSurgeryHistory?: string;

  @IsString()
  @IsOptional()
  comorbidities?: string;

  @IsString()
  @IsOptional()
  surgeryPurpose?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiaType?: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  indication?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  surgeonName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  assistantName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  secondAssistantName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiologistName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  scheduledDate?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  scheduledTime?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  operatingRoom?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  scrubNurse?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  circulatingNurse?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsString()
  @IsOptional()
  implants?: string;

  @IsString()
  @IsOptional()
  preoperativeMeds?: string;

  @IsString()
  @IsOptional()
  preoperativePrep?: string;

  @IsString()
  @IsOptional()
  anesthesiaRequirements?: string;

  @IsString()
  @IsOptional()
  intraoperativeRequirements?: string;

  @IsString()
  @IsOptional()
  postoperativeNotes?: string;

  @IsString()
  @IsOptional()
  specialNotes?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  estimatedDuration?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  applicantSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  applicantSignImageKey?: string;

  @IsString()
  @IsOptional()
  applicantSignedAt?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  deptApproverSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  deptApproverSignImageKey?: string;

  @IsString()
  @IsOptional()
  deptApproverSignedAt?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiaApproverSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  anesthesiaApproverSignImageKey?: string;

  @IsString()
  @IsOptional()
  anesthesiaApproverSignedAt?: string | null;

  @IsString()
  @IsOptional()
  deptApprovalOpinion?: string;

  @IsString()
  @IsOptional()
  anesthesiaOpinion?: string;

  @IsOptional()
  @Type(() => Boolean)
  autoSubmit?: boolean;
}

class UpdateSurgeryRequestDto implements UpdateHisSurgeryRequestRequest {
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
  @MaxLength(100)
  department?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  surgeryDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  bedNo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  surgeryName?: string;

  @IsString()
  @IsOptional()
  @IsIn(['level_1', 'level_2', 'level_3', 'level_4'])
  surgeryLevel?: 'level_1' | 'level_2' | 'level_3' | 'level_4';

  @IsString()
  @IsOptional()
  @IsIn(['elective', 'emergency'])
  surgeryType?: 'elective' | 'emergency';

  @IsString()
  @IsOptional()
  @MaxLength(200)
  surgerySite?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  surgeryPosition?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  surgeryCode?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => SurgeryItemDto)
  surgeryItems?: SurgeryItemDto[];

  @IsString()
  @IsOptional()
  @MaxLength(50)
  incisionType?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  needIcu?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  bloodPreparation?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  bloodAmount?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  bloodLoss?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  skinTest?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  isDaySurgery?: string;

  @IsString()
  @IsOptional()
  patientCondition?: string;

  @IsString()
  @IsOptional()
  pastHistory?: string;

  @IsString()
  @IsOptional()
  pastSurgeryHistory?: string;

  @IsString()
  @IsOptional()
  comorbidities?: string;

  @IsString()
  @IsOptional()
  surgeryPurpose?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiaType?: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  indication?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  surgeonName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  assistantName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  secondAssistantName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiologistName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  scheduledDate?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  scheduledTime?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  operatingRoom?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  scrubNurse?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  circulatingNurse?: string;

  @IsString()
  @IsOptional()
  implants?: string;

  @IsString()
  @IsOptional()
  preoperativeMeds?: string;

  @IsString()
  @IsOptional()
  preoperativePrep?: string;

  @IsString()
  @IsOptional()
  anesthesiaRequirements?: string;

  @IsString()
  @IsOptional()
  intraoperativeRequirements?: string;

  @IsString()
  @IsOptional()
  postoperativeNotes?: string;

  @IsString()
  @IsOptional()
  specialNotes?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  estimatedDuration?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  applicantSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  applicantSignImageKey?: string;

  @IsString()
  @IsOptional()
  applicantSignedAt?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  deptApproverSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  deptApproverSignImageKey?: string;

  @IsString()
  @IsOptional()
  deptApproverSignedAt?: string | null;

  @IsString()
  @IsOptional()
  deptApprovalOpinion?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiaApproverSignerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  anesthesiaApproverSignImageKey?: string;

  @IsString()
  @IsOptional()
  anesthesiaApproverSignedAt?: string | null;

  @IsString()
  @IsOptional()
  anesthesiaOpinion?: string;
}

class ApproveSurgeryRequestDto implements ApproveSurgeryRequestRequest {
  @IsString()
  @IsIn(['department', 'anesthesia'])
  approvalType!: 'department' | 'anesthesia';

  @IsString()
  @IsNotEmpty({ message: '审批人姓名不能为空' })
  @MaxLength(50)
  approverName!: string;

  @IsString()
  @IsOptional()
  opinion?: string;

  @IsOptional()
  @Type(() => Boolean)
  approved!: boolean;

  @IsOptional()
  @IsString()
  approvedAt?: string;
}

class ScheduleSurgeryRequestDto implements ScheduleSurgeryRequest {
  @IsString()
  @IsNotEmpty({ message: '手术日期不能为空' })
  @MaxLength(20)
  scheduledDate!: string;

  @IsString()
  @IsNotEmpty({ message: '手术时间不能为空' })
  @MaxLength(20)
  scheduledTime!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  operatingRoom?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  anesthesiologistName?: string;
}

class CompleteSurgeryRequestDto implements CompleteSurgeryRequest {
  @IsString()
  @IsOptional()
  actualStartTime!: string;

  @IsString()
  @IsOptional()
  actualEndTime!: string;

  @IsString()
  @IsNotEmpty({ message: '手术总结不能为空' })
  surgerySummary!: string;
}

class CancelSurgeryRequestDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

// ========== 输血申请 DTO ==========

class CreateBloodRequestDto implements CreateHisBloodRequestRequest {
  @IsString()
  @IsOptional()
  inpatientId?: string;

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
  @MaxLength(100)
  department?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  ward?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  bedNo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  bloodType?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  rhType?: string;

  @IsString()
  @IsNotEmpty({ message: '血液成分不能为空' })
  @MaxLength(50)
  bloodComponent!: 'whole_blood' | 'rbc' | 'platelet' | 'plasma' | 'cryoprecipitate';

  @IsInt()
  @Type(() => Number)
  @Min(1)
  quantity!: number;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  unit?: string;

  @IsString()
  @IsOptional()
  indication?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  hemoglobin?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  requestingDoctor?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsOptional()
  @Type(() => Boolean)
  autoSubmit?: boolean;
}

class UpdateBloodRequestDto implements UpdateHisBloodRequestRequest {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  bloodComponent?: 'whole_blood' | 'rbc' | 'platelet' | 'plasma' | 'cryoprecipitate';

  @IsInt()
  @Type(() => Number)
  @IsOptional()
  @Min(1)
  quantity?: number;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  unit?: string;

  @IsString()
  @IsOptional()
  indication?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  hemoglobin?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  bloodType?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  rhType?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

class AuditBloodRequestDto implements AuditBloodRequestRequest {
  @IsString()
  @IsNotEmpty({ message: '审核医生不能为空' })
  @MaxLength(50)
  auditDoctor!: string;

  @IsString()
  @IsOptional()
  auditOpinion?: string;

  @IsOptional()
  @Type(() => Boolean)
  approved!: boolean;
}

class IssueBloodRequestDto implements IssueBloodRequestRequest {
  @IsString()
  @IsNotEmpty({ message: '发血人不能为空' })
  @MaxLength(50)
  issuedBy!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  bloodBagNo?: string;
}

class TransfuseBloodRequestDto implements TransfuseBloodRequestRequest {
  @IsString()
  @IsNotEmpty({ message: '输血执行人不能为空' })
  @MaxLength(50)
  transfusedBy!: string;

  @IsString()
  @IsOptional()
  transfusionReaction?: string;
}

class CancelBloodRequestDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

// ========== 会诊申请 DTO ==========

class CreateConsultationDto implements CreateHisConsultationRequest {
  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationType?: 'general' | 'specialty' | 'emergency' | 'mdt' | 'remote';

  @IsString()
  @IsOptional()
  inpatientId?: string;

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
  @MaxLength(100)
  fromDepartment?: string;

  @IsString()
  @IsNotEmpty({ message: '申请科室不能为空' })
  @MaxLength(100)
  toDepartment!: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsNotEmpty({ message: '会诊原因不能为空' })
  consultationReason!: string;

  @IsString()
  @IsOptional()
  conditionSummary?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  requestingDoctor?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationDate?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationTime?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  consultationPlace?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsOptional()
  @Type(() => Boolean)
  autoSubmit?: boolean;
}

class UpdateConsultationDto implements UpdateHisConsultationRequest {
  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationType?: 'general' | 'specialty' | 'emergency' | 'mdt' | 'remote';

  @IsString()
  @IsOptional()
  @MaxLength(100)
  toDepartment?: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  consultationReason?: string;

  @IsString()
  @IsOptional()
  conditionSummary?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationDate?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  consultationTime?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  consultationPlace?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

class ReplyConsultationDto implements ReplyConsultationRequest {
  @IsString()
  @IsNotEmpty({ message: '会诊医生不能为空' })
  @MaxLength(50)
  consultantDoctor!: string;

  @IsString()
  @IsNotEmpty({ message: '回复内容不能为空' })
  replyContent!: string;
}

class CancelConsultationDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

// ========== 检查申请收费流转 DTO ==========

class SendExamToPaymentDto implements SendExamToPaymentRequest {
  @IsArray()
  @ArrayMinSize(1, { message: '检查申请单ID列表不能为空' })
  @IsString({ each: true })
  examRequestIds!: string[];
}

class ConfirmExamPaymentDto implements ConfirmExamPaymentRequest {
  @IsArray()
  @ArrayMinSize(1, { message: '检查申请单ID列表不能为空' })
  @IsString({ each: true })
  examRequestIds!: string[];

  @IsString()
  @IsOptional()
  @MaxLength(20)
  paymentMethod?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  cashierName?: string;
}

class ExecuteExamDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  resultDoctor?: string;
}

class ReportExamDto {
  @IsString()
  resultText!: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  resultDoctor?: string;
}

// ========== 住院医嘱流转 DTO ==========

class VerifyOrderDto {
  @IsString()
  @IsNotEmpty({ message: '护士姓名不能为空' })
  @MaxLength(50)
  nurseName!: string;

  @IsString()
  @IsOptional()
  nurseSignatureUrl?: string;
}

class SignOrderDto {
  @IsString()
  @IsNotEmpty({ message: '护士姓名不能为空' })
  @MaxLength(50)
  nurseName!: string;

  @IsString()
  @IsOptional()
  nurseSignatureUrl?: string;
}

class DispenseOrderDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  pharmacistName?: string;
}

// ========== 邮件管理 DTO ==========

class UpdateEmailTemplateDto implements UpdateEmailTemplateRequest {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subject?: string;

  @IsOptional()
  @IsString()
  bodyHtml?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  docName?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

class TestEmailSendDto implements TestEmailSendRequest {
  @IsString()
  @IsNotEmpty({ message: '收件人不能为空' })
  @MaxLength(200)
  recipient!: string;

  @IsObject()
  @IsOptional()
  data!: Record<string, string>;
}

class UpsertPatientEmailDto implements UpsertPatientEmailRequest {
  @IsString()
  @IsNotEmpty({ message: '患者标识不能为空' })
  @MaxLength(64)
  patientKey!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  email!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  gender?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  age?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  phone?: string;
}

class UpdateEmailRuleDto implements UpdateEmailRuleRequest {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  recipientSource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  triggerMode?: string;

  @IsOptional()
  @IsBoolean()
  attachPdf?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  retryCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  retryInterval?: number;

  @IsOptional()
  @IsBoolean()
  fallbackGuardian?: boolean;
}

class SendSurgeryEmailDto {
  @IsString()
  @IsNotEmpty({ message: '收件人邮箱不能为空' })
  @MaxLength(200)
  recipientEmail!: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  subject?: string;

  @IsString()
  @IsOptional()
  body?: string;

  @IsBoolean()
  @IsOptional()
  attachDocument?: boolean;

  @IsString()
  @IsOptional()
  imageBase64?: string;
}

class SendSurgeryRecordEmailDto {
  @IsString()
  @IsNotEmpty({ message: '收件人邮箱不能为空' })
  @MaxLength(200)
  recipientEmail!: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  subject?: string;

  @IsString()
  @IsOptional()
  body?: string;

  @IsBoolean()
  @IsOptional()
  attachDocument?: boolean;

  @IsString()
  @IsOptional()
  imageBase64?: string;

  @IsObject()
  @IsOptional()
  recordData?: {
    patientName?: string;
    surgeryName?: string;
    surgeryDate?: string;
    surgeon?: string;
    anesthesiaType?: string;
    department?: string;
    surgeryDepartment?: string;
    inpatientNo?: string;
    recordNo?: string;
    surgeonName?: string;
  };
}

@Controller('api/his')
export class HisController {
  constructor(
    private readonly hisService: HisService,
    private readonly mailService: MailService,
  ) {}

  // 获取 HIS 实际已注册的接口清单（由 Nest 运行时元数据生成，非硬编码）
  @Get('integration/routes')
  getIntegrationRoutes() {
    const controllerPath = (Reflect.getMetadata(PATH_METADATA, HisController) as string) || '';
    const proto = HisController.prototype as unknown as Record<string, unknown>;
    const items: Array<{ method: string; path: string; handler: string }> = [];

    for (const handler of Object.getOwnPropertyNames(proto)) {
      if (handler === 'constructor') continue;
      const fn = proto[handler];
      if (typeof fn !== 'function') continue;
      const paths = Reflect.getMetadata(PATH_METADATA, fn) as string | string[] | undefined;
      const methodCode = Reflect.getMetadata(METHOD_METADATA, fn) as number | undefined;
      if (!paths || methodCode === undefined) continue;
      const method = RequestMethod[methodCode] || String(methodCode);
      const routePaths = Array.isArray(paths) ? paths : [paths];
      for (const routePath of routePaths) {
        const suffix = String(routePath || '').replace(/^\/+/, '');
        const fullPath = `/${controllerPath}${suffix ? `/${suffix}` : ''}`.replace(/\/+/g, '/');
        items.push({ method, path: fullPath, handler });
      }
    }

    items.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
    return { items, total: items.length, generatedAt: new Date().toISOString() };
  }

  // HIS 集成健康检查：真实返回服务运行时长与实际注册接口数
  @Get('integration/health')
  getIntegrationHealth() {
    const { total } = this.getIntegrationRoutes();
    return {
      status: 'ok',
      service: 'HIS API',
      routeCount: total,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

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
  @Post('beds')
  async createBed(@Body() dto: CreateBedDto) {
    return this.hisService.createBed(dto);
  }

  // 更新床位
  @Patch('beds/:id')
  async updateBed(@Param('id') id: string, @Body() dto: UpdateBedDto) {
    return this.hisService.updateBed(id, dto);
  }

  // 删除床位
  @Delete('beds/:id')
  async deleteBed(@Param('id') id: string) {
    await this.hisService.deleteBed(id);
    return { success: true };
  }

  // 预约床位（empty → reserved）
  @Post('beds/:id/reserve')
  async reserveBed(@Param('id') id: string, @Body() dto: ReserveBedDto) {
    return this.hisService.reserveBed(id, dto);
  }

  // 占用床位（入院时，reserved/empty → occupied）
  @Post('beds/:id/occupy')
  async occupyBed(@Param('id') id: string, @Body() dto: OccupyBedDto) {
    return this.hisService.occupyBed(id, dto);
  }

  // 释放床位（出院/退床，occupied/reserved → empty）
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

  // 获取住院患者联系邮箱
  @Get('inpatients/:id/email')
  async getInpatientEmail(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ email: string | null }> {
    await this.validateHisToken(req);
    return this.hisService.getInpatientEmail(id);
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

  // 更新住院患者基本信息（性别、年龄、科室、床位、诊断等）
  @Patch('inpatients/:id')
  async updateInpatient(
    @Param('id') id: string,
    @Body() dto: UpdateInpatientDto,
  ): Promise<HisInpatient> {
    return this.hisService.updateInpatient(id, dto);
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

  // 执行医嘱，记录执行护士和执行时间，可选记录执行备注
  @Post('orders/:id/execute')
  async executeOrder(
    @Param('id') id: string,
    @Body('nurseName') nurseName: string,
    @Body('remark') remark?: string,
    @Body('nurseSignatureUrl') nurseSignatureUrl?: string,
  ) {
    await this.hisService.executeOrder(id, nurseName || '护士', remark, nurseSignatureUrl);
    return { success: true };
  }

  // 停止（作废）医嘱
  @Post('orders/:id/stop')
  async stopOrder(@Param('id') id: string) {
    await this.hisService.stopOrder(id);
    return { success: true };
  }

  // 删除医嘱
  @Delete('orders/:id')
  async deleteOrder(@Param('id') id: string) {
    await this.hisService.deleteOrder(id);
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

  // 更新病程记录
  @Patch('progress-notes/:id')
  async updateProgressNote(
    @Param('id') id: string,
    @Body() dto: UpdateHisProgressNoteRequest,
  ) {
    return this.hisService.updateProgressNote(id, dto);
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

  // 麻醉记录（EMR 与 HIS 共用，服务端持久化）
  @Get('anesthesia-records')
  async listAnesthesiaRecords(@Query('patientId') patientId?: string) {
    return this.hisService.listAnesthesiaRecords(patientId);
  }

  @Post('anesthesia-records')
  async saveAnesthesiaRecord(@Body() dto: any) {
    return this.hisService.saveAnesthesiaRecord(dto);
  }

  @Delete('anesthesia-records/:id')
  async deleteAnesthesiaRecord(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteAnesthesiaRecord(id);
    return { success: true };
  }

  // 查询检查申请单列表，可按类型、状态、患者、收费状态过滤
  @Get('exam-requests')
  async listExamRequests(
    @Query('requestType') requestType?: string,
    @Query('status') status?: string,
    @Query('inpatientId') inpatientId?: string,
    @Query('billingStatus') billingStatus?: string,
    @Query('patientName') patientName?: string,
  ) {
    return this.hisService.listExamRequests(
      requestType, status, inpatientId, billingStatus, patientName,
    );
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

  // 作废收费记录（住院费用同步回滚总费用）
  @Delete('fee-records/:id')
  async deleteFeeRecord(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteFeeRecord(id);
    return { success: true };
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

  // 科室扩展字段（地点/电话/主任/床位数/状态）
  @Get('departments/extras')
  async listDepartmentExtras(): Promise<Record<string, Record<string, unknown>>> {
    return this.hisService.listDepartmentExtras();
  }

  @Patch('departments/:id/extra')
  async saveDepartmentExtra(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ): Promise<{ success: boolean }> {
    return this.hisService.saveDepartmentExtra(id, dto);
  }

  @Delete('departments/:id/extra')
  async deleteDepartmentExtra(@Param('id') id: string): Promise<{ success: boolean }> {
    return this.hisService.deleteDepartmentExtra(id);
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

  // 删除药品库存
  @Delete('drug-inventory/:id')
  async deleteDrug(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteDrug(id);
    return { success: true };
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

  // ========== 门诊挂号 ==========

  @Get('registrations')
  async listRegistrations(): Promise<Record<string, unknown>[]> {
    return this.hisService.listRegistrations();
  }

  @Post('registrations')
  async createRegistration(@Body() dto: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.hisService.createRegistration(dto);
  }

  @Patch('registrations/:id/refund')
  async refundRegistration(@Param('id') id: string): Promise<Record<string, unknown>> {
    return this.hisService.refundRegistration(id);
  }

  @Patch('registrations/:id/triage-status')
  async updateRegistrationTriageStatus(
    @Param('id') id: string,
    @Body() dto: { status?: string },
  ): Promise<Record<string, unknown>> {
    return this.hisService.updateRegistrationTriageStatus(id, String(dto.status ?? ''));
  }

  @Delete('registrations/:id')
  async deleteRegistration(@Param('id') id: string): Promise<{ success: boolean }> {
    return this.hisService.deleteRegistration(id);
  }

  @Get('emergency-patients')
  async listEmergencyPatients(): Promise<Record<string, unknown>[]> {
    return this.hisService.listEmergencyPatients();
  }

  @Post('emergency-patients')
  async createEmergencyPatient(@Body() dto: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.hisService.createEmergencyPatient(dto);
  }

  @Patch('emergency-patients/:id')
  async updateEmergencyPatient(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return this.hisService.updateEmergencyPatient(id, dto);
  }

  @Delete('emergency-patients/:id')
  async deleteEmergencyPatient(@Param('id') id: string): Promise<{ success: boolean }> {
    return this.hisService.deleteEmergencyPatient(id);
  }

  @Get('drug-dict')
  async listDrugDictEntries(): Promise<Record<string, unknown>[]> {
    return this.hisService.listDrugDictEntries();
  }

  @Post('drug-dict')
  async createDrugDictEntry(@Body() dto: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.hisService.createDrugDictEntry(dto);
  }

  @Delete('drug-dict/:id')
  async deleteDrugDictEntry(@Param('id') id: string): Promise<{ success: boolean }> {
    return this.hisService.deleteDrugDictEntry(id);
  }

  @Get('treatment-items')
  async getTreatmentItems(): Promise<Record<string, unknown>[]> {
    return this.hisService.getTreatmentItems();
  }

  @Put('treatment-items')
  async saveTreatmentItems(
    @Body() body: Record<string, unknown>[],
  ): Promise<{ success: boolean; count: number }> {
    return this.hisService.saveTreatmentItems(body);
  }

  @Get('operating-rooms')
  async getOperatingRooms(): Promise<Record<string, unknown>[]> {
    return this.hisService.getOperatingRooms();
  }

  @Put('operating-rooms')
  async saveOperatingRooms(
    @Body() body: Record<string, unknown>[],
  ): Promise<{ success: boolean; count: number }> {
    return this.hisService.saveOperatingRooms(body);
  }

  @Get('preop-visits')
  async getPreopVisits(): Promise<Record<string, unknown>[]> {
    return this.hisService.getPreopVisits();
  }

  @Put('preop-visits')
  async savePreopVisits(
    @Body() body: Record<string, unknown>[],
  ): Promise<{ success: boolean; count: number }> {
    return this.hisService.savePreopVisits(body);
  }

  @Get('or-billing')
  async getOrBilling(): Promise<{ items: Record<string, unknown>[]; bills: Record<string, unknown>[] }> {
    return this.hisService.getOrBilling();
  }

  @Put('or-billing')
  async saveOrBilling(
    @Body() body: { items?: unknown; bills?: unknown },
  ): Promise<{ success: boolean; itemCount: number; billCount: number }> {
    return this.hisService.saveOrBilling(body);
  }

  @Get('pacu-records')
  async getPacuRecords(): Promise<Record<string, unknown>[]> {
    return this.hisService.getPacuRecords();
  }

  @Put('pacu-records')
  async savePacuRecords(
    @Body() body: Record<string, unknown>[],
  ): Promise<{ success: boolean; count: number }> {
    return this.hisService.savePacuRecords(body);
  }

  @Get('surgery-records')
  async getSurgeryRecords(): Promise<Record<string, unknown>[]> {
    return this.hisService.getSurgeryRecords();
  }

  @Put('surgery-records')
  async saveSurgeryRecords(
    @Body() body: Record<string, unknown>[],
  ): Promise<{ success: boolean; count: number }> {
    return this.hisService.saveSurgeryRecords(body);
  }

  @Get('or-consumables')
  async getOrConsumables(): Promise<{ consumables: Record<string, unknown>[]; purchaseOrders: Record<string, unknown>[]; outboundRecords: Record<string, unknown>[] }> {
    return this.hisService.getOrConsumables();
  }

  @Put('or-consumables')
  async saveOrConsumables(
    @Body() body: { consumables?: unknown; purchaseOrders?: unknown; outboundRecords?: unknown },
  ): Promise<{ success: boolean; consumableCount: number; orderCount: number; outboundCount: number }> {
    return this.hisService.saveOrConsumables(body);
  }

  @Get('anesthesia-session')
  async getAnesthesiaSession(): Promise<{ patient: Record<string, unknown> | null; vitalRecords: Record<string, unknown>[]; drugRecords: Record<string, unknown>[] }> {
    return this.hisService.getAnesthesiaSession();
  }

  @Put('anesthesia-session')
  async saveAnesthesiaSession(
    @Body() body: { patient?: unknown; vitalRecords?: unknown; drugRecords?: unknown },
  ): Promise<{ success: boolean; vitalCount: number; drugCount: number }> {
    return this.hisService.saveAnesthesiaSession(body);
  }

  @Get('pending-admissions')
  async getPendingAdmissions(): Promise<{ certificates: Record<string, unknown>[]; transfers: Record<string, unknown>[] }> {
    return this.hisService.getPendingAdmissions();
  }

  @Put('pending-admissions')
  async savePendingAdmissions(
    @Body() body: { certificates?: unknown; transfers?: unknown },
  ): Promise<{ success: boolean; certificateCount: number; transferCount: number }> {
    return this.hisService.savePendingAdmissions(body);
  }

  @Get('discharge-meds')
  async getDischargeMeds(): Promise<Record<string, Record<string, unknown>[]>> {
    return this.hisService.getDischargeMeds();
  }

  @Put('discharge-meds')
  async saveDischargeMeds(
    @Body() body: Record<string, unknown>,
  ): Promise<{ success: boolean; patientCount: number }> {
    return this.hisService.saveDischargeMeds(body);
  }

  @Get('fee-details/:id')
  async getFeeDetail(@Param('id') id: string): Promise<Record<string, unknown> | null> {
    return this.hisService.getFeeDetail(id);
  }

  @Put('fee-details/:id')
  async saveFeeDetail(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ): Promise<{ success: boolean }> {
    return this.hisService.saveFeeDetail(id, body);
  }

  @Delete('fee-details/:id')
  async deleteFeeDetail(@Param('id') id: string): Promise<{ success: boolean }> {
    return this.hisService.deleteFeeDetail(id);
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

  // 清空内存中的系统日志
  @Delete('ops/logs')
  async clearSystemLogs(): Promise<{ success: boolean; cleared: number }> {
    return this.hisService.clearSystemLogs();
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

  // ========== 管理员：测试数据清理 ==========

  // 清理全站测试数据（患者、病历、申请单等），保留指定演示数据
  @Post('admin/cleanup-test-data')
  async cleanupTestData(@Req() req: Request) {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.runCleanupTestData();
  }

  // ========== 管理员：业务数据重置 ==========

  // 管理员重置业务数据（清空患者/医嘱/费用等，保留基础字典和用户）
  @Post('admin/reset-business-data')
  async resetBusinessData(): Promise<HisResetBusinessDataResponse> {
    return this.hisService.resetBusinessData();
  }

  // ========== 模拟门诊病历管理 ==========

  // 分页查询所有模拟门诊病历（支持按姓名/病历号搜索、按科室筛选）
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

  // 查询重复病历分组（静态路由必须在 :id 之前）
  @Get('clinic-records/duplicates')
  async getDuplicateClinicRecords(
    @Req() req: Request,
  ): Promise<import('@shared/api.interface').DuplicateClinicRecordsResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.getDuplicateClinicRecords();
  }

  // 合并重复病历（静态路由必须在 :id 之前）
  @Post('clinic-records/merge')
  async mergeDuplicateClinicRecords(
    @Req() req: Request,
    @Body() dto: MergeDuplicateClinicRecordsDto,
  ): Promise<import('@shared/api.interface').MergeDuplicateClinicRecordsResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.mergeDuplicateClinicRecords(dto.groupKey, dto.keepId);
  }

  // 获取单条模拟门诊病历详情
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

  // 质控列表（按状态筛选门诊病历）
  @Get('qc/clinic-records')
  async listQcClinicRecords(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('department') department?: string,
  ): Promise<ClinicRecordListResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    const validStatus = status === 'pending' || status === 'approved' || status === 'rejected'
      ? status
      : undefined;
    return this.hisService.listQcClinicRecords(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
      validStatus,
      keyword,
      department,
    );
  }

  // 门诊质控评分元数据（列表页回显已评分的等级/分数）
  @Get('qc/clinic-scores')
  async listClinicQcScores(@Req() req: Request): Promise<Record<string, any>> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.listClinicQcMeta();
  }

  // 质控通过
  @Post('qc/clinic-records/:id/approve')
  async approveClinicRecordQc(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: {
      comment?: string;
      score?: number;
      qcLevel?: string;
      qcDoctor?: string;
      suggestions?: string;
    },
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.approveClinicRecordQc(id, dto.comment);
    await this.hisService.saveClinicQcMeta(id, {
      status: '已完成',
      score: Number(dto.score) || 0,
      qcLevel: dto.qcLevel || '',
      qcOpinion: dto.comment || '',
      qcDoctor: dto.qcDoctor || '',
      suggestions: dto.suggestions || dto.comment || '',
      qcTime: new Date().toISOString().slice(0, 10),
    });
    return { success: true };
  }

  // 质控驳回
  @Post('qc/clinic-records/:id/reject')
  async rejectClinicRecordQc(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: { comment: string },
  ): Promise<{ success: boolean }> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    await this.hisService.rejectClinicRecordQc(id, dto.comment);
    return { success: true };
  }

  // 删除门诊病历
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
    @Query('patientType') patientType?: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
  ): Promise<PatientSearchResponse> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    await this.hisService.getCurrentUser(token);
    return this.hisService.searchPatients(
      keyword,
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 20,
      patientType,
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
    Logger.log(`deletePatient 请求，id: ${id}`, 'HisController');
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
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
    @Query('clinicRecordId') clinicRecordId?: string,
  ): Promise<HospitalCertificateListResponse> {
    await this.validateHisToken(req);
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
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<HospitalCertificate> {
    await this.validateHisToken(req);
    return this.hisService.getHospitalCertificate(id);
  }

  // 创建住院证
  @Post('hospital-certificates')
  async createHospitalCertificate(
    @Req() req: Request,
    @Body() dto: CreateHospitalCertificateDto,
  ): Promise<HospitalCertificate> {
    await this.validateHisToken(req);
    return this.hisService.createHospitalCertificate(dto);
  }

  // 更新住院证
  @Patch('hospital-certificates/:id')
  async updateHospitalCertificate(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateHospitalCertificateDto,
  ): Promise<HospitalCertificate> {
    await this.validateHisToken(req);
    return this.hisService.updateHospitalCertificate(id, dto);
  }

  // 删除住院证
  @Delete('hospital-certificates/:id')
  async deleteHospitalCertificate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    await this.validateHisToken(req);
    await this.hisService.deleteHospitalCertificate(id);
    return { success: true };
  }

  @Post('email/hospital-certificates/:id/send-to-patient')
  async sendHospitalCertificateToPatient(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: { email: string; imageBase64?: string },
  ): Promise<{ success: boolean; error?: string }> {
    await this.validateHisToken(req);
    if (!body?.email) {
      throw new BadRequestException('收件人邮箱不能为空');
    }
    return this.hisService.sendHospitalCertificateToPatient(
      id,
      body.email,
      body.imageBase64,
    );
  }

  // 手动发送手术申请单邮件
  @Post('email/surgery-request/:id/send')
  async sendSurgeryRequestEmail(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: SendSurgeryEmailDto,
  ): Promise<{ success: boolean; logId?: string; error?: string }> {
    await this.validateHisToken(req);
    if (!body?.recipientEmail) {
      throw new BadRequestException('收件人邮箱不能为空');
    }
    return this.hisService.sendSurgeryRequestEmail(id, {
      recipientEmail: body.recipientEmail,
      subject: body.subject,
      body: body.body,
      attachDocument: body.attachDocument,
      imageBase64: body.imageBase64,
    });
  }

  // 手动发送手术记录邮件
  @Post('email/surgery-record/:id/send')
  async sendSurgeryRecordEmail(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: SendSurgeryRecordEmailDto,
  ): Promise<{ success: boolean; logId?: string; error?: string }> {
    await this.validateHisToken(req);
    if (!body?.recipientEmail) {
      throw new BadRequestException('收件人邮箱不能为空');
    }
    return this.hisService.sendSurgeryRecordEmail(id, {
      recipientEmail: body.recipientEmail,
      subject: body.subject,
      body: body.body,
      attachDocument: body.attachDocument,
      imageBase64: body.imageBase64,
      recordData: body.recordData,
    });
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

  // 保存/更新护士某天排班，休息与休假会清除已落库班次
  @Put('schedules/nurse')
  async upsertNurseSchedule(
    @Body() body: { nurseId?: string; scheduleDate?: string; shiftType?: string; departmentId?: string },
  ): Promise<{ success: boolean; id?: string; cleared?: boolean }> {
    if (!body?.nurseId || !body?.scheduleDate || !body?.shiftType) {
      throw new BadRequestException('护士、排班日期与班次不能为空');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.scheduleDate)) {
      throw new BadRequestException('排班日期格式应为 YYYY-MM-DD');
    }
    return this.hisService.upsertNurseSchedule({
      nurseId: body.nurseId,
      scheduleDate: body.scheduleDate,
      shiftType: body.shiftType,
      departmentId: body.departmentId,
    });
  }

  // ========== 处方流转 ==========

  @Get('prescriptions')
  async listPrescriptions(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('billingStatus') billingStatus?: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
    @Query('prescriptionType') prescriptionType?: string,
    @Query('keyword') keyword?: string,
  ): Promise<HisPrescriptionListResponse> {
    return this.hisService.listPrescriptions({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      status: status as HisPrescriptionListParams['status'],
      billingStatus,
      patientName,
      department,
      prescriptionType: prescriptionType as HisPrescriptionListParams['prescriptionType'],
      keyword,
    });
  }

  @Post('prescriptions')
  async createPrescription(
    @Body() dto: CreatePrescriptionDto,
  ): Promise<{ id: string }> {
    return this.hisService.createPrescription(dto);
  }

  @Get('prescriptions/:id')
  async getPrescription(@Param('id') id: string): Promise<HisPrescription> {
    return this.hisService.getPrescription(id);
  }

  @Patch('prescriptions/:id')
  async updatePrescription(
    @Param('id') id: string,
    @Body() dto: UpdatePrescriptionDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.updatePrescription(id, dto);
    return { success: true };
  }

  @Delete('prescriptions/:id')
  async deletePrescription(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deletePrescription(id);
    return { success: true };
  }

  @Post('prescriptions/send-to-payment')
  async sendPrescriptionsToPayment(
    @Body() dto: SendPrescriptionToPaymentDto,
  ): Promise<{ updatedCount: number }> {
    return this.hisService.sendPrescriptionsToPayment(dto.prescriptionIds);
  }

  @Post('prescriptions/confirm-payment')
  async confirmPrescriptionPayment(
    @Body() dto: ConfirmPrescriptionPaymentDto,
  ): Promise<{ updatedCount: number }> {
    return this.hisService.confirmPrescriptionPayment(
      dto.prescriptionIds,
      dto.paymentMethod ?? 'self_pay',
      dto.cashierName,
      dto.autoSendToPharmacy ?? false,
    );
  }

  @Post('prescriptions/:id/dispense')
  async dispensePrescription(
    @Param('id') id: string,
    @Body() dto: DispensePrescriptionDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.dispensePrescription(id, dto.pharmacistName);
    return { success: true };
  }

  @Post('prescriptions/:id/cancel')
  async cancelPrescription(
    @Param('id') id: string,
    @Body() dto: CancelPrescriptionDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.cancelPrescription(id, dto.reason);
    return { success: true };
  }

  // ========== 手术申请 ==========

  @Get('surgery-requests')
  async listSurgeryRequests(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
    @Query('scheduledDate') scheduledDate?: string,
    @Query('keyword') keyword?: string,
  ): Promise<HisSurgeryRequestListResponse> {
    return this.hisService.listSurgeryRequests({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      status: status as HisSurgeryRequestListParams['status'],
      patientName,
      department,
      scheduledDate,
      keyword,
    });
  }

  @Post('surgery-requests')
  async createSurgeryRequest(
    @Body() dto: CreateSurgeryRequestDto,
  ): Promise<{ id: string }> {
    return this.hisService.createSurgeryRequest(dto);
  }

  @Get('surgery-requests/:id')
  async getSurgeryRequest(@Param('id') id: string): Promise<HisSurgeryRequest> {
    return this.hisService.getSurgeryRequest(id);
  }

  @Patch('surgery-requests/:id')
  async updateSurgeryRequest(
    @Param('id') id: string,
    @Body() dto: UpdateSurgeryRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.updateSurgeryRequest(id, dto);
    return { success: true };
  }

  @Delete('surgery-requests/:id')
  async deleteSurgeryRequest(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteSurgeryRequest(id);
    return { success: true };
  }

  @Post('surgery-requests/:id/submit')
  async submitSurgeryRequest(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.submitSurgeryRequest(id);
    return { success: true };
  }

  @Post('surgery-requests/:id/approve')
  async approveSurgeryRequest(
    @Param('id') id: string,
    @Body() dto: ApproveSurgeryRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.approveSurgeryRequest(id, dto);
    return { success: true };
  }

  @Post('surgery-requests/:id/schedule')
  async scheduleSurgery(
    @Param('id') id: string,
    @Body() dto: ScheduleSurgeryRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.scheduleSurgery(id, dto);
    return { success: true };
  }

  @Post('surgery-requests/:id/start')
  async startSurgery(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.startSurgery(id);
    return { success: true };
  }

  @Post('surgery-requests/:id/complete')
  async completeSurgery(
    @Param('id') id: string,
    @Body() dto: CompleteSurgeryRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.completeSurgery(id, dto);
    return { success: true };
  }

  @Post('surgery-requests/:id/cancel')
  async cancelSurgeryRequest(
    @Param('id') id: string,
    @Body() dto: CancelSurgeryRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.cancelSurgeryRequest(id, dto.reason);
    return { success: true };
  }

  // ========== 输血申请 ==========

  @Get('blood-requests')
  async listBloodRequests(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('patientName') patientName?: string,
    @Query('department') department?: string,
    @Query('keyword') keyword?: string,
  ): Promise<HisBloodRequestListResponse> {
    return this.hisService.listBloodRequests({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      status: status as HisBloodRequestListParams['status'],
      patientName,
      department,
      keyword,
    });
  }

  @Post('blood-requests')
  async createBloodRequest(
    @Body() dto: CreateBloodRequestDto,
  ): Promise<{ id: string }> {
    return this.hisService.createBloodRequest(dto);
  }

  @Get('blood-requests/:id')
  async getBloodRequest(@Param('id') id: string): Promise<HisBloodRequest> {
    return this.hisService.getBloodRequest(id);
  }

  @Patch('blood-requests/:id')
  async updateBloodRequest(
    @Param('id') id: string,
    @Body() dto: UpdateBloodRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.updateBloodRequest(id, dto);
    return { success: true };
  }

  @Delete('blood-requests/:id')
  async deleteBloodRequest(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteBloodRequest(id);
    return { success: true };
  }

  @Post('blood-requests/:id/submit')
  async submitBloodRequest(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.submitBloodRequest(id);
    return { success: true };
  }

  @Post('blood-requests/:id/audit')
  async auditBloodRequest(
    @Param('id') id: string,
    @Body() dto: AuditBloodRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.auditBloodRequest(id, dto);
    return { success: true };
  }

  @Post('blood-requests/:id/issue')
  async issueBloodRequest(
    @Param('id') id: string,
    @Body() dto: IssueBloodRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.issueBloodRequest(id, dto);
    return { success: true };
  }

  @Post('blood-requests/:id/transfuse')
  async transfuseBloodRequest(
    @Param('id') id: string,
    @Body() dto: TransfuseBloodRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.transfuseBloodRequest(id, dto);
    return { success: true };
  }

  @Post('blood-requests/:id/cancel')
  async cancelBloodRequest(
    @Param('id') id: string,
    @Body() dto: CancelBloodRequestDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.cancelBloodRequest(id, dto.reason);
    return { success: true };
  }

  // ========== 会诊申请 ==========

  @Get('consultations')
  async listConsultations(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('patientName') patientName?: string,
    @Query('fromDepartment') fromDepartment?: string,
    @Query('toDepartment') toDepartment?: string,
    @Query('keyword') keyword?: string,
  ): Promise<HisConsultationListResponse> {
    return this.hisService.listConsultations({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      status: status as HisConsultationListParams['status'],
      patientName,
      fromDepartment,
      toDepartment,
      keyword,
    });
  }

  @Post('consultations')
  async createConsultation(
    @Body() dto: CreateConsultationDto,
  ): Promise<{ id: string }> {
    return this.hisService.createConsultation(dto);
  }

  @Get('consultations/:id')
  async getConsultation(@Param('id') id: string): Promise<HisConsultation> {
    return this.hisService.getConsultation(id);
  }

  @Patch('consultations/:id')
  async updateConsultation(
    @Param('id') id: string,
    @Body() dto: UpdateConsultationDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.updateConsultation(id, dto);
    return { success: true };
  }

  @Delete('consultations/:id')
  async deleteConsultation(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteConsultation(id);
    return { success: true };
  }

  @Post('consultations/:id/submit')
  async submitConsultation(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.submitConsultation(id);
    return { success: true };
  }

  @Post('consultations/:id/reply')
  async replyConsultation(
    @Param('id') id: string,
    @Body() dto: ReplyConsultationDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.replyConsultation(id, dto);
    return { success: true };
  }

  @Post('consultations/:id/cancel')
  async cancelConsultation(
    @Param('id') id: string,
    @Body() dto: CancelConsultationDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.cancelConsultation(id, dto.reason);
    return { success: true };
  }

  // 护士核对医嘱
  @Post('orders/:id/verify')
  async verifyOrder(
    @Param('id') id: string,
    @Body() dto: VerifyOrderDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.verifyOrder(id, dto.nurseName, dto.nurseSignatureUrl);
    return { success: true };
  }

  // 仅补护士签名，不改动医嘱状态
  @Post('orders/:id/sign')
  async signOrder(
    @Param('id') id: string,
    @Body() dto: SignOrderDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.signOrder(id, dto.nurseName, dto.nurseSignatureUrl);
    return { success: true };
  }

  // 住院药品医嘱发送药房
  @Post('orders/:id/send-to-pharmacy')
  async sendOrderToPharmacy(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.sendOrderToPharmacy(id);
    return { success: true };
  }

  // 住院药房发药确认
  @Post('orders/:id/dispense')
  async dispenseOrder(
    @Param('id') id: string,
    @Body() dto: DispenseOrderDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.dispenseOrder(id, dto.pharmacistName ?? '');
    return { success: true };
  }

  // 批量发送检查申请到收费处
  @Post('exam-requests/send-to-payment')
  async sendExamToPayment(
    @Body() dto: SendExamToPaymentDto,
  ) {
    return this.hisService.sendExamToPayment(dto.examRequestIds);
  }

  // 确认检查收费
  @Post('exam-requests/confirm-payment')
  async confirmExamPayment(
    @Body() dto: ConfirmExamPaymentDto,
  ) {
    return this.hisService.confirmExamPayment(
      dto.examRequestIds,
      dto.paymentMethod,
      dto.cashierName,
    );
  }

  // 开始执行检查
  @Post('exam-requests/:id/execute')
  async executeExam(
    @Param('id') id: string,
    @Body() dto: ExecuteExamDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.executeExam(id, dto.resultDoctor);
    return { success: true };
  }

  // 出具检查报告
  @Post('exam-requests/:id/report')
  async reportExam(
    @Param('id') id: string,
    @Body() dto: ReportExamDto,
  ): Promise<{ success: boolean }> {
    await this.hisService.reportExam(id, dto.resultText, dto.resultDoctor);
    return { success: true };
  }

  // ========== 文书记录汇总 ==========

  @Get('document-records')
  async listDocumentRecords(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: DocumentRecordType,
    @Query('patientName') patientName?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ListDocumentRecordsResponse> {
    return this.hisService.listDocumentRecords({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      type,
      patientName,
      startDate,
      endDate,
    });
  }

  // ====================== 邮件模板管理 ======================

  @Get('email/patient-email-by-no')
  async getPatientEmailByNo(@Query('no') no: string, @Req() req: Request): Promise<{ email: string | null }> {
    await this.validateHisToken(req);
    const email = await this.mailService.getPatientEmailByNo(no);
    return { email };
  }

  @Get('email/config-status')
  async getEmailConfigStatus(@Req() req: Request): Promise<SmtpConfigStatus> {
    await this.validateHisToken(req);
    return this.mailService.getSmtpConfigStatus();
  }

  @Get('email/templates')
  async listEmailTemplates(
    @Req() req: Request,
  ): Promise<EmailTemplateListResponse> {
    await this.validateHisToken(req);
    const items: EmailTemplate[] = await this.mailService.listTemplates();
    return { items };
  }

  @Get('email/templates/:id')
  async getEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailTemplate> {
    await this.validateHisToken(req);
    const tpl = await this.mailService.getTemplate(id);
    if (!tpl) throw new NotFoundException('模板不存在');
    return tpl;
  }

  @Patch('email/templates/:id')
  async updateEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateEmailTemplateDto,
  ): Promise<EmailTemplate> {
    await this.validateHisToken(req);
    return this.mailService.updateTemplate(id, dto);
  }

  @Post('email/templates/:id/test-send')
  async testSendEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: TestEmailSendDto,
  ): Promise<EmailSendResult> {
    await this.validateHisToken(req);
    return this.mailService.testSendTemplate(id, dto.recipient, dto.data || {});
  }

  @Post('email/templates/:id/toggle')
  async toggleEmailTemplate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailTemplate> {
    await this.validateHisToken(req);
    return this.mailService.toggleTemplate(id);
  }

  // ====================== 发送记录 ======================

  @Get('email/logs')
  async listEmailLogs(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('documentType') documentType?: string,
    @Query('status') status?: EmailLogStatus,
    @Query('recipientEmail') recipientEmail?: string,
  ): Promise<EmailLogListResponse> {
    await this.validateHisToken(req);
    return this.mailService.listLogs({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      documentType,
      status,
      recipientEmail,
    });
  }

  @Post('email/logs/:id/resend')
  async resendEmailLog(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<EmailSendResult> {
    await this.validateHisToken(req);
    return this.mailService.resendLog(id);
  }

  // ====================== 患者联系邮箱 ======================

  @Get('email/patient-emails/by-key/:patientKey')
  async getPatientEmailByKey(
    @Req() req: Request,
    @Param('patientKey') patientKey: string,
  ): Promise<{ email: string | null }> {
    await this.validateHisToken(req);
    const email = await this.mailService.getPatientEmailByKey(patientKey);
    return { email };
  }

  @Get('email/patient-emails')
  async listPatientEmails(
    @Req() req: Request,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
  ): Promise<PatientEmailListResponse> {
    await this.validateHisToken(req);
    return this.mailService.listPatientEmails({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      patientName,
    });
  }

  @Post('email/patient-emails')
  async upsertPatientEmail(
    @Req() req: Request,
    @Body() dto: UpsertPatientEmailDto,
  ): Promise<PatientEmailItem> {
    await this.validateHisToken(req);
    return this.mailService.upsertPatientEmail(dto);
  }

  @Patch('email/patient-emails/:patientKey')
  async updatePatientEmail(
    @Req() req: Request,
    @Param('patientKey') patientKey: string,
    @Body() dto: UpsertPatientEmailDto,
  ): Promise<PatientEmailItem> {
    await this.validateHisToken(req);
    return this.mailService.upsertPatientEmail({
      ...dto,
      patientKey,
    });
  }

  @Delete('email/patient-emails/:patientKey')
  async clearPatientEmail(
    @Req() req: Request,
    @Param('patientKey') patientKey: string,
  ): Promise<{ success: boolean }> {
    await this.validateHisToken(req);
    await this.mailService.clearPatientEmail(patientKey);
    return { success: true };
  }

  // ====================== 自动发送规则 ======================

  @Get('email/rules')
  async listEmailRules(
    @Req() req: Request,
  ): Promise<EmailRuleListResponse> {
    await this.validateHisToken(req);
    return this.mailService.listRules();
  }

  @Patch('email/rules/:id')
  async updateEmailRule(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateEmailRuleDto,
  ): Promise<EmailRule> {
    await this.validateHisToken(req);
    return this.mailService.updateRule(id, dto);
  }

  private async validateHisToken(req: Request): Promise<void> {
    const token =
      (req.headers['x-his-token'] as string) ||
      req.headers.authorization?.replace('Bearer ', '') ||
      '';
    if (!token) {
      throw new UnauthorizedException('未登录');
    }
    await this.hisService.getCurrentUser(token);
  }
}
