/* 本地 ↔ 线上 数据双向同步
   - 拉取：GET  {ONLINE_BASE}/api/sync/export-all （首次全量） / {ONLINE_BASE}/api/sync/changes?since=TS（增量）
   - 推送：POST {ONLINE_BASE}/api/sync/import  {token, changes:[{table, action, rows}]}
   - 离线：推送失败写入队列文件，联网后自动重发
*/
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

const DATA_DIR = process.env.LOCAL_API_DATA_DIR || 'D:\\EMR\\data\\local-api';
const SYNC_DIR = process.env.EMR_SYNC_DIR || 'D:\\EMR\\data\\sync';
const ONLINE_BASE = process.env.EMR_ONLINE_BASE || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
const TOKEN = process.env.EMR_SYNC_TOKEN || 'sync_emr_2026';

const QUEUE_FILE = path.join(SYNC_DIR, 'queue.json');
const STATE_FILE = path.join(SYNC_DIR, 'state.json');
/* 本地已删除的患者主档 id 墓碑：线上删除失败或延迟时，pullAll 不能用旧快照把它们复活。 */
const PATIENT_TOMBSTONE_FILE = path.join(SYNC_DIR, 'patient-tombstones.json');

function readPatientTombstones_() {
  const raw = readJson(PATIENT_TOMBSTONE_FILE, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function writePatientTombstones_(list) {
  writeJson(PATIENT_TOMBSTONE_FILE, list && typeof list === 'object' ? list : {});
}

/* 线上表名 -> 本地资源名（落到 DATA_DIR/<safe>.json，前端按 /api/<资源> 读取） */
const TABLE_TO_RESOURCE = {
  patients: 'his/patients',
  doctors: 'his/doctors',
  nurses: 'his/nurses',
  signatures: 'his/signatures',
  departments: 'his/departments',
  drugs: 'pharmacy/drugs',
  scales: 'assessment/scales',
  assessments: 'assessments',
  clinic_records: 'clinic/records',
  emr_templates: 'emr/templates',
  emr_docs: 'emr/docs',
  /* 线上增量接口把 doc_records 作为表名返回（模板与患者文书同表）；
     落到本地先归到病历文书桶，再按 EMRTPL_ 前缀拆出模板。 */
  doc_records: 'emr/docs',
  settings: 'settings',
  assessment_codes: 'admin/assessment-codes',
  /* 线上 icd 表只存了名称（没有 code 列），不能覆盖本地带编码的合并字典；
     线上那份另存一份副本，合并结果由 merge-icd.js 生成 dict_icd.json */
  icd: 'sync/icd-online',
  inpatients: 'his/inpatients',
  /* 处方（含药品明细，本地以 items 嵌套保存）与电子住院证：本地开的要上云给患者端看，
     云端（网页版/患者端）开的也要拉到各台电脑。 */
  prescriptions: 'his/prescriptions',
  prescription_items: 'his/prescription-items',
  /* 数据文件名是 his_hospital_certificates.json（下划线），前端资源名是连字符版，
     同步内部统一用下划线版，避免读写到另一个文件。 */
  hospital_certificates: 'his/hospital_certificates',
};
const RESOURCE_TO_TABLE = {};
Object.keys(TABLE_TO_RESOURCE).forEach((t) => { RESOURCE_TO_TABLE[TABLE_TO_RESOURCE[t]] = t; });
/* 前端模板管理走 /api/his/emr-templates（不是同步内部的 emr/templates），
   保存后也要入同步队列，否则本地保存会被线上快照冲掉。 */
RESOURCE_TO_TABLE['his/emr-templates'] = 'emr_templates';
/* 前端病历库走 /api/emr-docs（连字符），同步内部资源名是 emr/docs；两者都要映射到 emr_docs。 */
RESOURCE_TO_TABLE['emr-docs'] = 'emr_docs';
RESOURCE_TO_TABLE['emr/docs'] = 'emr_docs';
/* 自定义诊断：本地文件 clinic_custom_diagnoses.json 就是云端 custom_diagnoses。
   两种写法都映射到 icd，本地新增/改编码/删除才会真的推到云端。 */
RESOURCE_TO_TABLE['clinic/custom-diagnoses'] = 'icd';
RESOURCE_TO_TABLE['clinic_custom_diagnoses'] = 'icd';
/* 前端住院证走 /api/his/hospital-certificates（连字符），同步内部资源名是下划线版 */
RESOURCE_TO_TABLE['his/hospital-certificates'] = 'hospital_certificates';

/* 线上 import 只认物理表名，逻辑名 → 物理名映射（取自 export-all 的 tables[].table） */
const ONLINE_TABLE = {
  patients: 'patient_master',
  doctors: 'app_users',
  nurses: 'app_users',
  signatures: 'app_users',
  icd: 'custom_diagnoses',
  drugs: 'his_drug_inventory',
  assessments: 'assessments',
  clinic_records: 'clinic_records',
  emr_templates: 'doc_records',
  emr_docs: 'doc_records',
  departments: 'his_departments',
  settings: 'app_settings',
  assessment_codes: 'assessment_codes',
  inpatients: 'his_inpatients',
  prescriptions: 'his_prescriptions',
  prescription_items: 'his_prescription_items',
  hospital_certificates: 'hospital_certificates',
};

function ensureDir(d) { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); }
function fileFor(resource) {
  return path.join(DATA_DIR, String(resource).replace(/[^A-Za-z0-9_.-]/g, '_') + '.json');
}
/* 队列文件历史上被写成单个 change 对象（{table,action,rows}），导致 queue.push 直接报错、
   所有推送卡住；这里统一兜底成数组。 */
function readQueue_() {
  const raw = readJson(QUEUE_FILE, []);
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.changes)) return raw.changes;
    if (raw.table) return [raw];
  }
  return [];
}

function readJson(file, def) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return def; }
}
function writeJson(file, obj) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}

/* 明确残留到线上的格式测试草稿；线上 RLS 删除修复发布后会清理，本地先不落库。 */
const DEMO_TEMPLATE_IDS = new Set([
  'faeb84e3-22ba-4c1f-8823-87658efb9db3',
  'a58f440f-e204-440d-b3a1-2829bdb556ee',
]);

function isBuiltinTemplateRow_(item) {
  return Boolean(item && String(item.doc_file || item.docFile || '').trim());
}

function isDemoTemplateRow_(item) {
  if (!item) return true;
  const id = String(item.id || '');
  const patientName = String(item.patient_name || item.patientName || '');
  const docName = String(item.doc_name || item.docName || '');
  const patientId = String(item.patient_id || item.patientId || '');
  const html = String(item.rich_html || item.richHtml || '');
  /* 模板库只存 EMRTPL_* 模板；线上 export 若把真实患者文书带进 emr_templates，必须挡掉，避免患者文书混入模板列表。 */
  if (patientName || patientId) return true;
  if (DEMO_TEMPLATE_IDS.has(id)) return true;
  if (patientName === '测试患者' || patientName === '测试医生' || patientName === '猫猫头' || patientName.startsWith('测试') || docName.startsWith('测试')) return true;
  if (!patientName && !patientId) return true;
  if (/^test[_-]?/i.test(patientId)) return true;
  if (/加粗测试内容|复测加粗段落文字|列表项甲/.test(html)) return true;
  return false;
}

/* 模板库历史脏数据归一：线上 doc_records 里混有重复的“术前小结”、空记录和测试文书。
   pull 时先归一化再落盘，避免本地每次同步都被覆盖回 14 条；只保留正文最长的一条，
   不直接删除线上数据。 */
function normalizeTemplateRows(resource, rows) {
  if (String(resource) !== 'emr/templates') return rows;
  const groups = new Map();
  (Array.isArray(rows) ? rows : []).forEach((item) => {
    if (isDemoTemplateRow_(item)) return;
    /* doc_file 指向本地自带版式文件，属于内置模板源快照，不是线上 doc_records 持久化记录，不参与 DB 模板库合并。 */
    if (isBuiltinTemplateRow_(item)) return;
    /* 线上 export-all 会把已软删除的行也导出；deleted_at 有值的一律不落本地模板库 */
    if (item.deleted_at || item.deletedAt) return;
    const file = String(item.doc_file || item.docFile || '');
    const key = file
      ? 'f:' + file
      : 'd:' + String(item.doc_id || item.docId || '') + '|' + String(item.doc_name || item.docName || '');
    const prev = groups.get(key);
    const len = String(item.rich_html || item.richHtml || '').length;
    const prevLen = prev ? String(prev.rich_html || prev.richHtml || '').length : -1;
    if (!prev || len > prevLen) groups.set(key, item);
  });
  return Array.from(groups.values());
}

/* 线上 doc_records 的 snake_case 行映射成本地 /api/emr-docs 使用的 camelCase 结构，
   只保留真实患者文书；模板（EMRTPL_）走 emr/templates，不进入病历库。 */
function normalizeDocRows_(rows) {
  const parseMaybe = (v) => {
    if (typeof v === 'string' && v.trim()) {
      try { return JSON.parse(v); } catch (e) { return v; }
    }
    return v;
  };
  return (Array.isArray(rows) ? rows : [])
    .filter((row) => row && !row.deleted_at && !row.deletedAt)
    .filter((row) => !String(row.doc_id || row.docId || '').startsWith('EMRTPL_'))
    .filter((row) => !isTestSyncRow_('emr_docs', row))
    .map((row) => ({
      id: row.id,
      docId: String(row.doc_id || row.docId || ''),
      docName: row.doc_name || row.docName || '',
      patientId: row.patient_id || row.patientId || '',
      patientName: row.patient_name || row.patientName || '',
      formData: parseMaybe(row.form_data || row.formData) || {},
      doctorName: row.doctor_name || row.doctorName || '',
      doctorSigned: !!(row.doctor_signed ?? row.doctorSigned),
      status: row.status || 'saved',
      createdAt: row._created_at || row.createdAt || '',
      updatedAt: row._updated_at || row.updatedAt || '',
      richHtml: row.rich_html || row.richHtml || '',
    }));
}

/* 线上快照不能直接覆盖本地模板库：用户刚保存、还没推送成功的记录只在本地，
   下一次 pull 会把整表覆盖掉，表现就是“保存成功、重开空白、模板库没有记录”。
   这里按版式文件（或 doc_id+名称）合并，正文更长的记录优先，保证本地新保存不丢。 */
function mergeTemplateRows(localRows, onlineRows) {
  const groups = new Map();
  const add = (item) => {
    if (!item || isDemoTemplateRow_(item)) return;
    if (isBuiltinTemplateRow_(item)) return;
    const file = String(item.doc_file || item.docFile || '');
    const key = file
      ? 'f:' + file
      : 'd:' + String(item.doc_id || item.docId || '') + '|' + String(item.doc_name || item.docName || '');
    if (!key) return;
    const prev = groups.get(key);
    if (!prev) { groups.set(key, item); return; }
    const len = String(item.rich_html || item.richHtml || '').length;
    const prevLen = String(prev.rich_html || prev.richHtml || '').length;
    /* 两边都有正文时保留较新的；本地有正文、线上为空时保留本地 */
    if (len > prevLen) { groups.set(key, item); return; }
    if (len === prevLen) {
      const at = Date.parse(item.updatedAt || item._updated_at || '') || 0;
      const pt = Date.parse(prev.updatedAt || prev._updated_at || '') || 0;
      if (at > pt) groups.set(key, item);
    }
  };
  (Array.isArray(localRows) ? localRows : []).forEach(add);
  (Array.isArray(onlineRows) ? onlineRows : []).forEach(add);
  return Array.from(groups.values());
}

