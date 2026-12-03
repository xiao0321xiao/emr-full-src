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

  // 特殊单字科：内科 → 内一病区，外科 → 外一病区
  if (dept === '内科') return '内一病区';
  if (dept === '外科') return '外一病区';
  if (dept === '儿科') return '儿一病区';
  if (dept === '妇科') return '妇一病区';

  // 以"科"结尾：精神科 → 精神科一病区
  if (dept.endsWith('科')) {
    return `${dept}一病区`;
  }

  // 兜底
  return `${dept}一病区`;
}

/**
 * 获取最终病区名：优先用传入的 ward，否则从 department 推导
 */
export function resolveWard(ward: string | undefined, department: string | undefined): string {
  if (ward) return ward;
  if (department) return deriveWardFromDept(department);
  return '';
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
    parts.push(`科别：${esc(info.department)}`);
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
