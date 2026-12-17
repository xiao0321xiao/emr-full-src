/* 1003 住院病人知情同意书：
   1) 去掉末尾 CDEIND/CDEINDT 注释（会被内核当成空行，导致多出一页空白）
   2) 首行缩进改用段首两格全角空格（1.–5. 与末段），效果与之前缩进标记一致 */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1003']);
h = h.replace(/<!--CDEIND[\s\S]*?-->/g, '');
const pad = '\u3000\u3000';
let n = 0;
for (let i = 1; i <= 5; i++) {
  const re = new RegExp('(>|\\n)' + i + '\\.(?:\\u3000| )', 'g');
  h = h.replace(re, (m, p1) => { n++; return p1 + pad + m.slice(p1.length); });
}
const anchor = '以上内容，作为监护人已了解清楚';
const idx = h.indexOf(anchor);
if (idx >= 0 && h.slice(idx - 2, idx) !== pad) { h = h.slice(0, idx) + pad + h.slice(idx); n++; }
j['1003'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('1003 padded=' + n + ' 剩余注释=' + /<!--CDEIND/.test(h) + ' len=' + h.length);
