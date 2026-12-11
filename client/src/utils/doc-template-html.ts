import type { DocTemplate, DocField } from '@client/src/data/doc-templates';
import { DEFAULT_HOSPITAL_NAME, DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';

export interface PatientInfo {
  name?: string;
  gender?: string;
  age?: string;
  inpatientNo?: string;
  inpatientNos?: string[];
  outpatientNo?: string;
  outpatientNos?: string[];
  patientNo?: string;
  patientType?: string;
  dept?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
  dischargeDate?: string;
  visitDate?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  diagnosis?: string;
  doctorName?: string;
}

/* ========================================================================
 *  文书模板 → HTML 渲染函数
 *  生成的 HTML 可直接加载到 tiptap / RichTextEditor 中
 * ====================================================================== */

const escapeHtml = (str: string | undefined): string => {
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

/* 纯日期字段：标签/键名不含时间语义，回填值只保留日期部分，不显示 00:00:00。 */
function isPureDateField(field: DocField): boolean {
  if (field.type !== 'date') return false;
  const label = field.label || '';
  const key = field.key || '';
  if (/时间/.test(label)) return false;
  if (/time/i.test(key) && !/date/i.test(key)) return false;
  return true;
}

function datePartOf(v: string): string {
  const m = String(v || '').trim().match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);
  return m ? m[1].replace(/\//g, '-') : String(v || '');
}

function resolvePatientFieldValue(fieldKey: string, info?: PatientInfo, fieldLabel?: string): string {
  if (!info) return '';
  const labelText = String(fieldLabel || '');
  const diagnosisKey = /diagnosis|impression/i.test(fieldKey);
  const diagnosisLabel = /诊断|印象/.test(labelText);
  const diagnosisNoInherit = /出院|术后|死亡|病理|次要|其他|并发症|转归|诊断依据|鉴别|前次|转科前|产后|术后/.test(labelText)
    || /discharge|postop|postoperative|death|pathology|secondary|otherDiagnosis|complication|previous|transferBefore|postpartum|intraop|ecg|nutrition|rehab/i.test(fieldKey);
  if (diagnosisKey || diagnosisLabel) {
    if (diagnosisNoInherit) return '';
  }
  const fallbackInpatientNo = info.inpatientNo || info.inpatientNos?.[0] || '';
  const fallbackOutpatientNo = info.outpatientNo || info.outpatientNos?.[0] || '';
  const primaryNo = info.patientType === '门诊'
    ? (fallbackOutpatientNo || info.patientNo || '')
    : (fallbackInpatientNo || fallbackOutpatientNo || info.patientNo || '');
  const department = info.department || info.dept || '';
  const valueMap: Record<string, string | undefined> = {
    patientName: info.name,
    name: info.name,
    deceasedName: info.name,
    gender: info.gender,
    sex: info.gender,
    age: info.age,
    idCard: info.idCard,
    patientNo: primaryNo,
    outpatientNo: fallbackOutpatientNo || info.patientNo,
    inpatientNo: fallbackInpatientNo,
    medicalRecordNo: fallbackInpatientNo || info.patientNo,
    phone: info.phone,
    address: info.address,
    visitDate: info.visitDate || info.admissionDate,
    department,
    dept: department,
    admissionDept: department,
    dischargeDept: department,
    applyDepartment: department,
    applyDept: department,
    requestDept: department,
    consultationDept: department,
    consultDept: department,
    checkDepartment: department,
    reportDept: department,
    reportingDept: department,
    doctorName: info.doctorName,
    doctor: info.doctorName,
    attendingDoctor: info.doctorName,
    wardDoctor: info.doctorName,
    doctorInCharge: info.doctorName,
    refDoctor: info.doctorName,
    doctorSignature: info.doctorName,
    doctorSign: info.doctorName,
    prescribingDoctor: info.doctorName,
    treatingDoctorSignature: info.doctorName,
    applyDoctorSignature: info.doctorName,
    reportDoctor: info.doctorName,
    reporterName: info.doctorName,
    reporterSignature: info.doctorName,
    recordDoctor: info.doctorName,
    recorder: info.doctorName,
    roundsDoctorName: info.doctorName,
    followUpDoctor: info.doctorName,
    followupDoctor: info.doctorName,
    reportingDoctor: info.doctorName,
    reporterDoctor: info.doctorName,
    examDoctor: info.doctorName,
    examiner: info.doctorName,
    examiningDoctor: info.doctorName,
    reviewDoctor: info.doctorName,
    consultingDoctor: info.doctorName,
    consultationDoctor: info.doctorName,
    leadDoctor: info.doctorName,
    leadAssessor: info.doctorName,
    reassessingDoctor: info.doctorName,
    secondOpinionDoctor: info.doctorName,
    informingDoctor: info.doctorName,
    originalAuthor: info.doctorName,
    ward: info.ward,
    wardName: info.ward,
    bedNo: info.bedNo,
    wardBed: info.bedNo,
    bed: info.bedNo,
    bedNumber: info.bedNo,
    admissionDate: info.admissionDate,
    admitDate: info.admissionDate,
    admissionDateTime: info.admissionDate,
    dischargeDate: info.dischargeDate,
    diagnosis: info.diagnosis,
    mainDiagnosis: info.diagnosis,
    primaryDiagnosis: info.diagnosis,
    admissionDiagnosis: info.diagnosis,
    currentDiagnosis: info.diagnosis,
    clinicalDiagnosis: info.diagnosis,
    preliminaryDiagnosis: info.diagnosis,
    preopDiagnosis: info.diagnosis,
    preoperativeDiagnosis: info.diagnosis,
    impression: info.diagnosis,
    principalDiagnosis: info.diagnosis,
    disease: info.diagnosis,
    psychiatricDiagnosis: info.diagnosis,
    westernDiagnosis: info.diagnosis,
    sourceDiagnosis: info.diagnosis,
  };
  return String(valueMap[fieldKey] ?? '').trim();
}

/* ---------- 字段占位 HTML 生成 ---------- */

/**
 * 生成单个字段的 HTML 片段
 *  - 标签部分：contenteditable="false" 锁定
 *  - 值占位域：span.doc-field doc-field-placeholder，data-key 标记字段 key
 */
function renderField(field: DocField, info?: PatientInfo): string {
  const key = escapeHtml(field.key);
  const label = escapeHtml(field.label);
  // 仅死亡时间按纯时分 HH:mm 处理；其余“时间”字段多为日期时间，保留自由文本/日期时间填写。
  const isPureTimeField = /^deathTime$/i.test(field.key || '');
  const placeholder = escapeHtml(field.placeholder || (isPureTimeField ? 'HH:mm' : '[请填写]'));
  const type = field.type || 'text';
  const span = field.span || 1;
  const longLabel = String(field.label || '').length > 10;
  const longLabelLayout = longLabel && type !== 'number';
  let filledValue = resolvePatientFieldValue(field.key, info, field.label);
  if (isPureTimeField && filledValue) {
    const tm = filledValue.match(/(\d{1,2}):(\d{1,2})/);
    filledValue = tm ? `${tm[1].padStart(2, '0')}:${tm[2].padStart(2, '0')}` : filledValue;
  }
  if (isPureDateField(field) && filledValue) {
    filledValue = datePartOf(filledValue);
  }
  const filledInner = filledValue ? escapeHtml(filledValue) : '<br>';
  const filledClass = filledValue ? ' doc-field-filled' : '';
  const signatureLike = type === 'signature'
    || /signature$/i.test(key)
    || /sign$/i.test(key)
    || String(field.label || '').includes('签名');

  // 标签
  const labelHtml =
    `<span class="doc-field-label" contenteditable="false">${label}：</span>`;

  // 值占位域
  let valueHtml = '';

  switch (type) {
    case 'textarea': {
      // 多行：3 行高度的可编辑区，底部下划线；已知患者标量诊断/病史类字段可预填
      valueHtml =
        `<span class="doc-field doc-field-textarea doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="textarea" ` +
        `contenteditable="true" data-placeholder="${placeholder}">` +
        filledInner + `</span>`;
      break;
    }
    case 'date': {
      valueHtml =
        `<span class="doc-field doc-field-date doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="date" ` +
        `contenteditable="true" data-placeholder="${placeholder || '____年__月__日'}">` +
        filledInner + `</span>`;
      break;
    }
    case 'select':
    case 'radio': {
      const opts = field.options || [];
      valueHtml =
        `<span class="doc-field doc-field-select doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="${type}" ` +
        `contenteditable="true" data-placeholder="${placeholder || '[请选择]'}" ` +
        `data-options="${escapeHtml(opts.join(','))}">` +
        filledInner + `</span>`;
      break;
    }
    case 'checkbox': {
      valueHtml =
        `<span class="doc-field doc-field-checkbox doc-field-placeholder" ` +
        `data-key="${key}" data-type="checkbox" ` +
        `contenteditable="false">☐</span>`;
      break;
    }
    case 'signature': {
      // 签名：右对齐下划线；已有值班医师时先回填姓名，签名图仍由编辑器/签章链路替换。
      valueHtml =
        `<span class="doc-field doc-field-signature doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="signature" ` +
        `contenteditable="true" data-placeholder="签名">` +
        filledInner + `</span>`;
      break;
    }
    case 'diagnosis': {
      valueHtml =
        `<span class="doc-field doc-field-diagnosis doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="diagnosis" ` +
        `contenteditable="true" data-placeholder="${placeholder || '[请填写诊断]'}">` +
        filledInner + `</span>`;
      break;
    }
    case 'number':
    case 'text':
    case 'surgery':
    case 'exam':
    case 'drug':
    case 'doctor':
    case 'department':
    case 'assessor':
    default: {
      // 单行文本类
      valueHtml =
        `<span class="doc-field doc-field-text doc-field-placeholder${filledClass}" ` +
        `data-key="${key}" data-type="${type}" ` +
        `contenteditable="true" data-placeholder="${placeholder}">` +
        filledInner + `</span>`;
      break;
    }
  }

  if (signatureLike && !/doc-field-textarea/.test(valueHtml)) {
    valueHtml = valueHtml.replace('doc-field-placeholder', 'doc-field-placeholder doc-field-signature');
  }

  // CKEditor 会过滤掉空的内联占位 span；单行字段保留一个 <br>，占位框/下划线才不会被编辑器清掉。
  if (!filledValue && type !== 'checkbox' && type !== 'textarea') {
    valueHtml = valueHtml.replace(/<\/span>\s*$/, '<br></span>');
  }

  // fullWidth：标签独占一行 + 通栏输入框
  if (field.fullWidth) {
    return (
      `<div class="doc-field-row doc-field-full-width" data-span="${span}">` +
      `<div class="doc-field-full-label">${labelHtml}</div>` +
      `<div class="doc-field-full-value">${valueHtml}</div>` +
      `</div>`
    );
  }

  const rowClass = longLabelLayout ? 'doc-field-row doc-field-row-long-label' : 'doc-field-row';

  return (
    `<div class="${rowClass}" data-span="${span}">` +
    labelHtml +
    valueHtml +
    `</div>`
  );
}

/* ---------- 章节分组 ---------- */

interface SectionGroup {
  name: string;
  fields: DocField[];
}

function groupBySection(fields: DocField[]): SectionGroup[] {
  const groups: SectionGroup[] = [];
  const map = new Map<string, SectionGroup>();

  for (const field of fields) {
    const section = field.section || '其他';
    let group = map.get(section);
    if (!group) {
      group = { name: section, fields: [] };
      map.set(section, group);
      groups.push(group);
    }
    group.fields.push(field);
  }

  return groups;
}

/* ---------- 正文章节 HTML ---------- */

function renderBodySections(template: DocTemplate, info?: PatientInfo): string {
  const sections = groupBySection(template.fields);
  const parts: string[] = [];
  const seenKeys = new Set<string>();

  sections.forEach((section, idx) => {
    const sectionTitle = escapeHtml(section.name);
    const rowsHtml = renderFieldRows(section.fields, info, seenKeys, template.layout || 'default');

    parts.push(
      `<div class="doc-section" data-section-index="${idx}">` +
      `<h3 class="doc-section-title" style="background:#f1f5f9;border-left:4px solid #2b6cb0;padding:4px 8px 4px 10px;text-align:left;justify-content:flex-start;">${sectionTitle}</h3>` +
      `<div class="doc-section-body">${rowsHtml}</div>` +
      `</div>`,
    );

    // 主要章节之间插入分页符（第 2 章及以后的每章前插入，除了最后两章太短的也加）
    // 简化：每 2 个章节后插入分页，保证 A4 效果
    if ((idx + 1) % 3 === 0 && idx < sections.length - 1) {
      parts.push(`<div class="doc-page-break"></div>`);
    }
  });

  return parts.join('\n');
}

/**
 * 字段按 row 排列：
 * - default：两列，span=1 占一格、span=2 占整行
 * - table：三列，量表报告单的基本信息与条目并排，避免 54 个字段拉成几十行
 * - narrow：单列，精神检查/鉴定意见这类长文本按条目逐行留足书写空间
 * 用 CSS grid 布局实现
 */
function renderFieldRows(
  fields: DocField[],
  info?: PatientInfo,
  seenKeys?: Set<string>,
  layout: 'default' | 'table' | 'narrow' = 'default',
): string {
  const cols = layout === 'table' ? 3 : layout === 'narrow' ? 1 : 2;
  const items: string[] = [];
  const keySet = seenKeys || new Set<string>();
  for (const field of fields) {
    const longLabel = String(field.label || '').length > 10;
    const wantFullRow = field.type === 'textarea' || longLabel || field.fullWidth;
    const span = wantFullRow ? cols : Math.min(Math.max(field.span || 1, 1), cols);
    let uniqueKey = field.key;
    let keySeq = 2;
    while (keySet.has(uniqueKey)) {
      uniqueKey = `${field.key}_${keySeq}`;
      keySeq += 1;
    }
    keySet.add(uniqueKey);
    const fieldHtml = renderField({ ...field, key: uniqueKey }, info);
    items.push(`<div class="doc-field-item doc-field-span-${span}">${fieldHtml}</div>`);
  }

  return `<div class="doc-fields-grid doc-fields-grid--${layout}">${items.join('\n')}</div>`;
}

/* ---------- 患者信息栏 ---------- */

function renderPatientInfo(patientInfo?: PatientInfo, isInpatient = false): string {
  const info = patientInfo || {};
  const isOutpatient = !isInpatient && info.patientType === '门诊';
  const primaryInpatientNo = info.inpatientNo || info.inpatientNos?.[0] || '';
  const primaryOutpatientNo = info.outpatientNo || info.outpatientNos?.[0] || '';
  const primaryNo = isOutpatient
    ? (primaryOutpatientNo || info.patientNo || '')
    : (primaryInpatientNo || primaryOutpatientNo || info.patientNo || '');
  const visitLabel = isOutpatient ? '就诊日期' : '入院日期';
  const visitValue = info.visitDate || info.admissionDate;
  const noLabel = isOutpatient ? '门诊号' : '住院号';
  const department = info.department || info.dept || '';

  const rows: Array<[string, string | undefined]> = [
    ['姓名', info.name],
    ['性别', info.gender],
    ['年龄', info.age],
    ['科别', department],
    ['病区', info.ward],
    ['床号', info.bedNo],
    [noLabel, primaryNo],
    [visitLabel, visitValue],
    ['出院日期', info.dischargeDate],
  ];

  // 两列布局，每行 2 个字段，共 5 行
  const cells: string[] = [];
  for (const [label, value] of rows) {
    const patientValue = value && String(value).trim() ? escapeHtml(value) : '<br>';
    cells.push(
      `<div class="doc-patient-cell" style="display:flex;align-items:flex-start;font-size:12px;line-height:1.6;min-width:0;">` +
      `<span class="doc-patient-label" contenteditable="false" style="width:76px;flex-shrink:0;color:#000;white-space:nowrap;font-size:12px;">${label}：</span>` +
      `<span class="doc-patient-value doc-field doc-field-placeholder" ` +
      `contenteditable="true" data-key="patient_${label}" ` +
      `data-placeholder="[请填写]" style="flex:1;min-width:0;border-bottom:1px solid #1a202c;min-height:22px;display:inline-block;padding:0 4px;font-size:12px;overflow-wrap:anywhere;word-break:break-word;white-space:normal;">${patientValue}</span>` +
      `</div>`,
    );
  }

  return (
    `<div class="doc-patient-info" style="border:1px solid #1a202c;background:#fff;padding:10px 14px;margin-bottom:16px;">` +
    `<div class="doc-patient-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;">${cells.join('\n')}</div>` +
    `</div>`
  );
}

/* ---------- 文书表头 ---------- */

function renderHeader(template: DocTemplate): string {
  const docName = escapeHtml(template.name);

  return (
    `<div class="doc-header">` +
    `<div class="doc-header-top">` +
    `<div class="doc-header-emblem" contenteditable="false"><img src="/hmEditor/demo/img/emblem.png" alt="院徽" width="52" height="52" style="width:52px;height:52px;object-fit:contain;display:block;" /></div>` +
    `<div class="doc-header-titles">` +
    `<div class="doc-hospital-name" contenteditable="false">${escapeHtml(DEFAULT_HOSPITAL_NAME)}</div>` +
    `<div class="doc-hospital-en" contenteditable="false">${escapeHtml(DEFAULT_HOSPITAL_EN)}</div>` +
    `</div>` +
    `</div>` +
    `<div class="doc-title">${docName}</div>` +
    `<div class="doc-divider" contenteditable="false" style="border-bottom:1.5px solid #1a202c;height:0;line-height:0;font-size:0;margin:6px 0 12px;">&nbsp;</div>` +
    `</div>`
  );
}

/* ========================================================================
 *  导出函数
 * ====================================================================== */

/**
 * 生成模板的初始 HTML（仅正文，不含表头/患者信息栏）
 * 用于编辑器初始内容
 */
export function generateTemplateHtml(
  template: DocTemplate,
  patientInfo?: PatientInfo,
): string {
  const body = renderBodySections(template, patientInfo);
  // 包一层最小容器，附带必要样式 class
  return `<div class="doc-template-body">${body}</div>`;
}

/**
 * 生成带表头的完整页面 HTML
 * 含院徽、医院名、文书标题、患者信息栏、正文章节
 */
export function generateFullDocumentHtml(
  template: DocTemplate,
  patientInfo?: PatientInfo,
): string {
  const header = renderHeader(template);
  const isInpatientDoc = /住院|病案/.test(String(template.cat || ''));
  const patientInfoHtml = template.id === 10 ? '' : renderPatientInfo(patientInfo, isInpatientDoc);
  const body = renderBodySections(template, patientInfo);

  return (
    `<div class="doc-full-document" data-emr-gen="1" style="width: 794px; margin: 0 auto; background: #fff; padding: 48px 52px; box-sizing: border-box; font-family: 'SimSun', 'Songti SC', serif; font-size: 14px; color: #1a202c; line-height: 1.8;">` +
    `<style>${DOC_STYLES}</style>` +
    header +
    patientInfoHtml +
    `<div class="doc-body">${body}</div>` +
    `</div>`
  );
}

/* ========================================================================
 *  内嵌样式
 *  - 保证在 RichTextEditor 内正确显示
 *  - 打印时也能正确分页
 * ====================================================================== */

export const DOC_STYLES = `
/* ---------- 整体 A4 页面 ---------- */
.doc-full-document {
  width: 794px;
  min-height: 1123px;
  margin: 0 auto;
  background: #fff;
  padding: 48px 52px;
  box-sizing: border-box;
  font-family: "SimSun", "Songti SC", serif;
  font-size: 14px;
  color: #1a202c;
  line-height: 1.8;
}

/* ---------- 表头 ---------- */
.doc-header {
  margin-bottom: 20px;
}
.doc-header-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 8px;
}
.doc-header-emblem {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  background: transparent;
  border: 0 none;
  border-radius: 0;
}
.doc-header-emblem img {
  display: block;
  width: 52px;
  height: 52px;
  object-fit: contain;
}
.doc-header-emblem-right {
  border-color: transparent;
}
.doc-header-titles {
  flex: 0 1 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.doc-hospital-name {
  font-size: 24pt;
  font-weight: bold;
  font-family: "SimSun", "Songti SC", serif;
  letter-spacing: 4px;
  line-height: 1.15;
  color: #1a202c;
}
.doc-hospital-en {
  font-size: 11pt;
  color: #64748b;
  letter-spacing: 2px;
  margin-top: 0;
  line-height: 1.1;
}
.doc-title {
  font-size: 16pt;
  font-weight: bold;
  text-align: center;
  margin: 16px 0 8px;
  color: #1a202c;
}
.doc-divider {
  border-bottom: 1px solid #1a202c;
  margin: 8px 0 16px;
}

/* ---------- 患者信息栏 ---------- */
.doc-patient-info {
  margin-bottom: 20px;
  border: 1px solid #cbd5e1;
  padding: 12px 16px;
}
.doc-patient-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 24px;
}
.doc-patient-cell {
  display: flex;
  align-items: flex-start;
  font-size: 13px;
}
.doc-patient-label {
  width: 76px;
  flex-shrink: 0;
  color: #334155;
  white-space: nowrap;
  font-size: 12px;
}
.doc-patient-value {
  flex: 1;
  min-width: 0;
  border-bottom: 1px solid #cbd5e1;
  min-height: 22px;
  display: inline-block;
  padding: 0 4px;
  font-size: 11px;
  overflow-wrap: anywhere;
  word-break: break-word;
  white-space: normal;
}

/* ---------- 章节 ---------- */
.doc-section {
  margin-bottom: 20px;
}
.doc-section-title {
  font-size: 15px;
  font-weight: bold;
  color: #1a202c;
  margin: 0 0 12px;
  padding: 4px 8px 4px 10px;
  border-left: 4px solid #2b6cb0;
  background: #f1f5f9;
  text-align: left;
  justify-content: flex-start;
}
.doc-section-body {
  padding: 0 4px;
}

/* ---------- 字段网格（两列）---------- */
.doc-fields-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 10px 24px;
  align-items: start;
}
.doc-field-item {
  display: block;
}
.doc-fields-grid--table {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 12px;
}
.doc-fields-grid--table .doc-field-item {
  border: 1px solid #cbd5e1;
  padding: 4px 6px;
}
/* 三列表格模式下单元格很窄：标签与输入框一律上下排，避免输入框压住标题文字 */
.doc-fields-grid--table .doc-field-row {
  flex-direction: column;
  align-items: stretch;
}
.doc-fields-grid--table .doc-field-label {
  margin-right: 0;
  margin-bottom: 3px;
  align-self: flex-start;
  white-space: normal;
  overflow-wrap: anywhere;
}
.doc-fields-grid--table .doc-field {
  display: block;
  width: 100%;
  max-width: 100%;
}
.doc-fields-grid--narrow {
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.doc-field-span-2 {
  grid-column: span 2;
}
.doc-field-span-3 {
  grid-column: span 3;
}
.doc-field-row-long-label,
.doc-field-full-width {
  flex-direction: column;
  align-items: stretch;
  align-self: stretch;
}
.doc-field-row-long-label .doc-field-label,
.doc-field-full-width .doc-field-label {
  align-self: flex-start;
  text-align: left;
  margin-right: 0;
  margin-bottom: 4px;
}

/* ---------- 字段行 ---------- */
.doc-field-row {
  display: flex;
  align-items: flex-end;
  gap: 0;
  font-size: 14px;
  line-height: 1.8;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.doc-field-label {
  flex: 0 0 auto;
  min-width: 0;
  color: #334155;
  white-space: nowrap;
  overflow-wrap: normal;
  word-break: keep-all;
  margin-right: 4px;
  user-select: none;
  line-height: 1.7;
  text-align: left;
  align-self: flex-end;
}
.doc-field-row:has(.doc-field-textarea) {
  flex-direction: column;
  align-items: stretch;
}
.doc-field-row:has(.doc-field-textarea) .doc-field-label {
  margin-right: 0;
  margin-bottom: 4px;
}
.doc-field-row-long-label {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}
.doc-field-row-long-label .doc-field-label {
  margin-right: 0;
  margin-bottom: 4px;
}
.doc-field-row-long-label .doc-field {
  display: block;
  width: 100%;
}
.doc-field {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  outline: none;
  display: inline-block;
  vertical-align: middle;
  background: transparent;
  box-shadow: none;
  line-height: 1.7;
}

/* 单行字段：编辑器原生“元素框”外观（淡蓝底、细边、贴合文字，不再用大块空心框/下划线） */
.doc-field-text,
.doc-field-date,
.doc-field-select,
.doc-field-number,
.doc-field-surgery,
.doc-field-exam,
.doc-field-drug,
.doc-field-doctor,
.doc-field-department,
.doc-field-assessor,
.doc-field-diagnosis,
.doc-field-signature {
  border: 1px solid #c6ddf8;
  border-radius: 3px;
  min-height: 1.9em;
  height: auto;
  padding: 2px 6px;
  margin: 0 2px;
  color: #1a202c;
  background: #f2f7fe;
  box-sizing: border-box;
  box-shadow: none;
  line-height: 1.3;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  text-align: left;
  overflow-wrap: anywhere;
  word-break: break-word;
  overflow: hidden;
  max-width: 100%;
}

.doc-field-text:focus,
.doc-field-date:focus,
.doc-field-select:focus,
.doc-field-number:focus,
.doc-field-surgery:focus,
.doc-field-exam:focus,
.doc-field-drug:focus,
.doc-field-doctor:focus,
.doc-field-department:focus,
.doc-field-assessor:focus,
.doc-field-diagnosis:focus,
.doc-field-signature:focus {
  outline: none;
  border-color: #2b6cb0;
  box-shadow: 0 0 0 1px rgba(43,108,176,0.25);
}

/* textarea 多行字段：同一套原生元素框外观，只是可以多行书写 */
.doc-field-textarea {
  display: block;
  width: 100%;
  min-height: 2.6em;
  border: 1px solid #c6ddf8;
  border-radius: 3px;
  padding: 2px 5px;
  margin: 0;
  box-sizing: border-box;
  background: #f2f7fe;
  color: #1a202c;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 勾选框 */
.doc-field-checkbox {
  font-size: 16px;
  color: #64748b;
  user-select: none;
}

/* ---------- 占位文字（空态显示 placeholder）---------- */
.doc-field-placeholder:empty::before,
.doc-field-placeholder:has(br:only-child)::before {
  content: attr(data-placeholder);
  color: #c0c4cc;
  pointer-events: none;
}
.doc-field-placeholder:focus {
  border-bottom-color: #2b6cb0;
}
.doc-field-filled {
  color: #1a202c;
}
.doc-field-textarea:focus {
  border-color: #2b6cb0;
}

/* ---------- fullWidth 字段（标签独占一行 + 通栏输入）---------- */
.doc-field-full-width {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}
.doc-field-full-label .doc-field-label {
  font-weight: bold;
  padding-top: 0;
}
.doc-field-full-value {
  width: 100%;
}
.doc-field-full-value .doc-field {
  display: block;
  width: 100%;
}

/* ---------- 分页符 ---------- */
.doc-page-break {
  page-break-after: always;
  break-after: page;
  height: 0;
  margin: 0;
  border: none;
}
@media print {
  .doc-page-break {
    page-break-after: always;
    break-after: page;
  }
}

/* ---------- 签名字段紧跟标签，不再右对齐留出大片空白 ---------- */
.doc-field-signature {
  display: inline-flex;
  flex: 0 0 auto;
  width: auto;
  max-width: 100%;
  min-width: 0;
  justify-content: flex-start;
  text-align: left;
  margin-left: 0;
  margin-right: 0;
  padding-left: 0;
  padding-right: 2px;
}

/* 医师/评定医师选择框按内容收窄，紧跟标签；不要撑满整行把签名推到最右侧 */
.doc-field-doctor,
.doc-field-assessor {
  flex: 0 0 auto;
  width: auto;
  min-width: 0;
  max-width: 100%;
}

/* ---------- 打印优化 ---------- */
@media print {
  @page { size: A4 portrait; margin: 15mm 20mm; }
  html, body { margin: 0 !important; padding: 0 !important; }
  /* 屏幕态固定 794×1123 只用于编辑预览。
     打印时若保留 794px 宽 + 48/52 padding + 1123 最小高，
     实际内容会超过可打印区，第一页明明有空间也会被推到第二页。 */
  .doc-full-document {
    width: 100% !important;
    min-height: 0 !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    box-shadow: none;
  }
  .doc-body { page-break-inside: auto; }
  .doc-field-textarea {
    border: none;
    border-bottom: 1px solid #1a202c;
    border-radius: 0;
  }
  .doc-field-text,
  .doc-field-date,
  .doc-field-select,
  .doc-field-number,
  .doc-field-surgery,
  .doc-field-exam,
  .doc-field-drug,
  .doc-field-doctor,
  .doc-field-department,
  .doc-field-assessor,
  .doc-field-diagnosis,
  .doc-field-signature {
    border-bottom: 1px solid #1a202c;
  }
}
`;
