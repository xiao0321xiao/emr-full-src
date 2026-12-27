import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
   HisDepartment,
   HisCampus,
    HisBed,
    HisBedListResponse,
    HisInpatient,
   HisInpatientListResponse,
   CreateHisInpatientRequest,
    DischargeRequest,
   TransferRequest,
   HisOrder,
   CreateHisOrderRequest,
   HisProgressNote,
   CreateHisProgressNoteRequest,
   HisVitalSign,
   CreateHisVitalSignRequest,
   HisNursingRecord,
   CreateHisNursingRecordRequest,
    HisDrugInventory,
    HisPharmacyDispense,
    CreatePharmacyDispenseRequest,
   HisExamRequest,
   CreateExamRequestRequest,
   UpdateExamResultRequest,
   HisFeeRecord,
   CreateFeeRecordRequest,
   HisDeposit,
   CreateDepositRequest,
    HisDischargeSummary,
    HisInpatientRecordHome,
    HisStatisticsOverview,
    MedicalRecordsStatisticsResponse,
   HisBatchDeleteResponse,
   HisLoginResponse,
   HisLoginRequest,
   HisUser,
   HisUserListResponse,
   HisCreateUserRequest,
   HisUpdateUserRequest,
   HisInventoryOrder,
   HisInventoryOrderListResponse,
   HisCreateInventoryOrderRequest,
   HisUpdateInventoryOrderRequest,
    HisAdjustStockRequest,
    HisResetBusinessDataResponse,
    HisAnnouncementListResponse,
    HisCreateAnnouncementRequest,
    HisUpdateAnnouncementRequest,
     Announcement,
    HisAuditLogListResponse,
    HisDictItem,
    HisCreateDictItemRequest,
    HisUpdateDictItemRequest,
    HisSystemMetrics,
    HisSystemLogListResponse,
    HisNurseSchedule,
    HisScheduleListResponse,
    HisInsuranceSettlementListResponse,
    HisInsuranceDrugDirectoryResponse,
    HisInsurancePoliciesResponse,
    HisAdmissionRequest,
    CreateHisAdmissionRequestRequest,
    HisAdmissionRequestListResponse,
    PatientSearchItem,
      PatientSearchResponse,
     ExamItemListResponse,
     PatientItem,
     PatientListResponse,
     CreatePatientRequest,
     UpdatePatientRequest,
     HisPrescription,
     HisPrescriptionListResponse,
     HisPrescriptionListParams,
     CreateHisPrescriptionRequest,
     UpdateHisPrescriptionRequest,
     SendPrescriptionToPaymentRequest,
     ConfirmPrescriptionPaymentRequest,
     DispensePrescriptionRequest,
     HisSurgeryRequest,
     HisSurgeryRequestListResponse,
     HisSurgeryRequestListParams,
     CreateHisSurgeryRequestRequest,
     UpdateHisSurgeryRequestRequest,
     ApproveSurgeryRequestRequest,
     ScheduleSurgeryRequest,
     CompleteSurgeryRequest,
     HisBloodRequest,
     HisBloodRequestListResponse,
     HisBloodRequestListParams,
     CreateHisBloodRequestRequest,
     UpdateHisBloodRequestRequest,
     AuditBloodRequestRequest,
     IssueBloodRequestRequest,
     TransfuseBloodRequestRequest,
     HisConsultation,
     HisConsultationListResponse,
     HisConsultationListParams,
     CreateHisConsultationRequest,
     UpdateHisConsultationRequest,
     ReplyConsultationRequest,
     ListDocumentRecordsResponse,
     ListDocumentRecordsRequest,
   } from '@shared/api.interface';

export async function listCampuses(): Promise<HisCampus[]> {
  const res = await axiosForBackend.get('/api/his/campuses');
  return res.data;
}

export async function listDepartments(deptType?: string): Promise<HisDepartment[]> {
  const res = await axiosForBackend.get('/api/his/departments', { params: { deptType } });
  return res.data;
}

export async function createDepartment(data: { code: string; name: string; deptType?: string; description?: string }): Promise<HisDepartment> {
  const res = await axiosForBackend.post('/api/his/departments', data);
  return res.data;
}

export async function updateDepartment(id: string, data: { name?: string; deptType?: string; description?: string }): Promise<HisDepartment> {
  const res = await axiosForBackend.patch(`/api/his/departments/${id}`, data);
  return res.data;
}

export async function deleteDepartment(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/departments/${id}`);
}

export async function listBeds(params: {
  page?: number;
  pageSize?: number;
  deptId?: string;
  ward?: string;
  status?: string;
  keyword?: string;
  _t?: number;
}): Promise<HisBedListResponse> {
  const res = await axiosForBackend.get('/api/his/beds', { params });
  return res.data;
}

export async function createBed(data: {
  deptId: string;
  bedNo: string;
  ward?: string;
  roomNo?: string;
  bedType?: string;
  status?: string;
}): Promise<HisBed> {
  const res = await axiosForBackend.post('/api/his/beds', data);
  return res.data;
}

export async function updateBed(id: string, data: {
  deptId?: string;
  bedNo?: string;
  ward?: string;
  roomNo?: string;
  bedType?: string;
  status?: string;
}): Promise<HisBed> {
  const res = await axiosForBackend.patch(`/api/his/beds/${id}`, data);
  return res.data;
}

export async function deleteBed(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/beds/${id}`);
}

export async function reserveBed(id: string, data: {
  reservedBy?: string;
  admissionId?: string;
  patientId?: string;
  patientName?: string;
}): Promise<HisBed> {
  const res = await axiosForBackend.post(`/api/his/beds/${id}/reserve`, data);
  return res.data;
}

export async function occupyBed(id: string, data: {
  patientId?: string;
  patientName?: string;
  inpatientId?: string;
}): Promise<HisBed> {
  const res = await axiosForBackend.post(`/api/his/beds/${id}/occupy`, data);
  return res.data;
}

export async function releaseBed(id: string, data?: {
  reason?: 'discharge' | 'cancel_reserve' | 'transfer_out';
}): Promise<HisBed> {
  const res = await axiosForBackend.post(`/api/his/beds/${id}/release`, data || {});
  return res.data;
}

