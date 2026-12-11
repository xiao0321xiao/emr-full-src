import { logger } from '@lark-apaas/client-toolkit/logger';
import type { Patient } from '@client/src/data/patients';
import { listPatients } from '@client/src/api/his';

const PATIENT_STORE_KEY = 'global_patients_v1';
const DISPENSE_QUEUE_KEY = 'dispense_queue_v1';
const EXAM_QUEUE_KEY = 'exam_queue_v1';
const CLINIC_RECORDS_KEY = 'clinic_records';
const MIGRATION_FLAG_KEY = 'global_patients_migrated_v1';

/* 患者维度测试数据隔离：与本地后端 sync.js 口径对齐。
   患者面板只列患者、不列医师，因此“乐可”在患者维度按姓名过滤是安全的；
   医师字典/署名/药商不走本存储。 */
const TEST_PATIENT_IDS = new Set([
  '676427aa-f662-4cf7-afcd-9cade385afc2', // 小乖
  'd3389dba-b418-4978-9aa8-644f89345b13', // 乐可(患者)
  '51b1f38e-66ee-4679-9ce3-338053fa684c', // 猫猫头
]);
const TEST_PATIENT_NAMES = new Set(['猫猫头', '小乖', '乐可', '乐乐可可', 'LEKE', '李依晗', '啊文']);

function isTestPatient(p: GlobalPatient): boolean {
  if (!p) return false;
  const id = String(p.id || '');
  const name = String(p.name || '').trim();
  if (TEST_PATIENT_IDS.has(id)) return true;
  if (/^(?:preset_|test_|e2etest)/i.test(id)) return true;
  if (TEST_PATIENT_NAMES.has(name)) return true;
  if (name.startsWith('测试') || name === 't' || /^用户\d+$/.test(name)) return true;
  return false;
}

// ==================== 全局患者存储 ====================

export interface GlobalPatient extends Patient {
  /** 数据来源 */
  source?: 'leke' | 'his' | 'preset' | 'manual';
  /** 就诊日期（最近一次） */
  visitDate?: string;
  /** 医生（最近一次） */
  doctor?: string;
}

