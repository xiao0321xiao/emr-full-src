/* 给 1003 住院病人知情同意书补回被删掉的第 4 项（不加粗，首行缩进由原行号标记带上） */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const ITEM4 =
  '\u30004. 按照奶龙国精神卫生法规定，自愿住院期间，患者如有突发的消极自杀等行为或危险时，出于安全考虑，' +
  '需要转我科封闭式病房非自愿治疗，监护人应配合做好和办理患者的转科手续，并承担转科过程中的监护责任。' +
  '如不同意转封闭式病区，应由监护人签署相关告知书并承担监护责任。如出现冲动伤人或其他危险行为时，' +
  '必须转至我科封闭式病房非自愿治疗，监护人不得拒绝。';

const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1003' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1003 记录');

let html = String(rec.richHtml).replace(/\s*<!--CDEINDT:[\s\S]*?-->/g, '');
if (!html.includes('4. 按照')) {
  const anchorText =
    '<span style="font-family: SimSun; color: rgb(31, 34, 41); font-weight: 600; font-size: 16px;">5. 患者、监护人和探视者';
  const idx = html.indexOf(anchorText);
  if (idx < 0) throw new Error('找不到第 5 项的位置');
  const para =
    '<div style="text-align: justify;"><span style="font-family: SimSun; text-align: justify; color: rgb(31, 34, 41); font-size: 16px;">' +
    ITEM4 +
    '</span></div>';
  html = html.slice(0, idx) + para + html.slice(idx);
}
rec.richHtml = html;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
console.log(JSON.stringify({ len: html.length, marker: (html.match(/<!--CDEIND:[^>]*-->/) || ['none'])[0], has4: html.includes('4. 按照') }));
