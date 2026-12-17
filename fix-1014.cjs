/* 1014 国际医疗部个体与团体心理咨询治疗知情同意书：正文各段首行缩进（全角空格两格） */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
let h = String(j['1014']);
const pad = '\u3000\u3000';
const targets = [
  '心理咨询与治疗是使用心理学的技术和方法',
  '当您决定选择心理咨询与治疗之前',
  '我们的专业团队首先会对您进行心理健康评估',
  '1. 国际医疗部个体或团体心理咨询/治疗',
  '2. 心理咨询与治疗会针对不同的来访者',
  '3. 为了方便后续的跟踪咨询与治疗服务',
  '4. 对于符合精神心理疾病诊断的来访者，需要配合药物治疗',
  '5. 对于符合精神心理疾病诊断的来访者，来访者或家属',
  '鉴于以上情况经心理咨询师或心理治疗师',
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
j['1014'] = h;
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('1014 padded=' + n + ' len=' + h.length);
