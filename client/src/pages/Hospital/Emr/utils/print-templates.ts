import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  renderEmrSectionsHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './section-titles';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import type { Patient } from '@client/src/data/patients';
import type { EmrDocumentItem } from '../EmrPrintPage';
import type { HisInpatient } from '@shared/api.interface';

// ============================================================
// 类型定义
// ============================================================

export interface BuildEmrDocOptions {
  emblemUrl: string;
  hospitalName: string;
  hospitalEn: string;
  title: string;
  titleEn?: string;
  patientName: string;
  gender: string;
  age: string;
  department: string;
  ward: string;
  bedNo: string;
  patientNo: string;
  patientNoLabel: string;
  admissionDate: string;
  admissionDateLabel?: string;
  bodyHtml: string;
  extraPatientRowRight?: string;
  /** 签名：传了才渲染签名块 */
  signingDoctor?: string;
  signatureImgSrc?: string;
  signDate?: string;
  signLabel?: string;
  /** 样式微调 */
  fontSize?: number;
  lineHeight?: number;
}

interface ParsedDocData {
  content?: string;
  signingDoctor?: string;
  signatureTime?: string;
  updatedAt?: string;
  notes?: Array<{
    date: string;
    doctor: string;
    content: string;
    signatureTime?: string;
    type?: string;
  }>;
  records?: Array<{
    date: string;
    doctor: string;
    content: string;
    signatureTime?: string;
    type?: string;
  }>;
  patientSignature?: string;
  familySignature?: string;
}

// ============================================================
// 工具函数
// ============================================================

function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function calcHospitalDays(admissionDate?: string, dischargeDate?: string): string {
  if (!admissionDate) return '';
  const start = new Date(admissionDate);
  if (isNaN(start.getTime())) return '';
  const end = dischargeDate ? new Date(dischargeDate) : new Date();
  if (isNaN(end.getTime())) return '';
  const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? String(diff) : '1';
}

// 从 localStorage 读取文书结构化数据
function readDocData(doc: EmrDocumentItem): ParsedDocData {
  try {
    const raw = localStorage.getItem(doc.storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);

    const result: ParsedDocData = {
      content: parsed.content,
      signingDoctor: parsed.signingDoctor || parsed.doctor || parsed.doctorName,
      signatureTime: parsed.signatureTime || parsed.updatedAt,
      updatedAt: parsed.updatedAt,
      patientSignature: parsed.patientSignature,
      familySignature: parsed.familySignature,
    };

    // notes 数组
    if (Array.isArray(parsed.notes) && parsed.notes.length > 0) {
      result.notes = parsed.notes.map((n: any) => ({
        date: n.date || n.signatureTime || '',
        doctor: n.doctor || '',
        content: n.content || '',
        signatureTime: n.signatureTime || n.date,
        type: n.type,
      }));
    }

    // records 数组
    if (Array.isArray(parsed.records) && parsed.records.length > 0) {
      result.records = parsed.records.map((n: any) => ({
        date: n.date || n.signatureTime || '',
        doctor: n.doctor || '',
        content: n.content || '',
        signatureTime: n.signatureTime || n.date,
        type: n.type,
      }));
    }

    return result;
  } catch {
    return {};
  }
}

// ============================================================
// 签名块 HTML（右下对齐，与首程打印完全一致）
// ============================================================