function request(method, url, body, timeoutMs) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const lib = u.protocol === 'https:' ? https : http;
    const payload = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = lib.request({
      protocol: u.protocol, hostname: u.hostname, port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: u.pathname + u.search, method,
      headers: Object.assign({ 'x-sync-token': TOKEN, 'Content-Type': 'application/json; charset=utf-8' },
        payload ? { 'Content-Length': payload.length } : {}),
      timeout: timeoutMs || 60000,
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try { resolve(JSON.parse(text)); } catch (e) { reject(new Error('bad json: ' + text.slice(0, 120))); }
        } else reject(new Error('HTTP ' + res.statusCode + ' ' + text.slice(0, 120)));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    if (payload) req.write(payload);
    req.end();
  });
}

/* ---------- 拉：全量 ---------- */
/* 线上测评有时拿不到云端病历 UUID（本地病历号在云端不存在），
   但提交时会把病历号写进 reliability。拉回本地时按病历号找回本地病历 ID，
   这样门诊病历页的“测评报告”才能显示这份报告。 */
function attachAssessmentRecords_(rows, clinicRecords) {
  const list = Array.isArray(rows) ? rows : [];
  if (!list.some((row) => row && !row.clinic_record_id)) return list;
  const records = Array.isArray(clinicRecords) ? clinicRecords : readJson(fileFor('clinic/records'), []);
  const byNo = new Map();
  records.forEach((record) => {
    if (record && record.record_no) byNo.set(String(record.record_no).trim(), record.id);
  });
  return list.map((row) => {
    if (!row || row.clinic_record_id) return row;
    let reliability = row.reliability;
    if (typeof reliability === 'string') {
      try { reliability = JSON.parse(reliability); } catch (e) { reliability = null; }
    }
    const no = row.clinic_record_no || (reliability && reliability.clinicRecordNo);
    const localId = no ? byNo.get(String(no).trim()) : null;
    return localId ? Object.assign({}, row, { clinic_record_id: localId }) : row;
  });
}

/* 线上 doc_records 同时存放模板与患者文书；export-all 只以 emr_templates
   暴露这张表。这里把真实患者文书单独拆出来，保证另一台电脑登录后也能
   在“历史记录”看到并继续编辑，而不是永远只有本机那几条。 */
function patientDocsFromDocRows_(rows) {
  return normalizeDocRows_(Array.isArray(rows) ? rows : []);
}
function mergeLocalDocs_(cloudDocs) {
  const resource = 'emr/docs';
  const local = readJson(fileFor(resource), []);
  const byId = new Map();
  (Array.isArray(local) ? local : []).forEach((row) => {
    if (row && row.id) byId.set(String(row.id), row);
  });
  (Array.isArray(cloudDocs) ? cloudDocs : []).forEach((row) => {
    if (!row || !row.id) return;
    const id = String(row.id);
    const prev = byId.get(id);
    if (!prev) { byId.set(id, row); return; }
    if (cloudRowIsNewer_(prev, row)) byId.set(id, row);
  });
  const merged = Array.from(byId.values());
  writeJson(fileFor(resource), merged);
  return merged.length;
}

/* ---------- 自定义诊断：云端 → 本地 ----------
   云端 custom_diagnoses 里混着 1 万多条历史批量导入的 ICD 名称（没有添加人），
   这些在本地 ICD 字典里已经有了，不再往"自定义诊断"里灌，否则下拉框被撑爆。
   只接收：①本地已有的同名记录（按名字回填编码/添加人）；②有添加人的自定义诊断。 */
function mergeCustomDiagnoses_(cloudRows) {
  const file = fileFor('clinic_custom_diagnoses');
  const list = readJson(file, []);
  const rows = Array.isArray(list) ? list : [];
  const idxByName = new Map();
  rows.forEach((r, i) => {
    if (r && r.name) idxByName.set(String(r.name).trim(), i);
  });
  let added = 0;
  let updated = 0;
  (Array.isArray(cloudRows) ? cloudRows : []).forEach((c) => {
    if (!c || !c.name) return;
    const name = String(c.name).trim();
    if (!name || /^测试/.test(name)) return;
    const code = c.code != null ? String(c.code).trim() : '';
    const creator = String(c.created_by_name || c.createdByName || '').trim();
    const i = idxByName.has(name) ? idxByName.get(name) : -1;
    if (i < 0) {
      /* 历史批量导入的 ICD 名称有 1 万多条（创建时间集中在 2026-11-16），
         不能一股脑灌进本地自定义诊断；但医生后来在云端新增的诊断
         （创建时间晚于批量导入日）必须落到本地，即使它还没有添加人。 */
      const created = String(c._created_at || c.createdAt || '');
      const isHistoricalImport = !created || created < '2026-11-17';
      if (!creator && isHistoricalImport) return;
      rows.push({
        id: 'cd_' + Date.now().toString(36) + '_' + added,
        cloudId: c.id || '',
        name,
        department: c.department || '',
        code,
        createdBy: c._created_by || '',
        createdByName: creator,
        createdAt: c._created_at || c.createdAt || new Date().toISOString(),
        _cloud: true,
      });
      idxByName.set(name, rows.length - 1);
      added += 1;
      return;
    }
    const cur = rows[i] || {};
    const patch = {};
    if (code && code !== String(cur.code || '')) patch.code = code;
    if (creator && creator !== String(cur.createdByName || '')) patch.createdByName = creator;
    if (c.id && !cur.cloudId) patch.cloudId = c.id;
    if (Object.keys(patch).length) {
      rows[i] = Object.assign({}, cur, patch, { _cloud: true });
      updated += 1;
    }
  });
  if (added || updated) writeJson(file, rows);
  if (added || updated) console.log('[sync] 自定义诊断合并：新增 ' + added + '，更新 ' + updated + '，本地共 ' + rows.length);
  return { added, updated, total: rows.length };
}

async function pullAll(silent) {
  const data = await request('GET', ONLINE_BASE + '/api/sync/export-all');
  const tables = data.tables || {};
  const rawDeptPayload = tables.departments;
  writeJson(path.join(SYNC_DIR, 'online-departments.json'), (rawDeptPayload && rawDeptPayload.rows) || rawDeptPayload || []);
  /* 线上 /api/sync/export-all 个别时候整表返回 0 行（数据其实在库里，changes 接口能读全）。
     这里补一层：export 某表为空时改用 changes?since=0 的同名表数据，并且
     线上为空、本地有数据时绝不拿空数组覆盖本地，避免“打开一次本地数据全没了”。 */
  let changesByLabel = {};
  try {
    const ch = await request('GET', ONLINE_BASE + '/api/sync/changes?since=0');
    (ch.changes || []).forEach((c) => {
      if (c && c.table) changesByLabel[c.table] = c.rows || [];
    });
  } catch (e) {
    console.warn('[sync] changes 兜底失败', e && e.message);
  }
  const LABEL_BY_KEY = {
    patients: 'patient_master',
    doctors: 'app_users',
    nurses: 'app_users (nurse subset)',
    signatures: 'app_users (signature subset)',
    icd: 'custom_diagnoses',
    drugs: 'his_drug_inventory',
    assessments: 'assessments',
    clinic_records: 'clinic_records',
    emr_templates: 'doc_records',
    emr_docs: 'doc_records',
    departments: 'his_departments',
    settings: 'app_settings',
    assessment_codes: 'assessment_codes',
    inpatients: 'his_inpatients',
  };
  const stat = {};
  const clinicPayload = tables.clinic_records;
  const clinicRows = Array.isArray(clinicPayload)
    ? clinicPayload
    : (clinicPayload && Array.isArray(clinicPayload.rows) ? clinicPayload.rows : null);
  /* doc_records 在 export 里以 emr_templates 暴露；先留原始行，循环结束后
     再把真实患者文书并入 emr/docs。 */
  const docPayload = tables.emr_docs || tables.doc_records || tables.emr_templates;
  const rawDocRows = Array.isArray(docPayload)
    ? docPayload
    : (docPayload && Array.isArray(docPayload.rows) ? docPayload.rows : []);
  let cloudRxRows = [];
  let cloudRxItemRows = [];
  let cloudCertRows = [];
  Object.keys(tables).forEach((key) => {
    let payload = tables[key];
    let rows = payload && payload.rows ? payload.rows : [];
    if ((!rows || rows.length === 0) && LABEL_BY_KEY[key]) {
      const alt = changesByLabel[LABEL_BY_KEY[key]];
      if (alt && alt.length) rows = alt;
    }
    const resource = TABLE_TO_RESOURCE[key] || ('sync/' + key);
    /* 处方与明细、住院证单独合并（明细要嵌回处方、本地未推送的行不能被快照冲掉），
       这里先收集原始行，循环结束后统一处理。 */
    if (key === 'prescriptions') { cloudRxRows = rows; return; }
    if (key === 'prescription_items') { cloudRxItemRows = rows; return; }
    if (key === 'hospital_certificates') { cloudCertRows = rows; return; }
    if (key === 'emr_docs') rows = normalizeDocRows_(rows);
    else rows = normalizeTemplateRows(resource, rows).filter((item) => !isTestSyncRow_(key, item));
    if (resource === 'assessments') {
      /* 刚提交的测评先落本地、下一轮才推线上；如果 30s 拉取先到，不能用旧快照把它冲掉，
         否则报告页会 404 或显示“没有记录”。只合并最近 10 分钟、线上还没有的本地测评。 */
      const recentCutoff = Date.now() - 10 * 60 * 1000;
      const cloudIds = new Set(rows.map((r) => String(r && r.id)));
      const localAssess = readJson(fileFor(resource), []);
      localAssess.forEach((r) => {
        if (!r || !r.id || cloudIds.has(String(r.id))) return;
        const created = Date.parse(String(r.createdAt || ''));
        if (Number.isFinite(created) && created >= recentCutoff) {
          rows.push(r);
          cloudIds.add(String(r.id));
        }
      });
      rows = attachAssessmentRecords_(rows, clinicRows);
    }
    /* 患者主档：线上快照覆盖前先剔除本地墓碑，再合并本地新增。
       线上删除失败/延迟时，墓碑保证刷新后不会复活；本地新增（含未推线上的记录）也不会被快照冲掉。 */
    if (key === 'patients') {
      const tombstones = readPatientTombstones_();
      const tombIds = new Set(Object.keys(tombstones));
      const cloudIds = new Set(rows.map((r) => String(r && r.id)));
      const removedIds = new Set();
      tombIds.forEach((id) => {
        if (!cloudIds.has(id)) {
          removedIds.add(id);
          delete tombstones[id];
        }
      });
      writePatientTombstones_(tombstones);
      rows = rows.filter((r) => r && !tombIds.has(String(r.id)));
      const localRows = readJson(fileFor(resource), []);
      /* 云端快照只覆盖它真正有的列：医疗组/床位/入院日期在 patient_master 的
         extra 里，先解包回顶层；其余本地字段（住院号、门诊号数组、状态等）
         保留，避免“保存成功、刷新就没了”。 */
      const localById = new Map();
      (Array.isArray(localRows) ? localRows : []).forEach((r) => {
        if (!r) return;
        if (r.id) localById.set(String(r.id), r);
        if (r.patient_key) localById.set(String(r.patient_key), r);
        if (r.patientKey) localById.set(String(r.patientKey), r);
      });
      rows = rows.map((r) => {
        const key = String((r && r.id) || '');
        const byKey = String((r && (r.patient_key || r.patientKey)) || '');
        const localHit = localById.get(key) || (byKey ? localById.get(byKey) : null);
        return mergeCloudPatientRow_(r, localHit);
      });
      const mergedIds = new Set(rows.map((r) => String(r && r.id)));
      localRows.forEach((r) => {
        if (!r || !r.id) return;
        const id = String(r.id);
        if (tombIds.has(id) || removedIds.has(id)) return;
        if (!mergedIds.has(id)) {
          rows.push(r);
          mergedIds.add(id);
        }
      });
    }
    /* 门诊病历：刚在本地点“生成病历单”的记录线上还没有，pull 快照不能把它覆盖掉，
       否则表现就是“保存成功，但门诊病历列表 0 份”。按 id 合并本地未推送记录。
       已被云端确认过的记录（_cloud_synced）若从线上消失，说明云端已删除，
       本地必须同步移除，否则下一轮兜底推送会把已删病历重新推回线上。 */
    if (resource === 'clinic/records') {
      const cloudIds = new Set(rows.map((r) => String(r && r.id || '')).filter(Boolean));
      rows.forEach((r) => { if (r && r.id) r._cloud_synced = true; });
      const localRows = readJson(fileFor(resource), []);
      (Array.isArray(localRows) ? localRows : []).forEach((r) => {
        if (!r || !r.id) return;
        const id = String(r.id);
        if (cloudIds.has(id)) return;
        if (r._cloud_synced === true) return;
        rows.push(r);
        cloudIds.add(id);
      });
    }
    /* 科室表以本地为准：云端历史重复科室受门诊排班外键限制无法删除，
       若每次拉取都整表覆盖，会把已经合并好的六个精神科病区冲回旧数据。
       本地科室有数据时直接保留本地，云端只作备份，不再反向覆盖。 */
    if (resource === 'his/departments') {
      const localDepts = readJson(fileFor(resource), []);
      if (Array.isArray(localDepts) && localDepts.length > 0) {
        rows = localDepts;
        console.log('[sync] 科室表保留本地版本：', localDepts.length);
      }
    }
    /* 模板库合并本地未推送记录；其他表保持线上快照覆盖 */
    if (resource === 'emr/templates') {
      const local = normalizeTemplateRows(resource, readJson(fileFor(resource), []));
      rows = mergeTemplateRows(local, rows);
    }
    /* 最后一道闸门：线上这张表拉回来是空的、本地却有数据，就不覆盖本地（防数据被空快照冲掉） */
    if ((!rows || rows.length === 0) && LABEL_BY_KEY[key]) {
      const localRows = readJson(fileFor(resource), []);
      const localCount = Array.isArray(localRows) ? localRows.length : 0;
      if (localCount > 0) {
        rows = localRows;
        console.warn('[sync] 线上表为空，保留本地数据：', key, localCount);
      }
    }

    if (resource === 'his/inpatients') {
      const localInp = readJson(fileFor(resource), []);
      rows = mergeInpatientRows_(localInp, rows);
    }
    writeJson(fileFor(resource), rows);
    if (key === 'icd') mergeCustomDiagnoses_(rows);
    stat[key] = rows.length;
    /* 落盘的线上快照缓存也要同步去掉测试行，避免本地磁盘保留测试患者/文书/账号副本。 */
    if (Array.isArray(payload)) tables[key] = rows;
    else if (payload && Array.isArray(payload.rows)) payload.rows = rows;
  });
  /* 处方（含明细）与住院证：云端行还原成本地驼峰结构，明细嵌回 items；
     本地还没推上去的行保留，已被云端确认却消失的行随云端删除。 */
  const localRx = readJson(fileFor('his/prescriptions'), []);
  const mergedRx = mergePrescriptionRows_(cloudRxRows, cloudRxItemRows, localRx);
  writeJson(fileFor('his/prescriptions'), mergedRx);
  stat.prescriptions = mergedRx.length;
  const localCert = readJson(fileFor('his/hospital_certificates'), []);
  const mergedCert = mergeCertificateRows_(cloudCertRows, localCert);
  writeJson(fileFor('his/hospital_certificates'), mergedCert);
  stat.hospital_certificates = mergedCert.length;
  /* 患者文书（非 EMRTPL_）单独落 emr/docs：所有医生、所有电脑都从同一张
     云端 doc_records 拉取；本机较新的记录不会被旧快照覆盖。 */
  const cloudDocs = patientDocsFromDocRows_(rawDocRows);
  if (cloudDocs.length) {
    stat.emr_docs = mergeLocalDocs_(cloudDocs);
  }
  writeJson(path.join(SYNC_DIR, 'online-export.json'), data);
  writeJson(STATE_FILE, { lastPullAt: new Date().toISOString(), serverTime: data.exportedAt || '' });
  if (!silent) console.log('[sync] pullAll done', stat);
  return stat;
}

