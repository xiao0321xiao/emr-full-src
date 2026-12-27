const fs = require('fs');
const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const FW = '\u3000';
const NAME_ROW = `姓名：${FW.repeat(11)}性别：${FW.repeat(11)}年龄：\n`;
const NO_ROW = `住院号：${FW.repeat(10)}病区：${FW.repeat(11)}床号：\n`;
const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let n = 0;
for (const doc of list) {
  if (!doc || !doc.richHtml) continue;
  if (!/入院医患谈话记录/.test(String(doc.docName || '') + String(doc.title || '') + String(doc.docId || ''))) continue;
  const m = String(doc.richHtml).match(/<!--CDEJSON:([A-Za-z0-9+/=]+)-->/);
  if (!m) continue;
  const snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  let changed = false;
  for (const el of snap.main || []) {
    const v = String(el.value || '');
    if (/姓名/.test(v) && v.includes('性别') && v.includes('年龄') && v !== NAME_ROW) { el.value = NAME_ROW; el.rowFlex = 'left'; changed = true; }
    else if (/住院号/.test(v) && v.includes('病区') && v.includes('床号') && v !== NO_ROW) { el.value = NO_ROW; el.rowFlex = 'left'; changed = true; }
  }
  if (!changed) continue;
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = String(doc.richHtml).replace(/<!--CDEJSON:[A-Za-z0-9+/=]+-->/, '<!--CDEJSON:' + b64 + '-->');
  doc.updatedAt = new Date().toISOString();
  n++;
  console.log('spread', doc.id);
}
if (n) { fs.writeFileSync(FILE, JSON.stringify(list, null, 2)); console.log('written', n); } else console.log('nothing');

