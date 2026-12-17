/* 工号显示规则：医生统一加 Y 前缀，护士统一加 H 前缀。
   乐可、黄昕柔、小乖三人保留原工号。数据库仍存原始工号，只在展示层加前缀；
   登录时后端同时接受带前缀和不带前缀两种写法。 */

const RAW_EMP_NO_NAMES = new Set(['乐可', '黄昕柔', '小乖']);

export function formatEmpNo(name?: string | null, empNo?: string | null, role?: string | null): string {
  const raw = String(empNo || '').trim();
  if (!raw) return '';
  if (RAW_EMP_NO_NAMES.has(String(name || '').trim())) return raw;
  if (/^[YH]/i.test(raw)) return raw;
  const r = String(role || '').toLowerCase();
  if (r === 'doctor' || r === '医师' || r === '医生') return `Y${raw}`;
  if (r === 'nurse' || r === '护士') return `H${raw}`;
  return raw;
}

export function stripEmpNoPrefix(empNo?: string | null): string {
  return String(empNo || '').trim().replace(/^[YH]/i, '');
}
