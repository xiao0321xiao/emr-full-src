/* 1008 自愿住院同意书：正文段落加首行缩进（末尾签名区不加），
   “为了您能尽快熟悉…”前面补换行让它另起一页，医护人员签名下划线加长。 */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1008' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1008 记录');
let h = String(rec.richHtml);
const plain = h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');

/* 1) “为了您能尽快熟悉…”前面补一个换行（并保持原有的空行） */
const target = '为了您能尽快熟悉我院病区环境';
const pos = plain.indexOf(target);
if (pos < 0) throw new Error('找不到“为了您能尽快熟悉…”');
const before = plain.slice(0, pos);
const newlinesBefore = (before.match(/\n/g) || []).length;
const after = plain.slice(pos);
const newlinesAfter = (after.match(/\n/g) || []).length;
const htmlNl = (h.match(/\n/g) || []).length;
console.log('plain nl before=' + newlinesBefore + ' after=' + newlinesAfter + ' html nl=' + htmlNl);

/* 在 HTML 里定位该句，往前跳过已有的 \n，再插一个 \n */
const hIdx = h.indexOf(target, Math.max(0, h.indexOf('为了您') - 40));
let insertAt = hIdx;
while (insertAt > 0 && h[insertAt - 1] === '\n') insertAt--;
h = h.slice(0, insertAt) + '\n' + h.slice(insertAt);

/* 2) 医护人员签名下划线加长到 22 个 */
h = h.replace(/医护人员签名_{4,}(\s|&nbsp;|\u3000)*/g, (m, tail) => '医护人员签名' + '_'.repeat(22) + (tail || ''));

/* 3) 记下要缩进的段落锚点 */
const anchors = [
  '您好！感谢您对我们的信任和支持',
  '您对医师提出的诊断及治疗方案享有选择权',
  '您或者监护人可以查阅、复制病历资料',
  '您在住院期间享有通讯和会见探访者',
  '如果您在住院期间发生或者将要发生伤害自身',
  '您在住院期间可以随时提出申请出院',
  '经医生检查评估，诊断为精神障碍',
  '我已知晓并理解入院知情同意书全部内容',
  '我已经将患者目前的病情与诊断',
];
h = h.replace(/\s*<!--CDEINDT:[\s\S]*?-->/g, '');
rec.richHtml = h;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
fs.writeFileSync('D:/EMR/奶龙国第一人民医院-心理测评助手/_1008-anchors.json', JSON.stringify(anchors, null, 1), 'utf8');
console.log('ok len=' + h.length);
