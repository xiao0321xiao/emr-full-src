/* 1008 正文在表格单元格里，内核的 indentFirstLine 对单元格内段落不生效，
   改用段首两格全角空格做首行缩进（只影响该段第一行）。 */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1008' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1008 记录');
let h = String(rec.richHtml);

const targets = [
  '您好！感谢您对我们的信任和支持',
  '您对医师提出的诊断及治疗方案享有选择权和决定权',
  '您或者监护人可以查阅、复制病历资料',
  '您在住院期间享有通讯和会见探访者等权利',
  '如果您在住院期间发生或者将要发生伤害自身',
  '您在住院期间可以随时提出申请出院',
  '经医生检查评估，诊断为精神障碍',
  '我已知晓并理解入院知情同意书全部内容',
  '我已经将患者目前的病情与诊断',
];
const pad = '\u3000\u3000';
let n = 0;
for (const t of targets) {
  const idx = h.indexOf(t);
  if (idx < 0) { console.log('MISS ' + t); continue; }
  if (h.slice(Math.max(0, idx - 2), idx).includes(pad)) continue;
  h = h.slice(0, idx) + pad + h.slice(idx);
  n++;
}
/* “本人（姓名）”那一段也要缩进 */
const i2 = h.indexOf('本人（姓名）');
if (i2 >= 0 && !h.slice(Math.max(0, i2 - 2), i2).includes(pad)) {
  h = h.slice(0, i2) + pad + h.slice(i2);
  n++;
}
rec.richHtml = h;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
console.log('padded ' + n + ' paragraphs, len=' + h.length);
