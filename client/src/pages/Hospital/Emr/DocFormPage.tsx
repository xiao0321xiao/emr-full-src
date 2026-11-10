import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import PageLoader from '@client/src/components/PageLoader';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  ArrowLeft,
  Save,
  Printer,
  Image as ImageIcon,
  Send,
  FileText,
  History,
  RotateCcw,
  ExternalLink,
  Search,
  Eye,
  Pencil,
  Stamp,
  ShieldCheck,
  AlertTriangle,
  Calendar as CalendarIcon,
  GripVertical,
  X,
  Copy,
  BookOpen,
} from 'lucide-react';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { toast } from 'sonner';
import { Calendar } from '@client/src/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Textarea } from '@client/src/components/ui/textarea';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import A4DocumentDialog, { type ReferenceDoc } from '@client/src/components/A4DocumentDialog';
import { resolveRichTemplate } from '@client/src/data/rich-full-templates';
import html2canvas from 'html2canvas';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import SurgerySelect from '@client/src/components/SurgerySelect';
import ExamItemSelect from '@client/src/components/selectors/ExamItemSelect';
import DrugSelect from '@client/src/components/DrugSelect';
import type { SurgeryItem } from '@client/src/data/surgery-library';
import { SURGERY_LIBRARY, searchSurgeries, getSurgeryGrade } from '@client/src/data/surgery-library';
import type { SurgeryGrade } from '@client/src/data/surgery-library';
import type { ExamItem } from '@client/src/data/exam-items';
import { EXAM_ITEMS, searchExamItems } from '@client/src/data/exam-items';
import type { DrugSpecItem } from '@client/src/data/drugs';
import { DRUG_SPEC_LIST, searchDrugSpecs } from '@client/src/data/drugs';
import type { Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { BED_LIST } from '@client/src/data/beds';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient, SAMPLE_PATIENTS, searchSamplePatients } from '@client/src/data/patients';
import { searchIcd, loadIcd10, type IcdEntry } from '@client/src/data/icd-search';
import { useEmrPatientSafe } from './EmrPatientContext';
import { useDocTabsSafe } from './DocTabsContext';
import '@client/src/components/a4-stacking.css';
import { Image } from '@client/src/components/ui/image';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { EmrDocumentHeader } from './components/EmrDocumentHeader';
import { PagedA4Container } from '@client/src/components/PagedA4Container';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { fmtDate, fmtDateTime } from '@client/src/utils/date-format';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  docTemplates,
  type DocField,
  type DocTemplate,
} from '@client/src/data/doc-templates';
import {
  createNewRecord,
  getDocRecord,
  saveDocRecord,
  getDocHistory,
  getAllPatientHistory,
  matchOrCreatePatient,
  getPatientHistoryByKey,
  getDocTypeCodeByDocName,
  generateMrNoSafe,
  getProgressNoteDetail,
  type DocRecord,
  type PatientHistoryItem,
  type PatientHistoryGroups,
  type HistoryDocType,
} from '@client/src/utils/doc-storage';
import type { PatientHistoryItem as PatientHistoryItemShared } from '@shared/api.interface';
import { QC_DOC_STATUS_LABELS } from '@shared/api.interface';
import { SECTION_EN_MAP, fitEnTitleWidth, EMR_SECTION_TITLE_CSS } from './utils/section-titles';
import { buildEmrDocPrintHtml } from './utils/print-templates';
import { SIGNATURE_BLOCK_CSS } from '@client/src/components/signature-block/SignatureBlock';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { buildViewDocumentHtml } from './utils/doc-view-html';

const STATUS_LABELS: Record<DocRecord['status'], string> = {
  draft: '草稿',
  saved: '已保存',
  pending_review: '待审核',
  qc_pending: '待质控',
  qc_done: '已质控',
};

const STATUS_COLORS: Record<DocRecord['status'], string> = {
  draft: 'text-slate-400',
  saved: 'text-blue-600',
  pending_review: 'text-orange-600',
  qc_pending: 'text-amber-600',
  qc_done: 'text-green-600',
};

const STATUS_LEVELS: Record<DocRecord['status'], number> = {
  draft: 0,
  saved: 1,
  pending_review: 2,
  qc_pending: 3,
  qc_done: 4,
};

// 保留盖章功能的门诊病历模板白名单
const STAMP_ENABLED_TEMPLATE_IDS = [1, 2, 3, 8, 9, 10, 27, 28, 30, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50];

function getStatusLabel(status: DocRecord['status']): string {
  return STATUS_LABELS[status] || status;
}

function getStatusBadgeClass(status: DocRecord['status']): string {
  return STATUS_COLORS[status] || 'text-slate-400';
}

/**
 * 判断文书记录是否有实质内容（S5：列表状态按真实数据判断）
 * 有内容的标准：formData 有非空字段 / 正文非空 / 有医师签名或姓名
 */
function hasRecordContent(item: {
  formData?: Record<string, unknown> | null;
  content?: string | null;
  doctorSigned?: boolean | string | null;
  doctorName?: string | null;
}): boolean {
  if (!item) return false;
  // formData 有字段且不全为空
  if (item.formData && typeof item.formData === 'object') {
    const vals = Object.values(item.formData).filter((v) => {
      if (v === '' || v == null || v === undefined) return false;
      if (typeof v === 'string' && v.trim() === '') return false;
      if (Array.isArray(v) && v.length === 0) return false;
      return true;
    });
    if (vals.length > 0) return true;
  }
  // 有正文内容
  if (item.content && typeof item.content === 'string' && item.content.trim().length > 0) {
    return true;
  }
  // 有签名 / 医师
  if (item.doctorSigned && String(item.doctorSigned) !== 'false') return true;
  if (item.doctorName && String(item.doctorName).trim().length > 0) return true;
  return false;
}

// ============================================================
// 历史文书兜底渲染相关工具函数
// ============================================================

/**
 * 判断一段纯文本内容是否为"裸值竖排"格式（每行一个短值，没有明显段落结构）
 * 判定标准：每行平均长度 < 30 字符 且 行数 > 5
 */
function isBareValueVerticalLayout(content: string): boolean {
  if (!content) return false;
  const lines = content.split(/\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 5) return false;
  const totalLen = lines.reduce((sum: number, l: string) => sum + l.trim().length, 0);
  const avgLen = totalLen / lines.length;
  // 每行平均较短且行数多，且没有明显的段落标记（如长句、句号结尾）
  const hasParagraphMarkers = lines.some((l) => /[。；：,，.、].{20,}/.test(l.trim()));
  return avgLen < 30 && !hasParagraphMarkers;
}

/**
 * 根据值的内容智能推断标签名
 */
function smartLabelForValue(value: string, index: number): string {
  const v = value.trim();
  // 纯数字序号（1-3位）
  if (/^\d{1,3}$/.test(v)) return `序号`;
  // 住院号/病历号格式（字母+数字或纯数字长串）
  if (/^[A-Za-z]?\d{5,}$/.test(v) && v.length <= 20) return `住院号`;
  // 性别
  if (/^(男|女|不详|未知)$/.test(v)) return '性别';
  // 年龄
  if (/^\d{1,3}\s*岁?$/.test(v)) return '年龄';
  // 日期格式 yyyy-mm-dd 或 yyyy/mm/dd
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(v)) return '日期';
  // 日期时间格式
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}\s+\d{1,2}:\d{2}/.test(v)) return '时间';
  // 手机号
  if (/^1\d{10}$/.test(v)) return '联系电话';
  // 身份证号
  if (/^\d{17}[\dXx]$/.test(v)) return '身份证号';
  // 地址（含省/市/县/区/路/街/号/苑/小区等）
  if (/[省市区县镇村路街号苑小区号楼栋单元室]/.test(v) && v.length > 8) return '住址';
  // 诊断相关（含"症""病""综合征""障碍"等）
  if (/[症病综合征障碍损伤缺损分裂抑郁焦虑痴强迫精神]/.test(v) && v.length > 2 && v.length < 30) return '诊断';
  // 科室
  if (/科|室|病区$/.test(v) && v.length < 15) return '科室';
  // 姓名（2-4个中文字，无特殊字符）
  if (/^[\u4e00-\u9fa5]{2,4}$/.test(v) && index < 5) return '姓名';
  // 默认
  return `项目${index + 1}`;
}

/**
 * 从多行裸值文本构建结构化的两列表格 HTML
 */
function buildStructuredBodyFromLines(content: string): string {
  const lines = content.split(/\n/).filter((l) => l.trim().length > 0);
  const pairs: Array<{ label: string; value: string }> = [];
  const usedLabels = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    let value = lines[i].trim();
    if (!value) continue;
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
      value = /T00:00:00/.test(value) ? fmtDate(value) : fmtDateTime(value);
    }
    let label = smartLabelForValue(value, i);
    // 避免重复标签：如果标签已使用，加序号
    if (usedLabels.has(label)) {
      let count = 2;
      while (usedLabels.has(`${label}${count}`)) count++;
      label = `${label}${count}`;
    }
    usedLabels.add(label);
    pairs.push({ label, value });
  }

  // 两列布局渲染
  const rows: string[] = [];
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i];
    const b = pairs[i + 1];
    if (!b) {
      rows.push(`
        <div class="form-row full">
          <span class="form-label">${a.label}：</span>
          <span class="form-value">${a.value}</span>
        </div>
      `);
    } else {
      rows.push(`
        <div class="grid-row grid-2">
          <div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${a.value}</span>
          </div>
          <div class="form-row">
            <span class="form-label">${b.label}：</span>
            <span class="form-value">${b.value}</span>
          </div>
        </div>
      `);
    }
  }

  return `<div class="section-body">${rows.join('')}</div>`;
}

/**
 * 从 formData 键值对构建结构化的两列表格 HTML
 */
function buildStructuredBodyFromFormData(
  formData: Record<string, string | string[]>,
): string {
  const entries = Object.entries(formData).filter(([, v]) => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== null && String(v).trim() !== '';
  });

  if (entries.length === 0) {
    return '<p class="print-empty">暂无内容</p>';
  }

  // 将 key 转换为可读的标签：驼峰转空格、去除常见前缀
  const keyToLabel = (key: string): string => {
    // 已知的常见字段映射
    const knownMap: Record<string, string> = {
      patientName: '姓名',
      patientNo: '病历号',
      inpatientNo: '住院号',
      outpatientNo: '门诊号',
      gender: '性别',
      age: '年龄',
      birthDate: '出生日期',
      department: '科别',
      dept: '科别',
      ward: '病区',
      bedNo: '床号',
      admissionDate: '入院日期',
      dischargeDate: '出院日期',
      visitDate: '就诊日期',
      issueDate: '开具日期',
      diagnosis: '诊断',
      mainDiagnosis: '主要诊断',
      doctorName: '医师',
      doctor: '医师',
      chiefComplaint: '主诉',
      presentIllness: '现病史',
      pastHistory: '既往史',
      personalHistory: '个人史',
      familyHistory: '家族史',
      physicalExam: '体格检查',
      treatmentPlan: '诊疗计划',
      remark: '备注',
      mrNo: '病历号',
      signDate: '签名日期',
    };
    if (knownMap[key]) return knownMap[key];
    // 驼峰转中文标签：拆成单词
    const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s_]+/);
    return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  };

  const pairs = entries.map(([key, value]) => {
    let v = Array.isArray(value) ? value.join('、') : String(value);
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) {
      v = /T00:00:00/.test(v) ? fmtDate(v) : fmtDateTime(v);
    }
    return {
      label: keyToLabel(key),
      value: v,
      isLong: Array.isArray(value) || String(value).length > 25,
    };
  });

  // 短值两列排布，长值单列
  const rows: string[] = [];
  let i = 0;
  while (i < pairs.length) {
    const a = pairs[i];
    const b = pairs[i + 1];
    if (a.isLong || !b || b.isLong) {
      rows.push(`
        <div class="form-row full">
          <span class="form-label">${a.label}：</span>
          <span class="form-value">${a.value}</span>
        </div>
      `);
      i += 1;
    } else {
      rows.push(`
        <div class="grid-row grid-2">
          <div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${a.value}</span>
          </div>
          <div class="form-row">
            <span class="form-label">${b.label}：</span>
            <span class="form-value">${b.value}</span>
          </div>
        </div>
      `);
      i += 2;
    }
  }

  return `<div class="section-body">${rows.join('')}</div>`;
}

/**
 * 从 formData 提取前 2-3 个有意义的字段值作为列表摘要
 */
function extractFormDataSummary(
  formData: Record<string, string | string[]> | undefined | null,
  maxLen = 60,
): string {
  if (!formData) return '';
  const meaningfulKeys = [
    'diagnosis', 'mainDiagnosis', 'chiefComplaint', 'presentIllness',
    'assessmentResult', 'riskLevel', 'evaluationResult',
    'mainSymptom', 'symptoms', 'complaint',
  ];
  for (const key of meaningfulKeys) {
    const val = formData[key];
    if (val) {
      const str = Array.isArray(val) ? val.join('、') : String(val);
      if (str.trim()) {
        return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
      }
    }
  }
  // 兜底：取第一个非空值
  const entries = Object.entries(formData).filter(([, v]) => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== null && String(v).trim() !== '';
  });
  if (entries.length > 0) {
    const [, firstVal] = entries[0];
    const str = Array.isArray(firstVal) ? firstVal.join('、') : String(firstVal);
    return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
  }
  return '';
}

/**
 * 构建带页眉页脚的完整文档 HTML（通用兜底包装）
 */
