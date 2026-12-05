import { docTemplates } from './client/src/data/doc-templates';

const allowedTypes = new Set([
  'text', 'textarea', 'date', 'select', 'radio', 'number', 'surgery',
  'exam', 'drug', 'doctor', 'department', 'assessor', 'checkbox',
  'signature', 'diagnosis',
]);

const hardIssues: Array<Record<string, unknown>> = [];
const issues: Array<Record<string, unknown>> = [];

for (const tpl of docTemplates) {
  const keys = new Set<string>();
  for (const [idx, f] of tpl.fields.entries()) {
    const fieldIssues: string[] = [];
    const hard: string[] = [];
    if (!f.key) fieldIssues.push('缺少key');
    else if (!/^[A-Za-z0-9_]+$/.test(f.key)) fieldIssues.push('key含非法字符');
    if (!f.label || !String(f.label).trim()) { fieldIssues.push('缺少label'); hard.push('缺少label'); }
    if (!f.section || !String(f.section).trim()) { fieldIssues.push('缺少section'); hard.push('缺少section'); }
    if (!allowedTypes.has(f.type)) { fieldIssues.push('未知字段类型'); hard.push('未知字段类型'); }
    if (keys.has(f.key)) fieldIssues.push('重复key');
    keys.add(f.key);
    if ((f.type === 'select' || f.type === 'radio') && (!f.options || f.options.length === 0)) {
      fieldIssues.push('下拉无选项'); hard.push('下拉无选项');
    }
    if (fieldIssues.length) issues.push({ id: tpl.id, name: tpl.name, index: idx, field: f, issues: fieldIssues });
    if (hard.length) hardIssues.push({ id: tpl.id, name: tpl.name, index: idx, field: f, issues: hard });
  }
}

const timeFields = docTemplates.flatMap((t) => t.fields
  .filter((f) => /time$/i.test(f.key || '') && !/date/i.test(f.key || ''))
  .map((f) => ({ id: t.id, key: f.key, label: f.label, type: f.type })));

const pureTextTime = timeFields.filter((t) => t.type === 'text');
const deathTimeFields = pureTextTime.filter((t) => /^deathTime$/i.test(t.key));
console.log(JSON.stringify({
  total: docTemplates.length,
  issueCount: issues.length,
  hardIssueCount: hardIssues.length,
  timeFieldCount: timeFields.length,
  pureTextTimeCount: pureTextTime.length,
  deathTimeWhitelistCount: deathTimeFields.length,
  deathTimeFields,
  otherTextTimeCount: pureTextTime.length - deathTimeFields.length,
  hardIssues: hardIssues.slice(0, 20),
}, null, 2));
