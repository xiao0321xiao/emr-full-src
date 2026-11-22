import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import type { Patient } from '@client/src/data/patients';

function patientContextLine(patient: Patient | null | undefined): string {
  if (!patient) return '（当前未选择患者，患者信息留空，按占位生成）';
  const parts: string[] = [];
  if (patient.name) parts.push(`姓名：${patient.name}`);
  if (patient.gender) parts.push(`性别：${patient.gender}`);
  if (patient.age != null && String(patient.age) !== '') parts.push(`年龄：${patient.age}`);
  if (patient.department) parts.push(`科别：${patient.department}`);
  if (patient.ward) parts.push(`病区：${patient.ward}`);
  if (patient.bedNo) parts.push(`床号：${patient.bedNo}`);
  if (patient.patientNo) parts.push(`编号：${patient.patientNo}`);
  if (patient.outpatientNo) parts.push(`门诊号：${patient.outpatientNo}`);
  if (patient.inpatientNo) parts.push(`住院号：${patient.inpatientNo}`);
  if (patient.admissionDate) parts.push(`入院日期：${patient.admissionDate}`);
  if (patient.diagnosis) parts.push(`诊断：${patient.diagnosis}`);
  return parts.join('，') || '（患者信息为空）';
}

export interface GenerateOrderSuggestionTextParams {
  patient: Patient | null;
  existingOrders?: string;
  instruction?: string;
}

/** 调用云端配置的大模型生成医嘱建议纯文本；失败由调用方捕获。 */
export async function generateOrderSuggestionText(
  params: GenerateOrderSuggestionTextParams,
): Promise<string> {
  const { patient, existingOrders = '', instruction = '' } = params;

  const system =
    '你是精神科医嘱开具助理。严格按固定行协议输出医嘱清单：每条医嘱单独一行，字段以｜分隔，顺序为类别｜医嘱内容｜剂量｜频次｜用法；类别限护理常规/饮食/药物治疗/检查化验/手术相关/其他。不得编造具体检查数值；药品用法用量仅供参考，需由医生核对。不要输出解释性开场白、标题、Markdown 代码围栏或签名区。';

  const userLines: string[] = [
    `患者信息：${patientContextLine(patient)}`,
  ];
  if (existingOrders.trim()) {
    userLines.push(`已开医嘱（避免重复开具）：${existingOrders.trim()}`);
  }
  if (instruction.trim()) {
    userLines.push(`医生补充要求：${instruction.trim()}`);
  }
  userLines.push('请直接输出医嘱清单正文。');

  const res = await aiChat({
    system,
    messages: [{ role: 'user', content: userLines.join('\n') }],
    temperature: 0.5,
    maxTokens: 2048,
  });

  return cleanDocMarkdown(stripThink(res.reply || ''));
}
