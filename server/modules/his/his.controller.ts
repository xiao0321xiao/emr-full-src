import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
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
} from '@shared/api.interface';

@Controller('api/his')
export class HisController {
  constructor(private readonly hisService: HisService) {}

  @Get('campuses')
  async listCampuses() {
    return this.hisService.listCampuses();
  }

  @Get('departments')
  async listDepartments(@Query('deptType') deptType?: string) {
    return this.hisService.listDepartments(deptType);
  }

  @Get('beds')
  async listBeds(
    @Query('deptId') deptId?: string,
    @Query('status') status?: string,
  ) {
    return this.hisService.listBeds(deptId, status);
  }

  @Get('inpatients')
  async listInpatients(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('patientName') patientName?: string,
    @Query('deptId') deptId?: string,
    @Query('status') status?: string,
  ) {
    return this.hisService.listInpatients({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      patientName,
      deptId,
      status,
    });
  }

  @Get('inpatients/:id')
  async getInpatient(@Param('id') id: string) {
    return this.hisService.getInpatient(id);
  }

  @Post('inpatients')
  async admitInpatient(@Body() dto: CreateHisInpatientRequest) {
    return this.hisService.admitInpatient(dto);
  }

  @Post('inpatients/:id/discharge')
  async dischargeInpatient(
    @Param('id') id: string,
    @Body() dto: DischargeRequest,
  ) {
    await this.hisService.dischargeInpatient(id, dto);
    return { success: true };
  }

  @Post('inpatients/:id/transfer')
  async transferInpatient(
    @Param('id') id: string,
    @Body() dto: TransferRequest,
  ) {
    await this.hisService.transferInpatient(id, dto);
    return { success: true };
  }

  @Get('orders')
  async listOrders(
    @Query('inpatientId') inpatientId?: string,
    @Query('status') status?: string,
    @Query('orderType') orderType?: string,
  ) {
    return this.hisService.listOrders(inpatientId, status, orderType);
  }

  @Post('orders')
  async createOrder(@Body() dto: CreateHisOrderRequest) {
    return this.hisService.createOrder(dto);
  }

  @Post('orders/:id/execute')
  async executeOrder(
    @Param('id') id: string,
    @Body('nurseName') nurseName: string,
  ) {
    await this.hisService.executeOrder(id, nurseName || '护士');
    return { success: true };
  }

  @Post('orders/:id/stop')
  async stopOrder(@Param('id') id: string) {
    await this.hisService.stopOrder(id);
    return { success: true };
  }

  @Get('progress-notes')
  async listProgressNotes(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listProgressNotes(inpatientId);
  }

  @Post('progress-notes')
  async createProgressNote(@Body() dto: CreateHisProgressNoteRequest) {
    return this.hisService.createProgressNote(dto);
  }

  @Get('vital-signs')
  async listVitalSigns(
    @Query('inpatientId') inpatientId: string,
    @Query('date') date?: string,
  ) {
    return this.hisService.listVitalSigns(inpatientId, date);
  }

  @Post('vital-signs')
  async createVitalSign(@Body() dto: CreateHisVitalSignRequest) {
    return this.hisService.createVitalSign(dto);
  }

  @Get('nursing-records')
  async listNursingRecords(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listNursingRecords(inpatientId);
  }

  @Post('nursing-records')
  async createNursingRecord(@Body() dto: CreateHisNursingRecordRequest) {
    return this.hisService.createNursingRecord(dto);
  }

  @Get('drug-inventory')
  async listDrugInventory(
    @Query('keyword') keyword?: string,
    @Query('lowStockOnly') lowStockOnly?: string,
  ) {
    return this.hisService.listDrugInventory(keyword, lowStockOnly === 'true');
  }

  @Get('dispenses')
  async listDispenses(@Query('status') status?: string) {
    return this.hisService.listDispenses(status);
  }

  @Post('dispenses')
  async createDispense(@Body() dto: CreatePharmacyDispenseRequest) {
    return this.hisService.createDispense(dto);
  }

  @Post('dispenses/:id/dispense')
  async dispenseDrug(
    @Param('id') id: string,
    @Body('pharmacistName') pharmacistName: string,
  ) {
    await this.hisService.dispenseDrug(id, pharmacistName || '药师');
    return { success: true };
  }

  @Get('exam-requests')
  async listExamRequests(
    @Query('requestType') requestType?: string,
    @Query('status') status?: string,
    @Query('inpatientId') inpatientId?: string,
  ) {
    return this.hisService.listExamRequests(requestType, status, inpatientId);
  }

  @Post('exam-requests')
  async createExamRequest(@Body() dto: CreateExamRequestRequest) {
    return this.hisService.createExamRequest(dto);
  }

  @Patch('exam-requests/:id/result')
  async updateExamResult(
    @Param('id') id: string,
    @Body() dto: UpdateExamResultRequest,
  ) {
    await this.hisService.updateExamResult(id, dto);
    return { success: true };
  }

  @Get('fee-records')
  async listFeeRecords(
    @Query('sourceType') sourceType?: string,
    @Query('inpatientId') inpatientId?: string,
    @Query('feeType') feeType?: string,
  ) {
    return this.hisService.listFeeRecords(sourceType, inpatientId, feeType);
  }

  @Post('fee-records')
  async createFeeRecord(@Body() dto: CreateFeeRecordRequest) {
    return this.hisService.createFeeRecord(dto);
  }

  @Get('deposits')
  async listDeposits(@Query('inpatientId') inpatientId: string) {
    return this.hisService.listDeposits(inpatientId);
  }

  @Post('deposits')
  async createDeposit(@Body() dto: CreateDepositRequest) {
    return this.hisService.createDeposit(dto);
  }

  @Get('discharge-summary/:inpatientId')
  async getDischargeSummary(@Param('inpatientId') inpatientId: string) {
    return this.hisService.getDischargeSummary(inpatientId);
  }

  @Get('record-home/:inpatientId')
  async getInpatientRecordHome(@Param('inpatientId') inpatientId: string) {
    return this.hisService.getInpatientRecordHome(inpatientId);
  }

  @Post('record-home/:inpatientId')
  async upsertInpatientRecordHome(
    @Param('inpatientId') inpatientId: string,
    @Body() data: any,
  ) {
    await this.hisService.upsertInpatientRecordHome(inpatientId, data);
    return { success: true };
  }

  @Get('statistics/overview')
  async getStatisticsOverview() {
    return this.hisService.getStatisticsOverview();
  }
}