/* ---------- 拉：增量 ---------- */
function cloudRowIsNewer_(localRow, cloudRow) {
  const tsOf = (r) => {
    if (!r) return 0;
    const raw = r._updated_at || r.updated_at || r.updatedAt || r._created_at || '';
    const t = Date.parse(raw);
    return Number.isFinite(t) ? t : 0;
  };
  return tsOf(cloudRow) >= tsOf(localRow);
}

async function pullChanges() {
  const state = readJson(STATE_FILE, {});
  const since = state.serverTime || '1970-01-01T00:00:00.000Z';
  const data = await request('GET', ONLINE_BASE + '/api/sync/changes?since=' + encodeURIComponent(since));
  if (data.mode === 'snapshot') {
    // 线上暂时只能给快照，命中快照就走全量覆盖
    const stat = await pullAll(true);
    return { mode: 'snapshot', stat };
  }
  const applied = {};
  const clinicChange = (data.changes || []).find((ch) => ch.table === 'clinic_records');
  const batchClinicRows = clinicChange && Array.isArray(clinicChange.rows) ? clinicChange.rows : null;
  (data.changes || []).forEach((ch) => {
    /* 线上 doc_records 同表混放模板和患者文书；按行内容拆开处理。
       患者文书落到 emr/docs，模板仍进 emr/templates，删除同时清理两处。 */
    if (ch.table === 'doc_records' || ch.table === 'emr_docs' || ch.table === 'emr_templates') {
      const rawRows = Array.isArray(ch.rows) ? ch.rows : [];
      const docList = readJson(fileFor('emr/docs'), []);
      const tplList = readJson(fileFor('emr/templates'), []);
      if (ch.action === 'delete') {
        const ids = new Set(rawRows.map((r) => String(r && r.id || '')).filter(Boolean));
        writeJson(fileFor('emr/docs'), (Array.isArray(docList) ? docList : []).filter((r) => !ids.has(String(r && r.id))));
        writeJson(fileFor('emr/templates'), (Array.isArray(tplList) ? tplList : []).filter((r) => !ids.has(String(r && r.id))));
        applied[ch.table] = rawRows.length;
        return;
      }
      const docs = patientDocsFromDocRows_(rawRows);
      if (docs.length) mergeLocalDocs_(docs);
      const tplRows = rawRows.filter((r) => {
        if (!r || isTestSyncRow_('emr_templates', r)) return false;
        const docId = String(r.doc_id || r.docId || '');
        const patientId = String(r.patient_id || r.patientId || '');
        return docId.startsWith('EMRTPL_') && !patientId;
      });
      if (tplRows.length) {
        const merged = mergeTemplateRows(tplList, normalizeTemplateRows('emr/templates', tplRows));
        writeJson(fileFor('emr/templates'), merged);
      }
      applied[ch.table] = rawRows.length;
      return;
    }
    if (ch.table === 'prescriptions' || ch.table === 'prescription_items' || ch.table === 'hospital_certificates') {
      applyRxIncrementalChange_(ch);
      applied[ch.table] = (ch.rows || []).length;
      return;
    }
    /* 线上增量把 custom_diagnoses 作为表名返回，本地要落到 clinic_custom_diagnoses.json */
    if (ch.table === 'custom_diagnoses') {
      mergeCustomDiagnoses_(ch.rows || []);
      applied[ch.table] = (ch.rows || []).length;
      return;
    }
    const resource = TABLE_TO_RESOURCE[ch.table] || ('sync/' + ch.table);
    const list = readJson(fileFor(resource), []);
    const changedRows = ch.table === 'assessments' ? attachAssessmentRecords_(ch.rows || [], batchClinicRows) : (ch.rows || []);
    changedRows.forEach((row) => {
      if (ch.action !== 'delete') {
        if (ch.table === 'emr_templates' && (isBuiltinTemplateRow_(row) || isDemoTemplateRow_(row))) return;
        if (isTestSyncRow_(ch.table, row)) return;
      }
      const localRow = ch.table === 'emr_docs' && ch.action !== 'delete'
        ? normalizeDocRows_([row])[0]
        : row;
      if (!localRow) return;
      let i = -1;
      if (ch.table === 'inpatients') {
        const no = inpatientNoOf_(localRow);
        i = no ? list.findIndex((x) => inpatientNoOf_(x) === no) : -1;
        if (i >= 0) {
          Object.assign(list[i], localRow, { id: list[i].id, inpatientId: list[i].id, inpatientNo: no, inpatient_no: no, _cloud_synced: true });
        }
      } else {
        i = list.findIndex((x) => String(x.id) === String(localRow.id));
      }
      if (ch.action === 'delete') { if (i >= 0) list.splice(i, 1); }
      else if (i >= 0) {
        // 本地刚改、还没推上去的行不能被云端旧版本盖掉
        if (cloudRowIsNewer_(list[i], localRow)) {
          /* 患者行：云端只覆盖它有的列，extra 解包回顶层，其余本地字段保留 */
          list[i] = ch.table === 'patients' ? mergeCloudPatientRow_(localRow, list[i]) : localRow;
        }
      } else list.push(ch.table === 'patients' ? mergeCloudPatientRow_(localRow, null) : localRow);
    });
    writeJson(fileFor(resource), ch.table === 'emr_docs' ? list : normalizeTemplateRows(resource, list));
    applied[ch.table] = (ch.rows || []).length;
  });
  writeJson(STATE_FILE, Object.assign({}, state, { serverTime: data.serverTime || state.serverTime }));
  return { mode: 'changes', applied };
}

/* ---------- 推送字段清洗 ----------
   线上 /api/sync/import 用 rows[0] 的 key 直接做 SQL 列名，而且只接受
   `[a-z][a-z0-9_]`，所以本地行里的 `_created_at` 这类平台审计列会被判成
   invalid column name；camelCase 字段也不是线上物理列。这里按 export-all
   拿到的线上列结构做白名单转换，本地额外字段（admissions、merged_from 等）
   不推送，避免整条队列一直被 400 卡住。 */
const ONLINE_AUDIT_COLUMNS = new Set(['_created_at', '_created_by', '_updated_at', '_updated_by']);

/* 线上 clinic_records 表长期为空时，export-all 里拿不到列结构，清洗就会
   把本地多出来的 camelCase 字段（patient_id / outpatient_no …）一并送上去，
   线上 SQL 直接报“操作失败”。这里内置列白名单（取自云端 schema.ts 的
   clinicRecords 定义），保证门诊病历也能真正上云。 */
