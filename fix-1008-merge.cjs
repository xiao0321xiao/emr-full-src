const fs = require('fs');
const P = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
let h = String(j['1008']);
const before = h;
/* 只压缩签名行与陈述行的高度，让“医护人员陈述”这一行回到第 2 页，不再另起一页 */
h = h.replace('<tr style="height: 251px;">', '<tr style="height: 235px;">');
h = h.replace('<tr style="height: 247px;">', '<tr style="height: 210px;">');
h = h.replace('<tr style="height: 351px;">', '<tr style="height: 330px;">');
if (h !== before) { j['1008'] = h; fs.writeFileSync(P, JSON.stringify(j, null, 2), 'utf8'); console.log('1008 行高已调整'); }
else console.log('未匹配到行高，未改动');
