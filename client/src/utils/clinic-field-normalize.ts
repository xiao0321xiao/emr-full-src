/**
 * 门诊病历字段落库前的口径归一化。
 * 单独成文件便于单测：这两个规则决定写入病历的最终文字，不能只靠提示词。
 */

/** “一般情况”缺少生命体征时的标准待查模板 */
export const GENERAL_CONDITION_TEMPLATE =
  '体温：待查；脉搏：待查；呼吸：待查；血压：待查；神志：待查；精神、营养、发育、体型及查体合作情况：待查。';

const HISTORY_MARK =
  /主诉|现病史|既往史|个人史|家族史|情绪|情感|睡眠|入睡|失眠|早醒|饮食|食欲|兴趣|低落|焦虑|抑郁|烦躁|自述|病程|诊治经过|服药/;
const PHYSICAL_MARK = /体温|脉搏|呼吸|血压|神志|意识|营养|发育|体型|查体|合作/;

/**
 * “一般情况”只允许生命体征与一般状态：
 * 先按句剔除混入的症状/病史描述，剩下不足两项生命体征时整体回退“待查”模板。
 */
export function normalizeGeneralConditionText(raw: string): {
  text: string;
  fellBack: boolean;
  droppedHistory: boolean;
} {
  const source = String(raw || '').trim();
  if (!source) return { text: GENERAL_CONDITION_TEMPLATE, fellBack: true, droppedHistory: false };
  const parts = source
    .split(/[；;。\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const kept = parts.filter((s) => !(HISTORY_MARK.test(s) && !PHYSICAL_MARK.test(s)));
  const droppedHistory = kept.length !== parts.length;
  let text = kept.join('；').replace(/[；;，,。\s]+$/, '');
  const vitalCount = (text.match(/体温|脉搏|呼吸|血压/g) || []).length;
  if (vitalCount < 2) return { text: GENERAL_CONDITION_TEMPLATE, fellBack: true, droppedHistory };
  // “神志：意识清醒，神志正常”这类重复表述收敛为“神志：清楚”
  text = text.replace(/神志[：:]\s*(?:意识)?(?:清醒|清楚)[^；;。]*/g, '神志：清楚');
  return { text: `${text}。`, fellBack: false, droppedHistory };
}

/**
 * 既往史/个人史/家族史：未采集到的信息写“未提供”，
 * 不接受“否认/无/未提及……”这类阴性结论；句中有具体年限、疾病名等实质内容时保留原样。
 */
export function normalizeUncollectedHistory(raw: string): string {
  const value = String(raw || '').trim();
  if (!value) return value;
  const stripped = value.replace(/^(?:既往史|既往病史|个人史|家族史)\s*[:：]\s*/, '').trim();
  const soleNegative =
    /^(?:患者|其)?(?:及家属)?(?:均|皆|自述|自诉|诉)?\s*(?:未(?:提及|询问|诉及|诉|提供|采集|问到|获知|见异常)|否认|无|不详|不清楚)[\s\S]{0,48}$/;
  if (!soleNegative.test(stripped)) return value;
  if (
    /\d+\s*(?:年|月|天|次|岁)|高血压|糖尿病|冠心病|肝炎|结核|肿瘤|精神分裂|抑郁|躁狂|手术史|过敏史|吸烟|饮酒|烟酒|输血|冶游|疫区|月经|婚育/.test(
      stripped,
    )
  ) {
    return value;
  }
  return '未提供';
}
