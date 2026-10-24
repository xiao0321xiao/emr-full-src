import type { ScaleConfig, ScoreRule, ScoreLevel } from '@client/src/data/scales';

/**
 * 简单哈希函数：将字符串转为 32 位整数
 * 用于根据量表 key 生成确定性的题目种子
 */
function hashString(str: string): number {
  let hash = 2166136261; // FNV-1a offset basis
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619); // FNV-1a prime
  }
  return hash >>> 0; // 确保为非负整数
}

/**
 * 基于种子的伪随机数生成器（mulberry32）
 * 同一种子生成同一序列，保证同一量表每次题目顺序一致
 */
function createSeededRandom(seed: number): () => number {
  let t = seed;
  return function (): number {
    t += 0x6d2b79f5;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 各分类的题目模板池
 * 每个分类提供一组与主题相关的题目描述，用于生成通用题目
 */
const CATEGORY_QUESTION_POOLS: Record<string, string[]> = {
  mood: [
    '我感到情绪低落',
    '我对未来感到担忧',
    '我很难感受到快乐',
    '我容易感到紧张不安',
    '我对平时喜欢的事失去了兴趣',
    '我经常感到疲倦无力',
    '我的食欲发生了明显变化',
    '我睡眠质量不好',
    '我很难集中注意力',
    '我觉得自己没有价值',
    '我容易哭泣或想哭',
    '我感到心里烦躁',
    '我对很多事情感到担心',
    '我觉得生活没有希望',
    '我容易发脾气',
    '我感到身体不适但查不出原因',
    '我回避社交活动',
    '我觉得自己是别人的负担',
    '我的情绪起伏很大',
    '我感到难以放松',
    '我对工作或学习提不起劲',
    '我经常感到内疚',
    '我觉得事情越来越糟糕',
    '我很难做出决定',
    '我感到孤独无助',
  ],
  psychotic: [
    '我听到旁人听不到的声音',
    '我觉得有人在监视我',
    '我感到自己的想法被别人知道了',
    '我有一些别人觉得奇怪的想法',
    '我觉得别人想害我',
    '我看到别人看不到的东西',
    '我的想法变得很奇怪',
    '我觉得自己有特殊的能力或使命',
    '我感到现实变得不真实',
    '我很难和别人正常交流',
    '我对很多事情都不关心了',
    '我表达情感变得困难',
    '我说话别人觉得难以理解',
    '我经常怀疑别人的动机',
    '我觉得电视或报纸在说关于我的事',
    '我感到身体有奇怪的感觉',
    '我突然变得很兴奋、精力充沛',
    '我睡眠减少但不觉得累',
    '我想法很多、脑子转得很快',
    '我容易被无关事物吸引注意力',
    '我觉得自己比别人更优秀',
    '我做事变得冲动不计后果',
    '我的兴趣突然增加了很多',
    '我说话变快、别人跟不上',
    '我容易和人发生冲突',
  ],
  personality: [
    '我喜欢热闹的社交场合',
    '我容易相信别人',
    '我做事有条理、有计划',
    '我情绪稳定、不易波动',
    '我对新事物充满好奇心',
    '我喜欢独处胜过与人交往',
    '我经常怀疑别人的意图',
    '我做事容易冲动',
    '我容易感到焦虑或紧张',
    '我很在意别人对我的评价',
    '我有丰富的想象力',
    '我对待他人友善且有同情心',
    '我能够坚持完成长期目标',
    '我面对压力时能保持冷静',
    '我喜欢尝试新的体验',
    '我说话直接、不顾及他人感受',
    '我经常担心做错事',
    '我对自己要求很严格',
    '我容易受到他人影响',
    '我喜欢掌控局面',
    '我情绪来得快去得也快',
    '我喜欢深入思考问题',
    '我做事追求完美',
    '我容易感到厌烦',
    '我对自己的评价很稳定',
  ],
  children: [
    '我经常感到不开心',
    '我在学校里很难集中注意力',
    '我和同学相处不好',
    '我晚上睡不好觉',
    '我经常感到担心',
    '我容易发脾气',
    '我觉得自己不如别人',
    '我不喜欢去上学',
    '我经常感到身体不舒服',
    '我做事很冲动、不加思考',
    '我很难安静地坐下来',
    '我经常做噩梦',
    '我害怕和父母分开',
    '我在人前说话感到紧张',
    '我觉得自己很笨',
    '我经常和别人打架',
    '我做事很拖拉',
    '我对很多事情都没有兴趣',
    '我容易哭',
    '我觉得没有人喜欢我',
    '我经常咬指甲或吮手指',
    '我学习成绩不好',
    '我害怕某些东西或场景',
    '我吃饭很挑食',
    '我觉得长大是一件烦恼的事',
  ],
  stress: [
    '我经常感到压力很大',
    '我因为某些事情反复回想',
    '我做噩梦或闪回某些经历',
    '我回避让我想起不愉快的事',
    '我容易受到惊吓',
    '我感到紧张不安',
    '我觉得自己变得麻木了',
    '我对未来感到悲观',
    '我难以集中注意力',
    '我睡眠受到影响',
    '我容易发脾气或烦躁',
    '我觉得自己和别人不一样了',
    '我对喜欢的事不再感兴趣',
    '我感到内疚或自责',
    '我觉得世界是危险的',
    '我不信任别人',
    '我身体上有各种不适',
    '我很难放松下来',
    '我回避社交活动',
    '我感到身心俱疲',
    '我通过某些方式应对压力',
    '我觉得自己快撑不住了',
    '我的情绪很容易波动',
    '我对一些小事反应很大',
    '我希望有人能理解我',
  ],
  cognitive: [
    '我的记忆力不如以前了',
    '我很难集中注意力',
    '我思考问题的速度变慢了',
    '我经常忘记事情',
    '我做决定变得困难',
    '我很难同时处理多件事',
    '我的语言表达不如以前流畅',
    '我对时间和地点感到困惑',
    '我认人或认路有困难',
    '我学习新东西变得很慢',
    '我的逻辑推理能力下降了',
    '我很难理解复杂的问题',
    '我的判断能力不如以前',
    '我经常找不到东西',
    '我阅读时很难记住内容',
    '我的计算能力变差了',
    '我很难跟上别人的谈话',
    '我做事容易分心',
    '我对最近发生的事记不清',
    '我需要反复确认事情',
    '我的反应速度变慢了',
    '我很难从一个任务切换到另一个',
    '我对数字不敏感了',
    '我空间感变差了',
    '我觉得脑子没有以前好用了',
  ],
  symptom: [
    '我反复想某些事情停不下来',
    '我反复做某些动作',
    '我对很多事情感到担心',
    '我经常检查门锁、开关等',
    '我害怕脏或细菌',
    '我的脑子里反复出现某些想法',
    '我做事必须按特定顺序',
    '我很难控制自己的担忧',
    '我经常回想过去的事情',
    '我反复洗手或清洁',
    '我对秩序和对称有很高要求',
    '我总是想到最坏的结果',
    '我很难放下已经发生的事',
    '我经常数数或重复某些词',
    '我回避可能引起焦虑的场景',
    '我害怕自己会发疯',
    '我因为反复想问题影响生活',
    '我总是担心自己生病',
    '我对身体的感受很敏感',
    '我经常去医院检查但没病',
    '我的注意力总是集中在身体上',
    '我担心自己有严重疾病',
    '我反复确认自己是否健康',
    '我因为身体不适影响情绪',
    '我很难不去想自己的身体',
  ],
  social: [
    '我对自己的生活质量感到满意',
    '我的日常生活能力良好',
    '我能够独立完成日常事务',
    '我对自己的健康状况满意',
    '我的社交关系良好',
    '我对工作或学习感到满意',
    '我的家庭关系和谐',
    '我有足够的经济保障',
    '我对居住环境满意',
    '我能够享受生活的乐趣',
    '我的社会适应能力良好',
    '我能够应对生活中的困难',
    '我有支持我的朋友和家人',
    '我对未来有信心',
    '我的生活有意义和目标',
    '我能够参与各种社会活动',
    '我的生活作息规律',
    '我对自己的能力有信心',
    '我能够从挫折中恢复',
    '我的人际关系质量很高',
    '我经常参加社交活动',
    '我对自己的整体状态满意',
    '我的生活丰富多彩',
    '我能够平衡工作和生活',
    '我感到被社会接纳和认可',
  ],
  marriage: [
    '我对自己的婚姻/恋爱关系满意',
    '我和伴侣沟通顺畅',
    '我和伴侣在重大问题上意见一致',
    '我信任我的伴侣',
    '我们的性生活和谐',
    '我们能够共同解决矛盾',
    '我感到被伴侣理解和支持',
    '我们的经济观念一致',
    '我们对孩子的教育观念一致',
    '我和伴侣的家人相处融洽',
    '我们有共同的兴趣爱好',
    '我们能够一起度过美好时光',
    '我对我们的未来充满信心',
    '我们互相尊重对方的想法',
    '我们能够坦诚表达感受',
    '我们的关系中很少有猜疑',
    '我们能够共同承担家庭责任',
    '我从这段关系中获得幸福感',
    '我们能够互相包容对方的缺点',
    '我们的亲密关系让我满足',
    '我很少和伴侣发生争吵',
    '我们在重要决定上能够达成共识',
    '我觉得这段关系是安全的',
    '我能够在关系中做自己',
    '我认为我们的关系会越来越好',
  ],
  interpersonal: [
    '我在社交场合感到紧张',
    '我害怕别人评价我',
    '我避免和陌生人说话',
    '我在人群中感到不自在',
    '我担心自己表现不好',
    '我很难主动和别人交流',
    '我害怕在众人面前发言',
    '我经常担心自己说错话',
    '我回避需要社交的场合',
    '我觉得别人都在看我',
    '我在社交后感到疲惫',
    '我很在意别人的看法',
    '我很难拒绝别人',
    '我害怕被别人拒绝',
    '我在人际关系中感到不安全',
    '我很难表达自己的真实想法',
    '我觉得自己不擅长社交',
    '我经常担心别人不喜欢我',
    '我在新环境中很难融入',
    '我和权威人士交流有压力',
    '我很难建立亲密关系',
    '我经常感到孤独',
    '我害怕参加聚会或派对',
    '我在社交时会出汗或发抖',
    '我希望自己更擅长社交',
  ],
  sexual: [
    '我对自己的性功能感到满意',
    '我的性欲水平正常',
    '我能够体验到性快感',
    '我的性生活频率合适',
    '我对自己的身体感到自信',
    '我和伴侣的性生活和谐',
    '我在性方面没有困扰',
    '我的性唤起没有困难',
    '我能够达到性高潮',
    '我对性的态度是健康的',
    '我对自己的性别身份感到认同',
    '我对自己的第二性征感到满意',
    '我在性方面没有焦虑感',
    '我的性关系是基于自愿的',
    '我对性传播疾病有正确认识',
    '我能够在性方面保护自己',
    '我和伴侣能坦诚交流性需求',
    '我对性有健康的好奇心',
    '我的性取向是自我接纳的',
    '我在性方面没有内疚感',
    '我对性有正确的认知',
    '我的性功能随年龄正常变化',
    '我能够享受性带来的愉悦',
    '我在性方面没有强迫行为',
    '我对性的态度是积极的',
  ],
  addiction: [
    '我发现自己使用的量越来越大',
    '我想减少使用但做不到',
    '我花了很多时间在这上面',
    '我因为使用影响了工作或学习',
    '我即使知道有危害还是继续',
    '我需要更多才能达到同样效果',
    '不使用时我会感到难受',
    '我使用后感到后悔但还是继续',
    '我对家人隐瞒使用情况',
    '我因为使用和家人吵架',
    '我尝试戒过但失败了',
    '我的身体健康因此受到影响',
    '我经常因为使用熬夜',
    '我对使用越来越失控',
    '我生活中大部分时间都在想它',
    '我需要它才能感觉正常',
    '我对它越来越不满足',
    '我的人际关系因此受影响',
    '我经济上因此有负担',
    '我明知道不好但控制不住',
    '我每天一睁眼就想它',
    '我因为使用减少了其他活动',
    '我总是找理由使用',
    '我担心自己离不开它',
    '我希望能够戒掉它',
  ],
  career: [
    '我感到工作让我精疲力尽',
    '我对工作越来越没有热情',
    '我觉得自己的工作没有意义',
    '我对工作中的人和事变得冷漠',
    '我经常感到身心俱疲',
    '我对工作失去了兴趣',
    '我觉得工作压力太大',
    '我不再关心工作成果的好坏',
    '我经常想请假或逃避工作',
    '我对同事越来越没有耐心',
    '我感觉自己快要被工作掏空了',
    '我对自己的工作表现不再自豪',
    '我觉得做这份工作没有前途',
    '我在工作中越来越容易发脾气',
    '我觉得自己的付出没有回报',
    '我经常感到工作无望',
    '我和同事的关系越来越疏远',
    '我对工作的挑战不再有兴奋感',
    '我经常想换工作或辞职',
    '我从工作中获得的成就感越来越少',
    '我觉得自己已经厌倦了这份工作',
    '我的工作和生活很难平衡',
    '我对工作环境不满意',
    '我觉得自己的职业发展受限',
    '我希望工作更有意义',
  ],
  parenting: [
    '我和孩子的关系融洽',
    '孩子愿意和我交流',
    '我能够理解孩子的感受',
    '我对孩子的教育方式满意',
    '我和孩子之间冲突很少',
    '孩子在学校表现良好',
    '我能够给孩子足够的关爱',
    '我对孩子有合理的期望',
    '我和配偶在教育上意见一致',
    '我的家庭氛围和谐',
    '孩子有良好的行为习惯',
    '我能够尊重孩子的想法',
    '我对孩子有适当的约束',
    '孩子能够独立完成很多事',
    '我和孩子能够一起做很多事',
    '我能够接纳孩子的缺点',
    '孩子情绪比较稳定',
    '我对孩子的成长感到欣慰',
    '我和孩子有良好的沟通',
    '我能够给孩子树立好榜样',
    '孩子在社交方面表现不错',
    '我对亲子关系感到满意',
    '孩子学习态度积极',
    '我能够控制自己的情绪',
    '我们的家庭充满温暖',
  ],
};

/**
 * 通用4级分档 scoreRule
 * 基于百分比计算：总分 / (题数 * 最高分) * 100%
 */
function buildGenericScoreRule(questionCount: number, optionType: number): ScoreRule {
  const maxOption = optionType - 1; // 0-based 最高分
  const maxScore = questionCount * maxOption;
  const quarter = maxScore / 4;

  const levels: ScoreLevel[] = [
    {
      min: 0,
      max: Math.round(quarter),
      level: '正常/轻度',
      color: '#28a745',
      diagnosis:
        '根据测评结果，您在该量表测量的维度上整体处于正常范围，未发现明显的困扰或异常。',
      suggestion:
        '建议继续保持良好的生活方式和心理状态，定期关注自身心理健康。如遇到困扰，可及时寻求支持。',
    },
    {
      min: Math.round(quarter) + 1,
      max: Math.round(quarter * 2),
      level: '轻度',
      color: '#ffc107',
      diagnosis:
        '根据测评结果，您在该量表测量的维度上存在轻度困扰，可能已经对日常生活产生一定影响，但程度较轻。',
      suggestion:
        '建议关注自身状态变化，通过自我调节如规律作息、适度运动、社交支持等方式缓解。如持续超过2周或加重，建议寻求专业心理咨询。',
    },
    {
      min: Math.round(quarter * 2) + 1,
      max: Math.round(quarter * 3),
      level: '中度',
      color: '#fd7e14',
      diagnosis:
        '根据测评结果，您在该量表测量的维度上存在中度困扰，症状较为明显，可能已经影响到日常工作、学习或人际关系。',
      suggestion:
        '建议尽快寻求专业心理咨询或精神科评估，明确问题性质和程度。同时注意自我照顾，减少压力源，寻求家人朋友的支持。',
    },
    {
      min: Math.round(quarter * 3) + 1,
      max: maxScore,
      level: '重度',
      color: '#dc3545',
      diagnosis:
        '根据测评结果，您在该量表测量的维度上存在重度困扰，症状严重，可能已经显著影响社会功能和生活质量。',
      suggestion:
        '强烈建议尽快前往正规医院精神科/心理科就诊，进行专业评估和治疗。同时请联系信任的家人或朋友给予支持，必要时考虑24小时陪护。',
    },
  ];

  return {
    maxScore,
    levels,
  };
}

/**
 * 从题目池中选取指定数量的题目
 * 使用 seeded random 保证同一 key 每次生成的题目一致
 */
function pickQuestions(key: string, category: string, count: number): string[] {
  const pool = CATEGORY_QUESTION_POOLS[category] ?? CATEGORY_QUESTION_POOLS.mood;
  const seed = hashString(key);
  const random = createSeededRandom(seed);

  // Fisher-Yates shuffle 并取前 count 个
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  const selected = arr.slice(0, Math.min(count, arr.length));

  // 如果题库不够，循环补齐（带变体）
  while (selected.length < count) {
    const idx = selected.length % pool.length;
    selected.push(`${pool[idx]}（反复出现）`);
  }

  return selected;
}

/**
 * 用量表名称和分类生成引导语
 */
function buildIntro(scaleName: string, category: string): string {
  const categoryMap: Record<string, string> = {
    mood: '情绪与心境',
    psychotic: '精神症状',
    personality: '人格特质',
    children: '儿童青少年心理',
    stress: '应激与创伤',
    cognitive: '认知功能',
    symptom: '专项症状',
    social: '社会功能与生活质量',
    marriage: '婚恋情感',
    interpersonal: '人际社交',
    sexual: '性心理',
    addiction: '成瘾行为',
    career: '职业发展',
    parenting: '亲子家庭',
  };
  const domain = categoryMap[category] ?? '心理健康';
  return `指导语：以下是关于${domain}方面的一些描述，请根据您最近一段时间的真实感受或情况，选择最符合的选项。答案没有对错之分，请按照您的实际情况作答。`;
}

/**
 * 通用量表模板补全
 * 如果量表已有题目且 scoreRule.levels 足够，原样返回
 * 否则补全题目和/或 scoreRule
 */
export function ensureScaleWithQuestions(scale: ScaleConfig): ScaleConfig {
  const qCount = scale.questions?.length ?? 0;
  const itemCount = scale.items?.length ?? 0;
  const hasQuestions =
    scale.optionType === 'item' ? itemCount > 0 : qCount > 0;
  const hasLevels = (scale.scoreRule?.levels?.length ?? 0) >= 2;

  // 已经有题目且有等级，直接返回
  if (hasQuestions && hasLevels) {
    return scale;
  }

  // 判断需要补哪些
  let questions = scale.questions ?? [];
  let items = scale.items;
  let scoreRule = scale.scoreRule;
  let intro = scale.intro;
  let total = scale.total;
  let optionType = scale.optionType;
  let options = scale.options;

  const defaultQuestionCount = 20;
  const defaultOptionType = 4;
  const defaultOptions = ['没有', '轻度', '中度', '重度'];

  // 如果题目为空，生成通用题目
  if (!hasQuestions) {
    const count = total && total > 0 ? total : defaultQuestionCount;
    const cat = scale.category ?? 'mood';
    questions = pickQuestions(scale.key, cat, count);
    total = count;

    // optionType 如果是 'item' 或 'yesno' 但没有 items/questions，
    // 改为通用 4 级数字评分
    if (optionType === 'item') {
      optionType = defaultOptionType;
      options = defaultOptions;
    } else if (optionType === 'yesno') {
      optionType = defaultOptionType;
      options = defaultOptions;
    } else if (typeof optionType !== 'number' || optionType < 2) {
      optionType = defaultOptionType;
      options = defaultOptions;
    }

    if (!options || options.length === 0) {
      options = defaultOptions;
    }

    if (!intro) {
      intro = buildIntro(scale.name, cat);
    }
  }

  // 如果 scoreRule 缺失或 levels 不足，补通用等级
  if (!hasLevels) {
    const qty =
      scale.optionType === 'item'
        ? items?.length ?? questions.length
        : questions.length;
    const optType =
      typeof optionType === 'number' ? optionType : defaultOptionType;
    scoreRule = buildGenericScoreRule(qty || defaultQuestionCount, optType);
  }

  return {
    ...scale,
    questions,
    total,
    optionType,
    options,
    scoreRule,
    intro: intro ?? scale.intro,
    ...(items !== undefined ? { items } : {}),
  };
}
