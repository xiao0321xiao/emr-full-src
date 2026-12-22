/**
 * 本地部署版后端（离线替代后端）
 * ------------------------------------------------------------
 * 目的：在没有平台凭证（FORCE_AUTHN_*）的 Windows 本机上，为前端提供
 * 一套可读写的本地 HTTP API，监听 3000 端口，与 vite 的 /api 反代对齐。
 * 数据落在 D:\EMR\data\local-api\<资源>.json，格式与前端期望的
 * {items,total,page,pageSize} / 数组 兼容。
 *
 * 后续接入线上数据时，只需在此处增加 pull/push 同步任务，前端无需改动。
 */
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const sync = require('./sync.js');

const PORT = Number(process.env.LOCAL_API_PORT || 3000);
const DATA_ROOT = process.env.LOCAL_API_DATA_ROOT || 'D:\\EMR\\data';
const DATA_DIR = process.env.LOCAL_API_DATA_DIR || require('path').join(DATA_ROOT, 'local-api');

/* 轻量 .env 加载：本进程由启动脚本直接 `node server.js` 拉起，未经过 dotenv 注入，
   这里补读本地 .env 与宿主项目 .env；已存在的进程环境变量优先，不覆盖。 */
function loadDotenvFile(file) {
  try {
    if (!fs.existsSync(file)) return;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const idx = line.indexOf('=');
      if (idx < 0) continue;
      const k = line.slice(0, idx).trim();
      let v = line.slice(idx + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (k && process.env[k] === undefined) process.env[k] = v;
    }
  } catch (e) { /* 忽略 .env 解析失败，不影响主流程 */ }
}
loadDotenvFile(path.join(__dirname, '.env'));
loadDotenvFile('D:\\EMR\\奶龙国第一人民医院-心理测评助手\\.env');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

/* 只允许本机客户端与本地网页端跨域访问。
   历史配置会原样反射任意 Origin，恶意网站可借此读取本地病历接口；
   这里改为白名单，未授权来源不下发 CORS 头，浏览器会直接拦截。 */
