import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(root, 'client/src/data/scales.ts'), 'utf8');

const scales = [];
const blockRe = /^ {2}([A-Za-z0-9_-]+): \{\r?\n([\s\S]*?)^ {2}\},?$/gm;
let m;
while ((m = blockRe.exec(src))) {
  const body = m[2];
  const key = (body.match(/^\s{4}key: '([^']+)'/m) || [])[1] || m[1];
  const name = (body.match(/^\s{4}name: '([^']+)'/m) || [])[1] || key;
  const category = (body.match(/^\s{4}category: '([^']+)'/m) || [])[1] || '';
  scales.push({ key, name, category });
}

const TERM_RULES = [
  [/抑郁|SDS|PHQ-9|BDI/i, '抑郁程度', '', '抑郁评估结果'],
  [/焦虑|SAS|HAMA|GAD/i, '焦虑程度', '', '焦虑评估结果'],
  [/睡眠|失眠|PSQI|ISI/i, '睡眠质量', '睡眠成分分析', '睡眠评估结果'],
  [/压力|应激|PSS/i, '压力水平', '压力来源维度', '压力评估结果'],
  [/自尊/, '自尊水平', '', ''],
  [/社会支持|SSRS/i, '社会支持水平', '', ''],
  [/生活质量/, '生活质量水平', '', ''],
  [/疲劳|疲乏/, '疲劳程度', '', ''],
  [/孤独/, '孤独感程度', '', ''],
  [/成瘾|依赖|IAD/i, '成瘾风险等级', '', ''],
  [/进食|饮食|EDE/i, '进食行为状况', '', ''],
  [/人格|个性|EPQ|MMPI|16PF/i, '人格特征', '人格维度分析', ''],
  [/智力|认知|记忆|注意|MMSE|MoCA/i, '认知功能水平', '认知维度分析', '认知评估结果'],
  [/职业|工作|倦怠|MBI/i, '职业适应状况', '职业维度分析', ''],
  [/婚姻|夫妻|家庭|RAS/i, '家庭关系状况', '关系维度分析', ''],
  [/亲子|教养|父母/, '亲子关系状况', '亲子维度分析', ''],
  [/强迫|Y-BOCS|OCI/i, '强迫症状程度', '强迫维度分析', ''],
  [/恐惧|恐怖/, '恐惧程度', '', ''],
  [/创伤|PTSD|PCL/i, '创伤后应激程度', '', ''],
  [/自杀|自伤/, '风险等级', '风险维度分析', ''],
  [/攻击|冲动|BPAQ/i, '冲动攻击水平', '', ''],
  [/手机|网络/, '使用依赖程度', '', ''],
  [/幸福/, '幸福感水平', '', ''],
  [/情绪|心境|MDQ/i, '情绪状态', '', ''],
  [/精神|阳性|阴性|PANSS|SCL-90/i, '症状严重程度', '症状维度分析', ''],
];

const CATEGORY = {
  sleep: ['睡眠质量', '睡眠维度分析', '睡眠评估结果'],
  stress: ['压力水平', '压力来源维度', '压力评估结果'],
  social: ['社会支持水平', '支持维度分析', ''],
  interpersonal: ['人际关系状况', '关系维度分析', ''],
  career: ['职业适应状况', '职业维度分析', ''],
  marriage: ['婚姻关系状况', '关系维度分析', ''],
  parenting: ['亲子关系状况', '亲子维度分析', ''],
  cognitive: ['认知功能水平', '认知维度分析', '认知评估结果'],
  sexual: ['性心理/性功能状况', '性心理维度分析', ''],
  addiction: ['成瘾风险等级', '成瘾维度分析', ''],
  eating: ['进食行为状况', '进食维度分析', ''],
  anxiety: ['焦虑程度', '焦虑维度分析', ''],
  ocd: ['强迫症状程度', '强迫维度分析', ''],
  psychotic: ['精神病性症状程度', '症状维度分析', ''],
  bipolar: ['情绪波动程度', '症状维度分析', ''],
  suicide: ['风险等级', '风险维度分析', ''],
  impulse: ['冲动控制状况', '冲动维度分析', ''],
  children: ['评估结论', '维度分析', ''],
  mood: ['情绪症状程度', '症状维度分析', ''],
  symptom: ['症状严重程度', '症状维度分析', ''],
};

const OVERRIDES = {
  scl90: { resultTitle: '测验结果汇总', factorSectionTitle: '九项因子分析' },
  epq: { resultTitle: '人格维度结果', factorSectionTitle: '人格维度分析（T 分）', levelLabel: '人格特征' },
  mdq: { levelLabel: '筛查结果', factorSectionTitle: '条目与维度分析' },
  pcl5: { levelLabel: 'PTSD 症状程度' },
  isi: { levelLabel: '失眠严重程度', factorSectionTitle: '睡眠维度分析' },
  psqi: { levelLabel: '睡眠质量等级', factorSectionTitle: '睡眠成分分析' },
  aaq2: { levelLabel: '心理灵活性水平' },
  csbs: { levelLabel: '性功能状况' },
};

function shortName(name) {
  const raw = String(name).replace(/[（(][^）)]*[）)]/g, '').trim();
  const s = raw.replace(/(自评|他评|简版|精简版|完整版|量表|问卷|测验|测试|检查表|评定表|评估表|调查表)/g, '').trim();
  return s || raw;
}

const out = {};
for (const s of scales) {
  const short = shortName(s.name);
  const hay = `${s.name} ${s.key}`;
  const hit = TERM_RULES.find((r) => r[0].test(hay));
  const cat = CATEGORY[s.category] || [];
  const levelLabel = hit ? hit[1] : (cat[0] || `${short}评定结果`);
  const factorSectionTitle = hit ? (hit[2] || cat[1] || `${short}维度分析`) : (cat[1] || `${short}维度分析`);
  const resultTitle = hit ? (hit[3] || cat[2] || `${short}测评结果`) : (cat[2] || `${short}测评结果`);
  const base = { resultTitle, levelLabel, factorSectionTitle };
  out[s.key] = { ...base, ...(OVERRIDES[s.key] || {}) };
}

const lines = [];
lines.push('/* 由 scripts/gen-scale-templates.mjs 生成，请勿手改；修改规则后重新生成。');
lines.push('   每个量表一条，报告页/打印/PDF 直接按键取自自己的模板。 */');
lines.push('export interface ScaleTemplateEntry {');
lines.push('  resultTitle: string;');
lines.push('  levelLabel: string;');
lines.push('  factorSectionTitle: string;');
lines.push('}');
lines.push('');
lines.push('export const SCALE_TEMPLATE_MAP: Record<string, ScaleTemplateEntry> = {');
for (const [k, v] of Object.entries(out)) {
  lines.push(`  ${JSON.stringify(k)}: { resultTitle: ${JSON.stringify(v.resultTitle)}, levelLabel: ${JSON.stringify(v.levelLabel)}, factorSectionTitle: ${JSON.stringify(v.factorSectionTitle)} },`);
}
lines.push('};');
lines.push('');

const target = path.join(root, 'client/src/utils/scale-template-map.generated.ts');
fs.writeFileSync(target, lines.join('\n'), 'utf8');
console.log(`scales=${scales.length} written=${target}`);
