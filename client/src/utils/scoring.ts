import type { ScaleConfig, ScoreLevel } from '@client/src/data/scales';
import { buildTypeResult, isTypeScale } from './scale-type-report';

export interface ScoringResult {
  totalScore: number;
  /** 真实总粗分（未做标准分转换）；SDS/SAS 等量表与 totalScore（标准分）分离展示 */
  rawScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  scl90Extra?: {
    totalAvg: number;
    positiveItems: number;
    positiveSymptomAvg: number;
  };
  mdqExtra?: {
    symptomScore: number;
    simultaneous: boolean;
    impairmentLevel: number;
    positive: boolean;
  };
}

/**
 * 判断答卷是否已答满：长度不足、含 null/undefined 均视为未完成。
 * 未完成历史答卷不再按通用算法补算，避免把空答案当成首选项而生成误导性等级。
 */
export function isAnswerSetComplete(scale: ScaleConfig, answers: unknown): boolean {
  if (!Array.isArray(answers)) return false;
  const expected = scale.total || answers.length;
  if (expected > 0 && answers.length < expected) return false;
  return answers.every((v) => v !== null && v !== undefined && typeof v === 'number');
}

/**
 * 通用计分函数
 * @param scale 量表配置
 * @param answers 答案数组（选项索引）
 * @param gender 性别（EPQ 等量表需要）
 * @returns 计分结果
 */
