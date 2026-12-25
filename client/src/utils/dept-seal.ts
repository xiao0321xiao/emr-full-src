import psych1 from '@client/src/assets/hospital/dept-seals/psych-1.png';
import psych2 from '@client/src/assets/hospital/dept-seals/psych-2.png';
import clin1 from '@client/src/assets/hospital/dept-seals/clin-1.png';
import clin2 from '@client/src/assets/hospital/dept-seals/clin-2.png';
import clin3 from '@client/src/assets/hospital/dept-seals/clin-3.png';
import clin4 from '@client/src/assets/hospital/dept-seals/clin-4.png';

/** 科室章图片：精神病学科一/二病区、临床心理一~四病区 */
export const DEPT_SEALS = {
  'psych-1': psych1,
  'psych-2': psych2,
  'clin-1': clin1,
  'clin-2': clin2,
  'clin-3': clin3,
  'clin-4': clin4,
} as const;

const CN_NUM: Record<string, string> = {
  一: '1', 二: '2', 三: '3', 四: '4', 五: '5', 六: '6',
  1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6',
};

/** 从科室/病区名解析出 1~4 序号 */
function pickIndex(text: string): string {
  const m = text.match(/[一二三四五六1234]/);
  return m ? (CN_NUM[m[0]] || '1') : '1';
}

/**
 * 按科室（病区）名取对应科室章。
 * 精神病学科一/二病区 → psych-1 / psych-2；临床心理一~四病区 → clin-1 ~ clin-4。
 * 无法识别时回退到精神病学科一病区。
 */
export function getDeptSeal(deptName?: string | null): string {
  const name = String(deptName || '');
  if (name.includes('精神')) {
    const idx = pickIndex(name);
    return idx === '2' ? DEPT_SEALS['psych-2'] : DEPT_SEALS['psych-1'];
  }
  if (name.includes('心理') || name.includes('临床心理')) {
    const idx = pickIndex(name);
    const map: Record<string, string> = {
      '1': DEPT_SEALS['clin-1'],
      '2': DEPT_SEALS['clin-2'],
      '3': DEPT_SEALS['clin-3'],
      '4': DEPT_SEALS['clin-4'],
    };
    return map[idx] || DEPT_SEALS['clin-1'];
  }
  return DEPT_SEALS['psych-1'];
}

/** 6 枚科室章可选清单（供手动切换） */
export const DEPT_SEAL_OPTIONS: Array<{ key: keyof typeof DEPT_SEALS; label: string }> = [
  { key: 'psych-1', label: '精神病学科一病区' },
  { key: 'psych-2', label: '精神病学科二病区' },
  { key: 'clin-1', label: '临床心理一病区' },
  { key: 'clin-2', label: '临床心理二病区' },
  { key: 'clin-3', label: '临床心理三病区' },
  { key: 'clin-4', label: '临床心理四病区' },
];

/** 按科室名解析出科室章 key（用于下拉默认选中） */
export function getDeptSealKey(deptName?: string | null): keyof typeof DEPT_SEALS {
  const name = String(deptName || '');
  if (name.includes('精神')) {
    return pickIndex(name) === '2' ? 'psych-2' : 'psych-1';
  }
  if (name.includes('心理') || name.includes('临床心理')) {
    const idx = pickIndex(name);
    const k = `clin-${idx}` as keyof typeof DEPT_SEALS;
    return (DEPT_SEALS[k] ? k : 'clin-1');
  }
  return 'psych-1';
}

/** 取当前登录医生所在科室，兜底取登录态缓存 */
export function currentDeptName(): string {
  try {
    const raw = sessionStorage.getItem('his_user');
    if (!raw) return '';
    const u = JSON.parse(raw) as { department?: string };
    return u?.department || '';
  } catch {
    return '';
  }
}
