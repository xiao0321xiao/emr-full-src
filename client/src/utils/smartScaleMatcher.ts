import { scales } from '@client/src/data/scales';

export interface SymptomTag {
  key: string;
  label: string;
  keywords: string[];
  matchedScaleKeys: string[];
}

export interface MatchResult {
  scaleKey: string;
  scaleName: string;
  matchScore: number;
  matchReasons: string[];
  category: string;
}

export const SYMPTOM_TAGS: SymptomTag[] = [
  {
    key: 'depressed-mood',
    label: '情绪低落',
    keywords: ['情绪低落', '心情差', '抑郁', '低落', '闷闷不乐', '不开心', '想哭', '悲伤', '绝望', '提不起劲', '没兴趣', '兴趣减退'],
    matchedScaleKeys: ['sds', 'phq9', 'bdi2', 'scl90', 'hrsd', 'dass21', 'cesd'],
  },
  {
    key: 'anxiety',
    label: '焦虑不安',
    keywords: ['焦虑', '紧张', '不安', '心慌', '心悸', '担心', '害怕', '恐惧', '坐立不安', '烦躁', '忐忑', '忧心忡忡'],
    matchedScaleKeys: ['sas', 'gad7', 'scl90', 'hama', 'bai', 'dass21', 'stai', 'maacl'],
  },
  {
    key: 'insomnia',
    label: '失眠',
    keywords: ['失眠', '睡不着', '睡眠差', '入睡困难', '早醒', '睡眠质量差', '多梦', '易醒', '熬夜', '睡不好'],
    matchedScaleKeys: ['psqi', 'isi', 'scl90', 'ess', 'ais'],
  },
  {
    key: 'obsession',
    label: '强迫',
    keywords: ['强迫', '反复想', '反复做', '洁癖', '控制不住', '反复检查', '反复洗手', '强迫思维', '强迫行为'],
    matchedScaleKeys: ['ybocs', 'scl90', 'mssmhs'],
  },
  {
    key: 'trauma',
    label: '创伤经历',
    keywords: ['创伤', '噩梦', '闪回', '痛苦回忆', '经历过灾难', '经历过事故', '被伤害', '创伤后', '应激', 'pstd'],
    matchedScaleKeys: ['pcl5', 'iesr', 'ctq', 'les'],
  },
  {
    key: 'suicide',
    label: '自杀意念',
    keywords: ['自杀', '想死', '结束生命', '不想活了', '活着没意思', '自伤', '自残', '轻生'],
    matchedScaleKeys: ['ssi', 'scl90', 'bss'],
  },
  {
    key: 'somatic',
    label: '躯体不适',
    keywords: ['头疼', '头晕', '胸闷', '心慌', '胃痛', '身体不舒服', '躯体不适', '乏力', '疲劳', '肌肉酸痛', '出汗', '手抖'],
    matchedScaleKeys: ['scl90', 'ssrs', 'phq15', 'sf36'],
  },
  {
    key: 'interpersonal',
    label: '人际关系',
    keywords: ['人际关系', '社交', '朋友', '孤独', '不合群', '敏感', '怕人', '不敢说话', '社交恐惧', '人际矛盾', '人际敏感'],
    matchedScaleKeys: ['scl90', 'relationship', 'ucla', 'lsas', 'ias', 'shyness'],
  },
  {
    key: 'stress',
    label: '压力大',
    keywords: ['压力', '压力大', '紧张', '累', '疲惫', '不堪重负', '工作压力', '生活压力', '学习压力', '解压', 'stress'],
    matchedScaleKeys: ['pss', 'scl90', 'mssmhs', 'workstress', 'tcsq'],
  },
  {
    key: 'attention',
    label: '注意力不集中',
    keywords: ['注意力不集中', '分心', '走神', '坐不住', '多动', '冲动', '拖延', '专注力差', 'adhd', '多动症'],
    matchedScaleKeys: ['asrs', 'conners', 'attention', 'bscs'],
  },
  {
    key: 'addiction',
    label: '成瘾/物质使用',
    keywords: ['喝酒', '酗酒', '酒精', '抽烟', '吸烟', '毒品', '药物', '成瘾', '依赖', '物质使用', '戒不掉', '网瘾'],
    matchedScaleKeys: ['audit', 'dast', 'cudit', 'gdt', 'ciaser'],
  },
  {
    key: 'family',
    label: '家庭/亲子',
    keywords: ['家庭', '亲子', '孩子', '父母', '教养', '家庭矛盾', '亲子关系', '家庭教育', '家庭环境', '夫妻'],
    matchedScaleKeys: ['cbcl', 'embu', 'fad', 'faces', 'parentchild', 'parentingstyle', 'ipaq', 'apgar'],
  },
  {
    key: 'self-esteem',
    label: '自尊自信',
    keywords: ['自卑', '不自信', '自尊', '自我价值', '自我评价低', '觉得自己没用', '自信心差', '自我否定'],
    matchedScaleKeys: ['ses', 'phcss', 'gses', 'sei'],
  },
  {
    key: 'personality',
    label: '性格/人格',
    keywords: ['性格', '人格', '个性', '气质', '内向', '外向', '人格特质', '性格测试', '性格分析'],
    matchedScaleKeys: ['epq', 'mmpi2', 'bigfive', 'mbti', 'disc', 'enneagram', 'pf16', 'bfi', 'temperament'],
  },
  {
    key: 'burnout',
    label: '职业倦怠',
    keywords: ['职业倦怠', '工作倦怠', ' burnout', '身心俱疲', '工作耗竭', '职业耗竭', '工作没动力', '不想上班'],
    matchedScaleKeys: ['mbi', 'workstress', 'turnoverintention', 'organizationalcommitment', 'uwes'],
  },
  {
    key: 'wellbeing',
    label: '幸福感',
    keywords: ['幸福', '幸福感', '生活满意度', '快乐', '满足感', '生活质量', '主观幸福感', 'wellbeing'],
    matchedScaleKeys: ['who5', 'gq6', 'lsr', 'gwb', 'satisfactionwithlife', 'mlq'],
  },
];