const FALLBACK_ONLINE_COLUMNS = {
  /* 患者主档固定列（与云端 patient_master 一致）：不能用本地快照推断，
     快照里被合并过的驼峰/历史字段会造成“invalid/unknown column”整批失败。 */
  patients: ['id', 'patient_key', 'name', 'gender', 'age', 'phone', 'email', 'id_card', 'outpatient_nos', 'inpatient_nos', 'extra', 'deleted_at'],
  inpatients: ['id','inpatient_no','clinic_record_id','patient_name','gender','age','phone','address','id_card','admitting_dept_id','current_dept_id','bed_id','admission_date','discharge_date','status','nursing_grade','diet_type','diagnosis','discharge_diagnosis','days_hospitalized','total_cost','deposit_paid','campus_id'],
  clinic_records: [
    'id', 'record_no', 'patient_name', 'gender', 'age', 'phone', 'department',
    'visit_date', 'chief_complaint', 'present_illness', 'past_history',
    'personal_history', 'family_history', 'physical_exam', 'auxiliary_exam',
    'diagnoses', 'non_drug_treatment', 'health_education', 'prescriptions',
    'doctor_name', 'user_id', 'treatment_plan', 'visit_method', 'cooperation',
    'occupation', 'ethnicity', 'native_place', 'address', 'signature_hidden',
    'education', 'preliminary_impressions', 'auxiliary_exam_specialty_exams',
    'qc_status', 'qc_comment',
  ],
  /* 处方主表（取自云端 schema.ts 的 hisPrescriptions）：本地驼峰字段按下面的
     蛇形列名映射过去，本地多出来的 patientNo/outpatientNo 这类字段不推送。 */
  prescriptions: [
    'id', 'prescription_no', 'prescription_type', 'clinic_record_id', 'inpatient_id',
    'patient_name', 'patient_gender', 'patient_age', 'department', 'diagnosis',
    'prescribing_doctor', 'prescribing_doctor_id', 'total_amount', 'status',
    'billing_status', 'paid_at', 'cashier_name', 'payment_method', 'dispensed_at',
    'pharmacist_name', 'remark',
  ],
  prescription_items: [
    'id', 'prescription_id', 'drug_key', 'drug_name', 'spec_label', 'dosage',
    'frequency', 'route', 'quantity', 'unit', 'unit_price', 'subtotal',
    'duration_days', 'remark', 'sort_order',
  ],
  /* 电子住院证：doctor_signature 云端只有 varchar(500)，本地存的是整张签名图
     base64（单条约 190KB），推送时一律不带，避免整条被拒。 */
  hospital_certificates: [
    'id', 'clinic_record_id', 'patient_name', 'patient_gender', 'patient_age',
    'contact_phone', 'contact_person', 'contact_person_phone', 'preliminary_diagnosis',
    'appointment_department', 'appointment_ward', 'outpatient_date', 'condition',
    'is_daycare', 'deposit_amount', 'apply_department', 'prescribing_doctor_id',
    'prescribing_doctor_name', 'registration_no', 'appointment_bed', 'deleted_at',
  ],
};

/* 云端这些列是 uuid 类型：本地空串、姓名或非 uuid 的旧值直接送上去会整条报错，
   统一转成 null。 */
const ONLINE_UUID_COLUMNS = {
  his_prescriptions: ['id', 'clinic_record_id', 'inpatient_id', 'prescribing_doctor_id'],
  his_prescription_items: ['id', 'prescription_id'],
  hospital_certificates: ['id', 'clinic_record_id', 'prescribing_doctor_id'],
};

function normalizeUuidColumns_(table, row) {
  if (!row || typeof row !== 'object') return row;
  const cols = ONLINE_UUID_COLUMNS[table];
  if (!cols) return row;
  cols.forEach((col) => {
    if (row[col] === undefined) return;
    const v = row[col];
    if (v === null) return;
    if (!isUuid_(String(v))) row[col] = null;
  });
  return row;
}

/* 线上 text[] 列不能直接传 JS 数组：postgres.js 会把数组展开成多个参数，
   报“参数格式错误”。这里按 PostgreSQL 数组字面量 `{...}` 发送，服务端能
   按目标列类型自动转成 text[]。 */
const ONLINE_ARRAY_COLUMNS = {
  patient_master: ['outpatient_nos', 'inpatient_nos'],
  app_users: ['role'],
  clinic_records: ['signature_hidden'],
};

/* 线上 jsonb 列同样不能直接传 JS 对象/数组，统一序列化成 JSON 字符串，
   让 PostgreSQL 按目标列类型转 jsonb。 */
const ONLINE_JSON_COLUMNS = {
  patient_master: ['extra'],
  clinic_records: [
    'physical_exam', 'diagnoses', 'prescriptions', 'treatment_plan',
    'preliminary_impressions', 'auxiliary_exam_specialty_exams',
  ],
  doc_records: ['form_data'],
  assessments: ['answers', 'factor_scores', 'reliability'],
};

function pgArrayLiteral_(list) {
  const items = (Array.isArray(list) ? list : []).map((v) => {
    const s = String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return '"' + s + '"';
  });
  return '{' + items.join(',') + '}';
}

function normalizeArrayColumns_(table, row) {
  if (!row || typeof row !== 'object') return row;
  (ONLINE_ARRAY_COLUMNS[table] || []).forEach((col) => {
    if (Array.isArray(row[col])) row[col] = pgArrayLiteral_(row[col]);
    /* 线上 text[] 列不允许 NULL；本地缺省时送空数组字面量。 */
    else if (row[col] == null) row[col] = '{}';
  });
  return row;
}

function normalizeJsonColumns_(table, row) {
  if (!row || typeof row !== 'object') return row;
  (ONLINE_JSON_COLUMNS[table] || []).forEach((col) => {
    const val = row[col];
    if (val !== null && typeof val === 'object') row[col] = JSON.stringify(val);
  });
  return row;
}

function onlineSchema_() {
  const exp = readJson(path.join(SYNC_DIR, 'online-export.json'), null);
  const schema = {};
  const tables = (exp && exp.tables) || {};
  Object.keys(tables).forEach((logical) => {
    const t = tables[logical];
    const rows = Array.isArray(t) ? t : ((t && t.rows) || []);
    if (Array.isArray(rows) && rows.length && rows[0] && typeof rows[0] === 'object') {
      /* 只认线上物理列名（全小写下划线）；快照可能被本地合并后的驼峰字段污染 */
      schema[logical] = Object.keys(rows[0]).filter((k) => /^[a-z][a-z0-9_]*$/.test(k));
      /* doc_records 表在 export 里叫 emr_templates，但患者文书推送走
         emr_docs；两者物理列完全相同，复用同一份列白名单。 */
      if (logical === 'emr_templates') schema.emr_docs = schema[logical];
    }
  });
  return schema;
}

function snakeCase_(key) {
  return String(key).replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
}

function sanitizeRowForOnline_(row, columns) {
  if (!row || typeof row !== 'object') return null;
  const src = row;
  const out = {};
  if (Array.isArray(columns) && columns.length) {
    columns.forEach((col) => {
      if (ONLINE_AUDIT_COLUMNS.has(col)) return; // 平台自动维护，不作为导入列
      /* 本地在线快照有时被合并后的驼峰行污染（patientKey / admissions …），
         这些不是线上物理列，带上去会 500（PostgreSQL 报列不存在）。 */
      if (!/^[a-z][a-z0-9_]*$/.test(col)) return;
      /* export-all 快照会把平台内部列（如 _cloud_synced）平铺进行里，
         线上物理表并没有这一列，带上就会被判 invalid column name 整条拒收。 */
      if (col === '_cloud_synced' || col === 'cloud_synced') return;
      let val = src[col];
      if (val === undefined) {
        // snake_case 列对应本地 camelCase 字段，例如 patient_key ← patientKey
        const camel = col.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
        if (src[camel] !== undefined) val = src[camel];
      }
      if (val !== undefined) out[col] = val;
    });
    if (out.id === undefined && src.id !== undefined) out.id = src.id;
    return dropHeavyInlineImages_(out);
  }
  /* 没有线上快照时兜底：去掉平台审计列和已知的本地 camelCase 时间列，
     camelCase 统一转 snake_case，至少不会再把 `_created_at` 发上去。 */
  Object.keys(src).forEach((key) => {
    if (ONLINE_AUDIT_COLUMNS.has(key) || key === '_cloud_synced' || key === 'createdAt' || key === 'updatedAt') return;
    const col = snakeCase_(key);
    if (col === 'created_at' || col === 'updated_at') return;
    out[col] = src[key];
  });
  return dropHeavyInlineImages_(out);
}

/* ---------- 患者扩展字段（医疗组 / 床位 / 入院日期）----------
   云端 patient_master 只有 id/patient_key/name/gender/age/phone/email/id_card/
   address/outpatient_nos/inpatient_nos/extra 这些列，没有上级医师、主治医师、
   管床医师、科主任、责任护士、入院日期等列。这些字段以前既没打包进 extra
   上传，拉取时又被整条云端行覆盖，于是表现为“点了保存，返回成功，重新加载又
   变回旧值”。这里做两件事：
   1) 推送：把本地这些字段打包进 patient_master.extra(jsonb) 一起上云；
   2) 拉取：云端行只覆盖它真正有的列，extra 解包回本地字段，其余本地字段保留。 */
const PATIENT_EXTRA_FIELDS = [
  'superiorDoctor', 'attendingDoctor', 'primaryDoctor', 'director', 'primaryNurse',
  'admissionDate', 'bedNo', 'bedId', 'ward', 'department', 'currentDeptId', 'currentDeptName',
  'diagnosis', 'patientType', 'idCard', 'birthDate', 'address', 'status', 'admissions',
  'outpatientNo', 'inpatientNo',
];

function parseJsonObject_(value) {
  if (!value) return {};
  if (typeof value === 'object' && !Array.isArray(value)) return Object.assign({}, value);
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s || s[0] !== '{') return {};
    try {
      const o = JSON.parse(s);
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) { return {}; }
  }
  return {};
}

/** 打包本地患者扩展字段：已有 extra + 顶层字段（空值不覆盖历史值） */
function buildPatientExtra_(row, existingExtra) {
  const extra = Object.assign({}, parseJsonObject_(existingExtra), parseJsonObject_(row && row.extra));
  PATIENT_EXTRA_FIELDS.forEach((key) => {
    const val = row ? row[key] : undefined;
    if (val === undefined || val === null || val === '') return;
    extra[key] = val;
  });
  return extra;
}

/** 把云端患者行合并到本地行：云端有的列以云端为准，extra 解包回顶层，其余本地字段保留 */
function mergeCloudPatientRow_(cloudRow, localRow) {
  const cloud = cloudRow && typeof cloudRow === 'object' ? cloudRow : {};
  const out = Object.assign({}, localRow || {});
  Object.keys(cloud).forEach((key) => {
    if (key === 'extra') return;
    const val = cloud[key];
    if (val === undefined || val === null) return;
    out[key] = val;
  });
  const extra = parseJsonObject_(cloud.extra);
  Object.keys(extra).forEach((key) => {
    const val = extra[key];
    if (val === undefined) return;
    /* 云端空值不覆盖本地已有值：历史遗留的空串会把刚设置的医师/护士清空，
       正是“保存成功、刷新就没了”的直接原因。 */
    if (val === '' && String(out[key] == null ? '' : out[key]).trim() !== '') return;
    out[key] = val;
  });
  out.extra = Object.assign({}, parseJsonObject_(out.extra), extra);
  /* snake_case ↔ camelCase 别名同步，前端读驼峰字段时不会拿到旧值 */
  const ALIAS = {
    patient_key: 'patientKey',
    id_card: 'idCard',
    outpatient_nos: 'outpatientNos',
    inpatient_nos: 'inpatientNos',
  };
  Object.keys(ALIAS).forEach((snake) => {
    if (out[snake] !== undefined) out[ALIAS[snake]] = out[snake];
  });
  if (Array.isArray(out.outpatient_nos) && out.outpatient_nos.length) {
    out.outpatientNo = out.outpatient_nos[0];
    out.outpatient_no = out.outpatient_nos[0];
    if (!out.patientNo) out.patientNo = out.outpatient_nos[0];
    if (!out.patient_no) out.patient_no = out.outpatient_nos[0];
  }
  if (Array.isArray(out.inpatient_nos) && out.inpatient_nos.length) {
    out.inpatientNo = out.inpatient_nos[0];
    out.inpatient_no = out.inpatient_nos[0];
  }
  return out;
}

/* 本地签名图/截图以 data:image/png;base64 内嵌（单张 200KB 以上），
   线上 /api/sync/import 收到这种整行会直接 500 INTERNAL_ERROR，
   表现为账号、文书“一直同步不上去”。这里把超大的内嵌图片列置空，
   文字数据先落库，签名图仍由 signatures 表/本地文件提供。 */
