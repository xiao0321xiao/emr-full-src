import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { Patient } from '@client/src/data/patients';

/**
 * 住院 AI 撰写的病历上下文汇总。
 * 目标：每次撰写都读取该患者已保存的病程记录、各文书、知情同意书和处方，
 * 让模型在完整病史基础上续写，而不是只看当前空白字段。
 */

export interface PatientContextStats {
  /** 参与上下文的文书份数（含每份病程、每个同意书、每张处方） */
  docCount: number;
  /** 参与上下文的正文汉字数 */
  charCount: number;
  progressCount: number;
  documentCount: number;
  consentCount: number;
  prescriptionCount: number;
  /** 在院患者主档/住院记录条数（含门诊、入院、出院诊断） */
  inpatientCount: number;
}

export interface PatientClinicalContext {
  text: string;
  stats: PatientContextStats;
}

type AnyRecord = Record<string, unknown>;

const DOC_LABELS: Array<[string, string]> = [
  ['emr_inpatient_record', '住院病历'],
  ['emr_admission_note', '入院记录'],
  ['emr_first_course', '首次病程记录'],
  ['emr_daily_course', '病程记录'],
  ['emr_rounds', '查房记录'],
  ['emr_readmission_note', '再入院记录'],
  ['emr_preop_summary', '术前小结'],
  ['emr_postop_course', '术后病程'],
  ['emr_discussion', '疑难病例讨论'],
  ['emr_death_discussion', '死亡病例讨论'],
  ['emr_death_record', '死亡记录'],
  ['emr_transfer', '转科记录'],
  ['emr_shift', '交接班记录'],
  ['emr_discharge_summary', '出院小结'],
  ['emr_discharge_diagnosis', '出院诊断'],
  ['emr_temporary_orders', '临时医嘱'],
];

const CONSENT_KEYS: Array<[string, string]> = [
  ['consent_admission_data', '入院知情同意书'],
  ['consent_special_data', '特殊检查治疗知情同意书'],
  ['consent_critical_data', '危重患者知情同意书'],
  ['consent_selfpay_data', '自费项目知情同意书'],
  ['consent_narcotics_data', '麻醉药品知情同意书'],
  ['consent_anesthesia_data', '麻醉知情同意书'],
  ['consent_involuntary_data', '非自愿住院知情同意书'],
  ['consent_surgery_data', '手术知情同意书'],
  ['consent_blood_data', '输血知情同意书'],
];

const SKIP_KEY_RE = /(signature|signUrl|avatar|photo|base64|token|password|idCard|id_card|patientId|patient_id|doctorId|doctor_id|__)/i;

function safeParse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isObject(v: unknown): v is AnyRecord {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

/** 从任意文书对象中抽取可读正文，跳过签名、图片、ID 等非正文键 */
function collectText(value: unknown, depth = 0, key = ''): string[] {
  if (depth > 5 || value == null) return [];
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s || s.length < 2) return [];
    if (/^data:image\//i.test(s) || /^https?:\/\//i.test(s)) return [];
    /* HTML 正文去标签，保留换行 */
    if (/<[a-z][\s\S]*>/i.test(s)) {
      const text = s
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&amp;/gi, '&')
        .trim();
      return text ? [text] : [];
    }
    return [s];
  }
  if (typeof value === 'number' || typeof value === 'boolean') return [];
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectText(item, depth + 1, `${key}[${idx}]`));
  }
  if (!isObject(value)) return [];
  const out: string[] = [];
  for (const [k, v] of Object.entries(value)) {
    if (SKIP_KEY_RE.test(k)) continue;
    if (typeof v === 'string' && /name|title|type|status/i.test(k) && v.length < 40) continue;
    out.push(...collectText(v, depth + 1, k));
  }
  return out;
}

function normalizeContent(value: unknown): string {
  const parts = collectText(value);
  const seen = new Set<string>();
  return parts
    .filter((p) => {
      const t = p.replace(/\s+/g, ' ').trim();
      if (!t || seen.has(t)) return false;
      seen.add(t);
      return true;
    })
    .join('\n')
    .trim();
}

