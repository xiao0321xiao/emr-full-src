import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import type { Patient } from '@client/src/data/patients';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { listPresetOrderItems } from './order-pricing';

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
  '氟西汀',
  '帕罗西汀',
  '文拉法辛',
  '米氮平',
  '度洛西汀',
  '丁螺环酮',
  '劳拉西泮',
  '阿普唑仑',
  '氯硝西泮',
  '唑吡坦',
  '右佐匹克隆',
  '氯氮平',
  '舒必利',
  '氨磺必利',
];

const PSYCH_DRUG_SPEC_INDEX = COMMON_PSYCH_DRUG_KEYWORDS.map((kw) => {
  const groups = new Map<string, string[]>();
  for (const d of DRUG_SPEC_LIST) {
    if (!d.genericName.includes(kw)) continue;
    if (!groups.has(d.genericName)) groups.set(d.genericName, []);
    const arr = groups.get(d.genericName)!;
    if (!arr.includes(d.spec)) arr.push(d.spec);
  }
  return [...groups].map(([name, specs]) => `${name}(${specs.join('/')})`).join('、');
})
  .filter(Boolean)
  .join('；');

/** 医院预设的护理/检查/检验/治疗/饮食/监护项目及单价，要求 AI 优先直接选；只放基础类别，控制提示词体积 */
const PRESET_ORDER_PRICE_INDEX = ['护理', '饮食', '监护', '治疗']
  .flatMap((type) => listPresetOrderItems(type))
  .map((item) => `${item.type}·${item.name}${item.specification && item.specification !== '-' ? `(${item.specification})` : ''} ¥${Number(item.price).toFixed(2)}/${item.unit}`)
  .join('；');

/** 常用量表目录（名称 + 单价），AI 开量表检查时必须从这里选，避免编造不存在的量表 */
const SCALE_PRICE_INDEX = SCALE_LIST_FOR_EXAM.slice(0, 260)
  .map((scale) => `${scale.name} ¥${Number(scale.price).toFixed(2)}`)
  .join('；');

/** 常用精神科药品的规格与包装单价，供 AI 开自定义药嘱时直接落价 */
const PSYCH_DRUG_PRICE_INDEX = COMMON_PSYCH_DRUG_KEYWORDS.map((kw) => {
  const rows: string[] = [];
  for (const d of DRUG_SPEC_LIST) {
    if (!d.genericName.includes(kw)) continue;
    rows.push(`${d.genericName}${d.spec} ¥${Number(d.price).toFixed(2)}/${d.unit}`);
  }
  return rows.join('、');
})
  .filter(Boolean)
  .join('；');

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
}

/** 调用云端配置的大模型生成医嘱建议纯文本；失败由调用方捕获。 */
export async function generateOrderSuggestionText(
  params: GenerateOrderSuggestionTextParams,
): Promise<string> {
  const { patient, existingOrders = '', instruction = '', clinicalHistory = '' } = params;

  const system =
    '你是精神科医嘱开具助理。严格按固定行协议输出医嘱清单：每条医嘱单独一行，字段以｜分隔，顺序为类别｜医嘱内容｜剂量｜频次｜用法｜单价（元）；类别限护理常规/饮食/药物治疗/检查化验/手术相关/其他。所有医嘱必须有单价，单价填数字，不得为空、写“待定”或填0；优先从下面医院预设项目和在库药品规格中选择，直接使用其预设价格；只有医院没有的必须自定义项目，才可自行给价，价格参照同类项目合理定价。不得编造具体检查数值；药品用法用量仅供参考，需由医生核对。不要输出解释性开场白、标题、Markdown 代码围栏或签名区。'
    + (PSYCH_DRUG_SPEC_INDEX
      ? `常用精神科药品在库规格（剂量只能取括号内的数值，或其整数片/半片关系，不得给出无法拆分的剂量）：${PSYCH_DRUG_SPEC_INDEX}。`
      : '')
    + `医院预设医嘱项目及价格（优先直接选用）：${PRESET_ORDER_PRICE_INDEX}。`
    + (SCALE_PRICE_INDEX ? `医院量表目录（开量表检查时必须从这里原样选名称）：${SCALE_PRICE_INDEX}。` : '')
    + '医院已有手术/操作目录（含性别肯定手术，名称较长时用标准术式名）；量表、检查、手术、药品要按医生要求分别成条，不要只开一类。'
    + `常用精神科药品包装单价（药名+规格）：${PSYCH_DRUG_PRICE_INDEX}。`;

  const userLines: string[] = [
    `患者信息：${patientContextLine(patient)}`,
  ];
  if (clinicalHistory.trim()) {
    userLines.push(`该患者既往与本次病历资料（门诊病历、住院病历、病程记录、量表结果，开药前必须逐项阅读并结合）：\n${clinicalHistory.trim()}`);
    userLines.push('开药要求：诊断、症状、既往用药与过敏史必须与上述病历一致；优先沿用病历中已有效且未禁忌的药物，避免与已开医嘱重复；如病历提示既往用药无效或不良反应，应调整方案并在医嘱中体现。');
  }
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
