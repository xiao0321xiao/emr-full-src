import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import type { Patient } from '@client/src/data/patients';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { listPresetOrderItems } from './order-pricing';

/**
 * 本地大模型上下文只有 4096 token（Ollama deepseek-r1:14b 默认 num_ctx），
 * 之前把「药名规格索引 + 全部预设项目 + 260 个量表 + 全量病历」一次性塞进提示词，
 * 单条请求就超过 10k token，模型直接返回空内容，前端于是报「AI 未解析出可开具的医嘱」。
 * 这里把所有索引压到可控体积：整条提示词控制在 ~2200 字以内，留足输出空间。
 */

/** 精神科最常用药的药名关键词（库内通用名多带盐根，用关键词匹配更稳） */
const COMMON_PSYCH_DRUG_KEYWORDS = [
  '喹硫平',
  '奥氮平',
  '利培酮',
  '阿立哌唑',
  '帕利哌酮',
  '丙戊酸钠',
  '碳酸锂',
  '拉莫三嗪',
  '舍曲林',
  '艾司西酞普兰',
  '文拉法辛',
  '米氮平',
];

/** 只取每种药的前两个规格，避免索引膨胀 */
const PSYCH_DRUG_SPEC_INDEX = COMMON_PSYCH_DRUG_KEYWORDS.map((kw) => {
  const specs: string[] = [];
  for (const d of DRUG_SPEC_LIST) {
    if (!d.genericName.includes(kw)) continue;
    if (!specs.includes(d.spec)) specs.push(d.spec);
    if (specs.length >= 2) break;
  }
  return specs.length ? `${kw}(${specs.join('/')})` : '';
})
  .filter(Boolean)
  .join('、');

/** 医院预设的护理/饮食/监护/治疗项目，每类只取前 6 条 */
const PRESET_ORDER_PRICE_INDEX = ['护理', '饮食', '监护', '治疗']
  .flatMap((type) => listPresetOrderItems(type).slice(0, 6))
  .map((item) => `${item.type}·${item.name} ¥${Number(item.price).toFixed(0)}/${item.unit}`)
  .join('；');

/** 常用量表只取前 40 条 */
const SCALE_PRICE_INDEX = SCALE_LIST_FOR_EXAM.slice(0, 40)
  .map((scale) => `${scale.name} ¥${Number(scale.price).toFixed(0)}`)
  .join('；');

/** 病历资料最多带 2000 字（保留最近记录） */
const MAX_HISTORY_CHARS = 2000;

const PROTOCOL = '你是精神科医嘱开具助理。严格按固定行协议输出医嘱清单：每条医嘱单独一行，字段以｜分隔，顺序为类别｜医嘱内容｜剂量｜频次｜用法｜单价（元）；类别限护理常规/饮食/药物治疗/检查化验/手术相关/其他。所有医嘱必须有单价，单价填数字，不得为空、写“待定”或填0；优先从下面医院预设项目和在库药品规格中选择，直接使用其预设价格；只有医院没有的项目才自定义，价格参照同类合理定价。不得编造检查数值；药品用法用量仅供参考，需医生核对。总数控制在 10 行以内，不要输出解释性开场白、标题、Markdown 表格、代码围栏或签名区。';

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
  /** 该患者全部既往病历、门诊/住院文书与量表结果，供用药与检查决策参考 */
  clinicalHistory?: string;
  /**
   * full：带医院项目库索引（默认）
   * compact：只保留协议与少量示例，用于超长上下文导致空回复时的二次尝试
   */
  mode?: 'full' | 'compact';
}

/** 调用云端配置的大模型生成医嘱建议纯文本；失败由调用方捕获。 */
export async function generateOrderSuggestionText(
  params: GenerateOrderSuggestionTextParams,
): Promise<string> {
  const { patient, existingOrders = '', instruction = '', clinicalHistory = '', mode = 'full' } = params;

  const system = mode === 'compact'
    ? PROTOCOL
      + '剂量写成“25mg”“1片”这种可直接执行的形式，频次写“每日1次/每日2次/必要时”，用法写“口服/肌注/静滴/皮下注射”。'
    : PROTOCOL
      + (PSYCH_DRUG_SPEC_INDEX ? `常用药品在库规格（剂量只能取括号内数值或其整数片关系）：${PSYCH_DRUG_SPEC_INDEX}。` : '')
      + (PRESET_ORDER_PRICE_INDEX ? `医院预设项目及价格：${PRESET_ORDER_PRICE_INDEX}。` : '')
      + (SCALE_PRICE_INDEX ? `医院量表目录（开量表时必须原样选名）：${SCALE_PRICE_INDEX}。` : '');

  const userLines: string[] = [`患者信息：${patientContextLine(patient)}`];
  const history = clinicalHistory.trim();
  if (history) {
    const clipped = history.length > MAX_HISTORY_CHARS
      ? `（仅保留最近记录）\n${history.slice(history.length - MAX_HISTORY_CHARS)}`
      : history;
    userLines.push(`既往与本次病历资料（开药必须结合，诊断/用药/过敏要与之一致）：\n${clipped}`);
  }
  if (existingOrders.trim()) {
    userLines.push(`已开医嘱（避免重复）：${existingOrders.trim().slice(0, 300)}`);
  }
  if (instruction.trim()) {
    userLines.push(`医生补充要求：${instruction.trim()}`);
  }
  userLines.push('请直接输出医嘱清单正文，每行一条，用｜分隔字段。');

  const res = await aiChat({
    system,
    messages: [{ role: 'user', content: userLines.join('\n') }],
    temperature: 0.4,
    maxTokens: 1200,
  });

  return cleanDocMarkdown(stripThink(res.reply || ''));
}