const LOCAL_APP_ORIGINS = new Set([
  'http://127.0.0.1:5080',
  'http://localhost:5080',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
]);
function isLocalAppOrigin_(origin) {
  if (!origin) return false;
  const raw = String(origin).replace(/\/+$/, '');
  if (LOCAL_APP_ORIGINS.has(raw)) return true;
  /* 平板/局域网设备直接打开 PC 上的 5080 时，Origin 是本机局域网 IP。
     只放行私有网段 + 应用端口，公网域名和任意端口仍然拒绝。 */
  try {
    const u = new URL(raw);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (!['5080', '3000', '5173'].includes(u.port)) return false;
    const host = u.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return true;
    const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return false;
    const a = Number(m[1]), b = Number(m[2]);
    if (a === 10) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
    return false;
  } catch (e) {
    return false;
  }
}
// 本地开发：仅对白名单来源放开 CORS 与 CSRF 检查
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (isLocalAppOrigin_(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-suda-csrf-token, x-larkgw-suda-webuser, x-sync-token');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

/* 线上端反代：浏览器直连线上域名会被跨域与登录态挡住，统一走本地 3000 再说 */
const ONLINE_BASE = process.env.ONLINE_BASE || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
app.use('/api/online', async (req, res) => {
  const target = ONLINE_BASE + String(req.originalUrl || '').replace(/^\/api\/online/, '');
  const headers = { 'content-type': req.headers['content-type'] || 'application/json' };
  /* 线上应用可能依赖浏览器登录态；把本地请求带来的 cookie / webuser / bearer
     原样透传给线上域名，否则一律被平台网关拦成 403。 */
  if (req.headers.cookie) headers.cookie = req.headers.cookie;
  if (req.headers.authorization) headers.authorization = req.headers.authorization;
  if (req.headers['x-larkgw-suda-webuser']) headers['x-larkgw-suda-webuser'] = req.headers['x-larkgw-suda-webuser'];
  if (req.headers['x-suda-csrf-token']) headers['x-suda-csrf-token'] = req.headers['x-suda-csrf-token'];
  if (String(req.originalUrl).indexOf('/api/sync/') >= 0) {
    headers['x-sync-token'] = req.headers['x-sync-token'] || 'sync_emr_2026';
  }
  try {
    const r = await fetch(target, {
      method: req.method,
      headers,
      body: (req.method === 'GET' || req.method === 'HEAD') ? undefined : JSON.stringify(req.body || {})
    });
    const text = await r.text();
    res.status(r.status).set('content-type', r.headers.get('content-type') || 'application/json').send(text);
  } catch (e) {
    res.status(502).json({ error: 'online_unreachable', detail: String((e && e.message) || e) });
  }
});

function fileFor(resource) {
  /* URL 里用连字符（clinic-records），数据文件名用下划线（clinic_records.json）。
     不归一化就会去找 clinic-records.json（不存在 → 空列表 → 页面显示 0 份病历）。 */
  const norm = (s) => String(s).replace(/[^A-Za-z0-9_.-]/g, '_').replace(/-/g, '_');
  const segs = String(resource).split('/').filter(Boolean).map(norm);
  const candidate = (name) => path.join(DATA_DIR, name + '.json');
  // 1) 完整路径：his/clinic-records → his_clinic_records.json
  const fullSafe = norm(String(resource));
  if (fs.existsSync(candidate(fullSafe))) return candidate(fullSafe);
  // 2) 去掉动作后缀（mine / duplicates / batch / merge / qc 等），再按「分组+资源」和「仅资源」找
  const verbs = ['mine', 'duplicates', 'batch', 'merge', 'qc', 'list', 'all', 'export', 'count'];
  let tail = segs.slice();
  while (tail.length > 1 && verbs.indexOf(tail[tail.length - 1]) >= 0) tail.pop();
  const combos = [];
  if (tail.length >= 2) combos.push(tail[tail.length - 2] + '_' + tail[tail.length - 1]);
  combos.push(tail[tail.length - 1]);
  for (const c of combos) { if (fs.existsSync(candidate(c))) return candidate(c); }
  return candidate(fullSafe);
}

function readStore(resource) {
  const file = fileFor(resource);
  if (!fs.existsSync(file)) return [];
  try {
    const list = JSON.parse(fs.readFileSync(file, 'utf8'));
    const rows = Array.isArray(list) ? list : [];
    /* 模板库读入即归一，避免 POST 保存时把历史重复/测试记录重新写回并推进同步队列 */
    return String(resource) === 'his/emr-templates' ? dedupeTemplateRows(rows) : rows;
  } catch (e) {
    return [];
  }
}

/* 整表以对象/映射形式保存的资源（不是数组），必须原样读回 */
function readRawStore(resource, fallback) {
  const file = fileFor(resource);
  if (!fs.existsSync(file)) return fallback;
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    return value === null || value === undefined ? fallback : value;
  } catch (e) {
    return fallback;
  }
}

function writeStore(resource, list, opts) {
  const file = fileFor(resource);
  fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf8');
  /* 本地任何保存都入队，随后自动推给线上；线上不在线则留在队列里等它上线。
     从线上拉回的快照用 { silent: true } 落盘，避免把线上已有记录再回推一遍造成重复 upsert。 */
  if ((!opts || opts.silent !== true) && process.env.EMR_SYNC_DISABLE !== '1') {
    try { sync.enqueue(resource, list); } catch (e) { console.warn('[sync] enqueue failed', e.message); }
  }
}

/* ===== 线上预约挂号（app_settings 的 his_registration:<id>）与本地台账双向合并 =====
   患者端网页/手机预约、退号都写在线上 settings；本地工作站读的是 his/registrations.json。
   两个桶不合并就会出现「网页端刚挂号/刚退号，本地后台看不到、也没法操作」。 */
function readSettingRowsForReg_() {
  const rows = readStore('settings');
  return Array.isArray(rows) ? rows : [];
}

/* 取挂号记录的可比时间：状态改动时间优先，其次挂号时间 */
function regStamp_(rec) {
  if (!rec) return 0;
  const t = Date.parse(String(rec.statusUpdatedAt || rec.updatedAt || rec.regTime || ''));
  return Number.isFinite(t) ? t : 0;
}

/* 历史上产生的测试挂号（小乖/风渐/黄昕柔 2026-12-17~18 的退号测试号）不推送线上患者端 */
const REG_PUSH_SKIP_IDS = [
  'bb0b23bb-a88f-479a-abb2-a79c8255ec3a',
  '6d2dd3d5-a28a-49a2-a284-267d0497bb98',
  '5ed41834-5fbe-47b5-8098-245ab64a762c',
  '31fe7b05-d23a-4beb-bf43-7975a6530133',
  '40dd2e12-0287-452b-a51c-8ac2b3537ac7',
  'b719a403-5db0-4451-a34f-370647066705',
  'b3909cb3-9ae7-451a-8fd5-1b2386180e83',
  'a38d8ada-5097-40d6-b2bd-69ad13334e09',
  'f8332b14-0e43-435c-913d-f69dc4c3ac11',
];

function mirrorRegistrations_() {
  const local = readStore('his/registrations');
  const rows = readSettingRowsForReg_();
  const byId = new Map();
  local.forEach((r) => { if (r && r.id) byId.set(String(r.id), r); });
  let localChanged = false;
  rows.forEach((row) => {
    const key = String((row && (row.setting_key || row.settingKey)) || '');
    if (!key.startsWith('his_registration:')) return;
    let rec = null;
    try { rec = JSON.parse(String(row.setting_value || row.settingValue || 'null')); } catch (e) { rec = null; }
    if (!rec || typeof rec !== 'object') return;
    const id = String(rec.id || key.slice('his_registration:'.length));
    rec.id = id;
    const prev = byId.get(id);
    if (!prev) { byId.set(id, rec); localChanged = true; return; }
    if (regStamp_(rec) > regStamp_(prev)) {
      byId.set(id, Object.assign({}, prev, rec));
      localChanged = true;
    }
  });
  const merged = Array.from(byId.values());
  const keyMap = new Map();
  rows.forEach((row) => keyMap.set(String((row && (row.setting_key || row.settingKey)) || ''), row));
  const skipSet = new Set(REG_PUSH_SKIP_IDS);
  let settingsChanged = false;
  merged.forEach((rec) => {
    const key = 'his_registration:' + rec.id;
    const row = keyMap.get(key);
    /* 双向全量：院内挂号也推到线上，患者端与院内看到同一份预约记录（测试号除外） */
    if (!row) {
      if (skipSet.has(String(rec.id))) return;
      const stamp = new Date().toISOString();
      rows.push({
        id: newId(),
        setting_key: key,
        setting_value: JSON.stringify(rec),
        _created_at: stamp,
        _updated_at: stamp,
      });
      settingsChanged = true;
      return;
    }
    const stamp2 = new Date().toISOString();
    let old = null;
    try { old = JSON.parse(String(row.setting_value || row.settingValue || 'null')); } catch (e) { old = null; }
    if (!old || regStamp_(rec) > regStamp_(old)) {
      row.setting_value = JSON.stringify(rec);
      row._updated_at = stamp2;
      settingsChanged = true;
    }
  });
  if (localChanged) writeStore('his/registrations', merged, { silent: true });
  if (settingsChanged) writeStore('settings', rows);
  return merged;
}

function newId() {
  /* 线上所有主键列都是 uuid；本地新记录必须用标准 UUID，
     否则同步到线上会报 500（invalid input syntax for type uuid）。 */
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.randomBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return `${b.toString('hex', 0, 4)}-${b.toString('hex', 4, 6)}-${b.toString('hex', 6, 8)}-${b.toString('hex', 8, 10)}-${b.toString('hex', 10, 16)}`;
}

function normGender_(g) {
  const s = String(g == null ? '' : g).trim().toLowerCase();
  if (s === 'male') return '男';
  if (s === 'female') return '女';
  return String(g == null ? '' : g).trim();
}

/* 线上提交时，病历号只存在于本地库；云端外键关联不上，会被存成“未关联”。
   本地病历打开测评报告时，按 姓名+性别+年龄+病历创建时间之后 从线上补拉并静默落盘，
   保证病历详情里能看到本次扫码完成的报告，同时不把线上已有记录重复回推。 */
async function pullCloudAssessmentsForRecord(recordId, sinceTs = 0, force = false) {
  const local = readStore('assessments');
  const linked = local.filter((a) => String(a.clinicRecordId || a.clinic_record_id || '') === String(recordId));

  const record = readStore('clinic/records').find((r) => String(r.id) === String(recordId));
  if (!record) return linked.map(assessmentOut_);
  const name = pmText_(record.patientName || record.patient_name || record.name);
  if (!name) return linked.map(assessmentOut_);

  try {
    const u = `${ONLINE_BASE}/api/assessments?userName=${encodeURIComponent(name)}&pageSize=200`;
    const r = await fetch(u);
    /* 线上接口不可用时不要直接返回空数组：本库里明确关联本病历的作答仍然有效，
       否则病历页会瞬间掉成“0 份测评报告”，检查单也会把已答的量表重新算成待自评。 */
    if (!r.ok) return linked.map(assessmentOut_);
    const j = await r.json();
    const items = Array.isArray(j.items) ? j.items : [];
    // 只认明确关联本病历的云端记录；不再按姓名/年龄/时间兜底回填，避免把同名患者的
    // 历史自评（SDS/SAS 等）误算成本单已完成。
    // 强制刷新时，允许按「姓名+性别+年龄+本单创建时间之后+同一天」兜底一次：
    // 患者从测评任务入口扫码时可能没带 clinicRecordId，云端记录会没有外键，
    // 但这类本次就诊当天新产生的作答必须能回到病历里。
    const recordStart = new Date(record.createdAt || record.created_at || 0).getTime();
    const visitDay = (() => {
      const raw = pmText_(record.visitDate || record.visit_date) || (recordStart ? new Date(recordStart).toISOString() : '');
      return raw ? raw.slice(0, 10) : '';
    })();
    // 作答时间窗：从本单创建（或就诊日）开始，向后放宽 7 天。
    // 原来只认“与就诊日同一天”，患者当天建档、次日才答完（或跨零点答完）就永远拉不回来，
    // 但“关联报告”列表能查到，医生就会看到两处数据不一致。
    const visitDayStart = visitDay ? new Date(`${visitDay}T00:00:00`).getTime() : 0;
    const anchorTs = recordStart || visitDayStart || 0;
    const windowEnd = (anchorTs || Date.now()) + 7 * 24 * 60 * 60 * 1000;
    const inTimeWindow = (v) => {
      const t = new Date(v || 0).getTime();
      if (!t) return false;
      if (anchorTs && t < anchorTs) return false;
      return t <= windowEnd;
    };
    const matched = items.filter((x) => {
      const rel = x.reliability;
      if (rel && typeof rel === 'object' && !Array.isArray(rel) && rel.manualUnlinked === true) return false;
      const localRow = local.find((y) => String(y.id) === String(x.id));
      const localRel = localRow && localRow.reliability;
      if (localRel && typeof localRel === 'object' && !Array.isArray(localRel) && localRel.manualUnlinked === true) return false;
      const xRec = pmText_(x.clinicRecordId || x.clinic_record_id);
      const t = new Date(x.createdAt || x.created_at || x._created_at || 0).getTime();
      if (sinceTs && t && t < sinceTs) return false;
      if (xRec) return xRec === String(recordId);
      if (!force) return false;
      if (pmText_(x.userName || x.user_name) !== name) return false;
      if (pmText_(record.gender) && pmText_(x.gender) !== pmText_(record.gender)) return false;
      if (pmText_(record.age) && pmText_(x.age) !== pmText_(record.age)) return false;
      if (recordStart && (!t || t < recordStart)) return false;
      return inTimeWindow(x.createdAt || x.created_at || x._created_at);
    });
    // 兜底命中的云端记录本地落盘时补上本病历外键，后续普通打开即可直接命中。
    const withLink = matched.map((x) => {
      const xRec = pmText_(x.clinicRecordId || x.clinic_record_id);
      return xRec ? x : { ...x, clinic_record_id: String(recordId), clinicRecordId: String(recordId), _linked_by_identity: true };
    });
    const add = withLink.filter((x) => !local.some((y) => String(y.id) === String(x.id)));
    /* 本地已有这条作答、但没写病历外键（患者先扫码、病历后保存）时，把外键补回本地行：
       否则每次打开病历都要靠 force 兜底再走一遍云端，云端不可用时病历页就看不到报告。 */
    const nextLocal = local.map((y) => {
      const hit = withLink.find((x) => String(x.id) === String(y.id));
      if (!hit) return y;
      const existing = pmText_(y.clinicRecordId || y.clinic_record_id);
      if (existing) return y;
      return { ...y, clinic_record_id: String(recordId), clinicRecordId: String(recordId), _linked_by_identity: true };
    });
    if (add.length || nextLocal.some((y, i) => y !== local[i])) {
      writeStore('assessments', [...nextLocal, ...add], { silent: true });
    }
    const seen = new Set();
    return [...linked, ...withLink]
      .filter((x) => {
        const id = String(x.id || '');
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map(assessmentOut_);
  } catch (e) {
    console.warn('[sync] 从线上补拉病历测评失败:', e && e.message);
    return linked.map(assessmentOut_);
  }
}

async function fetchCloudAssessmentById(id) {
  try {
    const r = await fetch(`${ONLINE_BASE}/api/assessments/${encodeURIComponent(id)}`);
    if (!r.ok) return null;
    const row = await r.json();
    if (!row || !row.id) return null;
    const local = readStore('assessments');
    if (!local.some((x) => String(x.id) === String(id))) {
      writeStore('assessments', [...local, row], { silent: true });
    }
    return assessmentOut_(row);
  } catch (e) {
    console.warn('[sync] 从线上补拉单条测评失败:', e && e.message);
    return null;
  }
}

function pageOf(list, query) {
  const hasPaging = query.page !== undefined || query.pageSize !== undefined;
  if (!hasPaging) return list;
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.max(1, Number(query.pageSize) || 20);
  const start = (page - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total: list.length, page, pageSize };
}

function matchList(list, query) {
  const keyword = query.keyword || query.q || query.search || query.name;
  if (!keyword) return list;
  const k = String(keyword).toLowerCase();
  return list.filter((item) =>
    Object.values(item).some((v) => typeof v === 'string' && v.toLowerCase().includes(k)),
  );
}

/* ==================== 患者主档（全站唯一患者库） ====================
   所有门诊、住院、病历、收费、药房和模拟门诊都读写 his/patients。
   一个患者主档可以有多个门诊号、多个住院号；住院号按每次住院绑定一条 admission。 */
const PATIENT_RESOURCE = 'his/patients';

function pmText_(v) {
  return String(v == null ? '' : v).trim();
}

function pmUnique_(list) {
  const out = [];
  (Array.isArray(list) ? list : []).forEach((v) => {
    const s = pmText_(v);
    if (s && out.indexOf(s) < 0) out.push(s);
  });
  return out;
}

function pmIsOutpatientNo_(v) {
  return /^MZ/i.test(pmText_(v));
}

function pmIsInpatientNo_(v) {
  return /^ZY/i.test(pmText_(v));
}

function pmGenNo_(prefix, list) {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const used = new Set();
  (Array.isArray(list) ? list : []).forEach((p) => {
    pmUnique_([...(p.outpatient_nos || []), ...(p.inpatient_nos || []), p.patientNo, p.outpatientNo, p.inpatientNo])
      .forEach((n) => used.add(String(n)));
  });
  for (let i = 0; i < 100; i += 1) {
    const no = prefix + date + String(Math.floor(Math.random() * 9000) + 1000);
    if (!used.has(no)) return no;
  }
  return prefix + date + String(Date.now()).slice(-4);
}

function pmNormalize_(raw, index) {
  const p = Object.assign({}, raw || {});
  // extra 在旧库里可能存成 JSON 字符串，之前只认对象，导致 department/ward/bedNo/admissionDate
  // 全部读不到，住院工作站表头就显示为空。这里统一解析成对象。
  let ex = {};
  if (p.extra && typeof p.extra === 'object') {
    ex = p.extra;
  } else if (typeof p.extra === 'string' && p.extra.trim()) {
    try { ex = JSON.parse(p.extra); } catch (e) { ex = {}; }
  }
  const id = pmText_(p.id || p.patientId || p.patient_id) || `p${index + 1}`;
  const name = pmText_(p.name || p.patientName || p.patient_name);
  const patientKey = pmText_(p.patient_key || p.patientKey) || ('P' + id.slice(-10).toUpperCase());
  let outpatientNos = pmUnique_([
    ...(Array.isArray(p.outpatient_nos) ? p.outpatient_nos : []),
    ...(Array.isArray(p.outpatientNos) ? p.outpatientNos : []),
    p.outpatientNo, p.outpatient_no, ex.outpatientNo, ex.outpatient_no,
  ]);
  let inpatientNos = pmUnique_([
    ...(Array.isArray(p.inpatient_nos) ? p.inpatient_nos : []),
    ...(Array.isArray(p.inpatientNos) ? p.inpatientNos : []),
    p.inpatientNo, p.inpatient_no, ex.inpatientNo, ex.inpatient_no,
  ]);
  /* 兼容老数据：patientNo 可能是 MZ... 或 ZY...，patient_key 也可能直接存了号码 */
  if (pmIsOutpatientNo_(p.patientNo || p.patient_no) && outpatientNos.indexOf(pmText_(p.patientNo || p.patient_no)) < 0) {
    outpatientNos.push(pmText_(p.patientNo || p.patient_no));
  }
  if (pmIsInpatientNo_(p.patientNo || p.patient_no) && inpatientNos.indexOf(pmText_(p.patientNo || p.patient_no)) < 0) {
    inpatientNos.push(pmText_(p.patientNo || p.patient_no));
  }
  if (pmIsOutpatientNo_(patientKey) && outpatientNos.indexOf(patientKey) < 0) {
    outpatientNos.push(patientKey);
  }
  if (pmIsInpatientNo_(patientKey) && inpatientNos.indexOf(patientKey) < 0) {
    inpatientNos.push(patientKey);
  }
  /* 号码归位：门诊号只留 MZ，住院号只留 ZY；PM_MZ/PM_ZY 是旧主键不是号码 */
  const movedToInpatient = outpatientNos.filter((n) => pmIsInpatientNo_(n));
  const movedToOutpatient = inpatientNos.filter((n) => pmIsOutpatientNo_(n));
  outpatientNos = pmUnique_(outpatientNos
    .filter((n) => !pmIsInpatientNo_(n) && !/^PM[_-]/i.test(n))
    .concat(movedToOutpatient));
  inpatientNos = pmUnique_(inpatientNos
    .filter((n) => !pmIsOutpatientNo_(n) && !/^PM[_-]/i.test(n))
    .concat(movedToInpatient));
  const rawPatientNo = pmText_(p.patientNo || p.patient_no);
  const patientNo = (!/^PM[_-]/i.test(rawPatientNo) ? rawPatientNo : '') ||
    outpatientNos[0] || inpatientNos[0] || patientKey;
  const admissions = (Array.isArray(p.admissions) ? p.admissions : []).map((a) => ({
    inpatientNo: pmText_(a && (a.inpatientNo || a.inpatient_no)),
    admissionDate: pmText_(a && (a.admissionDate || a.admission_date)),
    department: pmText_(a && (a.department || a.deptName)),
    bedNo: pmText_(a && (a.bedNo || a.bed_no)),
    status: pmText_(a && (a.status || a.state)),
    inpatientId: pmText_(a && (a.inpatientId || a.id)),
  })).filter((a) => a.inpatientNo);
  /* 老数据只有住院号，没有 admission 明细时补一条，保证主档能追溯到住院记录 */
  if (!admissions.length && inpatientNos.length) {
    inpatientNos.forEach((no) => admissions.push({
      inpatientNo: no,
      admissionDate: pmText_(ex.admissionDate),
      department: pmText_(p.department || ex.department),
      bedNo: pmText_(p.bedNo || ex.bedNo),
      status: pmText_(p.status),
      inpatientId: '',
    }));
  }
  const patientType = pmText_(p.patientType) || (inpatientNos.length ? '住院' : '门诊');
  const department = pmText_(p.department || ex.department);
  const bedNo = pmText_(p.bedNo || ex.bedNo);
  const ward = pmText_(p.ward || ex.ward);
  const diagnosis = pmText_(p.diagnosis || ex.diagnosis);
  const address = pmText_(p.address || ex.address);
  const status = pmText_(p.status || ex.status) || 'active';
  /* 患者医疗组：上级医师默认乐可，主治医师/管床医师按患者单独设置。
     旧数据没有这几个字段时也要给出默认值，保证病程记录抬头能取到人。 */
  const superiorDoctor = pmText_(p.superiorDoctor || ex.superiorDoctor) || '乐可';
  const attendingDoctor = pmText_(p.attendingDoctor || ex.attendingDoctor);
  const primaryDoctor = pmText_(p.primaryDoctor || p.管床医生 || ex.primaryDoctor || ex.attendingDoctor);
  const director = pmText_(p.director || ex.director) || '乐可';
  const primaryNurse = pmText_(p.primaryNurse || p.primary_nurse || ex.primaryNurse || ex.primary_nurse);
  const admissionDate = pmText_(p.admissionDate || p.admission_date || ex.admissionDate || ex.admission_date);
  return Object.assign({}, p, {
    id,
    patient_key: patientKey,
    patientKey,
    name,
    patientName: name,
    patient_no: patientNo,
    patientNo,
    outpatient_nos: outpatientNos,
    outpatientNos,
    inpatient_nos: inpatientNos,
    inpatientNos,
    outpatient_no: outpatientNos[0] || '',
    inpatient_no: inpatientNos[0] || '',
    outpatientNo: outpatientNos[0] || '',
    inpatientNo: inpatientNos[0] || '',
    admissions,
    patientType,
    department,
    bedNo,
    ward,
    diagnosis,
    address,
    status,
    superiorDoctor,
    attendingDoctor,
    primaryDoctor,
    director,
    primaryNurse,
    admissionDate,
  });
}

function pmLoad_() {
  const raw = readStore(PATIENT_RESOURCE);
  const normalized = raw
    .filter((p) => p && !p.deleted_at && !p.deletedAt)
    .map((p, i) => pmNormalize_(p, i));

  /* 同名同人合并：姓名相同，且性别/年龄/手机号/身份证这些已知项互不冲突，
     同时必须有至少一个强标识重合（手机号/身份证/门诊号/住院号/patientKey）。
     仅姓名相同不再自动合并，避免把两个同名真实患者合成一个人。 */
  const merged = [];
  const intersects = (a, b) => {
    const set = new Set(Array.isArray(a) ? a : []);
    return (Array.isArray(b) ? b : []).some((v) => set.has(v));
  };
  for (const p of normalized) {
    const target = merged.find((x) => {
      if (pmText_(x.name) !== pmText_(p.name)) return false;
      const compatible = (a, b) => !pmText_(a) || !pmText_(b) || pmText_(a) === pmText_(b);
      const compatibleAll = compatible(x.gender, p.gender) &&
        compatible(x.age, p.age) &&
        compatible(x.phone, p.phone) &&
        compatible(x.idCard, p.idCard);
      if (!compatibleAll) return false;
      return (pmText_(x.phone) && pmText_(x.phone) === pmText_(p.phone)) ||
        (pmText_(x.idCard) && pmText_(x.idCard) === pmText_(p.idCard)) ||
        (pmText_(x.patient_key) && pmText_(x.patient_key) === pmText_(p.patient_key)) ||
        intersects(x.outpatient_nos, p.outpatient_nos) ||
        intersects(x.inpatient_nos, p.inpatient_nos);
    });
    if (!target) {
      merged.push(p);
      continue;
    }
    target.outpatient_nos = pmUnique_([...(target.outpatient_nos || []), ...(p.outpatient_nos || [])]);
    target.inpatient_nos = pmUnique_([...(target.inpatient_nos || []), ...(p.inpatient_nos || [])]);
    target.admissions = [...(target.admissions || []), ...(p.admissions || [])]
      .filter((a, i, arr) => a.inpatientNo && arr.findIndex((b) => b.inpatientNo === a.inpatientNo) === i);
    target.gender = pmText_(target.gender) || pmText_(p.gender);
    target.age = pmText_(target.age) || pmText_(p.age);
    target.phone = pmText_(target.phone) || pmText_(p.phone);
    target.idCard = pmText_(target.idCard) || pmText_(p.idCard);
    target.address = pmText_(target.address) || pmText_(p.address);
    target.department = pmText_(target.department) || pmText_(p.department);
    target.patientType = target.outpatient_nos.length && !target.inpatient_nos.length ? 'outpatient' : 'inpatient';
    target.merged_from = [...(target.merged_from || []), {
      id: p.id,
      patient_key: p.patient_key,
      patientNo: p.patientNo,
      phone: p.phone,
      age: p.age,
    }];
  }

  const finalList = merged.map((p, i) => pmNormalize_(p, i));
  if (JSON.stringify(raw) !== JSON.stringify(finalList)) {
    writeStore(PATIENT_RESOURCE, finalList);
  }
  return finalList;
}

function pmWrite_(list) {
  writeStore(PATIENT_RESOURCE, list.map((p, i) => pmNormalize_(p, i)));
}

function pmMatch_(p, keyword) {
  const kw = pmText_(keyword).toLowerCase();
  if (!kw) return true;
  const hay = [
    p.name, p.patientNo, p.patient_key,
    p.phone, p.idCard,
    ...(p.outpatient_nos || []), ...(p.inpatient_nos || []),
    ...(p.admissions || []).map((a) => a.inpatientNo),
    p.department, p.diagnosis,
  ].filter(Boolean).join(' ');
  return hay.toLowerCase().includes(kw);
}

function pmFind_(list, body) {
  const idKeys = [body.patientId, body.patient_id, body.patientKey, body.patient_key, body.patientNo, body.patient_no]
    .map(pmText_).filter(Boolean);
  for (const key of idKeys) {
    const hit = list.find((p) => String(p.id) === key || String(p.patient_key) === key ||
      String(p.patientNo) === key || (p.outpatient_nos || []).indexOf(key) >= 0 || (p.inpatient_nos || []).indexOf(key) >= 0 ||
      (Array.isArray(p.merged_from) && p.merged_from.some((m) => m && (String(m.id) === key || String(m.patient_key) === key))));
    if (hit) return hit;
  }
  const name = pmText_(body.name || body.patientName || body.patient_name);
  const phone = pmText_(body.phone);
  const idCard = pmText_(body.idCard || body.id_card);
  if (!name) return null;
  if (phone || idCard) {
    const hit = list.find((p) => p.name === name &&
      ((phone && pmText_(p.phone) === phone) || (idCard && pmText_(p.idCard) === idCard)));
    if (hit) return hit;
  }
  /* 没有手机号和身份证时，用姓名 + 性别 + 年龄做弱匹配，避免把门诊记录挂到同名不同人身上 */
  const gender = pmText_(body.gender);
  const age = pmText_(body.age);
  return list.find((p) => p.name === name &&
    (!gender || !pmText_(p.gender) || pmText_(p.gender) === gender) &&
    (!age || !pmText_(p.age) || pmText_(p.age) === age)) || null;
}

function pmRequiresAdmission_(p) {
  const type = pmText_(p.patientType || p.patient_type);
  if (type === 'inpatient' || type === '住院') return true;
  if (Array.isArray(p.inpatientNos) && p.inpatientNos.length) return true;
  if (Array.isArray(p.inpatient_nos) && p.inpatient_nos.length) return true;
  return Boolean(pmText_(p.inpatientNo || p.inpatient_no));
}

function pmAdmissionDateValue_(p) {
  let ex = {};
  try {
    ex = typeof p.extra === 'string' ? JSON.parse(p.extra) : (p.extra || {});
  } catch (e) { ex = {}; }
  return pmText_(p.admissionDate || p.admission_date || ex.admissionDate || ex.admission_date);
}

function pmAdmissionGuard_(body, existing) {
  const merged = Object.assign({}, existing || {}, body || {});
  if (!pmRequiresAdmission_(merged)) return '';
  if (pmAdmissionDateValue_(merged)) return '';
  return '住院患者必须填写入院日期';
}

function pmCreate_(body, options) {
  const opts = options || {};
  const list = pmLoad_();
  /* 只有标准 UUID 才能作为主档 id；前端临时 id / 16 位旧 id 一律重新生成，
     否则同步到线上 uuid 主键会整批失败。 */
  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const suppliedId = pmText_(body.id);
  const id = uuidRe.test(suppliedId) ? suppliedId : newId();
  const outpatientNos = pmUnique_([
    ...(Array.isArray(body.outpatient_nos) ? body.outpatient_nos : []),
    ...(Array.isArray(body.outpatientNos) ? body.outpatientNos : []),
    body.outpatientNo, body.outpatient_no,
  ]);
  const inpatientNos = pmUnique_([
    ...(Array.isArray(body.inpatient_nos) ? body.inpatient_nos : []),
    ...(Array.isArray(body.inpatientNos) ? body.inpatientNos : []),
    body.inpatientNo, body.inpatient_no,
  ]);
  /* 新患者如果是门诊患者，自动分配一个门诊号；住院患者首诊也保留一个门诊主号 */
  let autoOutpatient = false;
  if (!outpatientNos.length && !inpatientNos.length && opts.autoOutpatient !== false) {
    outpatientNos.push(pmGenNo_('MZ', list));
    autoOutpatient = true;
  }
  const patient = pmNormalize_(Object.assign({}, body, {
    id,
    patient_key: pmText_(body.patient_key || body.patientKey) || ('P' + id.slice(-10).toUpperCase()),
    outpatient_nos: outpatientNos,
    inpatient_nos: inpatientNos,
    __autoOutpatient: autoOutpatient || body.__autoOutpatient === true,
    patientNo: pmText_(body.patientNo || body.patient_no) || outpatientNos[0] || inpatientNos[0] || ('P' + id.slice(-10).toUpperCase()),
    createdAt: pmText_(body.createdAt) || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }), list.length);
  list.push(patient);
  pmWrite_(list);
  return patient;
}

function pmUpdate_(id, body) {
  const list = pmLoad_();
  const idx = list.findIndex((p) => String(p.id) === String(id));
  if (idx < 0) return null;
  const merged = Object.assign({}, list[idx], body || {});
  if (body && (body.outpatientNos || body.outpatient_nos)) {
    merged.outpatient_nos = pmUnique_(body.outpatientNos || body.outpatient_nos);
  }
  if (body && (body.inpatientNos || body.inpatient_nos)) {
    merged.inpatient_nos = pmUnique_(body.inpatientNos || body.inpatient_nos);
  }
  if (body && (body.patientNo || body.patient_no) && !merged.outpatient_nos.length && pmIsOutpatientNo_(body.patientNo || body.patient_no)) {
    merged.outpatient_nos = [pmText_(body.patientNo || body.patient_no)];
  }
  if (body && (body.patientNo || body.patient_no) && !merged.inpatient_nos.length && pmIsInpatientNo_(body.patientNo || body.patient_no)) {
    merged.inpatient_nos = [pmText_(body.patientNo || body.patient_no)];
  }
  /* extra 是患者扩展信息的落地字段（诊断/科室/医疗组等）。更新时必须是浅合并，
     不能整块覆盖，否则改一次医生设置就会把 guardianEmail、admissionDate 等旧字段冲掉。 */
  if (body && body.extra) {
    let oldEx = {};
    try {
      oldEx = typeof list[idx].extra === 'string' ? JSON.parse(list[idx].extra) : (list[idx].extra || {});
    } catch (e) { oldEx = {}; }
    let newEx = {};
    try {
      newEx = typeof body.extra === 'string' ? JSON.parse(body.extra) : (body.extra || {});
    } catch (e) { newEx = {}; }
    merged.extra = Object.assign({}, oldEx || {}, newEx || {});
  }
  merged.updatedAt = new Date().toISOString();
  list[idx] = pmNormalize_(merged, idx);
  pmWrite_(list);
  return list[idx];
}

function pmAttachRecord_(body, kind, options) {
  const opts = options || {};
  const list = pmLoad_();
  let patient = pmFind_(list, body);
  const wasNew = !patient;
  if (!patient) {
    /* 不能把门诊病历/住院记录的 id 当作患者主档 id，主档自己生成 UUID。 */
    const createBody = Object.assign({}, body, { patientType: kind === 'inpatient' ? 'inpatient' : 'outpatient' });
    delete createBody.id;
    delete createBody.patientId;
    delete createBody.patient_id;
    patient = pmCreate_(createBody);
    list.push(patient);
  }
  const idx = list.findIndex((p) => String(p.id) === String(patient.id));
  if (kind === 'outpatient') {
    let no = pmText_(body.outpatientNo || body.outpatient_no);
    if (!no && opts.newVisit !== false) {
      /* 新患者沿用创建主档时自动分配的门诊号；已建档患者首次门诊也复用它，
         后续每新建一份门诊病历才追加新的门诊号 */
      no = (patient.outpatient_nos || [])[0] && (wasNew || patient.__autoOutpatient) ? (patient.outpatient_nos || [])[0] : '';
      if (patient.__autoOutpatient) delete patient.__autoOutpatient;
      if (!no) no = pmGenNo_('MZ', list);
    }
    if (no) {
      patient.outpatient_nos = pmUnique_([...(patient.outpatient_nos || []), no]);
      body.outpatientNo = no;
      body.outpatient_no = no;
    }
    body.patientType = body.patientType || 'outpatient';
  } else if (kind === 'inpatient') {
    const no = pmGenNo_('ZY', list);
    patient.inpatient_nos = pmUnique_([...(patient.inpatient_nos || []), no]);
    patient.admissions = [...(patient.admissions || []), {
      inpatientNo: no,
      admissionDate: pmText_(body.admissionDate || body.admission_date) || new Date().toISOString().slice(0, 10),
      department: pmText_(body.department || body.deptName || body.admittingDeptName),
      bedNo: pmText_(body.bedNo || body.bed_no),
      status: 'admitted',
      inpatientId: pmText_(body.id),
    }];
    body.inpatientNo = no;
    body.inpatient_no = no;
    patient.patientType = 'inpatient';
  }
  patient.department = pmText_(patient.department || body.department || body.deptName);
  patient.phone = pmText_(patient.phone || body.phone);
  patient.idCard = pmText_(patient.idCard || body.idCard || body.id_card);
  patient.updatedAt = new Date().toISOString();
  list[idx] = pmNormalize_(patient, idx);
  pmWrite_(list);
  body.patientId = patient.id;
  body.patient_id = patient.id;
  body.patientKey = patient.patient_key;
  body.patient_key = patient.patient_key;
  body.patientName = patient.name;
  body.patient_name = patient.name;
  return patient;
}

app.get('/api/sync/changes', (req, res) => {
  try {
    const since = Date.parse(req.query.since || '') || 0;
    const changed = [];
    sync.exportAll && Object.keys(sync.TABLE_TO_RESOURCE).forEach((logical) => {
      const res0 = sync.TABLE_TO_RESOURCE[logical];
      const f = path.join(DATA_DIR, String(res0).replace(/[^A-Za-z0-9_.-]/g, '_') + '.json');
      try {
        const st = fs.statSync(f);
        if (st.mtimeMs > since) changed.push({ table: logical, resource: res0, mtime: new Date(st.mtimeMs).toISOString() });
      } catch (e) {}
    });
    res.json({ ok: true, since: new Date(since || 0).toISOString(), changes: changed });
  } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.get('/api/sync/export-all', (req, res) => {
  try { res.json(sync.exportAll()); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});
app.post('/api/sync/import', (req, res) => {
  try { res.json(Object.assign({ ok: true }, sync.importAll(req.body))); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

/* 文书模板版本：按模板 id 存版本链，供“更改模板/历史版本”使用，并同步给云端 */
const DOC_TPL_VER_DIR = path.join(__dirname, 'data');
const DOC_TPL_VER_FILE = path.join(DOC_TPL_VER_DIR, 'doc-template-versions.json');
function readDocTplVersions() {
  try {
    if (!fs.existsSync(DOC_TPL_VER_FILE)) return {};
    return JSON.parse(fs.readFileSync(DOC_TPL_VER_FILE, 'utf8')) || {};
  } catch (e) {
    return {};
  }
}
function writeDocTplVersions(all) {
  try {
    if (!fs.existsSync(DOC_TPL_VER_DIR)) fs.mkdirSync(DOC_TPL_VER_DIR, { recursive: true });
    fs.writeFileSync(DOC_TPL_VER_FILE, JSON.stringify(all, null, 2), 'utf8');
    return true;
  } catch (e) {
    return false;
  }
}
app.get('/api/doc-template-versions/:id', (req, res) => {
  const all = readDocTplVersions();
  res.json(all[String(req.params.id)] || null);
});
app.put('/api/doc-template-versions/:id', (req, res) => {
  const body = req.body;
  if (!body || !Array.isArray(body.versions) || body.versions.length === 0) {
    return res.status(400).json({ error: 'invalid versions' });
  }
  const all = readDocTplVersions();
  all[String(req.params.id)] = body;
  const ok = writeDocTplVersions(all);
  res.json({ ok, id: req.params.id, active: body.active });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: 'local', dataDir: DATA_DIR, time: new Date().toISOString() });
});

/* 本地部署版专用：返回本机局域网 IPv4，供后台把测评二维码指到手机能访问的地址。
   浏览器在 localhost 打开时，resolveAppUrl 只能得到 127.0.0.1，手机扫码必然打不开；
   这里给前端一个局域网地址，二维码改用它。线上环境没有该接口，前端自动回落。 */
app.get('/api/local-network', (req, res) => {
  const addresses = [];
  try {
    const nets = os.networkInterfaces();
    Object.keys(nets).forEach((name) => {
      (nets[name] || []).forEach((ni) => {
        if (ni && ni.family === 'IPv4' && !ni.internal && ni.address) addresses.push(ni.address);
      });
    });
  } catch (e) {}
  const preferred =
    addresses.find((a) => a.startsWith('192.168.')) ||
    addresses.find((a) => a.startsWith('10.')) ||
    addresses[0] ||
    '';
  res.json({ addresses, preferred, port: PORT });
});

/* 本地大模型代理：转发本机 Ollama，供前端各 AI 功能统一调用（不依赖模型原生工具调用） */
const LLM_BASE = process.env.LLM_API_URL || 'http://127.0.0.1:11434/v1';
const LLM_MODEL = process.env.LLM_MODEL || 'qwen2.5:14b';
const LLM_API_KEY = process.env.LLM_API_KEY || 'ollama';
/* Ollama 默认上下文只有 4096，门诊/住院 AI 一读病史就会超限直接报错；
   统一放大到 16K（14B 模型在 16G 显存内可全量上 GPU），并允许环境变量覆盖。 */
const LLM_NUM_CTX = Math.max(4096, Number(process.env.LLM_NUM_CTX) || 24576);
const LLM_TIMEOUT_MS = Math.max(60000, Number(process.env.LLM_TIMEOUT_MS) || 600000);
const LLM_IS_OLLAMA = /(^|\/\/)(127\.0\.0\.1|localhost|\[::1\]):11434(\/|$)/.test(LLM_BASE);
const LLM_OLLAMA_ROOT = LLM_BASE.replace(/\/v1\/?$/, '').replace(/\/+$/, '');
const stripThink = (t) => {
  let s = String(t == null ? '' : t);
  s = s.replace(/<think>[\s\S]*?<\/think>/g, '');
  const idx = s.indexOf('<think>');
  if (idx >= 0) s = s.slice(0, idx);
  return s.trim();
};

/* 联网搜索（第三方搜索 API，可插拔；未配置 Key 时优雅降级，不抛错）。
   边界：仅检索公开通用资料（医学指南、说明书、百科等）；患者身份/诊断/病史
   一律取自本地库，禁止联网检索患者信息；结果仅供医生核对参考。 */
const SEARCH_PROVIDER = (process.env.SEARCH_PROVIDER || 'bocha').toLowerCase();
const SEARCH_API_KEY = process.env.SEARCH_API_KEY || '';
const SEARCH_BASE_URL = process.env.SEARCH_BASE_URL || (
  SEARCH_PROVIDER === 'serper' ? 'https://google.serper.dev'
  : SEARCH_PROVIDER === 'tavily' ? 'https://api.tavily.com'
  : 'https://api.bochaai.com'
);
const SEARCH_DEFAULT_COUNT = Number(process.env.SEARCH_COUNT || 6);
if (!['bocha', 'serper', 'tavily'].includes(SEARCH_PROVIDER)) {
  console.warn('[ai] 未知搜索服务商 ' + SEARCH_PROVIDER + '，将按博查格式兜底请求。');
}

/* 归一化不同服务商返回条目为统一结构 */
function normalizeSearchItem(provider, item) {
  const it = item || {};
  if (provider === 'serper') {
    return {
      title: String(it.title || ''),
      url: String(it.link || it.url || ''),
      siteName: String(it.source || it.displayedLink || ''),
      snippet: String(it.snippet || it.description || ''),
      date: it.date ? String(it.date) : undefined,
    };
  }
  if (provider === 'tavily') {
    return {
      title: String(it.title || ''),
      url: String(it.url || ''),
      siteName: String(it.source || it.siteName || ''),
      snippet: String(it.content || it.snippet || ''),
      date: it.published_date ? String(it.published_date) : undefined,
    };
  }
  // bocha（博查）
  return {
    title: String(it.name || it.title || ''),
    url: String(it.url || ''),
    siteName: String(it.siteName || ''),
    snippet: String(it.summary || it.snippet || ''),
    date: it.datePublished ? String(it.datePublished) : (it.dateLastCrawled ? String(it.dateLastCrawled) : undefined),
  };
}

/* 去除 HTML 标签与常见实体，供免 Key 兜底检索解析结果页使用 */
function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#183;/g, '·')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/* 免 Key 兜底：抓取 Bing 国内版公开结果页并解析标题/链接/摘要。
   仅用于公开通用资料核对；患者信息仍以本地病历为准。
   Bing 对无头请求会间歇返回空页（200 但 0 字节），所以带中文参数并重试两个域名。 */
const SEARCH_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function fetchSearchHtml_(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 15000);
  try {
    const upstream = await fetch(url, {
      headers: {
        'User-Agent': SEARCH_UA,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
      signal: controller.signal,
    });
    if (!upstream.ok) throw new Error('HTTP ' + upstream.status);
    return await upstream.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseBingHtml_(html, limit) {
  const blocks = html.split(/<li class="b_algo"/).slice(1);
  const results = [];
  for (const block of blocks) {
    const hm = block.match(/<h2><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h2>/);
    if (!hm) continue;
    const link = hm[1];
    const title = stripHtml(hm[2]);
    const pm = block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    const snippet = pm ? stripHtml(pm[1]) : '';
    if (!title || !/^https?:\/\//.test(link)) continue;
    results.push({ title, url: link, siteName: '', snippet, date: undefined });
    if (results.length >= limit) break;
  }
  return results;
}

/* 百度结果块：百度的结果标题最贴查询词，作为首选检索源；Bing 作备用 */
function parseBaiduHtml_(html, limit) {
  const blocks = html.split(/<div[^>]+class="result[^"]*c-container/).slice(1);
  const results = [];
  for (const block of blocks) {
    const hm = block.match(/<h3[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!hm) continue;
    const link = hm[1];
    let title = stripHtml(hm[2]).replace(/\s*-\s*精选笔记\s*$/i, '').trim();
    if (!title || title.length < 4 || /^(查看更多|网页|资讯|视频|图片|地图)$/.test(title)) continue;
    const sm = block.match(/<span[^>]*class="[^"]*content-right[^"]*"[^>]*>([\s\S]*?)<\/span>/)
      || block.match(/<div[^>]*class="[^"]*c-abstract[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    const snippet = sm ? stripHtml(sm[1]) : '';
    results.push({ title, url: link, siteName: '', snippet, date: undefined });
    if (results.length >= limit) break;
  }
  return results;
}

/* 360 搜索：无头请求最稳的免 Key 源（每次约 500–600 KB，结果块固定） */
function parse360Html_(html, limit) {
  const blocks = html.split(/<li[^>]+class="res-list/).slice(1);
  const results = [];
  for (const block of blocks) {
    const hm = block.match(/<h3[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!hm) continue;
    let link = hm[1];
    if (!/^https?:\/\//.test(link)) link = 'https://www.so.com' + (link.charAt(0) === '/' ? '' : '/') + link;
    const title = stripHtml(hm[2]);
    if (!title || title.length < 4) continue;
    const sm = block.match(/<p[^>]*class="[^"]*res-desc[^"]*"[^>]*>([\s\S]*?)<\/p>/)
      || block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    const snippet = sm ? stripHtml(sm[1]) : '';
    results.push({ title, url: link, siteName: '', snippet, date: undefined });
    if (results.length >= limit) break;
  }
  return results;
}

async function bingWebSearch(query, count) {
  const limit = Math.min(Math.max(Number(count) || SEARCH_DEFAULT_COUNT, 1), 20);
  const eq = encodeURIComponent(query);
  const loaders = [
    async () => parse360Html_(await fetchSearchHtml_('https://www.so.com/s?q=' + eq, 15000), limit),
    async () => parseBaiduHtml_(await fetchSearchHtml_('https://www.baidu.com/s?wd=' + eq + '&rn=' + limit, 15000), limit),
    async () => parseBingHtml_(await fetchSearchHtml_('https://cn.bing.com/search?q=' + eq + '&count=' + limit + '&setlang=zh-CN&cc=cn', 15000), limit),
    async () => parseBingHtml_(await fetchSearchHtml_('https://www.bing.com/search?q=' + eq + '&count=' + limit + '&setlang=zh-CN&cc=cn', 15000), limit),
  ];
  /* 几个源并行抓，合并后按“标题命中 + 站点权威度”排序：单字词条、文库下载页排后面 */
  const lists = await Promise.all(loaders.map((load) => load().catch(() => [])));
  const kws = String(query || '').split(/[\s,，、;；]+/).filter((w) => w.length >= 2);
  const seen = new Set();
  const merged = [];
  for (const list of lists) {
    for (const item of (list || [])) {
      const key = String(item.title || '').replace(/\s+/g, '') + '|' + String(item.url || '');
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
  }
  if (!merged.length) return [];
  const JUNK_RE = /双色球|彩票|开奖|小游戏|游戏下载|小说|百度图片|图片大全|图片欣赏/;
  const clean = merged.filter((it) => !JUNK_RE.test(String(it.title || '')));
  if (!clean.length) return [];
  let host = '';
  const scoreOf = (item) => {
    const title = String(item.title || '');
    const snippet = String(item.snippet || '');
    let s = 0;
    for (const k of kws) {
      if (title.indexOf(k) >= 0) s += 3;
      else if (snippet.indexOf(k) >= 0) s += 1;
    }
    try { host = new URL(item.url).hostname.toLowerCase(); } catch (e) { host = ''; }
    if (/(who\.int|msdmanuals|medlive|dxy\.cn|yiigle|nhc\.gov|cma\.org|wjw\.|gov\.cn)/.test(host)) s += 2;
    if (/(wenku|人人文库|道客|doc88|book118|download|so\.com\/link|ai\.so\.com)/.test(host + ' ' + title)) s -= 4;
    if (snippet.length > 40) s += 1;
    if (/（汉语文字）|_百度百科$/.test(title) && !title.match(new RegExp(kws[0] || '@@'))) s -= 3;
    return s;
  };
  const scored = clean.map((item) => ({ item, s: scoreOf(item) }));
  const relevant = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  const pool = relevant.length ? relevant : scored;
  return pool.slice(0, limit).map((x) => x.item);
}

/* 搜索结果按关键词命中度排序：Bing 有时会把“双”“儿童”这类单字百科卡片排在前面，
   导致医生点开联网只看到词条解释。命中查询词的条目优先。 */
function filterRelevantResults_(results, query) {
  const kws = String(query || '').split(/[\s,，、;；]+/).filter((w) => w.length >= 2);
  if (!kws.length || !results.length) return results;
  const scored = results.map((r) => {
    const text = String((r.title || '') + ' ' + (r.snippet || ''));
    const hits = kws.filter((k) => text.indexOf(k) >= 0).length;
    return { r, hits };
  });
  const kept = scored.filter((s) => s.hits > 0);
  if (!kept.length) return results;
  kept.sort((a, b) => b.hits - a.hits);
  return kept.map((s) => s.r);
}

async function webSearch(query, count) {
  const q = String(query || '').trim();
  if (!q) return { enabled: false, message: '搜索关键词为空', query: '', results: [] };
  // 未配置第三方 Key 时，走免 Key 的 Bing 公开检索兜底；兜底也失败再降级本地提示。
  if (!SEARCH_API_KEY) {
    try {
      const results = await bingWebSearch(q, count);
      if (results.length) return { enabled: true, message: '', query: q, results, provider: 'bing' };
      return { enabled: false, message: '免 Key 兜底检索未返回结果；患者与病历信息仍以本地库为准，本次为本地模型生成。', query: q, results: [] };
    } catch (e) {
      return { enabled: false, message: '联网检索暂不可用（兜底检索失败: ' + String((e && e.message) || e) + '）；患者与病历信息仍以本地库为准，本次为本地模型生成。', query: q, results: [] };
    }
  }
  const limit = Math.min(Math.max(Number(count) || SEARCH_DEFAULT_COUNT, 1), 50);
  try {
    let url, headers, body;
    if (SEARCH_PROVIDER === 'serper') {
      url = SEARCH_BASE_URL + '/search';
      headers = { 'X-API-KEY': SEARCH_API_KEY, 'Content-Type': 'application/json' };
      body = { q: q, num: limit };
    } else if (SEARCH_PROVIDER === 'tavily') {
      url = SEARCH_BASE_URL + '/search';
      headers = { Authorization: 'Bearer ' + SEARCH_API_KEY, 'Content-Type': 'application/json' };
      body = { query: q, max_results: Math.min(limit, 20) };
    } else {
      url = SEARCH_BASE_URL + '/v1/web-search';
      headers = { Authorization: 'Bearer ' + SEARCH_API_KEY, 'Content-Type': 'application/json' };
      body = { query: q, summary: true, freshness: 'noLimit', count: limit };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const upstream = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
    clearTimeout(timer);
    const data = await upstream.json();
    if (!upstream.ok) {
      const em = (data && (data.msg || data.message)) || ('HTTP ' + upstream.status);
      throw new Error(String(em));
    }
    let value = [];
    if (SEARCH_PROVIDER === 'serper') {
      value = data.organic || [];
    } else if (SEARCH_PROVIDER === 'tavily') {
      value = data.results || [];
    } else {
      if (typeof data.code === 'number' && data.code !== 200) {
        throw new Error(String((data && (data.msg || data.message)) || ('code=' + data.code)));
      }
      value = (data && data.data && data.data.webPages && data.data.webPages.value) || [];
    }
    const results = filterRelevantResults_(value.slice(0, limit).map((item) => normalizeSearchItem(SEARCH_PROVIDER, item)), q);
    return { enabled: true, message: '', query: q, results };
  } catch (e) {
    return { enabled: true, message: '联网搜索失败: ' + String((e && e.message) || e), query: q, results: [] };
  }
}

/* 把检索结果格式化为上下文参考片段；无结果返回空串 */
function formatSearchRefs(query, refs) {
  if (!refs || !refs.length) return '';
  const lines = refs.map((item, i) => {
    const head = (i + 1) + '. ' + (item.title || '（无标题）');
    const meta = [item.siteName, item.date].filter(Boolean).join(' · ');
    const snippet = item.snippet || '';
    const url = item.url || '';
    return [head, meta ? '[' + meta + ']' : '', snippet, url ? '来源: ' + url : ''].filter(Boolean).join('\n');
  });
  return '【联网检索参考资料：' + query + '】（以下为公开资料，仅供医生核对参考，须自行判断并标注来源；' +
    '患者身份、诊断、病史、检查结果一律以本地病历为准，不得照搬网络内容）\n' + lines.join('\n\n');
}

/* AI 健康检查：真正探测大模型服务是否可达，避免 Ollama 没启动时 AI 入口仍显示、点开却 503。 */
app.get('/api/ai/health', async (req, res) => {
  let enabled = false;
  try {
    const base = String(LLM_BASE).replace(/\/+$/, '');
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 2500);
    const r = await fetch(base + '/models', {
      headers: LLM_API_KEY ? { Authorization: 'Bearer ' + LLM_API_KEY } : {},
      signal: ac.signal,
    });
    clearTimeout(timer);
    enabled = r.ok;
  } catch {
    enabled = false;
  }
  res.json({ enabled, model: LLM_MODEL, provider: 'local' });
});

/* 联网搜索代理：返回归一化结果；未配置 Key 时返回降级提示 */
app.post('/api/ai/search', async (req, res) => {
  const body = req.body || {};
  res.json(await webSearch(body.query || '', body.count));
});

async function callLocalLlm_(messages, maxTokens, temperature) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);
  try {
    let content = '';
    if (LLM_IS_OLLAMA) {
      /* 直连 Ollama 原生接口，才能显式指定 num_ctx；OpenAI 兼容层不认这个参数 */
      /* 必须用流式：ollama 非流式要等整段生成完才回响应头，
         Node/undici 默认 headersTimeout 300s 会直接断开，前端就表现为 502。
         流式下响应头立即返回，逐块读取再累加，长文也不会被超时掐断。 */
      const r = await fetch(LLM_OLLAMA_ROOT + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: LLM_MODEL,
          messages,
          stream: true,
          keep_alive: '30m',
          options: {
            temperature,
            num_ctx: LLM_NUM_CTX,
            num_predict: maxTokens,
          },
        }),
        signal: controller.signal,
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        const msg = (data && (data.error || data.message)) || ('Ollama 返回 ' + r.status);
        throw new Error(String(msg));
      }
      if (r.body) {
        const reader = r.body.getReader();
        const decoder = new TextDecoder();
        let pending = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          pending += decoder.decode(value, { stream: true });
          const lines = pending.split('\n');
          pending = lines.pop() || '';
          for (const line of lines) {
            const text = line.trim();
            if (!text) continue;
            let chunk = null;
            try { chunk = JSON.parse(text); } catch { continue; }
            if (chunk && chunk.error) throw new Error(String(chunk.error));
            if (chunk && chunk.message && chunk.message.content) content += chunk.message.content;
          }
        }
        const tail = pending.trim();
        if (tail) {
          try {
            const chunk = JSON.parse(tail);
            if (chunk && chunk.error) throw new Error(String(chunk.error));
            if (chunk && chunk.message && chunk.message.content) content += chunk.message.content;
          } catch { /* 末尾残片忽略 */ }
        }
      }
    } else {
      const upstream = await fetch(LLM_BASE + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + LLM_API_KEY },
        body: JSON.stringify({
          model: LLM_MODEL,
          messages,
          temperature,
          max_tokens: maxTokens,
          stream: false,
        }),
        signal: controller.signal,
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const msg = (data && (data.error?.message || data.error || data.message)) || ('模型服务返回 ' + upstream.status);
        throw new Error(String(msg));
      }
      content = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    }
    return stripThink(content);
  } finally {
    clearTimeout(timer);
  }
}

app.post('/api/ai/chat', async (req, res) => {
  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) && body.messages.length
      ? body.messages
      : [{ role: 'user', content: body.message || '' }];
    let system = body.system || '';
    let searchRefs = [];
    let searchNote = '';

    // 检索增强：显式传入 searchQuery 时，先检索公开资料并拼入 system 上下文
    if (body.searchQuery && String(body.searchQuery).trim()) {
      try {
        const sw = await webSearch(String(body.searchQuery).trim(), body.searchCount);
        searchRefs = Array.isArray(sw.results) ? sw.results : [];
        if (!searchRefs.length) searchNote = sw.message || '联网检索未返回结果';
        const refs = formatSearchRefs(sw.query, sw.results);
        if (refs) system = system ? system + '\n\n' + refs : refs;
      } catch (e) {
        searchNote = '联网检索增强失败，跳过检索: ' + String((e && e.message) || e);
        console.warn('[ai] 联网检索增强失败，跳过检索:', String((e && e.message) || e));
      }
    }

    if (system && !messages.some((m) => m.role === 'system')) {
      messages.unshift({ role: 'system', content: system });
    }
    const requestedMaxTokens = Math.min(Math.max(Number(body.maxTokens) > 0 ? Number(body.maxTokens) : 16384, 512), 32768);
    /* 输入 + 输出必须落在 num_ctx 内，否则 Ollama 会报上下文超限/截断系统提示词，
       前端表现为长文撰写失败或 502。中文按 1 字≈1 token 保守估算。 */
    const promptChars = messages.reduce((n, m) => n + String((m && m.content) || '').length, 0);
    const tokenBudget = Math.max(512, LLM_NUM_CTX - promptChars - 512);
    const maxTokens = Math.min(requestedMaxTokens, tokenBudget);
    if (maxTokens < requestedMaxTokens) {
      console.warn(`[ai] 上下文接近上限，输出额度 ${requestedMaxTokens} → ${maxTokens}（prompt ${promptChars} 字，num_ctx ${LLM_NUM_CTX}）`);
    }
    let reply = await callLocalLlm_(messages, maxTokens, body.temperature ?? 0.3);
    /* 推理型模型可能把额度全用在思考上、正文为空：翻倍额度重试一次，避免前端只看到“未返回内容” */
    if (!reply) {
      const retryTokens = Math.min(maxTokens * 2, 32768);
      if (retryTokens > maxTokens) {
        reply = await callLocalLlm_(messages, retryTokens, body.temperature ?? 0.3);
      }
    }
    res.json({ reply, model: LLM_MODEL, searchRefs, searchNote });
  } catch (e) {
    const detail = String((e && e.message) || e);
    const timeout = /abort|timeout/i.test(detail);
    res.status(503).json({
      error: timeout ? '本地大模型响应超时，请缩短篇幅要求后重试' : '本地大模型暂不可用',
      detail,
    });
  }
});

/* 同步手动触发：前端刚保存完想立刻让线上/本地一致时调用 */
app.post('/sync/flush-now', async (req, res) => {
  try { res.json(Object.assign({ ok: true }, await sync.flush())); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});
app.post('/api/sync/flush-now', async (req, res) => {
  try { res.json(Object.assign({ ok: true }, await sync.flush())); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});
app.get('/api/sync/pull-now', async (req, res) => {
  try { res.json(Object.assign({ ok: true }, await sync.pullChanges())); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

/* ---------- 诊断（ICD-10 国家医保版）检索：给编辑器“写诊断”用的数据源 ----------
   编辑器里的诊断数据元会带 data-hm-search-url 指向本接口，
   POST { searchText } → 返回 { data: [{code,name,displayVal}] }（官方插件要求的结构） */
const ICD_FILES = [
  'D:\\EMR\\data\\local-api\\dict_icd.json',
  'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\public\\data\\icd10-nhsa.json',
  'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\icd10.min.json',
  'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\icd11.min.json',
];
const ICD_TS_PAIR_FILES = [
  'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\icd10-extra.ts',
  'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\icd11-extra.ts',
];
const ICD_FALLBACK_MAP_FILE = 'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\utils\\diagnosis-icd.ts';
let icdCache = null;

/* 线上诊断库（custom_diagnoses / icd）合并进本地检索：
   线上 export-all 里 tables.icd 的 rows 既有 ICD 编码也有自建诊断，
   之前诊断下拉只查本地 dict_icd，线上自建的全部搜不到。 */
function loadOnlineDiagnoses() {
  const files = [
    'D:\\EMR\\data\\sync\\online-export.json',
    path.join(DATA_DIR, 'custom_diagnoses.json'),
    /* 线上诊断库全量导出（自建诊断 + 已同步的线上条目） */
    path.join(DATA_DIR, 'sync_icd-online.json'),
    path.join(DATA_DIR, 'dict_icd.json'),
  ];
  const out = [];
  for (const f of files) {
    try {
      if (!fs.existsSync(f)) continue;
      const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
      let rows = [];
      if (Array.isArray(raw)) rows = raw;
      else if (raw && raw.tables && raw.tables.icd) {
        rows = Array.isArray(raw.tables.icd) ? raw.tables.icd : (raw.tables.icd.rows || []);
      } else if (raw && Array.isArray(raw.rows)) rows = raw.rows;
      for (const x of rows) {
        if (!x || x._deleted_at) continue;
        const name = String(x.name || x.icdName || x.icd_name || '').trim();
        if (!name) continue;
        out.push({
          code: String(x.code || x.icdCode || x.icd_code || x.diseaseKey || 'CUSTOM'),
          name,
          py: String(x.py || x.pinyin || ''),
          chapter: String(x.chapter || x.chapter_name || x.chapterName || '医院自建诊断'),
          level: Number(x.level || 3) || 3,
          source: 'online',
        });
      }
    } catch (e) { console.warn('[icd] online merge failed', f, e.message); }
  }
  return out;
}

/* 没有章节字段的诊断按 ICD-10 编码首字母归章，保证前端章节导航完整 */
function icdChapterOf(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return '医院自建诊断';
  if (c.startsWith('CUSTOM')) return '医院自建诊断';
  const ch = c[0];
  const map = {
    A: 'A00-B99 某些传染病和寄生虫病',
    B: 'A00-B99 某些传染病和寄生虫病',
    C: 'C00-D48 肿瘤',
    D: 'D50-D89 血液及造血器官疾病和某些涉及免疫机制的疾患',
    E: 'E00-E90 内分泌、营养和代谢疾病',
    F: 'F00-F99 精神和行为障碍',
    G: 'G00-G99 神经系统疾病',
    H: 'H00-H95 眼和附器疾病、耳和乳突疾病',
    I: 'I00-I99 循环系统疾病',
    J: 'J00-J99 呼吸系统疾病',
    K: 'K00-K93 消化系统疾病',
    L: 'L00-L99 皮肤和皮下组织疾病',
    M: 'M00-M99 肌肉骨骼系统和结缔组织疾病',
    N: 'N00-N99 泌尿生殖系统疾病',
    O: 'O00-O99 妊娠、分娩和产褥期',
    P: 'P00-P96 起源于围生期的某些情况',
    Q: 'Q00-Q99 先天性畸形、变形和染色体异常',
    R: 'R00-R99 症状、体征和临床与实验室异常所见',
    S: 'S00-T98 损伤、中毒和外因的某些其他后果',
    T: 'S00-T98 损伤、中毒和外因的某些其他后果',
    V: 'V01-Y98 疾病和死亡的外因',
    W: 'V01-Y98 疾病和死亡的外因',
    X: 'V01-Y98 疾病和死亡的外因',
    Y: 'V01-Y98 疾病和死亡的外因',
    Z: 'Z00-Z99 影响健康状态和与保健机构接触的因素',
  };
  return map[ch] || '其他诊断';
}

function normalizeIcdRow(x) {
  if (!x) return null;
  let code = '';
  let name = '';
  let py = '';
  let chapter = '';
  let level = 3;
  if (Array.isArray(x)) {
    code = String(x[0] || '');
    name = String(x[1] || '');
  } else {
    code = String(x.code || x.icdCode || x.icd_code || x.diseaseKey || '');
    name = String(x.name || x.icdName || x.icd_name || '');
    py = String(x.py || x.pinyin || '');
    chapter = String(x.chapter || x.chapter_name || x.chapterName || '');
    level = Number(x.level || 3) || 3;
  }
  name = name.trim();
  if (!name) return null;
  return { code: code.trim(), name, py, chapter: chapter.trim() || icdChapterOf(code), level };
}

function pushIcdEntry(list, seen, item) {
  if (!item || !item.name) return;
  const key = item.name;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(item);
}

function loadTsPairEntries(file) {
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, 'utf8');
  const re = /\[\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\]/g;
  const out = [];
  let m;
  while ((m = re.exec(text))) out.push({ code: m[1], name: m[2], py: '' });
  return out;
}

function loadFallbackIcdMap(file) {
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf('FALLBACK_ICD_MAP');
  if (start < 0) return [];
  const eq = text.indexOf('=', start);
  const open = text.indexOf('{', eq);
  const close = text.indexOf('\n};', open);
  if (open < 0 || close < 0) return [];
  const block = text.slice(open + 1, close);
  const re = /['"]([^'"]+)['"]\s*:\s*['"]([^'"]+)['"]/g;
  const out = [];
  let m;
  while ((m = re.exec(block))) out.push({ code: m[2], name: m[1], py: '' });
  return out;
}

function loadIcd() {
  if (icdCache) return icdCache;
  icdCache = [];
  const seen = new Set();
  for (const f of ICD_FILES) {
    try {
      if (!fs.existsSync(f)) continue;
      const arr = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (Array.isArray(arr) && arr.length) {
        const loaded = arr.map(normalizeIcdRow).filter(Boolean);
        for (const it of loaded) pushIcdEntry(icdCache, seen, it);
        console.log('[icd] loaded', loaded.length, 'codes from', path.basename(f));
      }
    } catch (e) { console.error('[icd] load failed', f, e.message); }
  }
  for (const f of ICD_TS_PAIR_FILES) {
    try {
      const loaded = loadTsPairEntries(f);
      for (const it of loaded) pushIcdEntry(icdCache, seen, it);
      if (loaded.length) console.log('[icd] loaded', loaded.length, 'pair extras from', path.basename(f));
    } catch (e) { console.error('[icd] ts extra load failed', f, e.message); }
  }
  try {
    const fallback = loadFallbackIcdMap(ICD_FALLBACK_MAP_FILE);
    for (const it of fallback) pushIcdEntry(icdCache, seen, it);
    if (fallback.length) console.log('[icd] loaded', fallback.length, 'fallback aliases');
  } catch (e) { console.error('[icd] fallback map load failed', e.message); }
  /* 线上诊断库并入（同名的以本地为准，线上补充其余） */
  const online = loadOnlineDiagnoses();
  if (online.length) {
    for (const it of online) pushIcdEntry(icdCache, seen, it);
    console.log('[icd] merged online diagnoses', online.length, '→ total', icdCache.length);
  }
  return icdCache;
}

function icdSearch(text, limit) {
  const q = String(text || '').trim();
  const list = loadIcd();
  if (!q) return list.slice(0, limit).map((it) => ({
    code: it.code,
    name: it.name,
    displayVal: it.name + ' 【' + it.code + '】',
  }));
  const lq = q.toLowerCase();
  const exact = [];
  const prefix = [];
  const contains = [];
  for (const it of list) {
    const name = it.name;
    const code = it.code.toLowerCase();
    if (name === q) {
      exact.push(it);
    } else if (name.includes(q) || code === lq || code.startsWith(lq)) {
      if (name.indexOf(q) === 0 || code.startsWith(lq)) prefix.push(it);
      else contains.push(it);
    } else if (it.py && it.py.toLowerCase().includes(lq)) {
      contains.push(it);
    }
    if (exact.length + prefix.length > limit * 2) break;
  }
  /* “抑郁症/糖尿病”这类口语写法，ICD 正名常是“抑郁发作/2型糖尿病”，
     整词搜不到时去掉末尾“症/病”再搜一次，避免看起来像检索坏了 */
  if (!exact.length && !prefix.length && !contains.length && q.length > 2 && /[症病]$/.test(q)) {
    return icdSearch(q.slice(0, -1), limit);
  }
  return exact.concat(prefix, contains).slice(0, limit).map((it) => ({
    code: it.code,
    name: it.name,
    chapter: it.chapter || icdChapterOf(it.code),
    level: it.level || 3,
    displayVal: it.name + ' 【' + it.code + '】',
  }));
}

function handleIcd(req, res) {
  const body = req.body || {};
  const text = body.searchText || body.q || req.query.q || '';
  const limit = Math.min(Number(body.limit) || 30, 300);
  const data = icdSearch(text, limit);
  res.json({ ok: true, total: data.length, data });
}
app.post('/icd-search', handleIcd);
app.post('/api/icd-search', handleIcd);
app.get('/api/icd-search', handleIcd);

/* 医院诊断库全量：客户端诊断选择器只从这里取数，不再读编辑器自带静态 ICD 文件 */
app.get('/api/icd-list', (req, res) => {
  const list = loadIcd();
  res.json({ ok: true, total: list.length, data: list });
});

/* 手术/操作检索：数据来自客户端手术目录（ICD-9-CM-3），供病案首页手术行选择器使用 */
let surgeryCache = null;
function loadSurgery() {
  if (surgeryCache) return surgeryCache;
  const f = path.join(DATA_DIR, 'surgery_catalog.json');
  try {
    surgeryCache = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    console.error('[surgery] load failed', e.message);
    surgeryCache = [];
  }
  return surgeryCache;
}
function handleSurgery(req, res) {
  const body = req.body || {};
  const q = String(body.q || body.searchText || req.query.q || '').trim();
  const lq = q.toLowerCase();
  const limit = Math.min(Number(body.limit) || 100, 100);
  const list = loadSurgery();
  const hit = !q
    ? list.slice(0, limit)
    : list
      .filter((x) => x.name.includes(q) || String(x.code).toLowerCase().includes(lq))
      .slice(0, limit);
  res.json({ ok: true, total: hit.length, data: hit });
}
app.post('/api/surgery-search', handleSurgery);
app.get('/api/surgery-search', handleSurgery);

// 通用资源路由：/api/<分组>/<资源>[/<id>]
// 例：/api/his/patients、/api/mail/templates、/api/assessment/scales
/* 同名但尚未关联本病历的测评：供医生在病历页手动勾选，不自动按姓名/日期硬绑。
   必须排在 /api/assessments/:id 前面，否则 unlinked 会被当成一条测评 id。 */
app.get('/api/assessments/unlinked', async (req, res) => {
  const name = pmText_(req.query.userName);
  if (!name) return res.json([]);
  const local = readStore('assessments')
    .filter((a) => pmText_(a.userName || a.user_name) === name)
    .filter((a) => !pmText_(a.clinicRecordId || a.clinic_record_id))
    .filter((a) => !a.deleted_at && !a.deletedAt)
    .map(assessmentOut_);
  let online = [];
  try {
    const u = `${ONLINE_BASE}/api/assessments?userName=${encodeURIComponent(name)}&pageSize=200`;
    const r = await fetch(u);
    if (r.ok) {
      const j = await r.json();
      online = (Array.isArray(j.items) ? j.items : [])
        .filter((a) => pmText_(a.userName || a.user_name) === name)
        .filter((a) => !pmText_(a.clinicRecordId || a.clinic_record_id))
        .map(assessmentOut_);
    }
  } catch (e) {
    console.warn('[assessments] 拉取线上未关联测评失败:', e && e.message);
  }
  const seen = new Set();
  return res.json([...local, ...online]
    .filter((a) => {
      if (!a.id || seen.has(a.id)) return false;
      seen.add(a.id);
      return true;
    })
    .sort((a, b) => {
      const ta = Date.parse(a.createdAt || '') || 0;
      const tb = Date.parse(b.createdAt || '') || 0;
      return tb - ta;
    }));
});

/* 手动把一条历史测评挂到指定病历：只改本地并触发同步，不做姓名/时间自动匹配。 */
/* 历史报告补算可靠性：保存到本地并进入同步队列，不改变原始答案/分数 */
app.post('/api/assessments/:id/reliability', async (req, res) => {
  const id = pmText_(req.params.id);
  const reliability = (req.body || {}).reliability;
  if (!id || !reliability || typeof reliability !== 'object' || Array.isArray(reliability)) {
    return res.status(400).json({ updated: false, message: '缺少可靠性评估数据' });
  }
  let rows = readStore('assessments');
  let hit = rows.find((a) => String(a.id) === id);
  if (!hit) {
    await fetchCloudAssessmentById(id);
    rows = readStore('assessments');
    hit = rows.find((a) => String(a.id) === id);
  }
  if (!hit) return res.status(404).json({ updated: false, message: '测评记录不存在' });
  const saved = { ...reliability, backfilled: true };
  rows = rows.map((a) => (String(a.id) === id
    ? { ...a, reliability: saved, _updated_at: new Date().toISOString() }
    : a));
  writeStore('assessments', rows);
  try { await sync.flush(); } catch (e) { console.warn('[assessments] 可靠性评估即时推送失败:', e && e.message); }
  return res.json({ updated: true, reliability: saved });
});

app.post('/api/assessments/:id/link', async (req, res) => {
  const id = pmText_(req.params.id);
  const clinicRecordId = pmText_((req.body || {}).clinicRecordId);
  if (!id || !clinicRecordId) return res.status(400).json({ linked: false, message: '缺少测评 id 或病历 id' });
  const record = readStore('clinic/records').find((r) => String(r.id) === clinicRecordId);
  // 页面可能读的是浏览器本地草稿，服务端 clinic_records 尚未落盘；此时用页面带过来的
  // 患者姓名做一致性校验即可，不能因为服务端找不到病历就阻断手动关联。
  const fallbackPatientName = pmText_((req.body || {}).patientName);
  if (!record && !fallbackPatientName) {
    return res.status(404).json({ linked: false, message: '病历不存在' });
  }
  let rows = readStore('assessments');
  let hit = rows.find((a) => String(a.id) === id);
  if (!hit) {
    /* 线上独有记录：先拉回本地落盘，再写外键，随后由同步队列推回线上。 */
    await fetchCloudAssessmentById(id);
    rows = readStore('assessments');
    hit = rows.find((a) => String(a.id) === id);
  }
  if (!hit) return res.status(404).json({ linked: false, message: '测评记录不存在' });
  const assessmentName = pmText_(hit.userName || hit.user_name);
  const recordName = record
    ? pmText_(record.patientName || record.patient_name || record.name)
    : fallbackPatientName;
  if (!assessmentName || !recordName || assessmentName !== recordName) {
    return res.status(409).json({ linked: false, message: '测评姓名与病历患者姓名不一致，已拒绝关联' });
  }
  const now = new Date().toISOString();
  const updated = rows.map((a) => String(a.id) === id
    ? {
      ...a,
      clinic_record_id: clinicRecordId,
      clinicRecordId,
      _linked_manually: true,
      _updated_at: now,
      reliability: {
        ...(a.reliability && typeof a.reliability === 'object' && !Array.isArray(a.reliability) ? a.reliability : {}),
        manualLink: true,
        manualUnlinked: undefined,
      },
    }
    : a);
  writeStore('assessments', updated);
  try { await sync.flush(); } catch (e) { console.warn('[assessments] 关联即时推送失败:', e && e.message); }
  const out = assessmentOut_(updated.find((a) => String(a.id) === id));
  return res.json({ linked: true, assessment: out });
});

/* 取消医生手动关联；自动回挂或身份兜底展示的报告不允许取消 */
app.post('/api/assessments/:id/unlink', async (req, res) => {
  const id = pmText_(req.params.id);
  const clinicRecordId = pmText_((req.body || {}).clinicRecordId);
  if (!id || !clinicRecordId) return res.status(400).json({ unlinked: false, message: '缺少测评 id 或病历 id' });
  const rows = readStore('assessments');
  const hit = rows.find((a) => String(a.id) === id);
  if (!hit) return res.status(404).json({ unlinked: false, message: '测评记录不存在' });
  const current = pmText_(hit.clinic_record_id || hit.clinicRecordId);
  if (current !== clinicRecordId) {
    return res.status(409).json({ unlinked: false, message: '该测评当前未关联到本病历，无法取消' });
  }
  const manual = hit._linked_manually === true
    || Boolean(hit.reliability && typeof hit.reliability === 'object' && hit.reliability.manualLink === true);
  if (!manual) {
    return res.status(409).json({ unlinked: false, message: '仅支持取消医生手动关联的报告' });
  }
  const now = new Date().toISOString();
  const updated = rows.map((a) => String(a.id) === id
    ? {
      ...a,
      clinic_record_id: null,
      clinicRecordId: null,
      _linked_manually: false,
      _updated_at: now,
      reliability: {
        ...(a.reliability && typeof a.reliability === 'object' && !Array.isArray(a.reliability) ? a.reliability : {}),
        manualLink: false,
        manualUnlinked: true,
      },
    }
    : a);
  writeStore('assessments', updated);
  try { await sync.flush(); } catch (e) { console.warn('[assessments] 取消关联即时推送失败:', e && e.message); }
  const out = assessmentOut_(updated.find((a) => String(a.id) === id));
  return res.json({ unlinked: true, assessment: out });
});

/* 门诊病历关联的测评结果（前端固定调用 by-clinic-record 子路径，必须排在通用路由之前） */
app.get('/api/assessments/by-clinic-record/:id', async (req, res) => {
  const id = String(req.params.id || '');
  const force = pmText_(req.query.force) === '1' || pmText_(req.query.force) === 'true';
  const hit = await pullCloudAssessmentsForRecord(id, 0, force);
  res.json(hit);
});
/* 已完成量表 key 列表（前端按病历过滤已测量表），必须排在 :id 一段式路由之前 */
app.get('/api/assessments/completed-scales', async (req, res) => {
  const clinicRecordId = pmText_(req.query.clinicRecordId);
  const userName = pmText_(req.query.userName);
  const gender = normGender_(req.query.gender);
  const age = pmText_(req.query.age);
  const codeText = pmText_(req.query.code);
  const requested = pmText_(req.query.scales)
    .split(',')
    .map((s) => pmText_(s))
    .filter(Boolean);
  const matchIdentity = (a) => {
    const sameName = pmText_(a.userName || a.user_name) === userName;
    const sameGender = normGender_(a.gender) === gender;
    const sameAge = pmText_(a.age) === age;
    const inScales = requested.length === 0 || requested.includes(pmText_(a.scaleKey || a.scale_key));
    return sameName && sameGender && sameAge && inScales;
  };
  const createdAtOf = (a) => new Date(a.createdAt || a.created_at || a._created_at || 0).getTime();
  let sinceTs = 0;
  if (codeText) {
    const codeRow = readStore('admin/assessment-codes').find((x) => pmText_(x.code) === codeText);
    const codeCreated = codeRow && (codeRow.createdAt || codeRow.created_at || codeRow._created_at);
    sinceTs = codeCreated ? new Date(codeCreated).getTime() : 0;
  }

  let linked = [];
  if (clinicRecordId) {
    // 有病历号：只认直接关联该病历的作答，不再退到姓名/性别/年龄做跨人兜底，
    // 避免同名历史记录或测试残留被误判为本病历“已完成”而跳过作答。
    // 专属码批次有生成时间闸门时，允许按身份兜底捞回未写病历外键的作答：
    // 患者扫码提交时云端记录常没有 clinicRecordId，只认外键会让已做的 SDS 仍显示“开始作答”。
    linked = await pullCloudAssessmentsForRecord(clinicRecordId, sinceTs, Boolean(sinceTs));
  } else if (userName && gender && age) {
    // 无病历号（匿名/独立扫码）：身份三要素一致才纳入。
    linked = readStore('assessments').filter(matchIdentity).map(assessmentOut_);
  }
  if (sinceTs) {
    linked = linked.filter((a) => {
      const t = createdAtOf(a);
      // 专属码批次只认本码生成之后的作答；无时间戳的历史记录一律不计入
      return t && t >= sinceTs;
    });
  }
  const keys = Array.from(
    new Set(
      (linked || [])
        .map((a) => pmText_(a.scaleKey || a.scale_key))
        .filter(Boolean),
    ),
  );
  res.json({ scaleKeys: keys });
});
/* 公开测评码批次：本地批量码生成后，二维码弹窗会给 /assessment-batch/<batchId>
   入口；旧版本地没有这个路由，手机打开批次页直接 404。必须排在 /codes/:code 之前。 */
app.get('/api/assessments/codes/batch/:batchId', async (req, res) => {
  const batchId = pmText_(req.params.batchId);
  const rows = readStore('admin/assessment-codes')
    .filter((x) => !x.deleted_at && !x.deletedAt)
    .filter((x) => pmText_(x.batchId || x.batch_id) === batchId);
  if (rows.length) {
    const now = Date.now();
    const items = rows.map((row) => {
      const statusRaw = pmText_(row.status);
      const isCompleted = statusRaw === 'completed' || statusRaw === 'used';
      const expiresAt = pmText_(row.expiresAt || row.expires_at);
      const isExpired = !isCompleted && expiresAt && new Date(expiresAt).getTime() < now;
      return {
        code: pmText_(row.code),
        scaleKey: pmText_(row.scaleKey || row.scale_key),
        scaleName: pmText_(row.scaleName || row.scale_name),
        status: isCompleted ? 'completed' : (isExpired ? 'expired' : 'active'),
      };
    });
    const patientName = rows.map((r) => pmText_(r.patientName || r.patient_name)).find(Boolean) || undefined;
    const first = rows[0] || {};
    return res.json({
      items,
      patientName,
      patientId: pmText_(first.patientId || first.patient_id) || undefined,
      gender: pmText_(first.gender) || undefined,
      age: pmText_(first.age) || undefined,
      department: pmText_(first.department) || undefined,
      bedNo: pmText_(first.bedNo || first.bed_no) || undefined,
      inpatientNo: pmText_(first.inpatientNo || first.inpatient_no) || undefined,
      allCompleted: items.length > 0 && items.every((i) => i.status === 'completed'),
    });
  }
  /* 本地没有这批码（线上生成的批次在本地扫码）时匿名回查线上。 */
  try {
    const headers = { 'content-type': 'application/json' };
    const r = await fetch(`${ONLINE_BASE}/api/assessments/codes/batch/${encodeURIComponent(batchId)}`, { headers });
    const text = await r.text();
    return res.status(r.status).set('content-type', r.headers.get('content-type') || 'application/json').send(text);
  } catch (e) {
    return res.status(404).json({ message: '测评码批次不存在' });
  }
});
/* 公开测评码校验：必须排在 :id 一段式路由之前，避免 code 被当成记录 id */
app.get('/api/assessments/codes/:code', async (req, res) => {
  const code = pmText_(req.params.code);
  const row = readStore('admin/assessment-codes').find((x) => pmText_(x.code) === code);
  if (row) {
    const out = assessmentCodeOut_(row);
    const isUsed = out.status === 'completed' || out.status === 'used';
    const isExpired = out.expiresAt && new Date(out.expiresAt).getTime() < Date.now();
    if (isUsed) return res.status(409).json({ message: '该测评码已完成测评，不可重复作答' });
    if (isExpired) return res.status(409).json({ message: '该测评码已过期' });
    if (out.status !== 'active') return res.status(409).json({ message: '该测评码已失效' });
    return res.json({ ...out, used: false });
  }
  /* 本地未命中：回查线上，避免线上生成的专属码在本地部署版被判“不存在”。
     测评码校验是公开接口，不能把本地浏览器的 cookie/token 透传给云端：
     本地登录态与云端不是同一套，带过去会被云端鉴权当成越权请求返回 403
     “权限不足”，表现为本地扫码 500。这里始终匿名查线上。 */
  try {
    const headers = { 'content-type': 'application/json' };
    const r = await fetch(`${ONLINE_BASE}/api/assessments/codes/${encodeURIComponent(code)}`, { headers });
    const text = await r.text();
    return res.status(r.status).set('content-type', r.headers.get('content-type') || 'application/json').send(text);
  } catch (e) {
    return res.status(404).json({ message: '测评码不存在' });
  }
});
/* 单条测评详情：必须排在通用一段式路由之前，否则 /api/assessments/<id> 会被当成资源名吞成空数组 */
app.get('/api/assessments/:id', async (req, res) => {
  const id = String(req.params.id || '');
  const hit = readStore('assessments').find((x) => String(x.id) === id);
  if (hit) return res.json(assessmentOut_(hit));
  const cloud = await fetchCloudAssessmentById(id);
  if (cloud) return res.json(cloud);
  return res.status(404).json({ message: '测评记录不存在' });
});
/* 自定义诊断库：前端走 /api/clinic/custom-diagnoses，必须在本机真正落盘，
   否则诊断抽屉里查不到自定义诊断名，病历里就退化成"自定义诊断"占位。 */
app.get(['/api/clinic/custom-diagnoses', '/api/custom-diagnoses'], (req, res) => {
  let list = readStore('clinic_custom_diagnoses');
  const dept = req.query && req.query.department ? String(req.query.department) : '';
  if (dept) list = list.filter((x) => !x || !x.department || String(x.department) === dept);
  const sorted = list.slice().sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  return res.json({ items: sorted, total: sorted.length });
});
app.post(['/api/clinic/custom-diagnoses', '/api/custom-diagnoses'], (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  if (!name) return res.status(400).json({ message: '名称不能为空' });
  const list = readStore('clinic_custom_diagnoses');
  const exist = list.find((x) => x && String(x.name).trim() === name);
  if (exist) return res.json(exist);
  const item = { id: newId(), name, department: body.department || '', createdAt: new Date().toISOString() };
  list.push(item);
  writeStore('clinic_custom_diagnoses', list);
  return res.json(item);
});
function saveCustomDiagnosis_(req, res) {
  const id = String(req.params.id || '');
  const list = readStore('clinic_custom_diagnoses');
  const i = list.findIndex((x) => x && String(x.id) === id);
  if (i < 0) return res.status(404).json({ message: '自定义诊断不存在' });
  const patch = Object.assign({}, req.body || {});
  if (patch.name != null) patch.name = String(patch.name).trim();
  if (!patch.name) delete patch.name;
  list[i] = Object.assign({}, list[i], patch, { id: list[i].id });
  writeStore('clinic_custom_diagnoses', list);
  return res.json(list[i]);
}
app.patch('/api/clinic/custom-diagnoses/:id', saveCustomDiagnosis_);
app.put('/api/clinic/custom-diagnoses/:id', saveCustomDiagnosis_);
app.delete(['/api/clinic/custom-diagnoses/:id', '/api/custom-diagnoses/:id'], (req, res) => {
  const id = String(req.params.id || '');
  const list = readStore('clinic_custom_diagnoses');
  const kept = list.filter((x) => x && String(x.id) !== id);
  if (kept.length !== list.length) writeStore('clinic_custom_diagnoses', kept);
  try { sync.enqueueDelete('clinic_custom_diagnoses', [id]); } catch (e) { /* 忽略 */ }
  return res.json({ ok: true });
});
/* 只匹配「/api/资源」或「/api/资源子路径」两段，避免把 /api/clinic/records/<id> 当成资源名吞掉 */
  /* ---------- 本地邮件管理：接口在本机落盘，避免“子目录全部加载失败” ---------- */
  (function initLocalEmail() {
    const fs = require('fs');
    const pathMod = require('path');
    const EMAIL_DB = pathMod.join(__dirname, '..', 'data', 'local-api', 'email.json');
    const EMPTY = { templates: [], logs: [], patients: [], rules: [], config: { configured: false } };
    function readDb() {
      try {
        const t = fs.readFileSync(EMAIL_DB, 'utf8');
        const j = JSON.parse(t);
        return Object.assign({}, EMPTY, j);
      } catch (e) {
        return Object.assign({}, EMPTY);
      }
    }
    function writeDb(db) {
      try {
        fs.mkdirSync(pathMod.dirname(EMAIL_DB), { recursive: true });
        fs.writeFileSync(EMAIL_DB, JSON.stringify(db, null, 2), 'utf8');
      } catch (e) { /* 忽略 */ }
    }
    /* 启动即把“发件配置 + 模板 + 规则”落到本机；云端导出里若有邮件表优先用云端，没有就用同构种子 */
    try {
      require('./seed-email.js').seedEmail().then((st) => {
        console.log('[email] 本地邮箱数据就绪', st);
      }).catch((e) => console.warn('[email] 种子失败', e.message));
    } catch (eSeed) { console.warn('[email] seed-email 缺失', eSeed.message); }
    /* 历史发送记录里已经有患者邮箱，但旧版只记日志、不记患者主档。
       启动时从成功发送记录（含主题里的“文书名 - 患者 - 单号”）回填一次，
       这样同一患者第二次打开发送窗就能默认带出邮箱，而不是让人再填一遍。 */
    try {
      const db0 = readDb();
      const known = new Set((db0.patients || []).map((p) => String(p.name || p.patientName || '').trim()).filter(Boolean));
      let added = 0;
      (db0.logs || []).forEach((log) => {
        if (!log || log.status !== 'sent' || !log.to) return;
        let patientName = String(log.patientName || '').trim();
        if (!patientName) {
          const m = String(log.subject || '').match(/\s[-—]\s*([^\-—]{2,20}?)\s*[-—]\s*/);
          if (m) patientName = m[1].trim();
        }
        if (!patientName || known.has(patientName)) return;
        db0.patients.push({
          id: 'P' + Date.now() + '_' + added,
          patientKey: patientName,
          name: patientName,
          patientName,
          email: String(log.to).trim(),
          updatedAt: log.createdAt || new Date().toISOString(),
        });
        known.add(patientName);
        added += 1;
      });
      if (added) writeDb(db0);
      if (added) console.log('[email] 已从历史发送记录回填患者邮箱', added);
    } catch (eBackfill) { console.warn('[email] 邮箱回填失败', eBackfill.message); }

    const ok = (res, v) => res.json(v);
    const listWrap = (items, req) => {
      const page = Math.max(1, Number((req.query && req.query.page) || 1));
      const pageSize = Math.max(1, Number((req.query && req.query.pageSize) || 20));
      return { items, total: items.length, page, pageSize };
    };

    app.get('/api/his/email/config-status', (req, res) => {
      const db = readDb();
      const c = db.config || { configured: false };
      /* 只回传状态字段，SMTP 密码留在本地文件，不下发给前端 */
      ok(res, { configured: !!c.configured, host: c.host, port: c.port, user: c.user, secure: c.secure, from: c.from, fromName: c.fromName });
    });
    app.get('/api/his/email/templates', (req, res) => {
      const items = readDb().templates;
      /* 前端两种形态都认：裸数组 / {items}；这里都带上，避免页面读空 */
      ok(res, { items, templates: items, total: items.length });
    });
    app.get('/api/his/email/templates/:id', (req, res) => {
      const db = readDb();
      const hit = db.templates.find((x) => String(x.id) === String(req.params.id) || String(x.docType) === String(req.params.id));
      if (!hit) return res.status(404).json({ error: 'not_found' });
      ok(res, hit);
    });
    function saveTemplate(req, res) {
      const db = readDb();
      const id = req.params.id;
      const i = db.templates.findIndex((x) => String(x.id) === String(id) || String(x.docType) === String(id));
      const patch = Object.assign({}, req.body || {}, { updatedAt: new Date().toISOString() });
      if (i >= 0) {
        db.templates[i] = Object.assign({}, db.templates[i], patch, { id: db.templates[i].id });
        writeDb(db);
        return ok(res, db.templates[i]);
      }
      const item = Object.assign({ id, docType: id, isDefault: false, createdAt: new Date().toISOString() }, patch);
      db.templates.push(item); writeDb(db); ok(res, item);
    }
    app.put('/api/his/email/templates/:id', saveTemplate);
    app.patch('/api/his/email/templates/:id', saveTemplate);
    app.post('/api/his/email/templates/:id/update', saveTemplate);
    app.patch('/api/his/email/templates/:id/toggle', (req, res) => {
      const db = readDb();
      const enabled = !!(req.body && req.body.enabled);
      const hit = db.templates.find((x) => String(x.id) === String(req.params.id) || String(x.docType) === String(req.params.id));
      if (hit) { hit.enabled = enabled; hit.updatedAt = new Date().toISOString(); writeDb(db); }
      ok(res, hit || { success: false });
    });
    app.post('/api/his/email/templates/:id/test-send', (req, res) => {
      const db = readDb();
      const it = {
        id: 'L' + Date.now(), templateId: req.params.id,
        recipient: (req.body && (req.body.recipient || req.body.to)) || '',
        subject: (db.templates.find((x) => String(x.id) === String(req.params.id) || String(x.docType) === String(req.params.id)) || {}).subject || '',
        status: 'queued', local: true, createdAt: new Date().toISOString(),
      };
      db.logs.unshift(it); writeDb(db);
      ok(res, { success: true, logId: it.id, message: '本地模式：邮件已记录，未真实发信' });
    });

    app.get('/api/his/email/logs', (req, res) => ok(res, listWrap(readDb().logs, req)));
    app.post('/api/his/email/logs', (req, res) => {
      const db = readDb();
      const it = Object.assign({ id: 'L' + Date.now(), createdAt: new Date().toISOString() }, req.body || {});
      db.logs.unshift(it); writeDb(db); ok(res, it);
    });
    app.post('/api/his/email/logs/:id/resend', (req, res) => {
      const db = readDb();
      const old = db.logs.find((x) => String(x.id) === String(req.params.id)) || {};
      const it = Object.assign({}, old, { id: 'L' + Date.now(), status: 'queued', local: true, resentFrom: old.id, createdAt: new Date().toISOString() });
      db.logs.unshift(it); writeDb(db); ok(res, it);
    });

    /* 患者邮箱：前端走 patient-emails，旧本地接口叫 patients，两者都提供 */
    function listPatients(req, res) { ok(res, listWrap(readDb().patients, req)); }
    app.get('/api/his/email/patients', listPatients);
    app.get('/api/his/email/patient-emails', listPatients);
    function upsertPatient(req, res) {
      const db = readDb();
      const body = req.body || {};
      if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试患者/测试人员不能保存到邮箱台账' });
      const it = Object.assign({ id: 'P' + Date.now() }, body);
      const keyOf = (x) => String(x.patientKey || x.patientNo || x.name || x.patientName || '').trim();
      const bodyKey = keyOf(body);
      const i = db.patients.findIndex((x) => (body.id && String(x.id) === String(body.id)) || (body.patientNo && String(x.patientNo) === String(body.patientNo)) || (body.patientKey && String(x.patientKey) === String(body.patientKey)) || (bodyKey && keyOf(x) === bodyKey));
      if (i >= 0) db.patients[i] = Object.assign({}, db.patients[i], it); else db.patients.push(it);
      writeDb(db); ok(res, i >= 0 ? db.patients[i] : it);
    }
    app.post('/api/his/email/patients', upsertPatient);
    app.post('/api/his/email/patient-emails', upsertPatient);
    app.get('/api/his/email/patient-emails/by-key/:patientKey', (req, res) => {
      const key = decodeURIComponent(String(req.params.patientKey || '')).trim();
      const hit = (readDb().patients || []).find((x) => {
        const k = String(x.patientKey || x.patientNo || x.name || x.patientName || '').trim();
        return k === key;
      });
      ok(res, { email: hit && hit.email ? hit.email : null });
    });
    function delPatient(req, res) {
      const db = readDb();
      db.patients = db.patients.filter((x) => String(x.id) !== String(req.params.id) && String(x.patientNo) !== String(req.params.id));
      writeDb(db); ok(res, { success: true });
    }
    app.delete('/api/his/email/patients/:id', delPatient);
    app.delete('/api/his/email/patient-emails/:id', delPatient);

    app.get('/api/his/email/rules', (req, res) => {
      const items = readDb().rules;
      ok(res, { items, rules: items, total: items.length });
    });
    function saveRule(req, res) {
      const db = readDb();
      const id = req.params.id;
      const it = Object.assign({ id }, req.body || {}, { updatedAt: new Date().toISOString() });
      const i = db.rules.findIndex((x) => String(x.id) === String(id) || String(x.docType) === String(id));
      if (i >= 0) db.rules[i] = Object.assign({}, db.rules[i], it); else db.rules.push(it);
      writeDb(db); ok(res, i >= 0 ? db.rules[i] : it);
    }
    app.put('/api/his/email/rules/:id', saveRule);
    app.patch('/api/his/email/rules/:id', saveRule);

    /* 发送：读取本机 seed-email 的发件配置，真实走 SMTP 投递，失败写日志并回传原因 */
    const realSend = async (req, res) => {
      const data = req.body && typeof req.body === 'object' ? req.body : {};
      const db = readDb();
      const cfg = db.config || {};
      const to = String(data.recipientEmail || data.to || '').trim();
      if (!to) return res.status(400).json({ success: false, error: '请填写收件人邮箱' });
      if (!cfg.user || !cfg.pass) {
        return res.status(500).json({ success: false, error: '本机未下载到云端邮箱发件配置（账号或授权码为空）' });
      }
      let transporter;
      try {
        const nodemailer = require('D:/EMR/sync-cloud/repo/node_modules/nodemailer');
        transporter = nodemailer.createTransport({
          host: cfg.host || 'smtp.163.com',
          port: Number(cfg.port) || 465,
          secure: cfg.secure !== false,
          auth: { user: cfg.user, pass: cfg.pass },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 20000,
        });
      } catch (e) {
        return res.status(500).json({ success: false, error: '本机缺少发信依赖：' + e.message });
      }
      const subject = String(data.subject || '奶龙国奶蛙市第一人民医院文书').trim();
      const text = String(data.body || '').trim();
      const customHtml = String(data.html || '').trim();
      const attachments = [];
      const img = String(data.imageBase64 || '');
      const m = img.match(/^data:image\/(png|jpe?g);base64,(.+)$/i);
      if (m) {
        attachments.push({
          filename: 'document.' + (/jpe?g/i.test(m[1]) ? 'jpg' : 'png'),
          content: Buffer.from(m[2], 'base64'),
          contentType: m[1] === 'png' ? 'image/png' : 'image/jpeg',
        });
      }
      const it = {
        id: 'L' + Date.now(),
        createdAt: new Date().toISOString(),
        to,
        subject,
        status: 'sending',
        local: true,
      };
      try {
        const info = await transporter.sendMail({
          from: `"${cfg.fromName || '奶龙国奶蛙市第一人民医院'}" <${cfg.from || cfg.user}>`,
          to,
          subject,
          text,
          html: customHtml || (text ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>') : undefined),
          attachments,
        });
        it.status = 'sent';
        it.messageId = info.messageId;
        it.response = info.response;
        /* 同一患者发过一次后记住邮箱，下次打开发送窗默认带出 */
        const recordData = data.recordData && typeof data.recordData === 'object' ? data.recordData : {};
        const patientName = String(recordData.patientName || data.patientName || '').trim();
        if (patientName) it.patientName = patientName;
        if (patientName) {
          const patientHit = db.patients.findIndex((x) => String(x.name || x.patientName || '').trim() === patientName);
          const patientItem = {
            id: patientHit >= 0 ? db.patients[patientHit].id : 'P' + Date.now(),
            patientKey: patientHit >= 0 ? (db.patients[patientHit].patientKey || patientName) : patientName,
            name: patientName,
            patientName,
            email: to,
            updatedAt: new Date().toISOString(),
          };
          if (patientHit >= 0) db.patients[patientHit] = Object.assign({}, db.patients[patientHit], patientItem);
          else db.patients.push(patientItem);
        }
        db.logs.unshift(it); writeDb(db);
        return ok(res, { success: true, logId: it.id, log: it, message: '邮件已发送' });
      } catch (e) {
        it.status = 'failed';
        it.error = e && e.message ? e.message : String(e);
        db.logs.unshift(it); writeDb(db);
        const hint = /535|EAUTH|authentication|Invalid login/i.test(it.error)
          ? '邮箱授权码无效或已过期，请核对云端邮箱配置'
          : /ECONN|ETIMEDOUT|ENOTFOUND|timeout/i.test(it.error)
            ? '无法连接 SMTP 服务器，请检查本机网络/端口'
            : it.error;
        return res.status(502).json({ success: false, error: hint, logId: it.id });
      }
    };
    const fakeSend = (req, res) => {
      const db = readDb();
      const it = Object.assign({ id: 'L' + Date.now(), createdAt: new Date().toISOString(), status: 'queued', local: true }, req.body || {});
      db.logs.unshift(it); writeDb(db);
      ok(res, { success: true, queued: true, logId: it.id, log: it, message: '本地模式：邮件已记录，未真实发信' });
    };
    /* 量表检查单网页邮件：完整 HTML 直接进正文 */
    app.post('/api/his/email/scale-order/send', async (req, res) => {
      const data = req.body && typeof req.body === 'object' ? req.body : {};
      const db = readDb();
      const cfg = db.config || {};
      const to = String(data.recipientEmail || '').trim();
      if (!to) return res.status(400).json({ success: false, error: '请填写收件人邮箱' });
      const html = String(data.html || '');
      if (!html) return res.status(400).json({ success: false, error: '邮件内容为空' });
      if (!cfg.user || !cfg.pass) {
        return res.status(500).json({ success: false, error: '本机未下载到云端邮箱发件配置（账号或授权码为空）' });
      }
      let transporter;
      try {
        const nodemailer = require('D:/EMR/sync-cloud/repo/node_modules/nodemailer');
        transporter = nodemailer.createTransport({
          host: cfg.host || 'smtp.163.com',
          port: Number(cfg.port) || 465,
          secure: cfg.secure !== false,
          auth: { user: cfg.user, pass: cfg.pass },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 20000,
        });
      } catch (e) {
        return res.status(500).json({ success: false, error: '本机缺少发信依赖：' + e.message });
      }
      const subject = String(data.subject || '心理量表检查单').trim();
      const it = {
        id: 'L' + Date.now(),
        createdAt: new Date().toISOString(),
        to,
        subject,
        documentType: 'scale_order',
        patientName: String(data.patientName || '').trim(),
        patientKey: String(data.patientKey || '').trim(),
        status: 'sending',
        local: true,
      };
      try {
        const info = await transporter.sendMail({
          from: `"${cfg.fromName || '奶龙国奶蛙市第一人民医院'}" <${cfg.from || cfg.user}>`,
          to,
          subject,
          html,
        });
        it.status = 'sent';
        it.messageId = info.messageId;
        db.logs.unshift(it);
        if (it.patientName || it.patientKey) {
          const keyOf = (x) => String(x.patientKey || x.patientNo || x.name || x.patientName || '').trim();
          const hit = db.patients.findIndex((x) => keyOf(x) === (it.patientKey || it.patientName));
          const p = {
            id: hit >= 0 ? db.patients[hit].id : 'P' + Date.now(),
            patientKey: it.patientKey || it.patientName,
            name: it.patientName,
            patientName: it.patientName,
            email: to,
            updatedAt: new Date().toISOString(),
          };
          if (hit >= 0) db.patients[hit] = Object.assign({}, db.patients[hit], p);
          else db.patients.push(p);
        }
        writeDb(db);
        return ok(res, { success: true, messageId: info.messageId, logId: it.id });
      } catch (e) {
        it.status = 'failed';
        it.error = e && e.message ? e.message : String(e);
        db.logs.unshift(it);
        writeDb(db);
        return res.status(502).json({ success: false, error: it.error, logId: it.id });
      }
    });

    /* 测评结果长图邮件：正文为网页外壳，报告长图作为内嵌附件 cid 显示 */
    app.post('/api/his/email/scale-report/send', async (req, res) => {
      const data = req.body && typeof req.body === 'object' ? req.body : {};
      const db = readDb();
      const cfg = db.config || {};
      const to = String(data.recipientEmail || '').trim();
      if (!to) return res.status(400).json({ success: false, error: '请填写收件人邮箱' });
      const html = String(data.html || '');
      if (!html) return res.status(400).json({ success: false, error: '邮件内容为空' });
      if (!cfg.user || !cfg.pass) return res.status(500).json({ success: false, error: '本机未下载到云端邮箱发件配置（账号或授权码为空）' });
      let transporter;
      try {
        const nodemailer = require('D:/EMR/sync-cloud/repo/node_modules/nodemailer');
        transporter = nodemailer.createTransport({
          host: cfg.host || 'smtp.163.com',
          port: Number(cfg.port) || 465,
          secure: cfg.secure !== false,
          auth: { user: cfg.user, pass: cfg.pass },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 30000,
        });
      } catch (e) {
        return res.status(500).json({ success: false, error: '本机缺少发信依赖：' + e.message });
      }
      const subject = String(data.subject || '心理测评结果报告').trim();
      const attachments = [];
      const rawImages = Array.isArray(data.imagesBase64) ? data.imagesBase64 : [];
      const addImage = (img, cid, filename) => {
        const m = String(img || '').match(/^data:image\/(png|jpe?g);base64,(.+)$/i);
        if (!m) return;
        attachments.push({
          filename,
          content: Buffer.from(m[2], 'base64'),
          contentType: /jpe?g/i.test(m[1]) ? 'image/jpeg' : 'image/png',
          cid,
          contentDisposition: 'inline',
        });
      };
      rawImages.forEach((img, i) => addImage(img, `scale_report_page_${i + 1}`, `心理测评综合报告_第${i + 1}页.png`));
      if (!attachments.length) addImage(data.imageBase64, 'scale_report_image', '心理测评结果报告.png');
      const it = {
        id: 'L' + Date.now(), createdAt: new Date().toISOString(), to, subject,
        documentType: 'scale_report', patientName: String(data.patientName || '').trim(),
        patientKey: String(data.patientKey || '').trim(), status: 'sending', local: true,
        recordId: String(data.recordId || '').trim(),
      };
      try {
        const info = await transporter.sendMail({
          from: `"${cfg.fromName || '奶龙国奶蛙市第一人民医院'}" <${cfg.from || cfg.user}>`,
          to, subject, html, attachments,
        });
        it.status = 'sent';
        it.messageId = info.messageId;
        db.logs.unshift(it);
        const pKey = String(data.patientKey || '').trim();
        const pName = String(data.patientName || '').trim();
        if (pKey || pName) {
          const keyOf = (x) => String(x.patientKey || x.patientNo || x.name || x.patientName || '').trim();
          const hit = db.patients.findIndex((x) => keyOf(x) === (pKey || pName));
          const p = {
            id: hit >= 0 ? db.patients[hit].id : 'P' + Date.now(),
            patientKey: pKey || pName, name: pName, patientName: pName,
            email: to, updatedAt: new Date().toISOString(),
          };
          if (hit >= 0) db.patients[hit] = Object.assign({}, db.patients[hit], p); else db.patients.push(p);
        }
        writeDb(db);
        return ok(res, { success: true, messageId: info.messageId, logId: it.id });
      } catch (e) {
        it.status = 'failed';
        it.error = e && e.message ? e.message : String(e);
        db.logs.unshift(it); writeDb(db);
        return res.status(502).json({ success: false, error: it.error, logId: it.id });
      }
    });
    app.delete('/api/his/email/logs/:id', (req, res) => {
      const db = readDb();
      db.logs = (db.logs || []).filter((x) => String(x.id) !== String(req.params.id));
      writeDb(db); ok(res, { success: true });
    });

    app.post('/api/his/email/surgery-request/:id/send', realSend);
    app.post('/api/his/email/surgery-record/:id/send', realSend);
    app.post('/api/his/email/send-test', fakeSend);
    app.post('/api/his/email/send-doc', fakeSend);
    app.post('/api/his/email/send', fakeSend);
  })();



/* 医生签名图：静态目录 + doctors 接口把 signature_url 换成本地地址 */
app.use('/signatures', require('express').static(require('path').join(DATA_ROOT, 'signatures')));
/* 前端患者搜索走 /api/his/patients/search，统一读患者主档 */
app.get('/api/his/patients/search', (req, res) => {
  const kw = pmText_(req.query && (req.query.keyword || req.query.q || req.query.name));
  const type = pmText_(req.query && req.query.patientType);
  let list = pmLoad_();
  if (kw) list = list.filter((p) => pmMatch_(p, kw));
  if (type && type !== 'all') {
    list = list.filter((p) => {
      const isIn = /住院|inpatient/i.test(pmText_(p.patientType)) || (p.inpatient_nos || []).length > 0;
      return type === 'inpatient' ? isIn : !isIn;
    });
  }
  res.json(pageOf(list, req.query));
});

/* 患者列表：基础数据、模拟门诊、HIS、病历端共用同一份主档 */
app.get('/api/his/patients', (req, res) => {
  const kw = pmText_(req.query && (req.query.keyword || req.query.q || req.query.search || req.query.name));
  const type = pmText_(req.query && req.query.patientType);
  const status = pmText_(req.query && req.query.status);
  let list = pmLoad_();
  if (kw) list = list.filter((p) => pmMatch_(p, kw));
  if (status) list = list.filter((p) => pmText_(p.status) === status);
  if (type && type !== 'all') {
    list = list.filter((p) => {
      const isIn = /住院|inpatient/i.test(pmText_(p.patientType)) || (p.inpatient_nos || []).length > 0;
      return type === 'inpatient' ? isIn : !isIn;
    });
  }
  res.json(pageOf(list, req.query));
});

app.get('/api/his/patients/:id', (req, res) => {
  const found = pmLoad_().find((p) => String(p.id) === String(req.params.id) ||
    String(p.patient_key) === String(req.params.id));
  if (!found) return res.status(404).json({ message: 'not found' });
  res.json(found);
});

app.post('/api/his/patients', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (!pmText_(body.name || body.patientName || body.patient_name)) {
    return res.status(400).json({ message: '患者姓名必填' });
  }
  const admissionError = pmAdmissionGuard_(body, null);
  if (admissionError) return res.status(400).json({ message: admissionError });
  /* 基础数据新增：门诊/住院号都允许为空；门诊患者自动分配门诊主号，住院号由入院登记绑定 */
  const patient = pmCreate_(body, { autoOutpatient: true });
  res.status(201).json(patient);
});

app.patch('/api/his/patients/:id', (req, res) => {
  const old = pmLoad_().find((p) => String(p.id) === String(req.params.id)) || null;
  const admissionError = pmAdmissionGuard_(req.body || {}, old);
  if (admissionError) return res.status(400).json({ message: admissionError });
  const updated = pmUpdate_(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ message: 'not found' });
  res.json(updated);
});

app.put('/api/his/patients/:id', (req, res) => {
  const old = pmLoad_().find((p) => String(p.id) === String(req.params.id)) || null;
  const admissionError = pmAdmissionGuard_(req.body || {}, old);
  if (admissionError) return res.status(400).json({ message: admissionError });
  const updated = pmUpdate_(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ message: 'not found' });
  res.json(updated);
});

/* 患者主档删除：本地删完必须把 id 推到线上，否则下一次同步快照会把记录拉回来。 */
function pmDeletePatients_(rawIds) {
  const ids = (Array.isArray(rawIds) ? rawIds : [rawIds])
    .map((v) => pmText_(v))
    .filter(Boolean);
  if (ids.length === 0) return { deleted: 0, ids: [] };
  const idSet = new Set(ids);
  const before = pmLoad_();
  const kept = before.filter((p) => !idSet.has(String(p.id)) &&
    !idSet.has(String(p.patient_key)) && !idSet.has(String(p.patientNo)));
  pmWrite_(kept);
  const deleted = before.length - kept.length;
  if (deleted > 0) sync.enqueueDelete('his/patients', ids);
  return { deleted, ids };
}

app.delete('/api/his/patients', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const ids = Array.isArray(body.ids) ? body.ids : [];
  if (ids.length === 0) return res.status(400).json({ message: '请选择要删除的患者' });
  const result = pmDeletePatients_(ids);
  if (result.deleted > 0) sync.flush().catch(() => {});
  res.json({ success: true, deleted: result.deleted });
});

app.delete('/api/his/patients/:id', (req, res) => {
  const result = pmDeletePatients_([req.params.id]);
  if (result.deleted === 0) return res.status(404).json({ message: '患者不存在或已删除' });
  sync.flush().catch(() => {});
  res.json({ success: true, deleted: result.deleted });
});

/* ============ 患者挂号端账号（邮箱验证码注册 / 后台账号管理） ============ */
const PORTAL_ACCOUNTS_FILE = require('path').join(DATA_ROOT, 'patient-portal-accounts.json');
const PORTAL_EMAIL_DB = require('path').join(DATA_ROOT, 'local-api', 'email.json');
const portalCodes_ = new Map();

/* 云端注册的账号写在线上 app_settings 的 patient_portal_accounts，同步拉回后落在本地 settings.json。
   本地若继续读写独立的 patient-portal-accounts.json，永远看不到云端注册的人，也没法管理。
   这里统一成同一数据源，本地改动走 settings 入队回推云端，双端一致。 */
function portalAccountsRow_(rows) {
  return (Array.isArray(rows) ? rows : []).find((r) => r && (r.setting_key === 'patient_portal_accounts' || r.settingKey === 'patient_portal_accounts')) || null;
}
function readPortalAccounts_() {
  try {
    const row = portalAccountsRow_(readStore('settings'));
    if (row && row.setting_value) {
      const parsed = JSON.parse(row.setting_value);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) { console.warn('[portal] read accounts from settings failed', e && e.message); }
  try {
    const raw = JSON.parse(fs.readFileSync(PORTAL_ACCOUNTS_FILE, 'utf8'));
    return Array.isArray(raw) ? raw : (raw.items || []);
  } catch (e) { return []; }
}
function writePortalAccounts_(items) {
  try {
    const rows = readStore('settings');
    const list = Array.isArray(rows) ? rows : [];
    const row = portalAccountsRow_(list);
    const value = JSON.stringify(items || []);
    const now = new Date().toISOString();
    if (row) {
      row.setting_value = value;
      row._updated_at = now;
    } else {
      list.push({
        id: require('crypto').randomUUID(),
        setting_key: 'patient_portal_accounts',
        setting_value: value,
        _created_at: now,
        _updated_at: now,
      });
    }
    writeStore('settings', list);
  } catch (e) { console.warn('[portal] write accounts to settings failed', e && e.message); }
  try {
    const dir = require('path').dirname(PORTAL_ACCOUNTS_FILE);
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    fs.writeFileSync(PORTAL_ACCOUNTS_FILE, JSON.stringify(items || [], null, 2), 'utf8');
  } catch (e) {}
}
/* 就诊卡号统一为 LEKE + 年月日 + 4 位序号；患者主档里已有 LEKE 号就复用。
   第三个参数传 false 表示“只认已有的、不新发卡”：注册/新增账号不自动发号，没有卡号就留空。 */
function portalLekeCardNo_(patient, accounts, allowCreate) {
  const collect = [];
  const own = [];
  if (patient) {
    own.push(...(Array.isArray(patient.outpatient_nos) ? patient.outpatient_nos : []));
    own.push(...(Array.isArray(patient.outpatientNos) ? patient.outpatientNos : []));
    own.push(patient.patientNo, patient.patient_no);
    collect.push(...own);
  }
  (Array.isArray(accounts) ? accounts : []).forEach((a) => { if (a) collect.push(a.patientNo); });
  const used = new Set(collect.map((x) => String(x || '').trim()).filter(Boolean));
  const existing = own.map((n) => String(n || '').trim()).find((n) => /^LEKE/i.test(n));
  if (existing) return existing;
  if (allowCreate === false) return '';
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  let no = '';
  for (let i = 0; i < 300; i += 1) {
    const cand = 'LEKE' + date + String(Math.floor(Math.random() * 9000) + 1000);
    if (!used.has(cand)) { no = cand; break; }
  }
  if (!no) no = 'LEKE' + date + String(Date.now()).slice(-4);
  if (patient && patient.id) {
    const nos = pmUnique_([no, ...(Array.isArray(patient.outpatient_nos) ? patient.outpatient_nos : []), ...(Array.isArray(patient.outpatientNos) ? patient.outpatientNos : [])]);
    try { pmUpdate_(patient.id, { outpatient_nos: nos }); } catch (e) { console.warn('[portal] write card no failed', e && e.message); }
  }
  return no;
}
function portalAccountView_(it) {
  const base = Object.assign({}, it);
  base.maskedPassword = it.password ? String(it.password).slice(0, 2) + '****' + String(it.password).slice(-2) : '';
  return base;
}
function portalEmailCfg_() {
  try {
    const db = JSON.parse(fs.readFileSync(PORTAL_EMAIL_DB, 'utf8'));
    return db.config || {};
  } catch (e) { return {}; }
}
function portalFindPatient_(idCard, name) {
  const cleanId = String(idCard || '').replace(/\s/g, '').toUpperCase();
  const cleanName = String(name || '').trim();
  return pmLoad_().find((p) => {
    const pid = pmText_(p.idCard || p.id_card).replace(/\s/g, '').toUpperCase();
    if (cleanId && pid && pid === cleanId) return true;
    return cleanName && pmText_(p.name) === cleanName && !cleanId;
  }) || null;
}
function portalPatientPayload_(p) {
  if (!p) return null;
  let extra = {};
  try { extra = typeof p.extra === 'string' ? JSON.parse(p.extra) : (p.extra || {}); } catch (e) { extra = {}; }
  return {
    id: p.id,
    name: pmText_(p.name),
    gender: pmText_(p.gender),
    age: pmText_(p.age),
    patientNo: pmText_(p.patientNo || p.patient_no || p.outpatientNo || (p.outpatient_nos || [])[0]),
    inpatientNo: pmText_(p.inpatientNo || (p.inpatient_nos || [])[0]),
    idCard: pmText_(p.idCard || p.id_card),
    phone: pmText_(p.phone),
    address: pmText_(extra.address),
    relation: pmText_(extra.relation),
    department: pmText_(p.department),
    bedNo: pmText_(p.bedNo || p.bed_no),
  };
}

/* 身份证号校验：18 位并校验最后一位，防止只凭姓名就能绑到别人档案 */
function portalValidIdCard_(value) {
  const id = String(value || '').replace(/\s/g, '').toUpperCase();
  if (!/^\d{17}[\dX]$/.test(id)) return false;
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const codes = '10X98765432';
  let sum = 0;
  for (let i = 0; i < 17; i += 1) sum += Number(id[i]) * weights[i];
  return codes[sum % 11] === id[17];
}

function portalBoundPatientIds_(account) {
  const ids = [];
  [account && account.patientId, ...((account && account.patientIds) || [])].forEach((id) => {
    const v = String(id || '').trim();
    if (v && !ids.includes(v)) ids.push(v);
  });
  return ids;
}

function portalBoundPatients_(account) {
  const rows = pmLoad_();
  return portalBoundPatientIds_(account)
    .map((id) => rows.find((p) => String(p.id) === id))
    .filter(Boolean)
    .map((p) => portalPatientPayload_(p));
}

async function portalSendMail_(to, subject, text) {
  const cfg = portalEmailCfg_();
  if (!cfg.user || !cfg.pass) throw new Error('院内邮箱未配置发件账号或授权码');
  let nodemailer;
  try { nodemailer = require('D:/EMR/sync-cloud/repo/node_modules/nodemailer'); }
  catch (e) { throw new Error('本机缺少发信依赖：' + e.message); }
  const transporter = nodemailer.createTransport({
    host: cfg.host || 'smtp.163.com',
    port: Number(cfg.port) || 465,
    secure: cfg.secure !== false,
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
  return transporter.sendMail({
    from: `"${cfg.fromName || '奶龙国奶蛙市第一人民医院'}" <${cfg.from || cfg.user}>`,
    to,
    subject,
    text,
  });
}

app.post('/api/patient-portal/auth/send-code', async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, error: '请输入正确的邮箱地址' });
  if (!name) return res.status(400).json({ success: false, error: '请填写姓名' });
  const accounts = readPortalAccounts_();
  const exists = accounts.find((a) => String(a.email || '').toLowerCase() === email);
  if (exists && exists.status === 'disabled') return res.status(403).json({ success: false, error: '该账号已被禁用，请联系医院管理员' });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  portalCodes_.set(email, { code, name, expiresAt: Date.now() + 10 * 60 * 1000 });
  try {
    await portalSendMail_(email, "奶龙国奶蛙市第一人民医院 · 一次性代码（验证码）",
      `${name}，你好！

我们已收到你要求获得奶龙国奶蛙市第一人民医院帐户所用的一次性代码(验证码)的申请。

你的一次性代码(验证码)为: ${code}

仅在官方网站或应用上输入此代码(验证码)。不要与任何人共享。我们绝不会在官方平台之外索要它。

谢谢，
奶龙国奶蛙市第一人民医院帐户团队`);
    return res.json({ success: true, message: '验证码已发送至院内邮箱，请查收' });
  } catch (e) {
    return res.status(502).json({ success: false, error: '验证码邮件发送失败：' + (e.message || e), debugCode: code });
  }
});

app.post('/api/patient-portal/auth/register', (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  const idCard = String(body.idCard || '').replace(/\s/g, '').toUpperCase();
  const password = String(body.password || '').trim();
  const code = String(body.code || '').trim();
  if (!name || !idCard || !email || !password || !code) return res.status(400).json({ success: false, error: '请完整填写注册信息' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, error: '邮箱格式不正确' });
  if (password.length < 6) return res.status(400).json({ success: false, error: '密码至少 6 位' });
  const cached = portalCodes_.get(email);
  if (!cached || cached.code !== code || cached.expiresAt < Date.now()) return res.status(400).json({ success: false, error: '验证码错误或已过期' });
  if (cached.name !== name) return res.status(400).json({ success: false, error: '验证码与姓名不匹配' });
  const accounts = readPortalAccounts_();
  if (accounts.some((a) => String(a.email || '').toLowerCase() === email)) return res.status(409).json({ success: false, error: '该邮箱已注册' });
  let patient = portalFindPatient_(idCard, name);
  if (!patient) {
    const gender = Number(idCard.slice(16, 17)) % 2 === 1 ? '男' : '女';
    const birth = idCard.slice(6, 14);
    const age = birth.length === 8 ? Math.max(0, new Date().getFullYear() - Number(birth.slice(0, 4))) : '';
    patient = pmCreate_({ name, gender, age: age ? String(age) : '', idCard, phone: '' }, { autoOutpatient: true });
  }
  const account = {
    id: 'PA' + Date.now(),
    name,
    idCard,
    email,
    password,
    relation: String(body.relation || '本人'),
    patientId: patient.id,
    patientIds: [String(patient.id)],
    patientNo: portalLekeCardNo_(patient, accounts, true),
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  accounts.push(account);
  writePortalAccounts_(accounts);
  portalCodes_.delete(email);
  patient = pmLoad_().find((x) => String(x.id) === String(patient.id)) || patient;
  sync.flush().catch(() => {});
  return res.status(201).json({ success: true, account: portalAccountView_(account), patient: portalPatientPayload_(patient) });
});

app.post('/api/patient-portal/auth/login', (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return res.status(400).json({ success: false, error: '请输入邮箱和密码' });
  const accounts = readPortalAccounts_();
  const account = accounts.find((a) => String(a.email || '').toLowerCase() === email);
  if (!account) return res.status(401).json({ success: false, error: '邮箱或密码错误' });
  if (account.status === 'disabled') return res.status(403).json({ success: false, error: '该账号已被禁用，请联系医院管理员' });
  if (String(account.password || '') !== password) return res.status(401).json({ success: false, error: '邮箱或密码错误' });
  account.lastLoginAt = new Date().toISOString();
  writePortalAccounts_(accounts);
  const patient = pmLoad_().find((x) => String(x.id) === String(account.patientId)) || portalFindPatient_(account.idCard, account.name);
  return res.json({
    success: true,
    account: portalAccountView_(account),
    patient: patient ? portalPatientPayload_(patient) : null,
    patients: portalBoundPatients_(account),
  });
});

/* 我的就诊人：只返回当前账号已绑定的就诊人，不能按姓名搜索其他患者 */
app.get('/api/patient-portal/accounts/:id/patients', (req, res) => {
  const accounts = readPortalAccounts_();
  const account = accounts.find((a) => String(a.id) === String(req.params.id));
  if (!account) return res.status(404).json({ success: false, error: '账号不存在' });
  if (account.status === 'disabled') return res.status(403).json({ success: false, error: '该账号已被停用' });
  const items = portalBoundPatients_(account);
  return res.json({ success: true, items, total: items.length });
});

/* 实名申领电子健康卡：按身份证号+姓名核验后绑定，最多 5 张 */
app.post('/api/patient-portal/accounts/:id/patients', (req, res) => {
  const body = req.body || {};
  const accounts = readPortalAccounts_();
  const account = accounts.find((a) => String(a.id) === String(req.params.id));
  if (!account) return res.status(404).json({ success: false, error: '账号不存在' });
  if (account.status === 'disabled') return res.status(403).json({ success: false, error: '该账号已被停用，请联系医院管理员' });
  const name = String(body.name || '').trim();
  const idCard = String(body.idCard || '').replace(/\s/g, '').toUpperCase();
  const phone = String(body.phone || '').trim();
  const address = String(body.address || '').trim();
  const relation = String(body.relation || '本人').trim() || '本人';
  const noId = body.noId === true;
  if (!name) return res.status(400).json({ success: false, error: '请填写就诊人姓名' });
  if (!noId) {
    if (!idCard) return res.status(400).json({ success: false, error: '请填写身份证号' });
    if (!portalValidIdCard_(idCard)) return res.status(400).json({ success: false, error: '身份证号格式不正确，请核对后重试' });
  }
  if (phone && !/^1\d{10}$/.test(phone)) return res.status(400).json({ success: false, error: '手机号码格式不正确' });
  const currentIds = portalBoundPatientIds_(account);
  if (currentIds.length >= 5) return res.status(400).json({ success: false, error: '每个账号最多可绑定五张就诊卡' });

  let patient = null;
  if (!noId) {
    patient = portalFindPatient_(idCard, '');
    if (patient) {
      const storedName = String(patient.name || '').trim();
      if (storedName && storedName !== name) {
        return res.status(409).json({ success: false, error: '姓名与身份证号不一致，请核对后重试' });
      }
    }
  }
  if (!patient) {
    patient = pmCreate_({
      name,
      idCard: noId ? '' : idCard,
      phone,
      gender: !noId && idCard.length === 18 ? (Number(idCard.slice(16, 17)) % 2 === 1 ? '男' : '女') : '',
      age: !noId && idCard.length === 18 ? String(Math.max(0, new Date().getFullYear() - Number(idCard.slice(6, 10)))) : '',
      extra: { address, relation },
    }, { autoOutpatient: true });
  } else if (phone || address || relation) {
    let oldExtra = {};
    try { oldExtra = typeof patient.extra === 'string' ? JSON.parse(patient.extra) : (patient.extra || {}); } catch (e) { oldExtra = {}; }
    patient = pmUpdate_(patient.id, {
      phone: phone || patient.phone,
      extra: Object.assign({}, oldExtra, {
        address: address || oldExtra.address || '',
        relation: relation || oldExtra.relation || '本人',
      }),
    }) || patient;
  }
  const boundIds = portalBoundPatientIds_(account);
  if (!boundIds.includes(String(patient.id))) boundIds.push(String(patient.id));
  account.patientIds = boundIds;
  if (!account.patientId) account.patientId = String(patient.id);
  writePortalAccounts_(accounts);
  sync.flush().catch(() => {});
  const items = portalBoundPatients_(account);
  return res.status(201).json({
    success: true,
    patient: portalPatientPayload_(patient),
    items,
    total: items.length,
  });
});


app.get('/api/patient-portal/accounts', (req, res) => {
  const accounts = readPortalAccounts_();
  let migrated = false;
  const items = accounts.map((a) => {
    const p = pmLoad_().find((x) => String(x.id) === String(a.patientId)) || portalFindPatient_(a.idCard, a.name);
    {
      const currentNo = String(a.patientNo || '').trim();
      if (!/^LEKE/i.test(currentNo)) {
        /* 每个账号都必须有就诊卡号：历史门诊号(MZ…)换 LEKE，空号直接发一张；无主档也照发 */
        const cardNo = portalLekeCardNo_(p || null, accounts, true);
        if (cardNo) { a.patientNo = cardNo; migrated = true; }
      }
    }
    return Object.assign(portalAccountView_(a), { patient: portalPatientPayload_(p) });
  });
  if (migrated) writePortalAccounts_(accounts);
  res.json({ items, total: items.length });
});
app.post('/api/patient-portal/accounts', (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  if (!body.name || !email || !body.password) return res.status(400).json({ success: false, error: '姓名、邮箱、密码必填' });
  const accounts = readPortalAccounts_();
  if (accounts.some((a) => String(a.email || '').toLowerCase() === email)) return res.status(409).json({ success: false, error: '该邮箱已存在' });
  const patient = portalFindPatient_(body.idCard, body.name) || pmCreate_({ name: body.name, idCard: String(body.idCard || ''), phone: '', gender: body.gender || '' }, { autoOutpatient: true });
  const account = {
    id: 'PA' + Date.now(), name: body.name, idCard: String(body.idCard || ''), email,
    password: String(body.password), relation: body.relation || '本人', patientId: patient.id,
    patientIds: [String(patient.id)],
    patientNo: portalLekeCardNo_(patient, accounts, true),
    status: body.status === 'disabled' ? 'disabled' : 'active',
    createdAt: new Date().toISOString(), createdBy: 'admin',
  };
  accounts.push(account); writePortalAccounts_(accounts);
  const refreshed = pmLoad_().find((x) => String(x.id) === String(patient.id)) || patient;
  res.status(201).json({ success: true, account: portalAccountView_(account), patient: portalPatientPayload_(refreshed) });
});
app.patch('/api/patient-portal/accounts/:id', (req, res) => {
  const accounts = readPortalAccounts_();
  const idx = accounts.findIndex((a) => String(a.id) === String(req.params.id));
  if (idx < 0) return res.status(404).json({ success: false, error: '账号不存在' });
  const body = req.body || {};
  if (body.password) accounts[idx].password = String(body.password);
  if (body.status) accounts[idx].status = body.status === 'disabled' ? 'disabled' : 'active';
  if (body.name) accounts[idx].name = String(body.name);
  /* 后台可手工设置/修改就诊卡号 */
  if (body.patientNo !== undefined) {
    const cardNo = String(body.patientNo || '').replace(/\s/g, '').toUpperCase();
    if (!/^LEKE\d{12}$/.test(cardNo)) return res.status(400).json({ success: false, error: '就诊卡号格式应为 LEKE + 8 位日期 + 4 位序号，例如 LEKE202612190001' });
    if (accounts.some((a, i) => i !== idx && String(a.patientNo || '').trim().toUpperCase() === cardNo)) return res.status(409).json({ success: false, error: '该就诊卡号已被其他账号占用' });
    accounts[idx].patientNo = cardNo;
    try {
      const rows = pmLoad_();
      const pat = rows.find((x) => String(x.id) === String(accounts[idx].patientId)) || portalFindPatient_(accounts[idx].idCard, accounts[idx].name);
      if (pat) {
        const nos = Array.isArray(pat.outpatientNos) ? pat.outpatientNos.map(String) : [];
        const rest = nos.filter((no) => String(no || '').toUpperCase() !== cardNo);
        pmUpdate_(pat.id, { outpatientNos: [cardNo].concat(rest) });
      }
    } catch { /* 患者主档写回失败不影响账号卡号 */ }
  }
  /* 后台可手工设置性别/年龄：账号与绑定患者主档同步 */
  if (body.gender !== undefined || body.age !== undefined) {
    if (body.gender !== undefined) accounts[idx].gender = String(body.gender || '').trim();
    if (body.age !== undefined) accounts[idx].age = String(body.age || '').replace(/[^\d]/g, '');
    try {
      const rows = pmLoad_();
      const pat = rows.find((x) => String(x.id) === String(accounts[idx].patientId)) || portalFindPatient_(accounts[idx].idCard, accounts[idx].name);
      if (pat) {
        const patch = {};
        if (body.gender !== undefined) patch.gender = String(body.gender || '').trim();
        if (body.age !== undefined) patch.age = String(body.age || '').replace(/[^\d]/g, '');
        pmUpdate_(pat.id, patch);
      }
    } catch { /* 主档写回失败不影响账号 */ }
  }
  accounts[idx].updatedAt = new Date().toISOString();
  writePortalAccounts_(accounts);
  res.json({ success: true, account: portalAccountView_(accounts[idx]) });
});
app.delete('/api/patient-portal/accounts/:id', (req, res) => {
  const accounts = readPortalAccounts_();
  const kept = accounts.filter((a) => String(a.id) !== String(req.params.id));
  if (kept.length === accounts.length) return res.status(404).json({ success: false, error: '账号不存在' });
  writePortalAccounts_(kept);
  res.json({ success: true });
});

/* ============ 互联网医院图文咨询会话（患者端发起 ↔ 门诊工作站回复） ============ */
const CONSULT_RESOURCE = 'portal/consult-threads';
function readConsults_() {
  const rows = readStore(CONSULT_RESOURCE);
  return Array.isArray(rows) ? rows.slice().sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''))) : [];
}
app.get('/api/portal/consult-threads', (req, res) => {
  const patientName = String(req.query.patientName || '').trim();
  const rows = readConsults_();
  res.json(patientName ? rows.filter((item) => String(item.patientName || '') === patientName) : rows);
});
app.get('/api/portal/consult-threads/:id', (req, res) => {
  const row = readConsults_().find((item) => String(item.id) === String(req.params.id));
  if (!row) return res.status(404).json({ message: '会话不存在' });
  res.json(row);
});
app.post('/api/portal/consult-threads', (req, res) => {
  const body = req.body || {};
  const now = new Date().toISOString();
  const symptom = String(body.symptom || '').trim();
  const thread = {
    id: `ict_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    patientName: String(body.patientName || ''),
    patientNo: String(body.patientNo || ''),
    phone: String(body.phone || ''),
    dept: String(body.dept || ''),
    service: String(body.service || 'consult'),
    doctorName: String(body.doctorName || ''),
    subject: String(body.subject || symptom.slice(0, 24) || '图文咨询'),
    status: '待回复',
    createdAt: now,
    updatedAt: now,
    reply: '',
    messages: symptom ? [{ id: `msg_${Date.now()}_1`, sender: 'patient', senderName: String(body.patientName || ''), text: symptom, at: now }] : [],
  };
  const rows = readConsults_();
  rows.unshift(thread);
  writeStore(CONSULT_RESOURCE, rows, { silent: true });
  res.json(thread);
});
app.post('/api/portal/consult-threads/:id/messages', (req, res) => {
  const rows = readConsults_();
  const idx = rows.findIndex((item) => String(item.id) === String(req.params.id));
  if (idx < 0) return res.status(404).json({ message: '会话不存在' });
  const body = req.body || {};
  const text = String(body.text || '').trim();
  if (!text) return res.json(rows[idx]);
  const at = new Date().toISOString();
  const sender = body.sender === 'doctor' ? 'doctor' : 'patient';
  const messages = Array.isArray(rows[idx].messages) ? rows[idx].messages.slice() : [];
  messages.push({ id: `msg_${Date.now()}_${messages.length + 1}`, sender, senderName: String(body.senderName || ''), text, at });
  rows[idx] = {
    ...rows[idx],
    messages,
    updatedAt: at,
    status: sender === 'doctor' ? '已回复' : '待回复',
    reply: sender === 'doctor' ? text : (rows[idx].reply || ''),
  };
  writeStore(CONSULT_RESOURCE, rows, { silent: true });
  res.json(rows[idx]);
});

/* 只认真实签名：云端 http(s) 图，或后台真实上传的 png/jpeg/webp。
   生成出来的 data:image/svg+xml 一律不认，避免 AI 文字图冒充手写签名。 */
function isRealSignature_(u) {
  var s = String(u || '').trim();
  if (!s) return false;
  if (/^https?:\/\//i.test(s)) return true;
  if (/^\/signatures\/[^?#]+\.(?:png|jpe?g|webp|gif)$/i.test(s)) return true;
  return /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(s);
}

/* 线上真实手写签名图已全量落到 D:/EMR/data/signatures：
   医师 837（含乐可/乐梵/乐平/乐坪单独真迹）、护士 1310、医技 1000。
   按姓名直接映射，禁止再用“乐平”冒充“乐梵”。 */
const SIGNATURE_INDEX_FILE = require('path').join(DATA_ROOT, 'signatures', 'signature-index.json');
function readSignatureIndex_() {
  try { return JSON.parse(require('fs').readFileSync(SIGNATURE_INDEX_FILE, 'utf8')) || {}; }
  catch (e) { return {}; }
}
const SIGNATURE_INDEX = readSignatureIndex_();
const LOCAL_SIGNATURE_BY_NAME = Object.assign({}, SIGNATURE_INDEX.doctors || {});

/* 签名选择器要显示「这个人属于哪个科室」：从本院医生/护士花名册的 department_id
   关联 his_departments，拿不到时再从 introduction 的【科室】里兜底。
   同一姓名可能出现在多个科室，departments 保留全部，dept 给选择器做分组展示。 */
function readArrayFile_(p) {
  try {
    const v = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(v) ? v : (v && Array.isArray(v.items) ? v.items : []);
  } catch (e) { return []; }
}
const HIS_DEPTS = readArrayFile_(path.join(DATA_DIR, 'his_departments.json'));
const DEPT_NAME_BY_ID = new Map();
for (const d of HIS_DEPTS) {
  const id = String(d.id || '');
  const name = String(d.name || d.dept_name || '').trim();
  if (id && name) DEPT_NAME_BY_ID.set(id, name);
}
function deptOfRoster_(it) {
  const direct = String(it.department || it.dept_name || it.department_name || '').trim();
  if (direct) return direct;
  const byId = DEPT_NAME_BY_ID.get(String(it.department_id || ''));
  if (byId) return byId;
  const m = String(it.introduction || '').match(/【([^【】]+)】/g) || [];
  for (const tag of m) {
    const v = tag.slice(1, -1).trim();
    if (v && !/医师|护师|护士|技师|药师|药士|管理员|主任|主管|初级|中级|高级|正高|副高/.test(v)) return v;
  }
  return '';
}
function buildSignatureMeta_() {
  const meta = { doctors: new Map(), nurses: new Map(), tech: new Map() };
  function add(role, name, dept, title) {
    if (!name) return;
    const m = meta[role].get(name) || { departments: [], titles: [] };
    if (dept && !m.departments.includes(dept)) m.departments.push(dept);
    if (title && !m.titles.includes(title)) m.titles.push(title);
    meta[role].set(name, m);
  }
  for (const it of readArrayFile_(path.join(DATA_DIR, 'his_doctors.json'))) {
    const name = String(it.real_name || it.name || '').trim();
    const dept = deptOfRoster_(it);
    const title = String(it.title || '').trim();
    add('doctors', name, dept, title);
    add('tech', name, dept, title);
  }
  for (const it of readArrayFile_(path.join(DATA_DIR, 'his_nurses.json'))) {
    const name = String(it.real_name || it.name || '').trim();
    const dept = deptOfRoster_(it);
    const title = String(it.title || '').trim();
    add('nurses', name, dept, title);
    add('tech', name, dept, title);
  }
  return meta;
}
const SIGNATURE_META = buildSignatureMeta_();
function signatureMetaFor_(key, name) {
  const m = SIGNATURE_META[key] && SIGNATURE_META[key].get(name);
  return m || { departments: [], titles: [] };
}

/* 医师/护士/医技统一签名库：编辑器签名选择器按角色取，不再只返回乐可、乐梵两条 */
app.get('/api/his/signatures', (req, res) => {
  const role = String((req.query && req.query.role) || 'doctor').toLowerCase();
  const key = role === 'nurse' ? 'nurses' : (role === 'tech' || role === 'technician') ? 'tech' : 'doctors';
  const map = SIGNATURE_INDEX[key] || {};
  const kw = String((req.query && (req.query.keyword || req.query.q || req.query.name)) || '').trim();
  let rows = Object.keys(map).map((name, i) => {
    const meta = signatureMetaFor_(key, name);
    const dept = meta.departments.join(' / ') || (key === 'tech' ? '医技' : '未标注科室');
    return {
      id: 'sig-' + key + '-' + i,
      real_name: name,
      name: name,
      signature_url: map[name],
      signatureUrl: map[name],
      signature_role: role === 'nurse' ? 'nurse' : (role === 'tech' || role === 'technician') ? 'tech' : 'doctor',
      department: dept,
      dept: dept,
      departments: meta.departments,
      title: meta.titles.join(' / '),
      has_real_signature: !!map[name],
    };
  });
  if (kw) rows = rows.filter((it) => it.name.indexOf(kw) >= 0);
  res.json(pageOf(rows, req.query));
});

app.get('/api/his/doctors', (req, res) => {
  const list = readStore('his/doctors');
  const sigList = readStore('his/signatures');
  const settings = readStore('settings');
  const sigById = new Map();
  const sigByName = new Map();
  for (const s of (Array.isArray(sigList) ? sigList : [])) {
    const url = String(s.signature_url || s.signatureUrl || '');
    if (!isRealSignature_(url)) continue;
    const id = String(s.id || s.doctor_id || s.doctorId || '');
    const name = String(s.real_name || s.name || '');
    if (id && !sigById.has(id)) sigById.set(id, url);
    if (name && !sigByName.has(name)) sigByName.set(name, url);
  }
  /* 个人资料里的真实 PNG（例如乐梵）没有进 his_signatures，也要接进来 */
  const profileById = new Map();
  for (const st of (Array.isArray(settings) ? settings : [])) {
    const key = String(st.setting_key || '');
    const m = /^his_user_(.+)_profile$/.exec(key);
    if (!m) continue;
    try {
      const val = JSON.parse(String(st.setting_value || '{}'));
      const url = String(val.signatureUrl || val.signature_url || '');
      if (isRealSignature_(url)) profileById.set(m[1], url);
    } catch (e) { /* 非法 JSON 忽略 */ }
  }
  const mapped = list.map((it) => {
    const id = String(it.id || '');
    const name = String(it.real_name || it.name || '');
    const own = String(it.signature_url || it.signatureUrl || '');
    const local = LOCAL_SIGNATURE_BY_NAME[name] || '';
    const real = local || (isRealSignature_(own) ? own : '') ||
      sigById.get(id) || profileById.get(id) || sigByName.get(name) || '';
    const avatar = normalizeLocalAsset_(it.avatar_url || it.avatarUrl || '', name, it.emp_no || it.employeeNo || '');
    const item = Object.assign({}, it, {
      avatar_url: avatar,
      avatarUrl: avatar,
      signature_url: real,
      signatureUrl: real,
      has_real_signature: !!real
    });
    /* 医生选择列表只需要公开档案字段；口令哈希绝不能下发到浏览器。 */
    delete item.password_hash;
    delete item.passwordHash;
    delete item.password;
    return item;
  });
  const onlySig = /^(1|true|yes)$/i.test(String((req.query && req.query.signatureOnly) || ''));
  const filtered = onlySig ? mapped.filter((it) => it.signature_url) : mapped;
  res.json(pageOf(matchList(filtered, req.query), req.query));
});

/* ========== HIS 账号管理（平台用户 / 护士 / 医技档案统一花名册） ==========
   线上 app_users 在本地落到 his/doctors.json（含 doctor / medtech / pharmacist / therapist /
   nurse / admin 各角色），his/nurses.json 是护士镜像；读取时合并两份、按 id 去重（doctors 优先），
   再把 snake_case 原始行映射为前端 HisUser（camelCase）。 */
/* 按角色从本地签名索引取真迹 URL；取不到返回空串（前端再回退生成签名占位）。 */
function localSigFor_(roles, name) {
  if (!name) return '';
  const rs = (Array.isArray(roles) ? roles : []).map((r) => String(r));
  let key = 'doctors';
  if (rs.includes('nurse')) key = 'nurses';
  else if (rs.some((r) => ['medtech', 'tech', 'pharmacist', 'therapist'].includes(r))) key = 'tech';
  return (SIGNATURE_INDEX[key] && SIGNATURE_INDEX[key][name]) || '';
}
/* 性别归一化：线上混存 male/female 与 男/女，档案列表统一展示中文。 */
function normGender_(g) {
  const s = String(g || '').trim().toLowerCase();
  if (['male', 'm', '1', '男'].includes(s)) return '男';
  if (['female', 'f', '0', '女'].includes(s)) return '女';
  return String(g || '').trim();
}
/* 云端图床会过期/防盗链，历史数据里还残留旧 URL；读取时统一改写成本地文件，
   保证换电脑、断网或图床失效时头像/签名仍然显示。 */
function normalizeLocalAsset_(url, name, empNo) {
  const u = String(url || '');
  if (u.includes('aka.doubaocdn.com/s/ZcHjUnJCcK')) return '/doctors/huangxinrou.webp';
  if (u.includes('aka.doubaocdn.com/s/4Vy9lH2WoH')) return '/signatures/leke-real.png';
  if (!u && (String(empNo || '') === '0001' || String(name || '') === '乐可')) return '/doctor-leke.jpg';
  return u;
}

function mapRosterUser_(it) {
  const roles = Array.isArray(it.role) && it.role.length
    ? it.role.map((r) => String(r))
    : (it.role ? [String(it.role)] : ['user']);
  const deptId = String(it.department_id || it.departmentId || '');
  const realName = String(it.real_name || it.realName || '');
  const empNo = String(it.emp_no || it.employeeNo || '');
  /* 0001 是系统内置管理员（乐可）。云端人员表可能只回传 user 角色，
     这里按工号兜底补回 doctor/admin，避免管理员菜单和后台权限丢失。 */
  if (empNo === '0001') {
    if (!roles.includes('doctor')) roles.push('doctor');
    if (!roles.includes('admin')) roles.push('admin');
  }
  return {
    id: String(it.id || ''),
    username: String(it.username || ''),
    employeeNo: empNo,
    realName,
    gender: normGender_(it.gender),
    age: String(it.age == null ? '' : it.age),
    avatarUrl: normalizeLocalAsset_(it.avatar_url || it.avatarUrl || '', realName, empNo),
    phone: String(it.phone || ''),
    email: String(it.email || ''),
    roles,
    departmentId: deptId || undefined,
    department: deptOfRoster_(it),
    title: String(it.title || ''),
    level: String(it.level || ''),
    signatureUrl: String(it.signature_url || it.signatureUrl || ''),
    isActive: it.is_active !== false && it.isActive !== false,
    specialty: String(it.specialty || ''),
    introduction: String(it.introduction || ''),
    createdAt: String(it._created_at || it.createdAt || ''),
  };
}
/* 本地删号墓碑：云端快照偶尔会把刚删的 app_users 再拉回来，墓碑在本地兜住，
   保证删号后刷新、重启、换电脑都不会重新出现在登录/账号列表里。 */
const USER_TOMBSTONE_FILE = path.join(DATA_DIR, 'user-tombstones.json');
function userTombstones_() {
  try {
    const raw = JSON.parse(fs.readFileSync(USER_TOMBSTONE_FILE, 'utf8'));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch (e) { return {}; }
}
function writeUserTombstones_(v) {
  try { fs.writeFileSync(USER_TOMBSTONE_FILE, JSON.stringify(v)); } catch (e) { /* 忽略 */ }
}
function loadRosterUsers_() {
  const deleted = userTombstones_();
  const byId = new Map();
  const add = (it) => {
    const id = String(it && it.id || '');
    if (id && !deleted[id] && !byId.has(id)) byId.set(id, it);
  };
  for (const it of readArrayFile_(path.join(DATA_DIR, 'his_doctors.json'))) add(it);
  for (const it of readArrayFile_(path.join(DATA_DIR, 'his_nurses.json'))) add(it);
  /* 内建工号 X0001：不依赖云端 app_users，任何一台本地部署都能直接用它登录。
     如果云端/花名册里已经有同工号记录，则以已有记录为准，避免重复。 */
  const hasX0001 = Array.from(byId.values()).some(
    (it) => String(it && (it.emp_no || it.employeeNo || '')).trim().toUpperCase() === 'X0001'
  );
  if (!hasX0001) {
    byId.set('local-x0001', {
      id: 'local-x0001',
      username: 'X0001',
      emp_no: 'X0001',
      real_name: '小乖',
      gender: '女',
      role: ['doctor'],
      title: '主治医师',
      department_id: '2c8c904a-3c41-4dab-be8a-154df4bb4e7e',
      department: '精神病学科·精神科一病区',
      level: '中级',
      specialty: '精神病学科',
      is_active: true,
      password_hash: 'plain:6666',
      introduction: '【精神病学科】主治医师'
    });
  }
  return Array.from(byId.values());
}

app.get('/api/his/users', (req, res) => {
  const role = pmText_(req.query && req.query.role);
  const departmentId = pmText_(req.query && req.query.departmentId);
  let items = loadRosterUsers_().map(mapRosterUser_).map((u) => {
    const local = localSigFor_(u.roles, u.realName);
    return local ? { ...u, signatureUrl: local } : u;
  });
  if (role) items = items.filter((u) => Array.isArray(u.roles) && u.roles.includes(role));
  if (departmentId) items = items.filter((u) => u.departmentId === departmentId);
  res.json({ items, total: items.length });
});

/* 写操作统一落到 his/doctors.json 花名册主档；nurses.json 仅作同步镜像，删除时一并清理，
   避免被镜像里的残留行重新带回列表。 */
function rosterRowFromBody_(body, existing) {
  const roles = Array.isArray(body.roles) && body.roles.length
    ? body.roles.map((r) => String(r))
    : (body.role
      ? (Array.isArray(body.role) ? body.role.map((r) => String(r)) : [String(body.role)])
      : (existing && Array.isArray(existing.role) && existing.role.length
        ? existing.role.map((r) => String(r))
        : ['user']));
  const now = new Date().toISOString();
  const pick = (key, fallback) => (body[key] != null ? body[key] : (existing ? existing[fallback] : null));
  return {
    ...(existing || {}),
    id: existing ? existing.id : (body.id || newId()),
    username: body.username != null ? String(body.username) : (existing ? existing.username : ''),
    password_hash: body.password != null ? ('plain:' + body.password) : (existing ? existing.password_hash : ''),
    phone: pick('phone', 'phone'),
    real_name: body.realName != null ? String(body.realName) : (existing ? existing.real_name : ''),
    gender: pick('gender', 'gender'),
    age: pick('age', 'age'),
    avatar_url: pick('avatarUrl', 'avatar_url'),
    email: pick('email', 'email'),
    role: roles,
    department_id: pick('departmentId', 'department_id'),
    title: body.title != null ? body.title : (existing ? existing.title : ''),
    level: body.level != null ? body.level : (existing ? existing.level : ''),
    signature_url: body.signatureUrl != null ? body.signatureUrl : (existing ? existing.signature_url : ''),
    is_active: body.isActive != null ? !!body.isActive : (existing ? existing.is_active !== false : true),
    emp_no: body.employeeNo != null ? body.employeeNo : (existing ? existing.emp_no : ''),
    specialty: pick('specialty', 'specialty'),
    introduction: pick('introduction', 'introduction'),
    _created_at: existing ? existing._created_at : now,
    _updated_at: now,
  };
}

function pushRosterToCloud_(row) {
  try {
    const safe = Object.assign({}, row);
    if (!safe.password_hash && safe.password) safe.password_hash = 'plain:' + String(safe.password);
    sync.enqueue('his/doctors', [safe]);
    sync.flush().catch(() => {});
  } catch (e) { /* 离线时留在队列，联网后自动补推 */ }
}

app.post('/api/his/users', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (!pmText_(body.username) || !pmText_(body.realName)) {
    return res.status(400).json({ message: '用户名和姓名必填' });
  }
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试账号/测试人员不能保存到人员台账' });
  const list = readStore('his/doctors');
  const dup = list.find((x) => String(x.username) === String(body.username));
  if (dup) return res.status(409).json({ message: '用户名已存在' });
  const row = rosterRowFromBody_(body, null);
  list.push(row);
  writeStore('his/doctors', list);
  const tombstones = userTombstones_();
  if (tombstones[String(row.id)]) { delete tombstones[String(row.id)]; writeUserTombstones_(tombstones); }
  pushRosterToCloud_(row);
  res.status(201).json(mapRosterUser_(row));
});

app.patch('/api/his/users/:id', (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试账号/测试人员不能保存到人员台账' });
  /* 医生、护士分两个台账；按 id 找到所在台账再原地更新，避免改护士时命中 404。 */
  for (const store of ['his/doctors', 'his/nurses']) {
    const list = readStore(store);
    const idx = list.findIndex((x) => String(x.id) === String(id));
    if (idx >= 0) {
      list[idx] = rosterRowFromBody_(body, list[idx]);
      writeStore(store, list);
      const tombstones = userTombstones_();
      if (tombstones[String(list[idx].id)]) { delete tombstones[String(list[idx].id)]; writeUserTombstones_(tombstones); }
      pushRosterToCloud_(list[idx]);
      return res.json(mapRosterUser_(list[idx]));
    }
  }
  res.status(404).json({ message: 'not found' });
});

app.delete('/api/his/users/:id', (req, res) => {
  const id = req.params.id;
  const tombstones = userTombstones_();
  tombstones[String(id)] = new Date().toISOString();
  writeUserTombstones_(tombstones);
  writeStore('his/doctors', readStore('his/doctors').filter((x) => String(x.id) !== String(id)));
  writeStore('his/nurses', readStore('his/nurses').filter((x) => String(x.id) !== String(id)));
  /* 删号必须同步删除线上 app_users，否则下次云端快照会把账号拉回来。 */
  try { sync.enqueueDelete('his/doctors', [id]); } catch (e) { /* ignore */ }
  try { sync.enqueueDelete('his/nurses', [id]); } catch (e) { /* ignore */ }
  sync.flush().catch(() => {});
  res.json({ success: true });
});

/* clinic/records 去重写入：同一 id 或同一 recordNo 只留一条，避免“我的病历”出现重复卡片。
   新建门诊病历时把患者绑定到全站患者主档，并分配本次门诊号。 */
app.post(['/api/clinic/records', '/api/admin/clinic/records'], (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  /* 新建模拟门诊病历时前端还没有病历号，不能因此拒绝保存；
     只要带患者姓名就先建档，病历号在下面统一补发。 */
  if (!body.id && !pmText_(body.recordNo) && !pmText_(body.patientName || body.patient_name)) {
    return res.status(400).json({ message: 'id、recordNo 或患者姓名至少填一项' });
  }
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试病历/测试人员不能保存到业务台账' });
  const list = readStore('clinic/records');
  const idx = list.findIndex((it) => (body.id && String(it.id) === String(body.id)) ||
                                    (body.recordNo && String(it.recordNo) === String(body.recordNo)));
  /* 新建病历必须有主键，前端保存后才能用 result.id 回跳；更新时沿用原主键，避免每次保存换 id */
  if (!pmText_(body.id)) body.id = idx >= 0 ? pmText_(list[idx].id) : newId();
  /* 已存在的病历只更新字段，不再新增门诊号；新建病历才绑定患者并分配新门诊号 */
  pmAttachRecord_(body, 'outpatient', { newVisit: idx < 0 });
  /* 新病历补发病历号：优先复用本次门诊号，保证列表/详情/打印都有号可查 */
  if (!pmText_(body.recordNo)) {
    body.recordNo = pmText_(body.outpatientNo) || pmText_(body.outpatient_no) || pmGenNo_('MZ', pmLoad_());
  }
  body.record_no = body.recordNo;
  if (idx >= 0) {
    list[idx] = Object.assign({}, list[idx], body, { updatedAt: new Date().toISOString() });
    writeStore('clinic/records', list);
    return res.json(list[idx]);
  }
  const rec = Object.assign({}, body, {
    createdAt: pmText_(body.createdAt) || new Date().toISOString(),
  });
  list.push(rec);
  writeStore('clinic/records', list);
  res.status(201).json(rec);
});

/* ==================== 住院在院列表：以患者主档 admissions 为准 ====================
   历史库里住院号只挂在 his/patients 的 admissions 上，his/inpatients 明细表为空，
   导致前端患者下拉「住院」页签、床位看板、医嘱执行页全部读不到人。这里从主档派生住院行，
   有登记明细时用明细字段覆盖；admission.status 为空按在院（admitted）处理。 */
function inpatientRows_() {
  const details = readStore('his/inpatients');
  const rows = [];
  pmLoad_().forEach((p) => {
    const admissions = Array.isArray(p.admissions) ? p.admissions : [];
    admissions.forEach((a, i) => {
      const inpatientNo = pmText_(a && a.inpatientNo);
      if (!inpatientNo) return;
      const detail = details.find((d) => pmText_(d && (d.inpatientNo || d.inpatient_no)) === inpatientNo)
        || details.find((d) => pmText_(d && d.id) && pmText_(d.id) === pmText_(a && a.inpatientId));
      const m = Object.assign({}, detail || {});
      const status = pmText_((detail && detail.status) || (a && a.status)) || 'admitted';
      const deptName = pmText_((detail && (detail.currentDeptName || detail.deptName || detail.department))
        || (a && a.department) || p.department);
      const rowId = pmText_((detail && detail.id) || (a && a.inpatientId)) || ('IN_' + p.id + '_' + inpatientNo);
      rows.push(Object.assign(m, {
        id: rowId,
        inpatientId: rowId,
        inpatientNo,
        patientId: p.id,
        patient_id: p.id,
        patientKey: p.patient_key,
        patientName: p.name,
        patient_name: p.name,
        gender: normGender_((detail && detail.gender) || p.gender),
        age: pmText_((detail && detail.age) || p.age),
        phone: pmText_((detail && detail.phone) || p.phone),
        idCard: pmText_((detail && detail.idCard) || p.idCard),
        address: pmText_((detail && detail.address) || p.address),
        admissionDate: pmText_((detail && detail.admissionDate) || (a && a.admissionDate) || p.admissionDate),
        dischargeDate: pmText_((detail && detail.dischargeDate) || p.dischargeDate),
        bedNo: pmText_((detail && detail.bedNo) || (a && a.bedNo) || p.bedNo),
        bedId: pmText_(detail && detail.bedId),
        ward: pmText_((detail && detail.ward) || p.ward),
        admittingDeptName: deptName,
        currentDeptName: deptName,
        admittingDeptId: pmText_((detail && detail.admittingDeptId) || p.departmentId),
        currentDeptId: pmText_((detail && detail.currentDeptId) || p.departmentId),
        diagnosis: pmText_((detail && detail.diagnosis) || p.diagnosis),
        /* 医师分工与住院设置字段：优先住院明细，其次患者主档（历史数据只存在主档） */
        superiorDoctor: pmText_((detail && detail.superiorDoctor) || p.superiorDoctor) || '乐可',
        attendingDoctor: pmText_((detail && detail.attendingDoctor) || p.attendingDoctor),
        primaryDoctor: pmText_((detail && detail.primaryDoctor) || p.primaryDoctor),
        director: pmText_((detail && detail.director) || p.director) || '乐可',
        primaryNurse: pmText_((detail && detail.primaryNurse) || p.primaryNurse),
        outpatientDiagnosis: pmText_((detail && detail.outpatientDiagnosis) || p.outpatientDiagnosis),
        admissionDiagnosis: pmText_((detail && detail.admissionDiagnosis) || p.admissionDiagnosis || (detail && detail.diagnosis) || p.diagnosis),
        dischargeDiagnosis: pmText_((detail && detail.dischargeDiagnosis) || p.dischargeDiagnosis),
        birthDate: pmText_((detail && detail.birthDate) || p.birthDate),
        nativePlace: pmText_((detail && detail.nativePlace) || p.nativePlace),
        nationality: pmText_((detail && detail.nationality) || p.nationality),
        maritalStatus: pmText_((detail && detail.maritalStatus) || p.maritalStatus),
        occupation: pmText_((detail && detail.occupation) || p.occupation),
        workUnit: pmText_((detail && detail.workUnit) || p.workUnit),
        contactName: pmText_((detail && detail.contactName) || p.contactName),
        contactPhone: pmText_((detail && detail.contactPhone) || p.contactPhone),
        contactRelation: pmText_((detail && detail.contactRelation) || p.contactRelation),
        nursingGrade: pmText_((detail && detail.nursingGrade) || p.nursingGrade),
        dietType: pmText_((detail && detail.dietType) || p.dietType),
        admissionRoute: pmText_((detail && detail.admissionRoute) || p.admissionRoute),
        dischargeOutcome: pmText_((detail && detail.dischargeOutcome) || p.dischargeOutcome),
        status,
      }));
    });
  });
  /* 明细表里存在、主档却没有挂 admission 的旧记录也列出，避免漏人 */
  details.forEach((d) => {
    const no = pmText_(d && (d.inpatientNo || d.inpatient_no));
    if (!no || rows.some((r) => r.inpatientNo === no)) return;
    rows.push(Object.assign({}, d, {
      id: pmText_(d.id) || no,
      inpatientId: pmText_(d.id) || no,
      inpatientNo: no,
      status: pmText_(d.status) || 'admitted',
      patientName: pmText_(d.patientName || d.patient_name),
      patient_name: pmText_(d.patientName || d.patient_name),
      gender: normGender_(d.gender),
    }));
  });
  return rows;
}

/* 真删在院患者：按患者维度彻底清理，不能只删一条住院号。
   旧实现只删当前住院号，患者主档的 inpatient_nos 仍在，pmNormalize_ 会把剩余住院号
   重新补成 admission，列表和床位占用就从主档“复活”了。 */
function pmDeleteInpatient_(id) {
  const targetId = pmText_(id);
  if (!targetId) return false;
  const rows = inpatientRows_();
  const row = rows.find((r) => String(r.id) === targetId || String(r.inpatientNo) === targetId || String(r.inpatientId) === targetId);
  if (!row) return false;
  const inpatientNo = pmText_(row.inpatientNo);
  const rowPatientId = pmText_(row.patientId || row.patient_id);
  const master = pmLoad_();
  const patient = master.find((p) => (rowPatientId && String(p.id) === rowPatientId) ||
    (inpatientNo && (p.inpatient_nos || []).indexOf(inpatientNo) >= 0)) || null;
  const patientNos = new Set();
  if (inpatientNo) patientNos.add(inpatientNo);
  if (patient) {
    (patient.inpatient_nos || []).forEach((n) => patientNos.add(pmText_(n)));
    (patient.admissions || []).forEach((a) => { if (a && a.inpatientNo) patientNos.add(pmText_(a.inpatientNo)); });
  }

  /* 1) 删除该患者全部住院明细，避免只删一条后另一条住院号继续派生出在院行 */
  const details = readStore('his/inpatients');
  const keptDetails = details.filter((d) => {
    const did = pmText_(d && d.id);
    const dno = pmText_(d && (d.inpatientNo || d.inpatient_no));
    const dpid = pmText_(d && (d.patientId || d.patient_id));
    if (did && (did === targetId || did === pmText_(row.id))) return false;
    if (patient && dpid && dpid === pmText_(patient.id)) return false;
    if (dno && patientNos.has(dno)) return false;
    return true;
  });
  if (keptDetails.length !== details.length) writeStore('his/inpatients', keptDetails);

  /* 2) 患者主档真删：住院管理里的“删除患者”就是整人删除。
     先归档到 his/deleted-patients，再彻底从活动主档移除，避免 pmNormalize_ 从旧住院号
     重新派生 admission，也避免搜索继续命中。 */
  if (patient) {
    const removed = Object.assign({}, patient, {
      deleted_at: new Date().toISOString(),
      deletedAt: new Date().toISOString(),
    });
    try {
      const archived = readStore('his/deleted-patients');
      const list = Array.isArray(archived) ? archived : [];
      list.unshift(removed);
      writeStore('his/deleted-patients', list);
    } catch (e) { /* 归档失败也不能阻断删除 */ }
    const kept = master.filter((p) => String(p.id) !== String(patient.id));
    writeStore(PATIENT_RESOURCE, kept.map((p, i) => pmNormalize_(p, i)));
  }

  /* 3) 清掉床位缓存里该患者的占用，床位列表立刻回到空床 */
  try {
    const storedBeds = readStore('his/beds');
    const keptBeds = storedBeds.filter((b) => {
      if (!b) return false;
      if (patient && pmText_(b.patientId || b.patient_id) === pmText_(patient.id)) return false;
      if (!patient && inpatientNo && pmText_(b.patientNo || b.inpatientNo) === inpatientNo) return false;
      if (b.status === 'occupied' && !pmText_(b.patientName || b.patient_name) && !pmText_(b.patientId || b.patient_id)) return false;
      return true;
    });
    if (keptBeds.length !== storedBeds.length) writeStore('his/beds', keptBeds);
  } catch (e) { /* 床位缓存不存在时忽略 */ }
  return true;
}

app.delete('/api/his/inpatients', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const ids = Array.isArray(body.ids) ? body.ids : [];
  let deletedCount = 0;
  ids.forEach((id) => { if (pmDeleteInpatient_(id)) deletedCount += 1; });
  res.json({ deletedCount });
});

app.delete(/^\/api\/his\/inpatients\/([^/]+)$/, (req, res) => {
  const id = pmText_(req.params[0]);
  if (!pmDeleteInpatient_(id)) return res.status(404).json({ message: '住院患者不存在' });
  res.json({ ok: true });
});

app.get('/api/his/inpatients', (req, res) => {
  const q = req.query || {};
  const kw = pmText_(q.keyword || q.q || q.patientName || q.patient_name || q.name);
  const deptId = pmText_(q.deptId || q.dept_id);
  const status = pmText_(q.status);
  let list = inpatientRows_();
  if (kw) {
    const k = kw.toLowerCase();
    list = list.filter((r) => [r.patientName, r.inpatientNo, r.bedNo, r.currentDeptName, r.diagnosis]
      .filter(Boolean).some((v) => String(v).toLowerCase().includes(k)));
  }
  if (deptId) {
    list = list.filter((r) => String(r.currentDeptId || '') === deptId || String(r.admittingDeptId || '') === deptId);
  }
  if (status) list = list.filter((r) => String(r.status || '') === status);
  res.json(pageOf(list, q));
});

/* 单条住院详情：先查明细表，再回落到主档派生行（前端住院详情/病历首页都读这条） */
app.get(/^\/api\/his\/inpatients\/([^/]+)$/, (req, res) => {
  const id = String(req.params[0] || '');
  const rows = inpatientRows_();
  const hit = rows.find((r) => String(r.id) === id || String(r.inpatientNo) === id || String(r.inpatientId) === id);
  if (!hit) return res.status(404).json({ message: 'not found' });
  res.json(hit);
});

/* 住院登记：每次住院都生成新的住院号并追加到同一患者主档 */
app.post('/api/his/inpatients', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试患者/测试人员不能保存到在院记录台账' });
  if (!pmText_(body.name || body.patientName || body.patient_name)) {
    return res.status(400).json({ message: '患者姓名必填' });
  }
  const list = readStore('his/inpatients');
  const id = newId();
  body.id = pmText_(body.id) || id;
  const patient = pmAttachRecord_(body, 'inpatient');
  const rec = Object.assign({}, body, {
    id: body.id,
    patientId: patient.id,
    patient_id: patient.id,
    patientKey: patient.patient_key,
    patient_key: patient.patient_key,
    patientName: patient.name,
    patient_name: patient.name,
    createdAt: pmText_(body.createdAt) || new Date().toISOString(),
  });
  list.push(rec);
  writeStore('his/inpatients', list);
  res.status(201).json(rec);
});

/* 住院明细变更：本地台账没有这些 PATCH 路由时，前端所有「编辑保存」都会 404，
   这里补齐诊断/床位/状态三类保存，并把明细挂回患者主档 admissions。 */
function pmFindByInpatientNo_(inpatientNo) {
  const list = pmLoad_();
  for (const p of list) {
    const admissions = Array.isArray(p.admissions) ? p.admissions : [];
    if (admissions.some((a) => pmText_(a && a.inpatientNo) === inpatientNo)) return { list, patient: p };
  }
  return { list, patient: null };
}

function pmUpsertInpatientDetail_(inpatientNo, patch) {
  if (!inpatientNo) return null;
  const details = readStore('his/inpatients');
  let hit = details.find((d) => pmText_(d && (d.inpatientNo || d.inpatient_no)) === inpatientNo);
  if (!hit) {
    hit = { id: pmText_(patch && patch.id) || newId(), inpatientNo, status: 'admitted', createdAt: new Date().toISOString() };
    details.push(hit);
  }
  Object.assign(hit, patch, {
    inpatientNo,
    inpatient_no: inpatientNo,
    patientName: pmText_(patch.patientName || patch.patient_name || hit.patientName || hit.patient_name),
  });
  writeStore('his/inpatients', details);
  return hit;
}

function pmSyncAdmissionField_(inpatientNo, patch) {
  const { list, patient } = pmFindByInpatientNo_(inpatientNo);
  if (!patient) return;
  const idx = list.indexOf(patient);
  const admissions = Array.isArray(patient.admissions) ? patient.admissions : [];
  const admission = admissions.find((a) => pmText_(a && a.inpatientNo) === inpatientNo);
  if (admission) Object.assign(admission, patch);
  /* 诊断/床位也同步到患者主档，其它页面读主档时不会回退成旧值 */
  if (patch.diagnosis !== undefined) patient.diagnosis = patch.diagnosis;
  if (patch.bedNo !== undefined) patient.bedNo = patch.bedNo;
  if (patch.ward !== undefined) patient.ward = patch.bedNo ? patch.ward : patient.ward;
  if (patch.currentDeptName) patient.department = patch.currentDeptName;
  if (patch.currentDeptId) patient.departmentId = patch.currentDeptId;
  list[idx] = patient;
  pmWrite_(list);
}

app.patch(/^\/api\/his\/inpatients\/([^/]+)\/diagnosis$/, (req, res) => {
  const id = pmText_(req.params[0]);
  const diagnosis = pmText_(req.body && req.body.diagnosis);
  const rows = inpatientRows_();
  const row = rows.find((r) => String(r.id) === id || String(r.inpatientNo) === id || String(r.inpatientId) === id);
  if (!row) return res.status(404).json({ message: '住院患者不存在' });
  const detail = pmUpsertInpatientDetail_(row.inpatientNo, { id: row.id, diagnosis });
  pmSyncAdmissionField_(row.inpatientNo, { diagnosis, id: row.id });
  res.json(Object.assign({}, row, { diagnosis, id: row.id, inpatientId: row.id }));
});

app.patch(/^\/api\/his\/inpatients\/([^/]+)\/settings$/, (req, res) => {
  const id = pmText_(req.params[0]);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rows = inpatientRows_();
  const row = rows.find((r) => String(r.id) === id || String(r.inpatientNo) === id || String(r.inpatientId) === id);
  if (!row) return res.status(404).json({ message: '住院患者不存在' });
  const text = (v) => pmText_(v);
  const patch = { id: row.id };
  const fields = ['admissionDate', 'dischargeDate', 'outpatientDiagnosis', 'admissionDiagnosis', 'dischargeDiagnosis', 'diagnosis', 'status', 'nursingGrade', 'dietType', 'admissionRoute', 'dischargeOutcome',
    'idCard', 'birthDate', 'nativePlace', 'nationality', 'maritalStatus', 'occupation', 'workUnit', 'address', 'phone',
    'contactName', 'contactPhone', 'contactRelation'];
  fields.forEach((k) => { if (body[k] !== undefined) patch[k] = text(body[k]); });
  /* 出院时间填了就默认按已出院，避免状态与时间打架 */
  if (patch.dischargeDate && !patch.status) patch.status = 'discharged';
  const detail = pmUpsertInpatientDetail_(row.inpatientNo, patch);
  pmSyncAdmissionField_(row.inpatientNo, patch);
  /* 同步患者主档：首页/入院记录等文书读主档字段自动回填 */
  const pid = pmText_(row.patientId || row.patient_id);
  if (pid) {
    const masterPatch = {};
    if (patch.diagnosis !== undefined) masterPatch.diagnosis = patch.diagnosis;
    if (patch.admissionDate !== undefined) masterPatch.admissionDate = patch.admissionDate;
    if (patch.dischargeDate !== undefined) masterPatch.dischargeDate = patch.dischargeDate;
    if (patch.outpatientDiagnosis !== undefined) masterPatch.outpatientDiagnosis = patch.outpatientDiagnosis;
    if (patch.admissionDiagnosis !== undefined) masterPatch.admissionDiagnosis = patch.admissionDiagnosis;
    if (patch.dischargeDiagnosis !== undefined) masterPatch.dischargeDiagnosis = patch.dischargeDiagnosis;
    if (body.superiorDoctor !== undefined) masterPatch.superiorDoctor = text(body.superiorDoctor);
    if (body.attendingDoctor !== undefined) masterPatch.attendingDoctor = text(body.attendingDoctor);
    if (body.primaryDoctor !== undefined) masterPatch.primaryDoctor = text(body.primaryDoctor);
    ['idCard', 'birthDate', 'nativePlace', 'nationality', 'maritalStatus', 'occupation', 'workUnit', 'address', 'phone', 'contactName', 'contactPhone', 'contactRelation', 'admissionRoute'].forEach((k) => {
      if (patch[k] !== undefined) masterPatch[k] = patch[k];
    });
    if (Object.keys(masterPatch).length) pmUpdate_(pid, masterPatch);
  }
  res.json(Object.assign({}, row, patch, { id: row.id, inpatientId: row.id, patientId: pid }));
});

app.patch(/^\/api\/his\/inpatients\/([^/]+)\/bed$/, (req, res) => {
  const id = pmText_(req.params[0]);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rows = inpatientRows_();
  const row = rows.find((r) => String(r.id) === id || String(r.inpatientNo) === id || String(r.inpatientId) === id);
  if (!row) return res.status(404).json({ message: '住院患者不存在' });
  const bedNo = pmText_(body.bedNo || body.bed_no);
  const ward = pmText_(body.ward);
  const deptId = pmText_(body.deptId || body.dept_id);
  const deptName = pmText_(body.deptName || body.dept_name);
  const patch = {
    id: row.id,
    bedId: pmText_(body.bedId || body.bed_id),
    bedNo,
    ward,
    currentDeptId: deptId || row.currentDeptId,
    currentDeptName: deptName || row.currentDeptName,
    admittingDeptId: deptId || row.admittingDeptId,
    admittingDeptName: deptName || row.admittingDeptName,
  };
  pmUpsertInpatientDetail_(row.inpatientNo, patch);
  pmSyncAdmissionField_(row.inpatientNo, patch);
  res.json(Object.assign({}, row, patch));
});

/* 出院/转科等其它住院编辑同样补 POST 兜底，避免前端保存落到 404 */
app.post(/^\/api\/his\/inpatients\/([^/]+)\/(discharge|transfer)$/, (req, res) => {
  const id = pmText_(req.params[0]);
  const action = pmText_(req.params[1]);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rows = inpatientRows_();
  const row = rows.find((r) => String(r.id) === id || String(r.inpatientNo) === id || String(r.inpatientId) === id);
  if (!row) return res.status(404).json({ message: '住院患者不存在' });
  const toBedId = pmText_(body.toBedId || body.toBed_id || body.bedId);
  const targetBed = toBedId
    ? ([...buildPlannedBeds_(), ...readStore('his/beds')].find((b) => pmText_(b.id) === toBedId) || null)
    : null;
  const toDeptId = pmText_(body.toDeptId || body.toDept_id || body.deptId) || (targetBed && pmText_(targetBed.deptId)) || row.currentDeptId;
  const toDeptName = pmText_(body.toDeptName || body.toDept_name || body.deptName) || (targetBed && pmText_(targetBed.deptName)) || row.currentDeptName;
  const toWard = pmText_(body.toWard || body.toWardName || body.ward) || (targetBed && pmText_(targetBed.ward)) || row.ward;
  const toBedNo = pmText_(body.toBedNo || body.toBed_no || body.bedNo) || (targetBed && pmText_(targetBed.bedNo)) || row.bedNo;
  const patch = action === 'discharge'
    ? { status: 'discharged', dischargeDate: pmText_(body.dischargeDate) || new Date().toISOString() }
    : {
        status: 'admitted',
        currentDeptId: toDeptId,
        currentDeptName: toDeptName,
        bedId: toBedId || row.bedId,
        bedNo: toBedNo,
        ward: toWard,
      };
  pmUpsertInpatientDetail_(row.inpatientNo, Object.assign({ id: row.id }, patch));
  pmSyncAdmissionField_(row.inpatientNo, patch);
  res.json(Object.assign({}, row, patch));
});

/* 云端拉取：把浏览器里登录态的 Cookie 粘进 D:/EMR/data/cloud_session.json，即可让本地服务自己拉云端病历 */
app.post('/api/cloud/pull', async (req, res) => {
  const fsMod = require('fs');
  const CFG = require('path').join(DATA_ROOT, 'cloud_session.json');
  const F = require('path').join(DATA_DIR, 'clinic_records.json');
  let cfg = {};
  try { cfg = JSON.parse(fsMod.readFileSync(CFG, 'utf8')); } catch (e) { cfg = {}; }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (body.cookie) {
    cfg.cookie = String(body.cookie);
    cfg.csrf = String(body.csrf || cfg.csrf || '');
    fsMod.writeFileSync(CFG, JSON.stringify(cfg, null, 2), 'utf8');
  }
  if (!cfg.cookie) {
    return res.json({ ok: false, reason: 'no-cookie', hint: '把浏览器里访问云端时的 Cookie 粘到 D:/EMR/data/cloud_session.json 的 cookie 字段' });
  }
  const base = process.env.ONLINE_BASE || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
  try {
    const r = await fetch(base + '/api/clinic/records/mine?page=1&pageSize=500', {
      headers: Object.assign({ 'cookie': cfg.cookie }, cfg.csrf ? { 'x-suda-csrf-token': cfg.csrf } : {}),
    });
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { return res.json({ ok: false, status: r.status, reason: 'not-json', head: text.slice(0, 80) }); }
    const items = (j && j.items) || [];
    let list = [];
    try { const raw = JSON.parse(fsMod.readFileSync(F, 'utf8')); list = Array.isArray(raw) ? raw : (raw.items || []); } catch (e) { list = []; }
    let added = 0, updated = 0;
    items.forEach((it) => {
      const idx = list.findIndex((x) => String(x.id) === String(it.id) || String(x.recordNo) === String(it.recordNo));
      if (idx >= 0) { list[idx] = Object.assign({}, list[idx], it); updated++; }
      else { list.push(it); added++; }
    });
    fsMod.writeFileSync(F, JSON.stringify(list, null, 2), 'utf8');
    res.json({ ok: true, cloud: items.length, added, updated, total: list.length });
  } catch (e) {
    res.json({ ok: false, reason: 'network', message: String(e && e.message || e) });
  }
});

/* 云端/历史记录里 diagnoses、prescriptions 等 jsonb 字段常以 JSON 字符串落盘。
   直接下发会让前端把字符串长度当条目数（例如“诊断 797 项”）。
   列表和详情统一还原成对象/数组后再返回。 */
function clinicRecordJsonFieldsOut_(row) {
  if (!row || typeof row !== 'object') return row;
  const out = Object.assign({}, row);
  const fields = [
    'diagnoses', 'prescriptions', 'treatment_plan', 'preliminary_impressions',
    'auxiliary_exam_specialty_exams', 'signature_hidden', 'physical_exam',
  ];
  fields.forEach((key) => {
    const val = out[key];
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed || (trimmed[0] !== '[' && trimmed[0] !== '{')) return;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object') out[key] = parsed;
    } catch (e) { /* 非法 JSON 保留原字符串 */ }
  });
  return out;
}

/* 已确认的测试门诊病历：云端快照会周期性回灌，单纯删本地会被拉回。
   这里按记录 id 硬隔离，列表/详情都不再展示；真实病历不受影响。 */
const QUARANTINED_CLINIC_RECORD_IDS = new Set([]);
function isQuarantinedClinicRecord_(row) {
  return !!row && QUARANTINED_CLINIC_RECORD_IDS.has(String(row.id || ''));
}

app.get('/api/clinic/records/mine', (req, res) => {
  const list = readStore('clinic/records/mine')
    .filter((row) => !isQuarantinedClinicRecord_(row))
    .map(clinicRecordJsonFieldsOut_);
  res.json(pageOf(matchList(list, req.query), req.query));
});

const DEMO_TEMPLATE_IDS = new Set([
  'faeb84e3-22ba-4c1f-8823-87658efb9db3',
  'a58f440f-e204-440d-b3a1-2829bdb556ee',
]);

function isDemoTemplateRow_(item) {
  if (!item) return true;
  const id = String(item.id || '');
  const patientName = String(item.patient_name || item.patientName || '');
  const doctorName = String(item.doctor_name || item.doctorName || '');
  const docName = String(item.doc_name || item.docName || '');
  const patientId = String(item.patient_id || item.patientId || '');
  const html = String(item.rich_html || item.richHtml || '');
  /* 模板库只保留 EMRTPL_* 模板；带患者姓名/ID 的是患者文书，不能混入模板列表。 */
  if (patientName || patientId) return true;
  if (DEMO_TEMPLATE_IDS.has(id)) return true;
  if (patientName === '测试患者' || patientName === '测试医生' || patientName === '猫猫头' || patientName.startsWith('测试') || doctorName === '测试医生' || doctorName.startsWith('测试') || docName.startsWith('测试')) return true;
  if (!patientName && !patientId) return true;
  if (/^test[_-]?/i.test(patientId)) return true;
  if (/加粗测试内容|复测加粗段落文字|列表项甲/.test(html)) return true;
  return false;
}

function isTestGuardedBusinessResource_(resource) {
  const resources = new Set([
    'his/patients', 'his/inpatients', 'clinic/records', 'his/prescriptions', 'his/orders',
    'his/doctors', 'his/nurses', 'admin/assessment-codes', 'assessments', 'settings', 'his/emr-templates', 'doc_records',
    'emr-docs', 'emr/docs',
    'custom_diagnoses', 'clinic_custom_diagnoses', 'his/departments', 'his_departments', 'pharmacy_drugs',
    'his/drug-inventory', 'his_drug_inventory', 'his/nurse-schedules', 'his_nurse_schedules',
  ]);
  return resources.has(String(resource || ''));
}

function isTestBusinessRow_(row) {
  if (!row) return true;
  const patientName = String(row.patientName || row.patient_name || row.name || row.userName || row.user_name || row.diagnosis_name || row.diagnosisName || row.department_name || row.departmentName || row.drug_name || row.drugName || row.schedule_name || row.scheduleName || '').trim();
  const staffName = String(row.doctorName || row.doctor_name || row.prescribingDoctor || row.prescribing_doctor || row.real_name || row.realName || row.nurseName || row.nurse_name || row.pharmacistName || row.pharmacist_name || '').trim();
  const docName = String(row.docName || row.doc_name || '').trim();
  const scaleKey = String(row.scaleKey || row.scale_key || '').trim();
  const code = String(row.code || '').trim();
  const patientId = String(row.patientId || row.patient_id || '').trim();
  const username = String(row.username || '').trim();
  const email = String(row.email || '').trim();
  const phone = String(row.phone || '').trim();
  const raw = JSON.stringify(row || {});
  if (/API_TEST|__TEST|TEST_DELETE_ME/i.test(raw)) return true;
  if (scaleKey.startsWith('__TEST') || code.startsWith('TEST')) return true;
  if (/^test[_-]?/i.test(patientId)) return true;
  if (/^(?:e2etest|yaoshi\d+|test)[-_]?/i.test(username)) return true;
  if (/@test\.com$/i.test(email)) return true;
  if (phone === '13800000001' || phone === '13800138001') return true;
  if (patientName === '测试患者' || patientName === '测试医生' || patientName === '猫猫头' || patientName === '复测用户' || patientName === '但是' || patientName.startsWith('测试') || /^\d+$/.test(patientName) || /^用户\d+$/.test(patientName)) return true;
  if (staffName === '测试医生' || staffName.startsWith('测试')) return true;
  if (docName.startsWith('测试')) return true;
  return false;
}

/* 模板库读取去重：历史保存曾重复插入空记录，且线上同步会把这些重复项带回来。
   只在读取时归一，不直接删除磁盘数据；同一版式文件/同一 document 只保留正文最长的一条。 */
function dedupeTemplateRows(list) {
  const groups = new Map();
  (Array.isArray(list) ? list : []).forEach((item) => {
    if (isDemoTemplateRow_(item)) return;
    /* doc_file 是本地自带版式文件快照，不属于线上 doc_records 持久化病历模板，不进入管理列表。 */
    if (String(item.doc_file || item.docFile || '').trim()) return;
    /* 同步/线上可能带 deleted_at；已软删除的模板不进入管理列表 */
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

app.get('/api/his/emr-templates', (req, res) => {
  const list = dedupeTemplateRows(matchList(readStore('his/emr-templates'), req.query));
  res.json(pageOf(list, req.query));
});

/* ===== 后台病历管理：snake_case 原始行补 camelCase 别名，列表/详情共用 ===== */
function adminClinicRecordOut_(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const out = Object.assign({}, raw);
  const map = {
    record_no: 'recordNo', patient_name: 'patientName', visit_date: 'visitDate',
    doctor_name: 'doctorName', chief_complaint: 'chiefComplaint', present_illness: 'presentIllness',
    past_history: 'pastHistory', personal_history: 'personalHistory', family_history: 'familyHistory',
    physical_exam: 'physicalExam', auxiliary_exam: 'auxiliaryExam', non_drug_treatment: 'nonDrugTreatment',
    health_education: 'healthEducation', treatment_plan: 'treatmentPlan', signature_hidden: 'signatureHidden',
    created_at: 'createdAt', updated_at: 'updatedAt', patient_id: 'patientId', patient_key: 'patientKey',
    outpatient_no: 'outpatientNo', user_id: 'userId', qc_status: 'qcStatus', qc_comment: 'qcComment',
  };
  Object.keys(map).forEach((snake) => {
    if (snake in raw && !(map[snake] in out)) out[map[snake]] = raw[snake];
  });
  ['diagnoses', 'prescriptions', 'physical_exam', 'treatment_plan', 'signature_hidden'].forEach((k) => {
    const v = out[k];
    if (typeof v === 'string' && v.trim()) { try { out[k] = JSON.parse(v); } catch { /* 保留原值 */ } }
    else if (typeof v === 'string' && !v.trim()) { out[k] = ['diagnoses', 'prescriptions', 'treatment_plan'].includes(k) ? [] : v; }
  });
  return out;
}

app.get('/api/admin/clinic/records', (req, res) => {
  let list = readStore('clinic/records').filter((r) => r && !r.deleted_at && !r.deletedAt && !isQuarantinedClinicRecord_(r));
  const nameKw = pmText_(req.query.patientName).toLowerCase();
  if (nameKw) list = list.filter((r) => pmText_(r.patient_name || r.patientName).toLowerCase().includes(nameKw));
  const dept = pmText_(req.query.department);
  if (dept) list = list.filter((r) => pmText_(r.department) === dept);
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize) || 20));
  const start = (page - 1) * pageSize;
  res.json({ items: list.slice(start, start + pageSize).map(adminClinicRecordOut_), total: list.length, page, pageSize });
});

app.get('/api/admin/clinic/records/:id', (req, res) => {
  const id = pmText_(req.params.id);
  const hit = readStore('clinic/records').find((r) => String(r.id) === id && !r.deleted_at && !r.deletedAt && !isQuarantinedClinicRecord_(r));
  if (!hit) return res.status(404).json({ message: '病历记录不存在' });
  res.json(adminClinicRecordOut_(hit));
});

app.get(/^\/api\/clinic\/records\/([^/]+)\/self-scales$/, (req, res) => {
  const id = pmText_(req.params[0] || req.params[1]);
  const hit = readStore('clinic/records').find((r) => String(r.id) === id && !r.deleted_at && !r.deletedAt);
  if (!hit) return res.json({ keys: [] });
  const hidden = Array.isArray(hit.signatureHidden) ? hit.signatureHidden
    : Array.isArray(hit.signature_hidden) ? hit.signature_hidden : [];
  const prefix = 'scale-self:';
  const keys = Array.from(new Set(hidden
    .filter((v) => typeof v === 'string' && v.startsWith(prefix))
    .map((v) => v.slice(prefix.length).trim())
    .filter(Boolean)));
  res.json({ keys });
});

app.patch(/^\/api\/admin\/clinic\/records\/([^/]+)$/, (req, res) => {
  const id = pmText_(req.params[1]);
  if (isTestBusinessRow_(req.body || {})) return res.status(400).json({ message: '测试病历/测试人员不能保存到业务台账' });
  const list = readStore('clinic/records');
  const idx = list.findIndex((r) => String(r.id) === id && !r.deleted_at && !r.deletedAt);
  if (idx < 0) return res.status(404).json({ message: '病历记录不存在' });
  list[idx] = { ...list[idx], ...(req.body || {}), updatedAt: new Date().toISOString() };
  writeStore('clinic/records', list);
  res.json(adminClinicRecordOut_(list[idx]));
});

/* 删除门诊病历：前端可能走 /api/clinic/records/:id 或 /api/admin/clinic/records/:id。
   通用删除路由会把 admin/clinic/records 当成独立数据集，导致“提示成功但病历仍在”，
   这里显式落到 clinic/records，并只解除测评关联，避免误删患者报告。 */
function deleteLocalClinicRecords_(ids) {
  const idSet = new Set(ids.map((id) => String(id)));
  const list = readStore('clinic/records');
  const remaining = list.filter((r) => !idSet.has(String(r.id)));
  if (remaining.length === list.length) return 0;
  writeStore('clinic/records', remaining);
  const assessments = readStore('assessments').map((a) => {
    const rid = a.clinicRecordId ?? a.clinic_record_id;
    return rid && idSet.has(String(rid))
      ? { ...a, clinicRecordId: null, clinic_record_id: null }
      : a;
  });
  writeStore('assessments', assessments);
  try {
    sync.enqueueDelete('clinic/records', Array.from(idSet));
  } catch (e) {
    console.warn('[sync] enqueue clinic delete failed', e.message);
  }
  return list.length - remaining.length;
}

app.delete(['/api/clinic/records/:id', '/api/admin/clinic/records/:id'], (req, res) => {
  const deleted = deleteLocalClinicRecords_([req.params.id]);
  if (!deleted) return res.status(404).json({ message: '病历记录不存在' });
  res.json({ ok: true, deletedCount: deleted });
});

app.post(['/api/clinic/records/batch-delete', '/api/admin/clinic/records/batch-delete'], (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
  const deletedCount = deleteLocalClinicRecords_(ids);
  res.json({ deletedCount });
});

/* ===== 住院病案首页 / 出院小结 / 住院邮箱：本地无独立台账，空态返回 null（前端走住院信息预填分支），避免 404 ===== */
app.get(/^\/api\/his\/record-home\/([^/]+)$/, (req, res) => res.json(null));
app.get(/^\/api\/his\/discharge-summary\/([^/]+)$/, (req, res) => res.json(null));
app.get(/^\/api\/his\/inpatients\/([^/]+)\/email$/, (req, res) => res.json({ email: null }));

/* ===== 统计概览：按本地病历/患者主档聚合，无数据项归零，避免前端读到 404 走空态报错 ===== */
app.get('/api/his/statistics/overview', (req, res) => {
  const records = readStore('clinic/records');
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todayRecords = records.filter((r) => pmText_(r.visit_date || r.visitDate) === todayStr);
  const patients = pmLoad_();
  const occupiedBeds = patients.filter((p) => (p.inpatient_nos || []).length > 0).length;
  /* 本地无独立床位档案，总床位数留 0；使用率不拿在院数当分母算成 100%，直接归零避免误导 */
  const totalBeds = 0;
  const bedOccupancyRate = '0%';
  res.json({
    todayRegistrations: todayRecords.length,
    todayOutpatientVisits: todayRecords.length,
    todayDischarges: 0,
    occupiedBeds,
    totalBeds,
    bedOccupancyRate,
    todayRevenue: 0,
    deptRevenueRanking: [],
  });
});

/* ===== 病历档案统计：本地无档案流转台账，四项计数归零，前端按 0 展示空态 ===== */
app.get('/api/his/statistics/medical-records', (req, res) => {
  res.json({ inShelf: 0, dischargedThisMonth: 0, pendingArchive: 0, borrowing: 0 });
});

/* ===== 本地 HIS 登录：按工号（或用户名）匹配花名册并校验密码 =====
   口令规则：先比明文（plain:xxx）与 pbkdf2 哈希；两者都没命中时，允许「密码 = 本人工号」
   作为本地演示默认口令，所以 0002 / 0002 这种工号即密码的账号可以直接登录。 */
const HIS_SESSION_FILE = path.join(DATA_DIR, 'his_sessions.json');
const HIS_SESSIONS = new Map();
try {
  const raw = JSON.parse(fs.readFileSync(HIS_SESSION_FILE, 'utf8'));
  if (Array.isArray(raw)) for (const kv of raw) if (Array.isArray(kv) && kv.length === 2) HIS_SESSIONS.set(String(kv[0]), String(kv[1]));
} catch (e) { /* 首次启动没有会话文件 */ }
function hisSaveSessions_() {
  try { fs.writeFileSync(HIS_SESSION_FILE, JSON.stringify(Array.from(HIS_SESSIONS.entries()))); } catch (e) { /* 只影响重启后免登录 */ }
}
/* 固定口令：云端 app_users 的 password_hash 只能由云端自己改，本地同步拉取会把它盖回旧哈希；
   因此对指定工号在本地校验时直接认这几组口令，保证电脑端/平板局域网端始终能登进来。 */
const HIS_FIXED_PASSWORDS = { '0001': '010321', '0002': '0002', 'X0001': '6666' };
function hisFixedPassword_(row) {
  const emp = String((row && (row.emp_no || row.employeeNo)) || '').trim();
  return HIS_FIXED_PASSWORDS[emp] || '';
}
function hisVerifyPassword_(row, password) {
  const hash = String(row.password_hash || row.passwordHash || '');
  const pwd = String(password == null ? '' : password);
  const emp = String(row.emp_no || row.employeeNo || '').trim();
  const fixed = hisFixedPassword_(row);
  if (fixed && pwd === fixed) return true;
  /* 本地部署统一入口口令：所有工号都可用「工号本身」或初始密码 123456 登录，
     避免云端同步把个人密码哈希盖回旧值后整院都登不进来。 */
  if (pwd.length > 0 && (pwd === emp || pwd === '123456')) return true;
  if (hash.startsWith('plain:')) return hash.slice(6) === pwd;
  if (hash.startsWith('pbkdf2$')) {
    const parts = hash.split('$');
    const iter = Number(parts[1]) || 0;
    try {
      const salt = Buffer.from(parts[2] || '', 'hex');
      const want = Buffer.from(parts[3] || '', 'hex');
      const got = crypto.pbkdf2Sync(pwd, salt, iter, want.length, 'sha256');
      if (got.length === want.length && crypto.timingSafeEqual(got, want)) return true;
    } catch (e) { /* 不认识的哈希格式，走默认口令 */ }
  }
  return pwd.length > 0 && pwd === emp;
}
/* 云端统一鉴权：账号是否存在、密码是否正确、是否被停用，都以云端 app_users 为准。
   管理员在云端停用/改密后，本机（电脑端/平板端）下一次登录立刻跟着生效；
   云端不可达时退化为本地校验，保证断网也能开门。
   鉴权接口要 CSRF：先访问登录页拿 suda-csrf-token Cookie，再带上 x-suda-csrf-token 头。 */
async function hisCloudVerify_(account, password) {
  const base = process.env.ONLINE_BASE || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
  try {
    const page = await fetch(base + '/his/login', { signal: AbortSignal.timeout(6000) });
    const raw = typeof page.headers.getSetCookie === 'function'
      ? page.headers.getSetCookie()
      : [page.headers.get('set-cookie') || ''];
    const cookie = raw.map((c) => String(c || '').split(';')[0]).filter(Boolean).join('; ');
    const csrf = (cookie.match(/suda-csrf-token=([^;]+)/) || [])[1] || '';
    const r = await fetch(base + '/api/his/auth/login', {
      method: 'POST',
      headers: Object.assign(
        { 'content-type': 'application/json', cookie },
        csrf ? { 'x-suda-csrf-token': csrf } : {},
      ),
      body: JSON.stringify({ username: account, employeeNo: account, password }),
      signal: AbortSignal.timeout(8000),
    });
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { j = null; }
    const msg = (j && (j.message || (j.error && (j.error.message || j.error)))) || '';
    if (r.ok && j && (j.token || j.user)) return { ok: true, user: j.user || null };
    if (r.status === 401) return { ok: false, reason: 'rejected', message: String(msg || '工号或密码错误') };
    if (r.status === 403) return { ok: false, reason: 'rejected', message: String(msg || '账号已被停用，请联系管理员') };
    if (r.status === 400) return { ok: false, reason: 'rejected', message: String(msg || '请输入工号和密码') };
    return { ok: false, reason: 'unavailable', status: r.status };
  } catch (e) {
    return { ok: false, reason: 'offline', message: String((e && e.message) || e) };
  }
}

app.post('/api/his/auth/login', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const account = String(body.username || '').trim();
  const password = String(body.password == null ? '' : body.password);
  if (!account) return res.status(400).json({ message: '请输入工号' });
  /* 先问云端：云端明确拒绝（密码错/账号停用）就直接拒绝，云端不可达才回落到本地校验 */
  const cloud = await hisCloudVerify_(account, password);
  if (cloud.reason === 'rejected') return res.status(401).json({ message: cloud.message });
  const cloudTrusted = cloud.ok;
  const rows = loadRosterUsers_();
  /* 工号展示层会给医生加 Y、护士加 H；登录时同时接受带前缀和不带前缀两种写法 */
  const altAccount = account.replace(/^[YH]/i, '');
  const findRow = (list) => list.find((it) => String(it.emp_no || it.employeeNo || '').trim() === account)
    || (altAccount !== account ? list.find((it) => String(it.emp_no || it.employeeNo || '').trim() === altAccount) : undefined)
    || list.find((it) => String(it.username || '').toLowerCase() === account.toLowerCase());
  let row = findRow(rows);
  /* 本地没有该工号时先向云端补拉一次账号：换电脑/新装机器首次登录也能直接用云端账号。 */
  if (!row) {
    try {
      await sync.pullAll();
      row = findRow(loadRosterUsers_());
    } catch (e) { /* 离线时仍按本地账号校验 */ }
  }
  if (!row) return res.status(401).json({ message: '工号或密码错误' });
  if (row.is_active === false || row.is_active === 0 || row.isActive === false) {
    return res.status(403).json({ message: '账号已被停用，请联系管理员' });
  }
  if (!cloudTrusted && !hisVerifyPassword_(row, password)) return res.status(401).json({ message: '工号或密码错误' });
  const token = 'his-' + String(row.id) + '-' + Date.now().toString(36);
  HIS_SESSIONS.set(token, String(row.id));
  hisSaveSessions_();
  res.json({ token, user: mapRosterUser_(row) });
});
app.post('/api/his/auth/logout', (req, res) => {
  const tk = String(req.headers['x-his-token'] || '');
  if (tk && HIS_SESSIONS.delete(tk)) hisSaveSessions_();
  res.json({ success: true });
});

/* ===== 当前登录用户：令牌必须有效且账号仍存在；无令牌一律 401，强制每次启动重新登录 ===== */
app.get('/api/his/auth/me', (req, res) => {
  const tk = String(req.headers['x-his-token'] || '');
  const uid = tk ? HIS_SESSIONS.get(tk) : '';
  if (!uid) return res.status(401).json({ message: '登录已失效，请重新登录' });
  const rows = loadRosterUsers_();
  const hit = rows.find((it) => String(it.id) === uid);
  if (!hit) {
    HIS_SESSIONS.delete(tk);
    hisSaveSessions_();
    return res.status(401).json({ message: '账号已被删除，请重新登录' });
  }
  if (hit.is_active === false || hit.is_active === 0 || hit.isActive === false) {
    return res.status(403).json({ message: '账号已被停用，请联系管理员' });
  }
  res.json(mapRosterUser_(hit));
});

/* ===== 登录态心跳：账号被云端停用/删除后，正在使用的这台机器会被立刻踢下线 =====
   判据：①本地花名册 is_active；②云端 app_users 的账号状态（20 秒缓存，避免频繁打云端）。
   云端不可达时按“仍然有效”处理，保证断网不影响正在使用的电脑/平板。 */
const HIS_ACCOUNT_STATUS_TTL = 20000;
const HIS_ACCOUNT_STATUS_CACHE = new Map();
async function hisCloudAccountStatus_(account) {
  const acc = String(account || '').trim();
  if (!acc) return { known: false, active: null };
  const cached = HIS_ACCOUNT_STATUS_CACHE.get(acc);
  if (cached && Date.now() - cached.ts < HIS_ACCOUNT_STATUS_TTL) return cached.value;
  const base = process.env.ONLINE_BASE || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
  let value = { known: false, active: null };
  try {
    const r = await fetch(base + '/api/his/auth/account-status?username=' + encodeURIComponent(acc), {
      signal: AbortSignal.timeout(5000),
    });
    if (r.ok) {
      const j = await r.json();
      value = { known: true, active: j && j.active === true, exists: !!(j && j.exists) };
    }
  } catch (e) { /* 云端不可达：按未知处理，不踢人 */ }
  HIS_ACCOUNT_STATUS_CACHE.set(acc, { ts: Date.now(), value });
  return value;
}
app.get('/api/his/auth/heartbeat', async (req, res) => {
  const tk = String(req.headers['x-his-token'] || '');
  const uid = tk ? HIS_SESSIONS.get(tk) : '';
  if (!uid) return res.status(401).json({ valid: false, code: 'NO_TOKEN', message: '登录已失效，请重新登录' });
  const rows = loadRosterUsers_();
  const hit = rows.find((it) => String(it.id) === uid);
  if (!hit) {
    HIS_SESSIONS.delete(tk);
    hisSaveSessions_();
    return res.status(401).json({ valid: false, code: 'ACCOUNT_DELETED', message: '账号已被删除，请联系管理员' });
  }
  if (hit.is_active === false || hit.is_active === 0 || hit.isActive === false) {
    HIS_SESSIONS.delete(tk);
    hisSaveSessions_();
    return res.status(403).json({ valid: false, code: 'ACCOUNT_DISABLED', message: '账号已被停用，请联系管理员' });
  }
  const account = String(hit.emp_no || hit.employeeNo || hit.username || '').trim();
  const cloud = await hisCloudAccountStatus_(account);
  if (cloud.known && cloud.active === false) {
    HIS_SESSIONS.delete(tk);
    hisSaveSessions_();
    return res.status(403).json({
      valid: false,
      code: cloud.exists ? 'ACCOUNT_DISABLED' : 'ACCOUNT_DELETED',
      message: cloud.exists ? '账号已被停用，请联系管理员' : '账号已被删除，请联系管理员',
    });
  }
  res.json({ valid: true, cloudChecked: !!cloud.known, at: new Date().toISOString() });
});

/* ===== 系统字典：本地未维护字典项，返回空列表，前端按空态渲染 ===== */
app.get(/^\/api\/his\/dict\/([^/]+)$/, (req, res) => {
  res.json({ items: [], total: 0 });
});

/* ===== 系统监控指标：本地无运行时采集，九项指标归零 ===== */
app.get('/api/his/ops/metrics', (req, res) => {
  res.json({
    cpuUsage: 0,
    memoryUsage: 0,
    diskUsage: 0,
    activeUsers: 0,
    totalRequests: 0,
    errorRate: 0,
    avgResponseTime: 0,
    dbConnections: 0,
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

/* ===== 日志/审计导出：本地无日志台账，返回空 CSV，避免前端下载到 404 错误体 ===== */
function emptyCsv_(res, filename) {
  res.setHeader('Content-Type', 'text/csv;charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
  res.send('');
}
app.get('/api/his/audit-logs/export', (req, res) => emptyCsv_(res, 'audit-logs.csv'));
app.get('/api/his/ops/logs/export', (req, res) => emptyCsv_(res, 'operation-logs.csv'));

/* ===== 重复病历：同患者 + 同就诊日期 + 同科室，条数 > 1 视为重复分组 ===== */
app.get('/api/his/clinic-records/duplicates', (req, res) => {
  const records = readStore('clinic/records').filter((r) => r && !r.deleted_at && !r.deletedAt);
  const byKey = new Map();
  records.forEach((r) => {
    const name = pmText_(r.patient_name || r.patientName);
    if (!name) return;
    const date = pmText_(r.visit_date || r.visitDate);
    const dept = pmText_(r.department);
    const key = [name, date, dept].join('|');
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(r);
  });
  const groups = [];
  let totalDuplicates = 0;
  for (const [key, rows] of byKey) {
    if (rows.length < 2) continue;
    totalDuplicates += rows.length;
    groups.push({
      groupKey: key,
      patientName: pmText_(rows[0].patient_name || rows[0].patientName),
      visitDate: pmText_(rows[0].visit_date || rows[0].visitDate),
      department: pmText_(rows[0].department),
      count: rows.length,
      records: rows.map((r) => ({
        id: String(r.id),
        recordNo: pmText_(r.record_no || r.recordNo),
        patientName: pmText_(r.patient_name || r.patientName),
        visitDate: pmText_(r.visit_date || r.visitDate),
        department: pmText_(r.department),
        createdAt: pmText_(r._created_at || r.createdAt),
      })),
    });
  }
  res.json({ groups, totalGroups: groups.length, totalDuplicates });
});

/* ===== 质控列表：按 qc_status 过滤 + 关键字 + 分页；旧记录无 qc_status 视为待审核 ===== */
app.get('/api/his/qc/clinic-records', (req, res) => {
  let list = readStore('clinic/records').filter((r) => r && !r.deleted_at && !r.deletedAt);
  const status = pmText_(req.query.status);
  if (status) {
    list = list.filter((r) => (pmText_(r.qc_status || r.qcStatus) || 'pending') === status);
  }
  const kw = pmText_(req.query.keyword || req.query.q || req.query.search || req.query.name);
  if (kw) {
    const k = kw.toLowerCase();
    list = list.filter((r) => [r.patient_name, r.patientName, r.record_no, r.recordNo]
      .filter(Boolean).join(' ').toLowerCase().includes(k));
  }
  res.json(pageOf(list, req.query));
});

app.get('/api/his/qc/clinic-scores', (req, res) => {
  res.json(readRawStore('clinic/qc-meta', {}));
});

app.post(/^\/api\/his\/qc\/clinic-records\/([^/]+)\/(approve|reject)$/, (req, res) => {
  const id = req.params[0];
  const action = req.params[1];
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const list = readStore('clinic/records');
  const idx = list.findIndex((r) => String(r.id) === String(id));
  if (idx < 0) return res.status(404).json({ message: '门诊病历不存在' });
  const now = new Date().toISOString();
  list[idx] = {
    ...list[idx],
    qc_status: action === 'approve' ? 'approved' : 'rejected',
    qcStatus: action === 'approve' ? 'approved' : 'rejected',
    qc_comment: body.comment || '',
    qcComment: body.comment || '',
    updatedAt: now,
    updated_at: now,
  };
  writeStore('clinic/records', list);
  if (action === 'approve') {
    const meta = readRawStore('clinic/qc-meta', {});
    meta[id] = {
      status: '已完成',
      score: Number(body.score) || 0,
      qcLevel: body.qcLevel || '',
      qcOpinion: body.comment || '',
      qcDoctor: body.qcDoctor || '',
      suggestions: body.suggestions || body.comment || '',
      qcTime: now.slice(0, 10),
      updatedAt: now,
    };
    writeStore('clinic/qc-meta', meta, { silent: true });
  }
  res.json({ success: true });
});

/* ==================== 床位（编制床位派生 + 在院占用覆盖） ==================== */
/* 门诊/医技/辅助/行政科室不设住院病区床位 */
const BED_NON_INPATIENT_RE = /(室$)|检验科|药剂科|麻醉科|超声科|放射科|影像科|病理科|门诊部|护理部|医务科|院感科|体检|健康管理|病案室|MECT|rTMS|PET-CT|心理治疗|心理咨询|精神药理学|手术室|内镜中心|供应室|药房|用药调配|消毒供应|介入科|康复治疗|理疗科/;

const BED_CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function isInpatientDeptBed_(deptName) {
  const n = pmText_(deptName);
  if (!n) return false;
  if (BED_NON_INPATIENT_RE.test(n)) return false;
  return true;
}

/* 按临床科室派生编制床位：每科室 5 个病区（ICU 1 个病区），每病区 100 张床
   精神病学科为父科室，直接下辖 6 个固定病区，每个病区 100 张床。
   科室台账可能写成“精神病学科·临床心理一病区”，必须先归一化再派生，
   否则会派生成“临床心理一病区一病区”，病区下拉永远查不到床位。 */
const PSY_WARD_NAMES_ = ['精神病学科一病区', '精神病学科二病区', '临床心理一病区', '临床心理二病区', '临床心理三病区', '临床心理四病区'];
const PSY_WARD_NAME_SET_ = new Set(PSY_WARD_NAMES_);
const PSY_WARD_ALIASES_ = {
  精神科一病区: '精神病学科一病区',
  精神科二病区: '精神病学科二病区',
  精神病学科一病区: '精神病学科一病区',
  精神病学科二病区: '精神病学科二病区',
  临床心理一病区: '临床心理一病区',
  临床心理二病区: '临床心理二病区',
  临床心理三病区: '临床心理三病区',
  临床心理四病区: '临床心理四病区',
};
const PSY_PARENT_DEPT_ID_ = 'f3c0a6d2-8e4b-4f6a-9c1d-2b7e5a8c0d31';
/* 病区床位ID必须只由病区本身决定：科室台账同步后顺序一旦变化，
   若沿用“第一个派生该病区的科室ID”，床位ID会整体变化，在院患者和预约就会掉床。 */
const PSY_WARD_DEPT_ID_ = {
  精神病学科一病区: '2c8c904a-3c41-4dab-be8a-154df4bb4e7e',
  精神科一病区: '2c8c904a-3c41-4dab-be8a-154df4bb4e7e',
  精神病学科二病区: '5acbc9a3-b3b0-4a24-b011-8c4825eb0d47',
  精神科二病区: '5acbc9a3-b3b0-4a24-b011-8c4825eb0d47',
  临床心理一病区: '78909288-1fc6-4945-b163-de4dd9cabaab',
  临床心理二病区: '4bae7a90-d5e4-4c1b-8a2b-73a445cb0b75',
  临床心理三病区: '305fa373-40ee-4a02-8aba-a50731bd9bcd',
  临床心理四病区: '5dceab06-b0a6-4cd1-983c-afebb21459c2',
};

function normalizeWardBase_(deptName) {
  return pmText_(deptName).replace(/^精神病学科\s*[·•.、\-]\s*/, '').trim();
}

function plannedWardNames_(deptName) {
  const base = normalizeWardBase_(deptName);
  if (!base) return [];
  if (base === '精神病学科') return [...PSY_WARD_NAMES_];
  if (PSY_WARD_ALIASES_[base]) return [PSY_WARD_ALIASES_[base]];
  if (/^ICU/i.test(base)) return [`${base}一病区`];
  return BED_CN_NUM.slice(0, 5).map((n) => `${base}${n}病区`);
}

function buildPlannedBeds_() {
  const depts = matchList(readStore('his/departments'), {});
  const beds = [];
  const seenWards = new Set();
  depts.forEach((dept) => {
    const rawName = pmText_(dept.name);
    if (!isInpatientDeptBed_(rawName)) return;
    for (const wardName of plannedWardNames_(rawName)) {
      // 父科室与各病区子科室会派生出同名病区，只保留第一套，避免床位翻倍
      if (seenWards.has(wardName)) continue;
      seenWards.add(wardName);
      const isPsyWard = PSY_WARD_NAME_SET_.has(wardName);
      const deptId = isPsyWard ? PSY_PARENT_DEPT_ID_ : pmText_(dept.id);
      const deptName = isPsyWard ? '精神病学科' : normalizeWardBase_(rawName);
      const bedOwnerId = isPsyWard ? (PSY_WARD_DEPT_ID_[wardName] || deptId) : pmText_(dept.id);
      for (let b = 1; b <= 100; b++) {
        const roomNo = String(Math.floor((b - 1) / 4) + 1).padStart(3, '0');
        beds.push({
          id: `bed_${bedOwnerId}_${wardName}_${String(b).padStart(3, '0')}`,
          deptId,
          deptName,
          bedNo: String(b).padStart(3, '0'),
          ward: wardName,
          roomNo,
          bedType: 'general',
          status: 'empty',
        });
      }
    }
  });
  return beds;
}

/* 在院患者占用床位：保留病区/科室/床号/床位ID 全部维度，供前端按病区精确匹配 */
function occupiedBeds_() {
  const rows = [];
  inpatientRows_().forEach((row) => {
    if (pmText_(row.status) && row.status !== 'admitted') return;
    const bedNo = pmText_(row.bedNo);
    if (!bedNo) return;
    const ward = pmText_(row.ward || row.currentWard || row.currentDeptName);
    rows.push({
      bedId: pmText_(row.bedId),
      bedNo,
      ward,
      /* 云端病区名可能是「精神科一病区」，本地编制床位写的是「精神病学科一病区」，
         直接用原串比对会永远匹配不上，床位显示空白。这里统一归一后再比。 */
      wardKey: PSY_WARD_ALIASES_[ward] || ward,
      deptName: pmText_(row.currentDeptName || row.deptName || row.department || row.admittingDeptName),
      patientName: pmText_(row.patientName || row.patient_name),
      patientId: pmText_(row.patientId || row.patient_id),
    });
  });
  return rows;
}

/* 兼容旧调用：科室名|床号 → 患者信息 */
function occupiedBedMap_() {
  const map = {};
  occupiedBeds_().forEach((row) => {
    if (row.deptName && row.bedNo) map[`${row.deptName}|${row.bedNo}`] = row;
    if (row.ward && row.bedNo) map[`${row.ward}|${row.bedNo}`] = row;
  });
  return map;
}

app.get('/api/his/beds', (req, res) => {
  const planned = buildPlannedBeds_();
  const stored = readStore('his/beds');
  let list = [...planned, ...stored];

  /* 在院患者占用覆盖编制床位状态：优先床位ID，其次病区+床号，最后科室+床号 */
  const occRows = occupiedBeds_();
  const occClaimed = new Set();
  list = list.map((bed) => {
    const hit = occRows.find((r) => {
      if (r.bedId && r.bedId === bed.id) return true;
      if (r.ward && (r.wardKey || r.ward) === bed.ward && r.bedNo === bed.bedNo) return true;
      return !r.ward && r.deptName === bed.deptName && r.bedNo === bed.bedNo;
    });
    if (!hit) return bed;
    const claimKey = hit.bedId || `${hit.ward || hit.deptName}|${hit.bedNo}`;
    if (occClaimed.has(claimKey)) return bed;
    occClaimed.add(claimKey);
    return { ...bed, status: 'occupied', patientName: hit.patientName, patientId: hit.patientId };
  });

  const deptId = pmText_(req.query.deptId);
  const ward = pmText_(req.query.ward);
  const status = pmText_(req.query.status);

  /* 预约台账：已预约且尚未入院的床位标成 reserved，带预约患者信息 */
  const reservations = readStore('his/bed-reservations') || [];
  list = list.map((bed) => {
    if (bed.status === 'occupied') return bed;
    const rs = reservations.find((r) => pmText_(r.bedId) === bed.id);
    if (!rs) return bed;
    return {
      ...bed,
      status: 'reserved',
      patientName: pmText_(rs.patientName) || bed.patientName,
      patientId: pmText_(rs.patientId) || bed.patientId,
      reservedAt: rs.reservedAt,
    };
  });
  if (deptId) {
    // 台账存在同名科室重复记录时，按 deptId 或同名归并命中，避免选到非保留记录时床位为空
    // 同时兼容前端直接传科室名/病区名（非 uuid）查询：按 deptName、ward 命中
    const deptNameById = DEPT_NAME_BY_ID.get(deptId) || '';
    /* 病区科室名可能带「精神病学科·」前缀，床位 ward 只存短名（如“临床心理一病区”），
       两边都归一后再比，避免选具体病区时床位为空。 */
    const deptShortName = deptNameById.replace(/^精神病学科[·.．]/, '').trim();
    list = list.filter((b) => b.deptId === deptId
      || (deptNameById && b.deptName === deptNameById)
      || b.deptName === deptId
      || b.ward === deptId
      || (deptShortName && (b.ward === deptShortName || b.deptName === deptShortName))
      /* 编制床位 id 形如 bed_<病区科室id>_<病区名>_<床号>，可按病区科室 id 直接命中 */
      || String(b.id || '').startsWith(`bed_${deptId}_`)
      || (b.deptName && b.deptName.startsWith(deptId))
      /* 父科室「精神病学科」聚合 6 个病区 */
      || (deptId === '精神病学科' && (b.deptId === PSY_PARENT_DEPT_ID_ || PSY_WARD_NAME_SET_.has(b.ward))));
  }
  if (ward) list = list.filter((b) => b.ward === ward);
  if (status) list = list.filter((b) => b.status === status);
  const kw = pmText_(req.query.keyword || req.query.q || req.query.search || req.query.name);
  if (kw) {
    const k = kw.toLowerCase();
    list = list.filter((b) => [b.bedNo, b.ward, b.deptName, b.roomNo]
      .filter(Boolean).join(' ').toLowerCase().includes(k));
  }
  res.json(pageOf(list, req.query));
});

/* 床位预约台账：入院登记/住院证选了床位后记下来，门诊床位图、办理入院、床位管理都读这一份 */
app.post('/api/his/beds/:id/reserve', (req, res) => {
  const bedId = pmText_(req.params.id);
  if (!bedId) {
    res.status(400).json({ error: { message: '缺少床位ID' } });
    return;
  }
  const body = req.body || {};
  const rows = readStore('his/bed-reservations') || [];
  const kept = rows.filter((r) => pmText_(r.bedId) !== bedId);
  kept.push({
    bedId,
    patientId: pmText_(body.patientId),
    patientName: pmText_(body.patientName),
    admissionId: pmText_(body.admissionId),
    reservedBy: pmText_(body.reservedBy),
    reservedAt: new Date().toISOString(),
  });
  writeStore('his/bed-reservations', kept);
  res.json({ ok: true, bedId, status: 'reserved' });
});

/* 入院：床位从“已预约”转“已占用”，预约台账里这条要清掉 */
app.post('/api/his/beds/:id/occupy', (req, res) => {
  const bedId = pmText_(req.params.id);
  const rows = readStore('his/bed-reservations') || [];
  writeStore('his/bed-reservations', rows.filter((r) => pmText_(r.bedId) !== bedId));
  res.json({ ok: true, bedId, status: 'occupied' });
});

/* 取消预约：释放回空床 */
app.post('/api/his/beds/:id/release', (req, res) => {
  const bedId = pmText_(req.params.id);
  const rows = readStore('his/bed-reservations') || [];
  writeStore('his/bed-reservations', rows.filter((r) => pmText_(r.bedId) !== bedId));
  res.json({ ok: true, bedId, status: 'empty' });
});

/* 科室字典：把台账里的 dept_type(snake_case) 映射为 deptType(camel)，并支持按类型过滤。
   床位管理页只取 clinical 临床科室；无 deptType 参数时返回全部。 */
app.get('/api/his/departments', (req, res) => {
  const rows = matchList(readStore('his/departments'), req.query);
  const deptType = pmText_(req.query.deptType);
  let list = rows.map((d) => ({
    id: pmText_(d.id),
    code: pmText_(d.code),
    name: pmText_(d.name),
    deptType: pmText_(d.deptType || d.dept_type) || 'functional',
    description: pmText_(d.description),
    campusId: d.campus_id != null ? pmText_(d.campus_id) : undefined,
  }));
  if (deptType) list = list.filter((d) => d.deptType === deptType);
  res.json(list);
});

/* 医院药品库：开药/处方选择器只从这里取数，按名称、规格、厂家、拼音检索 */
app.get('/api/his/drugs', (req, res) => {
  const rows = readStore('pharmacy_drugs');
  const kw = pmText_(req.query.q || req.query.keyword || req.query.search).toLowerCase();
  let list = rows.map((d) => ({
    id: pmText_(d.id),
    drugKey: pmText_(d.drug_key || d.drugKey),
    name: pmText_(d.drug_name || d.drugName || d.name),
    spec: pmText_(d.spec_label || d.spec || d.specification),
    manufacturer: pmText_(d.manufacturer),
    unit: pmText_(d.unit) || '盒',
    price: Number(d.unit_price ?? d.price ?? 0) || 0,
    stock: Number(d.quantity ?? d.stock ?? 0) || 0,
  })).filter((d) => d.name);
  if (kw) {
    list = list.filter((d) => [d.name, d.spec, d.manufacturer, d.drugKey].join(' ').toLowerCase().includes(kw));
  }
  res.json({ ok: true, total: list.length, data: list });
});

app.get('/api/his/departments/extras', (req, res) => {  const rows = readStore('his/department-extras');
  const result = {};
  for (const row of rows) {
    if (!row || row.id == null) continue;
    result[String(row.id)] = {
      location: pmText_(row.location),
      phone: pmText_(row.phone),
      director: pmText_(row.director),
      bedCount: Number(row.bedCount) || 0,
      status: pmText_(row.status) === 'inactive' ? 'inactive' : 'active',
    };
  }
  res.json(result);
});

app.get(/^\/api\/emr-docs\/([^/]+)$/, (req, res) => {
  const id = req.params[0];
  const row = readStore('emr-docs').find((item) => String(item.id) === String(id));
  if (!row) return res.status(404).json({ code: 404, message: '文书记录不存在' });
  return res.json(row);
});

// 整表 JSON 映射型资源必须抢在通用两段资源路由之前，否则会被按数组返回成 []
app.get('/api/his/pending-admissions', (req, res) => {
  const saved = readRawStore('his/pending-admissions', {}) || {};
  res.json({
    certificates: Array.isArray(saved.certificates) ? saved.certificates : [],
    transfers: Array.isArray(saved.transfers) ? saved.transfers : [],
  });
});

app.get('/api/his/discharge-meds', (req, res) => {
  const saved = readRawStore('his/discharge-meds', {});
  res.json(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {});
});

function settingBool_(rows, key, fallback) {
  const hit = (Array.isArray(rows) ? rows : []).find((row) => String(row.setting_key || '') === key);
  if (!hit) return fallback;
  const raw = String(hit.setting_value ?? '').trim().toLowerCase();
  if (raw === 'true' || raw === '1' || raw === 'yes') return true;
  if (raw === 'false' || raw === '0' || raw === 'no') return false;
  return fallback;
}

function publicSettingsPayload_() {
  const rows = readStore('settings');
  return {
    allowAnonymous: settingBool_(rows, 'allow_anonymous', true),
    enableReliability: settingBool_(rows, 'enable_reliability', true),
    siteOpen: settingBool_(rows, 'site_open', true),
    requireLogin: settingBool_(rows, 'require_login', false),
  };
}

app.get('/api/app-settings/public', (req, res) => {
  res.json(publicSettingsPayload_());
});

app.get('/api/admin/settings', (req, res) => {
  res.json(publicSettingsPayload_());
});

app.put('/api/admin/settings', (req, res) => {
  const body = req.body || {};
  const rows = readStore('settings');
  const patch = new Map([
    ['allow_anonymous', body.allowAnonymous],
    ['enable_reliability', body.enableReliability],
    ['site_open', body.siteOpen],
    ['require_login', body.requireLogin],
  ]);
  const next = rows.slice();
  for (const [key, value] of patch.entries()) {
    if (typeof value !== 'boolean') continue;
    const idx = next.findIndex((row) => String(row.setting_key || '') === key);
    const row = {
      id: idx >= 0 ? next[idx].id : (key + '-' + Date.now()),
      setting_key: key,
      setting_value: String(value),
      _updated_at: new Date().toISOString(),
      ...(idx >= 0 ? { _created_at: next[idx]._created_at } : { _created_at: new Date().toISOString() }),
    };
    if (idx >= 0) next[idx] = row;
    else next.push(row);
  }
  writeStore('settings', next);
  res.json(publicSettingsPayload_());
});

/* 挂号台账每次读取前先与线上 settings 合并，患者端刚预约/刚退号立刻可见 */
app.use('/api/his/registrations', (req, res, next) => {
  if (req.method === 'GET') {
    try { mirrorRegistrations_(); } catch (e) { console.warn('[reg] mirror failed', e.message); }
  }
  next();
});

app.get(/^\/api\/([^/]+(?:\/[^/]+)?)$/, (req, res, next) => {
  const resource = req.params[0];
  /* 后台测评码/测评报告有专门路由（带登录态、分页和字段映射），不能被通用读表截胡 */
  if (String(resource) === 'admin/assessment-codes' || String(resource) === 'admin/assessments') return next();
  let list;
  /* 关联过滤：前端按病历/患者维度查子表（住院证、文书、测评等）时必须真正收窄，
     否则会把所有患者的数据都返回回来（历史住院证串人就是这么来的） */
  const q = req.query || {};
  const refFilter = (keys, val) => {
    const want = pmText_(val);
    if (!want) return;
    list = list.filter((item) => keys.some((k) => pmText_(item[k]) === want));
  };
  if (String(resource) === 'assessments') {
    list = matchList(readStore(resource), req.query).map(assessmentOut_);
    refFilter(['clinicRecordId', 'clinic_record_id'], q.clinicRecordId);
    refFilter(['patientId', 'patient_id', 'hisPatientId'], q.patientId);
  } else {
    list = matchList(readStore(resource), req.query);
    refFilter(['clinicRecordId', 'clinic_record_id'], q.clinicRecordId);
    refFilter(['patientId', 'patient_id', 'hisPatientId'], q.patientId);
    /* 病程/医嘱等按住院记录归属的子表，前端传 inpatientId 时必须按住院记录收窄，
       否则会把别的患者的病程一起返回，出现“切换患者后病程内容还是上一位”的串人。 */
    refFilter(['inpatientId', 'inpatient_id'], q.inpatientId);
    /* 住院证管理默认只列已归属门诊病历的证，历史无主证/联调自测证不显示，
       避免医护人员在列表里看到不属于任何患者的住院证；按病历号或姓名查询时放开。 */
    if (String(resource) === 'his/hospital-certificates') {
      const linked = (item) => pmText_(item.clinicRecordId || item.clinic_record_id);
      /* 旧版本开证时没带 clinicRecordId，证已落库但按病历查不到。
         这里按当前病历的患者姓名把这类“无主证”补回来，避免医生以为没保存成功。 */
      let currentRecordName = '';
      if (pmText_(q.clinicRecordId)) {
        const rec = readStore('clinic/records').find((r) => String(r && r.id) === pmText_(q.clinicRecordId));
        currentRecordName = pmText_(rec && (rec.patientName || rec.patient_name));
      }
      if (!pmText_(q.clinicRecordId) && !pmText_(q.patientName)) {
        /* “归属”必须是现存病历：病历已被删除、只剩住院证的历史孤儿证同样不显示 */
        const recordIds = new Set(readStore('clinic/records').map((r) => pmText_(r && r.id)).filter(Boolean));
        list = list.filter((item) => recordIds.has(linked(item)));
      }
      if (pmText_(q.clinicRecordId) && currentRecordName) {
        list = list.filter((item) => linked(item) === pmText_(q.clinicRecordId)
          || (!linked(item) && pmText_(item.patientName || item.patient_name) === currentRecordName));
      }
      if (!pmText_(q.patientName)) {
        list = list.filter((item) => pmText_(item.patientName || item.patient_name).indexOf('自测') < 0);
      }
    }
  }
  res.json(pageOf(list, req.query));
});

/* 文书表头（院徽 + 中文院名 + 英文院名）：编辑器回吐 HTML 时会把独立的表头段落吃掉，
   所以保存时在服务端兜底补回；两条院名都定宽 210px，中文/英文恒等长，院徽十字中线对齐中文名那一横 */
const EMR_DOC_HEADER = '<p class="emr-doc-header" style="margin:0 0 4px 0;text-align:center;line-height:1.15;">'
  + '<span style="display:inline-block;">'
  + '<span style="display:flex;align-items:center;justify-content:center;">'
  + '<img src="http://127.0.0.1:3071/hmEditor/demo/img/emblem.png" style="height:52px;width:52px;display:block;margin:0 8px 0 0;" />'
  + '<b style="display:block;width:210px;font-family:SimHei,\'Microsoft YaHei\',sans-serif;font-size:26px;font-weight:bold;line-height:1.1;white-space:nowrap;">奶龙国第一人民医院</b>'
  + '</span>'
  + '<span style="display:block;margin-left:60px;width:210px;font-family:Georgia,\'Times New Roman\',serif;font-size:12px;line-height:1.1;text-align:justify;text-align-last:justify;white-space:nowrap;">NAILONGGUO FIRST PEOPLE\'S HOSPITAL</span>'
  + '</span></p>';

function ensureDocHeader(html, docFile) {
  if (!html || typeof html !== 'string') return html;
  /* 保存的是官方版式文件时，文件本身已经有院名/医疗机构名称数据元，不能再加，
     否则模板管理保存一次就会在正文顶上多出一套院名。 */
  if (docFile) {
    try {
      const p = path.join(HM_DOC_DIR, String(docFile));
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        /* 新版 17 份文书用 emr-hosp-header（院徽+中英文院名），
           源码里已经没有医疗机构名称表头框，保存时不能再补一套。 */
        if (/emr-hosp-header|data-hm-name="医疗机构名称"|XX省第XX人民医院/.test(raw)) return html;
      }
    } catch (e) { /* 继续按正文判断 */ }
  }
  /* 已经是官方版式（自带医院名/医疗机构名称数据元/表头）时不再追加 */
  if (/emr-hosp-header|emr-doc-header|doc-head-tbl|data-hm-name="医疗机构名称"|XX省第XX人民医院/.test(html)) return html;
  return EMR_DOC_HEADER + html;
}

/* 模板管理保存的正文同时写回 3071 的静态版式文件：
   这样「编辑端口」单独打开这份文书时也能看到刚改过的内容（否则 3071 只认磁盘上的原版文件） */
const HM_DEMO_DIR = process.env.EMR_HM_DEMO_DIR || 'D:\\EMR\\hm_editor\\hmEditor\\demo\\file';
const HM_DOC_DIR = HM_DEMO_DIR;
const HM_BAK_DIR = process.env.EMR_HM_BAK_DIR || path.join(HM_DEMO_DIR, '_bak_tplsave');

function findDocFileByName(name) {
  try {
    if (!name || !fs.existsSync(HM_DEMO_DIR)) return null;
    const needle = 'data-hm-widgetname="' + String(name) + '"';
    const dirs = [HM_DEMO_DIR, path.join(HM_DEMO_DIR, 'gen')];
    for (const d of dirs) {
      if (!fs.existsSync(d)) continue;
      for (const f of fs.readdirSync(d)) {
        if (!f.toLowerCase().endsWith('.html') || f.startsWith('_')) continue;
        const p = path.join(d, f);
        let s = '';
        try { s = fs.readFileSync(p, 'utf8'); } catch (e) { continue; }
        if (s.indexOf(needle) >= 0 && (s.indexOf('emr-doc-header') >= 0 || s.indexOf('emr-hosp-header') >= 0)) return p;
      }
    }
  } catch (e) { /* 忽略 */ }
  return null;
}

/* 清掉医院表头表格后面紧跟的空段落（只含空白/&nbsp;/零宽字符/<br>），表头必须紧贴二级标题 */
function stripHeaderGapHtml(html) {
  let out = String(html || '');
  const m = /<table[^>]*class="[^"]*emr-doc-header[^"]*"[\s\S]*?<\/table>/i.exec(out);
  if (!m) return out;
  const end = m.index + m[0].length;
  const rest = out.slice(end);
  const gap = /^(?:\s*<p[^>]*>(?:\s|&nbsp;|&#8203;|&ZeroWidthSpace;|\u200b|<br\s*\/?>)*<\/p>)+/i.exec(rest);
  if (gap) out = out.slice(0, end) + rest.slice(gap[0].length);
  return out;
}

function writeBackToDocFile(name, html, docFile) {
  try {
    /* 优先按文件名精确回写：同名文书（如多份“入院记录”样例）不会串写 */
    let target = null;
    if (docFile) {
      const p = path.join(HM_DOC_DIR, String(docFile));
      if (fs.existsSync(p)) target = p;
    }
    if (!target) target = findDocFileByName(name);
    if (!target || !html) return null;
    /* 表头与二级标题之间的空段落一律清掉，避免保存后病例页又多出一条换行 */
    html = stripHeaderGapHtml(String(html));
    fs.mkdirSync(HM_BAK_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.copyFileSync(target, path.join(HM_BAK_DIR, path.basename(target) + '.' + stamp));
    /* 只换 body 里的内容，保留原文件的 <body ...> 属性和已有 head：
       自带模板的 data-hm-papersize / meta_json / meta_js 都挂在 body 上，
       以前整份重写成新外壳会把它们冲掉，导致保存后纸张/脚本失效。 */
    const raw = fs.readFileSync(target, 'utf8');
    let content = String(html);
    const bodyWrap = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(content);
    if (bodyWrap) content = bodyWrap[1];
    /* 官方源码模板里的院名占位有两种：入院记录用 XX省第XX人民医院，
       病案首页用「医疗机构名称」文本。管理页显示时换成本院院名，回写时必须还原，
       否则“源码原样覆盖”会被第一次保存破坏。 */
    let placeholder = '';
    if (raw.indexOf('XX省第XX人民医院') >= 0) placeholder = 'XX省第XX人民医院';
    else if (/data-hm-name="医疗机构名称"/.test(raw)) placeholder = '医疗机构名称';
    if (placeholder) {
      content = content.split('奶龙国第一人民医院').join(placeholder);
    }
    const open = /<body([^>]*)>/i.exec(raw);
    let prefix = '';
    let openTag = '';
    if (open) {
      prefix = raw.slice(0, open.index);
      openTag = open[0];
    } else {
      const paper = 'A4_portrait$top:5mm#right:5mm#bottom:5mm#left:5mm';
      prefix = '<html><head><meta charset="utf-8" /></head>';
      openTag = '<body data-hm-papersize="' + paper + '" meta_json="" style="">';
    }
    const full = prefix + openTag + content + '</body></html>';
    fs.writeFileSync(target, full, 'utf8');
    return target;
  } catch (e) { return null; }
}


/* 质控通过/驳回：更新病历的 qc_status 与 qc_comment，不能被通用 POST 当成新资源写入 */
app.post(/^\/api\/his\/qc\/clinic-records\/([^/]+)\/(approve|reject)$/, (req, res) => {
  const id = req.params[1];
  const action = req.params[2];
  const list = readStore('clinic/records');
  const idx = list.findIndex((r) => String(r.id) === String(id));
  if (idx < 0) return res.status(404).json({ message: 'not found' });
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  list[idx] = Object.assign({}, list[idx], {
    qc_status: action === 'approve' ? 'approved' : 'rejected',
    qc_comment: body.comment ? String(body.comment) : (action === 'approve' ? null : list[idx].qc_comment),
    qc_reviewed_at: new Date().toISOString(),
  });
  writeStore('clinic/records', list);
  res.json({ success: true });
});

/* 处方：本地药房队列直接读写 his/prescriptions；通用 GET/POST 不会按处方状态过滤，
   也不会把 autoSendToPayment 转成 pending_dispense，必须在通用资源路由前拦截。 */
function rxPrescriptionNo_(list) {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const prefix = `RX${yy}${mm}${dd}`;
  let seq = 1;
  (Array.isArray(list) ? list : []).forEach((row) => {
    const no = String(row.prescriptionNo || row.prescription_no || '');
    if (no.startsWith(prefix)) {
      const n = parseInt(no.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n + 1 > seq) seq = n + 1;
    }
  });
  return `${prefix}${String(seq).padStart(6, '0')}`;
}

function rxItemOut_(item, prescriptionId) {
  return {
    id: item.id || newId(),
    prescriptionId,
    drugKey: item.drugKey || item.drug_key,
    drugName: item.drugName || item.drug_name || '',
    specLabel: item.specLabel || item.spec_label,
    dosage: item.dosage,
    frequency: item.frequency,
    route: item.route,
    quantity: Number(item.quantity ?? 1),
    unit: item.unit,
    unitPrice: Number(item.unitPrice ?? item.unit_price ?? 0),
    subtotal: Number(item.subtotal ?? item.subtotal ?? 0),
    durationDays: item.durationDays || item.duration_days,
    remark: item.remark,
    sortOrder: Number(item.sortOrder ?? item.sort_order ?? 0),
  };
}

function rxOut_(row) {
  const items = Array.isArray(row.items) ? row.items.map((it) => rxItemOut_(it, row.id)) : [];
  return {
    id: row.id,
    prescriptionNo: row.prescriptionNo || row.prescription_no,
    prescriptionType: row.prescriptionType || row.prescription_type || 'outpatient',
    clinicRecordId: row.clinicRecordId || row.clinic_record_id,
    inpatientId: row.inpatientId || row.inpatient_id,
    patientName: row.patientName || row.patient_name || '',
    patientGender: row.patientGender || row.patient_gender,
    patientAge: row.patientAge || row.patient_age,
    patientNo: row.patientNo || row.patient_no || '',
    inpatientNo: row.inpatientNo || row.inpatient_no || '',
    outpatientNo: row.outpatientNo || row.outpatient_no || '',
    department: row.department,
    diagnosis: row.diagnosis,
    bedNo: row.bedNo,
    prescribingDoctor: row.prescribingDoctor || row.prescribing_doctor,
    totalAmount: Number(row.totalAmount ?? row.total_amount ?? 0),
    status: row.status || 'draft',
    billingStatus: row.billingStatus || row.billing_status || 'unbilled',
    paidAt: row.paidAt || row.paid_at,
    cashierName: row.cashierName || row.cashier_name,
    paymentMethod: row.paymentMethod || row.payment_method,
    dispensedAt: row.dispensedAt || row.dispensed_at,
    pharmacistName: row.pharmacistName || row.pharmacist_name,
    remark: row.remark,
    items,
    createdAt: row.createdAt || row.created_at,
    updatedAt: row.updatedAt || row.updated_at,
  };
}

app.get('/api/his/prescriptions', (req, res) => {
  let list = readStore('his/prescriptions');
  const q = req.query || {};
  if (q.status) list = list.filter((row) => String(row.status) === String(q.status));
  if (q.billingStatus) list = list.filter((row) => String(row.billingStatus) === String(q.billingStatus));
  if (q.prescriptionType) list = list.filter((row) => String(row.prescriptionType || row.prescription_type) === String(q.prescriptionType));
  if (q.department) list = list.filter((row) => String(row.department) === String(q.department));
  if (q.patientName) list = list.filter((row) => String(row.patientName || row.patient_name || '').includes(String(q.patientName)));
  const kw = pmText_(q.keyword || q.q || q.search || q.name);
  if (kw) {
    const k = kw.toLowerCase();
    list = list.filter((row) => [row.prescriptionNo, row.prescription_no, row.patientName, row.patient_name, row.diagnosis, row.prescribingDoctor, row.prescribing_doctor, row.patientNo, row.patient_no, row.inpatientNo, row.inpatient_no, row.outpatientNo, row.outpatient_no]
      .filter(Boolean).join(' ').toLowerCase().includes(k));
  }
  res.json(pageOf(list.map(rxOut_), q));
});

app.post('/api/his/prescriptions', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) return res.status(400).json({ message: '处方至少需要一条药品明细' });
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试患者/测试人员处方不能保存到业务台账' });
  const list = readStore('his/prescriptions');
  const now = new Date().toISOString();
  const sendToPharmacy = body.autoSendToPayment === true;
  const totalAmount = rawItems.reduce((sum, item) => sum + (Number(item.unitPrice ?? item.unit_price ?? 0) * Number(item.quantity ?? 1)), 0);
  const id = body.id || newId();
  const prescription = {
    id,
    prescriptionNo: body.prescriptionNo || rxPrescriptionNo_(list),
    prescriptionType: body.prescriptionType || 'outpatient',
    clinicRecordId: body.clinicRecordId,
    inpatientId: body.inpatientId,
    patientName: body.patientName || '',
    patientGender: body.patientGender,
    patientAge: body.patientAge,
    patientNo: body.patientNo || '',
    inpatientNo: body.inpatientNo || '',
    outpatientNo: body.outpatientNo || '',
    department: body.department,
    diagnosis: body.diagnosis,
    bedNo: body.bedNo,
    prescribingDoctor: body.prescribingDoctor,
    totalAmount: Number(totalAmount.toFixed(2)),
    status: sendToPharmacy ? 'pending_dispense' : 'draft',
    billingStatus: sendToPharmacy ? 'paid' : 'unbilled',
    paidAt: sendToPharmacy ? now : null,
    remark: body.remark,
    items: rawItems.map((item, idx) => rxItemOut_(item, id)),
    createdAt: now,
    updatedAt: now,
  };
  list.push(prescription);
  writeStore('his/prescriptions', list);
  res.status(201).json(rxOut_(prescription));
});

/* 处方送收费 / 确认缴费：本地台账也要走真实状态流转，
   否则患者端「门诊缴费」看不到待缴单据（云端的 his.service 就是这么做的）。 */
app.post('/api/his/prescriptions/send-to-payment', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const ids = Array.isArray(body.prescriptionIds) ? body.prescriptionIds.map(String) : [];
  const list = readStore('his/prescriptions');
  let updated = 0;
  list.forEach((row) => {
    if (ids.indexOf(String(row.id)) < 0) return;
    row.status = 'pending_payment';
    row.billingStatus = 'billed';
    row.updatedAt = new Date().toISOString();
    updated += 1;
  });
  if (updated) writeStore('his/prescriptions', list);
  res.json({ updatedCount: updated });
});

app.post('/api/his/prescriptions/confirm-payment', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const ids = Array.isArray(body.prescriptionIds) ? body.prescriptionIds.map(String) : [];
  const list = readStore('his/prescriptions');
  const now = new Date().toISOString();
  const paidRows = [];
  list.forEach((row) => {
    if (ids.indexOf(String(row.id)) < 0) return;
    if (String(row.status) !== 'pending_payment') return;
    row.status = 'pending_dispense';
    row.billingStatus = 'paid';
    row.paidAt = now;
    row.paymentMethod = body.paymentMethod || 'wechat';
    row.cashierName = body.cashierName || '线上支付';
    row.updatedAt = now;
    paidRows.push(row);
  });
  if (paidRows.length) {
    writeStore('his/prescriptions', list);
    const payments = readStore('his/payments');
    paidRows.forEach((row) => {
      payments.push({
        id: newId(),
        paymentNo: `PAY${Date.now()}${Math.floor(Math.random() * 1000)}`,
        patientName: row.patientName || '',
        patientNo: row.patientNo || '',
        department: row.department || '',
        prescriptionId: row.id,
        amount: Number(row.totalAmount || 0),
        paymentMethod: body.paymentMethod || 'wechat',
        cashierName: body.cashierName || '线上支付',
        status: 'paid',
        paidAt: now,
        createdAt: now,
      });
    });
    writeStore('his/payments', payments);
  }
  res.json({ updatedCount: paidRows.length });
});

app.post(/^\/api\/his\/prescriptions\/([^/]+)\/(dispense|cancel)$/, (req, res) => {
  const id = String(req.params[0] || '');
  const action = String(req.params[1] || '');
  const list = readStore('his/prescriptions');
  const idx = list.findIndex((row) => String(row.id) === String(id) || String(row.prescriptionNo) === String(id));
  if (idx < 0) return res.status(404).json({ message: '处方不存在' });
  const now = new Date().toISOString();
  const row = { ...list[idx] };
  if (action === 'dispense') {
    row.status = 'dispensed';
    row.billingStatus = 'paid';
    row.pharmacistName = (req.body && req.body.pharmacistName) || '药房药师';
    row.dispensedAt = now;
  } else {
    row.status = 'canceled';
    row.billingStatus = 'refunded';
  }
  row.updatedAt = now;
  list[idx] = row;
  writeStore('his/prescriptions', list);
  res.json(rxOut_(row));
});

/* 医嘱核对/执行/停止/发药：三段式子路径必须在通用 POST 之前拦截。
   否则通用 POST 会把 his/orders/<id>/<action> 整体当成新资源，落库成孤立的
   his_orders_<id>_<action>.json，原订单状态根本不会更新，护理端永远停在待核对。 */
app.post(/^\/api\/his\/orders\/([^/]+)\/(verify|execute|stop|send-to-pharmacy|dispense|sign)$/, (req, res) => {
  const id = String(req.params[0] || '');
  const action = String(req.params[1] || '');
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const list = readStore('his/orders');
  const idx = list.findIndex((o) => String(o.id) === String(id));
  if (idx < 0) return res.status(404).json({ message: '医嘱不存在' });
  const now = new Date().toISOString();
  const row = { ...list[idx] };
  if (action === 'verify') {
    row.status = 'verified';
    row.nurseName = body.nurseName || row.nurseName || '当班护士';
    if (body.nurseSignatureUrl) row.nurseSignatureUrl = body.nurseSignatureUrl;
    row.verifiedAt = now;
  } else if (action === 'execute') {
    row.status = 'executed';
    row.nurseName = body.nurseName || row.nurseName || '当班护士';
    if (body.nurseSignatureUrl) row.nurseSignatureUrl = body.nurseSignatureUrl;
    row.executedAt = now;
  } else if (action === 'sign') {
    /* 补签只在缺签名时写入，保留原状态（已核对/已执行的单据不被回退） */
    row.nurseName = body.nurseName || row.nurseName || '当班护士';
    if (body.nurseSignatureUrl) row.nurseSignatureUrl = body.nurseSignatureUrl;
    row.nurseSignedAt = now;
  } else if (action === 'stop') {
    row.status = 'stopped';
    row.stopTime = now;
  } else if (action === 'send-to-pharmacy') {
    row.pharmacyStatus = 'pending_dispense';
  } else if (action === 'dispense') {
    row.pharmacyStatus = 'dispensed';
    row.pharmacistName = body.pharmacistName || row.pharmacistName;
  }
  row.updatedAt = now;
  list[idx] = row;
  writeStore('his/orders', list);
  res.json(row);
});

/* HIS 急诊分诊：本地持久化，字段与云端一致 */
app.post('/api/his/emergency-patients', (req, res) => {
  const dto = req.body && typeof req.body === 'object' ? req.body : {};
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const record = {
    id: newId(),
    name: String(dto.name || '').trim(),
    gender: dto.gender === 'female' ? 'female' : 'male',
    age: Number(dto.age) || 0,
    triageLevel: [1, 2, 3, 4].includes(Number(dto.triageLevel)) ? Number(dto.triageLevel) : 3,
    chiefComplaint: String(dto.chiefComplaint || '').trim(),
    preliminaryDiagnosis: String(dto.preliminaryDiagnosis || '').trim(),
    arrivalTime: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    arrivalAt: now.toISOString(),
    arrivalMethod: String(dto.arrivalMethod || '自行就诊'),
    status: 'triage',
    department: String(dto.department || '').trim() || '急诊科',
    isGreenChannel: Boolean(dto.isGreenChannel),
    isObservation: Boolean(dto.isObservation),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  const list = readStore('his/emergency-patients');
  list.unshift(record);
  writeStore('his/emergency-patients', list);
  res.status(201).json(record);
});

/* HIS 手术申请：本地补齐单号/状态，避免页面显示空单号、提交后仍停留在草稿 */
app.post('/api/his/surgery-requests', (req, res) => {
  const dto = req.body && typeof req.body === 'object' ? req.body : {};
  const now = new Date();
  const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const list = readStore('his/surgery-requests');
  const todayCount = list.filter((item) => String(item.requestNo || '').startsWith(`SQ${day}`)).length;
  const record = {
    id: newId(),
    ...dto,
    requestNo: `SQ${day}${String(todayCount + 1).padStart(3, '0')}`,
    status: dto.autoSubmit ? 'pending_dept_approval' : 'draft',
    createdAt: now.toISOString(),
  };
  list.push(record);
  writeStore('his/surgery-requests', list);
  res.status(201).json(record);
});

/* HIS 挂号：本地与服务端字段保持一致，供工作站候诊队列和分诊叫号共用 */
app.post('/api/his/registrations', (req, res) => {
  const dto = req.body && typeof req.body === 'object' ? req.body : {};
  const now = new Date();
  const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const list = readStore('his/registrations');
  const todayCount = list.filter((item) => String(item.regNo || '').startsWith(`MZ${day}`)).length;
  const triageStatus = ['waiting', 'calling', 'examining', 'done', 'missed'].includes(String(dto.triageStatus || ''))
    ? String(dto.triageStatus)
    : 'waiting';
  const record = {
    id: newId(),
    regNo: `MZ${day}${String(todayCount + 1).padStart(3, '0')}`,
    patientName: String(dto.patientName || '').trim(),
    gender: dto.gender === '女' ? '女' : '男',
    age: Number(dto.age) || 0,
    department: String(dto.department || ''),
    doctor: String(dto.doctor || ''),
    regType: dto.regType === '专家号' || dto.regType === '急诊号' ? dto.regType : '普通号',
    fee: Number(dto.fee) || 0,
    status: '已挂号',
    triageStatus,
    visitNo: String(todayCount + 1).padStart(3, '0'),
    room: dto.room ? String(dto.room) : `${String(dto.department || '').slice(0, 2)}诊室`,
    isAppointment: Boolean(dto.isAppointment),
    appointmentDate: dto.appointmentDate ? String(dto.appointmentDate) : undefined,
    regTime: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    outpatientNo: dto.outpatientNo ? String(dto.outpatientNo) : undefined,
    inpatientNo: dto.inpatientNo ? String(dto.inpatientNo) : undefined,
    ward: dto.ward ? String(dto.ward) : undefined,
    bedNo: dto.bedNo ? String(dto.bedNo) : undefined,
    admissionDate: dto.admissionDate ? String(dto.admissionDate) : undefined,
  };
  list.push(record);
  writeStore('his/registrations', list);
  res.status(201).json(record);
});

app.patch(/^\/api\/his\/registrations\/([^/]+)\/triage-status$/, (req, res) => {
  const id = req.params[0];
  const status = String((req.body || {}).status || '');
  if (!['waiting', 'calling', 'examining', 'done', 'missed'].includes(status)) {
    return res.status(400).json({ message: '无效的分诊状态' });
  }
  const list = readStore('his/registrations');
  const idx = list.findIndex((item) => String(item.id) === id);
  if (idx < 0) return res.status(404).json({ message: '挂号记录不存在' });
  const record = { ...list[idx], triageStatus: status };
  if (status === 'done') record.status = '已就诊';
  list[idx] = record;
  writeStore('his/registrations', list);
  res.json(record);
});

app.patch(/^\/api\/his\/registrations\/([^/]+)\/refund$/, (req, res) => {
  const id = req.params[0];
  const list = readStore('his/registrations');
  const idx = list.findIndex((item) => String(item.id) === id);
  if (idx < 0) return res.status(404).json({ message: '挂号记录不存在' });
  list[idx] = { ...list[idx], status: '已退号' };
  writeStore('his/registrations', list);
  res.json(list[idx]);
});

/* 预约平台后台改状态：取消就诊、取消挂号、恢复待就诊，均保留原记录与号源 */
app.patch(/^\/api\/his\/registrations\/([^/]+)\/status$/, (req, res) => {
  const id = req.params[0];
  const status = String((req.body || {}).status || '');
  if (!['已挂号', '已就诊', '已退号', '已取消'].includes(status)) {
    return res.status(400).json({ message: '不支持的挂号状态' });
  }
  const list = readStore('his/registrations');
  const idx = list.findIndex((item) => String(item.id) === id);
  if (idx < 0) return res.status(404).json({ message: '挂号记录不存在' });
  const record = Object.assign({}, list[idx], { status, statusUpdatedAt: new Date().toISOString() });
  if (status === '已就诊') record.triageStatus = 'done';
  if (status === '已挂号' && record.triageStatus === 'done') record.triageStatus = 'waiting';
  list[idx] = record;
  writeStore('his/registrations', list);
  res.json(record);
});

app.post(/^\/api\/(.+)$/, (req, res, next) => {
  const resource = req.params[0];
  if (String(resource) === 'admin/login' || String(resource) === 'admin/assessment-codes' || String(resource) === 'admin/assessments') return next();
  const list = readStore(resource);
  let body = req.body && typeof req.body === 'object' ? req.body : {};
  if (isTestGuardedBusinessResource_(resource) && isTestBusinessRow_(body)) {
    return res.status(400).json({ message: '测试业务记录不能保存到本地台账或同步队列' });
  }

  /* 历史格式测试草稿只用于隔离，不回写版式源文件、不写入本地 DB 台账，也不进入线上同步队列。 */
  if (String(resource) === 'his/emr-templates' && isDemoTemplateRow_(body)) {
    const record = { id: body.id || newId(), createdAt: body.createdAt || new Date().toISOString(), ...body };
    return res.status(201).json(record);
  }

  if (String(resource) === 'his/emr-templates' && body.rich_html) {
    body = { ...body, rich_html: ensureDocHeader(String(body.rich_html), body.doc_file || body.docFile) };
    /* doc_file 精确指定版式文件（57 份自带文书统一走这条），没有再按文书名猜 */
    const written = writeBackToDocFile(body.doc_name || body.docName, body.rich_html, body.doc_file || body.docFile);
    if (written) console.log('[emr-templates] 同步写回版式文件:', written);
  }

  /* 自带版式文件只回写 HM 源文件，不写入 doc_records 持久化台账，也不进入线上同步队列。 */
  const builtinDocFile = String(body.doc_file || body.docFile || '').trim();
  if (String(resource) === 'his/emr-templates' && builtinDocFile) {
    const record = { id: body.id || newId(), createdAt: body.createdAt || new Date().toISOString(), ...body, doc_file: builtinDocFile };
    return res.status(201).json(record);
  }

  /* 模板保存去重：同一份版式文件（或同一组 doc_id + 文书名）只允许一条记录。
     以前前端首次保存时还没有 record id，服务端每次都 push，导致「术前小结」等出现多条空记录。 */
  if (String(resource) === 'his/emr-templates' && !body.id) {
    const docFileKey = String(body.doc_file || body.docFile || '');
    const docIdKey = String(body.doc_id || body.docId || '');
    const docNameKey = String(body.doc_name || body.docName || '');
    const same = list.find((item) => {
      const f = String(item.doc_file || item.docFile || '');
      const i = String(item.doc_id || item.docId || '');
      const n = String(item.doc_name || item.docName || '');
      if (docFileKey) return f === docFileKey;
      return i === docIdKey && n === docNameKey;
    });
    if (same && same.id) body = { ...body, id: same.id };
  }

  /* 带 id 且已存在 → 覆盖更新（编辑器里“修改后保存”走同一条路径，不能重复插一条） */
  if (body.id) {
    const idx = list.findIndex((item) => String(item.id) === String(body.id));
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...body, updatedAt: new Date().toISOString() };
      writeStore(resource, list);
      return res.json(list[idx]);
    }
  }
  /* 病程重复写入拦截：同一住院记录、同一记录时间、正文相同的提交直接返回已有记录，
     不再新增一条；防止旧客户端或连续点击把同一条病程写成多条。 */
  if (String(resource) === 'his/progress-notes' && !body.id) {
    const norm = (v) => String(v || '')
      .replace(/<[^>]+>/g, '')
      .replace(/[^，。；、\n]{1,12}[：:]\s*[（(]\s*此处留空\s*[）)]/g, '')
      .replace(/[（(]?\s*此处留空\s*[）)]?/g, '')
      .replace(/[\s，。；、：,.!?！？;:（）()“”"']/g, '');
    const same = list.find((item) => (
      pmText_(item.inpatientId) === pmText_(body.inpatientId)
      && pmText_(item.noteTime) === pmText_(body.noteTime)
      && norm(item.content) === norm(body.content)
    ));
    if (same && same.id) return res.json(same);
  }

  const record = { id: body.id || newId(), createdAt: new Date().toISOString(), ...body };
  list.push(record);
  writeStore(resource, list);

  /* 本地提交专属码测评后，立即把本地台账中的码标记为已完成；线上状态由同步链路回写覆盖。 */
  if (String(resource) === 'assessments' && body.assessmentCode) {
    const codeRows = readStore('admin/assessment-codes');
    const codeIdx = codeRows.findIndex((x) => pmText_(x.code) === pmText_(body.assessmentCode));
    if (codeIdx >= 0) {
      const now = new Date().toISOString();
      codeRows[codeIdx] = {
        ...codeRows[codeIdx],
        status: 'completed',
        assessmentId: record.id,
        assessment_id: record.id,
        usedAt: now,
        used_at: now,
        updatedAt: now,
      };
      writeStore('admin/assessment-codes', codeRows);
    }
  }

  res.status(201).json(record);
});

app.get(/^\/api\/his\/fee-details\/([^/]+)$/, (req, res) => {
  const id = req.params[0];
  const row = readStore('his/fee-details').find((item) => String(item.id) === String(id));
  res.json(row || null);
});

app.put(/^\/api\/his\/fee-details\/([^/]+)$/, (req, res) => {
  const id = req.params[0];
  const list = readStore('his/fee-details');
  const idx = list.findIndex((item) => String(item.id) === String(id));
  const detail = { ...(req.body || {}), id };
  if (idx >= 0) list[idx] = detail;
  else list.push(detail);
  writeStore('his/fee-details', list);
  res.json({ success: true });
});

app.delete(/^\/api\/his\/fee-details\/([^/]+)$/, (req, res) => {
  const id = req.params[0];
  const list = readStore('his/fee-details');
  writeStore('his/fee-details', list.filter((item) => String(item.id) !== String(id)));
  res.json({ success: true });
});

app.put('/api/his/treatment-items', (req, res) => {
  const items = Array.isArray(req.body) ? req.body : [];
  writeStore('his/treatment-items', items);
  res.json({ success: true, count: items.length });
});

app.get('/api/his/operating-rooms', (req, res) => {
  res.json(readStore('his/operating-rooms'));
});

app.put('/api/his/operating-rooms', (req, res) => {
  const rooms = Array.isArray(req.body) ? req.body : [];
  writeStore('his/operating-rooms', rooms);
  res.json({ success: true, count: rooms.length });
});

app.get('/api/his/preop-visits', (req, res) => {
  res.json(readStore('his/preop-visits'));
});

app.put('/api/his/preop-visits', (req, res) => {
  const visits = Array.isArray(req.body) ? req.body : [];
  writeStore('his/preop-visits', visits);
  res.json({ success: true, count: visits.length });
});

app.get('/api/his/or-billing', (req, res) => {
  const saved = readStore('his/or-billing');
  res.json({
    items: Array.isArray(saved?.items) ? saved.items : [],
    bills: Array.isArray(saved?.bills) ? saved.bills : [],
  });
});

app.put('/api/his/or-billing', (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const bills = Array.isArray(req.body?.bills) ? req.body.bills : [];
  writeStore('his/or-billing', { items, bills });
  res.json({ success: true, itemCount: items.length, billCount: bills.length });
});

app.get('/api/his/pacu-records', (req, res) => {
  const saved = readStore('his/pacu-records');
  res.json(Array.isArray(saved) ? saved : []);
});

app.put('/api/his/pacu-records', (req, res) => {
  const records = Array.isArray(req.body) ? req.body : [];
  writeStore('his/pacu-records', records);
  res.json({ success: true, count: records.length });
});

app.get('/api/his/surgery-records', (req, res) => {
  const saved = readStore('his/surgery-records');
  res.json(Array.isArray(saved) ? saved : []);
});

app.put('/api/his/surgery-records', (req, res) => {
  const records = Array.isArray(req.body) ? req.body : [];
  writeStore('his/surgery-records', records);
  res.json({ success: true, count: records.length });
});

app.get('/api/his/or-consumables', (req, res) => {
  const saved = readStore('his/or-consumables') || {};
  res.json({
    consumables: Array.isArray(saved.consumables) ? saved.consumables : [],
    purchaseOrders: Array.isArray(saved.purchaseOrders) ? saved.purchaseOrders : [],
    outboundRecords: Array.isArray(saved.outboundRecords) ? saved.outboundRecords : [],
  });
});

app.put('/api/his/or-consumables', (req, res) => {
  const consumables = Array.isArray(req.body?.consumables) ? req.body.consumables : [];
  const purchaseOrders = Array.isArray(req.body?.purchaseOrders) ? req.body.purchaseOrders : [];
  const outboundRecords = Array.isArray(req.body?.outboundRecords) ? req.body.outboundRecords : [];
  writeStore('his/or-consumables', { consumables, purchaseOrders, outboundRecords });
  res.json({
    success: true,
    consumableCount: consumables.length,
    orderCount: purchaseOrders.length,
    outboundCount: outboundRecords.length,
  });
});

app.get('/api/his/anesthesia-session', (req, res) => {
  const saved = readStore('his/anesthesia-session') || {};
  res.json({
    patient: saved.patient && typeof saved.patient === 'object' ? saved.patient : null,
    vitalRecords: Array.isArray(saved.vitalRecords) ? saved.vitalRecords : [],
    drugRecords: Array.isArray(saved.drugRecords) ? saved.drugRecords : [],
  });
});

app.put('/api/his/anesthesia-session', (req, res) => {
  const patient = req.body?.patient && typeof req.body.patient === 'object' ? req.body.patient : null;
  const vitalRecords = Array.isArray(req.body?.vitalRecords) ? req.body.vitalRecords : [];
  const drugRecords = Array.isArray(req.body?.drugRecords) ? req.body.drugRecords : [];
  writeStore('his/anesthesia-session', { patient, vitalRecords, drugRecords });
  res.json({ success: true, vitalCount: vitalRecords.length, drugCount: drugRecords.length });
});

app.get('/api/his/pending-admissions', (req, res) => {
  const saved = readStore('his/pending-admissions') || {};
  res.json({
    certificates: Array.isArray(saved.certificates) ? saved.certificates : [],
    transfers: Array.isArray(saved.transfers) ? saved.transfers : [],
  });
});

app.put('/api/his/pending-admissions', (req, res) => {
  const certificates = Array.isArray(req.body?.certificates) ? req.body.certificates : [];
  const transfers = Array.isArray(req.body?.transfers) ? req.body.transfers : [];
  writeStore('his/pending-admissions', { certificates, transfers });
  res.json({ success: true, certificateCount: certificates.length, transferCount: transfers.length });
});

app.get('/api/his/discharge-meds', (req, res) => {
  const saved = readRawStore('his/discharge-meds', {});
  res.json(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {});
});

app.put('/api/his/discharge-meds', (req, res) => {
  const map = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  writeStore('his/discharge-meds', map);
  res.json({ success: true, patientCount: Object.keys(map).length });
});

app.patch(/^\/api\/his\/departments\/([^/]+)\/extra$/, (req, res) => {
  const id = req.params[0];
  const list = readStore('his/department-extras');
  const idx = list.findIndex((item) => String(item.id) === String(id));
  const extra = {
    id,
    location: pmText_(req.body?.location),
    phone: pmText_(req.body?.phone),
    director: pmText_(req.body?.director),
    bedCount: Number(req.body?.bedCount) || 0,
    status: pmText_(req.body?.status) === 'inactive' ? 'inactive' : 'active',
  };
  if (idx >= 0) list[idx] = extra;
  else list.push(extra);
  writeStore('his/department-extras', list);
  res.json({ success: true });
});

app.delete(/^\/api\/his\/departments\/([^/]+)\/extra$/, (req, res) => {
  const id = req.params[0];
  const list = readStore('his/department-extras');
  const filtered = list.filter((item) => String(item.id) !== String(id));
  writeStore('his/department-extras', filtered);
  res.json({ success: true });
});

app.patch(/^\/api\/(.+)\/([^/]+)$/, (req, res) => {
  const resource = req.params[0];
  const id = req.params[1];
  if (isTestGuardedBusinessResource_(resource) && isTestBusinessRow_(req.body || {})) {
    return res.status(400).json({ message: '测试业务记录不能保存到本地台账或同步队列' });
  }
  const list = readStore(resource);
  const idx = list.findIndex((item) => String(item.id) === String(id));
  if (idx < 0) return res.status(404).json({ message: 'not found' });
  list[idx] = { ...list[idx], ...(req.body || {}), updatedAt: new Date().toISOString() };
  writeStore(resource, list);
  res.json(list[idx]);
});

app.put(/^\/api\/(.+)\/([^/]+)$/, (req, res) => {
  const resource = req.params[0];
  const id = req.params[1];
  if (isTestGuardedBusinessResource_(resource) && isTestBusinessRow_(req.body || {})) {
    return res.status(400).json({ message: '测试业务记录不能保存到本地台账或同步队列' });
  }
  const list = readStore(resource);
  const idx = list.findIndex((item) => String(item.id) === String(id));
  if (idx < 0) return res.status(404).json({ message: 'not found' });
  list[idx] = { ...(req.body || {}), id: list[idx].id, updatedAt: new Date().toISOString() };
  writeStore(resource, list);
  res.json(list[idx]);
});

/* 病历页“重新测量”：删掉本量表在本病历下的旧作答（线上+本地），随后重新打开量表 */
app.delete('/api/assessments/:id/redo', async (req, res) => {
  const id = pmText_(req.params.id);
  const clinicRecordId = pmText_(req.query.clinicRecordId);
  if (!id || !clinicRecordId) return res.status(400).json({ message: '缺少测评记录或病历标识' });
  const row = readStore('assessments').find((a) => String(a.id) === id);
  // 只校验“明确关联了其他病历”的情况；云端补拉出来的历史作答可能没有
  // clinicRecordId（旧数据），页面上仍按本次病历展示，不能因此拒绝删除。
  const rowRecordId = row ? pmText_(row.clinicRecordId || row.clinic_record_id) : '';
  if (row && rowRecordId && rowRecordId !== clinicRecordId) {
    return res.status(404).json({ message: '未找到本病历下的该测评记录' });
  }
  try {
    const r = await fetch(
      `${ONLINE_BASE}/api/assessments/${encodeURIComponent(id)}/redo?clinicRecordId=${encodeURIComponent(clinicRecordId)}`,
      { method: 'DELETE' },
    );
    if (!r.ok && r.status !== 404) {
      return res.status(502).json({ message: `线上删除失败（${r.status}）` });
    }
  } catch (e) {
    return res.status(502).json({ message: `线上删除失败：${e && e.message}` });
  }
  writeStore('assessments', readStore('assessments').filter((a) => String(a.id) !== id));
  res.json({ deleted: true });
});

app.delete(/^\/api\/(.+)\/([^/]+)$/, (req, res, next) => {
  const resource = req.params[0];
  if (String(resource) === 'admin/assessment-codes' || String(resource) === 'admin/assessments') return next();
  const id = req.params[1];
  const list = readStore(resource).filter((item) => String(item.id) !== String(id));
  writeStore(resource, list);
  res.json({ ok: true });
});

app.get(/^\/api\/(.+)\/([^/]+)$/, (req, res, next) => {
  const resource = req.params[0];
  const idForGate = req.params[1];
  const fullPath = '/api/' + resource + '/' + idForGate;
  if (String(resource) === 'admin/assessment-codes' || String(resource) === 'admin/assessments') return next();
  /* 两段式 /api/admin/assessment-codes 会被本正则拆成 admin + assessment-codes，
     同样交给后台专门路由。 */
  if (fullPath === '/api/admin/assessment-codes' || fullPath === '/api/admin/assessments' || fullPath.startsWith('/api/admin/assessments/')) return next();
  const id = req.params[1];
  const found = readStore(resource).find((item) => String(item.id) === String(id));
  if (!found) return res.status(404).json({ message: 'not found' });
  res.json(found);
});



/* 一次性迁移：把老门诊病历绑定到全站患者主档，并把病历号登记为该次门诊号 */
function pmBindLegacyClinicRecords_() {
  const list = readStore('clinic/records');
  let changed = 0;
  list.forEach((rec) => {
    if (!rec || rec.patientId || rec.patient_id) return;
    const name = pmText_(rec.patientName || rec.patient_name);
    if (!name) return;
    const recordNo = pmText_(rec.recordNo || rec.record_no);
    const body = Object.assign({}, rec, {
      patientName: name,
      patient_name: name,
      gender: rec.gender,
      age: rec.age,
      phone: rec.phone,
      department: rec.department,
      recordNo,
      outpatientNo: recordNo,
      patientType: 'outpatient',
    });
    const patient = pmAttachRecord_(body, 'outpatient', { newVisit: false });
    rec.patientId = patient.id;
    rec.patient_id = patient.id;
    rec.patientKey = patient.patient_key;
    rec.patient_key = patient.patient_key;
    rec.outpatientNo = body.outpatientNo || recordNo;
    rec.outpatient_no = rec.outpatientNo;
    changed += 1;
  });
  if (changed > 0) writeStore('clinic/records', list);
  return changed;
}

/* ---------- 后台测评码 / 测评报告（线上网页版同构接口） ----------
   本地后台页调用 /api/admin/assessment-codes 与 /api/admin/assessments。
   测评码写入本地后立即 flush 到线上 assessment_codes 表，患者手机扫的线上
   /assessment/:code 就能查到；线上提交的报告由同步拉回本地，后台直接可看。 */
function assessmentCodeOut_(row) {
  return {
    id: pmText_(row.id),
    code: pmText_(row.code),
    type: pmText_(row.type) || 'single',
    batchId: pmText_(row.batchId || row.batch_id) || undefined,
    scaleKey: pmText_(row.scaleKey || row.scale_key),
    scaleName: pmText_(row.scaleName || row.scale_name),
    patientKey: pmText_(row.patientKey || row.patient_key) || undefined,
    patientName: pmText_(row.patientName || row.patient_name) || undefined,
    status: pmText_(row.status) || 'active',
    expiresAt: pmText_(row.expiresAt || row.expires_at),
    usedAt: pmText_(row.usedAt || row.used_at) || undefined,
    assessmentId: pmText_(row.assessmentId || row.assessment_id) || undefined,
    createdByName: pmText_(row.createdByName || row.created_by_name) || undefined,
    remark: pmText_(row.remark) || undefined,
    createdAt: pmText_(row.createdAt || row.created_at || row._created_at),
  };
}

function parseStoredJson_(value, fallback) {
  if (value == null || value === '') return fallback;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return fallback;
    try { return JSON.parse(text); } catch (_e) { return fallback; }
  }
  return fallback;
}

function assessmentOut_(row) {
  const answersRaw = parseStoredJson_(row.answers ?? row.answers_json, []);
  const answers = Array.isArray(answersRaw)
    ? answersRaw.map((v) => Number(v)).filter((v) => Number.isFinite(v))
    : [];
  const factorScoresRaw = parseStoredJson_(row.factorScores ?? row.factor_scores, {});
  const factorScores = factorScoresRaw && typeof factorScoresRaw === 'object' && !Array.isArray(factorScoresRaw)
    ? factorScoresRaw
    : {};
  const reliabilityRaw = parseStoredJson_(row.reliability, null);
  const reliability = reliabilityRaw && typeof reliabilityRaw === 'object' && !Array.isArray(reliabilityRaw)
    ? reliabilityRaw
    : null;
  return {
    id: pmText_(row.id),
    scaleKey: pmText_(row.scaleKey || row.scale_key),
    scaleName: pmText_(row.scaleName || row.scale_name),
    userName: pmText_(row.userName || row.user_name),
    gender: pmText_(row.gender),
    age: pmText_(row.age),
    isAnonymous: !!(row.isAnonymous != null ? row.isAnonymous : row.is_anonymous),
    answers,
    totalScore: (row.totalScore ?? row.total_score ?? null) === null ? null : Number(row.totalScore ?? row.total_score) || 0,
    rawScore: (row.rawScore ?? row.raw_score ?? null) === null ? null : Number(row.rawScore ?? row.raw_score) || 0,
    factorScores,
    resultLevel: pmText_(row.resultLevel || row.result_level),
    resultDiagnosis: pmText_(row.resultDiagnosis || row.result_diagnosis),
    resultSuggestion: pmText_(row.resultSuggestion || row.result_suggestion),
    symptomDescription: pmText_(row.symptomDescription || row.symptom_description) || undefined,
    reliability,
    durationMs: Number(row.durationMs != null ? row.durationMs : row.duration_ms) || 0,
    education: pmText_(row.education),
    maritalStatus: pmText_(row.maritalStatus || row.marital_status),
    clinicRecordId: pmText_(row.clinicRecordId || row.clinic_record_id) || undefined,
    inpatientNo: pmText_(row.inpatientNo || row.inpatient_no) || undefined,
    admissionDate: pmText_(row.admissionDate || row.admission_date) || undefined,
    dischargeDate: pmText_(row.dischargeDate || row.discharge_date) || undefined,
    testerName: pmText_(row.testerName || row.tester_name) || undefined,
    reviewerName: pmText_(row.reviewerName || row.reviewer_name) || undefined,
    createdAt: pmText_(row.createdAt || row.created_at || row._created_at),
    linkedManually: Boolean(
      row._linked_manually === true
      || (reliability && reliability.manualLink === true),
    ),
  };
}

app.post('/api/admin/login', (req, res) => {
  const body = req.body || {};
  const username = pmText_(body.username) || 'XYH';
  res.json({ token: 'local-admin-' + Date.now().toString(36), username });
});

app.get('/api/admin/assessment-codes', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize) || 20));
  const scaleKey = pmText_(req.query.scaleKey);
  const status = pmText_(req.query.status);
  const list = readStore('admin/assessment-codes')
    .filter((x) => !x.deleted_at && !x.deletedAt)
    .filter((x) => !scaleKey || pmText_(x.scaleKey || x.scale_key) === scaleKey)
    .filter((x) => !status || pmText_(x.status) === status)
    .sort((a, b) => String(b.createdAt || b.created_at || b._created_at || '')
      .localeCompare(String(a.createdAt || a.created_at || a._created_at || '')));
  const start = (page - 1) * pageSize;
  res.json({
    items: list.slice(start, start + pageSize).map(assessmentCodeOut_),
    total: list.length,
    page,
    pageSize,
  });
});

app.post('/api/admin/assessment-codes', async (req, res) => {
  const body = req.body || {};
  /* 线上后台一次可给多个量表各生成一个码，返回 { batchId, codes[] }。
     本地旧实现只认单量表 scaleKey，前端传 scaleKeys 时直接 400，且返回
     { id, code } 与 AdminCreateAssessmentCodeResponse 不一致，二维码弹窗
     拿到空 codes。这里按线上同构补齐。 */
  let scaleKeys = Array.isArray(body.scaleKeys) ? body.scaleKeys.map(pmText_).filter(Boolean) : [];
  if (!scaleKeys.length && pmText_(body.scaleKey)) scaleKeys = [pmText_(body.scaleKey)];
  let scaleNames = Array.isArray(body.scaleNames) ? body.scaleNames.map(pmText_) : [];
  if (!scaleNames.length && pmText_(body.scaleName)) scaleNames = [pmText_(body.scaleName)];
  if (scaleNames.length !== scaleKeys.length) {
    scaleNames = scaleKeys.map((key, i) => pmText_(scaleNames[i]) || key);
  }
  if (!scaleKeys.length) {
    return res.status(400).json({ message: '请至少选择一个量表' });
  }
  if (isTestBusinessRow_(body)) return res.status(400).json({ message: '测试患者/测试人员测评码不能保存到业务台账' });
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const genCode = () => {
    let code = '';
    for (let i = 0; i < 8; i += 1) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  };
  const list = readStore('admin/assessment-codes');
  const existingCodes = new Set(list.map((x) => pmText_(x.code)));
  const batchId = 'B' + Date.now().toString(36).toUpperCase() + genCode().slice(0, 4);
  const expiresAt = pmText_(body.expiresAt) || new Date(Date.now() + 30 * 86400000).toISOString();
  const rows = [];
  const codes = [];
  scaleKeys.forEach((scaleKey, i) => {
    let code = genCode();
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (!existingCodes.has(code) && !rows.some((r) => r.code === code)) break;
      code = genCode();
    }
    existingCodes.add(code);
    const row = {
      id: newId(),
      code,
      type: scaleKeys.length > 1 ? 'batch' : 'single',
      batch_id: batchId,
      patient_key: pmText_(body.patientKey) || null,
      patient_id: pmText_(body.patientId) || null,
      patient_name: pmText_(body.patientName) || null,
      gender: pmText_(body.gender) || null,
      age: pmText_(body.age) || null,
      department: pmText_(body.department) || null,
      bed_no: pmText_(body.bedNo) || null,
      inpatient_no: pmText_(body.inpatientNo) || null,
      scale_key: scaleKey,
      scale_name: scaleNames[i],
      status: 'active',
      expires_at: expiresAt,
      used_at: null,
      assessment_id: null,
      created_by_name: 'XYH',
      remark: pmText_(body.remark) || null,
      _created_at: new Date().toISOString(),
    };
    rows.push(row);
    codes.push({ id: row.id, code: row.code, scaleKey: row.scale_key, scaleName: row.scale_name });
  });
  list.push(...rows);
  writeStore('admin/assessment-codes', list);
  /* 立即推线上，保证刚生成的二维码马上能扫，不用等 30 秒定时同步。
     云端 assessment_codes 仍可能因平台库权限拒绝写入；这时不能假装成功，
     要把失败原因带回去，后台二维码弹窗才能提示“先别给患者扫”。 */
  let syncWarning = '';
  try {
    const sr = await sync.flush();
    if (sr && Array.isArray(sr.errors)) {
      const hit = sr.errors.find((x) => String(x).startsWith('assessment_codes:'));
      if (hit) {
        const raw = String(hit).replace(/^assessment_codes:\s*/, '');
        const detail = /权限不足/.test(raw)
          ? '云端数据库权限不足'
          : raw.replace(/HTTP\s+\d+\s*/, '').replace(/[{}"]/g, '').slice(0, 80) || '云端未接受写入';
        syncWarning = '云端同步失败，二维码暂时扫不了：' + detail;
      }
    } else if (sr && sr.error) {
      syncWarning = '云端同步失败，二维码暂时扫不了：' + String(sr.error).replace(/HTTP\s+\d+\s*/, '').slice(0, 80);
    }
  } catch (e) { syncWarning = '云端同步失败，二维码暂时扫不了：' + e.message; }
  res.status(201).json({ batchId, codes, syncWarning: syncWarning || undefined });
});

app.delete('/api/admin/assessment-codes/:id', async (req, res) => {
  const id = pmText_(req.params.id);
  const list = readStore('admin/assessment-codes').filter((x) => String(x.id) !== id);
  writeStore('admin/assessment-codes', list);
  try { sync.enqueueDelete('admin/assessment-codes', [id]); } catch (e) {}
  try { await sync.flush(); } catch (e) { console.warn('[admin] 删除测评码即时推送失败', e.message); }
  res.json({ success: true });
});

app.get('/api/admin/assessments', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize) || 20));
  const scaleKey = pmText_(req.query.scaleKey);
  const list = readStore('assessments')
    .filter((x) => !x.deleted_at && !x.deletedAt)
    .filter((x) => !scaleKey || pmText_(x.scaleKey || x.scale_key) === scaleKey)
    .sort((a, b) => String(b.createdAt || b.created_at || b._created_at || '')
      .localeCompare(String(a.createdAt || a.created_at || a._created_at || '')));
  const start = (page - 1) * pageSize;
  res.json({
    items: list.slice(start, start + pageSize).map(assessmentOut_),
    total: list.length,
    page,
    pageSize,
  });
});

app.get('/api/admin/assessments/:id', (req, res) => {
  const id = pmText_(req.params.id);
  const hit = readStore('assessments').find((x) => String(x.id) === id);
  if (!hit) return res.status(404).json({ message: '测评记录不存在' });
  res.json(assessmentOut_(hit));
});

/* 旧版本地设置里默认把作答可靠性评估关掉了，升级后医生端报告没有可靠性章节。
   只迁移一次，之后仍尊重管理员在设置页的开关。 */
function ensureReliabilityDefaultOn_() {
  const rows = readStore('settings');
  if (!Array.isArray(rows)) return;
  const marker = 'reliability_default_on_migrated_v1';
  if (rows.some((row) => String(row.setting_key || '') === marker)) return;
  const next = rows.slice();
  const idx = next.findIndex((row) => String(row.setting_key || '') === 'enable_reliability');
  if (idx >= 0) {
    next[idx] = { ...next[idx], setting_value: 'true', _updated_at: new Date().toISOString() };
  } else {
    next.push({
      id: 'enable-reliability-' + Date.now(),
      setting_key: 'enable_reliability',
      setting_value: 'true',
      _created_at: new Date().toISOString(),
      _updated_at: new Date().toISOString(),
    });
  }
  next.push({
    id: marker + '-' + Date.now(),
    setting_key: marker,
    setting_value: 'done',
    _created_at: new Date().toISOString(),
    _updated_at: new Date().toISOString(),
  });
  writeStore('settings', next);
}
try { ensureReliabilityDefaultOn_(); } catch (e) { console.warn('[settings] reliability migration failed:', e && e.message); }

app.use((req, res) => res.status(404).json({ message: 'local api 未实现该接口', path: req.originalUrl }));

app.listen(PORT, () => {
  try {
    const bound = pmBindLegacyClinicRecords_();
    if (bound) console.log('[local-api] legacy clinic records bound:', bound);
  } catch (e) {
    console.warn('[local-api] bind legacy clinic records failed', e.message);
  }
  console.log('[local-api] listening on http://127.0.0.1:' + PORT + ' data=' + DATA_DIR);
  /* 双向同步：30 秒一轮，本地改动自动推线上、线上改动自动拉回本地；
     线上一旦掉线，改动留在 D:\EMR\data\sync\queue.json，联网后自动补发 */
  if (process.env.EMR_SYNC_DISABLE !== '1') {
    try { sync.start(Number(process.env.EMR_SYNC_INTERVAL_MS || 30000)); } catch (e) { console.warn('[sync] start failed', e.message); }
    bootstrapSync_();
  }
});

/* 首次启动引导：新机器装完应用时库里只有随包花名册，患者/病历/测评都是空的。
   这里在启动 2 秒后先做一次全量回拉（把云端已有数据灌到本地），再把本地
   已有的业务表推上去，保证「本地上传云端、云端下发本地」一装就能用。 */
async function bootstrapSync_() {
  const syncDir = process.env.EMR_SYNC_DIR || path.join(DATA_ROOT, 'sync');
  const marker = path.join(syncDir, 'bootstrap.json');
  try {
    if (fs.existsSync(marker)) return;
    const countRows = (file) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
        if (Array.isArray(raw)) return raw.length;
        if (raw && Array.isArray(raw.rows)) return raw.rows.length;
        if (raw && Array.isArray(raw.items)) return raw.items.length;
        return 0;
      } catch (e) { return 0; }
    };
    const localPatients = countRows('his_patients.json');
    let pulled = null;
    if (localPatients === 0) {
      try {
        pulled = await sync.pullAll();
        console.log('[sync] bootstrap pull done');
      } catch (e) {
        console.warn('[sync] bootstrap pull failed: ' + e.message);
      }
    }
    /* 本地独有数据补推：只入队能落库的业务表，避免把只有本地才有的演示数据带上去。
       门诊病历已带 _cloud_synced 标记（曾被云端确认）的不再整表补推；
       它们在云端被删除后必须保持本地删除，不能被启动补推复活。 */
    [['his/patients', 'his_patients.json'], ['clinic/records', 'clinic_records.json'], ['assessments', 'assessments.json']]
      .forEach(([resource, file]) => {
        try {
          const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
          let rows = Array.isArray(raw) ? raw : ((raw && raw.rows) || []);
          if (resource === 'clinic/records') rows = rows.filter((r) => r && r._cloud_synced !== true);
          if (rows.length) sync.enqueue(resource, rows);
        } catch (e) { }
      });
    try { await sync.flush(); } catch (e) { }
    fs.mkdirSync(syncDir, { recursive: true });
    fs.writeFileSync(marker, JSON.stringify({ at: new Date().toISOString(), pulled, localPatients }, null, 2));
    console.log('[sync] bootstrap finished, localPatients=' + countRows('his_patients.json'));
  } catch (e) {
    console.warn('[sync] bootstrap failed: ' + e.message);
  }
}