function readPatients(): GlobalPatient[] {
  try {
    const raw = localStorage.getItem(PATIENT_STORE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((p) => !isTestPatient(p));
  } catch (e) {
    logger.error('读取全局患者存储失败', e);
    return [];
  }
}

function writePatients(patients: GlobalPatient[]): void {
  try {
    localStorage.setItem(PATIENT_STORE_KEY, JSON.stringify(patients));
  } catch (e) {
    logger.error('写入全局患者存储失败', e);
  }
}


/** 从已有 LEKE 门诊病历中提取患者并迁移到全局存储（首次初始化时执行） */
function migrateFromClinicRecords(): number {
  try {
    const raw = localStorage.getItem(CLINIC_RECORDS_KEY);
    if (!raw) return 0;
    const records = JSON.parse(raw) as Array<{
      id: string;
      patientName?: string;
      gender?: string;
      age?: string | number;
      phone?: string;
      address?: string;
      department?: string;
      departments?: string[];
      doctorName?: string;
      visitDate?: string;
      recordNo?: string;
      diagnoses?: Array<{ displayName?: string; diseaseKey?: string; customName?: string }>;
    }>;
    if (!Array.isArray(records) || records.length === 0) return 0;

    const all = readPatients();
    const byId = new Map<string, GlobalPatient>();
    for (const p of all) byId.set(p.id, p);

    let added = 0;
    for (const record of records) {
      if (!record.patientName) continue;
      const diagnosis = record.diagnoses?.[0]?.displayName
        || record.diagnoses?.[0]?.customName
        || record.diagnoses?.[0]?.diseaseKey
        || '';
      const dept = record.departments?.[0] || record.department || '';
      // 用 姓名+电话 做去重 key
      const dedupKey = `${record.patientName}_${record.phone || 'nophone'}`;
      const existing = all.find((p) =>
        p.name === record.patientName &&
        (record.phone ? p.phone === record.phone : !p.phone)
      );
      if (existing) continue;

      const patientId = `leke_${dedupKey}`.replace(/\s+/g, '_');
      if (byId.has(patientId)) continue;

      const patient: GlobalPatient = {
        id: patientId,
        patientNo: record.recordNo || `MZ${record.id.slice(0, 8)}`,
        outpatientNo: record.recordNo || '',
        inpatientNo: '',
        name: record.patientName,
        gender: record.gender || '男',
        age: record.age ?? 0,
        phone: record.phone || '',
        idCard: '',
        address: record.address || '',
        department: dept,
        bedNo: '',
        patientType: '门诊',
        diagnosis,
        source: 'leke',
        visitDate: record.visitDate,
        doctor: record.doctorName,
      };
      byId.set(patientId, patient);
      added++;
    }

    if (added > 0) {
      writePatients(Array.from(byId.values()));
      logger.info('从模拟门诊记录迁移患者到全局存储', added);
    }
    return added;
  } catch (e) {
    logger.error('迁移LEKE患者失败', e);
    return 0;
  }
}

let initialized = false;

/**
 * 清除历史遗留的预设/演示患者及其关联队列数据。
 * 只按 preset_* 患者 ID 精确匹配，绝不按姓名删除，避免误删真实患者记录。
 */
function purgePresetPatients(): void {
  try {
    const existing = readPatients();
    const presetIds = new Set(
      existing
        .filter((p) => p.source === 'preset' || p.id.startsWith('preset_'))
        .map((p) => p.id),
    );
    if (presetIds.size === 0) return;

    writePatients(existing.filter((p) => !presetIds.has(p.id)));

    for (const key of [CLINIC_RECORDS_KEY, DISPENSE_QUEUE_KEY, EXAM_QUEUE_KEY]) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) continue;
      const filtered = list.filter((item: { patientId?: string } | null) =>
        !item || !item.patientId || !presetIds.has(item.patientId),
      );
      if (filtered.length !== list.length) {
        localStorage.setItem(key, JSON.stringify(filtered));
      }
    }

    logger.info('已清除预设/演示患者及关联队列数据', presetIds.size);
  } catch (e) {
    logger.warn('清除预设患者失败', e);
  }
}

/** 物理清除 localStorage 中已删测试患者的缓存（readPatients 出口已过滤，这里把存量残留一并写回清理）。 */
function purgeTestPatients(): void {
  try {
    const raw = localStorage.getItem(PATIENT_STORE_KEY);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return;
    const testIds = new Set(arr.filter(isTestPatient).map((p) => p.id));
    if (testIds.size === 0) return;

    writePatients(arr.filter((p) => !isTestPatient(p)));

    for (const key of [CLINIC_RECORDS_KEY, DISPENSE_QUEUE_KEY, EXAM_QUEUE_KEY]) {
      const qraw = localStorage.getItem(key);
      if (!qraw) continue;
      const list = JSON.parse(qraw);
      if (!Array.isArray(list)) continue;
      const filtered = list.filter((item: { patientId?: string } | null) =>
        !item || !item.patientId || !testIds.has(item.patientId),
      );
      if (filtered.length !== list.length) {
        localStorage.setItem(key, JSON.stringify(filtered));
      }
    }
    logger.info('已清除测试患者缓存及关联队列数据', Array.from(testIds));
  } catch (e) {
    logger.warn('清除测试患者失败', e);
  }
}

/** 初始化全局患者存储：清除预设患者，并迁移已有门诊记录中的真实患者 */
function ensureInitialized(): void {
  if (initialized) return;
  purgePresetPatients();
  purgeTestPatients();
  // 从 LEKE 门诊记录迁移患者（只迁移一次）
  try {
    const hasMigrated = localStorage.getItem(MIGRATION_FLAG_KEY);
    if (!hasMigrated) {
      migrateFromClinicRecords();
      localStorage.setItem(MIGRATION_FLAG_KEY, '1');
    }
  } catch {
    // ignore
  }
  initialized = true;
}