export function calculateScore(
  scale: ScaleConfig,
  answers: number[],
  gender?: string,
): ScoringResult {
  // 1. 计算每题的得分（考虑反向计分、item 类型等）
  const itemScores: number[] = computeItemScores(scale, answers);

  // 真实总粗分（不做标准分转换），供报告"总粗分"列展示。
  // MDQ 前 13 题为症状计数，第 14/15 题为同时发生与功能影响，不计入总分；
  // 否则会出现报告总分 16、结果解读 13 的口径冲突。
  let rawScore = scale.key === 'mdq'
    ? itemScores.slice(0, 13).reduce((sum, s) => sum + s, 0)
    : itemScores.reduce((sum, s) => sum + s, 0);

  // SDQ：总分只计 4 个困难维度（20 题，0-40），亲社会行为 5 题单列不并入总分，
  // 否则 25 题满分 50 会超出 0-40 的分级区间。
  if (scale.key === 'sdq') {
    const SDQ_PROSOCIAL = [0, 3, 8, 16, 20];
    rawScore = itemScores.reduce((sum, s, i) => (SDQ_PROSOCIAL.includes(i) ? sum : sum + s), 0);
  }

  // 均分制量表（如 GIDYQ-AA）：等级按题目均分判定，因子表仍保留因子总分供页面换算均分。
  const scoreCount = answers.length || scale.total || 1;
  if (scale.averageScore) {
    rawScore = rawScore / scoreCount;
  }

  // 2. 计算总分
  let totalScore: number;
  let mdqExtra: ScoringResult['mdqExtra'];
  if (scale.key === 'mdq') {
    // MDQ 标准计分：
    // 第一部分 13 题（索引 0-12）：选"是"=1 分
    // 第14题（索引 13）：症状是否同时发生（是=1，否=0）
    // 第15题（索引 14）：功能影响程度（0=无影响, 1=轻微, 2=中度, 3=严重）
    // 阳性标准：症状≥7 且 同时发生=是 且 功能影响≥中度
    const symptomScore = itemScores.slice(0, 13).reduce((sum, s) => sum + s, 0);
    const simultaneous = itemScores[13] === 1;
    const impairmentLevel = itemScores[14] ?? 0;
    const positive = symptomScore >= 7 && simultaneous && impairmentLevel >= 2;
    totalScore = symptomScore;
    mdqExtra = {
      symptomScore,
      simultaneous,
      impairmentLevel,
      positive,
    };
  } else if (scale.specialReport === 'scl90') {
    totalScore = itemScores.reduce((sum, s) => sum + s, 0);
  } else if (scale.specialReport === 'epq') {
    // EPQ 总分不用于等级判定，用各因子分
    totalScore = itemScores.reduce((sum, s) => sum + s, 0);
  } else if (scale.scoreRule?.toStandard && scale.key !== 'mmpi') {
    // SDS/SAS 等有标准分转换；MMPI 见下方专项分支（按各临床量表 T 分）
    totalScore = applyToStandard(rawScore, scale.scoreRule.toStandard, answers.length || scale.total);
  } else {
    totalScore = rawScore;
  }

  // 3. 计算各维度分数
  const factorScores: Record<string, number> = computeFactorScores(
    scale,
    itemScores,
    gender,
  );

  // MMPI 特殊处理：10 个临床量表各自换算 T 分（二项分布近似常模），
  // 总体 T 取临床量表最高分；效度量表（Q/L/F/K）不参与等级判定。
  // 旧做法用“总粗分/总题数”折算，61 题满分只到 T=60，导致“临床显著异常(≥70)”永远命中不了。
  if (scale.key === 'mmpi') {
    const CLINICAL = [
      '疑病Hs',
      '抑郁D',
      '癔症Hy',
      '病态人格Pd',
      '男性化-女性化Mf',
      '偏执Pa',
      '精神衰弱Pt',
      '精神分裂Sc',
      '轻躁狂Ma',
      '社会内向Si',
    ];
    let maxT = 0;
    for (const name of CLINICAL) {
      const raw = factorScores[name];
      if (typeof raw !== 'number') continue;
      const count = scale.factors?.[name]?.count ?? 5;
      const sd = 0.5 * Math.sqrt(Math.max(1, count));
      const t = 50 + (10 * (raw - count * 0.5)) / sd;
      maxT = Math.max(maxT, t);
    }
    if (maxT > 0) totalScore = Math.round(maxT);
  }

  // MDQ 特殊处理：将功能影响等级写入因子分
  if (scale.key === 'mdq' && mdqExtra) {
    factorScores['症状同时发生'] = mdqExtra.simultaneous ? 1 : 0;
    factorScores['功能影响程度'] = mdqExtra.impairmentLevel;
  }

  // 4. SCL-90 额外指标
  let scl90Extra: ScoringResult['scl90Extra'];
  if (scale.specialReport === 'scl90') {
    /* 中国版 SCL-90 为 1-5 分，"阳性项目"指 ≥2 分（轻度及以上），
       不能把"无(1分)"也算成阳性，否则阳性项目数恒为 90。 */
    const positiveItems = itemScores.filter((s) => s >= 2).length;
    const positiveSum = itemScores
      .filter((s) => s >= 2)
      .reduce((sum, s) => sum + s, 0);
    scl90Extra = {
      totalAvg: totalScore / 90,
      positiveItems,
      positiveSymptomAvg: positiveItems > 0 ? positiveSum / positiveItems : 0,
    };
  }

  // 5. 等级判定
  let level: ScoreLevel;
  if (scale.key === 'mdq' && mdqExtra?.positive) {
    // MDQ 阳性：症状≥7 + 同时发生 + 功能影响≥中度，三条件同时满足
    const impairmentText = ['无影响', '轻微', '中度', '严重'][mdqExtra.impairmentLevel] ?? '无影响';
    level = {
      min: 7,
      max: 13,
      level: '筛查阳性',
      color: '#c53030',
      diagnosis:
        `本次双相情感障碍筛查结果为阳性。您报告了 ${mdqExtra.symptomScore} 项躁狂/轻躁狂症状，症状同时发生，且功能影响程度为${impairmentText}，达到双相谱系障碍的阳性筛查标准。`,
      suggestion:
        '建议尽快前往正规医院精神科/心理科就诊，进行专业的临床评估和诊断。双相情感障碍是可治疗的疾病，早识别早干预有助于改善长期预后。请避免自行诊断或用药。',
    };
  } else {
    level = findLevel(totalScore, scale.scoreRule?.levels ?? []);
  }

  // SCL-90 就高对齐：总分落在阴性档，但任一因子均分≥factorCutOff 或阳性项目数≥positiveCutOff 时，
  // 不得判为"筛查阴性"，至少提升到最低阳性档，并在结论中点名阳性因子，避免总分口径掩盖因子阳性。
  if (scale.specialReport === 'scl90') {
    const factorCut = scale.scoreRule?.factorCutOff ?? 2;
    const positiveFactorNames = Object.entries(factorScores)
      .filter(([, v]) => typeof v === 'number' && v >= factorCut)
      .map(([k]) => k);
    const positiveItems = itemScores.filter((s) => s >= 2).length;
    const posCut = scale.scoreRule?.positiveCutOff ?? 43;
    const totalCut = scale.scoreRule?.cutOff ?? 160;
    const sclPositive =
      totalScore >= totalCut || positiveItems >= posCut || positiveFactorNames.length > 0;
    if (sclPositive && level.level === '筛查阴性') {
      const mild = (scale.scoreRule?.levels ?? []).find((l) => l.level.includes('轻度'));
      if (mild) {
        const facText =
          positiveFactorNames.length > 0
            ? `；阳性因子：${positiveFactorNames.join('、')}（因子分≥2）`
            : '';
        level = {
          ...mild,
          diagnosis: `本次测评存在阳性表现${facText}，提示相应维度可能存在症状困扰。总分分级只反映整体症状负荷，各维度严重程度请以下方因子分分析为准；SCL-90 为筛查工具而非诊断工具，若症状持续或加重建议进一步专业评估。`,
        };
      }
    }
  }

  // 类型型量表（MBTI/大五/DISC/九型/16PF/气质等）：结论必须是人格类型或维度特质，
  // 严禁套用「轻度/中度/重度 + 症状严重 + 建议精神科就诊」的症状严重度口径。
  if (isTypeScale(scale)) {
    const typeResult = buildTypeResult(scale, factorScores);
    level = {
      min: 0,
      max: Math.max(1, Math.round(scale.scoreRule?.maxScore ?? rawScore ?? 1)),
      level: typeResult.level,
      color: '#3182ce',
      diagnosis: typeResult.diagnosis,
      suggestion: typeResult.suggestion,
    };
  }

  return {
    totalScore,
    rawScore,
    factorScores,
    resultLevel: level.level,
    resultDiagnosis: level.diagnosis,
    resultSuggestion: level.suggestion,
    symptomDescription: level.symptom,
    scl90Extra,
    mdqExtra,
  };
}