function buildHistoryPreviewHtml(
  title: string,
  bodyHtml: string,
  emblemUrl: string,
  hospitalName: string,
  hospitalEnName: string,
  extraOptions?: Partial<{
    patientName: string;
    gender: string;
    age: string;
    department: string;
    ward: string;
    bedNo: string;
    patientNo: string;
    patientNoLabel: string;
    admissionDate: string;
    extraCss: string;
  }>,
): string {
  const opts = extraOptions || {};
  const bodyInner = buildEmrDocPrintHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title,
    titleEn: '',
    patientName: opts.patientName || '',
    gender: opts.gender || '',
    age: opts.age || '',
    department: opts.department || '',
    ward: opts.ward || '',
    bedNo: opts.bedNo || '',
    patientNo: opts.patientNo || '',
    patientNoLabel: opts.patientNoLabel || '病历号',
    admissionDate: opts.admissionDate || '',
    bodyHtml,
  });

  return `
    <!DOCTYPE html>
    <html><head><meta charset="utf-8"/>
    <style>
      ${PRINT_HEADER_CSS}
      ${EMR_SECTION_TITLE_CSS}
      ${SIGNATURE_BLOCK_CSS}
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { background: #fff; }
      body { padding: 20mm; font-family: SimSun, '宋体', serif; font-size: 14px; color: #1a202c; line-height: 1.8; }
      .print-letterhead {
        position: relative;
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
        border-bottom: 1.5px solid #334155;
      }
      .print-header { margin-bottom: 0 !important; }
      .print-header-divider { margin-bottom: 0 !important; }
      .print-body { font-size: 14px; line-height: 1.9; color: #1a202c; margin-top: 14px; }
      .print-pre {
        font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
        font-size: 14px;
        line-height: 1.9;
        color: #1a202c;
        margin: 6px 0;
      }
      .section-body {
        padding: 4px 0 12px;
        page-break-inside: auto;
        break-inside: auto;
        word-break: break-word;
        overflow-wrap: anywhere;
      }
      .form-row {
        display: flex;
        align-items: flex-end;
        margin: 6px 0;
        page-break-inside: auto;
        break-inside: avoid;
      }
      .form-row.full { margin: 8px 0; }
      .form-label {
        white-space: nowrap;
        flex-shrink: 0;
        font-weight: 500;
        color: #000;
        line-height: 26px;
        font-size: 14px;
        font-family: SimSun, 'Songti SC', serif;
      }
      .form-value {
        flex: 1;
        border-bottom: 1px solid #000;
        margin: 0 4px 0 6px;
        min-height: 26px;
        line-height: 26px;
        padding: 0 2px;
        word-break: break-all;
        font-size: 14px;
        font-family: SimSun, 'Songti SC', serif;
        color: #000;
        display: inline-block;
        vertical-align: bottom;
      }
      .form-row.full .form-value {
        border-bottom: 1px solid #000;
        border-top: none;
        border-left: none;
        border-right: none;
        padding: 4px 2px 8px;
        background: #fff;
        min-height: 60px;
        line-height: 1.8;
        white-space: pre-wrap;
        display: block;
      }
      .grid-row { display: grid; gap: 16px 24px; }
      .grid-2 { grid-template-columns: 1fr 1fr; }
      .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
      .print-empty { color: #999; text-align: center; padding: 40px 0; }
      ${opts.extraCss || ''}
    </style>
    </head><body>${bodyInner}</body></html>
  `;
}

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDateTime = (d: Date): string => {
  const datePart = formatDate(d);
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${datePart} ${h}:${min}:${s}`;
};

const formatDateTimeFull = (dtStr: string): string => {
  if (!dtStr) return '';
  const d = new Date(dtStr);
  if (isNaN(d.getTime())) {
    // 尝试直接解析 yyyy-MM-dd HH:mm:ss 格式
    const m = dtStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
    if (m) {
      const y = m[1];
      const mo = String(m[2]).padStart(2, '0');
      const day = String(m[3]).padStart(2, '0');
      const h = String(m[4]).padStart(2, '0');
      const mi = String(m[5]).padStart(2, '0');
      const se = m[6] !== undefined ? String(m[6]).padStart(2, '0') : '00';
      return `${y}-${mo}-${day} ${h}:${mi}:${se}`;
    }
    return dtStr;
  }
  return formatDateTime(d);
};

const splitDateTime = (dtStr: string): { date: string; time: string } => {
  if (!dtStr) return { date: '', time: '' };
  const parts = dtStr.trim().split(/\s+/);
  return {
    date: parts[0] || '',
    time: parts[1] || '00:00',
  };
};

/** 将任意日期时间字符串转为 datetime-local 需要的 YYYY-MM-DDTHH:mm 格式 */
const toDateTimeLocal = (val: string): string => {
  if (!val) return '';
  // 已经是 datetime-local 格式
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(val.trim())) return val.trim();
  const d = new Date(val);
  if (isNaN(d.getTime())) {
    // 尝试解析 YYYY-MM-DD HH:mm(:ss)
    const m = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[\sT]+(\d{1,2}):(\d{1,2})/);
    if (m) {
      return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}T${String(m[4]).padStart(2, '0')}:${String(m[5]).padStart(2, '0')}`;
    }
    // 只有日期没有时间
    const dm = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (dm) {
      return `${dm[1]}-${String(dm[2]).padStart(2, '0')}-${String(dm[3]).padStart(2, '0')}T00:00`;
    }
    return '';
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${h}:${min}`;
};

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

const RELATION_OPTIONS = [
  '本人', '配偶', '父母', '子女', '兄弟姐妹',
  '祖父母', '外祖父母', '孙子女', '其他亲属',
  '法定代理人', '监护人', '代办人', '朋友', '同事', '其他',
];

const formatChineseDate = (dateStr: string): string => {
  if (!dateStr) return '';
  // 已经是中文格式直接返回
  if (/年.*月.*日/.test(dateStr)) return dateStr;
  // yyyy-mm-dd → yyyy年mm月dd日
  const m = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) {
    return `${m[1]}年${m[2].padStart(2, '0')}月${m[3].padStart(2, '0')}日`;
  }
  return dateStr;
};

const formatChineseDateTime = (dtStr: string): string => {
  // 统一改为 yyyy-MM-dd HH:mm:ss 格式
  return formatDateTimeFull(dtStr);
};

const parseChineseDate = (dateStr: string): Date | undefined => {
  if (!dateStr) return undefined;
  // 中文格式
  const m = dateStr.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? undefined : d;
  }
  // ISO / yyyy-mm-dd
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? undefined : d;
};

const PLACEHOLDER_MAP: Record<string, string> = {
  '主诉': '简要描述主要症状及持续时间，如：反复咳嗽咳痰3天，加重伴发热1天',
  '现病史': '起病时间、诱因、主要症状特点、伴随症状、诊治经过、一般情况',
  '既往史': '既往体健/患___病___年。否认高血压、糖尿病、冠心病等慢病。否认肝炎、结核等传染病史。否认手术、外伤史。否认过敏史。',
  '个人史': '生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。',
  '家族史': '父母体健，否认家族性遗传病史、传染病史。',
  '体格检查': '生命体征平稳。皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。',
  '专科情况': '请详细描述专科检查所见',
  '专科检查': '请详细描述专科检查所见',
  '辅助检查': '血常规：\n生化：\n影像学：\n其他：',
  '初步诊断': '1. 主要诊断\n2. 次要诊断',
  '诊断': '1. 主要诊断\n2. 次要诊断',
  '诊疗计划': '1. 进一步检查：\n2. 治疗方案：\n3. 护理措施：',
  '治疗计划': '1. 药物治疗：\n2. 对症支持\n3. 随诊计划：',
  '处理意见': '1. 完善相关检查\n2. 药物治疗\n3. 对症处理\n4. 随诊',
  '病程记录': '记录日期时间\n患者一般情况：\n症状变化：\n治疗措施：\n病情评估：',
  '查房记录': '___医师查房，患者一般情况可/差。查体：___。指示：___。遵嘱执行。',
  '护理记录': '生命体征：T P R BP\n病情观察：\n护理措施：\n效果评价：',
  '同意书': '病情及诊断\n治疗/手术名称\n风险及并发症\n替代方案\n患者意见：',
  '评估': '评估日期：\n评估方法：\n评估结果：\n风险等级：\n干预措施：',
  '医嘱': '1. 护理级别：\n2. 饮食：\n3. 药物治疗：\n4. 检查项目：\n5. 其他处置：',
  '处方': '药品名称 规格\n  用法用量\n  疗程',
  '申请': '申请项目：\n申请理由：\n患者病情摘要：',
  '报告': '检查所见：\n诊断印象：\n建议：',
  '手术': '手术名称：\n麻醉方式：\n手术经过：\n术中情况：',
  '麻醉': '麻醉方式：\n麻醉诱导：\n麻醉维持：\n术中生命体征：',
  '出院': '出院诊断：\n出院情况：\n出院医嘱：\n复诊时间：',
  '死亡': '死亡时间：\n死亡原因：\n死亡诊断：\n抢救经过：',
  '入院': '入院原因：\n入院诊断：\n入院查体：\n诊疗计划：',
  '讨论': '讨论时间：\n主持人：\n参加人员：\n讨论内容：\n总结意见：',
  '会诊': '会诊原因：\n会诊意见：\n处理建议：',
  '转科': '转科原因：\n转科前病情：\n转科后诊断：\n注意事项：',
  '交接班': '患者基本情况：\n目前病情：\n治疗方案：\n注意事项：\n观察重点：',
  '过敏史': '否认食物、药物过敏史。\n如有请填写：过敏原、反应表现、发生时间',
  '用药史': '目前用药：\n1. \n2. \n药物过敏史：',
  '监测': '日期\t时间\t监测项目\t结果\t备注',
  '质控': '检查项目：\n存在问题：\n整改措施：\n整改结果：',
  '随访': '随访日期：\n随访方式：\n随访内容：\n处理意见：\n下次随访：',
  '康复': '康复评估：\n康复目标：\n训练内容：\n注意事项：\n复诊计划：',
  '营养': '营养评估：\n营养诊断：\n营养方案：\n监测指标：',
  '疼痛': '疼痛部位：\n疼痛性质：\n疼痛评分：___分\n疼痛规律：\n处理措施：\n效果评价：',
  '婚育史': '婚姻状况：___  结婚年龄：___岁\n生育史：孕___产___  子女健康：___\n月经史：初潮___岁  周期___天  末次月经：___',
  '月经史': '初潮：___岁  周期：___天  经期：___天\n经量：多/中/少  痛经：有/无  末次月经：___',
  '生育史': '孕次：___  产次：___  现有子女：___人\n避孕方式：',
  '知情告知': '病情介绍：\n治疗方案：\n可能风险：\n患者意见：',
  '病例特点': '1. 患者___（性别/年龄），___起病\n2. 主要临床表现：___\n3. 既往史：___\n4. 体格检查：___\n5. 辅助检查：___',
  '拟诊讨论': '诊断及依据：\n鉴别诊断：\n诊疗计划：',
  '病情告知': '病情诊断：\n严重程度：\n治疗方案：\n预后风险：\n患者/家属意见：',
  '病历摘要': '患者___，性别___，年龄___岁。\n主诉：___\n现病史：___\n既往史：___\n查体：___\n辅助检查：___\n诊断：___',
  '治疗经过': '入院后完善相关检查，予___治疗。\n患者症状逐渐缓解/加重。\n目前病情：___。',
  '诊疗经过': '入院后完善相关检查，明确诊断。\n予___治疗。\n病情变化：___。\n期间行___检查/治疗。',
  '出院情况': '患者一般情况可，生命体征平稳。\n___症状明显缓解/消失。\n查体：___。\n复查___提示___。',
  '出院医嘱': '1. 出院带药：\n2. 休息与活动：\n3. 饮食指导：\n4. 复诊时间：___天后门诊复查\n5. 注意事项：',
  '手术经过': '麻醉成功后，患者取___位，常规消毒铺巾。\n取___切口，逐层切开。\n术中所见：___\n手术操作：___\n术中出血约___ml\n清点无误后逐层缝合。\n术毕安返。标本送病理。',
  '术后诊断': '1. 主要诊断\n2. 病理诊断（待回报）',
  '术前准备': '1. 完善术前检查\n2. 术前讨论已完成\n3. 患者及家属知情同意\n4. 术前禁食水___小时\n5. 备皮、皮试、肠道准备',
  '死亡原因': '直接死因：\n主要死因：\n辅助死因：',
  '死亡诊断': '1. 直接死亡原因\n2. 主要疾病诊断\n3. 其他疾病诊断',
  '上级医师查房意见': '___医师查房，详细询问病史，仔细查体后指示：\n病情评估：\n诊断分析：\n治疗调整：\n注意事项：',
  '讨论意见': '诊断讨论：\n治疗方案讨论：\n预后评估：\n最终决定：',
  '交班小结': '患者___，性别___，年龄___岁，诊断：___。\n目前病情：___\n治疗方案：___\n注意事项：___\n下一班需观察：___',
  '转入诊疗计划': '1. 转入原因：\n2. 转入后诊断：\n3. 诊疗计划：\n4. 护理级别：',
  '阶段小结': '入院日期：\n小结日期：\n住院天数：\n入院诊断：\n目前诊断：\n诊疗经过：\n目前病情：\n下一步诊疗计划：',
  '会诊意见': '会诊时间：\n会诊医师：\n病史特点：\n诊断意见：\n治疗建议：\n注意事项：',
  '健康教育': '疾病知识宣教\n用药指导\n饮食指导\n运动与康复\n复诊与随访\n注意事项与紧急情况处理',
  '护理评估': '一般资料\n健康状况评估\n心理社会评估\n护理体检\n主要护理问题',
  '护理计划': '护理诊断：\n1. \n2. \n护理目标：\n1. \n2. \n护理措施：\n1. \n2. ',
  '培训记录': '培训时间：\n培训主题：\n参加人员：\n培训内容：\n考核结果：',
  '会议记录': '时间：\n地点：\n主持人：\n议题：\n内容：\n决议：',
  '工作总结': '工作概况\n主要完成工作\n存在问题\n下一步计划',
  '手术具体名称': '搜索并选择手术名称，可多选',
  '手术名称': '搜索并选择手术名称，可多选',
  '拟行手术': '搜索并选择手术名称，可多选',
  '特殊检查具体名称': '搜索并选择检查项目名称，可多选',
  '特殊检查名称': '搜索并选择检查项目名称，可多选',
  '检查项目': '搜索并选择检查项目名称，可多选',
  '特殊治疗具体名称': '搜索并选择治疗项目名称，可多选',
  '特殊治疗名称': '搜索并选择治疗项目名称，可多选',
  '患者目前病情': '请输入患者目前病情概述',
  '目前病情': '请输入患者目前病情概述',
  '目前诊断和病情严重程度': '请输入患者目前病情概述，包括主要诊断、严重程度及进展情况',
  '主要症状': '请输入主要症状及持续时间',
  '体征': '请输入生命体征及阳性体征',
  '辅助检查结果': '请输入近期检查结果摘要',
  '拒绝原因详细说明': '请详细说明拒绝/放弃治疗的具体原因',
  '拒绝原因': '请详细说明拒绝/放弃治疗的具体原因',
  '患者声明': '患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担',
  '患者意见': '患者及家属对病情、治疗方案及风险后果已充分了解，自愿同意/拒绝上述治疗，后果自行承担',
  '麻醉方式': '如：全身麻醉、椎管内麻醉、局部浸润麻醉（可搜索选择）',
  '转科原因': '请详细说明转科的原因及依据',
  '营养评估': '评估患者营养状况：身高、体重、BMI、白蛋白、饮食摄入情况等',
  '疼痛评估': '疼痛部位：___\n疼痛性质：___\n疼痛评分：___分（0-10分）\n疼痛规律：___\n影响因素：___',
  '康复计划': '1. 康复目标：\n2. 训练内容：\n3. 训练频率：\n4. 注意事项：\n5. 复诊评估：',
  '用药指导': '1. 药物名称及用法：\n2. 常见不良反应及处理：\n3. 用药注意事项：\n4. 切勿自行增减药量或停药',
  '饮食指导': '1. 饮食类型：普食/半流/流质/低盐/低脂/糖尿病饮食等\n2. 推荐食物：\n3. 禁忌食物：\n4. 进食注意事项：',
  '生命体征': 'T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg',
  '一般检查': '一般情况：神志清楚，精神可，发育正常，营养中等。\n皮肤黏膜：无黄染，无皮疹。\n淋巴结：全身浅表淋巴结未触及肿大。\n头颈部：无畸形，瞳孔等大等圆，对光反射灵敏。颈软，无抵抗。\n胸部：胸廓对称，双肺呼吸音清。心率齐，各瓣膜未闻及杂音。\n腹部：腹软，无压痛、反跳痛，肝脾未触及。\n脊柱四肢：无畸形，活动自如。\n神经系统：生理反射存在，病理反射未引出。',
  '系统检查': '呼吸系统：双肺呼吸音清，未闻及干湿性啰音。\n循环系统：心率齐，各瓣膜听诊区未闻及病理性杂音。\n消化系统：腹软，无压痛、反跳痛，肝脾肋下未触及。\n泌尿系统：双肾区无叩痛。\n神经系统：生理反射存在，病理反射未引出。',
  '鉴别诊断': '1. 鉴别疾病1：鉴别依据___\n2. 鉴别疾病2：鉴别依据___\n3. 鉴别疾病3：鉴别依据___',
  '出院带药': '1. 药品名称 规格 用法用量 疗程\n2. ...',
  '术前诊断': '1. 主要诊断\n2. 次要诊断',
  '术后处理': '1. 监测生命体征\n2. 预防感染\n3. 止痛对症\n4. 伤口护理\n5. 饮食与活动指导',
  '手术指征': '1. 明确诊断：___\n2. 保守治疗无效/效果不佳\n3. 有手术适应症，无明显手术禁忌症\n4. 患者及家属知情同意',
  '手术风险': '1. 麻醉意外、过敏反应、心脑血管意外\n2. 术中出血、损伤周围组织器官\n3. 术后感染、伤口愈合不良\n4. 术后并发症（根据具体手术填写）\n5. 其他不可预知的风险',
};

const KEYWORD_PLACEHOLDERS: [string, string][] = [
  ['手术具体名称', '搜索并选择手术名称，可多选'],
  ['手术名称', '搜索并选择手术名称，可多选'],
  ['拟行手术', '搜索并选择手术名称，可多选'],
  ['特殊检查具体名称', '搜索并选择检查项目名称，可多选'],
  ['特殊检查名称', '搜索并选择检查项目名称，可多选'],
  ['检查项目', '搜索并选择检查项目名称，可多选'],
  ['特殊治疗具体名称', '搜索并选择治疗项目名称，可多选'],
  ['特殊治疗名称', '搜索并选择治疗项目名称，可多选'],
  ['患者目前病情', '请输入患者目前病情概述'],
  ['目前病情', '请输入患者目前病情概述'],
  ['主要症状', '请输入主要症状及持续时间'],
  ['体征', '请输入生命体征及阳性体征'],
  ['辅助检查结果', '请输入近期检查结果摘要'],
  ['拒绝原因详细说明', '请详细说明拒绝/放弃治疗的具体原因'],
  ['拒绝原因', '请详细说明拒绝/放弃治疗的具体原因'],
  ['患者声明', '患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担'],
  ['主诉', '简要描述主要症状及持续时间'],
  ['现病史', '起病时间、诱因、主要症状、伴随症状、诊治经过、一般情况'],
  ['既往史', '否认高血压、糖尿病、冠心病等慢病。否认传染病史、手术外伤史、过敏史。'],
  ['个人史', '生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。'],
  ['家族史', '父母体健，否认家族性遗传病史、传染病史。'],
  ['体格检查', '生命体征平稳。全身皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。'],
  ['专科', '请详细描述专科检查所见'],
  ['辅助检查', '相关检查结果：\n血常规：\n生化：\n影像学：\n其他：'],
  ['初步诊断', '1. 主要诊断\n2. 次要诊断'],
  ['诊断意见', '1. \n2. '],
  ['诊疗计划', '1. 进一步检查：\n2. 治疗方案：\n3. 护理措施：'],
  ['治疗计划', '1. 药物治疗：\n2. 对症支持\n3. 随诊计划：'],
  ['处理意见', '1. 完善相关检查\n2. 药物治疗\n3. 对症处理\n4. 随诊'],
  ['病程记录', '记录日期时间\n患者一般情况：\n症状变化：\n治疗措施：\n病情评估：'],
  ['查房记录', '___医师查房，患者一般情况。查体：___。指示：___。'],
  ['护理记录', '生命体征：T P R BP\n病情观察：\n护理措施：\n效果评价：'],
  ['同意书', '病情及诊断\n治疗/手术名称\n风险及并发症\n替代方案\n患者意见'],
  ['评估', '评估日期：\n评估方法：\n评估结果：\n风险等级：\n干预措施：'],
  ['记录', '时间：\n内容：\n签名：'],
  ['医嘱', '1. 护理级别：\n2. 饮食：\n3. 药物治疗：\n4. 检查项目：\n5. 其他处置：'],
  ['处方', '药品名称 规格\n  用法用量\n  疗程'],
  ['申请', '申请项目：\n申请理由：\n患者病情摘要：'],
  ['报告', '检查所见：\n诊断印象：\n建议：'],
  ['手术', '手术名称：\n麻醉方式：\n手术经过：\n术中情况：'],
  ['麻醉', '麻醉方式：\n麻醉诱导：\n麻醉维持：\n术中生命体征：'],
  ['出院', '出院诊断：\n出院情况：\n出院医嘱：\n复诊时间：'],
  ['死亡', '死亡时间：\n死亡原因：\n死亡诊断：\n抢救经过：'],
  ['入院', '入院原因：\n入院诊断：\n入院查体：\n诊疗计划：'],
  ['讨论', '讨论时间：\n主持人：\n参加人员：\n讨论内容：\n总结意见：'],
  ['会诊', '会诊原因：\n会诊意见：\n处理建议：'],
  ['转科', '转科原因：\n转科前病情：\n转科后诊断：\n注意事项：'],
  ['交接班', '患者基本情况：\n目前病情：\n治疗方案：\n注意事项：\n观察重点：'],
  ['过敏', '否认食物、药物过敏史。\n如有请填写：过敏原、反应表现、发生时间'],
  ['用药', '目前用药：\n1. \n2. \n药物过敏史：'],
  ['监测', '日期\t时间\t监测项目\t结果\t备注'],
  ['质控', '检查项目：\n存在问题：\n整改措施：\n整改结果：'],
  ['培训', '培训主题：\n培训时间：\n参加人员：\n培训内容：\n考核结果：'],
  ['会议', '时间：\n地点：\n主持人：\n议题：\n内容：\n决议：'],
  ['总结', '工作概况\n主要成果\n存在问题\n下一步计划'],
  ['随访', '随访日期：\n随访方式：\n随访内容：\n处理意见：\n下次随访：'],
  ['教育', '疾病知识\n用药指导\n饮食指导\n注意事项\n复诊安排'],
  ['康复', '康复评估：\n康复目标：\n训练内容：\n注意事项：\n复诊计划：'],
  ['营养', '营养评估：\n营养诊断：\n营养方案：\n监测指标：'],
  ['疼痛', '疼痛部位：\n疼痛性质：\n疼痛评分：___分\n疼痛规律：\n处理措施：\n效果评价：'],
  ['告知', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['知情', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['病情', '患者目前病情：\n主要症状：\n体征：\n辅助检查结果：'],
  ['病史', '患者___（性别/年龄），___起病，___病程。\n主要症状：___\n既往史：___'],
  ['病例特点', '1. 一般情况：性别、年龄、职业\n2. 主诉及主要症状\n3. 既往史要点\n4. 体格检查阳性发现\n5. 辅助检查重要结果'],
  ['拟诊讨论', '诊断及依据：\n鉴别诊断：\n诊疗计划：'],
  ['用药指导', '1. 药物名称及用法用量\n2. 常见不良反应及处理\n3. 注意事项\n4. 切勿自行增减药量或停药'],
  ['饮食指导', '1. 饮食类型：普食/半流/低盐/低脂等\n2. 推荐食物\n3. 禁忌食物\n4. 进食注意事项'],
  ['生命体征', 'T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg'],
];

// 医院表头：横排居中布局（全站统一）
// 第一行：院徽 + 中文院名 + 英文院名（中文在上英文在下，整体居中）
// 第二行：文书标题，居中
// 第三行：患者信息行（左右分布）+ 上下横线
function HospitalHeader({
  hospitalName,
  hospitalEnName,
  title,
  titleColor = '#000',
  patientInfo,
  showPatientInfo = true,
}: {
  hospitalName: string;
  hospitalEnName: string;
  title: string;
  titleColor?: string;
  patientInfo?: {
    department?: string;
    ward?: string;
    bedNo?: string;
    inpatientNo?: string;
    patientName?: string;
    gender?: string;
    age?: string;
    admissionDate?: string;
  };
  showPatientInfo?: boolean;
}) {
  return (
    <div className="relative mb-2" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>

      {/* 第一行：院徽 + 中英文院名（整体水平居中，院徽与文字块垂直居中） */}
      <div className="flex items-center justify-center gap-2" style={{ minHeight: '67px' }}>
        <Image
          src={hospitalEmblem}
          alt="医院院徽"
          className="rounded-full object-cover flex-shrink-0"
          style={{ height: '67px', width: '67px', display: 'block', backgroundColor: 'transparent' }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            justifyContent: 'center',
            width: '420px',
            minWidth: '420px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: 700,
              letterSpacing: '2px',
              lineHeight: 1.25,
              fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '30px',
            }}
          >
            {hospitalName}
          </div>
          <div
            style={{
              fontSize: '13px',
              marginTop: '4px',
              fontFamily: "'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif",
              fontStyle: 'italic',
              fontWeight: 600,
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-word',
              letterSpacing: '1.5px',
              wordSpacing: '0.18em',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '18px',
            }}
          >
            {hospitalEnName}
          </div>
        </div>
      </div>

      {/* 第二行：文书标题（在横线上方，紧贴院名下方） */}
      <div
        className="font-bold text-center mx-auto"
        style={{
          fontSize: '20px',
          letterSpacing: '0.15em',
          lineHeight: 1.3,
          color: titleColor,
          fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
          paddingTop: '10px',
          paddingBottom: '6px',
        }}
      >
        {title}
      </div>

      {/* 第三行：横线分隔 */}
      <div style={{ borderBottom: '1.5px solid #000', marginBottom: '8px' }} />

      {/* 第四行：患者信息行（4列等分，上下不超横线范围） */}
      {patientInfo && showPatientInfo && (
        <div
          style={{
            width: '100%',
            padding: '0 2px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '4px 16px',
              fontSize: '12px',
              fontFamily: 'SimSun, "宋体", serif',
              color: '#000',
              width: '100%',
              lineHeight: '1.6',
            }}
          >
            <PatientInfoItem label="姓名" value={patientInfo.patientName} />
            <PatientInfoItem label="性别" value={patientInfo.gender} />
            <PatientInfoItem label="年龄" value={patientInfo.age ? `${patientInfo.age}岁` : ''} />
            <PatientInfoItem label="科别" value={patientInfo.department} />
            <PatientInfoItem label="病区" value={patientInfo.ward} />
            <PatientInfoItem label="床号" value={patientInfo.bedNo} />
            <PatientInfoItem label="住院号" value={patientInfo.inpatientNo} />
            <PatientInfoItem label="入院日期" value={patientInfo.admissionDate ? formatDateTimeFull(patientInfo.admissionDate).replace(/:\d{2}$/, '') : ''} />
          </div>
        </div>
      )}
    </div>
  );
}

function PatientInfoItem({ label, value, labelWidth = '4em' }: { label: string; value?: string; labelWidth?: string }) {
  return (
    <div className="flex items-baseline" style={{ flex: '1 1 calc(25% - 12px)', minWidth: 0 }}>
      <span style={{
        display: 'inline-block',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        fontSize: '12px',
        textAlign: 'left',
        verticalAlign: 'baseline',
      }}>{label}：</span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          borderBottom: '1px solid #94a3b8',
          padding: '0 4px',
          lineHeight: '1.6',
          textAlign: 'center',
          fontSize: '12px',
          minHeight: '22px',
          wordBreak: 'break-all',
          overflowWrap: 'break-word',
        }}
      >
        {value || ''}
      </span>
    </div>
  );
}

function getFieldPlaceholder(label: string, section?: string): string {
  if (!label) return '';
  // 1. 精确匹配优先（PLACEHOLDER_MAP 已按完整 label 匹配）
  if (PLACEHOLDER_MAP[label]) return PLACEHOLDER_MAP[label];
  // 2. 关键词模糊匹配（按数组顺序，更具体的关键词排在前面）
  for (const [keyword, template] of KEYWORD_PLACEHOLDERS) {
    if (label.includes(keyword)) return template;
  }
  // 3. 兜底
  return section ? `请输入${section}相关${label}内容` : `请输入${label}内容`;
}

function isConsentTemplate(template: DocTemplate): boolean {
  if (template.cat && (template.cat.includes('知情') || template.cat.includes('同意'))) {
    return true;
  }
  if (/知情|同意书|告知书/.test(template.name)) {
    return true;
  }
  return false;
}

export default function DocFormPage() {
  const { docId, recordId } = useParams<{ docId: string; recordId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const listPath = (() => {
    const path = location.pathname;
    if (path.startsWith('/hospital/emr/')) {
      if (path.includes('/outpatient-docs/')) return '/hospital/emr/outpatient-docs';
      if (path.includes('/inpatient-docs/')) return '/hospital/emr/inpatient-docs';
      if (path.includes('/specialty-docs/')) return '/hospital/emr/specialty-docs';
      if (path.includes('/consent-docs/')) return '/hospital/emr/consent-docs';
      if (path.includes('/orders-docs/')) return '/hospital/emr/orders-docs';
      return '/hospital/emr/center';
    }
    if (path.startsWith('/hospital/nis/')) return '/hospital/nis/nursing-docs';
    if (path.startsWith('/hospital/or/')) return '/hospital/or/surgery-docs';
    return '/hospital/emr/center';
  })();
  const printRef = useRef<HTMLDivElement>(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [viewStamped, setViewStamped] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);
  const [exportImageLoading, setExportImageLoading] = useState(false);
  const [exportTemplateLoading, setExportTemplateLoading] = useState(false);
  const a4ContentRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef<boolean>(true);
  const exportAbortRef = useRef<{ cancelled: boolean } | null>(null);
  const printCooldownRef = useRef<boolean>(false);

  // 组件挂载/卸载标记，防止异步操作中对已卸载组件 setState
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // 取消进行中的导出操作
      if (exportAbortRef.current) {
        exportAbortRef.current.cancelled = true;
        exportAbortRef.current = null;
      }
    };
  }, []);

  // 打开查看弹窗时，从 localStorage 读取盖章状态
  const template = docTemplates.find(
    (t: DocTemplate) => t.id === Number(docId)
  );
  const isStampEnabled = template ? STAMP_ENABLED_TEMPLATE_IDS.includes(template.id) : false;
  const hasRichTemplate = !!(template && resolveRichTemplate(template.id));

  const [record, setRecord] = useState<DocRecord | null>(null);
  const [richHtml, setRichHtml] = useState<string>('');
  const [useRichMode, setUseRichMode] = useState<boolean>(false);

  useEffect(() => {
    if (showViewDialog && record) {
      try {
        const saved = localStorage.getItem(`emr_stamp_status_${record.id}`);
        setViewStamped(saved === '1');
      } catch { /* ignore */ }
    }
  }, [showViewDialog, record]);

  useEffect(() => {
    if (!showViewDialog || !record || useRichMode) return;
    if (!a4ContentRef.current) return;
    const container = a4ContentRef.current;
    container.innerHTML = '';

    const html = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && viewStamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    const measureWrap = document.createElement('div');
    measureWrap.style.cssText = [
      'position: fixed',
      'left: -9999px',
      'top: 0',
      'width: 794px',
      'visibility: hidden',
      'pointer-events: none',
    ].join(';');
    measureWrap.innerHTML = html;
    document.body.appendChild(measureWrap);

    const contentEl = measureWrap.querySelector('div[style*="position:relative"]') as HTMLElement | null
      || measureWrap.querySelector('div') as HTMLElement | null;
    if (!contentEl) {
      document.body.removeChild(measureWrap);
      return;
    }

    import('@client/src/utils/export-a4-image')
      .then(({ paginateByLines, addPageFooters }) => {
        const pages = paginateByLines(
          contentEl,
          56,
          40,
          60,
          1123,
        );
        if (pageNumberEnabled) {
          addPageFooters(pages);
        }
        pages.forEach((page) => {
          page.style.cssText += ';box-shadow:0 4px 20px rgba(0,0,0,0.12);flex-shrink:0;';
          container.appendChild(page);
        });
      })
      .catch((err) => {
        logger.error('A4分页渲染失败', err);
        container.innerHTML = html;
      })
      .finally(() => {
        if (measureWrap.parentNode) {
          document.body.removeChild(measureWrap);
        }
      });
  }, [showViewDialog, record, useRichMode, viewStamped, template, hospitalName, hospitalEnName, isStampEnabled, hospitalStampImg]);

  const [recordLoading, setRecordLoading] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState(true);
  const [historyCollapsed, setHistoryCollapsed] = useState(false);
  // 全量历史文书（右侧面板用，按组分）
  const [historyGroups, setHistoryGroups] = useState<PatientHistoryGroups>({
    inpatient: [],
    outpatient: [],
    leke: [],
    past: [],
  });
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  // 患者主索引模式下的历史文书（后端聚合，扁平数组）
  const [patientKeyHistory, setPatientKeyHistory] = useState<PatientHistoryItemShared[]>([]);
  const [historySearch, setHistorySearch] = useState<string>('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<HistoryDocType, boolean>>({
    inpatient: false,
    outpatient: false,
    leke: false,
    past: false,
  });
  // patientKey 模式下按 docCategory 分组的折叠状态
  const [collapsedCategoryGroups, setCollapsedCategoryGroups] = useState<Record<string, boolean>>({
    '住院文书': false,
    '病程记录': false,
    '门诊文书': false,
    '知情同意书': false,
    '申请单据': false,
    '量表报告': false,
    '其他': false,
  });
  // 历史面板：选中文书 id（用于右侧 A4 预览）
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  // 历史面板：文书类型筛选
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('all');
  // 历史面板：时间排序（desc=最新在前，asc=最早在前）
  const [historySortOrder, setHistorySortOrder] = useState<'desc' | 'asc'>('desc');
  // 历史预览：A4 真实渲染相关状态
  const [historyPreviewDoc, setHistoryPreviewDoc] = useState<DocRecord | null>(null);
  const [historyPreviewHtml, setHistoryPreviewHtml] = useState<string>('');
  const [historyPreviewLoading, setHistoryPreviewLoading] = useState<boolean>(false);
  const [historyPreviewError, setHistoryPreviewError] = useState<string>('');
  // 历史文书 A4 全屏查看弹窗
  const [historyViewOpen, setHistoryViewOpen] = useState<boolean>(false);
  const [historyViewItemId, setHistoryViewItemId] = useState<string | null>(null);
  const [historyViewHtml, setHistoryViewHtml] = useState<string>('');
  const [historyViewLoading, setHistoryViewLoading] = useState<boolean>(false);
  const [historyViewTitle, setHistoryViewTitle] = useState<string>('');
  // 历史文书 formData 缓存（用于列表摘要）
  const [historyFormDataCache, setHistoryFormDataCache] = useState<
    Map<string, Record<string, string | string[]>>
  >(new Map());
  // 病程记录内容缓存（用于列表摘要，避免重复请求）
  const [progressContentCache, setProgressContentCache] = useState<
    Map<string, { content: string; doctorName?: string; noteTime?: string; title?: string }>
  >(new Map());
  // 查看弹窗内参考资料抽屉
  const [showViewReference, setShowViewReference] = useState(false);
  const historyPanelRef = useRef<HTMLDivElement>(null);
  const historyPreviewRef = useRef<HTMLDivElement>(null);
  const historyIframeRef = useRef<HTMLIFrameElement>(null);
  const [historyIframeHeight, setHistoryIframeHeight] = useState<number>(1123);
  // 记录历史面板打开前最后聚焦的输入元素，用于插入到光标处
  const lastFocusedInputRef = useRef<HTMLElement | null>(null);
  // 富文本最后 Range 持久化（解决点击按钮抢焦点导致 range 丢失）
  const savedRangeRef = useRef<{ el: HTMLElement; range: Range } | null>(null);
  // textarea 最后选区持久化
  const savedTextareaRef = useRef<{ el: HTMLTextAreaElement; start: number; end: number } | null>(null);
  // 抽屉宽度持久化
  const [historyDrawerWidth, setHistoryDrawerWidth] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('emr-history-panel-width');
      if (saved) {
        const n = Number(saved);
        if (n >= 500 && n <= 1000) return n;
      }
    } catch {
      // ignore
    }
    return 720;
  });
  const [contextPatient, setContextPatient] = useEmrPatientSafe();

  // ===== 多标签页集成 =====
  const tabsCtx = useDocTabsSafe();
  const tabId = template && recordId ? `${template.id}_${recordId}` : '';
  const basePath = listPath;

  // 挂载时注册标签页
  useEffect(() => {
    if (!tabsCtx || !template || !recordId || !tabId) return;
    tabsCtx.openTab({
      id: tabId,
      templateId: template.id,
      recordId,
      title: template.name,
      category: template.cat,
      basePath,
    });
    return () => {
      // 卸载时不自动关闭，保留标签；草稿由 beforeunload 保存
    };
  }, [tabsCtx, template?.id, recordId, tabId, basePath]);

  // 患者身份字段 key 列表（草稿恢复时排除，以当前 contextPatient 为准）
  const PATIENT_IDENTITY_KEYS = [
    'patientId', 'patientName', 'patientNo', 'inpatientNo', 'outpatientNo',
    'gender', 'sex', 'age', 'deptName', 'wardName', 'bedNo',
    'idCard', 'phone', 'address', 'department', 'ward', 'admissionDate',
  ];

  /**
   * 将患者身份字段回填到 formData 中，
   * 与 createNewRecord 和 handlePatientChange 中的回填逻辑保持一致。
   * 返回新的 formData（不修改原对象）。
   */
  const backfillPatientFields = (
    baseFormData: Record<string, string | string[]>,
    patient: Patient | null,
  ): Record<string, string | string[]> => {
    if (!patient) {
      const cleared: Record<string, string | string[]> = { ...baseFormData };
      PATIENT_IDENTITY_KEYS.forEach((k) => { cleared[k] = ''; });
      return cleared;
    }
    return {
      ...baseFormData,
      patientName: patient.name,
      idCard: patient.idCard || '',
      patientNo: patient.patientNo || '',
      gender: patient.gender || '',
      age: patient.age ? String(patient.age) : '',
      phone: patient.phone || '',
      address: patient.address || '',
      department: patient.department || '',
      bedNo: patient.bedNo || '',
      ward: (patient as { ward?: string })?.ward || '',
      inpatientNo: (patient as { inpatientNo?: string })?.inpatientNo || '',
      admissionDate: (patient as { admissionDate?: string })?.admissionDate || '',
    };
  };

  // 从草稿恢复数据（仅在记录加载完成后、且是新建或有草稿的情况）
  const draftRestoredRef = useRef<boolean>(false);
  useEffect(() => {
    if (!tabsCtx || !record || !tabId || draftRestoredRef.current) return;
    const draft = tabsCtx.getDraft(tabId);
    if (draft && draft.formData) {
      // 恢复表单字段草稿
      setRecord((prev) => {
        if (!prev) return prev;
        let mergedFormData = { ...prev.formData, ...draft.formData } as Record<string, string | string[]>;
        // 新建模式 + 当前有上下文患者：排除草稿中的患者身份字段，以最新 contextPatient 为准
        const isNew = recordId === 'new' || !prev.id || prev.status === 'draft';
        if (isNew && contextPatient) {
          const draftWithoutPatient: Record<string, string | string[]> = {};
          for (const [k, v] of Object.entries(draft.formData as Record<string, string | string[]>)) {
            if (!PATIENT_IDENTITY_KEYS.includes(k)) {
              draftWithoutPatient[k] = v;
            }
          }
          mergedFormData = backfillPatientFields(
            { ...prev.formData, ...draftWithoutPatient } as Record<string, string | string[]>,
            contextPatient,
          );
          return {
            ...prev,
            patientId: contextPatient.id,
            patientName: contextPatient.name,
            formData: mergedFormData,
          };
        }
        return {
          ...prev,
          formData: mergedFormData,
        };
      });
      // 恢复富文本草稿
      if (useRichMode && typeof draft.richHtml === 'string' && draft.richHtml) {
        setRichHtml(draft.richHtml);
      }
      // 标记为脏
      tabsCtx.setTabDirty(tabId, true);
    }
    draftRestoredRef.current = true;
  }, [tabsCtx, record?.id, tabId, useRichMode, contextPatient, recordId]);

  // 页面卸载/切换前保存草稿
  useEffect(() => {
    if (!tabsCtx || !tabId) return;

    const handleBeforeUnload = (): void => {
      if (!record) return;
      const tab = tabsCtx.tabs.find((t) => t.id === tabId);
      if (!tab?.isDirty) return;
      tabsCtx.saveDraft(tabId, {
        formData: record.formData as Record<string, unknown>,
        richHtml: useRichMode ? richHtml : undefined,
      });
    };

    // 监听 beforeunload（刷新/关闭页面）
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      handleBeforeUnload();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [tabsCtx, tabId, record, useRichMode, richHtml]);

  // ===== 多标签页集成结束 =====
  const [firstCourseRecord, setFirstCourseRecord] = useState<DocRecord | null>(null);
  const [firstCourseLoading, setFirstCourseLoading] = useState<boolean>(false);
  const [pageNumberEnabled, setPageNumberEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (!template || template.id !== 17 || !record?.patientId) {
      setFirstCourseRecord(null);
      return;
    }
    let cancelled = false;
    setFirstCourseLoading(true);
    getDocHistory(16, record.patientId)
      .then((list: DocRecord[]) => {
        if (cancelled) return;
        const inpatientNo = record.formData?.inpatientNo || record.formData?.patientNo;
        let matched: DocRecord | null = null;
        if (inpatientNo && String(inpatientNo).trim()) {
          matched = list.find((r: DocRecord) => {
            const ri = r.formData?.inpatientNo || r.formData?.patientNo;
            return ri && String(ri).trim() === String(inpatientNo).trim();
          }) || null;
        }
        if (!matched && list.length > 0) {
          matched = list[0];
        }
        setFirstCourseRecord(matched);
      })
      .catch(() => {
        if (!cancelled) setFirstCourseRecord(null);
      })
      .finally(() => {
        if (!cancelled) setFirstCourseLoading(false);
      });
    return () => { cancelled = true; };
  }, [template, record?.patientId, record?.formData?.inpatientNo, record?.formData?.patientNo]);

  useEffect(() => {
    if (!template) return;
    let cancelled = false;

    async function loadRecord() {
      if (recordId && recordId !== 'new') {
        try {
          const existing = await getDocRecord(recordId);
          if (cancelled) return;
          if (existing) {
            setRecord(existing);
            // 如果记录有关联患者，同步到 context（确保 PatientSelect 能正确展示，校验状态与记录一致）
            if (existing.patientId && contextPatient?.id !== existing.patientId) {
              setContextPatient({
                id: existing.patientId,
                name: existing.patientName || '',
                patientNo: String(existing.formData.patientNo || ''),
                gender: (String(existing.formData.gender || '') as '男' | '女' | '其他') || '男',
                age: existing.formData.age ? Number(existing.formData.age) : 0,
                phone: String(existing.formData.phone || ''),
                idCard: String(existing.formData.idCard || ''),
                address: String(existing.formData.address || ''),
                department: String(existing.formData.department || ''),
                bedNo: String(existing.formData.bedNo || ''),
                patientType: '',
                diagnosis: '',
              });
            }
            setRecordLoading(false);
            return;
          }
        } catch {
          // 加载失败，走新建流程
        }
      }
      // 新建记录
      const newRec = createNewRecord(template.id, template.name);
      const now = new Date();
      const dateNow = formatDate(now);
      const dateTimeNow = formatDateTime(now).slice(0, 16); // YYYY-MM-DD HH:mm
      template.fields.forEach((f: DocField) => {
        if (f.type === 'date' && !newRec.formData[f.key]) {
          // 含时间的字段填完整日期时间，纯日期字段只填日期
          const isDateTime = /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(f.key) || /时间|时刻/.test(f.label);
          newRec.formData[f.key] = isDateTime ? dateTimeNow : dateNow;
        }
        // 入院次数默认为第1次
        if (f.key === 'admissionCount' && !newRec.formData[f.key]) {
          newRec.formData[f.key] = '1';
        }
      });
      if (contextPatient) {
        newRec.patientId = contextPatient.id;
        newRec.patientName = contextPatient.name;
        newRec.formData = {
          ...newRec.formData,
          patientName: contextPatient.name,
          idCard: contextPatient.idCard || '',
          patientNo: contextPatient.patientNo || '',
          gender: contextPatient.gender || '',
          age: contextPatient.age ? String(contextPatient.age) : '',
          phone: contextPatient.phone || '',
          address: contextPatient.address || '',
          department: contextPatient.department || '',
          bedNo: contextPatient.bedNo || '',
          ward: (contextPatient as { ward?: string })?.ward || '',
          inpatientNo: (contextPatient as { inpatientNo?: string })?.inpatientNo || '',
          admissionDate: (contextPatient as { admissionDate?: string })?.admissionDate || '',
        };
      }
      setRecord(newRec);
      setRecordLoading(false);
    }

    loadRecord();
    return () => { cancelled = true; };
  }, [template, recordId, contextPatient, setContextPatient]);

  // 新建模式下：监听 contextPatient 变化，自动回填患者身份字段
  // 只回填患者字段，不覆盖用户已填写的其他内容
  useEffect(() => {
    if (!record || recordId !== 'new') return;
    // 如果记录已有患者且与 contextPatient 一致，跳过（避免初次加载时的重复回填）
    if (record.patientId && contextPatient && record.patientId === contextPatient.id) return;
    // 没有 contextPatient 时不处理
    if (!contextPatient) return;

    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        patientId: contextPatient.id,
        patientName: contextPatient.name,
        formData: backfillPatientFields(
          prev.formData as Record<string, string | string[]>,
          contextPatient,
        ),
      };
    });

    // 富文本模式：同步更新富文本中的患者占位符
    if (useRichMode && richHtml) {
      setRichHtml((prevHtml: string) => {
        let html = prevHtml;
        const updates: Record<string, string> = {
          patientName: contextPatient.name,
          gender: contextPatient.gender || '',
          age: contextPatient.age ? String(contextPatient.age) : '',
          department: contextPatient.department || '',
          bedNo: contextPatient.bedNo || '',
          ward: (contextPatient as { ward?: string })?.ward || '',
          inpatientNo: (contextPatient as { inpatientNo?: string })?.inpatientNo || '',
          patientNo: contextPatient.patientNo || '',
          phone: contextPatient.phone || '',
          idCard: contextPatient.idCard || '',
          address: contextPatient.address || '',
        };
        for (const [k, v] of Object.entries(updates)) {
          if (v) {
            const re = new RegExp(
              `(<span[^>]*class="field-placeholder"[^>]*data-field="${k}"[^>]*>)[^<]*(</span>)`,
              'gi',
            );
            html = html.replace(re, `$1${v}$2`);
          }
        }
        return html;
      });
    }
  }, [contextPatient?.id]);

  // 富文本编辑器字段分组（按 section 分组，供字段面板使用）
  const fieldGroupsForEditor = useMemo<Array<{ group: string; fields: Array<{ key: string; label: string }> }>>(() => {
    if (!template) return [];
    const groups: Array<{ group: string; fields: Array<{ key: string; label: string }> }> = [];
    const groupMap = new Map<string, Array<{ key: string; label: string }>>();
    for (const f of template.fields) {
      const g = f.section || '其他';
      if (!groupMap.has(g)) {
        const arr: Array<{ key: string; label: string }> = [];
        groupMap.set(g, arr);
        groups.push({ group: g, fields: arr });
      }
      groupMap.get(g)!.push({ key: f.key, label: f.label });
    }
    return groups;
  }, [template]);

  useEffect(() => {
    if (!record || !template) return;
    const tpl = resolveRichTemplate(template.id);
    // 默认所有文书模板使用富文本模式（大编辑器模式）
    // 仅明确标记为表单式的模板使用字段表单模式
    // 处方类、检验申请单等结构化表格文书保留表单模式
    const FORM_ONLY_TEMPLATE_IDS = ['54', '55', '416'];
    const isRich = !!tpl && !FORM_ONLY_TEMPLATE_IDS.includes(String(template.id));
    setUseRichMode(isRich);
    if (isRich && tpl) {
      const savedRich = typeof record.formData.richContent === 'string' ? record.formData.richContent : '';
      if (savedRich && savedRich.trim().length > 0) {
        setRichHtml(savedRich);
      } else {
        let html = tpl as string;
        const patientMap: Record<string, string> = {
          patientName: record.patientName || String(record.formData.patientName || ''),
          gender: String(record.formData.gender || ''),
          age: record.formData.age ? String(record.formData.age) : '',
          department: String(record.formData.department || record.formData.dept || ''),
          ward: String(record.formData.ward || ''),
          bedNo: String(record.formData.bedNo || ''),
          inpatientNo: String(record.formData.inpatientNo || record.formData.patientNo || ''),
          patientNo: String(record.formData.patientNo || ''),
          phone: String(record.formData.phone || ''),
          idCard: String(record.formData.idCard || ''),
          address: String(record.formData.address || ''),
        };
        for (const [k, v] of Object.entries(patientMap)) {
          if (v) {
            const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${k}"[^>]*>)[^<]*(</span>)`, 'gi');
            html = html.replace(re, `$1${v}$2`);
          }
        }
        const today = formatDate(new Date());
        const nowDateTime = formatDateTime(new Date()).slice(0, 16); // YYYY-MM-DD HH:mm
        // 纯日期字段（只有日期，无时间）
        const dateOnlyFields = ['birthDate', 'visitDate', 'admissionDate', 'dischargeDate', 'issueDate', 'summaryDate', 'consultDate', 'assessmentDate', 'signDate', 'diagnosisDate', 'qcDate', 'shiftDate', 'transferDate', 'discussionDate', 'deathDate', 'surgeryDate', 'requestDate', 'checkDate', 'restStartDate', 'restEndDate', 'lastVisitDate', 'followUpDate', 'roundsDate', 'handoverDate', 'reportDate', 'reviewDate', 'planDate', 'noticeDate', 'prescriptionDate'];
        // 日期+时间字段
        const datetimeFields = ['recordDate', 'recordTime', 'recordDateTime', 'visitDateTime', 'arrivalTime', 'admissionTime', 'dischargeTime', 'startTime', 'endTime', 'operationTime', 'anesthesiaStartTime', 'anesthesiaEndTime', 'surgeryStartTime', 'surgeryEndTime', 'discussionDateTime', 'createTime', 'updateTime', 'submitTime'];

        // 智能判断：优先用 template 字段的 label 来识别类型
        if (template?.fields) {
          for (const f of template.fields) {
            if (f.type === 'date' && f.key) {
              const isDt = /time|时间|时刻|startTime|endTime|recordTime|DateTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(f.key) || /时间|时刻/.test(f.label || '');
              if (isDt) {
                if (!datetimeFields.includes(f.key)) datetimeFields.push(f.key);
              } else {
                if (!dateOnlyFields.includes(f.key)) dateOnlyFields.push(f.key);
              }
            }
          }
        }
        for (const df of dateOnlyFields) {
          const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${df}"[^>]*>)[^<]*(</span>)`, 'gi');
          if (re.test(html)) {
            html = html.replace(re, `$1${today}$2`);
          }
        }
        for (const df of datetimeFields) {
          const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${df}"[^>]*>)[^<]*(</span>)`, 'gi');
          if (re.test(html)) {
            html = html.replace(re, `$1${nowDateTime}$2`);
          }
        }
        setRichHtml(html);
      }
    }
  }, [record?.id, template?.id]);

  // 富文本模式下：中英文标题等宽调整
  // 使用 MutationObserver 监听编辑器内容变化，自动调整英文标题字间距匹配中文宽度
  useEffect(() => {
    if (!useRichMode || !richHtml) return;

    const fitSectionTitles = (): void => {
      const root = document.getElementById('docform-editor-root');
      if (!root) return;
      const titles = root.querySelectorAll<HTMLElement>('.emr-section-title');
      titles.forEach((title) => {
        const cnEl = title.querySelector<HTMLElement>('.emr-section-title-cn');
        const enEl = title.querySelector<HTMLElement>('.emr-section-title-en');
        if (!cnEl || !enEl) return;
        const targetW = cnEl.offsetWidth;
        enEl.style.letterSpacing = '0';
        enEl.style.transform = 'none';
        enEl.style.fontSize = '';
        const enW = enEl.offsetWidth;
        const text = enEl.textContent || '';
        const gaps = text.length - 1;
        const fontSize = parseFloat(window.getComputedStyle(enEl).fontSize) || 11;
        const minLs = -fontSize * 0.2;
        if (gaps > 0 && enW > 0 && targetW > 0) {
          const diff = targetW - enW;
          const ls = diff / gaps;
          if (ls >= minLs) {
            enEl.style.letterSpacing = `${ls}px`;
            enEl.style.fontSize = `${fontSize}px`;
          } else {
            // 负字距到 -0.2em 仍压不下 → 缩小字号保证等宽
            const maxCompress = enW + minLs * gaps;
            const scale = targetW / maxCompress;
            enEl.style.fontSize = `${fontSize * scale}px`;
            enEl.style.letterSpacing = `${minLs * scale}px`;
          }
        }
      });
    };

    // 初始调整 + 字体加载后再调整
    fitSectionTitles();
    const fontPromise = document.fonts?.ready ?? Promise.resolve();
    fontPromise.catch(() => { /* ignore */ }).finally(() => {
      requestAnimationFrame(() => fitSectionTitles());
      setTimeout(() => fitSectionTitles(), 300);
    });

    // 监听编辑器内容变化
    const root = document.getElementById('docform-editor-root');
    if (!root) return;
    const observer = new MutationObserver(() => {
      requestAnimationFrame(() => fitSectionTitles());
    });
    const paperPage = root.querySelector('.a4-paper');
    if (paperPage) {
      observer.observe(paperPage, { childList: true, subtree: true, characterData: true });
    } else {
      // paper-page 可能还没渲染，延迟再试
      const timeoutId = window.setTimeout(() => {
        const pp = root.querySelector('.a4-paper');
        if (pp) observer.observe(pp, { childList: true, subtree: true, characterData: true });
        fitSectionTitles();
      }, 100);
      return () => {
        observer.disconnect();
        clearTimeout(timeoutId);
      };
    }

    return () => {
      observer.disconnect();
    };
  }, [useRichMode, richHtml, template?.id]);

  const fieldTypesForEditor = useMemo<Record<string, {
    type: string;
    label: string;
    options?: string[];
    placeholder?: string;
    unit?: string;
    min?: number;
    max?: number;
  }>>(() => {
    if (!template) return {};
    const types: Record<string, { type: string; label: string; options?: string[]; placeholder?: string; unit?: string; min?: number; max?: number }> = {};
    const datetimeKeys = /datetime|time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime|anesthesia.*Time|surgery.*Time/i;
    const dateKeys = /date|日期|date$/i;
    const numberKeys = /age|temperature|pulse|respiration|bloodPressure|bp|height|weight|spo2|days|count|amount|体温|脉搏|呼吸|血压|身高|体重|年龄|天数|数量|金额/i;
    const doctorKeys = /doctor|physician|surgeon|医师|医生|主任|主治|住院医|术者|手术者|麻醉|质控|经治|管床|签名医师|主刀|助手/i;
    const nurseKeys = /nurse|护士|护士长|护理组长|操作护士|巡回护士|器械护士/i;
    const departmentKeys = /department|dept|科室/i;
    const wardKeys = /ward|病区/i;
    const bedKeys = /bed|床号/i;
    const drugKeys = /drug|medicine|pharmacy|药品/i;
    const diagnosisKeys = /diagnosis|诊断/i;
    const surgeryKeys = /surgery.*name|operation.*name|手术名称|拟施手术/i;
    const examKeys = /exam|检查项目/i;
    const genderKeys = /gender|sex|性别/i;
    const bloodTypeKeys = /blood.*type|血型/i;
    const anesthesiaKeys = /anesthesia|麻醉方式/i;
    const selectKeys = /ward|bed|department|dept|doctor|nurse|drug|diagnosis|surgery|anesthesia|exam|frequency|route|category|bloodType|gender|sex|性别|科室|病区|床位|医师|护士|药品|诊断|手术|麻醉|检查|频次|途径|类别|血型|婚姻|职业|学历|民族|级别|切口|体位|部位|备血|皮试|ICU|icu/i;
    const textareaKeys = /chiefComplaint|presentIllness|pastHistory|personalHistory|familyHistory|physicalExam|specialistExam|neuroExam|auxiliaryExam|diagnosisBasis|treatmentPlan|consultOpinion|主诉|现病史|既往史|个人史|家族史|体格检查|专科检查|神经精神|辅助检查|诊断依据|诊疗计划|会诊意见|指征|目的|准备|要求|注意事项|意见|病史/i;

    for (const f of template.fields) {
      const key = f.key;
      const label = f.label;
      const kl = key.toLowerCase();

      if (f.type === 'textarea') {
        types[key] = { type: 'textarea', label, placeholder: f.placeholder || `请输入${label}内容...` };
        continue;
      }
      if (f.type === 'select') {
        types[key] = { type: 'select', label, options: f.options };
        continue;
      }

      if (datetimeKeys.test(key) || datetimeKeys.test(label)) {
        types[key] = { type: 'datetime', label };
      } else if (dateKeys.test(key) || dateKeys.test(label)) {
        types[key] = { type: 'date', label };
      } else if (numberKeys.test(key) || numberKeys.test(label)) {
        let unit = '';
        let min: number | undefined;
        let max: number | undefined;
        if (/temperature|体温/i.test(key) || /体温/i.test(label)) { unit = '℃'; min = 34; max = 42; }
        else if (/pulse|脉搏/i.test(key) || /脉搏/i.test(label)) { unit = '次/分'; min = 40; max = 180; }
        else if (/respiration|呼吸/i.test(key) || /呼吸/i.test(label)) { unit = '次/分'; min = 8; max = 50; }
        else if (/bloodPressure|bp|血压/i.test(key) || /血压/i.test(label)) { unit = 'mmHg'; min = 60; max = 220; }
        else if (/age|年龄/i.test(key) || /年龄/i.test(label)) { unit = '岁'; min = 0; max = 120; }
        else if (/height|身高/i.test(key) || /身高/i.test(label)) { unit = 'cm'; min = 30; max = 250; }
        else if (/weight|体重/i.test(key) || /体重/i.test(label)) { unit = 'kg'; min = 1; max = 200; }
        else if (/spo2|血氧/i.test(key) || /血氧/i.test(label)) { unit = '%'; min = 50; max = 100; }
        else if (/days|天数/i.test(key) || /天数/i.test(label)) { unit = '天'; }
        types[key] = { type: 'number', label, unit, min, max };
      } else if (doctorKeys.test(kl) || /医师|医生/.test(label)) {
        types[key] = { type: 'doctor', label };
      } else if (nurseKeys.test(kl) || /护士/.test(label)) {
        types[key] = { type: 'nurse', label };
      } else if (departmentKeys.test(kl) || /科室/.test(label)) {
        types[key] = { type: 'department', label };
      } else if (wardKeys.test(kl) || /病区/.test(label)) {
        types[key] = { type: 'ward', label };
      } else if (bedKeys.test(kl) || /床号/.test(label)) {
        types[key] = { type: 'bed', label };
      } else if (drugKeys.test(kl) || /药品/.test(label)) {
        types[key] = { type: 'drug', label };
      } else if (surgeryKeys.test(kl) || /手术名称|拟施手术/.test(label)) {
        types[key] = { type: 'surgery', label };
      } else if (diagnosisKeys.test(kl) || /诊断/.test(label)) {
        types[key] = { type: 'diagnosis', label };
      } else if (examKeys.test(kl) || /检查项目/.test(label)) {
        types[key] = { type: 'exam', label };
      } else if (anesthesiaKeys.test(kl) || /麻醉方式/.test(label)) {
        types[key] = { type: 'anesthesia', label };
      } else if (genderKeys.test(kl) || /性别/.test(label)) {
        types[key] = { type: 'gender', label };
      } else if (bloodTypeKeys.test(kl) || /血型/.test(label)) {
        types[key] = { type: 'bloodType', label };
      } else if (selectKeys.test(key) || selectKeys.test(label)) {
        types[key] = { type: 'select', label };
      } else if (textareaKeys.test(key) || textareaKeys.test(label)) {
        types[key] = { type: 'textarea', label, placeholder: `请输入${label}内容...` };
      } else {
        types[key] = { type: 'text', label };
      }
    }
    return types;
  }, [template]);

  const updateField = (key: string, value: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const newFormData = { ...prev.formData, [key]: value };
      // 模板 55（精神药品处方）：药品单价/数量/名称变化时自动重算小计和合计
      if (template?.id === 55) {
        const priceQtyMatch = key.match(/^(drug\d+)(Price|Qty)$/i);
        const nameMatch = key.match(/^(drug\d+)Name$/i);
        if (priceQtyMatch) {
          const prefix = priceQtyMatch[1];
          const priceKey = `${prefix}Price`;
          const qtyKey = `${prefix}Qty`;
          const amountKey = `${prefix}Amount`;
          const priceVal = Number(String(newFormData[priceKey] || '0'));
          const qtyRaw = String(newFormData[qtyKey] || '0');
          const qtyVal = Number(qtyRaw.replace(/[^\d.]/g, ''));
          const amount = priceVal * (qtyVal || 0);
          newFormData[amountKey] = amount.toFixed(2);
        }
        if (priceQtyMatch || nameMatch) {
          // 重算 totalAmount = 所有有药名的药品小计之和
          let total = 0;
          for (let i = 1; i <= 5; i++) {
            const nameKey = `drug${i}Name`;
            const amtKey = `drug${i}Amount`;
            const nameVal = String(newFormData[nameKey] || '').trim();
            if (nameVal) {
              total += Number(String(newFormData[amtKey] || '0')) || 0;
            }
          }
          newFormData['totalAmount'] = total.toFixed(2);
          newFormData['totalAmountCN'] = numberToChinese(total);
        }
      }
      return {
        ...prev,
        formData: newFormData,
      };
    });
    if (tabsCtx && tabId) tabsCtx.setTabDirty(tabId, true);
  };

  const updateFieldArray = (key: string, values: string[]) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        formData: { ...prev.formData, [key]: values },
      };
    });
    if (tabsCtx && tabId) tabsCtx.setTabDirty(tabId, true);
  };

  const handlePatientChange = (patient: Patient | null) => {
    setContextPatient(patient);
    setRecord((prev) => {
      if (!prev) return prev;
      if (!patient) {
        return {
          ...prev,
          patientId: '',
          patientName: '',
          formData: { ...prev.formData, patientName: '', idCard: '', patientNo: '' },
        };
      }
      const fd = { ...prev.formData };
      // 只填空字段（不覆盖用户已手动填写的内容）
      const fillIfEmpty = (key: string, value: string) => {
        if (!value) return;
        const current = fd[key];
        if (current === undefined || current === null || current === '') {
          fd[key] = value;
        } else if (Array.isArray(current) && current.length === 0) {
          fd[key] = value;
        }
      };
      fillIfEmpty('patientName', patient.name);
      fillIfEmpty('idCard', patient.idCard || '');
      fillIfEmpty('patientNo', patient.patientNo || '');
      fillIfEmpty('gender', patient.gender || '');
      fillIfEmpty('age', patient.age ? String(patient.age) : '');
      fillIfEmpty('phone', patient.phone || '');
      fillIfEmpty('address', patient.address || '');
      fillIfEmpty('department', patient.department || '');
      fillIfEmpty('bedNo', patient.bedNo || '');
      fillIfEmpty('ward', (patient as { ward?: string })?.ward || '');
      fillIfEmpty('inpatientNo', (patient as { inpatientNo?: string })?.inpatientNo || '');
      fillIfEmpty('outpatientNo', (patient as { outpatientNo?: string })?.outpatientNo || '');
      fillIfEmpty('diagnosis', (patient as { diagnosis?: string })?.diagnosis || '');
      fillIfEmpty('preliminaryDiagnosis', (patient as { diagnosis?: string })?.diagnosis || '');
      fillIfEmpty('admissionDiagnosis', (patient as { diagnosis?: string })?.diagnosis || '');
      const nextPatientName = (fd.patientName as string) || patient.name;
      return {
        ...prev,
        patientId: patient.id,
        patientName: nextPatientName,
        formData: fd,
      };
    });
    if (useRichMode && richHtml) {
      setRichHtml((prevHtml: string) => {
        let html = prevHtml;
        const updates: Record<string, string> = {
          patientName: patient.name,
          gender: patient.gender || '',
          age: patient.age ? String(patient.age) : '',
          department: patient.department || '',
          bedNo: patient.bedNo || '',
          ward: (patient as { ward?: string })?.ward || '',
          inpatientNo: (patient as { inpatientNo?: string })?.inpatientNo || '',
          outpatientNo: (patient as { outpatientNo?: string })?.outpatientNo || '',
          patientNo: patient.patientNo || '',
          phone: patient.phone || '',
          idCard: patient.idCard || '',
          address: patient.address || '',
          diagnosis: (patient as { diagnosis?: string })?.diagnosis || '',
        };
        for (const [k, v] of Object.entries(updates)) {
          if (v) {
            const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${k}"[^>]*>)[^<]*(</span>)`, 'gi');
            html = html.replace(re, `$1${v}$2`);
          }
        }
        return html;
      });
    }
  };

  const patientBarRef = useRef<HTMLDivElement>(null);

  const handleSave = async (status: DocRecord['status'] = 'draft') => {
    if (!record) return;
    // 保存前校验：必须有患者
    const hasPatient = !!(contextPatient || record.patientId || record.formData?.patientName);
    if (!hasPatient) {
      toast.error('请先在右上角选择患者');
      // 滚动到患者选择栏
      if (patientBarRef.current) {
        patientBarRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        patientBarRef.current.classList.add('ring-2', 'ring-orange-400', 'ring-offset-2');
        setTimeout(() => {
          patientBarRef.current?.classList.remove('ring-2', 'ring-orange-400', 'ring-offset-2');
        }, 2000);
      }
      return;
    }
    // 只升级状态，不降级（draft < saved < pending_review < qc_pending < qc_done）
    const currentLevel = STATUS_LEVELS[record.status];
    const targetLevel = STATUS_LEVELS[status];
    const finalStatus = targetLevel > currentLevel ? status : record.status;
    const toSave = { ...record, status: finalStatus };
    // 提交审核/质控时，同步设置 qcStatus 为 pending
    if (finalStatus === 'pending_review' || finalStatus === 'qc_pending') {
      toSave.qcStatus = 'pending';
    }
    if (useRichMode && richHtml) {
      toSave.formData = { ...toSave.formData, richContent: richHtml };
    }

    // ===== 患者主索引：匹配/创建患者，写入 patientKey =====
    if (!toSave.patientKey) {
      const fd = toSave.formData || {};
      const patientName = toSave.patientName || String(fd.patientName || '').trim();
      if (patientName) {
        try {
          const patient = await matchOrCreatePatient({
            name: patientName,
            gender: String(fd.gender || '').trim() || undefined,
            age: String(fd.age || '').trim() || undefined,
            phone: String(fd.phone || fd.mobile || fd.tel || '').trim() || undefined,
            idCard: String(fd.idCard || fd.idcard || fd.id_card || '').trim() || undefined,
            outpatientNo: String(fd.outpatientNo || fd.visitNo || fd.clinicNo || '').trim() || undefined,
            inpatientNo: String(fd.inpatientNo || fd.patientNo || '').trim() || undefined,
          });
          toSave.patientKey = patient.patientKey;
          logger.debug(`患者主索引匹配完成 key=${patient.patientKey}`);
        } catch (err) {
          logger.warn('患者主索引匹配失败，继续保存（不阻断）', err);
        }
      }
    }

    // ===== 生成病历号：首次从 draft 升级到非 draft 且有 patientKey 时 =====
    const isFirstNonDraft = record.status === 'draft' && finalStatus !== 'draft';
    if (isFirstNonDraft && toSave.patientKey && !toSave.mrNo) {
      try {
        const docTypeCode = getDocTypeCodeByDocName(
          toSave.docName || template?.name || '',
          toSave.docId || String(template?.id || ''),
        );
        const mrNo = await generateMrNoSafe(toSave.patientKey, docTypeCode);
        if (mrNo) {
          toSave.mrNo = mrNo;
          logger.debug(`生成病历号 ${mrNo} code=${docTypeCode}`);
        }
      } catch (err) {
        logger.warn('生成病历号失败，继续保存（不阻断）', err);
      }
    }

    const msgMap: Record<DocRecord['status'], string> = {
      draft: '已保存为草稿',
      saved: '已保存到本地',
      pending_review: '已提交审核',
      qc_pending: '已提交质控',
      qc_done: '已质控',
    };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      const saveTime = new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      if (finalStatus === 'saved') {
        toast.success(`已保存到本地 ${saveTime}`);
      } else {
        toast.success(`${msgMap[finalStatus] || '已保存'} ${saveTime}`);
      }
      // 保存成功，清除脏状态和草稿
      if (tabsCtx && tabId) {
        tabsCtx.setTabDirty(tabId, false);
        tabsCtx.clearDraft(tabId);
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setRecord(toSave);
      const errMsg = err instanceof Error ? err.message : '保存失败，请稍后重试';
      toast.error(errMsg);
      logger.error('保存文书失败', err);
    }
  };

  const handleRevokeSubmit = async () => {
    if (!record) return;
    const toSave = { ...record, status: 'saved' as const };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      toast.success('已撤回，可重新编辑');
    } catch (err) {
      if (!isMountedRef.current) return;
      setRecord(toSave);
      const errMsg = err instanceof Error ? err.message : '撤回失败，请稍后重试';
      toast.error(errMsg);
      logger.error('撤回文书失败', err);
    }
  };

  const stripQuoteContent = (text: string, fieldLabel?: string): string => {
    if (!text) return '';
    let cleaned = String(text).trim();

    cleaned = cleaned
      .split('\n')
      .filter((l: string) => {
        const t = l.trim();
        if (!t) return true;
        if (/^【引\s*用[^】]*】/.test(t)) return false;
        if (/^引\s*用[自：:从来源]?/.test(t)) return false;
        if (/^\s*--+\s*引\s*用/.test(t)) return false;
        if (/^引\s*用\s*来\s*源/.test(t)) return false;
        return true;
      })
      .join('\n')
      .trim();

    const stripLineLabel = (line: string): string => {
      let l = line;
      const colonRe = /^\s*([^：:\n]{1,12})[：:]\s*/;
      const m = l.match(colonRe);
      if (m && m[1]) {
        const labelText = m[1].replace(/\s+/g, '');
        if (fieldLabel && labelText === fieldLabel.replace(/\s+/g, '')) {
          l = l.replace(colonRe, '');
          return l;
        }
        const commonSet = new Set([
          '主诉', '现病史', '既往史', '个人史', '家族史', '体格检查',
          '初步诊断', '初步印象', '诊断', '治疗方案', '处置计划',
          '诊疗意见', '诊疗计划', '辅助检查', '专科情况', '专科检查',
          '病程记录', '出院诊断', '出院情况', '出院医嘱', '手术经过',
          '婚育史', '月经史', '过敏史', '用药史', '家族史', '个人史',
          '病例特点', '拟诊讨论', '病情告知', '病历摘要', '治疗经过',
          '诊疗经过', '术前准备', '术后诊断', '死亡原因', '死亡诊断',
          '讨论意见', '交班小结', '转入诊疗计划', '阶段小结',
          '评估', '随访', '康复', '营养', '疼痛', '医嘱', '处方',
          '申请', '报告', '麻醉', '出院', '死亡', '入院', '讨论',
          '会诊', '转科', '交接班', '质控', '监测', '知情告知',
        ]);
        if (commonSet.has(labelText)) {
          l = l.replace(colonRe, '');
          return l;
        }
      }
      return l;
    };

    cleaned = cleaned
      .split('\n')
      .map((line: string) => stripLineLabel(line))
      .join('\n');

    return cleaned.trim();
  };

  const handleQuoteHistory = (h: DocRecord) => {
    if (!record) return;
    const newFormData: Record<string, string | string[]> = { ...record.formData };
    let quotedCount = 0;
    for (const [key, value] of Object.entries(h.formData)) {
      if (!value) continue;
      const field = template.fields.find((f) => f.key === key);
      if (!field) continue;
      if (field.type !== 'textarea' && field.type !== 'text') continue;
      if (typeof value !== 'string') continue;
      const current = typeof newFormData[key] === 'string' ? (newFormData[key] as string) : '';
      const cleanVal = stripQuoteContent(String(value), field.label);
      if (!cleanVal) continue;
      const trimmed = cleanVal.trim();
      if (current) {
        const existingLines = current
          .split(/\n+/)
          .map((l: string) => l.trim())
          .filter(Boolean);
        const existingSet = new Set(existingLines);
        const existingNormSet = new Set(
          existingLines.map((l: string) => l.replace(/[\s,，。.；;、]/g, ''))
        );
        const newLines = trimmed
          .split(/\n+/)
          .map((l: string) => l.trim())
          .filter(Boolean);
        const uniqueNew = newLines.filter((nl: string) => {
          if (existingSet.has(nl)) return false;
          const norm = nl.replace(/[\s,，。.；;、]/g, '');
          if (!norm) return false;
          if (existingNormSet.has(norm)) return false;
          return true;
        });
        if (uniqueNew.length === 0) continue;
        newFormData[key] = `${current}\n${uniqueNew.join('\n')}`;
      } else {
        newFormData[key] = trimmed;
      }
      quotedCount += 1;
    }
    if (quotedCount === 0) {
      toast.info('该历史文书无可引用的字段内容');
      return;
    }
    setRecord((prev) => (prev ? { ...prev, formData: newFormData } : prev));
    toast.success(`已引用 ${quotedCount} 个字段的历史内容`);
    setShowHistory(false);
  };

  // ===== 历史文书抽屉 - 插入到光标处 =====
  const handleInsertToCursor = useCallback((text: string) => {
    if (!text) {
      toast.info('没有可插入的内容');
      return;
    }

    // 简单的 HTML 转义
    const escapeHtml = (str: string): string =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    // 优先用保存的 textarea 选区
    if (savedTextareaRef.current && savedTextareaRef.current.el.isConnected) {
      const { el, start, end } = savedTextareaRef.current;
      const before = el.value.substring(0, start);
      const after = el.value.substring(end);
      const newValue = before + text + after;

      const proto = window.HTMLTextAreaElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (valueSetter) {
        valueSetter.call(el, newValue);
      } else {
        el.value = newValue;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));

      const newPos = start + text.length;
      el.focus();
      el.setSelectionRange(newPos, newPos);

      // 更新保存的选区
      savedTextareaRef.current = { el, start: newPos, end: newPos };

      toast.success('已插入，光标已在插入位置');
      return;
    }

    // 其次用保存的富文本 Range
    if (savedRangeRef.current && savedRangeRef.current.el.isConnected) {
      const { el, range } = savedRangeRef.current;
      el.focus();

      // 恢复保存的 range
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }

      // 插入文本（保留换行）
      const lines = text.split('\n');
      if (lines.length > 1) {
        let html = '';
        lines.forEach((line, i) => {
          html += escapeHtml(line);
          if (i < lines.length - 1) html += '<br>';
        });
        document.execCommand('insertHTML', false, html);
      } else {
        document.execCommand('insertText', false, text);
      }

      // 更新保存的 range 为插入后的位置
      const newSel = window.getSelection();
      if (newSel && newSel.rangeCount > 0) {
        savedRangeRef.current = { el, range: newSel.getRangeAt(0).cloneRange() };
      }

      toast.success('已插入，光标已在插入位置');
      return;
    }

    // 兜底：从未聚焦过，尝试当前焦点元素末尾或提示
    const active = document.activeElement as HTMLElement | null;
    if (active?.tagName === 'TEXTAREA') {
      const ta = active as HTMLTextAreaElement;
      const newPos = ta.value.length;
      const proto = window.HTMLTextAreaElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (valueSetter) {
        valueSetter.call(ta, ta.value + text);
      } else {
        ta.value += text;
      }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      ta.setSelectionRange(newPos + text.length, newPos + text.length);
      toast.info('已插入到字段末尾');
      return;
    }

    // 最后兜底
    toast.warning('请先点击要插入的输入框位置');
  }, []);

  // ===== 加载该患者全部历史文书（右侧面板用）=====
  useEffect(() => {
    // patientKey 模式优先
    if (record?.patientKey) {
      let cancelled = false;
      setHistoryLoading(true);
      setPatientKeyHistory([]);
      getPatientHistoryByKey(record.patientKey, record.id)
        .then((items) => {
          if (cancelled) return;
          setPatientKeyHistory(items);
          // 同时清掉旧 patientId 分组（避免重复展示）
          setHistoryGroups({ inpatient: [], outpatient: [], leke: [], past: [] });
        })
        .catch(() => {
          if (cancelled) {
            setPatientKeyHistory([]);
          }
        })
        .finally(() => {
          if (!cancelled) setHistoryLoading(false);
        });
      return () => { cancelled = true; };
    }

    // 旧 patientId 模式（保持向后兼容）
    if (!record?.patientId) {
      setHistoryGroups({ inpatient: [], outpatient: [], leke: [], past: [] });
      setPatientKeyHistory([]);
      return;
    }
    let cancelled = false;
    setHistoryLoading(true);
    setPatientKeyHistory([]);
    getAllPatientHistory(
      record.patientId,
      record.id,
      String(record.formData?.admissionDate || ''),
      record.patientName || '',
      String(record.formData?.gender || ''),
      String(record.formData?.age || ''),
    )
      .then((groups) => {
        if (cancelled) return;
        setHistoryGroups(groups);
      })
      .catch(() => {
        if (cancelled) setHistoryGroups({ inpatient: [], outpatient: [], leke: [], past: [] });
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => { cancelled = true; };
  }, [record?.patientKey, record?.patientId, record?.id, record?.formData?.admissionDate, record?.patientName, record?.formData?.gender, record?.formData?.age]);

  // ===== 编辑态中英文标题等宽适配 =====
  useEffect(() => {
    const run = (): void => {
      requestAnimationFrame(() => {
        fitEnTitleWidth();
      });
    };
    run();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run).catch(() => {});
    }
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onResize = (): void => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(run, 100);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (timer) clearTimeout(timer);
    };
  }, [template?.id, record?.formData, template?.fields?.length, showHistory]);

  // ===== 历史面板宽度拖拽 =====
  const historyResizeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showHistory || historyCollapsed) return;
    const handle = historyResizeRef.current;
    if (!handle) return;
    let isResizing = false;
    let startX = 0;
    let startWidth = 0;

    const onMouseDown = (e: MouseEvent) => {
      isResizing = true;
      startX = e.clientX;
      startWidth = historyDrawerWidth;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const delta = startX - e.clientX;
      const next = Math.min(1000, Math.max(500, startWidth + delta));
      setHistoryDrawerWidth(next);
    };
    const onMouseUp = () => {
      if (!isResizing) return;
      isResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      try {
        localStorage.setItem('emr-history-panel-width', String(historyDrawerWidth));
      } catch {
        // ignore
      }
    };

    handle.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      handle.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [showHistory, historyCollapsed, historyDrawerWidth]);

  // 旧模式（patientId）的 4 种分组（兼容保留）
  const GROUP_ORDER: HistoryDocType[] = ['inpatient', 'outpatient', 'leke', 'past'];
  const GROUP_LABELS: Record<HistoryDocType, string> = {
    inpatient: '住院文书',
    outpatient: '门诊病历',
    leke: '模拟门诊',
    past: '既往住院',
  };

  // patientKey 模式下按 docCategory 分组，分组顺序固定
  const CATEGORY_ORDER = [
    '住院文书',
    '病程记录',
    '门诊文书',
    '知情同意书',
    '申请单据',
    '量表报告',
    '其他',
  ] as const;
  type CategoryKey = (typeof CATEGORY_ORDER)[number];
  const CATEGORY_LABELS: Record<CategoryKey, string> = {
    '住院文书': '住院文书',
    '病程记录': '病程记录',
    '门诊文书': '门诊文书',
    '知情同意书': '知情同意书',
    '申请单据': '申请单据',
    '量表报告': '量表报告',
    '其他': '其他',
  };

  // 判断是否为 patientKey 模式（后端聚合数据）
  const isPatientKeyMode = patientKeyHistory.length > 0;

  // 当前使用的分组键和标签（根据模式动态切换）
  const activeGroupOrder = isPatientKeyMode
    ? CATEGORY_ORDER.map((c) => c as string)
    : GROUP_ORDER.map((t) => t as string);
  const activeGroupLabels = isPatientKeyMode
    ? (CATEGORY_LABELS as Record<string, string>)
    : (GROUP_LABELS as Record<string, string>);

  /**
   * 根据 docCategory 归一化到固定分组
   */
  function normalizeCategory(docCategory: string, docName: string, itemId?: string): string {
    const cat = docCategory?.trim() || '';
    const name = docName?.trim() || '';
    if (!cat && !name && !itemId) return '其他';
    // id 以 progress- 开头的：一律归为病程记录
    if (itemId?.startsWith('progress-')) return '病程记录';
    // 精确匹配优先级最高
    if (CATEGORY_ORDER.includes(cat as CategoryKey)) return cat;
    // 名称包含病程相关关键词：归为病程记录
    if (/病程记录|病程|查房记录|抢救记录|讨论记录|交接班|转科记录|出院记录|死亡记录/.test(name)) return '病程记录';
    if (/病程|查房|抢救|讨论|交班|转科|出院|死亡/.test(cat)) return '病程记录';
    // 模糊匹配
    if (/住院/.test(cat) && !/住院证/.test(cat)) return '住院文书';
    if (/门诊|急诊/.test(cat)) return '门诊文书';
    if (/同意/.test(cat)) return '知情同意书';
    if (/申请|手术|麻醉|会诊/.test(cat)) return '申请单据';
    if (/量表|评估|报告/.test(cat)) return '量表报告';
    // 从名称推断
    if (/同意书|知情同意/.test(name)) return '知情同意书';
    if (/申请单/.test(name)) return '申请单据';
    if (/门诊|急诊/.test(name)) return '门诊文书';
    if (/量表|评估/.test(name)) return '量表报告';
    if (/住院/.test(name) && !/住院证/.test(name)) return '住院文书';
    return '其他';
  }

  // 扩展的历史项类型（带 groupKey）
  interface ExtendedHistoryItem extends PatientHistoryItem {
    groupKey: string;
    docId?: string;
    status?: string;
    isPatientKeyMode?: boolean;
    doctorName?: string;
    patientName?: string;
    mrNo?: string;
    hasContent: boolean;
    updatedTime: string;
  }

  // 所有历史记录的平铺列表
  const allHistoryFlat = useMemo((): ExtendedHistoryItem[] => {
    const all: ExtendedHistoryItem[] = [];

    // 旧 patientId 模式：从 historyGroups 来，groupKey = type
    for (const t of GROUP_ORDER) {
      for (const item of historyGroups[t]) {
        // 从 rawRecord 提取 formData / content / 签名信息判断是否有内容
        const raw = item.rawRecord as DocRecord | undefined | null;
        const hasContent = hasRecordContent({
          formData: raw?.formData as Record<string, unknown> | undefined,
          content: item.content || (raw as unknown as Record<string, unknown>)?.content as string | undefined,
          doctorSigned: raw?.doctorSigned,
          doctorName: raw?.doctorName,
        });
        const updatedTime = item.date || '';
        all.push({
          ...item,
          groupKey: item.type,
          isPatientKeyMode: false,
          hasContent,
          updatedTime,
        });
      }
    }

    // patientKey 模式：后端聚合数据，按 docCategory 映射到大分组
    if (patientKeyHistory.length > 0) {
      const seen = new Set(all.map((h) => h.id));
      for (const item of patientKeyHistory) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);

        // 只展示非草稿的记录
        if (item.status === 'draft') continue;

        const dateStr = item.updatedAt || item.createdAt || '';
        let displayDate = dateStr;
        try {
          const d = new Date(dateStr);
          if (!isNaN(d.getTime())) {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const h = String(d.getHours()).padStart(2, '0');
            const min = String(d.getMinutes()).padStart(2, '0');
            displayDate = `${y}-${m}-${day} ${h}:${min}`;
          }
        } catch {
          // keep original
        }

        const groupKey = normalizeCategory(item.docCategory, item.docName, item.id);

        // patientKey 模式：后端返回的记录均非 draft，有 updatedAt / pageCount / doctorName
        // 结合状态 + 页数 + 医师信息判断是否有实质内容
        const pkHasContent = (
          item.status !== 'draft' &&
          (item.pageCount > 0 || !!item.doctorName || item.updatedAt !== item.createdAt)
        );
        all.push({
          id: item.id,
          name: item.docName,
          type: 'inpatient', // 兼容旧类型，实际分组用 groupKey
          typeLabel: item.docCategory || '住院文书',
          date: displayDate,
          content: item.mrNo ? `病历号：${item.mrNo}` : '',
          templateId: Number(item.docId) || 0,
          rawRecord: null as unknown as DocRecord,
          groupKey,
          docId: item.docId,
          status: item.status,
          isPatientKeyMode: true,
          doctorName: item.doctorName,
          patientName: item.patientName,
          mrNo: item.mrNo,
          hasContent: pkHasContent,
          updatedTime: displayDate,
        });
      }
    }

    // 旧模式过滤：content 非空且不是纯占位符
    // patientKey 模式下后端已过滤 draft 和空 formData，前端不再按 content 过滤
    return all.filter((item) => {
      if (item.isPatientKeyMode) {
        return true;
      }
      const content = (item.content || '').trim();
      return content && content.replace(/\s/g, '').length > 0;
    });
  }, [historyGroups, patientKeyHistory, isPatientKeyMode]);

  // 类型筛选下拉的可选项（从实际数据中聚合，避免展示没有数据的类型）
  const historyTypeOptions = useMemo(() => {
    const typeSet = new Set<string>();
    for (const item of allHistoryFlat) {
      typeSet.add(item.typeLabel);
    }
    const options = Array.from(typeSet);
    options.sort();
    return options;
  }, [allHistoryFlat]);

  // 过滤后的历史列表：搜索 + 类型筛选 + 按时间排序
  const filteredHistory = useMemo(() => {
    let list = allHistoryFlat;

    // 类型筛选
    if (historyTypeFilter !== 'all') {
      list = list.filter((h) => h.typeLabel === historyTypeFilter);
    }

    // 关键词搜索（按标题/内容）
    const kw = historySearch.trim().toLowerCase();
    if (kw) {
      list = list.filter((h) =>
        h.name.toLowerCase().includes(kw) ||
        h.content.toLowerCase().includes(kw)
      );
    }

    // 时间排序
    const sorted = [...list].sort((a, b) => {
      if (historySortOrder === 'desc') {
        return b.date.localeCompare(a.date);
      }
      return a.date.localeCompare(b.date);
    });

    return sorted;
  }, [allHistoryFlat, historySearch, historyTypeFilter, historySortOrder]);

  // 按 groupKey 分组的历史数据（用于列表分组展示）
  const groupedHistory = useMemo(() => {
    const groups: Record<string, ExtendedHistoryItem[]> = {};
    for (const key of activeGroupOrder) {
      groups[key] = [];
    }
    for (const item of filteredHistory) {
      const gk = (item as ExtendedHistoryItem).groupKey || (item as ExtendedHistoryItem).type;
      if (!groups[gk]) groups[gk] = [];
      groups[gk].push(item as ExtendedHistoryItem);
    }
    return groups;
  }, [filteredHistory, activeGroupOrder]);

  // 当前选中的历史文书（用于右侧 A4 预览）
  const selectedHistoryItem = useMemo(() => {
    if (!selectedHistoryId) return null;
    return allHistoryFlat.find((h) => h.id === selectedHistoryId) || null;
  }, [selectedHistoryId, allHistoryFlat]);

  // 当选中的记录被过滤掉时，清空选中
  useEffect(() => {
    if (selectedHistoryId && !filteredHistory.find((h) => h.id === selectedHistoryId)) {
      setSelectedHistoryId(null);
    }
  }, [selectedHistoryId, filteredHistory]);

  // 搜索时自动展开匹配到的组
  useEffect(() => {
    if (historySearch.trim()) {
      if (isPatientKeyMode) {
        setCollapsedCategoryGroups((prev) => {
          const next = { ...prev };
          for (const key of CATEGORY_ORDER) {
            if (groupedHistory[key] && groupedHistory[key].length > 0) {
              next[key] = false;
            }
          }
          return next;
        });
      } else {
        setCollapsedGroups((prev) => {
          const next = { ...prev };
          for (const type of GROUP_ORDER) {
            if (groupedHistory[type] && groupedHistory[type].length > 0) {
              next[type] = false; // false = 展开
            }
          }
          return next;
        });
      }
    }
  }, [historySearch, isPatientKeyMode, groupedHistory]); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== 历史文书 A4 预览加载 =====
  useEffect(() => {
    if (!selectedHistoryId) {
      setHistoryPreviewDoc(null);
      setHistoryPreviewHtml('');
      setHistoryPreviewError('');
      return;
    }
    const item = allHistoryFlat.find((h) => h.id === selectedHistoryId);
    if (!item) return;

    // 病程记录：id 以 progress- 开头，调用病程详情并渲染 A4
    if (item.id.startsWith('progress-')) {
      let cancelled = false;
      setHistoryPreviewLoading(true);
      setHistoryPreviewError('');
      setHistoryPreviewHtml('');
      setHistoryPreviewDoc(null);
      setHistoryIframeHeight(1123);

      getProgressNoteDetail(item.id)
        .then((detail) => {
          if (cancelled || !detail) {
            if (!cancelled) setHistoryPreviewError('加载失败，暂无病程详情');
            return;
          }
          const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
          const titleEn: string = SECTION_EN_MAP[detail.title] || '';
          const patientNoLabel: string = getPatientNoLabel(detail.inpatientNo);
          const bodyHtml: string = `<div style="white-space:pre-wrap;font-family:SimSun,'宋体',serif;line-height:1.9;font-size:14px;">${detail.content || ''}</div>`;

          const bodyInner = buildEmrDocPrintHtml({
            emblemUrl,
            hospitalName,
            hospitalEn: hospitalEnName,
            title: detail.title || '病程记录',
            titleEn,
            patientName: detail.patientName || '',
            gender: detail.gender || '',
            age: detail.age || '',
            department: detail.department || '',
            ward: detail.ward || '',
            bedNo: detail.bedNo || '',
            patientNo: detail.inpatientNo || '',
            patientNoLabel,
            admissionDate: detail.admissionDate || '',
            bodyHtml,
            doctorName: detail.doctorName || '',
            signDate: detail.noteTime || '',
          });
          const html: string = `
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"/>
            <style>
              ${PRINT_HEADER_CSS}
              ${EMR_SECTION_TITLE_CSS}
              ${SIGNATURE_BLOCK_CSS}
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body { background: #fff; }
              body { padding: 20mm; font-family: SimSun, '宋体', serif; font-size: 14px; color: #1a202c; line-height: 1.8; }
              .print-letterhead {
                position: relative;
                padding-bottom: 0 !important;
                margin-bottom: 0 !important;
                border-bottom: 1.5px solid #334155;
              }
              .print-header { margin-bottom: 0 !important; }
              .print-header-divider { margin-bottom: 0 !important; }
              .print-body { font-size: 14px; line-height: 1.9; color: #1a202c; margin-top: 14px; }
              .print-pre {
                font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
                font-size: 14px;
                line-height: 1.9;
                color: #1a202c;
                margin: 6px 0;
              }
            </style>
            </head><body>${bodyInner}</body></html>
          `;
          setHistoryPreviewHtml(html);
          // 缓存病程记录内容，用于列表摘要展示
          setProgressContentCache((prev) => {
            const next = new Map(prev);
            next.set(item.id, {
              content: detail.content || '',
              doctorName: detail.doctorName,
              noteTime: detail.noteTime,
              title: detail.title,
            });
            return next;
          });
        })
        .catch((err) => {
          if (cancelled) return;
          logger.error('加载病程记录详情失败', err);
          setHistoryPreviewError('加载失败，请稍后重试');
        })
        .finally(() => {
          if (!cancelled) setHistoryPreviewLoading(false);
        });

      return () => { cancelled = true; };
    }

    // patientKey 模式下的 doc_records 类文书：异步加载详情并渲染 A4
    if (item.isPatientKeyMode && item.docId) {
      let cancelled = false;
      setHistoryPreviewLoading(true);
      setHistoryPreviewError('');
      setHistoryPreviewHtml('');
      setHistoryPreviewDoc(null);
      setHistoryIframeHeight(1123);

      getDocRecord(item.id)
        .then((doc) => {
          if (cancelled || !doc) return;
          setHistoryPreviewDoc(doc);
          // 缓存 formData 用于列表摘要
          if (doc.formData) {
            setHistoryFormDataCache((prev) => {
              const next = new Map(prev);
              next.set(doc.id, doc.formData);
              return next;
            });
          }
          const tpl = docTemplates.find((t) => t.id === Number(item.docId));
          if (!tpl) {
            // 模板匹配失败时，用 formData 键值对结构化渲染兜底
            if (doc.formData && Object.keys(doc.formData).length > 0) {
              const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
              const fd = doc.formData;
              const patientName = String(fd.patientName || '');
              const gender = String(fd.gender || '');
              const age = fd.age
                ? `${Array.isArray(fd.age) ? fd.age.join('') : fd.age}岁`
                : '';
              const department = String(fd.department || fd.dept || '');
              const ward = String(fd.ward || '');
              const bedNo = String(fd.bedNo || '');
              const patientNo = String(fd.inpatientNo || fd.patientNo || fd.mrNo || '');
              const admissionDate = String(fd.admissionDate || '');
              const bodyHtml = buildStructuredBodyFromFormData(fd);
              const html = buildHistoryPreviewHtml(
                doc.docName || item.name,
                bodyHtml,
                emblemUrl,
                hospitalName,
                hospitalEnName,
                {
                  patientName,
                  gender,
                  age,
                  department,
                  ward,
                  bedNo,
                  patientNo,
                  admissionDate,
                },
              );
              setHistoryPreviewHtml(html);
            } else {
              setHistoryPreviewError('暂不支持该文书类型预览');
            }
            return;
          }
          const html = buildViewDocumentHtml(
            tpl,
            doc.formData,
            doc.doctorName || '',
            doc.doctorSigned || false,
            hospitalName,
            hospitalEnName,
          );
          setHistoryPreviewHtml(html);
        })
        .catch((err) => {
          if (cancelled) return;
          logger.error('加载历史文书详情失败', err);
          setHistoryPreviewError('加载失败，请稍后重试');
        })
        .finally(() => {
          if (!cancelled) setHistoryPreviewLoading(false);
        });

      return () => { cancelled = true; };
    }

    // 旧模式：有 templateId 的文书，从 localStorage 加载并结构化渲染
    if (!item.isPatientKeyMode && item.templateId && item.templateId > 0) {
      let cancelled = false;
      setHistoryPreviewLoading(true);
      setHistoryPreviewError('');
      setHistoryPreviewHtml('');
      setHistoryPreviewDoc(null);
      setHistoryIframeHeight(1123);

      getDocRecord(item.id)
        .then((doc) => {
          if (cancelled) return;
          const tpl = docTemplates.find((t) => t.id === Number(item.templateId));
          if (doc && tpl && doc.formData) {
            setHistoryPreviewDoc(doc);
            // 缓存 formData 用于列表摘要
            setHistoryFormDataCache((prev) => {
              const next = new Map(prev);
              next.set(doc.id, doc.formData);
              return next;
            });
            const html = buildViewDocumentHtml(
              tpl,
              doc.formData,
              doc.doctorName || '',
              doc.doctorSigned || false,
              hospitalName,
              hospitalEnName,
            );
            setHistoryPreviewHtml(html);
          } else if (doc && doc.formData && Object.keys(doc.formData).length > 0) {
            // 模板未找到但有 formData：结构化渲染
            const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
            const fd = doc.formData;
            const patientName = String(fd.patientName || '');
            const gender = String(fd.gender || '');
            const age = fd.age
              ? `${Array.isArray(fd.age) ? fd.age.join('') : fd.age}岁`
              : '';
            const department = String(fd.department || fd.dept || '');
            const ward = String(fd.ward || '');
            const bedNo = String(fd.bedNo || '');
            const patientNo = String(fd.inpatientNo || fd.patientNo || fd.mrNo || '');
            const admissionDate = String(fd.admissionDate || '');
            const bodyHtml = buildStructuredBodyFromFormData(fd);
            const html = buildHistoryPreviewHtml(
              doc.docName || item.name,
              bodyHtml,
              emblemUrl,
              hospitalName,
              hospitalEnName,
              {
                patientName,
                gender,
                age,
                department,
                ward,
                bedNo,
                patientNo,
                admissionDate,
              },
            );
            setHistoryPreviewDoc(doc);
            // 缓存 formData 用于列表摘要
            setHistoryFormDataCache((prev) => {
              const next = new Map(prev);
              next.set(doc.id, fd);
              return next;
            });
            setHistoryPreviewHtml(html);
          } else if (item.content) {
            const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
            // 检测是否为裸值竖排格式
            const isBare = isBareValueVerticalLayout(item.content);
            const bodyHtml = isBare
              ? buildStructuredBodyFromLines(item.content)
              : `<div style="white-space:pre-wrap;font-family:SimSun,'宋体',serif;line-height:1.9;font-size:14px;">${item.content}</div>`;
            const html = buildHistoryPreviewHtml(
              item.name,
              bodyHtml,
              emblemUrl,
              hospitalName,
              hospitalEnName,
            );
            setHistoryPreviewHtml(html);
          } else {
            setHistoryPreviewError('暂不支持该文书类型预览');
          }
        })
        .catch((err) => {
          if (cancelled) return;
          logger.warn('旧模式文书加载失败，降级为文本展示', err);
          if (item.content) {
            const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
            const isBare = isBareValueVerticalLayout(item.content);
            const bodyHtml = isBare
              ? buildStructuredBodyFromLines(item.content)
              : `<div style="white-space:pre-wrap;font-family:SimSun,'宋体',serif;line-height:1.9;font-size:14px;">${item.content}</div>`;
            const html = buildHistoryPreviewHtml(
              item.name,
              bodyHtml,
              emblemUrl,
              hospitalName,
              hospitalEnName,
            );
            setHistoryPreviewHtml(html);
          } else {
            setHistoryPreviewError('暂不支持该文书类型预览');
          }
        })
        .finally(() => {
          if (!cancelled) setHistoryPreviewLoading(false);
        });

      return () => { cancelled = true; };
    }

    // 旧模式纯文本（无 templateId）：用页眉+标题包装
    if (!item.isPatientKeyMode && item.content) {
      const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
      const isBare = isBareValueVerticalLayout(item.content);
      const bodyHtml = isBare
        ? buildStructuredBodyFromLines(item.content)
        : `<div style="white-space:pre-wrap;font-family:SimSun,'宋体',serif;line-height:1.9;font-size:14px;">${item.content}</div>`;
      const html = buildHistoryPreviewHtml(
        item.name,
        bodyHtml,
        emblemUrl,
        hospitalName,
        hospitalEnName,
      );
      setHistoryPreviewHtml(html);
      setHistoryPreviewError('');
      return;
    }

    // 最兜底：没有任何内容时，也展示文档名称和基本信息，不出现空白
    const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
    const bodyHtml = '<div style="padding:40px 0;text-align:center;color:#999;font-size:14px;">该文书暂无内容</div>';
    const html = buildHistoryPreviewHtml(
      item.name,
      bodyHtml,
      emblemUrl,
      hospitalName,
      hospitalEnName,
    );
    setHistoryPreviewDoc(null);
    setHistoryPreviewHtml(html);
    setHistoryPreviewError('');
  }, [selectedHistoryId, allHistoryFlat, hospitalName, hospitalEnName, hospitalEmblem]);

  // 全量历史转换为 A4DocumentDialog 需要的 ReferenceDoc 格式
  const referenceDocList: ReferenceDoc[] = useMemo(() => {
    return allHistoryFlat.map((h) => ({
      id: h.id,
      type: h.type,
      typeLabel: h.typeLabel,
      title: h.name,
      date: h.date,
      content: h.content,
    }));
  }, [allHistoryFlat]);

  // 历史文书「查看」全屏 A4 弹窗加载
  useEffect(() => {
    if (!historyViewOpen || !historyViewItemId) {
      setHistoryViewHtml('');
      return;
    }
    const item = allHistoryFlat.find((h) => h.id === historyViewItemId);
    if (!item) {
      setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#94a3b8;">未找到该文书</div>');
      return;
    }
    setHistoryViewTitle(item.name);
    setHistoryViewLoading(true);

    // 病程记录：调详情接口
    if (item.id.startsWith('progress-')) {
      let cancelled = false;
      getProgressNoteDetail(item.id)
        .then((detail) => {
          if (cancelled || !detail) {
            setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载失败，暂无病程详情</div>');
            return;
          }
          const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
          const titleEn: string = SECTION_EN_MAP[detail.title] || '';
          const patientNoLabel: string = getPatientNoLabel(detail.inpatientNo);
          const bodyHtml: string = `<div style="white-space:pre-wrap;font-family:SimSun,'宋体',serif;line-height:1.9;font-size:14px;">${detail.content || ''}</div>`;
          const bodyInner = buildEmrDocPrintHtml({
            emblemUrl,
            hospitalName,
            hospitalEn: hospitalEnName,
            title: detail.title || '病程记录',
            titleEn,
            patientName: detail.patientName || '',
            gender: detail.gender || '',
            age: detail.age || '',
            department: detail.department || '',
            ward: detail.ward || '',
            bedNo: detail.bedNo || '',
            patientNo: detail.inpatientNo || '',
            patientNoLabel,
            admissionDate: detail.admissionDate || '',
            bodyHtml,
            doctorName: detail.doctorName || '',
            signDate: detail.noteTime || '',
          });
          const html: string = `
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"/>
            <style>
              ${PRINT_HEADER_CSS}
              ${EMR_SECTION_TITLE_CSS}
              ${SIGNATURE_BLOCK_CSS}
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body { background: #fff; }
              body { padding: 20mm; font-family: SimSun, '宋体', serif; font-size: 14px; color: #1a202c; line-height: 1.8; }
              .print-body { font-size: 14px; line-height: 1.9; color: #1a202c; margin-top: 14px; }
            </style>
            </head><body>${bodyInner}</body></html>
          `;
          setHistoryViewHtml(html);
          // 缓存病程记录内容，用于列表摘要展示
          setProgressContentCache((prev) => {
            const next = new Map(prev);
            next.set(historyViewItemId || item.id, {
              content: detail.content || '',
              doctorName: detail.doctorName,
              noteTime: detail.noteTime,
              title: detail.title,
            });
            return next;
          });
        })
        .catch((err) => {
          if (cancelled) return;
          logger.error('加载病程记录详情失败', err);
          setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载失败，请稍后重试</div>');
        })
        .finally(() => {
          if (!cancelled) setHistoryViewLoading(false);
        });
      return () => { cancelled = true; };
    }

    // patientKey 模式：从 docRecords 加载
    if (item.isPatientKeyMode && item.docId) {
      let cancelled = false;
      getDocRecord(item.id)
        .then((doc) => {
          if (cancelled || !doc) {
            setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载失败</div>');
            return;
          }
          const tpl = docTemplates.find((t) => t.id === Number(item.docId));
          if (tpl && doc.formData) {
            const html = buildViewDocumentHtml(
              tpl,
              doc.formData,
              doc.doctorName || '',
              doc.doctorSigned || false,
              hospitalName,
              hospitalEnName,
            );
            setHistoryViewHtml(html);
          } else if (doc.formData && Object.keys(doc.formData).length > 0) {
            // 无模板时结构化渲染
            const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
            const fd = doc.formData as Record<string, string | string[]>;
            const bodyHtml = buildStructuredBodyFromFormData(fd);
            const html = buildHistoryPreviewHtml(
              doc.docName || item.name,
              bodyHtml,
              emblemUrl,
              hospitalName,
              hospitalEnName,
              {
                patientName: String(fd.patientName || ''),
                gender: String(fd.gender || ''),
                age: Array.isArray(fd.age) ? fd.age.join('') : String(fd.age || ''),
                department: String(fd.department || fd.dept || ''),
                ward: String(fd.ward || ''),
                bedNo: String(fd.bedNo || ''),
                patientNo: String(fd.inpatientNo || fd.patientNo || fd.mrNo || ''),
                admissionDate: String(fd.admissionDate || ''),
              },
            );
            setHistoryViewHtml(html);
          } else {
            setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#94a3b8;">该文书暂无内容</div>');
          }
        })
        .catch((err) => {
          if (cancelled) return;
          logger.error('加载历史文书详情失败', err);
          setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载失败，请稍后重试</div>');
        })
        .finally(() => {
          if (!cancelled) setHistoryViewLoading(false);
        });
      return () => { cancelled = true; };
    }

    // 旧模式：templateId 的文书
    if (!item.isPatientKeyMode && item.templateId && item.templateId > 0) {
      let cancelled = false;
      getDocRecord(item.id)
        .then((doc) => {
          if (cancelled) return;
          const tpl = docTemplates.find((t) => t.id === Number(item.templateId));
          if (doc && tpl && doc.formData) {
            const html = buildViewDocumentHtml(
              tpl,
              doc.formData,
              doc.doctorName || '',
              doc.doctorSigned || false,
              hospitalName,
              hospitalEnName,
            );
            setHistoryViewHtml(html);
          } else {
            setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#94a3b8;">暂不支持该文书类型预览</div>');
          }
        })
        .catch(() => {
          if (cancelled) return;
          setHistoryViewHtml('<div style="padding:40px;text-align:center;color:#ef4444;">加载失败，请稍后重试</div>');
        })
        .finally(() => {
          if (!cancelled) setHistoryViewLoading(false);
        });
      return () => { cancelled = true; };
    }

    // 兜底：纯文本内容预览
    setHistoryViewHtml(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"/>
      <style>
        body { padding: 20mm; font-family: SimSun, '宋体', serif; font-size: 14px; line-height: 1.8; }
        .title { text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; }
        .content { white-space: pre-wrap; }
      </style>
      </head><body>
        <div class="title">${item.name}</div>
        <div class="content">${item.content || '（暂无内容）'}</div>
      </body></html>
    `);
    setHistoryViewLoading(false);
  }, [historyViewOpen, historyViewItemId, allHistoryFlat, hospitalName, hospitalEnName, hospitalEmblem]);

  const handleHistoryView = useCallback((item: ExtendedHistoryItem) => {
    setHistoryViewItemId(item.id);
    setHistoryViewOpen(true);
  }, []);

  // 历史文书复制全文
  const handleCopyHistoryItem = useCallback(async (item: PatientHistoryItem) => {
    try {
      await navigator.clipboard.writeText(item.content);
      toast.success('已复制到剪贴板');
    } catch {
      toast.error('复制失败');
    }
  }, []);

  // 从历史面板插入到光标（处理选中文本优先）
  const handleInsertFromHistory = useCallback((item: PatientHistoryItem) => {
    // 优先用户在预览区选中的文本
    let textToInsert = '';
    const sel = window.getSelection();
    if (sel && sel.toString().trim()) {
      textToInsert = sel.toString();
    } else {
      textToInsert = item.content;
    }
    handleInsertToCursor(textToInsert);
  }, [handleInsertToCursor]);

  // ===== 监听编辑区内选区变化，持久化保存光标位置 =====
  useEffect(() => {
    const root = document.getElementById('docform-editor-root');
    if (!root) return;

    const saveSelection = (): void => {
      const active = document.activeElement as HTMLElement | null;
      if (!active) return;

      // textarea
      if (active.tagName === 'TEXTAREA') {
        const ta = active as HTMLTextAreaElement;
        savedTextareaRef.current = { el: ta, start: ta.selectionStart, end: ta.selectionEnd };
        lastFocusedInputRef.current = ta;
        savedRangeRef.current = null;
        return;
      }

      // 富文本 contenteditable
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        // 检查 range 是否在编辑区内
        if (root.contains(range.commonAncestorContainer)) {
          // 找到最近的 contenteditable 元素
          let node: Node | null = range.commonAncestorContainer;
          let editableEl: HTMLElement | null = null;
          while (node && node !== root) {
            if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).isContentEditable) {
              editableEl = node as HTMLElement;
              break;
            }
            node = node.parentNode;
          }
          if (editableEl) {
            savedRangeRef.current = { el: editableEl, range: range.cloneRange() };
            lastFocusedInputRef.current = editableEl;
            savedTextareaRef.current = null;
          }
        }
      }
    };

    document.addEventListener('selectionchange', saveSelection);
    root.addEventListener('keyup', saveSelection as EventListener);
    root.addEventListener('mouseup', saveSelection as EventListener);
    root.addEventListener('focusin', saveSelection as EventListener);

    return () => {
      document.removeEventListener('selectionchange', saveSelection);
      root.removeEventListener('keyup', saveSelection as EventListener);
      root.removeEventListener('mouseup', saveSelection as EventListener);
      root.removeEventListener('focusin', saveSelection as EventListener);
    };
  }, []);

  const emblemUrl = new URL(hospitalEmblem, window.location.href).href;

  const renderRichHtmlForDisplay = (html: string, formData: Record<string, string | string[]>): string => {
    let result = html;
    result = result.replace(/__EMBLEM_URL__/g, emblemUrl);
    // 空值的 assistant / assistantSignature 字段整行删除，避免残留「助手」相关标签
    const emptyHiddenKeys = ['assistant', 'assistantSignature'];
    for (const k of emptyHiddenKeys) {
      const v = formData[k];
      const isEmpty = v === undefined || v === null || (Array.isArray(v) ? v.join('').trim() === '' : String(v).trim() === '');
      if (isEmpty) {
        result = result.replace(/<div[^>]*style="[^"]*line-height:1\.8[^"]*"[^>]*>\s*<span[^>]*>[^<]*：<\/span>\s*<span[^>]*data-field="assistantSignature?"[^>]*>[^<]*<\/span>\s*<\/div>/g, '');
      }
    }
    result = result.replace(/<div[^>]*style="[^"]*line-height:1\.8[^>]*>\s*<span[^>]*font-weight:bold[^>]*>[^<]*：<\/span>\s*<span[^>]*data-field="([^"]+)"[^>]*>[^<]*<\/span>\s*<\/div>\s*<p[^>]*>\s*<span[^>]*data-field="\1"[^>]*>[^<]*<\/span>\s*<\/p>/g, (_, _key) => {
      return '';
    });
    const seenFields = new Set<string>();
    result = result.replace(/<span[^>]*data-field="([^"]+)"[^>]*>([^<]*)<\/span>/g, (match, key, _label) => {
      const value = formData[key];
      let displayValue = '';
      if (Array.isArray(value)) {
        displayValue = value.join('');
      } else if (value !== undefined && value !== null && String(value).trim() !== '') {
        displayValue = String(value);
      }
      if (displayValue) {
        if (seenFields.has(key)) return '';
        seenFields.add(key);
        return displayValue;
      }
      if (seenFields.has(key)) return '';
      seenFields.add(key);
      return '<span style="display:inline-block;min-width:6em;border-bottom:1px solid #000;padding:0 4px;text-align:center;font-size:inherit;">　</span>';
    });
    // 仅针对字段占位符（field-placeholder）做样式替换，避免影响标题等元素
    result = result.replace(/(<span[^>]*class="field-placeholder"[^>]*style=")([^"]*)(")/gi, (match, prefix, style, suffix) => {
      let s = style;
      s = s.replace(/background-color:#f8fafc;?/g, 'background:transparent;');
      s = s.replace(/color:#475569;?/g, 'color:inherit;');
      s = s.replace(/cursor:pointer;?/g, '');
      return prefix + s + suffix;
    });
    result = result.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (match, key) => {
      // 已通过 data-field 渲染过的字段不再重复显示
      if (seenFields.has(key)) return '';
      seenFields.add(key);
      const value = formData[key];
      let displayValue = '';
      if (Array.isArray(value)) {
        displayValue = value.join('');
      } else if (value !== undefined && value !== null && String(value).trim() !== '') {
        displayValue = String(value);
      }
      if (displayValue) return displayValue;
      return '<span style="display:inline-block;min-width:6em;border-bottom:1px solid #000;padding:0 4px;text-align:center;font-size:inherit;">　</span>';
    });
    return result;
  };

  const PRINT_RICH_CSS = `
    .field-placeholder { background: transparent !important; border: none !important; color: inherit !important; padding: 0 !important; display: inline !important; white-space: normal !important; word-break: break-all !important; }
    table { table-layout: fixed; width: 100%; border-collapse: collapse; border: 1px solid #000; font-size: 14px; line-height: 1.6; color: #000; }
    th, td { border: 1px solid #000; padding: 6px 8px; text-align: center; vertical-align: middle; word-break: break-word; overflow-wrap: break-word; }
    th { background-color: #f1f5f9; font-weight: 600; border-bottom-width: 2px; }
    .col-text { text-align: left; }
    .col-num { text-align: right; font-variant-numeric: tabular-nums; }
    .col-total { font-weight: 600; background-color: #f8fafc; }
    .doc-header { text-align: center; }
    .patient-info-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 12px; }
    .patient-info-item { display: flex; align-items: flex-end; min-width: 0; }
    .patient-info-label { flex-shrink: 0; width: auto; white-space: nowrap; font-weight: 500; text-align: left; }
    .patient-info-value { flex: 1; border-bottom: 1px solid #000; padding: 0 4px; text-align: center; min-height: 20px; line-height: 1.5; }
    .emr-section-title { margin: 16px 0 8px 0; padding-top: 8px; text-align: left; color: #000; display: inline-block; }
    .emr-section-title-cn { font-weight: 700; font-size: 15px; line-height: 1.4; color: #000; white-space: nowrap; display: inline-block; }
    .emr-section-title-en { font-size: 11px; font-weight: 400; line-height: 1.3; color: #000; letter-spacing: -0.02em; white-space: nowrap; margin-top: 2px; display: inline-block; }
  `;

  const handlePrint = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (printCooldownRef.current) return;
    printCooldownRef.current = true;
    setPrintLoading(true);

    // 富文本模式：直接调用 window.print()，RichTextEditor 已有完整的 @media print 样式
    // 打印时会自动隐藏工具栏、字段库、底部按钮等，保留纸张内容
    if (useRichMode && richHtml) {
      // 根据当前是否在查看弹窗中，给 body 加对应 class 控制打印区域
      const printModeClass = showViewDialog ? 'emr-print-view-mode' : 'emr-print-edit-mode';
      document.body.classList.add(printModeClass);

      const cleanup = (): void => {
        document.body.classList.remove(printModeClass);
        printCooldownRef.current = false;
        if (isMountedRef.current) setPrintLoading(false);
      };

      const doRichPrint = (): void => {
        // 确保字体加载完成
        const fontPromise = document.fonts?.ready ?? Promise.resolve();
        fontPromise
          .catch(() => { /* ignore font errors */ })
          .finally(() => {
            // 等待一帧重绘，确保样式应用
            requestAnimationFrame(() => {
              try {
                window.print();
              } catch (printErr: unknown) {
                logger.error('打印触发失败', printErr);
              }
              // 监听 afterprint 事件清理（兼容不同浏览器）
              const handleAfterPrint = (): void => {
                window.removeEventListener('afterprint', handleAfterPrint);
                cleanup();
              };
              window.addEventListener('afterprint', handleAfterPrint);
              // 兜底：1500ms 后强制清理
              setTimeout(() => {
                window.removeEventListener('afterprint', handleAfterPrint);
                cleanup();
              }, 1500);
            });
          });
      };

      // 收集当前可见区域内的图片，等待加载完成
      const scopeSelector = showViewDialog
        ? '#docform-view-dialog .a4-paper img'
        : '#docform-editor-root .a4-paper img';
      const allImgs: HTMLImageElement[] = Array.from(document.querySelectorAll(scopeSelector));
      const pending = allImgs.filter((img) => !img.complete || img.naturalWidth === 0);

      if (pending.length === 0) {
        doRichPrint();
        return;
      }

      let loaded = 0;
      const checkDone = (): void => {
        loaded += 1;
        if (loaded >= pending.length) doRichPrint();
      };
      const timeoutId = window.setTimeout(() => { doRichPrint(); }, 3000);
      pending.forEach((img) => {
        img.addEventListener('load', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
        img.addEventListener('error', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
      });
      return;
    }

    // 非富文本模式（表单模式）：保留原 window.open 逻辑
    if (!printRef.current || !record) {
      printCooldownRef.current = false;
      setPrintLoading(false);
      return;
    }
    const title = template.name;
    const win = window.open('', '_blank');
    if (!win) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      setPrintLoading(false);
      printCooldownRef.current = false;
      return;
    }
    win.document.open();

    const docHtml = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && stamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    win.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4 portrait; margin: 0; ${pageNumberEnabled ? '@bottom-center { content: "第 " counter(page) " 页 / 共 " counter(pages) " 页"; font-size: 10pt; color: #666; font-family: SimSun, serif; }' : ''} }
        html, body { margin: 0; padding: 0; width: 210mm; min-height: 297mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #000; background: #fff; }
        * { box-sizing: border-box; }
        ${PRINT_RICH_CSS}
      </style></head><body>
      ${docHtml}
      <script>
        (function() {
          var printed = false;
          function doPrint() {
            if (printed) return;
            printed = true;
            try { window.focus(); window.print(); } catch(e) {}
          }
          window.addEventListener('load', function() { setTimeout(doPrint, 200); });
        })();
      <\/script>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => {
      printCooldownRef.current = false;
      if (isMountedRef.current) {
        setPrintLoading(false);
      }
    }, 2000);
  };

  const handleExportImage = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (exportImageLoading) return;
    setExportImageLoading(true);

    // 富文本模式：直接对当前已渲染的 .a4-paper DOM 截图导出
    // 避免了把 HTML 塞进离屏容器导致的样式缺失，也避免了两个 RichTextEditor 同时响应事件
    if (useRichMode && richHtml) {
      const scopeSelector = showViewDialog
        ? '#docform-view-dialog .a4-paper'
        : '#docform-editor-root .a4-paper';
      const pageEls: HTMLElement[] = Array.from(document.querySelectorAll(scopeSelector));

      if (pageEls.length === 0) {
        toast.error('未找到可导出的页面内容');
        setExportImageLoading(false);
        return;
      }

      // 找到包含 transform:scale 的父容器，截图前临时去掉 scale
      const scaleParents: HTMLElement[] = [];
      let cur: HTMLElement | null = pageEls[0].parentElement;
      while (cur && cur !== document.body) {
        const cs = getComputedStyle(cur);
        const tf = cs.transform;
        if (tf && tf !== 'none' && tf.startsWith('matrix(')) {
          scaleParents.push(cur);
        }
        cur = cur.parentElement;
      }
      const origStyles = scaleParents.map((el) => el.getAttribute('style') || '');
      const restoreScale = (): void => {
        scaleParents.forEach((el, i) => {
          if (origStyles[i]) {
            el.setAttribute('style', origStyles[i]);
          } else {
            el.removeAttribute('style');
          }
        });
      };
      scaleParents.forEach((el) => {
        el.style.setProperty('transform', 'none', 'important');
      });

      const patientName = record.patientName || String(record.formData?.patientName || '');
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${patientName || '患者'}_${template.name}_${dateStr}`;

      // 给页面加清理类，隐藏装饰元素（导出图片不走 @media print）
      const cleanParents: HTMLElement[] = [];
      pageEls.forEach((el) => {
        const paper = el.closest('.paper-page, .a4-paper');
        if (paper) {
          paper.classList.add('print-clean-mode');
          cleanParents.push(paper as HTMLElement);
        }
      });

      // 先滚动到第一页到视口顶部，确保 html2canvas 能正确渲染
      pageEls[0]?.scrollIntoView({ behavior: 'auto', block: 'start', inline: 'nearest' });

      // 等待所有图片加载完成（最多 5 秒）
      const waitForImages = async (): Promise<void> => {
        const allImgs: HTMLImageElement[] = pageEls.flatMap((el: HTMLElement) =>
          Array.from(el.querySelectorAll('img')),
        );
        const pendingImgs = allImgs.filter(
          (img) => !img.complete || img.naturalWidth === 0,
        );
        if (pendingImgs.length === 0) return;
        pendingImgs.forEach((img) => {
          img.loading = 'eager';
          img.decoding = 'sync';
        });
        await Promise.race([
          Promise.all(
            pendingImgs.map(
              (img) =>
                new Promise<void>((resolve) => {
                  const done = (): void => {
                    img.removeEventListener('load', done);
                    img.removeEventListener('error', done);
                    resolve();
                  };
                  img.addEventListener('load', done);
                  img.addEventListener('error', done);
                }),
            ),
          ),
          new Promise<void>((resolve) => setTimeout(resolve, 5000)),
        ]);
      };

      import('html2canvas')
        .then(async ({ default: h2c }) => {
          // 等待字体加载 + 布局稳定
          if (document.fonts) {
            try { await document.fonts.ready; } catch { /* ignore */ }
          }
          try {
            await waitForImages();
          } catch (imgWaitErr) {
            logger.warn('等待图片加载超时，继续导出', imgWaitErr);
          }
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          await new Promise<void>((resolve) => setTimeout(resolve, 300));

          let successCount = 0;
          let failCount = 0;
          let lastError = '';

          for (let i = 0; i < pageEls.length; i++) {
            try {
              const canvas = await h2c(pageEls[i], {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: 794,
                windowHeight: 1123,
              });
              const dataUrl = canvas.toDataURL('image/png');
              const a = document.createElement('a');
              a.href = dataUrl;
              a.download = `${fileName}_第${i + 1}页.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              successCount += 1;
            } catch (pageErr: unknown) {
              const msg = pageErr instanceof Error ? pageErr.message : String(pageErr);
              logger.error(`导出第 ${i + 1} 页失败: ${msg}`, pageErr);
              failCount += 1;
              lastError = msg;
            }
          }

          if (successCount === 0) {
            toast.error(`导出失败：${lastError || '未知错误'}`);
          } else if (failCount > 0) {
            toast.success(
              `导出成功 ${successCount} 张，失败 ${failCount} 张${lastError ? `：${lastError}` : ''}`,
            );
          } else {
            toast.success(`导出成功，共 ${successCount} 张图片`);
          }
        })
        .catch((err: unknown) => {
          logger.error('加载 html2canvas 失败', err);
          const msg = err instanceof Error ? err.message : String(err);
          toast.error(`导出失败：${msg || '缺少依赖'}`);
        })
        .finally(() => {
          cleanParents.forEach((el) => el.classList.remove('print-clean-mode'));
          restoreScale();
          if (isMountedRef.current) setExportImageLoading(false);
        });
      return;
    }

    // 非富文本模式（表单模式）：保留原离屏分页导出逻辑
    const exportContainer = document.createElement('div');
    exportContainer.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 210mm;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
      overflow: visible;
    `;
    exportContainer.innerHTML = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && stamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    document.body.appendChild(exportContainer);

    // 导出取消令牌：组件卸载时中止后续操作
    const abortToken = { cancelled: false };
    exportAbortRef.current = abortToken;

    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        if (abortToken.cancelled) {
          if (exportContainer.parentNode) {
            document.body.removeChild(exportContainer);
          }
          if (isMountedRef.current) setExportImageLoading(false);
          return;
        }
        const patientName = record.patientName || String(record.formData?.patientName || '');
        const dateStr = new Date().toISOString().slice(0, 10);
        const fileName = `${patientName || '患者'}_${template.name}_${dateStr}`;
        exportA4PagedImages(exportContainer, { fileName })
          .catch((err: unknown) => {
            const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
            logger.error('导出图片失败', msg, err);
            toast.error('导出图片失败，请稍后重试');
          })
          .finally(() => {
            if (exportContainer.parentNode) {
              document.body.removeChild(exportContainer);
            }
            if (exportAbortRef.current === abortToken) {
              exportAbortRef.current = null;
            }
            if (isMountedRef.current) {
              setExportImageLoading(false);
            }
          });
      })
      .catch(() => {
        if (exportContainer.parentNode) {
          document.body.removeChild(exportContainer);
        }
        if (exportAbortRef.current === abortToken) {
          exportAbortRef.current = null;
        }
        if (isMountedRef.current) {
          setExportImageLoading(false);
        }
      });
  };

  const handleExportTemplate = async () => {
    if (exportTemplateLoading) return;
    setExportTemplateLoading(true);

    const patientName = record?.patientName || String(record?.formData?.patientName || '') || '患者';
    const dateStr = new Date().toISOString().slice(0, 10);
    const baseName = `${template.name}_${patientName}_${dateStr}`;

    try {
      // ========== 1. 生成并下载 PDF ==========
      await (async () => {
        // 富文本模式：直接对已渲染的 .a4-paper DOM 截图转 PDF
        if (useRichMode && richHtml) {
          const scopeSelector = showViewDialog
            ? '#docform-view-dialog .a4-paper'
            : '#docform-editor-root .a4-paper';
          const pageEls: HTMLElement[] = Array.from(document.querySelectorAll(scopeSelector));

          if (pageEls.length === 0) {
            throw new Error('未找到可导出的页面内容');
          }

          // 临时清除父容器 transform，避免截图变形
          const scaleParents: HTMLElement[] = [];
          let cur: HTMLElement | null = pageEls[0].parentElement;
          while (cur && cur !== document.body) {
            const cs = getComputedStyle(cur);
            const tf = cs.transform;
            if (tf && tf !== 'none' && tf.startsWith('matrix(')) {
              scaleParents.push(cur);
            }
            cur = cur.parentElement;
          }
          const origStyles = scaleParents.map((el) => el.getAttribute('style') || '');
          const restoreScale = (): void => {
            scaleParents.forEach((el, i) => {
              if (origStyles[i]) {
                el.setAttribute('style', origStyles[i]);
              } else {
                el.removeAttribute('style');
              }
            });
          };
          scaleParents.forEach((el) => {
            el.style.setProperty('transform', 'none', 'important');
          });

          // 添加打印清理类
          const cleanParents: HTMLElement[] = [];
          pageEls.forEach((el) => {
            const paper = el.closest('.paper-page, .a4-paper');
            if (paper) {
              paper.classList.add('print-clean-mode');
              cleanParents.push(paper as HTMLElement);
            }
          });

          try {
            const { default: h2c } = await import('html2canvas');
            const { default: jsPDF } = await import('jspdf');

            if (document.fonts) {
              try { await document.fonts.ready; } catch { /* ignore */ }
            }
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            await new Promise<void>((resolve) => setTimeout(resolve, 200));

            const pdf = new jsPDF({
              orientation: 'portrait',
              unit: 'mm',
              format: 'a4',
            });

            const pageWidthMm = 210;
            const pageHeightMm = 297;

            for (let i = 0; i < pageEls.length; i++) {
              const canvas = await h2c(pageEls[i], {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
              });

              const imgData = canvas.toDataURL('image/jpeg', 0.92);

              if (i > 0) {
                pdf.addPage();
              }
              pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
            }

            pdf.save(`${baseName}.pdf`);
          } finally {
            cleanParents.forEach((el) => el.classList.remove('print-clean-mode'));
            restoreScale();
          }
        } else {
          // 表单模式：构建离屏容器，用 buildViewDocumentHtml 生成 HTML 后转 PDF
          const formData = record?.formData as Record<string, string | string[]> || {};
          const exportContainer = document.createElement('div');
          exportContainer.style.cssText = `
            position: fixed;
            left: -99999px;
            top: 0;
            width: 210mm;
            font-family: "SimSun", "宋体", serif;
            font-size: 14px;
            line-height: 1.8;
            color: #000;
            background: #fff;
            overflow: visible;
          `;
          exportContainer.innerHTML = buildViewDocumentHtml(
            template,
            formData,
            record?.doctorName || '',
            record?.doctorSigned || false,
            hospitalName,
            hospitalEnName,
            isStampEnabled && stamped,
            isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
            firstCourseRecord,
          );
          document.body.appendChild(exportContainer);

          try {
            const { exportA4PagedCanvases } = await import('@client/src/utils/export-a4-image');
            const { default: jsPDF } = await import('jspdf');

            const canvases = await exportA4PagedCanvases(exportContainer);

            const pdf = new jsPDF({
              orientation: 'portrait',
              unit: 'mm',
              format: 'a4',
            });

            const pageWidthMm = 210;
            const pageHeightMm = 297;

            for (let i = 0; i < canvases.length; i++) {
              const imgData = canvases[i].toDataURL('image/jpeg', 0.92);
              if (i > 0) {
                pdf.addPage();
              }
              pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
            }

            pdf.save(`${baseName}.pdf`);
          } finally {
            if (exportContainer.parentNode) {
              document.body.removeChild(exportContainer);
            }
          }
        }
      })();

      // ========== 2. 等待 500ms 后生成并下载 DOCX ==========
      await new Promise<void>((resolve) => setTimeout(resolve, 500));

      await (async () => {
        const docxModule = await import('docx');
        const { saveAs } = await import('file-saver');
        const {
          Document,
          Packer,
          Paragraph,
          TextRun,
          HeadingLevel,
          AlignmentType,
          Table,
          TableRow,
          TableCell,
          WidthType,
          BorderStyle,
        } = docxModule;

        const formData = record?.formData as Record<string, unknown> || {};
        const fd = formData as Record<string, string | string[] | undefined>;

        const children = [];

        // 医院名（页眉效果，用顶部段落模拟）
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: hospitalName,
                size: 32, // 16pt
                bold: true,
              }),
            ],
          }),
        );
        children.push(new Paragraph({ text: '', spacing: { after: 100 } }));

        // 文书标题
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: template.name,
                size: 36, // 18pt
                bold: true,
              }),
            ],
            spacing: { after: 200 },
          }),
        );
        children.push(new Paragraph({ text: '', spacing: { after: 200 } }));

        // 患者信息行（用表格两列布局）
        const patientFields = [
          { key: 'patientName', label: '姓名' },
          { key: 'gender', label: '性别' },
          { key: 'age', label: '年龄' },
          { key: 'department', label: '科室' },
          { key: 'bedNo', label: '床号' },
          { key: 'inpatientNo', label: '住院号' },
          { key: 'patientNo', label: '病历号' },
          { key: 'outpatientNo', label: '门诊号' },
        ];

        const patientCells = [];
        for (const pf of patientFields) {
          const val = fd[pf.key];
          if (val !== undefined && val !== null && String(val).trim() !== '') {
            patientCells.push(
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({ text: `${pf.label}：`, bold: true, size: 24 }),
                      new TextRun({ text: String(val), size: 24 }),
                    ],
                  }),
                ],
              }),
            );
          }
        }

        if (patientCells.length > 0) {
          // 每行两格
          const rows = [];
          for (let i = 0; i < patientCells.length; i += 2) {
            const rowCells = [patientCells[i]];
            if (patientCells[i + 1]) {
              rowCells.push(patientCells[i + 1]);
            } else {
              rowCells.push(new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, children: [new Paragraph('')] }));
            }
            rows.push(new TableRow({ children: rowCells }));
          }
          children.push(
            new Table({
              rows,
              width: { size: 100, type: WidthType.PERCENTAGE },
            }),
          );
          children.push(new Paragraph({ text: '', spacing: { after: 200 } }));
        }

        // 正文：遍历 template.fields
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: '———————— 正文 ————————', bold: true, size: 28 }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 200 },
          }),
        );

        for (const field of template.fields) {
          const key = field.key;
          const label = field.label;
          const type = field.type;
          let rawVal = fd[key];
          if (rawVal === undefined || rawVal === null) {
            rawVal = '';
          }
          const val = Array.isArray(rawVal) ? rawVal.join('、') : String(rawVal);

          // 跳过纯患者信息字段（已在上方表格展示）
          if (['patientName', 'gender', 'age', 'department', 'bedNo', 'inpatientNo', 'patientNo', 'outpatientNo'].includes(key)) {
            continue;
          }
          // 跳过富文本内容字段、隐藏字段
          if (key === 'richContent' || key === 'doctorName' || key === 'issueDate' || key === 'visitDate') {
            continue;
          }

          if (type === 'textarea') {
            // 多行文本：label 加粗一行 + 内容换行
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: label, bold: true, size: 24 }),
                ],
                spacing: { before: 100, after: 60 },
              }),
            );
            if (val) {
              const lines = val.split(/\n/);
              for (const line of lines) {
                children.push(
                  new Paragraph({
                    children: [
                      new TextRun({ text: line || ' ', size: 24 }),
                    ],
                    spacing: { line: 360 },
                  }),
                );
              }
            } else {
              children.push(
                new Paragraph({
                  children: [new TextRun({ text: ' ', size: 24 })],
                }),
              );
            }
          } else {
            // 单行类型：label + value 同一行
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `${label}：`, bold: true, size: 24 }),
                  new TextRun({ text: val || ' ', size: 24 }),
                ],
                spacing: { before: 80, after: 80 },
              }),
            );
          }
        }

        // 富文本模式下：附加富文本内容
        if (useRichMode && richHtml) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: '———————— 详细内容 ————————', bold: true, size: 28 }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 200 },
            }),
          );
          // 简单处理：用 div 提取纯文本，按段落分割
          const tmp = document.createElement('div');
          tmp.innerHTML = richHtml;
          const plainText = tmp.textContent || tmp.innerText || '';
          const paragraphs = plainText.split(/\n+/).filter((p) => p.trim().length > 0);
          for (const p of paragraphs) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: p, size: 24 })],
                spacing: { line: 360, after: 100 },
              }),
            );
          }
        }

        // 签名区：底部右侧
        children.push(new Paragraph({ text: '', spacing: { before: 400, after: 200 } }));
        children.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: '医师签名：______________', size: 24 }),
            ],
            spacing: { after: 100 },
          }),
        );
        children.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `日期：${new Date().toISOString().slice(0, 10)}`, size: 24 }),
            ],
          }),
        );

        const doc = new Document({
          sections: [
            {
              properties: {
                page: {
                  margin: {
                    top: 1134, // 2cm
                    right: 1134,
                    bottom: 1134,
                    left: 1134,
                  },
                },
              },
              children,
            },
          ],
        });

        const blob = await Packer.toBlob(doc);
        saveAs(blob, `${baseName}.docx`);
      })();

      toast.success('导出成功：PDF 和 DOCX 文件已下载');
    } catch (err: unknown) {
      logger.error('导出模板失败', err);
      toast.error('导出失败，请稍后重试');
    } finally {
      if (isMountedRef.current) {
        setExportTemplateLoading(false);
      }
    }
  };

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <AlertTriangle size={40} className="mb-3 opacity-60 text-amber-500" />
        <p className="text-base text-slate-600 font-medium">该文书类型暂未开放</p>
        <p className="text-sm text-slate-400 mt-1">
          模板 ID：{docId || '未知'}
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => navigate(listPath)}
        >
          <ArrowLeft size={16} className="mr-1" />
          返回文书列表
        </Button>
      </div>
    );
  }

  if (!record) {
    return <PageLoader />;
  }

  return (
    <div id="docform-editor-root" className="space-y-4 pb-8">
      {/* 打印专用样式：查看弹窗打开时通过 body.emr-print-view-mode 控制只打印弹窗内容 */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 查看态：隐藏编辑区根节点 */
          body.emr-print-view-mode #docform-editor-root {
            display: none !important;
          }
          /* 查看态 Dialog 内容：撑满页面，去掉定位和装饰 */
          body.emr-print-view-mode #docform-view-dialog {
            position: static !important;
            left: auto !important;
            right: auto !important;
            top: auto !important;
            bottom: auto !important;
            transform: none !important;
            width: 210mm !important;
            max-width: none !important;
            max-height: none !important;
            height: auto !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 auto !important;
            padding: 0 !important;
            background: #fff !important;
            overflow: visible !important;
            display: block !important;
          }
          /* 查看态：隐藏头部、底部、参考资料抽屉 */
          body.emr-print-view-mode #docform-view-dialog > header,
          body.emr-print-view-mode #docform-view-dialog > div:last-of-type {
            display: none !important;
          }
          /* 查看态：主体区域只保留左侧纸张，隐藏右侧抽屉 */
          body.emr-print-view-mode #docform-view-dialog > div:nth-of-type(2) {
            display: block !important;
            overflow: visible !important;
            max-height: none !important;
            background: #fff !important;
          }
          body.emr-print-view-mode #docform-view-dialog > div:nth-of-type(2) > div:last-child {
            display: none !important;
          }
          body.emr-print-view-mode #docform-view-dialog > div:nth-of-type(2) > div:nth-of-type(1) {
            overflow: visible !important;
            max-height: none !important;
          }
          /* 纸张容器和页面：去掉缩放和阴影 */
          .paper-container { transform: none !important; }
          .a4-paper { box-shadow: none !important; }
        }
      `}</style>
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(listPath)}
            aria-label="返回"
          >
            <ArrowLeft size={18} />
          </Button>
          <div className="flex items-start gap-2 pt-0.5">
            <FileText size={18} className="text-blue-600 flex-shrink-0 mt-1" />
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-slate-800 leading-tight">{template.name}</h1>
              <p className="text-xs text-slate-500 mt-1">
                {template.cat} · #{template.id}
                {record.mrNo && <span className="ml-2 text-blue-600 font-medium">病历号：{record.mrNo}</span>}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {record.qcStatus && record.qcStatus !== 'pending' && (
            <Badge
              variant="outline"
              className={
                record.qcStatus === 'approved' ? 'border-green-400 bg-green-50 text-green-700 gap-1 px-2 py-1 text-xs' :
                record.qcStatus === 'rejected' ? 'border-red-400 bg-red-50 text-red-700 gap-1 px-2 py-1 text-xs' :
                record.qcStatus === 'reviewing' ? 'border-amber-400 bg-amber-50 text-amber-700 gap-1 px-2 py-1 text-xs' :
                'gap-1 px-2 py-1 text-xs'
              }
            >
              <ShieldCheck size={12} />
              {QC_DOC_STATUS_LABELS[record.qcStatus] || '质控中'}
            </Badge>
          )}
          {hasRichTemplate && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUseRichMode((prev) => !prev)}
              className={`gap-1 ${useRichMode ? 'border-blue-300 text-blue-600 bg-blue-50' : ''}`}
            >
              <FileText size={14} />
              {useRichMode ? '富文本模式' : '表单模式'}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // 记录当前聚焦的输入元素，用于插入到光标处
              const active = document.activeElement as HTMLElement | null;
              if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT' || active.isContentEditable)) {
                lastFocusedInputRef.current = active;
              } else if (active) {
                // 检查父级是否有 contenteditable
                let p: HTMLElement | null = active.parentElement;
                while (p) {
                  if (p.isContentEditable) {
                    lastFocusedInputRef.current = p;
                    break;
                  }
                  p = p.parentElement;
                }
              }
              setShowHistory(!showHistory);
            }}
            className={`gap-1 ${showHistory ? 'border-blue-300 text-blue-600 bg-blue-50' : ''}`}
          >
            <History size={14} />
            历史记录 {allHistoryFlat.length > 0 && `(${allHistoryFlat.length})`}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowViewDialog(true)} className="gap-1">
            <Eye size={14} />
            查看
          </Button>
          {isStampEnabled && (
            <Button variant="outline" size="sm" onClick={() => setStamped((prev) => !prev)} className="gap-1">
              {stamped ? '取消盖章' : '盖章'}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumberEnabled(!pageNumberEnabled)}
            className={`gap-1 ${pageNumberEnabled ? 'border-blue-300 text-blue-600 bg-blue-50' : ''}`}
          >
            <FileText size={14} />
            页码{pageNumberEnabled ? '开' : '关'}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1" disabled={printLoading}>
            <Printer size={14} />
            {printLoading ? '处理中...' : '打印'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1" disabled={exportImageLoading}>
            <ImageIcon size={14} />
            {exportImageLoading ? '处理中...' : '导出图片'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportTemplate} className="gap-1" disabled={exportTemplateLoading}>
            <FileText size={14} />
            {exportTemplateLoading ? '导出中...' : '导出模板'}
          </Button>
          <Button size="sm" onClick={() => handleSave('saved')} className="gap-1">
            <Save size={14} />
            保存
          </Button>
          {record.status === 'pending_review' || record.status === 'qc_pending' || record.status === 'qc_done' ? (
            <>
              <Button size="sm" disabled className="gap-1">
                <Send size={14} />
                {record.status === 'qc_done' ? '已质控' : record.status === 'qc_pending' ? '待质控' : '待审核'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRevokeSubmit}
                className="gap-1 text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500"
              >
                <RotateCcw size={14} />
                撤回
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => handleSave('pending_review')} className="gap-1">
              <Send size={14} />
              提交审核
            </Button>
          )}
        </div>
      </div>

      {/* ② 独立患者选择栏（操作栏下方、A4编辑区上方） */}
      <div ref={patientBarRef} className="bg-white border border-slate-200 rounded-lg px-4 py-2 flex items-center gap-4 flex-wrap print:hidden transition-all duration-300">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500 flex-shrink-0">选择患者：</span>
          <PatientSelect
            value={record.patientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
        {record.patientId && (
          <div className="text-sm text-slate-600 flex items-center gap-3 flex-wrap">
            <span className="font-medium text-slate-800">{record.patientName || String(record.formData.patientName || '')}</span>
            <span className="text-slate-400">·</span>
            <span>{String(record.formData.gender || '-')}</span>
            <span className="text-slate-400">·</span>
            <span>{record.formData.age ? `${Array.isArray(record.formData.age) ? record.formData.age.join('') : record.formData.age}岁` : '-'}</span>
            {record.formData.bedNo && (<><span className="text-slate-400">·</span><span>床号：{String(record.formData.bedNo)}</span></>)}
            {(record.formData.inpatientNo || record.formData.patientNo) && (<><span className="text-slate-400">·</span><span>住院号：{String(record.formData.inpatientNo || record.formData.patientNo)}</span></>)}
          </div>
        )}
      </div>

      {record.qcStatus === 'rejected' && record.qcComment && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 print:hidden">
          <div className="flex items-start gap-2">
            <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-red-700 mb-1">质控退回意见</div>
              <div className="text-sm text-red-600 whitespace-pre-wrap">{record.qcComment}</div>
              {record.qcReviewer && (
                <div className="text-xs text-red-400 mt-1">
                  — {record.qcReviewer} · {record.qcReviewedAt ? new Date(record.qcReviewedAt).toLocaleString('zh-CN') : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 主内容区：左编辑 + 右历史 并排布局 */}
      <div className="flex gap-4 items-start print:block">
        {/* 左栏：A4 编辑区 */}
        <div className="flex-1 min-w-0">
      {/* A4 编辑区容器：限高 + 内部滚动，整体A4纸风格 */}
      <div
        className="bg-slate-100 rounded-lg overflow-hidden print:bg-transparent print:rounded-none print:overflow-visible"
        style={{
          backgroundColor: '#f1f5f9',
          maxHeight: 'calc(100vh - 140px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 编辑区：富文本模式下编辑器撑满容器（菜单/工具栏/标尺在纸外），表单模式保留 A4 白纸结构 */}
        {useRichMode ? (
          <div className="flex-1 flex flex-col overflow-hidden print:overflow-visible">
            <RichTextEditor
              value={(() => {
                let v = richHtml.replace(/__EMBLEM_URL__/g, emblemUrl);
                // 仅针对字段占位符（field-placeholder）做样式替换，避免影响标题等元素
                v = v.replace(/(<span[^>]*class="field-placeholder"[^>]*style=")([^"]*)(")/gi, (match, prefix, style, suffix) => {
                  let s = style;
                  s = s.replace(/background-color:#f8fafc;?/g, 'background:transparent;');
                  s = s.replace(/color:#475569;?/g, 'color:inherit;');
                  s = s.replace(/cursor:pointer;?/g, '');
                  s = s.replace(/white-space:nowrap;?/g, '');
                  s = s.replace(/vertical-align:baseline;?/g, '');
                  return prefix + s + suffix;
                });
                return v;
              })()}
              onChange={(html: string) => setRichHtml(html.replace(new RegExp(emblemUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '__EMBLEM_URL__'))}
              minHeight="100%"
              pageNumberEnabled={pageNumberEnabled}
              onPageNumberChange={setPageNumberEnabled}
              title={template.name + ' - 模板编辑器'}
              showTitleBar={false}
              showFieldPanel={true}
              fieldGroups={fieldGroupsForEditor}
              fieldTypes={fieldTypesForEditor}
              onFieldChange={(key: string, value: string) => updateField(key, value)}
              exportFileNamePrefix={`${record?.patientName || '患者'}_${template.name || '病历'}`}
            />
          </div>
        ) : (
        <div className="a4-canvas flex-1 min-h-0 print:overflow-visible print:p-0">
        <div ref={printRef} data-print-content>
          <PagedA4Container
            bareMode
            headerFirstPageOnly
            pageHeader={
              <EmrDocumentHeader
                title={template.name}
                patient={contextPatient}
              />
            }
          >
            <div style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '14px', lineHeight: '1.8', color: '#000' }}>
          {template.id === 54 && (
            <Badge variant="destructive" className="absolute top-6 right-6 text-base px-3 py-1 font-bold">麻</Badge>
          )}
          {template.id === 55 && (
            <Badge className={`absolute top-6 right-6 text-base px-3 py-1 font-bold ${
              record.formData.psychotropicCategory?.includes('第一类')
                ? 'bg-pink-600 text-white border-pink-600'
                : 'bg-pink-200 text-pink-700 border-pink-300'
            }`}>
              {record.formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}
            </Badge>
          )}
              {template.id === 54 && (
                <div className="text-red-600 font-medium text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  麻醉药品专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}
              {template.id === 55 && (
                <div className="text-pink-600 font-medium text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  {record.formData.psychotropicCategory || '精神药品'}专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}
              {template.id !== 54 && template.id !== 55 && !isConsentTemplate(template) && (
                <div className="text-slate-500 text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  {template.desc}
                </div>
              )}

            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {template.id === 55
                ? renderPsychotropicPrescriptionForm(template.fields, record.formData, updateField)
                : template.id === 79
                ? renderSurgerySafetyForm(template.fields, record.formData, updateField)
                : (
                  <>
                    {template.id === 17 && (
                      <div className="mb-4 p-3 border border-blue-200 rounded-lg bg-blue-50/50" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                            <FileText size={14} className="text-blue-500" />
                            首次病程记录（引用）
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-xs gap-1"
                            onClick={() => {
                              if (firstCourseRecord) {
                                navigate(`/hospital/emr/center/16/${firstCourseRecord.id}`);
                              } else {
                                navigate('/hospital/emr/center/16/new');
                              }
                            }}
                          >
                            <ExternalLink size={12} />
                            {firstCourseRecord ? '打开原文' : '去书写'}
                          </Button>
                        </div>
                        {firstCourseLoading ? (
                          <div className="text-xs text-slate-400 py-2">加载中...</div>
                        ) : firstCourseRecord ? (
                          <div className="text-xs text-slate-600 space-y-1">
                            <div>记录时间：{firstCourseRecord.createdAt ? fmtDateTime(firstCourseRecord.createdAt) : '—'}</div>
                            <div className="text-slate-500 text-xs">
                              {firstCourseRecord.formData?.caseFeature
                                ? String(firstCourseRecord.formData.caseFeature).slice(0, 100) + (String(firstCourseRecord.formData.caseFeature).length > 100 ? '...' : '')
                                : '点击「打开原文」查看完整首次病程记录内容'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-amber-600 flex items-center gap-1 py-1">
                            <AlertTriangle size={12} />
                            首次病程记录未完成，请先书写首次病程记录
                          </div>
                        )}
                      </div>
                    )}
                    {renderFormSections(template.fields, record.formData, updateField, updateFieldArray, template.id, template.name,
                    template.id === 9 ? (
                      <div style={{ width: '100%', maxWidth: '100%', padding: '0 2px', boxSizing: 'border-box', fontSize: '12px', fontFamily: 'SimSun, "宋体", serif' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: '6px', columnGap: '12px', fontSize: '12px', color: '#000', lineHeight: '1.6', width: '100%' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>姓名：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{record.patientName || String(record.formData.patientName || '—')}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>性别：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{String(record.formData.gender || '—')}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>年龄：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{record.formData.age ? `${Array.isArray(record.formData.age) ? record.formData.age.join('') : record.formData.age}岁` : '—'}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>科别：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{String(record.formData.department || record.formData.dept || '—')}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>床号：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{String(record.formData.bedNo || '—')}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 calc(33.33% - 12px)', minWidth: 0 }}>
                            <span style={{ width: '4em', minWidth: '4em', flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap' }}>住院号：</span>
                            <span style={{ flex: 1, minWidth: 0, borderBottom: '1px solid #94a3b8', padding: '0 4px 1px', textAlign: 'center', whiteSpace: 'normal', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{String(record.formData.inpatientNo || record.formData.patientNo || '—')}</span>
                          </div>
                        </div>
                      </div>
                    ) : undefined,
                    isConsentTemplate(template)
                  )}
                    </>
                  )}
            </div>

            <div
              className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between print:hidden"
              style={{ fontFamily: '"PingFang SC", sans-serif' }}
            >
              <div className="text-sm text-slate-500">
                状态：
                <span className={getStatusBadgeClass(record.status)}>
                  {getStatusLabel(record.status)}
                </span>
                <span className="ml-4">
                  更新时间：{record.updatedAt ? formatDateTime(new Date(record.updatedAt)) : ''}
                </span>
              </div>
            </div>
            </div>
          </PagedA4Container>
        </div>
        </div>
        )}

        {/* 底部固定操作栏（sticky，编辑时始终可见） */}
        <div
          className="flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200 print:hidden"
          style={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <div className="text-xs text-slate-500">
            状态：<span className={getStatusBadgeClass(record.status)}>{getStatusLabel(record.status)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1 h-7 text-xs" disabled={printLoading}>
              <Printer size={12} />
              {printLoading ? '处理中...' : '打印'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1 h-7 text-xs" disabled={exportImageLoading}>
              <ImageIcon size={12} />
              {exportImageLoading ? '处理中...' : '导出图片'}
            </Button>
            <Button size="sm" onClick={() => handleSave('draft')} className="gap-1 h-7 text-xs">
              <Save size={12} />
              保存
            </Button>
            {record.status === 'pending_review' || record.status === 'qc_pending' || record.status === 'qc_done' ? (
              <Button
                size="sm"
                variant="outline"
                onClick={handleRevokeSubmit}
                className="gap-1 h-7 text-xs text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500"
              >
                <RotateCcw size={12} />
                撤回
              </Button>
            ) : (
              <Button size="sm" onClick={() => handleSave('pending_review')} className="gap-1 h-7 text-xs">
                <Send size={12} />
                提交审核
              </Button>
            )}
          </div>
        </div>
      </div>
        </div>

        {/* 右栏：历史文书面板（并排布局，可拖拽调整宽度，可收起） */}
        {showHistory && (
          <div className="flex-shrink-0 flex items-stretch print:hidden">
            {/* 拖拽分隔条 */}
            <div
              ref={historyResizeRef}
              className="w-1 flex-shrink-0 cursor-col-resize hover:bg-blue-400 transition-colors bg-slate-200 rounded-sm self-stretch"
              title="拖拽调整宽度"
            />
            {/* 收起状态：只显示展开按钮窄条 */}
            {historyCollapsed ? (
              <div
                className="flex flex-col items-center justify-start pt-4 bg-white border border-slate-200 rounded-lg w-12 flex-shrink-0"
                style={{ minHeight: '400px' }}
              >
                <button
                  type="button"
                  onClick={() => setHistoryCollapsed(false)}
                  className="p-2 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                  title="展开历史记录面板"
                  aria-label="展开历史记录面板"
                >
                  <BookOpen className="w-4 h-4" />
                </button>
                <div className="text-[10px] text-slate-400 mt-1 writing-vertical" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                  历史记录
                </div>
              </div>
            ) : (
      <div
        className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col flex-shrink-0 overflow-hidden"
        style={{ width: `${historyDrawerWidth}px`, maxHeight: 'calc(100vh - 140px)' }}
        ref={historyPanelRef}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <BookOpen className="w-4 h-4" />
            历史文书
            <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-normal text-slate-500">
              {allHistoryFlat.length}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setHistoryCollapsed(true)}
              className="p-1.5 rounded hover:bg-slate-100"
              title="收起面板"
              aria-label="收起历史记录面板"
            >
              <GripVertical className="w-4 h-4 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="p-1.5 rounded hover:bg-slate-100"
              aria-label="关闭历史记录"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>

        {/* 搜索 + 全部展开/折叠 */}
        <div className="px-3 py-2 border-b border-slate-100 flex-shrink-0 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="按文书名搜索..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (isPatientKeyMode) {
                const allCollapsed = CATEGORY_ORDER.every((k) => collapsedCategoryGroups[k]);
                const next: Record<string, boolean> = { ...collapsedCategoryGroups };
                for (const k of CATEGORY_ORDER) {
                  next[k] = !allCollapsed;
                }
                setCollapsedCategoryGroups(next);
              } else {
                const allCollapsed = GROUP_ORDER.every((t) => collapsedGroups[t]);
                const next: Record<HistoryDocType, boolean> = { ...collapsedGroups };
                for (const t of GROUP_ORDER) {
                  next[t] = !allCollapsed ? true : false;
                }
                setCollapsedGroups(next);
              }
            }}
            className="h-8 px-2 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded flex-shrink-0"
            title={
              isPatientKeyMode
                ? CATEGORY_ORDER.every((k) => collapsedCategoryGroups[k]) ? '全部展开' : '全部折叠'
                : GROUP_ORDER.every((t) => collapsedGroups[t]) ? '全部展开' : '全部折叠'
            }
          >
            {isPatientKeyMode
              ? CATEGORY_ORDER.every((k) => collapsedCategoryGroups[k]) ? '全部展开' : '全部折叠'
              : GROUP_ORDER.every((t) => collapsedGroups[t]) ? '全部展开' : '全部折叠'
            }
          </button>
        </div>

        {/* 分组折叠的文书列表 */}
        <div
          className="flex-1 min-h-0 overflow-y-auto px-2 pb-20"
          style={{ overscrollBehavior: 'contain' }}
        >
          {historyLoading ? (
            <div className="text-xs text-slate-400 text-center py-10">加载中...</div>
          ) : filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <BookOpen className="w-10 h-10 mb-2 opacity-30" />
              <div className="text-xs">
                {allHistoryFlat.length === 0
                  ? '暂无该患者的历史文书记录'
                  : '未找到匹配的文书'}
              </div>
            </div>
          ) : (
            <div className="py-2 space-y-3">
              {activeGroupOrder.map((gKey) => {
                const groupItems = groupedHistory[gKey] || [];
                if (groupItems.length === 0) return null;
                const isCollapsed = isPatientKeyMode
                  ? collapsedCategoryGroups[gKey] ?? false
                  : collapsedGroups[gKey as HistoryDocType] ?? false;
                const toggleCollapsed = (): void => {
                  if (isPatientKeyMode) {
                    setCollapsedCategoryGroups((prev) => ({
                      ...prev,
                      [gKey]: !prev[gKey],
                    }));
                  } else {
                    setCollapsedGroups((prev) => ({
                      ...prev,
                      [gKey as HistoryDocType]: !prev[gKey as HistoryDocType],
                    }));
                  }
                };
                return (
                  <div key={gKey} className="rounded border border-slate-200 overflow-hidden">
                    {/* 分组标题栏 */}
                    <button
                      type="button"
                      onClick={toggleCollapsed}
                      className="w-full flex items-center justify-between px-2.5 py-2 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                    >
                      <div className="flex items-center gap-2">
                        <svg
                          className={
                            'w-3 h-3 text-slate-400 transition-transform ' +
                            (isCollapsed ? '' : 'rotate-90')
                          }
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                        <span className="text-xs font-medium text-slate-700">
                          {activeGroupLabels[gKey] || gKey}
                        </span>
                        <Badge
                          variant="outline"
                          className="h-5 px-1.5 text-[10px] font-normal text-slate-500"
                        >
                          {groupItems.length}
                        </Badge>
                      </div>
                    </button>

                    {/* 分组内列表 */}
                    {!isCollapsed && (
                      <div className="border-t border-slate-100">
                        <div className="space-y-1 py-1 px-1">
                          {groupItems.map((item: ExtendedHistoryItem) => (
                            <div
                              key={item.id}
                              className={
                                'rounded border transition-colors block ' +
                                (selectedHistoryId === item.id
                                  ? 'border-blue-300 bg-blue-50/50'
                                  : 'border-transparent hover:border-slate-200 hover:bg-slate-50')
                              }
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedHistoryId(
                                  selectedHistoryId === item.id ? null : item.id
                                )}
                                className="w-full text-left px-2.5 py-2 block"
                              >
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div className="truncate font-medium text-xs flex-1 text-slate-700 min-w-0">
                                  {item.name}
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  <button
                                    type="button"
                                    className="p-1 rounded hover:bg-blue-100 text-slate-400 hover:text-blue-600 transition-colors"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleHistoryView(item);
                                    }}
                                    title="查看完整文书"
                                    aria-label="查看完整文书"
                                  >
                                    <Eye size={12} />
                                  </button>
                                  {item.hasContent ? (
                                    <Badge
                                      className="h-5 px-1.5 text-[10px] font-normal bg-green-50 text-green-600 border-green-200"
                                    >
                                      有内容
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="outline"
                                      className="h-5 px-1.5 text-[10px] font-normal text-slate-400 border-slate-200"
                                    >
                                      未填写
                                    </Badge>
                                  )}
                                  <Badge
                                    variant="outline"
                                    className="h-5 px-1.5 text-[10px] font-normal"
                                  >
                                    {item.typeLabel}
                                  </Badge>
                                </div>
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-2 flex-wrap">
                                {item.hasContent ? (
                                  <span className="text-green-600">
                                    最后编辑：{item.updatedTime || item.date}
                                  </span>
                                ) : (
                                  <span>{item.date}</span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-1">
                                {item.id.startsWith('progress-')
                                  ? (() => {
                                      const cached = progressContentCache.get(item.id);
                                      if (cached && cached.content) {
                                        return cached.content.slice(0, 80) + (cached.content.length > 80 ? '...' : '');
                                      }
                                      // 未加载时展示医师和时间
                                      const parts: string[] = [];
                                      if (item.doctorName) parts.push(`医师：${item.doctorName}`);
                                      parts.push(item.date);
                                      return parts.join(' | ');
                                    })()
                                  : item.isPatientKeyMode
                                  ? (() => {
                                      const cachedFd = historyFormDataCache.get(item.id);
                                      if (cachedFd) {
                                        const summary = extractFormDataSummary(cachedFd, 80);
                                        if (summary) return summary;
                                      }
                                      // 未加载详情时，展示病历号 + 医师等可用信息
                                      const parts: string[] = [];
                                      if (item.content && item.content !== '（暂无内容）') parts.push(item.content);
                                      if (item.doctorName) parts.push(`医师：${item.doctorName}`);
                                      if (parts.length > 0) return parts.join(' | ');
                                      // 最兜底：显示状态
                                      return STATUS_LABELS[(item.status as DocRecord['status']) || 'saved'] || '已记录';
                                    })()
                                  : item.content?.slice(0, 80) || '（暂无内容）'}
                              </div>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 选中文书的预览区 */}
        {selectedHistoryItem && (
          <div className="border-t border-slate-200 flex flex-col bg-slate-100 flex-shrink-0">
            {/* 预览头部 */}
            <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-200 flex-shrink-0">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-slate-700 truncate">{selectedHistoryItem.name}</div>
                <div className="text-[10px] text-slate-400">{selectedHistoryItem.date}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHistoryId(null)}
                className="p-1 rounded hover:bg-slate-100 ml-2 flex-shrink-0"
                aria-label="关闭预览"
              >
                <X className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
            {/* 预览内容区 */}
            <div
              className="flex-1 min-h-0 overflow-y-auto p-3 pb-20"
              style={{ overscrollBehavior: 'contain' }}
            >
              {historyPreviewLoading ? (
                <div className="text-xs text-slate-400 text-center py-10">加载中...</div>
              ) : historyPreviewError ? (
                <div className="text-xs text-red-500 text-center py-10">{historyPreviewError}</div>
              ) : historyPreviewHtml ? (
                <div
                  className="mx-auto"
                  style={{
                    width: `${(historyDrawerWidth - 48) * Math.min(1, (historyDrawerWidth - 48) / 794)}px`,
                    height: `${historyIframeHeight * Math.min(1, (historyDrawerWidth - 48) / 794)}px`,
                    position: 'relative',
                  }}
                >
                  <iframe
                    ref={historyIframeRef}
                    title="history-preview"
                    srcDoc={historyPreviewHtml}
                    onLoad={(e) => {
                      const iframe = e.currentTarget;
                      try {
                        const doc = iframe.contentDocument || iframe.contentWindow?.document;
                        if (doc) {
                          const body = doc.body;
                          const html = doc.documentElement;
                          const h = Math.max(
                            body.scrollHeight,
                            body.offsetHeight,
                            html.clientHeight,
                            html.scrollHeight,
                            html.offsetHeight,
                          );
                          if (h > 0) setHistoryIframeHeight(h);
                        }
                      } catch {
                        // 跨域安全限制下忽略，使用默认高度
                      }
                    }}
                    style={{
                      width: '794px',
                      height: `${historyIframeHeight}px`,
                      border: 'none',
                      backgroundColor: '#fff',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
                      transform: `scale(${Math.min(1, (historyDrawerWidth - 48) / 794)})`,
                      transformOrigin: 'top left',
                      display: 'block',
                    }}
                  />
                </div>
              ) : (
                <div className="text-xs text-slate-400 text-center py-10">
                  暂不支持该类型预览
                </div>
              )}
            </div>
            {/* 预览底部操作 */}
            <div className="px-3 py-2 bg-white border-t border-slate-200 flex items-center gap-2 flex-shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-7 text-xs"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectedHistoryItem && handleCopyHistoryItem(selectedHistoryItem)}
              >
                <Copy className="w-3 h-3 mr-1" />
                全选复制
              </Button>
              <Button
                size="sm"
                className="flex-1 h-7 text-xs"
                style={{ backgroundColor: '#2b6cb0' }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectedHistoryItem && handleInsertFromHistory(selectedHistoryItem)}
              >
                插入到光标处
              </Button>
            </div>
          </div>
        )}
      </div>
            )}
          </div>
        )}
      </div>

      {/* A4 查看弹窗（复用 A4DocumentDialog，支持右侧参考资料抽屉） */}
      <A4DocumentDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        title={template?.name || '病历预览'}
        contentId="docform-view-dialog"
        showToolbar={true}
        showCloseButton={false}
        printTitle={template?.name || '病历预览'}
        showReference={showViewReference}
        onShowReferenceChange={setShowViewReference}
        referenceList={referenceDocList}
        referenceLoading={historyLoading}
        onInsertToCursor={handleInsertToCursor}
        onViewReference={(doc) => {
          setShowViewDialog(false);
          setShowHistory(true);
          setHistoryCollapsed(false);
          setSelectedHistoryId(doc.id);
        }}
        paperWidthMm={210}
        paperHeightMm={297}
        showSendToPatient={true}
        patientName={contextPatient?.name || record?.patientName || ''}
        patientEmail={(contextPatient as unknown as Record<string, unknown>)?.email as string || ''}
        patientKey={contextPatient?.patientNo || record?.mrNo || record?.id || ''}
        documentType={template?.name}
        docRecordId={record?.id}
        recordNo={record?.mrNo}
        generateDocHtml={async () => {
          if (record && template) {
            return buildViewDocumentHtml(
              template,
              record.formData || {},
              record.doctorName || '',
              record.doctorSigned || false,
              hospitalName,
              hospitalEnName,
              isStampEnabled && viewStamped,
              isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
              firstCourseRecord,
            );
          }
          return '';
        }}
        titleBadge={
          <div className="flex items-center gap-1.5">
            {record.mrNo && (
              <Badge variant="outline" className="text-blue-600 border-blue-400 h-5 text-[10px]">
                病历号：{record.mrNo}
              </Badge>
            )}
            {isStampEnabled && viewStamped && (
              <Badge variant="outline" className="text-red-600 border-red-400 h-5 text-[10px]">已盖章</Badge>
            )}
          </div>
        }
        footerActions={
          <>
            {isStampEnabled && (
              <Button
                variant={viewStamped ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  const next = !viewStamped;
                  setViewStamped(next);
                  try {
                    localStorage.setItem(
                      `emr_stamp_status_${record?.id || template?.id}`,
                      next ? '1' : '0'
                    );
                  } catch { /* ignore */ }
                }}
                className="gap-1 h-8 text-xs"
                style={viewStamped ? { backgroundColor: '#dc2626' } : undefined}
              >
                <Stamp size={12} />
                {viewStamped ? '已盖章' : '加盖公章'}
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowViewDialog(false)}
              className="gap-1 h-8 text-xs"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              <Pencil size={12} />
              重新编辑
            </Button>
          </>
        }
      >
        {record && useRichMode && richHtml ? (
          <div style={{ width: '100%' }}>
            <RichTextEditor
              value={(() => {
                const rendered = renderRichHtmlForDisplay(richHtml, record.formData);
                const stampHtml = isStampEnabled && viewStamped
                  ? `<div style="position:absolute;right:60px;bottom:120px;pointer-events:none;opacity:0.85;z-index:10;"><img src="${new URL(hospitalStampImg, window.location.href).href}" style="width:120px;height:120px;"/></div>`
                  : '';
                return rendered + stampHtml;
              })()}
              onChange={() => {}}
              readOnly
              multiPage
              showRuler={false}
              showGrid={false}
              pageNumberEnabled={pageNumberEnabled}
              onPageNumberChange={setPageNumberEnabled}
            />
          </div>
        ) : (
          <div
            ref={a4ContentRef}
            style={{ width: '100%' }}
          />
        )}
      </A4DocumentDialog>

      {/* 历史文书 A4 全屏查看弹窗 */}
      <A4DocumentDialog
        open={historyViewOpen}
        onOpenChange={setHistoryViewOpen}
        title={historyViewTitle || '文书查看'}
        contentId="history-view-dialog"
        showToolbar={true}
        showCloseButton={true}
        draggable={true}
        printTitle={historyViewTitle || '文书查看'}
        paperWidthMm={210}
        paperHeightMm={297}
        showReference={false}
        showSendToPatient={false}
        generateDocHtml={async () => {
          return historyViewHtml;
        }}
        footerActions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (historyViewItemId) {
                  const item = allHistoryFlat.find((h) => h.id === historyViewItemId);
                  if (item) handleInsertFromHistory(item);
                }
                setHistoryViewOpen(false);
              }}
              className="gap-1 h-8 text-xs"
            >
              <Copy size={12} />
              插入到光标
            </Button>
            <Button
              size="sm"
              onClick={() => setHistoryViewOpen(false)}
              className="gap-1 h-8 text-xs"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              <X size={12} />
              关闭
            </Button>
          </>
        }
      >
        {historyViewLoading ? (
          <div style={{ padding: '80px 0', textAlign: 'center', color: '#94a3b8' }}>加载中...</div>
        ) : historyViewHtml ? (
          <iframe
            title="history-full-view"
            srcDoc={historyViewHtml}
            style={{
              width: '100%',
              minHeight: '800px',
              border: 'none',
              display: 'block',
            }}
            onLoad={(e) => {
              const iframe = e.currentTarget;
              try {
                const doc = iframe.contentDocument || iframe.contentWindow?.document;
                if (doc) {
                  const body = doc.body;
                  const html = doc.documentElement;
                  const h = Math.max(
                    body.scrollHeight,
                    body.offsetHeight,
                    html.clientHeight,
                    html.scrollHeight,
                    html.offsetHeight,
                  );
                  if (h > 0) iframe.style.height = `${h + 40}px`;
                }
              } catch {
                // ignore
              }
            }}
          />
        ) : (
          <div style={{ padding: '80px 0', textAlign: 'center', color: '#94a3b8' }}>暂无内容</div>
        )}
      </A4DocumentDialog>
    </div>
  );
}

// 判断字段是否为诊断类字段（用ICD搜索下拉替代普通文本输入）
function isDiagnosisField(field: DocField): boolean {
  if (field.type !== 'textarea' && field.type !== 'text') return false;
  return /诊断|初步印象|鉴别诊断/.test(field.label);
}

// 判断字段是否为关系类字段（自动渲染为下拉选择）
function isRelationField(field: DocField): boolean {
  if (field.type === 'select') return false; // 已经是 select 就不替换
  if (field.type === 'surgery' || field.type === 'exam' || field.type === 'drug') return false;
  const relationKeys = [
    'familyRelation', 'familyRepRelation', 'trusteeRelation',
    'agentRelation', 'applicantRelation', 'payerRelation',
    'guarantorRelation',
  ];
  if (relationKeys.includes(field.key)) return true;
  if (field.key === 'relation' && /关系/.test(field.label)) return true;
  if (/与患者关系|与家属关系/.test(field.label)) return true;
  return false;
}

// 判断字段是否为科室类字段（自动渲染为科室下拉选择）
function isDepartmentField(field: DocField): boolean {
  if (field.type === 'department') return true;
  if (field.type !== 'text') return false;
  // label 关键词匹配
  const deptLabelKws = ['科室', '科别', '部门'];
  if (deptLabelKws.some((kw) => field.label.includes(kw))) return true;
  // key 匹配
  if (/(^department|^dept|department$|dept$)/i.test(field.key)) return true;
  return false;
}

// 判断字段是否为医师类字段（自动渲染为医生下拉选择）
function isDoctorField(field: DocField): boolean {
  if (field.type === 'doctor') return true;
  if (field.type !== 'text') return false;
  // label 关键词匹配（含职称类前缀的医师字段）
  const doctorLabelKws = [
    '转出医师', '转入医师', '术者', '手术者', '麻醉医师', '麻醉师',
    '科主任', '主任', '副主任', '主治医师', '主治', '住院医师', '住院医',
    '质控医师', '质控医生', '经治医师', '管床医师', '签名医师',
    '医师', '医生', '主刀', '助手',
    '上级医师', '值班医师', '查房医师', '会诊医师',
  ];
  if (doctorLabelKws.some((kw) => field.label.includes(kw))) return true;
  // key 匹配
  if (/(^doctor|^physician|^surgeon|doctor$|physician$|surgeon$)/i.test(field.key)) return true;
  return false;
}

// 判断字段是否为护士类字段（自动渲染为护士下拉选择）
function isNurseField(field: DocField): boolean {
  if (field.type === 'nurse') return true;
  if (field.type !== 'text') return false;
  const nurseLabelKws = [
    '责任护士', '护士长', '护理组长', '操作护士', '巡回护士', '器械护士',
    '护士', '护理',
  ];
  if (nurseLabelKws.some((kw) => field.label.includes(kw))) return true;
  if (/(^nurse|nurse$)/i.test(field.key)) return true;
  return false;
}

// 判断字段是否需要换行布局（标签独占一行，输入框通栏）
function isStackedField(field: DocField): boolean {
  if (field.fullWidth) return true;
  if (field.type === 'textarea') return true;
  // span===2 的短字段不再堆叠，保持标签与值同行
  // 标签超过8个汉字则换行（放宽到8个，让更多字段保持同行）
  const labelLen = field.label.replace(/[^\u4e00-\u9fa5]/g, '').length;
  if (labelLen > 8) return true;
  return false;
}

// 计算字段标签的合适宽度（按最长标签统一，保证同行对齐）
function getLabelWidth(field: DocField, allFields?: DocField[]): string {
  if (!allFields || allFields.length === 0) {
    const len = Math.max(field.label.replace(/[^\u4e00-\u9fa5]/g, '').length, 2);
    return `${Math.min(len * 16 + 12, 180)}px`;
  }
  let maxLen = 0;
  for (const f of allFields) {
    if (isStackedField(f)) continue;
    const l = f.label.replace(/[^\u4e00-\u9fa5]/g, '').length;
    if (l > maxLen) maxLen = l;
  }
  const len = Math.max(maxLen || 4, 2);
  return `${Math.min(len * 16 + 12, 200)}px`;
}

// 判断是否为量表条目 section（需用 columns 布局保证编号连续递增）
function isScaleItemSection(sectionName: string, fields: DocField[]): boolean {
  if (/量表因子|量表项目|躯体性焦虑|精神性焦虑|阳性症状|阴性症状|一般精神病理|量表条目|评定项目/.test(sectionName)) {
    // 进一步确认：字段 label 以数字+点开头（如 "1.xxx"）
    return fields.some((f) => /^\d+[.．、]/.test(f.label));
  }
  return false;
}

// 内联科室下拉选择器（无边框、底部横线样式，与文本输入风格一致）
function InlineDepartmentSelect({
  value,
  onChange,
  placeholder = '请选择科室',
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder?: string;
}) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const deptNames = useMemo(
    () => EXTRA_DEPARTMENTS.map((d) => d.name),
    [],
  );

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return deptNames.slice(0, 30);
    return deptNames
      .filter((n) => n.toLowerCase().includes(kw))
      .slice(0, 50);
  }, [deptNames, search]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSelect = (name: string) => {
    onChange(name);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors relative group"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="inline-block pr-5 w-full truncate">
            {value ? (
              <span className="text-slate-800">{value}</span>
            ) : (
              <span className="text-slate-400">{placeholder}</span>
            )}
          </span>
          <span
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-sm"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
            }}
            title="点击选择"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索科室"
            className="pl-7 h-8 text-sm"
          />
        </div>
        <div className="max-h-[280px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">未找到匹配科室</div>
          ) : (
            filtered.map((name) => (
              <div
                key={name}
                className={`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${
                  value === name ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                }`}
                onClick={() => handleSelect(name)}
              >
                {name}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// 内联医生下拉选择器（无边框、底部横线样式，支持按科室过滤、选后填职称）
function InlineDoctorSelect({
  value,
  onChange,
  department,
  onSelectDoctor,
  placeholder = '请选择医师',
}: {
  value: string;
  onChange: (name: string) => void;
  department?: string;
  onSelectDoctor?: (doctor: Doctor) => void;
  placeholder?: string;
}) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { doctors, loading } = useDoctors();

  const sourceDoctors = useMemo(() => {
    if (!department) return doctors;
    return doctors.filter(
      (d: Doctor) =>
        d.isAllDepartments ||
        d.department === department ||
        d.departments?.includes(department),
    );
  }, [doctors, department]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    const list = sourceDoctors;
    if (!kw) return list.slice(0, 20);
    return list.filter(
      (d: Doctor) =>
        d.name.toLowerCase().includes(kw) ||
        d.department.toLowerCase().includes(kw) ||
        d.title.toLowerCase().includes(kw) ||
        d.departments?.some((dep) => dep.toLowerCase().includes(kw)),
    ).slice(0, 30);
  }, [sourceDoctors, search]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSelect = (doctor: Doctor) => {
    onChange(doctor.name);
    onSelectDoctor?.(doctor);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors relative group"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="inline-block pr-5 w-full truncate">
            {value ? (
              <span className="text-slate-800">{value}</span>
            ) : (
              <span className="text-slate-400">{placeholder}</span>
            )}
          </span>
          <span
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-sm"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
            }}
            title="点击选择"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医生姓名/科室/职称"
            className="pl-7 h-8 text-sm"
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {loading ? (
            <div className="py-6 text-center text-sm text-slate-400">加载中...</div>
          ) : filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">未找到匹配的医生</div>
          ) : (
            filtered.map((doctor: Doctor) => (
              <div
                key={doctor.id}
                className={`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${
                  value === doctor.name ? 'bg-blue-50' : ''
                }`}
                onClick={() => handleSelect(doctor)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {doctor.name}
                    {doctor.isDirector && (
                      <span className="ml-1 text-xs text-amber-600 font-normal">（科主任）</span>
                    )}
                  </span>
                  <span className="text-xs text-blue-600">{doctor.title}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{doctor.department}</div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ===== 花括号字段（BraceField）及配套浮层组件 =====

type FieldPopoverType =
  | 'patient'
  | 'diagnosis'
  | 'date'
  | 'department'
  | 'ward'
  | 'doctor'
  | 'nurse'
  | 'drug'
  | 'surgery'
  | 'exam'
  | 'select'
  | 'text'
  | 'none';

/** 根据字段 key 和 label 判断浮层类型 */
function detectPopoverType(field: DocField): FieldPopoverType {
  const key = field.key.toLowerCase();
  const label = field.label || '';

  // textarea / doctor / nurse 签名类型字段：保持原生编辑，不加花括号
  if (field.type === 'textarea') return 'none';
  if (field.type === 'doctor') return 'none'; // 签名字段保持原样式
  if (field.type === 'nurse') return 'none'; // 护士签名字段保持原样式

  // 患者姓名字段 → 患者搜索
  // 排除：医生/医师/主任/术者/麻醉/护士等医务人员姓名字段
  if (
    /姓名|patientname|patient_name/.test(label + key) &&
    !/医生|医师|主任|术者|麻醉|主治|经治|上级|值班|查房|会诊|签名|护士|护理/.test(label) &&
    !/doctor|physician|surgeon|anesthesiologist|signature|nurse/.test(key) &&
    (field.type === 'text')
  ) {
    return 'patient';
  }

  // 显式日期时间字段（即使 type 为 text 也按日期处理）
  if (key === 'deathtime') return 'date';
  // 显式类型
  if (field.type === 'date') return 'date';
  if (field.type === 'select' || isRelationField(field)) return 'select';
  if (field.type === 'department' || isDepartmentField(field)) return 'department';
  if (isDoctorField(field)) return 'doctor';
  if (isNurseField(field)) return 'nurse';
  if (field.type === 'surgery') return 'surgery';
  if (field.type === 'exam') return 'exam';
  if (field.type === 'drug') return 'drug';

  // 诊断字段
  if (isDiagnosisField(field)) return 'diagnosis';

  // 关键词匹配（label + key）
  const combined = label + key;
  if (/病区|ward/.test(combined)) return 'ward';
  if (/日期|时间|date|time/.test(combined)) return 'date';
  if (/科室|科别|department|dept/.test(combined)) return 'department';
  if (/医师|医生|主任|主治|住院医|术者|手术者|麻醉|质控|经治|管床|主刀|助手|doctor|physician|surgeon/.test(combined)) return 'doctor';
  if (/护士|护士长|护理组长|巡回护士|器械护士|nurse/.test(combined)) return 'nurse';
  if (/药品|药名|drug|medicine/.test(combined)) return 'drug';
  if (/手术|operation|surgery/.test(combined)) return 'surgery';
  if (/检查|检验|exam/.test(combined)) return 'exam';
  if (/诊断|diagnos/.test(combined)) return 'diagnosis';

  return 'text'; // 纯文本字段，点击可编辑输入
}

/** 患者字段映射：选患者后自动填充哪些字段 */
const PATIENT_FIELD_MAP: Array<{ key: string; getValue: (p: Patient) => string }> = [
  { key: 'patientName', getValue: (p) => p.name },
  { key: 'name', getValue: (p) => p.name },
  { key: 'patientGender', getValue: (p) => p.gender },
  { key: 'gender', getValue: (p) => p.gender },
  { key: 'sex', getValue: (p) => p.gender },
  { key: 'patientAge', getValue: (p) => String(p.age) },
  { key: 'age', getValue: (p) => String(p.age) },
  { key: 'inpatientNo', getValue: (p) => p.inpatientNo || '' },
  { key: 'outpatientNo', getValue: (p) => p.outpatientNo || '' },
  { key: 'patientNo', getValue: (p) => p.patientNo || '' },
  { key: 'department', getValue: (p) => p.department },
  { key: 'patientDept', getValue: (p) => p.department },
  { key: 'ward', getValue: (p) => p.ward || '' },
  { key: 'patientWard', getValue: (p) => p.ward || '' },
  { key: 'bedNo', getValue: (p) => p.bedNo || '' },
  { key: 'bedNumber', getValue: (p) => p.bedNo || '' },
  { key: 'admissionDate', getValue: (p) => p.admissionDate || '' },
  { key: 'admitDate', getValue: (p) => p.admissionDate || '' },
  { key: 'phone', getValue: (p) => p.phone },
  { key: 'idCard', getValue: (p) => p.idCard },
  { key: 'address', getValue: (p) => p.address },
];

/** 花括号字段：显示 {{值或占位名}}，点击弹出对应浮层 */
function BraceField({
  value,
  label,
  popoverType,
  field,
  sectionFields,
  formData,
  onChange,
  onBatchUpdate,
  placeholder,
}: {
  value: string;
  label: string;
  popoverType: FieldPopoverType;
  field: DocField;
  sectionFields: DocField[];
  formData: Record<string, string | string[]>;
  onChange: (val: string) => void;
  onBatchUpdate?: (updates: Record<string, string>) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const displayText = value || placeholder || label;
  const hasValue = !!value;

  useEffect(() => {
    if (open && searchInputRef.current && popoverType !== 'date' && popoverType !== 'select') {
      searchInputRef.current.focus();
    }
  }, [open, popoverType]);

  // 选患者后的批量填充
  const handlePatientSelect = (patient: Patient) => {
    if (onBatchUpdate) {
      const updates: Record<string, string> = {};
      const sectionKeys = new Set(sectionFields.map((f) => f.key));
      for (const mapping of PATIENT_FIELD_MAP) {
        if (sectionKeys.has(mapping.key)) {
          const v = mapping.getValue(patient);
          if (v) updates[mapping.key] = v;
        }
      }
      // 确保当前字段也被更新
      updates[field.key] = mappingGetValue(field.key, patient) || patient.name;
      onBatchUpdate(updates);
    } else {
      onChange(patient.name);
    }
    setOpen(false);
    setSearchText('');
  };

  // 诊断选择
  const handleDiagnosisSelect = (entry: IcdEntry) => {
    const display = `${entry.name}（${entry.code.replace(/^icd1[01]:/i, '')}）`;
    onChange(display);
    setOpen(false);
    setSearchText('');
  };

  // 日期选择辅助
  const { date: datePart, time: timePart } = splitDateTime(value);

  // 科室列表
  const deptNames = useMemo(
    () => EXTRA_DEPARTMENTS.map((d) => d.name),
    [],
  );

  // 病区列表：从床位数据提取所有不重复病区
  const wardNames = useMemo(() => {
    const set = new Set<string>();
    for (const bed of BED_LIST) {
      if (bed.ward) set.add(bed.ward);
    }
    return Array.from(set).sort();
  }, []);

  // 医生数据
  const { doctors: doctorList, loading: doctorsLoading } = useDoctors();
  const deptField = sectionFields.find(
    (f) => isDepartmentField(f) && f.key !== field.key,
  );
  const deptValue = deptField ? String(formData[deptField.key] || '') : '';

  const filteredDoctors = useMemo(() => {
    let list = doctorList;
    if (deptValue) {
      list = list.filter((d) => d.department === deptValue);
    }
    if (searchText.trim()) {
      const kw = searchText.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(kw) ||
          d.department.toLowerCase().includes(kw) ||
          d.title.toLowerCase().includes(kw),
      );
    }
    return list.slice(0, 50);
  }, [doctorList, deptValue, searchText]);

  // 护士数据
  const { users: nurseList, loading: nursesLoading } = useRoleUsers({ role: 'nurse' });
  const filteredNurses = useMemo(() => {
    if (!searchText.trim()) return nurseList.slice(0, 50);
    const kw = searchText.trim().toLowerCase();
    return nurseList.filter(
      (n) =>
        n.name.toLowerCase().includes(kw) ||
        n.department.toLowerCase().includes(kw) ||
        n.title.toLowerCase().includes(kw),
    ).slice(0, 50);
  }, [nurseList, searchText]);

  // 药品数据（默认展示部分，搜索时用 searchDrugSpecs）
  const drugEntries = useMemo(() => DRUG_SPEC_LIST.slice(0, 30), []);
  const filteredDrugs = useMemo(() => {
    if (!searchText.trim()) return drugEntries;
    return searchDrugSpecs(searchText).slice(0, 50);
  }, [drugEntries, searchText]);

  // 手术数据（默认展示前30条，搜索用 searchSurgeries）
  const surgeryEntries = useMemo(() => SURGERY_LIBRARY.slice(0, 30), []);
  const filteredSurgeries = useMemo(() => {
    if (!searchText.trim()) return surgeryEntries;
    return searchSurgeries(searchText).slice(0, 50);
  }, [surgeryEntries, searchText]);

  // 检查项目数据（用 searchExamItems 搜索，默认显示前30条）
  const examEntries = useMemo(() => EXAM_ITEMS.slice(0, 30), []);
  const filteredExams = useMemo(() => {
    if (!searchText.trim()) return examEntries;
    return searchExamItems(searchText).slice(0, 50);
  }, [searchText, examEntries]);

  // ICD 诊断搜索（预加载 + 搜索）
  const [icdResults, setIcdResults] = useState<IcdEntry[]>([]);
  const [icdLoaded, setIcdLoaded] = useState(false);
  useEffect(() => {
    if (popoverType !== 'diagnosis') return;
    if (!icdLoaded) {
      loadIcd10().then(() => setIcdLoaded(true)).catch(() => setIcdLoaded(true));
    }
    if (!searchText.trim()) {
      setIcdResults([]);
      return;
    }
    const results = searchIcd(searchText, { limit: 30, version: 'ICD-10' });
    setIcdResults(results);
  }, [searchText, popoverType, icdLoaded]);

  // 患者搜索
  const patientResults = useMemo(() => {
    if (!searchText.trim()) return SAMPLE_PATIENTS.slice(0, 10);
    return searchSamplePatients(searchText).slice(0, 20);
  }, [searchText]);

  // 渲染浮层内容
  const renderPopoverContent = () => {
    switch (popoverType) {
      case 'patient':
        return (
          <div className="p-2 space-y-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索患者姓名/住院号/床号"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {patientResults.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配患者</div>
              ) : (
                patientResults.map((p: Patient) => (
                  <div
                    key={p.id}
                    className="px-2 py-2 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors border-b border-slate-100 last:border-b-0"
                    onClick={() => handlePatientSelect(p)}
                  >
                    <div className="font-medium text-slate-800">
                      {p.name}
                      <span className="ml-2 text-xs text-slate-500 font-normal">{p.gender} · {p.age}岁</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {p.department} {p.ward ? `· ${p.ward}` : ''} {p.bedNo ? `· ${p.bedNo}床` : ''}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{p.patientNo}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'diagnosis':
        return (
          <div className="p-2 space-y-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索诊断名称/ICD编码/拼音"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {!searchText.trim() ? (
                <div className="py-6 text-center text-sm text-slate-400">请输入关键词搜索</div>
              ) : icdResults.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配诊断</div>
              ) : (
                icdResults.map((entry) => {
                  const cleanCode = entry.code.replace(/^icd1[01]:/i, '');
                  return (
                    <div
                      key={entry.key}
                      className="px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors border-b border-slate-100 last:border-b-0"
                      onClick={() => handleDiagnosisSelect(entry)}
                    >
                      <span className="text-slate-700">{entry.name}</span>
                      <span className="ml-2 text-xs font-mono text-slate-400">{cleanCode}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );

      case 'date': {
        const dateObj = datePart ? new Date(datePart) : undefined;
        const hasTime = /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(field.key) || /时间|时刻/.test(field.label);
        return (
          <div className="p-2 space-y-2 w-[280px]">
            <Calendar
              mode="single"
              selected={dateObj}
              onSelect={(d) => {
                if (d) {
                  if (hasTime && timePart) {
                    onChange(`${formatDate(d)} ${timePart}`);
                  } else if (hasTime) {
                    onChange(`${formatDate(d)} 00:00`);
                  } else {
                    onChange(formatDate(d));
                  }
                }
              }}
              initialFocus
            />
            {hasTime && (
              <div className="flex items-center gap-2 px-1">
                <span className="text-xs text-slate-500 w-12">时间</span>
                <input
                  type="time"
                  value={timePart || '00:00'}
                  onChange={(e) => {
                    const d = datePart || formatDate(new Date());
                    onChange(`${d} ${e.target.value}`);
                  }}
                  className="flex-1 h-7 text-xs px-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500"
                />
              </div>
            )}
            <div className="flex gap-1.5 pt-1 px-1">
              {['今天', '明天', '昨天'].map((d) => (
                <button
                  key={d}
                  type="button"
                  className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded hover:bg-blue-100 hover:text-blue-600 transition-colors"
                  onClick={() => {
                    const base = new Date();
                    if (d === '明天') base.setDate(base.getDate() + 1);
                    if (d === '昨天') base.setDate(base.getDate() - 1);
                    const v = formatDate(base);
                    if (hasTime) {
                      const t = timePart || '00:00';
                      onChange(`${v} ${t}`);
                    } else {
                      onChange(v);
                    }
                    setOpen(false);
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'department':
      case 'ward': {
        const items = popoverType === 'department' ? deptNames : wardNames;
        const filtered = searchText.trim()
          ? items.filter((n) => n.toLowerCase().includes(searchText.trim().toLowerCase())).slice(0, 50)
          : items.slice(0, 30);
        return (
          <div className="p-2 space-y-2 w-[280px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={popoverType === 'department' ? '搜索科室' : '搜索病区'}
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配结果</div>
              ) : (
                filtered.map((name) => (
                  <div
                    key={name}
                    className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors ${
                      value === name ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                    }`}
                    onClick={() => {
                      onChange(name);
                      setOpen(false);
                      setSearchText('');
                    }}
                  >
                    {name}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      case 'doctor':
        return (
          <div className="p-2 space-y-2 w-[280px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索医师姓名/科室/职称"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {doctorsLoading ? (
                <div className="py-6 text-center text-sm text-slate-400">加载中...</div>
              ) : filteredDoctors.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配医师</div>
              ) : (
                filteredDoctors.map((doctor: Doctor) => {
                  const titleField = sectionFields.find(
                    (f) => /职称/.test(f.label) && f.key !== field.key,
                  );
                  return (
                    <div
                      key={doctor.id}
                      className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors ${
                        value === doctor.name ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                      }`}
                      onClick={() => {
                        onChange(doctor.name);
                        if (titleField && doctor.title && onBatchUpdate) {
                          onBatchUpdate({ [titleField.key]: doctor.title });
                        }
                        setOpen(false);
                        setSearchText('');
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {doctor.name}
                          {doctor.isDirector && (
                            <span className="ml-1 text-xs text-amber-600 font-normal">（主任）</span>
                          )}
                        </span>
                        <span className="text-xs text-blue-600">{doctor.title}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{doctor.department}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );

      case 'nurse':
        return (
          <div className="p-2 space-y-2 w-[280px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索护士姓名/科室/职称"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {nursesLoading ? (
                <div className="py-6 text-center text-sm text-slate-400">加载中...</div>
              ) : filteredNurses.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配护士</div>
              ) : (
                filteredNurses.map((nurse) => {
                  return (
                    <div
                      key={nurse.id}
                      className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-pink-50 rounded transition-colors ${
                        value === nurse.name ? 'bg-pink-50 text-pink-700' : 'text-slate-700'
                      }`}
                      onClick={() => {
                        onChange(nurse.name);
                        setOpen(false);
                        setSearchText('');
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{nurse.name}</span>
                        <span className="text-xs text-pink-600">{nurse.title}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{nurse.department}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );

      case 'drug':
        return (
          <div className="p-2 space-y-2 w-[320px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索药品名称/规格"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {filteredDrugs.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配药品</div>
              ) : (
                filteredDrugs.map((drug: DrugSpecItem) => (
                  <div
                    key={drug.id || drug.genericName + drug.spec}
                    className="px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors"
                    onClick={() => {
                      const display = `${drug.genericName}（${drug.brandName}）${drug.spec}`;
                      // 如果支持批量更新，联动填充规格、剂型、数量、单价、小计
                      if (onBatchUpdate && sectionFields.length > 0) {
                        // 从字段 key 中提取药品序号前缀：drug1Name → drug1, drug2Name → drug2
                        const prefixMatch = field.key.match(/^(drug\d+)/i);
                        const prefix = prefixMatch ? prefixMatch[1] : '';
                        const updates: Record<string, string> = { [field.key]: display };
                        const sectionKeySet = new Set(sectionFields.map((f) => f.key));
                        if (prefix) {
                          // 规格字段：<prefix>Spec
                          const specKey = `${prefix}Spec`;
                          if (sectionKeySet.has(specKey) && !formData[specKey]) {
                            updates[specKey] = `${drug.spec} · ${drug.packageSpec}`;
                          }
                          // 剂型字段：<prefix>Form
                          const formKey = `${prefix}Form`;
                          if (sectionKeySet.has(formKey) && !formData[formKey]) {
                            // 优先匹配 options 中的剂型
                            const formField = sectionFields.find((f) => f.key === formKey);
                            if (formField?.options && formField.options.length > 0) {
                              const match = formField.options.find(
                                (opt: string) => opt === drug.dosageForm || opt.includes(drug.dosageForm)
                              );
                              updates[formKey] = match || drug.dosageForm;
                            } else {
                              updates[formKey] = drug.dosageForm;
                            }
                          }
                          // 数量字段：<prefix>Qty，默认 1
                          const qtyKey = `${prefix}Qty`;
                          if (sectionKeySet.has(qtyKey) && !formData[qtyKey]) {
                            updates[qtyKey] = `1${drug.unit || ''}`;
                          }
                          // 单价字段：<prefix>Price
                          const priceKey = `${prefix}Price`;
                          if (sectionKeySet.has(priceKey)) {
                            updates[priceKey] = String(drug.price || 0);
                          }
                          // 小计金额 = 单价 × 数量（仅当两个字段都存在时）
                          const amountKey = `${prefix}Amount`;
                          if (sectionKeySet.has(amountKey) && sectionKeySet.has(priceKey)) {
                            const qtyVal = Number(String(updates[qtyKey] || formData[qtyKey] || '0').replace(/[^\d.]/g, ''));
                            updates[amountKey] = (drug.price * (qtyVal || 1)).toFixed(2);
                          }
                        }
                        onBatchUpdate(updates);
                      } else {
                        onChange(display);
                      }
                      setOpen(false);
                      setSearchText('');
                    }}
                  >
                    <div className="text-slate-700">{drug.genericName}</div>
                    <div className="text-xs text-slate-500">{drug.brandName} · {drug.spec} · ¥{drug.price}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'surgery':
        return (
          <div className="p-2 space-y-2 w-[320px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索手术名称"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {filteredSurgeries.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配手术</div>
              ) : (
                filteredSurgeries.map((surg: SurgeryItem) => (
                  <div
                    key={surg.id}
                    className="px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors"
                    onClick={() => {
                      const grade = getSurgeryGrade(surg);
                      onChange(surg.name);
                      // 手术→麻醉/等级/切口联动
                      if (onBatchUpdate && sectionFields.length > 0) {
                        const updates: Record<string, string> = {};
                        const GRADE_LABEL: Record<SurgeryGrade, string> = {
                          '一级': '一级手术',
                          '二级': '二级手术',
                          '三级': '三级手术',
                          '四级': '四级手术',
                        };
                        const ANESTHESIA_BY_GRADE: Record<SurgeryGrade, string> = {
                          '一级': '局部麻醉',
                          '二级': '局部麻醉',
                          '三级': '椎管内麻醉',
                          '四级': '全身麻醉',
                        };
                        const DEFAULT_INCISION = 'Ⅰ类切口';
                        // 默认麻醉方式集合（用户未手动修改过的判定依据：空值或与默认推断值相同系列）
                        const defaultAnesthesiaSet = new Set(['', '局部麻醉', '椎管内麻醉', '全身麻醉', '神经阻滞麻醉', '表面麻醉']);
                        // 切口类别默认集合
                        const defaultIncisionSet = new Set([
                          '', 'Ⅰ类切口', 'Ⅱ类切口', 'Ⅲ类切口', 'Ⅳ类切口',
                          'Ⅰ类切口（清洁）', 'Ⅱ类切口（清洁-污染）', 'Ⅲ类切口（污染）', 'Ⅳ类切口（感染）',
                        ]);
                        for (const f of sectionFields) {
                          if (f.key === field.key) continue;
                          const k = f.key.toLowerCase();
                          const curVal = String(formData[f.key] || '');
                          // 麻醉方式字段：key 含 anesthesia
                          if (/anesthesia/i.test(k) || /麻醉方式|麻醉方法/.test(f.label)) {
                            // 只在值为空或仍为默认候选项时覆盖（避免冲掉用户手动修改）
                            if (defaultAnesthesiaSet.has(curVal)) {
                              updates[f.key] = ANESTHESIA_BY_GRADE[grade];
                            }
                          }
                          // 手术等级/级别字段：key 含 surgeryLevel 或 operationLevel，或 label 含 手术级别/手术等级
                          else if (/surgerylevel|operationlevel/i.test(k) || /手术级别|手术等级/.test(f.label)) {
                            // 等级字段若为 select，选项可能是「一级」或「一级手术」两种格式
                            // 只在值为空时写入，避免覆盖已有值
                            if (!curVal) {
                              // 优先匹配 options 中的格式
                              if (f.options && f.options.length > 0) {
                                const matchGrade = f.options.find((opt: string) => opt === grade || opt === GRADE_LABEL[grade]);
                                updates[f.key] = matchGrade || GRADE_LABEL[grade];
                              } else {
                                updates[f.key] = GRADE_LABEL[grade];
                              }
                            }
                          }
                          // 切口类别字段：key 含 incision
                          else if (/incision/i.test(k) || /切口类别|切口等级|伤口分级|手术切口/.test(f.label)) {
                            if (defaultIncisionSet.has(curVal) || !curVal) {
                              // 优先匹配 options 中的格式
                              if (f.options && f.options.length > 0) {
                                const matchInc = f.options.find((opt: string) => opt === DEFAULT_INCISION || opt.startsWith(DEFAULT_INCISION));
                                updates[f.key] = matchInc || DEFAULT_INCISION;
                              } else {
                                updates[f.key] = DEFAULT_INCISION;
                              }
                            }
                          }
                        }
                        if (Object.keys(updates).length > 0) {
                          onBatchUpdate(updates);
                        }
                      }
                      setOpen(false);
                      setSearchText('');
                    }}
                  >
                    <div className="text-slate-700">{surg.name}</div>
                    {surg.dept && (
                      <div className="text-xs text-slate-400">{surg.dept}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'exam':
        return (
          <div className="p-2 space-y-2 w-[320px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索检查项目/编码"
                className="pl-7 h-8 text-sm"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {filteredExams.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">未找到匹配项目</div>
              ) : (
                filteredExams.map((exam: ExamItem) => (
                  <div
                    key={exam.id}
                    className="px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors"
                    onClick={() => {
                      onChange(exam.name);
                      setOpen(false);
                      setSearchText('');
                    }}
                  >
                    <div className="text-slate-700">{exam.name}</div>
                    <div className="text-xs text-slate-400">
                      <span className="font-mono">{exam.code}</span>
                      {exam.category && <span className="ml-2">{exam.category}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'select': {
        const options = field.type === 'select' ? (field.options || []) : RELATION_OPTIONS;
        return (
          <div className="p-2 w-[220px]">
            <div className="max-h-[240px] overflow-y-auto">
              {options.map((opt: string) => (
                <div
                  key={opt}
                  className={`px-2 py-1.5 text-sm cursor-pointer hover:bg-blue-50 rounded transition-colors ${
                    value === opt ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                  }`}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'text':
      default:
        // 纯文本字段：输入框直接编辑
        return (
          <div className="p-2 w-[280px]">
            <Input
              ref={searchInputRef as any}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder || label}
              className="h-8 text-sm"
            />
          </div>
        );
    }
  };

  if (popoverType === 'none') {
    return null; // 不应该走到这里，由调用方判断
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`
            inline-flex items-baseline text-left
            bg-transparent border-0 p-0 cursor-pointer
            transition-colors
            brace-field-trigger
          `}
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            fontSize: 'inherit',
            lineHeight: 'inherit',
            color: hasValue ? '#475569' : '#94a3b8',
            backgroundColor: '#f8fafc',
            padding: '0 2px',
            whiteSpace: 'nowrap',
            borderRadius: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f1f5f9';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
          }}
          title={`点击编辑：${label}`}
        >
          <span style={{ color: hasValue ? '#94a3b8' : '#cbd5e1', fontWeight: 500 }}>{'{{'}</span>
          <span
            className="max-w-[200px] truncate"
            style={{ verticalAlign: 'baseline' }}
          >
            {displayText}
          </span>
          <span style={{ color: hasValue ? '#94a3b8' : '#cbd5e1', fontWeight: 500 }}>{'}}'}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="p-0 z-[9999] shadow-xl border border-slate-200"
        align="start"
        side="bottom"
        sideOffset={2}
        style={{ minWidth: '260px' }}
      >
        {renderPopoverContent()}
      </PopoverContent>
    </Popover>
  );
}

/** 从 Patient 对象按字段 key 取值 */
function mappingGetValue(key: string, patient: Patient): string {
  for (const mapping of PATIENT_FIELD_MAP) {
    if (mapping.key === key) return mapping.getValue(patient);
  }
  return '';
}

function renderFormSections(
  fields: DocField[],
  formData: Record<string, string | string[]>,
  updateField: (key: string, value: string) => void,
  updateFieldArray: (key: string, values: string[]) => void,
  templateId?: number,
  templateName?: string,
  patientInfoBar?: React.ReactNode,
  isConsent = false,
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = templateId === 54;
  const isPsychotropic = templateId === 55;
  const titleClass = isNarcotic
    ? 'text-red-700 bg-red-50/60 pl-3 border-l-4 border-red-500'
    : isPsychotropic
    ? 'text-pink-700 bg-pink-50/60 pl-3 border-l-4 border-pink-500'
    : 'text-slate-800 pl-2 border-l-[3px] border-[#2b6cb0]';
  const cardBgClass = isNarcotic
    ? 'bg-red-50/30 px-3 py-2 rounded-sm'
    : isPsychotropic
    ? 'bg-pink-50/30 px-3 py-2 rounded-sm'
    : '';

  const getStr = (key: string): string => {
    const v = formData[key];
    return Array.isArray(v) ? v.join('、') : (v || '');
  };
  const getArr = (key: string): string[] => {
    const v = formData[key];
    if (!v) return [];
    // 向后兼容：字符串转数组
    if (typeof v === 'string') return v ? [v] : [];
    return v;
  };

  // 找同 section 的签名字段关联日期字段
  const findSignDateField = (sectionFields: DocField[], signField: DocField): DocField | undefined => {
    // 优先找同 section 中的日期字段，且 label 含 '日期' 且未被其他签名字段独占
    const dateFields = sectionFields.filter((f) => f.type === 'date' && f.key !== signField.key);
    if (dateFields.length === 0) return undefined;
    // 如果只有一个日期字段，直接配对
    if (dateFields.length === 1) return dateFields[0];
    // 按 label 相似度匹配
    const signLabel = signField.label.replace(/签名|签字/g, '');
      for (const df of dateFields) {
        const dateLabel = df.label.replace(/日期|时间|时刻/g, '');
      if (dateLabel && signLabel.includes(dateLabel)) return df;
      if (dateLabel && dateLabel.includes(signLabel)) return df;
    }
    return dateFields[0];
  };

  // 纸面就地输入富文本组件：contenteditable + 悬浮工具栏（加粗/有序/无序列表）
  const InlineRichTextarea = ({ value, onChange, placeholder, isBodyText }: {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    isBodyText: boolean;
  }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const [showToolbar, setShowToolbar] = useState(false);
    const [toolbarPos, setToolbarPos] = useState({ top: 0, left: 0 });
    const lastValueRef = useRef(value);

    // 初次挂载 & value 从外部变化时同步内容（避免光标跳动，只在真正不同步时更新）
    useEffect(() => {
      const el = editorRef.current;
      if (!el) return;
      // 如果当前值与外部传入值不一致，且编辑器没有焦点，则更新
      if (lastValueRef.current !== value && document.activeElement !== el) {
        el.innerHTML = value || '';
        lastValueRef.current = value;
      }
    }, [value]);

    useEffect(() => {
      const el = editorRef.current;
      if (el && el.innerHTML !== value) {
        el.innerHTML = value || '';
        lastValueRef.current = value;
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleInput = () => {
      const el = editorRef.current;
      if (!el) return;
      const html = el.innerHTML;
      lastValueRef.current = html;
      onChange(html);
    };

    const updateToolbarPos = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setShowToolbar(false);
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setShowToolbar(false);
        return;
      }
      const editorRect = editorRef.current?.getBoundingClientRect();
      if (!editorRect) return;
      setToolbarPos({
        top: rect.top - editorRect.top - 36,
        left: Math.max(0, rect.left - editorRect.left + rect.width / 2 - 80),
      });
      setShowToolbar(true);
    };

    const execCmd = (cmd: string, val?: string) => {
      document.execCommand(cmd, false, val);
      handleInput();
      editorRef.current?.focus();
      updateToolbarPos();
    };

    const handleSelect = () => {
      setTimeout(updateToolbarPos, 10);
    };

    const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      // 点击工具栏时不失焦保存
      setTimeout(() => {
        const active = document.activeElement;
        const toolbar = document.querySelector('.inline-rich-toolbar');
        if (toolbar && toolbar.contains(active as Node)) return;
        setShowToolbar(false);
        handleInput();
      }, 150);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      // Ctrl/Cmd + B 加粗
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        execCmd('bold');
      }
    };

    return (
      <div className="relative w-full">
        {showToolbar && (
          <div
            className="inline-rich-toolbar absolute z-10 flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1 py-1 shadow-md"
            style={{ top: `${toolbarPos.top}px`, left: `${toolbarPos.left}px` }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <button
              type="button"
              onClick={() => execCmd('bold')}
              className="flex h-6 w-6 items-center justify-center rounded text-sm font-bold hover:bg-slate-100"
              title="加粗"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => execCmd('insertOrderedList')}
              className="flex h-6 w-6 items-center justify-center rounded text-xs hover:bg-slate-100"
              title="有序列表"
            >
              1.
            </button>
            <button
              type="button"
              onClick={() => execCmd('insertUnorderedList')}
              className="flex h-6 w-6 items-center justify-center rounded text-xs hover:bg-slate-100"
              title="无序列表"
            >
              •
            </button>
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onBlur={handleBlur}
          onSelect={handleSelect}
          onKeyDown={handleKeyDown}
          data-placeholder={placeholder}
          className="w-full outline-none doc-field-textarea inline-rich-content"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            fontSize: '14px',
            lineHeight: '1.7',
            minHeight: '71.4px',
            maxHeight: '285.6px',
            overflowY: 'auto',
            overflowX: 'auto',
            padding: '4px 0 6px 0',
            boxSizing: 'border-box',
            width: '100%',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-wrap',
            textIndent: isBodyText ? '2em' : 0,
            color: value && value !== '<br>' ? '#0f172a' : '#94a3b8',
          }}
        />
      </div>
    );
  };

  const renderFieldInput = (field: DocField, sectionFields: DocField[]) => {
    // type='doctor' 字段：签名样式（多医生 + 姓名+签名图并排 + 日期在下方）
    // 保持原有签名样式，不改花括号
    if (field.type === 'doctor') {
      const names = getArr(field.key);
      // 找同 section 的签名字段配对日期
      const dateField = findSignDateField(sectionFields, field);
      const dateVal = dateField ? getStr(dateField.key) : '';

      const renderSignatures = () => {
        if (names.length === 0) return null;
        return (
          <div style={{ display: 'inline-block', minWidth: 0 }}>
            {/* 签名行：左侧打印体姓名 + 紧跟其后的签名图（紧挨，不留空白） */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minHeight: '48px',
                width: 'fit-content',
              }}
            >
              {/* 左侧：打印体姓名，多人用 / 分隔 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {names.map((name: string, idx: number) => (
                  <span key={name + '-name-' + idx} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {idx > 0 && <span style={{ color: '#64748b', fontSize: '14px' }}>/</span>}
                    <span
                      style={{
                        fontSize: '14px',
                        color: '#334155',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        fontFamily: 'SimSun, "宋体", serif',
                      }}
                    >
                      {name}
                    </span>
                  </span>
                ))}
              </div>
              {/* 签名图紧挨姓名右侧 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {names.map((name: string, idx: number) => {
                  const sigUrl = getSignatureByName(name, 'doctor');
                  return (
                    <span
                      key={name + '-sig-' + idx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        width: '140px',
                        height: '48px',
                        minWidth: '80px',
                      }}
                    >
                      {sigUrl ? (
                        <Image
                          src={sigUrl}
                          alt={`${name}签名`}
                          style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain',
                            opacity: 0.85,
                            backgroundColor: 'transparent',
                            display: 'block',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontWeight: 'bold',
                            color: '#334155',
                            fontSize: '18px',
                            fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                            lineHeight: 1,
                            textAlign: 'center',
                          }}
                        >
                          {name}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        );
      };

      return (
        <div className="flex-1 w-full">
          <div className="flex items-center gap-3 flex-wrap">
            <SignatureSelect
              role="doctor"
              label={field.label}
              values={names}
              onChange={(vals) => updateFieldArray(field.key, vals)}
              editable
              multiple
              variant="text"
              width={160}
            />
          </div>
          {/* 已选签名展示：签名左、日期右，同框分散对齐 */}
          {names.length > 0 && (
            <div className="mt-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', gap: '16px' }}>
              <div style={{ flexShrink: 0, minWidth: 0 }}>
                {renderSignatures()}
              </div>
              {/* 日期时间：右侧对齐 */}
              {dateField && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#64748b',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      fontFamily: 'SimSun, "宋体", serif',
                      letterSpacing: '0',
                    }}
                  >
                    日　　期：
                  </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`text-xs text-left px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-700'}`}
                            style={{ minWidth: '100px', fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {splitDateTime(dateVal).date || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={dateVal ? new Date(splitDateTime(dateVal).date) : undefined}
                            onSelect={(d) => {
                              if (d) {
                                const { time } = splitDateTime(dateVal);
                                updateField(dateField.key, `${formatDate(d)} ${time || '00:00'}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <input
                        type="time"
                        value={splitDateTime(dateVal).time || '00:00'}
                        onChange={(e) => {
                          const { date } = splitDateTime(dateVal);
                          if (date) {
                            updateField(dateField.key, `${date} ${e.target.value}`);
                          } else {
                            updateField(dateField.key, `${formatDate(new Date())} ${e.target.value}`);
                          }
                        }}
                        className="text-xs px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors text-slate-700 w-16"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      );
    }
    // type='nurse' 字段：护士签名样式（同医生签名模式，使用护士库 + 护士签名图）
    if (field.type === 'nurse') {
      const names = getArr(field.key);
      const dateField = findSignDateField(sectionFields, field);
      const dateVal = dateField ? getStr(dateField.key) : '';

      const renderSignatures = () => {
        if (names.length === 0) return null;
        return (
          <div style={{ display: 'inline-block', minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minHeight: '48px',
                width: 'fit-content',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {names.map((name: string, idx: number) => (
                  <span key={name + '-name-' + idx} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {idx > 0 && <span style={{ color: '#64748b', fontSize: '14px' }}>/</span>}
                    <span
                      style={{
                        fontSize: '14px',
                        color: '#334155',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        fontFamily: 'SimSun, "宋体", serif',
                      }}
                    >
                      {name}
                    </span>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {names.map((name: string, idx: number) => {
                  const sigUrl = getSignatureByName(name, 'nurse');
                  return (
                    <span
                      key={name + '-sig-' + idx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        width: '140px',
                        height: '48px',
                        minWidth: '80px',
                      }}
                    >
                      {sigUrl ? (
                        <Image
                          src={sigUrl}
                          alt={`${name}签名`}
                          style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain',
                            opacity: 0.85,
                            backgroundColor: 'transparent',
                            display: 'block',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontWeight: 'bold',
                            color: '#334155',
                            fontSize: '18px',
                            fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                            lineHeight: 1,
                            textAlign: 'center',
                          }}
                        >
                          {name}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        );
      };

      return (
        <div className="flex-1 w-full">
          <div className="flex items-center gap-3 flex-wrap">
            <SignatureSelect
              role="nurse"
              label={field.label}
              values={names}
              onChange={(vals) => updateFieldArray(field.key, vals)}
              editable
              multiple
              variant="text"
              width={160}
            />
          </div>
          {names.length > 0 && (
            <div className="mt-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', gap: '16px' }}>
              <div style={{ flexShrink: 0, minWidth: 0 }}>
                {renderSignatures()}
              </div>
              {dateField && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#64748b',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      fontFamily: 'SimSun, "宋体", serif',
                      letterSpacing: '0',
                    }}
                  >
                    日　　期：
                  </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`text-xs text-left px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-700'}`}
                            style={{ minWidth: '100px', fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {splitDateTime(dateVal).date || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={dateVal ? new Date(splitDateTime(dateVal).date) : undefined}
                            onSelect={(d) => {
                              if (d) {
                                const { time } = splitDateTime(dateVal);
                                updateField(dateField.key, `${formatDate(d)} ${time || '00:00'}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <input
                        type="time"
                        value={splitDateTime(dateVal).time || '00:00'}
                        onChange={(e) => {
                          const { date } = splitDateTime(dateVal);
                          if (date) {
                            updateField(dateField.key, `${date} ${e.target.value}`);
                          } else {
                            updateField(dateField.key, `${formatDate(new Date())} ${e.target.value}`);
                          }
                        }}
                        className="text-xs px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors text-slate-700 w-16"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      );
    }
    // textarea 长字段：纸面就地输入（contenteditable + 浮动工具栏：加粗/有序/无序列表）
    if (field.type === 'textarea') {
      const isBodyText = /主诉|现病史|既往史|个人史|家族史|婚育史|月经史|生育史|过敏史|用药史|体格检查|专科情况|专科检查|辅助检查|病例特点|拟诊讨论|病程记录|查房记录|护理记录|病情告知|病历摘要|治疗经过|诊疗经过|出院情况|出院医嘱|手术经过|会诊意见|健康教育|护理评估|护理计划|讨论意见|交班小结|阶段小结|康复计划|用药指导|饮食指导|一般检查|系统检查|鉴别诊断|诊疗计划|治疗计划|处理意见|评估|医嘱|报告|死亡|会诊|转科|交接班|随访|营养|疼痛|患者目前病情|目前病情|目前诊断|主要症状|体征|辅助检查结果|拒绝原因|患者声明|患者意见|转科原因|营养评估|疼痛评估|质控|培训记录|会议记录|工作总结|申请|处方|同意书|门诊诊断|诊断|初步诊断|影像检查报告|化验检查结果|其他检查资料|在线评估所见|疗效评估|患者提供资料|目前用药|病程\/症状持续时间|既往诊断/.test(field.label);
      const rawVal = formData[field.key];
      const val = Array.isArray(rawVal) ? rawVal.join('') : (rawVal || '');
      return (
        <InlineRichTextarea
          value={val}
          onChange={(val: string) => updateField(field.key, val)}
          placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          isBodyText={isBodyText}
        />
      );
    }
    // 所有短字段（text/number/department/select/date/surgery/exam/drug/diagnosis/ward/doctor 等）
    // 统一用花括号样式 + 点击弹浮层
    const popoverType = detectPopoverType(field);
    if (popoverType === 'none') {
      // 极端情况：理论上不会走到这里
      return (
        <Input
          type={field.type === 'number' ? 'number' : 'text'}
          value={formData[field.key] || ''}
          onChange={(e) => updateField(field.key, e.target.value)}
          placeholder={field.placeholder || '请输入'}
          className="flex-1 w-full text-sm border-0 border-b border-slate-300 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 doc-field-input"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            height: '26px',
            padding: '2px 4px',
            lineHeight: '22px',
            borderBottomColor: '#cbd5e1',
            boxSizing: 'border-box',
            minWidth: '3em',
          }}
        />
      );
    }
    const fieldValue = getStr(field.key);
    return (
      <BraceField
        value={fieldValue}
        label={field.label}
        popoverType={popoverType}
        field={field}
        sectionFields={sectionFields}
        formData={formData}
        onChange={(val: string) => updateField(field.key, val)}
        onBatchUpdate={(updates: Record<string, string>) => {
          for (const [k, v] of Object.entries(updates)) {
            updateField(k, v);
          }
        }}
        placeholder={field.placeholder}
      />
    );
  };

  // 计算可见分节标题的序号（跳过与模板同名的第一节）
  const visibleSectionIndex = (si: number): number => {
    let count = 0;
    for (let i = 0; i <= si; i++) {
      const isFirstSame = i === 0 && sections[i].name === templateName;
      if (!isFirstSame) count++;
    }
    return count;
  };
  const numberToChinese = (n: number): string => {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return digits[n];
    if (n < 20) return '十' + digits[n - 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return digits[tens] + '十' + digits[ones];
    }
    return String(n);
  };

  return sections.map((section, si) => {
    const isFirstSectionWithSameName = si === 0 && section.name === templateName;
    const showPatientInfoInSection = si === 0 && section.name === '基本信息' && patientInfoBar && templateId === 9;
    return (
      <div key={si} className="mb-5" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
        {!isFirstSectionWithSameName && (
          <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '10px', marginTop: '14px' }}>
            <div
              className={`font-bold doc-section-title section-title ${titleClass}`}
              style={{ fontSize: '15px', marginBottom: '8px', textAlign: 'left', letterSpacing: '1px' }}
            >
              {section.name}
            </div>
          </div>
        )}
        {showPatientInfoInSection && (
          <div className="mb-3">
            {patientInfoBar}
          </div>
        )}
      {isScaleItemSection(section.name, section.fields) ? (
        <div className="scale-items-columns">
          {section.fields.map((field) => {
            const stacked = isStackedField(field);
            const labelWidth = getLabelWidth(field, section.fields);
            return (
              <div
                key={field.key}
                className={`scale-item ${stacked ? 'flex-col gap-1' : 'flex items-baseline'}`}
                style={{ breakInside: 'avoid' }}
              >
                <label
                  className={`doc-field-label text-sm ${stacked ? '' : 'flex-shrink-0'}`}
                  style={{
                    width: stacked ? 'auto' : labelWidth,
                    color: '#334155',
                    textAlign: 'left',
                    fontWeight: 'normal',
                    whiteSpace: stacked ? 'normal' : 'nowrap',
                    fontFamily: '"SimSun", "宋体", serif',
                    fontSize: stacked ? '14px' : '14px',
                    minWidth: stacked ? 'auto' : 'unset',
                  }}
                >
                  {field.label}：
                </label>
                <div className="flex-1 min-w-0">
                  {renderFieldInput(field, section.fields)}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`grid grid-cols-2 gap-x-4 gap-y-2 ${cardBgClass}`}>
        {section.fields.map((field) => {
          const span = field.span || 1;
          const stacked = isStackedField(field);
          const labelWidth = getLabelWidth(field, section.fields);
          return (
            <div
              key={field.key}
              className={`${span === 2 ? 'col-span-2' : ''} ${field.fullWidth ? 'col-span-2' : ''} ${stacked ? 'flex flex-col gap-1' : 'flex items-baseline'}`}
            >
              {/* doctor 类型字段的 label 由 SignatureSelect 内部渲染，避免重复 */}
              {field.type !== 'doctor' && field.type !== 'nurse' && field.label && (
                <span
                  className={`text-slate-700 text-left flex-shrink-0 font-bold ${stacked || field.fullWidth ? 'text-sm' : ''} ${field.fullWidth ? 'w-full block' : ''}`}
                  style={!stacked && !field.fullWidth ? { width: labelWidth, paddingRight: '8px', whiteSpace: 'nowrap', flexShrink: 0, overflow: 'hidden', textOverflow: 'clip', fontSize: 'clamp(11px, 13px, 14px)' } : undefined}
                >
                  {field.label}：
                </span>
              )}
              <div className={stacked ? 'w-full' : 'flex-1 min-w-0 flex items-baseline'}>
                {renderFieldInput(field, section.fields)}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
});
}

function numberToChinese(n: number): string {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const units = ['', '拾', '佰', '仟'];
  const bigUnits = ['', '万', '亿'];
  const fixed = Math.round(n * 100);
  const yuan = Math.floor(fixed / 100);
  const jiao = Math.floor((fixed % 100) / 10);
  const fen = fixed % 10;

  const intPart = (num: number): string => {
    if (num === 0) return '零';
    let result = '';
    let unitIdx = 0;
    let bigIdx = 0;
    let section = '';
    while (num > 0 || bigIdx < 3) {
      const d = num % 10;
      if (d === 0) {
        if (section && !section.startsWith('零')) section = '零' + section;
      } else {
        section = digits[d] + units[unitIdx] + section;
      }
      num = Math.floor(num / 10);
      unitIdx += 1;
      if (unitIdx === 4) {
        if (section && section !== '零') {
          result = section + bigUnits[bigIdx] + result;
        } else if (result && !result.startsWith('零')) {
          result = '零' + result;
        }
        section = '';
        unitIdx = 0;
        bigIdx += 1;
      }
    }
    return result || '零';
  };

  let result = intPart(yuan) + '元';
  if (jiao === 0 && fen === 0) {
    result += '整';
  } else {
    if (jiao > 0) result += digits[jiao] + '角';
    if (fen > 0) result += digits[fen] + '分';
  }
  return result;
}

function renderPsychotropicPrescriptionForm(
  fields: DocField[],
  formData: Record<string, string | string[]>,
  updateField: (key: string, value: string) => void
) {
  const getVal = (key: string): string => {
    const v = formData[key];
    return Array.isArray(v) ? v.join('、') : (v || '');
  };

  const drugField = (key: string): DocField | undefined => fields.find((f) => f.key === key);

  const renderDrugSelect = (key: string) => {
    const f = drugField(key);
    return (
      <DrugSelect
        value={getVal(key)}
        onChange={(drug: DrugSpecItem | null) =>
          updateField(key, drug ? `${drug.genericName}（${drug.brandName}）${drug.spec}` : '')
        }
        placeholder="请选择药品"
      />
    );
  };

  const renderFormSelect = (key: string) => {
    const f = drugField(key);
    const options = f?.options || [];
    return (
      <Select value={getVal(key)} onValueChange={(v) => updateField(key, v)}>
        <SelectTrigger className="h-7 text-sm border border-slate-300 rounded px-1 bg-white focus:ring-0">
          <SelectValue placeholder="剂型" />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  const renderTextInput = (key: string, placeholder = '') => (
    <Input
      type="text"
      value={getVal(key)}
      onChange={(e) => updateField(key, e.target.value)}
      placeholder={placeholder || '请输入'}
      className="h-7 text-sm border border-slate-300 rounded px-2 bg-white focus-visible:ring-0 focus-visible:border-blue-500"
      style={{ fontFamily: '"SimSun", "宋体", serif' }}
    />
  );

  const renderNumberInput = (key: string, placeholder = '') => (
    <Input
      type="number"
      value={getVal(key)}
      onChange={(e) => updateField(key, e.target.value)}
      placeholder={placeholder || '0'}
      className="h-7 text-sm border border-slate-300 rounded px-2 bg-white focus-visible:ring-0 focus-visible:border-blue-500 text-right"
      style={{ fontFamily: '"SimSun", "宋体", serif' }}
    />
  );

  const renderTextLine = (key: string, label: string, placeholder = '') => (
    <div className="flex items-baseline">
      <span className="text-slate-700 whitespace-nowrap flex-shrink-0 text-sm">{label}：</span>
      <div className="flex-1 ml-1">
        <Input
          type="text"
          value={getVal(key)}
          onChange={(e) => updateField(key, e.target.value)}
          placeholder={placeholder || '请输入'}
          className="h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        />
      </div>
    </div>
  );

  const renderSelectLine = (key: string, label: string, options: string[]) => (
    <div className="flex items-baseline">
      <span className="text-slate-700 whitespace-nowrap flex-shrink-0 text-sm">{label}：</span>
      <div className="flex-1 ml-1">
        <Select value={getVal(key)} onValueChange={(v) => updateField(key, v)}>
          <SelectTrigger className="h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0">
            <SelectValue placeholder="请选择" />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const drugRows = [1, 2, 3];
  const totalAmount = Number(getVal('totalAmount') || '0');
  const totalAmountCN = getVal('totalAmountCN') || numberToChinese(totalAmount);

  return (
    <div style={{ pageBreakInside: 'avoid', breakInside: 'avoid', fontSize: '14px', lineHeight: '1.8' }}>
      {/* 处方标识行 */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-1 mb-2">
        {renderTextLine('prescriptionNo', '处方编号')}
        {renderSelectLine('psychotropicCategory', '精神药品类别', ['第一类精神药品', '第二类精神药品'])}
        {renderTextLine('prescriptionDate', '处方日期')}
        {renderTextLine('department', '科别')}
      </div>
      {/* 患者信息行第一行 */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-1 mb-2">
        {renderTextLine('patientName', '姓名')}
        {renderSelectLine('gender', '性别', ['男', '女'])}
        {renderTextLine('age', '年龄')}
        <div></div>
      </div>
      {/* 患者信息行第二行 */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-1 mb-2">
        {renderTextLine('idCard', '身份证号')}
        {renderTextLine('patientNo', '门诊/住院号')}
        {renderTextLine('bedNo', '床号')}
        <div></div>
      </div>
      {/* 临床诊断 + 过敏史 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-2">
        {renderTextLine('clinicalDiagnosis', '临床诊断')}
        {renderTextLine('allergies', '过敏史')}
      </div>
      {/* 代办人信息 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-3">
        {renderTextLine('agentName', '代办人姓名')}
        {renderTextLine('agentIdCard', '代办人身份证')}
      </div>
      {/* 诊断 + 适应症 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-3">
        {renderTextLine('diagnosis', '诊断')}
        {renderTextLine('indication', '适应症')}
      </div>

      {/* 药品明细表格 */}
      <div className="mb-3">
        <table className="w-full text-xs border-collapse" style={{ border: '1px solid #000' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9' }}>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '40px', fontWeight: 'bold' }}>序号</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', fontWeight: 'bold' }}>药品名称（通用名）</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '70px', fontWeight: 'bold' }}>剂型</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '90px', fontWeight: 'bold' }}>规格</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '60px', fontWeight: 'bold' }}>数量</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '70px', fontWeight: 'bold' }}>单价(元)</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', width: '70px', fontWeight: 'bold' }}>金额(元)</th>
              <th style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center', fontWeight: 'bold' }}>用法用量</th>
            </tr>
          </thead>
          <tbody>
            {drugRows.map((idx) => {
              const prefix = `drug${idx}`;
              const amountVal = getVal(`${prefix}Amount`);
              return (
                <tr key={idx}>
                  <td style={{ border: '1px solid #000', padding: '4px 2px', textAlign: 'center' }}>{idx}</td>
                  <td style={{ border: '1px solid #000', padding: '3px 4px', textAlign: 'left' }}>
                    {renderDrugSelect(`${prefix}Name`)}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 2px', textAlign: 'center' }}>
                    {renderFormSelect(`${prefix}Form`)}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 2px', textAlign: 'center' }}>
                    {renderTextInput(`${prefix}Spec`)}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 2px', textAlign: 'center' }}>
                    {renderTextInput(`${prefix}Qty`)}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 2px', textAlign: 'center' }}>
                    {renderNumberInput(`${prefix}Price`)}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 4px', textAlign: 'right', backgroundColor: '#f8fafc', fontFamily: 'monospace' }}>
                    {amountVal || '0.00'}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '3px 2px', textAlign: 'center' }}>
                    {renderTextInput(`${prefix}Usage`)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 用药指导 */}
      <div className="mb-3" style={{ fontSize: '13px' }}>
        <div className="flex items-start gap-2">
          <span className="text-slate-700 whitespace-nowrap flex-shrink-0 font-medium pt-1">用药指导/注意事项：</span>
          <div className="flex-1">
            <Textarea
              value={getVal('medicationGuidance')}
              onChange={(e) => updateField('medicationGuidance', e.target.value)}
              placeholder="请输入用药指导或注意事项"
              className="min-h-[60px] text-sm border border-slate-300 rounded px-2 py-1 bg-white focus-visible:ring-0 focus-visible:border-blue-500 resize-y"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            />
          </div>
        </div>
      </div>

      {/* 合计金额 */}
      <div className="mb-4 flex items-center justify-end gap-6" style={{ fontSize: '14px' }}>
        <div className="flex items-baseline gap-1">
          <span className="font-medium">金额大写：</span>
          <span className="text-slate-800 font-medium min-w-[200px] text-right">{totalAmountCN}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-medium">合计：</span>
          <span className="text-slate-800 font-bold text-right min-w-[100px]">¥{totalAmount.toFixed(2)}</span>
        </div>
      </div>

      {/* 签名区 */}
      <div className="pt-4" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
        {/* 医师签名右侧 */}
        <div className="flex justify-end mb-4">
          <div className="flex items-baseline gap-2" style={{ minWidth: '200px' }}>
            <span className="text-slate-700 whitespace-nowrap flex-shrink-0">医师签名：</span>
            <div className="flex-1">
              <Input
                type="text"
                value={getVal('doctorSignature')}
                onChange={(e) => updateField('doctorSignature', e.target.value)}
                placeholder="医师签名"
                className="h-8 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 text-center"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>
        </div>
        {/* 药师三人签名 */}
        <div className="grid grid-cols-3 gap-6">
          {[
            { key: 'reviewPharmacist', label: '审核药师' },
            { key: 'dispensePharmacist', label: '调配药师' },
            { key: 'deliveryPharmacist', label: '发药药师' },
          ].map((item) => (
            <div key={item.key} className="flex items-baseline gap-2">
              <span className="text-slate-700 whitespace-nowrap flex-shrink-0">{item.label}：</span>
              <div className="flex-1">
                <Input
                  type="text"
                  value={getVal(item.key)}
                  onChange={(e) => updateField(item.key, e.target.value)}
                  placeholder={item.label}
                  className="h-8 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 text-center"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function renderSurgerySafetyForm(
  fields: DocField[],
  formData: Record<string, string | string[]>,
  updateField: (key: string, value: string) => void
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));
  const signSection = sections.find((s) => s.name === '三方签名');

  const renderFieldInline = (field: DocField) => {
    const val = formData[field.key] || '';
    return (
      <div key={field.key} className="flex items-start gap-2 py-1 border-b border-slate-200 last:border-0">
        <span className="text-xs text-slate-700 flex-1 leading-relaxed" style={{ whiteSpace: 'nowrap' }}>{field.label}</span>
        {field.type === 'select' ? (
          <span className={`text-xs flex-shrink-0 px-1.5 py-0.5 rounded font-medium ${
            val && val !== '有误' && val !== '未' && !val.includes('未') && !val.includes('不')
              ? 'bg-green-100 text-green-700'
              : val
              ? 'bg-amber-100 text-amber-700'
              : 'bg-slate-100 text-slate-500'
          }`}>
            {val || '待查'}
          </span>
        ) : (
          <span className="text-xs text-slate-700 flex-shrink-0 max-w-[40%] break-words text-right">
            {val || '-'}
          </span>
        )}
      </div>
    );
  };

  const renderPhaseColumn = (phase: { name: string; fields: DocField[] } | undefined, accent: string) => {
    if (!phase) return null;
    return (
      <div className="flex flex-col overflow-hidden rounded-sm bg-slate-50/50">
        <div className={`text-center font-bold text-white py-2 text-sm rounded-t-sm ${accent}`}>
          {phase.name}
        </div>
        <div className="p-2 flex-1">
          {phase.fields.map(renderFieldInline)}
        </div>
      </div>
    );
  };

  return (
    <div style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      {basicSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {basicSection.name}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {basicSection.fields.map((field) => {
              const span = field.span || 1;
              const isDateTimeField = (field.type === 'date' && (
                /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(field.key) || /时间|时刻/.test(field.label)
              )) || field.key === 'deathTime';
              const dateVal = String(formData[field.key] || '');
              const { date: datePart } = splitDateTime(dateVal);
              const dateObj = datePart ? new Date(datePart) : undefined;
              const dateTimeLocalVal = isDateTimeField ? toDateTimeLocal(dateVal) : '';
              return (
                <div
                  key={field.key}
                  className={`flex items-baseline ${span === 2 ? 'col-span-2' : ''}`}
                >
                  <span className="whitespace-nowrap text-slate-700 flex-shrink-0">
                    {field.label}：
                  </span>
                  {field.type === 'textarea' ? (
                    <Textarea
                      value={String(formData[field.key] || '')}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 min-h-[60px] text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 resize-y"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  ) : field.type === 'surgery' ? (
                    <div className="flex-1 ml-2">
                      <SurgerySelect
                        value={String(formData[field.key] || '')}
                        onChange={(s: SurgeryItem | null) =>
                          updateField(field.key, s ? s.name : '')
                        }
                        placeholder={field.placeholder || '请选择手术'}
                      />
                    </div>
                  ) : field.type === 'exam' ? (
                    <div className="flex-1 ml-2">
                      <ExamItemSelect
                        value={formData[field.key] ? String(formData[field.key]).split('\n').filter(Boolean) : []}
                        onChange={(items: ExamItem[]) =>
                          updateField(field.key, items.map((i) => i.name).join('\n'))
                        }
                        placeholder={field.placeholder || '请选择检查项目'}
                      />
                    </div>
                  ) : field.type === 'drug' ? (
                    <div className="flex-1 ml-2">
                      <DrugSelect
                        value={String(formData[field.key] || '')}
                        onChange={(drug: DrugSpecItem | null) =>
                          updateField(field.key, drug ? `${drug.genericName}（${drug.brandName}）${drug.spec}` : '')
                        }
                        placeholder={field.placeholder || '请选择药品'}
                      />
                    </div>
                  ) : field.type === 'select' ? (
                    <Select
                      value={String(formData[field.key] || '')}
                      onValueChange={(v) => updateField(field.key, v)}
                    >
                      <SelectTrigger
                        className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        {(field.options || []).map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === 'date' && !isDateTimeField ? (
                    <div className="flex-1 ml-2 min-w-0">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-800'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: 0 }}
                          >
                            {datePart || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={dateObj}
                            onSelect={(d) => {
                              if (d) {
                                updateField(field.key, formatDate(d));
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  ) : isDateTimeField ? (
                    <div className="flex-1 ml-2 min-w-0">
                      <input
                        type="datetime-local"
                        value={dateTimeLocalVal}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v) {
                            const m2 = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                            if (m2) {
                              updateField(field.key, `${m2[1]}-${m2[2]}-${m2[3]} ${m2[4]}:${m2[5]}`);
                            }
                          } else {
                            updateField(field.key, '');
                          }
                        }}
                        className="w-full h-7 text-sm px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors text-slate-800"
                        style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: '160px' }}
                      />
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData[field.key] || ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-5">
        <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
          三次安全核查
        </div>
        <div className="grid grid-cols-3 gap-3">
          {renderPhaseColumn(phase1, 'bg-blue-600')}
          {renderPhaseColumn(phase2, 'bg-amber-600')}
          {renderPhaseColumn(phase3, 'bg-green-600')}
        </div>
      </div>

      {signSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {signSection.name}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="py-2 px-2 text-xs font-medium text-slate-700 w-[18%] text-center border-b-2 border-slate-400">签名人员</th>
                <th className="py-2 px-2 text-xs font-medium text-blue-700 text-center border-b-2 border-blue-400">麻醉实施前</th>
                <th className="py-2 px-2 text-xs font-medium text-amber-700 text-center border-b-2 border-amber-400">切皮前</th>
                <th className="py-2 px-2 text-xs font-medium text-green-700 text-center border-b-2 border-green-400">离室前</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
                { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
                { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
              ].map((row) => (
                <tr key={row.label} className="border-b border-slate-200 last:border-0">
                  <td className="py-2 px-2 text-xs text-slate-700 font-medium text-center">
                    {row.label}
                  </td>
                  {row.keys.map((key) => (
                    <td key={key} className="py-1 px-2">
                      <Input
                        value={formData[key] || ''}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder="签名"
                        className="h-8 text-sm border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 text-center"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


