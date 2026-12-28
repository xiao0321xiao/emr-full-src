import type { DocTemplate, DocField } from '@client/src/data/doc-templates';
import { DEFAULT_HOSPITAL_NAME, DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { getDepartmentDisplayName } from '@client/src/utils/department-map';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { normalizeDepartmentName, resolveWard } from '@client/src/utils/patient-info';
/* 院徽、院名横幅、横线统一走内联图：应用部署在子路径下，写死 /xxx.png 会被解析到
   域名根而 404（这正是线上所有文书表头破图的原因）；打包成 CDN 地址后，
   canvas 画布里又因跨域取不到图，只能画虚线占位框。 */
import {
  HOSPITAL_HEADER_SRC,
  EMBLEM_SRC,
  DOC_RULE_SRC,
} from '@client/src/utils/hospital-assets';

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
  doctorTitle?: string;
  doctorNo?: string;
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

function datePartOf(v: string | Date): string {
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    const y = v.getFullYear();
    const m = String(v.getMonth() + 1).padStart(2, '0');
    const d = String(v.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const m = String(v || '').trim().match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);
  return m ? m[1].replace(/\//g, '-') : String(v || '');
}

/* 文书正文展示统一用“年月日”，不再出现 2026-12-08 这类横杠日期 */
function cnDateOf(v: string | Date): string {
  const raw = datePartOf(v);
  const m = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return raw;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

/* 落款日期永远取打开文书当天，不再沿用入院日期 */
function todayCn(): string {
  return cnDateOf(new Date());
}

export function resolvePatientFieldValue(fieldKey: string, info?: PatientInfo, fieldLabel?: string): string {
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
  const longLabel = String(field.label || '').length > 18;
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
    const rowsHtml = renderFieldRows(section.fields, info, seenKeys);

    parts.push(
      `<div class="doc-section" data-section-index="${idx}">` +
      `<h3 class="doc-section-title" style="background:transparent;border-left:0 none;padding:0;text-align:left;justify-content:flex-start;">${sectionTitle}</h3>` +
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
function renderFieldRows(fields: DocField[], info?: PatientInfo, seenKeys?: Set<string>): string {
  // 直接输出所有 field row，由 CSS grid 控制两列布局
  // span=1 → grid-column: span 1；span=2 → grid-column: span 2
  const items: string[] = [];
  const keySet = seenKeys || new Set<string>();
  for (const field of fields) {
    const longLabel = String(field.label || '').length > 18;
    const span = field.type === 'textarea' || longLabel || field.fullWidth ? 2 : field.span || 1;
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

  return `<div class="doc-fields-grid">${items.join('\n')}</div>`;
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
    ['科别', normalizeDepartmentName(department)],
    ['病区', resolveWard(info.ward, department)],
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
    `<div class="doc-header-emblem" contenteditable="false"><img src="${EMBLEM_SRC}" alt="院徽" width="52" height="52" style="width:52px;height:52px;object-fit:contain;display:block;" /></div>` +
    `<div class="doc-header-titles">` +
    `<div class="doc-hospital-name" contenteditable="false">${escapeHtml(DEFAULT_HOSPITAL_NAME)}</div>` +
    `<div class="doc-hospital-en" contenteditable="false">${escapeHtml(DEFAULT_HOSPITAL_EN)}</div>` +
    `</div>` +
    `</div>` +
    `<div class="doc-title">${docName}</div>` +
    `<div class="doc-divider" contenteditable="false" style="border-bottom:0 none;height:0;line-height:0;font-size:0;margin:2px 0 8px;">&nbsp;</div>` +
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
    `<div class="doc-full-document" data-emr-gen="1" style="width: 794px; margin: 0 auto; background: #fff; padding: 42px 48px; box-sizing: border-box; font-family: 'SimSun', 'Songti SC', serif; font-size: 15px; color: #000; line-height: 1.9;">` +
    `<style>${DOC_STYLES}</style>` +
    header +
    patientInfoHtml +
    `<div class="doc-body">${body}</div>` +
    `</div>`
  );
}

/* ========================================================================
 *  canvas-editor 专用文书 HTML
 *  canvas-editor 的 HTML 导入只认段落/表格/图片等富文本子集，不解析复杂
 *  的 flex/grid 打印样式。这里按同一套模板数据重新排版成 A4 段落流，
 *  让 309 份文书在编辑器里直接分页、可编辑，而不是把打印 HTML 硬塞进去。
 * ====================================================================== */

function canvasFieldValue(field: DocField, info?: PatientInfo): string {
  let value = resolvePatientFieldValue(field.key, info, field.label);
  if (isPureDateField(field) && value) value = datePartOf(value);
  return value;
}

/* 309 份文书的字段改由编辑器原生元素框承载：
   每个字段生成一个私用区单字符占位，编辑器侧按注册表还原成 text/select/date/number 控件，
   单字符不会被换行拆断，控件里自带花括号、灰色提示与预设单位/选项。 */
export type CanvasFieldMeta = { label: string; type: string; options?: string[]; value: string };
export const CANVAS_FIELD_FIELDS: CanvasFieldMeta[] = [];
export const CANVAS_FIELD_BASE = 0xe300;

export function canvasFieldToken(field: DocField, value: string): string {
  const type = (field as any).type || 'text';
  const options = Array.isArray((field as any).options) ? (field as any).options.map((o: any) => String(o)) : undefined;
  const idx = CANVAS_FIELD_FIELDS.length;
  CANVAS_FIELD_FIELDS.push({
    label: String(field.label || field.key || '填写'),
    type,
    options,
    value: String(value || ''),
  });
  return String.fromCharCode(CANVAS_FIELD_BASE + idx);
}


function canvasLine(label: string, value: string, opts?: { boldLabel?: boolean; align?: string; indent?: number; raw?: boolean }) {  const v = opts?.raw
    ? value
    : value && value.trim()
      ? escapeHtml(value)
      : '<span style="display:inline-block;min-width:220px;">&nbsp;</span>';
  const labelHtml = opts?.boldLabel ? `<strong>${escapeHtml(label)}</strong>` : escapeHtml(label);
  const align = opts?.align || 'left';
  const indent = opts?.indent ? `text-indent:${opts.indent}px;` : '';
  return (
    `<p style="margin:2px 0;font-size:15px;line-height:2.0;text-align:${align};${indent}">` +
    `${labelHtml}：${v}</p>`
  );
}

/* canvas-editor 的 HTML 导入不接受表格边框配置，任何 <table> 都会被画成整格黑框，
   因此表头、信息栏、二级标题一律不用表格，只用图片 + 段落 + <hr>（分隔线元素）。 */
/* 正文可用宽度 682（794 - 56 - 56，与 CanvasDocEditor 页面配置一致），三等分≈227.3 */

/* 汉字按 1 个字宽、数字字母按 0.5 个字宽估算，用于把落款两行拉成等宽 */
function emWidth(text: string): number {
  let w = 0;
  for (const ch of String(text)) w += ch.charCodeAt(0) < 128 ? 0.5 : 1;
  return w;
}

/* 把「2026年12月13日」在给定字数内拉开，使日期行与签名行同宽、冒号上下对齐 */
/* 宋体 15px：汉字/全角 15px，ASCII 7.5px（半角）。按字符格精确计宽，
   不再依赖运行时 measureText，落款两行可以精确到半字 */
function pxWidth(text: string): number {
  let w = 0;
  for (const ch of String(text)) {
    const code = ch.charCodeAt(0);
    w += code < 128 ? 7.5 : 15;
  }
  return w;
}

/* 把日期行补到与签名行等宽：先补全角空格（15px），余下不足一字用半角空格（7.5px）补，
   空格均匀插在年/月/日之前，保证右对齐后冒号落在同一竖线 */
function alignDateLine(label: string, date: string, targetPx: number): string {
  const m = String(date || '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (!m) return label + date;
  const base = `${m[1]}年${m[2]}月${m[3]}日`;
  const need = targetPx - pxWidth(label + base);
  if (need <= 0) return label + base;
  const full = Math.floor(need / 15);
  const half = need - full * 15 >= 7.5 ? 1 : 0;
  const per = Math.floor(full / 3);
  const rest = full - per * 3;
  const ideographic = '　';
  const halfSpace = ' ';
  return (
    label +
    `${m[1]}${ideographic.repeat(per + (rest > 0 ? 1 : 0))}${half && rest === 0 ? halfSpace : ''}年` +
    `${m[2]}${ideographic.repeat(per + (rest > 1 ? 1 : 0))}月` +
    `${m[3]}${ideographic.repeat(per)}日`
  );
}

function spreadDate(text: string): string {
  return String(text || '').replace(
    /(\d{4})年(\d{1,2})月(\d{1,2})日/,
    (_m, y, mo, d) => `${y}　年　${mo}　月　${d}　日`,
  );
}

function spreadDateTo(text: string, targetEm: number): string {
  const parts = String(text || '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (!parts) return String(text || '');
  const base = { y: parts[1], mo: parts[2], d: parts[3] };
  const flat = `${base.y}年${base.mo}月${base.d}日`;
  const need = Math.max(0, Math.round(targetEm - emWidth(flat)));
  const per = Math.floor(need / 3);
  const rest = need - per * 3;
  const gap = '　';
  return `${base.y}${gap.repeat(per)}年${gap.repeat(per + (rest > 0 ? 1 : 0))}${base.mo}${gap.repeat(per + (rest > 1 ? 1 : 0))}月${gap.repeat(per)}${base.d}日`;
}

function canvasHeader(title: string): string {
  /* 院徽 + 中文院名 + 英文院名做成一张整体图片（中英文左右边界严格对齐），整块居中；
     标题居中，标题下一条整栏黑横线。 */
  return (
    `<div style="margin:0;padding:0;text-align:center;line-height:1;">` +
    `<img src="${HOSPITAL_HEADER_SRC}" style="display:inline-block;width:calc(100% - 120px);max-width:540px;height:auto;aspect-ratio:689/85;object-fit:contain;vertical-align:top;" />` +
    `</div>` +
    `<p style="margin:8px 0 3px;font-size:19px;font-weight:bold;line-height:1.5;text-align:center;">${escapeHtml(title)}</p>` +
    `<p style="margin:0 0 4px;text-align:center;line-height:1;"><img src="${DOC_RULE_SRC}" width="680" height="2" style="width:680px;height:2px;" /></p>`
  );
}

/* 二级标题：纯段落，左对齐加粗，不带任何框线 */
function canvasSectionTitle(title: string): string {
  return `<p style="margin:12px 0 4px;font-size:15px;line-height:1.8;font-weight:bold;text-align:left;">${title}</p>`;
}

/* 患者信息：每行固定三列，按“字符宽度”补齐到同一列宽，
   保证上下两行的列起点严格对齐（年龄正对床号、性别正对病区、姓名正对住院号） */
function infoUnits(s: string): number {
  let n = 0;
  for (const ch of s) n += /[\x00-\xff]/.test(ch) ? 1 : 2;
  return n;
}

function padInfoCell(text: string, units: number): string {
  let out = text;
  let u = infoUnits(text);
  while (u < units) {
    const gap = units - u;
    if (gap >= 2) {
      out += '　';
      u += 2;
    } else {
      out += ' ';
      u += 1;
    }
  }
  return out;
}

function canvasInfoLine(cells: Array<[string, string]>): string {
  /* 患者信息栏：逐列按“实测像素宽度”补空格，而不是按字符数估算。
     字符数估算在中英混排（长住院号 ZY2026…、拉丁数字）时会偏差几像素，
     表现就是第三列（年龄/床号）上下对不齐。这里把同一批行放在一起算：
     每列取各行中最宽的那个，再补到统一宽度，上下两行的列起点严格一致。 */
  /* 画布内核 defaultSize=15 / defaultFont=SimSun：导入后正文实际按 15px 宋体渲染，
     内联的 12.5px 会被内核默认字号覆盖。若仍按 12.5px 量宽度补空格，
     补出的空格数量偏多、且每列偏差不同（含长住院号那行更明显）。
     这里统一按渲染真实字号 15px 测量与补齐。 */
  const FONT_PX = 15;
  const labels = cells.map(([label, value]) => `${label}：${value || ''}`);
  const rows: string[][] = [];
  for (let i = 0; i < labels.length; i += 3) rows.push(labels.slice(i, i + 3));

  /* 列宽取 7.5px 的整数倍，保证每个列起点都能用「全角空格 15px + 半角空格 7.5px」
     精确补齐；不要再用 measureText 估宽（浏览器量到的字体度量与画布内核的宋体不同，
     长住院号那种半角串会差几像素，导致第三列上下错位） */
  const COL_W = 225; /* 227.5 取整到半字格 */
  const HALF = FONT_PX / 2;
  const measure = (text: string): number => pxWidth(text);
  const padTo = (text: string, targetPx: number): string => {
    let out = text;
    let width = measure(out);
    while (width + FONT_PX <= targetPx + 0.01) {
      out += '　';
      width += FONT_PX;
    }
    while (width + HALF <= targetPx + 0.01) {
      out += ' ';
      width += HALF;
    }
    return out;
  };
  return rows
    .map((row) => {
      const line = row
        .map((text, idx) => {
          if (idx === row.length - 1) return text;
          /* 内容本身就超过一列宽度时，向上取到下一个半字格，至少留半字间隔 */
          const need = Math.ceil((measure(text) + FONT_PX) / HALF) * HALF;
          return padTo(text, Math.max(COL_W, need));
        })
        .join('');
      return (
        `<p style="margin:0 0 6px;font-size:15px;font-family:'SimSun','Songti SC',serif;line-height:1.9;text-align:left;white-space:nowrap;">` +
        escapeHtml(line) +
        `</p>`
      );
    })
    .join('');
}

function canvasOutpatientInfo(info: PatientInfo, department: string, primaryNo: string): string {
  const today = cnDateOf(info.visitDate || info.admissionDate || new Date());
  return canvasInfoLine([
    ['姓名', info.name || ''],
    ['年龄', info.age || ''],
    ['性别', info.gender || ''],
    ['登记号', primaryNo || ''],
    ['就诊科室', department || ''],
    ['就诊日期', today],
  ]);
}

function canvasInpatientInfo(info: PatientInfo, department: string, primaryNo: string): string {
  return canvasInfoLine([
    ['姓名', info.name || ''],
    ['性别', info.gender || ''],
    ['年龄', info.age || ''],
    ['科别', normalizeDepartmentName(department) || ''],
    ['病区', resolveWard(info.ward, department) || ''],
    ['床号', info.bedNo || ''],
    ['住院号', primaryNo],
    ['入院日期', cnDateOf(info.admissionDate || '')],
    ['出院日期', cnDateOf(info.dischargeDate || '')],
  ]);
}

function canvasOutpatientRecordHtml(info: PatientInfo, department: string, primaryNo: string): string {
  return (
    canvasHeader('门（急）诊病历') +
    canvasOutpatientInfo(info, department, primaryNo) +
    canvasSectionTitle('主　　诉：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('现　病　史：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('既　往　史：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('个　人　史：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('家　族　史：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('体　格　检　查：') +
    `<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">一般状况：&nbsp;</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">身高：@@HEIGHT@@　体重：@@WEIGHT@@　BMI：@@BMI@@@@ADVICE@@</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">神经精神检查：</p>` +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:4em;">意识：　　定向力：　　感知觉：　　思维：　　情感：　　认知功能：　　意志行为：　　补充说明：</p>` +
    canvasSectionTitle('辅　助　检　查：') +
    `<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('初步印象：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('诊　断：') +
    `<p style="margin:0 0 6px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('诊 疗 意 见：') +
    `<p style="margin:0 0 4px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    canvasSectionTitle('Rx') +
    `<p style="margin:0 0 2px;font-size:15px;line-height:1.9;text-indent:2em;">&nbsp;</p>` +
    `<p style="margin:26px 42px 0 0;font-size:15px;line-height:1.9;text-align:right;">医师签名：${escapeHtml(info.doctorName || '')}　　日期：${escapeHtml(todayCn())}</p>`
  );
}

function canvasOutpatientCertificateHtml(info: PatientInfo, department: string, primaryNo: string): string {
  const now = new Date();
  const chineseDate = `${now.getFullYear()}年${String(now.getMonth() + 1).padStart(2, '0')}月${String(now.getDate()).padStart(2, '0')}日`;
  const doctor = info.doctorName || '';
  const doctorRecord = DEFAULT_DOCTORS.find((d) => d.name === doctor);
  const doctorTitle = info.doctorTitle || doctorRecord?.title || '';
  const doctorNo = info.doctorNo || doctorRecord?.empNo || '';
  /* canvas-editor 导入 HTML 会丢弃 margin-left 等段落样式，靠左缩进不可用；
     改为两行都右对齐，日期行内部按实测字宽补空格成与签名行等宽，冒号自然上下齐 */
  /* 落款改为编辑器原生元素框：医师信息一个下拉（选中即把姓名、职称、工号一并换掉），日期一个日期框；
     下拉数据来自医院医师库，找不到的人可直接在框内手输 */
  const sigText = `医生签名：${doctor}　${doctorTitle}　工号：${doctorNo}`;
  const dateLine = alignDateLine('日　　期：', chineseDate, pxWidth(sigText));
  /* 身份证号只认真正的 15/18 位号码；患者库里若错存成住院号（ZY 开头）就不带出来，避免打印错号 */
  const rawIdCard = String(info.idCard || '').trim();
  const idCard = /^[0-9]{15}$|^[0-9]{17}[0-9Xx]$/.test(rawIdCard) ? rawIdCard : '';
  /* 科室、诊断原先是编辑器控件（§/¤），空值时会被画成 {undefined}，
     这两处在证明书上直接按文本带出，打印干净也不会出现占位花括号 */
  /* 科别只写到科室，带出来的病区（如“精神心理科一病区”）要去掉，病区只出现在病区栏 */
  const deptName = department
    ? getDepartmentDisplayName(department).replace(/-/g, '').replace(/[一二三四五六七八九十0-9]+病区$/, '')
    : '';
  /* 科室用编辑器原生元素框（下拉选本院科室，也可直接在框内手输），
     空值时由元素框占位，不会画出 {undefined}，也不会丢字 */
  const deptFullName = deptName ? (/科$/.test(deptName) ? deptName : `${deptName}科`) : '';
  const deptOptions = (() => {
    const names: string[] = [];
    EXTRA_DEPARTMENTS.forEach((item) => {
      if (item.deptType && item.deptType !== 'clinical') return;
      const rawLabel = String(getDepartmentDisplayName(item.name || item.code || '') || '');
      const label = rawLabel === '-' ? '' : rawLabel.replace(/-/g, '').replace(/[一二三四五六七八九十0-9]+病区$/, '').trim();
      const full = label ? (/科|室|部$/.test(label) ? label : `${label}科`) : '';
      if (full && !names.includes(full)) names.push(full);
    });
    if (deptFullName && !names.includes(deptFullName)) names.unshift(deptFullName);
    return names;
  })();
  const deptToken = canvasFieldToken(
    { key: 'department', label: '科室', type: deptOptions.length > 1 ? 'select' : 'text', options: deptOptions } as unknown as DocField,
    deptFullName,
  );
  return (
    canvasHeader('门诊疾病诊断证明书') +
    `<p style="margin:12px 0 0;font-size:15px;line-height:2.0;">兹证明　${escapeHtml(info.name || '')}　性别　${escapeHtml(info.gender || '')}　年龄　${escapeHtml(info.age || '')}　身份证号：${escapeHtml(idCard)}　就诊号：${escapeHtml(info.outpatientNo || info.outpatientNos?.[0] || primaryNo)}</p>` +
    /* “在本院＿住院（门诊）诊治”整句单独成行：科室元素框和后半句固定在同一行，
       不会出现提示字被折成两半、后半句被顶到下一行的情况 */
    `<p style="margin:0;font-size:15px;line-height:2.0;">在本院　${deptToken}　住院（门诊）诊治。</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;">临床诊断：${escapeHtml(info.diagnosis || '')}</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;">处理意见：</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p>` +
    `<p style="margin:0 0 4px;font-size:15px;line-height:2.0;text-indent:2em;">&nbsp;</p>` +
    /* 落款两行靠右：日期行按签名行实测字宽补空格，冒号上下对齐 */
    `<p style="margin:24px 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${sigText}</p>` +
    `<p style="margin:0 42px 0 0;font-size:15px;line-height:2.2;text-align:right;">${dateLine}</p>` +
    `<p style="margin:6px 0 0;font-size:13px;line-height:1.9;">（未经本院盖章者无效）</p>`
  );
}

export function generateCanvasDocumentHtml(template: DocTemplate, patientInfo?: PatientInfo): string {
  const info = patientInfo || {};
  CANVAS_FIELD_FIELDS.length = 0;
  const isOutpatient = info.patientType === '门诊';
  const primaryInpatientNo = info.inpatientNo || info.inpatientNos?.[0] || '';
  const primaryOutpatientNo = info.outpatientNo || info.outpatientNos?.[0] || '';
  const primaryNo = isOutpatient
    ? primaryOutpatientNo || info.patientNo || ''
    : primaryInpatientNo || primaryOutpatientNo || info.patientNo || '';
  const department = info.department || info.dept || '';

  if (String(template.id) === '1') return canvasOutpatientRecordHtml(info, department, primaryNo);
  if (String(template.id) === '8') return canvasOutpatientCertificateHtml(info, department, primaryNo);

  const sections = groupBySection(template.fields || []);
  /* 函数声明在打包后可能被裁掉（曾出现 canvasLine is not defined），
     这里在用到的生成函数内部再声明一份，保证一定可用 */
  function lineOf(
    label: string,
    value: string,
    opts?: { boldLabel?: boolean; align?: string; indent?: number; raw?: boolean },
  ) {
    const v = opts?.raw
      ? value
      : value && value.trim()
        ? escapeHtml(value)
        : '<span style="display:inline-block;min-width:220px;">&nbsp;</span>';
    const labelHtml = opts?.boldLabel ? `<strong>${escapeHtml(label)}</strong>` : escapeHtml(label);
    const align = opts?.align || 'left';
    const indent = opts?.indent ? `text-indent:${opts.indent}px;` : '';
    return (
      `<p style="margin:2px 0;font-size:15px;line-height:2.0;text-align:${align};${indent}">` +
      `${labelHtml}：${v}</p>`
    );
  }
  /* 模板自身已含“医师签名”字段时不再追加落款，避免一页出现两个签名 */
  const hasSignatureRow = (template.fields || []).some(
    (field) => field.type === 'signature' || /医师签名|医生签名|签名/.test(String(field.label || field.key || '')),
  );
  /* 表头信息栏已经写了姓名/性别/年龄/住院号/入院日期等，正文里同名列不再重复 */
  const HEADER_DUP_LABELS = ['姓名', '患者姓名', '性别', '年龄', '住院号', '住院证号', '门诊号', '门诊号/病历号', '登记号', '入院日期', '出院日期', '科室', '就诊科别', '科别', '病区', '床号', '就诊日期', '就诊科室', '接诊医师'];
  let signatureEmitted = false;
  /* 编号按“实际输出的板块”递增：原先用源数组下标，前面若有板块被整块剔除
     （比如全是表头重复字段），正文就从“二、”开始，看起来像漏了一节 */
  let sectionSeq = 0;
  const body = sections
    .map((section) => {
      const keptFields = section.fields.filter((field) => {
        const label = String(field.label || field.key || '').replace(/[：:　\s]/g, '');
        return !HEADER_DUP_LABELS.some((dup) => label === dup);
      });
      if (!keptFields.length) return '';
      const seqLabel = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][sectionSeq] || String(sectionSeq + 1);
      sectionSeq += 1;
      const cleanName = String(section.name || '').replace(/^[一二三四五六七八九十]+、/, '');
      const title =
        template.hideSectionTitles
          ? ''
          : `<p style="margin:14px 0 5px;font-size:15px;line-height:1.9;font-weight:bold;text-align:left;">` +
            `${escapeHtml(`${seqLabel}、${cleanName}`)}</p>`;
      const fields = keptFields
        .map((field) => {
          const value = canvasFieldValue(field, info);
          const label = field.label || field.key;
          const type = field.type || 'text';
          if (!template.elementBoxes && (type === 'signature' || /signature|签名/i.test(String(label)))) {
            /* 一份文书只允许一行医师签名：模板里同时写了“医师签名”“医生签名”时，
               第二行及以后一律跳过，避免同页出现两个签名 */
            if (signatureEmitted) return '';
            signatureEmitted = true;
            return lineOf(label, value, { align: 'right' });
          }
          /* 知情同意书：字段一律转成编辑器原生元素框，可点选/输入 */
          if (template.elementBoxes) {
            const token = canvasFieldToken(field, value);
            return lineOf(label, token, { raw: true });
          }
          if (type === 'textarea' || field.fullWidth || String(label).length > 18) {
            return (
              `<p style="margin:8px 0 2px;font-size:15px;line-height:2.0;font-weight:bold;">${escapeHtml(label)}：</p>` +
              `<p style="margin:0 0 6px;font-size:15px;line-height:2.0;text-indent:2em;">${value ? escapeHtml(value) : '&nbsp;'}</p>`
            );
          }
          return lineOf(label, value);
        })
        .join('');
      return title + fields;
    })
    .join('');

  /* 原先所有住院文书表头都追加一行「入院方式 / 意识」勾选框，
     与各文书自身的字段重复且干扰版式，已整行删除 */
  const symptomNote = '';

  /* 纯图片整册：只放扫描重排页，不加院徽表头、患者信息栏与落款，保证与原件逐页一致 */
  if (template.barePage) {
    return template.fixedHtml || '';
  }

  return (
    canvasHeader(template.name) +
    (isOutpatient
      ? canvasOutpatientInfo(info, department, primaryNo)
      : canvasInpatientInfo(info, department, primaryNo)) +
    (template.fixedHtml || '') +
    (body ||
      (template.fixedHtml
        ? ''
        : `<p style="margin:16px 0 4px;font-size:15px;line-height:2.0;">本模板暂未配置字段，可直接在此书写内容。</p>`)) +
    symptomNote +
    (hasSignatureRow || template.fixedHtml
      ? ''
      : `<p style="margin:18px 42px 0 0;font-size:15px;line-height:2.0;text-align:right;">医师签名：${escapeHtml(info.doctorName || '')}　　日　期：${escapeHtml(todayCn())}</p>`)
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
  padding: 42px 48px;
  box-sizing: border-box;
  font-family: "SimSun", "Songti SC", serif;
  font-size: 15px;
  color: #000;
  line-height: 1.9;
}

/* ---------- 表头 ---------- */
.doc-header {
  margin-bottom: 18px;
}
.doc-header-top {
  position: relative;
  display: block;
  text-align: center;
  margin-bottom: 6px;
}
.doc-header-emblem {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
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
  display: inline-block;
  text-align: center;
}
.doc-hospital-name {
  font-size: 22pt;
  font-weight: bold;
  font-family: "SimSun", "Songti SC", serif;
  letter-spacing: 3px;
  line-height: 1.15;
  color: #000;
  display: inline-block;
  white-space: nowrap;
}
.doc-hospital-en {
  font-size: 10pt;
  color: #000;
  letter-spacing: 0.4px;
  margin-top: 1px;
  line-height: 1.15;
  display: block;
  width: 100%;
  text-align: justify;
  text-align-last: justify;
}
.doc-title {
  font-size: 18pt;
  font-weight: bold;
  text-align: center;
  margin: 14px 0 6px;
  color: #000;
  letter-spacing: 2px;
}
.doc-divider {
  border-bottom: 0 none;
  height: 0;
  margin: 2px 0 8px;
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
  margin-bottom: 16px;
}
.doc-section-title {
  font-size: 15px;
  font-weight: bold;
  color: #000;
  margin: 16px 0 9px;
  padding: 0;
  border-left: 0 none;
  background: transparent;
  text-align: left;
  justify-content: flex-start;
  line-height: 1.7;
}
.doc-section-body {
  padding: 0;
}

.doc-body table,
.doc-full-document table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.doc-body th,
.doc-body td,
.doc-full-document th,
.doc-full-document td {
  border: 1px solid #000;
  padding: 4px 6px;
  vertical-align: top;
  font-size: 14px;
  line-height: 1.7;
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
.doc-field-span-2 {
  grid-column: span 2;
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
  align-items: center;
  gap: 0;
  font-size: 15px;
  line-height: 1.9;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.doc-field-label {
  flex: 0 0 auto;
  min-width: 0;
  color: #000;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
  margin-right: 4px;
  user-select: none;
  line-height: 1.8;
  text-align: left;
  align-self: center;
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

/* ---------- 签名字段：整行靠右，与日期行同一右边界 ---------- */
.doc-field-signature {
  display: block;
  width: 100%;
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
