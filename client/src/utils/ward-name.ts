/**
 * 住院病区命名工具
 * 将住院科室名称转换为 "N病区" 格式
 *
 * 规则：
 * - 内科 → 一病区
 * - 外科 → 二病区
 * - 儿科 → 三病区
 * - 以此类推，使用中文数字
 *
 * 注意：门诊科室不加病区后缀
 */

import { PSY_WARD_ORDER } from '@client/src/utils/ward-order';

/** 中文数字 0-99 */
const CN_NUMBERS = [
  '零', '一', '二', '三', '四', '五', '六', '七', '八', '九',
  '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九',
  '二十', '二十一', '二十二', '二十三', '二十四', '二十五', '二十六', '二十七', '二十八', '二十九',
  '三十', '三十一', '三十二', '三十三', '三十四', '三十五', '三十六', '三十七', '三十八', '三十九',
  '四十', '四十一', '四十二', '四十三', '四十四', '四十五', '四十六', '四十七', '四十八', '四十九',
  '五十',
];

/**
 * 阿拉伯数字转中文数字（0-99）
 */
export function numberToChinese(num: number): string {
  if (num < 0) return String(num);
  if (num <= 50) return CN_NUMBERS[num];
  if (num < 100) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    if (ones === 0) return `${CN_NUMBERS[tens]}十`;
    return `${CN_NUMBERS[tens]}十${CN_NUMBERS[ones]}`;
  }
  return String(num);
}

/**
 * 常用住院科室到病区序号的映射
 * 如果科室不在此列表中，使用科室名 + "病区"
 */
const DEPT_WARD_MAP: Record<string, number> = {
  '内科': 1,
  '神经内科': 2,
  '心血管内科': 3,
  '呼吸内科': 4,
  '消化内科': 5,
  '内分泌科': 6,
  '肾内科': 7,
  '血液科': 8,
  '风湿免疫科': 9,
  '感染科': 10,
  '肿瘤科': 11,
  '普通内科': 12,
  '老年病科': 13,
  '外科': 20,
  '普外科': 21,
  '骨科': 22,
  '神经外科': 23,
  '心胸外科': 24,
  '泌尿外科': 25,
  '肝胆外科': 26,
  '甲状腺乳腺外科': 27,
  '胸外科': 28,
  '心脏外科': 29,
  '肝胆胰外科': 30,
  '乳腺外科': 31,
  '烧伤科': 32,
  '整形外科': 33,
  '小儿外科': 34,
  '妇产科': 40,
  '妇科': 41,
  '产科': 42,
  '生殖医学科': 43,
  '儿科': 50,
  '新生儿科': 51,
  '小儿呼吸科': 52,
  '小儿消化科': 53,
  '小儿心血管科': 54,
  '小儿神经科': 55,
  '小儿内分泌科': 56,
  '儿童保健科': 57,
  '精神科': 60,
  '精神心理科': 61,
  '临床心理科': 62,
  '心身医学科': 63,
  '精神卫生中心': 64,
  '心身病房': 65,
  '老年精神科': 66,
  '儿童精神科': 67,
  '重症医学科（ICU）': 70,
  'ICU': 70,
  '中医科': 80,
  '中医内科': 81,
  '康复医学科': 82,
  '急诊科': 90,
  '全科医学科': 91,
  '眼科': 100,
  '耳鼻喉科': 101,
  '口腔科': 102,
  '皮肤科': 103,
  '麻醉科': 110,
  '手术室': 111,
};

/**
 * 生成带科室名的完整病区名称（如「精神科一病区」「普通外科二病区」）
 *
 * 规则：
 * - 科室名以「科」结尾 → 直接加数字 + 病区（如「普通外科」→「普通外科二病区」）
 * - 科室名不以「科」结尾 → 补「科」再加数字 + 病区（如「精神」→「精神科一病区」）
 *
 * @param deptName 科室名称
 * @param wardIndex 病区序号（从 1 开始）
 * @returns 完整病区名称
 */
export function generateWardName(deptName: string, wardIndex: number): string {
  if (!deptName) return '';
  if (deptName === '精神病学科') {
    const psyWards = PSY_WARD_ORDER;
    return psyWards[wardIndex - 1] || '';
  }
  const cnNum = numberToChinese(wardIndex);
  const prefix = deptName.endsWith('科') ? deptName : `${deptName}科`;
  return `${prefix}${cnNum}病区`;
}

/**
 * 获取科室对应的病区序号名称（不含科室名前缀，如「一病区」「二病区」）
 * @param deptName 科室名称
 * @param isInpatient 是否为住院科室（住院才加病区后缀）
 * @returns 格式化后的病区序号名称
 */
export function getWardName(deptName: string, isInpatient = true): string {
  if (!deptName) return '';
  if (!isInpatient) return deptName;

  const wardNum = DEPT_WARD_MAP[deptName];
  if (wardNum !== undefined) {
    return `${numberToChinese(wardNum)}病区`;
  }

  // 不在映射表中，使用科室名 + "病区"
  return `${deptName}病区`;
}

/**
 * 格式化住院科室显示：科室名（N病区）
 * @param deptName 科室名称
 * @param isInpatient 是否为住院科室
 * @returns 格式化后的显示名称
 */
export function formatInpatientDept(deptName: string, isInpatient = true): string {
  if (!deptName) return '';
  if (!isInpatient) return deptName;
  const wardName = getWardName(deptName, true);
  return `${deptName}（${wardName}）`;
}

export default getWardName;
