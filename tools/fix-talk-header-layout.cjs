/* 一次性修复：入院医患谈话记录（docId 1100）的表格头条版式
   1) 去掉重复的分隔线图片（原先快照里放了两张 680x2 的线，界面出现两条横线）
   2) 标题行是居中行，内核会把紧随其后的信息行并进同一行而一起居中；
      这里在标题后插一个极矮的靠左空行，把行切断，姓名/住院号行才真正贴左边
   3) 签名区右侧日期行再右移一个全角空格
   跑法：node tools/fix-talk-header-layout.cjs */
const fs = require('fs');
const path = require('path');

const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const TALK_DATE = '　　　　年　　月　　日　　时　　分　　　　　　　　　　　　年　　月　　日　　时　　分\n';

const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const backup = FILE + '.bak-talk-header-' + Date.now();
fs.copyFileSync(FILE, backup);

let fixed = 0;
for (const doc of list) {
  if (!doc || !doc.richHtml) continue;
  const m = String(doc.richHtml).match(/<!--CDEJSON:([A-Za-z0-9+/=]+)-->/);
  if (!m) continue;
  if (!/入院医患谈话记录/.test(String(doc.docName || '') + String(doc.docId || ''))) continue;
  let snap;
  try {
    snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));
  } catch (e) {
    console.log('skip decode', doc.id);
    continue;
  }
  const main = Array.isArray(snap.main) ? snap.main : [];
  const titleIdx = main.findIndex((e) => typeof e.value === 'string' && e.value.includes('入院医患谈话记录'));
  if (titleIdx < 0) continue;
  const headerImg = main.slice(0, titleIdx).find((e) => e.type === 'image');
  const rest = main.slice(titleIdx + 1);
  const ruleEl = rest.find((e) => e.type === 'image' && (Number(e.width) >= 600 || Number(e.height) <= 3));
  const nameRow = rest.find((e) => typeof e.value === 'string' && e.value.trim().startsWith('姓名'));
  const inNoRow = rest.find((e) => typeof e.value === 'string' && e.value.trim().startsWith('住院号'));
  if (!headerImg || !ruleEl || !nameRow) {
    console.log('skip layout', doc.id);
    continue;
  }
  /* 保留“分隔线之后”的全部正文元素（医师书写内容），前面按新表头重建 */
  const lastRulePos = (() => {
    let pos = -1;
    rest.forEach((e, i) => {
      if (e.type === 'image' && (Number(e.width) >= 600 || Number(e.height) <= 3)) pos = i;
    });
    return pos;
  })();
  const body = rest.slice(lastRulePos + 1);

  const clean = (el) => {
    const o = Object.assign({}, el);
    delete o.style;
    return o;
  };
  const header = clean(headerImg);
  header.rowFlex = 'center';
  const title = clean(main[titleIdx]);
  title.rowFlex = 'center';
  const sep = { value: '\n', size: 8, rowFlex: 'left', color: 'rgb(0, 0, 0)', italic: false };
  const name = clean(nameRow);
  name.rowFlex = 'left';
  const inNo = clean(inNoRow || {});
  inNo.rowFlex = 'left';
  const rule = clean(ruleEl);
  rule.rowFlex = 'center';
  rule.width = 680;
  rule.height = 2;

  const newBody = body.map((el) => {
    if (typeof el.value === 'string' && el.value.includes('年　　月') && el.value.includes('时　　分')) {
      return Object.assign(clean(el), { value: TALK_DATE });
    }
    return clean(el);
  });

  snap.main = [header, title, sep, name, inNo, rule, ...newBody];
  const b64 = Buffer.from(encodeURIComponent(JSON.stringify(snap)), 'utf8').toString('base64');
  doc.richHtml = String(doc.richHtml).replace(/<!--CDEJSON:[A-Za-z0-9+/=]+-->/, '<!--CDEJSON:' + b64 + '-->');
  doc.updatedAt = new Date().toISOString();
  fixed += 1;
  console.log('fixed', doc.id, doc.patientName, 'els', snap.main.length);
}

if (fixed) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
  console.log('written', FILE, 'backup', backup);
} else {
  console.log('nothing to fix');
}
