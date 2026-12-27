/**
 * 修正已保存的《入院医患谈话记录》(docId 1100) 快照：
 *  1) 表头院徽横幅、分隔线图片一律 rowFlex=center（原先没有 rowFlex，被内核按左对齐渲染，看起来"表头没居中"）
 *  2) 姓名/性别/年龄、住院号/病区/床号两行强制 rowFlex=left（原先居中，应靠左对齐）
 * 用法： node tools/patch-talk-doc-header.cjs [数据文件路径]
 */
const fs = require('fs');
const path = require('path');

const file = process.argv[2] || 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const raw = fs.readFileSync(file, 'utf8');
const list = JSON.parse(raw);
let changed = 0;

for (const doc of list) {
  if (String(doc.docId) !== '1100' || typeof doc.richHtml !== 'string') continue;
  const html = doc.richHtml;
  const m = html.match(/<!--CDEJSON:([\s\S]*?)-->/);
  if (!m) continue;
  let snap;
  try {
    snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  } catch (e) {
    console.log('skip (decode fail)', doc.id);
    continue;
  }
  let touched = false;
  for (const el of snap.main || []) {
    if (!el || typeof el !== 'object') continue;
    if (el.type === 'image') {
      if (el.rowFlex !== 'center') { el.rowFlex = 'center'; touched = true; }
      if (el.width >= 500 && el.height <= 80 && el.width < 600) {
        el.width = 600; el.height = 74; touched = true;
      }
      continue;
    }
    const v = String(el.value || '');
    if (/姓名：/.test(v) || /住院号：/.test(v)) {
      if (el.rowFlex !== 'left') { el.rowFlex = 'left'; touched = true; }
    }
  }
  if (!touched) continue;
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = html.replace(/<!--CDEJSON:[\s\S]*?-->/, `<!--CDEJSON:${b64}-->`);
  changed++;
  console.log('patched', doc.id, doc.patientName);
}

if (changed) {
  fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf8');
  console.log('saved', changed, 'doc(s) ->', path.basename(file));
} else {
  console.log('nothing to patch');
}
