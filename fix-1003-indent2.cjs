const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1003']);
const F = '\u3000';

/* 1) 编号条目：行首统一为「两格全角 + N. + 一格全角」 */
h = h.replace(/(>|\n)(?:\u3000| )*(\d{1,2})\.(?:\u3000| )?/g, (m, p1, p2) => p1 + F + F + p2 + '.' + F);

/* 2) 两段导语补两格缩进 */
h = h.replace(/(>|\n)(?:<[^>]*>)*(尊敬的病友，)/, (m, p1, p2) => p1 + F + F + p2);
h = h.replace(/(>|\n)(?:<[^>]*>)*(奶龙国第一人民医院临床心理病区是精神科)/, (m, p1, p2) => p1 + F + F + p2);

/* 3) 「以上内容…」保持两格；「（请手写…）」「患者签字：」行去掉任何行首空格 */
h = h.replace(/(>|\n)(?:\u3000| )*(以上内容，作为监护人)/g, '$1' + F + F + '$2');
h = h.replace(/(>|\n)(?:\u3000| )*（请手写：/g, '$1（请手写：');
h = h.replace(/(>|\n)(?:\u3000| )*(患者签字：)/g, '$1$2');

j['1003'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');

const seg = h.split('\n');
seg.forEach((s, i) => {
  const m = s.match(/^(?:<[^>]*>)*([\s\u3000]*)/);
  console.log(i, 'spaces=' + m[1].length, '|', s.replace(/<[^>]*>/g, '').replace(/　/g, '_').slice(0, 24));
});
console.log('len', h.length);
