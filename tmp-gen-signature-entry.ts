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

const tpl = docTemplates.find((t) => t.id === 265) || docTemplates[0];
const html = generateFullDocumentHtml(tpl, patient);
fs.writeFileSync('D:/EMR/tmp/gen-long-sample.html', html, 'utf8');
console.log(JSON.stringify({ id: tpl.id, name: tpl.name, htmlLen: html.length }, null, 2));
