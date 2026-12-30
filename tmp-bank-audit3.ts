import { scales } from './client/src/data/scales';

for (const k of ['mmse', 'moca', 'wais', 'wisc', 'rbans', 'pai', 'cpi', 'mcmi-4', 'tat', 'ede', 'pcrt', 'avlt', 'saps', 'sans', 'caps']) {
  const s: any = (scales as any)[k];
  if (!s) { console.log(k, '不在 scales'); continue; }
  console.log(`--- ${k} | ${s.name} | total=${s.total} | qlen=${s.questions?.length ?? 0} | type=${s.optionType} | opts=${(s.options || []).length} | factors=${Object.keys(s.factors || {}).length} | levels=${s.scoreRule?.levels?.length ?? 0} | maxScore=${s.scoreRule?.maxScore}`);
  console.log('  前3题:', (s.questions || []).slice(0, 3));
  console.log('  选项:', s.options);
}
