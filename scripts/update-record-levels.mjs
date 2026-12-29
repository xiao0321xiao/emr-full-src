import fs from 'node:fs';
import path from 'node:path';
import { resolveRecordResult } from '../client/src/utils/record-result-level.ts';

const file = process.env.ASSESS_FILE || 'D:\\EMR\\data\\local-api\\assessments.json';
const apply = process.argv.includes('--apply');
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = Array.isArray(raw) ? raw : (raw.items || raw.list || []);
let changed = 0;
const samples = [];

for (const rec of list) {
  const old = String(rec.resultLevel ?? rec.result_level ?? '').trim();
  const next = resolveRecordResult({
    scaleKey: rec.scaleKey ?? rec.scale_key,
    scaleName: rec.scaleName ?? rec.scale_name,
    answers: Array.isArray(rec.answers) ? rec.answers.map(Number) : undefined,
    gender: rec.gender ?? rec.patientGender ?? '',
    resultLevel: old,
  }).level;
  if (!next || next === '—' || next === old) continue;
  changed += 1;
  if (samples.length < 8) samples.push({ id: rec.id, scale: rec.scaleName ?? rec.scale_name, old, next });
  if (apply) {
    if ('resultLevel' in rec) rec.resultLevel = next;
    if ('result_level' in rec) rec.result_level = next;
    if (!('resultLevel' in rec) && !('result_level' in rec)) rec.resultLevel = next;
  }
}

console.log(JSON.stringify({ file, total: list.length, changed, apply, samples }, null, 2));
if (apply && changed > 0) {
  const bak = `${file}.bak_before_levelfix_${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}`;
  fs.copyFileSync(file, bak);
  fs.writeFileSync(file, JSON.stringify(Array.isArray(raw) ? list : raw, null, 2), 'utf8');
  console.log('backup=' + bak);
}
