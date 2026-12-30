import { scales } from './client/src/data/scales';
import { calculateScore } from './client/src/utils/scoring';

const keys = [
  'spm', 'raven-spm', 'barthel-index', 'gds-reisberg', 'npi-q', 'adas-cog', 'avlt', 'rbans',
  'saps-cn', 'sans-cn', 'caps-5', 'htq', 'adhd-rs', 'psp', 'cgi-sch',
  'cpi', 'mcmi-4', 'pai', 'tat', 'ede', 'pcrt',
];

const rows: string[] = [];
for (const key of keys) {
  const s: any = (scales as any)[key];
  const n = s.questions.length;
  const optCount = (item: any) => (s.optionType === 'item' ? (s.items[item].options || []).length : s.optionType === 'yesno' ? 2 : (s.optionType as number));
  const low = Array.from({ length: n }, (_, i) => 0);
  const high = Array.from({ length: n }, (_, i) => optCount(i) - 1);
  const rLow: any = calculateScore(s, low);
  const rHigh: any = calculateScore(s, high);
  if (key === `spm`) console.log(Object.keys(rLow)); rows.push(`${key} | 低分 ${rLow.totalScore} → ${rLow.resultLevel} | 高分 ${rHigh.totalScore} → ${rHigh.resultLevel}`);
}
console.log(rows.join('\n'));

