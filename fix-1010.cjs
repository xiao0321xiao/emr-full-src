/* 1010 自愿住院治疗知情同意书：
   1) 表格内正文各段首行缩进（单元格内 indentFirstLine 不生效，用段首两格全角空格）
   2) 删掉“医师陈述：”与“我已经将患者目前的病情与诊断…”之间的换行，二者并到同一行 */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1010' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1010 记录');
let h = String(rec.richHtml);
const pad = '\u3000\u3000';

const targets = [
  '根据您目前的病情，现提出如下治疗建议：',
  '1. 完善相关辅助检查',
  '2. 请上级医师查房指导诊治',
  '3. 予以药物治疗',
  '4. 心理治疗',
  '5. 物理治疗',
  '上述治疗方案的目的如下：',
  '上述治疗可能存在下列不良反应：',
  '其他可供选择的治疗方案还包括：',
  '上述治疗可能存在下列不良反应',
  '本人（姓名）',
];
let n = 0;
for (const t of targets) {
  let from = 0;
  while (true) {
    const idx = h.indexOf(t, from);
    if (idx < 0) break;
    const prev2 = h.slice(Math.max(0, idx - 2), idx);
    if (prev2 === pad) { from = idx + t.length; continue; }
    h = h.slice(0, idx) + pad + h.slice(idx);
    n++;
    from = idx + pad.length + t.length;
  }
}

/* 2) 医师陈述：与后一句之间只保留“无换行”的空 span */
const re = /(医师陈述：<\/span>)((?:<span[^>]*>\s*<\/span>)*)/;
if (re.test(h)) {
  const seg = h.match(re)[0];
  const hasNl = seg.includes('\n');
  h = h.replace(re, '$1');
  console.log('医师陈述换行清理: ' + (hasNl ? '已删除' : '本就无换行'));
} else {
  console.log('未匹配到医师陈述段');
}

rec.richHtml = h;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
console.log('padded=' + n + ' len=' + h.length);
