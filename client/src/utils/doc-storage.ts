import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listDocRecords,
  getDocRecord as apiGetDocRecord,
  createDocRecord,
  updateDocRecord as apiUpdateDocRecord,
  deleteDocRecord as apiDeleteDocRecord,
} from '@client/src/api/emr-docs';
import { getAssessmentsByClinicRecordId } from '@client/src/api';
import {
  matchPatient,
  createPatient as apiCreatePatient,
  getPatient,
  getPatientHistory as apiGetPatientHistory,
  generateMrNo as apiGenerateMrNo,
  getProgressNoteDetail as apiGetProgressNoteDetail,
} from '@client/src/api/patient';
import { docTemplates } from '@client/src/data/doc-templates';
import { getAllRecords as getAllClinicRecords } from '@client/src/data/clinic';
import type { ClinicRecord } from '@client/src/data/clinic';
import type {
  DocRecord,
  DocRecordStatus,
  QcDocStatus,
  ClinicAssessmentResult,
  PatientMaster,
  PatientHistoryItem as PatientHistoryItemShared,
  ProgressNoteDetail,
} from '@shared/api.interface';

export type HistoryDocType = 'inpatient' | 'outpatient' | 'leke' | 'past';

export interface PatientHistoryItem {
  id: string;
  name: string;
  type: HistoryDocType;
  typeLabel: string;
  date: string;
  content: string;
  templateId: number;
  rawRecord: DocRecord | ClinicRecord;
}

export interface PatientHistoryGroups {
  inpatient: PatientHistoryItem[];
  outpatient: PatientHistoryItem[];
  leke: PatientHistoryItem[];
  past: PatientHistoryItem[];
}

// 兼容旧导入：从 shared 重新导出 DocRecord 类型
export type { DocRecord, DocRecordStatus };

const STORAGE_PREFIX = 'doc_center_record_';

/**
 * 判断 id 是否为云端 UUID 格式（36 位含连字符的标准 UUID）
 * 本地记录 id 格式为 doc_<docId>_<timestamp>
 */
function isCloudId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/** 从 localStorage 读取全部记录 */
function getAllLocalRecords(): DocRecord[] {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keys.push(key);
      }
    }
    return keys
      .map((k) => {
        try {
          return JSON.parse(localStorage.getItem(k) || 'null') as DocRecord | null;
        } catch {
          return null;
        }
      })
      .filter((r): r is DocRecord => r !== null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

/** 写入单条记录到 localStorage */
function saveLocal(record: DocRecord): void {
  const now = new Date().toISOString();
  const toSave = {
    ...record,
    updatedAt: now,
    formData: { ...record.formData },
  };
  if (!toSave.createdAt) toSave.createdAt = now;
  const key = STORAGE_PREFIX + record.id;
  try {
    const serialized = JSON.stringify(toSave);
    localStorage.setItem(key, serialized);
    return;
  } catch (firstErr) {
    logger.warn(`首次保存到 localStorage 失败，尝试降级格式 id=${record.id}`, firstErr);
  }
  // 降级：将数组字段转为字符串以减少体积后重试
  try {
    const safeFormData: Record<string, string> = {};
    for (const [k, v] of Object.entries(record.formData)) {
      safeFormData[k] = Array.isArray(v) ? v.join(',') : v;
    }
    const fallback = { ...toSave, formData: safeFormData };
    localStorage.setItem(key, JSON.stringify(fallback));
  } catch (secondErr) {
    logger.error(`保存到 localStorage 完全失败 id=${record.id}`, secondErr);
    throw new Error('本地存储写入失败，可能是存储空间已满或浏览器禁用了 localStorage');
  }
}

/** 从 localStorage 删除单条记录 */
function deleteLocal(id: string): void {
  localStorage.removeItem(STORAGE_PREFIX + id);
}

/** 从 localStorage 读取单条记录 */
function getLocalRecord(id: string): DocRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DocRecord;
    if (parsed.formData) {
      const normalized: Record<string, string | string[]> = {};
      for (const [k, v] of Object.entries(parsed.formData)) {
        if (typeof v === 'string' && k.toLowerCase().includes('doctor')) {
          normalized[k] = v.includes(',') ? v.split(',').filter(Boolean) : v;
        } else {
          normalized[k] = v;
        }
      }
      parsed.formData = normalized;
    }
    return parsed;
  } catch {
    return null;
  }
}

/* ---------------- 对外 API ---------------- */

/**
 * 获取文书历史记录（云端优先，失败降级到 localStorage）
 */
export async function getDocHistory(
  docId: number,
  patientId?: string
): Promise<DocRecord[]> {
  // 先执行旧格式数据迁移（幂等，只跑一次）
  try {
    migrateLegacyDocData();
  } catch {
    // 迁移失败不阻断主流程
  }
  // 先尝试云端
  try {
    const res = await listDocRecords({ patientId, docId });
    const items = res.items || [];
    // 同步写入 localStorage 做缓存
    items.forEach((item) => saveLocal(item));
    logger.debug(`云端获取文书列表成功，共 ${items.length} 条`);
    return items;
  } catch (error) {
    logger.warn('云端获取文书列表失败，降级到本地存储', error);
    // 降级：从 localStorage 读取并过滤
    return getAllLocalRecords().filter(
      (r) => r.docId === String(docId) && (!patientId || r.patientId === patientId)
    );
  }
}

/**
 * 获取单条文书记录（云端优先，失败降级到 localStorage）
 */
export async function getDocRecord(id: string): Promise<DocRecord | null> {
  // 先尝试云端（仅 UUID 格式的 id 才请求云端）
  if (isCloudId(id)) {
    try {
      const record = await apiGetDocRecord(id);
      // 同步写入 localStorage 缓存
      saveLocal(record);
      return record;
    } catch (error) {
      logger.warn(`云端获取文书记录失败 id=${id}，降级到本地存储`, error);
    }
  }
  // 降级或本地 id 直接读 localStorage
  // 读单条前也确保迁移已执行（可能用户直接点了详情链接）
  try {
    migrateLegacyDocData();
  } catch {
    // ignore
  }
  return getLocalRecord(id);
}

/**
 * 获取文书历史记录数量（云端优先）
 */
export async function getDocHistoryCount(docId: number): Promise<number> {
  const records = await getDocHistory(docId);
  return records.length;
}

/**
 * 【本地优先】保存文书记录
 * - 主路径：先写入 localStorage，立即回读校验，校验通过才算保存成功
 * - 云端同步：异步次要动作，不阻塞保存结果，失败不影响本地保存状态
 * - 云端数据不得覆盖本地数据：读记录时优先读本地，云端数据只在本地没有时才用
 */
