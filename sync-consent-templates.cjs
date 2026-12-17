/* 一键同步：把“黄昕柔”名下保存的各份置顶文书版本，提升为对应文书的标准模板版式。
   - 取最新一条记录的 richHtml（保留用户改过的加粗 / 换行 / 缩进标记）
   - 把患者姓名、医师姓名还原成等宽空白或下划线
   - 需要统一首行缩进的文书，按“文字锚点”追加 CDEINDT（换行改动也不会错位）
   用法：node sync-consent-templates.cjs            */
const fs = require('fs');

const SPLIT = 'client/src/data/consent-book-split.json';
const RECORDS = 'D:/EMR/data/local-api/emr_docs.json';
const PATIENT = '黄昕柔';
/* 有些文书是整册扫描页/门诊证明，不走这条同步；1013 记录里内嵌图片，单独处理 */
const SKIP = new Set(['8']);
/* 信息栏被记录带成实名数据、要用原模板空白栏位还原的文书 */
const HEADER_RESTORE = new Set(['1013']);
/* 只认锚点缩进（丢掉旧的行号标记）的文书 */
const ANCHORS_ONLY = new Set(['1004']);

/* 需要“额外统一首行缩进”的文书：按句子锚点补，比行号稳 */
const ANCHORS = {
  '1003': ['以上内容，作为监护人'],
  '1004': [
    '病人入院后，所有病人一律留一位',
    '1.　根据《奶龙国民法通则》',
    '2.　陪护人不得擅自离开',
    '3.　陪护人尊重爱护和管理好',
    '4.　陪护人应保管好自身',
    '5.　陪护人应看管好所陪护的患者',
    '6.　常规治疗护理时间为',
    '7.　为保证您及其他病友',
    '8.　住院期间医院不提供',
    '9.　您入院时，责任护士',
    '10.　陪护人应持陪护证',
    '11. 您享有的知情权',
    '（1）　禁带危险品',
    '（2）　请勿擅自翻阅病历',
    '（3）　陪同家属应将病人既往病史',
    '（4）　请陪护注意文明礼貌',
    '（5）　住院期间，患者和陪护均不能外宿',
    '（6）　请勿在患者床上睡觉',
    '（1）　您可向病区医务人员',
    '（2）　如果需要查询医疗费用',
    '（3）　对病区医疗、护理工作',
    '以上内容，作为承担看护职责的监护人',
  ],
};

const split = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
const prev = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
const recs = JSON.parse(fs.readFileSync(RECORDS, 'utf8'));
const blank = (n) => '\u3000'.repeat(n);
const RULE_IMG = '<img src="http://127.0.0.1:5080/doc-rule.png"';
const out = [];

/* 记录里会带上当时的患者数据与日期；模板必须留空，由系统按患者数据现填 */
const INFO_LABELS = ['床号', '姓名', '性别', '年龄', '住院号', '病区', '病历号', '病例号', '病案号'];
const blankInfoValues = (html) => {
  let out = html;
  for (const label of INFO_LABELS) {
    const re = new RegExp(
      '(?<!患者)(?<!提供者)(?<!监护人)(?<!陪护人)(?<!家属)(?<!医师)(?<!医生)(?<!医务人员的)' + label + '(\uFF1A|:)([^\u3000\\s<_]{1,25})',
      'g'
    );
    out = out.replace(re, (_m, sep, val) => label + sep + ' '.repeat([...val].length));
  }
  return out;
};
const blankDates = (html) => html
  /* 正文“患者____，  岁，于______入住” */
  .replace(/患者[\s\u3000]*[^\s，<]{0,6}[\s\u3000]*，\s*\d{1,3}\s*岁/g, '患者___________，   岁')
  .replace(/于?\s*\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日\s*入住/g, '于___________入住')
  .replace(/于于/g, '于')
  .replace(/目前诊断考虑[：:][^。<]{1,40}。/g, '目前诊断考虑：____________。')
  /* 签名栏日期 */
  .replace(/\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日/g, '     年    月    日')
  .replace(/(\d{1,2})\s*时\s*(\d{1,2})\s*分/g, '   时   分')
  .replace(/\d{4}-\d{1,2}-\d{1,2}/g, '________');


/* 记录里的患者信息栏是本人真实数据，模板里要还原成空白栏位，导入时再由系统填 */
const restoreHeader = (html, orig) => {
  if (!orig) return html;
  const o0 = orig.indexOf('姓名：');
  const o1 = orig.indexOf(RULE_IMG);
  const r0 = html.indexOf('姓名：');
  const r1 = html.indexOf(RULE_IMG);
  if (o0 < 0 || o1 <= o0 || r0 < 0 || r1 <= r0) return html;
  return html.slice(0, r0) + orig.slice(o0, o1) + html.slice(r1);
};

for (const id of Object.keys(split)) {
  if (SKIP.has(id)) continue;
  const rec = recs
    .filter((r) => String(r.docId) === id && r.patientName === PATIENT && r.richHtml)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    .pop();
  if (!rec) continue;

  let html = rec.richHtml;
  html = html.replace(/患者姓名([：:])\s*黄昕柔/g, (_m, sep) => '患者姓名' + sep + blank(3));
  html = html.replace(/我是黄昕柔的/g, '我是___________的');
  html = html.replace(/黄昕柔/g, blank(3));
  html = html.replace(
    /((?:医师签名|医师签字|医生签字|医生签名|经管医师|医务人员签名|医护人员签名|科主任签字)(?:\s*[:：]?\s*))(?:<span[^>]*>)?乐可(?:<\/span>)?/g,
    (_m, g1) => g1 + '__________'
  );
  html = html.replace(/乐可/g, blank(2));
  html = html.replace(/\s*<!--CDEINDT:[\s\S]*?-->/g, '');
  /* 拒绝检查/治疗告知书：记录里还带着签名位图片（个人签章位图），模板里不能留 */
  html = html.replace(/<img[^>]*src="data:[^"]*"[^>]*>/g, '');
  html = blankDates(blankInfoValues(html));
  if (HEADER_RESTORE.has(id)) html = restoreHeader(html, prev[id]);

  const anchors = ANCHORS[id];
  if (anchors) {
    /* 1004 的行号标记只有一段、且是按钮失灵时留下的半成品，统一改成锚点；
       其他文书保留原有行号标记，再用锚点补上漏掉的那几段 */
    if (ANCHORS_ONLY.has(id)) html = html.replace(/\s*<!--CDEIND:[^>]*-->/g, '');
    html += '<!--CDEINDT:' + JSON.stringify(anchors.map((t) => ({ t, p: 30 }))) + '-->';
  }

  split[id] = html;
  out.push({
    id,
    docName: rec.docName,
    marker: (html.match(/<!--CDEIND:([\s\S]*?)-->/) || [, '-'])[1],
    anchors: anchors ? anchors.length : 0,
    bold: (html.match(/font-weight:\s*600/g) || []).length,
    len: html.length,
  });
}

fs.writeFileSync(SPLIT, JSON.stringify(split, null, 2), 'utf8');
console.log(JSON.stringify(out, null, 1));