function dropHeavyInlineImages_(row) {
  if (!row || typeof row !== 'object') return row;
  Object.keys(row).forEach((col) => {
    const v = row[col];
    if (typeof v === 'string' && v.slice(0, 11) === 'data:image/' && v.length > 20000) row[col] = null;
  });
  return row;
}

/* 明确保留：虽姓名含“测试”，但绑定唯一真实完成码 GNH2F4MV，清理/同步过滤时不得删除。 */
const REAL_KEEP_ASSESSMENT_IDS = new Set([
  'e55c8e81-a7ba-40af-832a-c25b535ade57',
]);

/* 测评表内明确的自测/昵称账号（“乐可”同时是系统默认医师名，只在测评 user_name 维度过滤，不误伤医师字典）。 */
const TEST_ASSESSMENT_NAMES = new Set(['乐可', '乐乐可可', 'LEKE', '小乖', '李依晗']);
/* 患者主档内明确自测账号（按 id 过滤，避免按同名误删）。 */
const TEST_PATIENT_IDS = new Set([
  '676427aa-f662-4cf7-afcd-9cade385afc2', // 小乖
  'd3389dba-b418-4978-9aa8-644f89345b13', // 乐可(患者)
]);

function isTestSyncRow_(table, row) {
  const name = String(row?.user_name || row?.patient_name || row?.patientName || row?.name || row?.diagnosis_name || row?.diagnosisName || row?.department_name || row?.departmentName || row?.drug_name || row?.drugName || row?.schedule_name || row?.scheduleName || '').trim();
  const key = String(row?.scale_key || '');
  const code = String(row?.code || '');
  const patientId = String(row?.patient_id || row?.patientId || '');
  const username = String(row?.username || '').trim();
  const staffName = String(row?.real_name || row?.realName || row?.doctor_name || row?.doctorName || row?.prescribing_doctor || row?.prescribingDoctor || row?.nurse_name || row?.nurseName || row?.pharmacist_name || row?.pharmacistName || '').trim();
  const email = String(row?.email || '').trim();
  const phone = String(row?.phone || '').trim();
  const raw = JSON.stringify(row || {});
  if (table === 'assessments' && REAL_KEEP_ASSESSMENT_IDS.has(String(row?.id || ''))) return false;
  if (table === 'assessments' && TEST_ASSESSMENT_NAMES.has(name)) return true;
  if (table === 'patients' && TEST_PATIENT_IDS.has(String(row?.id || row?.patient_id || row?.patientId || ''))) return true;
  if (table === 'emr_templates' && isDemoTemplateRow_(row)) return true;
  const exactTestNames = new Set(['t', '测试', '测试患者', '测试医生', '打印测试', '测试用户', '测试甲', '测试者A', '测试者B', '测试员A', '测试员B', '猫猫头', '复测用户', '但是']);
  if (/API_TEST|__TEST|TEST_DELETE_ME/i.test(raw)) return true;
  if (key.startsWith('__TEST') || code.startsWith('TEST')) return true;
  if (exactTestNames.has(name) || name.startsWith('测试') || /^\d+$/.test(name) || /^用户\d+$/.test(name)) return true;
  if (/^test[_-]?/i.test(patientId)) return true;
  if (/^(?:e2etest|yaoshi\d+|test)[-_]?/i.test(username)) return true;
  if (/@test\.com$/i.test(email)) return true;
  if (phone === '13800000001' || phone === '13800138001') return true;
  if (staffName === '测试医生' || staffName.startsWith('测试')) return true;
  if (table === 'assessment_codes' && (name === 't' || name === '测试' || code.startsWith('TEST'))) return true;
  return false;
}

function onlineClinicRecordIds_() {
  const exp = readJson(path.join(SYNC_DIR, 'online-export.json'), null);
  const payload = exp && exp.tables && exp.tables.clinic_records;
  const rows = Array.isArray(payload) ? payload : ((payload && payload.rows) || []);
  return new Set((Array.isArray(rows) ? rows : []).map((r) => String(r && r.id || '')).filter(Boolean));
}

/* ---------- 住院（inpatients）同步：id 与合并规则 ---------- */
/* 云端 his_inpatients.id 是 uuid，本地历史 id 形如 IN_<patientId>_<inpatientNo>。
   推送时用住院号派生稳定 uuid（同一住院号永远同一个 uuid，可重复推送不产生新行），
   本地 id 保持不变，靠 inpatient_no 做两端主键。 */
function stableUuid_(seed) {
  const s = String(seed || '');
  let h1 = 2166136261, h2 = 16777619, h3 = 3735928559, h4 = 2654435769;
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 + c, 2246822519) >>> 0;
    h3 = Math.imul(h3 ^ c, 3266489917) >>> 0;
    h4 = Math.imul(h4 + c, 668265263) >>> 0;
  }
  const hex = (n) => ('00000000' + n.toString(16)).slice(-8);
  const raw = (hex(h1) + hex(h2) + hex(h3) + hex(h4)).split('');
  raw[12] = '4';
  raw[16] = ((parseInt(raw[16], 16) & 3) | 8).toString(16);
  const s32 = raw.join('');
  return s32.slice(0, 8) + '-' + s32.slice(8, 12) + '-' + s32.slice(12, 16) + '-' + s32.slice(16, 20) + '-' + s32.slice(20, 32);
}
function isUuid_(v) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || '').trim());
}
function inpatientNoOf_(row) {
  return String((row && (row.inpatient_no || row.inpatientNo)) || '').trim();
}
/* 云端行 -> 本地 camelCase 形状（前端直接读 camelCase） */
function cloudInpatientToLocal_(row) {
  const no = inpatientNoOf_(row);
  return {
    id: String(row.id || stableUuid_(no)),
    inpatientId: String(row.id || stableUuid_(no)),
    inpatientNo: no,
    inpatient_no: no,
    patientId: String(row.patient_id || ''),
    patient_id: String(row.patient_id || ''),
    patientName: String(row.patient_name || ''),
    patient_name: String(row.patient_name || ''),
    gender: String(row.gender || ''),
    age: String(row.age || ''),
    phone: String(row.phone || ''),
    address: String(row.address || ''),
    idCard: String(row.id_card || ''),
    clinicRecordId: row.clinic_record_id || null,
    admittingDeptId: String(row.admitting_dept_id || ''),
    currentDeptId: String(row.current_dept_id || ''),
    bedId: String(row.bed_id || ''),
    admissionDate: String(row.admission_date || ''),
    dischargeDate: String(row.discharge_date || ''),
    status: String(row.status || 'admitted'),
    nursingGrade: String(row.nursing_grade || ''),
    dietType: String(row.diet_type || ''),
    diagnosis: String(row.diagnosis || ''),
    dischargeDiagnosis: String(row.discharge_diagnosis || ''),
    totalCost: row.total_cost == null ? '' : String(row.total_cost),
    depositPaid: row.deposit_paid == null ? '' : String(row.deposit_paid),
    _online_id: String(row.id || ''),
    _cloud_synced: true,
  };
}
/* 拉取合并：本地为准（本地字段非空就保留），云端补空并新增云端独有住院号 */
function mergeInpatientRows_(localRows, cloudRows) {
  const cloudList = (Array.isArray(cloudRows) ? cloudRows : []).filter((r) => r && inpatientNoOf_(r));
  const cloudNos = new Set(cloudList.map((r) => inpatientNoOf_(r)));
  /* 云端已删除、且本地这条是从云端拉下来的（有 _online_id），本地也删掉；
     本地自己录的（无 _online_id）一律保留，避免把没推上去的新住院冲掉。 */
  const list = (Array.isArray(localRows) ? localRows : [])
    .filter((r) => r && inpatientNoOf_(r))
    .filter((r) => {
      const no = inpatientNoOf_(r);
      if (cloudNos.has(no)) return true;
      const knownByCloud = !!r._online_id || String(r.id || '') === String(stableUuid_(no) || '');
      return !knownByCloud;
    });
  const index = new Map();
  list.forEach((r) => index.set(inpatientNoOf_(r), r));
  cloudList.forEach((raw) => {
    const no = inpatientNoOf_(raw);
    if (!no) return;
    const cloud = cloudInpatientToLocal_(raw);
    const hit = index.get(no);
    if (!hit) {
      index.set(no, cloud);
      list.push(cloud);
      return;
    }
    Object.keys(cloud).forEach((k) => {
      if (k === 'id' || k === 'inpatientId') return;
      const cur = hit[k];
      if (cur === undefined || cur === null || String(cur).trim() === '') hit[k] = cloud[k];
    });
    hit.inpatientNo = no;
    hit.inpatient_no = no;
    hit._online_id = cloud._online_id;
    hit._cloud_synced = true;
  });
  return list;
}
/* 云端科室索引：住院表的外键必须指向云端 his_departments 现存的 id */
function cloudDeptIndex_() {
  /* 用云端科室快照，不能用 online-export.json：那份在合并本地科室后会被本地覆盖。 */
  let rows = readJson(path.join(SYNC_DIR, 'online-departments.json'), null);
  if (!Array.isArray(rows) || !rows.length) {
    const exp = readJson(path.join(SYNC_DIR, 'online-export.json'), null);
    const payload = exp && exp.tables && exp.tables.departments;
    rows = Array.isArray(payload) ? payload : ((payload && payload.rows) || []);
  }
  const byId = new Set();
  const list = [];
  (Array.isArray(rows) ? rows : []).forEach((r) => {
    if (!r || !r.id) return;
    byId.add(String(r.id));
    list.push({ id: String(r.id), name: String(r.name || '').trim() });
  });
  return { byId: byId, list: list };
}
function resolveCloudDeptId_(deptId, deptName, fallback) {
  const idx = cloudDeptIndex_();
  const id = String(deptId || '').trim();
  if (isUuid_(id) && idx.byId.has(id)) return id;
  const name = String(deptName || '').trim();
  if (name) {
    const hit = idx.list.find((d) => d.name === name)
      || idx.list.find((d) => d.name.endsWith('·' + name))
      || idx.list.find((d) => d.name.endsWith(name));
    if (hit) return hit.id;
  }
  return fallback;
}

function normalizeInpatientForOnline_(row) {
  if (!row || typeof row !== 'object') return null;
  const no = inpatientNoOf_(row);
  if (!no) return null;
  let name = String(row.patient_name || row.patientName || '').trim();
  if (!name) {
    const pid = String(row.patient_id || row.patientId || '').trim();
    const patients = readJson(fileFor('his/patients'), []);
    const hit = (Array.isArray(patients) ? patients : []).find((p) => p && String(p.id) === pid);
    name = String((hit && (hit.name || hit.patientName)) || '').trim();
  }
  if (!name) return null;
  const out = Object.assign({}, row);
  /* 已在云端的住院行沿用云端 uuid，避免按住院号唯一键插入冲突 */
  const onlineId = String(row._online_id || '').trim();
  out.id = isUuid_(onlineId) ? onlineId : stableUuid_(no);
  out.inpatient_no = no;
  out.patient_name = name;
  const status = String(row.status || '').trim();
  out.status = status === 'discharged' ? 'discharged' : 'admitted';
  ['clinic_record_id', 'admitting_dept_id', 'current_dept_id', 'bed_id', 'campus_id'].forEach((col) => {
    const camel = col.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
    const v = String(row[col] || row[camel] || '').trim();
    out[col] = isUuid_(v) ? v : null;
  });
  /* 云端 his_inpatients 的 admitting_dept_id / current_dept_id 是 NOT NULL 且有外键，
     本地凭 uuid 猜容易命中云端已删科室：统一按云端科室表现校验，再按病区名兜底。 */
  const fallbackDept = '5acbc9a3-b3b0-4a24-b011-8c4825eb0d47';
  const deptNameForRow = String(row.currentDeptName || row.current_dept_name || row.ward || row.admittingDeptName || '').trim();
  out.admitting_dept_id = resolveCloudDeptId_(out.admitting_dept_id, String(row.admittingDeptName || row.admitting_dept_name || deptNameForRow).trim(), fallbackDept);
  out.current_dept_id = resolveCloudDeptId_(out.current_dept_id, deptNameForRow, fallbackDept);
  ['total_cost', 'deposit_paid', 'days_hospitalized'].forEach((col) => {
    const camel = col.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
    const raw = out[col] !== undefined ? out[col] : out[camel];
    if (raw === '' || raw === undefined) out[col] = null;
    else out[col] = raw;
  });
  const adm = String(row.admission_date || row.admissionDate || '').trim();
  out.admission_date = adm || null;
  const dis = String(row.discharge_date || row.dischargeDate || '').trim();
  out.discharge_date = dis || null;
  return out;
}

