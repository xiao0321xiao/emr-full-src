export interface DiagnosisCombo {
  baseName: string;
  icd10?: string;
  icd11?: string;
  aliases?: string[];
  episodeTypes?: string[];
  severity?: string[];
  subtypes?: string[];
  specifiers?: string[];
  courses?: string[];
  namePattern: (opts: {
    episodeType?: string;
    severity?: string;
    subtype?: string;
    specifiers?: string[];
    course?: string;
  }) => string;
}

const SPECIFIERS_PSYCHOTIC = [
  '不伴有精神病性症状',
  '伴有精神病性症状',
];
const SPECIFIERS_MOOD_FEATURES = [
  '伴忧郁特征',
  '伴非典型特征',
  '伴紧张症',
  '伴围产期发作',
  '伴季节性模式',
  '伴焦虑特质',
  '伴混合特征',
];
const SEVERITY_3 = ['轻度', '中度', '重度'];
const SEVERITY_4 = ['轻度', '中度', '重度', '极重度'];

function buildBipolarName(
  type: 'I' | 'II' | '其他',
  opts: { episodeType?: string; specifiers?: string[] },
): string {
  const { episodeType, specifiers } = opts;
  if (!episodeType) {
    return type === 'I'
      ? '双相情感障碍 I 型'
      : type === 'II'
        ? '双相情感障碍 II 型'
        : '双相情感障碍';
  }
  const specStr =
    specifiers && specifiers.length > 0
      ? specifiers.filter((s) => s !== '伴混合特征').join('、')
      : '';
  const prefix =
    type === 'I' ? '双相情感障碍，目前为' : type === 'II' ? '双相情感障碍 II 型，目前为' : '双相情感障碍，目前为';
  return `${prefix}${specStr ? specStr + '的' : ''}${episodeType}`;
}

