import type { ScaleConfig } from '@client/src/data/scales';

/**
 * 类型型（人格/性格/气质/行为风格）量表白名单。
 *
 * 这类量表的分数代表「偏好与特质构成」，不代表症状轻重，
 * 绝不能套用「正常—轻度—中度—重度」的症状严重度分档，
 * 也不得给出「症状严重 / 建议尽快前往精神科就诊 / 24 小时陪护」等结论。
 */
export const TYPE_SCALE_KEYS: ReadonlySet<string> = new Set([
  'mbti',
  'bigfive',
  'bfi',
  'disc',
  'enneagram',
  'pf16',
  'temperament',
  'typea',
  'npi',
  'rorschach',
  'cpi',
  'attachment',
  'holland',
  'parentingstyle',
]);

/** 判断是否属于「类型型」量表：只能出人格类型/维度特质结论，不能出症状严重度 */
export function isTypeScale(
  scale: Pick<ScaleConfig, 'key' | 'category'> & { reportKind?: string } | null | undefined,
): boolean {
  if (!scale) return false;
  if (scale.reportKind === 'type') return true;
  if (TYPE_SCALE_KEYS.has(scale.key)) return true;
  return false;
}

const MBTI_DIMENSIONS: { factor: string; high: string; low: string; highLabel: string; lowLabel: string }[] = [
  { factor: 'E-I 能量来源', high: 'I', low: 'E', highLabel: '内倾 I', lowLabel: '外倾 E' },
  { factor: 'S-N 信息获取', high: 'N', low: 'S', highLabel: '直觉 N', lowLabel: '实感 S' },
  { factor: 'T-F 决策方式', high: 'F', low: 'T', highLabel: '情感 F', lowLabel: '思考 T' },
  { factor: 'J-P 生活态度', high: 'P', low: 'J', highLabel: '感知 P', lowLabel: '判断 J' },
];

const MBTI_TYPE_DESC: Record<string, { title: string; desc: string }> = {
  ISTJ: { title: '务实可靠的检查者', desc: '重视事实、秩序与责任，做事有条理、守承诺，喜欢按既定标准把事情做扎实。' },
  ISFJ: { title: '细致体贴的守护者', desc: '关注他人的实际需要，耐心、可靠、重承诺，习惯在幕后默默把事情照顾好。' },
  INFJ: { title: '洞察他人的引路人', desc: '对人敏感、富有洞察力，重视意义与价值，愿意为长远理想持续投入。' },
  INTJ: { title: '独立长远的策划者', desc: '擅长系统思考与长期规划，追求能力与效率，习惯独立把复杂问题拆解清楚。' },
  ISTP: { title: '冷静灵活的问题解决者', desc: '动手能力强，遇事冷静客观，喜欢在实际操作中找原因、找办法。' },
  ISFP: { title: '温和随性的体验者', desc: '重视真实感受与当下体验，待人温和，喜欢用自己的方式表达内心。' },
  INFP: { title: '理想主义的倾听者', desc: '内心有清晰的价值观，重视真诚与意义，善于理解他人的情绪与处境。' },
  INTP: { title: '好奇严谨的思考者', desc: '喜欢追问原理与逻辑，享受分析与推演，对感兴趣的问题能钻研得很深。' },
  ESTP: { title: '果断行动的现实派', desc: '反应快、敢尝试，擅长在现实情境中迅速抓住机会、解决眼前问题。' },
  ESFP: { title: '热情活跃的感染力者', desc: '喜欢与人相处，情绪外露、乐于分享，能让周围的气氛活跃起来。' },
  ENFP: { title: '充满可能的激发者', desc: '好奇心强、想法多，善于看到人和事的潜力，容易带动他人的热情。' },
  ENTP: { title: '机敏善辩的探索者', desc: '思维跳跃、喜欢挑战既定说法，擅长从新角度找到可能性与突破口。' },
  ESTJ: { title: '高效有序的组织者', desc: '目标明确、执行力强，善于把人和事组织起来，按计划推进到位。' },
  ESFJ: { title: '热心周到的协调者', desc: '重视关系和谐，乐于照顾他人，擅长在团队中维系合作与秩序。' },
  ENFJ: { title: '温暖有号召力的引导者', desc: '善于理解并激励他人，重视共同成长，常自然地承担起带领的角色。' },
  ENTJ: { title: '目标明确的统筹者', desc: '擅长设定目标、调配资源，决断力强，习惯推动事情朝结果前进。' },
};

