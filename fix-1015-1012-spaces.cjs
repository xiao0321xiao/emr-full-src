/* 1015 / 1012：签名区下划横线整体改为等长全角空格（1 个半角下划线 ≈ 0.5 个全角空格） */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
const SP = (n) => '\u3000'.repeat(Math.max(1, Math.round(n / 2)));
const rep = (s) => s.replace(/_{2,}/g, (m) => SP(m.length));

/* 1015：所有右对齐签名行 */
let h5 = String(j['1015']);
h5 = h5.replace(/<div style="text-align: right;">[\s\S]*?<\/div>/g, (blk) => rep(blk));
j['1015'] = h5;

/* 1012：签名区（从“患者（法定代理人）签字”开始到结尾） */
let h2 = String(j['1012']);
const i = h2.indexOf('患者（法定代理人）签字');
if (i < 0) throw new Error('1012 找不到签名区');
j['1012'] = h2.slice(0, i) + rep(h2.slice(i));

fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('1015 下划线剩余', (j['1015'].match(/_/g) || []).length, '| 1012 下划线剩余', (j['1012'].match(/_/g) || []).length);
