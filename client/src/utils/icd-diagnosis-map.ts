/**
 * ICD 诊断 key → 中文名映射字典
 * 用于在展示诊断名时，当 displayName 缺失时兜底映射为中文
 * 避免裸英文 key（如 bipolar-disorder）直接显示给用户
 */

export const ICD_DIAGNOSIS_MAP: Record<string, string> = {
  'bipolar-disorder': '双相情感障碍',
  'nervous-vomiting': '神经性呕吐',
  'erectile-disorder': '勃起功能障碍',
  'premature-ejaculation': '早泄',
  'depression': '抑郁症',
  'anxiety': '焦虑症',
  'schizophrenia': '精神分裂症',
  'ocd': '强迫症',
  'ptsd': '创伤后应激障碍',
  'insomnia': '失眠症',
  'panic-disorder': '惊恐障碍',
  'social-anxiety': '社交焦虑障碍',
  'adhd': '注意缺陷多动障碍',
  'dementia': '痴呆',
  'somatoform': '躯体形式障碍',
  // 外科 / 全科疾病
  'pica': '异食癖',
  'redundant-prepuce': '包皮过长',
  'hemorrhoids': '痔',
  'anal-fissure': '肛裂',
  'constipation': '便秘',
  // 性偏好与冲动控制
  'pedophilic-disorder': '恋童障碍',
  'pedophilia': '恋童癖',
  'impulse-control-disorder': '冲动控制障碍',
  // 心境与双相
  'mood-disorder': '心境障碍',
  'bipolar-mixed': '双相情感障碍，目前为混合发作',
  'bipolar-depressive': '双相情感障碍，目前为抑郁发作',
  'bipolar-manic': '双相情感障碍，目前为躁狂发作',
  // 神经发育与人格
  'intellectual-disability': '智力发育障碍',
  'personality-disorder': '人格障碍',
  // 应激相关
  'adjustment-disorder': '适应障碍',
  'acute-stress-disorder': '急性应激障碍',
  'dissociative-disorder': '分离障碍',
  // 躯体症状及相关
  'somatic-symptom-disorder': '躯体症状障碍',
  'illness-anxiety-disorder': '疾病焦虑障碍',
  'conversion-disorder': '转换障碍',
  'factitious-disorder': '做作性障碍',
  // 性别烦躁
  'gender-dysphoria': '性别烦躁',
  // 进食障碍
  'feeding-disorder': '进食障碍',
  'anorexia': '神经性厌食',
  'bulimia': '神经性贪食',
  'rumination': '反刍障碍',
  // 排泄障碍
  'enuresis': '遗尿症',
  'encopresis': '遗粪症',
  'elimination-disorder': '排泄障碍',
  // 睡眠觉醒障碍
  'sleep-disorder': '睡眠障碍',
  'insomnia-disorder': '失眠障碍',
  'hypersomnia': '嗜睡障碍',
  'narcolepsy': '发作性睡病',
  'sleep-apnea': '睡眠呼吸暂停',
  'circadian-rhythm': '昼夜节律睡眠障碍',
  // 性功能障碍
  'sexual-dysfunction': '性功能障碍',
  'female-sexual-interest': '女性性兴趣/唤起障碍',
  'genito-pelvic-pain': '生殖器盆腔疼痛/插入障碍',
  // 物质相关与成瘾
  'substance-use': '物质使用障碍',
  'alcohol-use': '酒精使用障碍',
  'opioid-use': '阿片类物质使用障碍',
  'cannabis-use': '大麻使用障碍',
  'stimulant-use': '兴奋剂使用障碍',
  'hallucinogen-use': '致幻剂使用障碍',
  'sedative-use': '镇静催眠药使用障碍',
  'gambling-disorder': '赌博障碍',
  'internet-addiction': '网络成瘾',
  // 强迫及相关
  'obsessive-compulsive': '强迫障碍',
  'body-dysmorphic': '躯体变形障碍',
  'hoarding-disorder': '囤积障碍',
  'trichotillomania': '拔毛癖',
  'excoriation': '抓痕障碍',
  // 神经认知障碍
  'neurocognitive': '神经认知障碍',
  'delirium': '谵妄',
  'amnestic': '遗忘障碍',
  // 孤独症谱系与神经发育
  'autism': '孤独症谱系障碍',
  'asperger': '阿斯伯格综合征',
  'rett-syndrome': 'Rett综合征',
  // 儿童期障碍
  'childhood-disorder': '儿童期障碍',
  'conduct-disorder': '品行障碍',
  'oppositional-defiant': '对立违抗障碍',
  'specific-learning': '特定学习障碍',
  'motor-disorder': '运动障碍',
  'tic-disorder': '抽动障碍',
  'tourette': '抽动秽语综合征',
  // 儿童焦虑与依恋
  'separation-anxiety': '分离焦虑障碍',
  'selective-mutism': '选择性缄默症',
  'reactive-attachment': '反应性依恋障碍',
  'disinhibited-social': '脱抑制性社会参与障碍',
};

/**
 * 获取诊断展示名
 * 优先用映射字典中的中文名，兜底用传入的 fallback，最后用原始 key
 */
export function getDiagnosisDisplayName(diseaseKey: string, fallback?: string): string {
  return ICD_DIAGNOSIS_MAP[diseaseKey] || fallback || diseaseKey;
}
