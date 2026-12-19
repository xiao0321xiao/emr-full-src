/**
 * 患者信息格式化工具
 *
 * 统一全站患者信息显示格式：
 * 科室：xx 病区：xx 床号：xx 住院号：xx（或门诊号：xx）
 *
 * 字段顺序：科室 → 病区 → 床号 → 编号
 * 字段间用空格分隔，空字段跳过
 */

export interface PatientInfoForFormat {
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
}

/**
 * 根据编号前缀返回标签
 * - MZ开头 → 门诊号
 * - ZY开头 → 住院号
 * - 其他 → 编号（兜底）
 */
export function getPatientNoLabel(patientNo: string): string {
  if (!patientNo) return '编号';
  const prefix = patientNo.slice(0, 2).toUpperCase();
  if (prefix === 'MZ') return '门诊号';
  if (prefix === 'ZY') return '住院号';
  return '编号';
}

/**
 * 解析患者用于展示的编号：住院文书优先住院号（ZY），无住院号再回退主编号（patientNo）。
 * 标签由 getPatientNoLabel 按号段自动判定门诊号/住院号。
 */
export function resolvePatientDisplayNo(p: {
  inpatientNo?: string;
  inpatientNos?: string[];
  patientNo?: string;
} | undefined): string {
  return p?.inpatientNo || p?.inpatientNos?.[0] || p?.patientNo || '';
}

/**
 * 只取真正的住院号（ZY 开头）：
 * - 有 inpatientNo 且非门诊号段 → 用它
 * - 否则若主编号是 ZY 段 → 用它
 * - 门诊号（MZ…）一律不当作住院号返回，避免住院文书误显门诊号
 */
export function pickInpatientNo(p: { inpatientNo?: string; inpatientNos?: string[]; patientNo?: string } | undefined): string {
  const cand = (p?.inpatientNo || '').trim();
  if (cand && !cand.toUpperCase().startsWith('MZ')) return cand;
  const arrayNo = (p?.inpatientNos || []).map((s) => String(s || '').trim()).find((s) => s.toUpperCase().startsWith('ZY'));
  if (arrayNo) return arrayNo;
  const main = (p?.patientNo || '').trim();
  return main.toUpperCase().startsWith('ZY') ? main : '';
}

/**
 * 根据科室名推导病区名
 * - 已有 ward 直接用
 * - 没有 ward 但有 department：
 *   - "科"字结尾 → "科"后加"一病区"（如 精神科 → 精神科一病区）
 *   - "内科/外科"单字科 → 单字 + "一病区"（如 内科 → 内一病区）
 *   - 其他 → 科室名 + "一病区"
 */
export function deriveWardFromDept(dept: string): string {
  if (!dept) return '';

  const cleanDept = normalizeDepartmentName(dept);
  const deptWithWard = (dept || '').trim();
  if (/([一二三四五六七八九十百]+病区|病区)$/.test(deptWithWard)) {
    return collapseRepeatedWard(deptWithWard);
  }

  // 特殊单字科：内科 → 内一病区，外科 → 外一病区
  if (cleanDept === '内科') return '内一病区';
  if (cleanDept === '外科') return '外一病区';
  if (cleanDept === '儿科') return '儿一病区';
  if (cleanDept === '妇科') return '妇一病区';

  // 以"科"结尾：精神科 → 精神科一病区
  if (cleanDept.endsWith('科')) {
    return `${cleanDept}一病区`;
  }

  // 兜底
  return `${cleanDept}一病区`;
}

/**
 * 科别只保留科室名，去掉末尾的“一病区/二病区/病区”等病区后缀。
 * 合并后的六病区形如“精神病学科·精神科二病区”，科别只应显示“精神病学科”，
 * 不能把“·精神科”也带进科别栏。
 * 例：精神心理科一病区 → 精神心理科
 */
export function normalizeDepartmentName(dept: string | undefined): string {
  const clean = String(dept || '').trim().replace(/(?:[一二三四五六七八九十百]+病区|病区|[一二三四五六七八九十百]+)$/g, '').trim();
  // 精神病学科合并后的六个病区，科别统一只显示“精神病学科”；儿童/老年精神科一并合并
  if (/^(精神病学科|临床心理|精神科|精神心理科|儿童精神科|老年精神科|儿童青少年心理科|老年精神心理科)$/.test(clean)) return '精神病学科';
  if (clean.includes('·')) return clean.split('·')[0].trim();
  return clean;
}

/**
 * 病区名去重：把“一病区一病区”“精神心理科一病区精神心理科一病区”收敛成一个。
 */
export function collapseRepeatedWard(ward: string | undefined): string {
  let value = String(ward || '').trim();
  if (!value) return '';
  for (let i = 0; i < 3; i += 1) {
    const next = value.replace(/([^（）()]{1,30}?病区)\1$/g, '$1');
    if (next === value) break;
    value = next;
  }
  return value;
}

/**
 * 获取最终病区名：优先用传入的 ward，否则从 department 推导；统一去掉重复病区后缀。
 */
export function resolveWard(ward: string | undefined, department: string | undefined): string {
  const dept = String(department || '').trim();
  let value = String(ward || '').trim();
  if (!value) {
    value = deriveWardFromDept(dept);
  }
  return collapseRepeatedWard(value);
}

/**
 * 格式化一行患者信息字符串
 * 输出示例："科室：精神科 病区：精神科一病区 床号：001 住院号：ZY20250001"
 * 空字段跳过，字段间用空格分隔
 */
export function formatPatientLine(info: PatientInfoForFormat, opts?: { escape?: boolean }): string {
  const parts: string[] = [];
  const esc = (v: string): string =>
    opts?.escape ? v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : v;

  if (info.department) {
    parts.push(`科别：${esc(normalizeDepartmentName(info.department))}`);
  }

  const ward = resolveWard(info.ward, info.department);
  if (ward) {
    parts.push(`病区：${esc(ward)}`);
  }

  if (info.bedNo) {
    parts.push(`床号：${esc(info.bedNo)}`);
  }

  if (info.patientNo) {
    const label = getPatientNoLabel(info.patientNo);
    parts.push(`${label}：${esc(info.patientNo)}`);
  }

  return parts.join('　');
}

export default {
  getPatientNoLabel,
  resolvePatientDisplayNo,
  pickInpatientNo,
  deriveWardFromDept,
  resolveWard,
  formatPatientLine,
};
