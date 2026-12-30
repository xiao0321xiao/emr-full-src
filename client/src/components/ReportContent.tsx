import React, { useEffect, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { CallbackDataParams } from 'echarts/types/dist/shared';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { getScaleAssessor, type ScaleConfig, type ScaleAssessor, type ScaleFactor, type ScoreLevel } from '@client/src/data/scales';
import { calculateScore, findLevel, isAnswerSetComplete } from '@client/src/utils/scoring';
import { isTypeScale, buildTypeResult } from '@client/src/utils/scale-type-report';
import { getScaleReportTemplate } from '@client/src/utils/scale-report-template';
import { buildSingleDimensionRow } from '@client/src/utils/single-dimension-report';
import { buildScoreGaugeModel } from '@client/src/utils/score-gauge';
import { getScaleClinicalNote } from '@client/src/data/scale-notes';
import { generateReportNo } from '@client/src/utils/reportExport';
/* 院徽必须走打包资源：应用部署在子路径 /app/app_17g2wq2fxk3/ 下，
   写成 '/emblem.png' 会解析到域名根而 404，报告页院徽直接是裂图。 */
const hospitalEmblem = EMBLEM_SRC;
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { formatAge } from '@client/src/utils/format-age';
import { Image } from '@client/src/components/ui/image';
import { EMBLEM_SRC } from '@client/src/utils/hospital-assets';
import DoctorSignature from './DoctorSignature';

export interface ReportContentProps {
  scaleKey: string;
  scale: ScaleConfig;
  record: GetAssessmentResponse;
  showReliability?: boolean;
  /** 是否允许编辑签名（可撤销、可更换医生） */
  editable?: boolean;
  /** 当前签名医生姓名；为空时显示“未签”（旧版单签名兼容，双签未传时左右栏共用） */
  signDoctorName?: string;
  /** 签名医生变更回调（含撤销，旧版单签名兼容） */
  onSignChange?: (doctorName: string | null) => void;
  /** 左栏测试人签名姓名（双签独立） */
  testerName?: string;
  /** 右栏复核人签名姓名（双签独立） */
  reviewerName?: string;
  /** 测试人变更回调（含撤销） */
  onTesterChange?: (name: string | null) => void;
  /** 复核人变更回调（含撤销） */
  onReviewerChange?: (name: string | null) => void;
  /** 签名日期，editable 有签名时显示 */
  signDate?: string;
  /** 隐藏报告头部（标题+患者信息），用于综合报告多量表拼接 */
  hideHeader?: boolean;
  /** 隐藏页脚签名区，用于综合报告中间量表 */
  hideFooter?: boolean;
  /** 自定义容器 id（替代默认 report-content，避免多实例冲突） */
  containerId?: string;
}

const getLevelColor = (level: string): string => {
  const l = level;
  if (
    l.includes('阴性') || l.includes('无') || l.includes('正常') || l.includes('良好')
    || l.includes('中间型') || l.includes('稳定') || l.includes('偏低') || l.includes('偏低')
  ) {
    return '#28a745';
  }
  if (
    l.includes('轻度') || l.includes('中等') || l.includes('中度') || l.includes('可能')
    || l.includes('偏高') || l.includes('不稳定') || l.includes('外向') || l.includes('内向')
  ) {
    return '#f0a020';
  }
  if (l.includes('重度') || l.includes('严重') || l.includes('阳性') || l.includes('高') || l.includes('极重')) {
    return '#dc3545';
  }
  return '#333';
};

const getReliabilityText = (level: string): string => {
  switch (level) {
    case 'high':
      return '可靠';
    case 'medium':
      return '基本可靠';
    case 'low':
      return '不可靠';
    default:
      return '未知';
  }
};

const getReliabilityColor = (level: string): string => {
  switch (level) {
    case 'high':
      return '#28a745';
    case 'medium':
      return '#f0a020';
    case 'low':
      return '#dc3545';
    default:
      return '#666';
  }
};

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');
  const second = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

const formatChineseDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
};

