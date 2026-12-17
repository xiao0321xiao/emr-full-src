/* 1016 关于保护性治疗措施知情同意书：正文各段首行缩进；末段与签名区之间加一个回车（真实换行） */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1016']);
const pad = '\u3000\u3000';
const targets = [
  '当病人出现下列情形之一时',
  '1. 伤害或可能伤害自身的行为',
  '2. 危害或可能危害他人的行为',
  '3. 拒绝检查和治疗',
  '医院将根据病情对患者采取必要的保护性治疗措施',
  '上述保护性治疗措施有助于控制精神症状',
  '1. 扭伤；2. 擦伤；3. 摔伤；4. 骨折',
  '一旦发生上述风险，医务人员会照章积极处理',
];
let n = 0;
for (const t of targets) {
  let from = 0;
  while (true) {
    const idx = h.indexOf(t, from);
    if (idx < 0) break;
    if (h.slice(Math.max(0, idx - 2), idx) === pad) { from = idx + t.length; continue; }
    h = h.slice(0, idx) + pad + h.slice(idx);
    n++;
    from = idx + pad.length + t.length;
  }
}

/* 末段与签名区之间加一个回车 */
const anchor = '请监护人理解并签字同意。</span><span style="font-family: SimSun; text-align: justify; color: rgb(31, 34, 41); font-size: 16px;">\n</span>';
if (!h.includes(anchor)) {
  console.log('锚点未匹配，跳过加行');
} else {
  h = h.replace(anchor, anchor.replace('">\n</span>', '">\n\n</span>'));
  console.log('已在末段与签名区之间加一个换行');
}
j['1016'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('1016 padded=' + n + ' len=' + h.length);
