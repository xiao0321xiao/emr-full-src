import type { ScaleConfig } from '@client/src/data/scales';
import { SCALE_TEMPLATE_MAP } from './scale-template-map.generated';
import { isTypeScale } from './scale-type-report';

/**
 * 每个量表自己的报告模板。
 *
 * 报告单上的栏目名不能全站通用一套：人格/类型量表讲「人格类型、倾向、占比」，
 * 睡眠量表讲「睡眠质量」，压力量表讲「压力水平」，症状量表才讲「严重程度」。
 * 这里按量表分类给出模板文字，并对少数专用量表（EPQ/SCL-90 等）单独覆盖，
 * 页面报告、打印报告单、Word/PDF 导出统一从这里取词，避免各写一套。
 */
export interface ScaleReportTemplate {
  /** 结果区标题 */
  resultTitle: string;
  /** 结果表第一列 */
  itemLabel: string;
  /** 总分列标题 */
  totalLabel: string;
  /** 标准分列标题 */
  standardLabel: string;
  /** 等级列标题：严重程度 / 风险等级 / 人格类型 / 睡眠质量 … */
  levelLabel: string;
  /** 维度区标题 */
  factorSectionTitle: string;
  /** 维度表：维度名列表头 */
  factorNameLabel: string;
  /** 维度表：得分列表头 */
  factorScoreLabel: string;
  /** 维度表：均分列表头 */
  factorAvgLabel: string;
  /** 维度表：评价列表头 */
  factorLevelLabel: string;
  /** 诊断/说明区标题 */
  diagnosisTitle: string;
  /** 建议区标题 */
  suggestionTitle: string;
  /** 是否为「人格/类型」类报告（不出严重程度） */
  isType: boolean;
}

const TYPE_LABELS: Record<string, { level: string; factor: string }> = {
  mbti: { level: '人格类型', factor: '人格维度倾向' },
  bigfive: { level: '人格特质组合', factor: '人格维度剖析' },
  bfi: { level: '人格特质组合', factor: '人格维度剖析' },
  disc: { level: '行为风格类型', factor: '风格维度剖析' },
  enneagram: { level: '九型人格类型', factor: '人格维度剖析' },
  pf16: { level: '16PF 人格剖面', factor: '人格维度剖析' },
  temperament: { level: '气质类型', factor: '气质维度剖析' },
  typea: { level: '行为类型', factor: '行为维度剖析' },
  attachment: { level: '依恋类型', factor: '依恋维度剖析' },
  holland: { level: '职业兴趣代码', factor: '兴趣维度剖析' },
  parentingstyle: { level: '教养方式类型', factor: '教养维度剖析' },
  npi: { level: '人格类型', factor: '人格维度剖析' },
  rorschach: { level: '人格特征', factor: '人格维度剖析' },
  cpi: { level: '人格类型', factor: '人格维度剖析' },
};

const CATEGORY_LABELS: Record<string, { level?: string; factor?: string; result?: string }> = {
  sleep: { level: '睡眠质量', factor: '睡眠维度分析', result: '睡眠评估结果' },
  stress: { level: '压力水平', factor: '压力来源维度', result: '压力评估结果' },
  social: { level: '社会支持水平', factor: '支持维度分析' },
  interpersonal: { level: '人际关系状况', factor: '关系维度分析' },
  career: { level: '职业适应状况', factor: '职业维度分析' },
  marriage: { level: '婚姻关系状况', factor: '关系维度分析' },
  parenting: { level: '亲子关系状况', factor: '亲子维度分析' },
  cognitive: { level: '认知功能水平', factor: '认知维度分析', result: '认知评估结果' },
  sexual: { level: '性心理/性功能状况', factor: '性心理维度分析' },
  addiction: { level: '成瘾风险等级', factor: '成瘾维度分析' },
  eating: { level: '进食行为状况', factor: '进食维度分析' },
  anxiety: { level: '焦虑程度', factor: '焦虑维度分析' },
  ocd: { level: '强迫症状程度', factor: '强迫维度分析' },
  psychotic: { level: '精神病性症状程度', factor: '症状维度分析' },
  bipolar: { level: '情绪波动程度', factor: '症状维度分析' },
  suicide: { level: '风险等级', factor: '风险维度分析' },
  impulse: { level: '冲动控制状况', factor: '冲动维度分析' },
  children: { level: '评估结论', factor: '维度分析' },
  mood: { level: '情绪症状程度', factor: '症状维度分析' },
  symptom: { level: '症状严重程度', factor: '症状维度分析' },
};

const SCALE_OVERRIDES: Record<string, Partial<ScaleReportTemplate>> = {
  scl90: {
    resultTitle: '测验结果汇总',
    factorSectionTitle: '九项因子分析',
    factorLevelLabel: '因子评价',
  },
  epq: {
    resultTitle: '人格维度结果',
    factorSectionTitle: '人格维度分析（T 分）',
    factorScoreLabel: '原始分',
    factorAvgLabel: '标准分(T)',
    factorLevelLabel: '维度倾向',
    diagnosisTitle: '结果说明',
  },
  mdq: {
    levelLabel: '筛查结果',
    factorLevelLabel: '筛查结果',
    factorSectionTitle: '条目与维度分析',
  },
  pcl5: { levelLabel: 'PTSD 症状程度' },
  isi: { levelLabel: '失眠严重程度', factorSectionTitle: '睡眠维度分析' },
  psqi: { levelLabel: '睡眠质量等级', factorSectionTitle: '睡眠成分分析' },
  aaq2: { levelLabel: '心理灵活性水平' },
  csbs: { levelLabel: '性功能状况' },
};

