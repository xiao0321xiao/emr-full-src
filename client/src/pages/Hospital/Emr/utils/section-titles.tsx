import { useEffect, useRef, useState } from 'react';

// ============================================================
// 中英文映射表（全覆盖：二级 / 三级 / 四级）
// ============================================================

export const SECTION_EN_MAP: Record<string, string> = {
  // 一级标题（住院文书）
  '入院记录': 'ADMISSION RECORD',
  '再入院记录': 'READMISSION RECORD',
  '首次病程记录': 'FIRST COURSE RECORD',
  '日常病程记录': 'DAILY PROGRESS NOTE',
  '上级医师查房记录': 'SENIOR PHYSICIAN WARD ROUND RECORD',
  '术前小结': 'PREOPERATIVE SUMMARY',
  '术后首次病程记录': 'FIRST POSTOPERATIVE NOTE',
  '疑难病例讨论': 'DIFFICULT CASE DISCUSSION',
  '疑难病例讨论记录': 'DIFFICULT CASE DISCUSSION RECORD',
  '交接班记录': 'HANDOVER RECORD',
  '转科记录': 'TRANSFER RECORD',
  '手术记录': 'OPERATION RECORD',
  '麻醉记录': 'ANESTHESIA RECORD',
  '出院小结': 'DISCHARGE SUMMARY',
  '死亡记录': 'DEATH RECORD',
  '死亡病例讨论记录': 'DEATH CASE DISCUSSION RECORD',
  '住院病历首页': 'INPATIENT MEDICAL RECORD HOME PAGE',
  '会诊单': 'CONSULTATION SHEET',
  '转诊单': 'REFERRAL FORM',

  // 一级标题（门诊）
  '门诊病历': 'OUTPATIENT MEDICAL RECORD',
  '门（急）诊病历': 'OUTPATIENT MEDICAL RECORD',
  '心理门诊病历': 'PSYCHOLOGICAL OUTPATIENT RECORD',
  '门诊处方笺': 'OUTPATIENT PRESCRIPTION',
  '新建门诊病历': 'NEW OUTPATIENT RECORD',

  // 一级标题（知情同意书）
  '手术知情同意书': 'SURGICAL INFORMED CONSENT',
  '麻醉知情同意书': 'ANESTHESIA INFORMED CONSENT',
  '特殊检查治疗知情同意书': 'SPECIAL PROCEDURE INFORMED CONSENT',
  '自费项目知情同意书': 'SELF-PAY ITEMS INFORMED CONSENT',
  '病危病重通知书': 'CRITICAL CONDITION NOTICE',
  '麻醉药品和精神药品院外使用知情同意书': 'NARCOTICS OUTPATIENT USE INFORMED CONSENT',
  '非自愿住院通知书': 'INVOLUNTARY HOSPITALIZATION NOTICE',
  '住院须知': 'ADMISSION NOTICE',
  '入院告知': 'ADMISSION NOTICE',
  '住院须知/入院告知': 'ADMISSION NOTICE',
  '知情同意书': 'INFORMED CONSENT',

  // 一级标题（量表报告）
  '症状自评量表 SCL-90': 'SYMPTOM CHECKLIST 90',
  'SCL-90 症状自评量表': 'SYMPTOM CHECKLIST 90',
  '抑郁自评量表 SDS': 'SELF-RATING DEPRESSION SCALE',
  '焦虑自评量表 SAS': 'SELF-RATING ANXIETY SCALE',
  '倍克拉范森躁狂量表 BRMS': 'BECCH-RAFAELSEN MANIA RATING SCALE',
  '阳性症状评定量表 SAPS': 'SCALE FOR ASSESSMENT OF POSITIVE SYMPTOMS',
  '日常生活能力量表 ADL': 'ACTIVITY OF DAILY LIVING SCALE',
  '副反应量表 TESS': 'TREATMENT EMERGENT SYMPTOM SCALE',
  '汉密尔顿抑郁量表 HRSD': 'HAMILTON DEPRESSION RATING SCALE',
  '汉密尔顿焦虑量表 HAMA': 'HAMILTON ANXIETY RATING SCALE',
  '心境障碍问卷 MDQ': 'MOOD DISORDER QUESTIONNAIRE',
  '自杀意念量表 SSI': 'SCALE FOR SUICIDAL IDEATION',
  '创伤后应激障碍检查表 PCL-5': 'PTSD CHECKLIST FOR DSM-5',
  '军人心理应激自评问卷 MSSMHS': 'MILITARY STRESS SELF-RATING QUESTIONNAIRE',
  '患者健康问卷 PHQ-9': 'PATIENT HEALTH QUESTIONNAIRE 9',
  '广泛性焦虑量表 GAD-7': 'GENERALIZED ANXIETY DISORDER 7',
  '爱丁堡产后抑郁量表 EPDS': 'EDINBURGH POSTNATAL DEPRESSION SCALE',
  '轻躁狂自评量表 HCL-32': 'HYPOMANIA CHECKLIST 32',
  '艾森克人格问卷 EPQ': 'EYSENCK PERSONALITY QUESTIONNAIRE',
  '智力测验 IQ': 'INTELLIGENCE QUOTIENT TEST',
  '金赛性学调查': 'KINSEY SEXUALITY STUDY',
  '社会功能缺陷筛选量表 SDSS': 'SOCIAL DISABILITY SCREENING SCHEDULE',
  '简明精神症状评定量表 PANSS': 'POSITIVE AND NEGATIVE SYNDROME SCALE',
  '阳性与阴性症状量表 PANSS': 'POSITIVE AND NEGATIVE SYNDROME SCALE',
  '简易精神状态检查 MMSE': 'MINI-MENTAL STATE EXAMINATION',
  '蒙特利尔认知评估 MoCA': 'MONTREAL COGNITIVE ASSESSMENT',
  '心理测评报告单': 'PSYCHOLOGICAL ASSESSMENT REPORT',

  // 二级标题
  '病历特点': 'CASE FEATURES',
  '初步诊断': 'INITIAL DIAGNOSIS',
  '诊断依据': 'DIAGNOSTIC BASIS',
  '鉴别诊断': 'DIFFERENTIAL DIAGNOSIS',
  '诊疗计划': 'TREATMENT PLAN',
  '基本信息': 'BASIC INFORMATION',
  '医护团队': 'MEDICAL TEAM',
  '安全告知': 'SAFETY NOTICE',
  '医疗告知': 'MEDICAL NOTICE',
  '费用告知': 'FEE NOTICE',
  '主诉': 'CHIEF COMPLAINT',
  '现病史': 'HISTORY OF PRESENT ILLNESS',
  '既往史': 'PAST MEDICAL HISTORY',
  '个人史': 'PERSONAL HISTORY',
  '家族史': 'FAMILY HISTORY',
  '体格检查': 'PHYSICAL EXAMINATION',
  '精神检查': 'MENTAL STATUS EXAMINATION',
  '辅助检查': 'AUXILIARY EXAMINATION',
  '诊断': 'DIAGNOSIS',
  '治疗意见': 'TREATMENT ADVICE',
  '转诊原因与目的': 'REASON AND PURPOSE OF REFERRAL',
  '病情摘要': 'SUMMARY OF CONDITION',
  '出院医嘱': 'DISCHARGE INSTRUCTIONS',
  '病例分型': 'CASE CLASSIFICATION',
  '入院诊断': 'ADMISSION DIAGNOSIS',
  '出院诊断': 'DISCHARGE DIAGNOSIS',
  '手术名称': 'OPERATION NAME',
  '麻醉方式': 'ANESTHESIA METHOD',
  '手术经过': 'OPERATIVE COURSE',
  '术中诊断': 'INTRAOPERATIVE DIAGNOSIS',
  '术后诊断': 'POSTOPERATIVE DIAGNOSIS',
  '术后处理': 'POSTOPERATIVE MANAGEMENT',
  '抢救措施': 'RESUSCITATION MEASURES',
  '死亡原因': 'CAUSE OF DEATH',
  '死亡诊断': 'DEATH DIAGNOSIS',
  '会诊意见': 'CONSULTATION OPINION',
  '会诊目的': 'PURPOSE OF CONSULTATION',
  '转诊建议': 'REFERRAL RECOMMENDATION',
  '知情告知': 'INFORMED CONSENT',
  '术前讨论': 'PREOPERATIVE DISCUSSION',
  '手术指征': 'OPERATIVE INDICATIONS',
  '手术风险': 'OPERATIVE RISKS',
  '入院情况': 'ADMISSION STATUS',
  '出院情况': 'DISCHARGE STATUS',
  '随访要求': 'FOLLOW-UP REQUIREMENTS',
  '交接内容': 'HANDOVER CONTENT',
  '转科原因': 'REASON FOR TRANSFER',
  '转科诊断': 'TRANSFER DIAGNOSIS',
  '术前诊断': 'PREOPERATIVE DIAGNOSIS',
  '麻醉风险及可能发生的并发症': 'ANESTHESIA RISKS AND COMPLICATIONS',
  '麻醉风险及并发症': 'ANESTHESIA RISKS AND COMPLICATIONS',
  '患者家属意见': 'PATIENT/FAMILY OPINION',
  '患者基本信息': 'PATIENT BASIC INFORMATION',
  '签字区': 'SIGNATURE AREA',
  '签字确认': 'SIGNATURE CONFIRMATION',
  '病情告知与治疗方案': 'DISEASE NOTIFICATION AND TREATMENT PLAN',
  '预期疗效': 'EXPECTED EFFICACY',
  '可能的风险及并发症': 'POSSIBLE RISKS AND COMPLICATIONS',
  '可能存在的风险及并发症': 'POSSIBLE RISKS AND COMPLICATIONS',
  '药物治疗风险': 'DRUG THERAPY RISKS',
  '检查相关风险': 'EXAMINATION-RELATED RISKS',
  '病情变化风险': 'RISK OF CONDITION CHANGE',
  '其他不可预见的医疗风险': 'OTHER UNFORESEEABLE MEDICAL RISKS',
  '替代方案': 'ALTERNATIVES',
  '替代治疗方案': 'ALTERNATIVE TREATMENT OPTIONS',
  '知情同意': 'INFORMED CONSENT',
  '医师信息': 'PHYSICIAN INFORMATION',
  '患者意见': "PATIENT'S OPINION",
  '签署日期': 'DATE OF SIGNATURE',
  '使用须知': 'USAGE INSTRUCTIONS',
  '法律告知': 'LEGAL NOTICE',
  '非自愿住院依据': 'BASIS FOR INVOLUNTARY HOSPITALIZATION',
  '医学诊断意见': 'MEDICAL DIAGNOSIS OPINION',
  '患者权利': 'PATIENT RIGHTS',
  '监护人信息': 'GUARDIAN INFORMATION',
  '再次诊断与鉴定': 'REDIAGNOSIS AND EXPERTISE',
  '意见与签字': 'OPINION AND SIGNATURE',
  '手术风险及可能发生的并发症': 'OPERATIVE RISKS AND COMPLICATIONS',
  '拟施手术名称': 'PROPOSED OPERATION NAME',
  '手术分级': 'SURGERY GRADE',
  '拟行麻醉方式': 'PROPOSED ANESTHESIA METHOD',
  '拟行手术': 'PROPOSED OPERATION',
  '临床诊断': 'CLINICAL DIAGNOSIS',
  '病情告知': 'CONDITION NOTIFICATION',
  '拟采取的救治措施': 'PROPOSED TREATMENT MEASURES',
  '救治措施': 'TREATMENT MEASURES',
  '自费项目清单': 'SELF-PAY ITEMS LIST',
  '自费项目明细': 'SELF-PAY ITEMS DETAILS',
  '检查/治疗方式': 'PROCEDURE TYPE',
  '病危通知': 'CRITICAL CONDITION NOTIFICATION',
  '家属知情': 'FAMILY CONSENT',

  // 二级标题补充
  '病情信息': 'CONDITION INFORMATION',
  '拒绝治疗后果': 'CONSEQUENCES OF REFUSING TREATMENT',
  '自费项目说明': 'SELF-PAY ITEM DESCRIPTION',
  '目前诊断和病情严重程度': 'CURRENT DIAGNOSIS AND SEVERITY',
  '医师建议的治疗方案及其必要性和预期效果': 'RECOMMENDED TREATMENT PLAN AND ITS NECESSITY AND EXPECTED OUTCOME',
  '病情加重/恶化': 'CONDITION WORSENING/AGGRAVATION',
  '并发症发生/加重': 'COMPLICATIONS OCCURRENCE/AGGRAVATION',
  '手术/治疗窗口期丧失': 'LOSS OF SURGICAL/TREATMENT WINDOW',
  '诊疗经过': 'CLINICAL COURSE',
  '目前病情': 'CURRENT CONDITION',
  '下一步诊疗计划': 'NEXT TREATMENT PLAN',
  '手术方案': 'SURGICAL PLAN',
  '术后注意事项': 'POSTOPERATIVE INSTRUCTIONS',
  '住院天数': 'LENGTH OF STAY',
  '风险告知': 'RISK NOTIFICATION',
  '特殊治疗告知': 'SPECIAL TREATMENT NOTIFICATION',
  '麻醉风险': 'ANESTHESIA RISK',
  '三次安全核查': 'THREE SAFETY CHECKS',
  '麻醉实施前': 'BEFORE ANESTHESIA',
  '切皮前': 'BEFORE INCISION',
  '离室前': 'BEFORE LEAVING ROOM',

  // 三级标题
  '一般情况': 'GENERAL CONDITION',
  '生命体征': 'VITAL SIGNS',
  '意识': 'CONSCIOUSNESS',
  '定向力': 'ORIENTATION',
  '感知觉': 'PERCEPTION',
  '思维': 'THINKING',
  '情感': 'EMOTION',
  '认知功能': 'COGNITIVE FUNCTION',
  '意志行为': 'WILL AND BEHAVIOR',
  '用药情况': 'MEDICATION',
  '护理措施': 'NURSING MEASURES',
  '饮食': 'DIET',
  '活动': 'ACTIVITY',
  '随访计划': 'FOLLOW-UP PLAN',
  '神经系统': 'NERVOUS SYSTEM',
  '心肺腹': 'HEART LUNG ABDOMEN',
  '皮肤黏膜': 'SKIN AND MUCOSA',
  '淋巴结': 'LYMPH NODES',
  '头颈部': 'HEAD AND NECK',
  '胸部': 'CHEST',
  '腹部': 'ABDOMEN',
  '四肢脊柱': 'EXTREMITIES AND SPINE',
  '专科检查': 'SPECIALIST EXAMINATION',

  // 四级标题 / 字段级
  '血压': 'BLOOD PRESSURE',
  '心率': 'HEART RATE',
  '体温': 'BODY TEMPERATURE',
  '呼吸': 'RESPIRATION',
  '脉搏': 'PULSE',
  '身高': 'HEIGHT',
  '体重': 'WEIGHT',
  '血氧饱和度': 'BLOOD OXYGEN SATURATION',
  '过敏史': 'ALLERGY HISTORY',
  '手术史': 'SURGICAL HISTORY',
  '输血史': 'TRANSFUSION HISTORY',
  '传染病史': 'INFECTIOUS DISEASE HISTORY',
  '预防接种史': 'VACCINATION HISTORY',
  '月经史': 'MENSTRUAL HISTORY',
  '婚育史': 'MARITAL AND CHILDBIRTH HISTORY',
  '烟酒嗜好': 'TOBACCO AND ALCOHOL',
  '职业': 'OCCUPATION',
  '籍贯': 'NATIVE PLACE',
  '民族': 'ETHNICITY',
  '注意力': 'ATTENTION',
  '记忆力': 'MEMORY',
  '计算力': 'CALCULATION',
  '理解力': 'COMPREHENSION',
  '自知力': 'INSIGHT',
  '幻觉': 'HALLUCINATION',
  '妄想': 'DELUSION',
  '情绪': 'MOOD',
  '言语': 'SPEECH',
  '行为': 'BEHAVIOR',
  '睡眠': 'SLEEP',
  '食欲': 'APPETITE',
  '大小便': 'BOWEL AND BLADDER',
  '心理测评报告': 'PSYCHOLOGICAL ASSESSMENT REPORT',
  '测评结果': 'ASSESSMENT RESULT',
  '因子分析': 'FACTOR ANALYSIS',
  '维度分析': 'DIMENSION ANALYSIS',
  '专业建议': 'PROFESSIONAL RECOMMENDATIONS',
  '诊断提示': 'DIAGNOSTIC INDICATION',
  '可靠性评估': 'RELIABILITY ASSESSMENT',
  '总分': 'TOTAL SCORE',
  '均分': 'MEAN SCORE',
  '阳性项目数': 'NUMBER OF POSITIVE ITEMS',
  '因子分': 'FACTOR SCORE',
  '严重指数': 'SEVERITY INDEX',
  '应答模式': 'RESPONSE PATTERN',
  '答题速度': 'RESPONSE SPEED',
  '结果解释': 'RESULT INTERPRETATION',
  '干预建议': 'INTERVENTION RECOMMENDATIONS',
  '就诊建议': 'CLINICAL RECOMMENDATIONS',
  '自查建议': 'SELF-CHECK RECOMMENDATIONS',
};

