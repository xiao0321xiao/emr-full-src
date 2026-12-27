/**
 * 门诊收费口径（郴州 / 湖南省医疗服务价格目录）
 *
 * 依据：
 * 1) 郴发改发〔2016〕209号：郴州市城市公立医院医药价格改革指导意见——挂号费与诊查费合并为「诊查费」。
 * 2) 郴医保发〔2020〕23号《郴州市现行医疗服务价格目录（2020）》：主任医师诊查费 24 元/人次（2020-05-15 起）。
 *    来源：郴州市第一人民医院集团就"门诊诊查费价格标准调整"的官方说明。
 * 3) 《湖南省医疗服务价格项目目录（2024年版）》(湘医保发〔2024〕11号)：
 *    普通门诊诊查费（主治及以下）6 元、副主任医师门诊诊查费 25 元、主任医师门诊诊查费 35 元、
 *    知名专家门诊诊查费 78 元（须备案）；急诊诊查费＝相应门诊诊查费 + 2 元。
 * 4) 药事服务费：湖南省未设"普通门诊药事服务费"项目，不得按人次加收；
 *    只有"药学门诊诊查费"（限省、市三级公立医疗机构）：主管药师 10 元、副主任药师 25 元、主任药师 35 元，
 *    且仅限独立药学门诊，不得计入普通门诊处方收费。
 *
 * 本院按郴州市执行价（低于省最高指导价），如需上调只改这里。
 */

export type RegTypeKey = '普通号' | '专家号' | '急诊号';

/** 诊查费（已含挂号费） */
export const CLINIC_EXAM_FEE = {
  /** 普通门诊：主治及以下 */
  general: 8,
  /** 副主任医师门诊 */
  associateChief: 16,
  /** 主任医师门诊 */
  chief: 24,
  /** 知名专家门诊（须报医保、卫健备案后才可执行） */
  famous: 78,
} as const;

/** 急诊诊查费＝相应门诊诊查费 + 2 元 */
export const EMERGENCY_SURCHARGE = 2;

/** 挂号号别对应收费（本院号别只有普通/专家/急诊三类） */
export const REG_TYPE_FEES: Record<RegTypeKey, number> = {
  普通号: CLINIC_EXAM_FEE.general,
  专家号: CLINIC_EXAM_FEE.chief,
  急诊号: CLINIC_EXAM_FEE.general + EMERGENCY_SURCHARGE,
};

/** 药学门诊诊查费（独立药学门诊才可收取，普通门诊处方不加收） */
export const PHARMACY_CLINIC_FEE = {
  pharmacistInCharge: 10,
  associateChiefPharmacist: 25,
  chiefPharmacist: 35,
} as const;

/** 普通门诊药事服务费：湖南省无此收费项目，固定 0 */
export const GENERAL_PHARMACY_SERVICE_FEE = 0;

/** 6 周岁及以下儿童诊查费加收 50% */
export const CHILD_SURCHARGE_RATE = 0.5;

export function regFeeOf(regType: string | undefined): number {
  const key = (regType || '').trim() as RegTypeKey;
  return REG_TYPE_FEES[key] ?? REG_TYPE_FEES['普通号'];
}

/**
 * 医生个人诊查费（专家点名/特需价）。
 *
 * 挂号按医生定价：这里列出的医生不按职称统一价，而按本人标准收费；
 * 未列出的医生仍按号别（普通/专家/急诊）或职称取价。
 * 改价只改这张表，收费处、分诊台、患者端三处同时生效。
 */
export const DOCTOR_CONSULT_FEE: Record<string, number> = {
  /* 乐可：主任医师、精神科学科带头人，挂号按特需专家价 1000 元 */
  乐可: 1000,
};

/** 取某位医生的诊查费：医生个人价 > 号别价（急诊在个人价基础上加急诊加价） */
export function doctorFeeOf(doctorName: string | undefined, regType?: string, title?: string): number {
  const name = String(doctorName || '').trim();
  const personal = name ? DOCTOR_CONSULT_FEE[name] : undefined;
  const isEmergency = String(regType || '').trim() === '急诊号';
  if (typeof personal === 'number' && personal > 0) {
    return isEmergency ? personal + EMERGENCY_SURCHARGE : personal;
  }
  if (regType) return regFeeOf(regType);
  const t = String(title || '');
  if (t.includes('知名专家') || t.includes('特需')) return CLINIC_EXAM_FEE.famous;
  if (t.includes('主任') && !t.includes('副主任')) return CLINIC_EXAM_FEE.chief;
  if (t.includes('副主任')) return CLINIC_EXAM_FEE.associateChief;
  return CLINIC_EXAM_FEE.general;
}
