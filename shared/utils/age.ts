export function formatAge(value: string | number | undefined | null): string {
  if (value === undefined || value === null || value === '') return '—';
  const str = String(value).trim();
  if (str.includes('岁')) return str;
  if (/^\d+(\.\d+)?$/.test(str)) return str + '岁';
  return str;
}
