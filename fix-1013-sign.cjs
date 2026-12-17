/* 1013 拒绝检查/治疗告知书：
   1) 删掉文档末尾的空段落，消除第二页空白页
   2) 签名区按用户截图重排：患者签名 / 或患者的监护人…签名 + 与患者的关系 / 右侧医师签名 / 签字时间 */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1013']);
const S = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 16px;';
const GAP1 = '\u3000\u3000\u3000\u3000\u3000';          // 左列标签后到“与患者的关系”
const GAP2 = '\u3000'.repeat(26);                        // 左边界到右列

const tail = [
  `<div style="text-align: justify;"><span style="${S}">患者签名：</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">或患者的监护人/委托代理人/近亲属签名：${GAP1}与患者的关系：本人</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">${GAP2}医师签名：</span></div>`,
  `<div style="text-align: justify;"><span style="${S}">${GAP2}签字时间：\u3000\u3000\u3000年\u3000\u3000\u3000月\u3000\u3000\u3000日\u3000\u3000\u3000时\u3000\u3000\u3000分</span></div>`,
].join('');

const i = h.indexOf('患者签名');
if (i < 0) throw new Error('找不到签名区');
h = h.slice(0, i) + tail;
j['1013'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('1013 tail 重建，len=' + h.length + '，末尾空段落=' + /<p><br><\/p>\s*$/.test(h));
