import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

const http = axiosForBackend;

export interface PortalAccountPatient {
  id: string;
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  inpatientNo?: string;
  idCard?: string;
  phone?: string;
  department?: string;
  bedNo?: string;
}

export interface PortalAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  maskedPassword?: string;
  relation?: string;
  patientId?: string;
  patientNo?: string;
  status: 'active' | 'disabled';
  createdAt?: string;
  lastLoginAt?: string;
  patient?: PortalAccountPatient | null;
}

export async function sendRegisterCode(payload: { email: string; name: string }): Promise<{ success: boolean; message?: string; error?: string; debugCode?: string }> {
  const res = await http.post('/api/patient-portal/auth/send-code', payload);
  return res.data;
}

export async function registerPortalAccount(payload: {
  name: string;
  idCard: string;
  email: string;
  code: string;
  password: string;
  relation?: string;
}): Promise<{ success: boolean; account: PortalAccount; patient: PortalAccountPatient; error?: string }> {
  const res = await http.post('/api/patient-portal/auth/register', payload);
  return res.data;
}

export async function loginPortalAccount(payload: { email: string; password: string }): Promise<{ success: boolean; account: PortalAccount; patient: PortalAccountPatient | null; error?: string }> {
  const res = await http.post('/api/patient-portal/auth/login', payload);
  return res.data;
}

export async function listPortalAccounts(): Promise<{ items: PortalAccount[]; total: number }> {
  const res = await http.get('/api/patient-portal/accounts');
  return res.data;
}

export async function createPortalAccount(payload: {
  name: string;
  email: string;
  password: string;
  idCard?: string;
  relation?: string;
  status?: 'active' | 'disabled';
}): Promise<{ success: boolean; account: PortalAccount; patient?: PortalAccountPatient }> {
  const res = await http.post('/api/patient-portal/accounts', payload);
  return res.data;
}

export async function updatePortalAccount(id: string, payload: { password?: string; status?: 'active' | 'disabled'; name?: string }): Promise<{ success: boolean; account: PortalAccount }> {
  const res = await http.patch(`/api/patient-portal/accounts/${id}`, payload);
  return res.data;
}

export async function deletePortalAccount(id: string): Promise<{ success: boolean }> {
  const res = await http.delete(`/api/patient-portal/accounts/${id}`);
  return res.data;
}

export interface PortalServiceRequestRecord {
  id: string;
  requestNo?: string;
  serviceKey: string;
  serviceTitle: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  values: Record<string, string>;
  status: string;
  reply?: string;
  createdAt: string;
  repliedAt?: string;
}

export async function listPortalServiceRequests(params: { patientName?: string } = {}): Promise<PortalServiceRequestRecord[]> {
  const res = await http.get('/api/portal/service-requests', { params });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createPortalServiceRequest(payload: {
  serviceKey: string;
  serviceTitle: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  values: Record<string, string>;
}): Promise<PortalServiceRequestRecord> {
  const res = await http.post('/api/portal/service-requests', payload);
  return res.data;
}

export async function replyPortalServiceRequest(id: string, payload: { reply?: string; status?: string }): Promise<PortalServiceRequestRecord> {
  const res = await http.patch(`/api/portal/service-requests/${id}`, payload);
  return res.data;
}

