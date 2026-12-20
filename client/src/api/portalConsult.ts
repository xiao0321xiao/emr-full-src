import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

const http = axiosForBackend;

export interface ConsultMessage {
  id: string;
  sender: 'patient' | 'doctor';
  senderName?: string;
  text: string;
  image?: string;
  at: string;
}

export interface ConsultThread {
  id: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  dept?: string;
  service?: string;
  doctorName?: string;
  subject?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  messages: ConsultMessage[];
}

export async function listConsultThreads(params: { patientName?: string } = {}): Promise<ConsultThread[]> {
  const res = await http.get('/api/portal/consult-threads', { params });
  return Array.isArray(res.data) ? res.data : [];
}

export async function getConsultThread(id: string): Promise<ConsultThread | null> {
  const res = await http.get(`/api/portal/consult-threads/${encodeURIComponent(id)}`);
  return res.data || null;
}

export async function createConsultThread(payload: {
  patientName: string;
  patientNo?: string;
  phone?: string;
  dept?: string;
  service?: string;
  doctorName?: string;
  subject?: string;
  symptom?: string;
}): Promise<ConsultThread> {
  const res = await http.post('/api/portal/consult-threads', payload);
  return res.data;
}

export async function sendConsultMessage(
  id: string,
  payload: { sender: 'patient' | 'doctor'; text: string; senderName?: string; image?: string },
): Promise<ConsultThread | null> {
  const res = await http.post(`/api/portal/consult-threads/${encodeURIComponent(id)}/messages`, payload);
  return res.data || null;
}
