/* 1008：医护人员签名后的下划线固定为 22 个横线；表格最底部删掉一个换行符。 */
const fs = require('fs');
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const rec = recs
  .filter((x) => String(x.docId) === '1008' && x.patientName === '黄昕柔')
  .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
  .pop();
if (!rec) throw new Error('找不到 1008 记录');
let h = String(rec.richHtml);
const UL = '______________________';

/* 1) 医护人员签名后的名字/下划线统一成 22 横线（模板里的“乐可”交给 sync 清理前先在这里替换） */
const before = h;
h = h.replace(/医护人员签名(?:乐可)?(?:　　|\s)*(?=\n签名日期)/, '医护人员签名' + UL);
/* 若已被 sync 写成别的下划线长度，也一并归一 */
h = h.replace(/医护人员签名_{3,}/, '医护人员签名' + UL);
if (h !== before) console.log('签名下划线已改为 22 横线');

/* 2) 表格最后一行末尾连续换行删掉一个 */
const m = h.match(/日\n{3,}<\/span><\/div><\/td><\/tr><\/tbody><\/table>/);
if (m) {
  const run = m[0].match(/\n{3,}/)[0];
  h = h.replace(m[0], '日' + run.slice(1) + '</span></div></td></tr></tbody></table>');
  console.log('底部换行 ' + run.length + ' -> ' + (run.length - 1));
} else {
  console.log('未匹配到底部换行结构');
}

rec.richHtml = h;
fs.writeFileSync(RECORDS, JSON.stringify(recs, null, 2), 'utf8');
console.log('len=' + h.length);
