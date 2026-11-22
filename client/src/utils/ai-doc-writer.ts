import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import type { Patient } from '@client/src/data/patients';

/** 患者基本信息上下文（供 AI 生成文书时引用） */
export function patientContextLine(p: Patient | null | undefined): string {
  if (!p) return '（当前未选择患者，以下信息留空，按模板占位生成）';
  const parts: string[] = [];
  if (p.name) parts.push(`姓名：${p.name}`);
  if (p.gender) parts.push(`性别：${p.gender}`);
  if (p.age != null && String(p.age) !== '') parts.push(`年龄：${p.age}`);
  if (p.department) parts.push(`科别：${p.department}`);
  if (p.ward) parts.push(`病区：${p.ward}`);
  if (p.bedNo) parts.push(`床号：${p.bedNo}`);
  if (p.patientNo) parts.push(`住院/门诊号：${p.patientNo}`);
  if (p.admissionDate) parts.push(`入院日期：${p.admissionDate}`);
  if (p.diagnosis) parts.push(`诊断：${p.diagnosis}`);
  if (p.phone) parts.push(`联系电话：${p.phone}`);
  if (p.outpatientNo) parts.push(`门诊号：${p.outpatientNo}`);
  if (p.inpatientNo) parts.push(`住院号：${p.inpatientNo}`);
  if (!p.outpatientNo && !p.inpatientNo && p.patientNo) {
    const label = /^MZ/i.test(p.patientNo) ? '门诊号' : /^ZY/i.test(p.patientNo) ? '住院号' : '编号';
    parts.push(`${label}：${p.patientNo}`);
  }
  return parts.join('，') || '（患者信息为空）';
}

/** 各文书类型的写作角色与要点 */
const DOC_SYSTEM: Record<string, string> = {
  'inpatient-record':
    '你是精神科住院病历书写助理。严格按以下分节输出，每节以【节名】开头、内容写在下一行：【主诉】【现病史】【既往史】【个人史】【家族史】【体格检查】【辅助检查】【初步诊断】【诊断依据】【鉴别诊断】【诊疗计划】。不要复述患者姓名、性别、年龄、科别、病区、床号、门诊号、住院号、入院日期（表头已列出）。信息不足处用“未提供”或占位横线标注，不得编造具体检查数值与既往病史。使用规范病历书面语，分点清晰。',
  'discharge-summary':
    '你是精神科出院小结书写助理。请依据患者信息、入院情况与现有草稿，撰写出院小结：入院诊断、入院情况、诊疗经过、出院情况、出院诊断、出院医嘱与随访建议。信息不足处留占位，不得编造检查结果。语言简洁、条理清楚。',
  'first-course':
    '你是精神科首次病程记录书写助理。请撰写首次病程记录：病例特点、初步诊断、诊断依据、鉴别诊断、诊疗计划。信息不足处留占位，不得编造。',
  'daily-course':
    '你是精神科日常病程记录书写助理。请依据患者信息与现有草稿撰写当日病程：病情变化、查体要点、辅助检查、诊疗调整、下一步计划。信息不足处留占位，不得编造具体数值。',
  'consultation':
    '你是会诊记录书写助理。请撰写会诊意见：病情摘要、会诊目的、会诊所见、建议与处理意见。信息不足处留占位。',
  'discussion':
    '你是病例讨论记录书写助理。请整理病例讨论要点：病史摘要、讨论意见、诊断与治疗结论。信息不足处留占位。',
  default:
    '你是电子病历书写助理。请依据患者信息与现有草稿，撰写规范、条理清晰的病历文书内容；信息不足处用占位横线标注，不得编造检查数值、既往病史或诊断。',
};

export interface GenerateDocParams {
  /** 文书类型 key，对应 DOC_SYSTEM；缺省走 default */
  docType?: string;
  /** 文书标题，如“住院病历”“出院小结” */
  docTitle: string;
  patient: Patient | null;
  /** 现有草稿内容（保留已有表述，避免覆盖已填信息） */
  draft?: string;
  /** 医生补充的写作要求/提示 */
  instruction?: string;
  /** 额外上下文（既往文书摘要、辅助检查结果等） */
  extraContext?: string;
  /** 输出最大 token 数；缺省后端兜底 16384 */
  maxTokens?: number;
}

/**
 * 调用云端大模型生成文书正文。
 * 返回剥离思考块后的纯文本；失败时由调用方捕获。
 */
export async function generateDocText(params: GenerateDocParams): Promise<string> {
  const { docType = 'default', docTitle, patient, draft = '', instruction = '', extraContext = '', maxTokens } = params;

  const system = DOC_SYSTEM[docType] || DOC_SYSTEM.default;

  // 从写作要求中提取字数目标（兼容“5000字 / 5千字 / 5000汉字 / 5000个字 / 5000个汉字”）
  const wordMatch = instruction ? instruction.match(/(\d+(?:\.\d+)?)\s*(千?)\s*(?:个|汉)*字/) : null;
  const targetWords = wordMatch ? Math.round(Number(wordMatch[1]) * (wordMatch[2] === '千' ? 1000 : 1)) : 0;

  // 输出额度：显式传入优先；否则按目标字数预留中文正文与模型推理额度，封顶 32768，默认 16384
  const resolvedMaxTokens = maxTokens
    ?? (targetWords > 0 ? Math.min(Math.ceil(targetWords * 2.5), 32768) : 16384);

  const userLines: string[] = [`请撰写《${docTitle}》。`];
  userLines.push(`患者信息：${patientContextLine(patient)}`);
  if (extraContext) userLines.push(`补充资料：${extraContext}`);
  if (draft && draft.trim()) {
    userLines.push(`现有草稿（请保留其中已填写的有效信息，在此基础上补全润色，不要删除已填内容）：\n${draft}`);
  }
  if (instruction && instruction.trim()) {
    userLines.push(`本次写作要求：${instruction.trim()}`);
    if (targetWords > 0) {
      userLines.push(`篇幅硬性要求：全文总字数必须达到 ${targetWords} 字左右（允许上下浮动 10%），各段落充分展开、内容充实，逐条写明；严禁过早收尾、严禁大量留空或只写提纲；信息不足处按病历规范合理展开表述，但不得编造具体检查数值与既往病史。`);
    }
  }
  userLines.push('不要复述患者姓名、性别、年龄、科室、病区、床号、门诊号、住院号、病案号、日期等表头已列出的身份信息；不要输出患者签名、医生签名、见证人签名等签名区；不要输出文书标题或书名号标题行。');
  userLines.push('请直接输出本字段/文书所需的正文内容，不要输出解释性开场白，不要使用 Markdown 代码围栏。');

  const res = await aiChat({
    system,
    messages: [{ role: 'user', content: userLines.join('\n') }],
    temperature: 0.5,
    maxTokens: resolvedMaxTokens,
  });
  return cleanDocMarkdown(stripThink(res.reply || ''));
}
