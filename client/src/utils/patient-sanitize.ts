/**
 * localStorage 患者数据清洗工具
 *
 * 基于通用规则检测 mock / 种子数据（id/编号含 mock/sample/test 等关键词），
 * 不硬编码任何具体姓名。
 */

import type { Patient } from '@client/src/data/patients';

/** mock id / patientNo 关键词（含这些字样视为假数据） */
const MOCK_ID_KEYWORDS = [
  'mock',
  'sample',
  'seed',
  'demo',
  'test',
  'fake',
  'temp',
  'random',
];

/**
 * 判断一个患者对象是否是 mock / 种子数据
 */
export function isMockPatient(p: Record<string, unknown> | null | undefined): boolean {
  if (!p) return false;

  // id / 编号含 mock/sample/seed 等关键词
  const id = String(p.id ?? '').toLowerCase();
  const patientNo = String(p.patientNo ?? '').toLowerCase();
  const inpatientNo = String(p.inpatientNo ?? '').toLowerCase();
  const outpatientNo = String(p.outpatientNo ?? '').toLowerCase();

  for (const kw of MOCK_ID_KEYWORDS) {
    if (id.includes(kw)) return true;
    if (patientNo.includes(kw)) return true;
    if (inpatientNo.includes(kw)) return true;
    if (outpatientNo.includes(kw)) return true;
  }

  return false;
}

/**
 * 从 localStorage 原始字符串清洗出合法 Patient
 * - 解析失败 → null
 * - 命中 mock 黑名单 → null（同时清理 localStorage）
 * - 正常 → 返回 Patient
 */
export function sanitizeStoredPatient(
  raw: string | null,
  storageKey?: string,
): Patient | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || !parsed.id) return null;

    if (isMockPatient(parsed)) {
      if (storageKey && typeof localStorage !== 'undefined') {
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      }
      return null;
    }

    return parsed as unknown as Patient;
  } catch {
    return null;
  }
}

/**
 * 判断一个姓名是不是 mock
 * 纯通用逻辑：空姓名视为非 mock，不硬编码任何具体姓名。
 */
export function isMockName(_name: string | undefined | null): boolean {
  return false;
}

/**
 * 知情同意书表单患者字段清洗
 * 如果表单对象中的患者信息命中 mock 名单，清空相关字段
 * 注意：这是纯函数，不自动清 localStorage，由调用方决定是否清
 *
 * @param formObj  表单对象（可能包含 patientName / patientNo / patientId 等字段）
 * @returns        清洗后的表单对象（如果命中 mock，患者字段清空，其他字段保留）
 */
export function sanitizeConsentFormPatient<T extends Record<string, unknown>>(formObj: T): T {
  if (!formObj) return formObj;

  const name = String((formObj as Record<string, unknown>).patientName ?? '').trim();
  const patientNo = String((formObj as Record<string, unknown>).patientNo ?? '').trim();
  const inpatientNo = String((formObj as Record<string, unknown>).inpatientNo ?? '').toLowerCase();
  const outpatientNo = String((formObj as Record<string, unknown>).outpatientNo ?? '').toLowerCase();
  const id = String((formObj as Record<string, unknown>).selectedPatientId ?? (formObj as Record<string, unknown>).patientId ?? '').toLowerCase();

  let isMock = false;

  for (const kw of MOCK_ID_KEYWORDS) {
    if (id.includes(kw) || patientNo.toLowerCase().includes(kw) ||
        inpatientNo.includes(kw) || outpatientNo.includes(kw)) {
      isMock = true;
      break;
    }
  }

  if (!isMock) return formObj;

  const result = { ...formObj } as Record<string, unknown>;
  const patientFieldKeys = [
    'selectedPatientId', 'patientId',
    'patientName', 'patientGender', 'patientAge',
    'patientNo', 'inpatientNo', 'outpatientNo',
    'department', 'ward', 'bedNo',
    'diagnosis', 'diagnosisText',
    'phone', 'idCard', 'address',
  ];
  for (const key of patientFieldKeys) {
    if (key in result) {
      result[key] = '';
    }
  }
  return result as T;
}