/* 电子住院证的登记号：云端 required + unique。本地住院证没有这个号，
   按「ZY + 开单日期 + id 哈希 4 位」生成，同一张证每次推送都是同一个号，重试不会变。 */
function stableRegistrationNo_(id, createdAt) {
  const day = String(createdAt || '').slice(0, 10).replace(/-/g, '') || new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const seed = String(id || '') + day;
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) % 10000;
  return 'ZY' + day + String(h).padStart(4, '0');
}

/* 本地处方把药品明细嵌套在 items 里，云端是独立子表 his_prescription_items。
   推送前拆成两条 change：主表（去掉 items）+ 明细表（prescription_id 指回主表）。 */
function expandNestedPrescriptionRows_(changes) {
  const out = [];
  (Array.isArray(changes) ? changes : []).forEach((ch) => {
    if (!ch || ch.table !== 'prescriptions') { if (ch) out.push(ch); return; }
    const itemRows = [];
    const rows = (ch.rows || []).map((r) => {
      if (!r || typeof r !== 'object') return r;
      const copy = Object.assign({}, r);
      const list = Array.isArray(copy.items)
        ? copy.items
        : (Array.isArray(copy.prescriptionItems) ? copy.prescriptionItems : []);
      delete copy.items;
      delete copy.prescriptionItems;
      list.forEach((it, idx) => {
        if (!it || typeof it !== 'object') return;
        itemRows.push(Object.assign({}, it, {
          prescription_id: it.prescriptionId || it.prescription_id || copy.id,
          sort_order: it.sortOrder != null ? it.sortOrder : idx,
        }));
      });
      return copy;
    });
    out.push(Object.assign({}, ch, { rows }));
    if (itemRows.length && (ch.action || 'upsert') === 'upsert') {
      out.push({ table: 'prescription_items', action: 'upsert', rows: itemRows, at: ch.at });
    }
  });
  return out;
}

/* 云端 → 本地的字段还原（云端是蛇形、本地是驼峰、金额是数字） */
function numOf_(v, def) {
  const n = Number(v);
  return Number.isFinite(n) ? n : (def === undefined ? 0 : def);
}

function cloudPrescriptionToLocal_(row) {
  if (!row) return null;
  const id = String(row.id || '');
  if (!id) return null;
  return {
    id,
    prescriptionNo: row.prescription_no || row.prescriptionNo || '',
    prescriptionType: row.prescription_type || row.prescriptionType || 'outpatient',
    clinicRecordId: row.clinic_record_id || row.clinicRecordId || '',
    inpatientId: row.inpatient_id || row.inpatientId || '',
    patientName: row.patient_name || row.patientName || '',
    patientGender: row.patient_gender || row.patientGender || '',
    patientAge: row.patient_age || row.patientAge || '',
    department: row.department || '',
    diagnosis: row.diagnosis || '',
    prescribingDoctor: row.prescribing_doctor || row.prescribingDoctor || '',
    totalAmount: numOf_(row.total_amount != null ? row.total_amount : row.totalAmount, 0),
    status: row.status || 'draft',
    billingStatus: row.billing_status || row.billingStatus || 'unbilled',
    paidAt: row.paid_at || row.paidAt || '',
    cashierName: row.cashier_name || row.cashierName || '',
    paymentMethod: row.payment_method || row.paymentMethod || 'self_pay',
    dispensedAt: row.dispensed_at || row.dispensedAt || '',
    pharmacistName: row.pharmacist_name || row.pharmacistName || '',
    remark: row.remark || '',
    items: [],
    createdAt: row._created_at || row.createdAt || '',
    updatedAt: row._updated_at || row.updatedAt || '',
    _cloud_synced: true,
  };
}

function cloudPrescriptionItemToLocal_(row) {
  if (!row) return null;
  const id = String(row.id || '');
  if (!id) return null;
  return {
    id,
    prescriptionId: row.prescription_id || row.prescriptionId || '',
    drugKey: row.drug_key || row.drugKey || '',
    drugName: row.drug_name || row.drugName || '',
    specLabel: row.spec_label || row.specLabel || '',
    dosage: row.dosage || '',
    frequency: row.frequency || '',
    route: row.route || '',
    quantity: numOf_(row.quantity, 1),
    unit: row.unit || '',
    unitPrice: numOf_(row.unit_price != null ? row.unit_price : row.unitPrice, 0),
    subtotal: numOf_(row.subtotal, 0),
    durationDays: numOf_(row.duration_days != null ? row.duration_days : row.durationDays, 0),
    remark: row.remark || '',
    sortOrder: numOf_(row.sort_order != null ? row.sort_order : row.sortOrder, 0),
  };
}

function cloudCertificateToLocal_(row) {
  if (!row) return null;
  const id = String(row.id || '');
  if (!id) return null;
  return {
    id,
    createdAt: row._created_at || row.createdAt || '',
    updatedAt: row._updated_at || row.updatedAt || '',
    registrationNo: row.registration_no || row.registrationNo || '',
    clinicRecordId: row.clinic_record_id || row.clinicRecordId || '',
    patientName: row.patient_name || row.patientName || '',
    patientGender: row.patient_gender || row.patientGender || '',
    patientAge: row.patient_age || row.patientAge || '',
    contactPhone: row.contact_phone || row.contactPhone || '',
    contactPerson: row.contact_person || row.contactPerson || '',
    contactPersonPhone: row.contact_person_phone || row.contactPersonPhone || '',
    preliminaryDiagnosis: row.preliminary_diagnosis || row.preliminaryDiagnosis || '',
    appointmentDepartment: row.appointment_department || row.appointmentDepartment || '',
    appointmentWard: row.appointment_ward || row.appointmentWard || '',
    outpatientDate: row.outpatient_date || row.outpatientDate || '',
    condition: row.condition || 'normal',
    isDaycare: row.is_daycare === true || row.isDaycare === true,
    depositAmount: numOf_(row.deposit_amount != null ? row.deposit_amount : row.depositAmount, 0),
    applyDepartment: row.apply_department || row.applyDepartment || '',
    prescribingDoctorId: row.prescribing_doctor_id || row.prescribingDoctorId || '',
    prescribingDoctorName: row.prescribing_doctor_name || row.prescribingDoctorName || '',
    appointmentBed: row.appointment_bed || row.appointmentBed || '',
    _cloud_synced: true,
  };
}

/* 处方合并：云端行 + 本地行（本地还没有推上去的不能被快照冲掉），明细按 prescription_id 归并 */
function mergePrescriptionRows_(cloudRows, cloudItemRows, localRows) {
  const itemsByRx = new Map();
  (Array.isArray(cloudItemRows) ? cloudItemRows : []).forEach((raw) => {
    const it = cloudPrescriptionItemToLocal_(raw);
    if (!it) return;
    const list = itemsByRx.get(String(it.prescriptionId)) || [];
    list.push(it);
    itemsByRx.set(String(it.prescriptionId), list);
  });
  const list = [];
  const seen = new Set();
  (Array.isArray(cloudRows) ? cloudRows : []).forEach((raw) => {
    const rx = cloudPrescriptionToLocal_(raw);
    if (!rx) return;
    rx.items = itemsByRx.get(String(rx.id)) || [];
    seen.add(String(rx.id));
    list.push(rx);
  });
  (Array.isArray(localRows) ? localRows : []).forEach((r) => {
    if (!r || !r.id) return;
    const id = String(r.id);
    if (seen.has(id)) return;
    /* 云端确认过（_cloud_synced）却从线上消失 → 云端已删，本地同步移除 */
    if (r._cloud_synced === true) return;
    list.push(r);
    seen.add(id);
  });
  return list;
}

function mergeCertificateRows_(cloudRows, localRows) {
  const list = [];
  const seen = new Set();
  (Array.isArray(cloudRows) ? cloudRows : []).forEach((raw) => {
    const cert = cloudCertificateToLocal_(raw);
    if (!cert) return;
    seen.add(String(cert.id));
    list.push(cert);
  });
  (Array.isArray(localRows) ? localRows : []).forEach((r) => {
    if (!r || !r.id) return;
    const id = String(r.id);
    if (seen.has(id)) return;
    if (r._cloud_synced === true) return;
    list.push(r);
    seen.add(id);
  });
  return list;
}

/* 增量拉取里的处方/明细/住院证：还原字段后按 id 合并进本地文件 */
function applyRxIncrementalChange_(ch) {
  const rows = Array.isArray(ch.rows) ? ch.rows : [];
  if (ch.table === 'prescriptions') {
    const list = readJson(fileFor('his/prescriptions'), []);
    rows.forEach((raw) => {
      const rx = cloudPrescriptionToLocal_(raw);
      if (!rx) return;
      const i = list.findIndex((x) => String(x && x.id) === String(rx.id));
      if (ch.action === 'delete') { if (i >= 0) list.splice(i, 1); return; }
      if (i >= 0) {
        const keepItems = Array.isArray(list[i].items) ? list[i].items : [];
        list[i] = Object.assign(rx, { items: keepItems.length ? keepItems : rx.items });
      } else {
        list.push(rx);
      }
    });
    writeJson(fileFor('his/prescriptions'), list);
    return;
  }
  if (ch.table === 'prescription_items') {
    const list = readJson(fileFor('his/prescriptions'), []);
    const deleted = new Set(rows.map((r) => String((r && r.id) || '')).filter(Boolean));
    rows.forEach((raw) => {
      const it = cloudPrescriptionItemToLocal_(raw);
      if (!it) return;
      const rx = list.find((x) => String(x && x.id) === String(it.prescriptionId));
      if (!rx) return;
      const items = Array.isArray(rx.items) ? rx.items : [];
      if (ch.action === 'delete') { rx.items = items.filter((x) => !deleted.has(String(x && x.id))); return; }
      const k = items.findIndex((x) => String(x && x.id) === String(it.id));
      if (k >= 0) items[k] = it; else items.push(it);
      items.sort((a, b) => numOf_(a && a.sortOrder, 0) - numOf_(b && b.sortOrder, 0));
      rx.items = items;
    });
    writeJson(fileFor('his/prescriptions'), list);
    return;
  }
  if (ch.table === 'hospital_certificates') {
    const list = readJson(fileFor('his/hospital_certificates'), []);
    rows.forEach((raw) => {
      const cert = cloudCertificateToLocal_(raw);
      if (!cert) return;
      const i = list.findIndex((x) => String(x && x.id) === String(cert.id));
      if (ch.action === 'delete') { if (i >= 0) list.splice(i, 1); return; }
      if (i >= 0) list[i] = Object.assign({}, list[i], cert); else list.push(cert);
    });
    writeJson(fileFor('his/hospital_certificates'), list);
  }
}