interface ScaleAccumulator {
  hitCount: number;
  reasons: string[];
}

function buildMatchResults(
  accumulator: Record<string, ScaleAccumulator>,
): MatchResult[] {
  const results: MatchResult[] = [];

  for (const scaleKey of Object.keys(accumulator)) {
    const scale = scales[scaleKey];
    if (!scale) continue;

    const acc = accumulator[scaleKey];
    // 计算匹配分数：命中关键词数 / 该标签总关键词数，跨标签累加后标准化到 0-100
    // 简化为：命中标签数 / 该量表关联的标签总数 * 100，再结合关键词命中密度
    const score = Math.min(100, Math.round((acc.hitCount / 8) * 100));

    results.push({
      scaleKey,
      scaleName: scale.name,
      matchScore: score,
      matchReasons: [...new Set(acc.reasons)],
      category: scale.category,
    });
  }

  // 按匹配度降序排列，取 top 10
  return results
    .sort((a: MatchResult, b: MatchResult) => b.matchScore - a.matchScore)
    .slice(0, 10);
}

/**
 * 从自由文本分析症状，返回推荐量表列表
 */
export function matchScalesFromText(text: string): MatchResult[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const normalizedText = text.toLowerCase();
  const accumulator: Record<string, ScaleAccumulator> = {};

  for (const tag of SYMPTOM_TAGS) {
    const hitKeywords: string[] = [];
    for (const keyword of tag.keywords) {
      if (normalizedText.includes(keyword.toLowerCase())) {
        hitKeywords.push(keyword);
      }
    }

    if (hitKeywords.length > 0) {
      for (const scaleKey of tag.matchedScaleKeys) {
        if (!accumulator[scaleKey]) {
          accumulator[scaleKey] = { hitCount: 0, reasons: [] };
        }
        accumulator[scaleKey].hitCount += 1;
        accumulator[scaleKey].reasons.push(tag.label);
      }
    }
  }

  return buildMatchResults(accumulator);
}

/**
 * 从勾选的症状标签匹配
 */
export function matchScalesFromTags(tagKeys: string[]): MatchResult[] {
  if (tagKeys.length === 0) {
    return [];
  }

  const accumulator: Record<string, ScaleAccumulator> = {};

  for (const tagKey of tagKeys) {
    const tag = SYMPTOM_TAGS.find((t: SymptomTag) => t.key === tagKey);
    if (!tag) continue;

    for (const scaleKey of tag.matchedScaleKeys) {
      if (!accumulator[scaleKey]) {
        accumulator[scaleKey] = { hitCount: 0, reasons: [] };
      }
      accumulator[scaleKey].hitCount += 1;
      accumulator[scaleKey].reasons.push(tag.label);
    }
  }

  return buildMatchResults(accumulator);
}
