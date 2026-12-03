/**
 * 公开短量表完整题本（SPIN / SIAS / BHS / MSPSS / IRI / STOP-BANG / IGDS9-SF / ACE）
 * 录入原则：
 *  1. 条目与计分口径以公开发表版本为准（Mattick & Clarke 1998、Beck 1974、Zimet 1988、
 *     Davis 1980、Chung 2008、Pontes 2015、Felitti 1998），仅做中文译写；
 *  2. 反向计分条目通过逐条选项分值实现，不额外引入算法；
 *  3. 每个量表带 sourceNote，报告页「题本来源」段展示；
 *  4. 分级阈值为公开文献常用界值，仅作筛查提示，不作诊断。
 */
import type { ScaleConfig } from './scales';

/* ------------------------------------------------------------------ */
/* 公共选项与构造器                                                    */
/* ------------------------------------------------------------------ */

const AGREE_0_4 = [
  { score: 0, desc: '完全不符合我' },
  { score: 1, desc: '有一点符合我' },
  { score: 2, desc: '中等程度符合我' },
  { score: 3, desc: '相当符合我' },
  { score: 4, desc: '极其符合我' },
];

const AGREE_0_4_REVERSED = [
  { score: 4, desc: '完全不符合我' },
  { score: 3, desc: '有一点符合我' },
  { score: 2, desc: '中等程度符合我' },
  { score: 1, desc: '相当符合我' },
  { score: 0, desc: '极其符合我' },
];

const YES_NO = [
  { score: 0, desc: '否' },
  { score: 1, desc: '是' },
];


const FREQ_1_5 = [
  { score: 1, desc: '从不' },
  { score: 2, desc: '很少' },
  { score: 3, desc: '有时' },
  { score: 4, desc: '经常' },
  { score: 5, desc: '总是' },
];

const MSPSS_1_7 = [
  { score: 1, desc: '极不同意' },
  { score: 2, desc: '很不同意' },
  { score: 3, desc: '稍不同意' },
  { score: 4, desc: '中立' },
  { score: 5, desc: '稍同意' },
  { score: 6, desc: '很同意' },
  { score: 7, desc: '极同意' },
];

function agreeItems(questions: string[], reversedIdx: number[] = []) {
  return questions.map((desc, i) => ({
    name: desc.length > 24 ? `${desc.slice(0, 24)}…` : desc,
    desc,
    options: (reversedIdx.includes(i) ? AGREE_0_4_REVERSED : AGREE_0_4).map((o) => ({ ...o })),
  }));
}

function choiceItems(questions: string[], options: { score: number; desc: string }[], reversedIdx: number[] = []) {
  return questions.map((desc, i) => ({
    name: desc.length > 24 ? `${desc.slice(0, 24)}…` : desc,
    desc,
    options: (reversedIdx.includes(i) ? options : options).map((o) => ({ ...o })),
  }));
}

/* ------------------------------------------------------------------ */
/* SPIN：17 条目，0-4，总分 0-68                                       */
/* ------------------------------------------------------------------ */

const SPIN_QUESTIONS = [
  '我害怕与权威人物打交道',
  '在他人面前脸红让我感到困扰',
  '聚会和社交活动让我害怕',
  '我避免和不认识的人说话',
  '被批评让我非常害怕',
  '因为怕尴尬，我避免做事或在他人面前发言',
  '在他人面前出汗让我很难受',
  '我避免参加聚会',
  '我避免参加自己成为众人注意焦点的活动',
  '与陌生人交谈让我害怕',
  '我避免需要当众演讲的场合',
  '为了避免被批评，我愿意做任何事',
  '在他人身边时，心悸让我困扰',
  '我害怕在别人可能看到的时候做事',
  '尴尬或显得愚蠢是我最害怕的事情之一',
  '我避免与任何权威人士说话',
  '在他人面前发抖或震颤让我十分痛苦',
];