// ============================================================
// 字号层级定义（一级 ~ 五级）
// 中文 / 英文（约 0.72 倍）
// ============================================================

export interface TitleLevelStyle {
  cnFontSize: number;
  enFontSize: number;
  cnFontWeight: number | string;
  enFontWeight: number | string;
  cnLetterSpacing: string;
  marginTop: number;
  marginBottom: number;
  align: 'center' | 'left';
  cnLineHeight: number;
  enLineHeight: number;
  fontFamily: string;
}

export const TITLE_LEVEL_STYLES: Record<number, TitleLevelStyle> = {
  1: {
    cnFontSize: 28,
    enFontSize: 20,
    cnFontWeight: 700,
    enFontWeight: 600,
    cnLetterSpacing: '0.15em',
    marginTop: 0,
    marginBottom: 6,
    align: 'center',
    cnLineHeight: 1.3,
    enLineHeight: 1.3,
    fontFamily: 'SimSun, "宋体", "Songti SC", serif',
  },
  2: {
    cnFontSize: 16,
    enFontSize: 10,
    cnFontWeight: 700,
    enFontWeight: 400,
    cnLetterSpacing: '0.05em',
    marginTop: 14,
    marginBottom: 6,
    align: 'left',
    cnLineHeight: 1.4,
    enLineHeight: 1.4,
    fontFamily: 'SimSun, "宋体", "Songti SC", serif',
  },
  3: {
    cnFontSize: 15.5,
    enFontSize: 11.2,
    cnFontWeight: 700,
    enFontWeight: 600,
    cnLetterSpacing: '0.05em',
    marginTop: 10,
    marginBottom: 3,
    align: 'left',
    cnLineHeight: 1.4,
    enLineHeight: 1.4,
    fontFamily: 'SimSun, "宋体", "Songti SC", serif',
  },
  4: {
    cnFontSize: 14.5,
    enFontSize: 10.4,
    cnFontWeight: 700,
    enFontWeight: 600,
    cnLetterSpacing: '0.03em',
    marginTop: 8,
    marginBottom: 2,
    align: 'left',
    cnLineHeight: 1.4,
    enLineHeight: 1.4,
    fontFamily: 'SimSun, "宋体", "Songti SC", serif',
  },
  5: {
    cnFontSize: 14,
    enFontSize: 10,
    cnFontWeight: 700,
    enFontWeight: 600,
    cnLetterSpacing: '0',
    marginTop: 6,
    marginBottom: 2,
    align: 'left',
    cnLineHeight: 1.4,
    enLineHeight: 1.4,
    fontFamily: 'SimSun, "宋体", "Songti SC", serif',
  },
};

