/* 1010 医师陈述单元格按用户图2重排：
   医师陈述：（粗体）单独一行；正文另起一行并首行缩进；医师签名/签名日期另起一段并同样缩进 */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1010' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1010 记录');
let h = String(rec.richHtml);

const S12 = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 12px;';
const S14 = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 14px;';
const S16 = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 16px;';
const P = '\u3000\u3000';

const start = h.indexOf('医师陈述：');
const end = h.indexOf('</td></tr></tbody></table>', start);
if (start < 0 || end < 0) throw new Error('定位失败');

const head = h.slice(0, start - '<span style="'.length - ('color: rgb(31, 34, 41); font-weight: 600; font-size: 14px;">').length);
/* 用上面两处定位不稳，直接按最后一个 “医师陈述：” 前的 span 开头重写 */
const segStart = h.lastIndexOf('<span style="', start);
const segEnd = end;
const body =
  `<span style="${S14}; font-weight: 600;">医师陈述：</span>` +
  `<span style="${S14};">\n${P}我已经将患者目前的病情与诊断，拟采取的治疗方案的目的、可能产生的后果、费用情况以及可供选择的替代方案向患者详细告知。\n\n${P}医师签名</span>` +
  `<span style="${S12};">____________________ </span>` +
  `<span style="${S16};">签名日期</span>` +
  `<span style="${S12};">__________</span>` +
  `<span style="${S16};">年</span>` +
  `<span style="${S12};">_____</span>` +
  `<span style="${S16};">月</span>` +
  `<span style="${S12};">_____</span>` +
  `<span style="${S16};">日</span>`;

h = h.slice(0, segStart) + body + h.slice(segEnd);
rec.richHtml = h;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
console.log('1010 医师陈述已重排 len=' + h.length);
