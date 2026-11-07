export function formatDateTime(
  input: Date | string | number | null | undefined,
  opts?: { withSeconds?: boolean },
): string {
  if (input === null || input === undefined) return '';
  if (typeof input === 'string' && input === '') return '';

  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n: number): string => String(n).padStart(2, '0');

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  const base = `${year}-${month}-${day} ${hours}:${minutes}`;

  if (opts?.withSeconds) {
    const seconds = pad(date.getSeconds());
    return `${base}:${seconds}`;
  }

  return base;
}
