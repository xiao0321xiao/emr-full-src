import { docTemplates } from './client/src/data/doc-templates';
import { generateFullDocumentHtml } from './client/src/utils/doc-template-html';
import fs from 'node:fs';

const patient = {
  name: '测试患者',
  gender: '男',
  age: '18',
  admissionDate: '2026-11-24',
  dept: '精神心理科',
  inpatientNo: 'ZY001',
  ward: '一病区',
  bedNo: '01',
};

const summary = docTemplates.map((t) => {
  const html = generateFullDocumentHtml(t, patient);
  const count = (re: RegExp) => (html.match(re) || []).length;
  const fieldTypes = [...new Set([...html.matchAll(/doc-field-([a-z-]+)/g)].map((m) => m[1]))];
  return {
    id: t.id,
    name: t.name,
    cat: t.cat,
    fields: t.fields.length,
    htmlLen: html.length,
    patient: count(/doc-patient-info/g),
    section: count(/doc-section-title/g),
    fieldRows: count(/doc-field-row/g),
    textarea: count(/doc-field-textarea/g),
    date: count(/doc-field-date/g),
    select: count(/doc-field-select/g),
    checkbox: count(/doc-field-checkbox/g),
    signature: count(/doc-field-signature/g),
    diagnosis: count(/doc-field-diagnosis/g),
    fieldTypes,
  };
});

const issues = summary.filter((x) => !x.patient || !x.section || x.fieldRows === 0 || x.htmlLen < 200);
fs.writeFileSync('D:/EMR/tmp/gen-templates-summary.json', JSON.stringify({ total: summary.length, issues, summary }, null, 2), 'utf8');
const sample = summary.find((x) => x.name.includes('急诊抢救记录')) || summary[0];
const sampleHtml = generateFullDocumentHtml(docTemplates.find((t) => t.id === sample.id)!, patient);
fs.writeFileSync('D:/EMR/tmp/gen-real-sample.html', sampleHtml, 'utf8');
console.log(JSON.stringify({ total: summary.length, issues: issues.length, sample: sample.name }, null, 2));