export interface TypeDimension {
  name: string;
  score: number;
  count: number;
  /** 偏好的那一端，如「内向 I」 */
  preference: string;
}

export interface TypeResult {
  level: string;
  diagnosis: string;
  suggestion: string;
  dimensions: TypeDimension[];
  /** 是否已得到确定类型（MBTI 四维齐全） */
  typed: boolean;
}

function half(count: number): number {
  return count > 0 ? count / 2 : 0;
}

/** MBTI：按四维因子得分拼出四字母类型 */
function buildMbtiResult(factorScores: Record<string, number>, factorCounts?: Record<string, number>): TypeResult {
  const letters: string[] = [];
  const dimensions: TypeDimension[] = [];
  const detailLines: string[] = [];
  const unclear: string[] = [];

  for (const dim of MBTI_DIMENSIONS) {
    const count = factorCounts?.[dim.factor] || 8;
    const raw = Number(factorScores?.[dim.factor]);
    const score = Number.isFinite(raw) ? raw : 0;
    const high = score > half(count);
    const letter = high ? dim.high : dim.low;
    const label = high ? dim.highLabel : dim.lowLabel;
    letters.push(letter);
    dimensions.push({ name: dim.factor, score, count, preference: label });
    const percent = count > 0 ? Math.round((score / count) * 100) : 0;
    detailLines.push(`${dim.factor}：${label}（该维 ${count} 题中 ${score} 题选择该端，约 ${percent}%）`);
    if (score === half(count)) unclear.push(dim.factor);
  }

  const type = letters.join('');
  const desc = MBTI_TYPE_DESC[type];
  const title = desc ? `（${desc.title}）` : '';
  const level = `${type}${title}`;

  const diagnosis = [
    `您本次的人格类型偏好为 ${type}${title}。`,
    desc ? desc.desc : '',
    '四个维度的作答倾向如下：',
    ...detailLines.map((line) => `· ${line}`),
    unclear.length
      ? `其中 ${unclear.join('、')} 两端作答基本持平，该维度偏好不明显，可结合日常表现综合理解。`
      : '',
    'MBTI 描述的是性格偏好的相对强弱，没有好坏、优劣之分，也不属于症状严重程度的评定，不能作为精神障碍的诊断依据。',
  ]
    .filter(Boolean)
    .join('\n');

  const suggestion = [
    '可以把上述类型当作认识自己的一个视角：',
    '· 优先发挥偏好一侧的优势，例如用自己更顺手的方式学习、沟通和安排任务；',
    '· 有意识地练习相对不偏好的一端，例如内向者练习主动表达、外向者练习独处专注；',
    '· 类型会随经历和情境变化，不必把自己固定在某四个字母里。',
    '如需结合具体困扰做进一步了解，可请医生或心理老师结合实际情况一起讨论。',
  ].join('\n');

  return { level, diagnosis, suggestion, dimensions, typed: true };
}

const TRAIT_DIMENSION_LABELS: Record<string, string> = {
  外向性: '外向性',
  宜人性: '宜人性',
  尽责性: '尽责性',
  神经质: '情绪稳定性',
  开放性: '开放性',
};

