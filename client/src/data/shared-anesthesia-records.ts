/**
 * 共享麻醉记录数据层
 * 
 * EMR 麻醉记录文书与 HIS 手术麻醉系统共用同一份麻醉记录数据，
 * 存储在 localStorage 的 shared_anesthesia_records key 下。
 * 两边写入的内容互相同步可见。
 * 
 * 数据以患者维度组织，每条记录包含：
 * - 患者基本信息
 * - 麻醉医师 / 麻醉方式 / 麻醉日期
 * - 麻醉记录文本内容
 * - 生命体征记录
 * - 用药记录
 * - 签名信息
 */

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

const SHARED_KEY = 'shared_anesthesia_records';

let _seedInitialized = false;

/**
 * 初始化种子数据（李仁杰 OP261103000001 对应麻醉记录）
 * 仅在 shared_anesthesia_records 为空时执行一次
 */
function initSeedData(): void {
  if (_seedInitialized) return;
  _seedInitialized = true;
  try {
    const raw = window.localStorage.getItem(SHARED_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data) && data.length > 0) return;
    }
    const seedRecords: SharedAnesthesiaRecord[] = [
      {
        id: 'ANES_OP261103000001',
        patientId: 'patient_lirenjie',
        patient: '李仁杰',
        gender: '男',
        age: 15,
        dept: '普通外科',
        surgeries: ['腹腔镜胆囊切除术'],
        surgeon: '张主任',
        anesthetist: '王麻醉',
        anesthesiaType: '全身麻醉（气管插管全麻）',
        room: '第一手术室',
        date: '2026-11-04',
        content: '',
        status: 'scheduled',
        signingDoctor: '王麻醉',
        vitalRecords: [],
        drugRecords: [],
        requestId: 'OP261103000001',
        requestNo: 'OP261103000001',
      },
    ];
    window.localStorage.setItem(SHARED_KEY, JSON.stringify(seedRecords));
  } catch {
    // 忽略初始化失败
  }
}

/**
 * 读取所有麻醉记录
 */
export function getAllAnesthesiaRecords(): SharedAnesthesiaRecord[] {
  initSeedData();
  try {
    const raw = window.localStorage.getItem(SHARED_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map((r) => normalizeRecord(r));
  } catch {
    return [];
  }
}

/**
 * 按患者 ID 获取该患者的所有麻醉记录
 */
export function getAnesthesiaRecordsByPatient(
  patientId: string,
  patientName?: string,
): SharedAnesthesiaRecord[] {
  const all = getAllAnesthesiaRecords();
  return all.filter(
    (r) =>
      r.patientId === patientId ||
      (patientName && r.patient === patientName),
  );
}

/**
 * 按 ID 获取单条麻醉记录
 */
export function getAnesthesiaRecordById(id: string): SharedAnesthesiaRecord | null {
  const all = getAllAnesthesiaRecords();
  return all.find((r) => r.id === id) ?? null;
}

/**
 * 保存/更新麻醉记录
 */
export function saveAnesthesiaRecord(record: SharedAnesthesiaRecord): void {
  const all = getAllAnesthesiaRecords();
  const idx = all.findIndex((r) => r.id === record.id);
  const now = new Date().toISOString();
  const recordWithTime = { ...record, updatedAt: now };
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...recordWithTime };
  } else {
    all.push({ ...recordWithTime, createdAt: now });
  }
  window.localStorage.setItem(SHARED_KEY, JSON.stringify(all));
}

/**
 * 批量写入（用于迁移等场景）
 */
export function setAllAnesthesiaRecords(records: SharedAnesthesiaRecord[]): void {
  window.localStorage.setItem(SHARED_KEY, JSON.stringify(records));
}

/**
 * 删除麻醉记录
 */
export function deleteAnesthesiaRecord(id: string): void {
  const all = getAllAnesthesiaRecords();
  const filtered = all.filter((r) => r.id !== id);
  window.localStorage.setItem(SHARED_KEY, JSON.stringify(filtered));
}

/**
 * 规范化单条记录（兼容不同来源的字段命名）
 */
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
