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

/** 从日期字符串中提取 YYYY-MM-DD 部分用于比较 */
function extractDatePart(dtStr: string): string {
  if (!dtStr) return '';
  // 尝试匹配 YYYY-MM-DD 格式
  const m = dtStr.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  // 尝试 new Date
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
 * 获取该患者的全部历史文书（住院 + 门诊 + LEKE门诊 + 既往住院）
 * 返回统一格式列表，按时间倒序
 */
export async function getAllPatientHistory(
  patientId: string,
  currentRecordId?: string,
  currentAdmissionDate?: string,
  patientName?: string,
): Promise<PatientHistoryItem[]> {
  if (!patientId) return [];

  let records: DocRecord[] = [];

  // 1. 先尝试云端：不传 docId 拿该患者全部住院文书
  try {
    const res = await listDocRecords({ patientId });
    const items = res.items || [];
    // 同步写入 localStorage
    items.forEach((item) => saveLocal(item));
    records = items;
    logger.debug(`云端获取患者全部文书成功，共 ${items.length} 条`);
  } catch (error) {
    logger.warn('云端获取患者全部文书失败，降级到本地存储', error);
    // 2. 降级：从 localStorage 读取该患者所有本地记录
    records = getAllLocalRecords().filter(
      (r) => r.patientId === patientId,
    );
  }

  // 3. 转换 DocRecord 为统一格式，区分 inpatient / outpatient / past
  const currentAdmDate = extractDatePart(currentAdmissionDate || '');
  const docItems: PatientHistoryItem[] = records
    .filter((r) => r && r.id)
    .map((r): PatientHistoryItem => {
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

      // 判断是否为"既往住院"
      let finalType: HistoryDocType = baseType;
      let finalLabel = baseLabel;
      if (
        baseType === 'inpatient' &&
        currentRecordId &&
        r.id !== currentRecordId
      ) {
        const admDate = extractDatePart(
          (r.formData?.admissionDate as string) || '',
        );
        const isPast = !currentAdmDate || (admDate && admDate < currentAdmDate);
        if (isPast) {
          finalType = 'past';
          finalLabel = '既往住院';
        }
      }

      return {
        id: r.id,
        name: r.docName || `文书 ${docIdNum}`,
        type: finalType,
        typeLabel: finalLabel,
        date: displayDate,
        content: formDataToPlainText(r.formData || {}),
        templateId: docIdNum,
        rawRecord: r,
      };
    });

  // 4. 并行拉取 LEKE 门诊病历（按患者姓名匹配）
  let lekeItems: PatientHistoryItem[] = [];
  try {
    const targetName = patientName?.trim();
    if (targetName) {
      const allClinic = getAllClinicRecords();
      lekeItems = allClinic
        .filter((r) => r && r.patientName?.trim() === targetName)
        .map((r) => clinicRecordToHistoryItem(r));
    }
  } catch (error) {
    logger.warn('获取 LEKE 门诊病历失败', error);
  }

  // 5. 合并所有来源并按时间倒序
  const allItems: PatientHistoryItem[] = [...docItems, ...lekeItems]
    .sort((a, b) => b.date.localeCompare(a.date));

  // 6. 去重（按 id）
  const seen = new Set<string>();
  const deduped: PatientHistoryItem[] = [];
  for (const item of allItems) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      deduped.push(item);
    }
  }

  return deduped;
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
