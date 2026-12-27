/**
 * 重建《入院医患谈话记录》(docId 1100) 的存盘内容：
 *  - CDEJSON 快照与 HTML 两份都按同一版式重写，保证“哪条渲染路径都不会跑偏”
 *  - 表头院徽横幅、分隔横线一律居中，且只保留一条横线
 *  - 姓名/性别/年龄、住院号/病区/床号 显式 text-align:left、rowFlex:left
 *  - 签名区右侧日期整体再右移一个全角空格
 * 用法： node tools/rebuild-talk-doc.cjs
 */
const fs = require('fs');

const FILE = 'D:\\Nailongguo First People\'s Hospital System\\data\\local-api\\emr_docs.json';
const TARGET = '22f5f501-4493-48ab-978d-8ff5ba0d39e1';
const CW = 682; // 正文可用宽度（794 - 左右各 56）

const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const doc = list.find((x) => x.id === TARGET);
if (!doc) throw new Error('记录不存在');
const m = doc.richHtml.match(/<!--CDEJSON:([\s\S]*?)-->/);
const snap = JSON.parse(decodeURIComponent(Buffer.from(m[1], 'base64').toString('utf8')));

/* ---------- 1. 修 CDEJSON ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const seenImageValue = new Set();
const main = [];
for (const el of snap.main) {
  if (el.type === 'image') {
    // 同一张图只留一份（去重：之前出现过重复分隔线）
    if (seenImageValue.has(el.value)) continue;
    seenImageValue.add(el.value);
    main.push({ ...el, rowFlex: 'center', indentLeft: 0 });
    continue;
  }
  let v = String(el.value ?? '');
  if (/年　　月　　日　　时　　分/.test(v)) {
    // 签名区最后一行日期：右半边那组日期整体再右移一个全角空格
    v = v.replace(/(年　　月　　日　　时　　分)([　 ]*)年(　　月　　日　　时　　分)/, (all, a, gap, b) => a + gap + '　' + '年' + b);
  }
  main.push({ ...el, value: v });
}

/* ---------- 2. 按快照重建 HTML ---------- */
const parts = [];
for (const el of main) {
  if (el.type === 'image') {
    parts.push(
      `<p style="margin:0;padding:0;text-align:center;line-height:1;"><img src="${el.value}" width="${el.width}" height="${el.height}" style="display:inline-block;width:${el.width}px;height:${el.height}px;" /></p>`,
    );
    continue;
  }
  const size = el.size ? `${el.size}px` : '16px';
  const bold = el.bold ? 'font-weight:600;' : '';
  const align = el.rowFlex === 'center' ? 'center' : 'left';
  const lines = String(el.value).split('\n');
  lines.forEach((line, i) => {
    const text = esc(line).replace(/ /g, '&nbsp;');
    // 段落内首尾整行空白：保留空行高度
    parts.push(
      `<p style="margin:0;padding:0;font-size:${size};line-height:1.9;text-align:${align};${bold}white-space:pre-wrap;">${text || '\u200b'}</p>`,
    );
    void i;
  });
}
const html = parts.join('');

const b64 = Buffer.from(encodeURIComponent(JSON.stringify({ ...snap, main })), 'utf8').toString('base64');
doc.richHtml = `<!--CDEJSON:${b64}-->${html}`;
doc.updatedAt = doc.updatedAt; // 保持原时间

fs.writeFileSync(FILE, JSON.stringify(list, null, 2), 'utf8');
console.log('rebuilt html length', html.length, 'elements', main.length, 'images', main.filter((e) => e.type === 'image').length);
