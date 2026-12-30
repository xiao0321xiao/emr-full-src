import { SCALE_LIST_FOR_EXAM, scales } from './client/src/data/scales';

const noQ = SCALE_LIST_FOR_EXAM.filter((s: any) => s.noQuestions);
console.log('总目录数:', SCALE_LIST_FOR_EXAM.length);
console.log('仍无题本数量:', noQ.length);
console.log('仍无题本:', noQ.map((s: any) => `${s.key}|${s.name}`).join(', '));

const keys = [
  'spm', 'raven-spm', 'barthel-index', 'gds-reisberg', 'npi-q', 'adas-cog', 'avlt', 'rbans',
  'saps-cn', 'sans-cn', 'caps-5', 'htq', 'adhd-rs', 'psp', 'cgi-sch',
  'cpi', 'mcmi-4', 'pai', 'tat', 'ede', 'pcrt',
];

const problems: string[] = [];
for (const key of keys) {
  const s: any = (scales as any)[key];
  if (!s) { problems.push(`${key}: 量表不存在`); continue; }
  const n = s.questions.length;
  if (n !== s.total) problems.push(`${key}: total=${s.total} 与题数=${n} 不一致`);
  let maxItem = 0;
  if (s.optionType === 'item') {
    if (!s.items || s.items.length !== n) problems.push(`${key}: items 缺失或数量不符（${s.items?.length}）`);
    maxItem = (s.items || []).reduce((sum: number, it: any) => {
      const m = Math.max(...(it.options || []).map((o: any) => o.score));
      if ((it.options || []).length === 0) problems.push(`${key}: 某题选项为空`);
      return sum + m;
    }, 0);
  } else if (s.optionType === 'yesno') {
    maxItem = n;
  } else if (typeof s.optionType === 'number') {
    const one = s.oneBased === true;
    maxItem = n * (one ? s.optionType : s.optionType - 1);
    if (!one && s.oneBased !== false) problems.push(`${key}: 未显式声明 oneBased`);
  }
  const declared = s.scoreRule?.maxScore;
  if (declared !== maxItem) problems.push(`${key}: 声明满分=${declared} 与实际可得分=${maxItem} 不一致`);
  // 分档连续性
  const levels = [...(s.scoreRule?.levels || [])].sort((a, b) => a.min - b.min);
  if (!levels.length) problems.push(`${key}: 无分档`);
  else {
    const minPossible = s.optionType === 'yesno' ? 0 : (s.optionType === 'item' ? (s.items || []).reduce((sum: number, it: any) => sum + Math.min(...(it.options || []).map((o: any) => o.score)), 0) : (s.oneBased === true ? n : 0));
    if (levels[0].min !== minPossible) problems.push(`${key}: 最低分档起点=${levels[0].min} 与实际最低分=${minPossible} 不一致`);
    for (let i = 1; i < levels.length; i += 1) {
      if (levels[i].min !== levels[i - 1].max + 1) problems.push(`${key}: 分档不连续 ${levels[i - 1].max} → ${levels[i].min}`);
    }
    if (levels[levels.length - 1].max !== maxItem) problems.push(`${key}: 最高分档终点=${levels[levels.length - 1].max} 与满分=${maxItem} 不一致`);
  }
  // 因子索引
  for (const [fname, f] of Object.entries(s.factors || {})) {
    const idx = (f as any).index as number[];
    if (!idx || idx.length !== (f as any).count) problems.push(`${key}.${fname}: index 长度与 count 不符`);
    idx.forEach((i) => { if (i < 0 || i >= n) problems.push(`${key}.${fname}: 索引越界 ${i}`); });
  }
  // 反向题索引
  (s.reverse || []).forEach((i: number) => { if (i < 0 || i >= n) problems.push(`${key}: reverse 越界 ${i}`); });
}

// 全量表最低分作答与最高分作答的等级可达性
console.log('问题清单:', problems.length === 0 ? '无' : '\n - ' + problems.join('\n - '));