// ============================================================
// Canvas 测量 + letter-spacing 精确计算
// ============================================================

let canvasCtx: CanvasRenderingContext2D | null = null;

function getCanvasCtx(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!canvasCtx) {
    try {
      const canvas = document.createElement('canvas');
      canvasCtx = canvas.getContext('2d');
    } catch {
      canvasCtx = null;
    }
  }
  return canvasCtx;
}

/**
 * 用 Canvas 精确测量文本像素宽度
 */
export function measureTextWidth(text: string, fontSize: number, fontFamily: string, fontWeight: number | string = 400): number {
  const ctx = getCanvasCtx();
  if (!ctx) return 0;
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  return metrics.width;
}

/**
 * 计算使英文行与中文行等宽所需的 letter-spacing（px）
 * 目标：英文宽度 = 中文宽度
 * 公式：enNativeWidth + letterSpacing × (enChars - 1) = cnWidth
 * 得：letterSpacing = (cnWidth - enNativeWidth) / (enChars - 1)
 */
export function calcEnLetterSpacing(
  cnText: string,
  enText: string,
  cnFontSize: number,
  enFontSize: number,
  fontFamily: string,
  cnFontWeight: number | string = 700,
  enFontWeight: number | string = 600,
  cnLetterSpacingPx: number = 0,
): number {
  if (!enText || enText.length < 2) return 0;
  const cnWidth = measureTextWidth(cnText, cnFontSize, fontFamily, cnFontWeight)
    + cnLetterSpacingPx * Math.max(0, cnText.length - 1);
  const enNativeWidth = measureTextWidth(enText, enFontSize, fontFamily, enFontWeight);
  const gapCount = enText.length - 1;
  if (gapCount <= 0) return 0;
  return (cnWidth - enNativeWidth) / gapCount;
}

