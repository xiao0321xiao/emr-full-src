import { docTemplates } from './client/src/data/doc-templates';
import { generateFullDocumentHtml } from './client/src/utils/doc-template-html';
import fs from 'node:fs';

const patient = {
  name: '测试患者', gender: '男', age: '18', admissionDate: '2026-11-24',
  dept: '精神心理科', inpatientNo: 'ZY001', ward: '一病区', bedNo: '01',
};

const allowedTypes = new Set([
  'text', 'textarea', 'date', 'select', 'radio', 'number', 'surgery',
  'exam', 'drug', 'doctor', 'department', 'assessor', 'checkbox',
  'signature', 'diagnosis',
]);

const issues: Array<Record<string, unknown>> = [];
const rows: Array<Record<string, unknown>> = [];
const narrowTextareas: Array<Record<string, unknown>> = [];
const hardIssues: Array<Record<string, unknown>> = [];

for (const tpl of docTemplates) {
  tpl.fields.forEach((f, idx) => {
    if (f.type === 'textarea' && f.span !== 2 && !f.fullWidth) {
      narrowTextareas.push({ id: tpl.id, name: tpl.name, index: idx, key: f.key, label: f.label, span: f.span, fullWidth: f.fullWidth });
    }
  });

  const html = generateFullDocumentHtml(tpl, patient);
  const keys = new Set<string>();
  tpl.fields.forEach((f, idx) => {
    const fieldIssues: string[] = [];
    const hardFieldIssues: string[] = [];

    if (!f.key) fieldIssues.push('缺少key');
    else if (!/^[A-Za-z0-9_]+$/.test(f.key)) fieldIssues.push('key含非法字符');
    if (!f.label || !String(f.label).trim()) { fieldIssues.push('缺少label'); hardFieldIssues.push('缺少label'); }
    if (!f.section || !String(f.section).trim()) { fieldIssues.push('缺少section'); hardFieldIssues.push('缺少section'); }
    if (!allowedTypes.has(f.type)) { fieldIssues.push('未知字段类型'); hardFieldIssues.push('未知字段类型'); }
    if (keys.has(f.key)) fieldIssues.push('重复key');
    keys.add(f.key);

    if ((f.type === 'select' || f.type === 'radio') && (!f.options || f.options.length === 0)) {
      fieldIssues.push('下拉无选项');
      hardFieldIssues.push('下拉无选项');
    }
    if (Array.isArray(f.options)) {
      const blankOptions = f.options.filter((o) => !String(o || '').trim());
      const optionSeen = new Set<string>();
      const duplicateOptions: string[] = [];
      f.options.forEach((o) => { const v = String(o || '').trim(); if (optionSeen.has(v)) duplicateOptions.push(v); optionSeen.add(v); });
      if (blankOptions.length) { fieldIssues.push('选项含空值'); hardFieldIssues.push('选项含空值'); }
      if (duplicateOptions.length) fieldIssues.push('选项重复');
    }
    if (f.fullWidth && f.span !== 2) {
      fieldIssues.push('通栏字段未声明span2');
      hardFieldIssues.push('通栏字段未声明span2');
    }
    if (String(f.label || '').length > 18) fieldIssues.push('标签过长');

    if (fieldIssues.length) issues.push({ id: tpl.id, name: tpl.name, index: idx, field: f, issues: fieldIssues });
    if (hardFieldIssues.length) hardIssues.push({ id: tpl.id, name: tpl.name, index: idx, field: f, issues: hardFieldIssues });
  });

  const labelMatches = [...html.matchAll(/<span class="doc-field-label"[^>]*>([\s\S]*?)：<\/span>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  const emptyLabels = labelMatches.filter((x) => !x);
  const htmlKeys = [...html.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);
  const htmlKeySeen = new Set<string>();
  const htmlDupKeys: string[] = [];
  htmlKeys.forEach((k) => { if (htmlKeySeen.has(k)) htmlDupKeys.push(k); htmlKeySeen.add(k); });
  if (htmlDupKeys.length) {
    issues.push({ id: tpl.id, name: tpl.name, issue: 'HTML键位重复', htmlDupKeys });
    hardIssues.push({ id: tpl.id, name: tpl.name, issue: 'HTML键位重复', htmlDupKeys });
  }

  const sectionCount = (html.match(/doc-section-title/g) || []).length;
  const rowCount = (html.match(/doc-field-row/g) || []).length;
  const fieldItems = [...html.matchAll(/<div class="doc-field-item doc-field-span-(\d+)">([\s\S]*?)<\/div>\s*(?=<div class="doc-field-item|$)/g)]
    .map(m => ({
      span: Number(m[1]),
      fullWidth: m[2].includes('doc-field-full-width'),
      label: (m[2].match(/<span class="doc-field-label"[^>]*>([\s\S]*?)：<\/span>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || '',
    }));
  const longNarrowItems = fieldItems.filter(x => x.label.length > 18 && x.span !== 2);
  if (longNarrowItems.length) {
    issues.push({ id: tpl.id, name: tpl.name, issue: '长标签未通栏', longNarrowItems });
    hardIssues.push({ id: tpl.id, name: tpl.name, issue: '长标签未通栏', longNarrowItems });
  }
  if (!sectionCount || rowCount === 0 || html.length < 200 || emptyLabels.length) {
    issues.push({ id: tpl.id, name: tpl.name, issue: '结构异常', sectionCount, rowCount, emptyLabels: emptyLabels.length, htmlLen: html.length });
    hardIssues.push({ id: tpl.id, name: tpl.name, issue: '结构异常', sectionCount, rowCount, emptyLabels: emptyLabels.length, htmlLen: html.length });
  }

  rows.push({
    id: tpl.id, name: tpl.name, cat: tpl.cat, fields: tpl.fields.length,
    sections: sectionCount, rows: rowCount, labels: labelMatches.length,
    htmlLen: html.length, longLabels: labelMatches.filter((x) => x.length > 18),
  });
}

fs.writeFileSync('D:/EMR/tmp/gen-audit-detail.json', JSON.stringify({
  total: rows.length,
  issueCount: issues.length,
  hardIssueCount: hardIssues.length,
  hardIssues,
  issues,
  narrowTextareas,
  rows,
}, null, 2), 'utf8');

console.log(JSON.stringify({
  total: rows.length,
  issueCount: issues.length,
  hardIssueCount: hardIssues.length,
  narrowTextareaCount: narrowTextareas.length,
}, null, 2));