/**
 * 计算每题得分
 */
function computeItemScores(scale: ScaleConfig, answers: number[]): number[] {
  const itemScores: number[] = [];
  const reverseSet = new Set(scale.reverse ?? []);

  for (let i = 0; i < answers.length; i++) {
    const rawIdx = answers[i];
    // 残缺作答（null/undefined/非数字）按未答 0 分处理，避免 NaN 污染总分与因子分
    const answerIndex = typeof rawIdx === 'number' && Number.isFinite(rawIdx) ? rawIdx : 0;
    let score: number;

    if (scale.optionType === 'item' && scale.items?.[i]) {
      // item 类型：每题独立选项和分值
      const option = scale.items[i].options?.[answerIndex];
      score = option?.score ?? 0;
    } else if (scale.optionType === 'yesno') {
      /* yesno 类型：答“是”=1 分，答“否”=0 分；反向题（正向措辞）反之。
         关键：不能按固定下标 1 当作“是”——MMPI 的 options 是 ['是','否']，
         其余量表是 ['否','是']，按固定下标会把 MMPI 全部答“是”算成 0 分，
         表现为“全选是却一个维度都不异常”。这里按选项文字判定“是”的下标。 */
      const yesIndex = (scale.options ?? []).findIndex((opt) => String(opt).trim() === '是');
      const positiveIndex = yesIndex >= 0 ? yesIndex : 1;
      score = answerIndex === positiveIndex ? 1 : 0;
      if (reverseSet.has(i)) score = 1 - score;
    } else if (typeof scale.optionType === 'number') {
      // 标准 Likert 量表，判断 0-based 还是 1-based 计分：
      // - 1-based: score = answerIndex + 1（如 SCL-90 中国版 1-5、SDS/SAS 1-4）
      // - 0-based: score = answerIndex（如 PHQ-9/GAD-7 0-3、部分他评 0-4）
      // 优先看显式 oneBased；其次有 reverse + toStandard 判 1-based；
      // 最后用分档最高分反推：1-based 满分=total×optionType，0-based 满分=total×(optionType-1)。
      const isOneBased = isOneBasedScoring(scale);
      score = isOneBased ? answerIndex + 1 : answerIndex;

      // 反向计分
      // 0-based：max = optionType - 1，min = 0，反向 = max - score
      // 1-based：max = optionType，min = 1，反向 = max + min - score = optionType + 1 - score
      if (reverseSet.has(i)) {
        const reverseMax = isOneBased
          ? (scale.optionType as number) + 1
          : (scale.optionType as number) - 1;
        score = reverseMax - score;
      }
    } else {
      score = answerIndex;
    }

    itemScores.push(score);
  }

  return itemScores;
}

/**
 * 判断是否为 1-based 计分
 * - 显式 oneBased 优先；其次 optionType=4 且有 reverse + toStandard → 1-based（SDS/SAS 等）
 * - 再用分档最高分反推满分落在 1-based 还是 0-based 区间
 *
 * 注意：PHQ-9/GAD-7/EPDS 虽是 4 选项但为 0-based（0-3 分），无 reverse；
 * HCL-32 是 2 选项（是/否），0/1 计分。
 */
