const fs = require('fs');
const f = 'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\doc-templates.ts';
const FW = '\u3000';
const lines = fs.readFileSync(f, 'utf8').split('\n');
/* 三列等宽 28 units（16px 字号下 1 unit = 8px → 每列 224px），铺满整行；
   行首缩进 2 个全角，与正文段落首字对齐 */
const row1 = `        { value: '姓名：${FW.repeat(11)}性别：${FW.repeat(11)}年龄：\\n', style: { size: 16, rowFlex: 'left' } },`;
const row2 = `        { value: '住院号：${FW.repeat(10)}病区：${FW.repeat(11)}床号：\\n', style: { size: 16, rowFlex: 'left' } },`;
let n = 0;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (l.includes("{ value: '") && l.includes('年龄：') && /姓名：/.test(l) && l.includes('rowFlex')) { lines[i] = row1; n++; }
  else if (l.includes("{ value: '") && l.includes('床号：') && /住院号：/.test(l) && l.includes('rowFlex')) { lines[i] = row2; n++; }
}
fs.writeFileSync(f, lines.join('\n'));
console.log('patched', n);

