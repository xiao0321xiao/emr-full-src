/**
 * 全站统一日期格式化入口
 * 所有页面、所有出口都必须调用这里的函数，禁止各自拼日期
 * 规则：
 *   - 纯日期 → YYYY-MM-DD
 *   - 日期+时间 → YYYY-MM-DD HH:mm
 *   - 中文场景 → 2026年11月3日 / 2026年11月3日 09:30
 */

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseDate(input: string | Date | number | null | undefined): Date | null {
  if (input === null || input === undefined || input === '') return null;
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return null;
  return d;
}

/** YYYY-MM-DD 纯日期 */
export function fmtDate(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** YYYY-MM-DD HH:mm 带时间（分钟精度） */
export function fmtDateTime(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** YYYY-MM-DD HH:mm:ss 带秒 */
export function fmtDateTimeFull(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  return `${fmtDate(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

/** 中文日期：2026年11月3日 */
export function fmtDateCn(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

/** 中文日期+时间：2026年11月3日 09:30 */
export function fmtDateTimeCn(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  return `${fmtDateCn(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** 智能格式化：值里含时间就返回到分钟，否则返回到日；空值返回空串 */
export function fmtAuto(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return typeof input === 'string' ? input : '';
  const h = d.getHours();
  const m = d.getMinutes();
  const s = d.getSeconds();
  if (h === 0 && m === 0 && s === 0) return fmtDate(d);
  return fmtDateTime(d);
}

/**
 * 安全的智能格式化：优先检测是否为 ISO 日期字符串（含 T/Z），
 * 是则按本地时间格式化去除 T/Z；否则退化为 fmtAuto。
 * 用于任何不确定来源的日期字符串显示场景。
 */
export function fmtAutoSafe(input: string | Date | number | null | undefined): string {
  if (typeof input === 'string' && input && /^\d{4}-\d{2}-\d{2}T/.test(input)) {
    const d = parseDate(input);
    if (!d) return input;
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();
    if (h === 0 && m === 0 && s === 0) return fmtDate(d);
    return fmtDateTime(d);
  }
  return fmtAuto(input);
}

/** 列表时间显示：今天的显示 HH:mm，今年的显示 MM-DD HH:mm，往年显示 YYYY-MM-DD */
export function fmtListTime(input: string | Date | number | null | undefined): string {
  const d = parseDate(input);
  if (!d) return '';
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  const sameDay = sameYear
    && d.getMonth() === now.getMonth()
    && d.getDate() === now.getDate();
  if (sameDay) return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (sameYear) return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  return fmtDate(d);
}
