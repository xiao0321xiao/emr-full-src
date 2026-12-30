import { scales } from './client/src/data/scales';

const all = Object.values(scales) as any[];
const noBank: any[] = [];
const emptyQ: any[] = [];
const mismatch: any[] = [];

for (const s of all) {
  const qs = Array.isArray(s.questions) ? s.questions : [];
  const total = Number(s.total ?? 0);
  if (s.noItemBank) { noBank.push({ key: s.key, name: s.name, total, qlen: qs.length }); continue; }
  if (qs.length === 0) { emptyQ.push({ key: s.key, name: s.name, total, type: s.optionType, cat: s.category }); continue; }
  if (total && qs.length !== total) mismatch.push({ key: s.key, name: s.name, total, qlen: qs.length });
}

console.log('总量表', all.length);
console.log('noItemBank 标记', noBank.length, JSON.stringify(noBank.map(x => x.key)));
console.log('无题目(questions 为空且未标记)', emptyQ.length);
console.log(emptyQ.map(x => `${x.key}|${x.name}|total=${x.total}|${x.type}|${x.cat}`).join('\n'));
console.log('total 与题数不一致', mismatch.length, JSON.stringify(mismatch));