/** 获取所有全局患者 */
export function getAllGlobalPatients(): GlobalPatient[] {
  ensureInitialized();
  return readPatients();
}

/**
 * 从 HIS 患者主索引同步患者到全局存储。
 * 仅同步真实后端患者，跳过预设/演示 ID，返回新增数量。
 */
export async function syncGlobalPatientsFromApi(): Promise<number> {
  const res = await listPatients({ page: 1, pageSize: 500 });
  const rawItems = res?.items ?? res;
  const items = Array.isArray(rawItems) ? rawItems : [];
  const existing = readPatients();
  const byId = new Map(existing.map((p) => [p.id, p]));
  let added = 0;

  for (const item of items) {
    if (!item?.id || String(item.id).startsWith('preset_')) continue;
    const probeName = item.name || item.patientName || '';
    if (isTestPatient({ id: item.id, name: probeName } as GlobalPatient)) continue;
    /* 主档接口把科室/病区/床号/诊断塞在 extra 里，而且多数时候是 JSON 字符串。
       之前直接当对象读，导致“设置了科别病区，日常病程信息栏仍是空”。 */
    const extraRaw = (item as { extra?: unknown }).extra;
    let extra: Record<string, unknown> = {};
    if (typeof extraRaw === 'string') {
      try {
        const parsed = JSON.parse(extraRaw);
        if (parsed && typeof parsed === 'object') extra = parsed as Record<string, unknown>;
      } catch {
        extra = {};
      }
    } else if (extraRaw && typeof extraRaw === 'object') {
      extra = extraRaw as Record<string, unknown>;
    }
    const admissions = Array.isArray(item.admissions) ? item.admissions : [];
    const latestAdmission = admissions[0];
    const inpatientNos = item.inpatientNos || item.inpatient_nos || [];
    const outpatientNos = item.outpatientNos || item.outpatient_nos || [];
    const inclusive =
      item.patientType === '住院' ||
      item.patientType === 'inpatient' ||
      inpatientNos.length > 0 ||
      admissions.length > 0;
    const inpatientNo = item.inpatientNo || latestAdmission?.inpatientNo || inpatientNos[0] || String(extra.inpatientNo || '');
    const outpatientNo = item.outpatientNo || outpatientNos[0] || '';
    const department = item.department || latestAdmission?.department || String(extra.department || '');
    const bedNo = item.bedNo || latestAdmission?.bedNo || String(extra.bedNo || '');
    const diagnosis = item.diagnosis || String(extra.diagnosis || '');
    const admissionDate = item.admissionDate || latestAdmission?.admissionDate || String(extra.admissionDate || '');
    const mapped: GlobalPatient = {
      id: item.id,
      patientNo: item.patientNo || '',
      inpatientNo,
      inpatientNos,
      outpatientNo,
      outpatientNos,
      admissions,
      name: item.name || item.patientName || '',
      gender: item.gender || '',
      age: item.age ?? '',
      phone: item.phone || '',
      idCard: item.idCard || (item as { id_card?: string }).id_card || '',
      address: item.address || '',
      department,
      ward: (item as { ward?: string }).ward || (latestAdmission as { ward?: string } | undefined)?.ward || String(extra.ward || ''),
      bedNo,
      patientType: inclusive ? '住院' : '门诊',
      diagnosis,
      status: item.status,
      admissionDate,
      source: 'his',
    };
    const previous = byId.get(item.id);
    if (previous) {
      byId.set(item.id, { ...previous, ...mapped, source: previous.source || 'his' });
    } else {
      byId.set(item.id, mapped);
      added += 1;
    }
  }

  if (added > 0 || items.length > 0) {
    writePatients(Array.from(byId.values()).filter((p) => !isTestPatient(p)));
  }
  return added;
}

