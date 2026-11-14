/**
 * 共享手术记录数据层
 *
 * OR 手术麻醉系统 和 EMR 住院病历 的手术记录共用同一数据源。
 * 统一存储在 localStorage 的 'shared_surgery_records' key 下。
 *
 * TODO: 后续应接入后端 his_surgery_requests 相关 API，实现真正的跨系统共享。
 */

export interface SurgeryDiagnosisItem {
  key: string;
  name: string;
  code: string;
}

export interface SurgerySignature {
  signerName: string;
  signImageKey: string;
  signedAt: string;
}

/**
 * 统一的手术记录数据结构（以 OR 端结构为基础扩展）
 */
export interface SharedSurgeryRecord {
  id: string;
  /** 患者姓名 */
  patient: string;
  /** 患者 ID（EMR 端按患者筛选时用） */
  patientId?: string;
  /** 患者性别 */
  gender?: string;
  /** 患者年龄 */
  age?: string | number;
  /** 科室 */
  depts: string[];
  /** 病区 */
  ward?: string;
  /** 床号 */
  bedNo?: string;
  /** 患者编号（住院号/门诊号） */
  patientNo?: string;
  /** 手术名称列表 */
  surgeries: string[];
  /** 术者 */
  surgeon: string;
  /** 麻醉师 */
  anesthetist: string;
  /** 手术室 */
  room: string;
  /** 手术日期 YYYY-MM-DD */
  date: string;
  /** 手术时长 */
  duration: string;
  /** 状态：draft / pending-review / completed */
  status: string;
  /** 麻醉方式 */
  anesthesiaType: string;
  /** 手术经过（富文本，EMR 端主内容） */
  process: string;
  /** 术前诊断 */
  preDiagnosis: SurgeryDiagnosisItem[];
  /** 术后诊断 */
  postDiagnosis: SurgeryDiagnosisItem[];
  /** 术者签名（旧字段，保留兼容） */
  surgeonSign: string;
  /** 麻醉师签名（旧字段，保留兼容） */
  anesthetistSign: string;
  /** 洗手护士签名（旧字段，保留兼容） */
  scrubNurseSign: string;
  /** 主刀医生签名 */
  surgeonSignature?: SurgerySignature;
  /** 麻醉医师签名 */
  anesthesiologistSignature?: SurgerySignature;
  /** 洗手护士签名 */
  scrubNurseSignature?: SurgerySignature;
  /** 巡回护士签名 */
  circulatingNurseSignature?: SurgerySignature;
  /** EMR 端自由文本内容（兼容 EMR 旧数据） */
  content?: string;
  /** 签名医生名（EMR 端） */
  signingDoctor?: string;
}

const STORAGE_KEY = 'shared_surgery_records';

/** 旧 key 列表，用于数据迁移 */
const LEGACY_KEYS = ['or_surgery_records'];

function readAll(): SharedSurgeryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as SharedSurgeryRecord[];
    }
  } catch {
    // ignore
  }
  return [];
}

function writeAll(records: SharedSurgeryRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore
  }
}

/**
 * 从旧的 OR 端数据迁移到共享存储
 * 仅在共享存储为空时执行一次
 */
function migrateFromLegacy(): SharedSurgeryRecord[] {
  const existing = readAll();
  if (existing.length > 0) return existing;

  const migrated: SharedSurgeryRecord[] = [];

  for (const key of LEGACY_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const oldList = JSON.parse(raw) as Array<Record<string, unknown>>;
      for (const item of oldList) {
        const record: SharedSurgeryRecord = {
          id: String(item.id || `migrated-${Date.now()}-${Math.random()}`),
          patient: String(item.patient || ''),
          depts: Array.isArray(item.depts)
            ? (item.depts as string[])
            : typeof item.dept === 'string'
              ? [item.dept]
              : [],
          surgeries: Array.isArray(item.surgeries)
            ? (item.surgeries as string[])
            : typeof item.surgery === 'string' && item.surgery
              ? [item.surgery]
              : [],
          surgeon: String(item.surgeon || ''),
          anesthetist: String(item.anesthetist || ''),
          room: String(item.room || ''),
          date: String(item.date || ''),
          duration: String(item.duration || ''),
          status: String(item.status || 'draft'),
          anesthesiaType: String(item.anesthesiaType || ''),
          process: String(item.process || ''),
          preDiagnosis: Array.isArray(item.preDiagnosis)
            ? (item.preDiagnosis as SurgeryDiagnosisItem[])
            : [],
          postDiagnosis: Array.isArray(item.postDiagnosis)
            ? (item.postDiagnosis as SurgeryDiagnosisItem[])
            : [],
          surgeonSign: String(item.surgeonSign || ''),
          anesthetistSign: String(item.anesthetistSign || ''),
          scrubNurseSign: String(item.scrubNurseSign || ''),
          content: String(item.content || ''),
          signingDoctor: String(item.signingDoctor || ''),
          patientNo: String(item.patientNo || ''),
          bedNo: String(item.bedNo || ''),
          gender: item.gender !== undefined ? String(item.gender) : undefined,
          age: item.age !== undefined ? (item.age as string | number) : undefined,
        };
        migrated.push(record);
      }
    } catch {
      // skip this key
    }
  }

  if (migrated.length > 0) {
    writeAll(migrated);
  }

  return migrated;
}

/** 获取全部手术记录 */
export function getAllSurgeryRecords(): SharedSurgeryRecord[] {
  const records = readAll();
  if (records.length > 0) return records;
  return migrateFromLegacy();
}

/** 按患者 ID 获取手术记录 */
export function getSurgeryRecordsByPatientId(patientId: string): SharedSurgeryRecord[] {
  return getAllSurgeryRecords().filter((r) => r.patientId === patientId);
}

/** 按患者姓名获取手术记录 */
export function getSurgeryRecordsByPatientName(patientName: string): SharedSurgeryRecord[] {
  return getAllSurgeryRecords().filter(
    (r) => r.patient === patientName,
  );
}

/** 新增一条手术记录 */
export function addSurgeryRecord(record: Omit<SharedSurgeryRecord, 'id'> & { id?: string }): SharedSurgeryRecord {
  const records = getAllSurgeryRecords();
  const newRecord: SharedSurgeryRecord = {
    ...record,
    id: record.id || `sr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  };
  records.push(newRecord);
  writeAll(records);
  return newRecord;
}

/** 更新一条手术记录 */
export function updateSurgeryRecord(id: string, updates: Partial<SharedSurgeryRecord>): SharedSurgeryRecord | null {
  const records = getAllSurgeryRecords();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  records[idx] = { ...records[idx], ...updates };
  writeAll(records);
  return records[idx];
}

/** 删除一条手术记录 */
export function deleteSurgeryRecord(id: string): boolean {
  const records = getAllSurgeryRecords();
  const next = records.filter((r) => r.id !== id);
  if (next.length === records.length) return false;
  writeAll(next);
  return true;
}

/** 监听 localStorage 变化，跨标签页同步 */
export function onSurgeryRecordsChanged(callback: () => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

export const SHARED_SURGERY_RECORDS_KEY = STORAGE_KEY;