/** 大五/多维特质：给出各维度高低与特质描述，不出症状严重度 */
function buildTraitResult(
  scaleKey: string,
  factorScores: Record<string, number>,
  factorCounts?: Record<string, number>,
): TypeResult {
  const entries = Object.entries(factorScores || {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v));
  const dimensions: TypeDimension[] = entries.map(([name, score]) => {
    const count = factorCounts?.[name] || 0;
    const ratio = count > 0 ? score / count : 0;
    const high = count > 0 ? ratio > 0.6 : false;
    const low = count > 0 ? ratio < 0.4 : false;
    return {
      name: TRAIT_DIMENSION_LABELS[name] || name,
      score,
      count,
      preference: count > 0 ? (high ? '偏高' : low ? '偏低' : '中等') : '—',
    };
  });

  const top = dimensions.slice().sort((a, b) => b.score - a.score)[0];
  const level = top ? `以「${top.name}」为主导的人格特质组合` : '人格特质分析完成';

  const lines = dimensions.map((d) =>
    d.count > 0 ? `· ${d.name}：${d.preference}（${d.score} / ${d.count}）` : `· ${d.name}：${d.score}`,
  );

  const diagnosis = [
    `本次${scaleKey === 'bigfive' || scaleKey === 'bfi' ? '大五人格' : '人格特质'}测评已完成，各维度结果如下：`,
    ...lines,
    '各维度分数只表示该特质在该量表上的相对高低，不存在“正常/异常”或“轻度/重度”之分，也不代表心理疾病。',
  ].join('\n');

  const suggestion = [
    '可结合各维度高低理解自己的稳定倾向：',
    '· 分数偏高的维度通常是您较自然、较省力的行为方式，可优先发挥；',
    '· 分数偏低的维度不必视为缺点，需要时可通过练习和情境调整来补充；',
    '· 人格特质相对稳定但并非不可改变，会随年龄、经历和角色而变化。',
  ].join('\n');

  return { level, diagnosis, suggestion, dimensions, typed: false };
}

/** 类型/风格型：取主导维度作为类型名，并带上该量表各维度自己的说明文字 */
function buildDominantTypeResult(
  factorScores: Record<string, number>,
  typeLabels?: Record<string, string>,
  factorDescs?: Record<string, string>,
): TypeResult {
  const entries = Object.entries(factorScores || {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v));
  if (!entries.length) {
    return {
      level: '类型分析完成',
      diagnosis: '本次测评已完成，性格类型分析结果请结合各维度得分理解。',
      suggestion: '类型描述只反映偏好倾向，没有好坏之分，可结合日常表现综合理解。',
      dimensions: [],
      typed: false,
    };
  }
  const sorted = entries.slice().sort((a, b) => b[1] - a[1]);
  const [topName, topScore] = sorted[0];
  const label = typeLabels?.[topName] || topName;
  const dimensions: TypeDimension[] = sorted.map(([name, score]) => ({
    name,
    score,
    count: 0,
    preference: name === topName ? '主导' : '辅助',
  }));

  const descLines = sorted
    .map(([name], i) => {
      const desc = factorDescs?.[name];
      if (!desc) return '';
      return `· ${name}${i === 0 ? '（主导）' : ''}：${desc}`;
    })
    .filter(Boolean);

  const diagnosis = [
    `本次测评的主导类型为「${label}」（该维度得分 ${topScore}，为各维度最高）。`,
    descLines.length ? '各类型维度说明：' : '各维度得分：',
    ...(descLines.length ? descLines : sorted.map(([name, score], i) => `· ${name}：${score}${i === 0 ? '（主导）' : ''}`)),
    '类型/风格描述反映的是行为偏好，没有优劣之分，也不属于症状严重程度评定，不用于诊断精神障碍。',
  ].join('\n');

  const suggestion = [
    '建议把主导类型当作理解自己的线索：',
    '· 在学习和工作中优先使用主导类型擅长的做法；',
    '· 需要时借用其他维度的思路，避免只用一种方式应对所有情境；',
    '· 类型不是标签，会随情境和成长发生变化。',
  ].join('\n');

  return { level: label, diagnosis, suggestion, dimensions, typed: false };
}

