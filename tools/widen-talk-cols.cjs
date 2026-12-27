const fs = require('fs');
const f = 'D:\\EMR\\奶龙国第一人民医院-心理测评助手\\client\\src\\data\\doc-templates.ts';
const lines = fs.readFileSync(f, 'utf8').split('\n');
const FW = '\u3000';
const row1 = `        { value: '姓名：${FW.repeat(10)}性别：${FW.repeat(7)}年龄：\\n', style: { size: 16, rowFlex: 'left' } },`;
const row2 = `        { value: '住院号：${FW.repeat(9)}病区：${FW.repeat(7)}床号：\\n', style: { size: 16, rowFlex: 'left' } },`;
let n = 0;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (l.includes("{ value: '姓名：") && l.includes('年龄：')) { lines[i] = row1; n++; }
  else if (l.includes("{ value: '住院号：") && l.includes('床号：')) { lines[i] = row2; n++; }
}
fs.writeFileSync(f, lines.join('\n'));
console.log('patched', n);
for (const l of lines) if (l.includes("{ value: '姓名：") || l.includes("{ value: '住院号：")) console.log(JSON.stringify(l.trim()));