export const DIAGNOSIS_COMBO_OPTIONS: Record<string, DiagnosisCombo> = {
  // ============ 精神分裂症谱系 ============
  schizophrenia: {
    baseName: '精神分裂症',
    icd10: 'F20.9',
    icd11: '6A20',
    aliases: ['分裂症', '精神病', '精神分裂'],
    subtypes: [
      '偏执型',
      '青春型（紊乱型）',
      '紧张型',
      '未分化型',
      '残留型',
      '单纯型',
    ],
    courses: ['首次发作', '多次发作', '持续性'],
    specifiers: ['伴抑郁症状', '伴强迫症状', '伴阴性症状为主'],
    namePattern: ({ subtype, course, specifiers }) => {
      const parts: string[] = ['精神分裂症'];
      if (subtype) parts.push(subtype);
      if (course) parts.push(course);
      if (specifiers && specifiers.length > 0) {
        parts.push(specifiers.join('、'));
      }
      return parts.join('，');
    },
  },
  'schizoaffective-disorder': {
    baseName: '分裂情感性障碍',
    icd10: 'F25.9',
    icd11: '6A21',
    subtypes: ['躁狂型', '抑郁型', '混合型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '分裂情感性障碍';
      return `分裂情感性障碍，${subtype}`;
    },
  },
  'delusional-disorder': {
    baseName: '妄想性障碍',
    icd10: 'F22.0',
    icd11: '6A24',
    aliases: ['偏执性精神病'],
    subtypes: ['钟情型', '夸大型', '嫉妒型', '被害型', '躯体型', '混合型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '妄想性障碍';
      return `妄想性障碍，${subtype}`;
    },
  },
  'brief-psychotic-disorder': {
    baseName: '急性短暂性精神病性障碍',
    icd10: 'F23',
    icd11: '6A23',
    subtypes: ['多形性', '精神分裂症样', '伴急性应激'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '急性短暂性精神病性障碍';
      return `急性短暂性精神病性障碍，${subtype}`;
    },
  },
  'schizophreniform-disorder': {
    baseName: '分裂样精神障碍',
    icd10: 'F20.8',
    icd11: '6A22',
    namePattern: () => '分裂样精神障碍',
  },
  'schizotypal-personality-disorder': {
    baseName: '分裂型人格障碍',
    icd10: 'F21',
    icd11: '6A22',
    namePattern: () => '分裂型人格障碍',
  },
  catatonia: {
    baseName: '紧张症',
    icd10: 'F06.1',
    icd11: '6A41',
    namePattern: () => '紧张症',
  },
  'delusional-disorder-induced': {
    baseName: '感应性妄想性障碍',
    icd10: 'F24',
    icd11: '6A25',
    namePattern: () => '感应性妄想性障碍',
  },

  // ============ 双相及相关障碍 ============
  'bipolar-i-disorder': {
    baseName: '双相 I 型障碍',
    icd10: 'F31.9',
    icd11: '6A60',
    aliases: ['双相情感障碍', '躁郁症', '双相障碍'],
    episodeTypes: [
      '躁狂发作',
      '轻躁狂发作',
      '混合发作',
      '重度抑郁发作',
      '中度抑郁发作',
      '轻度抑郁发作',
      '缓解期',
    ],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES, '快速循环型'],
    namePattern: (opts) => buildBipolarName('I', opts),
  },
  'bipolar-ii-disorder': {
    baseName: '双相 II 型障碍',
    icd10: 'F31.8',
    icd11: '6A61',
    aliases: ['双相 II 型', '二型双相'],
    episodeTypes: [
      '轻躁狂发作',
      '重度抑郁发作',
      '中度抑郁发作',
      '轻度抑郁发作',
      '缓解期',
    ],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES, '快速循环型'],
    namePattern: (opts) => buildBipolarName('II', opts),
  },
  'cyclothymic-disorder': {
    baseName: '环性心境障碍',
    icd10: 'F34.0',
    icd11: '6A62',
    namePattern: () => '环性心境障碍',
  },
  'mixed-episode': {
    baseName: '混合发作',
    icd10: 'F31.6',
    icd11: '6A60.4',
    namePattern: () => '双相情感障碍，混合发作',
  },

  // ============ 抑郁障碍 ============
  'major-depressive-disorder': {
    baseName: '重性抑郁障碍',
    icd10: 'F32.9',
    icd11: '6A70',
    aliases: ['抑郁症', '抑郁发作', '重度抑郁'],
    episodeTypes: ['单次发作', '反复发作'],
    severity: ['轻度', '中度', '重度'],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES],
    namePattern: ({ episodeType, severity, specifiers }) => {
      if (severity) {
        const specStr =
          specifiers && specifiers.length > 0
            ? specifiers.filter((s) => SPECIFIERS_PSYCHOTIC.includes(s) || s.startsWith('伴')).slice(0, 2).join('、')
            : '';
        const rec = episodeType === '反复发作' ? '复发性抑郁障碍' : '抑郁发作';
        return `${rec}，${severity}${specStr ? '，' + specStr : ''}`;
      }
      if (episodeType === '反复发作') return '复发性抑郁障碍';
      return '重性抑郁障碍';
    },
  },
  'persistent-depressive-disorder': {
    baseName: '持续性抑郁障碍',
    icd10: 'F34.1',
    icd11: '6A72',
    aliases: ['恶劣心境', '心境恶劣'],
    subtypes: ['恶劣心境', '持续性抑郁障碍'],
    namePattern: ({ subtype }) => {
      if (subtype && subtype === '恶劣心境') return '恶劣心境（持续性抑郁障碍）';
      return '持续性抑郁障碍';
    },
  },
  'disruptive-mood-dysregulation-disorder': {
    baseName: '破坏性心境失调障碍',
    icd10: 'F93.8',
    icd11: '6A75',
    namePattern: () => '破坏性心境失调障碍',
  },
  'premenstrual-dysphoric-disorder': {
    baseName: '经前期烦躁障碍',
    icd10: 'N94.3',
    icd11: '6A73',
    namePattern: () => '经前期烦躁障碍',
  },
  'perinatal-depression': {
    baseName: '围产期抑郁',
    icd10: 'F32.0',
    icd11: '6A70',
    namePattern: () => '围产期抑郁发作',
  },
  'postpartum-depression': {
    baseName: '产后抑郁',
    icd10: 'F53.0',
    icd11: '6A70',
    namePattern: () => '产后抑郁发作',
  },
  'seasonal-affective-disorder': {
    baseName: '季节性情感障碍',
    icd10: 'F33.9',
    icd11: '6A70',
    namePattern: () => '季节性情感障碍',
  },

  // ============ 焦虑障碍 ============
  'generalized-anxiety-disorder': {
    baseName: '广泛性焦虑障碍',
    icd10: 'F41.1',
    icd11: '6B00',
    aliases: ['焦虑症', '广泛焦虑', 'GAD', '慢性焦虑'],
    severity: SEVERITY_3,
    specifiers: ['伴失眠症状', '伴躯体症状'],
    namePattern: ({ severity, specifiers }) => {
      const base = '广泛性焦虑障碍';
      const se = severity ? `，${severity}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${se}${sp}`;
    },
  },
  'panic-disorder': {
    baseName: '惊恐障碍',
    icd10: 'F41.0',
    icd11: '6B01',
    aliases: ['惊恐发作', '急性焦虑', '恐慌发作'],
    specifiers: ['不伴场所恐惧', '伴场所恐惧'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) {
        return `惊恐障碍，${specifiers[0]}`;
      }
      return '惊恐障碍';
    },
  },
  agoraphobia: {
    baseName: '场所恐怖症',
    icd10: 'F40.0',
    icd11: '6B02',
    aliases: ['广场恐怖', '旷野恐怖'],
    namePattern: () => '场所恐怖症',
  },
  'social-anxiety-disorder': {
    baseName: '社交焦虑障碍',
    icd10: 'F40.1',
    icd11: '6B04',
    aliases: ['社交恐怖症', '社交焦虑', '见人恐怖'],
    subtypes: ['广泛型', '表演型（仅在公共场所讲话/表演）'],
    severity: SEVERITY_3,
    namePattern: ({ subtype, severity }) => {
      const base = '社交焦虑障碍';
      const st = subtype ? `，${subtype}` : '';
      const se = severity ? `，${severity}` : '';
      return `${base}${st}${se}`;
    },
  },
  'specific-phobia': {
    baseName: '特定恐怖症',
    icd10: 'F40.2',
    icd11: '6B03',
    aliases: ['特殊恐怖', '单纯恐怖'],
    subtypes: ['动物型', '自然环境型', '血液-注射-损伤型', '情境型', '其他型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '特定恐怖症';
      return `特定恐怖症（${subtype}）`;
    },
  },
  'separation-anxiety-disorder': {
    baseName: '分离焦虑障碍',
    icd10: 'F93.0',
    icd11: '6B05',
    namePattern: () => '分离焦虑障碍',
  },
  'selective-mutism': {
    baseName: '选择性缄默症',
    icd10: 'F94.0',
    icd11: '6B06',
    namePattern: () => '选择性缄默症',
  },
  'mixed-anxiety-depression': {
    baseName: '混合性焦虑抑郁障碍',
    icd10: 'F41.2',
    icd11: '6A74',
    aliases: ['焦虑抑郁混合状态'],
    namePattern: () => '混合性焦虑抑郁障碍',
  },

  // ============ 强迫及相关障碍 ============
  'obsessive-compulsive-disorder': {
    baseName: '强迫障碍',
    icd10: 'F42.9',
    icd11: '6B20',
    aliases: ['强迫症', 'OCD'],
    subtypes: ['以强迫思维为主', '以强迫行为为主', '混合型'],
    specifiers: ['自知力良好', '自知力一般', '自知力不良/缺失', '抽动相关'],
    namePattern: ({ subtype, specifiers }) => {
      const base = '强迫障碍';
      const st = subtype ? `，${subtype}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${st}${sp}`;
    },
  },
  'body-dysmorphic-disorder': {
    baseName: '躯体变形障碍',
    icd10: 'F45.2',
    icd11: '6B21',
    aliases: ['体象障碍'],
    namePattern: () => '躯体变形障碍',
  },
  'hoarding-disorder': {
    baseName: '囤积障碍',
    icd10: 'F42.8',
    icd11: '6B22',
    namePattern: () => '囤积障碍',
  },
  trichotillomania: {
    baseName: '拔毛癖（拔毛障碍）',
    icd10: 'F63.3',
    icd11: '6B23',
    aliases: ['拔毛症'],
    namePattern: () => '拔毛癖（拔毛障碍）',
  },
  excoriation: {
    baseName: '抓痕障碍（皮肤搔抓障碍）',
    icd10: 'L98.1',
    icd11: '6B24',
    aliases: ['抠皮症', '皮肤搔抓'],
    namePattern: () => '抓痕障碍（皮肤搔抓障碍）',
  },

  // ============ 创伤及应激相关障碍 ============
  'post-traumatic-stress-disorder': {
    baseName: '创伤后应激障碍',
    icd10: 'F43.1',
    icd11: '6B40',
    aliases: ['PTSD', '创伤后应激综合症'],
    courses: ['急性（3 个月内）', '慢性（3 个月以上）'],
    specifiers: ['伴解离症状', '延迟表达（6 个月后起病）'],
    namePattern: ({ course, specifiers }) => {
      const base = '创伤后应激障碍';
      const c = course ? `，${course}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${c}${sp}`;
    },
  },
  'acute-stress-disorder': {
    baseName: '急性应激障碍',
    icd10: 'F43.0',
    icd11: '6B41',
    aliases: ['急性应激反应', 'ASD'],
    namePattern: () => '急性应激障碍',
  },
  'adjustment-disorder': {
    baseName: '适应障碍',
    icd10: 'F43.2',
    icd11: '6B42',
    subtypes: [
      '伴抑郁情绪',
      '伴焦虑',
      '伴混合焦虑抑郁',
      '以行为紊乱为主',
      '以其他情绪紊乱为主',
      '混合情绪和行为紊乱',
    ],
    namePattern: ({ subtype }) => {
      if (!subtype) return '适应障碍';
      return `适应障碍，${subtype}`;
    },
  },
  'prolonged-grief-disorder': {
    baseName: '延长哀伤障碍',
    icd10: 'F43.8',
    icd11: '6B43',
    aliases: ['复杂性哀伤', '持续复杂丧亲障碍'],
    namePattern: () => '延长哀伤障碍',
  },
  'reactive-attachment-disorder': {
    baseName: '反应性依恋障碍',
    icd10: 'F94.1',
    icd11: '6B44',
    namePattern: () => '反应性依恋障碍',
  },

  // ============ 进食障碍 ============
  'anorexia-nervosa': {
    baseName: '神经性厌食',
    icd10: 'F50.0',
    icd11: '6B80',
    aliases: ['厌食症'],
    subtypes: ['限制型', '暴食-清除型'],
    severity: SEVERITY_4,
    namePattern: ({ subtype, severity }) => {
      const base = '神经性厌食';
      const st = subtype ? `，${subtype}` : '';
      const se = severity ? `，${severity}` : '';
      return `${base}${st}${se}`;
    },
  },
  'bulimia-nervosa': {
    baseName: '神经性贪食',
    icd10: 'F50.2',
    icd11: '6B81',
    aliases: ['贪食症'],
    severity: SEVERITY_4,
    namePattern: ({ severity }) => {
      if (!severity) return '神经性贪食';
      return `神经性贪食，${severity}`;
    },
  },
  'binge-eating-disorder': {
    baseName: '暴食障碍',
    icd10: 'F50.8',
    icd11: '6B82',
    aliases: ['暴食症'],
    severity: SEVERITY_4,
    namePattern: ({ severity }) => {
      if (!severity) return '暴食障碍';
      return `暴食障碍，${severity}`;
    },
  },
  'avoidant-restrictive-food-intake': {
    baseName: '回避性/限制性摄食障碍',
    icd10: 'F50.8',
    icd11: '6B83',
    aliases: ['回避摄食障碍'],
    namePattern: () => '回避性/限制性摄食障碍',
  },
  pica: {
    baseName: '异食癖',
    icd10: 'F98.3',
    icd11: '6B84',
    namePattern: () => '异食癖',
  },

  // ============ 神经发育障碍 ============
  'autism-spectrum-disorder': {
    baseName: '孤独症谱系障碍',
    icd10: 'F84.0',
    icd11: '6A02',
    aliases: ['自闭症', '孤独症', 'ASD'],
    severity: [
      '1 级（需要支持）',
      '2 级（需要大量支持）',
      '3 级（需要非常大量支持）',
    ],
    specifiers: ['伴智力障碍', '不伴智力障碍', '伴语言结构损害', '不伴语言结构损害'],
    namePattern: ({ severity, specifiers }) => {
      const base = '孤独症谱系障碍';
      const se = severity ? `，${severity}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${se}${sp}`;
    },
  },
  adhd: {
    baseName: '注意缺陷多动障碍',
    icd10: 'F90.0',
    icd11: '6A05',
    aliases: ['多动症', 'ADHD', '注意力缺陷'],
    subtypes: ['注意缺陷为主型', '多动冲动为主型', '混合型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '注意缺陷多动障碍';
      return `注意缺陷多动障碍，${subtype}`;
    },
  },
  'tic-disorder': {
    baseName: '抽动障碍',
    icd10: 'F95.9',
    icd11: '6A07',
    subtypes: ['短暂性抽动障碍', '慢性运动或发声抽动障碍', 'Tourette 综合征（发声与多种运动联合）'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '抽动障碍';
      return subtype;
    },
  },
  'specific-learning-disorder': {
    baseName: '特定学习障碍',
    icd10: 'F81.9',
    icd11: '6A03',
    subtypes: ['阅读障碍', '拼写障碍', '数学障碍', '书面表达障碍'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '特定学习障碍';
      return `特定学习障碍（${subtype}）`;
    },
  },
  'intellectual-disability': {
    baseName: '智力发育障碍',
    icd10: 'F79',
    icd11: '6A00',
    aliases: ['智力障碍', '精神发育迟滞', '智障'],
    severity: ['轻度', '中度', '重度', '极重度'],
    specifiers: ['伴行为紊乱', '不伴行为紊乱'],
    namePattern: ({ severity, specifiers }) => {
      const base = severity ? `智力发育障碍（${severity}）` : '智力发育障碍';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `${base}${sp}`;
    },
  },
  'global-developmental-delay': {
    baseName: '全面发育迟缓',
    icd10: 'F88',
    icd11: '6A01',
    namePattern: () => '全面发育迟缓',
  },

  // ============ 物质相关及成瘾障碍 ============
  'alcohol-use-disorder': {
    baseName: '酒精使用障碍',
    icd10: 'F10.2',
    icd11: '6C40',
    aliases: ['酒依赖', '酒精依赖', '酒精中毒', '酒瘾'],
    subtypes: ['有害使用', '依赖综合征', '急性中毒', '戒断状态', '伴有谵妄的戒断', '精神病性障碍'],
    severity: ['轻度（2-3 项）', '中度（4-5 项）', '重度（6 项以上）'],
    specifiers: ['伴戒断症状', '不伴戒断症状', '伴中毒', '环境受限型'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const sub = subtype || '使用障碍';
      const se = severity ? `，${severity}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `酒精所致精神和行为障碍（${sub}）${se}${sp}`;
    },
  },
  'cannabis-use-disorder': {
    baseName: '大麻使用障碍',
    icd10: 'F12.2',
    icd11: '6C41',
    subtypes: ['有害使用', '依赖综合征', '急性中毒', '精神病性障碍'],
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `大麻所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'opioid-use-disorder': {
    baseName: '阿片类物质使用障碍',
    icd10: 'F11.2',
    icd11: '6C42',
    aliases: ['海洛因依赖', '阿片依赖'],
    subtypes: ['有害使用', '依赖综合征', '急性中毒', '戒断状态'],
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `阿片类物质所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'sedative-use-disorder': {
    baseName: '镇静催眠药使用障碍',
    icd10: 'F13.2',
    icd11: '6C44',
    aliases: ['安定依赖', '安眠药依赖'],
    subtypes: ['有害使用', '依赖综合征', '急性中毒', '戒断状态'],
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `镇静催眠药所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'stimulant-use-disorder': {
    baseName: '兴奋剂使用障碍',
    icd10: 'F14.2',
    icd11: '6C45',
    aliases: ['冰毒依赖', '可卡因依赖'],
    subtypes: ['有害使用', '依赖综合征', '急性中毒', '精神病性障碍'],
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `兴奋剂所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'tobacco-use-disorder': {
    baseName: '烟草使用障碍',
    icd10: 'F17.2',
    icd11: '6C47',
    aliases: ['尼古丁依赖', '烟瘾'],
    subtypes: ['依赖综合征', '有害使用'],
    namePattern: ({ subtype }) => {
      return `烟草使用障碍（${subtype || '依赖'}）`;
    },
  },
  'gambling-disorder': {
    baseName: '赌博障碍',
    icd10: 'F63.0',
    icd11: '6C50',
    aliases: ['病理性赌博', '赌瘾'],
    namePattern: () => '赌博障碍',
  },

  // ============ 神经认知障碍 ============
  delirium: {
    baseName: '谵妄',
    icd10: 'F05',
    icd11: '6D70',
    aliases: ['急性脑病综合征', '意识障碍'],
    specifiers: ['伴活动增多', '伴活动减少', '混合性'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `谵妄，${specifiers[0]}`;
      return '谵妄';
    },
  },
  'neurocognitive-disorder-major': {
    baseName: '重度神经认知障碍（痴呆）',
    icd10: 'F00-F09',
    icd11: '6D80',
    aliases: ['痴呆', '老年痴呆'],
    subtypes: [
      '阿尔茨海默病所致',
      '血管性',
      '路易体病所致',
      '额颞叶变性所致',
      '创伤性脑损伤所致',
      '物质/药物所致',
      'HIV 感染所致',
    ],
    specifiers: ['伴行为症状', '不伴行为症状'],
    namePattern: ({ subtype, specifiers }) => {
      const cause = subtype || '未特定原因';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `重度神经认知障碍（${cause}）${sp}`;
    },
  },
  'neurocognitive-disorder-mild': {
    baseName: '轻度神经认知障碍',
    icd10: 'F08',
    icd11: '6D71',
    subtypes: ['阿尔茨海默病型', '血管性', '路易体型', '额颞叶型', '创伤性脑损伤所致'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '轻度神经认知障碍';
      return `轻度神经认知障碍（${subtype}）`;
    },
  },

  // ============ 人格障碍 ============
  'personality-disorder-paranoid': {
    baseName: '偏执型人格障碍',
    icd10: 'F60.0',
    icd11: '6D10',
    namePattern: () => '偏执型人格障碍（A 簇）',
  },
  'personality-disorder-schizoid': {
    baseName: '分裂样人格障碍',
    icd10: 'F60.1',
    icd11: '6D10',
    namePattern: () => '分裂样人格障碍（A 簇）',
  },
  'personality-disorder-antisocial': {
    baseName: '反社会型人格障碍',
    icd10: 'F60.2',
    icd11: '6D11',
    aliases: ['社交紊乱型人格'],
    namePattern: () => '反社会型人格障碍（B 簇）',
  },
  'personality-disorder-borderline': {
    baseName: '边缘型人格障碍',
    icd10: 'F60.3',
    icd11: '6D11',
    aliases: ['情绪不稳型人格障碍'],
    namePattern: () => '边缘型人格障碍（B 簇）',
  },
  'personality-disorder-histrionic': {
    baseName: '表演型人格障碍',
    icd10: 'F60.4',
    icd11: '6D11',
    namePattern: () => '表演型人格障碍（B 簇）',
  },
  'personality-disorder-narcissistic': {
    baseName: '自恋型人格障碍',
    icd10: 'F60.8',
    icd11: '6D11',
    namePattern: () => '自恋型人格障碍（B 簇）',
  },
  'personality-disorder-avoidant': {
    baseName: '回避型人格障碍',
    icd10: 'F60.6',
    icd11: '6D12',
    aliases: ['焦虑回避型人格'],
    namePattern: () => '回避型人格障碍（C 簇）',
  },
  'personality-disorder-dependent': {
    baseName: '依赖型人格障碍',
    icd10: 'F60.7',
    icd11: '6D12',
    namePattern: () => '依赖型人格障碍（C 簇）',
  },
  'personality-disorder-ocpd': {
    baseName: '强迫型人格障碍',
    icd10: 'F60.5',
    icd11: '6D12',
    aliases: ['强迫性人格'],
    namePattern: () => '强迫型人格障碍（C 簇）',
  },

  // ============ 躯体症状及相关障碍 ============
  'somatic-symptom-disorder': {
    baseName: '躯体症状障碍',
    icd10: 'F45.0',
    icd11: '6B25',
    aliases: ['躯体化障碍'],
    specifiers: ['以疼痛为主', '以躯体外观关注为主', '伴疾病焦虑'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `躯体症状障碍，${specifiers[0]}`;
      return '躯体症状障碍';
    },
  },
  'illness-anxiety-disorder': {
    baseName: '疾病焦虑障碍',
    icd10: 'F45.2',
    icd11: '6B26',
    aliases: ['疑病症', '健康焦虑'],
    namePattern: () => '疾病焦虑障碍',
  },
  'conversion-disorder': {
    baseName: '转换障碍（功能性神经症状障碍）',
    icd10: 'F44.4-F44.7',
    icd11: '6B27',
    aliases: ['癔症', '歇斯底里'],
    subtypes: ['运动症状型', '感觉症状型', '癫痫样发作型', '混合型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '转换障碍（功能性神经症状障碍）';
      return `转换障碍（${subtype}）`;
    },
  },
  'factitious-disorder': {
    baseName: '做作性障碍',
    icd10: 'F68.1',
    icd11: '6B28',
    aliases: ['Munchausen 综合征', '装病'],
    namePattern: () => '做作性障碍',
  },

  // ============ 分离性障碍 ============
  'dissociative-identity-disorder': {
    baseName: '分离性身份障碍',
    icd10: 'F44.81',
    icd11: '6B60',
    aliases: ['多重人格', '双重人格'],
    namePattern: () => '分离性身份障碍',
  },
  'dissociative-amnesia': {
    baseName: '分离性遗忘症',
    icd10: 'F44.0',
    icd11: '6B61',
    aliases: ['心因性遗忘', '癔症性遗忘'],
    specifiers: ['伴分离性漫游', '不伴漫游'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `分离性遗忘症，${specifiers[0]}`;
      return '分离性遗忘症';
    },
  },
  'depersonalization-derealization': {
    baseName: '人格解体-现实解体障碍',
    icd10: 'F48.1',
    icd11: '6B62',
    namePattern: () => '人格解体-现实解体障碍',
  },

  // ============ 睡眠-觉醒障碍 ============
  'insomnia-disorder': {
    baseName: '失眠障碍',
    icd10: 'F51.0',
    icd11: '7A00',
    aliases: ['失眠', '入睡困难', '睡眠障碍'],
    specifiers: ['伴共病', '不伴共病'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `失眠障碍，${specifiers[0]}`;
      return '失眠障碍';
    },
  },
  'hypersomnolence-disorder': {
    baseName: '嗜睡障碍',
    icd10: 'F51.1',
    icd11: '7A01',
    namePattern: () => '嗜睡障碍',
  },
  narcolepsy: {
    baseName: '发作性睡病',
    icd10: 'G47.4',
    icd11: '7A02',
    specifiers: ['伴猝倒（1 型）', '不伴猝倒（2 型）'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `发作性睡病，${specifiers[0]}`;
      return '发作性睡病';
    },
  },
  'obstructive-sleep-apnea': {
    baseName: '阻塞性睡眠呼吸暂停',
    icd10: 'G47.3',
    icd11: '7A10',
    aliases: ['OSA', '睡眠呼吸暂停', '打呼噜'],
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ severity }) => {
      if (!severity) return '阻塞性睡眠呼吸暂停';
      return `阻塞性睡眠呼吸暂停（${severity}）`;
    },
  },
  'circadian-rhythm-sleep-disorder': {
    baseName: '昼夜节律睡眠-觉醒障碍',
    icd10: 'G47.2',
    icd11: '7A04',
    subtypes: ['睡眠时相延迟型', '睡眠时相提前型', '不规律型', '倒班型', '时差型'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '昼夜节律睡眠-觉醒障碍';
      return `昼夜节律睡眠-觉醒障碍（${subtype}）`;
    },
  },
  nightmare: {
    baseName: '梦魇障碍',
    icd10: 'F51.5',
    icd11: '7B02',
    namePattern: () => '梦魇障碍',
  },
  'rbd-disorder': {
    baseName: '快速眼动睡眠行为障碍',
    icd10: 'G47.8',
    icd11: '7B03',
    aliases: ['RBD', 'REM 睡眠行为障碍'],
    namePattern: () => '快速眼动睡眠行为障碍（RBD）',
  },
  'restless-legs-syndrome': {
    baseName: '不宁腿综合征',
    icd10: 'G25.8',
    icd11: '7B05',
    aliases: ['不安腿综合征', 'RLS'],
    namePattern: () => '不宁腿综合征',
  },
  sleepwalking: {
    baseName: '睡行症',
    icd10: 'F51.3',
    icd11: '7B00',
    aliases: ['梦游'],
    namePattern: () => '睡行症',
  },

  // ============ 性功能失调 & 性别烦躁 ============
  'female-sexual-interest-arousal-disorder': {
    baseName: '女性性兴趣/唤起障碍',
    icd10: 'F52.2',
    icd11: 'HA01',
    namePattern: () => '女性性兴趣/唤起障碍',
  },
  'male-hypoactive-sexual-desire': {
    baseName: '男性性欲减退障碍',
    icd10: 'F52.0',
    icd11: 'HA00',
    namePattern: () => '男性性欲减退障碍',
  },
  'erectile-disorder': {
    baseName: '勃起功能障碍',
    icd10: 'F52.2',
    icd11: 'HA10',
    aliases: ['ED', '阳痿'],
    namePattern: () => '勃起功能障碍',
  },
  'premature-ejaculation': {
    baseName: '早泄（过早射精）',
    icd10: 'F52.4',
    icd11: 'HA20',
    namePattern: () => '早泄（过早射精）',
  },
  'female-orgasmic-disorder': {
    baseName: '女性性高潮障碍',
    icd10: 'F52.3',
    icd11: 'HA11',
    namePattern: () => '女性性高潮障碍',
  },
  'genito-pelvic-pain-penetration': {
    baseName: '生殖器-盆腔疼痛/插入障碍',
    icd10: 'F52.6',
    icd11: 'HA30',
    aliases: ['阴道痉挛', '性交疼痛', '性交困难'],
    namePattern: () => '生殖器-盆腔疼痛/插入障碍',
  },
  'gender-dysphoria': {
    baseName: '性别烦躁',
    icd10: 'F64.9',
    icd11: 'HA40',
    aliases: ['性别焦虑', '易性症', '性别认同障碍'],
    subtypes: ['儿童期', '青少年和成人期'],
    namePattern: ({ subtype }) => {
      if (!subtype) return '性别烦躁';
      return `性别烦躁（${subtype}）`;
    },
  },

  // ============ 破坏性、冲动控制和品行障碍 ============
  'oppositional-defiant-disorder': {
    baseName: '对立违抗性障碍',
    icd10: 'F91.3',
    icd11: '6C90',
    severity: ['轻度', '中度', '重度'],
    namePattern: ({ severity }) => {
      if (!severity) return '对立违抗性障碍';
      return `对立违抗性障碍（${severity}）`;
    },
  },
  'conduct-disorder': {
    baseName: '品行障碍',
    icd10: 'F91.9',
    icd11: '6C91',
    subtypes: ['儿童期起病型', '青少年期起病型', '未特定起病型'],
    specifiers: ['伴亲社会情绪（有限亲社会情感）', '不伴亲社会情绪'],
    namePattern: ({ subtype, specifiers }) => {
      const st = subtype || '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `品行障碍${st ? '（' + st + '）' : ''}${sp}`;
    },
  },
  'intermittent-explosive-disorder': {
    baseName: '间歇性暴怒障碍',
    icd10: 'F63.8',
    icd11: '6C70',
    aliases: ['阵发性暴怒'],
    namePattern: () => '间歇性暴怒障碍',
  },
  pyromania: {
    baseName: '纵火癖（病理性纵火）',
    icd10: 'F63.1',
    icd11: '6C72',
    aliases: ['放火癖'],
    namePattern: () => '纵火癖（病理性纵火）',
  },
  kleptomania: {
    baseName: '偷窃癖（病理性偷窃）',
    icd10: 'F63.2',
    icd11: '6C71',
    aliases: ['偷窃狂'],
    namePattern: () => '偷窃癖（病理性偷窃）',
  },

  // ============ 性欲倒错障碍 ============
  voyeuristic: {
    baseName: '窥阴症',
    icd10: 'F65.3',
    icd11: '6D30',
    namePattern: () => '窥阴症',
  },
  exhibitionistic: {
    baseName: '露阴症',
    icd10: 'F65.1',
    icd11: '6D31',
    namePattern: () => '露阴症',
  },
  frotteuristic: {
    baseName: '摩擦症',
    icd10: 'F65.8',
    icd11: '6D32',
    namePattern: () => '摩擦症',
  },
  'sexual-masochism': {
    baseName: '性受虐症',
    icd10: 'F65.5',
    icd11: '6D33',
    namePattern: () => '性受虐症',
  },
  'sexual-sadism': {
    baseName: '性施虐症',
    icd10: 'F65.5',
    icd11: '6D33',
    namePattern: () => '性施虐症',
  },
  pedophilic: {
    baseName: '恋童症',
    icd10: 'F65.4',
    icd11: '6D34',
    namePattern: () => '恋童症',
  },
  fetishistic: {
    baseName: '恋物症',
    icd10: 'F65.0',
    icd11: '6D35',
    namePattern: () => '恋物症',
  },
  transvestic: {
    baseName: '异装症（恋物性异装症）',
    icd10: 'F65.2',
    icd11: '6D36',
    namePattern: () => '异装症（恋物性异装症）',
  },
};

export interface DiagnosisCategoryGroup {
  key: string;
  name: string;
  diseaseKeys: string[];
}

export const DIAGNOSIS_CATEGORIES: DiagnosisCategoryGroup[] = [
  { key: 'psychotic', name: '精神分裂症谱系及其他精神病性障碍', diseaseKeys: [
    'schizophrenia', 'schizophreniform-disorder', 'schizotypal-personality-disorder',
    'delusional-disorder', 'brief-psychotic-disorder', 'delusional-disorder-induced',
    'schizoaffective-disorder', 'catatonia',
  ]},
  { key: 'bipolar', name: '双相及相关障碍', diseaseKeys: [
    'bipolar-i-disorder', 'bipolar-ii-disorder', 'cyclothymic-disorder', 'mixed-episode',
  ]},
  { key: 'depressive', name: '抑郁障碍', diseaseKeys: [
    'major-depressive-disorder', 'persistent-depressive-disorder',
    'disruptive-mood-dysregulation-disorder', 'premenstrual-dysphoric-disorder',
    'perinatal-depression', 'postpartum-depression', 'seasonal-affective-disorder',
  ]},
  { key: 'anxiety', name: '焦虑障碍', diseaseKeys: [
    'generalized-anxiety-disorder', 'panic-disorder', 'agoraphobia',
    'social-anxiety-disorder', 'specific-phobia', 'separation-anxiety-disorder',
    'selective-mutism', 'mixed-anxiety-depression',
  ]},
  { key: 'ocd', name: '强迫及相关障碍', diseaseKeys: [
    'obsessive-compulsive-disorder', 'body-dysmorphic-disorder', 'hoarding-disorder',
    'trichotillomania', 'excoriation',
  ]},
  { key: 'trauma', name: '创伤及应激相关障碍', diseaseKeys: [
    'post-traumatic-stress-disorder', 'acute-stress-disorder',
    'adjustment-disorder', 'prolonged-grief-disorder', 'reactive-attachment-disorder',
  ]},
  { key: 'eating', name: '进食障碍', diseaseKeys: [
    'anorexia-nervosa', 'bulimia-nervosa', 'binge-eating-disorder',
    'avoidant-restrictive-food-intake', 'pica',
  ]},
  { key: 'neurodevelopmental', name: '神经发育障碍', diseaseKeys: [
    'intellectual-disability', 'global-developmental-delay',
    'autism-spectrum-disorder', 'adhd', 'specific-learning-disorder', 'tic-disorder',
  ]},
  { key: 'substance', name: '物质相关及成瘾障碍', diseaseKeys: [
    'alcohol-use-disorder', 'cannabis-use-disorder', 'opioid-use-disorder',
    'sedative-use-disorder', 'stimulant-use-disorder',
    'tobacco-use-disorder', 'gambling-disorder',
  ]},
  { key: 'neurocognitive', name: '神经认知障碍', diseaseKeys: [
    'delirium', 'neurocognitive-disorder-mild', 'neurocognitive-disorder-major',
  ]},
  { key: 'personality', name: '人格障碍', diseaseKeys: [
    'personality-disorder-paranoid', 'personality-disorder-schizoid',
    'personality-disorder-antisocial', 'personality-disorder-borderline',
    'personality-disorder-histrionic', 'personality-disorder-narcissistic',
    'personality-disorder-avoidant', 'personality-disorder-dependent',
    'personality-disorder-ocpd',
  ]},
  { key: 'somatic', name: '躯体症状及相关障碍', diseaseKeys: [
    'somatic-symptom-disorder', 'illness-anxiety-disorder',
    'conversion-disorder', 'factitious-disorder',
  ]},
  { key: 'dissociative', name: '分离性障碍', diseaseKeys: [
    'dissociative-identity-disorder', 'dissociative-amnesia',
    'depersonalization-derealization',
  ]},
  { key: 'sleep', name: '睡眠-觉醒障碍', diseaseKeys: [
    'insomnia-disorder', 'hypersomnolence-disorder', 'narcolepsy',
    'obstructive-sleep-apnea', 'circadian-rhythm-sleep-disorder',
    'nightmare', 'sleepwalking', 'rbd-disorder', 'restless-legs-syndrome',
  ]},
  { key: 'sexual', name: '性功能失调及性别烦躁', diseaseKeys: [
    'male-hypoactive-sexual-desire', 'female-sexual-interest-arousal-disorder',
    'erectile-disorder', 'premature-ejaculation', 'female-orgasmic-disorder',
    'genito-pelvic-pain-penetration', 'gender-dysphoria',
  ]},
  { key: 'disruptive', name: '破坏性、冲动控制和品行障碍', diseaseKeys: [
    'oppositional-defiant-disorder', 'conduct-disorder',
    'intermittent-explosive-disorder', 'pyromania', 'kleptomania',
  ]},
  { key: 'paraphilic', name: '性欲倒错障碍', diseaseKeys: [
    'voyeuristic', 'exhibitionistic', 'frotteuristic',
    'sexual-masochism', 'sexual-sadism', 'pedophilic',
    'fetishistic', 'transvestic',
  ]},
];

export function getAllDiagnosisKeys(): string[] {
  return DIAGNOSIS_CATEGORIES.reduce(
    (acc, cat) => [...acc, ...cat.diseaseKeys],
    [] as string[],
  );
}

export function getDiagnosisCount(): number {
  return getAllDiagnosisKeys().length;
}

export function getCategoryCount(): number {
  return DIAGNOSIS_CATEGORIES.length;
}

export function getDiagnosisFullDisplay(
  diseaseKey: string,
  opts: {
    episodeType?: string;
    severity?: string;
    subtype?: string;
    specifiers?: string[];
    course?: string;
  } = {},
): string {
  const combo = DIAGNOSIS_COMBO_OPTIONS[diseaseKey];
  if (combo) {
    return combo.namePattern(opts);
  }
  return diseaseKey;
}

export function getIcd10(diseaseKey: string): string | undefined {
  return DIAGNOSIS_COMBO_OPTIONS[diseaseKey]?.icd10;
}

export function getIcd11(diseaseKey: string): string | undefined {
  return DIAGNOSIS_COMBO_OPTIONS[diseaseKey]?.icd11;
}