/** 按关键词搜索全局患者 */
export function searchGlobalPatients(keyword: string, patientType?: 'all' | 'inpatient' | 'outpatient'): GlobalPatient[] {
  const kw = keyword.trim().toLowerCase();
  let all = getAllGlobalPatients();
  // 按患者类型过滤
  if (patientType === 'inpatient') {
    all = all.filter((p) => p.patientType === '住院' || p.patientType === 'inpatient');
  } else if (patientType === 'outpatient') {
    all = all.filter((p) => p.patientType === '门诊' || p.patientType === 'outpatient');
  }
  if (!kw) return all;
  return all.filter((p) =>
    p.name.toLowerCase().includes(kw) ||
    (p.patientNo && p.patientNo.toLowerCase().includes(kw)) ||
    (p.outpatientNo && p.outpatientNo.toLowerCase().includes(kw)) ||
    (p.inpatientNo && p.inpatientNo.toLowerCase().includes(kw)) ||
    (p.phone && p.phone.includes(kw)) ||
    (p.idCard && p.idCard.includes(kw))
  );
}

/** 获取最近的 N 位患者（按 visitDate 降序，无日期的排前面） */
export function getRecentPatients(limit = 20, patientType: 'all' | 'inpatient' | 'outpatient' = 'all'): GlobalPatient[] {
  let all = getAllGlobalPatients();
  if (patientType === 'inpatient') {
    all = all.filter((p) => p.patientType === '住院' || p.patientType === 'inpatient');
  } else if (patientType === 'outpatient') {
    all = all.filter((p) => p.patientType === '门诊' || p.patientType === 'outpatient');
  }
  // 按就诊日期降序，没有日期的排最后
  const sorted = [...all].sort((a, b) => {
    const da = a.visitDate || '';
    const db = b.visitDate || '';
    if (!da && !db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return db.localeCompare(da);
  });
  return sorted.slice(0, limit);
}

/** 添加或更新一个患者到全局存储（按 id 去重） */
export function upsertGlobalPatient(patient: GlobalPatient): void {
  ensureInitialized();
  if (isTestPatient(patient)) return;
  const all = readPatients();
  const idx = all.findIndex((p) => p.id === patient.id);
  if (idx >= 0) {
    // 合并：新数据覆盖旧数据，但保留旧数据中已有而新数据缺失的字段
    all[idx] = { ...all[idx], ...patient };
  } else {
    all.unshift(patient);
  }
  writePatients(all);
}

/** 从全局存储中移除一个患者 */
export function removeGlobalPatient(id: string): void {
  ensureInitialized();
  const all = readPatients();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length !== all.length) {
    writePatients(filtered);
    notifyPatientStoreChanged();
  }
}

/** 按姓名+身份证/手机号找已存在患者（避免重复创建） */
export function findExistingPatient(name: string, phone?: string, idCard?: string): GlobalPatient | null {
  const all = getAllGlobalPatients();
  // 先按姓名 + 电话精确匹配
  if (phone) {
    const byPhone = all.find((p) => p.name === name && p.phone === phone);
    if (byPhone) return byPhone;
  }
  if (idCard) {
    const byIdCard = all.find((p) => p.name === name && p.idCard === idCard);
    if (byIdCard) return byIdCard;
  }
  // 退而按姓名找第一个
  const byName = all.find((p) => p.name === name);
  return byName || null;
}

/** 从 LEKE 门诊记录同步患者到全局存储 */
export function syncPatientFromClinicRecord(record: {
  id: string;
  patientName: string;
  gender?: string;
  age?: string | number;
  phone?: string;
  address?: string;
  department?: string;
  departments?: string[];
  doctorName?: string;
  visitDate?: string;
  recordNo?: string;
  diagnoses?: Array<{ displayName?: string; diseaseKey?: string; customName?: string }>;
}): GlobalPatient {
  const diagnosis = record.diagnoses?.[0]?.displayName
    || record.diagnoses?.[0]?.customName
    || record.diagnoses?.[0]?.diseaseKey
    || '';
  const dept = record.departments?.[0] || record.department || '';
  const patientId = `leke_${record.patientName}_${record.phone || record.id}`.replace(/\s+/g, '_');

  // 先尝试用姓名+手机找已有
  const existing = findExistingPatient(record.patientName, record.phone);
  const patient: GlobalPatient = existing ? {
    ...existing,
    gender: record.gender || existing.gender,
    age: record.age ?? existing.age,
    phone: record.phone || existing.phone,
    address: record.address || existing.address,
    department: dept || existing.department,
    doctor: record.doctorName || existing.doctor,
    visitDate: record.visitDate || existing.visitDate,
    diagnosis: diagnosis || existing.diagnosis,
    source: 'leke',
  } : {
    id: patientId,
    patientNo: record.recordNo || `MZ${Date.now()}`,
    outpatientNo: record.recordNo || '',
    inpatientNo: '',
    name: record.patientName,
    gender: record.gender || '男',
    age: record.age ?? 0,
    phone: record.phone || '',
    idCard: '',
    address: record.address || '',
    department: dept,
    bedNo: '',
    patientType: '门诊',
    diagnosis,
    source: 'leke',
    visitDate: record.visitDate,
    doctor: record.doctorName,
  };

  upsertGlobalPatient(patient);
  return patient;
}

