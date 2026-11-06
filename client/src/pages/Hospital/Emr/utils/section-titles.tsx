import { useEffect, useRef, useState } from 'react';

// ============================================================
// 中英文映射表（全覆盖：二级 / 三级 / 四级）
// ============================================================

export const SECTION_EN_MAP: Record<string, string> = {
  // 二级标题
  '病历特点': 'CASE FEATURES',
  '初步诊断': 'INITIAL DIAGNOSIS',
  '诊断依据': 'DIAGNOSTIC BASIS',
  '鉴别诊断': 'DIFFERENTIAL DIAGNOSIS',
  '诊疗计划': 'TREATMENT PLAN',
  '基本信息': 'BASIC INFORMATION',
  '医护团队': 'MEDICAL TEAM',
  '住院须知': 'ADMISSION NOTICE',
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
  '诊疗经过': 'HOSPITAL COURSE',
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
  '过敏史': 'ALLERGIC HISTORY',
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
    cnFontSize: 17,
    enFontSize: 12.2,
    cnFontWeight: 700,
    enFontWeight: 600,
    cnLetterSpacing: '0.08em',
    marginTop: 14,
    marginBottom: 4,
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
  const [enSpacing, setEnSpacing] = useState<number | null>(null);

  useEffect(() => {
    if (!resolvedEn) {
      setEnSpacing(0);
      return;
    }
    const el = cnRef.current;
    if (!el) return;

    const compute = () => {
      const cnWidth = el.getBoundingClientRect().width;
      if (cnWidth === 0) return;

      const enFontSize = style.enFontSize;
      const enNativeWidth = measureTextWidth(
        resolvedEn,
        enFontSize,
        style.fontFamily,
        style.enFontWeight,
      );
      const gapCount = resolvedEn.length - 1;
      if (gapCount <= 0) {
        setEnSpacing(0);
        return;
      }
      const spacing = (cnWidth - enNativeWidth) / gapCount;
      setEnSpacing(spacing);
    };

    compute();

    // 字体加载后重算
    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [resolvedEn, style.enFontSize, style.fontFamily, style.enFontWeight]);

  const textAlign = align ?? style.align;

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
    display: textAlign === 'center' ? 'inline-block' : 'block',
    fontStyle: 'normal',
  };

  const enStyle: React.CSSProperties = {
    fontSize: style.enFontSize,
    fontWeight: style.enFontWeight,
    fontFamily: style.fontFamily,
    letterSpacing: enSpacing != null ? `${enSpacing}px` : '0.1em',
    lineHeight: style.enLineHeight,
    color: '#475569',
    whiteSpace: 'nowrap',
    marginTop: 1,
    display: textAlign === 'center' ? 'block' : 'block',
    fontStyle: 'normal',
    textTransform: 'uppercase',
  };

  return (
    <div className={`emr-bilingual-title level-${level} ${className}`} style={containerStyle}>
      <div className="emr-bilingual-title-cn" ref={cnRef} style={cnStyle}>
        {cn}
      </div>
      {resolvedEn && (
        <div className="emr-bilingual-title-en" style={enStyle}>
          {resolvedEn}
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
 * 构建带等长英文的标题 HTML（用于打印模板）
 * 先按字号+字距估算中文宽度，再反算英文 letter-spacing
 */
export function buildBilingualTitleHtml(
  cn: string,
  en: string,
  level: 1 | 2 | 3 | 4 | 5 = 2,
): string {
  const style = TITLE_LEVEL_STYLES[level];
  const cnPx = style.cnFontSize;
  const enPx = style.enFontSize;

  let enLetterSpacingPx = 2;
  // 用 canvas 精确测量（浏览器环境）
  if (typeof document !== 'undefined') {
    // 把 cnLetterSpacing（可能是 em）转成 px 近似值
    let cnLsPx = 0;
    const ls = style.cnLetterSpacing;
    if (ls.endsWith('em')) {
      cnLsPx = parseFloat(ls) * cnPx;
    } else if (ls.endsWith('px')) {
      cnLsPx = parseFloat(ls);
    }
    const computed = calcEnLetterSpacing(
      cn, en, cnPx, enPx, style.fontFamily,
      style.cnFontWeight, style.enFontWeight, cnLsPx,
    );
    if (computed > 0) enLetterSpacingPx = computed;
  }

  const textAlign = style.align;
  const display = textAlign === 'center' ? 'inline-block' : 'block';

  return `
<div class="emr-bilingual-title level-${level}" style="margin-top:${style.marginTop}px;margin-bottom:${style.marginBottom}px;text-align:${textAlign};">
  <div class="emr-bilingual-title-cn" style="font-size:${cnPx}px;font-weight:${style.cnFontWeight};font-family:${style.fontFamily};letter-spacing:${style.cnLetterSpacing};line-height:${style.cnLineHeight};color:#1a202c;white-space:nowrap;display:${display};font-style:normal;">${escapeHtml(cn)}</div>
  ${en ? `<div class="emr-bilingual-title-en" style="font-size:${enPx}px;font-weight:${style.enFontWeight};font-family:${style.fontFamily};letter-spacing:${enLetterSpacingPx}px;line-height:${style.enLineHeight};color:#475569;white-space:nowrap;margin-top:1px;display:block;font-style:normal;text-transform:uppercase;">${escapeHtml(en)}</div>` : ''}
</div>`;
}

/**
 * 把纯文本按行切分，识别标题行，生成带样式的 HTML 字符串（打印模板用）。
 * 标题用精确等长英文，非标题行用 <p> 包裹。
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
// React 渲染：把纯文本转成 JSX 元素数组
// ============================================================

export function renderEmrSectionsReact(text: string): (JSX.Element | string)[] {
  if (!text) return [];
  const lines = text.split('\n');
  const result: (JSX.Element | string)[] = [];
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
      const en = SECTION_EN_MAP[title] || '';
      result.push(
        <BilingualTitle key={`t-${titleKey++}`} cn={title} en={en} level={2} />,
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
    color: #475569;
    white-space: nowrap;
    font-style: normal !important;
    text-transform: uppercase;
  }
  .emr-paragraph {
    margin: 0;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    white-space: normal;
  }
`;

export default BilingualTitle;