export async function saveDocRecord(record: DocRecord): Promise<DocRecord> {
  // 【空值保护】禁止用空 formData 覆盖已有非草稿记录
  // 场景：页面初始化数据未加载完成时，若因某种原因触发了保存（如组件异常、逻辑漏洞），
  // 空 formData 会覆盖原有数据。此处兜底拦截。
  // 注意：新建草稿（非云端 id 且 status=draft）允许空 formData，因为用户可能刚开始编辑
  if (isCloudId(record.id) || record.status !== 'draft') {
    if (!formDataHasContent(record.formData as Record<string, string | string[]> | undefined)) {
      logger.warn(`保存被拦截：formData 为空，拒绝覆盖 id=${record.id}`);
      throw new Error('保存失败：表单数据为空，请刷新页面后重试');
    }
  }

  const now = new Date().toISOString();
  const toSave: DocRecord = {
    ...record,
    updatedAt: now,
    formData: { ...record.formData },
  };
  if (!toSave.createdAt) toSave.createdAt = now;

  // ========== 主路径：写入 localStorage ==========
  saveLocal(toSave);

  // ========== 回读校验 ==========
  try {
    const verify = getLocalRecord(toSave.id);
    if (!verify || verify.updatedAt !== toSave.updatedAt) {
      throw new Error('本地保存回读校验失败：读取到的 updatedAt 与写入不一致');
    }
  } catch (verifyErr) {
    logger.error(`本地保存回读校验失败 id=${toSave.id}`, verifyErr);
    throw new Error('保存失败：本地存储写入后校验不通过');
  }

  // ========== 次要：异步同步到云端（不阻塞、不抛错、不覆盖本地） ==========
  if (typeof navigator !== 'undefined' && navigator.onLine) {
    syncToCloud(toSave).catch((cloudErr: unknown) => {
      logger.warn(`云端同步失败（不影响本地保存）id=${toSave.id}`, cloudErr);
    });
  }

  return toSave;
}

/**
 * 异步同步到云端（不阻塞保存结果，失败不影响本地数据）
 * - 云端 UUID 记录：PATCH 更新
 * - 本地格式记录：POST 创建，成功后更新本地 id
 */
async function syncToCloud(record: DocRecord): Promise<void> {
  if (isCloudId(record.id)) {
    // 已有云端记录：更新
    const updateBody: Parameters<typeof apiUpdateDocRecord>[1] = {
      docName: record.docName,
      patientId: record.patientId,
      patientName: record.patientName,
      formData: record.formData,
      doctorName: record.doctorName,
      doctorSigned: record.doctorSigned,
      status: record.status as DocRecordStatus,
    };
    if (record.patientKey) updateBody.patientKey = record.patientKey;
    if (record.mrNo) updateBody.mrNo = record.mrNo;
    if (record.qcStatus !== undefined) updateBody.qcStatus = record.qcStatus as QcDocStatus;
    if (record.qcComment !== undefined) updateBody.qcComment = record.qcComment;
    if (record.qcReviewer !== undefined) updateBody.qcReviewer = record.qcReviewer;
    if (record.qcReviewedAt !== undefined) updateBody.qcReviewedAt = record.qcReviewedAt;
    await apiUpdateDocRecord(record.id, updateBody);
    logger.debug(`云端同步（更新）成功 id=${record.id}`);
  } else {
    // 本地记录：创建云端记录，成功后更新本地 id
    const oldId = record.id;
    const createBody: Parameters<typeof createDocRecord>[0] = {
      docId: record.docId,
      docName: record.docName,
      patientId: record.patientId,
      patientName: record.patientName,
      formData: record.formData,
      doctorName: record.doctorName,
      doctorSigned: record.doctorSigned,
      status: record.status as DocRecordStatus,
    };
    if (record.patientKey) createBody.patientKey = record.patientKey;
    if (record.mrNo) createBody.mrNo = record.mrNo;
    if (record.qcStatus !== undefined) createBody.qcStatus = record.qcStatus as QcDocStatus;
    const res = await createDocRecord(createBody);
    logger.debug(`云端同步（创建）成功 oldId=${oldId} newId=${res.id}`);

    // 用新 id 更新本地记录（迁移数据）
    // 顺序：saveLocal(newId) → deleteLocal(oldId)，防止中间异常导致两头空
    const migrated: DocRecord = { ...record, id: res.id };
    try {
      saveLocal(migrated);
      // 回读校验新 id
      const verify = getLocalRecord(res.id);
      if (!verify || verify.id !== res.id) {
        throw new Error('云端同步后本地 id 迁移回读校验失败');
      }
      deleteLocal(oldId);
    } catch (localErr) {
      // 迁移失败时，旧记录不删，至少保留一份
      logger.warn(
        `云端同步成功但本地 id 迁移失败，保留旧记录 oldId=${oldId} newId=${res.id}`,
        localErr
      );
    }
  }
}

/**
 * 删除文书记录（云端 + localStorage 双删）
 * - 云端删除失败时不阻断本地删除
 */
export async function deleteDocRecord(id: string): Promise<void> {
  // 云端删除（仅 UUID 格式）
  if (isCloudId(id)) {
    try {
      await apiDeleteDocRecord(id);
    } catch (error) {
      logger.warn(`云端删除文书失败 id=${id}`, error);
    }
  }
  // 本地始终删除
  deleteLocal(id);
}

const INPATIENT_CATS = new Set([
  '住院病案', '专科记录', '护理文书', '手术麻醉', '检验检查报告',
  '精神专科', '医技报告', '妇产科', '产科', '病理', '医技专项',
]);
const OUTPATIENT_CATS = new Set(['门急诊病历']);

// 按模板进一步细分住院文书标签
function refineInpatientSubLabel(tplCat: string, docName: string): string {
  const name = docName || '';
  // 同意书：cat 为「知情同意书」或名称含「知情同意」「同意书」
  if (tplCat === '知情同意书' || /同意书|知情同意/.test(name)) {
    return '同意书';
  }
  // 申请单：名称含「申请单」或「申请」类
  if (/申请单/.test(name)) {
    return '申请单';
  }
  // 护理文书
  if (tplCat === '护理文书') return '护理文书';
  // 手术麻醉
  if (tplCat === '手术麻醉') return '手术麻醉';
  // 检验/检查报告
  if (tplCat === '检验检查报告' || tplCat === '医技报告' || tplCat === '医技专项') {
    if (/报告/.test(name)) return '检查报告';
    if (/申请/.test(name)) return '申请单';
    return '检查报告';
  }
  // 精神专科
  if (tplCat === '精神专科') {
    if (/评估|量表/.test(name)) return '精神评估';
    return '精神专科';
  }
  // 专科记录 → 按名称细分
  if (tplCat === '专科记录') {
    if (/会诊/.test(name)) return '会诊记录';
    if (/病程/.test(name)) return '病程记录';
    return '专科记录';
  }
  // 住院病案 → 按名称细分
  if (tplCat === '住院病案') {
    if (/入院记录|入院志/.test(name)) return '入院记录';
    if (/出院记录|出院小结|出院志/.test(name)) return '出院记录';
    if (/病程/.test(name)) return '病程记录';
    if (/手术记录/.test(name)) return '手术记录';
    if (/死亡记录/.test(name)) return '死亡记录';
    return '住院病案';
  }
  return '住院';
}