/** 霍兰德职业兴趣：取最高的三个维度组成三字母代码 */
function buildHollandResult(
  factorScores: Record<string, number>,
  factorDescs?: Record<string, string>,
): TypeResult {
  const entries = Object.entries(factorScores || {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v));
  if (!entries.length) {
    return buildDominantTypeResult(factorScores, undefined, factorDescs);
  }
  const sorted = entries.slice().sort((a, b) => b[1] - a[1]);
  const top3 = sorted.slice(0, 3);
  const code = top3
    .map(([name]) => (name.trim().match(/^[A-Z]/) || [name.trim()[0]])[0])
    .join('');
  const topNames = top3.map(([name]) => name).join('、');
  const dimensions: TypeDimension[] = sorted.map(([name, score], i) => ({
    name,
    score,
    count: 0,
    preference: i < 3 ? `第 ${i + 1} 位` : '辅助',
  }));
  const diagnosis = [
    `本次职业兴趣代码为 ${code}（依次为 ${topNames}）。`,
    ...sorted.map(([name, score], i) => {
      const desc = factorDescs?.[name];
      return `· ${name}：${score} 分${i < 3 ? `（第 ${i + 1} 位）` : ''}${desc ? `——${desc}` : ''}`;
    }),
    '职业兴趣只反映兴趣倾向，与能力高低、优劣无关，也不能作为症状或心理疾病的判断依据。',
  ].join('\n');
  const suggestion = [
    '可以把兴趣代码作为选专业、选岗位的参考线索：',
    '· 优先考虑同时匹配前两位兴趣类型的专业与岗位；',
    '· 兴趣会随学习和实践变化，建议结合真实体验再调整方向；',
    '· 兴趣之外，还要考虑能力、价值观和现实条件。',
  ].join('\n');
  return { level: `${code}（${top3[0][0]} 主导）`, diagnosis, suggestion, dimensions, typed: false };
}

function factorDescriptions(
  factors?: Record<string, { desc?: string }>,
): Record<string, string> {
  const out: Record<string, string> = {};
  Object.entries(factors || {}).forEach(([name, factor]) => {
    const desc = (factor as { desc?: string })?.desc;
    if (desc) out[name] = desc;
  });
  return out;
}

/**
 * 生成类型型量表的结果结论。
 * @param scale 量表配置（用于取因子题量）
 * @param factorScores 因子得分
 */
export function buildTypeResult(
  scale: Pick<ScaleConfig, 'key' | 'factors'> & { category?: string },
  factorScores: Record<string, number>,
): TypeResult {
  const factorCounts: Record<string, number> = {};
  Object.entries(scale.factors || {}).forEach(([name, factor]) => {
    const count = (factor as { count?: number; index?: number[] })?.count;
    const index = (factor as { index?: number[] })?.index;
    if (typeof count === 'number' && count > 0) factorCounts[name] = count;
    else if (Array.isArray(index)) factorCounts[name] = index.length;
  });

  if (scale.key === 'mbti') return buildMbtiResult(factorScores, factorCounts);
  if (scale.key === 'bigfive' || scale.key === 'bfi') return buildTraitResult(scale.key, factorScores, factorCounts);
  const descs = factorDescriptions(scale.factors);
  if (scale.key === 'holland') return buildHollandResult(factorScores, descs);
  if (scale.key === 'disc') {
    return buildDominantTypeResult(factorScores, { D: '支配型 D', I: '影响型 I', S: '稳健型 S', C: '谨慎型 C' }, descs);
  }
  if (scale.key === 'attachment') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  if (scale.key === 'parentingstyle') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  if (scale.key === 'enneagram') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  if (scale.key === 'temperament') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  if (scale.key === 'typea') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  if (scale.key === 'pf16') {
    return buildDominantTypeResult(factorScores, undefined, descs);
  }
  return buildTraitResult(scale.key, factorScores, factorCounts);
}

/** 中性等级（用于类型型量表在缺少 levels 时的兜底，禁止套用症状严重度分档） */
export function buildNeutralTypeLevel(maxScore: number): {
  min: number;
  max: number;
  level: string;
  color: string;
  diagnosis: string;
  suggestion: string;
} {
  return {
    min: 0,
    max: Math.max(1, Math.round(maxScore) || 1),
    level: '类型分析完成',
    color: '#3182ce',
    diagnosis: '本次测评已完成人格类型/特质分析，请查看各维度结果理解自己的偏好。',
    suggestion: '类型与特质描述只反映偏好倾向，没有好坏之分，也不用于判定症状严重程度。',
  };
}
