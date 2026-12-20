/**
 * 门诊治疗 / 手术默认价目
 * 说明：病历里勾选的治疗项目原来没有价格，推收费时单价恒为 0，收费窗口无法收费。
 * 这里给一份可维护的默认价目（元），病历里若手工填了 price 则以病历为准。
 * 价目可由医院按物价文件调整，只需改这张表。
 */
export const TREATMENT_DEFAULT_PRICES: Array<{ match: string; price: number; unit: string }> = [
  { match: 'MECT', price: 420, unit: '次' },
  { match: '无抽搐电休克', price: 420, unit: '次' },
  { match: 'rTMS', price: 120, unit: '次' },
  { match: '重复经颅磁刺激', price: 120, unit: '次' },
  { match: '生物反馈', price: 60, unit: '次' },
  { match: '认知行为治疗', price: 150, unit: '次' },
  { match: '人际关系治疗', price: 150, unit: '次' },
  { match: '家庭治疗', price: 180, unit: '次' },
  { match: '团体心理治疗', price: 80, unit: '次' },
  { match: '工娱治疗', price: 40, unit: '次' },
  { match: '失眠CBT-I', price: 150, unit: '次' },
  { match: '放松训练', price: 50, unit: '次' },
  { match: '正念', price: 50, unit: '次' },
  { match: '精神分析', price: 200, unit: '次' },
  { match: '心理动力学', price: 200, unit: '次' },
  { match: '催眠', price: 200, unit: '次' },
  { match: '物理治疗', price: 60, unit: '次' },
  { match: '心理治疗', price: 150, unit: '次' },
  { match: '心理测评', price: 60, unit: '次' },
  { match: '心理量表', price: 60, unit: '次' },
];

/** 手术类默认单价（元/例） */
export const SURGERY_DEFAULT_PRICE = 800;

/**
 * 取治疗项目默认单价。
 * @param name 治疗项目名称（如「MECT（无抽搐电休克治疗）」）
 * @param type 治疗类型（surgery 时走手术价）
 */
export function getTreatmentDefaultPrice(name: string, type?: string): { price: number; unit: string } {
  const text = String(name || '');
  if (type === 'surgery') return { price: SURGERY_DEFAULT_PRICE, unit: '例' };
  if (!text) return { price: 0, unit: '次' };
  const hit = TREATMENT_DEFAULT_PRICES.find((p) => text.includes(p.match));
  if (hit) return { price: hit.price, unit: hit.unit };
  return { price: 0, unit: '次' };
}
