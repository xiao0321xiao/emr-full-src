/* 1012 外出检查途中风险知情同意书：医生签字后补与“谈话地点/谈话时间”等长的下划线（16 个） */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1012']);
const ul = (h.match(/谈话地点：(_+)/) || [])[1] || '________________';
const expect = '医生签字：' + ul;
if (h.includes(expect)) {
  console.log('已是等长下划线，无需改');
} else {
  h = h.replace(/医生签字：[^<]*/, expect + '\n');
  j['1012'] = h;
  fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
  console.log('医生签字下划线 = ' + ul.length + ' 个');
}