export async function updateInpatientBed(id: string, data: {
  bedId: string;
  bedNo: string;
  ward?: string;
  deptId: string;
  deptName: string;
}): Promise<HisInpatient> {
  const res = await axiosForBackend.patch(`/api/his/inpatients/${id}/bed`, data);
  return res.data;
}

export async function listInpatients(params: {
  page: number;
  pageSize: number;
  patientName?: string;
  keyword?: string;
  deptId?: string;
  status?: string;
}): Promise<HisInpatientListResponse> {
  const res = await axiosForBackend.get('/api/his/inpatients', { params });
  return res.data;
}

export async function getInpatient(id: string): Promise<HisInpatient> {
  const res = await axiosForBackend.get(`/api/his/inpatients/${id}`);
  return res.data;
}

function getHisHeaders(): Record<string, string> {
  const token = sessionStorage.getItem('his_token');
  return token ? { 'x-his-token': token } : {};
}

export async function getInpatientEmail(id: string): Promise<{ email: string | null }> {
  const res = await axiosForBackend.get(`/api/his/inpatients/${id}/email`, {
    headers: getHisHeaders(),
  });
  return res.data;
}

export async function admitInpatient(data: CreateHisInpatientRequest): Promise<{ id: string; inpatientNo: string }> {
  const res = await axiosForBackend.post('/api/his/inpatients', data);
  return res.data;
}

export async function dischargeInpatient(id: string, data: DischargeRequest): Promise<void> {
  await axiosForBackend.post(`/api/his/inpatients/${id}/discharge`, data);
}

export async function transferInpatient(id: string, data: TransferRequest): Promise<void> {
   await axiosForBackend.post(`/api/his/inpatients/${id}/transfer`, data);
 }

export async function updateInpatientDiagnosis(
  id: string,
  diagnosis: string,
): Promise<HisInpatient> {
  const res = await axiosForBackend.patch(`/api/his/inpatients/${id}/diagnosis`, { diagnosis });
  return res.data;
}

/** 在院患者页「住院设置」：诊断/起止时间/状态/医师分工一次性保存 */
export async function updateInpatientSettings(
  id: string,
  data: {
    admissionDate?: string;
    dischargeDate?: string;
    outpatientDiagnosis?: string;
    admissionDiagnosis?: string;
    dischargeDiagnosis?: string;
    diagnosis?: string;
    status?: 'admitted' | 'discharged';
    superiorDoctor?: string;
    attendingDoctor?: string;
    primaryDoctor?: string;
  },
): Promise<HisInpatient> {
  const res = await axiosForBackend.patch(`/api/his/inpatients/${id}/settings`, data);
  return res.data;
}

export async function deleteInpatient(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/inpatients/${id}`);
}

export async function batchDeleteInpatients(ids: string[]): Promise<HisBatchDeleteResponse> {
  const res = await axiosForBackend.delete('/api/his/inpatients', { data: { ids } });
  return res.data;
}

export async function listOrders(params?: {
  inpatientId?: string;
  status?: string;
  orderType?: string;
}): Promise<HisOrder[]> {
  const res = await axiosForBackend.get('/api/his/orders', { params });
  const data = res.data;
  /* 后端无分页参数时返回裸数组；个别路径返回 {items} 分页对象，这里统一解包，避免对象被当数组遍历导致列表为空 */
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.items) ? data.items : [];
}

export async function createOrder(data: CreateHisOrderRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/orders', data);
  return res.data;
}

export async function executeOrder(
  id: string,
  nurseName: string,
  nurseSignatureUrl?: string,
  remark?: string,
): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/execute`, { nurseName, nurseSignatureUrl, remark });
}

export async function stopOrder(id: string, opts?: { doctorName?: string; doctorSignatureUrl?: string }): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/stop`, opts || {});
}
/* 护士补签停嘱：把停嘱护士与签名写到该医嘱的「停止-护士签名」 */
export async function signStopOrder(id: string, nurseName: string, nurseSignatureUrl?: string): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/sign-stop`, { nurseName, nurseSignatureUrl });
}

export async function deleteOrder(id: string): Promise<{ ok: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/orders/${id}`);
  return res.data;
}

export async function verifyOrder(
  id: string,
  nurseName: string,
  nurseSignatureUrl?: string,
): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/verify`, { nurseName, nurseSignatureUrl });
}

/* 批量核对/执行/签名：一次请求改多行，供勾选上千条时使用（逐条打接口会读到超时） */
export interface HisOrderBatchResult {
  requested: number;
  updated: number;
  missing: number;
}

async function postOrderBatch(
  action: 'verify' | 'execute' | 'sign',
  ids: string[],
  nurseName: string,
  nurseSignatureUrl?: string,
): Promise<HisOrderBatchResult> {
  const res = await axiosForBackend.post(`/api/his/orders/batch-${action}`, {
    ids,
    nurseName,
    nurseSignatureUrl,
  });
  return res.data;
}

export function batchVerifyOrders(ids: string[], nurseName: string, nurseSignatureUrl?: string) {
  return postOrderBatch('verify', ids, nurseName, nurseSignatureUrl);
}

export function batchExecuteOrders(ids: string[], nurseName: string, nurseSignatureUrl?: string) {
  return postOrderBatch('execute', ids, nurseName, nurseSignatureUrl);
}

export function batchSignOrders(ids: string[], nurseName: string, nurseSignatureUrl?: string) {
  return postOrderBatch('sign', ids, nurseName, nurseSignatureUrl);
}

/* 批量停嘱：可指定停嘱时间；不传则后端取当前时间 */
export async function batchStopOrders(
  ids: string[],
  stopTime?: string,
  operator?: string,
  doctorSignatureUrl?: string,
): Promise<HisOrderBatchResult & { stopTime?: string }> {
  const res = await axiosForBackend.post('/api/his/orders/batch-stop', { ids, stopTime, operator, doctorName: operator, doctorSignatureUrl });
  return res.data;
}
/* 仅补护士签名，不改动医嘱状态（已执行/已核对的医嘱也能补签） */
export async function signOrder(
  id: string,
  nurseName: string,
  nurseSignatureUrl?: string,
): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/sign`, {
    nurseName,
    nurseSignatureUrl,
  });
}

export async function sendOrderToPharmacy(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.post(`/api/his/orders/${id}/send-to-pharmacy`);
  return res.data;
}

export async function dispenseOrder(id: string, pharmacistName?: string): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/dispense`, { pharmacistName });
}

