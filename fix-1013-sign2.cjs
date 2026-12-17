/* 1013 签名区二次微调：右列起始缩进收窄、“签字时间”内间距由 3 格改为 2 格，避免整行折到第 2 页 */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1013']);
const S = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 16px;';
const GAP1 = '\u3000\u3000\u3000\u3000\u3000';
const GAP2 = '\u3000'.repeat(22);
const G = '\u3000\u3000';
const tail = [
  `<div style="text-align: justify;"><span style="${S}">患者签名：</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">或患者的监护人/委托代理人/近亲属签名：${GAP1}与患者的关系：本人</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">${GAP2}医师签名：</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">${GAP2}签字时间：${G}年${G}月${G}日${G}时${G}分</span></div>`,
].join('');
const i = h.indexOf('患者签名');
h = h.slice(0, i) + tail;
j['1013'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('ok len=' + h.length);