function classifyDocType(docId: number, docName?: string): { type: HistoryDocType; typeLabel: string } {
  const tpl = docTemplates.find((t) => t.id === docId);
  if (!tpl) return { type: 'inpatient', typeLabel: '住院' };
  if (OUTPATIENT_CATS.has(tpl.cat)) {
    const name = docName || tpl.name || '';
    if (/急诊/.test(name)) return { type: 'outpatient', typeLabel: '急诊病历' };
    if (/复诊/.test(name)) return { type: 'outpatient', typeLabel: '门诊复诊' };
    if (/初诊/.test(name)) return { type: 'outpatient', typeLabel: '门诊初诊' };
    if (/转诊|转科/.test(name)) return { type: 'outpatient', typeLabel: '转诊单' };
    if (/证明|证明书/.test(name)) return { type: 'outpatient', typeLabel: '诊断证明' };
    if (/抢救/.test(name)) return { type: 'outpatient', typeLabel: '急诊抢救' };
    if (/留观/.test(name)) return { type: 'outpatient', typeLabel: '急诊留观' };
    return { type: 'outpatient', typeLabel: '门诊病历' };
  }
  if (INPATIENT_CATS.has(tpl.cat) || tpl.cat === '知情同意书') {
    const label = refineInpatientSubLabel(tpl.cat, docName || tpl.name);
    return { type: 'inpatient', typeLabel: label };
  }
  return { type: 'inpatient', typeLabel: '住院' };
}

function formDataToPlainText(
  formData: Record<string, string | string[]>,
): string {
  const parts: string[] = [];
  for (const [, value] of Object.entries(formData)) {
    if (!value) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) parts.push(trimmed);
    } else if (Array.isArray(value)) {
      const joined = value.filter(Boolean).join('、');
      if (joined) parts.push(joined);
    }
  }
  return parts.join('\n');
}

/**
 * 判断 formData 是否有实质内容（至少一个非空字段）
 * 排除 patientName / gender / age 这类仅身份信息的字段不算「内容」？
 * 按需求：formData 里至少有一个非空字段即视为有内容。
 */
function formDataHasContent(formData: Record<string, string | string[]> | undefined): boolean {
  if (!formData) return false;
  for (const [, value] of Object.entries(formData)) {
    if (!value) continue;
    if (typeof value === 'string' && value.trim()) return true;
    if (Array.isArray(value) && value.some((v) => v && String(v).trim())) return true;
  }
  return false;
}

/** 将 ClinicRecord 转为纯文本摘要（主诉+现病史+既往史+诊断，每段一行） */
function clinicRecordToPlainText(record: ClinicRecord): string {
  const parts: string[] = [];
  if (record.chiefComplaint?.trim()) {
    parts.push(`主诉：${record.chiefComplaint.trim()}`);
  }
  if (record.presentIllness?.trim()) {
    parts.push(`现病史：${record.presentIllness.trim()}`);
  }
  if (record.pastHistory?.trim()) {
    parts.push(`既往史：${record.pastHistory.trim()}`);
  }
  if (record.diagnoses && record.diagnoses.length > 0) {
    const dxNames = record.diagnoses
      .map((d) => d.displayName || d.customName || d.diseaseKey)
      .filter(Boolean);
    if (dxNames.length > 0) {
      parts.push(`诊断：${dxNames.join('、')}`);
    }
  }
  return parts.join('\n');
}

/** 判断 ClinicRecord 是否有实质内容（主诉/现病史/诊断任一非空） */
function clinicRecordHasContent(record: ClinicRecord): boolean {
  if (record.chiefComplaint?.trim()) return true;
  if (record.presentIllness?.trim()) return true;
  if (record.diagnoses && record.diagnoses.length > 0) return true;
  if (record.auxiliaryExam?.trim()) return true;
  if (record.pastHistory?.trim()) return true;
  if (record.prescriptions && record.prescriptions.length > 0) return true;
  return false;
}

/** 将 ClinicRecord 转为 PatientHistoryItem（LEKE 门诊来源） */
function clinicRecordToHistoryItem(record: ClinicRecord): PatientHistoryItem {
  const name = `${record.department}门诊 - ${record.chiefComplaint || '初诊'}`;
  let dateStr = record.visitDate || '';
  // 格式化为 YYYY-MM-DD
  if (dateStr) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateStr = `${y}-${m}-${day}`;
    }
  }
  const isEmergency = record.department === '急诊科' || record.department === '急诊';
  return {
    id: `leke_${record.id}`,
    name,
    type: 'leke',
    typeLabel: isEmergency ? '模拟急诊' : '模拟门诊',
    date: dateStr,
    content: clinicRecordToPlainText(record),
    templateId: 0,
    rawRecord: record,
  };
}

/* ---------- 住院证 ---------- */

const ADMISSION_CERT_STORAGE_KEY = 'his_admission_certificates';

interface AdmissionCertificate {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  diagnosis: string;
  targetDepartment: string;
  targetWard?: string;
  admissionDate: string;
  doctorName: string;
  createdAt: string;
  status: 'pending' | 'admitted' | 'cancelled';
  admissionReason?: string;
  doctorSuggestion?: string;
}

function getAllAdmissionCerts(): AdmissionCertificate[] {
  try {
    const raw = localStorage.getItem(ADMISSION_CERT_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as AdmissionCertificate[];
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch {
    return [];
  }
}

function admissionCertHasContent(cert: AdmissionCertificate): boolean {
  if (cert.diagnosis?.trim()) return true;
  if (cert.targetDepartment?.trim()) return true;
  if (cert.admissionReason?.trim()) return true;
  if (cert.doctorSuggestion?.trim()) return true;
  return false;
}

function admissionCertToHistoryItem(cert: AdmissionCertificate): PatientHistoryItem {
  const name = `${cert.targetDepartment || ''}住院证 - ${cert.diagnosis || '待入院'}`.trim();
  let dateStr = cert.admissionDate || cert.createdAt || '';
  if (dateStr) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateStr = `${y}-${m}-${day}`;
    }
  }
  const parts: string[] = [];
  if (cert.diagnosis) parts.push(`初步诊断：${cert.diagnosis}`);
  if (cert.targetDepartment) parts.push(`拟收科室：${cert.targetDepartment}`);
  if (cert.targetWard) parts.push(`预约病区：${cert.targetWard}`);
  if (cert.admissionReason) parts.push(`住院原因：${cert.admissionReason}`);
  if (cert.doctorSuggestion) parts.push(`医师建议：${cert.doctorSuggestion}`);
  if (cert.doctorName) parts.push(`开证医生：${cert.doctorName}`);
  return {
    id: `cert_${cert.id}`,
    name: name || '住院证',
    type: 'inpatient',
    typeLabel: '住院证',
    date: dateStr,
    content: parts.join('\n'),
    templateId: 0,
    rawRecord: cert as unknown as DocRecord | ClinicRecord,
  };
}

/* ---------- 量表报告 ---------- */

/**
 * 尝试为匹配到的门诊记录拉取关联的量表测评报告（API，失败静默降级）
 * 返回 flat 数组，每项是一条测评记录
 */
