/* 把“黄昕柔”名下已保存的文书版本提升为该文书的模板版式：
   1) 取记录 richHtml（含用户改过的加粗/换行/缩进标记）
   2) 把患者姓名、医师姓名还原成空白/下划线，保持列宽
   3) 覆盖 client/src/data/consent-book-split.json 里对应 id 的模板
*/
const fs = require('fs');

const SPLIT = 'client/src/data/consent-book-split.json';
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const TARGETS = ['1003', '1004', '1005', '1006', '1007', '1008', '1010'];

const split = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));

const blank = (n) => '\u3000'.repeat(n);
const stats = [];

for (const id of TARGETS) {
  const rec = recs.filter((r) => String(r.docId) === id && r.patientName === '黄昕柔').sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))).pop();
  if (!rec || !rec.richHtml) { stats.push({ id, skipped: 'no record' }); continue; }
  let html = rec.richHtml;

  const before = html.length;
  /* 患者姓名在签名行：还原成等宽空白（3 个全角空格 = 3 个汉字宽） */
  html = html.replace(/患者姓名([：:])\s*黄昕柔/g, (_m, sep) => '患者姓名' + sep + blank(3));
  /* 正文里的“我是黄昕柔的____（关系）”还原成下划线占位 */
  html = html.replace(/我是黄昕柔的/g, '我是___________的');
  /* 其余零散出现处等宽空白 */
  html = html.replace(/黄昕柔/g, blank(3));
  /* 医师签名兜底：签名标签后面残留的“乐可”还原成下划线 */
  html = html.replace(/((?:医师签名|医师签字|医生签字|医生签名|经院医师|经管医师|医务人员签名|医护人员签名|科主任签字)(?:\s*[:：]?\s*))(?:<span[^>]*>)?乐可(?:<\/span>)?/g, (_m, g1) => g1 + '__________');
  html = html.replace(/乐可/g, blank(2));

  split[id] = html;
  stats.push({
    id,
    docName: rec.docName,
    lenBefore: before,
    lenAfter: html.length,
    hasMarker: /<!--CDEIND:/.test(html),
    marker: (html.match(/<!--CDEIND:([\s\S]*?)-->/) || [, ''])[1],
    boldSpans: (html.match(/font-weight:\s*600/g) || []).length,
    newlines: (html.match(/\n/g) || []).length,
  });
}

fs.writeFileSync(SPLIT, JSON.stringify(split, null, 2), 'utf8');
console.log(JSON.stringify(stats, null, 1));

