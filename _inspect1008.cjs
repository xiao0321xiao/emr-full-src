const fs = require('fs');
const j = JSON.parse(fs.readFileSync('client/src/data/consent-book-split.json', 'utf8'));
const h = j['1008'];
const plain = h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\u00a0/g, ' ');
plain.split('\n').forEach((l, i) => console.log(i + '|' + JSON.stringify(l.slice(0, 90))));
console.log('--- sig ctx');
const i = plain.indexOf('医护人员签名');
console.log(JSON.stringify(h.slice(Math.max(0, h.indexOf('医护人员签名') - 120), h.indexOf('医护人员签名') + 220)));