/** 按量表名关键词给出该量表自己的用词（先命中先用） */
const TERM_RULES: Array<{ re: RegExp; level: string; factor?: string; result?: string }> = [
  { re: /抑郁|SDS|PHQ-9|BDI/i, level: '抑郁程度', result: '抑郁评估结果' },
  { re: /焦虑|SAS|HAMA|GAD/i, level: '焦虑程度', result: '焦虑评估结果' },
  { re: /睡眠|失眠|PSQI|ISI/i, level: '睡眠质量', factor: '睡眠成分分析', result: '睡眠评估结果' },
  { re: /压力|应激|PSS/i, level: '压力水平', factor: '压力来源维度', result: '压力评估结果' },
  { re: /自尊/i, level: '自尊水平' },
  { re: /社会支持|SSRS/i, level: '社会支持水平' },
  { re: /生活质量/i, level: '生活质量水平' },
  { re: /疲劳|疲乏/i, level: '疲劳程度' },
  { re: /孤独/i, level: '孤独感程度' },
  { re: /成瘾|依赖|IAD/i, level: '成瘾风险等级' },
  { re: /进食|饮食|EDE/i, level: '进食行为状况' },
  { re: /人格|个性|EPQ|MMPI|16PF/i, level: '人格特征', factor: '人格维度分析' },
  { re: /智力|认知|记忆|注意|MMSE|MoCA/i, level: '认知功能水平', factor: '认知维度分析', result: '认知评估结果' },
  { re: /职业|工作|倦怠|MBI/i, level: '职业适应状况', factor: '职业维度分析' },
  { re: /婚姻|夫妻|家庭|RAS/i, level: '家庭关系状况', factor: '关系维度分析' },
  { re: /亲子|教养|父母/i, level: '亲子关系状况', factor: '亲子维度分析' },
  { re: /强迫|Y-BOCS|OCI/i, level: '强迫症状程度', factor: '强迫维度分析' },
  { re: /恐惧|恐怖/i, level: '恐惧程度' },
  { re: /创伤|PTSD|PCL/i, level: '创伤后应激程度' },
  { re: /自杀|自伤/i, level: '风险等级', factor: '风险维度分析' },
  { re: /攻击|冲动|BPAQ/i, level: '冲动攻击水平' },
  { re: /手机|网络/i, level: '使用依赖程度' },
  { re: /幸福/i, level: '幸福感水平' },
  { re: /情绪|心境|MDQ/i, level: '情绪状态' },
  { re: /精神|阳性|阴性|PANSS|SCL-90/i, level: '症状严重程度', factor: '症状维度分析' },
];

/** 把量表名压成短名，用于报告标题：「抑郁自评量表（SDS）」→「抑郁」 */
function shortScaleName(name?: string): string {
  const raw = String(name || '').replace(/[（(][^）)]*[）)]/g, '').trim();
  const stripped = raw
    .replace(/(自评|他评|简版|精简版|完整版|量表|问卷|测验|测试|检查表|评定表|评估表|调查表|自评量表|他评量表)/g, '')
    .trim();
  return stripped || raw || '本量表';
}

export function getScaleReportTemplate(
  scale:
    | (Pick<ScaleConfig, 'key' | 'category'> & { reportKind?: string; name?: string; specialReport?: string })
    | null
    | undefined,
): ScaleReportTemplate {
  const base: ScaleReportTemplate = {
    resultTitle: '测验结果',
    itemLabel: '项目',
    totalLabel: '总粗分',
    standardLabel: '标准分',
    levelLabel: '严重程度',
    factorSectionTitle: '维度分析',
    factorNameLabel: '因子名称',
    factorScoreLabel: '原始分',
    factorAvgLabel: '均分',
    factorLevelLabel: '维度评价',
    diagnosisTitle: '临床诊断提示',
    suggestionTitle: '专业建议',
    isType: false,
  };

  if (!scale) return base;

  if (isTypeScale(scale)) {
    const typeLabels = TYPE_LABELS[scale.key];
    return {
      ...base,
      resultTitle: '类型结果',
      itemLabel: '测评项目',
      totalLabel: '类型',
      standardLabel: '类型名称',
      levelLabel: '维度倾向',
      factorSectionTitle: typeLabels?.factor || '人格维度剖析',
      factorNameLabel: '维度',
      factorScoreLabel: '选择次数',
      factorAvgLabel: '占比',
      factorLevelLabel: '倾向',
      diagnosisTitle: '结果说明',
      suggestionTitle: '成长建议',
      isType: true,
    };
  }

  const cat = CATEGORY_LABELS[scale.category || ''] ?? {};
  const short = shortScaleName(scale.name);
  const term = TERM_RULES.find((r) => r.re.test(`${scale.name || ''} ${scale.key || ''}`));
  const own = SCALE_TEMPLATE_MAP[scale.key];
  let tpl: ScaleReportTemplate = {
    ...base,
    resultTitle: own?.resultTitle || term?.result || cat.result || `${short}测评结果`,
    levelLabel: own?.levelLabel || term?.level || cat.level || `${short}评定结果`,
    factorSectionTitle: own?.factorSectionTitle || term?.factor || cat.factor || `${short}维度分析`,
    factorNameLabel: '维度/因子',
    factorLevelLabel: '结果评价',
  };

  if (scale.key === 'scl90') tpl = { ...tpl, ...SCALE_OVERRIDES.scl90 };
  if (scale.specialReport === 'epq') tpl = { ...tpl, ...SCALE_OVERRIDES.epq };
  const override = SCALE_OVERRIDES[scale.key];
  if (override) tpl = { ...tpl, ...override };

  return tpl;
}
