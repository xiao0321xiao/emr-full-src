/**
 * 病区下拉统一排序规则。
 *
 * 全院六个精神心理病区的固定顺序：
 *   精神病学科一病区 → 精神病学科二病区 → 临床心理一病区 → 临床心理二病区 →
 *   临床心理三病区 → 临床心理四病区
 * 其余病区排在后面，按名称排序。
 *
 * 背景：云端科室表没有排序字段，接口返回顺序随入库顺序变化；各页面各自排序时
 * 只按“一病区/二病区”里的数字排，导致「临床心理一病区」和「精神病学科一病区」
 * 并列后顺序不确定，有的页面顺序是乱的。统一走这里即可。
 */

/** 精神心理六个病区的规范顺序 */
export const PSY_WARD_ORDER = [
  '精神病学科一病区',
  '精神病学科二病区',
  '临床心理一病区',
  '临床心理二病区',
  '临床心理三病区',
  '临床心理四病区',
];

/** 去掉「精神病学科·」这类父科室前缀，只留病区名 */
export function normalizeWardName(name: string): string {
  return String(name || '')
    .trim()
    .replace(/^精神病学科\s*[·.、]\s*/, '');
}

/** 病区排序权重：规范六病区 0-5，其他病区 100，非病区 200 */
export function wardRank(name: string): number {
  const n = normalizeWardName(name);
  const idx = PSY_WARD_ORDER.indexOf(n);
  if (idx >= 0) return idx;
  return /病区$/.test(n) ? 100 : 200;
}

/** 对病区名称数组排序（返回新数组） */
export function sortWardNames<T extends string>(names: T[]): T[] {
  return [...names].sort((a, b) => {
    const ra = wardRank(a);
    const rb = wardRank(b);
    if (ra !== rb) return ra - rb;
    return normalizeWardName(a).localeCompare(normalizeWardName(b), 'zh-Hans-CN');
  });
}

/** 对病区对象数组排序（默认取 name 字段） */
export function sortWardList<T>(list: T[], getName: (item: T) => string = (item) => String((item as any)?.name || '')): T[] {
  return [...list].sort((a, b) => {
    const na = normalizeWardName(getName(a));
    const nb = normalizeWardName(getName(b));
    const ra = wardRank(na);
    const rb = wardRank(nb);
    if (ra !== rb) return ra - rb;
    return na.localeCompare(nb, 'zh-Hans-CN');
  });
}

export default sortWardNames;
