import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(root, 'client/src/data/scales.ts'), 'utf8');

const blockRe = /^ {2}([A-Za-z0-9_-]+): \{\r?\n([\s\S]*?)^ {2}\},?$/gm;
const rows = [];
let m;
while ((m = blockRe.exec(src))) {
  const body = m[2];
  const key = (body.match(/^\s{4}key: '([^']+)'/m) || [])[1] || m[1];
  const name = (body.match(/^\s{4}name: '([^']+)'/m) || [])[1] || key;
  const category = (body.match(/^\s{4}category: '([^']+)'/m) || [])[1] || '';
  const maxScore = (body.match(/maxScore: ([\d.]+)/) || [])[1] || '';
  const levelNames = [...body.matchAll(/level: '([^']+)'/g)].map((x) => x[1]);
  rows.push({ key, name, category, maxScore, levels: levelNames });
}
fs.writeFileSync(path.join(root, 'tmp/scale-list.txt'), rows.map((r) => `${r.key}\t${r.name}\t${r.category}\t${r.maxScore}\t${r.levels.join('|')}`).join('\n'), 'utf8');
console.log('count=' + rows.length);
const noLevels = rows.filter((r) => r.levels.length < 2).length;
console.log('noLevels=' + noLevels);
