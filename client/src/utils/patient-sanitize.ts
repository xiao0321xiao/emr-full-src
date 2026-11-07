/**
 * localStorage 患者数据清洗工具
 *
 * 当 localStorage 里存的是旧 mock 数据（学习歌/ZY2206104954 等）时，
 * 加载时做一次校验——命中黑名单就清掉，确保页面不显示假患者。
 */

import type { Patient } from '@client/src/data/patients';

/** 已知 mock 患者姓名黑名单 */
export const MOCK_NAME_BLOCKLIST = [
  '学习歌',
  '雷琪媛',
  '李仁杰',
  '学习哥',
  '张某某',
] as const;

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

  // 姓名命中黑名单
  const name = String(p.name ?? '').trim();
  if (name && (MOCK_NAME_BLOCKLIST as readonly string[]).includes(name)) {
    return true;
  }

  // id 含 mock/sample/seed 等关键词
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

  // 已知种子住院号
  const seedInpatientNos = ['ZY0978545449', 'ZY2206104954'];
  if (inpatientNo && seedInpatientNos.includes(String(p.inpatientNo))) {
    return true;
  }
  // 已知种子门诊号
  const seedOutpatientNos = ['MZ20261025018', 'MZ202610242199'];
  if (patientNo && seedOutpatientNos.includes(String(p.patientNo))) {
    return true;
  }
  if (outpatientNo && seedOutpatientNos.includes(String(p.outpatientNo))) {
    return true;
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
 * 只判断一个姓名是不是 mock（用于表单内单独校验姓名字段）
 */
export function isMockName(name: string | undefined | null): boolean {
  if (!name) return false;
  return (MOCK_NAME_BLOCKLIST as readonly string[]).includes(name.trim());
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

  if (name && (MOCK_NAME_BLOCKLIST as readonly string[]).includes(name)) {
    isMock = true;
  }

  if (!isMock) {
    for (const kw of MOCK_ID_KEYWORDS) {
      if (id.includes(kw) || patientNo.toLowerCase().includes(kw) ||
          inpatientNo.includes(kw) || outpatientNo.includes(kw)) {
        isMock = true;
        break;
      }
    }
  }

  if (!isMock) {
    const seedInpatientNos = ['ZY0978545449', 'ZY2206104954'];
    const seedOutpatientNos = ['MZ20261025018', 'MZ202610242199'];
    if (inpatientNo && seedInpatientNos.some((no) => patientNo === no || inpatientNo === no.toLowerCase())) {
      isMock = true;
    }
    if (!isMock && (outpatientNo || patientNo)) {
      for (const no of seedOutpatientNos) {
        if (patientNo === no || outpatientNo === no.toLowerCase()) {
          isMock = true;
          break;
        }
      }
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
