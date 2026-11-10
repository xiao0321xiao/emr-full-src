import { logger } from '@lark-apaas/client-toolkit/logger';
import type { Patient } from '@client/src/data/patients';

const PATIENT_STORE_KEY = 'global_patients_v1';
const DISPENSE_QUEUE_KEY = 'dispense_queue_v1';
const EXAM_QUEUE_KEY = 'exam_queue_v1';
const CLINIC_RECORDS_KEY = 'clinic_records';
const MIGRATION_FLAG_KEY = 'global_patients_migrated_v1';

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
    return arr;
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

/** 预设测试患者，确保全站可搜到 */
const PRESET_PATIENTS: GlobalPatient[] = [
  {
    id: 'preset_lirenjie',
    patientNo: 'MZ202610242199',
    inpatientNo: 'ZY0978545449',
    outpatientNo: 'MZ202610242199',
    name: '李仁杰',
    gender: '男',
    age: 15,
    phone: '13800138000',
    idCard: '431024201001011234',
    address: '湖南省郴州市嘉禾县天平苑小区',
    department: '精神心理科',
    bedNo: '016',
    patientType: '门诊',
    diagnosis: '双相情感障碍、性别烦躁、神经性呕吐',
    source: 'preset',
    visitDate: '2026-10-24',
    doctor: '乐可',
  },
  {
    id: 'preset_leiqiyuan',
    patientNo: 'MZ20261025018',
    inpatientNo: 'ZY2206104954',
    outpatientNo: 'MZ20261025018',
    name: '雷琪媛',
    gender: '女',
    age: 24,
    phone: '13900139000',
    idCard: '430102199905151234',
    address: '湖南省长沙市雨花区桂花二村',
    department: '妇科',
    bedNo: '006',
    patientType: '门诊',
    diagnosis: '月经不调、多囊卵巢综合征',
    source: 'preset',
    visitDate: '2026-10-25',
    doctor: '乐可',
  },
  {
    id: 'preset_zhangwei',
    patientNo: 'ZY20261020001',
    inpatientNo: 'ZY20261020001',
    outpatientNo: '',
    name: '张伟',
    gender: '男',
    age: 45,
    phone: '13700137000',
    idCard: '430103198001011234',
    address: '湖南省长沙市岳麓区麓山南路',
    department: '内科',
    bedNo: '203',
    patientType: '住院',
    diagnosis: '高血压、2型糖尿病',
    source: 'preset',
    visitDate: '2026-10-20',
    doctor: '李医生',
    admissionDate: '2026-10-20',
  },
  {
    id: 'preset_wangfang',
    patientNo: 'ZY20261022002',
    inpatientNo: 'ZY20261022002',
    outpatientNo: '',
    name: '王芳',
    gender: '女',
    age: 38,
    phone: '13600136000',
    idCard: '430104198705151234',
    address: '湖南省长沙市天心区芙蓉南路',
    department: '外科',
    bedNo: '305',
    patientType: '住院',
    diagnosis: '急性阑尾炎',
    source: 'preset',
    visitDate: '2026-10-22',
    doctor: '王医生',
    admissionDate: '2026-10-22',
  },
  {
    id: 'preset_liuyang',
    patientNo: 'MZ20261026003',
    inpatientNo: '',
    outpatientNo: 'MZ20261026003',
    name: '刘洋',
    gender: '男',
    age: 32,
    phone: '13500135000',
    idCard: '430105199203051234',
    address: '湖南省长沙市开福区湘江北路',
    department: '精神心理科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '焦虑状态',
    source: 'preset',
    visitDate: '2026-10-26',
    doctor: '乐可',
  },
  {
    id: 'preset_chenjing',
    patientNo: 'MZ20261027004',
    inpatientNo: '',
    outpatientNo: 'MZ20261027004',
    name: '陈静',
    gender: '女',
    age: 28,
    phone: '13400134000',
    idCard: '430106199708081234',
    address: '湖南省长沙市雨花区韶山南路',
    department: '妇科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '痛经、月经不调',
    source: 'preset',
    visitDate: '2026-10-27',
    doctor: '乐可',
  },
];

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
      logger.info('从LEKE门诊记录迁移患者到全局存储', added);
    }
    return added;
  } catch (e) {
    logger.error('迁移LEKE患者失败', e);
    return 0;
  }
}

let initialized = false;

/** 初始化全局患者存储：如果空就用预设数据填充 */
function ensureInitialized(): void {
  if (initialized) return;
  const existing = readPatients();
  if (existing.length === 0) {
    writePatients(PRESET_PATIENTS);
    logger.info('全局患者存储已初始化，写入预设患者', PRESET_PATIENTS.length);
  } else {
    // 确保预设患者都在（合并，已有的保留最新数据）
    const byId = new Map<string, GlobalPatient>();
    for (const p of existing) byId.set(p.id, p);
    let added = 0;
    for (const preset of PRESET_PATIENTS) {
      if (!byId.has(preset.id)) {
        byId.set(preset.id, preset);
        added++;
      }
    }
    if (added > 0) {
      writePatients(Array.from(byId.values()));
      logger.info('全局患者存储补齐预设患者', added);
    }
  }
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

/** 按关键词搜索全局患者 */
export function searchGlobalPatients(keyword: string): GlobalPatient[] {
  const kw = keyword.trim().toLowerCase();
  const all = getAllGlobalPatients();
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

/** 添加或更新一个患者到全局存储（按 id 去重） */
export function upsertGlobalPatient(patient: GlobalPatient): void {
  ensureInitialized();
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
  department: string;
  bedNo?: string;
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
