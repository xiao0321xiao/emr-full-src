const fs = require('fs');
const j = JSON.parse(fs.readFileSync('client/src/data/consent-book-split.json', 'utf8'));
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\u00a0/g, ' ');
for (const k of Object.keys(j)) {
  const p = plain(j[k]);
  const hit = ['医护人员签名', '为了您能尽快', '选择权和决定权', '接受自愿住院治疗'].map(t => t + '=' + (p.indexOf(t) >= 0));
  console.log(k, hit.join(' '));
}
console.log('--- search all client data files');
