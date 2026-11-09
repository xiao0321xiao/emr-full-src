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

  // 二级标题（正文小节）
  '基本信息': 'BASIC INFORMATION',
  '主诉': 'CHIEF COMPLAINT',
  '现病史': 'HISTORY OF PRESENT ILLNESS',
  '既往史': 'PAST MEDICAL HISTORY',
  '个人史': 'PERSONAL HISTORY',
  '家族史': 'FAMILY HISTORY',
  '月经史': 'MENSTRUAL HISTORY',
  '婚育史': 'OBSTETRICAL HISTORY',
  '体格检查': 'PHYSICAL EXAMINATION',
  '专科检查': 'SPECIALIST EXAMINATION',
  '辅助检查': 'AUXILIARY EXAMINATION',
  '实验室检查': 'LABORATORY EXAMINATION',
  '影像学检查': 'IMAGING EXAMINATION',
  '初步诊断': 'PRELIMINARY DIAGNOSIS',
  '诊断': 'DIAGNOSIS',
  '主要诊断': 'PRIMARY DIAGNOSIS',
  '目前生命体征': 'CURRENT VITAL SIGNS',
  '主要治疗措施': 'MAIN TREATMENT MEASURES',
  '入院诊断': 'ADMISSION DIAGNOSIS',
  '出院诊断': 'DISCHARGE DIAGNOSIS',
  '诊疗计划': 'TREATMENT PLAN',
  '治疗计划': 'TREATMENT PLAN',
  '处理意见': 'TREATMENT ADVICE',
  '手术名称': 'OPERATION NAME',
  '麻醉方式': 'ANESTHESIA METHOD',
  '术前诊断': 'PREOPERATIVE DIAGNOSIS',
  '术后诊断': 'POSTOPERATIVE DIAGNOSIS',
  '会诊意见': 'CONSULTATION OPINION',
  '转诊原因': 'REASON FOR REFERRAL',
  '病例讨论': 'CASE DISCUSSION',
  '讨论意见': 'DISCUSSION OPINION',
  '医师查房': 'PHYSICIAN WARD ROUND',
  '交接记录': 'HANDOVER NOTE',
  '交班记录': 'SHIFT HANDOVER NOTE',
  '接班记录': 'SHIFT TAKEOVER NOTE',
  '转入记录': 'TRANSFER IN NOTE',
  '转出记录': 'TRANSFER OUT NOTE',
  '病情信息': 'CONDITION INFORMATION',
  '病情告知': 'CONDITION NOTIFICATION',
  '家属知情意见': 'FAMILY INFORMED OPINION',
  '签字确认': 'SIGNATURE CONFIRMATION',
  '医师信息': 'PHYSICIAN INFORMATION',
  '替代方案': 'ALTERNATIVES',
  '知情同意': 'INFORMED CONSENT',
  '自费项目说明': 'SELF-PAY ITEM DESCRIPTION',
  '自费项目明细': 'SELF-PAY ITEM DETAILS',
  '患者/家属意见': 'PATIENT/FAMILY OPINION',

  // 二级标题（首次病程记录 / 旧版病历）
  '病例特点': 'CASE CHARACTERISTICS',
  '诊断依据': 'DIAGNOSTIC BASIS',
  '鉴别诊断': 'DIFFERENTIAL DIAGNOSIS',
  '诊断及鉴别诊断': 'DIAGNOSIS AND DIFFERENTIAL DIAGNOSIS',

  // 二级标题（日常病程记录）
  '病情观察': 'PATIENT CONDITION',
  '病情变化': 'CONDITION CHANGE',
  '诊疗措施': 'TREATMENT MEASURES',
  '诊疗经过': 'TREATMENT COURSE',
  '上级医师意见': 'SUPERVISOR OPINION',
  '上级医师查房意见': 'SENIOR PHYSICIAN WARD ROUND OPINION',
  '注意事项': 'PRECAUTIONS',
  '下一步计划': 'NEXT STEPS',
  '今日诊疗': 'TODAY\'S TREATMENT',
  '医师意见': 'PHYSICIAN\'S OPINION',

  // 二级标题（术后病程 / 其他病程子节）
  '手术经过': 'OPERATION COURSE',
  '术后处理': 'POSTOPERATIVE MANAGEMENT',
  '术后观察': 'POSTOPERATIVE OBSERVATION',
  '交班小结': 'SHIFT HANDOVER SUMMARY',
  '接班小结': 'SHIFT TAKEOVER SUMMARY',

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
  '手术申请单': 'OPERATION REQUEST FORM',
  '检查申请单': 'EXAMINATION REQUEST FORM',
  '住院证': 'ADMISSION CERTIFICATE',
  '医嘱单': 'PHYSICIAN ORDERS',
  '病案首页': 'MEDICAL RECORD HOME PAGE',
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
    cnFontSize: 15,
    enFontSize: 10,
    cnFontWeight: 600,
    enFontWeight: 400,
    cnLetterSpacing: '0',
    marginTop: 14,
    marginBottom: 6,
    align: 'center',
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
  const [enLs, setEnLs] = useState<number>(0);
  const [enFontSize, setEnFontSize] = useState<number>(style.enFontSize);
  const [ready, setReady] = useState(false);

  // 英文与中文等宽——用 letter-spacing 字间距调整（不变形英文）
  useEffect(() => {
    if (!resolvedEn || resolvedEn.length < 2) {
      setEnLs(0);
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
        setEnLs(0);
        setReady(true);
        return;
      }

      const gapCount = resolvedEn.length - 1;

      // 以中文宽度为基准，英文用 letter-spacing 精确撑到完全相同宽度
      // 英文比中文窄 → 正字距撑开；英文比中文宽 → 负字距压缩
      const targetLs = (cnWidth - enNativeWidth) / gapCount;
      // 压缩下限：字间距 -0.2em（再压会让字母叠在一起）
      const minLs = -style.enFontSize * 0.2;
      // 无上限制——用户要求必须等长，哪怕字距很大也要撑
      if (targetLs < minLs) {
        // 负字距到 -0.2em 仍压不下 → 缩小英文字号保证等宽
        const maxCompress = enNativeWidth + minLs * gapCount;
        const scale = cnWidth / maxCompress;
        const newFontSize = style.enFontSize * scale;
        // 字号缩小后，字距按比例调整
        setEnLs(minLs * scale);
        setEnFontSize(newFontSize);
      } else {
        setEnLs(targetLs);
        setEnFontSize(style.enFontSize);
      }
      setReady(true);
    };

    compute();

    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [resolvedEn, style.enFontSize, style.fontFamily, style.enFontWeight, level]);

  // 共用色值：中英同色
  const titleColor = '#1a202c';

  const textAlign = align ?? style.align;
  const isSectionTitle = level === 2 && textAlign === 'left';

  const containerStyle: React.CSSProperties = {
    marginTop: style.marginTop,
    marginBottom: style.marginBottom,
    textAlign: textAlign as React.CSSProperties['textAlign'],
    ...(isSectionTitle
      ? {}
      : {}),
  };

  const cnStyle: React.CSSProperties = {
    fontSize: style.cnFontSize,
    fontWeight: style.cnFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: style.cnLetterSpacing,
    lineHeight: style.cnLineHeight,
    color: titleColor,
    whiteSpace: 'nowrap',
    display: 'inline-block',
    fontStyle: 'normal',
    ...(isSectionTitle
      ? {}
      : {}),
  };

  const enStyle: React.CSSProperties = {
    fontSize: enFontSize,
    fontWeight: style.enFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: `${enLs}px`,
    lineHeight: style.enLineHeight,
    color: titleColor,
    whiteSpace: 'nowrap',
    marginTop: 2,
    display: 'inline-block',
    fontStyle: 'normal',
    textTransform: 'uppercase',
    maxWidth: '100%',
  };

  const enWrapStyle: React.CSSProperties = {
    display: 'block',
    textAlign: 'center',
    lineHeight: 0,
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
 * - level=1（文书主标题）：中英双语等宽两行
 * - level=2（二级标题）：居中，下方带英文副标题，英文超宽时自动缩字号
 * - level=3~5（小节标题）：只显示中文
 */
export function buildBilingualTitleHtml(
  cn: string,
  en: string,
  level: 1 | 2 | 3 | 4 | 5 = 2,
): string {
  if (level >= 3) {
    return buildSectionTitleCnHtml(cn, level);
  }
  const style = TITLE_LEVEL_STYLES[level];
  const cnPx = style.cnFontSize;
  const enPx = style.enFontSize;

  const textAlign = style.align;
  const isSectionTitle = level === 2 && textAlign === 'left';
  const textExtra = '';

  // 打印 HTML 为字符串生成，拿不到 DOM 测量值
  // 给英文行固定较大字距 0.2em，视觉上接近等宽
  // 实际精确等宽由 BILINGUAL_TITLE_FIT_JS 在 iframe onload 后计算
  const enLetterSpacing = en && en.length >= 2 ? '0.2em' : '0px';

  return `
<div class="emr-bilingual-title level-${level}" style="margin-top:${style.marginTop}px;margin-bottom:${style.marginBottom}px;text-align:${textAlign};">
  <div class="emr-bilingual-title-cn" style="font-size:${cnPx}px;font-weight:${style.cnFontWeight};font-family:${style.fontFamily};letter-spacing:${style.cnLetterSpacing};line-height:${style.cnLineHeight};color:#1a202c;white-space:nowrap;text-align:${textAlign};font-style:normal;${textExtra}">${escapeHtml(cn)}</div>
  ${en ? `<div style="text-align:center;line-height:0;"><div class="emr-bilingual-title-en" style="font-size:${enPx}px;font-weight:${style.enFontWeight};font-family:${style.fontFamily};letter-spacing:${enLetterSpacing};line-height:${style.enLineHeight};color:#1a202c;white-space:nowrap;display:inline-block;text-transform:uppercase;font-style:normal;margin-top:2px;">${escapeHtml(en)}</div></div>` : ''}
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

  const textExtra = '';

  return `
<div class="emr-section-title-cn level-${level}" style="margin-top:${style.marginTop}px;margin-bottom:${style.marginBottom}px;text-align:${textAlign};">
  <div class="emr-section-title-cn-text" style="font-size:${cnPx}px;font-weight:${style.cnFontWeight};font-family:${style.fontFamily};letter-spacing:${style.cnLetterSpacing};line-height:${style.cnLineHeight};color:#1a202c;white-space:nowrap;display:inline-block;font-style:normal;${textExtra}">${escapeHtml(cn)}</div>
</div>`;
}

/**
 * 把纯文本按行切分，识别标题行，生成带样式的 HTML 字符串（打印模板用）。
 * 二级标题居中显示，下方带英文副标题。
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
      // 二级标题：中文 + 英文副标题（居中，英文超宽缩字号）
      const en = SECTION_EN_MAP[title] || '';
      parts.push(buildBilingualTitleHtml(title, en, 2));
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
  };

  const cnStyle: React.CSSProperties = {
    fontSize: style.cnFontSize,
    fontWeight: style.cnFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: style.cnLetterSpacing,
    lineHeight: style.cnLineHeight,
    color: '#1a202c',
    whiteSpace: 'nowrap',
    display: 'inline-block',
    fontStyle: 'normal',
    ...(isSectionTitle
      ? {}
      : {}),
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
      // 二级标题：中文 + 英文副标题（居中，英文超宽缩字号）
      result.push(
        <BilingualTitle key={`t-${titleKey++}`} cn={title} level={2} />,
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
  /* 二级标题居中：中文 + 英文两行，整体居中，等宽
     注：inline-flex 容器在外层 text-align:center 下会水平居中，
     子元素 align-items:stretch 使两行宽度一致 */
  .emr-bilingual-title {
    text-align: center;
  }
  .emr-bilingual-title.level-3,
  .emr-bilingual-title.level-4,
  .emr-bilingual-title.level-5 {
    text-align: left;
  }
  .emr-bilingual-title-cn {
    color: #1a202c;
    white-space: nowrap;
  }
  .emr-bilingual-title-en {
    color: inherit;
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
    word-break: break-all;
    overflow-wrap: anywhere;
  }
  /* ===== 患者信息栏统一间距 =====
     横线 → 第一行 8px
     第一行 → 第二行 8px（行与行 marginTop）
     第二行 → 下区块 8px（marginBottom）
  */
  .emr-patient-bar {
    margin-top: 8px;
    margin-bottom: 8px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 8px 10px;
    width: 100%;
    box-sizing: border-box;
  }
  .emr-patient-bar .emr-patient-row {
    display: contents;
  }
  .emr-patient-bar .emr-patient-field {
    display: flex;
    flex-direction: row;
    align-items: center;
    min-width: 0;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    border-radius: 4px;
    padding: 6px 10px;
    box-sizing: border-box;
    gap: 6px;
  }
  .emr-patient-bar .emr-patient-field .emr-patient-label {
    flex-shrink: 0;
    font-size: 12px;
    color: #64748b;
    white-space: nowrap;
    line-height: 1.5;
    width: auto;
    text-align: left;
    font-weight: 500;
  }
  .emr-patient-bar .emr-patient-field .emr-patient-value {
    flex: 1;
    min-width: 0;
    text-align: left;
    white-space: normal;
    word-break: break-all;
    overflow-wrap: anywhere;
    line-height: 1.5;
    font-size: 13px;
    color: #0f172a;
    font-weight: 500;
  }
`

// ============================================================
// 打印 HTML 端：中英文标题等宽适配脚本
// 使用 letter-spacing 字间距让英文与中文同宽（英文不变形）
// 英文比中文宽 → 保持原宽、居中（不压缩变形）
// 英文比中文窄 → 用 letter-spacing 撑到同宽，字距过大则降级为居中
// 在 iframe onload 或 DOMContentLoaded 时执行一次
// ============================================================
export const BILINGUAL_TITLE_FIT_JS = `
(function() {
  function fitAll() {
    var titles = document.querySelectorAll('.emr-bilingual-title');
    for (var i = 0; i < titles.length; i++) {
      var wrap = titles[i];
      var cn = wrap.querySelector('.emr-bilingual-title-cn');
      var en = wrap.querySelector('.emr-bilingual-title-en');
      if (!cn || !en) continue;
      en.style.letterSpacing = '0';
      var cnW = cn.getBoundingClientRect().width;
      var enW = en.getBoundingClientRect().width;
      if (enW <= 0 || cnW <= 0) continue;
      var text = en.textContent || '';
      var gapCount = text.length - 1;
      if (gapCount <= 0) continue;
      // 英文用 letter-spacing 精确撑到与中文同宽
      // 英文比中文窄 → 正字距撑开；英文比中文宽 → 负字距压缩
      var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 12;
      var targetLs = (cnW - enW) / gapCount;
      // 压缩下限：-0.2em；无上限——必须等长
      var minLs = -fontSize * 0.2;
      if (targetLs < minLs) {
        // 负字距到 -0.2em 仍压不下 → 缩小字号保证等宽
        var maxCompress = enW + minLs * gapCount;
        var scale = cnW / maxCompress;
        en.style.fontSize = (fontSize * scale) + 'px';
        en.style.letterSpacing = (minLs * scale) + 'px';
      } else {
        en.style.letterSpacing = targetLs + 'px';
      }
    }
  }
  if (document.readyState === 'complete') {
    fitAll();
  } else {
    window.addEventListener('load', fitAll);
  }
})();
`;

// ============================================================
// 中英文标题等宽适配（编辑态复用）
// ============================================================

/**
 * 让 .section-title-en 英文标题宽度与中文标题一致
 * 使用 letter-spacing 字间距调整，英文宽于中文时保持原宽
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
    en.style.letterSpacing = '0';
    en.style.transform = 'none';
    const enW = en.offsetWidth;
    const text = en.textContent || '';
    const gapCount = text.length - 1;
    if (enW > 0 && targetW > 0 && enW < targetW && gapCount > 0) {
      const fontSize = parseFloat(getComputedStyle(en).fontSize) || 12;
      const targetLs = (targetW - enW) / gapCount;
      const maxLs = fontSize * 0.6;
      if (targetLs <= maxLs) {
        en.style.letterSpacing = `${targetLs}px`;
      }
    }
  });
}

export default BilingualTitle;
