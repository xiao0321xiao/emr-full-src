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
  icd10BySubtype?: Record<string, string>;
  icd10ByEpisodeType?: Record<string, string>;
  icd10BySeverity?: Record<string, string>;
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
    return '双相情感障碍';
  }
  const specStr =
    specifiers && specifiers.length > 0
      ? specifiers.filter((s) => s !== '伴混合特征').join('、')
      : '';
  return `双相情感障碍，目前为${specStr ? specStr + '的' : ''}${episodeType}`;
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
    icd10BySubtype: {
      '偏执型': 'F20.0',
      '青春型（紊乱型）': 'F20.1',
      '紧张型': 'F20.2',
      '未分化型': 'F20.3',
      '残留型': 'F20.5',
      '单纯型': 'F20.6',
    },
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
    aliases: ['分裂情感性精神病'],
    subtypes: ['躁狂型', '抑郁型', '混合型', '双相型'],
    icd10BySubtype: {
      '躁狂型': 'F25.0',
      '抑郁型': 'F25.1',
      '混合型': 'F25.2',
      '双相型': 'F25.9',
    },
    specifiers: ['不伴有精神病性症状', '伴有精神病性症状', '伴紧张症'],
    courses: ['首次发作', '反复发作'],
    namePattern: ({ subtype, course, specifiers }) => {
      const parts: string[] = ['分裂情感性障碍'];
      if (subtype) parts.push(subtype);
      if (course) parts.push(course);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'delusional-disorder': {
    baseName: '妄想性障碍',
    icd10: 'F22.0',
    icd11: '6A24',
    aliases: ['偏执性精神病', '妄想症'],
    subtypes: ['钟情型', '夸大型', '嫉妒型', '被害型', '躯体型', '混合型'],
    icd10BySubtype: {
      '钟情型': 'F22.000',
      '夸大型': 'F22.001',
      '嫉妒型': 'F22.002',
      '被害型': 'F22.003',
      '躯体型': 'F22.004',
      '混合型': 'F22.005',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '妄想性障碍';
      return `妄想性障碍，${subtype}`;
    },
  },
  'brief-psychotic-disorder': {
    baseName: '急性短暂性精神病性障碍',
    icd10: 'F23',
    icd11: '6A23',
    aliases: ['急性短暂性精神病', '短暂精神病性障碍'],
    subtypes: ['多形性', '精神分裂症样', '伴急性应激'],
    icd10BySubtype: {
      '多形性': 'F23.0',
      '精神分裂症样': 'F23.1',
      '伴急性应激': 'F23.2',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '急性短暂性精神病性障碍';
      return `急性短暂性精神病性障碍，${subtype}`;
    },
  },
  'schizophreniform-disorder': {
    baseName: '分裂样精神障碍',
    icd10: 'F20.8',
    icd11: '6A22',
    aliases: ['分裂样障碍', '精神分裂症样障碍', '分裂样精神病'],
    namePattern: () => '分裂样精神障碍',
  },
  'schizotypal-personality-disorder': {
    baseName: '分裂型人格障碍',
    icd10: 'F21',
    icd11: '6A22',
    aliases: ['分裂型人格', '类精神分裂型人格障碍', '分裂样人格障碍'],
    namePattern: () => '分裂型人格障碍',
  },
  catatonia: {
    baseName: '紧张症',
    icd10: 'F06.1',
    icd11: '6A41',
    aliases: ['紧张综合征', '卡塔托尼', '紧张症候群'],
    namePattern: () => '紧张症',
  },
  'delusional-disorder-induced': {
    baseName: '感应性妄想性障碍',
    icd10: 'F24',
    icd11: '6A25',
    aliases: ['感应性精神病', '感应性妄想症', '二联性精神病'],
    namePattern: () => '感应性妄想性障碍',
  },

  // ============ 双相及相关障碍 ============
  'bipolar-i-disorder': {
    baseName: '双相情感障碍 I 型',
    icd10: 'F31.9',
    icd11: '6A60',
    aliases: ['双相情感障碍', '躁郁症', '双相障碍', '双相 I 型障碍'],
    episodeTypes: [
      '躁狂发作',
      '轻躁狂发作',
      '混合发作',
      '重度抑郁发作',
      '中度抑郁发作',
      '轻度抑郁发作',
      '缓解期',
    ],
    subtypes: ['躁狂发作', '轻躁狂发作', '混合发作', '重性抑郁发作', '伴精神病性特征', '快速循环型'],
    severity: ['轻度', '中度', '重度'],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES, '快速循环型'],
    icd10ByEpisodeType: {
      '躁狂发作': 'F31.2',
      '轻躁狂发作': 'F31.0',
      '混合发作': 'F31.6',
      '重度抑郁发作': 'F31.5',
      '中度抑郁发作': 'F31.4',
      '轻度抑郁发作': 'F31.3',
      '缓解期': 'F31.7',
    },
    icd10BySubtype: {
      '躁狂发作': 'F31.2',
      '轻躁狂发作': 'F31.0',
      '混合发作': 'F31.6',
      '重性抑郁发作': 'F31.5',
      '伴精神病性特征': 'F31.5',
      '快速循环型': 'F31.8',
    },
    icd10BySeverity: {
      '轻度': 'F31.3',
      '中度': 'F31.4',
      '重度': 'F31.5',
    },
    namePattern: ({ episodeType, subtype, severity, specifiers }) => {
      const activeEpisode =
        episodeType ||
        (subtype && ['躁狂发作', '轻躁狂发作', '混合发作', '重性抑郁发作', '重度抑郁发作', '中度抑郁发作', '轻度抑郁发作'].includes(subtype)
          ? subtype
          : undefined);
      const featureParts: string[] = [];
      if (severity) featureParts.push(severity);
      if (specifiers && specifiers.length > 0) {
        featureParts.push(...specifiers.filter((s) => s !== '快速循环型'));
      }
      if (subtype === '快速循环型' || specifiers?.includes('快速循环型')) {
        featureParts.push('快速循环型');
      }
      const featureStr = featureParts.length > 0 ? featureParts.join('、') : '';
      if (!activeEpisode || activeEpisode === '缓解期') {
        const base = '双相情感障碍';
        const suffix = activeEpisode === '缓解期' ? '，目前为缓解期' : '';
        const feat = featureStr ? `，${featureStr}` : '';
        return `${base}${suffix}${feat}`;
      }
      return `双相情感障碍，目前为${featureStr ? featureStr + '的' : ''}${activeEpisode}`;
    },
  },
  'bipolar-ii-disorder': {
    baseName: '双相情感障碍 II 型',
    icd10: 'F31.8',
    icd11: '6A61',
    aliases: ['双相 II 型', '二型双相', '双相 II 型障碍'],
    episodeTypes: [
      '轻躁狂发作',
      '重度抑郁发作',
      '中度抑郁发作',
      '轻度抑郁发作',
      '缓解期',
    ],
    icd10ByEpisodeType: {
      '轻躁狂发作': 'F31.8',
      '重度抑郁发作': 'F31.8',
      '中度抑郁发作': 'F31.8',
      '轻度抑郁发作': 'F31.8',
      '缓解期': 'F31.8',
    },
    subtypes: ['轻躁狂发作', '重性抑郁发作', '快速循环型', '伴季节模式'],
    icd10BySubtype: {
      '轻躁狂发作': 'F31.800',
      '重性抑郁发作': 'F31.801',
      '快速循环型': 'F31.802',
      '伴季节模式': 'F31.803',
    },
    severity: ['轻度', '中度', '重度'],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES, '快速循环型'],
    namePattern: ({ episodeType, subtype, severity, specifiers }) => {
      const activeEpisode =
        episodeType ||
        (subtype && ['轻躁狂发作', '重性抑郁发作', '重度抑郁发作', '中度抑郁发作', '轻度抑郁发作'].includes(subtype)
          ? subtype
          : undefined);
      const featureParts: string[] = [];
      if (severity) featureParts.push(severity);
      if (specifiers && specifiers.length > 0) {
        featureParts.push(...specifiers.filter((s) => s !== '快速循环型' && s !== '伴季节模式'));
      }
      if (subtype === '快速循环型' || specifiers?.includes('快速循环型')) {
        featureParts.push('快速循环型');
      }
      if (subtype === '伴季节模式' || specifiers?.includes('伴季节模式')) {
        featureParts.push('伴季节模式');
      }
      const featureStr = featureParts.length > 0 ? featureParts.join('、') : '';
      if (!activeEpisode || activeEpisode === '缓解期') {
        const base = '双相情感障碍';
        const suffix = activeEpisode === '缓解期' ? '，目前为缓解期' : '';
        const feat = featureStr ? `，${featureStr}` : '';
        return `${base}${suffix}${feat}`;
      }
      return `双相情感障碍，目前为${featureStr ? featureStr + '的' : ''}${activeEpisode}`;
    },
  },
  'cyclothymic-disorder': {
    baseName: '环性心境障碍',
    icd10: 'F34.0',
    icd11: '6A62',
    aliases: ['环性心境', '环性情感障碍', '循环性心境障碍', '环性气质'],
    namePattern: () => '环性心境障碍',
  },
  'substance-induced-bipolar-disorder': {
    baseName: '物质/药物所致双相及相关障碍',
    icd10: 'F19',
    icd11: '6A6Z',
    aliases: ['物质所致双相障碍', '药物所致躁狂'],
    subtypes: [
      '酒精所致',
      '镇静催眠药所致',
      '兴奋剂所致',
      '致幻剂所致',
      '阿片类所致',
      '大麻所致',
      '其他物质所致',
    ],
    icd10BySubtype: {
      '酒精所致': 'F10.0',
      '镇静催眠药所致': 'F13.0',
      '兴奋剂所致': 'F14.0',
      '致幻剂所致': 'F16.0',
      '阿片类所致': 'F11.0',
      '大麻所致': 'F12.0',
      '其他物质所致': 'F19.0',
    },
    specifiers: ['伴躁狂发作', '伴轻躁狂发作', '伴混合发作', '伴抑郁发作'],
    namePattern: ({ subtype, specifiers }) => {
      const base = subtype || '物质/药物所致双相及相关障碍';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${sp}`;
    },
  },
  'mixed-episode': {
    baseName: '混合发作',
    icd10: 'F31.6',
    icd11: '6A60.4',
    aliases: ['混合性发作', '双相混合发作', '混合状态发作'],
    namePattern: () => '双相情感障碍，混合发作',
  },
  'manic-state': {
    baseName: '躁狂状态',
    icd10: 'F30.9',
    icd11: '8A10',
    aliases: ['躁狂状态', '躁狂发作状态', '躁狂'],
    namePattern: () => '躁狂状态',
  },
  'hypomanic-state': {
    baseName: '轻躁狂状态',
    icd10: 'F30.0',
    icd11: '8A10.0',
    aliases: ['轻躁狂', '轻躁狂发作', '轻躁状态', '轻躁狂状态', 'hypomania', '躁狂状态轻度'],
    namePattern: () => '轻躁狂状态',
  },
  'mixed-state': {
    baseName: '混合状态',
    icd10: 'F31.6',
    icd11: '8A13',
    aliases: ['混合发作状态', '混合情感状态', '混合相'],
    namePattern: () => '混合状态',
  },

  // ============ 抑郁障碍 ============
  'major-depressive-disorder': {
    baseName: '重性抑郁障碍',
    icd10: 'F32.9',
    icd11: '6A70',
    aliases: ['抑郁症', '抑郁发作', '重度抑郁', '忧郁症', '抑郁障碍'],
    episodeTypes: ['单次发作', '反复发作'],
    icd10ByEpisodeType: {
      '单次发作': 'F32.9',
      '反复发作': 'F33.9',
    },
    subtypes: [
      '单次发作',
      '反复发作',
      '伴精神病性特征',
      '伴忧郁特征',
      '伴非典型特征',
      '伴紧张症',
      '伴围产期起病',
      '伴季节性模式',
    ],
    icd10BySubtype: {
      '单次发作': 'F32.9',
      '反复发作': 'F33.9',
      '伴精神病性特征': 'F32.3',
      '伴忧郁特征': 'F32.000',
      '伴非典型特征': 'F32.001',
      '伴紧张症': 'F32.002',
      '伴围产期起病': 'F32.003',
      '伴季节性模式': 'F32.004',
    },
    severity: ['轻度', '中度', '重度'],
    specifiers: [...SPECIFIERS_PSYCHOTIC, ...SPECIFIERS_MOOD_FEATURES],
    icd10BySeverity: {
      '轻度': 'F32.0',
      '中度': 'F32.1',
      '重度': 'F32.2',
    },
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['重性抑郁障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'persistent-depressive-disorder': {
    baseName: '持续性抑郁障碍',
    icd10: 'F34.1',
    icd11: '6A72',
    aliases: ['恶劣心境', '心境恶劣', '慢性抑郁'],
    subtypes: ['恶劣心境', '持续性抑郁障碍'],
    icd10BySubtype: {
      '恶劣心境': 'F34.1',
      '持续性抑郁障碍': 'F34.100',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F34.100',
      '中度': 'F34.101',
      '重度': 'F34.102',
    },
    specifiers: [
      '早发（21岁前起病）',
      '晚发（21岁后起病）',
      '伴忧郁特征',
      '伴非典型特征',
      '伴焦虑特质',
      '伴精神病性症状',
      '伴情绪反应',
    ],
    courses: ['持续性', '伴间歇期缓解', '伴间歇期部分缓解'],
    namePattern: ({ subtype, severity, specifiers, course }) => {
      const parts: string[] = [];
      if (subtype === '恶劣心境') {
        parts.push('恶劣心境（持续性抑郁障碍）');
      } else {
        parts.push('持续性抑郁障碍');
      }
      if (severity) parts.push(severity);
      if (course) parts.push(course);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'disruptive-mood-dysregulation-disorder': {
    baseName: '破坏性心境失调障碍',
    icd10: 'F93.8',
    icd11: '6A75',
    aliases: ['破坏性情绪失调障碍', 'DMDD', '儿童情绪失调障碍'],
    namePattern: () => '破坏性心境失调障碍',
  },
  'premenstrual-dysphoric-disorder': {
    baseName: '经前期烦躁障碍',
    icd10: 'N94.3',
    icd11: '6A73',
    aliases: ['经前烦躁症', '经前期情绪不良障碍', 'PMDD', '经前心境恶劣障碍'],
    namePattern: () => '经前期烦躁障碍',
  },
  'perinatal-depression': {
    baseName: '围产期抑郁',
    icd10: 'F32.0',
    icd11: '6A70',
    aliases: ['围产期抑郁障碍', '围生期抑郁', '孕产期抑郁'],
    namePattern: () => '围产期抑郁发作',
  },
  'postpartum-depression': {
    baseName: '产后抑郁',
    icd10: 'F53.0',
    icd11: '6A70',
    aliases: ['产后抑郁症', '产褥期抑郁', '产后抑郁障碍'],
    namePattern: () => '产后抑郁发作',
  },
  'seasonal-affective-disorder': {
    baseName: '季节性情感障碍',
    icd10: 'F33.9',
    icd11: '6A70',
    aliases: ['季节性情绪障碍', 'SAD', '季节性抑郁症', '冬季抑郁症'],
    namePattern: () => '季节性情感障碍',
  },
  'depressive-state': {
    baseName: '抑郁状态',
    icd10: 'F32.9',
    icd11: '8A20',
    aliases: ['抑郁状态', '抑郁发作状态', '抑郁状态待排查'],
    namePattern: () => '抑郁状态',
  },

  // ============ 精神病性症状状态 ============
  'psychotic-state': {
    baseName: '精神病性状态',
    icd10: 'F29',
    icd11: '8A29',
    aliases: ['精神病状态', '精神病性症状状态', '急性精神病性状态'],
    namePattern: () => '精神病性状态',
  },
  'paranoid-state': {
    baseName: '偏执状态',
    icd10: 'F22.0',
    icd11: '8A21',
    aliases: ['偏执症', '偏执性精神病', '妄想状态', '偏执状态待排查'],
    namePattern: () => '偏执状态',
  },
  'hallucinatory-state': {
    baseName: '幻觉状态',
    icd10: 'F29',
    icd11: '8A29',
    aliases: ['幻觉症', '幻觉状态待排查'],
    namePattern: () => '幻觉状态',
  },

  // ============ 焦虑障碍 ============
  'generalized-anxiety-disorder': {
    baseName: '广泛性焦虑障碍',
    icd10: 'F41.1',
    icd11: '6B00',
    aliases: ['焦虑症', '广泛焦虑', 'GAD', '慢性焦虑', '焦虑障碍'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F41.100',
      '中度': 'F41.101',
      '重度': 'F41.102',
    },
    specifiers: ['伴失眠症状', '伴躯体症状', '伴运动性紧张', '伴自主神经功能亢进', '伴强迫症状'],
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
    aliases: ['惊恐发作', '急性焦虑', '恐慌发作', '惊恐症'],
    subtypes: ['不伴广场恐怖', '伴广场恐怖'],
    icd10BySubtype: {
      '不伴广场恐怖': 'F41.0',
      '伴广场恐怖': 'F40.0',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F41.000',
      '中度': 'F41.001',
      '重度': 'F41.002',
    },
    specifiers: ['预期性焦虑明显', '伴回避行为', '夜间惊恐发作为主'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['惊恐障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  agoraphobia: {
    baseName: '场所恐怖症',
    icd10: 'F40.0',
    icd11: '6B02',
    aliases: ['广场恐怖', '旷野恐怖', '广场恐怖症'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F40.000',
      '中度': 'F40.001',
      '重度': 'F40.002',
    },
    namePattern: ({ severity }) => {
      if (severity) return `场所恐怖症，${severity}`;
      return '场所恐怖症';
    },
  },
  'social-anxiety-disorder': {
    baseName: '社交焦虑障碍',
    icd10: 'F40.1',
    icd11: '6B04',
    aliases: ['社交恐怖症', '社交焦虑', '见人恐怖', '社交恐惧症'],
    subtypes: ['广泛型', '表演型（仅在公共场所讲话/表演）'],
    icd10BySubtype: {
      '广泛型': 'F40.1',
      '表演型（仅在公共场所讲话/表演）': 'F40.100',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F40.100',
      '中度': 'F40.101',
      '重度': 'F40.102',
    },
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
    aliases: ['特殊恐怖', '单纯恐怖', '特定恐惧症', '特殊恐惧症'],
    subtypes: ['动物型', '自然环境型', '血液-注射-损伤型', '情境型', '其他型'],
    icd10BySubtype: {
      '动物型': 'F40.200',
      '自然环境型': 'F40.201',
      '血液-注射-损伤型': 'F40.202',
      '情境型': 'F40.203',
      '其他型': 'F40.204',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '特定恐怖症';
      return `特定恐怖症（${subtype}）`;
    },
  },
  'separation-anxiety-disorder': {
    baseName: '分离焦虑障碍',
    icd10: 'F93.0',
    icd11: '6B05',
    aliases: ['分离焦虑'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F93.000',
      '中度': 'F93.001',
      '重度': 'F93.002',
    },
    namePattern: ({ severity }) => {
      if (severity) return `分离焦虑障碍，${severity}`;
      return '分离焦虑障碍';
    },
  },
  'selective-mutism': {
    baseName: '选择性缄默症',
    icd10: 'F94.0',
    icd11: '6B06',
    aliases: ['选择性缄默', '选择缄默症', '儿童选择性缄默'],
    namePattern: () => '选择性缄默症',
  },
  'mixed-anxiety-depression': {
    baseName: '混合性焦虑抑郁障碍',
    icd10: 'F41.2',
    icd11: '6A74',
    aliases: ['焦虑抑郁混合状态'],
    namePattern: () => '混合性焦虑抑郁障碍',
  },
  'anxiety-state': {
    baseName: '焦虑状态',
    icd10: 'F41.9',
    icd11: '6B00',
    aliases: ['焦虑状态', '焦虑状态待排查', '焦虑发作状态'],
    namePattern: () => '焦虑状态',
  },
  'phobic-state': {
    baseName: '恐惧状态',
    icd10: 'F40',
    icd11: '6B02',
    aliases: ['恐怖状态', '恐惧状态待排查'],
    namePattern: () => '恐惧状态',
  },

  // ============ 强迫及相关障碍 ============
  'obsessive-compulsive-disorder': {
    baseName: '强迫障碍',
    icd10: 'F42.9',
    icd11: '6B20',
    aliases: ['强迫症', 'OCD', '强迫性障碍'],
    subtypes: ['以强迫思维为主', '以强迫行为为主', '混合型'],
    icd10BySubtype: {
      '以强迫思维为主': 'F42.0',
      '以强迫行为为主': 'F42.1',
      '混合型': 'F42.2',
    },
    specifiers: ['自知力良好', '自知力一般', '自知力差/缺乏自知力', '伴抽动相关'],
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
    aliases: ['体象障碍', '丑形恐惧症', '躯体变形障碍'],
    specifiers: ['伴肌肉变形障碍', '自知力良好', '自知力一般', '自知力差/缺乏自知力'],
    namePattern: ({ specifiers }) => {
      const base = '躯体变形障碍';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${sp}`;
    },
  },
  'hoarding-disorder': {
    baseName: '囤积障碍',
    icd10: 'F42.8',
    icd11: '6B22',
    aliases: ['囤积症', '贮藏癖', '强迫性囤积', '储物癖'],
    specifiers: ['伴过度收集', '自知力良好', '自知力一般', '自知力差/缺乏自知力'],
    namePattern: ({ specifiers }) => {
      const base = '囤积障碍';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `${base}${sp}`;
    },
  },
  trichotillomania: {
    baseName: '拔毛癖（拔毛障碍）',
    icd10: 'F63.3',
    icd11: '6B23',
    aliases: ['拔毛症'],
    specifiers: ['集中注意型', '自动型（无意识）', '混合型'],
    namePattern: ({ specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `拔毛癖（拔毛障碍）${sp}`;
    },
  },
  excoriation: {
    baseName: '抓痕障碍（皮肤搔抓障碍）',
    icd10: 'L98.1',
    icd11: '6B24',
    aliases: ['抠皮症', '皮肤搔抓'],
    specifiers: ['集中注意型', '自动型（无意识）', '混合型'],
    namePattern: ({ specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `抓痕障碍（皮肤搔抓障碍）${sp}`;
    },
  },
  'obsessive-state': {
    baseName: '强迫状态',
    icd10: 'F42',
    icd11: '6B20',
    aliases: ['强迫症状态', '强迫状态待排查'],
    namePattern: () => '强迫状态',
  },

  // ============ 创伤及应激相关障碍 ============
  'post-traumatic-stress-disorder': {
    baseName: '创伤后应激障碍',
    icd10: 'F43.1',
    icd11: '6B40',
    aliases: ['PTSD', '创伤后应激综合症', '创伤后压力症'],
    subtypes: ['急性', '慢性', '伴解离症状', '延迟表达'],
    icd10BySubtype: {
      '急性': 'F43.100',
      '慢性': 'F43.101',
      '伴解离症状': 'F43.102',
      '延迟表达': 'F43.103',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F43.110',
      '中度': 'F43.111',
      '重度': 'F43.112',
    },
    specifiers: ['伴解离性反应', '不伴解离性反应', '持续超过6个月', '病程不足1个月'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['创伤后应激障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'acute-stress-disorder': {
    baseName: '急性应激障碍',
    icd10: 'F43.0',
    icd11: '6B41',
    aliases: ['急性应激反应', 'ASD'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F43.000',
      '中度': 'F43.001',
      '重度': 'F43.002',
    },
    specifiers: ['伴解离症状', '不伴解离症状'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['急性应激障碍'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'adjustment-disorder': {
    baseName: '适应障碍',
    icd10: 'F43.2',
    icd11: '6B42',
    aliases: ['适应性障碍'],
    subtypes: [
      '伴抑郁情绪',
      '伴焦虑',
      '伴混合焦虑抑郁',
      '以行为紊乱为主',
      '混合情绪和行为紊乱',
      '未特定型',
    ],
    icd10BySubtype: {
      '伴抑郁情绪': 'F43.200',
      '伴焦虑': 'F43.201',
      '伴混合焦虑抑郁': 'F43.202',
      '以行为紊乱为主': 'F43.203',
      '混合情绪和行为紊乱': 'F43.204',
      '未特定型': 'F43.205',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '适应障碍';
      return `适应障碍，${subtype}`;
    },
  },
  'prolonged-grief-disorder': {
    baseName: '延长哀伤障碍',
    icd10: 'F43.8',
    icd11: '6B43',
    aliases: ['复杂性哀伤', '持续复杂丧亲障碍', '持续性哀伤障碍'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F43.800',
      '中度': 'F43.801',
      '重度': 'F43.802',
    },
    specifiers: ['伴明显情绪痛苦', '伴社会功能损害'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['延长哀伤障碍'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'reactive-attachment-disorder': {
    baseName: '反应性依恋障碍',
    icd10: 'F94.1',
    icd11: '6B44',
    aliases: ['反应性依恋症', '儿童反应性依恋障碍', 'RAD'],
    namePattern: () => '反应性依恋障碍',
  },
  'disinhibited-social-engagement-disorder': {
    baseName: '去抑制型社会参与障碍',
    icd10: 'F94.2',
    icd11: '6B45',
    aliases: ['脱抑制性社会参与障碍'],
    namePattern: () => '去抑制型社会参与障碍',
  },
  'stress-state': {
    baseName: '应激状态',
    icd10: 'F43.9',
    icd11: '6B40',
    aliases: ['急性应激状态', '应激反应状态', '应激状态待排查'],
    namePattern: () => '应激状态',
  },
  'adjustment-state': {
    baseName: '适应障碍状态',
    icd10: 'F43.2',
    icd11: '6B27',
    aliases: ['适应状态', '适应障碍待排查'],
    namePattern: () => '适应障碍状态',
  },

  // ============ 进食障碍 ============
  'anorexia-nervosa': {
    baseName: '神经性厌食',
    icd10: 'F50.0',
    icd11: '6B80',
    aliases: ['厌食症', '神经性厌食症'],
    subtypes: ['限制型', '暴食/导泻型'],
    icd10BySubtype: {
      '限制型': 'F50.0',
      '暴食/导泻型': 'F50.1',
    },
    severity: SEVERITY_4,
    icd10BySeverity: {
      '轻度': 'F50.000',
      '中度': 'F50.001',
      '重度': 'F50.002',
      '极重度': 'F50.003',
    },
    specifiers: ['部分缓解', '完全缓解'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['神经性厌食'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'bulimia-nervosa': {
    baseName: '神经性贪食',
    icd10: 'F50.2',
    icd11: '6B81',
    aliases: ['贪食症', '暴食症', '神经性贪食症'],
    severity: SEVERITY_4,
    icd10BySeverity: {
      '轻度': 'F50.200',
      '中度': 'F50.201',
      '重度': 'F50.202',
      '极重度': 'F50.203',
    },
    specifiers: ['部分缓解', '完全缓解'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['神经性贪食'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'binge-eating-disorder': {
    baseName: '暴食障碍',
    icd10: 'F50.8',
    icd11: '6B82',
    aliases: ['暴食症', '贪食障碍'],
    severity: SEVERITY_4,
    icd10BySeverity: {
      '轻度': 'F50.800',
      '中度': 'F50.801',
      '重度': 'F50.802',
      '极重度': 'F50.803',
    },
    specifiers: ['伴代偿行为', '不伴代偿行为', '部分缓解', '完全缓解'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['暴食障碍'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'avoidant-restrictive-food-intake': {
    baseName: '回避性/限制性摄食障碍',
    icd10: 'F50.8',
    icd11: '6B83',
    aliases: ['回避摄食障碍', 'ARFID', '回避型进食障碍', '限制性进食障碍', '选择性进食障碍'],
    namePattern: () => '回避性/限制性摄食障碍',
  },
  pica: {
    baseName: '异食癖',
    icd10: 'F98.3',
    icd11: '6B84',
    aliases: ['异食症'],
    subtypes: ['儿童期起病', '成人期起病'],
    icd10BySubtype: {
      '儿童期起病': 'F98.300',
      '成人期起病': 'F98.301',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F98.310',
      '中度': 'F98.311',
      '重度': 'F98.312',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['异食癖'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.join('，');
    },
  },
  'anorexia-state': {
    baseName: '神经性厌食状态',
    icd10: 'F50.0',
    icd11: '6B80',
    aliases: ['厌食状态', '神经性厌食待排查'],
    namePattern: () => '神经性厌食状态',
  },
  'bulimia-state': {
    baseName: '神经性贪食状态',
    icd10: 'F50.2',
    icd11: '6B81',
    aliases: ['贪食状态', '神经性贪食待排查'],
    namePattern: () => '神经性贪食状态',
  },

  // ============ 神经发育障碍 ============
  'autism-spectrum-disorder': {
    baseName: '孤独症谱系障碍',
    icd10: 'F84.0',
    icd11: '6A02',
    aliases: ['自闭症', '孤独症', 'ASD', '儿童孤独症', '自闭症谱系', '孤独症谱系障碍'],
    severity: [
      '1 级（需要支持）',
      '2 级（需要大量支持）',
      '3 级（需要非常大量支持）',
    ],
    icd10BySeverity: {
      '1 级（需要支持）': 'F84.000',
      '2 级（需要大量支持）': 'F84.001',
      '3 级（需要非常大量支持）': 'F84.002',
    },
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
    aliases: ['多动症', 'ADHD', '注意力缺陷', '注意缺陷障碍', '多动综合征'],
    subtypes: ['注意缺陷为主型', '多动冲动为主型', '混合型'],
    icd10BySubtype: {
      '注意缺陷为主型': 'F90.0',
      '多动冲动为主型': 'F90.1',
      '混合型': 'F90.2',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F90.000',
      '中度': 'F90.001',
      '重度': 'F90.002',
    },
    specifiers: ['儿童期起病', '青少年期起病', '成人期起病', '部分缓解'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['注意缺陷多动障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'tic-disorder': {
    baseName: '抽动障碍',
    icd10: 'F95.9',
    icd11: '6A07',
    aliases: ['抽动症', 'Tourette', '妥瑞症', '图雷特综合征'],
    subtypes: ['短暂性抽动障碍', '慢性运动或发声抽动障碍', 'Tourette 综合征（发声与多种运动联合）'],
    icd10BySubtype: {
      '短暂性抽动障碍': 'F95.0',
      '慢性运动或发声抽动障碍': 'F95.1',
      'Tourette 综合征（发声与多种运动联合）': 'F95.2',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F95.900',
      '中度': 'F95.901',
      '重度': 'F95.902',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype || '抽动障碍';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  'specific-learning-disorder': {
    baseName: '特定学习障碍',
    icd10: 'F81.9',
    icd11: '6A03',
    aliases: ['学习障碍', '学习困难'],
    subtypes: ['阅读障碍', '拼写障碍', '数学障碍', '书面表达障碍'],
    icd10BySubtype: {
      '阅读障碍': 'F81.0',
      '拼写障碍': 'F81.8',
      '数学障碍': 'F81.2',
      '书面表达障碍': 'F81.8',
    },
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F81.900',
      '中度': 'F81.901',
      '重度': 'F81.902',
    },
    namePattern: ({ subtype, severity }) => {
      const base = subtype ? `特定学习障碍（${subtype}）` : '特定学习障碍';
      const se = severity ? `，${severity}` : '';
      return `${base}${se}`;
    },
  },
  'intellectual-disability': {
    baseName: '智力发育障碍',
    icd10: 'F79',
    icd11: '6A00',
    aliases: ['智力障碍', '精神发育迟滞', '智障', '精神发育迟缓', 'MR', '智力低下'],
    severity: ['轻度', '中度', '重度', '极重度'],
    icd10BySeverity: {
      '轻度': 'F70',
      '中度': 'F71',
      '重度': 'F72',
      '极重度': 'F73',
    },
    specifiers: ['伴行为紊乱', '不伴行为紊乱'],
    namePattern: ({ severity, specifiers }) => {
      const base = severity ? `智力发育障碍（${severity}）` : '智力发育障碍';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `${base}${sp}`;
    },
  },
  'communication-disorder': {
    baseName: '沟通障碍',
    icd10: 'F80.9',
    icd11: '6A01',
    aliases: ['交流障碍', '语言发育障碍'],
    subtypes: [
      '语言障碍',
      '语音障碍',
      '童年发生的流畅性障碍（口吃）',
      '社交（语用）沟通障碍',
    ],
    icd10BySubtype: {
      '语言障碍': 'F80.2',
      '语音障碍': 'F80.0',
      '童年发生的流畅性障碍（口吃）': 'F80.81',
      '社交（语用）沟通障碍': 'F80.89',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '沟通障碍';
      return subtype;
    },
  },
  'developmental-coordination-disorder': {
    baseName: '发育性协调障碍',
    icd10: 'F82',
    icd11: '6A04',
    aliases: ['运动协调障碍'],
    severity: SEVERITY_3,
    icd10BySeverity: {
      '轻度': 'F8200',
      '中度': 'F8201',
      '重度': 'F8202',
    },
    namePattern: ({ severity }) => {
      if (severity) return `发育性协调障碍（${severity}）`;
      return '发育性协调障碍';
    },
  },
  'global-developmental-delay': {
    baseName: '全面发育迟缓',
    icd10: 'F88',
    icd11: '6A03',
    aliases: ['广泛性发育迟缓', '全面性发育迟缓', '整体发育迟缓', 'GDD'],
    namePattern: () => '全面发育迟缓',
  },

  // ============ 物质相关及成瘾障碍 ============
  'alcohol-use-disorder': {
    baseName: '酒精使用障碍',
    icd10: 'F10.2',
    icd11: '6C40',
    aliases: ['酒依赖', '酒精依赖', '酒精中毒', '酒瘾', '酒精使用紊乱'],
    subtypes: [
      '有害使用',
      '依赖综合征',
      '急性中毒',
      '戒断状态',
      '伴有谵妄的戒断',
      '精神病性障碍',
      '酒精所致精神病性障碍',
      '酒精所致抑郁障碍',
      '酒精所致焦虑障碍',
      '酒精所致睡眠障碍',
      '酒精所致性功能失调',
    ],
    icd10BySubtype: {
      '有害使用': 'F10.1',
      '依赖综合征': 'F10.2',
      '急性中毒': 'F10.0',
      '戒断状态': 'F10.3',
      '伴有谵妄的戒断': 'F10.4',
      '精神病性障碍': 'F10.5',
      '酒精所致精神病性障碍': 'F10.5',
      '酒精所致抑郁障碍': 'F10.6',
      '酒精所致焦虑障碍': 'F10.6',
      '酒精所致睡眠障碍': 'F10.7',
      '酒精所致性功能失调': 'F10.8',
    },
    severity: ['轻度（2-3 项）', '中度（4-5 项）', '重度（6 项以上）'],
    icd10BySeverity: {
      '轻度（2-3 项）': 'F10.200',
      '中度（4-5 项）': 'F10.201',
      '重度（6 项以上）': 'F10.202',
    },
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
    aliases: ['大麻依赖', '大麻滥用'],
    subtypes: [
      '有害使用',
      '依赖综合征',
      '急性中毒',
      '精神病性障碍',
      '大麻戒断',
      '大麻所致焦虑障碍',
      '大麻所致睡眠障碍',
    ],
    icd10BySubtype: {
      '有害使用': 'F12.1',
      '依赖综合征': 'F12.2',
      '急性中毒': 'F12.0',
      '精神病性障碍': 'F12.5',
      '大麻戒断': 'F12.3',
      '大麻所致焦虑障碍': 'F12.6',
      '大麻所致睡眠障碍': 'F12.7',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F12.200',
      '中度': 'F12.201',
      '重度': 'F12.202',
    },
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `大麻所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'opioid-use-disorder': {
    baseName: '阿片类物质使用障碍',
    icd10: 'F11.2',
    icd11: '6C42',
    aliases: ['海洛因依赖', '阿片依赖', '阿片类依赖'],
    subtypes: [
      '有害使用',
      '依赖综合征',
      '急性中毒',
      '戒断状态',
      '阿片类中毒',
      '阿片类戒断',
      '阿片类所致抑郁障碍',
      '阿片类所致睡眠障碍',
      '阿片类所致性功能失调',
    ],
    icd10BySubtype: {
      '有害使用': 'F11.1',
      '依赖综合征': 'F11.2',
      '急性中毒': 'F11.0',
      '戒断状态': 'F11.3',
      '阿片类中毒': 'F11.0',
      '阿片类戒断': 'F11.3',
      '阿片类所致抑郁障碍': 'F11.6',
      '阿片类所致睡眠障碍': 'F11.7',
      '阿片类所致性功能失调': 'F11.8',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F11.200',
      '中度': 'F11.201',
      '重度': 'F11.202',
    },
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `阿片类物质所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'sedative-use-disorder': {
    baseName: '镇静催眠药使用障碍',
    icd10: 'F13.2',
    icd11: '6C44',
    aliases: ['安定依赖', '安眠药依赖', '镇静催眠药依赖'],
    subtypes: [
      '有害使用',
      '依赖综合征',
      '急性中毒',
      '戒断状态',
      '镇静催眠药中毒',
      '镇静催眠药戒断',
      '镇静催眠药所致遗忘障碍',
      '镇静催眠药所致精神病性障碍',
      '镇静催眠药所致抑郁障碍',
      '镇静催眠药所致焦虑障碍',
      '镇静催眠药所致睡眠障碍',
      '镇静催眠药所致性功能失调',
    ],
    icd10BySubtype: {
      '有害使用': 'F13.1',
      '依赖综合征': 'F13.2',
      '急性中毒': 'F13.0',
      '戒断状态': 'F13.3',
      '镇静催眠药中毒': 'F13.0',
      '镇静催眠药戒断': 'F13.3',
      '镇静催眠药所致遗忘障碍': 'F13.6',
      '镇静催眠药所致精神病性障碍': 'F13.5',
      '镇静催眠药所致抑郁障碍': 'F13.6',
      '镇静催眠药所致焦虑障碍': 'F13.6',
      '镇静催眠药所致睡眠障碍': 'F13.7',
      '镇静催眠药所致性功能失调': 'F13.8',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F13.200',
      '中度': 'F13.201',
      '重度': 'F13.202',
    },
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `镇静催眠药所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'stimulant-use-disorder': {
    baseName: '兴奋剂使用障碍',
    icd10: 'F14.2',
    icd11: '6C45',
    aliases: ['冰毒依赖', '可卡因依赖', '兴奋剂依赖'],
    subtypes: [
      '有害使用',
      '依赖综合征',
      '急性中毒',
      '精神病性障碍',
      '兴奋剂中毒',
      '兴奋剂戒断',
      '兴奋剂所致精神病性障碍',
      '兴奋剂所致抑郁障碍',
      '兴奋剂所致焦虑障碍',
      '兴奋剂所致睡眠障碍',
      '兴奋剂所致性功能失调',
    ],
    icd10BySubtype: {
      '有害使用': 'F14.1',
      '依赖综合征': 'F14.2',
      '急性中毒': 'F14.0',
      '精神病性障碍': 'F14.5',
      '兴奋剂中毒': 'F14.0',
      '兴奋剂戒断': 'F14.3',
      '兴奋剂所致精神病性障碍': 'F14.5',
      '兴奋剂所致抑郁障碍': 'F14.6',
      '兴奋剂所致焦虑障碍': 'F14.6',
      '兴奋剂所致睡眠障碍': 'F14.7',
      '兴奋剂所致性功能失调': 'F14.8',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F14.200',
      '中度': 'F14.201',
      '重度': 'F14.202',
    },
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '使用障碍';
      return `兴奋剂所致精神和行为障碍（${sub}）${severity ? '，' + severity : ''}`;
    },
  },
  'tobacco-use-disorder': {
    baseName: '烟草使用障碍',
    icd10: 'F17.2',
    icd11: '6C47',
    aliases: ['尼古丁依赖', '烟瘾', '烟草依赖'],
    subtypes: ['依赖综合征', '有害使用', '烟草戒断', '烟草所致睡眠障碍'],
    icd10BySubtype: {
      '依赖综合征': 'F17.2',
      '有害使用': 'F17.1',
      '烟草戒断': 'F17.3',
      '烟草所致睡眠障碍': 'F17.7',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F17.200',
      '中度': 'F17.201',
      '重度': 'F17.202',
    },
    namePattern: ({ subtype, severity }) => {
      const sub = subtype || '依赖';
      const se = severity ? `，${severity}` : '';
      return `烟草使用障碍（${sub}）${se}`;
    },
  },
  'gambling-disorder': {
    baseName: '赌博障碍',
    icd10: 'F63.0',
    icd11: '6C50',
    aliases: ['病理性赌博', '赌瘾', '赌博成瘾'],
    severity: ['轻度（3-4项）', '中度（5-6项）', '重度（7项以上）'],
    icd10BySeverity: {
      '轻度（3-4项）': 'F63.000',
      '中度（5-6项）': 'F63.001',
      '重度（7项以上）': 'F63.002',
    },
    specifiers: ['持续发作', '反复发作', '部分缓解', '完全缓解'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['赌博障碍'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'caffeine-use-disorder': {
    baseName: '咖啡因相关障碍',
    icd10: 'F15.x',
    icd11: '6C48',
    aliases: ['咖啡因使用障碍', '咖啡因依赖'],
    subtypes: ['咖啡因中毒', '咖啡因戒断', '咖啡因所致焦虑障碍', '咖啡因所致睡眠障碍'],
    icd10BySubtype: {
      '咖啡因中毒': 'F15.0',
      '咖啡因戒断': 'F15.3',
      '咖啡因所致焦虑障碍': 'F15.6',
      '咖啡因所致睡眠障碍': 'F15.7',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `咖啡因相关障碍（${subtype}）`;
      return '咖啡因相关障碍';
    },
  },
  'hallucinogen-use-disorder': {
    baseName: '致幻剂相关障碍',
    icd10: 'F16.x',
    icd11: '6C43',
    aliases: ['致幻剂使用障碍', '迷幻剂使用障碍'],
    subtypes: ['致幻剂使用障碍', '致幻剂中毒', '致幻剂持续性知觉障碍（闪回）'],
    icd10BySubtype: {
      '致幻剂使用障碍': 'F16.2',
      '致幻剂中毒': 'F16.0',
      '致幻剂持续性知觉障碍（闪回）': 'F16.7',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `致幻剂相关障碍（${subtype}）`;
      return '致幻剂相关障碍';
    },
  },
  'inhalant-use-disorder': {
    baseName: '吸入剂相关障碍',
    icd10: 'F18.x',
    icd11: '6C46',
    aliases: ['吸入剂使用障碍', '吸入剂依赖'],
    subtypes: [
      '吸入剂使用障碍',
      '吸入剂中毒',
      '吸入剂所致脑病',
      '吸入剂所致精神病性障碍',
      '吸入剂所致抑郁障碍',
      '吸入剂所致焦虑障碍',
    ],
    icd10BySubtype: {
      '吸入剂使用障碍': 'F18.2',
      '吸入剂中毒': 'F18.0',
      '吸入剂所致脑病': 'F18.7',
      '吸入剂所致精神病性障碍': 'F18.5',
      '吸入剂所致抑郁障碍': 'F18.6',
      '吸入剂所致焦虑障碍': 'F18.6',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `吸入剂相关障碍（${subtype}）`;
      return '吸入剂相关障碍';
    },
  },
  'gaming-disorder': {
    baseName: '游戏障碍（网络游戏障碍）',
    icd10: 'F63.9',
    icd11: '6C51',
    aliases: ['网络游戏成瘾', '游戏成瘾', '游戏上瘾'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F63.900',
      '中度': 'F63.901',
      '重度': 'F63.902',
    },
    namePattern: ({ severity }) => {
      if (severity) return `游戏障碍，${severity}`;
      return '游戏障碍（网络游戏障碍）';
    },
  },
  'withdrawal-state': {
    baseName: '戒断状态',
    icd10: 'F10.3',
    icd11: '6C40.3',
    aliases: ['戒断反应状态', '戒断综合征', '戒断状态待排查'],
    namePattern: () => '戒断状态',
  },
  'intoxication-state': {
    baseName: '中毒状态',
    icd10: 'F1x.0',
    icd11: '6C40.0',
    aliases: ['急性中毒状态', '中毒状态待排查', '药物中毒状态'],
    namePattern: () => '中毒状态',
  },

  // ============ 神经认知障碍 ============
  delirium: {
    baseName: '谵妄',
    icd10: 'F05',
    icd11: '6D70',
    aliases: ['急性脑病综合征', '意识障碍', '谵妄状态'],
    subtypes: ['活动增多型（兴奋型）', '活动减少型（抑制型）', '混合型', '其他特定型'],
    icd10BySubtype: {
      '活动增多型（兴奋型）': 'F05.000',
      '活动减少型（抑制型）': 'F05.001',
      '混合型': 'F05.002',
      '其他特定型': 'F05.8',
    },
    specifiers: [
      '伴幻觉妄想',
      '伴睡眠-觉醒周期紊乱',
      '感染所致',
      '代谢紊乱所致',
      '药物所致',
      '术后所致',
    ],
    namePattern: ({ subtype, specifiers }) => {
      const parts: string[] = ['谵妄'];
      if (subtype) parts.push(subtype);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'neurocognitive-disorder-major': {
    baseName: '重度神经认知障碍（痴呆）',
    icd10: 'F00-F09',
    icd11: '6D80',
    aliases: ['痴呆', '老年痴呆', '痴呆症'],
    subtypes: [
      '阿尔茨海默病所致',
      '血管性',
      '路易体病所致',
      '额颞叶变性所致',
      '创伤性脑损伤所致',
      '物质/药物所致',
      'HIV 感染所致',
      '朊病毒病所致',
      '帕金森病所致',
      '亨廷顿病所致',
      '其他医学状况所致',
      '多种病因（混合型）',
      '伴行为紊乱',
      '不伴行为紊乱',
    ],
    icd10BySubtype: {
      '阿尔茨海默病所致': 'G30.x',
      '血管性': 'F01.x',
      '路易体病所致': 'G31.82',
      '额颞叶变性所致': 'G31.0',
      '创伤性脑损伤所致': 'F07.1',
      '物质/药物所致': 'F1x.7',
      'HIV 感染所致': 'F02.4',
      '朊病毒病所致': 'A81.x',
      '帕金森病所致': 'G20',
      '亨廷顿病所致': 'G10',
      '其他医学状况所致': 'F02.8',
      '多种病因（混合型）': 'F02.8',
      '伴行为紊乱': 'F00.200',
      '不伴行为紊乱': 'F00.201',
    },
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
    aliases: ['轻度认知障碍', 'MCI'],
    subtypes: [
      '阿尔茨海默病型',
      '血管性',
      '路易体型',
      '额颞叶型',
      '创伤性脑损伤所致',
      '物质/药物所致',
      'HIV感染所致',
      '朊病毒病所致',
      '帕金森病所致',
      '亨廷顿病所致',
      '其他医学状况所致',
      '多种病因（混合型）',
      '伴行为紊乱',
      '不伴行为紊乱',
    ],
    icd10BySubtype: {
      '阿尔茨海默病型': 'G30.900',
      '血管性': 'F01.900',
      '路易体型': 'G31.820',
      '额颞叶型': 'G31.000',
      '创伤性脑损伤所致': 'F07.100',
      '物质/药物所致': 'F1x.700',
      'HIV感染所致': 'F02.400',
      '朊病毒病所致': 'A81.x00',
      '帕金森病所致': 'G20000',
      '亨廷顿病所致': 'G10000',
      '其他医学状况所致': 'F02.800',
      '多种病因（混合型）': 'F02.801',
      '伴行为紊乱': 'F08.000',
      '不伴行为紊乱': 'F08.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '轻度神经认知障碍';
      return `轻度神经认知障碍（${subtype}）`;
    },
  },
  'delirium-state': {
    baseName: '谵妄状态',
    icd10: 'F05',
    icd11: '6D70',
    aliases: ['谵妄', '急性意识障碍', '谵妄状态待排查'],
    namePattern: () => '谵妄状态',
  },
  'dementia-state': {
    baseName: '痴呆状态',
    icd10: 'F03',
    icd11: '8A20',
    aliases: ['痴呆状态待排查', '认知障碍状态'],
    namePattern: () => '痴呆状态',
  },
  'consciousness-disturbance-state': {
    baseName: '意识障碍状态',
    icd10: 'R40',
    icd11: '8A20',
    aliases: ['意识模糊状态', '意识不清状态', '意识障碍'],
    namePattern: () => '意识障碍状态',
  },
  'stupor-state': {
    baseName: '木僵状态',
    icd10: 'F20.2',
    icd11: '8A20',
    aliases: ['木僵', '紧张性木僵', '木僵状态待排查'],
    namePattern: () => '木僵状态',
  },
  'excitement-state': {
    baseName: '兴奋状态',
    icd10: 'F29',
    icd11: '8A29',
    aliases: ['精神运动性兴奋', '兴奋躁动状态', '兴奋状态待排查'],
    namePattern: () => '兴奋状态',
  },
  'catatonic-state': {
    baseName: '紧张状态',
    icd10: 'F20.2',
    icd11: '8A20',
    aliases: ['紧张症', '紧张综合征', '紧张状态待排查'],
    namePattern: () => '紧张状态',
  },

  // ============ 人格障碍 ============
  'personality-disorder-paranoid': {
    baseName: '偏执型人格障碍',
    icd10: 'F60.0',
    icd11: '6D10',
    aliases: ['妄想型人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.000',
      '中度': 'F60.001',
      '重度': 'F60.002',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `偏执型人格障碍（A 簇）${se}`;
    },
  },
  'personality-disorder-schizoid': {
    baseName: '分裂样人格障碍',
    icd10: 'F60.1',
    icd11: '6D10',
    aliases: ['孤僻型人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.100',
      '中度': 'F60.101',
      '重度': 'F60.102',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `分裂样人格障碍（A 簇）${se}`;
    },
  },
  'personality-disorder-antisocial': {
    baseName: '反社会型人格障碍',
    icd10: 'F60.2',
    icd11: '6D11',
    aliases: ['社交紊乱型人格', '反社会人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.200',
      '中度': 'F60.201',
      '重度': 'F60.202',
    },
    specifiers: ['伴精神病质特征'],
    namePattern: ({ severity, specifiers }) => {
      const se = severity ? `，${severity}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `反社会型人格障碍（B 簇）${se}${sp}`;
    },
  },
  'personality-disorder-borderline': {
    baseName: '边缘型人格障碍',
    icd10: 'F60.3',
    icd11: '6D11',
    aliases: ['情绪不稳型人格障碍', 'BPD'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.300',
      '中度': 'F60.301',
      '重度': 'F60.302',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `边缘型人格障碍（B 簇）${se}`;
    },
  },
  'personality-disorder-histrionic': {
    baseName: '表演型人格障碍',
    icd10: 'F60.4',
    icd11: '6D11',
    aliases: ['癔症型人格', '戏剧型人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.400',
      '中度': 'F60.401',
      '重度': 'F60.402',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `表演型人格障碍（B 簇）${se}`;
    },
  },
  'personality-disorder-narcissistic': {
    baseName: '自恋型人格障碍',
    icd10: 'F60.8',
    icd11: '6D11',
    aliases: ['自恋人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.800',
      '中度': 'F60.801',
      '重度': 'F60.802',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `自恋型人格障碍（B 簇）${se}`;
    },
  },
  'personality-disorder-avoidant': {
    baseName: '回避型人格障碍',
    icd10: 'F60.6',
    icd11: '6D12',
    aliases: ['焦虑回避型人格', '逃避型人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.600',
      '中度': 'F60.601',
      '重度': 'F60.602',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `回避型人格障碍（C 簇）${se}`;
    },
  },
  'personality-disorder-dependent': {
    baseName: '依赖型人格障碍',
    icd10: 'F60.7',
    icd11: '6D12',
    aliases: ['依赖性人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.700',
      '中度': 'F60.701',
      '重度': 'F60.702',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `依赖型人格障碍（C 簇）${se}`;
    },
  },
  'personality-disorder-ocpd': {
    baseName: '强迫型人格障碍',
    icd10: 'F60.5',
    icd11: '6D12',
    aliases: ['强迫性人格', '强迫型人格'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F60.500',
      '中度': 'F60.501',
      '重度': 'F60.502',
    },
    namePattern: ({ severity }) => {
      const se = severity ? `，${severity}` : '';
      return `强迫型人格障碍（C 簇）${se}`;
    },
  },

  // ============ 躯体症状及相关障碍 ============
  'somatic-symptom-disorder': {
    baseName: '躯体症状障碍',
    icd10: 'F45.0',
    icd11: '6B25',
    aliases: ['躯体化障碍', '躯体症状'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F45.000',
      '中度': 'F45.001',
      '重度': 'F45.002',
    },
    specifiers: ['以疼痛为主', '以躯体外观关注为主', '伴疾病焦虑'],
    namePattern: ({ severity, specifiers }) => {
      const base = '躯体症状障碍';
      const se = severity ? `，${severity}` : '';
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers[0]}` : '';
      return `${base}${se}${sp}`;
    },
  },
  'illness-anxiety-disorder': {
    baseName: '疾病焦虑障碍',
    icd10: 'F45.2',
    icd11: '6B26',
    aliases: ['疑病症', '健康焦虑', '疾病恐惧症'],
    subtypes: ['寻求就诊型', '回避就诊型'],
    icd10BySubtype: {
      '寻求就诊型': 'F45.200',
      '回避就诊型': 'F45.201',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `疾病焦虑障碍，${subtype}`;
      return '疾病焦虑障碍';
    },
  },
  'conversion-disorder': {
    baseName: '转换障碍（功能性神经症状障碍）',
    icd10: 'F44.4-F44.7',
    icd11: '6B27',
    aliases: ['癔症', '歇斯底里', '转换性障碍'],
    subtypes: [
      '瘫痪或无力型',
      '异常运动型',
      '吞咽症状型',
      '言语症状型',
      '癫痫样发作型',
      '感觉缺失或感觉异常型',
      '特殊感觉症状型',
      '混合型',
    ],
    icd10BySubtype: {
      '瘫痪或无力型': 'F44.4',
      '异常运动型': 'F44.400',
      '吞咽症状型': 'F44.401',
      '言语症状型': 'F44.402',
      '癫痫样发作型': 'F44.5',
      '感觉缺失或感觉异常型': 'F44.6',
      '特殊感觉症状型': 'F44.600',
      '混合型': 'F44.7',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '转换障碍（功能性神经症状障碍）';
      return `转换障碍（${subtype}）`;
    },
  },
  'factitious-disorder': {
    baseName: '做作性障碍',
    icd10: 'F68.1',
    icd11: '6B28',
    aliases: ['Munchausen 综合征', '装病', '明乔森综合征'],
    subtypes: ['强加于自身', '强加于他人'],
    icd10BySubtype: {
      '强加于自身': 'F68.10',
      '强加于他人': 'F68.11',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `做作性障碍，${subtype}`;
      return '做作性障碍';
    },
  },
  'somatization-state': {
    baseName: '躯体化状态',
    icd10: 'F45.0',
    icd11: '6B21',
    aliases: ['躯体化障碍状态', '躯体化状态待排查', '躯体不适状态'],
    namePattern: () => '躯体化状态',
  },
  'hypochondriacal-state': {
    baseName: '疑病状态',
    icd10: 'F45.2',
    icd11: '6B25',
    aliases: ['疑病症状态', '疑病状态待排查'],
    namePattern: () => '疑病状态',
  },
  'neurasthenic-state': {
    baseName: '神经衰弱状态',
    icd10: 'F48.0',
    icd11: '6B26',
    aliases: ['神经衰弱状态待排查'],
    namePattern: () => '神经衰弱状态',
  },

  // ============ 分离性障碍 ============
  'dissociative-identity-disorder': {
    baseName: '分离性身份障碍',
    icd10: 'F44.81',
    icd11: '6B60',
    aliases: ['多重人格', '双重人格', '解离性身份障碍'],
    specifiers: ['伴间隙性遗忘', '伴转换性症状', '伴人格解体'],
    namePattern: ({ specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `分离性身份障碍${sp}`;
    },
  },
  'dissociative-amnesia': {
    baseName: '分离性遗忘症',
    icd10: 'F44.0',
    icd11: '6B61',
    aliases: ['心因性遗忘', '癔症性遗忘', '解离性遗忘'],
    subtypes: ['伴漫游', '不伴漫游'],
    icd10BySubtype: {
      '伴漫游': 'F44.1',
      '不伴漫游': 'F44.0',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `分离性遗忘症，${subtype}`;
      return '分离性遗忘症';
    },
  },
  'depersonalization-derealization': {
    baseName: '人格解体-现实解体障碍',
    icd10: 'F48.1',
    icd11: '6B62',
    aliases: ['人格解体障碍', '现实解体障碍', '自我感丧失'],
    specifiers: ['伴情绪反应减弱', '伴情绪反应正常'],
    namePattern: ({ specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `人格解体-现实解体障碍${sp}`;
    },
  },

  // ============ 睡眠-觉醒障碍 ============
  'insomnia-disorder': {
    baseName: '失眠障碍',
    icd10: 'F51.0',
    icd11: '7A00',
    aliases: ['失眠', '入睡困难', '睡眠障碍', '失眠症'],
    subtypes: ['入睡困难型', '睡眠维持困难型', '早醒型', '混合型'],
    icd10BySubtype: {
      '入睡困难型': 'F51.000',
      '睡眠维持困难型': 'F51.001',
      '早醒型': 'F51.002',
      '混合型': 'F51.003',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F51.010',
      '中度': 'F51.011',
      '重度': 'F51.012',
    },
    specifiers: ['伴共病', '不伴共病'],
    namePattern: ({ subtype, severity, specifiers }) => {
      const parts: string[] = ['失眠障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers.join('、'));
      return parts.join('，');
    },
  },
  'insomnia-state': {
    baseName: '失眠状态',
    icd10: 'F51.0',
    icd11: '7A00',
    aliases: ['失眠', '失眠状态', '睡眠障碍状态'],
    namePattern: () => '失眠状态',
  },
  'hypersomnia-state': {
    baseName: '嗜睡状态',
    icd10: 'F51.1',
    icd11: '7A01',
    aliases: ['嗜睡状态待排查', '过度嗜睡状态'],
    namePattern: () => '嗜睡状态',
  },
  'hypersomnolence-disorder': {
    baseName: '嗜睡障碍',
    icd10: 'F51.1',
    icd11: '7A01',
    aliases: ['嗜睡症', '过度嗜睡障碍'],
    subtypes: ['持续性', '反复发作性'],
    icd10BySubtype: {
      '持续性': 'F51.100',
      '反复发作性': 'F51.101',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F51.110',
      '中度': 'F51.111',
      '重度': 'F51.112',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['嗜睡障碍'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.join('，');
    },
  },
  narcolepsy: {
    baseName: '发作性睡病',
    icd10: 'G47.4',
    icd11: '7A02',
    aliases: ['嗜睡症', '发作性嗜睡', '猝睡症'],
    subtypes: ['1型（伴猝倒）', '2型（不伴猝倒）'],
    icd10BySubtype: {
      '1型（伴猝倒）': 'G47.41',
      '2型（不伴猝倒）': 'G47.42',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `发作性睡病，${subtype}`;
      return '发作性睡病';
    },
  },
  'obstructive-sleep-apnea': {
    baseName: '阻塞性睡眠呼吸暂停',
    icd10: 'G47.3',
    icd11: '7A10',
    aliases: ['OSA', '睡眠呼吸暂停', '打呼噜', '阻塞性睡眠呼吸暂停综合征'],
    subtypes: ['成人型', '儿童型', '中枢性混合型'],
    icd10BySubtype: {
      '成人型': 'G47.33',
      '儿童型': 'G47.30',
      '中枢性混合型': 'G47.31',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'G47.300',
      '中度': 'G47.301',
      '重度': 'G47.302',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['阻塞性睡眠呼吸暂停'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.join('，');
    },
  },
  'central-sleep-apnea': {
    baseName: '中枢性睡眠呼吸暂停',
    icd10: 'G47.3',
    icd11: '7A11',
    aliases: ['CSA', '中枢性睡眠呼吸暂停综合征'],
    subtypes: ['原发性中枢性睡眠呼吸暂停', '陈-施呼吸型', '药物所致', '其他医学状况所致'],
    icd10BySubtype: {
      '原发性中枢性睡眠呼吸暂停': 'G47.310',
      '陈-施呼吸型': 'G47.311',
      '药物所致': 'G47.312',
      '其他医学状况所致': 'G47.313',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `中枢性睡眠呼吸暂停（${subtype}）`;
      return '中枢性睡眠呼吸暂停';
    },
  },
  'sleep-related-hypoventilation': {
    baseName: '睡眠相关低通气',
    icd10: 'G47.3',
    icd11: '7A12',
    aliases: ['睡眠低通气综合征', '睡眠相关低通气障碍'],
    subtypes: ['肥胖低通气综合征', '先天性中枢性肺泡低通气', '迟发性中枢性低通气', '药物所致', '疾病状况所致'],
    icd10BySubtype: {
      '肥胖低通气综合征': 'G47.320',
      '先天性中枢性肺泡低通气': 'G47.321',
      '迟发性中枢性低通气': 'G47.322',
      '药物所致': 'G47.323',
      '疾病状况所致': 'G47.324',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `睡眠相关低通气（${subtype}）`;
      return '睡眠相关低通气';
    },
  },
  'circadian-rhythm-sleep-disorder': {
    baseName: '昼夜节律睡眠-觉醒障碍',
    icd10: 'G47.2',
    icd11: '7A04',
    aliases: ['昼夜节律紊乱', '睡眠节律障碍'],
    subtypes: ['睡眠时相延迟型', '睡眠时相提前型', '不规律型', '倒班型', '时差型', '非24小时型'],
    icd10BySubtype: {
      '睡眠时相延迟型': 'G47.21',
      '睡眠时相提前型': 'G47.22',
      '不规律型': 'G47.23',
      '倒班型': 'G47.26',
      '时差型': 'G47.25',
      '非24小时型': 'G47.24',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '昼夜节律睡眠-觉醒障碍';
      return `昼夜节律睡眠-觉醒障碍（${subtype}）`;
    },
  },
  nightmare: {
    baseName: '梦魇障碍',
    icd10: 'F51.5',
    icd11: '7B02',
    aliases: ['噩梦障碍', '噩梦'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F51.500',
      '中度': 'F51.501',
      '重度': 'F51.502',
    },
    namePattern: ({ severity }) => {
      if (severity) return `梦魇障碍，${severity}`;
      return '梦魇障碍';
    },
  },
  'rbd-disorder': {
    baseName: '快速眼动睡眠行为障碍',
    icd10: 'G47.8',
    icd11: '7B03',
    aliases: ['RBD', 'REM 睡眠行为障碍'],
    specifiers: ['特发性', '症状性（神经退行性疾病相关）'],
    namePattern: ({ specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? `，${specifiers.join('、')}` : '';
      return `快速眼动睡眠行为障碍（RBD）${sp}`;
    },
  },
  'restless-legs-syndrome': {
    baseName: '不宁腿综合征',
    icd10: 'G25.8',
    icd11: '7B05',
    aliases: ['不安腿综合征', 'RLS', '多动腿综合征'],
    subtypes: ['特发性', '继发性'],
    icd10BySubtype: {
      '特发性': 'G25.800',
      '继发性': 'G25.801',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'G25.810',
      '中度': 'G25.811',
      '重度': 'G25.812',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['不宁腿综合征'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.join('，');
    },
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
    aliases: ['女性性欲低下', '性唤起障碍'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F52.200',
      '获得型': 'F52.201',
      '广泛型': 'F52.202',
      '情境型': 'F52.203',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `女性性兴趣/唤起障碍，${subtype}`;
      return '女性性兴趣/唤起障碍';
    },
  },
  'male-hypoactive-sexual-desire': {
    baseName: '男性性欲减退障碍',
    icd10: 'F52.0',
    icd11: 'HA00',
    aliases: ['男性性欲低下', '性欲减退'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F52.000',
      '获得型': 'F52.001',
      '广泛型': 'F52.002',
      '情境型': 'F52.003',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `男性性欲减退障碍，${subtype}`;
      return '男性性欲减退障碍';
    },
  },
  'erectile-disorder': {
    baseName: '勃起功能障碍',
    icd10: 'F52.2',
    icd11: 'HA10',
    aliases: ['ED', '阳痿', '勃起障碍', '性功能勃起障碍'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F52.210',
      '获得型': 'F52.211',
      '广泛型': 'F52.212',
      '情境型': 'F52.213',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `勃起功能障碍，${subtype}`;
      return '勃起功能障碍';
    },
  },
  'premature-ejaculation': {
    baseName: '早泄（过早射精）',
    icd10: 'F52.4',
    icd11: 'HA20',
    aliases: ['射精过快', '早射'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F52.400',
      '获得型': 'F52.401',
      '广泛型': 'F52.402',
      '情境型': 'F52.403',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `早泄，${subtype}`;
      return '早泄（过早射精）';
    },
  },
  'female-orgasmic-disorder': {
    baseName: '女性性高潮障碍',
    icd10: 'F52.3',
    icd11: 'HA11',
    aliases: ['女性高潮障碍', '性快感缺失'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F52.300',
      '获得型': 'F52.301',
      '广泛型': 'F52.302',
      '情境型': 'F52.303',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `女性性高潮障碍，${subtype}`;
      return '女性性高潮障碍';
    },
  },
  'genito-pelvic-pain-penetration': {
    baseName: '生殖器-盆腔疼痛/插入障碍',
    icd10: 'F52.6',
    icd11: 'HA30',
    aliases: ['阴道痉挛', '性交疼痛', '性交困难', '盆底疼痛'],
    subtypes: ['终生型', '获得型'],
    icd10BySubtype: {
      '终生型': 'F52.600',
      '获得型': 'F52.601',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `生殖器-盆腔疼痛/插入障碍，${subtype}`;
      return '生殖器-盆腔疼痛/插入障碍';
    },
  },
  'gender-dysphoria': {
    baseName: '性别烦躁',
    icd10: 'F64.9',
    icd11: 'HA40',
    aliases: ['性别焦虑', '易性症', '性别认同障碍', '跨性别'],
    subtypes: ['儿童期', '青少年和成人期'],
    icd10BySubtype: {
      '儿童期': 'F64.2',
      '青少年和成人期': 'F64.9',
    },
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
    aliases: ['对立违抗障碍', 'ODD'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F91.300',
      '中度': 'F91.301',
      '重度': 'F91.302',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '对立违抗性障碍';
      return `对立违抗性障碍（${severity}）`;
    },
  },
  'conduct-disorder': {
    baseName: '品行障碍',
    icd10: 'F91.9',
    icd11: '6C91',
    aliases: ['行为障碍', '品行问题'],
    subtypes: [
      '儿童期起病型',
      '青少年期起病型',
      '成人期起病型',
      '未特定起病型',
      '伴有限的亲社会情绪',
      '轻度',
      '中度',
      '重度',
    ],
    icd10BySubtype: {
      '儿童期起病型': 'F91.0',
      '青少年期起病型': 'F91.1',
      '成人期起病型': 'F91.900',
      '未特定起病型': 'F91.9',
      '伴有限的亲社会情绪': 'F91.901',
      '轻度': 'F91.910',
      '中度': 'F91.911',
      '重度': 'F91.912',
    },
    specifiers: ['伴有限亲社会情感', '不伴有限亲社会情感'],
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
  'icd-unspecified-impulse-control': {
    baseName: '冲动控制障碍',
    icd10: 'F63.9',
    icd11: '6C7Z',
    aliases: ['冲动控制障碍待排查', '冲动控制问题', '冲动控制', '冲动障碍'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'F63.900',
      '中度': 'F63.901',
      '重度': 'F63.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '冲动控制障碍';
      return `冲动控制障碍（${severity}）`;
    },
  },
  'impulsive-state': {
    baseName: '冲动状态',
    icd10: 'F63.9',
    icd11: '6C7Z',
    aliases: ['冲动控制障碍状态', '冲动状态待排查'],
    namePattern: () => '冲动状态',
  },
  'emotional-instability-state': {
    baseName: '情绪不稳状态',
    icd10: 'F48.8',
    icd11: '6B28',
    aliases: ['情绪不稳定状态', '情绪波动状态', '情感不稳状态'],
    namePattern: () => '情绪不稳状态',
  },

  // ============ 性欲倒错障碍 ============
  voyeuristic: {
    baseName: '窥阴症',
    icd10: 'F65.3',
    icd11: '6D30',
    aliases: ['窥阴癖', '窥阴障碍', '偷窥癖'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.300',
      '获得型': 'F65.301',
      '广泛型': 'F65.302',
      '情境型': 'F65.303',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `窥阴症，${subtype}`;
      return '窥阴症';
    },
  },
  exhibitionistic: {
    baseName: '露阴症',
    icd10: 'F65.1',
    icd11: '6D31',
    aliases: ['露阴癖', '露阴障碍', '暴露癖'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.100',
      '获得型': 'F65.101',
      '广泛型': 'F65.102',
      '情境型': 'F65.103',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `露阴症，${subtype}`;
      return '露阴症';
    },
  },
  frotteuristic: {
    baseName: '摩擦症',
    icd10: 'F65.8',
    icd11: '6D32',
    aliases: ['摩擦癖', '摩擦障碍', '挨擦癖'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.800',
      '获得型': 'F65.801',
      '广泛型': 'F65.802',
      '情境型': 'F65.803',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `摩擦症，${subtype}`;
      return '摩擦症';
    },
  },
  'sexual-masochism': {
    baseName: '性受虐症',
    icd10: 'F65.5',
    icd11: '6D33',
    aliases: ['性受虐癖', '受虐狂', '性受虐障碍', '受虐症'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.500',
      '获得型': 'F65.501',
      '广泛型': 'F65.502',
      '情境型': 'F65.503',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `性受虐症，${subtype}`;
      return '性受虐症';
    },
  },
  'sexual-sadism': {
    baseName: '性施虐症',
    icd10: 'F65.5',
    icd11: '6D34',
    aliases: ['性施虐癖', '施虐狂', '性施虐障碍', '施虐症'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.510',
      '获得型': 'F65.511',
      '广泛型': 'F65.512',
      '情境型': 'F65.513',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `性施虐症，${subtype}`;
      return '性施虐症';
    },
  },
  pedophilic: {
    baseName: '恋童症',
    icd10: 'F65.4',
    icd11: '6D34',
    aliases: ['恋童癖', '恋童障碍', '恋童', '恋童病', '儿童性兴趣障碍'],
    subtypes: ['排他型', '非排他型', '仅男性', '仅女性', '男女都有'],
    icd10BySubtype: {
      '排他型': 'F65.400',
      '非排他型': 'F65.401',
      '仅男性': 'F65.402',
      '仅女性': 'F65.403',
      '男女都有': 'F65.404',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `恋童症，${subtype}`;
      return '恋童症';
    },
  },
  fetishistic: {
    baseName: '恋物症',
    icd10: 'F65.0',
    icd11: '6D35',
    aliases: ['恋物癖', '恋物障碍', '恋物病'],
    subtypes: ['终生型', '获得型', '广泛型', '情境型'],
    icd10BySubtype: {
      '终生型': 'F65.000',
      '获得型': 'F65.001',
      '广泛型': 'F65.002',
      '情境型': 'F65.003',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `恋物症，${subtype}`;
      return '恋物症';
    },
  },
  transvestic: {
    baseName: '异装症（恋物性异装症）',
    icd10: 'F65.2',
    icd11: '6D36',
    aliases: ['异装癖', '恋物性异装症', '异装障碍', '恋物性异装癖'],
    subtypes: ['伴恋物', '不伴恋物'],
    icd10BySubtype: {
      '伴恋物': 'F65.200',
      '不伴恋物': 'F65.201',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `异装症（恋物性异装症），${subtype}`;
      return '异装症（恋物性异装症）';
    },
  },

  // ============ 泌尿男科 ============
  'redundant-prepuce': {
    baseName: '包皮过长',
    icd10: 'N47.x',
    aliases: ['包皮冗余'],
    namePattern: () => '包皮过长',
  },
  phimosis: {
    baseName: '包茎',
    icd10: 'N47.x',
    aliases: ['生理性包茎', '病理性包茎'],
    namePattern: () => '包茎',
  },
  cryptorchidism: {
    baseName: '隐睾',
    icd10: 'Q53.x',
    icd11: '6A01',
    aliases: ['睾丸未降', '隐睾症'],
    subtypes: ['单侧', '双侧'],
    icd10BySubtype: {
      '单侧': 'Q53.900',
      '双侧': 'Q53.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '隐睾';
      return `隐睾（${subtype}）`;
    },
  },
  'testicular-hydrocele': {
    baseName: '睾丸鞘膜积液',
    icd10: 'N43.x',
    subtypes: ['交通性', '非交通性'],
    icd10BySubtype: {
      '交通性': 'N43.300',
      '非交通性': 'N43.301',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '睾丸鞘膜积液';
      return `睾丸鞘膜积液（${subtype}）`;
    },
  },
  varicocele: {
    baseName: '精索静脉曲张',
    icd10: 'I86.1',
    subtypes: ['轻度', '中度', '重度'],
    icd10BySubtype: {
      '轻度': 'I86.100',
      '中度': 'I86.101',
      '重度': 'I86.102',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '精索静脉曲张';
      return `精索静脉曲张（${subtype}）`;
    },
  },
  'bph': {
    baseName: '良性前列腺增生',
    icd10: 'N40',
    aliases: ['前列腺增生', '前列腺肥大', 'BPH'],
    namePattern: () => '良性前列腺增生',
  },
  'chronic-prostatitis': {
    baseName: '慢性前列腺炎',
    icd10: 'N41.1',
    subtypes: ['细菌性', '非细菌性', '慢性盆腔疼痛综合征'],
    icd10BySubtype: {
      '细菌性': 'N41.100',
      '非细菌性': 'N41.101',
      '慢性盆腔疼痛综合征': 'N41.102',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '慢性前列腺炎';
      return `慢性前列腺炎（${subtype}）`;
    },
  },
  'acute-prostatitis': {
    baseName: '急性前列腺炎',
    icd10: 'N41.0',
    namePattern: () => '急性前列腺炎',
  },
  'prostate-cancer': {
    baseName: '前列腺癌',
    icd10: 'C61',
    namePattern: () => '前列腺癌',
  },
  'bladder-cancer': {
    baseName: '膀胱癌',
    icd10: 'C67',
    subtypes: ['表浅性', '浸润性'],
    icd10BySubtype: {
      '表浅性': 'C67.900',
      '浸润性': 'C67.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '膀胱癌';
      return `膀胱癌（${subtype}）`;
    },
  },
  'renal-cell-carcinoma': {
    baseName: '肾癌',
    icd10: 'C64',
    aliases: ['肾细胞癌', '肾透明细胞癌'],
    namePattern: () => '肾癌',
  },
  'renal-calculus': {
    baseName: '肾结石',
    icd10: 'N20.0',
    aliases: ['肾石症', '肾盏结石', '肾盂结石'],
    namePattern: () => '肾结石',
  },
  'ureteral-calculus': {
    baseName: '输尿管结石',
    icd10: 'N20.1',
    namePattern: () => '输尿管结石',
  },
  cystitis: {
    baseName: '膀胱炎',
    icd10: 'N30.x',
    subtypes: ['急性细菌性', '慢性', '间质性'],
    icd10BySubtype: {
      '急性细菌性': 'N30.000',
      '慢性': 'N30.200',
      '间质性': 'N30.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '膀胱炎';
      return `膀胱炎（${subtype}）`;
    },
  },
  urethritis: {
    baseName: '尿道炎',
    icd10: 'N34.x',
    subtypes: ['淋菌性', '非淋菌性'],
    icd10BySubtype: {
      '淋菌性': 'A54.000',
      '非淋菌性': 'N34.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '尿道炎';
      return `尿道炎（${subtype}）`;
    },
  },
  'nephrotic-syndrome': {
    baseName: '肾病综合征',
    icd10: 'N04',
    subtypes: ['原发性', '继发性'],
    icd10BySubtype: {
      '原发性': 'N04.900',
      '继发性': 'N04.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肾病综合征';
      return `肾病综合征（${subtype}）`;
    },
  },
  'chronic-kidney-disease': {
    baseName: '慢性肾衰竭',
    icd10: 'N18',
    aliases: ['慢性肾功能不全', '慢性肾脏病', 'CKD'],
    severity: ['1 期', '2 期', '3 期', '4 期', '5 期（尿毒症期）'],
    icd10BySeverity: {
      '1 期': 'N18.1',
      '2 期': 'N18.2',
      '3 期': 'N18.3',
      '4 期': 'N18.4',
      '5 期（尿毒症期）': 'N18.5',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '慢性肾衰竭';
      return `慢性肾衰竭（${severity}）`;
    },
  },
  'acute-kidney-injury': {
    baseName: '急性肾衰竭',
    icd10: 'N17',
    aliases: ['急性肾损伤', 'AKI', '急性肾功能衰竭'],
    subtypes: ['肾前性', '肾性', '肾后性'],
    icd10BySubtype: {
      '肾前性': 'N17.000',
      '肾性': 'N17.900',
      '肾后性': 'N17.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '急性肾衰竭';
      return `急性肾衰竭（${subtype}）`;
    },
  },
  hypospadias: {
    baseName: '尿道下裂',
    icd10: 'Q54.x',
    subtypes: ['阴茎头型', '阴茎型', '阴囊型', '会阴型'],
    icd10BySubtype: {
      '阴茎头型': 'Q54.100',
      '阴茎型': 'Q54.101',
      '阴囊型': 'Q54.200',
      '会阴型': 'Q54.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '尿道下裂';
      return `尿道下裂（${subtype}）`;
    },
  },
  'undescended-testis': {
    baseName: '睾丸下降不全',
    icd10: 'Q53.x',
    namePattern: () => '睾丸下降不全',
  },
  'peyronie-disease': {
    baseName: '阴茎硬结症',
    icd10: 'N48.6',
    aliases: ['佩罗尼病', '阴茎纤维性海绵体炎'],
    namePattern: () => '阴茎硬结症',
  },
  epididymitis: {
    baseName: '附睾炎',
    icd10: 'N45.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'N45.100',
      '慢性': 'N45.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '附睾炎';
      return `${subtype}附睾炎`;
    },
  },
  orchitis: {
    baseName: '睾丸炎',
    icd10: 'N45.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'N45.101',
      '慢性': 'N45.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '睾丸炎';
      return `${subtype}睾丸炎`;
    },
  },

  // ============ 妇科 ============
  'menstrual-disorder': {
    baseName: '月经失调',
    icd10: 'N92.x',
    aliases: ['月经不调', '月经紊乱'],
    subtypes: ['月经频发', '月经稀发', '月经过多', '月经过少', '月经不规则'],
    icd10BySubtype: {
      '月经频发': 'N92.100',
      '月经稀发': 'N92.400',
      '月经过多': 'N92.000',
      '月经过少': 'N92.200',
      '月经不规则': 'N92.600',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '月经失调';
      return `月经失调（${subtype}）`;
    },
  },
  dysmenorrhea: {
    baseName: '痛经',
    icd10: 'N94.4',
    subtypes: ['原发性', '继发性'],
    icd10BySubtype: {
      '原发性': 'N94.500',
      '继发性': 'N94.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '痛经';
      return `痛经（${subtype}）`;
    },
  },
  amenorrhea: {
    baseName: '闭经',
    icd10: 'N91.x',
    subtypes: ['原发性', '继发性'],
    icd10BySubtype: {
      '原发性': 'N91.000',
      '继发性': 'N91.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '闭经';
      return `闭经（${subtype}）`;
    },
  },
  'polycystic-ovary-syndrome': {
    baseName: '多囊卵巢综合征',
    icd10: 'E28.2',
    aliases: ['PCOS', '多囊卵巢'],
    namePattern: () => '多囊卵巢综合征',
  },
  'uterine-fibroids': {
    baseName: '子宫肌瘤',
    icd10: 'D25.x',
    aliases: ['子宫平滑肌瘤'],
    subtypes: ['肌壁间', '浆膜下', '黏膜下'],
    icd10BySubtype: {
      '肌壁间': 'D25.200',
      '浆膜下': 'D25.100',
      '黏膜下': 'D25.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '子宫肌瘤';
      return `子宫肌瘤（${subtype}）`;
    },
  },
  'ovarian-cyst': {
    baseName: '卵巢囊肿',
    icd10: 'N83.x',
    subtypes: ['功能性', '子宫内膜异位囊肿', '浆液性囊腺瘤', '黏液性囊腺瘤'],
    icd10BySubtype: {
      '功能性': 'N83.000',
      '子宫内膜异位囊肿': 'N80.100',
      '浆液性囊腺瘤': 'D27.000',
      '黏液性囊腺瘤': 'D27.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '卵巢囊肿';
      return `卵巢囊肿（${subtype}）`;
    },
  },
  'pelvic-inflammatory-disease': {
    baseName: '盆腔炎',
    icd10: 'N70.x',
    aliases: ['盆腔炎性疾病', 'PID', '盆腔炎症'],
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'N70.000',
      '慢性': 'N70.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '盆腔炎';
      return `${subtype}盆腔炎`;
    },
  },
  cervicitis: {
    baseName: '宫颈炎',
    icd10: 'N72',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'N72.000',
      '慢性': 'N72.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '宫颈炎';
      return `${subtype}宫颈炎`;
    },
  },
  vaginitis: {
    baseName: '阴道炎',
    icd10: 'N76.x',
    subtypes: ['细菌性', '滴虫性', '假丝酵母菌性', '老年性', '婴幼儿'],
    icd10BySubtype: {
      '细菌性': 'N76.000',
      '滴虫性': 'A59.000',
      '假丝酵母菌性': 'B37.300',
      '老年性': 'N95.200',
      '婴幼儿': 'N76.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '阴道炎';
      return `阴道炎（${subtype}）`;
    },
  },
  'vulvovaginal-candidiasis': {
    baseName: '外阴阴道假丝酵母菌病',
    icd10: 'B37.3',
    aliases: ['霉菌性阴道炎', '念珠菌性阴道炎', 'VVC'],
    namePattern: () => '外阴阴道假丝酵母菌病',
  },
  'bacterial-vaginosis': {
    baseName: '细菌性阴道病',
    icd10: 'N76.x',
    aliases: ['BV', '加德纳菌阴道炎'],
    namePattern: () => '细菌性阴道病',
  },
  'trichomonal-vaginitis': {
    baseName: '滴虫性阴道炎',
    icd10: 'A59.x',
    namePattern: () => '滴虫性阴道炎',
  },
  endometriosis: {
    baseName: '子宫内膜异位症',
    icd10: 'N80.x',
    aliases: ['内异症', 'EM'],
    subtypes: ['卵巢型', '腹膜型', '深部浸润型', '子宫腺肌病'],
    icd10BySubtype: {
      '卵巢型': 'N80.100',
      '腹膜型': 'N80.300',
      '深部浸润型': 'N80.000',
      '子宫腺肌病': 'N80.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '子宫内膜异位症';
      return `子宫内膜异位症（${subtype}）`;
    },
  },
  adenomyosis: {
    baseName: '子宫腺肌病',
    icd10: 'N80.0',
    aliases: ['子宫腺肌症'],
    namePattern: () => '子宫腺肌病',
  },
  'dysfunctional-uterine-bleeding': {
    baseName: '功能失调性子宫出血',
    icd10: 'N93.8',
    aliases: ['功血', '异常子宫出血', 'DUB'],
    subtypes: ['无排卵型', '排卵型'],
    icd10BySubtype: {
      '无排卵型': 'N93.800',
      '排卵型': 'N93.801',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '功能失调性子宫出血';
      return `功能失调性子宫出血（${subtype}）`;
    },
  },
  'climacteric-syndrome': {
    baseName: '更年期综合征',
    icd10: 'N95.1',
    aliases: ['围绝经期综合征', '绝经综合征'],
    namePattern: () => '更年期综合征',
  },
  'ovarian-cancer': {
    baseName: '卵巢癌',
    icd10: 'C56',
    namePattern: () => '卵巢癌',
  },
  'endometrial-cancer': {
    baseName: '子宫内膜癌',
    icd10: 'C54.x',
    namePattern: () => '子宫内膜癌',
  },
  'cervical-cancer': {
    baseName: '宫颈癌',
    icd10: 'C53.x',
    namePattern: () => '宫颈癌',
  },
  'vulvar-cancer': {
    baseName: '外阴癌',
    icd10: 'C51.x',
    namePattern: () => '外阴癌',
  },
  'vaginal-cancer': {
    baseName: '阴道癌',
    icd10: 'C52',
    namePattern: () => '阴道癌',
  },
  'hydatidiform-mole': {
    baseName: '葡萄胎',
    icd10: 'O01.x',
    subtypes: ['完全性', '部分性'],
    icd10BySubtype: {
      '完全性': 'O01.000',
      '部分性': 'O01.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '葡萄胎';
      return `葡萄胎（${subtype}）`;
    },
  },
  'invasive-mole': {
    baseName: '侵蚀性葡萄胎',
    icd10: 'O01.x',
    aliases: ['恶性葡萄胎', '侵葡'],
    namePattern: () => '侵蚀性葡萄胎',
  },
  choriocarcinoma: {
    baseName: '绒毛膜癌',
    icd10: 'C58',
    aliases: ['绒癌'],
    namePattern: () => '绒毛膜癌',
  },

  // ============ 产科 ============
  'ectopic-pregnancy': {
    baseName: '异位妊娠',
    icd10: 'O00.x',
    aliases: ['宫外孕'],
    subtypes: ['输卵管妊娠', '卵巢妊娠', '腹腔妊娠', '宫颈妊娠'],
    icd10BySubtype: {
      '输卵管妊娠': 'O00.100',
      '卵巢妊娠': 'O00.200',
      '腹腔妊娠': 'O00.300',
      '宫颈妊娠': 'O00.800',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '异位妊娠';
      return `异位妊娠（${subtype}）`;
    },
  },
  'threatened-abortion': {
    baseName: '先兆流产',
    icd10: 'O20.0',
    namePattern: () => '先兆流产',
  },
  'inevitable-abortion': {
    baseName: '难免流产',
    icd10: 'O03.x',
    namePattern: () => '难免流产',
  },
  'habitual-abortion': {
    baseName: '习惯性流产',
    icd10: 'N96',
    aliases: ['复发性流产'],
    namePattern: () => '习惯性流产',
  },
  'placenta-previa': {
    baseName: '前置胎盘',
    icd10: 'O44.x',
    subtypes: ['完全性', '部分性', '边缘性', '低置胎盘'],
    icd10BySubtype: {
      '完全性': 'O44.000',
      '部分性': 'O44.100',
      '边缘性': 'O44.101',
      '低置胎盘': 'O44.800',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '前置胎盘';
      return `前置胎盘（${subtype}）`;
    },
  },
  'placental-abruption': {
    baseName: '胎盘早剥',
    icd10: 'O45.x',
    namePattern: () => '胎盘早剥',
  },
  'gestational-diabetes': {
    baseName: '妊娠期糖尿病',
    icd10: 'O24.x',
    aliases: ['GDM', '妊娠糖尿病'],
    namePattern: () => '妊娠期糖尿病',
  },
  'gestational-hypertension': {
    baseName: '妊娠期高血压',
    icd10: 'O13.x',
    aliases: ['妊高症', '妊娠高血压'],
    namePattern: () => '妊娠期高血压',
  },
  'preeclampsia': {
    baseName: '子痫前期',
    icd10: 'O14.x',
    severity: ['轻度', '重度'],
    icd10BySeverity: {
      '轻度': 'O14.0',
      '重度': 'O14.1',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '子痫前期';
      return `子痫前期（${severity}）`;
    },
  },
  eclampsia: {
    baseName: '子痫',
    icd10: 'O15.x',
    namePattern: () => '子痫',
  },
  'postpartum-hemorrhage': {
    baseName: '产后出血',
    icd10: 'O72.x',
    namePattern: () => '产后出血',
  },
  polyhydramnios: {
    baseName: '羊水过多',
    icd10: 'O40.x',
    namePattern: () => '羊水过多',
  },
  oligohydramnios: {
    baseName: '羊水过少',
    icd10: 'O41.x',
    namePattern: () => '羊水过少',
  },
  'fetal-distress': {
    baseName: '胎儿宫内窘迫',
    icd10: 'O68.x',
    aliases: ['胎儿窘迫'],
    namePattern: () => '胎儿宫内窘迫',
  },
  'premature-rupture-of-membranes': {
    baseName: '胎膜早破',
    icd10: 'O42.x',
    aliases: ['PROM', '早破水'],
    namePattern: () => '胎膜早破',
  },
  'preterm-birth': {
    baseName: '早产',
    icd10: 'O60.x',
    namePattern: () => '早产',
  },
  'postterm-pregnancy': {
    baseName: '过期妊娠',
    icd10: 'O48.x',
    namePattern: () => '过期妊娠',
  },
  'multiple-pregnancy': {
    baseName: '多胎妊娠',
    icd10: 'O30.x',
    subtypes: ['双胎', '三胎', '四胎及以上'],
    icd10BySubtype: {
      '双胎': 'O30.000',
      '三胎': 'O30.100',
      '四胎及以上': 'O30.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '多胎妊娠';
      return `多胎妊娠（${subtype}）`;
    },
  },

  // ============ 心血管内科 ============
  hypertension: {
    baseName: '高血压',
    icd10: 'I10',
    aliases: ['原发性高血压', '高血压病', '血压高'],
    severity: ['1 级（轻度）', '2 级（中度）', '3 级（重度）'],
    icd10BySeverity: {
      '1 级（轻度）': 'I10.000',
      '2 级（中度）': 'I10.001',
      '3 级（重度）': 'I10.002',
    },
    specifiers: ['低危', '中危', '高危', '很高危'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['高血压'];
      if (severity) parts.push(severity);
      if (specifiers && specifiers.length > 0) parts.push(specifiers[0]);
      return parts.join('，');
    },
  },
  'hypertensive-heart-disease': {
    baseName: '高血压性心脏病',
    icd10: 'I11.x',
    aliases: ['高心病'],
    namePattern: () => '高血压性心脏病',
  },
  'coronary-artery-disease': {
    baseName: '冠状动脉粥样硬化性心脏病',
    icd10: 'I25.x',
    aliases: ['冠心病', '冠状动脉性心脏病', '缺血性心脏病'],
    namePattern: () => '冠状动脉粥样硬化性心脏病',
  },
  angina: {
    baseName: '心绞痛',
    icd10: 'I20.x',
    subtypes: ['稳定型', '不稳定型', '变异型'],
    icd10BySubtype: {
      '稳定型': 'I20.800',
      '不稳定型': 'I20.000',
      '变异型': 'I20.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '心绞痛';
      return `心绞痛（${subtype}）`;
    },
  },
  'acute-myocardial-infarction': {
    baseName: '急性心肌梗死',
    icd10: 'I21.x',
    aliases: ['心梗', '急性心梗', 'AMI'],
    subtypes: ['ST 段抬高型', '非 ST 段抬高型'],
    icd10BySubtype: {
      'ST 段抬高型': 'I21.900',
      '非 ST 段抬高型': 'I21.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '急性心肌梗死';
      return `急性心肌梗死（${subtype}）`;
    },
  },
  'old-myocardial-infarction': {
    baseName: '陈旧性心肌梗死',
    icd10: 'I25.2',
    aliases: ['陈旧心梗'],
    namePattern: () => '陈旧性心肌梗死',
  },
  'heart-failure': {
    baseName: '心力衰竭',
    icd10: 'I50.x',
    aliases: ['心衰', '心功能不全'],
    subtypes: ['左心衰竭', '右心衰竭', '全心衰竭'],
    icd10BySubtype: {
      '左心衰竭': 'I50.100',
      '右心衰竭': 'I50.000',
      '全心衰竭': 'I50.900',
    },
    severity: ['NYHA I 级', 'NYHA II 级', 'NYHA III 级', 'NYHA IV 级'],
    icd10BySeverity: {
      'NYHA I 级': 'I50.901',
      'NYHA II 级': 'I50.902',
      'NYHA III 级': 'I50.903',
      'NYHA IV 级': 'I50.904',
    },
    namePattern: ({ subtype, severity }) => {
      const base = '心力衰竭';
      const st = subtype ? `，${subtype}` : '';
      const se = severity ? `，${severity}` : '';
      return `${base}${st}${se}`;
    },
  },
  arrhythmia: {
    baseName: '心律失常',
    icd10: 'I49.x',
    namePattern: () => '心律失常',
  },
  'atrial-fibrillation': {
    baseName: '心房颤动',
    icd10: 'I48.x',
    aliases: ['房颤', '房纤颤'],
    subtypes: ['阵发性', '持续性', '永久性', '长程持续性'],
    icd10BySubtype: {
      '阵发性': 'I48.000',
      '持续性': 'I48.100',
      '永久性': 'I48.200',
      '长程持续性': 'I48.201',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '心房颤动';
      return `心房颤动（${subtype}）`;
    },
  },
  'paroxysmal-svt': {
    baseName: '阵发性室上性心动过速',
    icd10: 'I47.1',
    aliases: ['室上速', 'PSVT'],
    namePattern: () => '阵发性室上性心动过速',
  },
  'premature-ventricular-contractions': {
    baseName: '室性早搏',
    icd10: 'I49.3',
    aliases: ['室早', '室性期前收缩', 'PVC'],
    namePattern: () => '室性早搏',
  },
  'premature-atrial-contractions': {
    baseName: '房性早搏',
    icd10: 'I49.1',
    aliases: ['房早', '房性期前收缩', 'PAC'],
    namePattern: () => '房性早搏',
  },
  'av-block': {
    baseName: '房室传导阻滞',
    icd10: 'I44.x',
    aliases: ['AVB', '房室阻滞'],
    subtypes: ['I 度', 'II 度 I 型', 'II 度 II 型', 'III 度（完全性）'],
    icd10BySubtype: {
      'I 度': 'I44.000',
      'II 度 I 型': 'I44.100',
      'II 度 II 型': 'I44.101',
      'III 度（完全性）': 'I44.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '房室传导阻滞';
      return `房室传导阻滞（${subtype}）`;
    },
  },
  'valvular-heart-disease': {
    baseName: '心脏瓣膜病',
    icd10: 'I34-I37',
    namePattern: () => '心脏瓣膜病',
  },
  'mitral-stenosis': {
    baseName: '二尖瓣狭窄',
    icd10: 'I05.0',
    namePattern: () => '二尖瓣狭窄',
  },
  'aortic-regurgitation': {
    baseName: '主动脉瓣关闭不全',
    icd10: 'I35.1',
    aliases: ['主动脉瓣反流'],
    namePattern: () => '主动脉瓣关闭不全',
  },
  cardiomyopathy: {
    baseName: '心肌病',
    icd10: 'I42.x',
    namePattern: () => '心肌病',
  },
  'dilated-cardiomyopathy': {
    baseName: '扩张型心肌病',
    icd10: 'I42.0',
    aliases: ['扩心病', 'DCM'],
    namePattern: () => '扩张型心肌病',
  },
  'hypertrophic-cardiomyopathy': {
    baseName: '肥厚型心肌病',
    icd10: 'I42.1',
    aliases: ['HCM'],
    specifiers: ['梗阻性', '非梗阻性'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `肥厚型心肌病（${specifiers[0]}）`;
      return '肥厚型心肌病';
    },
  },
  myocarditis: {
    baseName: '心肌炎',
    icd10: 'I40.x',
    subtypes: ['病毒性', '细菌性'],
    icd10BySubtype: {
      '病毒性': 'I40.000',
      '细菌性': 'I40.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '心肌炎';
      return `心肌炎（${subtype}）`;
    },
  },
  pericarditis: {
    baseName: '心包炎',
    icd10: 'I30.x',
    subtypes: ['急性', '慢性', '缩窄性'],
    icd10BySubtype: {
      '急性': 'I30.900',
      '慢性': 'I31.100',
      '缩窄性': 'I31.101',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '心包炎';
      return `心包炎（${subtype}）`;
    },
  },
  'infective-endocarditis': {
    baseName: '感染性心内膜炎',
    icd10: 'I33.x',
    namePattern: () => '感染性心内膜炎',
  },
  'cor-pulmonale': {
    baseName: '肺源性心脏病',
    icd10: 'I27.x',
    aliases: ['肺心病'],
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'I27.800',
      '慢性': 'I27.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肺源性心脏病';
      return `${subtype}肺源性心脏病`;
    },
  },
  'aortic-dissection': {
    baseName: '主动脉夹层',
    icd10: 'I71.0',
    aliases: ['主动脉夹层动脉瘤'],
    subtypes: ['Stanford A 型', 'Stanford B 型'],
    icd10BySubtype: {
      'Stanford A 型': 'I71.000',
      'Stanford B 型': 'I71.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '主动脉夹层';
      return `主动脉夹层（${subtype}）`;
    },
  },
  'deep-vein-thrombosis': {
    baseName: '深静脉血栓形成',
    icd10: 'I80.x',
    aliases: ['DVT', '下肢深静脉血栓'],
    namePattern: () => '深静脉血栓形成',
  },
  'pulmonary-embolism': {
    baseName: '肺栓塞',
    icd10: 'I26.x',
    aliases: ['肺动脉栓塞', '肺血栓栓塞症', 'PE'],
    severity: ['低危', '中危', '高危'],
    icd10BySeverity: {
      '低危': 'I26.900',
      '中危': 'I26.901',
      '高危': 'I26.000',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '肺栓塞';
      return `肺栓塞（${severity}）`;
    },
  },
  'peripheral-arterial-disease': {
    baseName: '外周动脉疾病',
    icd10: 'I70.x',
    aliases: ['PAD', '下肢动脉硬化闭塞症'],
    namePattern: () => '外周动脉疾病',
  },
  'varicose-veins-lower-limb': {
    baseName: '下肢静脉曲张',
    icd10: 'I83.x',
    namePattern: () => '下肢静脉曲张',
  },

  // ============ 呼吸内科 ============
  'acute-uri': {
    baseName: '急性上呼吸道感染',
    icd10: 'J06.9',
    aliases: ['上感', '感冒', '上呼吸道感染'],
    namePattern: () => '急性上呼吸道感染',
  },
  influenza: {
    baseName: '流行性感冒',
    icd10: 'J10.x',
    aliases: ['流感'],
    subtypes: ['甲型', '乙型', '丙型'],
    icd10BySubtype: {
      '甲型': 'J10.x00',
      '乙型': 'J10.x01',
      '丙型': 'J10.x02',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '流行性感冒';
      return `流行性感冒（${subtype}）`;
    },
  },
  'acute-bronchitis': {
    baseName: '急性支气管炎',
    icd10: 'J20.x',
    namePattern: () => '急性支气管炎',
  },
  'chronic-bronchitis': {
    baseName: '慢性支气管炎',
    icd10: 'J41.x',
    namePattern: () => '慢性支气管炎',
  },
  pneumonia: {
    baseName: '肺炎',
    icd10: 'J18.x',
    subtypes: ['大叶性', '小叶性', '间质性'],
    icd10BySubtype: {
      '大叶性': 'J18.100',
      '小叶性': 'J18.000',
      '间质性': 'J18.800',
    },
    severity: ['轻型', '普通型', '重型', '危重型'],
    icd10BySeverity: {
      '轻型': 'J18.900',
      '普通型': 'J18.901',
      '重型': 'J18.902',
      '危重型': 'J18.903',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['肺炎'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.length > 1 ? parts.join('，') : '肺炎';
    },
  },
  'community-acquired-pneumonia': {
    baseName: '社区获得性肺炎',
    icd10: 'J18.9',
    aliases: ['CAP'],
    namePattern: () => '社区获得性肺炎',
  },
  'hospital-acquired-pneumonia': {
    baseName: '医院获得性肺炎',
    icd10: 'J18.9',
    aliases: ['HAP', '医院内肺炎'],
    namePattern: () => '医院获得性肺炎',
  },
  'bronchial-asthma': {
    baseName: '支气管哮喘',
    icd10: 'J45.x',
    aliases: ['哮喘'],
    severity: ['轻度持续', '中度持续', '重度持续'],
    icd10BySeverity: {
      '轻度持续': 'J45.000',
      '中度持续': 'J45.100',
      '重度持续': 'J45.900',
    },
    specifiers: ['急性发作期', '慢性持续期', '临床缓解期'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['支气管哮喘'];
      if (specifiers && specifiers.length > 0) parts.push(specifiers[0]);
      if (severity) parts.push(severity);
      return parts.length > 1 ? parts.join('，') : '支气管哮喘';
    },
  },
  copd: {
    baseName: '慢性阻塞性肺疾病',
    icd10: 'J44.x',
    aliases: ['COPD', '慢阻肺', '慢性阻塞性肺病'],
    severity: ['GOLD 1 级（轻度）', 'GOLD 2 级（中度）', 'GOLD 3 级（重度）', 'GOLD 4 级（极重度）'],
    icd10BySeverity: {
      'GOLD 1 级（轻度）': 'J44.000',
      'GOLD 2 级（中度）': 'J44.100',
      'GOLD 3 级（重度）': 'J44.900',
      'GOLD 4 级（极重度）': 'J44.901',
    },
    specifiers: ['急性加重期', '稳定期'],
    namePattern: ({ severity, specifiers }) => {
      const parts: string[] = ['慢性阻塞性肺疾病'];
      if (specifiers && specifiers.length > 0) parts.push(specifiers[0]);
      if (severity) parts.push(severity);
      return parts.length > 1 ? parts.join('，') : '慢性阻塞性肺疾病';
    },
  },
  emphysema: {
    baseName: '肺气肿',
    icd10: 'J43.x',
    namePattern: () => '肺气肿',
  },
  tuberculosis: {
    baseName: '肺结核',
    icd10: 'A15.x',
    aliases: ['结核', '肺痨', 'TB'],
    subtypes: ['原发性', '血行播散性', '继发性', '结核性胸膜炎'],
    icd10BySubtype: {
      '原发性': 'A15.000',
      '血行播散性': 'A15.001',
      '继发性': 'A15.200',
      '结核性胸膜炎': 'A15.600',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肺结核';
      return `肺结核（${subtype}）`;
    },
  },
  'lung-cancer': {
    baseName: '肺癌',
    icd10: 'C34.x',
    subtypes: ['鳞状细胞癌', '腺癌', '小细胞癌', '大细胞癌'],
    icd10BySubtype: {
      '鳞状细胞癌': 'C34.900',
      '腺癌': 'C34.901',
      '小细胞癌': 'C34.902',
      '大细胞癌': 'C34.903',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肺癌';
      return `肺癌（${subtype}）`;
    },
  },
  'lung-abscess': {
    baseName: '肺脓肿',
    icd10: 'J85.1',
    namePattern: () => '肺脓肿',
  },
  bronchiectasis: {
    baseName: '支气管扩张',
    icd10: 'J47.x',
    aliases: ['支扩'],
    namePattern: () => '支气管扩张',
  },
  'interstitial-lung-disease': {
    baseName: '间质性肺病',
    icd10: 'J84.x',
    aliases: ['ILD', '弥漫性间质性肺疾病'],
    namePattern: () => '间质性肺病',
  },
  sarcoidosis: {
    baseName: '肺结节病',
    icd10: 'D86.x',
    namePattern: () => '肺结节病',
  },
  pleurisy: {
    baseName: '胸膜炎',
    icd10: 'J90',
    aliases: ['胸腔积液', '肋膜炎'],
    subtypes: ['干性', '渗出性'],
    icd10BySubtype: {
      '干性': 'J90.000',
      '渗出性': 'J90.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '胸膜炎';
      return `胸膜炎（${subtype}）`;
    },
  },
  pneumothorax: {
    baseName: '气胸',
    icd10: 'J93.x',
    subtypes: ['闭合性', '开放性', '张力性'],
    icd10BySubtype: {
      '闭合性': 'J93.900',
      '开放性': 'J93.901',
      '张力性': 'J93.902',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '气胸';
      return `气胸（${subtype}）`;
    },
  },
  'spontaneous-pneumothorax': {
    baseName: '自发性气胸',
    icd10: 'J93.0',
    namePattern: () => '自发性气胸',
  },
  'sleep-apnea-syndrome': {
    baseName: '睡眠呼吸暂停综合征',
    icd10: 'G47.3',
    aliases: ['SAS', '睡眠呼吸暂停低通气综合征'],
    namePattern: () => '睡眠呼吸暂停综合征',
  },
  'pulmonary-hypertension': {
    baseName: '肺动脉高压',
    icd10: 'I27.x',
    aliases: ['PAH', '肺高压'],
    namePattern: () => '肺动脉高压',
  },
  'respiratory-failure': {
    baseName: '呼吸衰竭',
    icd10: 'J96.x',
    subtypes: ['I 型', 'II 型'],
    icd10BySubtype: {
      'I 型': 'J96.900',
      'II 型': 'J96.901',
    },
    severity: ['急性', '慢性'],
    icd10BySeverity: {
      '急性': 'J96.000',
      '慢性': 'J96.100',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = ['呼吸衰竭'];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      return parts.length > 1 ? parts.join('，') : '呼吸衰竭';
    },
  },
  ards: {
    baseName: '急性呼吸窘迫综合征',
    icd10: 'J80',
    aliases: ['ARDS', '成人呼吸窘迫综合征'],
    namePattern: () => '急性呼吸窘迫综合征',
  },
  pneumoconiosis: {
    baseName: '尘肺',
    icd10: 'J60-J64',
    subtypes: ['矽肺', '煤工尘肺', '石棉肺', '电焊工尘肺'],
    icd10BySubtype: {
      '矽肺': 'J62.800',
      '煤工尘肺': 'J60.000',
      '石棉肺': 'J61.x00',
      '电焊工尘肺': 'J63.800',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '尘肺';
      return `尘肺（${subtype}）`;
    },
  },

  // ============ 消化内科 ============
  gerd: {
    baseName: '胃食管反流病',
    icd10: 'K21.x',
    aliases: ['GERD', '胃食道反流'],
    namePattern: () => '胃食管反流病',
  },
  'reflux-esophagitis': {
    baseName: '反流性食管炎',
    icd10: 'K21.0',
    namePattern: () => '反流性食管炎',
  },
  'chronic-gastritis': {
    baseName: '慢性胃炎',
    icd10: 'K29.x',
    subtypes: ['浅表性', '萎缩性', '糜烂性'],
    icd10BySubtype: {
      '浅表性': 'K29.300',
      '萎缩性': 'K29.400',
      '糜烂性': 'K29.500',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '慢性胃炎';
      return `慢性胃炎（${subtype}）`;
    },
  },
  'acute-gastritis': {
    baseName: '急性胃炎',
    icd10: 'K29.0',
    namePattern: () => '急性胃炎',
  },
  'peptic-ulcer': {
    baseName: '消化性溃疡',
    icd10: 'K25-K28',
    subtypes: ['胃溃疡', '十二指肠溃疡', '复合性溃疡'],
    icd10BySubtype: {
      '胃溃疡': 'K25.900',
      '十二指肠溃疡': 'K26.900',
      '复合性溃疡': 'K28.900',
    },
    specifiers: ['活动期', '愈合期', '瘢痕期'],
    namePattern: ({ subtype, specifiers }) => {
      const base = subtype || '消化性溃疡';
      const sp = specifiers && specifiers.length > 0 ? `（${specifiers[0]}）` : '';
      return `${base}${sp}`;
    },
  },
  'gastric-ulcer': {
    baseName: '胃溃疡',
    icd10: 'K25.x',
    namePattern: () => '胃溃疡',
  },
  'duodenal-ulcer': {
    baseName: '十二指肠溃疡',
    icd10: 'K26.x',
    namePattern: () => '十二指肠溃疡',
  },
  'functional-dyspepsia': {
    baseName: '功能性消化不良',
    icd10: 'K30',
    aliases: ['FD', '消化不良'],
    namePattern: () => '功能性消化不良',
  },
  'irritable-bowel-syndrome': {
    baseName: '肠易激综合征',
    icd10: 'K58.x',
    aliases: ['IBS', '肠易激惹综合征'],
    subtypes: ['腹泻型', '便秘型', '混合型', '不定型'],
    icd10BySubtype: {
      '腹泻型': 'K58.100',
      '便秘型': 'K58.000',
      '混合型': 'K58.900',
      '不定型': 'K58.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肠易激综合征';
      return `肠易激综合征（${subtype}）`;
    },
  },
  'inflammatory-bowel-disease': {
    baseName: '炎症性肠病',
    icd10: 'K50-K51',
    aliases: ['IBD'],
    namePattern: () => '炎症性肠病',
  },
  'crohn-disease': {
    baseName: '克罗恩病',
    icd10: 'K50.x',
    aliases: ['CD', '局限性肠炎'],
    namePattern: () => '克罗恩病',
  },
  'ulcerative-colitis': {
    baseName: '溃疡性结肠炎',
    icd10: 'K51.x',
    aliases: ['UC'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'K51.900',
      '中度': 'K51.901',
      '重度': 'K51.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '溃疡性结肠炎';
      return `溃疡性结肠炎（${severity}）`;
    },
  },
  'acute-gastroenteritis': {
    baseName: '急性胃肠炎',
    icd10: 'A09',
    namePattern: () => '急性胃肠炎',
  },
  'bacillary-dysentery': {
    baseName: '细菌性痢疾',
    icd10: 'A03.x',
    aliases: ['菌痢', '志贺菌病'],
    namePattern: () => '细菌性痢疾',
  },
  'viral-hepatitis': {
    baseName: '病毒性肝炎',
    icd10: 'B15-B19',
    subtypes: ['甲型', '乙型', '丙型', '丁型', '戊型'],
    icd10BySubtype: {
      '甲型': 'B15.900',
      '乙型': 'B18.100',
      '丙型': 'B18.200',
      '丁型': 'B18.000',
      '戊型': 'B17.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '病毒性肝炎';
      return `病毒性肝炎（${subtype}）`;
    },
  },
  'hepatitis-a': {
    baseName: '甲型肝炎',
    icd10: 'B15',
    aliases: ['甲肝'],
    namePattern: () => '甲型肝炎',
  },
  'hepatitis-b': {
    baseName: '乙型肝炎',
    icd10: 'B18.1',
    aliases: ['乙肝', 'HBV'],
    namePattern: () => '乙型肝炎',
  },
  'hepatitis-c': {
    baseName: '丙型肝炎',
    icd10: 'B18.2',
    aliases: ['丙肝', 'HCV'],
    namePattern: () => '丙型肝炎',
  },
  cirrhosis: {
    baseName: '肝硬化',
    icd10: 'K74.x',
    aliases: ['肝硬变'],
    subtypes: ['乙肝后', '丙肝后', '酒精性', '胆汁性'],
    icd10BySubtype: {
      '乙肝后': 'K74.600',
      '丙肝后': 'K74.601',
      '酒精性': 'K70.300',
      '胆汁性': 'K74.300',
    },
    severity: ['代偿期', '失代偿期'],
    icd10BySeverity: {
      '代偿期': 'K74.602',
      '失代偿期': 'K74.603',
    },
    namePattern: ({ subtype, severity }) => {
      const base = subtype ? `${subtype}肝硬化` : '肝硬化';
      const se = severity ? `（${severity}）` : '';
      return `${base}${se}`;
    },
  },
  'hepatic-encephalopathy': {
    baseName: '肝性脑病',
    icd10: 'K72.x',
    aliases: ['肝昏迷'],
    namePattern: () => '肝性脑病',
  },
  'fatty-liver': {
    baseName: '脂肪肝',
    icd10: 'K76.0',
    aliases: ['非酒精性脂肪肝', 'NAFLD'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'K76.000',
      '中度': 'K76.001',
      '重度': 'K76.002',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '脂肪肝';
      return `脂肪肝（${severity}）`;
    },
  },
  'alcoholic-liver-disease': {
    baseName: '酒精性肝病',
    icd10: 'K70.x',
    aliases: ['酒精肝', 'ALD'],
    subtypes: ['酒精性脂肪肝', '酒精性肝炎', '酒精性肝硬化'],
    icd10BySubtype: {
      '酒精性脂肪肝': 'K70.000',
      '酒精性肝炎': 'K70.100',
      '酒精性肝硬化': 'K70.300',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '酒精性肝病';
      return `酒精性肝病（${subtype}）`;
    },
  },
  'drug-induced-liver-injury': {
    baseName: '药物性肝损伤',
    icd10: 'K71.x',
    aliases: ['DILI', '药物性肝炎'],
    namePattern: () => '药物性肝损伤',
  },
  cholecystitis: {
    baseName: '胆囊炎',
    icd10: 'K81.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'K81.000',
      '慢性': 'K81.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '胆囊炎';
      return `${subtype}胆囊炎`;
    },
  },
  cholelithiasis: {
    baseName: '胆石症',
    icd10: 'K80.x',
    aliases: ['胆结石', '胆囊结石'],
    subtypes: ['胆囊结石', '胆总管结石', '肝内胆管结石'],
    icd10BySubtype: {
      '胆囊结石': 'K80.200',
      '胆总管结石': 'K80.500',
      '肝内胆管结石': 'K80.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '胆石症';
      return `胆石症（${subtype}）`;
    },
  },
  'acute-pancreatitis': {
    baseName: '急性胰腺炎',
    icd10: 'K85.x',
    severity: ['轻症', '中度重症', '重症'],
    icd10BySeverity: {
      '轻症': 'K85.900',
      '中度重症': 'K85.901',
      '重症': 'K85.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '急性胰腺炎';
      return `急性胰腺炎（${severity}）`;
    },
  },
  'chronic-pancreatitis': {
    baseName: '慢性胰腺炎',
    icd10: 'K86.x',
    namePattern: () => '慢性胰腺炎',
  },
  'pancreatic-cancer': {
    baseName: '胰腺癌',
    icd10: 'C25.x',
    namePattern: () => '胰腺癌',
  },
  'gastric-cancer': {
    baseName: '胃癌',
    icd10: 'C16.x',
    namePattern: () => '胃癌',
  },
  'colorectal-cancer': {
    baseName: '结直肠癌',
    icd10: 'C18.x',
    aliases: ['大肠癌', '结肠癌', '直肠癌'],
    namePattern: () => '结直肠癌',
  },
  'esophageal-cancer': {
    baseName: '食管癌',
    icd10: 'C15.x',
    namePattern: () => '食管癌',
  },
  'liver-cancer': {
    baseName: '肝癌',
    icd10: 'C22.x',
    aliases: ['肝细胞癌', 'HCC', '原发性肝癌'],
    namePattern: () => '肝癌',
  },
  appendicitis: {
    baseName: '阑尾炎',
    icd10: 'K35.x',
    subtypes: ['急性', '慢性', '化脓性', '坏疽穿孔性'],
    icd10BySubtype: {
      '急性': 'K35.800',
      '慢性': 'K36.x00',
      '化脓性': 'K35.801',
      '坏疽穿孔性': 'K35.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '阑尾炎';
      return `${subtype}阑尾炎`;
    },
  },
  'intestinal-obstruction': {
    baseName: '肠梗阻',
    icd10: 'K56.x',
    subtypes: ['机械性', '动力性', '血运性'],
    icd10BySubtype: {
      '机械性': 'K56.600',
      '动力性': 'K56.000',
      '血运性': 'K56.601',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肠梗阻';
      return `肠梗阻（${subtype}）`;
    },
  },
  'gi-bleeding': {
    baseName: '消化道出血',
    icd10: 'K92.2',
    subtypes: ['上消化道出血', '下消化道出血'],
    icd10BySubtype: {
      '上消化道出血': 'K92.200',
      '下消化道出血': 'K92.201',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '消化道出血';
      return subtype;
    },
  },
  'upper-gi-bleeding': {
    baseName: '上消化道出血',
    icd10: 'K92.2',
    namePattern: () => '上消化道出血',
  },
  'lower-gi-bleeding': {
    baseName: '下消化道出血',
    icd10: 'K92.2',
    namePattern: () => '下消化道出血',
  },
  constipation: {
    baseName: '便秘',
    icd10: 'K59.0',
    subtypes: ['功能性', '器质性'],
    icd10BySubtype: {
      '功能性': 'K59.000',
      '器质性': 'K59.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '便秘';
      return `便秘（${subtype}）`;
    },
  },
  diarrhea: {
    baseName: '腹泻',
    icd10: 'K59.1',
    aliases: ['拉肚子'],
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'K59.100',
      '慢性': 'K59.101',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '腹泻';
      return `${subtype}腹泻`;
    },
  },
  hemorrhoids: {
    baseName: '痔',
    icd10: 'I84.x',
    subtypes: ['内痔', '外痔', '混合痔'],
    icd10BySubtype: {
      '内痔': 'I84.200',
      '外痔': 'I84.300',
      '混合痔': 'I84.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '痔';
      return `痔（${subtype}）`;
    },
  },
  'anal-fissure': {
    baseName: '肛裂',
    icd10: 'K60.2',
    namePattern: () => '肛裂',
  },
  'anal-fistula': {
    baseName: '肛瘘',
    icd10: 'K60.3',
    aliases: ['肛门直肠瘘'],
    namePattern: () => '肛瘘',
  },
  'rectal-prolapse': {
    baseName: '直肠脱垂',
    icd10: 'K62.3',
    aliases: ['脱肛'],
    namePattern: () => '直肠脱垂',
  },
  'inguinal-hernia': {
    baseName: '腹股沟疝',
    icd10: 'K40.x',
    subtypes: ['斜疝', '直疝'],
    icd10BySubtype: {
      '斜疝': 'K40.900',
      '直疝': 'K40.901',
    },
    specifiers: ['易复性', '难复性', '嵌顿性', '绞窄性'],
    namePattern: ({ subtype, specifiers }) => {
      const base = subtype ? `腹股沟${subtype}` : '腹股沟疝';
      const sp = specifiers && specifiers.length > 0 ? `（${specifiers[0]}）` : '';
      return `${base}${sp}`;
    },
  },
  'umbilical-hernia': {
    baseName: '脐疝',
    icd10: 'K42.x',
    namePattern: () => '脐疝',
  },

  // ============ 内分泌科 ============
  'type-2-diabetes': {
    baseName: '2 型糖尿病',
    icd10: 'E11.x',
    aliases: ['T2DM', '非胰岛素依赖型糖尿病', '二型糖尿病'],
    specifiers: ['不伴有并发症', '伴有酮症酸中毒', '伴有肾病', '伴有视网膜病变', '伴有周围神经病变'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `2 型糖尿病，${specifiers[0]}`;
      return '2 型糖尿病';
    },
  },
  'type-1-diabetes': {
    baseName: '1 型糖尿病',
    icd10: 'E10.x',
    aliases: ['T1DM', '胰岛素依赖型糖尿病', '一型糖尿病'],
    namePattern: () => '1 型糖尿病',
  },
  'diabetic-ketoacidosis': {
    baseName: '糖尿病酮症酸中毒',
    icd10: 'E11.1',
    aliases: ['DKA', '糖尿病酮症'],
    namePattern: () => '糖尿病酮症酸中毒',
  },
  'diabetic-retinopathy': {
    baseName: '糖尿病视网膜病变',
    icd10: 'E11.3',
    aliases: ['糖网病', 'DR'],
    severity: ['非增殖期', '增殖期'],
    icd10BySeverity: {
      '非增殖期': 'E11.300',
      '增殖期': 'E11.301',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '糖尿病视网膜病变';
      return `糖尿病视网膜病变（${severity}）`;
    },
  },
  'diabetic-nephropathy': {
    baseName: '糖尿病肾病',
    icd10: 'E11.2',
    aliases: ['DN', '糖尿病性肾病'],
    namePattern: () => '糖尿病肾病',
  },
  'diabetic-peripheral-neuropathy': {
    baseName: '糖尿病周围神经病变',
    icd10: 'E11.4',
    aliases: ['DPN'],
    namePattern: () => '糖尿病周围神经病变',
  },
  'diabetic-foot': {
    baseName: '糖尿病足',
    icd10: 'E11.5',
    namePattern: () => '糖尿病足',
  },
  hyperthyroidism: {
    baseName: '甲状腺功能亢进症',
    icd10: 'E05.x',
    aliases: ['甲亢', '甲状腺毒症'],
    namePattern: () => '甲状腺功能亢进症',
  },
  'graves-disease': {
    baseName: 'Graves 病',
    icd10: 'E05.0',
    aliases: ['毒性弥漫性甲状腺肿', '格雷夫斯病'],
    namePattern: () => 'Graves 病',
  },
  hypothyroidism: {
    baseName: '甲状腺功能减退症',
    icd10: 'E03.x',
    aliases: ['甲减', '甲状腺功能低下'],
    subtypes: ['原发性', '继发性', '三发性'],
    icd10BySubtype: {
      '原发性': 'E03.900',
      '继发性': 'E03.800',
      '三发性': 'E03.801',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '甲状腺功能减退症';
      return `甲状腺功能减退症（${subtype}）`;
    },
  },
  'hashimoto-thyroiditis': {
    baseName: '桥本甲状腺炎',
    icd10: 'E06.3',
    aliases: ['慢性淋巴细胞性甲状腺炎', '桥本病'],
    namePattern: () => '桥本甲状腺炎',
  },
  'subacute-thyroiditis': {
    baseName: '亚急性甲状腺炎',
    icd10: 'E06.1',
    aliases: ['亚甲炎'],
    namePattern: () => '亚急性甲状腺炎',
  },
  'simple-goiter': {
    baseName: '单纯性甲状腺肿',
    icd10: 'E04.x',
    aliases: ['地方性甲状腺肿', '散发性甲状腺肿'],
    namePattern: () => '单纯性甲状腺肿',
  },
  'thyroid-nodule': {
    baseName: '甲状腺结节',
    icd10: 'E04.1',
    namePattern: () => '甲状腺结节',
  },
  'thyroid-cancer': {
    baseName: '甲状腺癌',
    icd10: 'C73',
    subtypes: ['乳头状癌', '滤泡状癌', '髓样癌', '未分化癌'],
    icd10BySubtype: {
      '乳头状癌': 'C73.000',
      '滤泡状癌': 'C73.001',
      '髓样癌': 'C73.002',
      '未分化癌': 'C73.003',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '甲状腺癌';
      return `甲状腺癌（${subtype}）`;
    },
  },
  'cushing-syndrome': {
    baseName: '库欣综合征',
    icd10: 'E24.x',
    aliases: ['皮质醇增多症'],
    namePattern: () => '库欣综合征',
  },
  'addison-disease': {
    baseName: '肾上腺皮质功能减退症',
    icd10: 'E27.1',
    aliases: ['Addison 病', '阿狄森病'],
    namePattern: () => '肾上腺皮质功能减退症',
  },
  'primary-hyperaldosteronism': {
    baseName: '原发性醛固酮增多症',
    icd10: 'E26.x',
    aliases: ['原醛症', 'Conn 综合征'],
    namePattern: () => '原发性醛固酮增多症',
  },
  'pituitary-adenoma': {
    baseName: '垂体瘤',
    icd10: 'D35.2',
    subtypes: ['无功能腺瘤', '泌乳素瘤', '生长激素瘤', 'ACTH 瘤', 'TSH 瘤'],
    icd10BySubtype: {
      '无功能腺瘤': 'D35.200',
      '泌乳素瘤': 'D35.201',
      '生长激素瘤': 'D35.202',
      'ACTH 瘤': 'D35.203',
      'TSH 瘤': 'D35.204',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '垂体瘤';
      return `垂体瘤（${subtype}）`;
    },
  },
  prolactinoma: {
    baseName: '泌乳素瘤',
    icd10: 'D35.2',
    aliases: ['催乳素瘤'],
    namePattern: () => '泌乳素瘤',
  },
  acromegaly: {
    baseName: '肢端肥大症',
    icd10: 'E22.0',
    namePattern: () => '肢端肥大症',
  },
  'diabetes-insipidus': {
    baseName: '尿崩症',
    icd10: 'E23.2',
    subtypes: ['中枢性', '肾性'],
    icd10BySubtype: {
      '中枢性': 'E23.200',
      '肾性': 'N25.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '尿崩症';
      return `尿崩症（${subtype}）`;
    },
  },
  'hyperparathyroidism': {
    baseName: '甲状旁腺功能亢进',
    icd10: 'E21.x',
    subtypes: ['原发性', '继发性', '三发性'],
    icd10BySubtype: {
      '原发性': 'E21.000',
      '继发性': 'E21.100',
      '三发性': 'E21.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '甲状旁腺功能亢进';
      return `甲状旁腺功能亢进（${subtype}）`;
    },
  },
  'hypoparathyroidism': {
    baseName: '甲状旁腺功能减退',
    icd10: 'E20.x',
    namePattern: () => '甲状旁腺功能减退',
  },
  osteoporosis: {
    baseName: '骨质疏松症',
    icd10: 'M81.x',
    aliases: ['骨质疏松', 'OP'],
    severity: ['骨量减少', '骨质疏松', '严重骨质疏松'],
    icd10BySeverity: {
      '骨量减少': 'M81.000',
      '骨质疏松': 'M81.001',
      '严重骨质疏松': 'M81.002',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '骨质疏松症';
      return `骨质疏松症（${severity}）`;
    },
  },
  gout: {
    baseName: '痛风',
    icd10: 'M10.x',
    aliases: ['高尿酸血症', '痛风性关节炎'],
    specifiers: ['急性发作期', '间歇期', '慢性期'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `痛风（${specifiers[0]}）`;
      return '痛风';
    },
  },
  obesity: {
    baseName: '肥胖症',
    icd10: 'E66.x',
    severity: ['超重', '轻度肥胖', '中度肥胖', '重度肥胖'],
    icd10BySeverity: {
      '超重': 'E66.900',
      '轻度肥胖': 'E66.901',
      '中度肥胖': 'E66.902',
      '重度肥胖': 'E66.903',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '肥胖症';
      return `肥胖症（${severity}）`;
    },
  },
  hyperlipidemia: {
    baseName: '高脂血症',
    icd10: 'E78.x',
    aliases: ['血脂异常', '高血脂'],
    subtypes: ['高胆固醇血症', '高甘油三酯血症', '混合型高脂血症', '低高密度脂蛋白血症'],
    icd10BySubtype: {
      '高胆固醇血症': 'E78.000',
      '高甘油三酯血症': 'E78.100',
      '混合型高脂血症': 'E78.200',
      '低高密度脂蛋白血症': 'E78.500',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '高脂血症';
      return `高脂血症（${subtype}）`;
    },
  },
  'metabolic-syndrome': {
    baseName: '代谢综合征',
    icd10: 'E88.81',
    aliases: ['代谢综合症', 'X 综合征'],
    namePattern: () => '代谢综合征',
  },

  // ============ 血液科 ============
  'iron-deficiency-anemia': {
    baseName: '缺铁性贫血',
    icd10: 'D50.x',
    aliases: ['IDA'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'D50.900',
      '中度': 'D50.901',
      '重度': 'D50.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '缺铁性贫血';
      return `缺铁性贫血（${severity}）`;
    },
  },
  'megaloblastic-anemia': {
    baseName: '巨幼细胞性贫血',
    icd10: 'D51.x',
    aliases: ['巨幼贫', '恶性贫血'],
    subtypes: ['维生素 B12 缺乏', '叶酸缺乏'],
    icd10BySubtype: {
      '维生素 B12 缺乏': 'D51.900',
      '叶酸缺乏': 'D52.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '巨幼细胞性贫血';
      return `巨幼细胞性贫血（${subtype}）`;
    },
  },
  'aplastic-anemia': {
    baseName: '再生障碍性贫血',
    icd10: 'D61.x',
    aliases: ['再障', 'AA'],
    severity: ['非重型', '重型', '极重型'],
    icd10BySeverity: {
      '非重型': 'D61.900',
      '重型': 'D61.901',
      '极重型': 'D61.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '再生障碍性贫血';
      return `再生障碍性贫血（${severity}）`;
    },
  },
  'hemolytic-anemia': {
    baseName: '溶血性贫血',
    icd10: 'D55-D59',
    subtypes: ['遗传性球形红细胞增多症', 'G6PD 缺乏症', '自身免疫性溶血性贫血'],
    icd10BySubtype: {
      '遗传性球形红细胞增多症': 'D58.000',
      'G6PD 缺乏症': 'D55.000',
      '自身免疫性溶血性贫血': 'D59.100',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '溶血性贫血';
      return `溶血性贫血（${subtype}）`;
    },
  },
  thalassemia: {
    baseName: '地中海贫血',
    icd10: 'D56.x',
    aliases: ['海洋性贫血', '地贫'],
    subtypes: ['α 型', 'β 型'],
    icd10BySubtype: {
      'α 型': 'D56.000',
      'β 型': 'D56.100',
    },
    severity: ['轻型', '中间型', '重型'],
    icd10BySeverity: {
      '轻型': 'D56.101',
      '中间型': 'D56.102',
      '重型': 'D56.103',
    },
    namePattern: ({ subtype, severity }) => {
      const base = subtype ? `${subtype}地中海贫血` : '地中海贫血';
      const se = severity ? `（${severity}）` : '';
      return `${base}${se}`;
    },
  },
  leukemia: {
    baseName: '白血病',
    icd10: 'C91-C95',
    namePattern: () => '白血病',
  },
  'acute-lymphoblastic-leukemia': {
    baseName: '急性淋巴细胞白血病',
    icd10: 'C91.x',
    aliases: ['急淋', 'ALL'],
    namePattern: () => '急性淋巴细胞白血病',
  },
  'acute-myeloid-leukemia': {
    baseName: '急性髓系白血病',
    icd10: 'C92.x',
    aliases: ['急髓', 'AML', '急性非淋巴细胞白血病'],
    namePattern: () => '急性髓系白血病',
  },
  'chronic-myeloid-leukemia': {
    baseName: '慢性粒细胞白血病',
    icd10: 'C92.1',
    aliases: ['慢粒', 'CML'],
    namePattern: () => '慢性粒细胞白血病',
  },
  'chronic-lymphocytic-leukemia': {
    baseName: '慢性淋巴细胞白血病',
    icd10: 'C91.1',
    aliases: ['慢淋', 'CLL'],
    namePattern: () => '慢性淋巴细胞白血病',
  },
  lymphoma: {
    baseName: '淋巴瘤',
    icd10: 'C81-C85',
    namePattern: () => '淋巴瘤',
  },
  'hodgkin-lymphoma': {
    baseName: '霍奇金淋巴瘤',
    icd10: 'C81',
    aliases: ['霍奇金病', 'HD'],
    subtypes: ['结节硬化型', '混合细胞型', '淋巴细胞为主型', '淋巴细胞消减型'],
    icd10BySubtype: {
      '结节硬化型': 'C81.100',
      '混合细胞型': 'C81.200',
      '淋巴细胞为主型': 'C81.000',
      '淋巴细胞消减型': 'C81.300',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '霍奇金淋巴瘤';
      return `霍奇金淋巴瘤（${subtype}）`;
    },
  },
  'non-hodgkin-lymphoma': {
    baseName: '非霍奇金淋巴瘤',
    icd10: 'C82-C85',
    aliases: ['NHL'],
    subtypes: ['弥漫大 B 细胞淋巴瘤', '滤泡性淋巴瘤', '套细胞淋巴瘤', '外周 T 细胞淋巴瘤'],
    icd10BySubtype: {
      '弥漫大 B 细胞淋巴瘤': 'C83.300',
      '滤泡性淋巴瘤': 'C82.900',
      '套细胞淋巴瘤': 'C83.100',
      '外周 T 细胞淋巴瘤': 'C84.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '非霍奇金淋巴瘤';
      return `非霍奇金淋巴瘤（${subtype}）`;
    },
  },
  'multiple-myeloma': {
    baseName: '多发性骨髓瘤',
    icd10: 'C90.x',
    aliases: ['MM', '浆细胞骨髓瘤'],
    namePattern: () => '多发性骨髓瘤',
  },
  'myelodysplastic-syndrome': {
    baseName: '骨髓增生异常综合征',
    icd10: 'D46.x',
    aliases: ['MDS', '骨髓异常增生综合征'],
    namePattern: () => '骨髓增生异常综合征',
  },
  thrombocytopenia: {
    baseName: '血小板减少症',
    icd10: 'D69.x',
    namePattern: () => '血小板减少症',
  },
  'idiopathic-thrombocytopenic-purpura': {
    baseName: '特发性血小板减少性紫癜',
    icd10: 'D69.3',
    aliases: ['ITP', '免疫性血小板减少症'],
    namePattern: () => '特发性血小板减少性紫癜',
  },
  'henoch-schonlein-purpura': {
    baseName: '过敏性紫癜',
    icd10: 'D69.0',
    aliases: ['亨诺-舒恩莱因紫癜', 'HSP', 'IgA 血管炎'],
    subtypes: ['单纯型', '腹型', '关节型', '肾型', '混合型'],
    icd10BySubtype: {
      '单纯型': 'D69.000',
      '腹型': 'D69.001',
      '关节型': 'D69.002',
      '肾型': 'D69.003',
      '混合型': 'D69.004',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '过敏性紫癜';
      return `过敏性紫癜（${subtype}）`;
    },
  },
  hemophilia: {
    baseName: '血友病',
    icd10: 'D66',
    subtypes: ['A 型（因子 VIII 缺乏）', 'B 型（因子 IX 缺乏）', 'C 型（因子 XI 缺乏）'],
    icd10BySubtype: {
      'A 型（因子 VIII 缺乏）': 'D66',
      'B 型（因子 IX 缺乏）': 'D67',
      'C 型（因子 XI 缺乏）': 'D68.100',
    },
    severity: ['轻型', '中型', '重型'],
    icd10BySeverity: {
      '轻型': 'D66.000',
      '中型': 'D66.001',
      '重型': 'D66.002',
    },
    namePattern: ({ subtype, severity }) => {
      const base = subtype || '血友病';
      const se = severity ? `（${severity}）` : '';
      return `${base}${se}`;
    },
  },
  dic: {
    baseName: '弥散性血管内凝血',
    icd10: 'D65',
    aliases: ['DIC', '播散性血管内凝血'],
    namePattern: () => '弥散性血管内凝血',
  },

  // ============ 神经内科 ============
  'cerebral-infarction': {
    baseName: '脑梗死',
    icd10: 'I63.x',
    aliases: ['缺血性脑卒中', '脑梗塞', '中风（缺血性）'],
    subtypes: ['脑血栓形成', '脑栓塞', '腔隙性梗死', '后循环缺血'],
    icd10BySubtype: {
      '脑血栓形成': 'I63.300',
      '脑栓塞': 'I63.400',
      '腔隙性梗死': 'I63.800',
      '后循环缺血': 'I63.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脑梗死';
      return `脑梗死（${subtype}）`;
    },
  },
  'cerebral-hemorrhage': {
    baseName: '脑出血',
    icd10: 'I61.x',
    aliases: ['出血性脑卒中', '脑溢血', '中风（出血性）'],
    subtypes: ['基底节区出血', '丘脑出血', '脑干出血', '小脑出血', '脑叶出血'],
    icd10BySubtype: {
      '基底节区出血': 'I61.000',
      '丘脑出血': 'I61.100',
      '脑干出血': 'I61.300',
      '小脑出血': 'I61.400',
      '脑叶出血': 'I61.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脑出血';
      return `脑出血（${subtype}）`;
    },
  },
  'subarachnoid-hemorrhage': {
    baseName: '蛛网膜下腔出血',
    icd10: 'I60.x',
    aliases: ['蛛血', 'SAH'],
    namePattern: () => '蛛网膜下腔出血',
  },
  tia: {
    baseName: '短暂性脑缺血发作',
    icd10: 'G45.x',
    aliases: ['TIA', '小中风', '一过性脑缺血'],
    namePattern: () => '短暂性脑缺血发作',
  },
  migraine: {
    baseName: '偏头痛',
    icd10: 'G43.x',
    subtypes: ['无先兆', '有先兆', '慢性', '前庭性'],
    icd10BySubtype: {
      '无先兆': 'G43.900',
      '有先兆': 'G43.100',
      '慢性': 'G43.700',
      '前庭性': 'G43.800',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'G43.901',
      '中度': 'G43.902',
      '重度': 'G43.903',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype ? `${subtype}偏头痛` : '偏头痛';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  'tension-type-headache': {
    baseName: '紧张性头痛',
    icd10: 'G44.2',
    aliases: ['肌收缩性头痛'],
    namePattern: () => '紧张性头痛',
  },
  'cluster-headache': {
    baseName: '丛集性头痛',
    icd10: 'G44.0',
    namePattern: () => '丛集性头痛',
  },
  epilepsy: {
    baseName: '癫痫',
    icd10: 'G40.x',
    aliases: ['羊痫风', '羊角风', '癫癎'],
    subtypes: ['全面性发作', '部分性发作', '未分类发作'],
    icd10BySubtype: {
      '全面性发作': 'G40.300',
      '部分性发作': 'G40.200',
      '未分类发作': 'G40.900',
    },
    specifiers: ['全面性强直-阵挛发作', '失神发作', '复杂部分性发作', '单纯部分性发作'],
    namePattern: ({ subtype, specifiers }) => {
      const sp = specifiers && specifiers.length > 0 ? specifiers[0] : '';
      if (sp) return `癫痫（${sp}）`;
      return '癫痫';
    },
  },
  'gtcs-epilepsy': {
    baseName: '全面性强直-阵挛发作',
    icd10: 'G40.3',
    aliases: ['大发作', 'GTCS'],
    namePattern: () => '癫痫，全面性强直-阵挛发作',
  },
  'absence-seizure': {
    baseName: '失神发作',
    icd10: 'G40.3',
    aliases: ['小发作'],
    namePattern: () => '癫痫，失神发作',
  },
  'parkinson-disease': {
    baseName: '帕金森病',
    icd10: 'G20',
    aliases: ['震颤麻痹', 'PD'],
    severity: ['Hoehn-Yahr 1 级', 'Hoehn-Yahr 2 级', 'Hoehn-Yahr 3 级', 'Hoehn-Yahr 4-5 级'],
    icd10BySeverity: {
      'Hoehn-Yahr 1 级': 'G20.000',
      'Hoehn-Yahr 2 级': 'G20.001',
      'Hoehn-Yahr 3 级': 'G20.002',
      'Hoehn-Yahr 4-5 级': 'G20.003',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '帕金森病';
      return `帕金森病（${severity}）`;
    },
  },
  'alzheimer-disease': {
    baseName: '阿尔茨海默病',
    icd10: 'G30.x',
    aliases: ['老年痴呆', 'AD', '阿尔茨海默氏病', '早老性痴呆', '老年性痴呆'],
    subtypes: ['早发型', '晚发型'],
    icd10BySubtype: {
      '早发型': 'G30.0',
      '晚发型': 'G30.1',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'G30.900',
      '中度': 'G30.901',
      '重度': 'G30.902',
    },
    namePattern: ({ subtype, severity }) => {
      const parts: string[] = [];
      if (subtype) parts.push(subtype);
      if (severity) parts.push(severity);
      if (parts.length === 0) return '阿尔茨海默病';
      return `阿尔茨海默病（${parts.join('，')}）`;
    },
  },
  'vascular-dementia': {
    baseName: '血管性痴呆',
    icd10: 'F01.x',
    aliases: ['VD'],
    namePattern: () => '血管性痴呆',
  },
  'multiple-sclerosis': {
    baseName: '多发性硬化',
    icd10: 'G35.x',
    aliases: ['MS'],
    namePattern: () => '多发性硬化',
  },
  'myasthenia-gravis': {
    baseName: '重症肌无力',
    icd10: 'G70.0',
    aliases: ['MG'],
    namePattern: () => '重症肌无力',
  },
  'periodic-paralysis': {
    baseName: '周期性麻痹',
    icd10: 'G72.3',
    aliases: ['周期性瘫痪'],
    subtypes: ['低钾型', '高钾型', '正常钾型'],
    icd10BySubtype: {
      '低钾型': 'G72.300',
      '高钾型': 'G72.301',
      '正常钾型': 'G72.302',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '周期性麻痹';
      return `周期性麻痹（${subtype}）`;
    },
  },
  'peripheral-neuropathy': {
    baseName: '周围神经病',
    icd10: 'G62.9',
    namePattern: () => '周围神经病',
  },
  'bell-palsy': {
    baseName: '特发性面神经麻痹',
    icd10: 'G51.0',
    aliases: ['面瘫', '贝尔麻痹', '面神经炎'],
    namePattern: () => '特发性面神经麻痹',
  },
  'trigeminal-neuralgia': {
    baseName: '三叉神经痛',
    icd10: 'G50.0',
    namePattern: () => '三叉神经痛',
  },
  sciatica: {
    baseName: '坐骨神经痛',
    icd10: 'M54.3',
    namePattern: () => '坐骨神经痛',
  },
  'carpal-tunnel-syndrome': {
    baseName: '腕管综合征',
    icd10: 'G56.0',
    namePattern: () => '腕管综合征',
  },
  'guillain-barre-syndrome': {
    baseName: '吉兰-巴雷综合征',
    icd10: 'G61.0',
    aliases: ['格林-巴利综合征', 'GBS', '急性炎症性脱髓鞘性多发性神经病'],
    namePattern: () => '吉兰-巴雷综合征',
  },
  'motor-neuron-disease': {
    baseName: '运动神经元病',
    icd10: 'G12.2',
    aliases: ['ALS', '肌萎缩侧索硬化', '渐冻症'],
    subtypes: ['肌萎缩侧索硬化', '进行性肌萎缩', '进行性延髓麻痹', '原发性侧索硬化'],
    icd10BySubtype: {
      '肌萎缩侧索硬化': 'G12.200',
      '进行性肌萎缩': 'G12.201',
      '进行性延髓麻痹': 'G12.202',
      '原发性侧索硬化': 'G12.203',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '运动神经元病';
      return `运动神经元病（${subtype}）`;
    },
  },
  myelitis: {
    baseName: '脊髓炎',
    icd10: 'G04.x',
    namePattern: () => '脊髓炎',
  },
  encephalitis: {
    baseName: '脑炎',
    icd10: 'G04.x',
    subtypes: ['病毒性', '细菌性', '自身免疫性'],
    icd10BySubtype: {
      '病毒性': 'G04.900',
      '细菌性': 'G04.901',
      '自身免疫性': 'G04.902',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脑炎';
      return `脑炎（${subtype}）`;
    },
  },
  meningitis: {
    baseName: '脑膜炎',
    icd10: 'G00-G03',
    subtypes: ['化脓性', '结核性', '病毒性', '真菌性'],
    icd10BySubtype: {
      '化脓性': 'G00.900',
      '结核性': 'G01.x00',
      '病毒性': 'G03.000',
      '真菌性': 'G03.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脑膜炎';
      return `脑膜炎（${subtype}）`;
    },
  },
  hydrocephalus: {
    baseName: '脑积水',
    icd10: 'G91.x',
    subtypes: ['交通性', '梗阻性', '正常压力性'],
    icd10BySubtype: {
      '交通性': 'G91.000',
      '梗阻性': 'G91.100',
      '正常压力性': 'G91.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脑积水';
      return `脑积水（${subtype}）`;
    },
  },
  'post-tbi-sequelae': {
    baseName: '脑外伤后遗症',
    icd10: 'T90.5',
    aliases: ['颅脑外伤后综合征'],
    namePattern: () => '脑外伤后遗症',
  },

  // ============ 皮肤科 ============
  eczema: {
    baseName: '湿疹',
    icd10: 'L30.x',
    subtypes: ['急性', '亚急性', '慢性'],
    icd10BySubtype: {
      '急性': 'L30.900',
      '亚急性': 'L30.901',
      '慢性': 'L30.902',
    },
    specifiers: ['局限性', '泛发性'],
    namePattern: ({ subtype, specifiers }) => {
      const parts: string[] = [];
      if (specifiers && specifiers.length > 0) parts.push(specifiers[0]);
      if (subtype) parts.push(subtype);
      parts.push('湿疹');
      return parts.join('');
    },
  },
  'atopic-dermatitis': {
    baseName: '特应性皮炎',
    icd10: 'L20.x',
    aliases: ['异位性皮炎', '遗传性过敏性皮炎'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'L20.900',
      '中度': 'L20.901',
      '重度': 'L20.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '特应性皮炎';
      return `特应性皮炎（${severity}）`;
    },
  },
  'contact-dermatitis': {
    baseName: '接触性皮炎',
    icd10: 'L23-L25',
    subtypes: ['刺激性', '过敏性'],
    icd10BySubtype: {
      '刺激性': 'L24.900',
      '过敏性': 'L23.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '接触性皮炎';
      return `接触性皮炎（${subtype}）`;
    },
  },
  urticaria: {
    baseName: '荨麻疹',
    icd10: 'L50.x',
    aliases: ['风疹块', '风团'],
    subtypes: ['急性', '慢性', '物理性', '胆碱能性'],
    icd10BySubtype: {
      '急性': 'L50.900',
      '慢性': 'L50.800',
      '物理性': 'L50.801',
      '胆碱能性': 'L50.802',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '荨麻疹';
      return `${subtype}荨麻疹`;
    },
  },
  psoriasis: {
    baseName: '银屑病',
    icd10: 'L40.x',
    aliases: ['牛皮癣'],
    subtypes: ['寻常型', '脓疱型', '红皮病型', '关节病型'],
    icd10BySubtype: {
      '寻常型': 'L40.000',
      '脓疱型': 'L40.100',
      '红皮病型': 'L40.800',
      '关节病型': 'L40.500',
    },
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'L40.900',
      '中度': 'L40.901',
      '重度': 'L40.902',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype ? `${subtype}银屑病` : '银屑病';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  vitiligo: {
    baseName: '白癜风',
    icd10: 'L80',
    namePattern: () => '白癜风',
  },
  acne: {
    baseName: '痤疮',
    icd10: 'L70.x',
    aliases: ['青春痘', '粉刺', '痘痘'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'L70.000',
      '中度': 'L70.001',
      '重度': 'L70.002',
    },
    subtypes: ['寻常痤疮', '聚合性痤疮', '暴发性痤疮'],
    icd10BySubtype: {
      '寻常痤疮': 'L70.003',
      '聚合性痤疮': 'L70.100',
      '暴发性痤疮': 'L70.200',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype || '痤疮';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  rosacea: {
    baseName: '玫瑰痤疮',
    icd10: 'L71.x',
    aliases: ['酒渣鼻'],
    subtypes: ['红斑毛细血管扩张型', '丘疹脓疱型', '鼻赘型', '眼型'],
    icd10BySubtype: {
      '红斑毛细血管扩张型': 'L71.900',
      '丘疹脓疱型': 'L71.901',
      '鼻赘型': 'L71.902',
      '眼型': 'L71.903',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '玫瑰痤疮';
      return `玫瑰痤疮（${subtype}）`;
    },
  },
  'seborrheic-dermatitis': {
    baseName: '脂溢性皮炎',
    icd10: 'L21.x',
    namePattern: () => '脂溢性皮炎',
  },
  'herpes-zoster': {
    baseName: '带状疱疹',
    icd10: 'B02.x',
    aliases: ['缠腰龙', '蛇串疮', '生蛇'],
    namePattern: () => '带状疱疹',
  },
  'herpes-simplex': {
    baseName: '单纯疱疹',
    icd10: 'B00.x',
    subtypes: ['口唇疱疹', '生殖器疱疹'],
    icd10BySubtype: {
      '口唇疱疹': 'B00.100',
      '生殖器疱疹': 'A60.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '单纯疱疹';
      return `单纯疱疹（${subtype}）`;
    },
  },
  warts: {
    baseName: '疣',
    icd10: 'B07.x',
    aliases: ['人乳头瘤病毒感染', 'HPV 感染'],
    subtypes: ['寻常疣', '扁平疣', '跖疣', '尖锐湿疣'],
    icd10BySubtype: {
      '寻常疣': 'B07.900',
      '扁平疣': 'B07.800',
      '跖疣': 'B07.801',
      '尖锐湿疣': 'A63.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '疣';
      return subtype;
    },
  },
  'condyloma-acuminatum': {
    baseName: '尖锐湿疣',
    icd10: 'A63.0',
    aliases: ['生殖器疣', '性病疣'],
    namePattern: () => '尖锐湿疣',
  },
  syphilis: {
    baseName: '梅毒',
    icd10: 'A50-A53',
    subtypes: ['一期', '二期', '三期', '隐性', '先天性'],
    icd10BySubtype: {
      '一期': 'A51.x00',
      '二期': 'A52.x00',
      '三期': 'A53.x00',
      '隐性': 'A53.900',
      '先天性': 'A50.x00',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '梅毒';
      return `梅毒（${subtype}）`;
    },
  },
  gonorrhea: {
    baseName: '淋病',
    icd10: 'A54.x',
    namePattern: () => '淋病',
  },
  'ngu-urethritis': {
    baseName: '非淋菌性尿道炎',
    icd10: 'A55-A56',
    aliases: ['非淋', 'NGU'],
    namePattern: () => '非淋菌性尿道炎',
  },
  'genital-herpes': {
    baseName: '生殖器疱疹',
    icd10: 'A60.x',
    namePattern: () => '生殖器疱疹',
  },
  'hiv-infection': {
    baseName: '艾滋病',
    icd10: 'B20-B24',
    aliases: ['HIV 感染', '获得性免疫缺陷综合征', 'AIDS'],
    namePattern: () => '艾滋病',
  },
  tinea: {
    baseName: '体癣',
    icd10: 'B35.x',
    subtypes: ['体癣', '股癣', '头癣', '手癣', '足癣', '甲癣'],
    icd10BySubtype: {
      '体癣': 'B35.400',
      '股癣': 'B35.600',
      '头癣': 'B35.000',
      '手癣': 'B35.100',
      '足癣': 'B35.300',
      '甲癣': 'B35.101',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '体癣';
      return subtype;
    },
  },
  'tinea-manuum-pedum': {
    baseName: '手足癣',
    icd10: 'B35.1',
    namePattern: () => '手足癣',
  },
  'tinea-unguium': {
    baseName: '甲癣',
    icd10: 'B35.1',
    aliases: ['灰指甲', '甲真菌病'],
    namePattern: () => '甲癣',
  },
  'tinea-versicolor': {
    baseName: '花斑癣',
    icd10: 'B36.0',
    aliases: ['汗斑', '花斑糠疹'],
    namePattern: () => '花斑癣',
  },
  scabies: {
    baseName: '疥疮',
    icd10: 'B86',
    namePattern: () => '疥疮',
  },
  'insect-bite-dermatitis': {
    baseName: '虫咬皮炎',
    icd10: 'L50.x',
    namePattern: () => '虫咬皮炎',
  },
  'drug-eruption': {
    baseName: '药疹',
    icd10: 'L27.x',
    aliases: ['药物性皮炎'],
    subtypes: ['固定型', '荨麻疹型', '麻疹样/猩红热样', '剥脱性皮炎型', '重症多形红斑型'],
    icd10BySubtype: {
      '固定型': 'L27.100',
      '荨麻疹型': 'L27.000',
      '麻疹样/猩红热样': 'L27.001',
      '剥脱性皮炎型': 'L27.101',
      '重症多形红斑型': 'L27.102',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '药疹';
      return `药疹（${subtype}）`;
    },
  },
  'erythema-multiforme': {
    baseName: '多形红斑',
    icd10: 'L51.x',
    namePattern: () => '多形红斑',
  },
  'bullous-pemphigoid': {
    baseName: '大疱性类天疱疮',
    icd10: 'L12.x',
    namePattern: () => '大疱性类天疱疮',
  },
  pemphigus: {
    baseName: '天疱疮',
    icd10: 'L10.x',
    subtypes: ['寻常型', '增殖型', '落叶型', '红斑型'],
    icd10BySubtype: {
      '寻常型': 'L10.000',
      '增殖型': 'L10.100',
      '落叶型': 'L10.200',
      '红斑型': 'L10.300',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '天疱疮';
      return `天疱疮（${subtype}）`;
    },
  },
  melasma: {
    baseName: '黄褐斑',
    icd10: 'L81.1',
    aliases: ['妊娠斑', '肝斑'],
    namePattern: () => '黄褐斑',
  },
  freckles: {
    baseName: '雀斑',
    icd10: 'L81.2',
    namePattern: () => '雀斑',
  },
  alopecia: {
    baseName: '脱发',
    icd10: 'L63.x',
    subtypes: ['斑秃', '雄激素性脱发', '休止期脱发', '脂溢性脱发'],
    icd10BySubtype: {
      '斑秃': 'L63.900',
      '雄激素性脱发': 'L65.000',
      '休止期脱发': 'L65.100',
      '脂溢性脱发': 'L65.001',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脱发';
      return subtype;
    },
  },
  'androgenetic-alopecia': {
    baseName: '雄激素性脱发',
    icd10: 'L65.0',
    aliases: ['男性型脱发', '脂溢性脱发', 'AGA'],
    namePattern: () => '雄激素性脱发',
  },
  keloid: {
    baseName: '瘢痕疙瘩',
    icd10: 'L91.0',
    aliases: ['疤痕疙瘩'],
    namePattern: () => '瘢痕疙瘩',
  },
  'dermatofibroma': {
    baseName: '皮肤纤维瘤',
    icd10: 'D23.x',
    namePattern: () => '皮肤纤维瘤',
  },
  melanoma: {
    baseName: '黑色素瘤',
    icd10: 'C43.x',
    aliases: ['恶性黑素瘤', '黑素瘤'],
    namePattern: () => '黑色素瘤',
  },
  'basal-cell-carcinoma': {
    baseName: '基底细胞癌',
    icd10: 'C44.x',
    aliases: ['基底细胞上皮瘤'],
    namePattern: () => '基底细胞癌',
  },
  'squamous-cell-carcinoma': {
    baseName: '鳞状细胞癌',
    icd10: 'C44.x',
    aliases: ['鳞癌'],
    namePattern: () => '鳞状细胞癌',
  },

  // ============ 骨科 ============
  'cervical-spondylosis': {
    baseName: '颈椎病',
    icd10: 'M47.x',
    subtypes: ['颈型', '神经根型', '脊髓型', '椎动脉型', '交感型', '混合型'],
    icd10BySubtype: {
      '颈型': 'M47.800',
      '神经根型': 'M47.200',
      '脊髓型': 'M47.100',
      '椎动脉型': 'M47.000',
      '交感型': 'M47.801',
      '混合型': 'M47.802',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '颈椎病';
      return `颈椎病（${subtype}）`;
    },
  },
  'lumbar-disc-herniation': {
    baseName: '腰椎间盘突出症',
    icd10: 'M51.2',
    aliases: ['腰突', '椎间盘突出', 'LIDP'],
    namePattern: () => '腰椎间盘突出症',
  },
  'lumbar-spinal-stenosis': {
    baseName: '腰椎管狭窄症',
    icd10: 'M48.0',
    aliases: ['腰椎管狭窄'],
    namePattern: () => '腰椎管狭窄症',
  },
  'lumbar-spondylolisthesis': {
    baseName: '腰椎滑脱症',
    icd10: 'M43.x',
    namePattern: () => '腰椎滑脱症',
  },
  'frozen-shoulder': {
    baseName: '肩周炎',
    icd10: 'M75.0',
    aliases: ['冻结肩', '五十肩', '粘连性肩关节囊炎'],
    namePattern: () => '肩周炎',
  },
  'tennis-elbow': {
    baseName: '网球肘',
    icd10: 'M77.1',
    aliases: ['肱骨外上髁炎'],
    namePattern: () => '网球肘',
  },
  tenosynovitis: {
    baseName: '腱鞘炎',
    icd10: 'M65.x',
    subtypes: ['狭窄性腱鞘炎', '桡骨茎突狭窄性腱鞘炎', '扳机指'],
    icd10BySubtype: {
      '狭窄性腱鞘炎': 'M65.900',
      '桡骨茎突狭窄性腱鞘炎': 'M65.800',
      '扳机指': 'M65.300',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '腱鞘炎';
      return `腱鞘炎（${subtype}）`;
    },
  },
  'ganglion-cyst': {
    baseName: '腱鞘囊肿',
    icd10: 'M67.4',
    namePattern: () => '腱鞘囊肿',
  },
  osteoarthritis: {
    baseName: '骨关节炎',
    icd10: 'M15-M19',
    aliases: ['退行性骨关节病', '骨性关节炎'],
    namePattern: () => '骨关节炎',
  },
  'knee-osteoarthritis': {
    baseName: '膝关节骨性关节炎',
    icd10: 'M17.x',
    aliases: ['膝骨关节炎', '膝关节退行性变'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'M17.900',
      '中度': 'M17.901',
      '重度': 'M17.902',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '膝关节骨性关节炎';
      return `膝关节骨性关节炎（${severity}）`;
    },
  },
  'hip-osteoarthritis': {
    baseName: '髋关节骨性关节炎',
    icd10: 'M16.x',
    namePattern: () => '髋关节骨性关节炎',
  },
  'rheumatoid-arthritis': {
    baseName: '类风湿关节炎',
    icd10: 'M05.x',
    aliases: ['类风湿', 'RA', '类风湿性关节炎'],
    severity: ['活动期', '缓解期'],
    icd10BySeverity: {
      '活动期': 'M05.900',
      '缓解期': 'M05.901',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '类风湿关节炎';
      return `类风湿关节炎（${severity}）`;
    },
  },
  sle: {
    baseName: '系统性红斑狼疮',
    icd10: 'M32.x',
    aliases: ['SLE', '红斑狼疮'],
    namePattern: () => '系统性红斑狼疮',
  },
  'ankylosing-spondylitis': {
    baseName: '强直性脊柱炎',
    icd10: 'M45.x',
    aliases: ['强直', 'AS'],
    namePattern: () => '强直性脊柱炎',
  },
  'gouty-arthritis': {
    baseName: '痛风性关节炎',
    icd10: 'M10.x',
    specifiers: ['急性发作期', '间歇期', '慢性期'],
    namePattern: ({ specifiers }) => {
      if (specifiers && specifiers.length > 0) return `痛风性关节炎（${specifiers[0]}）`;
      return '痛风性关节炎';
    },
  },
  'osteoporotic-fracture': {
    baseName: '骨质疏松性骨折',
    icd10: 'M80.x',
    namePattern: () => '骨质疏松性骨折',
  },
  'distal-radius-fracture': {
    baseName: '桡骨远端骨折',
    icd10: 'S52.5',
    aliases: ['Colles 骨折', 'Smith 骨折'],
    namePattern: () => '桡骨远端骨折',
  },
  'femoral-neck-fracture': {
    baseName: '股骨颈骨折',
    icd10: 'S72.0',
    namePattern: () => '股骨颈骨折',
  },
  'intertrochanteric-fracture': {
    baseName: '股骨粗隆间骨折',
    icd10: 'S72.1',
    aliases: ['股骨转子间骨折'],
    namePattern: () => '股骨粗隆间骨折',
  },
  'spinal-fracture': {
    baseName: '脊柱骨折',
    icd10: 'S12.x',
    subtypes: ['颈椎', '胸椎', '腰椎', '压缩性', '爆裂性'],
    icd10BySubtype: {
      '颈椎': 'S12.000',
      '胸椎': 'S22.000',
      '腰椎': 'S32.000',
      '压缩性': 'S32.001',
      '爆裂性': 'S32.002',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '脊柱骨折';
      return `脊柱骨折（${subtype}）`;
    },
  },
  'clavicle-fracture': {
    baseName: '锁骨骨折',
    icd10: 'S42.0',
    namePattern: () => '锁骨骨折',
  },
  'humerus-fracture': {
    baseName: '肱骨骨折',
    icd10: 'S42.x',
    subtypes: ['外科颈骨折', '肱骨干骨折', '髁上骨折'],
    icd10BySubtype: {
      '外科颈骨折': 'S42.200',
      '肱骨干骨折': 'S42.300',
      '髁上骨折': 'S42.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肱骨骨折';
      return `肱骨骨折（${subtype}）`;
    },
  },
  'radius-ulna-fracture': {
    baseName: '尺桡骨骨折',
    icd10: 'S52.x',
    namePattern: () => '尺桡骨骨折',
  },
  'tibia-fibula-fracture': {
    baseName: '胫腓骨骨折',
    icd10: 'S82.x',
    namePattern: () => '胫腓骨骨折',
  },
  'ankle-fracture': {
    baseName: '踝部骨折',
    icd10: 'S82.x',
    namePattern: () => '踝部骨折',
  },
  'calcaneal-fracture': {
    baseName: '跟骨骨折',
    icd10: 'S92.0',
    namePattern: () => '跟骨骨折',
  },
  'pelvic-fracture': {
    baseName: '骨盆骨折',
    icd10: 'S32.x',
    namePattern: () => '骨盆骨折',
  },
  'rib-fracture': {
    baseName: '肋骨骨折',
    icd10: 'S22.3',
    namePattern: () => '肋骨骨折',
  },
  'hand-injury': {
    baseName: '手外伤',
    icd10: 'S60-S69',
    namePattern: () => '手外伤',
  },
  'heel-pain': {
    baseName: '跟痛症',
    icd10: 'M77.3',
    namePattern: () => '跟痛症',
  },
  'flat-foot': {
    baseName: '扁平足',
    icd10: 'M21.4',
    namePattern: () => '扁平足',
  },
  'hallux-valgus': {
    baseName: '拇外翻',
    icd10: 'M20.1',
    namePattern: () => '拇外翻',
  },
  osteomyelitis: {
    baseName: '骨髓炎',
    icd10: 'M86.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'M86.600',
      '慢性': 'M86.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '骨髓炎';
      return `${subtype}骨髓炎`;
    },
  },
  'bone-tumor': {
    baseName: '骨肿瘤',
    icd10: 'C40-C41',
    subtypes: ['骨巨细胞瘤', '骨肉瘤', '软骨肉瘤', '骨囊肿', '骨纤维异常增殖症'],
    icd10BySubtype: {
      '骨巨细胞瘤': 'D16.x00',
      '骨肉瘤': 'C40.x00',
      '软骨肉瘤': 'C41.x00',
      '骨囊肿': 'M85.400',
      '骨纤维异常增殖症': 'M85.500',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '骨肿瘤';
      return `骨肿瘤（${subtype}）`;
    },
  },

  // ============ 眼科 ============
  myopia: {
    baseName: '近视',
    icd10: 'H52.1',
    aliases: ['近视眼', '屈光不正（近视）'],
    severity: ['轻度', '中度', '高度'],
    icd10BySeverity: {
      '轻度': 'H52.100',
      '中度': 'H52.101',
      '高度': 'H52.102',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '近视';
      return `${severity}近视`;
    },
  },
  hyperopia: {
    baseName: '远视',
    icd10: 'H52.0',
    aliases: ['远视眼'],
    namePattern: () => '远视',
  },
  astigmatism: {
    baseName: '散光',
    icd10: 'H52.2',
    namePattern: () => '散光',
  },
  presbyopia: {
    baseName: '老视',
    icd10: 'H52.4',
    aliases: ['老花眼'],
    namePattern: () => '老视',
  },
  cataract: {
    baseName: '白内障',
    icd10: 'H25-H28',
    subtypes: ['年龄相关性', '先天性', '外伤性', '并发性', '代谢性'],
    icd10BySubtype: {
      '年龄相关性': 'H25.900',
      '先天性': 'Q12.000',
      '外伤性': 'H26.100',
      '并发性': 'H26.200',
      '代谢性': 'H26.300',
    },
    severity: ['初发期', '膨胀期', '成熟期', '过熟期'],
    icd10BySeverity: {
      '初发期': 'H25.901',
      '膨胀期': 'H25.902',
      '成熟期': 'H25.903',
      '过熟期': 'H25.904',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype ? `${subtype}白内障` : '白内障';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  'senile-cataract': {
    baseName: '老年性白内障',
    icd10: 'H25.x',
    aliases: ['年龄相关性白内障'],
    namePattern: () => '老年性白内障',
  },
  glaucoma: {
    baseName: '青光眼',
    icd10: 'H40-H42',
    subtypes: ['原发性开角型', '原发性闭角型', '继发性', '先天性'],
    icd10BySubtype: {
      '原发性开角型': 'H40.100',
      '原发性闭角型': 'H40.200',
      '继发性': 'H40.400',
      '先天性': 'Q15.000',
    },
    severity: ['早期', '进展期', '晚期'],
    icd10BySeverity: {
      '早期': 'H40.101',
      '进展期': 'H40.102',
      '晚期': 'H40.103',
    },
    namePattern: ({ subtype, severity }) => {
      const st = subtype ? `${subtype}青光眼` : '青光眼';
      const se = severity ? `（${severity}）` : '';
      return `${st}${se}`;
    },
  },
  'primary-open-angle-glaucoma': {
    baseName: '原发性开角型青光眼',
    icd10: 'H40.1',
    aliases: ['POAG'],
    namePattern: () => '原发性开角型青光眼',
  },
  'primary-angle-closure-glaucoma': {
    baseName: '原发性闭角型青光眼',
    icd10: 'H40.2',
    aliases: ['PACG'],
    namePattern: () => '原发性闭角型青光眼',
  },
  'diabetic-retinopathy-eye': {
    baseName: '糖尿病视网膜病变',
    icd10: 'H36.0',
    aliases: ['糖网病', 'DR'],
    namePattern: () => '糖尿病视网膜病变',
  },
  'retinal-detachment': {
    baseName: '视网膜脱离',
    icd10: 'H33.x',
    aliases: ['网脱'],
    subtypes: ['孔源性', '牵拉性', '渗出性'],
    icd10BySubtype: {
      '孔源性': 'H33.000',
      '牵拉性': 'H33.200',
      '渗出性': 'H33.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '视网膜脱离';
      return `视网膜脱离（${subtype}）`;
    },
  },
  'retinal-vein-occlusion': {
    baseName: '视网膜静脉阻塞',
    icd10: 'H34.8',
    aliases: ['RVO'],
    namePattern: () => '视网膜静脉阻塞',
  },
  'retinal-artery-occlusion': {
    baseName: '视网膜动脉阻塞',
    icd10: 'H34.x',
    aliases: ['RAO'],
    namePattern: () => '视网膜动脉阻塞',
  },
  'macular-degeneration': {
    baseName: '黄斑变性',
    icd10: 'H35.3',
    namePattern: () => '黄斑变性',
  },
  'amd': {
    baseName: '年龄相关性黄斑变性',
    icd10: 'H35.3',
    aliases: ['AMD', '老年黄斑变性'],
    subtypes: ['干性（非渗出性）', '湿性（渗出性）'],
    icd10BySubtype: {
      '干性（非渗出性）': 'H35.300',
      '湿性（渗出性）': 'H35.301',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '年龄相关性黄斑变性';
      return `年龄相关性黄斑变性（${subtype}）`;
    },
  },
  conjunctivitis: {
    baseName: '结膜炎',
    icd10: 'H10.x',
    subtypes: ['细菌性', '病毒性', '过敏性', '衣原体性'],
    icd10BySubtype: {
      '细菌性': 'H10.000',
      '病毒性': 'H10.300',
      '过敏性': 'H10.100',
      '衣原体性': 'H10.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '结膜炎';
      return `结膜炎（${subtype}）`;
    },
  },
  'bacterial-conjunctivitis': {
    baseName: '细菌性结膜炎',
    icd10: 'H10.0',
    namePattern: () => '细菌性结膜炎',
  },
  'viral-conjunctivitis': {
    baseName: '病毒性结膜炎',
    icd10: 'H10.x',
    namePattern: () => '病毒性结膜炎',
  },
  'allergic-conjunctivitis': {
    baseName: '过敏性结膜炎',
    icd10: 'H10.1',
    namePattern: () => '过敏性结膜炎',
  },
  keratitis: {
    baseName: '角膜炎',
    icd10: 'H16.x',
    subtypes: ['细菌性', '病毒性', '真菌性', '棘阿米巴'],
    icd10BySubtype: {
      '细菌性': 'H16.000',
      '病毒性': 'H16.100',
      '真菌性': 'H16.200',
      '棘阿米巴': 'H16.201',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '角膜炎';
      return `角膜炎（${subtype}）`;
    },
  },
  uveitis: {
    baseName: '葡萄膜炎',
    icd10: 'H20.x',
    subtypes: ['前葡萄膜炎', '中间葡萄膜炎', '后葡萄膜炎', '全葡萄膜炎'],
    icd10BySubtype: {
      '前葡萄膜炎': 'H20.000',
      '中间葡萄膜炎': 'H20.100',
      '后葡萄膜炎': 'H20.900',
      '全葡萄膜炎': 'H20.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '葡萄膜炎';
      return `葡萄膜炎（${subtype}）`;
    },
  },
  'dry-eye': {
    baseName: '干眼症',
    icd10: 'H04.1',
    aliases: ['干眼', '干燥性角结膜炎'],
    namePattern: () => '干眼症',
  },
  blepharitis: {
    baseName: '睑缘炎',
    icd10: 'H01.0',
    namePattern: () => '睑缘炎',
  },
  hordeolum: {
    baseName: '睑腺炎',
    icd10: 'H01.2',
    aliases: ['麦粒肿', '针眼'],
    namePattern: () => '睑腺炎（麦粒肿）',
  },
  chalazion: {
    baseName: '睑板腺囊肿',
    icd10: 'H00.1',
    aliases: ['霰粒肿'],
    namePattern: () => '睑板腺囊肿（霰粒肿）',
  },
  trichiasis: {
    baseName: '倒睫',
    icd10: 'H02.0',
    namePattern: () => '倒睫',
  },
  'ptosis-eye': {
    baseName: '上睑下垂',
    icd10: 'H02.4',
    aliases: ['眼睑下垂'],
    namePattern: () => '上睑下垂',
  },
  esotropia: {
    baseName: '内斜视',
    icd10: 'H50.0',
    namePattern: () => '内斜视',
  },
  exotropia: {
    baseName: '外斜视',
    icd10: 'H50.1',
    namePattern: () => '外斜视',
  },
  amblyopia: {
    baseName: '弱视',
    icd10: 'H53.0',
    namePattern: () => '弱视',
  },
  'optic-neuritis': {
    baseName: '视神经炎',
    icd10: 'H46.x',
    namePattern: () => '视神经炎',
  },
  'orbital-cellulitis': {
    baseName: '眶蜂窝织炎',
    icd10: 'H05.x',
    namePattern: () => '眶蜂窝织炎',
  },
  'ocular-trauma': {
    baseName: '眼外伤',
    icd10: 'S05.x',
    namePattern: () => '眼外伤',
  },
  pterygium: {
    baseName: '翼状胬肉',
    icd10: 'H11.0',
    namePattern: () => '翼状胬肉',
  },
  'floaters-eye': {
    baseName: '飞蚊症',
    icd10: 'H43.9',
    aliases: ['玻璃体混浊'],
    namePattern: () => '飞蚊症',
  },

  // ============ 耳鼻喉科 ============
  'otitis-externa': {
    baseName: '外耳道炎',
    icd10: 'H60.x',
    namePattern: () => '外耳道炎',
  },
  otitis: {
    baseName: '中耳炎',
    icd10: 'H65-H67',
    subtypes: ['分泌性', '急性化脓性', '慢性化脓性', '胆脂瘤型'],
    icd10BySubtype: {
      '分泌性': 'H65.900',
      '急性化脓性': 'H66.900',
      '慢性化脓性': 'H66.300',
      '胆脂瘤型': 'H71.x00',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '中耳炎';
      return `中耳炎（${subtype}）`;
    },
  },
  'acute-suppurative-otitis': {
    baseName: '急性化脓性中耳炎',
    icd10: 'H66.x',
    namePattern: () => '急性化脓性中耳炎',
  },
  'otitis-media-effusion': {
    baseName: '分泌性中耳炎',
    icd10: 'H65.x',
    aliases: ['渗出性中耳炎', '卡他性中耳炎'],
    namePattern: () => '分泌性中耳炎',
  },
  'meniere-disease': {
    baseName: '梅尼埃病',
    icd10: 'H81.0',
    aliases: ['美尼尔病', '内耳眩晕症'],
    namePattern: () => '梅尼埃病',
  },
  bppv: {
    baseName: '良性阵发性位置性眩晕',
    icd10: 'H81.1',
    aliases: ['BPPV', '耳石症'],
    namePattern: () => '良性阵发性位置性眩晕',
  },
  'sudden-deafness': {
    baseName: '突发性耳聋',
    icd10: 'H91.x',
    aliases: ['突聋', '特发性突聋'],
    namePattern: () => '突发性耳聋',
  },
  'sensorineural-hearing-loss': {
    baseName: '感音神经性聋',
    icd10: 'H90.x',
    namePattern: () => '感音神经性聋',
  },
  'conductive-hearing-loss': {
    baseName: '传导性聋',
    icd10: 'H90.x',
    namePattern: () => '传导性聋',
  },
  tinnitus: {
    baseName: '耳鸣',
    icd10: 'H93.x',
    namePattern: () => '耳鸣',
  },
  rhinitis: {
    baseName: '鼻炎',
    icd10: 'J30.x',
    subtypes: ['过敏性', '慢性肥厚性', '萎缩性', '干燥性'],
    icd10BySubtype: {
      '过敏性': 'J30.x00',
      '慢性肥厚性': 'J31.000',
      '萎缩性': 'J31.001',
      '干燥性': 'J31.002',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '鼻炎';
      return `鼻炎（${subtype}）`;
    },
  },
  'allergic-rhinitis': {
    baseName: '过敏性鼻炎',
    icd10: 'J30.x',
    aliases: ['变应性鼻炎', 'AR'],
    subtypes: ['季节性', '常年性'],
    icd10BySubtype: {
      '季节性': 'J30.200',
      '常年性': 'J30.400',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '过敏性鼻炎';
      return `过敏性鼻炎（${subtype}）`;
    },
  },
  sinusitis: {
    baseName: '鼻窦炎',
    icd10: 'J01.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'J01.900',
      '慢性': 'J32.900',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '鼻窦炎';
      return `${subtype}鼻窦炎`;
    },
  },
  'acute-sinusitis': {
    baseName: '急性鼻窦炎',
    icd10: 'J01.x',
    namePattern: () => '急性鼻窦炎',
  },
  'chronic-sinusitis': {
    baseName: '慢性鼻窦炎',
    icd10: 'J32.x',
    namePattern: () => '慢性鼻窦炎',
  },
  'nasal-polyps': {
    baseName: '鼻息肉',
    icd10: 'J33.x',
    namePattern: () => '鼻息肉',
  },
  'chronic-hypertrophic-rhinitis': {
    baseName: '慢性肥厚性鼻炎',
    icd10: 'J31.0',
    namePattern: () => '慢性肥厚性鼻炎',
  },
  'atrophic-rhinitis': {
    baseName: '萎缩性鼻炎',
    icd10: 'J31.0',
    namePattern: () => '萎缩性鼻炎',
  },
  'epistaxis-nose': {
    baseName: '鼻出血',
    icd10: 'R04.0',
    aliases: ['鼻衄'],
    namePattern: () => '鼻出血',
  },
  'nasal-bone-fracture': {
    baseName: '鼻骨骨折',
    icd10: 'S02.2',
    namePattern: () => '鼻骨骨折',
  },
  tonsillitis: {
    baseName: '扁桃体炎',
    icd10: 'J03.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'J03.900',
      '慢性': 'J35.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '扁桃体炎';
      return `${subtype}扁桃体炎`;
    },
  },
  'acute-tonsillitis': {
    baseName: '急性扁桃体炎',
    icd10: 'J03.x',
    namePattern: () => '急性扁桃体炎',
  },
  'chronic-tonsillitis': {
    baseName: '慢性扁桃体炎',
    icd10: 'J35.0',
    namePattern: () => '慢性扁桃体炎',
  },
  pharyngitis: {
    baseName: '咽炎',
    icd10: 'J02.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'J02.900',
      '慢性': 'J31.200',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '咽炎';
      return `${subtype}咽炎`;
    },
  },
  'acute-pharyngitis': {
    baseName: '急性咽炎',
    icd10: 'J02.9',
    namePattern: () => '急性咽炎',
  },
  'chronic-pharyngitis': {
    baseName: '慢性咽炎',
    icd10: 'J31.2',
    namePattern: () => '慢性咽炎',
  },
  laryngitis: {
    baseName: '喉炎',
    icd10: 'J04.x',
    subtypes: ['急性', '慢性'],
    icd10BySubtype: {
      '急性': 'J04.000',
      '慢性': 'J37.000',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '喉炎';
      return `${subtype}喉炎`;
    },
  },
  'acute-laryngitis-ent': {
    baseName: '急性喉炎',
    icd10: 'J04.0',
    namePattern: () => '急性喉炎',
  },
  'vocal-cord-polyp': {
    baseName: '声带息肉',
    icd10: 'J38.1',
    namePattern: () => '声带息肉',
  },
  'vocal-cord-nodules': {
    baseName: '声带小结',
    icd10: 'J38.2',
    namePattern: () => '声带小结',
  },
  'laryngeal-cancer': {
    baseName: '喉癌',
    icd10: 'C32.x',
    namePattern: () => '喉癌',
  },
  'nasopharyngeal-carcinoma': {
    baseName: '鼻咽癌',
    icd10: 'C11.x',
    aliases: ['NPC'],
    namePattern: () => '鼻咽癌',
  },
  'parotid-tumor': {
    baseName: '腮腺肿瘤',
    icd10: 'D11.0',
    subtypes: ['多形性腺瘤', '腺淋巴瘤', '恶性肿瘤'],
    icd10BySubtype: {
      '多形性腺瘤': 'D11.000',
      '腺淋巴瘤': 'D11.001',
      '恶性肿瘤': 'C07.x00',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '腮腺肿瘤';
      return `腮腺肿瘤（${subtype}）`;
    },
  },
  'branchial-cleft-cyst': {
    baseName: '鳃裂囊肿',
    icd10: 'Q18.0',
    namePattern: () => '鳃裂囊肿',
  },

  // ============ 儿科 ============
  'neonatal-asphyxia': {
    baseName: '新生儿窒息',
    icd10: 'P21.x',
    namePattern: () => '新生儿窒息',
  },
  'neonatal-jaundice': {
    baseName: '新生儿黄疸',
    icd10: 'P59.x',
    aliases: ['新生儿高胆红素血症'],
    subtypes: ['生理性', '病理性'],
    icd10BySubtype: {
      '生理性': 'P59.900',
      '病理性': 'P59.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '新生儿黄疸';
      return `新生儿黄疸（${subtype}）`;
    },
  },
  'nrds': {
    baseName: '新生儿呼吸窘迫综合征',
    icd10: 'P22.x',
    aliases: ['NRDS', '新生儿肺透明膜病', '肺表面活性物质缺乏症'],
    namePattern: () => '新生儿呼吸窘迫综合征',
  },
  hie: {
    baseName: '新生儿缺氧缺血性脑病',
    icd10: 'P91.6',
    aliases: ['HIE', '新生儿缺氧缺血性脑损伤'],
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'P91.600',
      '中度': 'P91.601',
      '重度': 'P91.602',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '新生儿缺氧缺血性脑病';
      return `新生儿缺氧缺血性脑病（${severity}）`;
    },
  },
  'neonatal-pneumonia': {
    baseName: '新生儿肺炎',
    icd10: 'P23.x',
    namePattern: () => '新生儿肺炎',
  },
  'neonatal-sepsis': {
    baseName: '新生儿败血症',
    icd10: 'P36.x',
    namePattern: () => '新生儿败血症',
  },
  'neonatal-intracranial-hemorrhage': {
    baseName: '新生儿颅内出血',
    icd10: 'P52.x',
    namePattern: () => '新生儿颅内出血',
  },
  'infantile-diarrhea': {
    baseName: '婴幼儿腹泻',
    icd10: 'K52.x',
    aliases: ['小儿腹泻病'],
    namePattern: () => '婴幼儿腹泻',
  },
  'rotavirus-enteritis': {
    baseName: '轮状病毒肠炎',
    icd10: 'A08.0',
    aliases: ['秋季腹泻'],
    namePattern: () => '轮状病毒肠炎',
  },
  'hand-foot-mouth-disease': {
    baseName: '手足口病',
    icd10: 'B08.4',
    aliases: ['HFMD'],
    severity: ['普通型', '重型', '危重型'],
    icd10BySeverity: {
      '普通型': 'B08.400',
      '重型': 'B08.401',
      '危重型': 'B08.402',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '手足口病';
      return `手足口病（${severity}）`;
    },
  },
  varicella: {
    baseName: '水痘',
    icd10: 'B01.x',
    aliases: ['水痘-带状疱疹病毒感染'],
    namePattern: () => '水痘',
  },
  measles: {
    baseName: '麻疹',
    icd10: 'B05.x',
    namePattern: () => '麻疹',
  },
  mumps: {
    baseName: '流行性腮腺炎',
    icd10: 'B26.x',
    aliases: ['痄腮'],
    namePattern: () => '流行性腮腺炎',
  },
  'scarlet-fever': {
    baseName: '猩红热',
    icd10: 'A38.x',
    namePattern: () => '猩红热',
  },
  pertussis: {
    baseName: '百日咳',
    icd10: 'A37.x',
    namePattern: () => '百日咳',
  },
  diphtheria: {
    baseName: '白喉',
    icd10: 'A36.x',
    namePattern: () => '白喉',
  },
  'epidemic-meningitis': {
    baseName: '流行性脑脊髓膜炎',
    icd10: 'A39.x',
    aliases: ['流脑', '脑膜炎球菌性脑膜炎'],
    namePattern: () => '流行性脑脊髓膜炎',
  },
  'japanese-encephalitis': {
    baseName: '流行性乙型脑炎',
    icd10: 'A87.0',
    aliases: ['乙脑', '日本脑炎'],
    namePattern: () => '流行性乙型脑炎',
  },
  poliomyelitis: {
    baseName: '脊髓灰质炎',
    icd10: 'A80.x',
    aliases: ['小儿麻痹症', 'polio'],
    namePattern: () => '脊髓灰质炎',
  },
  'childhood-asthma': {
    baseName: '儿童哮喘',
    icd10: 'J45.x',
    severity: ['轻度持续', '中度持续', '重度持续'],
    icd10BySeverity: {
      '轻度持续': 'J45.000',
      '中度持续': 'J45.100',
      '重度持续': 'J45.900',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '儿童哮喘';
      return `儿童哮喘（${severity}）`;
    },
  },
  'pediatric-pneumonia': {
    baseName: '小儿肺炎',
    icd10: 'J18.x',
    namePattern: () => '小儿肺炎',
  },
  'acute-bronchitis-pediatric': {
    baseName: '急性支气管炎（儿科）',
    icd10: 'J20.x',
    namePattern: () => '急性支气管炎',
  },
  bronchiolitis: {
    baseName: '毛细支气管炎',
    icd10: 'J21.x',
    aliases: ['细支气管炎'],
    namePattern: () => '毛细支气管炎',
  },
  'acute-laryngitis-pediatric': {
    baseName: '急性喉炎（儿科）',
    icd10: 'J04.0',
    namePattern: () => '急性喉炎',
  },
  'acute-glomerulonephritis': {
    baseName: '急性肾小球肾炎',
    icd10: 'N00.x',
    aliases: ['急性肾炎'],
    namePattern: () => '急性肾小球肾炎',
  },
  'nephrotic-syndrome-pediatric': {
    baseName: '肾病综合征（儿科）',
    icd10: 'N04.x',
    subtypes: ['单纯性', '肾炎性'],
    icd10BySubtype: {
      '单纯性': 'N04.900',
      '肾炎性': 'N04.901',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '肾病综合征';
      return `肾病综合征（${subtype}）`;
    },
  },
  'iron-deficiency-anemia-pediatric': {
    baseName: '营养性缺铁性贫血',
    icd10: 'D50.x',
    namePattern: () => '营养性缺铁性贫血',
  },
  'rickets-vitamin-d': {
    baseName: '维生素 D 缺乏性佝偻病',
    icd10: 'E55.x',
    aliases: ['佝偻病', '小儿佝偻病'],
    severity: ['初期', '激期', '恢复期', '后遗症期'],
    icd10BySeverity: {
      '初期': 'E55.900',
      '激期': 'E55.901',
      '恢复期': 'E55.902',
      '后遗症期': 'E55.903',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '维生素 D 缺乏性佝偻病';
      return `维生素 D 缺乏性佝偻病（${severity}）`;
    },
  },
  'protein-energy-malnutrition': {
    baseName: '蛋白质-能量营养不良',
    icd10: 'E40-E46',
    severity: ['轻度', '中度', '重度'],
    icd10BySeverity: {
      '轻度': 'E46.000',
      '中度': 'E44.000',
      '重度': 'E43.x00',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '蛋白质-能量营养不良';
      return `蛋白质-能量营养不良（${severity}）`;
    },
  },
  'childhood-obesity': {
    baseName: '儿童肥胖症',
    icd10: 'E66.x',
    namePattern: () => '儿童肥胖症',
  },
  'precocious-puberty': {
    baseName: '性早熟',
    icd10: 'E30.1',
    subtypes: ['中枢性', '外周性', '部分性'],
    icd10BySubtype: {
      '中枢性': 'E30.100',
      '外周性': 'E30.101',
      '部分性': 'E30.102',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '性早熟';
      return `性早熟（${subtype}）`;
    },
  },
  enuresis: {
    baseName: '遗尿症',
    icd10: 'F98.0',
    aliases: ['尿床'],
    subtypes: ['仅夜间型', '仅日间型', '夜间和日间型'],
    icd10BySubtype: {
      '仅夜间型': 'F98.000',
      '仅日间型': 'F98.001',
      '夜间和日间型': 'F98.002',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `遗尿症，${subtype}`;
      return '遗尿症';
    },
  },
  encopresis: {
    baseName: '遗粪症',
    icd10: 'F98.1',
    aliases: ['功能性大便失禁'],
    subtypes: ['伴便秘和溢出性失禁', '无便秘的失禁'],
    icd10BySubtype: {
      '伴便秘和溢出性失禁': 'F98.100',
      '无便秘的失禁': 'F98.101',
    },
    namePattern: ({ subtype }) => {
      if (subtype) return `遗粪症，${subtype}`;
      return '遗粪症';
    },
  },
  'adhd-pediatric': {
    baseName: '注意力缺陷多动障碍（儿科）',
    icd10: 'F90.x',
    namePattern: () => '注意力缺陷多动障碍',
  },
  'autism-pediatric': {
    baseName: '孤独症谱系障碍（儿科）',
    icd10: 'F84.0',
    namePattern: () => '孤独症谱系障碍',
  },
  'developmental-delay': {
    baseName: '发育迟缓',
    icd10: 'R62.x',
    subtypes: ['运动发育迟缓', '语言发育迟缓', '全面发育迟缓'],
    icd10BySubtype: {
      '运动发育迟缓': 'R62.000',
      '语言发育迟缓': 'R62.001',
      '全面发育迟缓': 'R62.002',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '发育迟缓';
      return `发育迟缓（${subtype}）`;
    },
  },

  // ============ 普通外科 ============
  'appendicitis-surgery': {
    baseName: '阑尾炎（外科）',
    icd10: 'K35.x',
    namePattern: () => '阑尾炎',
  },
  'inguinal-hernia-surgery': {
    baseName: '腹股沟疝（外科）',
    icd10: 'K40.x',
    namePattern: () => '腹股沟疝',
  },
  'femoral-hernia': {
    baseName: '股疝',
    icd10: 'K41.x',
    namePattern: () => '股疝',
  },
  'umbilical-hernia-surgery': {
    baseName: '脐疝（外科）',
    icd10: 'K42.x',
    namePattern: () => '脐疝',
  },
  'incisional-hernia': {
    baseName: '切口疝',
    icd10: 'K43.x',
    namePattern: () => '切口疝',
  },
  'cholecystitis-surgery': {
    baseName: '胆囊炎（外科）',
    icd10: 'K81.x',
    namePattern: () => '胆囊炎',
  },
  'gallstone-surgery': {
    baseName: '胆囊结石（外科）',
    icd10: 'K80.x',
    namePattern: () => '胆囊结石',
  },
  'bile-duct-stone': {
    baseName: '胆管结石',
    icd10: 'K80.x',
    aliases: ['胆总管结石'],
    namePattern: () => '胆管结石',
  },
  'acute-pancreatitis-surgery': {
    baseName: '急性胰腺炎（外科）',
    icd10: 'K85.x',
    namePattern: () => '急性胰腺炎',
  },
  'intestinal-obstruction-surgery': {
    baseName: '肠梗阻（外科）',
    icd10: 'K56.x',
    namePattern: () => '肠梗阻',
  },
  'gastric-cancer-surgery': {
    baseName: '胃癌（外科）',
    icd10: 'C16.x',
    namePattern: () => '胃癌',
  },
  'colorectal-cancer-surgery': {
    baseName: '结直肠癌（外科）',
    icd10: 'C18-C20',
    namePattern: () => '结直肠癌',
  },
  'breast-cancer': {
    baseName: '乳腺癌',
    icd10: 'C50.x',
    namePattern: () => '乳腺癌',
  },
  'breast-hyperplasia': {
    baseName: '乳腺增生',
    icd10: 'N60.x',
    aliases: ['乳腺囊性增生病', '乳腺小叶增生'],
    namePattern: () => '乳腺增生',
  },
  'fibroadenoma-breast': {
    baseName: '乳腺纤维瘤',
    icd10: 'D24',
    aliases: ['乳腺纤维腺瘤'],
    namePattern: () => '乳腺纤维瘤',
  },
  'thyroid-cancer-surgery': {
    baseName: '甲状腺癌（外科）',
    icd10: 'C73',
    namePattern: () => '甲状腺癌',
  },
  'thyroid-nodule-surgery': {
    baseName: '甲状腺结节（外科）',
    icd10: 'E04.x',
    namePattern: () => '甲状腺结节',
  },
  'graves-disease-surgery': {
    baseName: 'Graves 病（外科）',
    icd10: 'E05.0',
    namePattern: () => 'Graves 病',
  },
  'varicose-veins-surgery': {
    baseName: '下肢静脉曲张（外科）',
    icd10: 'I83.x',
    namePattern: () => '下肢静脉曲张',
  },
  'dvt-surgery': {
    baseName: '深静脉血栓形成（外科）',
    icd10: 'I80.x',
    namePattern: () => '深静脉血栓形成',
  },
  'thromboangiitis-obliterans': {
    baseName: '血栓闭塞性脉管炎',
    icd10: 'I73.x',
    aliases: ['Buerger 病'],
    namePattern: () => '血栓闭塞性脉管炎',
  },
  tetanus: {
    baseName: '破伤风',
    icd10: 'A35',
    namePattern: () => '破伤风',
  },
  rabies: {
    baseName: '狂犬病',
    icd10: 'A82.x',
    aliases: ['恐水症'],
    namePattern: () => '狂犬病',
  },
  'snake-bite': {
    baseName: '毒蛇咬伤',
    icd10: 'X20.x',
    namePattern: () => '毒蛇咬伤',
  },
  burns: {
    baseName: '烧烫伤',
    icd10: 'T20-T32',
    severity: ['轻度', '中度', '重度', '特重度'],
    icd10BySeverity: {
      '轻度': 'T20-T32.000',
      '中度': 'T20-T32.001',
      '重度': 'T20-T32.002',
      '特重度': 'T20-T32.003',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '烧烫伤';
      return `烧烫伤（${severity}）`;
    },
  },
  frostbite: {
    baseName: '冻伤',
    icd10: 'T33-T35',
    severity: ['I 度', 'II 度', 'III 度', 'IV 度'],
    icd10BySeverity: {
      'I 度': 'T33-T35.000',
      'II 度': 'T33-T35.001',
      'III 度': 'T33-T35.002',
      'IV 度': 'T33-T35.003',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '冻伤';
      return `冻伤（${severity}）`;
    },
  },
  'soft-tissue-contusion': {
    baseName: '软组织挫伤',
    icd10: 'S00-S99',
    namePattern: () => '软组织挫伤',
  },
  'scalp-hematoma': {
    baseName: '头皮血肿',
    icd10: 'S00.0',
    namePattern: () => '头皮血肿',
  },

  // ============ 感染科 ============
  'influenza-infectious': {
    baseName: '流行性感冒（感染科）',
    icd10: 'J10.x',
    namePattern: () => '流行性感冒',
  },
  'covid-19': {
    baseName: '新型冠状病毒感染',
    icd10: 'U07.1',
    aliases: ['COVID-19', '新冠', '新冠病毒感染', '新型冠状病毒肺炎'],
    severity: ['轻型', '普通型', '重型', '危重型'],
    icd10BySeverity: {
      '轻型': 'U07.100',
      '普通型': 'U07.101',
      '重型': 'U07.102',
      '危重型': 'U07.103',
    },
    namePattern: ({ severity }) => {
      if (!severity) return '新型冠状病毒感染';
      return `新型冠状病毒感染（${severity}）`;
    },
  },
  'h1n1-influenza': {
    baseName: '甲型 H1N1 流感',
    icd10: 'J09.x',
    namePattern: () => '甲型 H1N1 流感',
  },
  'avian-influenza': {
    baseName: '禽流感',
    icd10: 'J09.x',
    namePattern: () => '禽流感',
  },
  'hiv-aids': {
    baseName: '艾滋病（感染科）',
    icd10: 'B20-B24',
    namePattern: () => '艾滋病',
  },
  'viral-hepatitis-infectious': {
    baseName: '病毒性肝炎（感染科）',
    icd10: 'B15-B19',
    namePattern: () => '病毒性肝炎',
  },
  'tuberculosis-infectious': {
    baseName: '肺结核（感染科）',
    icd10: 'A15.x',
    namePattern: () => '肺结核',
  },
  'measles-infectious': {
    baseName: '麻疹（感染科）',
    icd10: 'B05.x',
    namePattern: () => '麻疹',
  },
  'varicella-infectious': {
    baseName: '水痘（感染科）',
    icd10: 'B01.x',
    namePattern: () => '水痘',
  },
  'mumps-infectious': {
    baseName: '流行性腮腺炎（感染科）',
    icd10: 'B26.x',
    namePattern: () => '流行性腮腺炎',
  },
  rubella: {
    baseName: '风疹',
    icd10: 'B06.x',
    namePattern: () => '风疹',
  },
  'poliomyelitis-infectious': {
    baseName: '脊髓灰质炎（感染科）',
    icd10: 'A80.x',
    namePattern: () => '脊髓灰质炎',
  },
  'rabies-infectious': {
    baseName: '狂犬病（感染科）',
    icd10: 'A82.x',
    namePattern: () => '狂犬病',
  },
  'japanese-encephalitis-infectious': {
    baseName: '流行性乙型脑炎（感染科）',
    icd10: 'A87.0',
    namePattern: () => '流行性乙型脑炎',
  },
  'hemorrhagic-fever': {
    baseName: '流行性出血热',
    icd10: 'A98.5',
    aliases: ['肾综合征出血热', 'HFRS'],
    namePattern: () => '流行性出血热',
  },
  dengue: {
    baseName: '登革热',
    icd10: 'A97.x',
    namePattern: () => '登革热',
  },
  malaria: {
    baseName: '疟疾',
    icd10: 'B50-B54',
    subtypes: ['间日疟', '恶性疟', '三日疟', '卵形疟'],
    icd10BySubtype: {
      '间日疟': 'B50.x00',
      '恶性疟': 'B51.x00',
      '三日疟': 'B52.x00',
      '卵形疟': 'B53.x00',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '疟疾';
      return `疟疾（${subtype}）`;
    },
  },
  typhoid: {
    baseName: '伤寒',
    icd10: 'A01.0',
    namePattern: () => '伤寒',
  },
  paratyphoid: {
    baseName: '副伤寒',
    icd10: 'A01.1-A01.4',
    namePattern: () => '副伤寒',
  },
  'bacillary-dysentery-infectious': {
    baseName: '细菌性痢疾（感染科）',
    icd10: 'A03.x',
    namePattern: () => '细菌性痢疾',
  },
  'amebic-dysentery': {
    baseName: '阿米巴痢疾',
    icd10: 'A06.x',
    namePattern: () => '阿米巴痢疾',
  },
  cholera: {
    baseName: '霍乱',
    icd10: 'A00.x',
    namePattern: () => '霍乱',
  },
  plague: {
    baseName: '鼠疫',
    icd10: 'A20.x',
    namePattern: () => '鼠疫',
  },
  anthrax: {
    baseName: '炭疽',
    icd10: 'A22.x',
    subtypes: ['皮肤炭疽', '肺炭疽', '肠炭疽', '脑膜炭疽'],
    icd10BySubtype: {
      '皮肤炭疽': 'A22.000',
      '肺炭疽': 'A22.100',
      '肠炭疽': 'A22.800',
      '脑膜炭疽': 'A22.801',
    },
    namePattern: ({ subtype }) => {
      if (!subtype) return '炭疽';
      return `炭疽（${subtype}）`;
    },
  },
  'scarlet-fever-infectious': {
    baseName: '猩红热（感染科）',
    icd10: 'A38.x',
    namePattern: () => '猩红热',
  },
  'pertussis-infectious': {
    baseName: '百日咳（感染科）',
    icd10: 'A37.x',
    namePattern: () => '百日咳',
  },
  'diphtheria-infectious': {
    baseName: '白喉（感染科）',
    icd10: 'A36.x',
    namePattern: () => '白喉',
  },
  'epidemic-meningitis-infectious': {
    baseName: '流行性脑脊髓膜炎（感染科）',
    icd10: 'A39.x',
    namePattern: () => '流行性脑脊髓膜炎',
  },
  leptospirosis: {
    baseName: '钩端螺旋体病',
    icd10: 'A27.x',
    aliases: ['钩体病'],
    namePattern: () => '钩端螺旋体病',
  },
  'syphilis-infectious': {
    baseName: '梅毒（感染科）',
    icd10: 'A50-A53',
    namePattern: () => '梅毒',
  },
  'gonorrhea-infectious': {
    baseName: '淋病（感染科）',
    icd10: 'A54.x',
    namePattern: () => '淋病',
  },
  'chlamydia-trachomatis': {
    baseName: '沙眼衣原体感染',
    icd10: 'A55-A56',
    namePattern: () => '沙眼衣原体感染',
  },
  schistosomiasis: {
    baseName: '血吸虫病',
    icd10: 'B65.x',
    namePattern: () => '血吸虫病',
  },
  'clonorchiasis-sinensis': {
    baseName: '华支睾吸虫病',
    icd10: 'B66.1',
    aliases: ['肝吸虫病'],
    namePattern: () => '华支睾吸虫病',
  },
  cysticercosis: {
    baseName: '囊虫病',
    icd10: 'B69.x',
    aliases: ['猪囊尾蚴病', '猪囊虫病'],
    namePattern: () => '囊虫病',
  },
  hydatidosis: {
    baseName: '包虫病',
    icd10: 'B67.x',
    aliases: ['棘球蚴病'],
    namePattern: () => '包虫病',
  },
  filariasis: {
    baseName: '丝虫病',
    icd10: 'B74.x',
    namePattern: () => '丝虫病',
  },
  'hookworm-disease': {
    baseName: '钩虫病',
    icd10: 'B76.x',
    namePattern: () => '钩虫病',
  },
  ascariasis: {
    baseName: '蛔虫病',
    icd10: 'B77.x',
    namePattern: () => '蛔虫病',
  },
  enterobiasis: {
    baseName: '蛲虫病',
    icd10: 'B80.x',
    namePattern: () => '蛲虫病',
  },
  taeniasis: {
    baseName: '绦虫病',
    icd10: 'B71.x',
    namePattern: () => '绦虫病',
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
    'psychotic-state', 'paranoid-state', 'hallucinatory-state',
    'stupor-state', 'excitement-state', 'catatonic-state',
  ]},
  { key: 'mood-affective', name: '心境情感障碍', diseaseKeys: [
    'bipolar-i-disorder', 'bipolar-ii-disorder', 'cyclothymic-disorder', 'mixed-episode',
    'substance-induced-bipolar-disorder',
    'manic-state', 'hypomanic-state', 'mixed-state',
    'major-depressive-disorder', 'persistent-depressive-disorder', 'depressive-state',
    'disruptive-mood-dysregulation-disorder', 'premenstrual-dysphoric-disorder',
    'perinatal-depression', 'postpartum-depression', 'seasonal-affective-disorder',
    'schizoaffective-disorder',
    'emotional-instability-state',
  ]},
  { key: 'bipolar', name: '双相及相关障碍', diseaseKeys: [
    'bipolar-i-disorder', 'bipolar-ii-disorder', 'cyclothymic-disorder', 'mixed-episode',
    'substance-induced-bipolar-disorder',
    'manic-state', 'hypomanic-state', 'mixed-state',
  ]},
  { key: 'depressive', name: '抑郁障碍', diseaseKeys: [
    'major-depressive-disorder', 'persistent-depressive-disorder', 'depressive-state',
    'disruptive-mood-dysregulation-disorder', 'premenstrual-dysphoric-disorder',
    'perinatal-depression', 'postpartum-depression', 'seasonal-affective-disorder',
  ]},
  { key: 'anxiety', name: '焦虑障碍', diseaseKeys: [
    'generalized-anxiety-disorder', 'panic-disorder', 'agoraphobia',
    'social-anxiety-disorder', 'specific-phobia', 'separation-anxiety-disorder',
    'selective-mutism', 'mixed-anxiety-depression', 'anxiety-state', 'phobic-state',
  ]},
  { key: 'ocd', name: '强迫及相关障碍', diseaseKeys: [
    'obsessive-compulsive-disorder', 'body-dysmorphic-disorder', 'hoarding-disorder',
    'trichotillomania', 'excoriation', 'obsessive-state',
  ]},
  { key: 'trauma', name: '创伤及应激相关障碍', diseaseKeys: [
    'post-traumatic-stress-disorder', 'acute-stress-disorder',
    'adjustment-disorder', 'prolonged-grief-disorder', 'reactive-attachment-disorder',
    'stress-state', 'adjustment-state',
  ]},
  { key: 'eating', name: '进食障碍', diseaseKeys: [
    'anorexia-nervosa', 'bulimia-nervosa', 'binge-eating-disorder',
    'avoidant-restrictive-food-intake', 'pica',
    'anorexia-state', 'bulimia-state',
  ]},
  { key: 'neurodevelopmental', name: '神经发育障碍', diseaseKeys: [
    'intellectual-disability', 'global-developmental-delay',
    'autism-spectrum-disorder', 'adhd', 'specific-learning-disorder', 'tic-disorder',
  ]},
  { key: 'substance', name: '物质相关及成瘾障碍', diseaseKeys: [
    'alcohol-use-disorder', 'cannabis-use-disorder', 'opioid-use-disorder',
    'sedative-use-disorder', 'stimulant-use-disorder',
    'tobacco-use-disorder', 'gambling-disorder',
    'caffeine-use-disorder', 'hallucinogen-use-disorder', 'inhalant-use-disorder',
    'gaming-disorder',
    'withdrawal-state', 'intoxication-state',
  ]},
  { key: 'neurocognitive', name: '神经认知障碍', diseaseKeys: [
    'delirium', 'neurocognitive-disorder-mild', 'neurocognitive-disorder-major',
    'delirium-state', 'dementia-state', 'consciousness-disturbance-state',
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
    'somatization-state', 'hypochondriacal-state', 'neurasthenic-state',
  ]},
  { key: 'dissociative', name: '分离性障碍', diseaseKeys: [
    'dissociative-identity-disorder', 'dissociative-amnesia',
    'depersonalization-derealization',
  ]},
  { key: 'sleep', name: '睡眠-觉醒障碍', diseaseKeys: [
    'insomnia-disorder', 'insomnia-state', 'hypersomnia-state', 'hypersomnolence-disorder', 'narcolepsy',
    'obstructive-sleep-apnea', 'central-sleep-apnea', 'sleep-related-hypoventilation',
    'circadian-rhythm-sleep-disorder',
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
    'icd-unspecified-impulse-control', 'impulsive-state',
  ]},
  { key: 'paraphilic', name: '性欲倒错障碍', diseaseKeys: [
    'voyeuristic', 'exhibitionistic', 'frotteuristic',
    'sexual-masochism', 'sexual-sadism', 'pedophilic',
    'fetishistic', 'transvestic',
  ]},
  { key: 'urology-andrology', name: '泌尿男科疾病', diseaseKeys: [
    'redundant-prepuce', 'phimosis', 'cryptorchidism', 'testicular-hydrocele',
    'varicocele', 'bph', 'chronic-prostatitis', 'acute-prostatitis',
    'prostate-cancer', 'bladder-cancer', 'renal-cell-carcinoma', 'renal-calculus',
    'ureteral-calculus', 'cystitis', 'urethritis', 'nephrotic-syndrome',
    'chronic-kidney-disease', 'acute-kidney-injury', 'hypospadias',
    'undescended-testis', 'erectile-disorder', 'premature-ejaculation',
    'peyronie-disease', 'epididymitis', 'orchitis',
  ]},
  { key: 'gynecology', name: '妇科疾病', diseaseKeys: [
    'menstrual-disorder', 'dysmenorrhea', 'amenorrhea',
    'polycystic-ovary-syndrome', 'uterine-fibroids', 'ovarian-cyst',
    'pelvic-inflammatory-disease', 'cervicitis', 'vaginitis',
    'vulvovaginal-candidiasis', 'bacterial-vaginosis', 'trichomonal-vaginitis',
    'endometriosis', 'adenomyosis', 'dysfunctional-uterine-bleeding',
    'climacteric-syndrome', 'ovarian-cancer', 'endometrial-cancer',
    'cervical-cancer', 'vulvar-cancer', 'vaginal-cancer',
    'hydatidiform-mole', 'invasive-mole', 'choriocarcinoma',
  ]},
  { key: 'obstetrics', name: '产科疾病', diseaseKeys: [
    'ectopic-pregnancy', 'threatened-abortion', 'inevitable-abortion',
    'habitual-abortion', 'placenta-previa', 'placental-abruption',
    'gestational-diabetes', 'gestational-hypertension', 'preeclampsia',
    'eclampsia', 'postpartum-hemorrhage', 'polyhydramnios', 'oligohydramnios',
    'fetal-distress', 'premature-rupture-of-membranes', 'preterm-birth',
    'postterm-pregnancy', 'multiple-pregnancy',
  ]},
  { key: 'cardiology', name: '心血管内科疾病', diseaseKeys: [
    'hypertension', 'hypertensive-heart-disease', 'coronary-artery-disease',
    'angina', 'acute-myocardial-infarction', 'old-myocardial-infarction',
    'heart-failure', 'arrhythmia', 'atrial-fibrillation', 'paroxysmal-svt',
    'premature-ventricular-contractions', 'premature-atrial-contractions',
    'av-block', 'valvular-heart-disease', 'mitral-stenosis',
    'aortic-regurgitation', 'cardiomyopathy', 'dilated-cardiomyopathy',
    'hypertrophic-cardiomyopathy', 'myocarditis', 'pericarditis',
    'infective-endocarditis', 'cor-pulmonale', 'aortic-dissection',
    'deep-vein-thrombosis', 'pulmonary-embolism', 'peripheral-arterial-disease',
    'varicose-veins-lower-limb',
  ]},
  { key: 'respiratory', name: '呼吸内科疾病', diseaseKeys: [
    'acute-uri', 'influenza', 'acute-bronchitis', 'chronic-bronchitis',
    'pneumonia', 'community-acquired-pneumonia', 'hospital-acquired-pneumonia',
    'bronchial-asthma', 'copd', 'emphysema', 'tuberculosis', 'lung-cancer',
    'lung-abscess', 'bronchiectasis', 'interstitial-lung-disease',
    'sarcoidosis', 'pleurisy', 'pneumothorax', 'spontaneous-pneumothorax',
    'sleep-apnea-syndrome', 'pulmonary-hypertension', 'respiratory-failure',
    'ards', 'pneumoconiosis',
  ]},
  { key: 'gastroenterology', name: '消化内科疾病', diseaseKeys: [
    'gerd', 'reflux-esophagitis', 'chronic-gastritis', 'acute-gastritis',
    'peptic-ulcer', 'gastric-ulcer', 'duodenal-ulcer', 'functional-dyspepsia',
    'irritable-bowel-syndrome', 'inflammatory-bowel-disease', 'crohn-disease',
    'ulcerative-colitis', 'acute-gastroenteritis', 'bacillary-dysentery',
    'viral-hepatitis', 'hepatitis-a', 'hepatitis-b', 'hepatitis-c',
    'cirrhosis', 'hepatic-encephalopathy', 'fatty-liver',
    'alcoholic-liver-disease', 'drug-induced-liver-injury', 'cholecystitis',
    'cholelithiasis', 'acute-pancreatitis', 'chronic-pancreatitis',
    'pancreatic-cancer', 'gastric-cancer', 'colorectal-cancer',
    'esophageal-cancer', 'liver-cancer', 'appendicitis', 'intestinal-obstruction',
    'gi-bleeding', 'upper-gi-bleeding', 'lower-gi-bleeding',
    'constipation', 'diarrhea', 'hemorrhoids', 'anal-fissure', 'anal-fistula',
    'rectal-prolapse', 'inguinal-hernia', 'umbilical-hernia',
  ]},
  { key: 'endocrinology', name: '内分泌代谢疾病', diseaseKeys: [
    'type-2-diabetes', 'type-1-diabetes', 'diabetic-ketoacidosis',
    'diabetic-retinopathy', 'diabetic-nephropathy', 'diabetic-peripheral-neuropathy',
    'diabetic-foot', 'hyperthyroidism', 'graves-disease', 'hypothyroidism',
    'hashimoto-thyroiditis', 'subacute-thyroiditis', 'simple-goiter',
    'thyroid-nodule', 'thyroid-cancer', 'cushing-syndrome',
    'addison-disease', 'primary-hyperaldosteronism', 'pituitary-adenoma',
    'prolactinoma', 'acromegaly', 'diabetes-insipidus',
    'hyperparathyroidism', 'hypoparathyroidism', 'osteoporosis',
    'gout', 'obesity', 'hyperlipidemia', 'metabolic-syndrome',
  ]},
  { key: 'hematology', name: '血液系统疾病', diseaseKeys: [
    'iron-deficiency-anemia', 'megaloblastic-anemia', 'aplastic-anemia',
    'hemolytic-anemia', 'thalassemia', 'leukemia',
    'acute-lymphoblastic-leukemia', 'acute-myeloid-leukemia',
    'chronic-myeloid-leukemia', 'chronic-lymphocytic-leukemia',
    'lymphoma', 'hodgkin-lymphoma', 'non-hodgkin-lymphoma',
    'multiple-myeloma', 'myelodysplastic-syndrome', 'thrombocytopenia',
    'idiopathic-thrombocytopenic-purpura', 'henoch-schonlein-purpura',
    'hemophilia', 'dic',
  ]},
  { key: 'neurology', name: '神经系统疾病', diseaseKeys: [
    'cerebral-infarction', 'cerebral-hemorrhage', 'subarachnoid-hemorrhage',
    'tia', 'migraine', 'tension-type-headache', 'cluster-headache',
    'epilepsy', 'gtcs-epilepsy', 'absence-seizure', 'parkinson-disease',
    'alzheimer-disease', 'vascular-dementia', 'multiple-sclerosis',
    'myasthenia-gravis', 'periodic-paralysis', 'peripheral-neuropathy',
    'bell-palsy', 'trigeminal-neuralgia', 'sciatica', 'carpal-tunnel-syndrome',
    'guillain-barre-syndrome', 'motor-neuron-disease', 'myelitis',
    'encephalitis', 'meningitis', 'hydrocephalus', 'post-tbi-sequelae',
  ]},
  { key: 'dermatology', name: '皮肤科疾病', diseaseKeys: [
    'eczema', 'atopic-dermatitis', 'contact-dermatitis', 'urticaria',
    'psoriasis', 'vitiligo', 'acne', 'rosacea', 'seborrheic-dermatitis',
    'herpes-zoster', 'herpes-simplex', 'warts', 'condyloma-acuminatum',
    'syphilis', 'gonorrhea', 'ngu-urethritis', 'genital-herpes',
    'hiv-infection', 'tinea', 'tinea-manuum-pedum', 'tinea-unguium',
    'tinea-versicolor', 'scabies', 'insect-bite-dermatitis', 'drug-eruption',
    'erythema-multiforme', 'bullous-pemphigoid', 'pemphigus', 'melasma',
    'freckles', 'alopecia', 'androgenetic-alopecia', 'keloid',
    'dermatofibroma', 'melanoma', 'basal-cell-carcinoma', 'squamous-cell-carcinoma',
  ]},
  { key: 'orthopedics', name: '骨科疾病', diseaseKeys: [
    'cervical-spondylosis', 'lumbar-disc-herniation', 'lumbar-spinal-stenosis',
    'lumbar-spondylolisthesis', 'frozen-shoulder', 'tennis-elbow',
    'tenosynovitis', 'ganglion-cyst', 'osteoarthritis', 'knee-osteoarthritis',
    'hip-osteoarthritis', 'rheumatoid-arthritis', 'sle',
    'ankylosing-spondylitis', 'gouty-arthritis', 'osteoporotic-fracture',
    'distal-radius-fracture', 'femoral-neck-fracture', 'intertrochanteric-fracture',
    'spinal-fracture', 'clavicle-fracture', 'humerus-fracture',
    'radius-ulna-fracture', 'tibia-fibula-fracture', 'ankle-fracture',
    'calcaneal-fracture', 'pelvic-fracture', 'rib-fracture', 'hand-injury',
    'heel-pain', 'flat-foot', 'hallux-valgus', 'osteomyelitis', 'bone-tumor',
  ]},
  { key: 'ophthalmology', name: '眼科疾病', diseaseKeys: [
    'myopia', 'hyperopia', 'astigmatism', 'presbyopia', 'cataract',
    'senile-cataract', 'glaucoma', 'primary-open-angle-glaucoma',
    'primary-angle-closure-glaucoma', 'diabetic-retinopathy-eye',
    'retinal-detachment', 'retinal-vein-occlusion', 'retinal-artery-occlusion',
    'macular-degeneration', 'amd', 'conjunctivitis', 'bacterial-conjunctivitis',
    'viral-conjunctivitis', 'allergic-conjunctivitis', 'keratitis', 'uveitis',
    'dry-eye', 'blepharitis', 'hordeolum', 'chalazion', 'trichiasis',
    'ptosis-eye', 'esotropia', 'exotropia', 'amblyopia', 'optic-neuritis',
    'orbital-cellulitis', 'ocular-trauma', 'pterygium', 'floaters-eye',
  ]},
  { key: 'otorhinolaryngology', name: '耳鼻喉科疾病', diseaseKeys: [
    'otitis-externa', 'otitis', 'acute-suppurative-otitis', 'otitis-media-effusion',
    'meniere-disease', 'bppv', 'sudden-deafness', 'sensorineural-hearing-loss',
    'conductive-hearing-loss', 'tinnitus', 'rhinitis', 'allergic-rhinitis',
    'sinusitis', 'acute-sinusitis', 'chronic-sinusitis', 'nasal-polyps',
    'chronic-hypertrophic-rhinitis', 'atrophic-rhinitis', 'epistaxis-nose',
    'nasal-bone-fracture', 'tonsillitis', 'acute-tonsillitis',
    'chronic-tonsillitis', 'pharyngitis', 'acute-pharyngitis', 'chronic-pharyngitis',
    'laryngitis', 'acute-laryngitis-ent', 'vocal-cord-polyp', 'vocal-cord-nodules',
    'laryngeal-cancer', 'nasopharyngeal-carcinoma', 'thyroid-cancer',
    'parotid-tumor', 'branchial-cleft-cyst',
  ]},
  { key: 'pediatrics', name: '儿科常见疾病', diseaseKeys: [
    'neonatal-asphyxia', 'neonatal-jaundice', 'nrds', 'hie',
    'neonatal-pneumonia', 'neonatal-sepsis', 'neonatal-intracranial-hemorrhage',
    'infantile-diarrhea', 'rotavirus-enteritis', 'hand-foot-mouth-disease',
    'varicella', 'measles', 'mumps', 'scarlet-fever', 'pertussis', 'diphtheria',
    'epidemic-meningitis', 'japanese-encephalitis', 'poliomyelitis',
    'childhood-asthma', 'pediatric-pneumonia', 'acute-bronchitis-pediatric',
    'bronchiolitis', 'acute-laryngitis-pediatric', 'acute-glomerulonephritis',
    'nephrotic-syndrome-pediatric', 'iron-deficiency-anemia-pediatric',
    'rickets-vitamin-d', 'protein-energy-malnutrition', 'childhood-obesity',
    'precocious-puberty', 'enuresis', 'encopresis', 'adhd', 'autism-spectrum-disorder',
    'developmental-delay',
  ]},
  { key: 'general-surgery', name: '普通外科疾病', diseaseKeys: [
    'appendicitis-surgery', 'inguinal-hernia-surgery', 'femoral-hernia',
    'umbilical-hernia-surgery', 'incisional-hernia', 'cholecystitis-surgery',
    'gallstone-surgery', 'bile-duct-stone', 'acute-pancreatitis-surgery',
    'intestinal-obstruction-surgery', 'gastric-cancer-surgery',
    'colorectal-cancer-surgery', 'breast-cancer', 'breast-hyperplasia',
    'fibroadenoma-breast', 'thyroid-cancer-surgery', 'thyroid-nodule-surgery',
    'graves-disease-surgery', 'varicose-veins-surgery', 'dvt-surgery',
    'thromboangiitis-obliterans', 'tetanus', 'rabies', 'snake-bite',
    'burns', 'frostbite', 'soft-tissue-contusion', 'scalp-hematoma',
  ]},
  { key: 'infectious-diseases', name: '感染性疾病', diseaseKeys: [
    'influenza-infectious', 'covid-19', 'h1n1-influenza', 'avian-influenza',
    'hiv-aids', 'viral-hepatitis-infectious', 'tuberculosis-infectious',
    'measles-infectious', 'varicella-infectious', 'mumps-infectious',
    'rubella', 'poliomyelitis-infectious', 'rabies-infectious',
    'japanese-encephalitis-infectious', 'hemorrhagic-fever', 'dengue',
    'malaria', 'typhoid', 'paratyphoid', 'bacillary-dysentery-infectious',
    'amebic-dysentery', 'cholera', 'plague', 'anthrax',
    'scarlet-fever-infectious', 'pertussis-infectious', 'diphtheria-infectious',
    'epidemic-meningitis-infectious', 'leptospirosis', 'syphilis-infectious',
    'gonorrhea-infectious', 'chlamydia-trachomatis', 'schistosomiasis',
    'clonorchiasis-sinensis', 'cysticercosis', 'hydatidosis', 'filariasis',
    'hookworm-disease', 'ascariasis', 'enterobiasis', 'taeniasis',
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

export function getItemIcd10(opts: {
  diseaseKey: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
}): string | undefined {
  const combo = DIAGNOSIS_COMBO_OPTIONS[opts.diseaseKey];
  if (!combo) return undefined;
  if (opts.subtype && combo.icd10BySubtype?.[opts.subtype]) {
    return combo.icd10BySubtype[opts.subtype];
  }
  if (opts.episodeType && combo.icd10ByEpisodeType?.[opts.episodeType]) {
    return combo.icd10ByEpisodeType[opts.episodeType];
  }
  if (opts.severity && combo.icd10BySeverity?.[opts.severity]) {
    return combo.icd10BySeverity[opts.severity];
  }
  return combo.icd10;
}

let aliasCache: Map<string, string> | null = null;

function buildAliasMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const [key, combo] of Object.entries(DIAGNOSIS_COMBO_OPTIONS)) {
    map.set(key, key);
    map.set(combo.baseName, key);
    if (combo.aliases) {
      for (const alias of combo.aliases) {
        if (!map.has(alias)) map.set(alias, key);
      }
    }
  }
  return map;
}

export function resolveComboKey(aliasOrKey: string): string | null {
  if (!aliasCache) aliasCache = buildAliasMap();
  const direct = DIAGNOSIS_COMBO_OPTIONS[aliasOrKey];
  if (direct) return aliasOrKey;
  return aliasCache.get(aliasOrKey) ?? null;
}

// ============ 诊断分类列表（用于 DiagnosisDialog 折叠分组展示） ============

export interface ComboDiagnosisCategory {
  name: string;
  keys: string[];
}

/**
 * 诊断分类列表，共 34 个分类
 * - 精神科：前 18 类（精神分裂症谱系及其他精神病性障碍 ~ 性欲倒错障碍）
 * - 全科：后 16 类（泌尿男科疾病 ~ 感染科）
 */
export const COMBO_DIAGNOSIS_CATEGORIES: ComboDiagnosisCategory[] = [
  // ===== 精神科（18类） =====
  {
    name: '精神分裂症谱系及其他精神病性障碍',
    keys: [
      'schizophrenia',
      'schizoaffective-disorder',
      'delusional-disorder',
      'brief-psychotic-disorder',
      'schizophreniform-disorder',
      'schizotypal-personality-disorder',
      'catatonia',
      'delusional-disorder-induced',
      'psychotic-state',
      'paranoid-state',
      'hallucinatory-state',
    ],
  },
  {
    name: '心境情感障碍',
    keys: [
      'cyclothymic-disorder',
      'substance-induced-bipolar-disorder',
      'mixed-episode',
      'manic-state',
      'hypomanic-state',
      'mixed-state',
    ],
  },
  {
    name: '双相及相关障碍',
    keys: [
      'bipolar-i-disorder',
      'bipolar-ii-disorder',
    ],
  },
  {
    name: '抑郁障碍',
    keys: [
      'major-depressive-disorder',
      'persistent-depressive-disorder',
      'disruptive-mood-dysregulation-disorder',
      'premenstrual-dysphoric-disorder',
      'perinatal-depression',
      'postpartum-depression',
      'seasonal-affective-disorder',
      'depressive-state',
    ],
  },
  {
    name: '焦虑障碍',
    keys: [
      'generalized-anxiety-disorder',
      'panic-disorder',
      'agoraphobia',
      'social-anxiety-disorder',
      'specific-phobia',
      'separation-anxiety-disorder',
      'selective-mutism',
      'mixed-anxiety-depression',
      'anxiety-state',
      'phobic-state',
    ],
  },
  {
    name: '强迫及相关障碍',
    keys: [
      'obsessive-compulsive-disorder',
      'body-dysmorphic-disorder',
      'hoarding-disorder',
      'trichotillomania',
      'excoriation',
      'obsessive-state',
    ],
  },
  {
    name: '创伤及应激相关障碍',
    keys: [
      'post-traumatic-stress-disorder',
      'acute-stress-disorder',
      'adjustment-disorder',
      'prolonged-grief-disorder',
      'reactive-attachment-disorder',
      'disinhibited-social-engagement-disorder',
      'stress-state',
      'adjustment-state',
    ],
  },
  {
    name: '进食障碍',
    keys: [
      'anorexia-nervosa',
      'bulimia-nervosa',
      'binge-eating-disorder',
      'avoidant-restrictive-food-intake',
      'pica',
      'anorexia-state',
      'bulimia-state',
    ],
  },
  {
    name: '神经发育障碍',
    keys: [
      'autism-spectrum-disorder',
      'adhd',
      'tic-disorder',
      'specific-learning-disorder',
      'intellectual-disability',
      'communication-disorder',
      'developmental-coordination-disorder',
      'global-developmental-delay',
    ],
  },
  {
    name: '物质相关及成瘾障碍',
    keys: [
      'alcohol-use-disorder',
      'cannabis-use-disorder',
      'opioid-use-disorder',
      'sedative-use-disorder',
      'stimulant-use-disorder',
      'tobacco-use-disorder',
      'gambling-disorder',
      'caffeine-use-disorder',
      'hallucinogen-use-disorder',
      'inhalant-use-disorder',
      'gaming-disorder',
      'withdrawal-state',
      'intoxication-state',
    ],
  },
  {
    name: '神经认知障碍',
    keys: [
      'delirium',
      'neurocognitive-disorder-major',
      'neurocognitive-disorder-mild',
      'delirium-state',
      'dementia-state',
      'consciousness-disturbance-state',
      'stupor-state',
      'excitement-state',
      'catatonic-state',
    ],
  },
  {
    name: '人格障碍',
    keys: [
      'personality-disorder-paranoid',
      'personality-disorder-schizoid',
      'personality-disorder-antisocial',
      'personality-disorder-borderline',
      'personality-disorder-histrionic',
      'personality-disorder-narcissistic',
      'personality-disorder-avoidant',
      'personality-disorder-dependent',
      'personality-disorder-ocpd',
    ],
  },
  {
    name: '躯体症状及相关障碍',
    keys: [
      'somatic-symptom-disorder',
      'illness-anxiety-disorder',
      'conversion-disorder',
      'factitious-disorder',
      'somatization-state',
      'hypochondriacal-state',
      'neurasthenic-state',
    ],
  },
  {
    name: '分离性障碍',
    keys: [
      'dissociative-identity-disorder',
      'dissociative-amnesia',
      'depersonalization-derealization',
    ],
  },
  {
    name: '睡眠-觉醒障碍',
    keys: [
      'insomnia-disorder',
      'insomnia-state',
      'hypersomnia-state',
      'hypersomnolence-disorder',
      'narcolepsy',
      'obstructive-sleep-apnea',
      'central-sleep-apnea',
      'sleep-related-hypoventilation',
      'circadian-rhythm-sleep-disorder',
      'nightmare',
      'rbd-disorder',
      'restless-legs-syndrome',
      'sleepwalking',
    ],
  },
  {
    name: '性功能失调及性别烦躁',
    keys: [
      'female-sexual-interest-arousal-disorder',
      'male-hypoactive-sexual-desire',
      'erectile-disorder',
      'premature-ejaculation',
      'female-orgasmic-disorder',
      'genito-pelvic-pain-penetration',
      'gender-dysphoria',
    ],
  },
  {
    name: '破坏性冲动控制和品行障碍',
    keys: [
      'oppositional-defiant-disorder',
      'conduct-disorder',
      'intermittent-explosive-disorder',
      'pyromania',
      'kleptomania',
      'icd-unspecified-impulse-control',
      'impulsive-state',
      'emotional-instability-state',
    ],
  },
  {
    name: '性欲倒错障碍',
    keys: [
      'voyeuristic',
      'exhibitionistic',
      'frotteuristic',
      'sexual-masochism',
      'sexual-sadism',
      'pedophilic',
      'fetishistic',
      'transvestic',
    ],
  },
  // ===== 全科（16类） =====
  {
    name: '泌尿男科疾病',
    keys: [
      'redundant-prepuce',
      'phimosis',
      'cryptorchidism',
      'testicular-hydrocele',
      'varicocele',
      'bph',
      'chronic-prostatitis',
      'acute-prostatitis',
      'prostate-cancer',
      'bladder-cancer',
      'renal-cell-carcinoma',
      'renal-calculus',
      'ureteral-calculus',
      'cystitis',
      'urethritis',
      'nephrotic-syndrome',
      'chronic-kidney-disease',
      'acute-kidney-injury',
      'hypospadias',
      'undescended-testis',
      'peyronie-disease',
      'epididymitis',
      'orchitis',
    ],
  },
  {
    name: '妇科疾病',
    keys: [
      'menstrual-disorder',
      'dysmenorrhea',
      'amenorrhea',
      'polycystic-ovary-syndrome',
      'uterine-fibroids',
      'ovarian-cyst',
      'pelvic-inflammatory-disease',
      'cervicitis',
      'vaginitis',
      'vulvovaginal-candidiasis',
      'bacterial-vaginosis',
      'trichomonal-vaginitis',
      'endometriosis',
      'adenomyosis',
      'dysfunctional-uterine-bleeding',
      'climacteric-syndrome',
      'ovarian-cancer',
      'endometrial-cancer',
      'cervical-cancer',
      'vulvar-cancer',
      'vaginal-cancer',
      'hydatidiform-mole',
      'invasive-mole',
      'choriocarcinoma',
    ],
  },
  {
    name: '产科疾病',
    keys: [
      'ectopic-pregnancy',
      'threatened-abortion',
      'inevitable-abortion',
      'habitual-abortion',
      'placenta-previa',
      'placental-abruption',
      'gestational-diabetes',
      'gestational-hypertension',
      'preeclampsia',
      'eclampsia',
      'postpartum-hemorrhage',
      'polyhydramnios',
      'oligohydramnios',
      'fetal-distress',
      'premature-rupture-of-membranes',
      'preterm-birth',
      'postterm-pregnancy',
      'multiple-pregnancy',
    ],
  },
  {
    name: '心血管内科疾病',
    keys: [
      'hypertension',
      'hypertensive-heart-disease',
      'coronary-artery-disease',
      'angina',
      'acute-myocardial-infarction',
      'old-myocardial-infarction',
      'heart-failure',
      'arrhythmia',
      'atrial-fibrillation',
      'paroxysmal-svt',
      'premature-ventricular-contractions',
      'premature-atrial-contractions',
      'av-block',
      'valvular-heart-disease',
      'mitral-stenosis',
      'aortic-regurgitation',
      'cardiomyopathy',
      'dilated-cardiomyopathy',
      'hypertrophic-cardiomyopathy',
      'myocarditis',
      'pericarditis',
      'infective-endocarditis',
      'cor-pulmonale',
      'aortic-dissection',
      'deep-vein-thrombosis',
      'pulmonary-embolism',
      'peripheral-arterial-disease',
      'varicose-veins-lower-limb',
    ],
  },
  {
    name: '呼吸内科疾病',
    keys: [
      'acute-uri',
      'influenza',
      'acute-bronchitis',
      'chronic-bronchitis',
      'pneumonia',
      'community-acquired-pneumonia',
      'hospital-acquired-pneumonia',
      'bronchial-asthma',
      'copd',
      'emphysema',
      'tuberculosis',
      'lung-cancer',
      'lung-abscess',
      'bronchiectasis',
      'interstitial-lung-disease',
      'sarcoidosis',
      'pleurisy',
      'pneumothorax',
      'spontaneous-pneumothorax',
      'sleep-apnea-syndrome',
      'pulmonary-hypertension',
      'respiratory-failure',
      'ards',
      'pneumoconiosis',
    ],
  },
  {
    name: '消化内科疾病',
    keys: [
      'gerd',
      'reflux-esophagitis',
      'chronic-gastritis',
      'acute-gastritis',
      'peptic-ulcer',
      'gastric-ulcer',
      'duodenal-ulcer',
      'functional-dyspepsia',
      'irritable-bowel-syndrome',
      'inflammatory-bowel-disease',
      'crohn-disease',
      'ulcerative-colitis',
      'acute-gastroenteritis',
      'bacillary-dysentery',
      'viral-hepatitis',
      'hepatitis-a',
      'hepatitis-b',
      'hepatitis-c',
      'cirrhosis',
      'hepatic-encephalopathy',
      'fatty-liver',
      'alcoholic-liver-disease',
      'drug-induced-liver-injury',
      'cholecystitis',
      'cholelithiasis',
      'acute-pancreatitis',
      'chronic-pancreatitis',
      'pancreatic-cancer',
      'gastric-cancer',
      'colorectal-cancer',
      'esophageal-cancer',
      'liver-cancer',
      'appendicitis',
      'intestinal-obstruction',
      'gi-bleeding',
      'upper-gi-bleeding',
      'lower-gi-bleeding',
      'constipation',
      'diarrhea',
      'hemorrhoids',
      'anal-fissure',
      'anal-fistula',
      'rectal-prolapse',
      'inguinal-hernia',
      'umbilical-hernia',
    ],
  },
  {
    name: '内分泌代谢疾病',
    keys: [
      'type-2-diabetes',
      'type-1-diabetes',
      'diabetic-ketoacidosis',
      'diabetic-retinopathy',
      'diabetic-nephropathy',
      'diabetic-peripheral-neuropathy',
      'diabetic-foot',
      'hyperthyroidism',
      'graves-disease',
      'hypothyroidism',
      'hashimoto-thyroiditis',
      'subacute-thyroiditis',
      'simple-goiter',
      'thyroid-nodule',
      'thyroid-cancer',
      'cushing-syndrome',
      'addison-disease',
      'primary-hyperaldosteronism',
      'pituitary-adenoma',
      'prolactinoma',
      'acromegaly',
      'diabetes-insipidus',
      'hyperparathyroidism',
      'hypoparathyroidism',
      'osteoporosis',
      'gout',
      'obesity',
      'hyperlipidemia',
      'metabolic-syndrome',
    ],
  },
  {
    name: '血液系统疾病',
    keys: [
      'iron-deficiency-anemia',
      'megaloblastic-anemia',
      'aplastic-anemia',
      'hemolytic-anemia',
      'thalassemia',
      'leukemia',
      'acute-lymphoblastic-leukemia',
      'acute-myeloid-leukemia',
      'chronic-myeloid-leukemia',
      'chronic-lymphocytic-leukemia',
      'lymphoma',
      'hodgkin-lymphoma',
      'non-hodgkin-lymphoma',
      'multiple-myeloma',
      'myelodysplastic-syndrome',
      'thrombocytopenia',
      'idiopathic-thrombocytopenic-purpura',
      'henoch-schonlein-purpura',
      'hemophilia',
      'dic',
    ],
  },
  {
    name: '神经系统疾病',
    keys: [
      'cerebral-infarction',
      'cerebral-hemorrhage',
      'subarachnoid-hemorrhage',
      'tia',
      'migraine',
      'tension-type-headache',
      'cluster-headache',
      'epilepsy',
      'gtcs-epilepsy',
      'absence-seizure',
      'parkinson-disease',
      'alzheimer-disease',
      'vascular-dementia',
      'multiple-sclerosis',
      'myasthenia-gravis',
      'periodic-paralysis',
      'peripheral-neuropathy',
      'bell-palsy',
      'trigeminal-neuralgia',
      'sciatica',
      'carpal-tunnel-syndrome',
      'guillain-barre-syndrome',
      'motor-neuron-disease',
      'myelitis',
      'encephalitis',
      'meningitis',
      'hydrocephalus',
      'post-tbi-sequelae',
    ],
  },
  {
    name: '皮肤科疾病',
    keys: [
      'eczema',
      'atopic-dermatitis',
      'contact-dermatitis',
      'urticaria',
      'psoriasis',
      'vitiligo',
      'acne',
      'rosacea',
      'seborrheic-dermatitis',
      'herpes-zoster',
      'herpes-simplex',
      'warts',
      'condyloma-acuminatum',
      'syphilis',
      'gonorrhea',
      'ngu-urethritis',
      'genital-herpes',
      'hiv-infection',
      'tinea',
      'tinea-manuum-pedum',
      'tinea-unguium',
      'tinea-versicolor',
      'scabies',
      'insect-bite-dermatitis',
      'drug-eruption',
      'erythema-multiforme',
      'bullous-pemphigoid',
      'pemphigus',
      'melasma',
      'freckles',
      'alopecia',
      'androgenetic-alopecia',
      'keloid',
      'dermatofibroma',
      'melanoma',
      'basal-cell-carcinoma',
      'squamous-cell-carcinoma',
    ],
  },
  {
    name: '骨科疾病',
    keys: [
      'cervical-spondylosis',
      'lumbar-disc-herniation',
      'lumbar-spinal-stenosis',
      'lumbar-spondylolisthesis',
      'frozen-shoulder',
      'tennis-elbow',
      'tenosynovitis',
      'ganglion-cyst',
      'osteoarthritis',
      'knee-osteoarthritis',
      'hip-osteoarthritis',
      'rheumatoid-arthritis',
      'sle',
      'ankylosing-spondylitis',
      'gouty-arthritis',
      'osteoporotic-fracture',
      'distal-radius-fracture',
      'femoral-neck-fracture',
      'intertrochanteric-fracture',
      'spinal-fracture',
      'clavicle-fracture',
      'humerus-fracture',
      'radius-ulna-fracture',
      'tibia-fibula-fracture',
      'ankle-fracture',
      'calcaneal-fracture',
      'pelvic-fracture',
      'rib-fracture',
      'hand-injury',
      'heel-pain',
      'flat-foot',
      'hallux-valgus',
      'osteomyelitis',
      'bone-tumor',
    ],
  },
  {
    name: '眼科疾病',
    keys: [
      'myopia',
      'hyperopia',
      'astigmatism',
      'presbyopia',
      'cataract',
      'senile-cataract',
      'glaucoma',
      'primary-open-angle-glaucoma',
      'primary-angle-closure-glaucoma',
      'diabetic-retinopathy-eye',
      'retinal-detachment',
      'retinal-vein-occlusion',
      'retinal-artery-occlusion',
      'macular-degeneration',
      'amd',
      'conjunctivitis',
      'bacterial-conjunctivitis',
      'viral-conjunctivitis',
      'allergic-conjunctivitis',
      'keratitis',
      'uveitis',
      'dry-eye',
      'blepharitis',
      'hordeolum',
      'chalazion',
      'trichiasis',
      'ptosis-eye',
      'esotropia',
      'exotropia',
      'amblyopia',
      'optic-neuritis',
      'orbital-cellulitis',
      'ocular-trauma',
      'pterygium',
      'floaters-eye',
    ],
  },
  {
    name: '耳鼻喉科疾病',
    keys: [
      'otitis-externa',
      'otitis',
      'acute-suppurative-otitis',
      'otitis-media-effusion',
      'meniere-disease',
      'bppv',
      'sudden-deafness',
      'sensorineural-hearing-loss',
      'conductive-hearing-loss',
      'tinnitus',
      'rhinitis',
      'allergic-rhinitis',
      'sinusitis',
      'acute-sinusitis',
      'chronic-sinusitis',
      'nasal-polyps',
      'chronic-hypertrophic-rhinitis',
      'atrophic-rhinitis',
      'epistaxis-nose',
      'nasal-bone-fracture',
      'tonsillitis',
      'acute-tonsillitis',
      'chronic-tonsillitis',
      'pharyngitis',
      'acute-pharyngitis',
      'chronic-pharyngitis',
      'laryngitis',
      'acute-laryngitis-ent',
      'vocal-cord-polyp',
      'vocal-cord-nodules',
      'laryngeal-cancer',
      'nasopharyngeal-carcinoma',
      'parotid-tumor',
      'branchial-cleft-cyst',
    ],
  },
  {
    name: '儿科常见疾病',
    keys: [
      'neonatal-asphyxia',
      'neonatal-jaundice',
      'nrds',
      'hie',
      'neonatal-pneumonia',
      'neonatal-sepsis',
      'neonatal-intracranial-hemorrhage',
      'infantile-diarrhea',
      'rotavirus-enteritis',
      'hand-foot-mouth-disease',
      'varicella',
      'measles',
      'mumps',
      'scarlet-fever',
      'pertussis',
      'diphtheria',
      'epidemic-meningitis',
      'japanese-encephalitis',
      'poliomyelitis',
      'childhood-asthma',
      'pediatric-pneumonia',
      'acute-bronchitis-pediatric',
      'bronchiolitis',
      'acute-laryngitis-pediatric',
      'acute-glomerulonephritis',
      'nephrotic-syndrome-pediatric',
      'iron-deficiency-anemia-pediatric',
      'rickets-vitamin-d',
      'protein-energy-malnutrition',
      'childhood-obesity',
      'precocious-puberty',
      'enuresis',
      'encopresis',
      'adhd-pediatric',
      'autism-pediatric',
      'developmental-delay',
    ],
  },
  {
    name: '普通外科疾病',
    keys: [
      'appendicitis-surgery',
      'inguinal-hernia-surgery',
      'femoral-hernia',
      'umbilical-hernia-surgery',
      'incisional-hernia',
      'cholecystitis-surgery',
      'gallstone-surgery',
      'bile-duct-stone',
      'acute-pancreatitis-surgery',
      'intestinal-obstruction-surgery',
      'gastric-cancer-surgery',
      'colorectal-cancer-surgery',
      'breast-cancer',
      'breast-hyperplasia',
      'fibroadenoma-breast',
      'thyroid-cancer-surgery',
      'thyroid-nodule-surgery',
      'graves-disease-surgery',
      'varicose-veins-surgery',
      'dvt-surgery',
      'thromboangiitis-obliterans',
      'tetanus',
      'rabies',
      'snake-bite',
      'burns',
      'frostbite',
      'soft-tissue-contusion',
      'scalp-hematoma',
    ],
  },
  {
    name: '感染科疾病',
    keys: [
      'influenza-infectious',
      'covid-19',
      'h1n1-influenza',
      'avian-influenza',
      'hiv-aids',
      'viral-hepatitis-infectious',
      'tuberculosis-infectious',
      'measles-infectious',
      'varicella-infectious',
      'mumps-infectious',
      'rubella',
      'poliomyelitis-infectious',
      'rabies-infectious',
      'japanese-encephalitis-infectious',
      'hemorrhagic-fever',
      'dengue',
      'malaria',
      'typhoid',
      'paratyphoid',
      'bacillary-dysentery-infectious',
      'amebic-dysentery',
      'cholera',
      'plague',
      'anthrax',
      'scarlet-fever-infectious',
      'pertussis-infectious',
      'diphtheria-infectious',
      'epidemic-meningitis-infectious',
      'leptospirosis',
      'syphilis-infectious',
      'gonorrhea-infectious',
      'chlamydia-trachomatis',
      'schistosomiasis',
      'clonorchiasis-sinensis',
      'cysticercosis',
      'hydatidosis',
      'filariasis',
      'hookworm-disease',
      'ascariasis',
      'enterobiasis',
      'taeniasis',
    ],
  },
];

export const PSYCHIATRY_COMBO_CATEGORIES: ComboDiagnosisCategory[] = COMBO_DIAGNOSIS_CATEGORIES.slice(0, 18);

export const GENERAL_COMBO_CATEGORIES: ComboDiagnosisCategory[] = COMBO_DIAGNOSIS_CATEGORIES.slice(18);
