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
} from '@nestjs/common';
import type { Request, Response } from 'express';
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

  // ========== HIS 登录 / 登出 ==========

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: HisLoginRequest): Promise<HisLoginResponse> {
    if (!dto.username || !dto.password) {
      throw new BadRequestException('用户名和密码不能为空');
    }
    return this.hisService.login(dto.username.trim(), dto.password);
  }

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

  @Get('auth/me')
  async authMe(@Req() req: Request): Promise<HisUser> {
    const token = req.headers['x-his-token'] as string || req.headers['authorization']?.replace('Bearer ', '') || '';
    return this.hisService.getCurrentUser(token);
  }

  // ========== HIS 账号管理 ==========

  @Get('users')
  async listUsers(
    @Query('role') role?: string,
    @Query('departmentId') departmentId?: string,
  ): Promise<HisUserListResponse> {
    return this.hisService.listUsers(role, departmentId);
  }

  @Post('users')
  async createUser(@Body() dto: HisCreateUserRequest): Promise<HisUser> {
    return this.hisService.createUser(dto);
  }

  @Patch('users/:id')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: HisUpdateUserRequest,
  ): Promise<HisUser> {
    return this.hisService.updateUser(id, dto);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteUser(id);
    return { success: true };
  }

  // ========== 患者批量删除 ==========

  @Delete('inpatients')
  async batchDeleteInpatients(
    @Body() dto: HisBatchDeleteRequest,
  ): Promise<HisBatchDeleteResponse> {
    return this.hisService.deleteInpatients(dto.ids || []);
  }

  @Delete('inpatients/:id')
  async deleteInpatient(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInpatient(id);
    return { success: true };
  }

  // ========== 科室管理 ==========

  @Post('departments')
  async createDepartment(@Body() dto: HisCreateDepartmentRequest): Promise<HisDepartment> {
    return this.hisService.createDepartment(dto);
  }

  @Patch('departments/:id')
  async updateDepartment(
    @Param('id') id: string,
    @Body() dto: HisUpdateDepartmentRequest,
  ): Promise<HisDepartment> {
    return this.hisService.updateDepartment(id, dto);
  }

  @Delete('departments/:id')
  async deleteDepartment(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteDepartment(id);
    return { success: true };
  }

  // ========== 药品库存管理 ==========

  @Post('drug-inventory')
  async createDrug(@Body() dto: HisCreateDrugRequest): Promise<HisDrugInventory> {
    return this.hisService.createDrug(dto);
  }

  @Patch('drug-inventory/:id')
  async updateDrug(
    @Param('id') id: string,
    @Body() dto: HisUpdateDrugRequest,
  ): Promise<HisDrugInventory> {
    return this.hisService.updateDrug(id, dto);
  }

  @Post('drug-inventory/:id/adjust-stock')
  async adjustStock(
    @Param('id') id: string,
    @Body() dto: HisAdjustStockRequest,
  ): Promise<HisDrugInventory> {
    return this.hisService.adjustStock(id, dto);
  }

  // ========== 库存单据（统一单据） ==========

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

  @Post('inventory-orders')
  async createInventoryOrder(@Body() dto: HisCreateInventoryOrderRequest): Promise<HisInventoryOrder> {
    return this.hisService.createInventoryOrder(dto);
  }

  @Patch('inventory-orders/:id')
  async updateInventoryOrder(
    @Param('id') id: string,
    @Body() dto: HisUpdateInventoryOrderRequest,
  ): Promise<HisInventoryOrder> {
    return this.hisService.updateInventoryOrder(id, dto);
  }

  @Delete('inventory-orders/:id')
  async deleteInventoryOrder(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInventoryOrder(id);
    return { success: true };
  }

  @Post('inventory-orders/:id/submit')
  async submitInventoryOrder(@Param('id') id: string): Promise<HisInventoryOrder> {
    return this.hisService.submitInventoryOrder(id);
  }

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

  @Post('purchase-orders')
  async createPurchaseOrder(@Body() dto: HisCreatePurchaseOrderRequest): Promise<HisPurchaseOrder> {
    return this.hisService.createPurchaseOrder(dto);
  }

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

  @Post('requisitions')
  async createRequisition(@Body() dto: HisCreateRequisitionRequest): Promise<HisRequisition> {
    return this.hisService.createRequisition(dto);
  }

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

  @Post('stocktakes')
  async createStocktake(@Body() dto: HisCreateStocktakeRequest): Promise<HisStocktake> {
    return this.hisService.createStocktake(dto);
  }

  // ========== 公告管理 ==========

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

  @Post('announcements')
  async createAnnouncement(@Body() dto: HisCreateAnnouncementRequest): Promise<Announcement> {
    return this.hisService.createAnnouncement(dto);
  }

  @Patch('announcements/:id')
  async updateAnnouncement(
    @Param('id') id: string,
    @Body() dto: HisUpdateAnnouncementRequest,
  ): Promise<Announcement> {
    return this.hisService.updateAnnouncement(id, dto);
  }

  @Delete('announcements/:id')
  async deleteAnnouncement(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteAnnouncement(id);
    return { success: true };
  }

  // ========== 审计日志 ==========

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

  @Delete('audit-logs')
  async clearAuditLogs(): Promise<{ success: boolean }> {
    await this.hisService.clearAuditLogs();
    return { success: true };
  }

  // ========== 系统字典 ==========

  @Get('dict/:category')
  async getDictItems(@Param('category') category: string): Promise<{ items: HisDictItem[]; total: number }> {
    return this.hisService.listDictItems(category);
  }

  @Post('dict')
  async createDictItem(@Body() dto: HisCreateDictItemRequest): Promise<HisDictItem> {
    return this.hisService.createDictItem(dto);
  }

  @Patch('dict/:id')
  async updateDictItem(
    @Param('id') id: string,
    @Body() dto: HisUpdateDictItemRequest,
  ): Promise<HisDictItem> {
    return this.hisService.updateDictItem(id, dto);
  }

  @Delete('dict/:id')
  async deleteDictItem(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteDictItem(id);
    return { success: true };
  }

  // ========== 医保结算 ==========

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

  @Get('insurance/settlements/:id')
  async getInsuranceSettlement(@Param('id') id: string): Promise<HisInsuranceSettlement> {
    return this.hisService.getInsuranceSettlement(id);
  }

  @Delete('insurance/settlements/:id')
  async deleteInsuranceSettlement(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.hisService.deleteInsuranceSettlement(id);
    return { success: true };
  }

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

  @Get('insurance/policies')
  async listInsurancePolicies(): Promise<HisInsurancePoliciesResponse> {
    return this.hisService.listInsurancePolicies();
  }

  // ========== 运维 / 日志 ==========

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

  @Get('ops/metrics')
  async getSystemMetrics(): Promise<HisSystemMetrics> {
    return this.hisService.getSystemMetrics();
  }

  // ========== 管理员：业务数据重置 ==========

  @Post('admin/reset-business-data')
  async resetBusinessData(): Promise<HisResetBusinessDataResponse> {
    return this.hisService.resetBusinessData();
  }
}