export async function listPharmacyOrders(params?: {
  pharmacyStatus?: string;
  ward?: string;
  patientName?: string;
}): Promise<HisOrder[]> {
  const res = await axiosForBackend.get('/api/his/orders', {
    params: { ...params, orderType: 'medication' },
  });
  return res.data;
}

export async function listProgressNotes(inpatientId: string): Promise<HisProgressNote[]> {
  const res = await axiosForBackend.get('/api/his/progress-notes', { params: { inpatientId } });
  return res.data;
}

export async function createProgressNote(data: CreateHisProgressNoteRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/progress-notes', data);
  return res.data;
}

export async function deleteProgressNote(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/progress-notes/${id}`);
}

export async function updateProgressNote(
  id: string,
  data: import('@shared/api.interface').UpdateHisProgressNoteRequest,
): Promise<import('@shared/api.interface').HisProgressNote> {
  const res = await axiosForBackend.patch(`/api/his/progress-notes/${id}`, data);
  return res.data;
}

export async function listVitalSigns(inpatientId: string, date?: string): Promise<HisVitalSign[]> {
  const res = await axiosForBackend.get('/api/his/vital-signs', { params: { inpatientId, date } });
  return res.data;
}

export async function createVitalSign(data: CreateHisVitalSignRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/vital-signs', data);
  return res.data;
}

export async function listNursingRecords(inpatientId: string): Promise<HisNursingRecord[]> {
  const res = await axiosForBackend.get('/api/his/nursing-records', { params: { inpatientId } });
  return res.data;
}

export async function createNursingRecord(data: CreateHisNursingRecordRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/nursing-records', data);
  return res.data;
}

export async function listDrugInventory(keyword?: string, lowStockOnly?: boolean): Promise<HisDrugInventory[]> {
  const res = await axiosForBackend.get('/api/his/drug-inventory', { params: { keyword, lowStockOnly } });
  return res.data;
}

export async function listDispenses(status?: string): Promise<HisPharmacyDispense[]> {
  const res = await axiosForBackend.get('/api/his/dispenses', { params: { status } });
  return res.data;
}

export async function createDispense(data: CreatePharmacyDispenseRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/dispenses', data);
  return res.data;
}

export async function dispenseDrug(id: string, pharmacistName: string): Promise<void> {
  await axiosForBackend.post(`/api/his/dispenses/${id}/dispense`, { pharmacistName });
}

export async function listExamItems(params?: {
  category?: string;
  keyword?: string;
}): Promise<ExamItemListResponse> {
  const res = await axiosForBackend.get('/api/his/exam-items', { params });
  return res.data;
}

export async function listExamRequests(params?: {
  requestType?: string;
  status?: string;
  inpatientId?: string;
  billingStatus?: string;
  patientName?: string;
}): Promise<HisExamRequest[]> {
  const res = await axiosForBackend.get('/api/his/exam-requests', { params });
  return res.data;
}

export async function createExamRequest(data: CreateExamRequestRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/exam-requests', data);
  return res.data;
}

export async function updateExamResult(id: string, data: UpdateExamResultRequest): Promise<void> {
  await axiosForBackend.patch(`/api/his/exam-requests/${id}/result`, data);
}

export async function updateExamStatus(id: string, status: string): Promise<void> {
  await axiosForBackend.patch(`/api/his/exam-requests/${id}/status`, { status });
}

export async function listAnesthesiaRecords(patientId?: string): Promise<any[]> {
  const res = await axiosForBackend.get('/api/his/anesthesia-records', { params: patientId ? { patientId } : undefined });
  return res.data;
}

export async function saveAnesthesiaRecordApi(data: any): Promise<any> {
  const res = await axiosForBackend.post('/api/his/anesthesia-records', data);
  return res.data;
}

export async function deleteAnesthesiaRecordApi(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/anesthesia-records/${id}`);
}

export async function listFeeRecords(params?: {
  sourceType?: string;
  inpatientId?: string;
  feeType?: string;
}): Promise<HisFeeRecord[]> {
  const res = await axiosForBackend.get('/api/his/fee-records', { params });
  return res.data;
}

export async function createFeeRecord(data: CreateFeeRecordRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/fee-records', data);
  return res.data;
}

export async function deleteFeeRecord(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/fee-records/${id}`);
}

export async function updateDrugInventory(id: string, data: Partial<HisDrugInventory>): Promise<void> {
  await axiosForBackend.patch(`/api/his/drug-inventory/${id}`, data);
}

export async function deleteDrugInventory(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/drug-inventory/${id}`);
}

export async function listDeposits(inpatientId: string): Promise<HisDeposit[]> {
  const res = await axiosForBackend.get('/api/his/deposits', { params: { inpatientId } });
  return res.data;
}

export async function createDeposit(data: CreateDepositRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/deposits', data);
  return res.data;
}

export async function getDischargeSummary(inpatientId: string): Promise<HisDischargeSummary | null> {
  const res = await axiosForBackend.get(`/api/his/discharge-summary/${inpatientId}`);
  return res.data;
}

export async function getInpatientRecordHome(inpatientId: string): Promise<HisInpatientRecordHome | null> {
  const res = await axiosForBackend.get(`/api/his/record-home/${inpatientId}`);
  return res.data;
}

export async function upsertInpatientRecordHome(inpatientId: string, data: Partial<HisInpatientRecordHome>): Promise<void> {
  await axiosForBackend.post(`/api/his/record-home/${inpatientId}`, data);
}

export async function getStatisticsOverview(): Promise<HisStatisticsOverview> {
  const res = await axiosForBackend.get('/api/his/statistics/overview');
  return res.data;
}

export async function getMedicalRecordsStatistics(): Promise<MedicalRecordsStatisticsResponse> {
  const res = await axiosForBackend.get('/api/his/statistics/medical-records');
  return res.data;
}

export async function getCampuses(): Promise<HisCampus[]> {
  const res = await axiosForBackend.get('/api/his/campuses');
  return res.data;
}

// ========== 认证 ==========

export async function login(data: HisLoginRequest): Promise<HisLoginResponse> {
  const res = await axiosForBackend.post('/api/his/auth/login', data);
  return res.data;
}

