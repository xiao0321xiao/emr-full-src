import { scales } from '../client/src/data/scales';

type AnyScale = { key?: string; name?: string; total?: number; items?: any[]; questions?: string[]; optionType?: any; options?: any[] };

const problems: any[] = [];
const list = Object.entries(scales as unknown as Record<string, AnyScale>);
for (const [key, s] of list) {
  const total = s.optionType === 'item' ? (s.items?.length || s.questions?.length || 0) : (s.questions?.length || s.total || 0);
  const issues: string[] = [];
  if (s.optionType === 'item') {
    (s.items || []).forEach((it: any, i: number) => {
      const opts = it?.options || [];
      if (opts.length < 2) issues.push(`item${i + 1} 选项不足(${opts.length})`);
      else if (opts.some((o: any) => !String(o?.desc ?? '').trim())) issues.push(`item${i + 1} 选项文案为空`);
      else if (opts.some((o: any) => typeof o?.score !== 'number')) issues.push(`item${i + 1} 选项缺分值`);
    });
  } else {
    const opts = s.options || [];
    if (opts.length < 2) issues.push(`全局选项不足(${opts.length})`);
    else if (opts.some((o: any) => !String(typeof o === 'string' ? o : o?.desc ?? '').trim())) issues.push('全局选项文案为空');
  }
  if (typeof s.total === 'number' && total && Math.abs(s.total - total) > 0) {
    issues.push(`total=${s.total} 与题量 ${total} 不一致`);
  }
  if (issues.length) problems.push({ key, name: s.name, count: issues.length, sample: issues.slice(0, 3) });
}
// eslint-disable-next-line no-console
console.log(JSON.stringify({ scaleCount: list.length, problemCount: problems.length, problems }, null, 1));