async function loadAssessmentsForClinicRecords(
  records: ClinicRecord[],
): Promise<ClinicAssessmentResult[]> {
  if (!records || records.length === 0) return [];
  const all: ClinicAssessmentResult[] = [];
  // 并发控制：最多 5 个请求同时发
  const concurrency = 5;
  for (let i = 0; i < records.length; i += concurrency) {
    const batch = records.slice(i, i + concurrency);
    const results = await Promise.allSettled(
      batch.map((r) => getAssessmentsByClinicRecordId(r.id)),
    );
    for (const result of results) {
      if (result.status === 'fulfilled' && Array.isArray(result.value)) {
        all.push(...result.value);
      }
    }
  }
  return all;
}

function assessmentToHistoryItem(assess: ClinicAssessmentResult): PatientHistoryItem {
  const name = `${assess.scaleName} - ${assess.resultDiagnosis || assess.resultLevel || ''}`.trim();
  let dateStr = assess.createdAt || '';
  if (dateStr) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateStr = `${y}-${m}-${day}`;
    }
  }
  const parts: string[] = [];
  parts.push(`总分：${assess.totalScore}`);
  parts.push(`结果：${assess.resultDiagnosis || assess.resultLevel || ''}`);
  if (assess.resultSuggestion) parts.push(`建议：${assess.resultSuggestion}`);
  return {
    id: `assess_${assess.id}`,
    name,
    type: 'outpatient',
    typeLabel: '量表报告',
    date: dateStr,
    content: parts.join('\n'),
    templateId: 0,
    rawRecord: assess as unknown as DocRecord | ClinicRecord,
  };
}

/**
 * 从日期字符串中提取 YYYY-MM-DD 部分用于比较
 */
