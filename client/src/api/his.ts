import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  HisDepartment,
  HisCampus,
  HisBed,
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
} from '@shared/api.interface';

export async function listCampuses(): Promise<HisCampus[]> {
  const res = await axiosForBackend.get('/api/his/campuses');
  return res.data;
}

export async function listDepartments(deptType?: string): Promise<HisDepartment[]> {
  const res = await axiosForBackend.get('/api/his/departments', { params: { deptType } });
  return res.data;
}

export async function listBeds(deptId?: string, status?: string): Promise<HisBed[]> {
  const res = await axiosForBackend.get('/api/his/beds', { params: { deptId, status } });
  return res.data;
}

export async function listInpatients(params: {
  page: number;
  pageSize: number;
  patientName?: string;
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

export async function listOrders(params?: {
  inpatientId?: string;
  status?: string;
  orderType?: string;
}): Promise<HisOrder[]> {
  const res = await axiosForBackend.get('/api/his/orders', { params });
  return res.data;
}

export async function createOrder(data: CreateHisOrderRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/orders', data);
  return res.data;
}

export async function executeOrder(id: string, nurseName: string): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/execute`, { nurseName });
}

export async function stopOrder(id: string): Promise<void> {
  await axiosForBackend.post(`/api/his/orders/${id}/stop`, {});
}

export async function listProgressNotes(inpatientId: string): Promise<HisProgressNote[]> {
  const res = await axiosForBackend.get('/api/his/progress-notes', { params: { inpatientId } });
  return res.data;
}

export async function createProgressNote(data: CreateHisProgressNoteRequest): Promise<{ id: string }> {
  const res = await axiosForBackend.post('/api/his/progress-notes', data);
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

export async function listExamRequests(params?: {
  requestType?: string;
  status?: string;
  inpatientId?: string;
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

export async function getCampuses(): Promise<HisCampus[]> {
  const res = await axiosForBackend.get('/api/his/campuses');
  return res.data;
}

