/* 最小修补：入院医患谈话记录已存快照
   ① 标题行是居中行，紧随其后的空行/信息行会被内核并入同一行而跟着居中；
      把标题后那一个空行元素标成 rowFlex='left'（并压到 8 号），行才会被切断，
      姓名/住院号行才真正贴左边距，且原有空格宽度不变。
   ② 保证只有一张分隔线图片。 */
const fs = require('fs');
const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let n = 0;
for (const doc of list) {
  if (!doc || !doc.richHtml) continue;
  if (!/入院医患谈话记录/.test(String(doc.docName || '') + String(doc.docId || ''))) continue;
  const m = String(doc.richHtml).match(/<!--CDEJSON:([A-Za-z0-9+/=]+)-->/);
  if (!m) continue;
  let snap;
  try {
    snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  } catch (e) { continue; }
  const main = snap.main || [];
  const titleIdx = main.findIndex((e) => typeof e.value === 'string' && e.value.includes('入院医患谈话记录'));
  if (titleIdx < 0) continue;
  const sep = main[titleIdx + 1];
  if (sep && typeof sep.value === 'string' && sep.value.replace(/[\r\n]/g, '') === '') {
    sep.rowFlex = 'left';
    sep.size = 8;
    sep.color = sep.color || 'rgb(0, 0, 0)';
    sep.italic = false;
  }
  for (const el of main) {
    const v = String(el.value || '');
    if (/^\s*姓名/.test(v) || /^\s*住院号/.test(v)) el.rowFlex = 'left';
    if (el.type === 'image' && Number(el.height) <= 3) el.rowFlex = 'center';
  }
  /* 分隔线去重：只留第一张 */
  let seenRule = false;
  snap.main = main.filter((el) => {
    if (el.type === 'image' && (Number(el.width) >= 600 || Number(el.height) <= 3)) {
      if (seenRule) return false;
      seenRule = true;
    }
    return true;
  });
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = String(doc.richHtml).replace(/<!--CDEJSON:[A-Za-z0-9+/=]+-->/, '<!--CDEJSON:' + b64 + '-->');
  doc.updatedAt = new Date().toISOString();
  n++;
  console.log('patched', doc.id, doc.patientName, 'els', snap.main.length);
}
if (n) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
  console.log('written');
} else console.log('nothing');
