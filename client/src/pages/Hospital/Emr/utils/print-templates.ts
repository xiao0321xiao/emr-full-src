import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import type { BuildPrintHeaderOptions } from '@client/src/utils/print-header';
import {
  renderEmrSectionsHtml,
  EMR_SECTION_TITLE_CSS,
  BILINGUAL_TITLE_FIT_JS,
  SECTION_EN_MAP,
} from './section-titles';
import { buildSignatureBlockHtml, SIGNATURE_BLOCK_CSS, formatSignatureDateTime } from '@client/src/components/signature-block/SignatureBlock';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import type { Patient } from '@client/src/data/patients';
import type { EmrDocumentItem } from '../EmrPrintPage';
import type { HisInpatient, HisVitalSign, HisNursingRecord } from '@shared/api.interface';

// ============================================================
// 15 类住院文书默认正文骨架（内容为空时展示段落标题 + 空白占位）
// 格式：每行一个【小节标题】，标题后跟随空行作为内容占位
// ============================================================

const DOC_SKELETONS: Record<string, string> = {
  // 1. 入院记录
  '入院记录': [
    '【主诉】',
    '',
    '【现病史】',
    '',
    '【既往史】',
    '',
    '【个人史】',
    '',
    '【家族史】',
    '',
    '【体格检查】',
    '',
    '【专科检查】',
    '',
    '【辅助检查】',
    '',
    '【初步诊断】',
    '',
    '【诊断依据】',
    '',
    '【鉴别诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),

  // 2/3. 再次/多次入院记录（同一模板）
  '再次入院记录': [
    '【主诉】',
    '',
    '【现病史】',
    '',
    '【既往住院史】',
    '',
    '【既往史】',
    '',
    '【体格检查】',
    '',
    '【辅助检查】',
    '',
    '【初步诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),
  '多次入院记录': [
    '【主诉】',
    '',
    '【现病史】',
    '',
    '【既往住院史】',
    '',
    '【既往史】',
    '',
    '【体格检查】',
    '',
    '【辅助检查】',
    '',
    '【初步诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),
  '再次/多次入院记录': [
    '【主诉】',
    '',
    '【现病史】',
    '',
    '【既往住院史】',
    '',
    '【既往史】',
    '',
    '【体格检查】',
    '',
    '【辅助检查】',
    '',
    '【初步诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),

  // 4. 住院病历（完整住院志）
  '住院病历': [
    '【一般项目】',
    '',
    '【主诉】',
    '',
    '【现病史】',
    '',
    '【既往史】',
    '',
    '【个人史】',
    '',
    '【婚育史】',
    '',
    '【月经史】',
    '',
    '【家族史】',
    '',
    '【体格检查】',
    '',
    '【专科检查】',
    '',
    '【辅助检查】',
    '',
    '【初步诊断】',
    '',
    '【诊断依据】',
    '',
    '【鉴别诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),

  // 5. 首次病程记录
  '首次病程记录': [
    '【病例特点】',
    '',
    '【初步诊断】',
    '',
    '【诊断依据】',
    '',
    '【鉴别诊断】',
    '',
    '【诊疗计划】',
    '',
  ].join('\n'),

  // 6. 日常病程记录
  '日常病程记录': [
    '【病情变化】',
    '',
    '【诊疗措施】',
    '',
    '【医师意见】',
    '',
  ].join('\n'),

  // 7. 上级医师查房记录
  '上级医师查房记录': [
    '【查房医师】',
    '',
    '【病情评估】',
    '',
    '【诊断分析】',
    '',
    '【查房意见】',
    '',
    '【治疗调整】',
    '',
  ].join('\n'),

  // 8. 术前小结
  '术前小结': [
    '【术前诊断】',
    '',
    '【手术指征】',
    '',
    '【拟施手术】',
    '',
    '【拟施麻醉】',
    '',
    '【术前准备】',
    '',
    '【手术风险评估】',
    '',
  ].join('\n'),

  // 9. 术后首次病程记录
  '术后首次病程记录': [
    '【术中诊断】',
    '',
    '【手术方式】',
    '',
    '【手术简要经过】',
    '',
    '【术中情况】',
    '',
    '【术后处理】',
    '',
    '【术后观察事项】',
    '',
  ].join('\n'),

  // 10. 疑难病例讨论
  '疑难病例讨论': [
    '【讨论目的】',
    '',
    '【病例摘要】',
    '',
    '【讨论意见】',
    '',
    '【讨论结论】',
    '',
  ].join('\n'),
  '疑难病例讨论记录': [
    '【讨论目的】',
    '',
    '【病例摘要】',
    '',
    '【讨论意见】',
    '',
    '【讨论结论】',
    '',
  ].join('\n'),

  // 11. 交接班记录
  '交接班记录': [
    '【入院诊断】',
    '',
    '【诊疗经过】',
    '',
    '【目前情况】',
    '',
    '【交接内容】',
    '',
    '【注意事项】',
    '',
  ].join('\n'),

  // 12. 转科记录
  '转科记录': [
    '【入院诊断】',
    '',
    '【诊疗经过】',
    '',
    '【转科原因】',
    '',
    '【目前情况】',
    '',
    '【转科医嘱】',
    '',
  ].join('\n'),
  '转科记录（转出/转入）': [
    '【入院诊断】',
    '',
    '【诊疗经过】',
    '',
    '【转科原因】',
    '',
    '【目前情况】',
    '',
    '【转科医嘱】',
    '',
  ].join('\n'),

  // 13. 手术记录
  '手术记录': [
    '【术前诊断】',
    '',
    '【术后诊断】',
    '',
    '【手术名称】',
    '',
    '【麻醉方式】',
    '',
    '【手术人员】',
    '',
    '【手术时间】',
    '',
    '【手术经过】',
    '',
    '【术中处理】',
    '',
    '【术中出血及输血】',
    '',
    '【标本情况】',
    '',
  ].join('\n'),
  '手术记录（术者书写）': [
    '【术前诊断】',
    '',
    '【术后诊断】',
    '',
    '【手术名称】',
    '',
    '【麻醉方式】',
    '',
    '【手术人员】',
    '',
    '【手术时间】',
    '',
    '【手术经过】',
    '',
    '【术中处理】',
    '',
    '【术中出血及输血】',
    '',
    '【标本情况】',
    '',
  ].join('\n'),

  // 14. 麻醉记录
  '麻醉记录': [
    '【术前诊断】',
    '',
    '【术后诊断】',
    '',
    '【手术名称】',
    '',
    '【麻醉方式】',
    '',
    '【麻醉人员】',
    '',
    '【麻醉时间】',
    '',
    '【诱导期】',
    '',
    '【麻醉维持】',
    '',
    '【术中监测】',
    '',
    '【液体管理】',
    '',
    '【术中特殊情况】',
    '',
    '【术毕情况】',
    '',
  ].join('\n'),

  // 15a. 出院小结
  '出院小结': [
    '【入院诊断】',
    '',
    '【出院诊断】',
    '',
    '【入院情况】',
    '',
    '【诊疗经过】',
    '',
    '【出院情况】',
    '',
    '【出院医嘱】',
    '',
  ].join('\n'),
  '出院记录': [
    '【入院诊断】',
    '',
    '【出院诊断】',
    '',
    '【入院情况】',
    '',
    '【诊疗经过】',
    '',
    '【出院情况】',
    '',
    '【出院医嘱】',
    '',
  ].join('\n'),

  // 15b. 死亡记录
  '死亡记录': [
    '【入院诊断】',
    '',
    '【死亡诊断】',
    '',
    '【入院情况】',
    '',
    '【诊疗经过】',
    '',
    '【病情变化】',
    '',
    '【抢救经过】',
    '',
    '【死亡时间】',
    '',
    '【死亡原因】',
    '',
  ].join('\n'),
};

/** 获取文书的默认骨架内容（正文为空时兜底） */
export function getDocSkeleton(docName: string): string {
  if (!docName) return '';
  // 精确匹配
  if (DOC_SKELETONS[docName]) return DOC_SKELETONS[docName];
  // 去括号后缀后匹配（如「出院记录（病案号）」→「出院记录」）
  const baseName = docName.replace(/（.*?）/g, '').trim();
  if (DOC_SKELETONS[baseName]) return DOC_SKELETONS[baseName];
  // 模糊包含匹配
  for (const key of Object.keys(DOC_SKELETONS)) {
    if (docName.includes(key)) return DOC_SKELETONS[key];
  }
  return '';
}

// ============================================================
// 医嘱打印类型
// ============================================================

export interface OrderPrintItem {
  id: string;
  orderType: 'long_term' | 'temporary';
  content: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  startTime: string;
  stopTime?: string;
  status: string;
  doctorName?: string;
  nurseName?: string;
  executedAt?: string;
  remark?: string;
  isDiscontinued?: boolean;
}

export type PrintHeaderOptions = Pick<
  BuildPrintHeaderOptions,
  'emblemUrl' | 'hospitalName' | 'hospitalEn'
> & {
  patientName: string;
  gender?: string;
  age?: string;
  department: string;
  ward: string;
  bedNo: string;
  patientNo: string;
  patientNoLabel: string;
};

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
  doctorName?: string;
  signatureImg?: string;
  signDate?: string;
  signLabel?: string;
  /** 样式微调 */
  fontSize?: number;
  lineHeight?: number;
}

export interface ParsedDocData {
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
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 剥除值周围的 {{}} 双层花括号占位符 */
function stripBracePlaceholders(val: string): string {
  if (typeof val !== 'string') return val;
  return val.replace(/^\{\{/, '').replace(/\}\}$/, '');
}

function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

/** 剥去标题的序号前缀和括号包裹：一、/ 1. / （一）/ 【】等 */
export function stripTitlePrefix(name: string): string {
  let s = name.trim();
  // 去掉首尾【】
  s = s.replace(/^【/, '').replace(/】$/, '').trim();
  // 去掉中文数字序号：一、二、十、十一 等 + 顿号
  s = s.replace(/^[一二三四五六七八九十百零两]+、/, '').trim();
  // 去掉括号序号：（一）/ (一) / （1）/ (1)
  s = s.replace(/^[（(][一二三四五六七八九十百\d]+[）)]\s*/, '').trim();
  // 去掉阿拉伯数字序号：1. / 1、 / 1．
  s = s.replace(/^\d+[.、．]\s*/, '').trim();
  return s;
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
export function readDocData(doc: EmrDocumentItem): ParsedDocData {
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
    doctorName,
    signatureImg,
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
    titleLetterSpacing: '0.15em',
  });

  const rightField = extraPatientRowRight
    ? extraPatientRowRight
    : `<div class="emr-patient-field"><span class="emr-patient-label">${admissionDateLabel}：</span><span class="emr-patient-value">${admissionDate || '—'}</span></div>`;

  const signatureHtml = doctorName !== undefined
    ? buildSignatureBlockHtml({
        doctorName: doctorName || '',
        signatureImg: signatureImg || '',
        date: formatSignatureDateTime(signDate),
        signLabel,
      })
    : '';

  return `
    <div class="print-letterhead">
      ${headerHtml}
      <div class="emr-patient-bar">
        <div class="emr-patient-field"><span class="emr-patient-label">姓名：</span><span class="emr-patient-value">${patientName || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">性别：</span><span class="emr-patient-value">${gender || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">年龄：</span><span class="emr-patient-value">${age || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">科别：</span><span class="emr-patient-value">${department || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">病区：</span><span class="emr-patient-value">${ward || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">床号：</span><span class="emr-patient-value">${bedNo || '—'}</span></div>
        <div class="emr-patient-field"><span class="emr-patient-label">${patientNoLabel}：</span><span class="emr-patient-value">${patientNo || '—'}</span></div>
        ${rightField}
      </div>
      <div style="border-bottom:1px solid #000;margin-bottom:8px;"></div>
    </div>
    <div class="print-body">${bodyHtml}</div>
    <div style="page-break-before: avoid; margin-top: 20px;">
      ${signatureHtml}
    </div>
  `;
}

// ============================================================
// 各文书类型的 body 生成
// ============================================================

/** 多条目病程类（notes/records 数组，每条有日期/医师/内容/签名） */
export function buildArrayBodyHtml(
  items: Array<{
    date: string;
    doctor: string;
    content: string;
    signatureTime?: string;
    type?: string;
  }>,
  docName?: string,
): string {
  if (items.length === 0) {
    const skel = docName ? getDocSkeleton(docName) : '';
    if (skel) {
      const html = docName
        ? renderEmrSectionsHtmlSkipFirstTitle(skel, docName)
        : renderEmrSectionsHtml(skel);
      return `<div class="print-pre">${html}</div>`;
    }
    return '<p class="print-empty">暂无内容</p>';
  }

  // 识别文书类型，采用不同的旧版打印格式
  // 首次病程记录：单条记录，无序号，无类型标签，正文段落直接展开
  // 日常病程记录：多条记录，meta 仅显示日期时间，无序号，无类型标签
  const isFirstCourse = /首次病程/.test(docName || '');
  const isDailyCourse = /日常病程|病程记录/.test(docName || '');
  const hideNumbering = isFirstCourse || isDailyCourse;
  const hideTypeTag = isFirstCourse || isDailyCourse;
  const hideDashedDivider = isFirstCourse; // 首次病程记录只有一条，不需要分隔线

  return items
    .map((item, idx) => {
      const sigUrl = item.doctor ? getSignatureByName(item.doctor, 'doctor') : '';
      const sigDate = formatDateTime(item.signatureTime || item.date);
      const itemDate = formatDateTime(item.date);
      const typeTag =
        hideTypeTag || !item.type ? '' : `<span>${item.type}</span>`;
      const numberTag = hideNumbering ? '' : `<span>第 ${idx + 1} 次</span>`;
      const contentClean = stripBracePlaceholders(item.content || '');
      // 第一条内容如果首行标题与文书主标题同名，跳过该标题（避免与页眉重复）
      const contentHtml = (idx === 0 && docName)
        ? renderEmrSectionsHtmlSkipFirstTitle(contentClean, docName)
        : renderEmrSectionsHtml(contentClean);
      // content 内已包含签名相关文字时，不再在底部追加签名块（避免重复）
      const hasSignatureInContent = /医师签名|医生签名|签名：/.test(contentClean);
      const signatureBlock = hasSignatureInContent
        ? ''
        : buildSignatureBlockHtml({
            doctorName: item.doctor || '',
            signatureImg: sigUrl || '',
            date: formatSignatureDateTime(sigDate),
          });

      const itemClasses = ['print-note-item'];
      if (hideDashedDivider) itemClasses.push('note-no-divider');
      if (isDailyCourse) itemClasses.push('note-daily-course');
      if (isFirstCourse) itemClasses.push('note-first-course');

      const hasMeta = !hideNumbering || !hideTypeTag || !!item.type;
      const metaHtml = hasMeta
        ? `
          <div class="print-note-meta">
            ${numberTag}
            ${typeTag}
            <span>${itemDate}</span>
          </div>`
        : `
          <div class="print-note-date">${itemDate}</div>`;

      return `
        <div class="${itemClasses.join(' ')}">
          ${isFirstCourse ? '' : metaHtml}
          <div class="print-pre">${contentHtml}</div>
          ${signatureBlock}
        </div>
      `;
    })
    .join('');
}

/** renderEmrSectionsHtml 的去重版本：若首行提取出的标题与 docName 相同（剥序号和括号后），跳过该标题渲染 */
function renderEmrSectionsHtmlSkipFirstTitle(text: string, docName: string): string {
  if (!text) return '';
  const docKey = stripTitlePrefix(docName);

  const lines = text.split('\n');
  if (lines.length === 0) return renderEmrSectionsHtml(text);

  // 检查第一行是否是与 docName 同名的标题
  const firstTitle = extractSectionTitleFromLine(lines[0]);
  if (firstTitle && stripTitlePrefix(firstTitle) === docKey) {
    // 跳过第一行标题，从第二行开始渲染
    const restLines = lines.slice(1);
    return renderEmrSectionsHtml(restLines.join('\n'));
  }

  return renderEmrSectionsHtml(text);
}

/** 从单行提取标题名（与 section-titles 中 extractSectionTitle 逻辑一致的简化版） */
function extractSectionTitleFromLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const bracketMatch = trimmed.match(/^【(.+?)】\s*$/);
  if (bracketMatch) {
    return bracketMatch[1].trim();
  }

  const numMatch = trimmed.match(/^(?:[一二三四五六七八九十百]+、|\d+\.\s+|\d+、)(.+)$/);
  if (numMatch) {
    return numMatch[1].trim();
  }

  return null;
}

/** 单条正文类（一个 content 字符串 + 签名医生 + 时间） */
function buildSingleBodyHtml(content: string, docName?: string): string {
  let source = content;
  // 内容为空时取默认骨架（表头 + 信息栏 + 签名由 buildEmrDocPrintHtml 统一提供，这里只补正文段落标题）
  if (!source && docName) {
    source = getDocSkeleton(docName);
  }
  if (!source) return '<p class="print-empty">暂无内容</p>';
  const clean = stripBracePlaceholders(source);
  const html = docName
    ? renderEmrSectionsHtmlSkipFirstTitle(clean, docName)
    : renderEmrSectionsHtml(clean);
  return `<div class="print-pre">${html}</div>`;
}

/** 知情同意书类（content 可能是富文本 HTML） */
function buildConsentBodyHtml(content: string, docName?: string): string {
  if (!content) {
    const skel = docName ? getDocSkeleton(docName) : '';
    if (skel) {
      const html = docName
        ? renderEmrSectionsHtmlSkipFirstTitle(skel, docName)
        : renderEmrSectionsHtml(skel);
      return `<div class="print-pre">${html}</div>`;
    }
    return '<p class="print-empty">暂无内容</p>';
  }
  const clean = stripBracePlaceholders(content);
  // 含 HTML 标签时直接渲染，纯文本走 section 渲染
  if (/<[a-z][\s\S]*>/i.test(clean)) {
    return `<div class="print-pre consent-body">${clean}</div>`;
  }
  const html = docName
    ? renderEmrSectionsHtmlSkipFirstTitle(clean, docName)
    : renderEmrSectionsHtml(clean);
  return `<div class="print-pre">${html}</div>`;
}

/** 根据文书类型 + 解析后的数据，生成 body HTML 及签名信息 */
export function buildDocContent(doc: EmrDocumentItem, data: ParsedDocData): {
  bodyHtml: string;
  /** 文档级签名（数组类为空，因为每条自己有签名） */
  doctorName?: string;
  signatureImg?: string;
  signDate?: string;
} {
  const docName = doc.title || doc.name || '';

  // 数组类型：notes / records
  if (data.notes && data.notes.length > 0) {
    const sorted = [...data.notes].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    return {
      bodyHtml: buildArrayBodyHtml(sorted, docName),
    };
  }

  if (data.records && data.records.length > 0) {
    const sorted = [...data.records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    return {
      bodyHtml: buildArrayBodyHtml(sorted, docName),
    };
  }

  // 单条正文类 / 知情同意书类
  const content = data.content || '';
  const doctor = data.signingDoctor || '';
  const sigUrl = doctor ? getSignatureByName(doctor, 'doctor') : '';
  const signDate = formatDateTime(data.signatureTime || data.updatedAt);

  if (doc.type === '知情同意书') {
    return {
      bodyHtml: buildConsentBodyHtml(content, docName),
      doctorName: doctor,
      signatureImg: sigUrl,
      signDate,
    };
  }

  return {
    bodyHtml: buildSingleBodyHtml(content, docName),
    doctorName: doctor,
    signatureImg: sigUrl,
    signDate,
  };
}

/** 取文书标题对应的英文名 */
export function getTitleEn(docName: string): string {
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
    ward = inpatient.ward || '';
    bedNo = inpatient.bedNo || '';
    diagnosis = inpatient.diagnosis || '';
    hospitalDays = calcHospitalDays(inpatient.admissionDate, inpatient.dischargeDate);
    admissionDate = inpatient.admissionDate
      ? formatDate(inpatient.admissionDate)
      : '';
    dischargeDate = inpatient.dischargeDate
      ? formatDate(inpatient.dischargeDate)
      : '';
  } else {
    ward = patient.ward || '';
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
// 医嘱单打印（横版 A4）
// ============================================================

function formatOrderTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日
${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildOrderContentCell(order: OrderPrintItem): string {
  const parts: string[] = [];
  if (order.content) parts.push(`<div class="order-content-name">${order.content}</div>`);
  const detailParts: string[] = [];
  if (order.dosage) detailParts.push(`剂量：${order.dosage}`);
  if (order.route) detailParts.push(`用法：${order.route}`);
  if (order.frequency) detailParts.push(`频次：${order.frequency}`);
  if (detailParts.length > 0) {
    parts.push(`<div class="order-content-detail">${detailParts.join('　')}</div>`);
  }
  return parts.join('');
}

// 横版每页行数：可用高度约 150mm，行高 28px ≈ 7.4mm，约 20 行
const ORDERS_ROWS_PER_PAGE_LANDSCAPE = 20;

interface OrderPageConfig {
  title: string;
  continuedTitle: string;
  timeColumnLabel: string;
  stopTimeColumnLabel: string;
  rowsPerPage: number;
  getTime: (o: OrderPrintItem) => string;
  getStopTime: (o: OrderPrintItem) => string;
  isStopped: (o: OrderPrintItem) => boolean;
  stopLabel: string;
  emptyText: string;
}

/** 构建单页医嘱表格行 HTML */
function buildOrderRowsHtml(
  orders: OrderPrintItem[],
  config: OrderPageConfig,
): string {
  return orders.map((order) => {
    const stopped = config.isStopped(order);
    const stoppedClass = stopped ? ' order-row-stopped' : '';
    const stopTag = stopped
      ? `<span class="order-stop-tag">${config.stopLabel}</span>`
      : '';
    const stopTime = stopped ? config.getStopTime(order) : '';
    const remarkText = order.remark || '';
    return `
      <tr class="order-row${stoppedClass}">
        <td class="order-cell order-time-cell">${formatOrderTime(config.getTime(order))}</td>
        <td class="order-cell order-content-cell">
          ${stopTag}${buildOrderContentCell(order)}
        </td>
        <td class="order-cell order-sign-cell">
          <span class="order-sign-name">${order.doctorName || ''}</span>
          <span class="order-sign-line"></span>
        </td>
        <td class="order-cell order-sign-cell">
          <span class="order-sign-name">${order.nurseName || ''}</span>
          <span class="order-sign-line"></span>
        </td>
        <td class="order-cell order-time-cell">${stopTime ? formatOrderTime(stopTime) : ''}</td>
        <td class="order-cell order-remark-cell">${remarkText}</td>
      </tr>
    `;
  }).join('');
}

/** 构建医嘱单页眉（医院名 + 标题 + 患者信息） */
function buildOrderHeaderHtml(
  opts: PrintHeaderOptions,
  title: string,
  isFirst: boolean,
): string {
  const hospitalName = opts.hospitalName || '';
  const gender = opts.gender || '';
  const age = opts.age || '';
  return `
    <div class="order-page-header">
      <div class="order-hospital-name">${hospitalName}</div>
      <div class="order-doc-title">${title}${isFirst ? '' : '（续）'}</div>
      <div class="order-patient-bar">
        <div class="order-patient-row">
          <span>姓名：${opts.patientName}</span>
          <span>性别：${gender}</span>
          <span>年龄：${age}</span>
          <span>科别：${opts.department}</span>
          <span>病区：${opts.ward}</span>
          <span>床号：${opts.bedNo}</span>
        </div>
        <div class="order-patient-row">
          <span>${opts.patientNoLabel}：${opts.patientNo}</span>
        </div>
      </div>
    </div>
  `;
}

/** 构建分页后的医嘱单 HTML（每页一个 landscape-page div） */
function buildPaginatedOrdersHtml(
  orders: OrderPrintItem[],
  opts: PrintHeaderOptions,
  config: OrderPageConfig,
): string {
  if (orders.length === 0) {
    const emptyRow = `<tr><td class="order-cell" colspan="6" style="text-align:center;color:#94a3b8;padding:40px 0;">${config.emptyText}</td></tr>`;
    return `
      <div class="landscape-page order-page">
        ${buildOrderHeaderHtml(opts, config.title, true)}
        <table class="order-table">
          <colgroup>
            <col style="width: 14%">
            <col style="width: 38%">
            <col style="width: 12%">
            <col style="width: 12%">
            <col style="width: 14%">
            <col style="width: 10%">
          </colgroup>
          <thead>
            <tr>
              <th class="order-cell order-head">${config.timeColumnLabel}</th>
              <th class="order-cell order-head">医嘱内容</th>
              <th class="order-cell order-head">医师签名</th>
              <th class="order-cell order-head">护士签名</th>
              <th class="order-cell order-head">${config.stopTimeColumnLabel}</th>
              <th class="order-cell order-head">备注</th>
            </tr>
          </thead>
          <tbody>${emptyRow}</tbody>
        </table>
      </div>
    `;
  }

  const totalPages = Math.ceil(orders.length / config.rowsPerPage);
  const pages: string[] = [];

  for (let i = 0; i < totalPages; i += 1) {
    const isFirst = i === 0;
    const isLast = i === totalPages - 1;
    const pageOrders = orders.slice(i * config.rowsPerPage, (i + 1) * config.rowsPerPage);
    const title = isFirst ? config.title : config.continuedTitle;

    const pageBreakClass = isLast
      ? ''
      : 'order-page-break';

    const headerHtml = buildOrderHeaderHtml(opts, title, isFirst);
    const rowsHtml = buildOrderRowsHtml(pageOrders, config);

    pages.push(`
      <div class="landscape-page order-page ${pageBreakClass}">
        ${headerHtml}
        <table class="order-table">
          <colgroup>
            <col style="width: 14%">
            <col style="width: 38%">
            <col style="width: 12%">
            <col style="width: 12%">
            <col style="width: 14%">
            <col style="width: 10%">
          </colgroup>
          <thead>
            <tr>
              <th class="order-cell order-head">${config.timeColumnLabel}</th>
              <th class="order-cell order-head">医嘱内容</th>
              <th class="order-cell order-head">医师签名</th>
              <th class="order-cell order-head">护士签名</th>
              <th class="order-cell order-head">${config.stopTimeColumnLabel}</th>
              <th class="order-cell order-head">备注</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `);
  }

  return pages.join('');
}

/** 长期医嘱单（横版 A4，支持真实分页 + 续页标题） */
export function buildLongTermOrdersHtml(
  orders: OrderPrintItem[],
  opts: PrintHeaderOptions,
): string {
  // 按开嘱时间升序
  const sorted = [...orders].sort((a, b) => {
    const aTime = new Date(a.startTime || '').getTime();
    const bTime = new Date(b.startTime || '').getTime();
    return aTime - bTime;
  });

  const config: OrderPageConfig = {
    title: '长 期 医 嘱 单',
    continuedTitle: '长 期 医 嘱 单（续）',
    timeColumnLabel: '起止时间',
    stopTimeColumnLabel: '停止时间',
    rowsPerPage: ORDERS_ROWS_PER_PAGE_LANDSCAPE,
    getTime: (o: OrderPrintItem) => o.startTime || '',
    getStopTime: (o: OrderPrintItem) => o.stopTime || '',
    isStopped: (o: OrderPrintItem) =>
      o.status === 'stopped' || o.status === 'cancelled' || o.isDiscontinued === true,
    stopLabel: '停嘱',
    emptyText: '暂无长期医嘱',
  };

  return buildPaginatedOrdersHtml(sorted, opts, config);
}

// ============================================================
// 体温单 & 护理记录
// ============================================================

const VITAL_ROWS_PER_PAGE_LANDSCAPE = 20;
const NURSING_ROWS_PER_PAGE_PORTRAIT = 20;

function formatVitalDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function formatVitalTime(timeStr: string | undefined | null): string {
  if (!timeStr) return '';
  // 如果是完整 ISO 字符串，取 HH:mm
  if (timeStr.includes('T') || timeStr.includes(' ')) {
    const d = new Date(timeStr);
    if (!isNaN(d.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
  }
  // 已经是 HH:mm 或 HH:mm:ss 形式
  const match = timeStr.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : timeStr;
}

function formatNursingDateTime(timeStr: string | undefined | null): string {
  if (!timeStr) return '';
  const d = new Date(timeStr);
  if (isNaN(d.getTime())) return timeStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 体温单（横版 A4，分页 + 续页标记 + 表头重复） */
export function buildTemperatureChartHtml(
  vitalSigns: HisVitalSign[],
  opts: PrintHeaderOptions,
): string {
  const title = '体 温 单';
  const continuedTitle = '体 温 单（续）';
  const emptyText = '暂无生命体征记录';

  // 按时间从旧到新排序
  const sorted = [...vitalSigns].sort((a, b) => {
    const aTime = new Date(a.recordTime || a.recordDate || '').getTime();
    const bTime = new Date(b.recordTime || b.recordDate || '').getTime();
    return aTime - bTime;
  });

  // 计算日期合并：同一天多行合并
  type VitalRow = { vital: HisVitalSign; dateStr: string; timeStr: string; rowspan: number };
  const rows: VitalRow[] = [];
  const dateCountMap = new Map<string, number>();
  for (const v of sorted) {
    const dateStr = formatVitalDate(v.recordDate);
    dateCountMap.set(dateStr, (dateCountMap.get(dateStr) || 0) + 1);
  }
  const seenDates = new Set<string>();
  for (const v of sorted) {
    const dateStr = formatVitalDate(v.recordDate);
    const timeStr = formatVitalTime(v.recordTime);
    const isFirstOfDate = !seenDates.has(dateStr);
    if (isFirstOfDate) seenDates.add(dateStr);
    rows.push({
      vital: v,
      dateStr,
      timeStr,
      rowspan: isFirstOfDate ? (dateCountMap.get(dateStr) || 1) : 0,
    });
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / VITAL_ROWS_PER_PAGE_LANDSCAPE));
  const pages: string[] = [];

  for (let i = 0; i < totalPages; i += 1) {
    const isFirst = i === 0;
    const isLast = i === totalPages - 1;
    const pageRows = rows.slice(i * VITAL_ROWS_PER_PAGE_LANDSCAPE, (i + 1) * VITAL_ROWS_PER_PAGE_LANDSCAPE);
    const pageTitle = isFirst ? title : continuedTitle;
    const pageBreakClass = isLast ? '' : 'order-page-break';

    const bodyRows = pageRows.length === 0
      ? `<tr><td class="order-cell" colspan="12" style="text-align:center;color:#94a3b8;padding:40px 0;">${emptyText}</td></tr>`
      : pageRows.map((row) => {
          const { vital, dateStr, timeStr, rowspan } = row;
          const tempStr = vital.temperature !== undefined && vital.temperature !== null
            ? vital.temperature.toFixed(1)
            : '';
          const pulseStr = vital.pulse !== undefined && vital.pulse !== null ? String(vital.pulse) : '';
          const respStr = vital.respiration !== undefined && vital.respiration !== null ? String(vital.respiration) : '';
          const bpStr = (vital.bloodPressureSystolic !== undefined && vital.bloodPressureSystolic !== null)
            || (vital.bloodPressureDiastolic !== undefined && vital.bloodPressureDiastolic !== null)
            ? `${vital.bloodPressureSystolic ?? ''}/${vital.bloodPressureDiastolic ?? ''}`
            : '';
          const weightStr = vital.weight !== undefined && vital.weight !== null ? String(vital.weight) : '';
          const remarkStr = vital.remark || '';

          const dateCell = rowspan > 0
            ? `<td class="vital-cell vital-date-cell" rowspan="${rowspan}">${dateStr}</td>`
            : '';

          return `
            <tr class="vital-row">
              ${dateCell}
              <td class="vital-cell vital-time-cell">${timeStr}</td>
              <td class="vital-cell vital-num-cell">${tempStr}</td>
              <td class="vital-cell vital-num-cell">${pulseStr}</td>
              <td class="vital-cell vital-num-cell">${respStr}</td>
              <td class="vital-cell vital-num-cell">${bpStr}</td>
              <td class="vital-cell vital-num-cell">${weightStr}</td>
              <td class="vital-cell vital-num-cell"></td>
              <td class="vital-cell vital-num-cell"></td>
              <td class="vital-cell vital-num-cell"></td>
              <td class="vital-cell vital-num-cell"></td>
              <td class="vital-cell vital-remark-cell">${remarkStr}</td>
            </tr>
          `;
        }).join('');

    pages.push(`
      <div class="landscape-page order-page temperature-page ${pageBreakClass}">
        ${buildOrderHeaderHtml(opts, pageTitle, isFirst)}
        <table class="order-table vital-table">
          <colgroup>
            <col style="width: 8%">
            <col style="width: 6%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 9%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 7%">
            <col style="width: 21%">
          </colgroup>
          <thead>
            <tr>
              <th class="order-cell order-head">日期</th>
              <th class="order-cell order-head">时间</th>
              <th class="order-cell order-head">体温(℃)</th>
              <th class="order-cell order-head">脉搏(次/分)</th>
              <th class="order-cell order-head">呼吸(次/分)</th>
              <th class="order-cell order-head">血压(mmHg)</th>
              <th class="order-cell order-head">体重(kg)</th>
              <th class="order-cell order-head">大便次数</th>
              <th class="order-cell order-head">尿量(ml)</th>
              <th class="order-cell order-head">输入量(ml)</th>
              <th class="order-cell order-head">输出量(ml)</th>
              <th class="order-cell order-head">备注</th>
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `);
  }

  return pages.join('');
}

/** 护理记录单（纵版 A4，分页 + 续页标记 + 表头重复） */
export function buildNursingRecordHtml(
  records: HisNursingRecord[],
  opts: PrintHeaderOptions,
): string {
  const title = '护 理 记 录 单';
  const continuedTitle = '护 理 记 录 单（续）';
  const emptyText = '暂无护理记录';

  // 按时间从旧到新排序
  const sorted = [...records].sort((a, b) => {
    const aTime = new Date(a.recordTime || '').getTime();
    const bTime = new Date(b.recordTime || '').getTime();
    return aTime - bTime;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / NURSING_ROWS_PER_PAGE_PORTRAIT));
  const pages: string[] = [];

  for (let i = 0; i < totalPages; i += 1) {
    const isFirst = i === 0;
    const isLast = i === totalPages - 1;
    const pageRecords = sorted.slice(i * NURSING_ROWS_PER_PAGE_PORTRAIT, (i + 1) * NURSING_ROWS_PER_PAGE_PORTRAIT);
    const pageTitle = isFirst ? title : continuedTitle;

    const bodyRows = pageRecords.length === 0
      ? `<tr><td class="nursing-cell" colspan="8" style="text-align:center;color:#94a3b8;padding:40px 0;">${emptyText}</td></tr>`
      : pageRecords.map((rec) => {
          const dtStr = formatNursingDateTime(rec.recordTime);
          const intakeStr = rec.intakeAmount !== undefined && rec.intakeAmount !== null ? String(rec.intakeAmount) : '';
          const outputStr = rec.outputAmount !== undefined && rec.outputAmount !== null ? String(rec.outputAmount) : '';
          const contentStr = rec.content || '';
          const nurseName = rec.nurseName || '';

          return `
            <tr class="nursing-row">
              <td class="nursing-cell nursing-time-cell">${dtStr}</td>
              <td class="nursing-cell"></td>
              <td class="nursing-cell"></td>
              <td class="nursing-cell"></td>
              <td class="nursing-cell nursing-num-cell">${intakeStr}</td>
              <td class="nursing-cell nursing-num-cell">${outputStr}</td>
              <td class="nursing-cell nursing-content-cell">${contentStr}</td>
              <td class="nursing-cell nursing-sign-cell">
                <span class="nursing-sign-name" style="font-family: 'KaiTi','楷体',serif;">${nurseName}</span>
                <span class="nursing-sign-line"></span>
              </td>
            </tr>
          `;
        }).join('');

    pages.push(`
      <div class="nursing-page">
        ${buildOrderHeaderHtml(opts, pageTitle, isFirst)}
        <table class="nursing-table">
          <colgroup>
            <col style="width: 14%">
            <col style="width: 7%">
            <col style="width: 8%">
            <col style="width: 16%">
            <col style="width: 8%">
            <col style="width: 8%">
            <col style="width: 27%">
            <col style="width: 12%">
          </colgroup>
          <thead>
            <tr>
              <th class="nursing-cell nursing-head">日期/时间</th>
              <th class="nursing-cell nursing-head">意识</th>
              <th class="nursing-cell nursing-head">瞳孔</th>
              <th class="nursing-cell nursing-head">生命体征</th>
              <th class="nursing-cell nursing-head">入量(ml)</th>
              <th class="nursing-cell nursing-head">出量(ml)</th>
              <th class="nursing-cell nursing-head">护理措施</th>
              <th class="nursing-cell nursing-head">护士签名</th>
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `);
  }

  return pages.join('');
}

/** 临时医嘱单（横版 A4，支持真实分页 + 续页标题） */
export function buildTemporaryOrdersHtml(
  orders: OrderPrintItem[],
  opts: PrintHeaderOptions,
): string {
  // 按执行时间升序，未执行的按开嘱时间排前面
  const sorted = [...orders].sort((a, b) => {
    const aTime = a.executedAt || a.startTime || '';
    const bTime = b.executedAt || b.startTime || '';
    if (!aTime && !bTime) return 0;
    if (!aTime) return -1; // 未执行的放前面
    if (!bTime) return 1;
    return new Date(aTime).getTime() - new Date(bTime).getTime();
  });

  const config: OrderPageConfig = {
    title: '临 时 医 嘱 单',
    continuedTitle: '临 时 医 嘱 单（续）',
    timeColumnLabel: '起止时间',
    stopTimeColumnLabel: '停止时间',
    rowsPerPage: ORDERS_ROWS_PER_PAGE_LANDSCAPE,
    getTime: (o: OrderPrintItem) => o.executedAt || o.startTime || '',
    getStopTime: (o: OrderPrintItem) => o.stopTime || o.executedAt || '',
    isStopped: (o: OrderPrintItem) =>
      o.status === 'stopped' || o.status === 'cancelled' || o.isDiscontinued === true,
    stopLabel: '停嘱',
    emptyText: '暂无临时医嘱',
  };

  return buildPaginatedOrdersHtml(sorted, opts, config);
}

// ============================================================
// 门诊病历打印模板（1:1 复刻 PDF 模板）
// ============================================================

export interface OutpatientEmrPrintData {
  /** 基本信息 */
  patientName: string;
  age: string;
  gender: string;
  registerNo: string;
  visitType: string; // 就诊方式：门诊/急诊
  examCooperation: string; // 查体合作度
  occupation: string;
  ethnicity: string; // 民族
  nativePlace: string; // 籍贯
  address: string; // 住址
  department: string; // 就诊科室
  visitDate: string; // 就诊日期（已格式化）
  /** 正文内容 */
  chiefComplaint: string; // 主诉
  presentIllness: string; // 现病史（多行）
  pastHistory: string; // 既往史（多行）
  personalHistory: string; // 个人史（多行）
  familyHistory: string; // 家族史（多行）
  /** 体格检查 */
  physicalExam: {
    generalCondition: string; // 一般状况
    neuropsychiatric: {
      consciousness: string; // 意识
      orientation: string; // 定向力
      perception: string; // 感知觉
      thinking: string; // 思维
      emotion: string; // 情感
      cognition: string; // 认知功能/自知力
      willBehavior: string; // 意志行为
    };
    supplement?: string; // 补充说明
  };
  /** 辅助检查结果 */
  auxiliaryExams: string[]; // 如 ["【待查】脑电图(EEG)", ...]
  /** 诊断（编号列表） */
  diagnoses: string[]; // 如 ["双相情感障碍，目前为混合发作", ...]
  /** 诊疗意见 */
  treatmentAdvice: {
    treatmentPlan?: string; // 治疗计划
    surgery?: string; // 手术
    psychologicalAssessment?: string; // 心理测评
    items: string[]; // 编号条目列表
    qrCodeText?: string; // 二维码说明文字
  };
  /** Rx 处方 */
  prescriptions: Array<{
    name: string; // 药品名
    spec: string; // 规格，如 300mg*100片（缓释）
    manufacturer: string; // 厂家
    quantity: string; // 数量，如 X 10盒
    usage: string; // 用法
  }>;
  /** 签名医生 */
  doctorName?: string;
  signatureImg?: string;
}

/** 将纯文本按换行转为 <p> 段落 */
function outpatientTextToParagraphs(text: string): string {
  if (!text) return '<p>&nbsp;</p>';
  return text
    .split('\n')
    .map((line) => `<p>${line || '&nbsp;'}</p>`)
    .join('');
}

/** 构建门诊病历单页页眉 + 基本信息表格 + 起始正文 */
function buildOutpatientHeaderAndInfo(
  data: OutpatientEmrPrintData,
  emblemUrl: string,
  hospitalCn: string,
  hospitalEn: string,
): string {
  const headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hospitalCn,
    hospitalEn: hospitalEn,
    title: '门（急）诊病历',
    titleFontSize: 22,
    titleLetterSpacing: '0.2em',
    cnFontSize: 34,
    enFontSize: 13,
    cnLetterSpacing: '0.35em',
    showDivider: false,
    titleMarginTop: 10,
    titleMarginBottom: 8,
    hospitalBlockWidth: 420,
    centered: true,
    autoLetterSpacing: false,
    enMaxLsEm: 0.5,
  });

  const infoRow = (cells: { label: string; value: string; fullWidth?: boolean }[]): string =>
    `<tr>${cells
      .map(
        (c) =>
          `<td class="outp-info-cell outp-info-label${c.fullWidth ? ' outp-label-span' : ''}">${c.label}</td>` +
          `<td class="outp-info-cell outp-info-value${c.fullWidth ? ' outp-value-span' : ''}">${c.value || '&nbsp;'}</td>`,
      )
      .join('')}</tr>`;

  return `
    <div class="outp-letterhead">
      ${headerHtml}
      <table class="outp-info-table">
        <colgroup>
          <col style="width: 9%" />
          <col style="width: 16%" />
          <col style="width: 9%" />
          <col style="width: 16%" />
          <col style="width: 9%" />
          <col style="width: 16%" />
          <col style="width: 9%" />
          <col style="width: 16%" />
        </colgroup>
        <tbody>
          <tr>
            <td class="outp-info-cell outp-info-label">姓　名</td>
            <td class="outp-info-cell outp-info-value">${data.patientName}</td>
            <td class="outp-info-cell outp-info-label">年　龄</td>
            <td class="outp-info-cell outp-info-value">${data.age}</td>
            <td class="outp-info-cell outp-info-label">性　别</td>
            <td class="outp-info-cell outp-info-value">${data.gender}</td>
            <td class="outp-info-cell outp-info-label">登记号</td>
            <td class="outp-info-cell outp-info-value">${data.registerNo}</td>
          </tr>
          <tr>
            <td class="outp-info-cell outp-info-label">就诊方式</td>
            <td class="outp-info-cell outp-info-value">${data.visitType}</td>
            <td class="outp-info-cell outp-info-label">查体合作度</td>
            <td class="outp-info-cell outp-info-value">${data.examCooperation}</td>
            <td class="outp-info-cell outp-info-label">职　业</td>
            <td class="outp-info-cell outp-info-value" colspan="3">${data.occupation}</td>
          </tr>
          <tr>
            <td class="outp-info-cell outp-info-label">民　族</td>
            <td class="outp-info-cell outp-info-value">${data.ethnicity}</td>
            <td class="outp-info-cell outp-info-label">籍　贯</td>
            <td class="outp-info-cell outp-info-value" colspan="5">${data.nativePlace}</td>
          </tr>
          <tr class="outp-info-thick-bottom">
            <td class="outp-info-cell outp-info-label">住　址</td>
            <td class="outp-info-cell outp-info-value" colspan="7">${data.address}</td>
          </tr>
          <tr>
            <td class="outp-info-cell outp-info-label">就诊科室</td>
            <td class="outp-info-cell outp-info-value" colspan="5">${data.department}</td>
            <td class="outp-info-cell outp-info-label">就诊日期</td>
            <td class="outp-info-cell outp-info-value">${data.visitDate}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/** 构建门诊病历正文各区块 */
function buildOutpatientBody(data: OutpatientEmrPrintData): string {
  const pe = data.physicalExam;
  const np = pe.neuropsychiatric;

  const auxItems = data.auxiliaryExams.length > 0
    ? `<div class="outp-aux-list">
        ${data.auxiliaryExams.map((item) => `<div class="outp-aux-item">${item}</div>`).join('')}
      </div>`
    : '';

  const diagnosisList = data.diagnoses.length > 0
    ? `<ol class="outp-diagnosis-list">
        ${data.diagnoses.map((d) => `<li>${d}</li>`).join('')}
      </ol>`
    : '<p class="outp-empty">&nbsp;</p>';

  const advice = data.treatmentAdvice;
  const adviceItems = advice.items.length > 0
    ? `<ol class="outp-advice-list">
        ${advice.items.map((item) => `<li>${item}</li>`).join('')}
      </ol>`
    : '';

  const rxList = data.prescriptions.length > 0
    ? `<ol class="outp-rx-list">
        ${data.prescriptions
          .map(
            (rx) =>
              `<li>
                <div class="outp-rx-name">${rx.name}${rx.manufacturer ? `[${rx.manufacturer}]` : ''}${rx.spec ? `[${rx.spec}]` : ''}${rx.quantity ? ` ${rx.quantity}` : ''}</div>
                <div class="outp-rx-usage">用法：${rx.usage}</div>
              </li>`,
          )
          .join('')}
      </ol>`
    : '';

  const qrCodeBlock = advice.qrCodeText
    ? `<div class="outp-qr-code" aria-label="${advice.qrCodeText}">
        <div class="outp-qr-placeholder">[二维码]</div>
        <div class="outp-qr-text">${advice.qrCodeText}</div>
      </div>`
    : '';

  return `
    <div class="outp-body">
      <!-- 主诉 -->
      <div class="outp-section">
        <span class="outp-section-label">主　诉</span>
        <span class="outp-section-content outp-content-inline">${data.chiefComplaint || '&nbsp;'}</span>
      </div>

      <!-- 现病史 -->
      <div class="outp-section">
        <div class="outp-section-label">现 病 史</div>
        <div class="outp-section-content outp-content-indented">
          ${outpatientTextToParagraphs(data.presentIllness)}
        </div>
      </div>

      <!-- 既往史 -->
      <div class="outp-section">
        <div class="outp-section-label">既 往 史</div>
        <div class="outp-section-content outp-content-indented">
          ${outpatientTextToParagraphs(data.pastHistory)}
        </div>
      </div>

      <!-- 个人史 -->
      <div class="outp-section">
        <div class="outp-section-label">个 人 史</div>
        <div class="outp-section-content outp-content-indented">
          ${outpatientTextToParagraphs(data.personalHistory)}
        </div>
      </div>

      <!-- 家族史 -->
      <div class="outp-section">
        <div class="outp-section-label">家 族 史</div>
        <div class="outp-section-content outp-content-indented">
          ${outpatientTextToParagraphs(data.familyHistory)}
        </div>
      </div>

      <!-- 体格检查 -->
      <div class="outp-section">
        <div class="outp-section-label">体 格 检 查</div>
        <div class="outp-section-content outp-content-indented">
          <p class="outp-pe-sub">一般状况：${pe.generalCondition || '&nbsp;'}</p>
          <p class="outp-pe-sub">神经精神检查：</p>
          <div class="outp-pe-indent">
            <p>意识：${np.consciousness || '&nbsp;'}</p>
            <p>定向力：${np.orientation || '&nbsp;'}</p>
            <p>感知觉：${np.perception || '&nbsp;'}</p>
            <p>思维：${np.thinking || '&nbsp;'}</p>
            <p>情感：${np.emotion || '&nbsp;'}</p>
            <p>认知功能：${np.cognition || '&nbsp;'}</p>
            <p>意志行为：${np.willBehavior || '&nbsp;'}</p>
          </div>
          ${pe.supplement ? `<p class="outp-pe-sub">补充说明：${pe.supplement}</p>` : ''}
        </div>
      </div>

      <!-- 辅助检查结果 -->
      <div class="outp-section">
        <div class="outp-section-label">辅助检查结果</div>
        <div class="outp-section-content outp-content-indented">
          ${auxItems || '<p>&nbsp;</p>'}
        </div>
      </div>
    </div>

    <!-- 第二页内容：诊断 + 诊疗意见 + Rx 处方 -->
    <div class="outp-body outp-body-page2">
      <!-- 诊断 -->
      <div class="outp-section">
        <div class="outp-section-label">诊　　断</div>
        <div class="outp-section-content outp-content-indented">
          ${diagnosisList}
        </div>
      </div>

      <!-- 诊疗意见 -->
      <div class="outp-section">
        <div class="outp-section-label">诊疗意见</div>
        <div class="outp-section-content outp-content-indented">
          ${advice.treatmentPlan ? `<p>治疗计划：${advice.treatmentPlan}</p>` : ''}
          ${advice.surgery ? `<p>手术：${advice.surgery}</p>` : ''}
          ${advice.psychologicalAssessment ? `<p>心理测评：${advice.psychologicalAssessment}</p>` : ''}
          ${qrCodeBlock}
          ${adviceItems}
        </div>
      </div>

      <!-- Rx 处方 -->
      <div class="outp-section">
        <div class="outp-section-label outp-rx-label">R<span style="text-transform:none;">x</span></div>
        <div class="outp-section-content outp-content-indented">
          ${rxList || '<p class="outp-empty">&nbsp;</p>'}
        </div>
      </div>
    </div>
  `;
}

/**
 * 构建完整门诊病历打印 HTML
 * @param data 门诊病历结构化数据
 * @param opts 页眉配置
 * @returns 单张 a4-paper 包裹的完整 HTML（两页内容连续，打印时自然分页）
 */
export function buildOutpatientEmrPrintHtml(
  data: OutpatientEmrPrintData,
  opts: {
    emblemUrl: string;
    hospitalName?: string;
    hospitalEn?: string;
  },
): string {
  const hospitalCn = opts.hospitalName || HOSPITAL_CN_NAME;
  const hospitalEn = opts.hospitalEn || HOSPITAL_EN_NAME;

  const headerInfo = buildOutpatientHeaderAndInfo(data, opts.emblemUrl, hospitalCn, hospitalEn);
  const body = buildOutpatientBody(data);

  const signatureHtml = data.doctorName
    ? buildSignatureBlockHtml({
        doctorName: data.doctorName || '',
        signatureImg: data.signatureImg || '',
        date: formatSignatureDateTime(data.visitDate),
        signLabel: '医师签名',
      })
    : '';

  return `
    <div class="outp-emr-wrapper">
      ${headerInfo}
      ${body}
      ${signatureHtml}
    </div>
  `;
}

/** 门诊病历专用 CSS（拼到样式块里） */
export const OUTPATIENT_EMR_CSS = `
  .outp-emr-wrapper {
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    line-height: 1.8;
    color: #000;
    width: 100%;
  }
  .outp-letterhead {
    margin-bottom: 10px;
  }

  /* 基本信息表格 */
  .outp-info-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-top: 6px;
    font-size: 13px;
  }
  .outp-info-cell {
    border: 1px solid #000;
    padding: 4px 8px;
    height: 28px;
    vertical-align: middle;
    line-height: 1.4;
    box-sizing: border-box;
    word-break: break-all;
  }
  .outp-info-label {
    text-align: center;
    background: #fff;
    font-weight: normal;
    white-space: nowrap;
    letter-spacing: 0.15em;
  }
  .outp-info-value {
    text-align: left;
    padding-left: 10px;
  }
  /* 住址行底部粗分隔线（区分基本信息与就诊信息） */
  .outp-info-thick-bottom td {
    border-bottom: 2px solid #000 !important;
  }

  /* 正文区块 */
  .outp-body {
    font-size: 14px;
    line-height: 1.8;
    margin-top: 6px;
  }
  .outp-section {
    margin-bottom: 6px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .outp-section-label {
    display: inline-block;
    font-weight: bold;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-character;
    width: 5em;
    min-width: 5em;
    white-space: nowrap;
    vertical-align: top;
    flex-shrink: 0;
    float: left;
    line-height: 1.8;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 14px;
    letter-spacing: 0.05em;
  }
  .outp-section-content {
    display: block;
    overflow: hidden;
    min-height: 1.8em;
  }
  .outp-content-inline {
    line-height: 1.8;
    padding-left: 2px;
  }
  .outp-content-indented {
    padding-left: 2em;
    text-indent: 0;
  }
  .outp-content-indented p {
    margin: 0;
    padding: 0;
    text-indent: 0;
  }

  /* 体格检查 */
  .outp-pe-sub {
    font-weight: bold;
    margin: 2px 0 !important;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
  }
  .outp-pe-indent {
    padding-left: 2em;
    margin: 2px 0;
  }
  .outp-pe-indent p {
    margin: 0;
    line-height: 1.7;
  }

  /* 辅助检查列表 */
  .outp-aux-list {
    line-height: 1.8;
  }
  .outp-aux-item {
    line-height: 1.8;
  }

  /* 诊断编号列表 */
  .outp-diagnosis-list {
    margin: 0;
    padding-left: 0;
    list-style-position: inside;
    list-style-type: decimal;
  }
  .outp-diagnosis-list li {
    line-height: 1.9;
    padding-left: 0;
    text-indent: 0;
  }
  .outp-diagnosis-list li::marker {
    font-weight: normal;
  }

  /* 诊疗意见列表 */
  .outp-advice-list {
    margin: 4px 0 0;
    padding-left: 0;
    list-style-position: inside;
    list-style-type: decimal;
  }
  .outp-advice-list li {
    line-height: 1.9;
  }

  /* 二维码 */
  .outp-qr-code {
    float: right;
    margin: 4px 0 8px 12px;
    text-align: center;
    width: 80px;
  }
  .outp-qr-placeholder {
    width: 80px;
    height: 80px;
    border: 1px solid #999;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #999;
    margin: 0 auto 4px;
  }
  .outp-qr-text {
    font-size: 11px;
    color: #333;
    line-height: 1.3;
  }

  /* Rx 处方 */
  .outp-rx-label {
    font-style: italic;
    font-size: 18px;
    font-family: "Times New Roman", Times, serif;
    font-weight: bold;
    letter-spacing: 0;
    text-align: left;
    width: auto;
    min-width: auto;
    float: none;
    display: block;
    margin-bottom: 4px;
    margin-top: 4px;
  }
  .outp-rx-list {
    margin: 0;
    padding-left: 0;
    list-style-position: inside;
    list-style-type: decimal;
  }
  .outp-rx-list li {
    line-height: 1.7;
    margin-bottom: 4px;
  }
  .outp-rx-name {
    font-weight: bold;
    display: inline;
  }
  .outp-rx-usage {
    text-indent: 2em;
    line-height: 1.7;
  }
  .outp-empty { color: #bbb; }
`;

// ============================================================
// 合并多份文书为一册完整 HTML 文档
// ============================================================

export interface MultiDocHtmlItem {
  /** 已渲染好的完整内容HTML（不含.a4-paper容器） */
  html: string;
  /** 排序号，越小越靠前 */
  order: number;
  /** 估算页数，用于补白计算 */
  pageCount?: number;
  /** 是否横版 */
  landscape?: boolean;
  /** 文书名称，用于调试和标题 */
  name?: string;
}

export interface BuildMultiDocOptions {
  patient?: Patient | null;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  /** 已渲染好的文书HTML列表，按order排序 */
  items: MultiDocHtmlItem[];
  backBlank?: boolean;
  /** 是否包含病案首页（需要patient信息） */
  includeCover?: boolean;
  /** 文档标题 */
  title?: string;
}

export function buildMultiDocPrintHtml(opts: BuildMultiDocOptions): string {
  // 验收点：单份打印 vs 一键打印内同一份文书，DOM 与样式一致，唯一差异是页脚页码。
  // - 所有 .a4-paper 四边统一 20mm padding（屏幕预览 + 打印一致）。
  // - 表单类 / 数组类 / 旧格式文书：内容由 .a4-paper 的 20mm padding 控制留白。
  // - 医嘱单（buildLongTermOrdersHtml / buildTemporaryOrdersHtml 产物）：横版，20mm padding。
  // - 每页 A4 堆叠：灰底画布（a4-canvas）、794×1123 纸张、纸间 24px、双层阴影、四边 20mm、全册连续页码。
  // - 页眉/标题/患者信息栏首屏不拆页；空白补页纯白、无页码、不计入总页数。
  const {
    patient,
    inpatient,
    hospitalName,
    hospitalEn,
    emblemUrl,
    items,
    backBlank = false,
    includeCover = false,
    title = '住院病历',
  } = opts;

  // === 纸张列表：每页是一个 .a4-paper ===
  const papers: Array<{ html: string; landscape?: boolean; isBlank?: boolean }> = [];

  // 1. 病案首页（独立一页，需要patient信息）
  if (includeCover && patient) {
    const coverInner = buildCoverPageHtml({
      patient,
      inpatient: inpatient || null,
      hospitalName,
      hospitalEn,
      emblemUrl,
    });
    papers.push({ html: coverInner });
    // 补白：首页是奇数页，背面补空白
    if (backBlank) {
      papers.push({ html: '&nbsp;', isBlank: true });
    }
  }

  // 2. 按 order 排序
  const sorted = [...items].sort((a, b) => a.order - b.order);

  // 3. 每份文书作为独立的 .a4-paper 页（内部可自然溢出到打印的多页）
  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    papers.push({
      html: item.html,
      landscape: item.landscape,
    });
    // 补白：奇数页文书后面补一张空白
    if (backBlank && item.pageCount && item.pageCount % 2 === 1) {
      papers.push({ html: '&nbsp;', landscape: item.landscape, isBlank: true });
    }
  }

  // 拼装每份 .a4-paper
  const papersHtml = papers.map((paper, idx) => {
    const classes: string[] = ['a4-paper'];
    if (paper.landscape) {
      classes.push('a4-landscape');
    }
    if (paper.isBlank) {
      classes.push('blank-page');
    }
    // 除了第一页，其他都加 page-break-before
    if (idx > 0) {
      classes.push('a4-page-break-before');
    }
    return `<div class="${classes.join(' ')}">${paper.html}</div>`;
  }).join('\n');

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${title}</title>
<style>
  /* ===== a4-stacking 核心样式（内联到 iframe，避免依赖外部 CSS） ===== */
  .a4-canvas {
    background-color: #e5e7eb;
    padding: 24px 16px;
    overflow: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    scrollbar-width: thin;
    width: 100%;
    box-sizing: border-box;
    margin: 0;
  }
  .a4-canvas::-webkit-scrollbar { width: 8px; height: 8px; }
  .a4-canvas::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
  .a4-canvas::-webkit-scrollbar-track { background: transparent; }

  .a4-paper {
    width: 794px; /* ≈ 210mm @ 96dpi */
    min-height: 1123px; /* ≈ 297mm @ 96dpi */
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 8px 24px rgba(0, 0, 0, 0.08);
    padding: 20mm;
    box-sizing: border-box;
    position: relative;
    flex-shrink: 0;
    font-family: 'SimSun', '宋体', serif;
    font-size: 14px;
    line-height: 1.8;
    color: #000;
  }

  /* 横版 A4（医嘱单） */
  .a4-paper.a4-landscape {
    width: 1123px; /* ≈ 297mm @ 96dpi */
    min-height: 794px; /* ≈ 210mm @ 96dpi */
    padding: 20mm;
  }

  /* 页间距 */
  .a4-canvas > .a4-paper + .a4-paper { margin-top: 24px; }

  /* 分页控制（打印时每份从新页开始） */
  .a4-page-break-before {
    page-break-before: always;
    break-before: page;
  }

  /* 段落/表格内部分页保护 */
  .a4-paper .a4-keep-together,
  .a4-paper section,
  .a4-paper table,
  .a4-paper .form-section,
  .a4-paper .section-block {
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .a4-paper h1, .a4-paper h2, .a4-paper h3, .a4-paper .section-title {
    page-break-after: avoid;
    break-after: avoid;
  }

  /* 页眉 / 主标题 / 患者信息栏：首屏必须在同一页，避免被拆 */
  .print-header, .print-title {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
  .emr-patient-bar {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    display: flex !important;
    justify-content: space-between !important;
    flex-wrap: wrap !important;
    gap: 4px 16px !important;
    width: 100% !important;
    margin-bottom: 6px !important;
    border: none !important;
  }
  .emr-patient-bar .emr-patient-field {
    display: inline-flex !important;
    align-items: baseline !important;
    white-space: nowrap !important;
    flex: 0 0 auto !important;
    border: none !important;
    padding: 0 !important;
    background: transparent !important;
    border-radius: 0 !important;
  }
  .emr-patient-bar .emr-patient-label {
    font-size: 14px !important;
    color: #000 !important;
    font-weight: normal !important;
    white-space: nowrap !important;
  }
  .emr-patient-bar .emr-patient-value {
    font-size: 14px !important;
    color: #000 !important;
    font-weight: normal !important;
    white-space: nowrap !important;
    border-bottom: none !important;
    padding: 0 !important;
    text-decoration: none !important;
  }
  .emr-bilingual-title {
    page-break-after: avoid !important;
    break-after: avoid !important;
    text-align: left !important;
    display: inline-block !important;
  }
  .emr-bilingual-title-cn {
    color: #000 !important;
    white-space: nowrap !important;
  }
  .emr-bilingual-title-en {
    color: #000 !important;
    white-space: nowrap !important;
    letter-spacing: -0.02em !important;
    font-weight: 400 !important;
    font-style: normal !important;
  }

  /* ===== 打印清理：隐藏装饰横线、花括号、图标、单选圆圈等 ===== */
  .input-underline,
  .border-dashed,
  [class*="divider"]:not(table *):not(table),
  .brace-field-trigger > span:first-child,
  .brace-field-trigger > span:last-child,
  .field-placeholder::before,
  input::placeholder,
  textarea::placeholder,
  [class*="calendar-icon"],
  [class*="chevron"]:not(button),
  .select-arrow,
  input[type="radio"],
  .radio-circle,
  [class*="badge"]:not([class*="sign"]),
  .section-edit-bar,
  .field-toolbar {
    display: none !important;
  }
  input, textarea, select {
    border: none !important;
    background: transparent !important;
    outline: none !important;
  }
  .signature-line {
    border-bottom: 1px solid #000 !important;
  }
  table, th, td {
    border-color: #000 !important;
  }

  /* ===== 打印模式 ===== */
  @page { size: A4 portrait; margin: 0; }
  @page landscape-page { size: A4 landscape; margin: 0; }
  @page blank {
    size: A4 portrait;
    margin: 0;
    @bottom-center {
      content: none;
    }
  }
  @page {
    @bottom-center {
      content: "第 " counter(page) " 页 / 共 " counter(pages) " 页";
      font-family: 'SimSun', '宋体', serif;
      font-size: 10px;
      color: #64748b;
      margin-bottom: 8mm;
    }
  }
  .blank-page {
    page: blank;
    background: #fff;
    visibility: hidden;
    height: 297mm;
    counter-increment: none;
  }
  .blank-page::before,
  .blank-page::after {
    display: none;
  }
  .blank-page * {
    display: none !important;
  }

  @media print {
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; paint-order: normal !important; }
    *::before, *::after { content: none !important; }
    .a4-canvas {
      background: transparent !important;
      padding: 0 !important;
      overflow: visible !important;
      display: block !important;
    }
    .a4-paper {
      box-shadow: none !important;
      margin: 0 !important;
      page-break-after: always;
      break-after: page;
      border: none !important;
      width: auto !important;
      min-height: 0 !important;
    }
    .a4-paper:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .a4-paper.a4-landscape {
      page: landscape-page;
      padding: 20mm !important;
    }
    .a4-page-break-before {
      page-break-before: always !important;
      break-before: page !important;
    }
    .a4-paper {
      padding: 20mm !important;
    }
    .blank-page {
      visibility: hidden;
      box-shadow: none !important;
      border: none !important;
      page-break-after: always;
      break-after: page;
      padding: 20mm !important;
      background: #fff !important;
    }
  }

  /* ===== 屏幕预览模式 ===== */
  @media screen {
    html, body {
      margin: 0;
      padding: 0;
      background: #e5e7eb;
    }
  }

  /* ===== 通用文书样式（与单份打印保持一致） ===== */
  ${PRINT_HEADER_CSS}
  ${EMR_SECTION_TITLE_CSS}
  ${SIGNATURE_BLOCK_CSS}
  ${OUTPATIENT_EMR_CSS}

  /* 签名块：紧跟正文末尾，不单独起页 */
  .sig-block {
    page-break-before: avoid !important;
    break-before: avoid !important;
    margin-top: 20px !important;
  }

  /* 页眉底边 + 患者信息栏 */
  .print-letterhead {
    position: relative;
    padding-bottom: 0 !important;
    margin-bottom: 0 !important;
    border-bottom: none !important;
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
    border-bottom: none;
    page-break-inside: auto;
  }
  .print-note-item:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
  .print-note-item.note-no-divider {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
  /* 首次病程记录：无序号 meta，正文直接衔接页眉 */
  .print-note-item.note-first-course .print-pre {
    margin-top: 0;
  }
  /* 日常病程记录：日期行靠左，字号略小，下方直接接正文 */
  .print-note-item.note-daily-course .print-note-date {
    font-size: 14px;
    font-weight: 600;
    color: #1a202c;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    margin-bottom: 6px;
    padding-bottom: 2px;
    border-bottom: none;
    line-height: 1.6;
  }
  .print-note-meta {
    display: flex;
    gap: 20px;
    font-size: 13px;
    color: #475569;
    margin-bottom: 6px;
    padding-bottom: 3px;
    border-bottom: none;
  }
  .print-note-date {
    display: block;
  }

  /* ===== 医嘱单样式 ===== */
  .landscape-page {
    width: 100%;
    min-height: auto;
    box-sizing: border-box;
    page-break-inside: auto;
  }
  .order-page-break { page-break-after: always; break-after: page; }

  .order-sheet {
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 13px;
    color: #1a202c;
    line-height: 1.5;
  }
  .order-page-header { text-align: center; margin-bottom: 6px; }
  .order-hospital-name {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 15px;
    font-weight: bold;
    letter-spacing: 2px;
    color: #1a365d;
  }
  .order-doc-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 20px;
    font-weight: bold;
    letter-spacing: 0.3em;
    margin-top: 4px;
  }
  .order-patient-bar {
    font-size: 12px;
    margin-top: 6px;
    padding: 4px 0;
    border-bottom: 1.5px solid #334155;
    text-align: left;
  }
  .order-patient-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 4px 20px;
  }
  .order-patient-row + .order-patient-row { margin-top: 2px; }
  .order-patient-bar span { white-space: nowrap; }

  .order-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 12px;
  }
  .order-cell {
    border: 1px solid #334155;
    padding: 4px 6px;
    vertical-align: top;
    height: 28px;
    line-height: 1.4;
    word-break: break-all;
  }
  .order-head {
    background: #f1f5f9;
    text-align: center;
    font-weight: bold;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    height: 28px;
    vertical-align: middle;
  }
  .order-time-cell {
    text-align: center;
    vertical-align: middle;
    white-space: pre-line;
    font-size: 11px;
    line-height: 1.3;
  }
  .order-sign-cell {
    text-align: center;
    vertical-align: bottom;
    padding-bottom: 2px;
    height: 28px;
    position: relative;
  }
  .order-sign-name {
    display: block;
    font-size: 11px;
    color: #334155;
    line-height: 1;
    padding-bottom: 2px;
  }
  .order-sign-line {
    display: block;
    border-bottom: 1px solid #334155;
    width: 100%;
    height: 1px;
    margin-top: auto;
  }
  .order-content-cell { padding-left: 6px; }
  .order-content-name { font-weight: bold; font-size: 13px; margin-bottom: 2px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
  .order-content-detail { font-size: 11px; color: #475569; }
  .order-remark { font-size: 11px; color: #64748b; margin-top: 2px; }
  .order-remark-cell { font-size: 11px; color: #64748b; }
  .order-stop-tag {
    display: inline-block;
    background: #fee2e2; color: #dc2626;
    font-size: 10px; padding: 1px 4px; border-radius: 2px;
    font-weight: bold; line-height: 1.2;
    flex-shrink: 0;
  }
  .order-row-stopped { background: #f8fafc; }
  .order-row-stopped .order-cell { color: #64748b; }
  .order-row-stopped .order-stop-tag { color: #dc2626; text-decoration: none; }
  .order-row-stopped .order-content-name { color: #475569; }

  .order-table thead { display: table-header-group; }
  .order-table tr { page-break-inside: avoid; break-inside: avoid; }

  /* ===== 体温单样式（复用医嘱单横版基础） ===== */
  .vital-table { font-size: 11px; }
  .vital-cell {
    border: 1px solid #334155;
    padding: 3px 4px;
    vertical-align: middle;
    height: 26px;
    line-height: 1.3;
    text-align: center;
    word-break: break-all;
  }
  .vital-date-cell {
    text-align: center;
    vertical-align: middle;
    font-size: 11px;
    white-space: nowrap;
  }
  .vital-time-cell { text-align: center; font-size: 11px; }
  .vital-num-cell { text-align: center; font-size: 11px; }
  .vital-remark-cell { text-align: left; font-size: 11px; }
  .vital-table thead { display: table-header-group; }
  .vital-table tr { page-break-inside: avoid; break-inside: avoid; }

  /* ===== 护理记录单样式（纵版 A4） ===== */
  .nursing-page {
    width: 100%;
    box-sizing: border-box;
    page-break-inside: auto;
    font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
    font-size: 12px;
    color: #1a202c;
    line-height: 1.5;
  }
  .nursing-page + .nursing-page {
    page-break-before: always;
    break-before: page;
  }
  .nursing-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 12px;
  }
  .nursing-cell {
    border: 1px solid #334155;
    padding: 4px 6px;
    vertical-align: top;
    height: 30px;
    line-height: 1.4;
    word-break: break-all;
    text-align: center;
  }
  .nursing-head {
    background: #f1f5f9;
    text-align: center;
    font-weight: bold;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    height: 30px;
    vertical-align: middle;
  }
  .nursing-time-cell { text-align: center; vertical-align: middle; font-size: 11px; white-space: nowrap; }
  .nursing-num-cell { text-align: center; vertical-align: middle; }
  .nursing-content-cell { text-align: left; vertical-align: top; font-size: 12px; }
  .nursing-sign-cell {
    text-align: center;
    vertical-align: bottom;
    padding-bottom: 2px;
    height: 30px;
    position: relative;
  }
  .nursing-sign-name {
    display: block;
    font-size: 12px;
    color: #334155;
    line-height: 1;
    padding-bottom: 2px;
  }
  .nursing-sign-line {
    display: block;
    border-bottom: 1px solid #334155;
    width: 100%;
    height: 1px;
    margin-top: auto;
  }
  .nursing-table thead { display: table-header-group; }
  .nursing-table tr { page-break-inside: avoid; break-inside: avoid; }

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
    display: flex; align-items: center; justify-content: center; gap: 12px;
  }
  .cover-emblem {
    width: 54px; height: 54px; border-radius: 50%;
    object-fit: contain; flex-shrink: 0;
    background: transparent;
  }
  .cover-hospital-block {
    display: flex; flex-direction: column;
    align-items: stretch; justify-content: center;
  }
  .cover-hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 26px; font-weight: bold; letter-spacing: 2px;
    color: #1a365d; line-height: 1.25; white-space: nowrap;
  }
  .cover-hospital-en {
    font-family: "'Times New Roman', Times, serif";
    font-size: 12px; font-style: italic; letter-spacing: 1px;
    color: #4a5568; margin-top: 2px; line-height: 1.25; white-space: nowrap;
  }
  .cover-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 22px; font-weight: bold; letter-spacing: 0.3em; margin-top: 8px;
  }
  .cover-divider { border-bottom: 2px solid #000; margin-top: 8px; }
  .cover-table {
    width: 100%; border-collapse: collapse; margin-bottom: 10px;
    table-layout: fixed; font-size: 13px;
  }
  .cover-cell {
    border: 1px solid #000; padding: 4px 8px;
    vertical-align: middle; height: 28px; line-height: 1.4;
  }
  .cover-cell-label {
    background: #f1f5f9; text-align: center; font-weight: normal;
  }
  .cover-cell-val { text-align: center; font-weight: 500; }
  .cover-cell-center { text-align: center; }
  .cover-cell-sm { height: 26px; }
  .cover-underline {
    display: block; width: 100%; border-bottom: 1px solid #000;
    text-align: center; line-height: 1;
  }
  .cover-underline-sm {
    display: inline-block; min-width: 96px; border-bottom: 1px solid #000;
    text-align: center; vertical-align: middle; line-height: 1.2;
  }
  .cover-underline-xs {
    display: inline-block; min-width: 32px; border-bottom: 1px solid #000;
    text-align: center; vertical-align: middle; line-height: 1.2;
  }
  .cover-sign-area {
    display: flex; justify-content: space-between; align-items: flex-end;
    margin-top: 20px; font-size: 13px; line-height: 2;
  }
  .cover-sign-left, .cover-sign-right { display: flex; flex-direction: column; gap: 2px; }
  .cover-sign-right { align-items: flex-end; }
  .cover-sign-line { white-space: nowrap; }

  /* 打印颜色保真 */
  body, body * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }

  /* ===== 打印时隐藏装饰元素（保留签名横线） ===== */
  @media print {
    /* placeholder 文字 */
    .a4-paper input::placeholder,
    .a4-paper textarea::placeholder,
    .a4-paper input::-webkit-input-placeholder,
    .a4-paper textarea::-webkit-input-placeholder {
      color: transparent !important;
      opacity: 0 !important;
    }
    /* 花括号占位符 {xxx} */
    .a4-paper .print-placeholder-brace {
      display: none !important;
    }
    /* 虚线边框（装饰性） */
    .a4-paper .print-note-item {
      border-bottom: none !important;
    }
    /* 浅灰小横杠（装饰性分隔线） */
    .a4-paper .print-note-meta {
      border-bottom: none !important;
    }
    /* 单选圆圈 */
    .a4-paper input[type="radio"],
    .a4-paper [role="radio"] {
      -webkit-appearance: none !important;
      appearance: none !important;
      border: none !important;
      outline: none !important;
      background: transparent !important;
    }
    /* 徽章背景色 */
    .a4-paper [class*="badge"],
    .a4-paper .order-stop-tag {
      background: transparent !important;
      color: inherit !important;
    }
  }
</style></head><body class="a4-canvas">
  ${papersHtml}
  <script>${BILINGUAL_TITLE_FIT_JS}</script>
</body></html>
  `.trim();
}