// ============================================================
// React 组件：BilingualTitle（双语等长标题）
// ============================================================

export interface BilingualTitleProps {
  cn: string;
  en?: string;
  level?: 1 | 2 | 3 | 4 | 5;
  align?: 'center' | 'left' | 'inherit';
  className?: string;
}

export function BilingualTitle({
  cn,
  en: enProp,
  level = 2,
  align,
  className = '',
}: BilingualTitleProps) {
  const style = TITLE_LEVEL_STYLES[level] || TITLE_LEVEL_STYLES[2];
  const resolvedEn = enProp ?? SECTION_EN_MAP[cn] ?? '';
  const cnRef = useRef<HTMLDivElement>(null);
  const [enScaleX, setEnScaleX] = useState<number>(1);
  const [ready, setReady] = useState(false);

  // 英文宽度 ≤ 中文宽度：
  // - 英文自然宽度 > 中文宽度 → scaleX 压缩到中文宽度
  // - 英文自然宽度 ≤ 中文宽度 → 保持自然宽度，不拉伸
  useEffect(() => {
    if (!resolvedEn) {
      setEnScaleX(1);
      setReady(true);
      return;
    }
    const cnEl = cnRef.current;
    if (!cnEl) return;

    const compute = () => {
      const cnWidth = cnEl.getBoundingClientRect().width;
      if (cnWidth === 0) return;

      const enNativeWidth = measureTextWidth(
        resolvedEn,
        style.enFontSize,
        style.fontFamily,
        style.enFontWeight,
      );

      if (enNativeWidth <= 0) {
        setEnScaleX(1);
        setReady(true);
        return;
      }

      if (enNativeWidth > cnWidth) {
        // 英文太宽 → 压缩到中文宽度
        setEnScaleX(cnWidth / enNativeWidth);
      } else {
        // 英文比中文窄 → 保持自然宽度，不拉伸
        setEnScaleX(1);
      }
      setReady(true);
    };

    compute();

    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [resolvedEn, style.enFontSize, style.fontFamily, style.enFontWeight]);

  const textAlign = align ?? style.align;
  const isSectionTitle = level === 2 && textAlign === 'left';

  const containerStyle: React.CSSProperties = {
    marginTop: style.marginTop,
    marginBottom: style.marginBottom,
    textAlign: textAlign as React.CSSProperties['textAlign'],
    ...(isSectionTitle
      ? {
          borderLeft: '3px solid #2b6cb0',
          paddingLeft: 8,
        }
      : {}),
  };

  const cnStyle: React.CSSProperties = {
    fontSize: style.cnFontSize,
    fontWeight: style.cnFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: style.cnLetterSpacing,
    lineHeight: style.cnLineHeight,
    color: '#1a202c',
    whiteSpace: 'nowrap',
    display: textAlign === 'center' ? 'inline-block' : 'block',
    fontStyle: 'normal',
  };

  const enStyle: React.CSSProperties = {
    fontSize: style.enFontSize,
    fontWeight: style.enFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: '0.05em',
    lineHeight: style.enLineHeight,
    color: '#64748b',
    whiteSpace: 'nowrap',
    marginTop: 2,
    display: 'inline-block',
    fontStyle: 'normal',
    textTransform: 'uppercase',
    transform: ready ? `scaleX(${enScaleX})` : 'none',
    transformOrigin: 'left',
    maxWidth: '100%',
  };

  const enWrapStyle: React.CSSProperties = {
    display: textAlign === 'center' ? 'flex' : 'block',
    justifyContent: textAlign === 'center' ? 'center' : 'flex-start',
    lineHeight: 0,
    overflow: 'hidden',
  };

  return (
    <div className={`emr-bilingual-title level-${level} ${className}`} style={containerStyle}>
      <div className="emr-bilingual-title-cn" ref={cnRef} style={cnStyle}>
        {cn}
      </div>
      {resolvedEn && (
        <div style={enWrapStyle}>
          <div className="emr-bilingual-title-en" style={enStyle}>
            {resolvedEn}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 纯文本标题识别（去序号 + 匹配映射表）
// ============================================================

export function extractSectionTitle(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const bracketMatch = trimmed.match(/^【(.+?)】\s*$/);
  if (bracketMatch) {
    const name = bracketMatch[1].trim();
    if (SECTION_EN_MAP[name]) return name;
    if (trimmed.startsWith('【') && trimmed.endsWith('】')) return name;
  }

  const numMatch = trimmed.match(/^(?:[一二三四五六七八九十百]+、|\d+\.\s+|\d+、)(.+)$/);
  if (numMatch) {
    const name = numMatch[1].trim();
    if (SECTION_EN_MAP[name]) return name;
  }

  return null;
}

// ============================================================
// HTML 渲染（打印模板用）：精确计算英文 letter-spacing
// ============================================================

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 构建标题 HTML（用于打印模板）
 * - level=1（文书主标题）：保留中英双语等宽两行
 * - level=2~5（正文小节标题）：一律只显示中文，不再输出英文副标题
 */
export function buildBilingualTitleHtml(
  cn: string,
  en: string,
  level: 1 | 2 | 3 | 4 | 5 = 2,
): string {
  if (level >= 2) {
    return buildSectionTitleCnHtml(cn, level);
  }
  const style = TITLE_LEVEL_STYLES[level];
  const cnPx = style.cnFontSize;
  const enPx = style.enFontSize;

  const textAlign = style.align;

  return `
<div class="emr-bilingual-title level-${level}" style="margin-top:${style.marginTop}px;margin-bottom:${style.marginBottom}px;text-align:${textAlign};">
  <div class="emr-bilingual-title-cn" style="font-size:${cnPx}px;font-weight:${style.cnFontWeight};font-family:${style.fontFamily};letter-spacing:${style.cnLetterSpacing};line-height:${style.cnLineHeight};color:#1a202c;white-space:nowrap;display:inline-block;font-style:normal;">${escapeHtml(cn)}</div>
  ${en ? `<div style="display:flex;justify-content:center;line-height:0;overflow:hidden;"><div class="emr-bilingual-title-en" style="font-size:${enPx}px;font-weight:${style.enFontWeight};font-family:${style.fontFamily};letter-spacing:0.05em;line-height:${style.enLineHeight};color:#64748b;white-space:nowrap;margin-top:2px;display:inline-block;font-style:normal;text-transform:uppercase;">${escapeHtml(en)}</div></div>` : ''}
</div>`;
}

/**
 * 构建纯中文小节标题 HTML（用于正文内部小节，不显示英文副标题）
 * level 默认 2（正文二级标题）
 */
export function buildSectionTitleCnHtml(
  cn: string,
  level: 1 | 2 | 3 | 4 | 5 = 2,
): string {
  const style = TITLE_LEVEL_STYLES[level];
  const cnPx = style.cnFontSize;

  const textAlign = style.align;
  const display = textAlign === 'center' ? 'inline-block' : 'block';
  const isSectionTitle = level === 2 && textAlign === 'left';

  const containerExtra = isSectionTitle
    ? 'border-left:3px solid #2b6cb0;padding-left:8px;'
    : '';

  return `
<div class="emr-section-title-cn level-${level}" style="margin-top:${style.marginTop}px;margin-bottom:${style.marginBottom}px;text-align:${textAlign};${containerExtra}">
  <div class="emr-section-title-cn-text" style="font-size:${cnPx}px;font-weight:${style.cnFontWeight};font-family:${style.fontFamily};letter-spacing:${style.cnLetterSpacing};line-height:${style.cnLineHeight};color:#1a202c;white-space:nowrap;display:${display};font-style:normal;">${escapeHtml(cn)}</div>
</div>`;
}

/**
 * 把纯文本按行切分，识别标题行，生成带样式的 HTML 字符串（打印模板用）。
 * 正文小节标题只显示中文，不显示英文副标题。
 */
export function renderEmrSectionsHtml(text: string): string {
  if (!text) return '';
  const lines = text.split('\n');
  const parts: string[] = [];
  let paragraphBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length === 0) return;
    const content = paragraphBuf
      .map((l) => l || '&nbsp;')
      .join('<br/>');
    parts.push(`<p class="emr-paragraph">${content}</p>`);
    paragraphBuf = [];
  };

  for (const line of lines) {
    const title = extractSectionTitle(line);
    if (title) {
      flushParagraph();
      // 正文小节标题只显示中文
      parts.push(buildSectionTitleCnHtml(title, 2));
    } else {
      paragraphBuf.push(escapeHtml(line));
    }
  }
  flushParagraph();
  return parts.join('\n');
}

// ============================================================
// React 组件：SectionTitleCn（正文纯中文小节标题）
// ============================================================

export interface SectionTitleCnProps {
  cn: string;
  level?: 2 | 3 | 4 | 5;
  align?: 'left' | 'center' | 'inherit';
  className?: string;
}

export function SectionTitleCn({
  cn,
  level = 2,
  align,
  className = '',
}: SectionTitleCnProps) {
  const style = TITLE_LEVEL_STYLES[level] || TITLE_LEVEL_STYLES[2];
  const textAlign = align ?? style.align;
  const isSectionTitle = level === 2 && textAlign === 'left';

  const containerStyle: React.CSSProperties = {
    marginTop: style.marginTop,
    marginBottom: style.marginBottom,
    textAlign: textAlign as React.CSSProperties['textAlign'],
    ...(isSectionTitle
      ? {
          borderLeft: '3px solid #2b6cb0',
          paddingLeft: 8,
        }
      : {}),
  };

  const cnStyle: React.CSSProperties = {
    fontSize: style.cnFontSize,
    fontWeight: style.cnFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: style.cnLetterSpacing,
    lineHeight: style.cnLineHeight,
    color: '#1a202c',
    whiteSpace: 'nowrap',
    display: textAlign === 'center' ? 'inline-block' : 'block',
    fontStyle: 'normal',
  };

  return (
    <div className={`emr-section-title-cn level-${level} ${className}`} style={containerStyle}>
      <div className="emr-section-title-cn-text" style={cnStyle}>
        {cn}
      </div>
    </div>
  );
}

// ============================================================
// React 渲染：把纯文本转成 JSX 元素数组
// ============================================================

export function renderEmrSectionsReact(text: string): (React.ReactElement | string)[] {
  if (!text) return [];
  const lines = text.split('\n');
  const result: (React.ReactElement | string)[] = [];
  let paragraphBuf: string[] = [];
  let paraKey = 0;

  const flushParagraph = () => {
    if (paragraphBuf.length === 0) return;
    const content = paragraphBuf.map((l, i) => (
      <span key={i}>
        {l || '\u00A0'}
        {i < paragraphBuf.length - 1 && <br />}
      </span>
    ));
    result.push(
      <p key={`p-${paraKey++}`} className="emr-paragraph">
        {content}
      </p>,
    );
    paragraphBuf = [];
  };

  let titleKey = 0;
  for (const line of lines) {
    const title = extractSectionTitle(line);
    if (title) {
      flushParagraph();
      // 正文小节标题只显示中文
      result.push(
        <SectionTitleCn key={`t-${titleKey++}`} cn={title} level={2} />,
      );
    } else {
      paragraphBuf.push(line);
    }
  }
  flushParagraph();
  return result;
}

// ============================================================
// 通用 CSS（屏幕 + 打印）
// ============================================================

export const EMR_SECTION_TITLE_CSS = `
  .emr-bilingual-title {
    text-align: left;
  }
  .emr-bilingual-title-cn {
    color: #1a202c;
    white-space: nowrap;
  }
  .emr-bilingual-title-en {
    color: #64748b;
    white-space: nowrap;
    font-style: normal !important;
    text-transform: uppercase;
    font-weight: 400;
  }
  .emr-paragraph {
    margin: 0;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    white-space: normal;
  }
  /* ===== 患者信息栏统一间距 =====
     横线 → 第一行 8px
     第一行 → 第二行 8px（行与行 marginTop）
     第二行 → 下区块 8px（marginBottom）
  */
  .emr-patient-bar {
    margin-top: 8px;
    margin-bottom: 8px;
  }
  .emr-patient-bar .emr-patient-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    line-height: 1.7;
    gap: 12px;
    flex-wrap: nowrap;
  }
  .emr-patient-bar .emr-patient-row + .emr-patient-row {
    margin-top: 8px;
  }
  .emr-patient-bar span {
    white-space: nowrap;
  }
`

// ============================================================
// 中英文标题等宽适配（编辑态复用）
// ============================================================

/**
 * 让 .section-title-en 英文标题宽度不超过中文标题宽度
 * 英文比中文宽 → scaleX 压缩到中文宽度
 * 英文比中文窄 → 保持自然宽度，不拉伸
 * @param containerEl 容器元素，内部查找所有标题对（不传则用 document）
 */
export function fitEnTitleWidth(
  containerEl?: HTMLElement | Document,
): void {
  const root = containerEl ?? document;
  const titles = root.querySelectorAll<HTMLElement>(
    '.section-title, .doc-section-title',
  );
  titles.forEach((title) => {
    const en = title.nextElementSibling as HTMLElement | null;
    if (!en || !en.classList.contains('section-title-en')) return;
    const targetW = title.offsetWidth;
    en.style.letterSpacing = '0.05em';
    en.style.transform = 'none';
    const enW = en.offsetWidth;
    if (enW > 0 && targetW > 0 && enW > targetW) {
      const scale = targetW / enW;
      en.style.transform = `scaleX(${scale})`;
      en.style.transformOrigin = 'left';
    }
  });
}

export default BilingualTitle;