// ==================== 发药队列 ====================

export interface DispenseQueueItem {
  id: string;
  /** 关联的收费单号 */
  feeRecordId: string;
  patientId: string;
  patientName: string;
  gender?: string;
  age?: string | number;
  patientNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department: string;
  bedNo?: string;
  diagnosis?: string;
  patientType: '门诊' | '住院';
  /** 药品明细 */
  drugs: Array<{
    id: string;
    name: string;
    spec: string;
    quantity: number;
    unit: string;
    usage?: string;
    price?: number;
  }>;
  /** 开单医生 */
  doctor?: string;
  /** 收费时间 */
  paidAt: string;
  /** 状态：pending=待发药 dispensed=已发药 cancelled=已退药 */
  status: 'pending' | 'dispensed' | 'cancelled';
  /** 发药时间 */
  dispensedAt?: string;
  /** 发药药师 */
  pharmacistName?: string;
}

function readDispenseQueue(): DispenseQueueItem[] {
  try {
    const raw = localStorage.getItem(DISPENSE_QUEUE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch (e) {
    logger.error('读取代发药队列失败', e);
    return [];
  }
}

function writeDispenseQueue(queue: DispenseQueueItem[]): void {
  try {
    localStorage.setItem(DISPENSE_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    logger.error('写回发药队列失败', e);
  }
}

/** 获取发药队列（默认只返回待发药） */
export function getDispenseQueue(status?: 'pending' | 'dispensed' | 'cancelled' | 'all'): DispenseQueueItem[] {
  const all = readDispenseQueue();
  if (!status || status === 'all') return all;
  return all.filter((item) => item.status === status);
}

/** 新增发药单到队列（收费完成时调用） */
export function addDispenseOrder(order: Omit<DispenseQueueItem, 'id' | 'status' | 'paidAt'> & {
  paidAt?: string;
}): DispenseQueueItem {
  const all = readDispenseQueue();
  const newOrder: DispenseQueueItem = {
    ...order,
    id: `dispense_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    status: 'pending',
    paidAt: order.paidAt || new Date().toISOString(),
  };
  all.unshift(newOrder);
  writeDispenseQueue(all);
  logger.info('新增发药单到队列', newOrder.id, newOrder.patientName);
  return newOrder;
}

/** 更新发药单状态 */
export function updateDispenseStatus(id: string, status: DispenseQueueItem['status'], pharmacistName?: string): void {
  const all = readDispenseQueue();
  const idx = all.findIndex((item) => item.id === id);
  if (idx < 0) return;
  all[idx].status = status;
  if (status === 'dispensed') {
    all[idx].dispensedAt = new Date().toISOString();
    if (pharmacistName) all[idx].pharmacistName = pharmacistName;
  }
  writeDispenseQueue(all);
}

/** 按收费单号/处方号同步本地发药队列状态，避免 API 处方已发药/退药而本地队列仍滞留待发药。 */
export function syncDispenseStatusByFeeRecord(
  feeRecordId: string,
  status: DispenseQueueItem['status'],
  pharmacistName?: string,
): void {
  if (!feeRecordId) return;
  const all = readDispenseQueue();
  let changed = false;
  all.forEach((item) => {
    if (item.feeRecordId !== feeRecordId && item.id !== feeRecordId) return;
    item.status = status;
    if (status === 'dispensed') {
      item.dispensedAt = new Date().toISOString();
      if (pharmacistName) item.pharmacistName = pharmacistName;
    }
    changed = true;
  });
  if (changed) writeDispenseQueue(all);
}

// ==================== 检查申请队列 ====================

export interface ExamQueueItem {
  id: string;
  patientId: string;
  patientName: string;
  gender?: string;
  age?: string | number;
  department: string;
  patientType: '门诊' | '住院';
  /** 检查科室：检验科 / 放射科 / 超声科 / 功能科 / 内镜室 / 病理科 等 */
  examDept: string;
  /** 检查项目名称 */
  examItem: string;
  /** 临床诊断 */
  clinicalDiagnosis?: string;
  /** 开单医生 */
  doctor?: string;
  /** 申请时间 */
  createdAt: string;
  /** 状态：pending=待检查 completed=已完成 cancelled=已取消 */
  status: 'pending' | 'completed' | 'cancelled';
  /** 检查结果 */
  result?: string;
  /** 完成时间 */
  completedAt?: string;
  /** 关联收费单号 */
  feeRecordId?: string;
}

function readExamQueue(): ExamQueueItem[] {
  try {
    const raw = localStorage.getItem(EXAM_QUEUE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch (e) {
    logger.error('读取检查申请队列失败', e);
    return [];
  }
}

function writeExamQueue(queue: ExamQueueItem[]): void {
  try {
    localStorage.setItem(EXAM_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    logger.error('写回检查申请队列失败', e);
  }
}

/** 获取检查申请列表 */
export function getExamQueue(params?: {
  status?: 'pending' | 'completed' | 'cancelled' | 'all';
  examDept?: string;
}): ExamQueueItem[] {
  let all = readExamQueue();
  if (params?.status && params.status !== 'all') {
    all = all.filter((item) => item.status === params.status);
  }
  if (params?.examDept) {
    all = all.filter((item) => item.examDept === params.examDept);
  }
  return all;
}

/** 新增检查申请（开单/收费后调用） */
export function addExamOrder(order: Omit<ExamQueueItem, 'id' | 'status' | 'createdAt'> & {
  createdAt?: string;
}): ExamQueueItem {
  const all = readExamQueue();
  const newOrder: ExamQueueItem = {
    ...order,
    id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    status: 'pending',
    createdAt: order.createdAt || new Date().toISOString(),
  };
  all.unshift(newOrder);
  writeExamQueue(all);
  logger.info('新增检查申请', newOrder.id, newOrder.examItem);
  return newOrder;
}

/** 更新检查申请状态 */
export function updateExamStatus(id: string, status: ExamQueueItem['status'], result?: string): void {
  const all = readExamQueue();
  const idx = all.findIndex((item) => item.id === id);
  if (idx < 0) return;
  all[idx].status = status;
  if (result !== undefined) all[idx].result = result;
  if (status === 'completed') {
    all[idx].completedAt = new Date().toISOString();
  }
  writeExamQueue(all);
}

// ==================== 简易订阅机制（页面间实时同步） ====================

type Listener = () => void;
const listeners = new Set<Listener>();

/** 订阅数据变化（用于页面间实时刷新） */
export function subscribePatientStore(listener: Listener): () => void {
  listeners.add(listener);
  const handler = (e: StorageEvent) => {
    if (
      e.key === PATIENT_STORE_KEY ||
      e.key === DISPENSE_QUEUE_KEY ||
      e.key === EXAM_QUEUE_KEY
    ) {
      listener();
    }
  };
  window.addEventListener('storage', handler);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handler);
  };
}

/** 手动触发变化通知（同标签页内） */
export function notifyPatientStoreChanged(): void {
  listeners.forEach((l) => {
    try { l(); } catch { /* ignore */ }
  });
}