function isOneBasedScoring(scale: ScaleConfig): boolean {
  if (scale.oneBased === true) return true;
  if (scale.oneBased === false) return false;
  if (
    typeof scale.optionType === 'number' &&
    scale.reverse &&
    scale.reverse.length > 0 &&
    scale.scoreRule?.toStandard
  ) {
    return true;
  }

  /* 未显式声明时，用分档最高分反推分值基：
     1-based 满分 = total × optionType；0-based 满分 = total × (optionType - 1)。
     例：SCL-90 中国版为 1-5 分（90~450），SSRS 为 1-4 分（10~40），均由此纠正。 */
  if (typeof scale.optionType === 'number' && scale.scoreRule?.levels?.length) {
    const total = scale.total || 0;
    const maxLevel = Math.max(...scale.scoreRule.levels.map((l) => l.max));
    const oneBasedMax = total * scale.optionType;
    const zeroBasedMax = total * (scale.optionType - 1);
    const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(2, Math.round(b * 0.03));
    if (near(maxLevel, oneBasedMax) && !near(maxLevel, zeroBasedMax)) return true;
    if (near(maxLevel, zeroBasedMax) && !near(maxLevel, oneBasedMax)) return false;
  }

  return false;
}

/**
 * 计算各维度分数
 */
function computeFactorScores(
  scale: ScaleConfig,
  itemScores: number[],
  gender?: string,
): Record<string, number> {
  const result: Record<string, number> = {};

  if (!scale.factors && !scale.scoring) {
    return result;
  }

  // EPQ 特殊计分
  if (scale.scoring && scale.specialReport === 'epq') {
    for (const [factorKey, factorScoring] of Object.entries(scale.scoring)) {
      let score = 0;
      // 正向题：答"是"(1) 得分（索引按 1-based 题号存储，需 -1）
      for (const idx of factorScoring.positive) {
        if (itemScores[idx - 1] === 1) score += 1;
      }
      // 反向题：答"否"(0) 得分
      for (const idx of factorScoring.reverse) {
        if (itemScores[idx - 1] === 0) score += 1;
      }

      // 如果有常模，计算 T 分
      if (scale.norms) {
        const normKey = gender === '女' ? 'female' : 'male';
        const norm = scale.norms[normKey]?.[factorKey];
        if (norm) {
          // T = 50 + 10 * (X - M) / SD
          const tScore = 50 + (10 * (score - norm.m)) / norm.sd;
          result[factorKey] = Math.round(tScore * 10) / 10;
          continue;
        }
      }
      result[factorKey] = score;
    }
    return result;
  }

  // 通用维度计分
  if (scale.factors) {
    for (const [factorName, factor] of Object.entries(scale.factors)) {
      if (!factor.index) continue;
      const factorItemScores: number[] = [];
      for (const idx of factor.index) {
        if (idx < 0 || idx >= itemScores.length) {
          // 索引越界：答案数不足或因子配置有误，记 0 并跳过
          factorItemScores.push(0);
          continue;
        }
        const score = itemScores[idx];
        factorItemScores.push(typeof score === 'number' && Number.isFinite(score) ? score : 0);
      }
      const sum = factorItemScores.reduce((s, v) => s + v, 0);
      const factorCount = factor.count || factorItemScores.length || 1;

      // 有 norm 字段的用均分（如 SCL-90 各因子）；均分制量表因子同样按均分展示。
      if (scale.averageScore || factor.norm !== undefined) {
        result[factorName] = Math.round((sum / factorCount) * 100) / 100;
      } else {
        result[factorName] = sum;
      }
    }
  }

  return result;
}

/**
 * 标准分转换
 */
function applyToStandard(raw: number, toStandard: string, count?: number): number {
  try {
    const fn = new Function(`return ${toStandard}`)();
    if (typeof fn === 'function') {
      const out = fn(raw, count);
      return Number.isFinite(out) ? out : raw;
    }
    return raw;
  } catch {
    return raw;
  }
}

/**
 * 根据总分查找等级
 */
export function findLevel(totalScore: number, levels: ScoreLevel[]): ScoreLevel {
  for (const level of levels) {
    if (totalScore >= level.min && totalScore <= level.max) {
      return level;
    }
  }
  if (!levels.length) {
    return { min: 0, max: 0, level: '', diagnosis: '', suggestion: '' };
  }
  /* 区间外兜底：先判断分档是“低分→高分”还是“高分→低分”排列，
     避免低于最低档时被误判成最后一档（低分正常者被报成重度）。 */
  const ascending = levels[0].min <= levels[levels.length - 1].min;
  const allMin = Math.min(...levels.map((l) => l.min));
  const allMax = Math.max(...levels.map((l) => l.max));
  if (totalScore < allMin) return ascending ? levels[0] : levels[levels.length - 1];
  if (totalScore > allMax) return ascending ? levels[levels.length - 1] : levels[0];
  return levels[levels.length - 1];
}