export async function logout(): Promise<{ success: boolean }> {
  const token = sessionStorage.getItem('his_token') || '';
  const res = await axiosForBackend.post('/api/his/auth/logout', {}, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function getMe(): Promise<HisUser> {
  const token = sessionStorage.getItem('his_token') || '';
  const res = await axiosForBackend.get('/api/his/auth/me', {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

// ========== 用户管理 ==========

export async function listUsers(params?: {
  role?: string;
  departmentId?: string;
}): Promise<HisUserListResponse> {
  const res = await axiosForBackend.get('/api/his/users', { params });
  const data = res.data;
  /* 后端（尤其本地版）有时直接返回裸数组，页面按 {items,total} 取值会崩，这里统一包一层 */
  if (Array.isArray(data)) {
    return { items: data, total: data.length, page: 1, pageSize: data.length } as HisUserListResponse;
  }
  return data;
}

export async function createUser(data: HisCreateUserRequest): Promise<HisUser> {
  const res = await axiosForBackend.post('/api/his/users', data);
  return res.data;
}

export async function updateUser(
  id: string,
  data: HisUpdateUserRequest,
): Promise<HisUser> {
  const res = await axiosForBackend.patch(`/api/his/users/${id}`, data);
  return res.data;
}

export async function deleteUser(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/users/${id}`);
  return res.data;
}

// ========== 业务数据重置 ==========

export async function resetBusinessData(): Promise<HisResetBusinessDataResponse> {
  const res = await axiosForBackend.post('/api/his/admin/reset-business-data');
  return res.data;
}

// ========== 测试数据清理 ==========

export interface CleanupTestDataResult {
  deletedPatients: number;
  deletedClinicRecords: number;
  deletedInpatients: number;
  deletedExamRequests: number;
  deletedSurgeryRequests: number;
  deletedBloodRequests: number;
  deletedConsultations: number;
  deletedAdmissionRequests: number;
  deletedPrescriptions: number;
  deletedCertificates: number;
  totalDeleted: number;
  remainingPatients: number;
  remainingClinicRecords: number;
  remainingInpatients: number;
}

export async function cleanupTestData(): Promise<CleanupTestDataResult> {
  const res = await axiosForBackend.post('/api/his/admin/cleanup-test-data', {}, {
    headers: { 'x-his-token': sessionStorage.getItem('his_token') || '' },
  });
  return res.data;
}

// ========== 库存单据 ==========

export async function listInventoryOrders(params?: {
  page?: number;
  pageSize?: number;
  type?: string;
  status?: string;
}): Promise<HisInventoryOrderListResponse> {
  const res = await axiosForBackend.get('/api/his/inventory-orders', { params });
  return res.data;
}

export async function createInventoryOrder(
  data: HisCreateInventoryOrderRequest,
): Promise<HisInventoryOrder> {
  const res = await axiosForBackend.post('/api/his/inventory-orders', data);
  return res.data;
}

export async function updateInventoryOrder(
  id: string,
  data: HisUpdateInventoryOrderRequest,
): Promise<HisInventoryOrder> {
  const res = await axiosForBackend.patch(`/api/his/inventory-orders/${id}`, data);
  return res.data;
}

export async function deleteInventoryOrder(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/inventory-orders/${id}`);
  return res.data;
}

export async function submitInventoryOrder(id: string): Promise<HisInventoryOrder> {
  const res = await axiosForBackend.post(`/api/his/inventory-orders/${id}/submit`);
  return res.data;
}

// ========== 库存调整 ==========

export async function adjustDrugStock(
  id: string,
  data: HisAdjustStockRequest,
): Promise<HisDrugInventory> {
  const res = await axiosForBackend.post(`/api/his/drug-inventory/${id}/adjust-stock`, data);
  return res.data;
}

// ========== 站内公告 ==========

export async function listAnnouncements(params: {
  page?: number;
  pageSize?: number;
} = {}): Promise<HisAnnouncementListResponse> {
  const res = await axiosForBackend.get('/api/his/announcements', { params });
  return res.data;
}

export async function createAnnouncement(
  data: HisCreateAnnouncementRequest,
): Promise<Announcement> {
  const res = await axiosForBackend.post('/api/his/announcements', data);
  return res.data;
}

export async function updateAnnouncement(
  id: string,
  data: HisUpdateAnnouncementRequest,
): Promise<Announcement> {
  const res = await axiosForBackend.patch(`/api/his/announcements/${id}`, data);
  return res.data;
}

export async function deleteAnnouncement(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/announcements/${id}`);
  return res.data;
}

// ========== 审计日志 ==========

export async function listAuditLogs(params: {
  page?: number;
  pageSize?: number;
} = {}): Promise<HisAuditLogListResponse> {
  const res = await axiosForBackend.get('/api/his/audit-logs', { params });
  return res.data;
}

export async function clearAuditLogs(): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete('/api/his/audit-logs');
  return res.data;
}

export async function exportAuditLogs(): Promise<Blob> {
  const res = await axiosForBackend.get('/api/his/audit-logs/export', {
    responseType: 'blob',
  });
  return res.data;
}

// ========== 系统字典 ==========

export async function listDictItems(category: string): Promise<{ items: HisDictItem[]; total: number }> {
  const res = await axiosForBackend.get(`/api/his/dict/${category}`);
  const data = res.data;
  /* 兼容后端返回裸数组 */
  if (Array.isArray(data)) return { items: data as HisDictItem[], total: data.length };
  return data;
}

export async function createDictItem(
  data: HisCreateDictItemRequest,
): Promise<HisDictItem> {
  const res = await axiosForBackend.post('/api/his/dict', data);
  return res.data;
}

export async function updateDictItem(
  id: string,
  data: HisUpdateDictItemRequest,
): Promise<HisDictItem> {
  const res = await axiosForBackend.patch(`/api/his/dict/${id}`, data);
  return res.data;
}

export async function deleteDictItem(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/dict/${id}`);
  return res.data;
}

// ========== 系统监控 ==========

export async function getSystemMetrics(): Promise<HisSystemMetrics> {
  const res = await axiosForBackend.get('/api/his/ops/metrics');
  return res.data;
}

export async function listSystemLogs(params: {
  page?: number;
  pageSize?: number;
  level?: string;
  module?: string;
} = {}): Promise<HisSystemLogListResponse> {
  const res = await axiosForBackend.get('/api/his/ops/logs', { params });
  return res.data;
}

export async function clearSystemLogs(): Promise<{ success: boolean; cleared: number }> {
  const res = await axiosForBackend.delete('/api/his/ops/logs');
  return res.data;
}

export type HisIntegrationRoute = {
  method: string;
  path: string;
  handler: string;
};

export async function listIntegrationRoutes(): Promise<{
  items: HisIntegrationRoute[];
  total: number;
  generatedAt: string;
}> {
  const res = await axiosForBackend.get('/api/his/integration/routes');
  return res.data;
}

export async function getIntegrationHealth(): Promise<{
  status: string;
  service: string;
  routeCount: number;
  uptimeSeconds: number;
  timestamp: string;
}> {
  const res = await axiosForBackend.get('/api/his/integration/health');
  return res.data;
}

export async function listNurseSchedules(params: {
  nurseId?: string;
  departmentId?: string;
  startDate?: string;
  endDate?: string;
  pageSize?: number;
}): Promise<HisScheduleListResponse<HisNurseSchedule>> {
  const res = await axiosForBackend.get('/api/his/schedules/nurse', { params });
  return res.data;
}

export async function upsertNurseSchedule(data: {
  nurseId: string;
  scheduleDate: string;
  shiftType: string;
  departmentId?: string;
}): Promise<{ success: boolean; id?: string; cleared?: boolean }> {
  const res = await axiosForBackend.put('/api/his/schedules/nurse', data);
  return res.data;
}

export async function listInsuranceSettlements(params: {
  page?: number;
  pageSize?: number;
} = {}): Promise<HisInsuranceSettlementListResponse> {
  const res = await axiosForBackend.get('/api/his/insurance/settlements', { params });
  return res.data;
}

export async function deleteInsuranceSettlement(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/insurance/settlements/${id}`);
  return res.data;
}

export async function listInsuranceDrugDirectory(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
} = {}): Promise<HisInsuranceDrugDirectoryResponse> {
  const res = await axiosForBackend.get('/api/his/insurance/drug-directory', { params });
  return res.data;
}

export async function listInsurancePolicies(): Promise<HisInsurancePoliciesResponse> {
  const res = await axiosForBackend.get('/api/his/insurance/policies');
  return res.data;
}

// ========== 入院申请 ==========

function getHisToken(): string {
  return sessionStorage.getItem('his_token') || '';
}

export async function createAdmissionRequest(
  data: CreateHisAdmissionRequestRequest,
): Promise<HisAdmissionRequest> {
  const token = getHisToken();
  const res = await axiosForBackend.post('/api/his/admission-requests', data, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function listAdmissionRequests(params: {
  status?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}): Promise<HisAdmissionRequestListResponse> {
  const token = getHisToken();
  const res = await axiosForBackend.get('/api/his/admission-requests', {
    params,
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function confirmAdmissionRequest(id: string): Promise<HisAdmissionRequest> {
  const token = getHisToken();
  const res = await axiosForBackend.post(`/api/his/admission-requests/${id}/confirm`, {}, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function rejectAdmissionRequest(id: string): Promise<HisAdmissionRequest> {
  const token = getHisToken();
  const res = await axiosForBackend.post(`/api/his/admission-requests/${id}/reject`, {}, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

// ========== 住院证 ==========

export async function listHospitalCertificates(params: {
  page?: number;
  pageSize?: number;
  patientName?: string;
  department?: string;
  clinicRecordId?: string;
}): Promise<import('@shared/api.interface').HospitalCertificateListResponse> {
  const res = await axiosForBackend.get('/api/his/hospital-certificates', { params });
  return res.data;
}

export async function getHospitalCertificate(id: string): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.get(`/api/his/hospital-certificates/${id}`);
  return res.data;
}

export async function createHospitalCertificate(
  data: import('@shared/api.interface').CreateHospitalCertificateRequest,
): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.post('/api/his/hospital-certificates', data);
  return res.data;
}

export async function updateHospitalCertificate(
  id: string,
  data: import('@shared/api.interface').UpdateHospitalCertificateRequest,
): Promise<import('@shared/api.interface').HospitalCertificate> {
  const res = await axiosForBackend.patch(`/api/his/hospital-certificates/${id}`, data);
  return res.data;
}

export async function deleteHospitalCertificate(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/hospital-certificates/${id}`);
}

// ========== 全局患者搜索 ==========

export async function searchPatients(params: {
  keyword?: string;
  patientType?: string;
  page?: number;
  pageSize?: number;
}): Promise<PatientSearchResponse> {
  const token = getHisToken();
  const res = await axiosForBackend.get('/api/his/patients/search', {
    params,
    headers: { 'x-his-token': token },
  });
  return res.data;
}

// ========== 患者 CRUD ==========

export async function listPatients(params: {
  keyword?: string;
  patientType?: string;
  status?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PatientListResponse> {
  const token = getHisToken();
  const res = await axiosForBackend.get('/api/his/patients', {
    params,
    headers: { 'x-his-token': token },
  });
  const data = res.data;
  /* 本地后端有时直接返回裸数组，页面按 {items,total} 取值会崩，这里统一包一层 */
  if (Array.isArray(data)) {
    return { items: data, total: data.length, page: 1, pageSize: data.length } as PatientListResponse;
  }
  return data;
}

export async function getPatient(id: string): Promise<PatientItem> {
  const token = getHisToken();
  const res = await axiosForBackend.get(`/api/his/patients/${id}`, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function createPatient(data: CreatePatientRequest): Promise<PatientItem> {
  const token = getHisToken();
  const res = await axiosForBackend.post('/api/his/patients', data, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function updatePatient(id: string, data: UpdatePatientRequest): Promise<PatientItem> {
  const token = getHisToken();
  const res = await axiosForBackend.patch(`/api/his/patients/${id}`, data, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function deletePatient(id: string): Promise<{ success: boolean }> {
  const token = getHisToken();
  const res = await axiosForBackend.delete(`/api/his/patients/${id}`, {
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function batchDeletePatients(ids: string[]): Promise<{ deletedCount: number }> {
  const token = getHisToken();
  const res = await axiosForBackend.delete('/api/his/patients', {
    data: { ids },
    headers: { 'x-his-token': token },
  });
  return res.data;
}

export async function exportSystemLogs(params?: {
  level?: string;
  module?: string;
}): Promise<Blob> {
  const res = await axiosForBackend.get('/api/his/ops/logs/export', {
    params,
    responseType: 'blob',
  });
  return res.data;
}

// ========== 处方管理（公开接口，无需 HIS token）==========

export async function listPrescriptions(
  params: HisPrescriptionListParams,
): Promise<HisPrescriptionListResponse> {
  const res = await axiosForBackend.get('/api/his/prescriptions', { params });
  return res.data;
}

export async function getPrescription(id: string): Promise<HisPrescription> {
  const res = await axiosForBackend.get(`/api/his/prescriptions/${id}`);
  return res.data;
}

export async function createPrescription(
  data: CreateHisPrescriptionRequest,
): Promise<HisPrescription> {
  const res = await axiosForBackend.post('/api/his/prescriptions', data);
  return res.data;
}

export async function updatePrescription(
  id: string,
  data: UpdateHisPrescriptionRequest,
): Promise<HisPrescription> {
  const res = await axiosForBackend.patch(`/api/his/prescriptions/${id}`, data);
  return res.data;
}

export async function deletePrescription(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/prescriptions/${id}`);
}

export async function sendPrescriptionsToPayment(
  ids: string[],
): Promise<{ updatedCount: number }> {
  const data: SendPrescriptionToPaymentRequest = { prescriptionIds: ids };
  const res = await axiosForBackend.post(
    '/api/his/prescriptions/send-to-payment',
    data,
  );
  return res.data;
}

export async function confirmPrescriptionPayment(
  data: ConfirmPrescriptionPaymentRequest,
): Promise<{ updatedCount: number }> {
  const res = await axiosForBackend.post(
    '/api/his/prescriptions/confirm-payment',
    data,
  );
  return res.data;
}

export async function dispensePrescription(
  id: string,
  pharmacistName?: string,
): Promise<HisPrescription> {
  const data: DispensePrescriptionRequest = { prescriptionId: id, pharmacistName };
  const res = await axiosForBackend.post(
    `/api/his/prescriptions/${id}/dispense`,
    data,
  );
  return res.data;
}

export async function cancelPrescription(id: string): Promise<HisPrescription> {
  const res = await axiosForBackend.post(
    `/api/his/prescriptions/${id}/cancel`,
    {},
  );
  return res.data;
}

// ========== 手术申请 ==========

export async function listSurgeryRequests(
  params: HisSurgeryRequestListParams,
): Promise<HisSurgeryRequestListResponse> {
  const res = await axiosForBackend.get('/api/his/surgery-requests', { params });
  return res.data;
}

export async function getSurgeryRequest(id: string): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.get(`/api/his/surgery-requests/${id}`);
  return res.data;
}

export async function createSurgeryRequest(
  data: CreateHisSurgeryRequestRequest,
): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post('/api/his/surgery-requests', data);
  return res.data;
}

export async function updateSurgeryRequest(
  id: string,
  data: UpdateHisSurgeryRequestRequest,
): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.patch(`/api/his/surgery-requests/${id}`, data);
  return res.data;
}

export async function deleteSurgeryRequest(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/surgery-requests/${id}`);
}

export async function submitSurgeryRequest(id: string): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/submit`);
  return res.data;
}

export async function approveSurgeryRequest(
  id: string,
  data: ApproveSurgeryRequestRequest,
): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/approve`, data);
  return res.data;
}

export async function scheduleSurgery(
  id: string,
  data: ScheduleSurgeryRequest,
): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/schedule`, data);
  return res.data;
}

export async function startSurgery(id: string): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/start`);
  return res.data;
}

export async function completeSurgery(
  id: string,
  data: CompleteSurgeryRequest,
): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/complete`, data);
  return res.data;
}

export async function cancelSurgeryRequest(id: string): Promise<HisSurgeryRequest> {
  const res = await axiosForBackend.post(`/api/his/surgery-requests/${id}/cancel`, {});
  return res.data;
}

// ========== 输血申请 ==========

export async function listBloodRequests(
  params: HisBloodRequestListParams,
): Promise<HisBloodRequestListResponse> {
  const res = await axiosForBackend.get('/api/his/blood-requests', { params });
  return res.data;
}

export async function getBloodRequest(id: string): Promise<HisBloodRequest> {
  const res = await axiosForBackend.get(`/api/his/blood-requests/${id}`);
  return res.data;
}

export async function createBloodRequest(
  data: CreateHisBloodRequestRequest,
): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post('/api/his/blood-requests', data);
  return res.data;
}

export async function updateBloodRequest(
  id: string,
  data: UpdateHisBloodRequestRequest,
): Promise<HisBloodRequest> {
  const res = await axiosForBackend.patch(`/api/his/blood-requests/${id}`, data);
  return res.data;
}

export async function deleteBloodRequest(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/blood-requests/${id}`);
}

export async function submitBloodRequest(id: string): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post(`/api/his/blood-requests/${id}/submit`);
  return res.data;
}

export async function auditBloodRequest(
  id: string,
  data: AuditBloodRequestRequest,
): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post(`/api/his/blood-requests/${id}/audit`, data);
  return res.data;
}

export async function issueBloodRequest(
  id: string,
  data: IssueBloodRequestRequest,
): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post(`/api/his/blood-requests/${id}/issue`, data);
  return res.data;
}

export async function transfuseBloodRequest(
  id: string,
  data: TransfuseBloodRequestRequest,
): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post(`/api/his/blood-requests/${id}/transfuse`, data);
  return res.data;
}

export async function cancelBloodRequest(id: string): Promise<HisBloodRequest> {
  const res = await axiosForBackend.post(`/api/his/blood-requests/${id}/cancel`, {});
  return res.data;
}

// ========== 会诊申请 ==========

export async function listConsultations(
  params: HisConsultationListParams,
): Promise<HisConsultationListResponse> {
  const res = await axiosForBackend.get('/api/his/consultations', { params });
  return res.data;
}

export async function getConsultation(id: string): Promise<HisConsultation> {
  const res = await axiosForBackend.get(`/api/his/consultations/${id}`);
  return res.data;
}

export async function createConsultation(
  data: CreateHisConsultationRequest,
): Promise<HisConsultation> {
  const res = await axiosForBackend.post('/api/his/consultations', data);
  return res.data;
}

export async function updateConsultation(
  id: string,
  data: UpdateHisConsultationRequest,
): Promise<HisConsultation> {
  const res = await axiosForBackend.patch(`/api/his/consultations/${id}`, data);
  return res.data;
}

export async function deleteConsultation(id: string): Promise<void> {
  await axiosForBackend.delete(`/api/his/consultations/${id}`);
}

export async function submitConsultation(id: string): Promise<HisConsultation> {
  const res = await axiosForBackend.post(`/api/his/consultations/${id}/submit`);
  return res.data;
}

export async function replyConsultation(
  id: string,
  data: ReplyConsultationRequest,
): Promise<HisConsultation> {
  const res = await axiosForBackend.post(`/api/his/consultations/${id}/reply`, data);
  return res.data;
}

export async function cancelConsultation(id: string): Promise<HisConsultation> {
  const res = await axiosForBackend.post(`/api/his/consultations/${id}/cancel`, {});
  return res.data;
}

// ========== 检查申请收费扩展 ==========

export async function sendExamToPayment(
  ids: string[],
): Promise<{ updatedCount: number }> {
  const res = await axiosForBackend.post('/api/his/exam-requests/send-to-payment', { ids });
  return res.data;
}

export async function confirmExamPayment(
  ids: string[],
  paymentMethod?: string,
  cashierName?: string,
): Promise<{ updatedCount: number }> {
  const res = await axiosForBackend.post('/api/his/exam-requests/confirm-payment', {
    ids,
    paymentMethod,
    cashierName,
  });
  return res.data;
}

export async function executeExam(
  id: string,
  resultDoctor?: string,
): Promise<HisExamRequest> {
  const res = await axiosForBackend.post(`/api/his/exam-requests/${id}/execute`, { resultDoctor });
  return res.data;
}

export async function reportExam(
  id: string,
  resultText: string,
  resultDoctor?: string,
): Promise<HisExamRequest> {
  const res = await axiosForBackend.post(`/api/his/exam-requests/${id}/report`, {
    resultText,
    resultDoctor,
  });
  return res.data;
}

export async function listDocumentRecords(
  params: ListDocumentRecordsRequest,
): Promise<ListDocumentRecordsResponse> {
  const res = await axiosForBackend.get('/api/his/document-records', { params });
  return res.data;
}

export interface HisRegistrationRecord {
  id: string;
  regNo: string;
  patientName: string;
  gender: '男' | '女';
  age: number;
  department: string;
  doctor: string;
  regType: '普通号' | '专家号' | '急诊号';
  fee: number;
  status: '已挂号' | '已就诊' | '已退号';
  triageStatus?: 'waiting' | 'calling' | 'examining' | 'done' | 'missed';
  visitNo?: string;
  room?: string;
  isAppointment?: boolean;
  appointmentDate?: string;
  regTime: string;
  outpatientNo?: string;
  inpatientNo?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
}

export async function listRegistrations(): Promise<HisRegistrationRecord[]> {
  const res = await axiosForBackend.get('/api/his/registrations');
  return res.data;
}

export async function createRegistration(
  data: Omit<HisRegistrationRecord, 'id' | 'regNo' | 'status' | 'regTime'>,
): Promise<HisRegistrationRecord> {
  const res = await axiosForBackend.post('/api/his/registrations', data);
  return res.data;
}

export async function refundRegistration(id: string): Promise<HisRegistrationRecord> {
  const res = await axiosForBackend.patch(`/api/his/registrations/${id}/refund`);
  return res.data;
}

/** 后台改挂号/预约状态：已挂号（待就诊）、已就诊、已退号、已取消 */
export async function updateRegistrationStatus(
  id: string,
  status: '已挂号' | '已就诊' | '已退号' | '已取消',
): Promise<HisRegistrationRecord> {
  const res = await axiosForBackend.patch(`/api/his/registrations/${id}/status`, { status });
  return res.data;
}

export async function deleteRegistration(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/registrations/${id}`);
  return res.data;
}

export async function updateRegistrationTriageStatus(
  id: string,
  status: NonNullable<HisRegistrationRecord['triageStatus']>,
): Promise<HisRegistrationRecord> {
  const res = await axiosForBackend.patch(`/api/his/registrations/${id}/triage-status`, { status });
  return res.data;
}

export interface HisEmergencyPatient {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  triageLevel: 1 | 2 | 3 | 4;
  chiefComplaint: string;
  preliminaryDiagnosis: string;
  arrivalTime: string;
  arrivalAt?: string;
  arrivalMethod: string;
  status: 'triage' | 'waiting' | 'treating' | 'admitted' | 'observation' | 'transferred' | 'discharged';
  department: string;
  isGreenChannel: boolean;
  isObservation: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export async function listEmergencyPatients(): Promise<HisEmergencyPatient[]> {
  const res = await axiosForBackend.get('/api/his/emergency-patients');
  return res.data;
}

export async function createEmergencyPatient(
  data: Omit<HisEmergencyPatient, 'id' | 'arrivalTime' | 'arrivalAt' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<HisEmergencyPatient> {
  const res = await axiosForBackend.post('/api/his/emergency-patients', data);
  return res.data;
}

export async function updateEmergencyPatient(
  id: string,
  data: Partial<Omit<HisEmergencyPatient, 'id' | 'arrivalTime' | 'arrivalAt' | 'createdAt' | 'updatedAt'>>,
): Promise<HisEmergencyPatient> {
  const res = await axiosForBackend.patch(`/api/his/emergency-patients/${id}`, data);
  return res.data;
}

export async function deleteEmergencyPatient(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/emergency-patients/${id}`);
  return res.data;
}

export interface HisDepartmentExtra {
  location?: string;
  phone?: string;
  director?: string;
  bedCount?: number;
  status?: 'active' | 'inactive';
}

export async function listDepartmentExtras(): Promise<Record<string, HisDepartmentExtra>> {
  const res = await axiosForBackend.get('/api/his/departments/extras');
  return res.data;
}

export async function saveDepartmentExtra(
  id: string,
  extra: HisDepartmentExtra,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.patch(`/api/his/departments/${id}/extra`, extra);
  return res.data;
}

export async function deleteDepartmentExtra(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/departments/${id}/extra`);
  return res.data;
}

export interface HisTreatmentItem {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  duration: string;
  department: string;
  status: 'on' | 'off';
}

export async function getTreatmentItems(): Promise<HisTreatmentItem[]> {
  const res = await axiosForBackend.get('/api/his/treatment-items');
  return res.data;
}

export async function saveTreatmentItems(
  items: HisTreatmentItem[],
): Promise<{ success: boolean; count: number }> {
  const res = await axiosForBackend.put('/api/his/treatment-items', items);
  return res.data;
}

export async function getOperatingRooms(): Promise<Record<string, unknown>[]> {
  const res = await axiosForBackend.get('/api/his/operating-rooms');
  return res.data;
}

export async function saveOperatingRooms(
  rooms: Record<string, unknown>[],
): Promise<{ success: boolean; count: number }> {
  const res = await axiosForBackend.put('/api/his/operating-rooms', rooms);
  return res.data;
}

export async function getPreopVisits(): Promise<Record<string, unknown>[]> {
  const res = await axiosForBackend.get('/api/his/preop-visits');
  return res.data;
}

export async function savePreopVisits(
  visits: Record<string, unknown>[],
): Promise<{ success: boolean; count: number }> {
  const res = await axiosForBackend.put('/api/his/preop-visits', visits);
  return res.data;
}

export async function getOrBilling(): Promise<{ items: Record<string, unknown>[]; bills: Record<string, unknown>[] }> {
  const res = await axiosForBackend.get('/api/his/or-billing');
  return res.data;
}

export async function saveOrBilling(payload: {
  items: Record<string, unknown>[];
  bills: Record<string, unknown>[];
}): Promise<{ success: boolean; itemCount: number; billCount: number }> {
  const res = await axiosForBackend.put('/api/his/or-billing', payload);
  return res.data;
}

export async function getPacuRecords(): Promise<Record<string, unknown>[]> {
  const res = await axiosForBackend.get('/api/his/pacu-records');
  return res.data;
}

export async function savePacuRecords(
  records: Record<string, unknown>[],
): Promise<{ success: boolean; count: number }> {
  const res = await axiosForBackend.put('/api/his/pacu-records', records);
  return res.data;
}

export async function getSurgeryRecords(): Promise<Record<string, unknown>[]> {
  const res = await axiosForBackend.get('/api/his/surgery-records');
  return res.data;
}

export async function saveSurgeryRecords(
  records: Record<string, unknown>[],
): Promise<{ success: boolean; count: number }> {
  const res = await axiosForBackend.put('/api/his/surgery-records', records);
  return res.data;
}

export async function getOrConsumables(): Promise<{
  consumables: Record<string, unknown>[];
  purchaseOrders: Record<string, unknown>[];
  outboundRecords: Record<string, unknown>[];
}> {
  const res = await axiosForBackend.get('/api/his/or-consumables');
  return res.data;
}

export async function saveOrConsumables(payload: {
  consumables: Record<string, unknown>[];
  purchaseOrders: Record<string, unknown>[];
  outboundRecords: Record<string, unknown>[];
}): Promise<{ success: boolean; consumableCount: number; orderCount: number; outboundCount: number }> {
  const res = await axiosForBackend.put('/api/his/or-consumables', payload);
  return res.data;
}

export async function getAnesthesiaSession(): Promise<{
  patient: Record<string, unknown> | null;
  vitalRecords: Record<string, unknown>[];
  drugRecords: Record<string, unknown>[];
}> {
  const res = await axiosForBackend.get('/api/his/anesthesia-session');
  return res.data;
}

export async function saveAnesthesiaSession(payload: {
  patient: Record<string, unknown> | null;
  vitalRecords: Record<string, unknown>[];
  drugRecords: Record<string, unknown>[];
}): Promise<{ success: boolean; vitalCount: number; drugCount: number }> {
  const res = await axiosForBackend.put('/api/his/anesthesia-session', payload);
  return res.data;
}

export async function getPendingAdmissions(): Promise<{
  certificates: Record<string, unknown>[];
  transfers: Record<string, unknown>[];
}> {
  const res = await axiosForBackend.get('/api/his/pending-admissions');
  return res.data;
}

export async function savePendingAdmissions(payload: {
  certificates: Record<string, unknown>[];
  transfers: Record<string, unknown>[];
}): Promise<{ success: boolean; certificateCount: number; transferCount: number }> {
  const res = await axiosForBackend.put('/api/his/pending-admissions', payload);
  return res.data;
}

export async function getDischargeMeds(): Promise<Record<string, Record<string, unknown>[]>> {
  const res = await axiosForBackend.get('/api/his/discharge-meds');
  return res.data;
}

export async function saveDischargeMeds(
  payload: Record<string, unknown>,
): Promise<{ success: boolean; patientCount: number }> {
  const res = await axiosForBackend.put('/api/his/discharge-meds', payload);
  return res.data;
}

export async function getFeeDetail(id: string): Promise<Record<string, unknown> | null> {
  const res = await axiosForBackend.get(`/api/his/fee-details/${id}`);
  return res.data;
}

export async function saveFeeDetail(
  id: string,
  detail: Record<string, unknown>,
): Promise<{ success: boolean }> {
  const res = await axiosForBackend.put(`/api/his/fee-details/${id}`, detail);
  return res.data;
}

export async function deleteFeeDetail(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/fee-details/${id}`);
  return res.data;
}

export interface HisDrugDictEntry {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  manufacturer: string;
  price: number;
  dosageForm?: string;
  status: 'on' | 'off';
  stock?: number;
}

export async function listDrugDictEntries(): Promise<HisDrugDictEntry[]> {
  const res = await axiosForBackend.get('/api/his/drug-dict');
  return res.data;
}

export async function createDrugDictEntry(data: {
  code?: string;
  name: string;
  spec?: string;
  unit?: string;
  category?: string;
  manufacturer?: string;
  price?: number;
  dosageForm?: string;
}): Promise<HisDrugDictEntry> {
  const res = await axiosForBackend.post('/api/his/drug-dict', data);
  return res.data;
}

export async function deleteDrugDictEntry(id: string): Promise<{ success: boolean }> {
  const res = await axiosForBackend.delete(`/api/his/drug-dict/${id}`);
  return res.data;
}





