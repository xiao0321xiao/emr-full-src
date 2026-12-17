const fs = require('fs');
const j = JSON.parse(fs.readFileSync('D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json', 'utf8'));
for (const k of Object.keys(j)) {
  const h = String(j[k]);
  const t = h.replace(/<[^>]+>/g, '').slice(0, 60).replace(/\s+/g, ' ');
  const hit = /自愿住院治疗|治疗知情同意书/.test(h);
  console.log(k + ' | ' + (hit ? 'HIT ' : '') + 'len=' + h.length + ' | ' + t);
}
const recs = JSON.parse(fs.readFileSync('D:/EMR/data/local-api/emr_docs.json', 'utf8'));
console.log('--- records');
for (const r of recs.filter((x) => x.patientName === '黄昕柔')) {
  const h = String(r.richHtml || '');
  console.log(r.docId + ' | ' + r.docName + ' | ' + h.length + ' | ' + h.replace(/<[^>]+>/g, '').slice(0, 40).replace(/\s+/g, ' '));
}
