/**
 * 共享麻醉记录数据层（服务端持久化）
 *
 * EMR 麻醉记录文书与 HIS 手术麻醉系统共用同一份麻醉记录数据，
 * 数据统一存放在服务端 app_settings，不再使用 localStorage。
 */

import {
  listAnesthesiaRecords,
  saveAnesthesiaRecordApi,
  deleteAnesthesiaRecordApi,
} from '@client/src/api/his';

export interface VitalRecord {
  id: string;
  time: string;
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  temp: number;
  depth: string;
  drug: string;
  infusion: string;
  urine: string;
  remark: string;
}

export interface DrugRecord {
  id: string;
  name: string;
  dose: string;
  route: string;
  time: string;
  admin: string;
}

export interface SharedAnesthesiaRecord {
  id: string;
  patientId: string;
  patient: string;
  gender?: string;
  age?: number | string;
  dept: string;
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  anesthesiaType: string;
  room: string;
  date: string;
  content: string;
  status: string;
  signingDoctor: string;
  vitalRecords: VitalRecord[];
  drugRecords: DrugRecord[];
  requestId?: string;
  requestNo?: string;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
}

/** 读取所有麻醉记录（来自服务端） */
export async function getAllAnesthesiaRecords(): Promise<SharedAnesthesiaRecord[]> {
  const data = await listAnesthesiaRecords();
  if (!Array.isArray(data)) return [];
  return data.map((r) => normalizeRecord(r as Record<string, unknown>));
}

/** 按患者 ID 获取该患者的所有麻醉记录 */
export async function getAnesthesiaRecordsByPatient(
  patientId: string,
  patientName?: string,
): Promise<SharedAnesthesiaRecord[]> {
  const all = await getAllAnesthesiaRecords();
  return all.filter(
    (r) =>
      r.patientId === patientId ||
      (patientName && r.patient === patientName),
  );
}

/** 按 ID 获取单条麻醉记录 */
export async function getAnesthesiaRecordById(id: string): Promise<SharedAnesthesiaRecord | null> {
  const all = await getAllAnesthesiaRecords();
  return all.find((r) => r.id === id) ?? null;
}

/** 保存/更新麻醉记录（写服务端） */
export async function saveAnesthesiaRecord(record: SharedAnesthesiaRecord): Promise<SharedAnesthesiaRecord> {
  const saved = await saveAnesthesiaRecordApi({
    ...record,
    updatedAt: new Date().toISOString(),
    createdAt: record.createdAt || new Date().toISOString(),
  });
  return normalizeRecord(saved as Record<string, unknown>);
}

/** 删除麻醉记录（写服务端） */
export async function deleteAnesthesiaRecord(id: string): Promise<void> {
  await deleteAnesthesiaRecordApi(id);
}

/** 规范化单条记录（兼容不同来源的字段命名） */
function normalizeRecord(r: Record<string, unknown>): SharedAnesthesiaRecord {
  const surgeries = Array.isArray(r.surgeries)
    ? (r.surgeries as string[])
    : typeof r.surgery === 'string' && r.surgery
      ? [r.surgery]
      : [];

  const vitalRecords = Array.isArray(r.vitalRecords)
    ? (r.vitalRecords as VitalRecord[])
    : Array.isArray(r.vitals)
      ? (r.vitals as VitalRecord[])
      : [];

  const drugRecords = Array.isArray(r.drugRecords)
    ? (r.drugRecords as DrugRecord[])
    : Array.isArray(r.drugs)
      ? (r.drugs as DrugRecord[])
      : [];

  return {
    id: String(r.id || ''),
    patientId: String(r.patientId || ''),
    patient: String(r.patient || r.patientName || ''),
    gender: r.gender !== undefined ? String(r.gender) : undefined,
    age: r.age !== undefined ? (r.age as number | string) : undefined,
    dept: String(r.dept || r.department || ''),
    surgeries,
    surgeon: String(r.surgeon || r.doctor || ''),
    anesthetist: String(r.anesthetist || r.anesthesiologist || r.signingDoctor || ''),
    anesthesiaType: String(r.anesthesiaType || r.anesthesiaMethod || ''),
    room: String(r.room || r.operatingRoom || ''),
    date: String(r.date || r.anesthesiaDate || r.surgeryDate || ''),
    content: String(r.content || ''),
    status: String(r.status || 'draft'),
    signingDoctor: String(r.signingDoctor || r.anesthetist || ''),
    vitalRecords,
    drugRecords,
    requestId: r.requestId !== undefined ? String(r.requestId) : undefined,
    requestNo: r.requestNo !== undefined ? String(r.requestNo) : undefined,
    updatedAt: r.updatedAt !== undefined ? String(r.updatedAt) : undefined,
    createdAt: r.createdAt !== undefined ? String(r.createdAt) : undefined,
  };
}