function extractDatePart(dtStr: string): string {
  if (!dtStr) return '';
  const m = dtStr.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(dtStr);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${mo}-${day}`;
  }
  return '';
}

/**
 * 从 DocRecord 的 formData 中提取可用于患者身份匹配的 ID 类字段
 * 优先级：patientId（记录本身） > 住院号 > 门诊号 > 身份证号 > 手机号
 */
function extractPatientIdentifiers(record: DocRecord): {
  patientId: string;
  inpatientNo: string;
  outpatientNo: string;
  idCard: string;
  phone: string;
  patientName: string;
  gender: string;
  age: string;
} {
  const fd = record.formData || {};
  return {
    patientId: record.patientId || '',
    inpatientNo: String(fd.inpatientNo || fd.patientNo || '').trim(),
    outpatientNo: String(fd.outpatientNo || fd.visitNo || fd.clinicNo || '').trim(),
    idCard: String(fd.idCard || fd.idcard || fd.id_card || '').trim(),
    phone: String(fd.phone || fd.mobile || fd.tel || '').trim(),
    patientName: record.patientName || String(fd.patientName || '').trim(),
    gender: String(fd.gender || '').trim(),
    age: String(fd.age || '').trim(),
  };
}

/**
 * 判断两个患者身份是否匹配
 * 规则：
 * 1. 优先用 patientId / 住院号 / 门诊号 / 身份证号 精确匹配
 * 2. 上述 ID 类字段都没有时，用姓名 + 性别 + 年龄 组合兜底匹配
 * 3. 只有姓名不足以匹配（防止同名串）
 */
function isSamePatient(
  a: {
    patientId?: string;
    inpatientNo?: string;
    outpatientNo?: string;
    idCard?: string;
    phone?: string;
    patientName?: string;
    gender?: string;
    age?: string;
  },
  b: {
    patientId?: string;
    inpatientNo?: string;
    outpatientNo?: string;
    idCard?: string;
    phone?: string;
    patientName?: string;
    gender?: string;
    age?: string;
  },
): boolean {
  const norm = (v: string | undefined): string => (v || '').trim();
  const aId = norm(a.patientId);
  const bId = norm(b.patientId);
  const aIn = norm(a.inpatientNo);
  const bIn = norm(b.inpatientNo);
  const aOut = norm(a.outpatientNo);
  const bOut = norm(b.outpatientNo);
  const aIdCard = norm(a.idCard);
  const bIdCard = norm(b.idCard);

  // ID 类精确匹配（任一匹配即确认是同一人）
  if (aId && bId && aId === bId) return true;
  if (aIn && bIn && aIn === bIn) return true;
  if (aOut && bOut && aOut === bOut) return true;
  if (aIdCard && bIdCard && aIdCard === bIdCard) return true;

  // 检查双方是否都有 ID 类字段但不匹配 → 明确不是同一人
  const aHasId = aId || aIn || aOut || aIdCard;
  const bHasId = bId || bIn || bOut || bIdCard;
  if (aHasId && bHasId) return false;

  // 兜底：姓名 + 性别 + 年龄 三者都匹配才算同一人（降低同名误匹配概率）
  const aName = norm(a.patientName);
  const bName = norm(b.patientName);
  const aGender = norm(a.gender);
  const bGender = norm(b.gender);
  const aAge = norm(a.age);
  const bAge = norm(b.age);

  if (!aName || !bName || aName !== bName) return false;
  if (aGender && bGender && aGender !== bGender) return false;
  // 年龄：只要双方都提供且不一致 → 不匹配；任一方缺失就放宽
  if (aAge && bAge && aAge !== bAge) return false;
  // 至少性别或年龄其中之一有匹配，避免纯姓名匹配
  if (!(aGender && bGender) && !(aAge && bAge)) return false;

  return true;
}

/**
 * 获取该患者的全部历史文书（住院 + 门诊 + LEKE门诊 + 既往住院）
 * 收录范围：
 *   - 富文本/表单文书（住院病案、专科记录、护理、手术、同意书、申请单、检查报告等）
 *   - 门急诊病历（门诊/急诊）
 *   - LEKE 模拟门诊病历
 *   - 住院证
 *   - 量表测评报告（与门诊病历关联，API 获取）
 * 按四组返回，每组独立数组；空组返回空数组，由上层展示「暂无记录」
 * 仅收录「已保存且有内容」的文书（空模板不出现）
 * 匹配优先级：patientId / 住院号 / 门诊号 > 姓名+性别+年龄兜底
 */
export async function getAllPatientHistory(
  patientId: string,
  currentRecordId?: string,
  currentAdmissionDate?: string,
  patientName?: string,
  patientGender?: string,
  patientAge?: string,
): Promise<PatientHistoryGroups> {
  // 先执行旧格式数据迁移（幂等，只跑一次）
  try {
    migrateLegacyDocData();
  } catch {
    // 迁移失败不阻断主流程
  }
  // 目标患者身份（用于匹配）
  const target = {
    patientId,
    patientName: patientName || '',
    gender: patientGender || '',
    age: patientAge || '',
    inpatientNo: '',
    outpatientNo: '',
    idCard: '',
    phone: '',
  };

  let records: DocRecord[] = [];

  // 1. 先尝试云端：不传 docId 拿该患者全部住院/门诊文书
  try {
    const res = await listDocRecords({ patientId });
    const items = res.items || [];
    items.forEach((item) => saveLocal(item));
    records = items;
    logger.debug(`云端获取患者全部文书成功，共 ${items.length} 条`);
  } catch (error) {
    logger.warn('云端获取患者全部文书失败，降级到本地存储', error);
    // 降级：从 localStorage 读取该患者所有本地记录（patientId 精确匹配）
    records = getAllLocalRecords().filter(
      (r) => r.patientId === patientId,
    );
    // 如果 patientId 匹配不到，尝试身份兜底匹配（兼容旧数据 patientId 为空的情况）
    if (records.length === 0 && patientName) {
      records = getAllLocalRecords().filter((r) =>
        isSamePatient(extractPatientIdentifiers(r), target)
      );
    }
  }

  const currentAdmDate = extractDatePart(currentAdmissionDate || '');

  // 2. 转换 DocRecord → PatientHistoryItem，并区分 inpatient / outpatient / past
  const inpatientItems: PatientHistoryItem[] = [];
  const outpatientItems: PatientHistoryItem[] = [];
  const pastItems: PatientHistoryItem[] = [];

  for (const r of records) {
    if (!r || !r.id) continue;
    if (r.id === currentRecordId) continue; // 排除当前正在编辑的记录

    // 过滤空内容：formData 全部为空的跳过
    if (!formDataHasContent(r.formData)) continue;

    const docIdNum = Number(r.docId) || 0;
    const { type: baseType, typeLabel: baseLabel } = classifyDocType(docIdNum, r.docName);
    const dateStr = r.updatedAt || r.createdAt || '';
    let displayDate = dateStr;
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        displayDate = `${y}-${m}-${day} ${h}:${min}`;
      }
    } catch {
      // keep original
    }

    const item: PatientHistoryItem = {
      id: r.id,
      name: r.docName || `文书 ${docIdNum}`,
      type: baseType,
      typeLabel: baseLabel,
      date: displayDate,
      content: formDataToPlainText(r.formData || {}),
      templateId: docIdNum,
      rawRecord: r,
    };

    if (baseType === 'outpatient') {
      outpatientItems.push(item);
    } else if (baseType === 'inpatient') {
      // 判断是否为"既往住院"：入院日期早于当前
      const admDate = extractDatePart(
        (r.formData?.admissionDate as string) || '',
      );
      const isPast = currentAdmDate && admDate && admDate < currentAdmDate;
      if (isPast) {
        pastItems.push({ ...item, type: 'past', typeLabel: `既往-${baseLabel}` });
      } else {
        inpatientItems.push(item);
      }
    }
  }

  // 3. 门诊/急诊病历（LEKE clinic 存储）：普通门诊与急诊分 typeLabel，
  //    全部归到 leke 组（保持原有四组结构，LEKE 作为门诊来源）
  let lekeItems: PatientHistoryItem[] = [];
  let matchedClinicRecords: ClinicRecord[] = [];
  try {
    const allClinic = getAllClinicRecords();
    matchedClinicRecords = allClinic.filter((r) => {
      if (!r) return false;
      const clinicIdent = {
        patientId: r.patientId || '',
        patientName: r.patientName || '',
        gender: r.gender || '',
        age: r.age || '',
        inpatientNo: '',
        outpatientNo: r.recordNo || '',
        idCard: '',
        phone: r.phone || '',
      };
      return isSamePatient(clinicIdent, target);
    });
    lekeItems = matchedClinicRecords
      .filter((r) => clinicRecordHasContent(r))
      .map((r) => clinicRecordToHistoryItem(r));
  } catch (error) {
    logger.warn('获取 LEKE 门诊病历失败', error);
  }

  // 4. 住院证：从 localStorage 读取并匹配患者
  try {
    const allCerts = getAllAdmissionCerts();
    const matchedCerts = allCerts.filter((cert) => {
      if (!cert || !cert.id) return false;
      if (!admissionCertHasContent(cert)) return false;
      const certIdent = {
        patientId: cert.patientId || '',
        patientName: cert.patientName || '',
        gender: cert.gender || '',
        age: String(cert.age || ''),
        inpatientNo: '',
        outpatientNo: '',
        idCard: '',
        phone: '',
      };
      return isSamePatient(certIdent, target);
    });
    for (const cert of matchedCerts) {
      const item = admissionCertToHistoryItem(cert);
      // 住院证归入住院组
      const admDate = extractDatePart(cert.admissionDate || cert.createdAt || '');
      const isPast = currentAdmDate && admDate && admDate < currentAdmDate;
      if (isPast) {
        pastItems.push({ ...item, type: 'past', typeLabel: '既往-住院证' });
      } else {
        inpatientItems.push(item);
      }
    }
  } catch (error) {
    logger.warn('获取住院证列表失败', error);
  }

  // 5. 量表报告：基于匹配到的门诊病历，尝试拉取关联测评（API 失败静默降级）
  try {
    const assessments = await loadAssessmentsForClinicRecords(matchedClinicRecords);
    const seen = new Set<string>();
    for (const assess of assessments) {
      if (!assess || !assess.id) continue;
      if (seen.has(assess.id)) continue;
      seen.add(assess.id);
      outpatientItems.push(assessmentToHistoryItem(assess));
    }
  } catch (error) {
    logger.debug('加载门诊关联量表报告失败（可能无后端）', error);
  }

  // 6. 各组按时间倒序
  const sortDesc = (a: PatientHistoryItem, b: PatientHistoryItem): number =>
    b.date.localeCompare(a.date);
  inpatientItems.sort(sortDesc);
  outpatientItems.sort(sortDesc);
  lekeItems.sort(sortDesc);
  pastItems.sort(sortDesc);

  return {
    inpatient: inpatientItems,
    outpatient: outpatientItems,
    leke: lekeItems,
    past: pastItems,
  };
}

/**
 * 创建新的文书记录（本地草稿，未立即同步云端）
 * 首次保存时 saveDocRecord 会自动创建云端记录
 */
export function createNewRecord(docId: number, docName: string): DocRecord {
  const id = `doc_${docId}_${Date.now()}`;
  const now = new Date().toISOString();
  return {
    id,
    docId: String(docId),
    docName,
    patientId: '',
    patientName: '',
    patientKey: '',
    mrNo: '',
    formData: {},
    doctorName: '乐可',
    doctorSigned: false,
    status: 'draft',
    qcStatus: 'pending',
    createdAt: now,
    updatedAt: now,
  };
}

/* ==================== 患者主索引（patientKey 模式）==================== */

/**
 * 匹配或创建患者主索引记录
 * - 有 patientKey 时直接 getPatient 返回
 * - 没有时先调 matchPatient；匹配成功→返回；匹配失败→createPatient 新建后返回
 * - 全部失败时降级：从 patient-store 按姓名+电话匹配本地患者，或新建本地患者
 */
export async function matchOrCreatePatient(info: {
  name: string;
  gender?: string;
  age?: string;
  phone?: string;
  idCard?: string;
  outpatientNo?: string;
  inpatientNo?: string;
  patientKey?: string;
}): Promise<PatientMaster> {
  const { patientKey, name, gender, age, phone, idCard, outpatientNo, inpatientNo } = info;

  // 1. 已有 patientKey，直接查询
  if (patientKey) {
    try {
      return await getPatient(patientKey);
    } catch (err) {
      logger.warn(`getPatient 失败 key=${patientKey}，降级走匹配流程`, err);
    }
  }

  // 2. 尝试匹配
  try {
    const matchRes = await matchPatient({
      name,
      gender,
      age,
      phone,
      idCard,
      outpatientNo,
      inpatientNo,
    });
    if (matchRes.matched && matchRes.patient) {
      logger.debug(`患者匹配成功 name=${name} reason=${matchRes.matchReason}`);
      return matchRes.patient;
    }
  } catch (err) {
    logger.warn(`matchPatient 失败 name=${name}`, err);
  }

  // 3. 匹配失败，创建新患者
  try {
    const created = await apiCreatePatient({
      name,
      gender,
      age,
      phone,
      idCard,
      outpatientNo,
      inpatientNo,
    });
    logger.debug(`患者创建成功 name=${name} key=${created.patientKey}`);
    return created;
  } catch (err) {
    logger.warn(`createPatient 失败 name=${name}，降级到本地患者`, err);
  }

  // 4. 降级：从本地 patient-store 匹配或新建
  //    动态 import 避免在顶部引入 patient-store 形成循环依赖风险
  const { findExistingPatient, upsertGlobalPatient } = await import('./patient-store');
  const existing = findExistingPatient(name, phone, idCard);
  if (existing) {
    logger.debug(`降级匹配到本地患者 name=${name} id=${existing.id}`);
    return {
      id: existing.id,
      patientKey: existing.id,
      name: existing.name,
      gender: existing.gender,
      age: String(existing.age || ''),
      phone: existing.phone,
      idCard: existing.idCard,
      outpatientNos: existing.outpatientNo ? [existing.outpatientNo] : [],
      inpatientNos: existing.inpatientNo ? [existing.inpatientNo] : [],
      createdAt: existing.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // 新建本地患者
  const localId = `local_${name}_${phone || Date.now()}`.replace(/\s+/g, '_');
  upsertGlobalPatient({
    id: localId,
    patientNo: outpatientNo || inpatientNo || '',
    outpatientNo: outpatientNo || '',
    inpatientNo: inpatientNo || '',
    name,
    gender: gender || '男',
    age: age || 0,
    phone: phone || '',
    idCard: idCard || '',
    address: '',
    department: '',
    bedNo: '',
    patientType: inpatientNo ? '住院' : '门诊',
    diagnosis: '',
    source: 'manual',
  });
  logger.debug(`降级新建本地患者 name=${name} id=${localId}`);
  return {
    id: localId,
    patientKey: localId,
    name,
    gender,
    age,
    phone,
    idCard,
    outpatientNos: outpatientNo ? [outpatientNo] : [],
    inpatientNos: inpatientNo ? [inpatientNo] : [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * 按 patientKey 获取患者历史文书（后端聚合）
 * 失败时降级到本地 getAllPatientHistory（patientKey 当 patientId 传）
 * 返回扁平数组，类型为 shared 中的 PatientHistoryItem
 */
export async function getPatientHistoryByKey(
  patientKey: string,
  excludeRecordId?: string,
): Promise<PatientHistoryItemShared[]> {
  if (!patientKey) return [];

  try {
    const res = await apiGetPatientHistory(patientKey);
    const items = (res.items || []).filter(
      (item) => !excludeRecordId || item.id !== excludeRecordId,
    );
    logger.debug(`后端聚合历史文书 patientKey=${patientKey} 共 ${items.length} 条`);
    return items;
  } catch (err) {
    logger.warn(`getPatientHistory 失败 key=${patientKey}，降级本地`, err);
  }

  // 降级：把 patientKey 当 patientId 调旧的 getAllPatientHistory，再拍平成数组
  try {
    const groups = await getAllPatientHistory(patientKey, excludeRecordId);
    const flat: PatientHistoryItemShared[] = [];
    const types: Array<keyof typeof groups> = ['inpatient', 'outpatient', 'leke', 'past'];
    for (const t of types) {
      for (const item of groups[t]) {
        flat.push({
          id: item.id,
          docId: String(item.templateId || 0),
          docName: item.name,
          docCategory: item.typeLabel,
          mrNo: '',
          patientName: '',
          doctorName: '',
          status: 'saved',
          pageCount: 1,
          createdAt: item.date,
          updatedAt: item.date,
        });
      }
    }
    return flat;
  } catch (fallbackErr) {
    logger.error(`本地历史文书降级也失败 key=${patientKey}`, fallbackErr);
    return [];
  }
}

/**
 * 根据文书名称和 docId 判断文档类型编码（用于生成 mrNo）
 * 关键词匹配，匹配不到返回 'QT01'
 */
export function getDocTypeCodeByDocName(docName: string, docId: string): string {
  const name = docName || '';
  const idNum = Number(docId) || 0;

  // 按优先级匹配（更具体的在前）
  if (/入院记录|入院志/.test(name)) return 'RY01';
  if (/首次病程记录|首次病程/.test(name)) return 'BY01';
  if (/日常病程记录|日常病程/.test(name)) return 'BY02';
  if (/上级医师查房|查房记录|查房/.test(name)) return 'BY03';
  if (/疑难病例讨论|疑难讨论/.test(name)) return 'BY04';
  if (/术前小结/.test(name)) return 'SS01';
  if (/术前讨论/.test(name)) return 'SS02';
  if (/手术记录/.test(name)) return 'SS03';
  if (/术后首次病程|术后病程|术后首次/.test(name)) return 'SS04';
  if (/麻醉记录/.test(name)) return 'MZ01';
  if (/会诊记录|会诊单/.test(name)) return 'HZ01';
  if (/转科记录|转科/.test(name)) return 'ZK01';
  if (/出院记录|出院小结|出院志/.test(name)) return 'CY01';
  if (/死亡记录/.test(name)) return 'SW01';
  if (/门诊|初诊|复诊/.test(name)) return 'MZ02';
  if (/急诊|抢救/.test(name)) return 'JZ01';
  if (/同意书|知情同意/.test(name)) return 'TY01';

  // 按模板分类兜底
  const tpl = docTemplates.find((t) => t.id === idNum);
  if (tpl) {
    if (tpl.cat === '门急诊病历') return 'MZ02';
    if (tpl.cat === '知情同意书') return 'TY01';
    if (tpl.cat === '手术麻醉') return 'SS01';
  }

  return 'QT01';
}

/**
 * 获取病程记录详情（id 以 progress- 开头时去掉前缀再请求后端）
 */
export async function getProgressNoteDetail(
  progressId: string,
): Promise<ProgressNoteDetail | null> {
  if (!progressId) return null;
  const rawId = progressId.startsWith('progress-')
    ? progressId.slice('progress-'.length)
    : progressId;
  try {
    const res = await apiGetProgressNoteDetail(rawId);
    return res;
  } catch (err) {
    logger.warn(`获取病程记录详情失败 id=${progressId}`, err);
    return null;
  }
}

/**
 * 生成病历号（对 generateMrNo 的薄封装，失败返回空字符串不阻断主流程）
 */
export async function generateMrNoSafe(
  patientKey: string,
  docTypeCode: string,
): Promise<string> {
  if (!patientKey || !docTypeCode) return '';
  try {
    const res = await apiGenerateMrNo(patientKey, docTypeCode);
    return res.mrNo || '';
  } catch (err) {
    logger.warn(`生成病历号失败 patientKey=${patientKey} code=${docTypeCode}`, err);
    return '';
  }
}

/**
 * 从云端 doc_records 恢复数据到 localStorage 缓存（只加不减）
 * - 拉取全部云端文书记录
 * - 逐条用 saveLocal 写入 localStorage
 * - 返回恢复的记录数量
 * - 失败时静默降级，返回 0，不抛异常
 */
export async function restoreFromCloud(): Promise<number> {
  if (typeof window === 'undefined') return 0;
  try {
    const res = await listDocRecords({});
    const items: DocRecord[] = res.items || [];
    let restoredCount = 0;
    for (const item of items) {
      try {
        // 只在本地不存在时才写入，避免覆盖本地已有新数据
        const key = STORAGE_PREFIX + item.id;
        if (!localStorage.getItem(key)) {
          saveLocal(item);
          restoredCount += 1;
        }
      } catch {
        // 单条失败不影响整体
      }
    }
    logger.info(`云端数据恢复完成，新增缓存 ${restoredCount} 条，云端共 ${items.length} 条`);
    return restoredCount;
  } catch (err) {
    logger.warn('从云端恢复数据失败', err);
    return 0;
  }
}

/* ==================== 旧格式数据迁移 ====================
 *
 * 历史上存在多种 localStorage 存储格式：
 * 1. emr_<doc_type>_<patientId> —— 旧版 EMR 各独立页面的存储（住院病历、病程记录等）
 * 2. his_outpatient_records —— HIS 门诊病历列表
 * 3. his_admission_certificates —— HIS 住院证列表
 * 4. clinic_records —— LEKE 门诊病历列表
 *
 * 升级到文书中心（doc_center_record_<id>）统一格式后，
 * 旧 key 下的数据仍在 localStorage 但新代码不读，表现为「数据丢失」。
 *
 * 迁移策略：
 * - 扫描所有旧格式 key
 * - 转换为 DocRecord 格式写入 doc_center_record_<newId>
 * - 迁移成功后保留旧 key（防回退），只加迁移标记
 * - 加 MIGRATION_FLAG_KEY 标记，只迁移一次
 * - 迁移失败静默降级，不影响主流程
 * ====================================================================== */

const MIGRATION_FLAG_KEY = 'doc_migration_done_v2';

/** 从旧 emr_<type>_<patientId> 格式迁移到文书中心统一格式 */
function migrateEmrLegacyKeys(): number {
  let migrated = 0;
  // 旧 key 格式：emr_<type>_<patientId>
  // 类型 → docId / docName 映射（仅处理有实质内容的文书）
  const emrTypeMap: Record<string, { docId: number; docName: string; field?: string }> = {
    'emr_inpatient_record': { docId: 11, docName: '住院病历', field: 'content' },
    'emr_first_course': { docId: 16, docName: '首次病程记录', field: 'notes' },
    'emr_daily_course': { docId: 17, docName: '日常病程记录', field: 'notes' },
    'emr_rounds': { docId: 18, docName: '上级医师查房记录', field: 'records' },
    'emr_discharge_summary': { docId: 12, docName: '出院记录', field: 'content' },
    'emr_death_record': { docId: 13, docName: '死亡记录', field: 'content' },
    'emr_death_discussion': { docId: 14, docName: '死亡病例讨论记录', field: 'content' },
    'emr_preop_summary': { docId: 19, docName: '术前小结', field: 'content' },
    'emr_discussion': { docId: 15, docName: '疑难病例讨论记录', field: 'content' },
    'emr_transfer': { docId: 20, docName: '转科记录', field: 'content' },
    'emr_shift': { docId: 21, docName: '交接班记录', field: 'content' },
    'emr_readmission_note': { docId: 22, docName: '再次入院记录', field: 'content' },
    'emr_prescription': { docId: 24, docName: '处方', field: 'content' },
  };

  try {
    const keysToProcess: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      // 匹配 emr_<type>_<patientId>，排除纯状态/设置类 key
      if (/^emr_(inpatient_record|first_course|daily_course|rounds|discharge_summary|death_record|death_discussion|preop_summary|discussion|transfer|shift|readmission_note|prescription)_/.test(key)) {
        keysToProcess.push(key);
      }
    }

    for (const key of keysToProcess) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const data = JSON.parse(raw) as Record<string, unknown>;

        // 提取类型前缀和 patientId
        const match = key.match(/^(emr_(?:inpatient_record|first_course|daily_course|rounds|discharge_summary|death_record|death_discussion|preop_summary|discussion|transfer|shift|readmission_note|prescription))_(.+)$/);
        if (!match) continue;
        const [, typePrefix, patientId] = match;
        const mapping = emrTypeMap[typePrefix];
        if (!mapping) continue;

        let contentText = '';
        let doctorName = '';
        let recordDate = '';

        // 单条记录格式（住院病历、出院记录等）
        if (mapping.field === 'content') {
          const content = data.content;
          if (typeof content === 'string' && content.trim()) {
            // HTML → 纯文本
            contentText = content.replace(/<\/?[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
          } else {
            continue; // 无内容跳过
          }
          doctorName = String(data.signingDoctor || data.doctorName || '乐可');
          recordDate = String(data.recordDate || '');
        } else if (mapping.field === 'notes' || mapping.field === 'records') {
          // 列表格式（病程记录、查房记录）
          const list = Array.isArray(data)
            ? data
            : Array.isArray((data as { notes?: unknown[] }).notes)
              ? (data as { notes: unknown[] }).notes
              : Array.isArray((data as { records?: unknown[] }).records)
                ? (data as { records: unknown[] }).records
                : [];
          if (list.length === 0) continue;

          // 列表类：每条记录单独迁移
          for (const item of list as Array<Record<string, unknown>>) {
            try {
              const itemContent = String(item.content || '').trim();
              if (!itemContent) continue;
              const plainContent = itemContent.replace(/<\/?[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
              if (!plainContent) continue;

              const itemDate = String(item.date || item.datetime || item.recordDate || '');
              const itemDoctor = String(item.doctor || item.signingDoctor || item.doctorName || '乐可');
              const itemId = item.id || `${typePrefix}_${patientId}_${itemDate || Date.now()}`;

              // 检查是否已迁移过（同 id 不重复迁）
              const newId = `mig_${itemId}`;
              if (localStorage.getItem(STORAGE_PREFIX + newId)) continue;

              const newRecord: DocRecord = {
                id: newId,
                docId: String(mapping.docId),
                docName: mapping.docName,
                patientId,
                patientName: String(item.patientName || data.patientName || ''),
                patientKey: '',
                mrNo: '',
                formData: {
                  richContent: typeof item.content === 'string' && item.content.startsWith('<') ? item.content : plainContent,
                  recordTime: itemDate,
                },
                doctorName: itemDoctor,
                doctorSigned: false,
                status: 'saved',
                qcStatus: 'pending',
                createdAt: itemDate || new Date().toISOString(),
                updatedAt: itemDate || new Date().toISOString(),
              };
              saveLocal(newRecord);
              migrated += 1;
            } catch {
              // 单条失败跳过
            }
          }
          continue; // 列表格式已在循环内处理
        }

        if (!contentText) continue;

        // 单条记录迁移
        const newId = `mig_${typePrefix}_${patientId}`;
        // 检查是否已迁移过
        if (localStorage.getItem(STORAGE_PREFIX + newId)) continue;

        const newRecord: DocRecord = {
          id: newId,
          docId: String(mapping.docId),
          docName: mapping.docName,
          patientId,
          patientName: String(data.patientName || ''),
          patientKey: '',
          mrNo: '',
          formData: {
            richContent: String(data.content || ''),
            recordDate,
          },
          doctorName,
          doctorSigned: false,
          status: data.status === 'completed' ? 'saved' : (data.status as DocRecordStatus) || 'draft',
          qcStatus: 'pending',
          createdAt: recordDate || new Date().toISOString(),
          updatedAt: recordDate || new Date().toISOString(),
        };
        saveLocal(newRecord);
        migrated += 1;
      } catch {
        // 单条 key 迁移失败不影响整体
      }
    }
  } catch {
    logger.warn('emr 旧格式数据迁移失败');
  }
  return migrated;
}

/** 从 his_outpatient_records 迁移到文书中心 */
function migrateHisOutpatientRecords(): number {
  let migrated = 0;
  try {
    const raw = localStorage.getItem('his_outpatient_records');
    if (!raw) return 0;
    const records = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(records) || records.length === 0) return 0;

    for (const r of records) {
      try {
        const rid = String(r.id || r.recordId || '');
        if (!rid) continue;
        const newId = `mig_his_op_${rid}`;
        if (localStorage.getItem(STORAGE_PREFIX + newId)) continue;

        const patientName = String(r.patientName || r.name || '');
        const contentParts: string[] = [];
        if (r.chiefComplaint) contentParts.push(`主诉：${r.chiefComplaint}`);
        if (r.presentIllness) contentParts.push(`现病史：${r.presentIllness}`);
        if (r.pastHistory) contentParts.push(`既往史：${r.pastHistory}`);
        if (r.diagnosis) contentParts.push(`诊断：${r.diagnosis}`);
        if (r.treatment) contentParts.push(`处理：${r.treatment}`);
        if (r.doctorName) contentParts.push(`医生：${r.doctorName}`);

        // 没有实质内容的跳过
        if (contentParts.length === 0) continue;

        const newRecord: DocRecord = {
          id: newId,
          docId: '2',
          docName: '门诊病历',
          patientId: String(r.patientId || ''),
          patientName,
          patientKey: '',
          mrNo: '',
          formData: {
            chiefComplaint: String(r.chiefComplaint || ''),
            presentIllness: String(r.presentIllness || ''),
            pastHistory: String(r.pastHistory || ''),
            diagnosis: String(r.diagnosis || ''),
            treatment: String(r.treatment || ''),
            visitDate: String(r.visitDate || ''),
            department: String(r.department || ''),
          },
          doctorName: String(r.doctorName || ''),
          doctorSigned: false,
          status: 'saved',
          qcStatus: 'pending',
          createdAt: String(r.visitDate || r.createdAt || new Date().toISOString()),
          updatedAt: String(r.visitDate || r.updatedAt || new Date().toISOString()),
        };
        saveLocal(newRecord);
        migrated += 1;
      } catch {
        // 单条跳过
      }
    }
  } catch {
    logger.warn('his_outpatient_records 迁移失败');
  }
  return migrated;
}

/** 从 his_admission_certificates 迁移到文书中心 */
function migrateHisAdmissionCerts(): number {
  let migrated = 0;
  try {
    const raw = localStorage.getItem('his_admission_certificates');
    if (!raw) return 0;
    const certs = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(certs) || certs.length === 0) return 0;

    for (const cert of certs) {
      try {
        const cid = String(cert.id || '');
        if (!cid) continue;
        const newId = `mig_his_cert_${cid}`;
        if (localStorage.getItem(STORAGE_PREFIX + newId)) continue;

        const hasContent = cert.diagnosis || cert.targetDepartment || cert.admissionReason || cert.doctorSuggestion;
        if (!hasContent) continue;

        const newRecord: DocRecord = {
          id: newId,
          docId: '27',
          docName: '住院证',
          patientId: String(cert.patientId || ''),
          patientName: String(cert.patientName || ''),
          patientKey: '',
          mrNo: '',
          formData: {
            diagnosis: String(cert.diagnosis || ''),
            targetDepartment: String(cert.targetDepartment || ''),
            targetWard: String(cert.targetWard || ''),
            admissionDate: String(cert.admissionDate || ''),
            admissionReason: String(cert.admissionReason || ''),
            doctorSuggestion: String(cert.doctorSuggestion || ''),
          },
          doctorName: String(cert.doctorName || ''),
          doctorSigned: false,
          status: 'saved',
          qcStatus: 'pending',
          createdAt: String(cert.createdAt || new Date().toISOString()),
          updatedAt: String(cert.createdAt || new Date().toISOString()),
        };
        saveLocal(newRecord);
        migrated += 1;
      } catch {
        // 单条跳过
      }
    }
  } catch {
    logger.warn('his_admission_certificates 迁移失败');
  }
  return migrated;
}

/**
 * 执行全部旧格式数据迁移
 * - 只执行一次（通过 MIGRATION_FLAG_KEY 标记）
 * - 迁移成功后保留旧 key，不删除（防回退）
 * - 返回迁移的记录总数
 */
export function migrateLegacyDocData(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const flag = localStorage.getItem(MIGRATION_FLAG_KEY);
    if (flag === '1') {
      logger.debug('数据迁移已执行过，跳过');
      return 0;
    }
  } catch {
    // 读标记失败也要尝试迁移
  }

  let total = 0;
  try {
    total += migrateEmrLegacyKeys();
    total += migrateHisOutpatientRecords();
    total += migrateHisAdmissionCerts();
    // 标记迁移完成
    localStorage.setItem(MIGRATION_FLAG_KEY, '1');
    logger.info(`旧格式数据迁移完成，共迁移 ${total} 条记录`);
  } catch (err) {
    logger.error('旧格式数据迁移执行异常', err);
  }
  return total;
}

/** 判断迁移是否已执行过 */
export function hasMigratedLegacyData(): boolean {
  try {
    return localStorage.getItem(MIGRATION_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}
