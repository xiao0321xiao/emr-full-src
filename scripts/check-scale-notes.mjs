import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(root, 'client/src/data/scales.ts'), 'utf8');
const keys = [];
const blockRe = /^ {2}([A-Za-z0-9_-]+): \{\r?\n([\s\S]*?)^ {2}\},?$/gm;
let m;
while ((m = blockRe.exec(src))) {
  const body = m[2];
  const key = (body.match(/^\s{4}key: '([^']+)'/m) || [])[1] || m[1];
  keys.push(key);
}

const dir = path.join(root, 'client/src/data/scale-notes');
const noteKeys = new Set();
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.ts') || f === 'index.ts') continue;
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const mm of text.matchAll(/^ {2}([A-Za-z0-9_]+): \[/gm)) noteKeys.add(mm[1]);
}

const missing = keys.filter((k) => !noteKeys.has(k));
const extra = [...noteKeys].filter((k) => !keys.includes(k));
console.log('scales=' + keys.length + ' notes=' + noteKeys.size);
console.log('missing(' + missing.length + ')=' + missing.join(','));
console.log('extra(' + extra.length + ')=' + extra.join(','));
