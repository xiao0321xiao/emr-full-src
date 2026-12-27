/* 谈话记录信息行：改用与前一张“湘雅二院同款”表头一致的宽列位
   第 1 列容纳长住院号（MZ202612119143 等）后仍留空隙，不再把“病区：”挤到值后面。
   已存快照按模板占位重置，重新打开时由 fillPatientInSnapshot 自动回填患者信息。 */
const fs = require('fs');
const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const NAME_ROW = '姓名：　　　　　　　　　　　性别：　　　　　　　年龄：\n';
const NO_ROW = '住院号：　　　　　　　　　　病区：　　　　　　　床号：\n';
const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let n = 0;
for (const doc of list) {
  if (!doc || !doc.richHtml) continue;
  if (!/入院医患谈话记录/.test(String(doc.docName || '') + String(doc.docId || ''))) continue;
  const m = String(doc.richHtml).match(/<!--CDEJSON:([A-Za-z0-9+/=]+)-->/);
  if (!m) continue;
  const snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  let changed = false;
  for (const el of snap.main || []) {
    const v = String(el.value || '');
    if (/^\s*姓名/.test(v) && v.includes('性别')) { el.value = NAME_ROW; el.rowFlex = 'left'; changed = true; }
    else if (/^\s*住院号/.test(v) && v.includes('病区')) { el.value = NO_ROW; el.rowFlex = 'left'; changed = true; }
  }
  if (!changed) continue;
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = String(doc.richHtml).replace(/<!--CDEJSON:[A-Za-z0-9+/=]+-->/, '<!--CDEJSON:' + b64 + '-->');
  doc.updatedAt = new Date().toISOString();
  n++;
  console.log('widen', doc.id, doc.patientName);
}
if (n) { fs.writeFileSync(FILE, JSON.stringify(list, null, 2)); console.log('written', n); } else console.log('nothing');
