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

/** 预设测试患者（20位，10位住院 + 10位门诊，用于演示和兜底） */
const PRESET_PATIENTS: GlobalPatient[] = [
  // ===== 住院患者 =====
  {
    id: 'preset_ip_001',
    patientNo: 'ZY20261101',
    inpatientNo: 'ZY20261101',
    outpatientNo: '',
    name: '李仁杰',
    gender: '男',
    age: 58,
    phone: '13800001234',
    idCard: '310101196801151234',
    address: '上海市黄浦区南京东路100号',
    department: '普外科',
    ward: '普外一病区',
    bedNo: '12',
    patientType: '住院',
    diagnosis: '胆囊结石伴慢性胆囊炎',
    source: 'preset',
    visitDate: '2026-11-10',
    doctor: '张伟',
  },
  {
    id: 'preset_ip_002',
    patientNo: 'ZY20261102',
    inpatientNo: 'ZY20261102',
    outpatientNo: '',
    name: '王秀兰',
    gender: '女',
    age: 65,
    phone: '13900002345',
    idCard: '310102196003205678',
    address: '上海市徐汇区衡山路200号',
    department: '骨科',
    ward: '骨一病区',
    bedNo: '08',
    patientType: '住院',
    diagnosis: '腰椎间盘突出症',
    source: 'preset',
    visitDate: '2026-11-12',
    doctor: '李明',
  },
  {
    id: 'preset_ip_003',
    patientNo: 'ZY20261103',
    inpatientNo: 'ZY20261103',
    outpatientNo: '',
    name: '张建国',
    gender: '男',
    age: 72,
    phone: '13700003456',
    idCard: '310103195405109012',
    address: '上海市静安区延安中路300号',
    department: '心血管内科',
    ward: '心内一病区',
    bedNo: '15',
    patientType: '住院',
    diagnosis: '冠状动脉粥样硬化性心脏病',
    source: 'preset',
    visitDate: '2026-11-09',
    doctor: '陈志强',
  },
  {
    id: 'preset_ip_004',
    patientNo: 'ZY20261104',
    inpatientNo: 'ZY20261104',
    outpatientNo: '',
    name: '刘美华',
    gender: '女',
    age: 45,
    phone: '13600004567',
    idCard: '310104198108253456',
    address: '上海市长宁区新华路400号',
    department: '妇产科',
    ward: '妇产病区',
    bedNo: '03',
    patientType: '住院',
    diagnosis: '子宫肌瘤',
    source: 'preset',
    visitDate: '2026-11-13',
    doctor: '赵雪梅',
  },
  {
    id: 'preset_ip_005',
    patientNo: 'ZY20261105',
    inpatientNo: 'ZY20261105',
    outpatientNo: '',
    name: '陈海涛',
    gender: '男',
    age: 52,
    phone: '13500005678',
    idCard: '310105197402157890',
    address: '上海市普陀区长寿路500号',
    department: '神经外科',
    ward: '神外病区',
    bedNo: '20',
    patientType: '住院',
    diagnosis: '颅内动脉瘤',
    source: 'preset',
    visitDate: '2026-11-11',
    doctor: '周伟',
  },
  {
    id: 'preset_ip_006',
    patientNo: 'ZY20261106',
    inpatientNo: 'ZY20261106',
    outpatientNo: '',
    name: '赵丽娟',
    gender: '女',
    age: 38,
    phone: '13400006789',
    idCard: '310106198806301234',
    address: '上海市虹口区四川北路600号',
    department: '消化内科',
    ward: '消化病区',
    bedNo: '07',
    patientType: '住院',
    diagnosis: '胃溃疡',
    source: 'preset',
    visitDate: '2026-11-14',
    doctor: '吴涛',
  },
  {
    id: 'preset_ip_007',
    patientNo: 'ZY20261107',
    inpatientNo: 'ZY20261107',
    outpatientNo: '',
    name: '孙明远',
    gender: '男',
    age: 67,
    phone: '13300007890',
    idCard: '310107195911205678',
    address: '上海市杨浦区控江路700号',
    department: '呼吸内科',
    ward: '呼吸病区',
    bedNo: '18',
    patientType: '住院',
    diagnosis: '慢性阻塞性肺疾病',
    source: 'preset',
    visitDate: '2026-11-08',
    doctor: '黄建平',
  },
  {
    id: 'preset_ip_008',
    patientNo: 'ZY20261108',
    inpatientNo: 'ZY20261108',
    outpatientNo: '',
    name: '周雅芳',
    gender: '女',
    age: 70,
    phone: '13200008901',
    idCard: '310108195607149012',
    address: '上海市宝山区友谊路800号',
    department: '内分泌科',
    ward: '内分泌病区',
    bedNo: '05',
    patientType: '住院',
    diagnosis: '2型糖尿病伴并发症',
    source: 'preset',
    visitDate: '2026-11-10',
    doctor: '林静',
  },
  {
    id: 'preset_ip_009',
    patientNo: 'ZY20261109',
    inpatientNo: 'ZY20261109',
    outpatientNo: '',
    name: '吴志强',
    gender: '男',
    age: 48,
    phone: '13100009012',
    idCard: '310109197803253456',
    address: '上海市闵行区莘庄路900号',
    department: '泌尿外科',
    ward: '泌尿病区',
    bedNo: '11',
    patientType: '住院',
    diagnosis: '肾结石',
    source: 'preset',
    visitDate: '2026-11-12',
    doctor: '郑刚',
  },
  {
    id: 'preset_ip_010',
    patientNo: 'ZY20261110',
    inpatientNo: 'ZY20261110',
    outpatientNo: '',
    name: '郑雪梅',
    gender: '女',
    age: 55,
    phone: '13000000123',
    idCard: '310110197109107890',
    address: '上海市嘉定区城中路1000号',
    department: '甲乳外科',
    ward: '甲乳病区',
    bedNo: '09',
    patientType: '住院',
    diagnosis: '乳腺结节',
    source: 'preset',
    visitDate: '2026-11-13',
    doctor: '冯丽',
  },
  // ===== 门诊患者 =====
  {
    id: 'preset_op_001',
    patientNo: 'MZ20261101',
    inpatientNo: '',
    outpatientNo: 'MZ20261101',
    name: '李明辉',
    gender: '男',
    age: 35,
    phone: '13811112222',
    idCard: '310111199104201234',
    address: '上海市浦东新区张杨路100号',
    department: '皮肤科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '湿疹',
    source: 'preset',
    visitDate: '2026-11-14',
    doctor: '徐红',
  },
  {
    id: 'preset_op_002',
    patientNo: 'MZ20261102',
    inpatientNo: '',
    outpatientNo: 'MZ20261102',
    name: '黄晓燕',
    gender: '女',
    age: 28,
    phone: '13822223333',
    idCard: '310112199805155678',
    address: '上海市松江区大学城200号',
    department: '眼科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '干眼症',
    source: 'preset',
    visitDate: '2026-11-14',
    doctor: '钱明',
  },
  {
    id: 'preset_op_003',
    patientNo: 'MZ20261103',
    inpatientNo: '',
    outpatientNo: 'MZ20261103',
    name: '徐大伟',
    gender: '男',
    age: 42,
    phone: '13833334444',
    idCard: '310113198402289012',
    address: '上海市金山区石化路300号',
    department: '耳鼻喉科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '慢性鼻炎',
    source: 'preset',
    visitDate: '2026-11-13',
    doctor: '韩磊',
  },
  {
    id: 'preset_op_004',
    patientNo: 'MZ20261104',
    inpatientNo: '',
    outpatientNo: 'MZ20261104',
    name: '沈小玲',
    gender: '女',
    age: 31,
    phone: '13844445555',
    idCard: '310114199507103456',
    address: '上海市青浦区公园路400号',
    department: '口腔科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '龋齿',
    source: 'preset',
    visitDate: '2026-11-13',
    doctor: '杨帆',
  },
  {
    id: 'preset_op_005',
    patientNo: 'MZ20261105',
    inpatientNo: '',
    outpatientNo: 'MZ20261105',
    name: '何志刚',
    gender: '男',
    age: 50,
    phone: '13855556666',
    idCard: '310115197609057890',
    address: '上海市奉贤区南桥镇500号',
    department: '肛肠科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '痔疮',
    source: 'preset',
    visitDate: '2026-11-12',
    doctor: '卢军',
  },
  {
    id: 'preset_op_006',
    patientNo: 'MZ20261106',
    inpatientNo: '',
    outpatientNo: 'MZ20261106',
    name: '吕文婷',
    gender: '女',
    age: 24,
    phone: '13866667777',
    idCard: '310116200203201234',
    address: '上海市崇明区城桥镇600号',
    department: '妇科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '月经不调',
    source: 'preset',
    visitDate: '2026-11-12',
    doctor: '叶婷',
  },
  {
    id: 'preset_op_007',
    patientNo: 'MZ20261107',
    inpatientNo: '',
    outpatientNo: 'MZ20261107',
    name: '曹明远',
    gender: '男',
    age: 60,
    phone: '13877778888',
    idCard: '310117196612015678',
    address: '上海市浦东新区张江路700号',
    department: '神经内科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '偏头痛',
    source: 'preset',
    visitDate: '2026-11-11',
    doctor: '潘宇',
  },
  {
    id: 'preset_op_008',
    patientNo: 'MZ20261108',
    inpatientNo: '',
    outpatientNo: 'MZ20261108',
    name: '彭丽华',
    gender: '女',
    age: 46,
    phone: '13888889999',
    idCard: '310118198004109012',
    address: '上海市徐汇区漕宝路800号',
    department: '风湿免疫科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '类风湿性关节炎',
    source: 'preset',
    visitDate: '2026-11-11',
    doctor: '蒋琳',
  },
  {
    id: 'preset_op_009',
    patientNo: 'MZ20261109',
    inpatientNo: '',
    outpatientNo: 'MZ20261109',
    name: '范志远',
    gender: '男',
    age: 33,
    phone: '13899990000',
    idCard: '310119199308153456',
    address: '上海市静安区共和新路900号',
    department: '骨科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '膝关节扭伤',
    source: 'preset',
    visitDate: '2026-11-10',
    doctor: '高峰',
  },
  {
    id: 'preset_op_010',
    patientNo: 'MZ20261110',
    inpatientNo: '',
    outpatientNo: 'MZ20261110',
    name: '俞美琪',
    gender: '女',
    age: 29,
    phone: '13800001111',
    idCard: '310120199701207890',
    address: '上海市长宁区古北路1000号',
    department: '皮肤科',
    bedNo: '',
    patientType: '门诊',
    diagnosis: '痤疮',
    source: 'preset',
    visitDate: '2026-11-10',
    doctor: '徐红',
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
      logger.info('从模拟门诊记录迁移患者到全局存储', added);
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