const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}小时${m}分${s}秒`;
  }
  if (m > 0) {
    return `${m}分${s}秒`;
  }
  return `${s}秒`;
};

const PRIMARY_COLOR = '#000';
const BORDER_COLOR = '#000';
const TABLE_HEAD_BG = '#f5f5f5';
const DIAGNOSIS_BG = '#e6f0fa';

const computeStandardScore = (raw: number, toStandard?: string): number | null => {
  if (!toStandard) return null;
  try {
    const fn = new Function(`return ${toStandard}`)();
    if (typeof fn === 'function') {
      const result = fn(raw);
      return typeof result === 'number' && !Number.isNaN(result) ? result : null;
    }
  } catch {
    // ignore
  }
  return null;
};

const extractNormSd = (factor: ScaleFactor): string => {
  // 优先用 normText 中的 ± 后面部分（如 "1.37±0.48" → "0.48"）
  if (factor.normText && factor.normText.includes('±')) {
    const parts = factor.normText.split('±');
    if (parts.length === 2 && parts[1]) {
      return parts[1];
    }
  }
  return '-';
};

const getFactorSeverity = (
  name: string,
  score: number,
  factors: Record<string, ScaleFactor> | undefined,
  factorCutOff: number | undefined,
  optionCount: number | 'yesno' | 'item' | undefined,
): { level: string; color: string } => {
  const factor = factors?.[name];

  // 正向因子（社会支持、共情能力等）：分数越高越好，按高低水平描述，避免出现“重度”这类症状词
  if (factor?.positive) {
    const positiveMax = factor.maxScore && factor.maxScore > 0
      ? factor.maxScore
      : (factor.count ?? 1);
    const ratio = positiveMax > 0 ? score / positiveMax : 0;
    if (ratio < 0.45) return { level: '偏低', color: '#dc3545' };
    if (ratio < 0.7) return { level: '中等', color: '#f0a020' };
    return { level: '良好', color: '#28a745' };
  }

  const count = factor?.count ?? 1;
  const options = typeof optionCount === 'number' ? optionCount : 0;
  const maxScore = factor?.maxScore && factor.maxScore > 0
    ? factor.maxScore
    : count * Math.max(options - 1, 1);

  if (factorCutOff !== undefined && factorCutOff > 0) {
    if (score < factorCutOff) return { level: '正常', color: '#28a745' };
    if (score < factorCutOff * 1.5) return { level: '轻度', color: '#f0a020' };
    if (score < factorCutOff * 2) return { level: '中度', color: '#dd6b20' };
    return { level: '重度', color: '#dc3545' };
  }

  /* 无临床划界分（factorCutOff）的量表：维度列只给“相对位置”，
     不能用「正常/轻度/中度/重度」这套症状严重度模板——
     否则青春期发育（PDS）、职业适应（CAAS）等非症状量表的维度会被标成“重度”。
     有 factorCutOff 的临床量表（SCL-90、MMPI 等）仍走上方的分级口径。 */
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio <= 0.2) return { level: '很低', color: '#2f855a' };
  if (ratio <= 0.45) return { level: '偏低', color: '#38a169' };
  if (ratio <= 0.7) return { level: '中等', color: '#f0a020' };
  if (ratio <= 0.9) return { level: '偏高', color: '#dd6b20' };
  return { level: '很高', color: '#dc3545' };
};

const getOverallMaxScore = (scale: ScaleConfig): number => {
  if (scale.scoreRule.maxScore !== undefined) return scale.scoreRule.maxScore;
  const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
  const qCount = scale.questions?.length ?? 0;
  // 1-based 量表（如 SCL-90）选项索引 0-4 对应分值 1-5，
  // 单题满分是 optionCount；非 1-based 量表单题满分是 optionCount-1。
  const perItemMax = scale.oneBased === true
    ? optionCount
    : Math.max(optionCount - 1, 1);
  const derivedMax = qCount * Math.max(perItemMax, 1);
  const levels = scale.scoreRule.levels ?? [];
  if (levels.length > 0) {
    const levelMax = Math.max(...levels.map((l) => l.max ?? 0));
    if (levelMax > 0 && levelMax < derivedMax * 0.5) {
      return levelMax;
    }
  }
  return derivedMax;
};

const getScoreGradientLevels = (scale: ScaleConfig): Array<{ min: number; max: number; label: string; color: string }> => {
  const levels = scale.scoreRule.levels ?? [];
  return levels.map((l) => ({
    min: l.min ?? 0,
    max: l.max ?? 100,
    label: scale.key === 'mdq' && l.level === '筛查临界'
      ? '筛查临界/阳性（需结合症状同时发生与功能影响）'
      : l.level,
    color: l.color || getLevelColor(l.level),
  }));
};

const ReportContent: React.FC<ReportContentProps> = ({
  scale,
  record,
  showReliability,
  editable = false,
  signDoctorName,
  onSignChange,
  testerName: testerNameProp,
  reviewerName: reviewerNameProp,
  onTesterChange,
  onReviewerChange,
  signDate,
  hideHeader = false,
  hideFooter = false,
  containerId,
}) => {
  // ===== 安全兜底：旧记录可能缺字段 =====
  const safeDurationMs: number =
    typeof record.durationMs === 'number' && record.durationMs >= 0
      ? record.durationMs
      : 0;
  const safeId: string = record.id || 'unknown';
  const safeCreatedAt: string = record.createdAt || new Date().toISOString();
  /* 签名默认值：可编辑状态下未指定签名人时，评定者（测试人）与心理咨询师（复核人）默认都落到乐可医师 */
  const DEFAULT_SIGN_DOCTOR = '乐可';
  const testerSignName = ((testerNameProp ?? signDoctorName ?? '').trim()) || (editable ? DEFAULT_SIGN_DOCTOR : '');
  const reviewerSignName = ((reviewerNameProp ?? signDoctorName ?? '').trim()) || (editable ? DEFAULT_SIGN_DOCTOR : '');
  const assessor: ScaleAssessor = scale.assessor ?? getScaleAssessor(scale.name);
  const footerLabels = useMemo(() => {
    switch (assessor) {
      case 'doctor':
        return { left: '测试人（医师）', right: '复核人（医师）', leftPicker: '选择医师', rightPicker: '选择医师' };
      case 'nurse':
        return { left: '测试人（护士）', right: '复核人（护士）', leftPicker: '选择护士', rightPicker: '选择护士' };
      case 'informant':
        return { left: '评定者（知情者）', right: '评定者（知情者）', leftPicker: '选择知情者', rightPicker: '选择知情者' };
      default:
        return { left: '心理咨询师', right: '评定者', leftPicker: '选择心理咨询师', rightPicker: '选择评定者' };
    }
  }, [assessor]);
  const chartInstancesRef = useRef<any[]>([]);

  const registerChartInstance = useMemo(
    () => (instance: any) => {
      if (instance && !chartInstancesRef.current.includes(instance)) {
        chartInstancesRef.current.push(instance);
      }
    },
    [],
  );

  useEffect(() => {
    const resizeAll = () => {
      chartInstancesRef.current.forEach((instance) => {
        try {
          const dom = instance?.getDom?.();
          const width = dom?.clientWidth || dom?.offsetWidth || undefined;
          const height = dom?.clientHeight || dom?.offsetHeight || undefined;
          instance?.resize?.({ width, height });
        } catch {
          // 忽略单图尺寸恢复失败
        }
      });
    };
    const timers = [80, 220, 480].map((delay) => window.setTimeout(resizeAll, delay));
    const handleResize = resizeAll;
    window.addEventListener('resize', handleResize);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const reportNo: string = React.useMemo(
    () => generateReportNo(safeId, safeCreatedAt),
    [safeId, safeCreatedAt],
  );

  // 基于答案重算整份结果，一律以最新算法为准
  // （数据库中总分/因子分/等级/诊断可能为空、键名不匹配或为旧版本结果）
  const safeAnswers: number[] = Array.isArray(record.answers) ? record.answers : [];
  const answersIncomplete = !scale.legacyRecord && !isAnswerSetComplete(scale, safeAnswers);
  const safeFactorScores: Record<string, number> =
    record.factorScores &&
    typeof record.factorScores === 'object' &&
    !Array.isArray(record.factorScores)
      ? (record.factorScores as Record<string, number>)
      : {};

  const recalculatedResult = useMemo(() => {
    if (scale.legacyRecord || answersIncomplete || safeAnswers.length === 0) return null;
    try {
      return calculateScore(scale, safeAnswers, record.gender);
    } catch {
      return null;
    }
  }, [scale, answersIncomplete, safeAnswers, record.gender]);

  const savedTotalScore: number | null =
    typeof record.totalScore === 'number' && !Number.isNaN(record.totalScore) ? record.totalScore : null;
  const savedRawScore: number | null =
    typeof record.rawScore === 'number' && !Number.isNaN(record.rawScore) ? record.rawScore : null;

  // 总分（有标准分转换时为标准分）：优先重算，回退库内旧值
  const safeTotalScore: number =
    recalculatedResult
      ? recalculatedResult.totalScore
      : savedTotalScore ?? 0;

  // 真实总粗分（未做标准分转换）：重算优先，旧记录兜底用库内 rawScore，再退化为总分
  const safeRawScore: number =
    recalculatedResult
      ? recalculatedResult.rawScore
      : savedRawScore ?? safeTotalScore;

  const missingSavedScore = answersIncomplete && savedTotalScore === null;
  const displayRawScore: number | string = missingSavedScore ? '-' : safeRawScore;

  const safeResultLevel: string =
    recalculatedResult?.resultLevel || record.resultLevel || '未评定';
  const safeResultDiagnosis: string =
    recalculatedResult?.resultDiagnosis || record.resultDiagnosis || '暂无诊断信息';
  const safeResultSuggestion: string =
    recalculatedResult?.resultSuggestion || record.resultSuggestion || '暂无建议';
  const levelColor = getLevelColor(safeResultLevel);
  /* 类型型量表（MBTI/大五/DISC/九型等）只出人格类型与维度偏好，不出现“总分属于某严重程度水平” */
  const isTypeReport = isTypeScale(scale);

  const recalculatedFactors = recalculatedResult?.factorScores ?? safeFactorScores;

  const factorScores = recalculatedFactors;

  /* 每个量表自己的报告模板（人格/类型量表不出严重程度，睡眠/压力等各用自己的口径） */
  const reportTpl = getScaleReportTemplate(scale);
  const typeReportData = isTypeReport ? buildTypeResult(scale, factorScores) : null;
  const typeLevelMatch = /^([A-Z]{2,5})\s*[（(](.+?)[)）]/.exec(safeResultLevel || '');
  const typeCode = typeLevelMatch ? typeLevelMatch[1] : (typeReportData ? safeResultLevel : '');
  const typeName = typeLevelMatch ? typeLevelMatch[2] : '';
  const typePreferenceText = (typeReportData?.dimensions ?? [])
    .map((d) => d.preference)
    .filter(Boolean)
    .join('；');

  // 标准分：有 toStandard 时 totalScore 本身就是标准分；无标准化转换时，报告列按总分回显，避免纸面出现空“-”。
  const standardScore: number = scale.scoreRule.toStandard ? safeTotalScore : safeRawScore;
  const displayStandardScore: number | string = missingSavedScore ? '-' : standardScore;

  // 维度列表（按 scale.factors 顺序），仅保留有 index 且能实际计分的因子
  const factorEntries = scale.factors
    ? Object.entries(scale.factors).filter(([, f]: [string, ScaleFactor]) =>
        Array.isArray(f.index) && f.index.length > 0,
      )
    : [];

  // 已有因子分数据（后端/前端已算出）——不论配置里有没有 index
  const computedFactorNames = Object.keys(factorScores || {}).filter(
    (k: string) =>
      (factorScores[k] ?? 0) !== 0 || scale.factors?.[k]?.norm !== undefined,
  );

  // 展示用的因子列表：优先用 factorEntries 的顺序，补充 factorScores 里已有的
  const displayFactorEntries: Array<[string, ScaleFactor | null]> = [];
  const seen = new Set<string>();
  for (const [name, f] of factorEntries) {
    displayFactorEntries.push([name, f]);
    seen.add(name);
  }
  for (const name of computedFactorNames) {
    if (!seen.has(name)) {
      displayFactorEntries.push([name, scale.factors?.[name] ?? null]);
      seen.add(name);
    }
  }

  // 是否展示维度分析表+图：至少有 2 个有分的维度
  const hasValidFactors = displayFactorEntries.length >= 2;

  /* 单维度量表：只有 1 个（或 0 个）维度时，报告里补一行「量表总分」维度行，
     保证任何量表的报告都有维度明细，且分数/分档全部取该量表自身口径。 */
  const singleDimensionRow = hasValidFactors
    ? null
    : buildSingleDimensionRow(
        scale,
        displayFactorEntries.length === 1
          ? { ...factorScores }
          : { __total__: safeRawScore },
      );

  /* 人格剖析图：类型型量表用雷达图呈现各维度的偏好强度（百分比），替代症状严重度的柱状图 */
  const typeRadarOption = useMemo<EChartsOption | null>(() => {
    if (!isTypeReport) return null;
    const dims = displayFactorEntries
      .map(([name]) => {
        const f = scale.factors?.[name];
        const cnt =
          f && typeof f.count === 'number' && f.count > 0
            ? f.count
            : Array.isArray(f?.index)
              ? f.index.length
              : 0;
        const raw = factorScores[name] ?? 0;
        const value = cnt > 0 ? Math.round((raw / cnt) * 100) : Math.round(raw);
        return { name: name.replace(/\s+/g, ''), value, raw };
      })
      .filter((d) => d.value > 0 || d.raw > 0);
    if (dims.length < 3) return null;
    return {
      tooltip: { trigger: 'item' },
      radar: {
        indicator: dims.map((d) => ({ name: d.name, max: 100 })),
        radius: '58%',
        center: ['50%', '52%'],
        splitNumber: 4,
        axisName: {
          color: '#334155',
          fontSize: 11,
          lineHeight: 14,
          formatter: (name: string) => String(name || '').replace(/\s+/, '\n'),
        },
        splitArea: { areaStyle: { color: ['#ffffff', '#f7fbff'] } },
        splitLine: { lineStyle: { color: '#dbe4ee' } },
        axisLine: { lineStyle: { color: '#dbe4ee' } },
      },
      series: [
        {
          type: 'radar',
          symbolSize: 5,
          data: [
            {
              value: dims.map((d) => d.value),
              name: '维度偏好强度(%)',
              areaStyle: { color: 'rgba(49,130,206,0.18)' },
              lineStyle: { color: '#3182ce', width: 2 },
              itemStyle: { color: '#3182ce' },
            },
          ],
        },
      ],
    } as EChartsOption;
  }, [isTypeReport, scale.key, factorScores, displayFactorEntries.length]);

  // 维度表「参考常模」列：所有因子都没有常模文本时整列不显示，避免一整列横杠
  const hasFactorNormText = displayFactorEntries.some(
    ([, f]) => Boolean(f?.normText && String(f.normText).trim() && String(f.normText).trim() !== '-'),
  );

  // 门诊报告没有住院信息时，不显示「住院号/出院日期/入院日期」三个空字段
  const hasInpatientInfo = Boolean(
    record.inpatientNo || record.dischargeDate || record.admissionDate,
  );

  // 单因子/小题量量表：是否展示条目得分分布
  /* 单因子/无因子量表：题目数放宽到 32 题（BSS 21、LSAS 24、SAST 25、FIRO-B 25、RAVEN 30、BITE 30 等
     单维度量表此前既无维度表也无条目分布，报告“结果解读”之后没有任何明细），
     仍控制在单页柱状图能清晰容纳的范围内。EPQ 有专用报告，不受此分支影响。 */
  const showItemDistribution =
    scale.questions &&
    scale.questions.length > 0 &&
    scale.questions.length <= 32 &&
    safeAnswers.length > 0 &&
    !hasValidFactors;

  // SCL-90 专用：在前端计算额外汇总指标（0-based 计分，≥2 为阳性）
  const scl90Summary = useMemo(() => {
    if (scale.specialReport !== 'scl90') return null;
    if (safeAnswers.length === 0 || answersIncomplete) return null;
    // SCL-90 选项按 0-4 索引存储，计分口径为 1-5；
    // 汇总指标必须先还原为 1-5，否则总均分/阳性症状均分会比总分低 1 分。
    const answers = scale.oneBased === true
      ? safeAnswers.map((v: number) => v + 1)
      : safeAnswers;
    const total = answers.reduce((s: number, v: number) => s + v, 0);
    const totalAvg = total / 90;
    const positiveItems = answers.filter((s: number) => s >= 2).length;
    const positiveSum = answers
      .filter((s: number) => s >= 2)
      .reduce((s: number, v: number) => s + v, 0);
    const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
    // 阳性三标准：总分≥160、阳性项目≥43、任一因子均分≥2（factorCutOff）
    const factorCut = scale.scoreRule?.factorCutOff ?? 2;
    const factorPositive = Object.values(factorScores || {}).some(
      (v) => typeof v === 'number' && v >= factorCut,
    );
    const isPositive = total >= 160 || positiveItems >= 43 || factorPositive;
    return { totalAvg, positiveItems, positiveSymptomAvg, isPositive };
  }, [safeAnswers, answersIncomplete, scale.specialReport, factorScores, scale.scoreRule?.factorCutOff]);

  // EPQ 专用：计算原始分 + 气质类型 + 各维度水平
  const epqData = useMemo(() => {
    if (scale.specialReport !== 'epq') return null;
    if (!scale.scoring) return null;

    const answers = safeAnswers;
    const scoring = scale.scoring as Record<
      string,
      { positive: number[]; reverse: number[] }
    >;
    const factorKeys = ['P', 'E', 'N', 'L'] as const;
    const rawScores: Record<string, number> = {};

    // 从答案重算原始分（yesno：1=是, 0=否）
    for (const key of factorKeys) {
      const sf = scoring[key];
      if (!sf) continue;
      let score = 0;
      for (const idx of sf.positive) {
        if (answers[idx] === 1) score += 1;
      }
      for (const idx of sf.reverse) {
        if (answers[idx] === 0) score += 1;
      }
      rawScores[key] = score;
    }

    // 答题数据是否完整可用（旧记录存在 answers 全 null 的情况）。
    // 数据缺失时不展示"原始分 0"，避免与标准分/气质类型出现自相矛盾。
    const answersValid =
      Array.isArray(answers) &&
      answers.length >= (scale.total ?? 0) &&
      answers.every((a) => typeof a === 'number' && a >= 0);

    // 标准分 T 分：从 factorScores 读取（键名可能是 P/E/N/L 或中文）
    const tScores: Record<string, number> = {};
    for (const key of factorKeys) {
      if (typeof factorScores[key] === 'number') {
        tScores[key] = factorScores[key];
      } else {
        // 尝试中文键名匹配
        const cnKey = Object.keys(factorScores).find((k: string) =>
          k.startsWith(key) || k.includes(key),
        );
        if (cnKey && typeof factorScores[cnKey] === 'number') {
          tScores[key] = factorScores[cnKey];
        }
      }
    }

    const hasData = factorKeys.every((k) => tScores[k] !== undefined);
    if (!hasData) {
      return {
        rawScores,
        answersValid,
        tScores: {} as Record<string, number>,
        temperament: '',
        hasData: false,
      };
    }

    const eT = tScores.E;
    const nT = tScores.N;

    // 气质类型判断
    let temperament = '';
    if (eT > 50 && nT > 50) temperament = '胆汁质（外向、不稳定）';
    else if (eT > 50 && nT <= 50) temperament = '多血质（外向、稳定）';
    else if (eT <= 50 && nT > 50) temperament = '抑郁质（内向、不稳定）';
    else temperament = '粘液质（内向、稳定）';

    // 各维度水平判断（T >= 61.5 偏高，T <= 38.5 偏低，中间型）
    const getLevel = (t: number, dim: string): string => {
      if (t >= 61.5) {
        if (dim === 'P') return '偏高';
        if (dim === 'E') return '偏外向';
        if (dim === 'N') return '情绪不稳定';
        if (dim === 'L') return '掩饰性高';
      }
      if (t <= 38.5) {
        if (dim === 'P') return '偏低';
        if (dim === 'E') return '偏内向';
        if (dim === 'N') return '情绪稳定';
        if (dim === 'L') return '掩饰性低';
      }
      return '中间型';
    };

    const levels: Record<string, string> = {};
    for (const key of factorKeys) {
      levels[key] = getLevel(tScores[key], key);
    }

    // 各维度解读文字
    const getInterpretation = (key: string, t: number): string => {
      if (t >= 61.5) {
        if (key === 'P')
          return '精神质（倔强性）高分：您可能较为孤独，不太关心他人，较难适应外部环境，有时不近人情、感觉迟钝。对他人可能抱有一定敌意，好攻击，喜欢奇特的事情，有时不顾危险。建议在人际互动中多体察他人感受，学习温和的表达方式。';
        if (key === 'E')
          return '外向性高分：您爱社交、广交朋友，渴望兴奋与冒险，情绪易冲动，行事有时轻佻。乐观好谈笑，情绪容易失控，做事有时欠踏实。外向性格有利于拓展人际与机会，建议同时培养专注力与踏实性。';
        if (key === 'N')
          return '神经质（情绪性）高分：您容易焦虑、紧张、易怒，可能伴有抑郁和睡眠困扰。情绪反应强烈，有时会出现不理智的行为，常忧心忡忡。建议学习情绪调节技巧，如深呼吸、正念冥想，必要时寻求专业心理支持。';
        if (key === 'L')
          return '掩饰性高分：您在作答中表现出较高的掩饰倾向，可能在迎合社会期望。测验结果的可信度需要谨慎解释，其他维度分数仅供参考。';
      }
      if (t <= 38.5) {
        if (key === 'P')
          return '精神质（倔强性）低分：您能与人友好相处，较好地适应环境，态度温和、不粗暴，善解人意。这是良好的人际适应特质，有助于建立稳定的社会支持系统。';
        if (key === 'E')
          return '外向性低分：您偏内向，喜欢安静、离群、内省，读书多而不喜欢与人广泛接触。为人较保守，与人保持一定距离，生活有规律、严谨、踏实可靠，攻击性弱。内向是正常的人格类型，建议保持自己的节奏，不必勉强合群。';
        if (key === 'N')
          return '神经质（情绪性）低分：您的情绪反应缓慢且轻微，很容易恢复平静。通常稳重、性情温和，善于自我控制。情绪稳定是重要的心理资本，有助于应对生活中的各种压力与挑战。';
        if (key === 'L')
          return '掩饰性低分：您回答真实坦率，掩饰性低。本次测验结果可信度较高，各维度分数能够较好地反映您的真实人格特征。';
      }
      // 中间型
      if (key === 'P')
        return '精神质（倔强性）中间型：您在倔强性维度上处于中等水平，既能保持一定的独立性，也能较好地与人相处，具有一定的弹性和适应性。';
      if (key === 'E')
        return '外向性中间型：您的内外向倾向处于中间水平，既能享受社交活动，也需要独处的时间，适应能力较强，在不同场合都能较好地调节自己。';
      if (key === 'N')
        return '神经质（情绪性）中间型：您的情绪稳定性处于中等水平，大多数时候情绪比较平稳，遇到压力时会有一定波动，但通常能够自我调节恢复。';
      return '掩饰性中等：您的作答有一定程度的社会赞许倾向，但整体较为真实，测验结果具有较好的参考价值。';
    };

    const interpretations: Record<string, string> = {};
    for (const key of factorKeys) {
      interpretations[key] = getInterpretation(key, tScores[key]);
    }

    return { rawScores, answersValid, tScores, temperament, levels, interpretations, hasData: true };
  }, [scale, safeAnswers, factorScores]);

  // 性取向（Kinsey）专用：计算两维度得分 + 金赛0-6连续谱位置
  const kinseyData = useMemo(() => {
    if (scale.specialReport !== 'kinsey') return null;
    if (safeAnswers.length === 0) return null;

    const heteroIdx = scale.factors?.['异性恋倾向']?.index ?? [];
    const homoIdx = scale.factors?.['同性恋倾向']?.index ?? [];

    const heteroScore = heteroIdx.reduce((s: number, i: number) => s + (safeAnswers[i] ?? 0), 0);
    const homoScore = homoIdx.reduce((s: number, i: number) => s + (safeAnswers[i] ?? 0), 0);
    const heteroMax = heteroIdx.length * 4 || 1;
    const homoMax = homoIdx.length * 4 || 1;

    const heteroRatio = heteroScore / heteroMax;
    const homoRatio = homoScore / homoMax;

    let kinseyScore = 3;
    const diff = homoRatio - heteroRatio;
    if (diff <= -0.75) kinseyScore = 0;
    else if (diff <= -0.45) kinseyScore = 1;
    else if (diff <= -0.15) kinseyScore = 2;
    else if (diff < 0.15) kinseyScore = 3;
    else if (diff < 0.45) kinseyScore = 4;
    else if (diff < 0.75) kinseyScore = 5;
    else kinseyScore = 6;

    const kinseyLabels = ['0 完全异性恋', '1', '2', '3 双性恋', '4', '5', '6 完全同性恋'];

    const levelInfo = scale.scoreRule.levels?.[kinseyScore] ?? {
      level: kinseyLabels[kinseyScore],
      color: '#333',
      diagnosis: '',
      suggestion: '',
    };

    const spectrumOption: EChartsOption = {
      grid: { left: 40, right: 40, top: 40, bottom: 60 },
      xAxis: {
        type: 'category',
        data: kinseyLabels,
        axisLine: { lineStyle: { color: '#ccc' } },
        axisLabel: { fontSize: 11, color: '#666', interval: 0 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        max: 100,
        show: false,
      },
      series: [
        {
          type: 'bar',
          barWidth: '60%',
          data: [
            { value: kinseyScore === 0 ? 100 : 30, itemStyle: { color: '#2b4b80' } },
            { value: kinseyScore === 1 ? 100 : 30, itemStyle: { color: '#3a6ea5' } },
            { value: kinseyScore === 2 ? 100 : 30, itemStyle: { color: '#5a8fc5' } },
            { value: kinseyScore === 3 ? 100 : 30, itemStyle: { color: '#e6a23c' } },
            { value: kinseyScore === 4 ? 100 : 30, itemStyle: { color: '#c45c5c' } },
            { value: kinseyScore === 5 ? 100 : 30, itemStyle: { color: '#a03030' } },
            { value: kinseyScore === 6 ? 100 : 30, itemStyle: { color: '#8b0000' } },
          ],
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          label: {
            show: true,
            position: 'top',
            formatter: (p: CallbackDataParams) => {
              const idx = p.dataIndex as number;
              return idx === kinseyScore ? '你的位置' : '';
            },
            fontSize: 11,
            fontWeight: 'bold',
            color: '#333',
          },
        },
      ],
    };

    const dualBarOption: EChartsOption = {
      grid: { left: 100, right: 40, top: 20, bottom: 30 },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%', fontSize: 11, color: '#666' },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: ['同性恋倾向', '异性恋倾向'],
        axisLabel: { fontSize: 12, color: '#333' },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          barWidth: 24,
          data: [
            { value: Math.round(homoRatio * 100), itemStyle: { color: '#c45c5c', borderRadius: [0, 4, 4, 0] } },
            { value: Math.round(heteroRatio * 100), itemStyle: { color: '#2b4b80', borderRadius: [0, 4, 4, 0] } },
          ],
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            fontSize: 12,
            fontWeight: 'bold',
            color: '#333',
          },
        },
      ],
    };

    return {
      heteroScore,
      homoScore,
      heteroRatio,
      homoRatio,
      kinseyScore,
      kinseyLabel: kinseyLabels[kinseyScore],
      levelInfo,
      spectrumOption,
      dualBarOption,
    };
  }, [scale, safeAnswers, factorScores]);

  // VIA性格优势专用：24项得分 + 6大美德分组 + TOP5标志性优势
  const viaData = useMemo(() => {
    if (scale.specialReport !== 'via') return null;
    if (safeAnswers.length === 0) return null;

    const factorEntries = Object.entries(scale.factors ?? {});
    const allScores: { name: string; score: number; maxScore: number; ratio: number; desc: string }[] = [];

    for (const [name, factor] of factorEntries) {
      const idxArr = factor?.index ?? [];
      const score = idxArr.reduce((s: number, i: number) => s + (safeAnswers[i] ?? 0), 0);
      const maxScore = idxArr.length * 4 || 20;
      allScores.push({
        name,
        score,
        maxScore,
        ratio: score / maxScore,
        desc: factor?.desc ?? '',
      });
    }

    const sorted = [...allScores].sort((a, b) => b.score - a.score);
    const top5 = sorted.slice(0, 5);

    const virtueGroups: { virtue: string; color: string; items: typeof allScores }[] = [
      { virtue: '智慧与知识', color: '#2b6cb0', items: allScores.slice(0, 5) },
      { virtue: '勇气', color: '#e07b39', items: allScores.slice(5, 9) },
      { virtue: '人道', color: '#c53030', items: allScores.slice(9, 12) },
      { virtue: '公正', color: '#38a169', items: allScores.slice(12, 15) },
      { virtue: '节制', color: '#6b46c1', items: allScores.slice(15, 19) },
      { virtue: '超越', color: '#d53f8c', items: allScores.slice(19, 24) },
    ];

    const barLabels = allScores.map(s => s.name);
    const barData = allScores.map(s => ({
      value: Math.round(s.ratio * 100),
      itemStyle: {
        color: virtueGroups.find(g => g.items.some(i => i.name === s.name))?.color ?? '#2b6cb0',
        borderRadius: [0, 4, 4, 0],
      },
    }));

    const barChartOption: EChartsOption = {
      grid: { left: 90, right: 40, top: 20, bottom: 20 },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%', fontSize: 10, color: '#666' },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: barLabels,
        axisLabel: { fontSize: 10, color: '#333' },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          barWidth: 14,
          data: barData,
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            fontSize: 10,
            color: '#333',
          },
        },
      ],
    };

    const top5Option: EChartsOption = {
      grid: { left: 80, right: 40, top: 20, bottom: 20 },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%', fontSize: 11, color: '#666' },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: top5.map(s => s.name),
        inverse: false,
        axisLabel: { fontSize: 12, color: '#333', fontWeight: 'bold' },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          barWidth: 22,
          data: top5.map((s, i) => ({
            value: Math.round(s.ratio * 100),
            itemStyle: {
              color: i === 0 ? '#ffd700' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : '#2b6cb0',
              borderRadius: [0, 6, 6, 0],
            },
          })),
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            fontSize: 12,
            fontWeight: 'bold',
            color: '#333',
          },
        },
      ],
    };

    const virtueSummary = virtueGroups.map(g => {
      const total = g.items.reduce((s: number, i) => s + i.score, 0);
      const max = g.items.reduce((s: number, i) => s + i.maxScore, 0);
      return { name: g.virtue, color: g.color, ratio: max > 0 ? total / max : 0, total, max };
    });

    const radarOption: EChartsOption = {
      tooltip: { trigger: 'item' },
      radar: {
        indicator: virtueSummary.map(v => ({ name: v.name, max: 100 })),
        shape: 'polygon',
        splitNumber: 4,
        axisName: {
          color: '#333',
          fontSize: 12,
          fontWeight: 'bold',
        },
        splitArea: {
          areaStyle: {
            color: ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1'],
          },
        },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        splitLine: { lineStyle: { color: '#cbd5e1' } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: virtueSummary.map(v => Math.round(v.ratio * 100)),
              name: '美德得分率',
              areaStyle: { color: 'rgba(43, 108, 176, 0.25)' },
              lineStyle: { color: '#2b6cb0', width: 2 },
              itemStyle: { color: '#2b6cb0' },
            },
          ],
          label: {
            show: true,
            formatter: '{c}%',
            fontSize: 11,
            color: '#333',
          },
        },
      ],
    };

    return {
      allScores,
      top5,
      virtueGroups,
      virtueSummary,
      barChartOption,
      top5Option,
      radarOption,
      totalScore: allScores.reduce((s, i) => s + i.score, 0),
      maxScore: allScores.reduce((s, i) => s + i.maxScore, 0),
    };
  }, [scale, safeAnswers, factorScores]);

  // 维度得分柱状图配置（仅通用报告）
  const chartOption = useMemo<EChartsOption | null>(() => {
    if (!hasValidFactors) return null;

    const factorCutOff = scale.scoreRule.factorCutOff;
    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
    const hasNorm = displayFactorEntries.some(([, f]) => f?.norm !== undefined);

    // 计算每个因子的严重程度颜色（统一四档：正常绿/轻度黄/中度橙/重度红）
    const getSeverityColor = (name: string, score: number): string => {
      const factor = scale.factors?.[name];
      const count = factor?.count ?? 1;

      if (factorCutOff !== undefined && factorCutOff > 0) {
        if (score < factorCutOff) return '#28a745'; // 正常-绿
        if (score < factorCutOff * 1.5) return '#ffc107'; // 轻度-黄
        if (score < factorCutOff * 2) return '#fd7e14'; // 中度-橙
        return '#dc3545'; // 重度-红
      }

      const maxScore = count * Math.max(optionCount - 1, 1);
      const ratio = maxScore > 0 ? score / maxScore : 0;
      if (ratio <= 0.33) return '#28a745'; // 正常-绿
      if (ratio <= 0.66) return '#ffc107'; // 轻度-黄
      if (ratio <= 0.85) return '#fd7e14'; // 中度-橙
      return '#dc3545'; // 重度-红
    };

    const categories = displayFactorEntries.map(([name]) => name);
    const data = displayFactorEntries.map(([name]) => {
      const score = factorScores[name] ?? 0;
      return score;
    });

    // markLine 数据：有 factorCutOff 时画临床分界参考线
    const markLine =
      factorCutOff && factorCutOff > 0
        ? {
            symbol: 'none',
            lineStyle: {
              type: 'dashed' as const,
              color: '#c53030',
              width: 1.5,
            },
            label: {
              fontSize: 11,
              color: '#c53030',
              formatter: `分界值${factorCutOff}`,
              position: 'end' as const,
            },
            data: [{ xAxis: factorCutOff }],
          }
        : undefined;

    // 计算 x 轴最大值
    // - 均分制（如 SCL-90 因子分）：每个因子满分 = (选项数-1)，取最大值
    // - 原始分制（如 BRMS 各因子总分）：每个因子满分 = count × (选项数-1)
    // - EPQ T 分制：x 轴 0-100
    const optionCountNum = typeof scale.optionType === 'number' ? scale.optionType : 2;
    const singleMax = Math.max(optionCountNum - 1, 1);
    const hasAnyNorm = displayFactorEntries.some(([, f]) => f?.norm !== undefined);
    const factorMaxScores: number[] = displayFactorEntries.map(([, f]) => {
      const count = f?.count ?? 1;
      if (f?.norm !== undefined) {
        // 均分制：满分为单个选项最大值
        return singleMax;
      }
      // 原始分制
      return count * singleMax;
    });
    const maxFactorMax = Math.max(...factorMaxScores, 1);
    const xAxisDataMax = Math.max(maxFactorMax, ...data, 1);

    // 按范围计算合适的刻度间隔
    let xInterval: number;
    if (xAxisDataMax <= 5) {
      xInterval = 1;
    } else if (xAxisDataMax <= 10) {
      xInterval = 2;
    } else if (xAxisDataMax <= 30) {
      xInterval = 5;
    } else if (xAxisDataMax <= 60) {
      xInterval = 10;
    } else {
      xInterval = Math.ceil(xAxisDataMax / 6);
    }
    const xMax = Math.ceil(xAxisDataMax / xInterval) * xInterval;
    const rawInterval = xInterval;

    // 均分量表且范围 <= 5 时，x 轴标签保留一位小数更精确
    const isAverageScale = hasAnyNorm && xMax <= 5;
    const xAxisLabelFormatter = (val: number): string => {
      if (isAverageScale) return val.toFixed(1);
      return String(Math.round(val));
    };

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: { show: false },
      grid: {
        left: '3%',
        right: '8%',
        top: 20,
        bottom: 28,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: xMax,
        interval: rawInterval,
        axisLabel: {
          fontSize: 11,
          formatter: (val: number) => xAxisLabelFormatter(val),
        },
        axisLine: { lineStyle: { color: '#bbb' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: categories,
        axisLabel: { fontSize: 12, color: '#333' },
        axisLine: { lineStyle: { color: '#999' } },
      },
      series: [
        {
          type: 'bar',
          data,
          barWidth: '60%',
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
            color: (params: CallbackDataParams) => {
              const idx = params.dataIndex as number;
              const name = categories[idx];
              const score = data[idx];
              return getSeverityColor(name, score);
            },
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 12,
            fontWeight: 'bold',
            formatter: (params: CallbackDataParams) => {
              const val = params.value as number;
              return Number.isInteger(val) ? String(val) : val.toFixed(2);
            },
          },
          markLine,
        },
      ],
    };
  }, [
    hasValidFactors,
    displayFactorEntries,
    factorScores,
    scale.factors,
    scale.optionType,
    scale.scoreRule.factorCutOff,
  ]);

  const getGaugeDisplayScore = (s: ScaleConfig, total: number): number => {
    if (standardScore !== null && s.scoreRule.toStandard) {
      return Math.round(standardScore * 10) / 10;
    }
    return total;
  };

  // 总分刻度（得分梯度图）配置 — 225° 圆弧速度表（更饱满）
  const scoreGaugeOption = useMemo<EChartsOption | null>(() => {
    const rawMax = getOverallMaxScore(scale);
    if (rawMax <= 0) return null;

    let finalMax = rawMax;
    let displayScore = safeTotalScore;
    if (standardScore !== null && scale.scoreRule.toStandard) {
      displayScore = Math.round(standardScore * 10) / 10;
      if (typeof scale.scoreRule.maxScore === 'number' && scale.scoreRule.maxScore > 0) {
        finalMax = scale.scoreRule.maxScore;
      } else {
        try {
          const fn = new Function(`return ${scale.scoreRule.toStandard}`)();
          if (typeof fn === 'function') {
            const maxStandard = fn(rawMax, scale.total);
            if (
              typeof maxStandard === 'number' &&
              !Number.isNaN(maxStandard) &&
              maxStandard > 0
            ) {
              finalMax = maxStandard;
            }
          }
        } catch {
          // ignore
        }
      }
    }
    const score = displayScore;
    const gradientLevels = getScoreGradientLevels(scale);

    // 刻度算法：max = 量表真实满分（或标准分满分）；优先找能整除的整齐步长
    // 刻度数控制在 5-8 档之间
    // 刻度算法：max = 量表真实满分（或标准分满分）；刻度步长只用于参考，
    // 实际刻度数与量程一律以量表自身分档为准（见下方 gaugeSplitNumber / gaugeMax）
    const candidates = [10, 5, 20, 4, 8, 25, 15, 2, 1];
    let bestInterval = 10;
    let bestSplitCount = Math.ceil(finalMax / bestInterval);
    for (const c of candidates) {
      const count = finalMax / c;
      if (
        count >= 5 &&
        count <= 8 &&
        Math.abs(count - Math.round(count)) < 0.001
      ) {
        bestInterval = c;
        bestSplitCount = Math.round(count);
        break;
      }
    }
    if (bestSplitCount > 8 || bestSplitCount < 5) {
      bestSplitCount = 6;
      bestInterval = finalMax / bestSplitCount;
    }
    void bestInterval;
    void bestSplitCount;

    // 分段颜色与量程：每个量表按自身分档阈值生成自己的色段，不再共用 0-100 通用色带
    const gaugeModel = buildScoreGaugeModel(gradientLevels, score, finalMax);
    const gaugeMax = gaugeModel.max;
    const axisColors: [number, string][] = gaugeModel.bands.map((band, idx) => {
      const ratio = gaugeMax > 0 ? band.to / gaugeMax : 1;
      const isLast = idx === gaugeModel.bands.length - 1;
      return [isLast ? 1 : Math.min(Math.max(ratio, 0.001), 0.999), band.color] as [number, string];
    });
    const gaugeSplitNumber = Math.max(2, Math.min(10, gaugeModel.ticks.length - 1));

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: { show: false },
      series: [
        {
          type: 'gauge',
          startAngle: 202.5,
          endAngle: -22.5,
          center: ['50%', '72%'],
          radius: '82%',
          min: 0,
          max: gaugeMax,
          splitNumber: gaugeSplitNumber,
          axisLine: {
            lineStyle: {
              width: 28,
              color: axisColors,
            },
          },
          pointer: {
            icon: 'triangle',
            length: '65%',
            width: 10,
            itemStyle: {
              color: '#333',
            },
          },
          anchor: {
            show: true,
            showAbove: true,
            size: 18,
            itemStyle: {
              color: '#333',
            },
          },
          axisTick: {
            distance: -28,
            length: 5,
            lineStyle: { color: '#fff', width: 1 },
          },
          splitLine: {
            distance: -28,
            length: 10,
            lineStyle: { color: '#fff', width: 2 },
          },
          axisLabel: {
            show: false,
          },
          detail: {
            show: false,
          },
          title: { show: false },
          data: [{ value: score }],
        },
        {
          type: 'gauge',
          startAngle: 202.5,
          endAngle: -22.5,
          center: ['50%', '72%'],
          radius: '106%',
          min: 0,
          max: gaugeMax,
          splitNumber: gaugeSplitNumber,
          axisLine: { show: false },
          pointer: { show: false },
          anchor: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: {
            show: true,
            color: scale.key === 'hama' ? '#fff' : '#444',
            distance: 0,
            fontSize: 13,
            fontWeight: 600,
            hideOverlap: false,
            overflow: 'none',
            textShadowColor: scale.key === 'hama' ? '#000' : 'transparent',
            textShadowBlur: scale.key === 'hama' ? 1 : 0,
            formatter: (val: number) => {
              const rounded = Math.round(val * 100) / 100;
              return Number.isInteger(rounded) ? String(rounded) : val.toFixed(1);
            },
          },
          detail: { show: false },
          title: { show: false },
          data: [],
        },
      ],
    };
  }, [safeTotalScore, safeResultLevel, scale, levelColor, standardScore]);

  // 当前分级对应的完整 level 配置（从 scale.scoreRule.levels 反查）
  const currentLevelInfo = useMemo<ScoreLevel | null>(() => {
    const levels = scale.scoreRule.levels ?? [];
    if (levels.length === 0) return null;
    // 优先按 level 名称匹配
    const byName = levels.find((l) => l.level === safeResultLevel);
    if (byName) return byName;
    // 回退：按总分落在哪个区间匹配
    const byRange = levels.find(
      (l) => safeTotalScore >= l.min && safeTotalScore <= l.max,
    );
    if (byRange) return byRange;
    // 再回退：如果有标准分，按标准分匹配
    if (standardScore !== null) {
      const byStd = levels.find(
        (l) => standardScore >= l.min && standardScore <= l.max,
      );
      if (byStd) return byStd;
    }
    return levels[0] ?? null;
  }, [scale.scoreRule.levels, safeResultLevel, safeTotalScore, standardScore]);

  // 逐量表手写临床解读（207 个量表一条，按本次档位取低/中/高段文字）
  const clinicalNote = useMemo(() => {
    const levels = scale.scoreRule.levels ?? [];
    const idx = currentLevelInfo ? levels.indexOf(currentLevelInfo) : 0;
    return getScaleClinicalNote(scale.key, idx < 0 ? 0 : idx, levels.length);
  }, [currentLevelInfo, scale.key, scale.scoreRule.levels]);

  // 专业建议：逐量表手写建议优先，量表自带建议若不重复再补在后面
  const suggestionText = useMemo<string>(() => {
    const base = (safeResultSuggestion || '').trim();
    const generic =
      !base ||
      base === '暂无建议' ||
      base.includes('请结合各维度得分与医生解读') ||
      base.includes('请结合临床访谈');
    const note = clinicalNote?.advice?.trim() ?? '';
    if (note && generic) return note;
    if (note && base && !base.includes(note)) {
      const tail = base.endsWith('。') ? base : `${base}。`;
      return `${note}${tail}`;
    }
    return base || note || '暂无建议';
  }, [clinicalNote, safeResultSuggestion]);

  // 结果解读段落文本生成
  const resultInterpretation = useMemo<string>(() => {
    const parts: string[] = [];

    // 0. 量表定位（逐量表手写）
    if (clinicalNote?.about) {
      parts.push(clinicalNote.about);
    }

    // 1. 分数说明
    if (isTypeReport) {
      // 类型型量表：不报“总分/严重程度”，只报人格类型与维度偏好
      const codePart = typeCode || safeResultLevel || '已完成分析';
      const namePart = typeName ? `（${typeName}）` : '';
      parts.push(`本次测评的类型为 ${codePart}${namePart}。`);
      if (typePreferenceText) {
        parts.push(`四个维度的偏好倾向为：${typePreferenceText}。`);
      }
    } else if (missingSavedScore) {
      parts.push('该答卷未答完整，历史等级与诊断仅供参考。');
    } else if (standardScore !== null && scale.scoreRule.toStandard) {
      const isSdsLike =
        scale.scoreRule.toStandard.includes('1.25') ||
        scale.key === 'sds' ||
        scale.key === 'sas';
      const scoreLabel = isSdsLike ? '标准分' : '标准分';
      parts.push(
        `本次测评${scoreLabel}为 ${Number.isInteger(standardScore) ? standardScore : standardScore.toFixed(1)} 分。`,
      );
    } else {
      parts.push(`本次测评总分为 ${safeTotalScore} 分。`);
    }

    // 2. 严重程度分级（类型型量表无严重程度，跳过）
    if (!isTypeReport && safeResultLevel && safeResultLevel !== '未评定') {
      parts.push(`测评结果属于【${safeResultLevel}】水平。`);
    }

    // 3. 核心解读：优先用 interpretation，其次用 diagnosis。
    // 若 resultLevel 是记录里的阳性判定、但量表 levels 里没有同名档位（如 MDQ 筛查阳性），
    // 不能回退到区间档位的“临界”解读，必须使用记录自身诊断，避免“阳性+临界”自相矛盾。
    const levelInfoMatchesLevel = currentLevelInfo?.level === safeResultLevel;
    const interpretation = levelInfoMatchesLevel
      ? currentLevelInfo?.interpretation?.trim()
      : '';
    const diagnosis = levelInfoMatchesLevel
      ? currentLevelInfo?.diagnosis?.trim()
      : (safeResultDiagnosis && safeResultDiagnosis !== '暂无诊断信息'
        ? safeResultDiagnosis
        : currentLevelInfo?.diagnosis?.trim());
    if (!isTypeReport) {
      if (clinicalNote?.band) {
        // 逐量表手写解读：与该量表本次档位同源，不再套通用「轻/中/重」措辞
        parts.push(clinicalNote.band);
      } else if (interpretation) {
        parts.push(interpretation);
      } else if (diagnosis) {
        parts.push(diagnosis);
      } else {
        parts.push('该量表按自身评分口径计分，请结合各维度得分与医生解读理解本次结果。');
      }
    }

    // 4. 因子/维度分布要点（挑出得分最高的 1-2 个因子）
    if (
      !isTypeReport &&
      displayFactorEntries.length >= 2 &&
      factorScores &&
      Object.keys(factorScores).length > 0
    ) {
      // 各因子条目数可能不同（如 PANSS 阳性 7 条、一般精神病理 16 条），
      // item 型量表按每因子条目均分比较，避免总分口径误判“突出”。
      const perItemMetric = scale.optionType === 'item';
      const sortedFactors = displayFactorEntries
        .map(([name, f]) => {
          const score = factorScores[name] ?? 0;
          const count = f?.count && f.count > 0 ? f.count : 1;
          return {
            name,
            score,
            desc: f?.desc ?? '',
            metric: perItemMetric ? score / count : score,
          };
        })
        .filter((f) => f.score > 0)
        .sort((a, b) => b.metric - a.metric)
        .slice(0, 2);

      if (sortedFactors.length >= 1) {
        const topNames = sortedFactors.map((f) => `「${f.name}」`).join('和');
        const desc = sortedFactors[0].desc.replace(/[。．.；;，,、\s]+$/u, '');
        // 各因子得分接近时不虚指“相对突出”，避免与维度表数值矛盾
        const scoresGap =
          sortedFactors.length >= 2
            ? sortedFactors[0].metric - sortedFactors[1].metric
            : Infinity;
        const tieThreshold = Math.max(0.5, sortedFactors[0].metric * 0.1);
        if (scoresGap <= tieThreshold) {
          parts.push('从各维度来看，各维度得分较为接近，未见某一维度明显突出。');
        } else if (desc) {
          parts.push(
            `从各维度来看，${topNames}维度得分相对突出，主要表现为${desc}。`,
          );
        } else {
          parts.push(`从各维度来看，${topNames}维度得分相对较高，建议重点关注。`);
        }
      }
    }

    return parts.join('');
  }, [
    clinicalNote,
    safeTotalScore,
    standardScore,
    missingSavedScore,
    safeResultLevel,
    safeResultDiagnosis,
    currentLevelInfo,
    scale.scoreRule.toStandard,
    scale.key,
    displayFactorEntries,
    factorScores,
  ]);

  // 计算每题实际得分（考虑反向计分、1-based/0-based等）
  const computeItemScoresForChart = (): number[] => {
    if (safeAnswers.length === 0 || !scale.questions) return [];
    const answers = safeAnswers;
    const reverseSet = new Set(scale.reverse ?? []);
    const result: number[] = [];

    // 判断计分基准：有 reverse 且有 toStandard 且 optionType=4 → 1-based (SDS/SAS)
    // 否则 0-based（PHQ-9, GAD-7, EPDS, SCL-90 等）
    const isOneBased =
      scale.optionType === 4 &&
      scale.reverse &&
      scale.reverse.length > 0 &&
      !!scale.scoreRule.toStandard;
    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 2;

    for (let i = 0; i < answers.length; i++) {
      let score: number;
      if (scale.optionType === 'yesno') {
        score = answers[i] === 1 ? 1 : 0;
      } else if (scale.optionType === 'item' && scale.items?.[i]) {
        // item 类型（瑞文等能力题）：每题选项自带分值，必须取选项定义的分，不能用选项下标
        const opt = scale.items[i].options?.[answers[i]];
        score = typeof opt?.score === 'number' ? opt.score : 0;
      } else if (typeof scale.optionType === 'number') {
        score = isOneBased ? answers[i] + 1 : answers[i];
        if (reverseSet.has(i)) {
          const maxOptionScore = isOneBased ? optionCount : optionCount - 1;
          score = maxOptionScore - score;
        }
      } else {
        score = answers[i];
      }
      result.push(score);
    }
    return result;
  };

  /* 每题理论最高分（条目分布口径判定用）：
     - yesno：1 分
     - item（每题独立选项，如瑞文/智力题）：取所有选项里定义的最高分值，通常是 1 分（答对/答错）
     - 数字 Likert：按 0-based / 1-based 折算的理论满分 */
  const computeItemMaxScore = (): number => {
    if (scale.optionType === 'yesno') return 1;
    if (scale.optionType === 'item') {
      let m = 0;
      (scale.items ?? []).forEach((it) => {
        (it.options ?? []).forEach((o) => {
          const s = typeof o.score === 'number' ? o.score : 0;
          if (s > m) m = s;
        });
      });
      return m > 0 ? m : 1;
    }
    if (typeof scale.optionType === 'number') {
      const isOneBased =
        scale.optionType === 4 &&
        scale.reverse &&
        scale.reverse.length > 0 &&
        !!scale.scoreRule.toStandard;
      return isOneBased ? scale.optionType : scale.optionType - 1;
    }
    return 3;
  };

  // 条目得分分布解读文字（填充图表下方空白区域）
  const itemDistributionInterpretation = useMemo<string | null>(() => {
    if (!showItemDistribution) return null;
    if (!scale.questions || scale.questions.length === 0) return null;
    const itemScores = computeItemScoresForChart();
    if (itemScores.length === 0) return null;

    const maxVal = computeItemMaxScore();

    const total = itemScores.length;
    const avg = itemScores.reduce((s: number, v: number) => s + v, 0) / total;
    const avgPct = maxVal > 0 ? (avg / maxVal) * 100 : 0;

    // 找出得分最高的前 3 个条目
    const indexed = itemScores.map((v: number, i: number) => ({ idx: i, score: v }));
    indexed.sort((a, b) => b.score - a.score);
    const topItems = indexed.filter((it) => it.score > 0).slice(0, 3);

    // 程度分布
    // isBinary：每题只有 0/1 两档（能力/知识类测验，答对得 1 分、答错得 0 分），
    // 不能用「轻/中/重」症状口径描述，改用正确/错误口径。
    const isBinary = maxVal <= 1 && scale.optionType !== 'yesno';
    let highCount: number;
    let midCount: number;
    let lowCount: number;
    if (scale.optionType === 'yesno') {
      highCount = itemScores.filter((v: number) => v >= 1).length;
      midCount = 0;
      lowCount = total - highCount;
    } else {
      lowCount = itemScores.filter((v: number) => v <= maxVal / 3).length;
      midCount = itemScores.filter(
        (v: number) => v > maxVal / 3 && v <= (maxVal * 2) / 3,
      ).length;
      highCount = itemScores.filter((v: number) => v > (maxVal * 2) / 3).length;
    }

    const highPct = total > 0 ? ((highCount / total) * 100).toFixed(0) : '0';
    const midPct = total > 0 ? ((midCount / total) * 100).toFixed(0) : '0';
    const lowPct = total > 0 ? ((lowCount / total) * 100).toFixed(0) : '0';

    let levelText = '';
    if (isBinary) {
      // 能力/知识类：按正确率描述
      levelText = `本次共 ${total} 题，答对 ${highCount} 题（${highPct}%）、答错 ${lowCount} 题（${lowPct}%），整体正确率${avgPct >= 66 ? '较高' : avgPct >= 40 ? '中等' : '偏低'}`;
    } else if (avgPct <= 33) {
      levelText = '整体得分水平偏低，大部分条目处于低分区间';
    } else if (avgPct <= 66) {
      levelText = '整体得分水平中等，高低分条目兼有';
    } else {
      levelText = '整体得分水平偏高，多数条目处于高分区间';
    }

    let topItemsText = '';
    if (isBinary) {
      const wrongItems = itemScores
        .map((v: number, i: number) => ({ idx: i, score: v }))
        .filter((it) => it.score < 1)
        .slice(0, 3);
      if (wrongItems.length > 0) {
        const names = wrongItems
          .map((it) => `第${it.idx + 1}题`)
          .join('、');
        topItemsText = `答错题目为：${names}${wrongItems.length < lowCount ? ' 等' : ''}。`;
      } else {
        topItemsText = '全部题目均作答正确。';
      }
    } else if (topItems.length > 0 && topItems[0].score > maxVal / 3) {
      const names = topItems
        .map((it) => `第${it.idx + 1}题（${scale.questions?.[it.idx]?.slice(0, 12) ?? ''}${(scale.questions?.[it.idx]?.length ?? 0) > 12 ? '…' : ''}）`)
        .join('、');
      topItemsText = `得分较高的条目主要包括：${names}，这些条目相对突出，建议重点关注。`;
    } else {
      topItemsText = '各条目得分普遍较低，未发现明显突出的条目。';
    }

    const distText = isBinary
      ? ''
      : scale.optionType === 'yesno'
        ? `条目阳性 ${highCount} 条（${highPct}%）、阴性 ${lowCount} 条（${lowPct}%）。`
        : `各条目得分分布：低分 ${lowCount} 题（${lowPct}%）、中等 ${midCount} 题（${midPct}%）、高分 ${highCount} 题（${highPct}%）。`;

    return isBinary ? `${levelText}。${topItemsText}` : `${levelText}。${distText}${topItemsText}`;
  }, [showItemDistribution, safeAnswers, scale]);

  // 各条目得分分布柱状图高度（根据题量动态调整，题少则更高以充分利用空间）
  const itemScoreChartHeight = useMemo<number>(() => {
    if (!scale.questions) return 300;
    const qCount = scale.questions.length;
    if (qCount <= 7) return 320;
    if (qCount <= 12) return 300;
    return 280;
  }, [scale.questions]);

  // 每题满分（用于判断条目图口径：0/1 二值题 还是 多级量表题）
  const itemMaxScore = useMemo<number>(() => computeItemMaxScore(), [scale]);
  // 二值题（能力/知识类，答对 1 分、答错 0 分）：不能用轻/中/重口径
  const isBinaryItemScale = itemMaxScore <= 1 && scale.optionType !== 'yesno';

  // 各条目得分分布柱状图（单因子/小题量量表用）
  const itemScoreOption = useMemo<EChartsOption | null>(() => {
    if (!showItemDistribution) return null;
    if (!scale.questions || scale.questions.length === 0) return null;

    const itemScores = computeItemScoresForChart();
    if (itemScores.length === 0) return null;

    // 计算 y 轴最大值
    const maxVal = computeItemMaxScore();

    const qCount = scale.questions.length;
    const labels = scale.questions.map((_, idx: number) => `${idx + 1}`);
    const questions = scale.questions;
    const gridBottom = 40;
    const xAxisName = '题目编号';

    // 临床分界参考线（单题层面一般用均分来判断，这里画 maxVal 的 1/2 作为参考）
    const itemRefLine = {
      symbol: 'none',
      lineStyle: {
        type: 'dashed' as const,
        color: '#999',
        width: 1,
      },
      label: { show: false },
      data: [{ yAxis: maxVal / 2 }],
    };

    const yInterval = maxVal <= 3 ? 1 : Math.ceil(maxVal / 5);
    const yMax = Math.ceil(maxVal / yInterval) * yInterval;

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: {
        trigger: 'axis' as const,
        formatter: (params: CallbackDataParams | CallbackDataParams[]) => {
          const arr = Array.isArray(params) ? params : [params];
          if (arr.length === 0) return '';
          const idx = arr[0].dataIndex as number;
          const value = arr[0].value as number;
          const questionText = questions[idx] || '';
          return `第${idx + 1}题：${questionText}<br/>得分：${value}分`;
        },
      },
      grid: {
        left: 36,
        right: 24,
        top: 30,
        bottom: gridBottom,
        containLabel: true,
      },
        xAxis: {
          type: 'category',
          data: labels,
          name: xAxisName,
          nameLocation: 'middle' as const,
          nameGap: 20,
          nameTextStyle: { fontSize: 11, color: '#666' },
          axisLabel: {
            fontSize: 11,
            color: '#666',
            interval: 0,
            rotate: 0,
          },
          axisLine: { lineStyle: { color: '#bbb' } },
          axisTick: { alignWithLabel: true },
        },
      yAxis: {
        type: 'value',
        min: 0,
        max: yMax,
        interval: yInterval,
        name: '',
        axisLabel: {
          fontSize: 11,
          color: '#666',
          formatter: (val: number) => String(Math.round(val)),
        },
        axisLine: { lineStyle: { color: '#bbb' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      series: [
        {
          type: 'bar',
          data: itemScores.map((v: number) => ({
            value: v,
            itemStyle: {
              color: isBinaryItemScale
                ? v >= 1
                  ? '#28a745'
                  : '#dc3545'
                : v <= maxVal / 3
                  ? '#28a745'
                  : v <= (maxVal * 2) / 3
                    ? '#ffc107'
                    : '#dc3545',
              borderRadius: [4, 4, 0, 0] as [number, number, number, number],
            },
          })),
          barWidth: qCount > 15 ? '50%' : qCount > 10 ? '60%' : '70%',
          markLine: itemRefLine,
        },
      ],
    };
  }, [showItemDistribution, safeAnswers, scale]);

  // 条目得分等级分布环形图（单因子/小题量量表用，补充到柱状图下方利用空白）
  const itemSeverityOption = useMemo<EChartsOption | null>(() => {
    if (!showItemDistribution) return null;
    if (!scale.questions || scale.questions.length === 0) return null;

    const itemScores = computeItemScoresForChart();
    if (itemScores.length === 0) return null;

    // 计算最高分值
    const maxVal = computeItemMaxScore();

    // 按得分区间分档：低分 / 中等 / 高分（yesno 为阴性 / 阳性；每题 0/1 的能力类为答错 / 答对）
    const isBinary = maxVal <= 1 && scale.optionType !== 'yesno';
    let levels: Array<{ name: string; count: number; color: string }>;
    if (scale.optionType === 'yesno') {
      const positive = itemScores.filter((v: number) => v >= 1).length;
      const negative = itemScores.length - positive;
      levels = [
        { name: '阴性', count: negative, color: '#28a745' },
        { name: '阳性', count: positive, color: '#dc3545' },
      ];
    } else if (isBinary) {
      const wrong = itemScores.filter((v: number) => v < 1).length;
      const right = itemScores.length - wrong;
      levels = [
        { name: '答错', count: wrong, color: '#dc3545' },
        { name: '答对', count: right, color: '#28a745' },
      ];
    } else {
      const low = itemScores.filter((v: number) => v <= maxVal / 3).length;
      const mid = itemScores.filter(
        (v: number) => v > maxVal / 3 && v <= (maxVal * 2) / 3,
      ).length;
      const high = itemScores.filter((v: number) => v > (maxVal * 2) / 3).length;
      levels = [
        { name: '低分', count: low, color: '#28a745' },
        { name: '中等', count: mid, color: '#ffc107' },
        { name: '高分', count: high, color: '#dc3545' },
      ];
    }

    const total = itemScores.length;

    return {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: {
        trigger: 'item' as const,
        formatter: (params: CallbackDataParams) => {
          const pct = total > 0 ? ((params.value as number) / total) * 100 : 0;
          return `${params.name}<br/>条目数：${params.value}（${pct.toFixed(1)}%）`;
        },
      },
      legend: {
        orient: 'horizontal' as const,
        bottom: 0,
        left: 'center',
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { fontSize: 12, color: '#333' },
        formatter: (name: string) => {
          const item = levels.find((l) => l.name === name);
          if (!item) return name;
          const pct = total > 0 ? ((item.count / total) * 100).toFixed(1) : '0';
          return `${name}：${item.count}题 (${pct}%)`;
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['42%', '65%'],
          center: ['50%', '42%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            position: 'center' as const,
            formatter: () => `共 ${total} 题`,
            fontSize: 13,
            fontWeight: 'bold' as const,
            color: '#333',
          },
          emphasis: {
            label: { show: false },
          },
          data: levels.map((l) => ({
            name: l.name,
            value: l.count,
            itemStyle: { color: l.color },
          })),
        },
      ],
    };
  }, [showItemDistribution, safeAnswers, scale]);

  const chartHeight = Math.max(200, displayFactorEntries.length * 36 + 60);

  // SCL-90 专用：10 因子柱状图高度加大
  const scl90ChartHeight = displayFactorEntries.length >= 9 ? 300 : chartHeight;

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    background: '#fff',
    padding: '20mm 18mm',
    width: '210mm',
    minHeight: 'auto',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  };

  const reportIdStyle: React.CSSProperties = {
    textAlign: 'right',
    fontSize: '12px',
    marginBottom: '6px',
    color: '#333',
  };

  const mainTitleStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '8px',
    color: '#000',
    letterSpacing: '4px',
  };

  const subTitleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '16px',
    color: '#333',
  };

  /* 报告单抬头：单量表直接用「量表名+报告单」，量表名已在抬头里，不再重复一行副标题 */
  const cleanScaleName = scale.name.replace(/[（(](?:自评|他评)[）)]/g, '').trim();
  const reportTitleText = '心理测评报告单';
  const showScaleSubTitle = true;

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '15px',
    fontWeight: 'bold',
    margin: '16px 0 8px',
    color: '#000',
    textAlign: 'left',
  };

  const headerDividerStyle: React.CSSProperties = {
    position: 'relative',
    borderBottom: '2px solid #333',
    marginTop: '4px',
    marginBottom: '12px',
  };

  const assessDateStyle: React.CSSProperties = {
    position: 'absolute',
    right: 0,
    bottom: '6px',
    fontSize: '13px',
    color: '#333',
    whiteSpace: 'nowrap',
    lineHeight: 1,
  };

  const infoGridStyle: React.CSSProperties = {
    display: 'grid',
    // 门诊报告没有住院信息时只剩 5 个字段，单行铺满；有住院信息时 4 列两行
    gridTemplateColumns: hasInpatientInfo ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)',
    gap: '2px 0',
    fontSize: '13px',
    lineHeight: '2',
    marginBottom: '8px',
    color: '#333',
  };

  const infoLabelStyle: React.CSSProperties = {
    whiteSpace: 'nowrap',
    fontWeight: 'normal',
  };

  return (
    <div id={containerId || 'report-content'} className="report-content" style={reportStyles}>
      {/* 打印样式 */}
      <style>{`
        @page {
          size: A4 portrait;
          margin: 20mm;
          /* 打印件页脚：与导出图片 canvas 画的「第 N 页 共 M 页」同文同样式；
             不写 font-family 会落回西文衬线，中文「页」会渲染成部首字「⻚」。 */
          @bottom-center {
            content: "第 " counter(page) " 页 共 " counter(pages) " 页";
            font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif;
            font-size: 10px;
            color: #94a3b8;
          }
        }
        /* 窄屏：报告单按 A4 真宽（210mm）显示，外层容器横向滑动查看整页。
           此前窄屏改成流式 100% 宽，换行位置与打印件不同，手机看到的和打出来的是两份版式。 */
        @media screen and (max-width: 768px) {
          .report-content {
            width: 210mm !important;
            min-width: 210mm !important;
            max-width: none !important;
          }
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: #fff !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            width: auto !important;
          }
          /* 清除所有祖先容器的最小高度和背景，避免产生空白页 */
          body * {
            min-height: auto !important;
            max-height: none !important;
          }
          /* 隐藏所有非报告内容 */
          header,
          nav,
          footer,
          aside,
          .print\:hidden,
          [data-print="hide"] {
            display: none !important;
          }
          /* 报告直接父容器清理 padding */
          .report-content {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            page-break-after: auto !important;
            page-break-inside: auto !important;
            font-size: 12pt !important;
            line-height: 1.6 !important;
            break-after: auto !important;
            break-inside: auto !important;
            background: #fff !important;
          }
          /* 报告所有祖先容器重置 */
          body:has(.report-content),
           .report-content,
           .report-content * {
             box-sizing: border-box;
           }
           /* ============================================
              打印分页核心策略：先全量reset，再白名单保护
              ============================================ */
           .report-content,
           .report-content * {
             page-break-before: auto !important;
             page-break-after: auto !important;
             page-break-inside: auto !important;
             break-before: auto !important;
             break-after: auto !important;
             break-inside: auto !important;
             orphans: 1 !important;
             widows: 1 !important;
           }
           /* 屏幕可见/打印可见工具类（打印态） */
           .screen-only { display: none !important; }
           .print-only { display: inline-block !important; }
           /* 白名单：报告头部不跨页 */
           .report-content .report-header {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
           }
           /* 白名单：表格行不切 */
           .report-content tr {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
           }
           /* 白名单：表头跨页重复 */
           .report-content thead {
             display: table-header-group !important;
           }
           /* 白名单：图表块不跨页 */
           .report-content .chart-block {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
             display: block !important;
             text-align: center !important;
           }
           .report-content .report-keep-together {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
           }
           .report-content canvas,
           .report-content img,
           .report-content svg {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
             max-width: 100% !important;
           }
           /* 白名单：页脚签名区不跨页 */
           .report-content .report-footer {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
           }
           /* 维度分析（表格+因子图）整块起页：与导出图片分页一致；ID 选择器用来压过
              index.css 里 #report-content * { break-before: auto !important } 的重置 */
           #report-content .report-section-factors {
             page-break-before: always !important;
             break-before: page !important;
             page-break-inside: avoid !important;
             break-inside: avoid !important;
           }
           /* section间距微调 */
           .report-content .report-section {
             margin-top: 6px !important;
             margin-bottom: 4px !important;
           }
           /* 表格字号 */
           .report-content table {
             font-size: 11pt !important;
           }
           .report-content table th,
           .report-content table td {
             padding: 4px 8px !important;
           }
           /* SCL-90 等多因子条形图：打印时压缩高度 */
           .report-content .chart-bar-factors canvas {
             max-height: 200px !important;
           }
           /* 得分梯度仪表盘 */
           .report-content .chart-gauge canvas {
             max-height: 180px !important;
           }
           /* 条目分布图 */
           .report-content .chart-item-scores canvas {
             max-height: 200px !important;
           }
           /* 打印时：隐藏签名名字，显示空白横线 */
           .report-content .signature-name {
             display: none !important;
           }
           .report-content .signature-line {
             display: inline-block !important;
           }
           /* 段落margin清零 */
           .report-content p {
             margin: 0 !important;
           }
        }
        /* 屏幕预览：显示签名名字，隐藏空白横线 */
        @media screen {
          .report-content .signature-line {
            display: none !important;
          }
          .report-content .signature-name {
            display: inline;
          }
          .print-only { display: none !important; }
          .screen-only { display: inline !important; }
        }
      `}</style>

      {answersIncomplete && (
        <div
          style={{
            margin: '0 0 12px',
            padding: '10px 12px',
            border: '1px solid #f6ad55',
            borderRadius: '8px',
            backgroundColor: '#fffaf0',
            color: '#9c4221',
            fontSize: '13px',
            lineHeight: 1.6,
          }}
        >
          该答卷存在未答题目，以下分数与等级按历史保存结果展示，不作为完整临床评定依据。
        </div>
      )}

      {!hideHeader && (
        <div className="report-header">
        {/* 1. 右上角编号 */}
        <div style={reportIdStyle}>编号：{reportNo}</div>

        {/* 1.5 院徽 + 医院名称（打印与屏幕一致） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            margin: '2px 0 6px',
          }}
        >
          <img
            src={hospitalEmblem}
            alt="院徽"
            style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
          />
          <div style={{ textAlign: 'center', lineHeight: 1.15, display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch' }}>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#111827', whiteSpace: 'nowrap' }}>
              奶龙国奶蛙市第一人民医院
            </div>
            {/* 英文院名与中文院名等长：以中文行宽为准，两端对齐撑满整行 */}
            <div
              style={{
                width: '100%',
                marginTop: 2,
                fontSize: 9.5,
                fontWeight: 500,
                letterSpacing: 0,
                color: '#6b7280',
                whiteSpace: 'nowrap',
                textAlign: 'justify',
                textAlignLast: 'justify',
              }}
            >
              NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL
            </div>
          </div>
        </div>

        {/* 2. 主标题：单量表为「量表名+报告单」，综合汇总为「综合报告单」 */}
        <div style={mainTitleStyle}>{reportTitleText}</div>

        {/* 3. 量表名称（主标题已含量表名时不再重复） */}
        <div style={subTitleStyle}>{showScaleSubTitle ? scale.name.replace(/[（(](?:自评|他评)[）)]/g, '').trim() : ''}</div>

        {/* 4. 分隔线 + 测评日期（右上角） */}
        <div style={headerDividerStyle}>
          <span style={assessDateStyle}>测评日期：{formatChineseDate(safeCreatedAt)}</span>
        </div>

        {/* 5. 患者信息栏（4列grid，两行） */}
        <div style={infoGridStyle} className="report-info-grid">
          <div style={infoLabelStyle}>
            姓名：{record.isAnonymous ? '匿名' : record.userName || '-'}
          </div>
          <div style={infoLabelStyle}>性别：{record.gender || '-'}</div>
          <div style={infoLabelStyle}>年龄：{record.age ? formatAge(record.age, '-') : '-'}</div>
          <div style={infoLabelStyle}>文化程度：{record.education || '-'}</div>
          <div style={infoLabelStyle}>婚姻状况：{record.maritalStatus || '-'}</div>
          {hasInpatientInfo && (
            <>
              <div style={infoLabelStyle}>住院号：{record.inpatientNo || '-'}</div>
              <div style={infoLabelStyle}>出院日期：{record.dischargeDate ? formatChineseDate(record.dischargeDate) : '-'}</div>
              <div style={infoLabelStyle}>入院日期：{record.admissionDate ? formatChineseDate(record.admissionDate) : '-'}</div>
            </>
          )}
        </div>
        </div>
      )}

      {/* 作答可靠性评估已按业务要求整体下线，报告与自助测评均不再展示 */}
      {false &&
        showReliability !== true &&
        record.reliability &&
        typeof record.reliability === 'object' &&
        !Array.isArray(record.reliability) &&
        (record.reliability.level === 'low' || record.reliability.straightLineDetected === true) && (
          <div className="report-section">
            <div style={sectionTitleStyle}>作答可靠性提示</div>
            <div
              style={{
                border: '1px solid #feb2b2',
                borderLeft: '4px solid #c53030',
                borderRadius: '6px',
                backgroundColor: '#fff5f5',
                padding: '10px 14px',
                color: '#9b2c2c',
                fontSize: '13px',
                lineHeight: 1.8,
              }}
            >
              {record.reliability.backfilled ? '该报告根据历史答题记录评估，' : '本次作答'}
              {record.reliability.straightLineDetected
                ? '检测到连续相同选项的作答模式，结果可靠性较低，请结合临床访谈谨慎解释，不建议单独作为诊断依据。'
                : '整体可靠性较低，可能存在答题过快或作答模式较随意的情况，结果请结合临床访谈谨慎解释，不建议单独作为诊断依据。'}
            </div>
          </div>
        )}

      {/* 作答可靠性评估 */}
      {false &&
        showReliability === true &&
        (!record.reliability ||
          typeof record.reliability !== 'object' ||
          Array.isArray(record.reliability)) && (
          <div className="report-section">
            <div style={sectionTitleStyle}>作答可靠性评估</div>
            <div
              style={{
                border: '1px solid #cbd5e0',
                borderLeft: '4px solid #a0aec0',
                borderRadius: '6px',
                backgroundColor: '#f7fafc',
                padding: '10px 14px',
                color: '#4a5568',
                fontSize: '13px',
                lineHeight: 1.8,
              }}
            >
              本报告未记录作答可靠性评估，无法判断答题速度与作答模式，请结合临床访谈谨慎解释，不建议单独作为诊断依据。
            </div>
          </div>
        )}
      {false &&
        showReliability === true &&
        record.reliability &&
        typeof record.reliability === 'object' &&
        !Array.isArray(record.reliability) && (
          <div className="report-section">
            <div style={sectionTitleStyle}>作答可靠性评估</div>
            <div
              style={{
                border: '1px solid #ddd',
                padding: '10px 15px',
                marginBottom: '4px',
                fontSize: '13px',
                lineHeight: '1.8',
              }}
            >
              <div
                style={{
                  fontWeight: 'bold',
                  marginBottom: '4px',
                  color: getReliabilityColor(record.reliability?.level || 'unknown'),
                }}
              >
                整体可靠性：
                {getReliabilityText(record.reliability?.level || 'unknown')}
                {record.reliability.backfilled ? (
                  <span
                    style={{
                      marginLeft: '8px',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      backgroundColor: '#ebf8ff',
                      color: '#2b6cb0',
                      fontSize: '11px',
                      fontWeight: 'normal',
                    }}
                    title="根据历史答题记录与总答题时长补算，非原始实时采集"
                  >
                    历史补算
                  </span>
                ) : null}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555' }}>答题速度</span>
                <span>
                  平均每题
                  {((record.reliability?.avgTimePerQuestion ?? 0) / 1000).toFixed(1)}秒
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555' }}>作答模式</span>
                <span>
                  一致性
                  {((record.reliability?.patternConsistency ?? 0) * 100).toFixed(0)}%
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555' }}>规律性检测</span>
                <span>
                  {record.reliability?.straightLineDetected
                    ? '存在规律模式'
                    : '未发现明显规律'}
                </span>
              </div>
              <div style={{ marginTop: '4px', color: '#666', fontSize: '12px' }}>
                {record.reliability?.details || ''}
              </div>
            </div>
          </div>
        )}

      {/* EPQ 专用报告：E-N 二维坐标图 + 气质类型 + 四维度表 + 解读 */}
      {epqData && (
        <>
          {/* 量表说明 */}
          <div
            style={{ fontSize: '12px', color: '#666', marginBottom: '8px', lineHeight: '1.6' }}
          >
            P：精神质（倔强性） E：外向-内向 N：神经质（情绪性） L：掩饰性（自身隐蔽）
          </div>

          {/* E-N 二维坐标散点图 */}
          <div className="report-section">
            <div style={sectionTitleStyle}>E-N 人格剖面图</div>
            {epqData.hasData ? (
              <div style={{ textAlign: 'center', margin: '10px 0' }}>
                <svg
                  viewBox="0 0 320 320"
                  style={{ width: '100%', maxWidth: '290px', height: 'auto', display: 'block', margin: '0 auto' }}
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* 绘图区：左上角 (40, 20)，大小 260×260，坐标 0-100 映射到 0-260px */}
                  {/* X 轴 = E 分（左 0 → 右 100），Y 轴 = N 分（下 0 → 上 100，SVG 翻转） */}
                  {(() => {
                    const left = 40;
                    const top = 20;
                    const w = 260;
                    const h = 260;
                    const eT = Math.max(0, Math.min(100, epqData.tScores.E));
                    const nT = Math.max(0, Math.min(100, epqData.tScores.N));
                    // 坐标映射：E → left + (eT/100)*w；N（翻转）→ top + h - (nT/100)*h
                    const px = left + (eT / 100) * w;
                    const py = top + h - (nT / 100) * h;

                    const ticks = [0, 38.5, 50, 61.5, 100];

                    return (
                      <>
                        {/* 四象限背景色（淡色区分） */}
                        {/* 右上：胆汁质（外向不稳定）- 淡橙 */}
                        <rect
                          x={left + w / 2}
                          y={top}
                          width={w / 2}
                          height={h / 2}
                          fill="#fff4e6"
                        />
                        {/* 左上：抑郁质（内向不稳定）- 淡紫灰 */}
                        <rect x={left} y={top} width={w / 2} height={h / 2} fill="#f0edf4" />
                        {/* 右下：多血质（外向稳定）- 淡绿 */}
                        <rect
                          x={left + w / 2}
                          y={top + h / 2}
                          width={w / 2}
                          height={h / 2}
                          fill="#e8f5e9"
                        />
                        {/* 左下：粘液质（内向稳定）- 淡蓝 */}
                        <rect
                          x={left}
                          y={top + h / 2}
                          width={w / 2}
                          height={h / 2}
                          fill="#e3f2fd"
                        />

                        {/* 外边框 */}
                        <rect
                          x={left}
                          y={top}
                          width={w}
                          height={h}
                          fill="none"
                          stroke="#333"
                          strokeWidth="1"
                        />

                        {/* X 轴刻度线（竖线） */}
                        {ticks.map((t) => {
                          const x = left + (t / 100) * w;
                          const isMiddle = t === 50;
                          const isSd = t === 38.5 || t === 61.5;
                          return (
                            <line
                              key={`xt-${t}`}
                              x1={x}
                              y1={top}
                              x2={x}
                              y2={top + h}
                              stroke={isMiddle ? '#333' : isSd ? '#999' : '#ccc'}
                              strokeWidth={isMiddle ? 1.2 : 0.8}
                              strokeDasharray={isMiddle ? '4,3' : isSd ? '2,3' : 'none'}
                            />
                          );
                        })}

                        {/* Y 轴刻度线（横线） */}
                        {ticks.map((t) => {
                          const y = top + h - (t / 100) * h;
                          const isMiddle = t === 50;
                          const isSd = t === 38.5 || t === 61.5;
                          return (
                            <line
                              key={`yt-${t}`}
                              x1={left}
                              y1={y}
                              x2={left + w}
                              y2={y}
                              stroke={isMiddle ? '#333' : isSd ? '#999' : '#ccc'}
                              strokeWidth={isMiddle ? 1.2 : 0.8}
                              strokeDasharray={isMiddle ? '4,3' : isSd ? '2,3' : 'none'}
                            />
                          );
                        })}

                        {/* 坐标轴标签 */}
                        <text
                          x={left + w / 2}
                          y={top + h + 18}
                          fontSize="11"
                          fill="#333"
                          textAnchor="middle"
                          fontWeight="bold"
                        >
                          E (内外向)
                        </text>
                        <text
                          x={left - 8}
                          y={top + h / 2}
                          fontSize="11"
                          fill="#333"
                          textAnchor="middle"
                          fontWeight="bold"
                          transform={`rotate(-90, ${left - 8}, ${top + h / 2})`}
                        >
                          N (神经质)
                        </text>

                        {/* 四象限标签 */}
                        {/* 右上：胆汁质 */}
                        <text
                          x={left + w - 5}
                          y={top + 14}
                          fontSize="10"
                          fill="#c05621"
                          textAnchor="end"
                          fontWeight="bold"
                        >
                          胆汁质
                        </text>
                        <text
                          x={left + w - 5}
                          y={top + 26}
                          fontSize="9"
                          fill="#c05621"
                          textAnchor="end"
                        >
                          外向·不稳定
                        </text>
                        {/* 左上：抑郁质 */}
                        <text
                          x={left + 5}
                          y={top + 14}
                          fontSize="10"
                          fill="#6b46c1"
                          textAnchor="start"
                          fontWeight="bold"
                        >
                          抑郁质
                        </text>
                        <text
                          x={left + 5}
                          y={top + 26}
                          fontSize="9"
                          fill="#6b46c1"
                          textAnchor="start"
                        >
                          内向·不稳定
                        </text>
                        {/* 右下：多血质 */}
                        <text
                          x={left + w - 5}
                          y={top + h - 14}
                          fontSize="10"
                          fill="#2f855a"
                          textAnchor="end"
                          fontWeight="bold"
                        >
                          多血质
                        </text>
                        <text
                          x={left + w - 5}
                          y={top + h - 2}
                          fontSize="9"
                          fill="#2f855a"
                          textAnchor="end"
                        >
                          外向·稳定
                        </text>
                        {/* 左下：粘液质 */}
                        <text
                          x={left + 5}
                          y={top + h - 14}
                          fontSize="10"
                          fill="#2b6cb0"
                          textAnchor="start"
                          fontWeight="bold"
                        >
                          粘液质
                        </text>
                        <text
                          x={left + 5}
                          y={top + h - 2}
                          fontSize="9"
                          fill="#2b6cb0"
                          textAnchor="start"
                        >
                          内向·稳定
                        </text>

                        {/* 数据点（红色实心圆） */}
                        <circle
                          cx={px}
                          cy={py}
                          r="5"
                          fill="#dc3545"
                          stroke="#fff"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={px}
                          cy={py}
                          r="8"
                          fill="none"
                          stroke="#dc3545"
                          strokeWidth="1"
                          opacity="0.5"
                        />

                        {/* 数据点坐标标注 */}
                        <text
                          x={px + 10}
                          y={py - 8}
                          fontSize="10"
                          fill="#dc3545"
                          fontWeight="bold"
                        >
                          ({eT.toFixed(1)}, {nT.toFixed(1)})
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                数据不完整，无法生成 E-N 剖面图
              </div>
            )}

            {/* 气质类型 */}
            {epqData.hasData && (
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#1a1a1a',
                  margin: '4px 0 12px',
                }}
              >
                气质类型：{epqData.temperament}
              </div>
            )}
          </div>

          {/* 四维度结果表 */}
          <div className="report-section">
            <div style={sectionTitleStyle}>测验结果</div>
            {epqData.hasData ? (
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '13px',
                  marginBottom: '8px',
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        backgroundColor: TABLE_HEAD_BG,
                        padding: '6px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        width: '30%',
                      }}
                    >
                      维度
                    </th>
                    <th
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        backgroundColor: TABLE_HEAD_BG,
                        padding: '6px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        width: '18%',
                      }}
                    >
                      原始分
                    </th>
                    <th
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        backgroundColor: TABLE_HEAD_BG,
                        padding: '6px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        width: '20%',
                      }}
                    >
                      标准分(T)
                    </th>
                    <th
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        backgroundColor: TABLE_HEAD_BG,
                        padding: '6px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        width: '32%',
                      }}
                    >
                      结果说明
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(['P', 'E', 'N', 'L'] as const).map((key) => {
                    const nameMap: Record<string, string> = {
                      P: 'P 精神质',
                      E: 'E 内外向',
                      N: 'N 神经质',
                      L: 'L 掩饰性',
                    };
                    const name = nameMap[key] || key;
                    const raw: number | string = epqData.answersValid
                      ? epqData.rawScores[key] ?? 0
                      : '—';
                    const t = epqData.tScores[key];
                    const level = epqData.levels?.[key] ?? '-';
                    const dimColor = getLevelColor(level);
                    return (
                      <tr key={key}>
                        <td
                          style={{
                            border: `1px solid ${BORDER_COLOR}`,
                            padding: '6px 4px',
                            textAlign: 'left',
                            fontWeight: 'bold',
                          }}
                        >
                          {name}
                        </td>
                        <td
                          style={{
                            border: `1px solid ${BORDER_COLOR}`,
                            padding: '6px 4px',
                            textAlign: 'center',
                            fontWeight: 'bold',
                          }}
                        >
                          {raw}
                        </td>
                        <td
                          style={{
                            border: `1px solid ${BORDER_COLOR}`,
                            padding: '6px 4px',
                            textAlign: 'center',
                            fontWeight: 'bold',
                          }}
                        >
                          {typeof t === 'number' ? t.toFixed(1) : '-'}
                        </td>
                        <td
                          style={{
                            border: `1px solid ${BORDER_COLOR}`,
                            padding: '6px 4px',
                            textAlign: 'center',
                            fontWeight: 'bold',
                            color: dimColor,
                          }}
                        >
                          {level}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div style={{ textAlign: 'center', padding: '16px', color: '#999' }}>
                数据不完整，无法显示结果表
              </div>
            )}
          </div>

          {/* EPQ 结果解读与维度解读：按需精简，默认不输出（只保留维度分析表+剖面图） */}
          {epqData.hasData && (
            <div className="report-section report-keep-together">
              <div style={sectionTitleStyle}>结果解读</div>
              <div
                style={{
                  borderLeft: `5px solid ${PRIMARY_COLOR}`,
                  backgroundColor: DIAGNOSIS_BG,
                  padding: '10px 15px',
                  margin: '4px 0 8px',
                  fontSize: '14px',
                  lineHeight: '1.7',
                  color: '#333',
                }}
              >
                <p style={{ margin: 0, textIndent: '2em' }}>
                  根据 EPQ 艾森克人格问卷测评结果，您的气质类型为
                  <span style={{ fontWeight: 'bold' }}>{epqData.temperament}</span>
                  （E={typeof epqData.tScores?.E === 'number' ? epqData.tScores.E.toFixed(1) : '-'}，
                  N={typeof epqData.tScores?.N === 'number' ? epqData.tScores.N.toFixed(1) : '-'}）。
                  {epqData.temperament === '胆汁质'
                    ? '您外向且情绪不稳定，精力旺盛、反应迅速，但情绪容易冲动，心境变化剧烈，适合需要行动力和爆发力的工作场景。'
                    : epqData.temperament === '多血质'
                    ? '您外向且情绪稳定，活泼好动、善于交际，思维敏捷、适应力强，但注意力容易转移，兴趣广泛而不够持久。'
                    : epqData.temperament === '粘液质'
                    ? '您内向且情绪稳定，安静稳重、善于克制，情绪不易外露，注意力稳定但灵活性稍差，做事踏实有条理。'
                    : epqData.temperament === '抑郁质'
                    ? '您内向且情绪不稳定，敏感细腻、体验深刻，观察力敏锐但情绪容易消沉，内心体验丰富而不轻易外露。'
                    : '人格特征处于多种气质类型的过渡区域，具有综合性的行为倾向。'}
                </p>
              </div>
            </div>
          )}

          {/* 各维度详细解读 */}
          {epqData.hasData && epqData.interpretations && (
            <div className="report-section report-keep-together">
              <div style={sectionTitleStyle}>维度分析与解读</div>
              <div style={{ fontSize: '14px', lineHeight: '1.8', color: '#333' }}>
                {[
                  { key: 'P', title: 'P 精神质（倔强性）' },
                  { key: 'E', title: 'E 外向-内向' },
                  { key: 'N', title: 'N 神经质（情绪性）' },
                  { key: 'L', title: 'L 掩饰性' },
                ].map(({ key, title }) => (
                  <div key={key} style={{ marginBottom: '10px' }}>
                    <div
                      style={{ fontWeight: 'bold', color: '#1a1a1a', marginBottom: '2px' }}
                    >
                      {title}：{epqData.levels?.[key]}
                    </div>
                    <div style={{ textIndent: '2em', textAlign: 'justify' }}>
                      {epqData.interpretations?.[key]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* 5. 测验结果 四列表格（EPQ 专用报告已覆盖，跳过通用表） */}
      {!epqData && (
        <div className="report-section">
          <div style={sectionTitleStyle}>{reportTpl.resultTitle}</div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '4px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '25%',
                  }}
                >
                  {reportTpl.itemLabel}
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  {reportTpl.totalLabel}
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  {reportTpl.standardLabel}
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '35%',
                  }}
                >
                  {reportTpl.levelLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  测评结果
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: isTypeReport ? '16px' : undefined,
                    color: isTypeReport ? PRIMARY_COLOR : undefined,
                  }}
                >
                  {isTypeReport ? (typeCode || safeResultLevel) : displayRawScore}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  {isTypeReport ? (typeName || '—') : displayStandardScore}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    color: isTypeReport ? '#333' : levelColor,
                    fontSize: isTypeReport ? '12.5px' : undefined,
                    lineHeight: isTypeReport ? '1.5' : undefined,
                  }}
                >
                  {isTypeReport ? (typePreferenceText || '—') : safeResultLevel}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* SCL-90 专用：五项汇总表 */}
      {scl90Summary && (
        <>
          <div style={sectionTitleStyle}>测验结果汇总</div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '8px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  总分
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  总均分
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  阳性项目数
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  阳性症状均分
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '20%',
                  }}
                >
                  筛查结果
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  {safeTotalScore}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  {scl90Summary.totalAvg.toFixed(2)}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  {scl90Summary.positiveItems}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  {scl90Summary.positiveSymptomAvg.toFixed(2)}
                </td>
                <td
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    color: scl90Summary.isPositive ? '#dc3545' : '#28a745',
                  }}
                >
                  {scl90Summary.isPositive ? '筛查阳性' : '筛查阴性'}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* SCL-90 专用汇总表后补结果解读（逐量表手写） */}
      {scl90Summary && (
        <div>
          <div style={sectionTitleStyle}>结果解读</div>
          <div
            style={{
              borderLeft: `5px solid ${levelColor}`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '10px 15px',
              margin: '4px 0 8px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{resultInterpretation}</p>
          </div>
        </div>
      )}

      {/* 5.5 结果解读（通用模板：金赛/VIA/EPQ 有专用解读，跳过；SCL-90 在汇总表后单独插入） */}
      {!kinseyData && !viaData && !epqData && !scl90Summary && (
        <div>
          <div style={sectionTitleStyle}>结果解读</div>
          <div
            style={{
              borderLeft: `5px solid ${levelColor}`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '10px 15px',
              margin: '4px 0 8px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{resultInterpretation}</p>
          </div>
        </div>
      )}

      {/* 6. 临床诊断提示（金赛有专用解读，EPQ 只保留维度分析，均跳过通用） */}
      {!kinseyData && !epqData && (
        <div>
          <div style={sectionTitleStyle}>{reportTpl.diagnosisTitle}</div>
          <div
            style={{
              borderLeft: `5px solid ${PRIMARY_COLOR}`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '10px 15px',
              margin: '4px 0 8px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{safeResultDiagnosis}</p>
          </div>
        </div>
      )}

      {/* 性取向（Kinsey）专用：连续谱可视化 + 双维度对比 */}
      {kinseyData && (
        <div className="report-section">
          <div style={sectionTitleStyle}>性取向连续谱定位</div>
          <div className="chart-block" style={{ margin: '12px auto 8px', textAlign: 'center' }}>
            <div style={{ maxWidth: '520px', margin: '0 auto', width: '100%', height: '200px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={kinseyData.spectrumOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div
              style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: kinseyData.levelInfo.color,
                marginTop: '8px',
                marginBottom: '4px',
              }}
            >
              金赛评分：{kinseyData.kinseyScore} 分 — {kinseyData.levelInfo.level}
            </div>
            <div
              style={{
                fontSize: '12px',
                color: '#666',
                lineHeight: '1.6',
                textAlign: 'center',
                padding: '0 12px',
                marginTop: '6px',
              }}
            >
              性取向是一个从完全异性恋（0分）到完全同性恋（6分）的连续谱，大多数人位于两端之间的某个位置。
            </div>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '20px' }}>倾向维度对比</div>
          <div className="chart-block" style={{ margin: '8px auto 4px', textAlign: 'center' }}>
            <div style={{ maxWidth: '420px', margin: '0 auto', width: '100%', height: '140px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={kinseyData.dualBarOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div
              style={{
                fontSize: '12px',
                color: '#666',
                lineHeight: '1.6',
                textAlign: 'left',
                padding: '0 12px',
                marginTop: '6px',
              }}
            >
              <div style={{ marginBottom: '4px' }}>
                <span style={{ fontWeight: 'bold' }}>异性恋倾向：</span>
                {kinseyData.heteroScore} / {scale.factors?.['异性恋倾向']?.count && (scale.factors['异性恋倾向'].count * 4)}
                分（{Math.round(kinseyData.heteroRatio * 100)}%）— 对异性的浪漫吸引、情感偏好与性吸引力程度
              </div>
              <div>
                <span style={{ fontWeight: 'bold' }}>同性恋倾向：</span>
                {kinseyData.homoScore} / {scale.factors?.['同性恋倾向']?.count && (scale.factors['同性恋倾向'].count * 4)}
                分（{Math.round(kinseyData.homoRatio * 100)}%）— 对同性的浪漫吸引、情感偏好与性吸引力程度
              </div>
            </div>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '20px' }}>结果解读</div>
          <div
            style={{
              borderLeft: `5px solid ${kinseyData.levelInfo.color}`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '10px 15px',
              margin: '4px 0 8px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{kinseyData.levelInfo.diagnosis}</p>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '16px' }}>建议</div>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
              padding: '0 4px',
              marginBottom: '4px',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{kinseyData.levelInfo.suggestion}</p>
          </div>
        </div>
      )}

      {/* VIA性格优势专用报告 */}
      {viaData && (
        <div className="report-section">
          <div style={sectionTitleStyle}>24项性格优势概览</div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 16px',
              justifyContent: 'center',
              margin: '8px 0 12px',
              fontSize: '11px',
              color: '#555',
            }}
          >
            {viaData.virtueGroups.map(g => (
              <div key={g.virtue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '12px',
                    height: '12px',
                    backgroundColor: g.color,
                    borderRadius: '2px',
                  }}
                />
                <span>{g.virtue}（{g.items.length}项）</span>
              </div>
            ))}
          </div>

          <div className="chart-block" style={{ margin: '8px auto 4px', textAlign: 'center' }}>
            <div style={{ maxWidth: '640px', margin: '0 auto', width: '100%', height: '640px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={viaData.barChartOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div
              style={{
                fontSize: '12px',
                color: '#666',
                marginTop: '4px',
                textAlign: 'center',
              }}
            >
              总得分：{viaData.totalScore} / {viaData.maxScore}分
              （得分率 {Math.round((viaData.totalScore / viaData.maxScore) * 100)}%）
            </div>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '20px' }}>您的TOP 5标志性优势</div>
          <div className="chart-block" style={{ margin: '8px auto 4px', textAlign: 'center' }}>
            <div style={{ maxWidth: '500px', margin: '0 auto', width: '100%', height: '220px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={viaData.top5Option}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          </div>

          {/* VIA 结果解读 */}
          <div
            style={{
              borderLeft: `5px solid #38a169`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '10px 15px',
              margin: '12px 0 4px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>
              本次 VIA 性格优势测评总分为 {viaData.totalScore} / {viaData.maxScore} 分，
              得分率 {Math.round((viaData.totalScore / viaData.maxScore) * 100)}%。
              您最突出的标志性优势是
              {viaData.top5.slice(0, 3).map((item, i) => (i === 0 ? `「${item.name}」` : i === viaData.top5.length - 1 || i === 2 ? `和「${item.name}」` : `、「${item.name}」`)).slice(0, 2)}
              等，
              这些优势是您最核心的性格资源。在生活和工作中主动运用这些标志性优势，
              能够帮助您提升幸福感、增强抗逆力并获得更高的成就感。
              建议从日常小事入手，有意识地发挥您的 TOP 优势，逐步将其融入学习、工作与人际关系中。
            </p>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '20px' }}>六大美德汇总</div>
          <div className="chart-block" style={{ margin: '8px auto 4px', textAlign: 'center' }}>
            <div style={{ maxWidth: '420px', margin: '0 auto', width: '100%', height: '320px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={viaData.radarOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div
              style={{
                fontSize: '11px',
                color: '#666',
                marginTop: '4px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px 12px',
                justifyContent: 'center',
              }}
            >
              {viaData.virtueSummary.map(v => (
                <span key={v.name}>
                  {v.name}：{Math.round(v.ratio * 100)}%
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              fontSize: '12px',
              color: '#555',
              lineHeight: '1.7',
              backgroundColor: '#f8fafc',
              padding: '12px 16px',
              borderRadius: '6px',
              marginTop: '8px',
            }}
          >
            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>
              标志性优势说明：
            </div>
            <div>
              标志性优势（Signature Strengths）是您最突出、最常使用、最能给您带来能量和满足感的性格优势。
              在生活和工作中主动运用这些优势，能够显著提升幸福感、投入感和成就感。
              建议将TOP 5优势作为您的核心资源，有意识地在日常场景中发挥它们。
            </div>
          </div>

          <div style={{ ...sectionTitleStyle, marginTop: '20px' }}>24项优势详解</div>
          <div style={{ fontSize: '12px', color: '#555', marginTop: '8px' }}>
            {viaData.virtueGroups.map(group => (
              <div key={group.virtue} style={{ marginBottom: '12px' }}>
                <div
                  style={{
                    fontWeight: 'bold',
                    color: group.color,
                    fontSize: '13px',
                    marginBottom: '6px',
                    borderLeft: `4px solid ${group.color}`,
                    paddingLeft: '8px',
                  }}
                >
                  {group.virtue}
                </div>
                {group.items.map(item => {
                  const level = item.ratio >= 0.8 ? '非常突出' : item.ratio >= 0.6 ? '较为突出' : item.ratio >= 0.4 ? '中等水平' : '有待发展';
                  const levelColor = item.ratio >= 0.8 ? '#28a745' : item.ratio >= 0.6 ? '#52c41a' : item.ratio >= 0.4 ? '#faad14' : '#dc3545';
                  return (
                    <div
                      key={item.name}
                      style={{
                        padding: '6px 10px',
                        marginBottom: '4px',
                        backgroundColor: '#fff',
                        border: '1px solid #e8e8e8',
                        borderRadius: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 'bold', color: '#333' }}>{item.name}</span>
                        <span style={{ color: levelColor, fontWeight: 'bold', fontSize: '11px' }}>
                          {item.score}/{item.maxScore}分 · {level}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#666', marginTop: '2px', lineHeight: '1.5' }}>
                        {item.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6.5 得分梯度图（EPQ 为人格量表，不展示严重程度梯度；Kinsey/VIA 有专用可视化；类型型量表无严重度刻度） */}
      {scoreGaugeOption && !epqData && !kinseyData && !viaData && !isTypeReport && (
        <div className="report-section" style={{ marginBottom: '4px' }}>
          <div className="report-keep-together">
            <div style={sectionTitleStyle}>得分梯度</div>
            <div className="chart-block chart-gauge" style={{ margin: '2px auto 2px', textAlign: 'center' }}>
            <div style={{ maxWidth: '260px', margin: '0 auto', width: '100%', height: '169px' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={scoreGaugeOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div
              style={{
                fontSize: '17px',
                fontWeight: 'bold',
                color: levelColor,
                marginTop: '-10px',
                marginBottom: '0px',
              }}
            >
              {standardScore !== null ? `标准分 ${standardScore} 分` : `总分 ${safeTotalScore} 分`}
            </div>
            <div
              style={{
                fontSize: '15px',
                fontWeight: 'bold',
                color: levelColor,
                marginTop: '0px',
                marginBottom: '2px',
              }}
            >
              {safeResultLevel}
            </div>
            </div>
          </div>
          <div
            className="report-keep-together"
            style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '2px',
              lineHeight: '1.5',
              textAlign: 'left',
              padding: '0 10px',
            }}
          >
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginTop: '4px' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #d9dee5', background: '#f4f5f7', padding: '4px 6px', width: '22%' }}>{reportTpl.levelLabel}</th>
                    <th style={{ border: '1px solid #d9dee5', background: '#f4f5f7', padding: '4px 6px', width: '20%' }}>分数区间</th>
                    <th style={{ border: '1px solid #d9dee5', background: '#f4f5f7', padding: '4px 6px' }}>该等级含义</th>
                  </tr>
                </thead>
                <tbody>
                  {(scale?.scoreRule?.levels ?? []).map((l) => {
                    const active = l.level === safeResultLevel;
                    const meaning = (l.diagnosis || l.interpretation || l.suggestion || '').trim();
                    return (
                      <tr key={`${l.level}-${l.min}`} style={active ? { background: '#fff7f7', fontWeight: 'bold' } : undefined}>
                        <td style={{ border: '1px solid #d9dee5', padding: '4px 6px', textAlign: 'center', color: l.color || '#333' }}>{l.level}</td>
                        <td style={{ border: '1px solid #d9dee5', padding: '4px 6px', textAlign: 'center' }}>{l.min}-{l.max}</td>
                        <td style={{ border: '1px solid #d9dee5', padding: '4px 6px', textAlign: 'left' }}>{meaning || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
      )}

      {/* 7. 维度分析：表格 + 柱状图（EPQ/Kinsey/VIA 有专用报告，跳过通用维度分析） */}
      {(hasValidFactors || singleDimensionRow) && !epqData && !kinseyData && !viaData && (
        <div className="report-section report-section-factors">
          <div className="report-keep-together">
          <div style={sectionTitleStyle}>{reportTpl.factorSectionTitle}</div>
          {typeRadarOption && (
            <div
              className="chart-block chart-radar-persona"
              style={{ margin: '4px auto 6px', textAlign: 'center' }}
            >
              <ReactECharts
                onChartReady={registerChartInstance}
                option={typeRadarOption}
                style={{ height: '360px', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
              <div style={{ fontSize: '11.5px', color: '#718096', marginTop: '-4px' }}>
                雷达图显示各维度在本量表上的偏好强度（占该维度题数的百分比），越靠外表示该维度偏好越明显。
              </div>
            </div>
          )}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '8px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '8%',
                  }}
                >
                  序号
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    width: '28%',
                  }}
                >
                  {reportTpl.factorNameLabel}
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '14%',
                  }}
                >
                  {reportTpl.factorScoreLabel}
                </th>
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '18%',
                  }}
                >
                  {reportTpl.factorAvgLabel}
                </th>
                {hasFactorNormText && (
                  <th
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      backgroundColor: TABLE_HEAD_BG,
                      padding: '6px 4px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                      width: '16%',
                    }}
                  >
                    参考常模
                  </th>
                )}
                <th
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    backgroundColor: TABLE_HEAD_BG,
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    width: '16%',
                  }}
                >
                  {reportTpl.factorLevelLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {!hasValidFactors && singleDimensionRow && (
                <tr>
                  <td
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      padding: '4px 4px',
                      textAlign: 'center',
                    }}
                  >
                    1
                  </td>
                  <td
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      padding: '4px 6px',
                      textAlign: 'left',
                    }}
                  >
                    {singleDimensionRow.name}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      padding: '4px 4px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {Number.isInteger(singleDimensionRow.raw)
                      ? singleDimensionRow.raw
                      : singleDimensionRow.raw.toFixed(1)}
                  </td>
                  <td
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      padding: '4px 4px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {singleDimensionRow.avg === null ? '—' : singleDimensionRow.avg.toFixed(2)}
                  </td>
                  {hasFactorNormText && (
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 4px',
                        textAlign: 'center',
                        color: '#666',
                      }}
                    >
                      -
                    </td>
                  )}
                  <td
                    style={{
                      border: `1px solid ${BORDER_COLOR}`,
                      padding: '4px 4px',
                      textAlign: 'center',
                      color: singleDimensionRow.color,
                      fontWeight: 'bold',
                    }}
                  >
                    {singleDimensionRow.level}
                  </td>
                </tr>
              )}
              {hasValidFactors && displayFactorEntries.map(([name, factor], idx: number) => {
                const rawScore = factorScores[name] ?? 0;
                const count = factor?.count || 1;
                // SCL-90 的 factorScores 存的是各因子均分（原始分/题目数），
                // 表格“原始分”列需还原为因子原始总分，否则会显示成 5 而不是 50。
                const displayRawScore =
                  scale.specialReport === 'scl90'
                    ? Math.round(rawScore * count)
                    : rawScore;
                const avgScore =
                  factor?.norm !== undefined ||
                  scale.averageScore ||
                  scale.scoreRule.factorCutOff !== undefined
                    ? rawScore
                    : rawScore / count;
                const sd = factor ? extractNormSd(factor) : '';
                const typeDim = isTypeReport
                  ? typeReportData?.dimensions.find((d) => d.name === name)
                  : undefined;
                const normText = factor?.normText || '-';
                const sev = scale.key === 'mdq'
                  ? {
                      level: rawScore > 0 ? '阳性' : '阴性',
                      color: rawScore > 0 ? '#dc3545' : '#28a745',
                    }
                  : scale.averageScore
                    ? (() => {
                        const level = findLevel(rawScore, scale.scoreRule.levels ?? []);
                        return { level: level.level, color: level.color || getLevelColor(level.level) };
                      })()
                    : getFactorSeverity(
                        name,
                        rawScore,
                        scale.factors,
                        scale.scoreRule.factorCutOff,
                        scale.optionType,
                      );
                return (
                  <tr key={name}>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 4px',
                        textAlign: 'center',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 6px',
                        textAlign: 'left',
                      }}
                    >
                      {name}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                      }}
                    >
                      {isTypeReport
                        ? Number.isInteger(rawScore)
                          ? rawScore
                          : rawScore.toFixed(1)
                        : Number.isInteger(displayRawScore)
                          ? displayRawScore
                          : displayRawScore.toFixed(1)}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 4px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                      }}
                    >
                      {isTypeReport
                        ? count > 0
                          ? `${Math.round((rawScore / count) * 100)}%`
                          : '—'
                        : factor?.norm !== undefined ||
                            scale.scoreRule.factorCutOff !== undefined
                          ? rawScore.toFixed(2)
                          : avgScore.toFixed(2)}
                    </td>
                    {hasFactorNormText && (
                      <td
                        style={{
                          border: `1px solid ${BORDER_COLOR}`,
                          padding: '4px 4px',
                          textAlign: 'center',
                          color: '#666',
                        }}
                      >
                        {normText}
                      </td>
                    )}
                    <td
                      style={{
                        border: `1px solid ${BORDER_COLOR}`,
                        padding: '4px 4px',
                        textAlign: 'center',
                        color: isTypeReport ? '#1a56db' : sev.color,
                        fontWeight: 'bold',
                      }}
                    >
                      {isTypeReport ? typeDim?.preference || '—' : sev.level}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>

          {/* 维度分析柱状图（类型型量表改用上方人格剖析雷达图，不再用症状柱状图） */}
          {chartOption && !isTypeReport && (
            <div className="chart-block chart-bar-factors" style={{ margin: '4px 0 8px', textAlign: 'center' }}>
              <ReactECharts
                onChartReady={registerChartInstance}
                option={chartOption}
                style={{ height: scl90ChartHeight, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          )}
        </div>
      )}

      {/* 各条目得分分布（小题量量表） */}
      {itemScoreOption && (
        <div className="report-section report-keep-together">
          <div style={sectionTitleStyle}>条目得分分布</div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: '12px',
              margin: '4px 0 8px',
            }}
          >
            <div
              className="chart-block chart-item-scores"
              style={{ flex: '2 1 320px', minWidth: 0, textAlign: 'center' }}
            >
              <ReactECharts
                 onChartReady={registerChartInstance}
                 option={itemScoreOption}
                 style={{ height: itemScoreChartHeight, width: '100%' }}
                 opts={{ renderer: 'canvas' }}
               />
               <div
                 style={{
                   fontSize: '11px',
                   color: '#888',
                   textAlign: 'center',
                   marginTop: '2px',
                 }}
               >
                 {isBinaryItemScale
                   ? '柱色：绿-答对 / 红-答错'
                   : scale.optionType === 'yesno'
                     ? '虚线为中等分参考线；柱色：绿-阴性 / 红-阳性'
                     : '虚线为中等分参考线；柱色：绿-低分 / 黄-中等 / 红-高分'}
               </div>
             </div>
            {itemSeverityOption && (
              <div
                className="chart-block chart-item-severity"
                style={{ flex: '1 1 260px', minWidth: 0, textAlign: 'center', padding: '12px' }}
              >
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '4px',
                  }}
                >
                  得分等级占比
                </div>
                 <ReactECharts
                   option={itemSeverityOption}
                   style={{ height: 280, width: '100%' }}
                   opts={{ renderer: 'canvas' }}
                 />
              </div>
             )}
           </div>
            {itemDistributionInterpretation && (
              <div
                style={{
                  fontSize: '13px',
                  lineHeight: '1.8',
                  color: '#4a5568',
                  marginTop: '4px',
                 padding: '10px 14px',
                 backgroundColor: '#f7fafc',
                 borderRadius: '6px',
                 borderLeft: '3px solid #2b6cb0',
                 textAlign: 'justify',
               }}
             >
               <span style={{ fontWeight: 'bold', color: '#2b6cb0' }}>结果解读：</span>
               {itemDistributionInterpretation}
             </div>
           )}
         </div>
       )}

      {/* 8. 症状描述段落 */}
      {record.symptomDescription && (
        <div className="report-section">
          <div style={sectionTitleStyle}>症状描述</div>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.8',
              textIndent: '2em',
              margin: '8px 0',
              textAlign: 'justify',
              color: '#333',
            }}
          >
            <p style={{ margin: 0 }}>{record.symptomDescription || ''}</p>
          </div>
        </div>
      )}

      {/* 9. 专业建议（纯文本，无背景色；金赛有专用建议，跳过通用） */}
      {!kinseyData && (
        <div className="report-section">
          <div style={sectionTitleStyle}>专业建议</div>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.8',
              textIndent: '2em',
              marginBottom: '20px',
              textAlign: 'justify',
              color: '#333',
            }}
          >
            <p style={{ margin: 0 }}>{suggestionText}</p>
          </div>
        </div>
      )}

      {/* 9.1 题本来源标注（仅补齐题本的外部公开版量表显示） */}
      {scale.sourceNote && (
        <div className="report-section">
          <div style={sectionTitleStyle}>题本来源</div>
          <div
            style={{
              fontSize: '13px',
              lineHeight: '1.8',
              textIndent: '2em',
              marginBottom: '20px',
              textAlign: 'justify',
              color: '#4a5568',
            }}
          >
            <p style={{ margin: 0 }}>{scale.sourceNote}</p>
          </div>
        </div>
      )}

      {!hideFooter && (
        <div className="report-section report-footer">
        <div
          className="report-sign-row"
          style={{
            borderTop: `1px solid ${BORDER_COLOR}`,
            marginTop: '20px',
            paddingTop: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '13px',
            lineHeight: 1.4,
            color: '#333',
            minHeight: '52px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            <span style={{ fontSize: '13px', lineHeight: 1.2, whiteSpace: 'nowrap' }}>{footerLabels.left}：</span>
            {editable ? (
              <div style={{ minHeight: '48px', minWidth: '120px', display: 'flex', alignItems: 'center' }}>
                <DoctorSignature
                  doctorName={testerSignName}
                  showImage={!!testerSignName}
                  editable
                  buttonMode
                  label={footerLabels.leftPicker}
                  personKind={assessor === 'nurse' ? 'nurse' : 'doctor'}
                  onSelect={(doc) => {
                    if (onTesterChange) onTesterChange(doc.name);
                    else onSignChange?.(doc.name);
                  }}
                  onRevoke={() => {
                    if (onTesterChange) onTesterChange(null);
                    else onSignChange?.(null);
                  }}
                />
              </div>
            ) : (
              <div style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }}>
                {testerSignName ? (
                  <Image src={getDoctorSignature(testerSignName)} alt="签名" style={{ maxHeight: '44px', maxWidth: '180px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', backgroundImage: 'none' }} />
                ) : (
                  <span style={{ fontSize: '12px', color: '#999' }}>未签</span>
                )}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', lineHeight: 1.2, whiteSpace: 'nowrap' }}>{footerLabels.right}：</span>
            {editable ? (
              <div style={{ minHeight: '48px', minWidth: '120px', display: 'flex', alignItems: 'center' }}>
                <DoctorSignature
                  doctorName={reviewerSignName}
                  showImage={!!reviewerSignName}
                  editable
                  buttonMode
                  label={footerLabels.rightPicker}
                  personKind={assessor === 'nurse' ? 'nurse' : 'doctor'}
                  onSelect={(doc) => {
                    if (onReviewerChange) onReviewerChange(doc.name);
                    else onSignChange?.(doc.name);
                  }}
                  onRevoke={() => {
                    if (onReviewerChange) onReviewerChange(null);
                    else onSignChange?.(null);
                  }}
                />
              </div>
            ) : (
              <div style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }}>
                {reviewerSignName ? (
                  <Image src={getDoctorSignature(reviewerSignName)} alt="签名" style={{ maxHeight: '44px', maxWidth: '180px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', backgroundImage: 'none' }} />
                ) : (
                  <span style={{ fontSize: '12px', color: '#999' }}>未签</span>
                )}
              </div>
            )}
          </div>
          <div className="report-sign-date" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
            报告日期：{formatChineseDate(safeCreatedAt)}
          </div>
        </div>

        {/* 底部注释 */}
        <div
          className="report-note"
          style={{
            fontSize: '11px',
            textAlign: 'center',
            marginTop: '12px',
            color: '#666',
            lineHeight: '1.4',
          }}
        >
          注：本报告仅为心理测评参考，不构成最终临床诊断，异常请立即前往正规精神科/心理科就诊
        </div>
        </div>
      )}
    </div>
  );
};

export default ReportContent;