function sanitizeChanges_(changes, schema) {  const onlineClinicIds = onlineClinicRecordIds_();
  return changes.map((ch) => {
    const columns = (ch.table === 'inpatients' ? FALLBACK_ONLINE_COLUMNS.inpatients : null)
      || FALLBACK_ONLINE_COLUMNS[ch.table]
      || schema[ch.table];
    const onlineTable = ONLINE_TABLE[ch.table] || ch.table;
    const rows = (ch.rows || [])
      .filter((r) => r && !(ch.table === 'emr_templates' && isBuiltinTemplateRow_(r)))
      .filter((r) => r && !isTestSyncRow_(ch.table, r))
      /* 本地演示病历可能没有病历号/就诊日期，线上必填约束会拒掉整批；
         这类行只保留在本地，不参与推送。删除动作只带 id，跳过此校验。 */
      .filter((r) => ch.action === 'delete' || ch.table !== 'clinic_records' || (
        String(r.record_no || r.recordNo || '').trim() &&
        String(r.visit_date || r.visitDate || '').trim() &&
        String(r.doctor_name || r.doctorName || '').trim()
      ))
      /* 测评挂的病历只存在于本地、线上没有同 id 时，整行推送会被线上
         关联约束拒绝；跳过这类行，避免一条脏数据卡住全部测评。 */
      .filter((r) => {
        if (ch.table !== 'assessments') return true;
        const link = String(r.clinic_record_id || r.clinicRecordId || '').trim();
        return !link || onlineClinicIds.has(link);
      })

      .map((r) => {
        if (ch.table === 'inpatients' && ch.action !== 'delete') return normalizeInpatientForOnline_(r);
        /* 住院证：登记号云端必填唯一，本地没有就按 id 稳定生成；病历号在云端不存在时
           该外键会让整条被拒，改成 null（住院证本身不依赖病历号也能上云）。 */
        if (ch.table === 'hospital_certificates' && ch.action !== 'delete' && r) {
          const out = Object.assign({}, r);
          if (!String(out.registration_no || out.registrationNo || '').trim()) {
            out.registration_no = stableRegistrationNo_(out.id, out.created_at || out.createdAt);
          }
          const link = String(out.clinic_record_id || out.clinicRecordId || '').trim();
          if (link && !onlineClinicIds.has(link)) out.clinic_record_id = null;
          return out;
        }
        if (ch.table === 'prescriptions' && ch.action !== 'delete' && r) {
          const out = Object.assign({}, r);
          const link = String(out.clinic_record_id || out.clinicRecordId || '').trim();
          if (link && !onlineClinicIds.has(link)) out.clinic_record_id = null;
          return out;
        }
        /* 病历号/就诊日期/医师名是线上必填，本地历史病历可能缺；
           这里按规则补齐而不是整条丢弃，避免本地 5 条门诊病历永远上不了云。 */
        if (ch.table === 'clinic_records' && ch.action !== 'delete' && r) {
          const out = Object.assign({}, r);
          if (!String(out.record_no || '').trim()) {
            const d = new Date();
            const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
            out.record_no = `MZ${ymd}${String(Math.floor(Math.random() * 9000) + 1000)}`;
          }
          if (!String(out.visit_date || '').trim()) {
            out.visit_date = String(out._created_at || new Date().toISOString()).slice(0, 10);
          }
          if (!String(out.doctor_name || '').trim()) out.doctor_name = '乐可';
          /* 线上 qc_status 是 NOT NULL：本地老病历没有这个字段，直接推会被整条拒绝。 */
          if (!String(out.qc_status || '').trim()) out.qc_status = 'pending';
          return out;
        }
        return r;
      })
      /* 患者姓名是线上 NOT NULL，缺了就推不上去；整份空白（没有主诉/现病史/诊断/处方）的
         半成品病历也不推，避免线上多出一堆空病历。 */
      .filter((r) => {
        if (ch.action === 'delete' || ch.table !== 'clinic_records') return true;
        if (!String(r.patient_name || r.patientName || '').trim()) return false;
        const hasContent = [
          r.chief_complaint, r.present_illness, r.non_drug_treatment, r.health_education,
        ].some((v) => String(v || '').trim()) ||
          (Array.isArray(r.diagnoses) ? r.diagnoses.length > 0 : false) ||
          (Array.isArray(r.prescriptions) ? r.prescriptions.length > 0 : false);
        return hasContent;
      })
      /* 处方/住院证的患者姓名在云端都是 NOT NULL：没有姓名的本地草稿只留本地，不推。 */
      .filter((r) => {
        if (ch.action === 'delete') return true;
        if (ch.table !== 'prescriptions' && ch.table !== 'hospital_certificates') return true;
        return Boolean(String(r.patient_name || r.patientName || '').trim());
      })
      .map((r) => {
        const clean = sanitizeRowForOnline_(r, columns);
        /* app_users 的 username 是 NOT NULL。云端快照缺少该列时，
           sanitize 会把它裁掉；签名/护士的局部行必须把原始 username 补回，
           否则单行推送会整批失败。 */
        if (onlineTable === 'app_users' && clean && clean.username == null) {
          const orig = (ch.rows || []).find((x) => x && String(x.id) === String(r.id));
          if (orig && orig.username != null && String(orig.username).trim()) clean.username = String(orig.username).trim();
        }
        /* 账号启用/停用以云端为唯一权威：本地推送账号表时不能把 is_active 带上去，
           否则本地这份 is_active=true 会把管理员在云端停用的账号又“自动启用”，
           表现就是网页版停用了、登录还能进。 */
        if (onlineTable === 'app_users' && clean) {
          delete clean.is_active;
          delete clean.isActive;
        }
        /* 医疗组、床位、入院日期这些 patient_master 没有列的字段打包进 extra，
           否则会被列白名单裁掉，云端永远拿不到（表现为保存后又变回旧值）。 */
        if (onlineTable === 'patient_master' && clean) {
          const extra = buildPatientExtra_(r, clean.extra);
          if (Object.keys(extra).length) clean.extra = extra;
        }
        return normalizeJsonColumns_(onlineTable, normalizeArrayColumns_(onlineTable, normalizeUuidColumns_(onlineTable, clean)));
      })
      .map((r) => {
        /* 线上 doc_records 的 qc_status 是 NOT NULL；本地同意书/病程老记录
           不带这个字段，不补默认值会被整条拒绝（表现为“保存成功但云端没有”）。 */
        if (ch.action !== 'delete' && onlineTable === 'doc_records' && r) {
          if (!String(r.qc_status || '').trim()) r.qc_status = 'pending';
        }
        return r;
      })
      .filter((r) => r && r.id !== undefined && r.id !== '' && !isTestSyncRow_(ch.table, r));
    /* patient_master 的业务唯一键是 patient_key，而 import 的 ON CONFLICT 用的是 id。
       本地 id 与云端 id 不一致时，插入会撞 patient_key 唯一约束，整批 500
       （表现就是患者保存一直同步不上去）。这里按患者键对齐云端现存 id，
       并按 id 去重，避免同一批里同一患者出现两次。 */
    let finalRows = rows;
    if (onlineTable === 'patient_master' && ch.action !== 'delete') {
      const cloudIdx = patientMasterIdIndex_();
      const byId = new Map();
      rows.forEach((r) => {
        if (!r || !r.id) return;
        const key = String(r.patient_key || r.patientKey || '').trim();
        const cloudId = key ? cloudIdx.get(key) : '';
        if (cloudId) r.id = cloudId;
        byId.set(String(r.id), r);
      });
      finalRows = Array.from(byId.values());
    }
    return Object.assign({}, ch, { rows: finalRows });
  }).filter((ch) => ch.rows.length > 0);
}

/* 云端 patient_master 现存 patient_key → id 索引（来自最近一次 export-all 快照） */
function patientMasterIdIndex_() {
  const idx = new Map();
  const exp = readJson(path.join(SYNC_DIR, 'online-export.json'), null);
  const payload = exp && exp.tables && exp.tables.patients;
  const rows = Array.isArray(payload) ? payload : ((payload && payload.rows) || []);
  (Array.isArray(rows) ? rows : []).forEach((r) => {
    if (!r) return;
    const key = String(r.patient_key || r.patientKey || '').trim();
    if (key && r.id) idx.set(key, String(r.id));
  });
  return idx;
}

/* ---------- 推：本地改动入队 ---------- */
function enqueue(resource, list) {
  const table = RESOURCE_TO_TABLE[resource];
  if (!table) return;                 // 未纳入同步的资源不动
  const rows = table === 'emr_templates'
    ? (Array.isArray(list) ? list : []).filter((item) => !isBuiltinTemplateRow_(item) && !isDemoTemplateRow_(item))
    : list;
  if (!Array.isArray(rows) || rows.length === 0) return;
  const queue = readQueue_();
  queue.push({ table, action: 'upsert', rows, at: new Date().toISOString() });
  writeJson(QUEUE_FILE, queue);
}

/* 本地删除也要推到线上：只传 id，import 走 action=delete。 */
function enqueueDelete(resource, idList) {
  const table = RESOURCE_TO_TABLE[resource];
  if (!table || !idList || !idList.length) return;
  if (table === 'patients') {
    const tombstones = readPatientTombstones_();
    const now = new Date().toISOString();
    idList.forEach((id) => { if (id) tombstones[String(id)] = now; });
    writePatientTombstones_(tombstones);
  }
  const queue = readQueue_();
  queue.push({ table, action: 'delete', rows: idList.map((id) => ({ id })), at: new Date().toISOString() });
  writeJson(QUEUE_FILE, queue);
}

