import type { DocTemplate, DocField } from '@client/src/data/doc-templates';

export interface PatientInfo {
  name?: string;
  gender?: string;
  age?: string;
  inpatientNo?: string;
  dept?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
  dischargeDate?: string;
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

/* ---------- 字段占位 HTML 生成 ---------- */

/**
 * 生成单个字段的 HTML 片段
 *  - 标签部分：contenteditable="false" 锁定
 *  - 值占位域：span.doc-field doc-field-placeholder，data-key 标记字段 key
 */
function renderField(field: DocField): string {
  const key = escapeHtml(field.key);
  const label = escapeHtml(field.label);
  const placeholder = escapeHtml(field.placeholder || '[请填写]');
  const type = field.type || 'text';
  const span = field.span || 1;

  // 标签
  const labelHtml =
    `<span class="doc-field-label" contenteditable="false">${label}：</span>`;

  // 值占位域
  let valueHtml = '';

  switch (type) {
    case 'textarea': {
      // 多行：3 行高度的可编辑区，底部下划线
      valueHtml =
        `<span class="doc-field doc-field-textarea doc-field-placeholder" ` +
        `data-key="${key}" data-type="textarea" ` +
        `contenteditable="true" data-placeholder="${placeholder}">` +
        `<br></span>`;
      break;
    }
    case 'date': {
      valueHtml =
        `<span class="doc-field doc-field-date doc-field-placeholder" ` +
        `data-key="${key}" data-type="date" ` +
        `contenteditable="true" data-placeholder="${placeholder || '____年__月__日'}">` +
        `</span>`;
      break;
    }
    case 'select':
    case 'radio': {
      const opts = field.options || [];
      const optionsText = opts.join('  ');
      valueHtml =
        `<span class="doc-field doc-field-select doc-field-placeholder" ` +
        `data-key="${key}" data-type="${type}" ` +
        `contenteditable="true" data-placeholder="${placeholder || '[请选择]'}" ` +
        `data-options="${escapeHtml(opts.join(','))}">` +
        `</span>`;
      // 不显示 options 文本，保持为下划线占位；选项在编辑器里通过下拉交互提供
      // 但为了视觉上能看出是选择项，展示第一个占位选项
      // 这里保持为空下划线，与 text 一致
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
      // 签名：右对齐下划线
      valueHtml =
        `<span class="doc-field doc-field-signature doc-field-placeholder" ` +
        `data-key="${key}" data-type="signature" ` +
        `contenteditable="true" data-placeholder="签名">` +
        `</span>`;
      break;
    }
    case 'diagnosis': {
      valueHtml =
        `<span class="doc-field doc-field-diagnosis doc-field-placeholder" ` +
        `data-key="${key}" data-type="diagnosis" ` +
        `contenteditable="true" data-placeholder="${placeholder || '[请填写诊断]'}">` +
        `</span>`;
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
        `<span class="doc-field doc-field-text doc-field-placeholder" ` +
        `data-key="${key}" data-type="${type}" ` +
        `contenteditable="true" data-placeholder="${placeholder}">` +
        `</span>`;
      break;
    }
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

  return (
    `<div class="doc-field-row" data-span="${span}">` +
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

function renderBodySections(template: DocTemplate): string {
  const sections = groupBySection(template.fields);
  const parts: string[] = [];

  sections.forEach((section, idx) => {
    const sectionTitle = escapeHtml(section.name);
    const rowsHtml = renderFieldRows(section.fields);

    parts.push(
      `<div class="doc-section" data-section-index="${idx}">` +
      `<h3 class="doc-section-title">${sectionTitle}</h3>` +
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
 * 字段按 row 排列：span=1 一行两个，span=2 占一整行
 * 用 CSS grid 布局实现
 */
function renderFieldRows(fields: DocField[]): string {
  // 直接输出所有 field row，由 CSS grid 控制两列布局
  // span=1 → grid-column: span 1；span=2 → grid-column: span 2
  const items = fields.map((field) => {
    const span = field.span || 1;
    const fieldHtml = renderField(field);
    // 给外层加 span 类
    return `<div class="doc-field-item doc-field-span-${span}">${fieldHtml}</div>`;
  });

  return `<div class="doc-fields-grid">${items.join('\n')}</div>`;
}

/* ---------- 患者信息栏 ---------- */

function renderPatientInfo(patientInfo?: PatientInfo): string {
  const info = patientInfo || {};

  const rows: Array<[string, string | undefined]> = [
    ['姓名', info.name],
    ['性别', info.gender],
    ['年龄', info.age],
    ['入院日期', info.admissionDate],
    ['科别', info.dept],
    ['出院日期', info.dischargeDate],
    ['病区', info.ward],
    ['床号', info.bedNo],
    ['住院号', info.inpatientNo],
  ];

  // 两列布局，每行 2 个字段，共 5 行
  const cells: string[] = [];
  for (const [label, value] of rows) {
    cells.push(
      `<div class="doc-patient-cell">` +
      `<span class="doc-patient-label" contenteditable="false">${label}：</span>` +
      `<span class="doc-patient-value doc-field doc-field-placeholder" ` +
      `contenteditable="true" data-key="patient_${label}" ` +
      `data-placeholder="[请填写]">${escapeHtml(value || '')}</span>` +
      `</div>`,
    );
  }

  return (
    `<div class="doc-patient-info">` +
    `<div class="doc-patient-grid">${cells.join('\n')}</div>` +
    `</div>`
  );
}

/* ---------- 文书表头 ---------- */

function renderHeader(template: DocTemplate): string {
  const docName = escapeHtml(template.name);

  return (
    `<div class="doc-header">` +
    `<div class="doc-header-top">` +
    `<div class="doc-header-emblem" contenteditable="false">[院徽]</div>` +
    `<div class="doc-header-titles">` +
    `<div class="doc-hospital-name" contenteditable="false">医院名称</div>` +
    `<div class="doc-hospital-en" contenteditable="false">HOSPITAL NAME</div>` +
    `</div>` +
    `<div class="doc-header-emblem doc-header-emblem-right" contenteditable="false"></div>` +
    `</div>` +
    `<div class="doc-title">${docName}</div>` +
    `<div class="doc-divider"></div>` +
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
  const body = renderBodySections(template);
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
  const patientInfoHtml = renderPatientInfo(patientInfo);
  const body = renderBodySections(template);

  return (
    `<div class="doc-full-document" style="width: 794px; margin: 0 auto; background: #fff; padding: 40px 76px; box-sizing: border-box; font-family: 'SimSun', 'Songti SC', serif; font-size: 14px; color: #1a202c; line-height: 1.8;">` +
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

const DOC_STYLES = `
/* ---------- 整体 A4 页面 ---------- */
.doc-full-document {
  width: 794px;
  min-height: 1123px;
  margin: 0 auto;
  background: #fff;
  padding: 40px 76px;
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
  justify-content: space-between;
  margin-bottom: 8px;
}
.doc-header-emblem {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #94a3b8;
  border: 1px dashed #cbd5e1;
  border-radius: 50%;
}
.doc-header-emblem-right {
  border-color: transparent;
}
.doc-header-titles {
  flex: 1;
  text-align: center;
}
.doc-hospital-name {
  font-size: 24pt;
  font-weight: bold;
  font-family: "SimSun", "Songti SC", serif;
  letter-spacing: 4px;
  color: #1a202c;
}
.doc-hospital-en {
  font-size: 11pt;
  color: #64748b;
  letter-spacing: 2px;
  margin-top: 2px;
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
  align-items: center;
  font-size: 14px;
}
.doc-patient-label {
  width: 60px;
  flex-shrink: 0;
  color: #334155;
}
.doc-patient-value {
  flex: 1;
  border-bottom: 1px solid #cbd5e1;
  min-height: 22px;
  display: inline-block;
  padding: 0 4px;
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
}
.doc-section-body {
  padding: 0 4px;
}

/* ---------- 字段网格（两列）---------- */
.doc-fields-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 24px;
}
.doc-field-item {
  display: block;
}
.doc-field-span-2 {
  grid-column: span 2;
}

/* ---------- 字段行 ---------- */
.doc-field-row {
  display: flex;
  align-items: baseline;
  gap: 0;
  font-size: 14px;
  line-height: 1.8;
}
.doc-field-label {
  flex: 0 0 auto;
  color: #334155;
  white-space: nowrap;
  margin-right: 4px;
  user-select: none;
  line-height: 1.8;
}
.doc-field {
  flex: 1 1 auto;
  min-width: 0;
  outline: none;
  display: inline-block;
  vertical-align: baseline;
  background: transparent;
  box-shadow: none;
  line-height: 1.8;
}

/* 单行字段：下划线样式 */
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
  border-bottom: 1px dashed #9aa3af;
  min-height: 1.6em;
  height: 1.6em;
  padding: 0 4px;
  margin: 0;
  color: #1a202c;
  background: transparent;
  box-sizing: border-box;
  box-shadow: none;
  line-height: 1.8;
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
  outline: 1px solid #2b6cb0;
  outline-offset: -1px;
  border-bottom-color: #2b6cb0;
}

/* textarea 多行字段 */
.doc-field-textarea {
  display: block;
  width: 100%;
  min-height: 80px;
  border: 1px solid #cbd5e1;
  border-radius: 3px;
  padding: 6px 8px;
  box-sizing: border-box;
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

/* ---------- 签名字段右对齐 ---------- */
.doc-field-signature {
  text-align: right;
  min-width: 120px;
}

/* ---------- 打印优化 ---------- */
@media print {
  .doc-full-document {
    box-shadow: none;
    padding: 0;
  }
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
