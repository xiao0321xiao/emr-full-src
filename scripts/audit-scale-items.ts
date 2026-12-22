import { scales } from '../client/src/data/scales';

type AnyScale = { key?: string; name?: string; total?: number; items?: any[] };

const rows: any[] = [];
const list = Object.entries(scales as unknown as Record<string, AnyScale>);
for (const [key, s] of list) {
  const items = s.items || [];
  const missing = items.filter((it) => !String(it?.name ?? it?.desc ?? '').trim()).length;
  const optMissing = items.filter((it) => {
    const opts = it?.options || [];
    return !opts.length || opts.some((o: any) => !String(o?.desc ?? '').trim());
  }).length;
  if (!items.length || missing || optMissing || (typeof s.total === 'number' && s.total !== items.length)) {
    rows.push({ key, name: s.name, total: s.total, items: items.length, missingName: missing, badOptions: optMissing });
  }
}
// eslint-disable-next-line no-console
console.log(JSON.stringify({ scaleCount: list.length, problems: rows }, null, 1));