function countHan(text: string): number {
  return (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
}

function clip(text: string, max: number): string {
  const s = String(text || '').trim();
  if (s.length <= max) return s;
  return s.slice(0, max) + '……（后文略）';
}

function storageGet(key: string): unknown {
  try {
    return safeParse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

function patientKeyCandidates(patient: Patient): string[] {
  const ids = [patient.id, (patient as Patient & { patientId?: string }).patientId, patient.patientNo]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  return Array.from(new Set(ids));
}

/**
 * 读取某个前缀下属于该患者的 localStorage 数据。
 * 先按患者 ID 精确命中；未命中时扫描同前缀键，用患者姓名/ID 反查，
 * 兼容工作台患者对象与 HIS 患者主档 ID 不一致的情况。
 */
function readPatientStorage(prefix: string, patient: Patient): unknown[] {
  const out: unknown[] = [];
  const name = String(patient.name || '').trim();
  const ids = patientKeyCandidates(patient);
  try {
    for (const pid of ids) {
      const raw = window.localStorage.getItem(`${prefix}_${pid}`);
      const parsed = safeParse(raw);
      if (parsed) out.push(parsed);
    }
    if (out.length) return out;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i) || '';
      if (!key.startsWith(`${prefix}_`)) continue;
      const raw = window.localStorage.getItem(key);
      const parsed = safeParse(raw);
      if (!parsed) continue;
      const rawText = JSON.stringify(parsed);
      if ((name && rawText.includes(name)) || ids.some((id) => rawText.includes(id))) out.push(parsed);
    }
  } catch {
    // localStorage 不可用时返回已读到的部分
  }
  return out;
}

function readDailyNotes(patient: Patient): Array<{ label: string; text: string; date?: string }> {
  const out: Array<{ label: string; text: string; date?: string }> = [];
  /* 首次病程与日常病程分开存两个键，这里都要读，否则首程永远进不了 AI 上下文 */
  const sources: Array<[string, string]> = [
    ['emr_daily_course', '病程记录'],
    ['emr_first_course', '首次病程记录'],
  ];
  for (const [prefix, fallbackLabel] of sources) {
    for (const raw of readPatientStorage(prefix, patient)) {
      const notes = Array.isArray(raw) ? raw : (isObject(raw) && Array.isArray(raw.notes) ? raw.notes : []);
      for (const note of notes) {
        if (!isObject(note)) continue;
        const text = normalizeContent(note.content ?? note.text ?? note);
        if (!text) continue;
        const date = String(note.date || note.noteTime || '').trim();
        const rawType = String(note.type || note.noteType || '').trim();
        const type = rawType && !/^[a-z-]+$/i.test(rawType) ? rawType : fallbackLabel;
        out.push({
          label: `${date ? date + ' ' : ''}${type}${note.doctor ? `（${String(note.doctor)}）` : ''}`,
          text,
          date,
        });
      }
    }
  }
  return out;
}

function readSavedDocs(patient: Patient): Array<{ label: string; text: string }> {
  const out: Array<{ label: string; text: string }> = [];
  const seen = new Set<string>();
  for (const [key, label] of DOC_LABELS) {
    if (key === 'emr_daily_course' || key === 'emr_first_course') continue;
    for (const raw of readPatientStorage(key, patient)) {
      const text = normalizeContent(raw);
      if (!text || seen.has(text.slice(0, 120))) continue;
      seen.add(text.slice(0, 120));
      out.push({ label, text });
    }
  }
  return out;
}

function readPrescriptions(patient: Patient): Array<{ label: string; text: string }> {
  const out: Array<{ label: string; text: string }> = [];
  for (const raw of readPatientStorage('emr_prescription', patient)) {
    const drugs = isObject(raw) && Array.isArray(raw.drugs) ? raw.drugs : null;
    if (drugs) {
      const lines = drugs.map((d) => normalizeContent(d)).filter(Boolean);
      if (lines.length) out.push({ label: '住院处方', text: lines.join('\n') });
    } else {
      const text = normalizeContent(raw);
      if (text) out.push({ label: '住院处方', text });
    }
  }
  return out;
}

/** 读取 HIS 处方台账（门诊/住院处方都按患者姓名归档，本地保存与云端同步都在这里） */
async function readBackendPrescriptions(patient: Patient): Promise<Array<{ label: string; text: string }>> {
  const name = String(patient.name || '').trim();
  if (!name) return [];
  try {
    const res = await axiosForBackend.get('/api/his/prescriptions', {
      params: { page: 1, pageSize: 200, patientName: name },
    });
    const rows = Array.isArray(res.data?.items)
      ? res.data.items
      : Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
    const out: Array<{ label: string; text: string }> = [];
    for (const row of rows) {
      if (!isObject(row)) continue;
      if (String(row.patientName || row.patient_name || '').trim() !== name) continue;
      const items = Array.isArray(row.items) ? row.items : [];
      const drugLines: string[] = [];
      items.forEach((it) => {
        if (!isObject(it)) return;
        const parts = [
          String(it.drugName || it.drug_name || '').trim(),
          it.specLabel ? `（${String(it.specLabel)}）` : '',
          String(it.dosage || '').trim(),
          String(it.frequency || '').trim(),
          it.durationDays ? `×${it.durationDays}天` : '',
          it.quantity ? `数量${it.quantity}${String(it.unit || '')}` : '',
        ].filter(Boolean);
        const line = parts.join(' ').trim();
        if (line) drugLines.push(`- ${line}${it.remark ? `；备注：${String(it.remark)}` : ''}`);
      });
      const head = [
        `处方号：${String(row.prescriptionNo || row.prescription_no || '—')}`,
        `日期：${String(row.createdAt || row.created_at || '').slice(0, 16)}`,
        `类型：${String(row.prescriptionType || row.prescription_type || '—')}`,
        `诊断：${String(row.diagnosis || '—')}`,
        `开方医生：${String(row.prescribingDoctor || row.prescribing_doctor || '—')}`,
        `状态：${String(row.status || '—')}`,
      ].join('；');
      out.push({
        label: `处方 ${String(row.createdAt || row.created_at || '').slice(0, 10)}`,
        text: `${head}${drugLines.length ? '\n' + drugLines.join('\n') : ''}`,
      });
    }
    return out;
  } catch {
    return [];
  }
}
function readConsents(patient: Patient): Array<{ label: string; text: string }> {
  const out: Array<{ label: string; text: string }> = [];
  const name = String(patient.name || '').trim();
  const pid = String(patient.id || '').trim();
  for (const [key, label] of CONSENT_KEYS) {
    const raw = storageGet(key);
    if (!raw) continue;
    const rawText = JSON.stringify(raw);
    const belongs =
      (!name && !pid) ||
      (name && rawText.includes(name)) ||
      (pid && rawText.includes(pid));
    if (!belongs) continue;
    const text = normalizeContent(raw);
    if (text) out.push({ label, text });
  }
  return out;
}

async function readBackendProgressNotes(patient: Patient): Promise<Array<{ label: string; text: string; date?: string }>> {
  const id = String(patient.id || '').trim();
  const name = String(patient.name || '').trim();
  if (!id && !name) return [];
  try {
    /* 病程记录按住院流水号（inpatientId）保存，先用患者主档 ID 找到其在院记录 */
    const listRes = await axiosForBackend.get('/api/his/inpatients', { params: { pageSize: 1000 } });
    const rows = Array.isArray(listRes.data?.items)
      ? listRes.data.items
      : Array.isArray(listRes.data?.data)
        ? listRes.data.data
        : Array.isArray(listRes.data)
          ? listRes.data
          : [];
    const idCandidates = new Set<string>();
    if (id) idCandidates.add(id);
    rows
      .filter((row) => {
        if (!isObject(row)) return false;
        const rowPatientId = String(row.patientId || row.patient_id || '').trim();
        const rowName = String(row.patientName || row.patient_name || '').trim();
        return (id && rowPatientId === id) || (name && rowName === name);
      })
      .forEach((row) => {
        /* 病程记录历史上有的挂在住院流水号，有的直接挂在患者主档 ID，
           全部作为候选键查一遍，避免只认 inpatientId 时读不到已保存病程。 */
        [row.inpatientId, row.id, row.patientId, row.patient_id, row.patientKey, row.patient_key]
          .map((v) => String(v || '').trim())
          .filter(Boolean)
          .forEach((v) => idCandidates.add(v));
      });
    if (!idCandidates.size) return [];
    const out: Array<{ label: string; text: string; date?: string }> = [];
    const seen = new Set<string>();
    for (const inpatientId of idCandidates) {
      try {
        const res = await axiosForBackend.get('/api/his/progress-notes', { params: { inpatientId } });
        const noteRows = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.items) ? res.data.items : []);
        for (const row of noteRows) {
          if (!isObject(row)) continue;
          const noteType = String(row.noteType || 'progress');
          if (noteType === 'admission' || noteType === 'consent_admission') continue;
          const text = normalizeContent(row.content);
          if (!text || seen.has(text.slice(0, 120))) continue;
          seen.add(text.slice(0, 120));
          out.push({
            label: `${String(row.noteTime || '').slice(0, 16)} ${String(row.title || '病程记录')}${row.doctorName ? `（${row.doctorName}）` : ''}`,
            text,
            date: String(row.noteTime || ''),
          });
        }
      } catch {
        // 单个住院号读取失败不影响其他记录
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function readInpatientRecords(patient: Patient): Promise<Array<{ label: string; text: string }>> {
  const ids = new Set(patientKeyCandidates(patient));
  const name = String(patient.name || '').trim();
  try {
    const res = await axiosForBackend.get('/api/his/inpatients', { params: { pageSize: 1000 } });
    const rows = Array.isArray(res.data?.items)
      ? res.data.items
      : Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
    const hit = rows.filter((row) => {
      if (!isObject(row)) return false;
      const rowIds = [row.patientId, row.patient_id, row.patientKey, row.patient_key, row.inpatientId]
        .map((v) => String(v || '').trim())
        .filter(Boolean);
      if (rowIds.some((id) => ids.has(id))) return true;
      return Boolean(name) && String(row.patientName || row.patient_name || '').trim() === name;
    });
    hit.sort((a, b) => String(b.createdAt || b.admissionDate || '').localeCompare(String(a.createdAt || a.admissionDate || '')));
    return hit.slice(0, 4).map((row) => {
      const lines = [
        `住院号：${String(row.inpatientNo || row.inpatient_no || '—')}`,
        `入院日期：${String(row.admissionDate || '—')}`,
        `病区/床位：${String(row.ward || row.currentDeptName || '—')} ${String(row.bedNo || '')}`.trim(),
        `护理等级：${String(row.nursingGrade || '—')}；饮食：${String(row.dietType || '—')}；入院途径：${String(row.admissionRoute || '—')}`,
        `门诊诊断：${String(row.outpatientDiagnosis || row.diagnosis || '—')}`,
        `入院诊断：${String(row.admissionDiagnosis || row.diagnosis || '—')}`,
        `出院诊断：${String(row.dischargeDiagnosis || '—')}`,
        `主管医生：${String(row.attendingDoctor || row.primaryDoctor || row.superiorDoctor || '—')}；主任：${String(row.director || '—')}`,
        `患者信息：${String(row.gender || '—')} / ${String(row.age || '—')}岁；身份证：${String(row.idCard || '—')}；联系电话：${String(row.phone || '—')}`,
        `联系人：${String(row.contactName || '—')}（${String(row.contactRelation || '—')}）${String(row.contactPhone || '')}`,
        `住址：${String(row.address || '—')}`,
      ];
      return {
        label: `${String(row.status || '').trim() === 'admitted' ? '在院' : '住院'} ${String(row.inpatientNo || row.inpatient_no || '')}`.trim(),
        text: lines.join('\n'),
      };
    });
  } catch {
    return [];
  }
}

async function readCloudDocRecords(patient: Patient): Promise<Array<{ label: string; text: string }>> {
  const id = String(patient.id || '').trim();
  if (!id) return [];
  try {
    const res = await axiosForBackend.get('/api/emr-docs', { params: { patientId: id } });
    const rows = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.items) ? res.data.items : []);
    const out: Array<{ label: string; text: string }> = [];
    for (const row of rows) {
      if (!isObject(row)) continue;
      const name = String(row.docName || row.doc_name || row.title || '电子文书').trim();
      const content = normalizeContent(row.richHtml || row.rich_html || row.formData || row.form_data);
      if (!content) continue;
      out.push({ label: name, text: content });
    }
    return out;
  } catch {
    return [];
  }
}

/** 读取文书中心（编辑器保存）的本地缓存：doc_center_record_* */
function readDocCenterRecords(patient: Patient): Array<{ label: string; text: string }> {
  const out: Array<{ label: string; text: string }> = [];
  const name = String(patient.name || '').trim();
  const ids = patientKeyCandidates(patient);
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i) || '';
      if (!key.startsWith('doc_center_record_')) continue;
      const raw = window.localStorage.getItem(key);
      const rec = safeParse(raw);
      if (!isObject(rec)) continue;
      const recPatientId = String(rec.patientId || '').trim();
      const recPatientName = String(rec.patientName || '').trim();
      const belongs = (recPatientId && ids.includes(recPatientId))
        || (name && recPatientName === name)
        || (name && raw && raw.includes(name));
      if (!belongs) continue;
      const text = normalizeContent(rec.richHtml || rec.formData || '');
      if (!text) continue;
      const docName = String(rec.docName || rec.doc_name || rec.title || '电子文书').trim();
      const updated = String(rec.updatedAt || rec.createdAt || '').slice(0, 10);
      out.push({ label: `${docName}${updated ? ` ${updated}` : ''}`, text });
    }
  } catch {
    // localStorage 不可用时忽略
  }
  return out;
}
export async function buildPatientClinicalContext(
  patient: Patient | null | undefined,
  options?: { includeCloudDocs?: boolean },
): Promise<PatientClinicalContext> {
  const empty: PatientContextStats = {
    docCount: 0,
    charCount: 0,
    progressCount: 0,
    documentCount: 0,
    consentCount: 0,
    prescriptionCount: 0,
    inpatientCount: 0,
  };
  if (!patient || typeof window === 'undefined') return { text: '', stats: empty };

  const localNotes = readDailyNotes(patient);
  const backendNotes = await readBackendProgressNotes(patient);
  /* 同一份病程本地与后端都有时，按正文去重，优先保留本地可编辑版本 */
  const seenNote = new Set<string>();
  const notes = [...localNotes, ...backendNotes].filter((n) => {
    const key = n.text.slice(0, 120);
    if (seenNote.has(key)) return false;
    seenNote.add(key);
    return true;
  });

  const docs = [...readSavedDocs(patient), ...readDocCenterRecords(patient)];
  const cloudDocs = options?.includeCloudDocs === false ? [] : await readCloudDocRecords(patient);
  const seenDoc = new Set<string>();
  const uniqueDocs = docs.filter((doc) => {
    const key = doc.text.slice(0, 120);
    if (!key || seenDoc.has(key)) return false;
    seenDoc.add(key);
    return true;
  });
  for (const doc of cloudDocs) {
    const key = doc.text.slice(0, 120);
    if (!key || seenDoc.has(key)) continue;
    seenDoc.add(key);
    uniqueDocs.push(doc);
  }
  const localPrescriptions = readPrescriptions(patient);
  const backendPrescriptions = await readBackendPrescriptions(patient);
  const seenRx = new Set<string>();
  const prescriptions = [...localPrescriptions, ...backendPrescriptions].filter((rx) => {
    const key = rx.text.slice(0, 120);
    if (!key || seenRx.has(key)) return false;
    seenRx.add(key);
    return true;
  });
  const consents = readConsents(patient);
  const inpatientRecords = await readInpatientRecords(patient);

  const sections: string[] = [];
  let charCount = 0;
  const pushSection = (title: string, items: Array<{ label: string; text: string }>, perItemMax: number) => {
    if (!items.length) return;
    const lines: string[] = [`【${title}】`];
    items.forEach((item, idx) => {
      const body = clip(item.text, perItemMax);
      lines.push(`${idx + 1}. ${item.label ? item.label + '：' : ''}${body}`);
      charCount += countHan(body);
    });
    sections.push(lines.join('\n'));
  };

  pushSection('该患者已保存的病程记录（按时间先后）', notes, 2400);
  pushSection('该患者在院患者信息与诊断（HIS）', inpatientRecords, 1600);
  pushSection('该患者已保存的住院文书', uniqueDocs, 2400);
  pushSection('该患者已保存的处方', prescriptions, 1600);
  pushSection('该患者已保存的知情同意书', consents, 1200);

  const stats: PatientContextStats = {
    docCount: notes.length + docs.length + prescriptions.length + consents.length + inpatientRecords.length,
    charCount,
    progressCount: notes.length,
    documentCount: uniqueDocs.length,
    consentCount: consents.length,
    prescriptionCount: prescriptions.length,
    inpatientCount: inpatientRecords.length,
  };

  let text = sections.join('\n\n').trim();
  /* 控制总长度，给模型留出推理与输出空间；16K 上下文下正文最多约 1.2 万字，
     超出按顺序截断，避免把系统提示词挤出上下文导致答非所问 */
  const MAX_CHARS = 10000;
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS) + '\n……（上下文过长，后续内容已截断）';

  return { text, stats };
}

export function formatContextNotice(stats: PatientContextStats): string {
  if (!stats.docCount) return '未读取到该患者已保存的病历资料，本次仅按当前文书内容撰写。';
  const parts: string[] = [];
  if (stats.inpatientCount) parts.push(`在院信息/诊断 ${stats.inpatientCount} 条`);
  if (stats.progressCount) parts.push(`病程记录 ${stats.progressCount} 份`);
  if (stats.documentCount) parts.push(`住院文书 ${stats.documentCount} 份`);
  if (stats.prescriptionCount) parts.push(`处方 ${stats.prescriptionCount} 份`);
  if (stats.consentCount) parts.push(`知情同意书 ${stats.consentCount} 份`);
  return `已读取到 ${stats.docCount} 份文书（${parts.join('、')}），共 ${stats.charCount} 字，已作为本次撰写依据。`;
}
