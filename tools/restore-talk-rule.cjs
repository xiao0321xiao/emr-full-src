/* 补回分隔线：上一版去重逻辑把表头横幅也当成分隔线，误删了真正的线。
   这里只在缺少 680x2 分隔线时补一张，放在“住院号…”行之后。 */
const fs = require('fs');
const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const assets = fs.readFileSync('D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\utils\\hospital-assets-data.ts', 'utf8');
function grab(name) {
  const i = assets.indexOf('export const ' + name);
  const q1 = assets.indexOf("'", i);
  const q2 = assets.indexOf("'", q1 + 1);
  return assets.slice(q1 + 1, q2);
}
const RULE = grab('DOC_RULE_DATA_URI');
const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let n = 0;
for (const doc of list) {
  if (!doc || !doc.richHtml) continue;
  if (!/入院医患谈话记录/.test(String(doc.docName || '') + String(doc.docId || ''))) continue;
  const m = String(doc.richHtml).match(/<!--CDEJSON:([A-Za-z0-9+/=]+)-->/);
  if (!m) continue;
  const snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  const main = snap.main || [];
  const hasRule = main.some((e) => e.type === 'image' && Number(e.height) <= 3);
  const headerIdx = main.findIndex((e) => e.type === 'image' && Number(e.height) > 3);
  if (headerIdx >= 0) main[headerIdx].rowFlex = 'center';
  if (hasRule) { console.log('already has rule', doc.id); continue; }
  let insertAt = main.findIndex((e) => typeof e.value === 'string' && /^\s*住院号/.test(e.value));
  if (insertAt < 0) insertAt = 4;
  /* 住院号行后面可能紧跟一个空行元素，线放在它之后更稳 */
  let at = insertAt + 1;
  while (at < main.length && typeof main[at].value === 'string' && main[at].value.replace(/[\r\n]/g, '') === '') at += 1;
  main.splice(at, 0, { type: 'image', value: RULE, width: 680, height: 2, rowFlex: 'center' });
  snap.main = main;
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = String(doc.richHtml).replace(/<!--CDEJSON:[A-Za-z0-9+/=]+-->/, '<!--CDEJSON:' + b64 + '-->');
  doc.updatedAt = new Date().toISOString();
  n++;
  console.log('rule restored', doc.id, 'at', at, 'els', main.length);
}
if (n) { fs.writeFileSync(FILE, JSON.stringify(list, null, 2)); console.log('written'); }