function buildSignatureBlockHtml(opts: {
  signingDoctor?: string;
  signatureImgSrc?: string;
  signDate?: string;
  signLabel?: string;
  labelWidth?: number;
}): string {
  const {
    signingDoctor,
    signatureImgSrc,
    signDate = '',
    signLabel = '医师签名',
    labelWidth = 72,
  } = opts;

  const doctorName = signingDoctor || '＿＿＿';
  const sigImgHtml = signatureImgSrc
    ? `<span class="print-note-sign-img"><img src="${signatureImgSrc}" alt="医师签名" /></span>`
    : '';

  return `
    <div class="print-note-sign-block">
      <div class="print-note-sign-inner">
        <div class="print-note-sign-row">
          <span class="print-note-sign-label" style="width:${labelWidth}px;">${signLabel}：</span>
          <span class="print-note-sign-name">${doctorName}</span>
          ${sigImgHtml}
        </div>
        <div class="print-note-sign-date-row">
          <span class="print-note-date-label" style="width:${labelWidth}px;">日　　期：</span>
          <span class="print-note-date-val">${signDate}</span>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// 通用单文书完整 HTML 构建函数
// 输出：单份文书的 body 内部 HTML（页眉 + 患者信息 + 正文 + 签名）
// 注意：不含 <html>/<head>/<body>，由外层拼装
// ============================================================

export function buildEmrDocPrintHtml(opts: BuildEmrDocOptions): string {
  const {
    emblemUrl,
    hospitalName,
    hospitalEn,
    title,
    titleEn = '',
    patientName,
    gender,
    age,
    department,
    ward,
    bedNo,
    patientNo,
    patientNoLabel,
    admissionDate,
    admissionDateLabel = '入院日期',
    bodyHtml,
    extraPatientRowRight,
    signingDoctor,
    signatureImgSrc,
    signDate,
    signLabel = '医师签名',
  } = opts;

  const headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn,
    title,
    titleEn,
    showDivider: false,
    cnFontSize: 22,
    enFontSize: 11,
    titleFontSize: 22,
    cnLetterSpacing: '2px',
    enLetterSpacing: '0.5px',
    titleLetterSpacing: '0.15em',
    hospitalBlockWidth: 380,
  });

  const secondRowRight = extraPatientRowRight
    ? extraPatientRowRight
    : `<span>${admissionDateLabel}：${admissionDate}</span>`;

  const signatureHtml = signingDoctor !== undefined
    ? buildSignatureBlockHtml({
        signingDoctor,
        signatureImgSrc,
        signDate,
        signLabel,
      })
    : '';

  return `
    <div class="print-letterhead">
      ${headerHtml}
      <div class="emr-patient-bar">
        <div class="emr-patient-row">
          <span>姓名：${patientName}</span>
          <span>性别：${gender}</span>
          <span>年龄：${age}</span>
          <span>科别：${department}</span>
          <span>病区：${ward}</span>
          <span>床号：${bedNo}</span>
        </div>
        <div class="emr-patient-row">
          <span>${patientNoLabel}：${patientNo}</span>
          ${secondRowRight}
        </div>
      </div>
    </div>
    <div class="print-body">${bodyHtml}</div>
    ${signatureHtml}
  `;
}

// ============================================================
// 各文书类型的 body 生成
// ============================================================

/** 多条目病程类（notes/records 数组，每条有日期/医师/内容/签名） */
function buildArrayBodyHtml(
  items: Array<{
    date: string;
    doctor: string;
    content: string;
    signatureTime?: string;
    type?: string;
  }>,
): string {
  if (items.length === 0) {
    return '<p class="print-empty">暂无内容</p>';
  }
  return items
    .map((item, idx) => {
      const sigUrl = item.doctor ? getSignatureByName(item.doctor, 'doctor') : '';
      const sigDate = formatDateTime(item.signatureTime || item.date);
      const itemDate = formatDateTime(item.date);
      const typeTag = item.type ? `<span>${item.type}</span>` : '';
      return `
        <div class="print-note-item">
          <div class="print-note-meta">
            <span>第 ${idx + 1} 次</span>
            ${typeTag}
            <span>${itemDate}</span>
          </div>
          <div class="print-pre">${renderEmrSectionsHtml(item.content)}</div>
          ${buildSignatureBlockHtml({
            signingDoctor: item.doctor,
            signatureImgSrc: sigUrl || undefined,
            signDate: sigDate,
          })}
        </div>
      `;
    })
    .join('');
}

/** 单条正文类（一个 content 字符串 + 签名医生 + 时间） */
function buildSingleBodyHtml(content: string): string {
  if (!content) return '<p class="print-empty">暂无内容</p>';
  return `<div class="print-pre">${renderEmrSectionsHtml(content)}</div>`;
}

/** 知情同意书类（content 可能是富文本 HTML） */
function buildConsentBodyHtml(content: string): string {
  if (!content) return '<p class="print-empty">暂无内容</p>';
  // 含 HTML 标签时直接渲染，纯文本走 section 渲染
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return `<div class="print-pre consent-body">${content}</div>`;
  }
  return `<div class="print-pre">${renderEmrSectionsHtml(content)}</div>`;
}

/** 根据文书类型 + 解析后的数据，生成 body HTML 及签名信息 */
function buildDocContent(doc: EmrDocumentItem, data: ParsedDocData): {
  bodyHtml: string;
  /** 文档级签名（数组类为空，因为每条自己有签名） */
  signingDoctor?: string;
  signatureImgSrc?: string;
  signDate?: string;
} {
  // 数组类型：notes / records
  if (data.notes && data.notes.length > 0) {
    const sorted = [...data.notes].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    return {
      bodyHtml: buildArrayBodyHtml(sorted),
    };
  }

  if (data.records && data.records.length > 0) {
    const sorted = [...data.records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    return {
      bodyHtml: buildArrayBodyHtml(sorted),
    };
  }

  // 单条正文类 / 知情同意书类
  const content = data.content || '';
  const doctor = data.signingDoctor || '';
  const sigUrl = doctor ? getSignatureByName(doctor, 'doctor') : '';
  const signDate = formatDateTime(data.signatureTime || data.updatedAt);

  if (doc.type === '知情同意书') {
    return {
      bodyHtml: buildConsentBodyHtml(content),
      signingDoctor: doctor,
      signatureImgSrc: sigUrl,
      signDate,
    };
  }

  return {
    bodyHtml: buildSingleBodyHtml(content),
    signingDoctor: doctor,
    signatureImgSrc: sigUrl,
    signDate,
  };
}

/** 取文书标题对应的英文名 */
function getTitleEn(docName: string): string {
  return SECTION_EN_MAP[docName] || '';
}

// ============================================================
// 病案首页 HTML（封面页，独立样式，不依赖 Tailwind）
// ============================================================

export function buildCoverPageHtml(opts: {
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
}): string {
  const { patient, inpatient, hospitalName, hospitalEn, emblemUrl } = opts;

  let name = '';
  let gender = '';
  let ageStr = '';
  let idCard = '';
  let inpatientNo = '';
  let department = '';
  let ward = '';
  let bedNo = '';
  let admissionDate = '';
  let dischargeDate = '';
  let diagnosis = '';
  let hospitalDays = '';

  if (inpatient) {
    const deptName = inpatient.currentDeptName || inpatient.admittingDeptName || '';
    name = inpatient.patientName || '';
    gender = inpatient.gender || '';
    ageStr = inpatient.age ? `${inpatient.age}岁` : '';
    idCard = inpatient.idCard || '';
    inpatientNo = inpatient.inpatientNo || '';
    department = deptName;
    ward = inpatient.ward || deriveWardFromDept(deptName);
    bedNo = inpatient.bedNo || '';
    admissionDate = inpatient.admissionDate
      ? inpatient.admissionDate.slice(0, 10)
      : '';
    dischargeDate = inpatient.dischargeDate
      ? inpatient.dischargeDate.slice(0, 10)
      : '';
    diagnosis = inpatient.diagnosis || '';
    hospitalDays = calcHospitalDays(admissionDate, dischargeDate);
  } else {
    ward = patient.ward || deriveWardFromDept(patient.department || '');
    inpatientNo = patient.inpatientNo || patient.patientNo || '';
    hospitalDays = calcHospitalDays(patient.admissionDate);
    name = patient.name || '';
    gender = patient.gender || '';
    ageStr = patient.age ? `${patient.age}岁` : '';
    idCard = patient.idCard || '';
    department = patient.department || '';
    bedNo = patient.bedNo || '';
    admissionDate = patient.admissionDate
      ? formatDate(patient.admissionDate)
      : '';
    diagnosis = patient.diagnosis || '';
  }

  const fieldCell = (value: string, colSpan = 1): string => {
    const cs = colSpan > 1 ? ` colspan="${colSpan}"` : '';
    if (value) {
      return `<td class="cover-cell cover-cell-val"${cs}>${value}</td>`;
    }
    return `<td class="cover-cell"${cs}><span class="cover-underline">&nbsp;</span></td>`;
  };

  const labelCell = (label: string): string =>
    `<td class="cover-cell cover-cell-label">${label}</td>`;

  return `
    <div class="cover-page-inner">
      <div class="cover-header">
        <div class="cover-header-row">
          <img src="${emblemUrl}" alt="院徽" class="cover-emblem" />
          <div class="cover-hospital-block">
            <div class="cover-hospital-cn">${hospitalName}</div>
            <div class="cover-hospital-en">${hospitalEn}</div>
          </div>
        </div>
        <div class="cover-title">病 案 首 页</div>
        <div class="cover-divider"></div>
      </div>

      <table class="cover-table">
        <colgroup>
          <col style="width:14%" />
          <col style="width:14%" />
          <col style="width:10%" />
          <col style="width:12%" />
          <col style="width:10%" />
          <col style="width:12%" />
          <col style="width:10%" />
          <col style="width:18%" />
        </colgroup>
        <tbody>
          <tr>
            ${labelCell('姓　名')}
            ${fieldCell(name)}
            ${labelCell('性　别')}
            ${fieldCell(gender)}
            ${labelCell('年　龄')}
            ${fieldCell(ageStr)}
            ${labelCell('婚　否')}
            ${fieldCell('')}
          </tr>
          <tr>
            ${labelCell('出生日期')}
            ${fieldCell('')}
            ${labelCell('身份证号')}
            ${fieldCell(idCard, 3)}
            ${labelCell('民　族')}
            ${fieldCell('')}
          </tr>
          <tr>
            ${labelCell('住院号')}
            ${fieldCell(inpatientNo)}
            ${labelCell('医保类型')}
            ${fieldCell('')}
            ${labelCell('职　业')}
            ${fieldCell('')}
            ${labelCell('籍　贯')}
            ${fieldCell('')}
          </tr>
          <tr>
            ${labelCell('入院日期')}
            ${fieldCell(admissionDate)}
            ${labelCell('出院日期')}
            ${fieldCell(dischargeDate)}
            ${labelCell('住院天数')}
            ${fieldCell(hospitalDays)}
            ${labelCell('确诊天数')}
            ${fieldCell('')}
          </tr>
          <tr>
            ${labelCell('入院科别')}
            ${fieldCell(department)}
            ${labelCell('出院科别')}
            ${fieldCell(department)}
            ${labelCell('病　区')}
            ${fieldCell(ward)}
            ${labelCell('床　号')}
            ${fieldCell(bedNo)}
          </tr>
        </tbody>
      </table>

      <table class="cover-table">
        <colgroup>
          <col style="width:12%" />
          <col style="width:48%" />
          <col style="width:14%" />
          <col style="width:12%" />
          <col style="width:14%" />
        </colgroup>
        <thead>
          <tr>
            <th class="cover-cell cover-cell-label">入院诊断</th>
            <th class="cover-cell cover-cell-label">诊　断　名　称</th>
            <th class="cover-cell cover-cell-label">出院诊断</th>
            <th class="cover-cell cover-cell-label">主诊断</th>
            <th class="cover-cell cover-cell-label">诊断编码</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="cover-cell cover-cell-center">1</td>
            <td class="cover-cell" style="text-align:left;">${diagnosis || '&nbsp;'}</td>
            <td class="cover-cell cover-cell-center">1</td>
            <td class="cover-cell cover-cell-center">√</td>
            <td class="cover-cell">&nbsp;</td>
          </tr>
          ${[2, 3, 4, 5]
            .map(
              (n) => `
            <tr>
              <td class="cover-cell cover-cell-center cover-cell-sm">${n}</td>
              <td class="cover-cell cover-cell-sm">&nbsp;</td>
              <td class="cover-cell cover-cell-center cover-cell-sm">${n}</td>
              <td class="cover-cell cover-cell-sm">&nbsp;</td>
              <td class="cover-cell cover-cell-sm">&nbsp;</td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>

      <table class="cover-table">
        <thead>
          <tr>
            <th class="cover-cell cover-cell-label" style="width:16%;">手术操作</th>
            <th class="cover-cell cover-cell-label">手术操作名称</th>
            <th class="cover-cell cover-cell-label" style="width:28%;">麻醉方式</th>
            <th class="cover-cell cover-cell-label" style="width:20%;">切口愈合</th>
          </tr>
        </thead>
        <tbody>
          ${[1, 2, 3]
            .map(
              (n) => `
            <tr>
              <td class="cover-cell cover-cell-center">${n}</td>
              <td class="cover-cell">&nbsp;</td>
              <td class="cover-cell">&nbsp;</td>
              <td class="cover-cell">&nbsp;</td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>

      <table class="cover-table">
        <tbody>
          <tr>
            ${labelCell('病理诊断')}
            <td class="cover-cell" colspan="3">&nbsp;</td>
          </tr>
          <tr>
            ${labelCell('过敏史')}
            <td class="cover-cell" colspan="3">无</td>
          </tr>
          <tr>
            ${labelCell('输血反应')}
            <td class="cover-cell" colspan="3">无</td>
          </tr>
        </tbody>
      </table>

      <div class="cover-sign-area">
        <div class="cover-sign-left">
          <div class="cover-sign-line">主治医师：<span class="cover-underline-sm">&nbsp;</span></div>
          <div class="cover-sign-line">住院医师：<span class="cover-underline-sm">&nbsp;</span></div>
          <div class="cover-sign-line">进修医师：<span class="cover-underline-sm">&nbsp;</span></div>
          <div class="cover-sign-line">实习医师：<span class="cover-underline-sm">&nbsp;</span></div>
        </div>
        <div class="cover-sign-right">
          <div class="cover-sign-line">编码员：<span class="cover-underline-sm">&nbsp;</span></div>
          <div class="cover-sign-line">质控医师：<span class="cover-underline-sm">&nbsp;</span></div>
          <div class="cover-sign-line">
            出院日期：
            ${dischargeDate ? dischargeDate : '<span class="cover-underline-xs">&nbsp;</span>年<span class="cover-underline-xs">&nbsp;</span>月<span class="cover-underline-xs">&nbsp;</span>日'}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// 合并多份文书为一册完整 HTML 文档
// ============================================================

export interface BuildMultiDocOptions {
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  documents: EmrDocumentItem[];
  backBlank: boolean;
  includeCover?: boolean;
}

export function buildMultiDocPrintHtml(opts: BuildMultiDocOptions): string {
  const {
    patient,
    inpatient,
    hospitalName,
    hospitalEn,
    emblemUrl,
    documents,
    backBlank,
    includeCover = true,
  } = opts;

  const ward = patient.ward || deriveWardFromDept(patient.department || '');
  const bedNo = patient.bedNo || '';
  const patientNo = patient.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);
  const admissionDate = formatDateTime(patient.admissionDate);
  const ageStr = patient.age ? `${patient.age}岁` : '';

  // 病案首页
  const coverHtml = includeCover
    ? `<div class="cover-page">${buildCoverPageHtml({
        patient,
        inpatient,
        hospitalName,
        hospitalEn,
        emblemUrl,
      })}</div>`
    : '';

  // 各文书
  const docPagesHtml: string[] = documents.map((doc, idx) => {
    const data = readDocData(doc);
    const { bodyHtml, signingDoctor, signatureImgSrc, signDate } = buildDocContent(
      doc,
      data,
    );

    const docInner = buildEmrDocPrintHtml({
      emblemUrl,
      hospitalName,
      hospitalEn,
      title: doc.name,
      titleEn: getTitleEn(doc.name),
      patientName: patient.name || '',
      gender: patient.gender || '',
      age: ageStr,
      department: patient.department || '',
      ward,
      bedNo,
      patientNo,
      patientNoLabel,
      admissionDate,
      bodyHtml,
      signingDoctor,
      signatureImgSrc,
      signDate,
    });

    // 第一份文书：前面不加分页；之后的每份：backBlank 时用 right（奇数页前自动补空白），否则 always
    let pageBreakClass = '';
    if (idx > 0 || includeCover) {
      pageBreakClass = backBlank ? 'page-break-before-right' : 'page-break-before-always';
    }

    return `<div class="doc-wrapper ${pageBreakClass}">${docInner}</div>`;
  });

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病历</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body {
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
  }
  ${PRINT_HEADER_CSS}
  ${EMR_SECTION_TITLE_CSS}

  /* 页眉底边 + 患者信息栏三段间距（与首程 buildPrintHtml 完全一致） */
  .print-letterhead {
    position: relative;
    padding-bottom: 0 !important;
    margin-bottom: 0 !important;
    border-bottom: 1.5px solid #334155;
  }
  .print-header { margin-bottom: 0 !important; }
  .print-header-divider { margin-bottom: 0 !important; }

  /* 正文样式 */
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre {
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    margin: 6px 0;
  }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }

  /* 多条目病程条目 */
  .print-note-item {
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px dashed #cbd5e1;
    page-break-inside: auto;
  }
  .print-note-item:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
  .print-note-meta {
    display: flex;
    gap: 20px;
    font-size: 13px;
    color: #475569;
    margin-bottom: 6px;
    padding-bottom: 3px;
    border-bottom: 1px solid #e2e8f0;
  }

  /* 签名块（与首程完全一致：标签 72px 右对齐 + 下划线 + 签名图） */
  .print-note-sign-block { display: flex; justify-content: flex-end; margin-top: 14px; }
  .print-note-sign-inner {
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    min-width: 220px;
  }
  .print-note-sign-row {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #1e293b;
    min-height: 28px;
  }
  .print-note-sign-label {
    flex-shrink: 0;
    text-align: right;
    white-space: nowrap;
    padding-bottom: 2px;
  }
  .print-note-sign-name {
    white-space: nowrap;
    flex-shrink: 0;
    padding-left: 4px;
    padding-bottom: 2px;
  }
  .print-note-sign-img {
    flex: 1;
    min-width: 90px;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    height: 28px;
    border-bottom: 1px solid #1e293b;
    padding-right: 4px;
  }
  .print-note-sign-img img {
    max-width: 90px;
    max-height: 28px;
    width: auto;
    height: auto;
    object-fit: contain;
    background: transparent;
  }
  .print-note-sign-date-row {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #1e293b;
    margin-top: 6px;
  }
  .print-note-date-label {
    flex-shrink: 0;
    text-align: right;
    white-space: nowrap;
    padding-bottom: 2px;
  }
  .print-note-date-val {
    flex: 1;
    min-width: 90px;
    border-bottom: 1px solid #1e293b;
    padding-left: 4px;
    padding-bottom: 2px;
  }

  /* 分页控制 */
  .page-break-before-always { page-break-before: always; break-before: page; }
  .page-break-before-right { page-break-before: right; break-before: right; }
  .cover-page { page-break-after: always; break-after: page; }
  .doc-wrapper { page-break-inside: auto; }

  /* ===== 病案首页样式 ===== */
  .cover-page-inner {
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    color: #1a202c;
    line-height: 1.6;
    padding: 4mm 0;
  }
  .cover-header { text-align: center; margin-bottom: 14px; }
  .cover-header-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .cover-emblem {
    width: 67px;
    height: 67px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }
  .cover-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
  }
  .cover-hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 26px;
    font-weight: bold;
    letter-spacing: 2px;
    color: #1a365d;
    line-height: 1.25;
    white-space: nowrap;
  }
  .cover-hospital-en {
    font-family: "'Times New Roman', Times, serif";
    font-size: 12px;
    font-style: italic;
    letter-spacing: 1px;
    color: #4a5568;
    margin-top: 2px;
    line-height: 1.25;
    white-space: nowrap;
  }
  .cover-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 22px;
    font-weight: bold;
    letter-spacing: 0.3em;
    margin-top: 8px;
  }
  .cover-divider {
    border-bottom: 2px solid #000;
    margin-top: 8px;
  }
  .cover-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 10px;
    table-layout: fixed;
    font-size: 13px;
  }
  .cover-cell {
    border: 1px solid #000;
    padding: 4px 8px;
    vertical-align: middle;
    height: 28px;
    line-height: 1.4;
  }
  .cover-cell-label {
    background: #f1f5f9;
    text-align: center;
    font-weight: normal;
  }
  .cover-cell-val {
    text-align: center;
    font-weight: 500;
  }
  .cover-cell-center { text-align: center; }
  .cover-cell-sm { height: 26px; }
  .cover-underline {
    display: block;
    width: 100%;
    border-bottom: 1px solid #000;
    text-align: center;
    line-height: 1;
  }
  .cover-underline-sm {
    display: inline-block;
    min-width: 96px;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: middle;
    line-height: 1.2;
  }
  .cover-underline-xs {
    display: inline-block;
    min-width: 32px;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: middle;
    line-height: 1.2;
  }
  .cover-sign-area {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 20px;
    font-size: 13px;
    line-height: 2;
  }
  .cover-sign-left, .cover-sign-right { display: flex; flex-direction: column; gap: 2px; }
  .cover-sign-right { align-items: flex-end; }
  .cover-sign-line { white-space: nowrap; }

  /* 打印颜色保真 */
  body, body * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${coverHtml}
  ${docPagesHtml.join('')}
</body></html>
  `.trim();
}
