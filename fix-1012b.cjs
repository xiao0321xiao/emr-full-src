/* 1012 外出检查途中风险知情同意书：
   1) “由于病情需要…”整段首行缩进（锚点 CDEINDT）
   2) 该段与“患者（法定代理人）签字：…”之间加一个换行符 */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1012']);
const S15 = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 15px;';

/* 去掉旧锚点 */
h = h.replace(/<!--CDEINDT:[\s\S]*?-->/g, '');
/* 段后加一个换行（div 已换行，再加一个空行） */
const key = '签字为证。</span></div>';
if (h.includes(key + `<span style="${S15}">\n</span>`)) {
  console.log('空行已存在');
} else {
  h = h.replace(key, key + `<span style="${S15}">\n</span>`);
  console.log('已插入一个换行符');
}
/* 首行缩进锚点 */
h += `<!--CDEINDT:${JSON.stringify([{ t: '由于病情需要，患者目前需要家属带患者外出病房', p: 30 }])}-->`;
j['1012'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('len=' + h.length);
