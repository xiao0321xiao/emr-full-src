/**
 * 共享手术记录数据层
 * 
 * EMR 手术记录文书与 HIS 手术麻醉系统共用同一份手术记录数据，
 * 存储在 localStorage 的 shared_surgery_records key 下。
 * 两边写入的内容互相同步可见。
 * 
 * 数据以患者维度组织，每条记录包含：
 * - 患者基本信息
 * - 手术名称/术者/手术日期/术前诊断
 * - 手术过程记录
 * - 签名信息
 */

export interface SharedSurgeryRecord {
  id: string;
  patientId: string;
  patient: string;
  gender?: string;
  age?: string | number;
  depts: string[];
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: Array<{ key: string; name: string; code: string }>;
  postDiagnosis: Array<{ key: string; name: string; code: string }>;
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurseSign: string;
  signingDoctor?: string;
  content?: string;
  requestId?: string;
  requestNo?: string;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
}

const SHARED_KEY = 'shared_surgery_records';

let _seedInitialized = false;

/**
 * 初始化种子数据（李仁杰 OP261103000001 手术申请）
 * 仅在 shared_surgery_records 为空时执行一次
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
    const seedRecords: SharedSurgeryRecord[] = [
      {
        id: 'OP261103000001',
        patientId: 'patient_lirenjie',
        patient: '李仁杰',
        gender: '男',
        age: 15,
        depts: ['普通外科'],
        ward: '',
        bedNo: '016',
        patientNo: 'ZY0978545449',
        surgeries: ['腹腔镜胆囊切除术'],
        surgeon: '张主任',
        anesthetist: '王麻醉',
        room: '第一手术室',
        date: '2026-11-04 09:00:00',
        duration: '120分钟',
        status: 'scheduled',
        anesthesiaType: '全身麻醉（气管插管全麻）',
        process: '',
        preDiagnosis: [
          { key: 'dx_gallstone', name: '胆囊结石伴慢性胆囊炎', code: 'K80.1' },
        ],
        postDiagnosis: [],
        surgeonSign: '',
        anesthetistSign: '',
        scrubNurseSign: '',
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
 * 读取所有手术记录
 */
export function getAllSurgeryRecords(): SharedSurgeryRecord[] {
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
 * 按患者 ID 获取该患者的所有手术记录
 */
export function getSurgeryRecordsByPatient(
  patientId: string,
  patientName?: string,
): SharedSurgeryRecord[] {
  const all = getAllSurgeryRecords();
  return all.filter(
    (r) =>
      r.patientId === patientId ||
      (patientName && r.patient === patientName),
  );
}

/**
 * 按 ID 获取单条手术记录
 */
export function getSurgeryRecordById(id: string): SharedSurgeryRecord | null {
  const all = getAllSurgeryRecords();
  return all.find((r) => r.id === id) ?? null;
}

/**
 * 保存/更新手术记录
 */
export function saveSurgeryRecord(record: SharedSurgeryRecord): void {
  const all = getAllSurgeryRecords();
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
export function setAllSurgeryRecords(records: SharedSurgeryRecord[]): void {
  window.localStorage.setItem(SHARED_KEY, JSON.stringify(records));
}

/**
 * 删除手术记录
 */
export function deleteSurgeryRecord(id: string): void {
  const all = getAllSurgeryRecords();
  const filtered = all.filter((r) => r.id !== id);
  window.localStorage.setItem(SHARED_KEY, JSON.stringify(filtered));
}

/**
 * 规范化单条记录（兼容不同来源的字段命名）
 */
function normalizeRecord(r: Record<string, unknown>): SharedSurgeryRecord {
  const surgeries = Array.isArray(r.surgeries)
    ? (r.surgeries as string[])
    : typeof r.surgery === 'string' && r.surgery
      ? [r.surgery]
      : [];
  const depts = Array.isArray(r.depts)
    ? (r.depts as string[])
    : typeof r.dept === 'string' && r.dept
      ? [r.dept]
      : [];

  return {
    id: String(r.id || ''),
    patientId: String(r.patientId || ''),
    patient: String(r.patient || r.patientName || ''),
    gender: r.gender !== undefined ? String(r.gender) : undefined,
    age: r.age !== undefined ? r.age as string | number : undefined,
    depts,
    ward: String(r.ward || ''),
    bedNo: String(r.bedNo || ''),
    patientNo: String(r.patientNo || ''),
    surgeries,
    surgeon: String(r.surgeon || r.doctor || ''),
    anesthetist: String(r.anesthetist || r.anesthesiologist || ''),
    room: String(r.room || r.operatingRoom || ''),
    date: String(r.date || r.surgeryDate || r.scheduledDate || ''),
    duration: String(r.duration || ''),
    status: String(r.status || 'draft'),
    anesthesiaType: String(r.anesthesiaType || ''),
    process: String(r.process || r.content || ''),
    preDiagnosis: Array.isArray(r.preDiagnosis) ? r.preDiagnosis as Array<{ key: string; name: string; code: string }> : [],
    postDiagnosis: Array.isArray(r.postDiagnosis) ? r.postDiagnosis as Array<{ key: string; name: string; code: string }> : [],
    surgeonSign: String(r.surgeonSign || ''),
    anesthetistSign: String(r.anesthetistSign || ''),
    scrubNurseSign: String(r.scrubNurseSign || ''),
    signingDoctor: r.signingDoctor !== undefined ? String(r.signingDoctor) : undefined,
    content: r.content !== undefined ? String(r.content) : undefined,
    requestId: r.requestId !== undefined ? String(r.requestId) : undefined,
    requestNo: r.requestNo !== undefined ? String(r.requestNo) : undefined,
    updatedAt: r.updatedAt !== undefined ? String(r.updatedAt) : undefined,
    createdAt: r.createdAt !== undefined ? String(r.createdAt) : undefined,
  };
}
