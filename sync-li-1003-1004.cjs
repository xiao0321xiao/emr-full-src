const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const PATIENT = '李白白';

const clean = (html) => String(html)
  .replace(/<img[^>]*src="data:[^"]*"[^>]*>/gi, '')
  .replace(/(?:<p[^>]*>\s*(?:<br\s*\/?>)?\s*<\/p>)+$/gi, '')
  .replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, '')
  .trim();

const all = JSON.parse(fs.readFileSync(RECORDS, 'utf8')).filter((r) => r.patientName === PATIENT);
/* 同一 docId 取 createdAt 最新的一条 */
const latest = new Map();
for (const r of all) {
  const k = String(r.docId);
  const cur = latest.get(k);
  if (!cur || String(r.createdAt || '') > String(cur.createdAt || '')) latest.set(k, r);
}

const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
for (const [k, r] of latest) {
  if (!['1003', '1004'].includes(k)) continue;
  const html = clean(r.richHtml || '');
  if (!html) { console.log(k, '空正文，跳过'); continue; }
  j[k] = html;
  console.log(k, r.docName, 'len', html.length, '时间', r.createdAt, '含患者名', html.includes(PATIENT));
}
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('模板已更新');
