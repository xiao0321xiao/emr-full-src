import { scales } from '../client/src/data/scales';

type AnyScale = { key?: string; name?: string; total?: number; items?: any[]; questions?: string[] };

const problems: any[] = [];
const list = Object.entries(scales as unknown as Record<string, AnyScale>);
for (const [key, s] of list) {
  const total = typeof s.total === 'number' ? s.total : (s.questions?.length || s.items?.length || 0);
  const missing: number[] = [];
  for (let i = 0; i < total; i += 1) {
    const text = String(s.questions?.[i] ?? s.items?.[i]?.name ?? '').trim();
    if (!text) missing.push(i + 1);
  }
  if (missing.length) problems.push({ key, name: s.name, total, missingCount: missing.length, firstMissing: missing.slice(0, 5) });
}
// eslint-disable-next-line no-console
console.log(JSON.stringify({ scaleCount: list.length, problemCount: problems.length, problems }, null, 1));
