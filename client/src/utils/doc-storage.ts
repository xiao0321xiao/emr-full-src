import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listDocRecords,
  getDocRecord as apiGetDocRecord,
  createDocRecord,
  updateDocRecord as apiUpdateDocRecord,
  deleteDocRecord as apiDeleteDocRecord,
} from '@client/src/api/emr-docs';
import { docTemplates } from '@client/src/data/doc-templates';
import { getAllRecords as getAllClinicRecords } from '@client/src/data/clinic';
import type { ClinicRecord } from '@client/src/data/clinic';
import type { DocRecord, DocRecordStatus, QcDocStatus } from '@shared/api.interface';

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
 * 保存文书记录
 * - 云端 UUID 记录：PATCH 更新云端 + localStorage
 * - 本地格式记录：POST 创建云端记录 + 更新 localStorage id
 * - 云端失败时：仅写入 localStorage，保证离线可用
 */
export async function saveDocRecord(record: DocRecord): Promise<DocRecord> {
  const now = new Date().toISOString();
  const toSave: DocRecord = {
    ...record,
    updatedAt: now,
    formData: { ...record.formData },
  };
  if (!toSave.createdAt) toSave.createdAt = now;

  if (isCloudId(record.id)) {
    // 已有云端记录：尝试更新
    try {
      const updateBody: Parameters<typeof apiUpdateDocRecord>[1] = {
        docName: toSave.docName,
        patientId: toSave.patientId,
        patientName: toSave.patientName,
        formData: toSave.formData,
        doctorName: toSave.doctorName,
        doctorSigned: toSave.doctorSigned,
        status: toSave.status as DocRecordStatus,
      };
      if (toSave.qcStatus !== undefined) updateBody.qcStatus = toSave.qcStatus as QcDocStatus;
      if (toSave.qcComment !== undefined) updateBody.qcComment = toSave.qcComment;
      if (toSave.qcReviewer !== undefined) updateBody.qcReviewer = toSave.qcReviewer;
      if (toSave.qcReviewedAt !== undefined) updateBody.qcReviewedAt = toSave.qcReviewedAt;
      await apiUpdateDocRecord(record.id, updateBody);
    } catch (error) {
      logger.warn(`云端更新文书失败 id=${record.id}，仅保存到本地`, error);
    }
  } else {
    // 本地记录：尝试创建云端记录
    try {
      const createBody: Parameters<typeof createDocRecord>[0] = {
        docId: toSave.docId,
        docName: toSave.docName,
        patientId: toSave.patientId,
        patientName: toSave.patientName,
        formData: toSave.formData,
        doctorName: toSave.doctorName,
        doctorSigned: toSave.doctorSigned,
        status: toSave.status as DocRecordStatus,
      };
      if (toSave.qcStatus !== undefined) createBody.qcStatus = toSave.qcStatus as QcDocStatus;
      const res = await createDocRecord(createBody);
      // 删除旧的本地记录（旧 id）
      deleteLocal(record.id);
      // 更新为云端 id
      toSave.id = res.id;
    } catch (error) {
      logger.warn('云端创建文书失败，仅保存到本地', error);
    }
  }

  // 始终写入 localStorage（无论云端成功与否，作为缓存/兜底）
  try {
    saveLocal(toSave);
  } catch (localErr) {
    // 云端已成功的情况下，本地失败不阻断，仅记录日志
    if (isCloudId(toSave.id)) {
      logger.warn(`云端保存成功但本地缓存失败 id=${toSave.id}`, localErr);
    } else {
      // 云端失败 + 本地失败 = 完全保存失败，向上抛出
      throw new Error('保存失败：云端和本地存储均不可用，请检查网络或浏览器存储设置');
    }
  }
  return toSave;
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
  '精神专科', '医技报告', '妇产科', '产科', '病理',
]);
const OUTPATIENT_CATS = new Set(['门急诊病历']);

function classifyDocType(docId: number): { type: HistoryDocType; typeLabel: string } {
  const tpl = docTemplates.find((t) => t.id === docId);
  if (!tpl) return { type: 'inpatient', typeLabel: '住院' };
  if (OUTPATIENT_CATS.has(tpl.cat)) return { type: 'outpatient', typeLabel: '门诊' };
  if (INPATIENT_CATS.has(tpl.cat)) return { type: 'inpatient', typeLabel: '住院' };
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
  return {
    id: `leke_${record.id}`,
    name,
    type: 'leke',
    typeLabel: 'LEKE门诊',
    date: dateStr,
    content: clinicRecordToPlainText(record),
    templateId: 0,
    rawRecord: record,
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
 * 按四组返回，每组独立数组；空组返回空数组，由上层展示「暂无记录」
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

    const docIdNum = Number(r.docId) || 0;
    const { type: baseType, typeLabel: baseLabel } = classifyDocType(docIdNum);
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
        pastItems.push({ ...item, type: 'past', typeLabel: '既往住院' });
      } else {
        inpatientItems.push(item);
      }
    }
  }

  // 3. LEKE 门诊病历：先用 patientId 匹配，再用身份兜底
  let lekeItems: PatientHistoryItem[] = [];
  try {
    const allClinic = getAllClinicRecords();
    lekeItems = allClinic
      .filter((r) => {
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
      })
      .map((r) => clinicRecordToHistoryItem(r));
  } catch (error) {
    logger.warn('获取 LEKE 门诊病历失败', error);
  }

  // 4. 各组按时间倒序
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
    formData: {},
    doctorName: '乐可',
    doctorSigned: false,
    status: 'draft',
    qcStatus: 'pending',
    createdAt: now,
    updatedAt: now,
  };
}