const spin: ScaleConfig = {
  key: 'spin',
  sourceNote:
    '题本来源：社交恐惧量表 SPIN（Social Phobia Inventory，Connor 等 2000）公开版，17 条目、0-4 五级评分，总分 0-68。分级界值：0-20 无明显、21-30 轻度、31-40 中度、41-50 重度、51-68 极重度（文献常用筛查界值，非诊断）。',
  name: '社交恐惧量表（SPIN）（自评）',
  category: 'anxiety',
  total: 17,
  optionType: 'item',
  options: [],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vfm6pelg_ve_miaoda',
  price: 60,
  briefIntro: '评估社交恐惧的恐惧、回避与生理症状，17 条目，约 5 分钟',
  intro:
    '指导语：请根据最近一周内下列描述对您的困扰程度作答。0 = 完全不符合，1 = 有一点符合，2 = 中等程度符合，3 = 相当符合，4 = 极其符合。请按真实感受作答，不必考虑“应该怎样”。',
  questions: SPIN_QUESTIONS,
  items: agreeItems(SPIN_QUESTIONS),
  scoreRule: {
    maxScore: 68,
    levels: [
      {
        min: 0,
        max: 20,
        level: '无明显社交恐惧',
        color: '#38a169',
        diagnosis: '本次 SPIN 总分 0-20 分，未达社交恐惧的常用筛查界值。',
        suggestion: '当前结果在一般范围内；如仍在特定场合明显紧张，可记录情境，复诊时与医师讨论。',
        interpretation: '您在社交场合的恐惧、回避与躯体反应总体较少，属于常见水平。',
      },
      {
        min: 21,
        max: 30,
        level: '轻度社交恐惧',
        color: '#d69e2e',
        diagnosis: '本次 SPIN 总分 21-30 分，提示轻度社交恐惧症状。',
        suggestion: '建议梳理最让您紧张的 2-3 类场合，尝试分级暴露；若影响工作或学业，可就诊评估。',
        interpretation: '您在部分社交情境中出现回避与紧张，程度较轻，尚未广泛影响日常功能。',
      },
      {
        min: 31,
        max: 40,
        level: '中度社交恐惧',
        color: '#dd6b20',
        diagnosis: '本次 SPIN 总分 31-40 分，提示中度社交恐惧症状。',
        suggestion: '建议到精神心理科就诊，评估是否符合社交焦虑障碍；可结合认知行为治疗。',
        interpretation: '恐惧、回避与生理症状已在多个社交情境中出现，可能对学习、工作或人际造成可见影响。',
      },
      {
        min: 41,
        max: 50,
        level: '重度社交恐惧',
        color: '#e53e3e',
        diagnosis: '本次 SPIN 总分 41-50 分，提示重度社交恐惧症状。',
        suggestion: '建议尽快专科就诊，系统评估并制定治疗计划；避免长期自行回避。',
        interpretation: '您在多数社交情境中报告明显恐惧与回避，社会功能受影响较大。',
      },
      {
        min: 51,
        max: 68,
        level: '极重度社交恐惧',
        color: '#822727',
        diagnosis: '本次 SPIN 总分 51-68 分，提示极重度社交恐惧症状。',
        suggestion: '建议尽快至精神心理专科面诊，综合药物与心理治疗；如合并抑郁或酒精使用需一并评估。',
        interpretation: '社交恐惧几乎遍及各类人际情境，回避明显，需专业干预。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* SIAS：20 条目，0-4，第 5/9/11 反向，总分 0-80                        */
/* ------------------------------------------------------------------ */

const SIAS_QUESTIONS = [
  '如果我必须与权威人物（老师、上级）说话，我会紧张',
  '我与他人保持目光接触有困难',
  '如果我必须谈论自己或自己的感受，我会变得紧张',
  '我很难自在地与同事相处',
  '我容易与同龄人交朋友',
  '在街上遇到熟人时我会紧张起来',
  '在社交场合与人交往时，我感到不自在',
  '如果只有我和另一个人单独相处，我会感到紧张',
  '在聚会上与人见面时，我感到轻松',
  '我与他人交谈有困难',
  '我容易想到可以聊的话题',
  '我担心表达自己时会显得笨拙',
  '我很难对他人的观点表示异议',
  '我很难与有吸引力的异性交谈',
  '在社交场合，我常担心自己不知道说什么',
  '与不熟悉的人交往时我会紧张',
  '说话时我担心自己会说错话而尴尬',
  '在群体交往中，我担心自己会被忽视',
  '在群体中交往时我会紧张',
  '遇到只是略认识的人，我不确定该不该打招呼',
];

const sias: ScaleConfig = {
  key: 'sias',
  sourceNote:
    '题本来源：社交互动焦虑量表 SIAS（Mattick & Clarke 1998）公开版，20 条目、0-4 五级评分，第 5、9、11 题反向计分，总分 0-80。分级界值：0-33 未达临床界值、34-42 临床显著、43-80  probable 社交焦虑障碍（Peters 2000 等）。',
  name: '社交互动焦虑量表（SIAS）（自评）',
  category: 'anxiety',
    total: 20,
  optionType: 'item',
  options: [],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u53kfugg_ve_miaoda',
  price: 60,
  briefIntro: '评估日常交谈、结识他人与群体互动中的焦虑，20 条目，约 5-8 分钟',
  intro:
    '指导语：请判断下列描述与您的一般情况相符程度。0 = 完全不符合我，1 = 有一点符合，2 = 中等程度符合，3 = 相当符合，4 = 极其符合。请按平时一贯的感受作答，而不是某一次经历。',
  questions: SIAS_QUESTIONS,
  items: agreeItems(SIAS_QUESTIONS, [4, 8, 10]),
  scoreRule: {
    maxScore: 80,
    levels: [
      {
        min: 0,
        max: 33,
        level: '未达临床界值',
        color: '#38a169',
        diagnosis: '本次 SIAS 总分 0-33 分，低于社交互动焦虑的常用临床界值。',
        suggestion: '当前结果在一般范围；若在特定互动情境仍有明显不适，可记录并复诊讨论。',
        interpretation: '您在交谈、结识他人和群体互动中的焦虑水平总体不高。',
      },
      {
        min: 34,
        max: 42,
        level: '临床显著社交互动焦虑',
        color: '#dd6b20',
        diagnosis: '本次 SIAS 总分 34-42 分，达到临床显著水平。',
        suggestion: '建议精神心理科评估，明确是否符合社交焦虑障碍；可考虑认知行为治疗。',
        interpretation: '您在多数互动情境中报告明显紧张与担心，可能已影响社交与工作表现。',
      },
      {
        min: 43,
        max: 80,
        level: '高度提示社交焦虑障碍',
        color: '#e53e3e',
        diagnosis: '本次 SIAS 总分 43 分及以上，高度提示社交焦虑障碍。',
        suggestion: '建议尽快专科面诊，系统评估并制定药物/心理治疗方案。',
        interpretation: '互动焦虑广泛而强烈，回避与痛苦明显，需专业干预。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* BHS：20 条目，是/否，总分 0-20                                      */
/* ------------------------------------------------------------------ */

/** 第 1/3/5/6/8/15/17/19 题为反向（答“是”记 0 分） */
const BHS_QUESTIONS = [
  '我对未来充满希望和热情',
  '我最好还是放弃，因为我看不到任何改善的可能',
  '当事情变糟时，我仍然相信会有转机',
  '我无法想象十年后自己的生活会是什么样子',
  '我有足够的时间去完成我最想做的事',
  '在我的未来，我期待事情会变得更好',
  '我的未来看起来一片黑暗',
  '我期望自己比一般人过得更好',
  '我得不到任何喘息的机会，也不可能变好',
  '我的过去充满失败，未来只会更糟',
  '我对未来感到恐惧',
  '我不期待得到我真正想要的东西',
  '当我展望未来时，我预计自己会比现在更不快乐',
  '事情永远不会如我所愿',
  '我对未来充满信心',
  '我从未得到过我想要的东西，所以奢望也没有意义',
  '我很有可能在将来取得真正的成功',
  '我的未来比过去更暗淡',
  '我预期未来会有更多美好的时光',
  '努力去得到我想要的东西没有意义，因为我大概得不到',
];

const bhs: ScaleConfig = {
  key: 'bhs',
  sourceNote:
    '题本来源：贝克绝望量表 BHS（Beck 等 1974）公开版，20 条是非题，总分 0-20；第 1、3、5、6、8、10、13、15、19 题反向计分（答“否”计 1 分）。分级：0-3 无/极轻、4-8 轻度、9-14 中度、15-20 重度（常用筛查界值）。',
  name: '贝克绝望量表（BHS）（自评）',
  category: 'suicide',
  total: 20,
  optionType: 'yesno',
  options: ['否', '是'],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vgm6tkci_ve_miaoda',
  price: 70,
  briefIntro: '评估对未来的消极预期与绝望程度，20 条是非题，约 3-5 分钟',
  intro:
    '指导语：下面是一些关于您对未来的看法。请根据最近一周（或您目前的一般状态）判断每句话是否符合您，选择“是”或“否”。没有对错之分，请如实作答。',
  questions: BHS_QUESTIONS,
  reverse: [0, 2, 4, 5, 7, 9, 12, 14, 18],
  items: BHS_QUESTIONS.map((desc) => ({
    name: desc.length > 24 ? `${desc.slice(0, 24)}…` : desc,
    desc,
    options: YES_NO.map((o) => ({ ...o })),
  })),
  scoreRule: {
    maxScore: 20,
    levels: [
      {
        min: 0,
        max: 3,
        level: '绝望感无或极轻',
        color: '#38a169',
        diagnosis: '本次 BHS 总分 0-3 分，绝望感在正常范围。',
        suggestion: '维持现有支持系统；如情绪波动明显，可复诊时说明。',
        interpretation: '您对未来的看法总体积极或中性，未见明显消极预期。',
      },
      {
        min: 4,
        max: 8,
        level: '轻度绝望感',
        color: '#d69e2e',
        diagnosis: '本次 BHS 总分 4-8 分，提示轻度绝望感。',
        suggestion: '建议关注睡眠与压力水平，必要时接受心理支持；如出现明显消极念头请及时就诊。',
        interpretation: '您对未来存在部分消极预期，程度较轻，需结合近期生活事件理解。',
      },
      {
        min: 9,
        max: 14,
        level: '中度绝望感',
        color: '#dd6b20',
        diagnosis: '本次 BHS 总分 9-14 分，提示中度绝望感，为自杀风险的相关因素之一。',
        suggestion: '建议尽快精神心理科评估，主动告知医师近期压力与消极想法；必要时寻求家人陪伴。',
        interpretation: '您对未来的消极预期较明显，可能伴随无力感与动机下降，需专业评估。',
      },
      {
        min: 15,
        max: 20,
        level: '重度绝望感',
        color: '#e53e3e',
        diagnosis: '本次 BHS 总分 15-20 分，提示重度绝望感，需高度关注风险。',
        suggestion: '建议立即至精神心理专科面诊，评估抑郁与自杀风险；如出现伤害自己的念头，请立即联系家人或急救。',
        interpretation: '您对未来几乎持全面消极预期，属需要优先处理的风险信号。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* MSPSS：12 条目，1-7，总分 12-84，三因子                             */
/* ------------------------------------------------------------------ */

const MSPSS_QUESTIONS = [
  '在我需要的时候，有一位特别的人陪伴在我身边',
  '有一位特别的人，我可以与他/她分享快乐与忧伤',
  '我的家人确实想帮助我',
  '我能从家人那里得到情感上的帮助和支持',
  '有一位特别的人，是我真正的安慰来源',
  '我的朋友确实想帮助我',
  '遇到困难时，我可以依靠我的朋友',
  '我可以和家人谈论我的问题',
  '我有可以分享快乐与忧伤的朋友',
  '我的生命中有一位在意我感受的特别的人',
  '我的家人愿意帮助我做决定',
  '我可以和朋友谈论我的问题',
];

const mspss: ScaleConfig = {
  key: 'mspss',
  sourceNote:
    '题本来源：领悟社会支持量表 MSPSS（Zimet 等 1988）公开版，12 条目、1-7 七级评分，总分 12-84；三维度各 4 条：重要他人（1/2/5/10）、家庭（3/4/8/11）、朋友（6/7/9/12）。分级：12-48 低、49-68 中、69-84 高。',
  name: '领悟社会支持量表（MSPSS）（自评）',
  category: 'social',
  total: 12,
  optionType: 'item',
  options: [],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vfwskgci_ve_miaoda',
  price: 50,
  briefIntro: '评估来自家庭、朋友与重要他人的主观支持感，12 条目，约 3 分钟',
  intro:
    '指导语：请根据您的真实感受，判断下列描述与您情况的符合程度。1 = 极不同意，2 = 很不同意，3 = 稍不同意，4 = 中立，5 = 稍同意，6 = 很同意，7 = 极同意。',
  questions: MSPSS_QUESTIONS,
  items: choiceItems(MSPSS_QUESTIONS, MSPSS_1_7),
  factors: {
    重要他人: { index: [0, 1, 4, 9], count: 4, maxScore: 28, positive: true, desc: '来自伴侣、亲友等特定他人的支持感' },
    家庭: { index: [2, 3, 7, 10], count: 4, maxScore: 28, positive: true, desc: '来自家庭成员的情感与实际支持' },
    朋友: { index: [5, 6, 8, 11], count: 4, maxScore: 28, positive: true, desc: '来自朋友群体的支持与陪伴' },
  },
  scoreRule: {
    maxScore: 84,
    levels: [
      {
        min: 12,
        max: 48,
        level: '领悟社会支持偏低',
        color: '#dd6b20',
        diagnosis: '本次 MSPSS 总分 12-48 分，主观感受到的社会支持偏低。',
        suggestion: '建议与信任的人讨论近期压力，必要时接受心理支持；社会支持偏低与抑郁风险相关，可在复诊时说明。',
        interpretation: '您在家庭、朋友或重要他人方面获得的支持感不足，遇事时可能较少感到有人可依靠。',
      },
      {
        min: 49,
        max: 68,
        level: '领悟社会支持中等',
        color: '#d69e2e',
        diagnosis: '本次 MSPSS 总分 49-68 分，社会支持感处于中等水平。',
        suggestion: '可主动维护现有支持关系；若某维度明显偏低，可针对该来源增加联系与求助。',
        interpretation: '您能感受到一定支持，但在部分来源（家庭、朋友或重要他人）上仍有提升空间。',
      },
      {
        min: 69,
        max: 84,
        level: '领悟社会支持良好',
        color: '#38a169',
        diagnosis: '本次 MSPSS 总分 69-84 分，社会支持感良好。',
        suggestion: '维持现有支持网络；在应激事件中可主动使用这些资源。',
        interpretation: '您在多个来源上都能获得稳定的情感与实际支持，这是重要的保护因素。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* IRI：28 条目，0-4，四因子各 7 条；反向题 3/4/7/12/13/14/15/18/19     */
/* ------------------------------------------------------------------ */

const IRI_QUESTIONS = [
  '我常会白日梦，并有规律地幻想可能发生在自己身上的事',
  '对不如我幸运的人，我常有温柔、关切的感觉',
  '我有时觉得很难从别人的角度看问题',
  '当别人遇到问题时，我有时并不太为他们难过',
  '我会真正投入小说中人物的情感',
  '在紧急情况下，我会感到紧张、手足无措',
  '我看电影或戏剧时通常很客观，不太会完全投入其中',
  '在做决定前，我会尝试从争论各方的角度看问题',
  '当我看到有人被利用时，会想要保护他们',
  '在情绪激烈的场合中，我有时会感到无助',
  '我有时会想象朋友的角度，以更好地理解他们',
  '我很能投入一本好书或一部好电影的情况并不多',
  '看到别人受伤时，我通常能保持冷静',
  '别人的不幸通常不会让我很不安',
  '如果我确信自己是对的，就不会花太多时间听别人的意见',
  '看完戏剧或电影后，我曾感觉自己像其中的角色',
  '处于紧张的情绪情境中会让我害怕',
  '当我看到有人受到不公平对待时，有时不太会同情他们',
  '我通常能相当有效地处理紧急情况',
  '我常被身边发生的事情感动',
  '我相信每个问题都有两面，并尝试兼顾两者',
  '我会形容自己是一个心软的人',
  '看一部好电影时，我很容易把自己代入主角的位置',
  '在紧急情况下，我容易失去控制',
  '当我生某个人的气时，通常会试着“站在他的立场”想一会儿',
  '读有趣的故事或小说时，我会想象如果事情发生在自己身上会是什么感受',
  '看到紧急情况下急需帮助的人时，我会惊慌失措',
  '在批评别人之前，我会试着想象如果我是他们会有什么感受',
];

const iri: ScaleConfig = {
  key: 'iri',
  sourceNote:
    '题本来源：人际反应指针量表 IRI（Davis 1980/1983）公开版，28 条目、0-4 五级评分；四因子各 7 条：观点采择、幻想、共情关注、个人痛苦；第 3、4、7、12、13、14、15、18、19 题反向计分。总分 0-112，仅作共情倾向描述，不作诊断。',
  name: '人际反应指针量表（IRI）（自评）',
  category: 'interpersonal',
  total: 28,
  optionType: 'item',
  options: [],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vev2zooq_ve_miaoda',
  price: 60,
  briefIntro: '评估认知与情感共情的四个维度，28 条目，约 5 分钟',
  intro:
    '指导语：下列陈述涉及您在各种情境中的想法与感受。请判断每句话与您的符合程度。0 = 完全不符合我，1 = 有一点符合，2 = 中等程度符合，3 = 相当符合，4 = 极其符合。请按真实情况作答。',
  questions: IRI_QUESTIONS,
  items: agreeItems(IRI_QUESTIONS, [2, 3, 6, 11, 12, 13, 14, 17, 18]),
  factors: {
    观点采择: { index: [2, 7, 10, 14, 20, 24, 27], count: 7, maxScore: 28, positive: true, desc: '自发采用他人视角理解处境的倾向' },
    幻想: { index: [0, 4, 6, 11, 15, 22, 25], count: 7, maxScore: 28, positive: true, desc: '将自己代入小说、影视等虚构情境的倾向' },
    共情关注: { index: [1, 3, 8, 13, 17, 19, 21], count: 7, maxScore: 28, positive: true, desc: '对不幸者产生同情与关切的他人取向情感' },
    个人痛苦: { index: [5, 9, 12, 16, 18, 23, 26], count: 7, maxScore: 28, desc: '面对他人负性情绪时自身的焦虑与不适' },
  },
  scoreRule: {
    maxScore: 112,
    levels: [
      {
        min: 0,
        max: 37,
        level: '共情倾向较低',
        color: '#dd6b20',
        diagnosis: '本次 IRI 总分 0-37 分，整体共情倾向偏低。',
        suggestion: '可留意在沟通中主动询问对方感受、复述对方观点；若影响亲密关系或工作协作，可接受心理辅导。',
        interpretation: '您在理解他人视角与体验他人情绪方面报告较少，可能与风格偏理性或当前人际投入有限有关。',
      },
      {
        min: 38,
        max: 74,
        level: '共情倾向中等',
        color: '#3182ce',
        diagnosis: '本次 IRI 总分 38-74 分，共情倾向处于中等水平。',
        suggestion: '可结合各维度得分，关注相对薄弱的方面（如观点采择或个人痛苦耐受）。',
        interpretation: '您在不同共情维度上表现不一，整体处于常见范围。',
      },
      {
        min: 75,
        max: 112,
        level: '共情倾向较高',
        color: '#38a169',
        diagnosis: '本次 IRI 总分 75-112 分，共情倾向较高。',
        suggestion: '高共情是人际资源，但若“个人痛苦”维度也高，需注意情绪耗竭与边界维护。',
        interpretation: '您较易理解他人视角并被他人的情绪触动，需留意自我照顾。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* STOP-BANG：8 条目，是/否，总分 0-8                                  */
/* ------------------------------------------------------------------ */

const STOP_BANG_QUESTIONS = [
  '打鼾：您是否大声打鼾（比说话声还响，或隔门可闻）',
  '疲劳：白天是否常感疲倦、乏力或嗜睡',
  '观察：是否有人观察到您睡眠中呼吸暂停、憋气或窒息',
  '压力：您是否有高血压，或正在服用降压药',
  'BMI：您的体重指数（BMI）是否大于 35 kg/m²',
  '年龄：您是否大于 50 岁',
  '颈围：您的颈围是否大于 40 cm',
  '性别：您是否为男性',
];

const stopBang: ScaleConfig = {
  key: 'stop-bang',
  sourceNote:
    '题本来源：阻塞性睡眠呼吸暂停筛查 STOP-BANG（Chung 等 2008）公开版，8 条目是非题，总分 0-8。分级：0-2 低风险、3-4 中风险、5-8 高风险（≥3 建议进一步行睡眠监测）。',
  name: '阻塞性睡眠呼吸暂停筛查（STOP-BANG）（自评）',
  category: 'sleep',
  total: 8,
  optionType: 'yesno',
  options: ['否', '是'],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vfyfw4ko_ve_miaoda',
  price: 60,
  briefIntro: '8 个是非题快速筛查睡眠呼吸暂停风险，约 1 分钟',
  intro:
    '指导语：请根据您近期的实际情况回答下列 8 个问题。BMI 与颈围可按最近一次体检数据估算；不确定时按“否”。',
  questions: STOP_BANG_QUESTIONS,
  items: choiceItems(STOP_BANG_QUESTIONS, YES_NO),
  scoreRule: {
    maxScore: 8,
    levels: [
      {
        min: 0,
        max: 2,
        level: '睡眠呼吸暂停低风险',
        color: '#38a169',
        diagnosis: '本次 STOP-BANG 总分 0-2 分，阻塞性睡眠呼吸暂停风险较低。',
        suggestion: '保持规律作息与体重管理；如仍打鼾明显或白天嗜睡，可复诊时说明。',
        interpretation: '您报告的风险条目较少，目前筛查层面风险低。',
      },
      {
        min: 3,
        max: 4,
        level: '睡眠呼吸暂停中风险',
        color: '#dd6b20',
        diagnosis: '本次 STOP-BANG 总分 3-4 分，提示中等风险。',
        suggestion: '建议行多导睡眠监测（PSG）或家庭睡眠呼吸监测，明确是否存在睡眠呼吸暂停。',
        interpretation: '您具备若干危险因素，需进一步客观检查确认。',
      },
      {
        min: 5,
        max: 8,
        level: '睡眠呼吸暂停高风险',
        color: '#e53e3e',
        diagnosis: '本次 STOP-BANG 总分 5-8 分，提示高风险。',
        suggestion: '建议尽快至睡眠专科就诊并完成睡眠监测；如合并高血压、心律失常需同步处理。',
        interpretation: '多项危险因素同时存在，睡眠呼吸暂停可能性较高。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* IGDS9-SF：9 条目，1-5，总分 9-45                                   */
/* ------------------------------------------------------------------ */

const IGDS_QUESTIONS = [
  '您是否过度专注于游戏（总想着游戏、即使没玩也在计划下一次游戏）',
  '当不能玩游戏或试图减少游戏时，您是否感到烦躁、焦虑或不安',
  '您是否需要花越来越多的时间玩游戏，才能获得满足感',
  '您是否曾尝试控制或减少游戏，但未能成功',
  '您是否因游戏而减少或放弃其他兴趣、娱乐或社交活动',
  '即使知道游戏带来负面后果（如睡眠不足、学业下降、人际冲突），您是否仍继续游戏',
  '您是否曾对家人、朋友或其他人隐瞒或谎报自己玩游戏的程度',
  '您是否用游戏来逃避或缓解负面情绪（如无助、内疚、焦虑、抑郁）',
  '您是否因游戏而危及或失去重要的人际关系、工作、学业或职业机会',
];

const igds: ScaleConfig = {
  key: 'igds9-sf',
  sourceNote:
    '题本来源：网络游戏障碍量表简版 IGDS9-SF（Pontes & Griffiths 2015）公开版，9 条目对应 DSM-5 九条标准，按过去 12 个月 1-5 频率评分，总分 9-45。分级：9-20 无/低、21-31 中度关注、32-36 疑似游戏障碍、37-45 高度疑似（中国样本界值 32，Qin 等 2020）。',
  name: '网络游戏障碍量表简版（IGDS9-SF）（自评）',
  category: 'addiction',
  total: 9,
  optionType: 'item',
  options: [],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vhclsabq_ve_miaoda',
  price: 60,
  briefIntro: '按 DSM-5 九条标准筛查游戏障碍，9 条目，约 2 分钟',
  intro:
    '指导语：请回想过去 12 个月的 gaming（含手机、电脑、主机游戏）情况，判断下列描述出现的频率。1 = 从不，2 = 很少，3 = 有时，4 = 经常，5 = 总是。',
  questions: IGDS_QUESTIONS,
  items: choiceItems(IGDS_QUESTIONS, FREQ_1_5),
  scoreRule: {
    maxScore: 45,
    levels: [
      {
        min: 9,
        max: 20,
        level: '游戏行为无明显问题',
        color: '#38a169',
        diagnosis: '本次 IGDS9-SF 总分 9-20 分，未达问题性游戏筛查界值。',
        suggestion: '保持既有作息与社交安排；如游戏时间明显挤占睡眠或学业，可自行记录一周游戏日志。',
        interpretation: '您报告的游戏相关症状较少，尚未形成失控或显著功能损害的模式。',
      },
      {
        min: 21,
        max: 31,
        level: '中度关注',
        color: '#d69e2e',
        diagnosis: '本次 IGDS9-SF 总分 21-31 分，提示对游戏存在中度关注。',
        suggestion: '建议设定固定游戏时段、把设备移出卧室，并保留线下社交与运动；4-8 周后复评。',
        interpretation: '游戏已占据较多心理空间，但破坏性标准尚未强烈成立，属可干预阶段。',
      },
      {
        min: 32,
        max: 36,
        level: '疑似游戏障碍',
        color: '#dd6b20',
        diagnosis: '本次 IGDS9-SF 总分 32-36 分，达到中国样本推荐的筛查界值，疑似游戏障碍。',
        suggestion: '建议至精神心理科或成瘾门诊评估，明确功能损害程度并制定干预计划。',
        interpretation: '多数核心标准已达到“有时”以上，游戏可能已影响学习、工作或人际关系。',
      },
      {
        min: 37,
        max: 45,
        level: '高度疑似游戏障碍',
        color: '#e53e3e',
        diagnosis: '本次 IGDS9-SF 总分 37-45 分，高度疑似游戏障碍。',
        suggestion: '建议尽快专科面诊，评估共病（抑郁、焦虑、注意力问题）并制定综合干预；必要时家庭参与。',
        interpretation: '九条标准多数达到高频水平，功能损害明显，需专业治疗。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* ACE：10 条目，是/否，总分 0-10（18 岁前经历）                        */
/* ------------------------------------------------------------------ */

const ACE_QUESTIONS = [
  '父母或其他家中成年人是否经常辱骂、侮辱或贬低您',
  '是否经常有人推搡、抓扯、掌掴或向您投掷东西，或打得您留下伤痕',
  '是否有人以性方式触碰或抚摸您，或要求您以性方式触碰他/她',
  '您是否经常感到家中没有人爱您、认为您不重要或不希望您在家',
  '您是否经常感到没有足够的食物、不得不穿脏衣服，或没有大人保护您',
  '您的父母是否分居或离婚',
  '您的母亲或继母是否经常被推搡、抓扯、掌掴或遭投掷东西',
  '您是否曾与酗酒或吸毒的人同住',
  '家庭成员是否患有抑郁症、精神疾病或曾尝试自杀',
  '家庭成员是否曾入狱',
];

const ACE_QUESTIONS_REVERSED: number[] = [];

const ace: ScaleConfig = {
  key: 'ace',
  sourceNote:
    '题本来源：童年不良经历问卷 ACE（Felitti 等 1998）公开 10 条版本，回顾 18 岁前经历，是/否作答，总分 0-10。分级：0 无、1-3 低、4-6 中、7-10 高；≥4 分与成年后多种身心疾病风险升高相关。',
  name: '童年不良经历问卷（ACE）（自评）',
  category: 'stress',
  total: 10,
  optionType: 'yesno',
  options: ['否', '是'],
  coverImage:
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vfcstqao_ve_miaoda',
  price: 70,
  briefIntro: '回顾 18 岁前的成长经历，评估童年逆境暴露，10 条是非题',
  intro:
    '指导语：下列问题涉及您 18 岁以前的经历。请按当时实际情况回答“是”或“否”。如不愿回答某题，可跳过；作答可能引起不适，必要时请暂停并与信任的人交流。',
  questions: ACE_QUESTIONS,
  items: choiceItems(ACE_QUESTIONS, YES_NO, ACE_QUESTIONS_REVERSED),
  scoreRule: {
    maxScore: 10,
    levels: [
      {
        min: 0,
        max: 0,
        level: '未见童年不良经历',
        color: '#38a169',
        diagnosis: '本次 ACE 总分 0 分，未报告明确的童年不良经历。',
        suggestion: '无需特别处理；如仍有成长相关困扰，可在心理治疗中进一步探讨。',
        interpretation: '您未报告所列逆境条目。',
      },
      {
        min: 1,
        max: 3,
        level: '童年逆境暴露较低',
        color: '#d69e2e',
        diagnosis: '本次 ACE 总分 1-3 分，存在少量童年逆境暴露。',
        suggestion: '可关注压力应对与睡眠；如相关记忆影响当前情绪，可考虑心理支持。',
        interpretation: '您报告了少量逆境条目，总体风险负荷不高，但仍需结合当前功能评估。',
      },
      {
        min: 4,
        max: 6,
        level: '童年逆境暴露中等',
        color: '#dd6b20',
        diagnosis: '本次 ACE 总分 4-6 分，童年逆境负荷中等，与成年后身心疾病风险升高相关。',
        suggestion: '建议在精神心理科就诊时主动说明成长经历，评估抑郁、焦虑、创伤相关症状。',
        interpretation: '多项逆境在成长阶段并存，可能影响压力调节与人际模式。',
      },
      {
        min: 7,
        max: 10,
        level: '童年逆境暴露较高',
        color: '#e53e3e',
        diagnosis: '本次 ACE 总分 7-10 分，童年逆境负荷较高。',
        suggestion: '建议尽快接受专业评估与创伤知情治疗；合并物质使用、自伤风险时优先处理。',
        interpretation: '成长阶段经历多重逆境，需系统评估并建立稳定支持。',
      },
    ],
  },
};

export const PUBLIC_SCALE_BANKS = {
  spin,
  sias,
  bhs,
  mspss,
  iri,
  'stop-bang': stopBang,
  'igds9-sf': igds,
  ace,
};