/* ---------- 推：冲刷队列（离线则保留） ---------- */
let flushing = false;
async function flush() {
  if (flushing) return { skipped: true };
  flushing = true;
  try {
    const queue = readQueue_();
    if (!queue.length) return { applied: 0 };
    // 同一张表同一动作只送最后一次全量，避免队列膨胀；删除与新增分开保留，
    // 否则“先删后增”时最后一次 upsert 会把待删除 id 挤掉，线上旧记录继续存在。
    const byKey = {};
    queue.forEach((c) => {
      const action = c.action || 'upsert';
      const key = c.table + '|' + action;
      if (action === 'delete' && byKey[key]) {
        const ids = new Set((byKey[key].rows || []).map((r) => String(r.id)));
        (c.rows || []).forEach((r) => { if (r && !ids.has(String(r.id))) byKey[key].rows.push(r); });
      } else {
        byKey[key] = c;
      }
    });
    const schema = onlineSchema_();
    /* 先用线上快照的列白名单清洗，再按 500 行分片；否则一条带
       `_created_at` 或 camelCase 多余字段的行会让整批 400。 */
    const changes = sanitizeChanges_(expandNestedPrescriptionRows_(Object.keys(byKey).map((k) => byKey[k])), schema);
    if (!changes.length) {
      writeJson(QUEUE_FILE, []);
      console.log('[sync] flush skipped: no importable rows');
      return { applied: 0, skipped: true };
    }
    /* 线上有 body 体积上限（约 1MB），大表按 500 行一批分片推送。
       每张表独立推送：某张表因线上权限/约束失败时，不影响患者主档、
       病历等其他表先落库；失败的这张表保留在队列里下次重试。 */
    let applied = 0;
    const errors = [];
    const blockedTables = new Set();
    /* 单条脏行（线上必填/约束不满足）会让整批 500，导致同表其他正常病历
       永远上不了云。这里整批失败时自动降级为逐行推送：先让能进的行进云，
       只把真正失败的行留在队列，下次继续重试。 */
    const failedRows = {};
    for (const ch of changes) {
      const physical = ONLINE_TABLE[ch.table] || ch.table;
      const rows = ch.rows || [];
      const key = ch.table + '|' + (ch.action || 'upsert');
      let tableApplied = 0;
      const bad = [];
      let skipTable = false;
      for (let i = 0; i < rows.length; i += 500) {
        if (skipTable) break;
        const slice = rows.slice(i, i + 500);
        const chunk = { table: physical, action: ch.action || 'upsert', rows: slice };
        try {
          const r = await request('POST', ONLINE_BASE + '/api/sync/import', { token: TOKEN, changes: [chunk] });
          tableApplied += r.applied || 0;
          const failedRowsResp = Array.isArray(r.failedRows) ? r.failedRows : [];
          if (r.failed || failedRowsResp.length) {
            /* 线上返回 201 但整行被约束拒绝时会带 failedRows；不能当成成功把
               队列清空，否则这条文书永远不会出现在其他医生电脑上。 */
            const failedIds = new Set(failedRowsResp.map((x) => String(x && x.id)).filter(Boolean));
            slice.forEach((row) => {
              if (!failedIds.size || failedIds.has(String(row.id))) bad.push(row);
            });
            failedRowsResp.forEach((x) => errors.push(ch.table + ': ' + (x && x.error || '线上拒绝')));
          }
          continue;
        } catch (e) {
          if (ch.table === 'emr_templates' && String(e.message).includes('权限不足')) {
            blockedTables.add(ch.table);
            console.warn('[sync] 模板表线上只读，本次丢弃待推送模板，保留本地模板库：' + e.message);
            skipTable = true;
            break;
          }
          for (const row of slice) {
            try {
              const r1 = await request('POST', ONLINE_BASE + '/api/sync/import', { token: TOKEN, changes: [{ table: physical, action: chunk.action, rows: [row] }] });
              tableApplied += r1.applied || 0;
              if (r1.failed || (Array.isArray(r1.failedRows) && r1.failedRows.length)) {
                bad.push(row);
                const msg = (r1.failedRows && r1.failedRows[0] && r1.failedRows[0].error) || '线上拒绝';
                errors.push(ch.table + ': ' + msg);
                console.warn('[sync] 表 ' + ch.table + ' 单行被线上拒绝：' + msg);
              }
            } catch (e2) {
              bad.push(row);
              errors.push(ch.table + ': ' + e2.message);
              console.warn('[sync] 表 ' + ch.table + ' 单行推送失败，已跳过该行：' + e2.message);
            }
          }
        }
      }
      applied += tableApplied;
      if (bad.length) failedRows[key] = bad;
    }
    const remaining = Object.keys(byKey)
      .map((k) => {
        const c = byKey[k];
        const key = c.table + '|' + (c.action || 'upsert');
        if (!failedRows[key]) return null;
        return { table: c.table, action: c.action || 'upsert', rows: failedRows[key], at: c.at };
      })
      .filter(Boolean);
    writeJson(QUEUE_FILE, remaining);
    if (errors.length) {
      return { applied, errors, error: errors.join('；'), blocked: Array.from(blockedTables) };
    }
    console.log('[sync] flush ok applied=' + applied + (blockedTables.size ? '（模板表只读已跳过）' : ''));
    return { applied };
  } catch (e) {
    console.warn('[sync] flush 失败，改动留在本地队列等待重发：' + e.message);
    return { error: e.message };
  } finally {
    flushing = false;
  }
}

/* 业务表文件指纹兜底推送：clinic_records / assessments 一变就整表入队一次 */
const WATCHED_TABLES = [
  ['clinic/records', 'clinic_records.json'],
  ['assessments', 'assessments.json'],
  /* 患者主档与住院记录有的保存路径没走 writeStore（导入、转床、出院等），
     只靠入队会漏推，表现为“本地有、云端没有”。按文件指纹兜底整表补推。 */
  ['his/patients', 'his_patients.json'],
  ['his/inpatients', 'his_inpatients.json'],
  /* 文书保存后即使某些页面没走 writeStore，也能按文件指纹补推云端，
     其他医生电脑下一轮就能拉到。 */
  ['emr/docs', 'emr_docs.json'],
  /* 处方/住院证：门诊、收费、药房几条保存路径不完全走 writeStore，
     按文件指纹整表兜底补推，云端患者端才不会漏看单子。 */
  ['his/prescriptions', 'his_prescriptions.json'],
  ['his/hospital_certificates', 'his_hospital_certificates.json'],
];
const WATCH_HASH_FILE = path.join(SYNC_DIR, 'watched-fingerprint.json');
let pendingFingerprint_ = null;

function fingerprintOf_(file) {
  try {
    const st = fs.statSync(file);
    return String(st.size) + ':' + String(Math.round(st.mtimeMs));
  } catch (e) {
    return '';
  }
}

function enqueueChangedBusinessTables_() {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(WATCH_HASH_FILE, 'utf8')) || {}; } catch (e) { saved = {}; }
  let pushed = 0;
  const next = Object.assign({}, saved);
  let changed = false;
  WATCHED_TABLES.forEach(([resource, name]) => {
    const file = path.join(DATA_DIR, name);
    const fp = fingerprintOf_(file);
    if (!fp || fp === saved[name]) return;
    let rows = [];
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      rows = Array.isArray(raw) ? raw : ((raw && raw.rows) || []);
    } catch (e) { rows = []; }
    if (rows.length) {
      try {
        enqueue(resource, rows);
        pushed += 1;
      } catch (e) { }
    }
    next[name] = fp;
    changed = true;
  });
  if (changed) pendingFingerprint_ = next;
  return pushed;
}

function commitBusinessTableHash_() {
  if (!pendingFingerprint_) return;
  writeJson(WATCH_HASH_FILE, pendingFingerprint_);
  pendingFingerprint_ = null;
}

/* 拉取会把云端数据合并写回本地文件，文件 mtime 一变，指纹兜底就会误判成
   “本地又改了”，下一轮把整表再推上去，形成 推→拉→重写→再推 的死循环。
   拉取完成后把当前指纹记为基线，避免自己拉回来的数据再被自己推一遍。 */
function syncWatchedFingerprints_() {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(WATCH_HASH_FILE, 'utf8')) || {}; } catch (e) { saved = {}; }
  WATCHED_TABLES.forEach(([, name]) => {
    const fp = fingerprintOf_(path.join(DATA_DIR, name));
    if (fp) saved[name] = fp;
  });
  writeJson(WATCH_HASH_FILE, saved);
  pendingFingerprint_ = null;
}

function start(intervalMs) {
  ensureDir(SYNC_DIR);
  /* 线上 /api/sync/changes 目前只返回整库快照（约 10MB），每 30s 拉一次太重。
     推送保持 30s，拉取降为每 5 分钟一次（首轮立即拉一次）。 */
  let pullTicks = 0;
  const tick = async () => {
    /* 兜底补推：有些保存路径绕过了 writeStore（或写入时同步被临时关闭），
       队列里看不到新病历/新测评。这里按文件指纹比对，文件一变就把整表入队，
       upsert 按 id 幂等，推成功后记录指纹，不会每轮重复推。 */
    let pushedByWatcher = 0;
    try { pushedByWatcher = enqueueChangedBusinessTables_(); } catch (e) { }
    let flushResult = null;
    try { flushResult = await flush(); } catch (e) { }
    if (pushedByWatcher && flushResult && !(flushResult.errors && flushResult.errors.length)) {
      try { commitBusinessTableHash_(); } catch (e) { }
    }
    /* 推送失败时不要拉快照：队列里还有本地新保存，拉取会把它覆盖掉。
       等下一次推送成功后再恢复双向同步。模板表因线上 doc_records 权限不足
       长期被拒时，不阻塞患者主档、门诊病历、测评码等核心表的拉取；模板
       本身在 pullAll 里会按正文长度与本地合并，不会覆盖掉本地新模板。 */
    const hasTableErrors = flushResult && Array.isArray(flushResult.errors) && flushResult.errors.length > 0;
    const blockingError = hasTableErrors
      ? flushResult.errors.some((e) => !String(e).startsWith('emr_templates:'))
      : false;
    const hardError = flushResult && flushResult.error && !hasTableErrors;
    if (!flushResult || (!hardError && !blockingError)) {
      pullTicks += 1;
      if (pullTicks === 1 || pullTicks % 10 === 0) {
        try { await pullChanges(); } catch (e) { }
        try { syncWatchedFingerprints_(); } catch (e) { }
      }
    }
  };
  setInterval(tick, intervalMs || 30000);
  setTimeout(tick, 3000);
  console.log('[sync] 双向同步已启动，周期 ' + Math.round((intervalMs || 30000) / 1000) + 's');
}

/* 全量导出：把本地各资源文件汇总成 { tables: { 逻辑名: { table, items } } } */
function exportAll() {
  const out = {};
  Object.keys(TABLE_TO_RESOURCE).forEach((logical) => {
    const res = TABLE_TO_RESOURCE[logical];
    const f = path.join(DATA_DIR, String(res).replace(/[^A-Za-z0-9_.-]/g, '_') + '.json');
    let items = [];
    try {
      const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
      items = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
    } catch (e) { items = []; }
    out[logical] = { table: ONLINE_TABLE[logical] || logical, items };
  });
  return { ok: true, exportedAt: new Date().toISOString(), tables: out };
}

/* 全量导入：{ tables: { 逻辑名/物理名: items 或 { items } } }，直接落本地资源文件 */
function importAll(payload) {
  const tables = (payload && payload.tables) || {};
  const written = {};
  /* 处方/明细/住院证要还原字段并合并（明细嵌回处方），不能按原样落盘 */
  const rxRaw = [];
  const rxItemRaw = [];
  const certRaw = [];
  Object.keys(tables).forEach((key) => {
    const raw0 = tables[key];
    const list0 = Array.isArray(raw0) ? raw0 : ((raw0 && Array.isArray(raw0.items)) ? raw0.items : []);
    if (key === 'prescriptions') { list0.forEach((r) => rxRaw.push(r)); return; }
    if (key === 'prescription_items') { list0.forEach((r) => rxItemRaw.push(r)); return; }
    if (key === 'hospital_certificates') { list0.forEach((r) => certRaw.push(r)); return; }
    const logical = RESOURCE_TO_TABLE[key] ? key : Object.keys(TABLE_TO_RESOURCE).find((k) => ONLINE_TABLE[k] === key || k === key);
    if (!logical) return;
    const res = TABLE_TO_RESOURCE[logical];
    const f = path.join(DATA_DIR, String(res).replace(/[^A-Za-z0-9_.-]/g, '_') + '.json');
    const raw = tables[key];
    const items = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
    ensureDir(path.dirname(f));
    fs.writeFileSync(f, JSON.stringify(items, null, 2), 'utf8');
    written[logical] = items.length;
  });
  if (rxRaw.length || rxItemRaw.length) {
    const merged = mergePrescriptionRows_(rxRaw, rxItemRaw, readJson(fileFor('his/prescriptions'), []));
    writeJson(fileFor('his/prescriptions'), merged);
    written.prescriptions = merged.length;
  }
  if (certRaw.length) {
    const merged = mergeCertificateRows_(certRaw, readJson(fileFor('his/hospital_certificates'), []));
    writeJson(fileFor('his/hospital_certificates'), merged);
    written.hospital_certificates = merged.length;
  }
  return { ok: true, written };
}

module.exports = { pullAll, pullChanges, enqueue, enqueueDelete, flush, start, exportAll, importAll, TABLE_TO_RESOURCE, RESOURCE_TO_TABLE, sanitizeChanges_, isTestSyncRow_ };

if (require.main === module) {
  const arg = process.argv[2];
  if (arg === 'pull') pullAll().then((s) => console.log(JSON.stringify(s))).catch((e) => { console.error(e.message); process.exit(1); });
  else if (arg === 'push') flush().then((s) => console.log(JSON.stringify(s)));
}


