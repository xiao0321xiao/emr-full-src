import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Type,
  Highlighter,
  Superscript,
  Subscript,
  Table,
  Image,
  Minus,
  IndentIncrease,
  IndentDecrease,
  RemoveFormatting,
  Paintbrush,
  FileText,
  ChevronDown,
  Search,
  Plus,
  Trash2,
  Merge,
  SplitSquareHorizontal,
  Settings,
  ChevronRight,
  Printer,
  Download,
  Quote,
  Calendar,
  Hash,
  Rows,
  X,
  Upload,
  Link,
  Sparkles,
  Gem,
  Save,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize2,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { searchIcd, loadIcd10, type IcdEntry } from '@client/src/data/icd-search';
import { DiagnosisDialog } from '@client/src/components/selectors/DiagnosisDialog';
import type { DiagnosisDialogItem } from '@client/src/components/selectors/DiagnosisDialog';

/* ========= 配置常量 ========= */

const FONT_OPTIONS = [
  { label: '宋体', value: '"SimSun", "宋体", serif' },
  { label: '仿宋', value: '"FangSong", "仿宋", serif' },
  { label: '黑体', value: '"SimHei", "黑体", "Microsoft YaHei", sans-serif' },
  { label: '楷体', value: '"KaiTi", "楷体", serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", "微软雅黑", sans-serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
];

const FONT_SIZE_OPTIONS = [
  { label: '小五', value: '9pt', pt: '9pt' },
  { label: '五号', value: '10.5pt', pt: '10.5pt' },
  { label: '小四', value: '12pt', pt: '12pt' },
  { label: '四号', value: '14pt', pt: '14pt' },
  { label: '三号', value: '16pt', pt: '16pt' },
  { label: '小二', value: '18pt', pt: '18pt' },
  { label: '二号', value: '22pt', pt: '22pt' },
  { label: '小一', value: '24pt', pt: '24pt' },
  { label: '一号', value: '26pt', pt: '26pt' },
  { label: '小初', value: '36pt', pt: '36pt' },
  { label: '初号', value: '42pt', pt: '42pt' },
];

const LINE_HEIGHT_OPTIONS = [
  { label: '1.0 倍', value: '1.0' },
  { label: '1.2 倍', value: '1.2' },
  { label: '1.5 倍', value: '1.5' },
  { label: '2.0 倍', value: '2.0' },
  { label: '2.5 倍', value: '2.5' },
  { label: '3.0 倍', value: '3.0' },
  { label: '固定值 20pt', value: '20pt' },
  { label: '固定值 28pt', value: '28pt' },
];

const PARAGRAPH_STYLE_OPTIONS = [
  { label: '正文', value: 'p', tag: 'P' },
  { label: '标题 1', value: 'h1', tag: 'H1' },
  { label: '标题 2', value: 'h2', tag: 'H2' },
  { label: '标题 3', value: 'h3', tag: 'H3' },
  { label: '无序列表', value: 'ul', tag: 'UL' },
  { label: '有序列表', value: 'ol', tag: 'OL' },
];

const COLOR_PALETTE = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#ffffff',
  '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0',
  '#002060', '#7030a0', '#e36c09', '#f79646', '#9bbb59', '#4f81bd', '#8064a2', '#4bacc6',
];

const SPECIAL_SYMBOLS = ['★', '☆', '◆', '◇', '○', '●', '□', '■', '△', '▲', '▽', '▼', '←', '↑', '→', '↓', '※', '§', '℃', '‰', '§', '¶', '€', '£', '¥', '©', '®', '™'];

const FIELD_GROUPS: { group: string; fields: { key: string; label: string }[] }[] = [
  {
    group: '患者信息',
    fields: [
      { key: 'patientName', label: '患者姓名' },
      { key: 'gender', label: '性别' },
      { key: 'age', label: '年龄' },
      { key: 'birthDate', label: '出生日期' },
      { key: 'idCard', label: '身份证号' },
      { key: 'phone', label: '联系电话' },
      { key: 'address', label: '家庭住址' },
      { key: 'ethnicity', label: '民族' },
      { key: 'nativePlace', label: '籍贯' },
      { key: 'maritalStatus', label: '婚姻状况' },
      { key: 'occupation', label: '职业' },
      { key: 'education', label: '文化程度' },
    ],
  },
  {
    group: '住院信息',
    fields: [
      { key: 'inpatientNo', label: '住院号' },
      { key: 'department', label: '科室' },
      { key: 'ward', label: '病区' },
      { key: 'bedNo', label: '床号' },
      { key: 'admissionDate', label: '入院日期' },
      { key: 'admissionTime', label: '入院时间' },
      { key: 'dischargeDate', label: '出院日期' },
      { key: 'dischargeTime', label: '出院时间' },
      { key: 'hospitalizationDays', label: '住院天数' },
      { key: 'admissionDiagnosis', label: '入院诊断' },
      { key: 'dischargeDiagnosis', label: '出院诊断' },
    ],
  },
  {
    group: '诊断信息',
    fields: [
      { key: 'preliminaryDiagnosis', label: '初步诊断' },
      { key: 'diagnosis', label: '诊断' },
      { key: 'icdCode', label: 'ICD编码' },
    ],
  },
  {
    group: '医嘱信息',
    fields: [
      { key: 'orderingPhysician', label: '开单医师' },
      { key: 'orderTime', label: '开单时间' },
      { key: 'orderContent', label: '医嘱内容' },
    ],
  },
  {
    group: '其他',
    fields: [
      { key: 'recordDate', label: '记录日期' },
      { key: 'recordTime', label: '记录时间' },
      { key: 'doctorName', label: '医师签名' },
      { key: 'departmentName', label: '科室名称' },
    ],
  },
];

/* ========= 字段类型字典 Mock 数据 ========= */

const MOCK_DEPARTMENTS = [
  { code: 'PSY', name: '精神心理科' },
  { code: 'NEU', name: '神经内科' },
  { code: 'CARD', name: '心血管内科' },
  { code: 'RESP', name: '呼吸内科' },
  { code: 'GASTRO', name: '消化内科' },
  { code: 'ENDO', name: '内分泌科' },
  { code: 'GEN', name: '普外科' },
  { code: 'ORTH', name: '骨科' },
  { code: 'OBGYN', name: '妇产科' },
  { code: 'PED', name: '儿科' },
  { code: 'EMERG', name: '急诊科' },
  { code: 'ICU', name: '重症医学科' },
  { code: 'DERM', name: '皮肤科' },
  { code: 'OPHTH', name: '眼科' },
  { code: 'ENT', name: '耳鼻喉科' },
];

const MOCK_WARDS = [
  { code: 'W1', name: '精神一科病区' },
  { code: 'W2', name: '精神二科病区' },
  { code: 'W3', name: '心理科病区' },
  { code: 'W4', name: '神经内科病区' },
  { code: 'W5', name: '内科病区' },
  { code: 'W6', name: '外科病区' },
  { code: 'W7', name: '重症监护病区' },
  { code: 'W8', name: '急诊观察病区' },
  { code: 'W9', name: '老年科病区' },
  { code: 'W10', name: '康复科病区' },
  { code: 'W11', name: '儿童心理病区' },
  { code: 'W12', name: '成瘾医学病区' },
];

const MOCK_DOCTORS = [
  { code: 'D001', name: '乐可' },
  { code: 'D002', name: '张明华' },
  { code: 'D003', name: '李建国' },
  { code: 'D004', name: '王晓燕' },
  { code: 'D005', name: '赵文博' },
  { code: 'D006', name: '陈雅婷' },
  { code: 'D007', name: '刘志强' },
  { code: 'D008', name: '黄丽娟' },
  { code: 'D009', name: '周逸飞' },
  { code: 'D010', name: '吴思远' },
  { code: 'D011', name: '郑雪梅' },
  { code: 'D012', name: '孙浩然' },
];

const MOCK_DRUGS = [
  { code: 'DRG001', name: '阿司匹林肠溶片' },
  { code: 'DRG002', name: '硝苯地平缓释片' },
  { code: 'DRG003', name: '奥美拉唑肠溶胶囊' },
  { code: 'DRG004', name: '头孢克肟片' },
  { code: 'DRG005', name: '左氧氟沙星片' },
  { code: 'DRG006', name: '布洛芬缓释胶囊' },
  { code: 'DRG007', name: '二甲双胍片' },
  { code: 'DRG008', name: '阿托伐他汀钙片' },
  { code: 'DRG009', name: '舍曲林片' },
  { code: 'DRG010', name: '奥氮平片' },
  { code: 'DRG011', name: '丙戊酸钠缓释片' },
  { code: 'DRG012', name: '喹硫平片' },
  { code: 'DRG013', name: '文拉法辛缓释胶囊' },
  { code: 'DRG014', name: '米氮平片' },
  { code: 'DRG015', name: '阿普唑仑片' },
];

const MOCK_SURGERIES = [
  { code: 'OP001', name: '开颅血肿清除术' },
  { code: 'OP002', name: '脑室腹腔分流术' },
  { code: 'OP003', name: '脊柱内固定术' },
  { code: 'OP004', name: '椎间盘切除术' },
  { code: 'OP005', name: '颅骨修补术' },
  { code: 'OP006', name: '脑肿瘤切除术' },
  { code: 'OP007', name: '脑脊液漏修补术' },
  { code: 'OP008', name: '周围神经减压术' },
  { code: 'OP009', name: '无抽搐电休克治疗' },
  { code: 'OP010', name: '经颅磁刺激治疗' },
  { code: 'OP011', name: '腹腔镜胆囊切除术' },
  { code: 'OP012', name: '甲状腺次全切除术' },
];

const MOCK_EXAMS = [
  { code: 'EX001', name: '血常规' },
  { code: 'EX002', name: '尿常规' },
  { code: 'EX003', name: '肝功能' },
  { code: 'EX004', name: '肾功能' },
  { code: 'EX005', name: '电解质' },
  { code: 'EX006', name: '血糖' },
  { code: 'EX007', name: '心电图' },
  { code: 'EX008', name: '胸部CT' },
  { code: 'EX009', name: '头颅MRI' },
  { code: 'EX010', name: '腹部B超' },
  { code: 'EX011', name: '心肌酶谱' },
  { code: 'EX012', name: '凝血功能' },
  { code: 'EX013', name: '甲状腺功能' },
  { code: 'EX014', name: '脑电图' },
  { code: 'EX015', name: '心理测评' },
];

type FieldCategory =
  | 'diagnosis'
  | 'date'
  | 'department'
  | 'ward'
  | 'doctor'
  | 'drug'
  | 'surgery'
  | 'exam'
  | 'general';

/** 根据字段 key 判断字段类型（简单关键字匹配） */
function detectFieldType(fieldKey: string, fieldLabel?: string): FieldCategory {
  const key = fieldKey.toLowerCase();
  const label = fieldLabel || '';
  // 显式日期/时间字段（确保死亡时间等字段正确识别为日期类）
  if (key === 'deathtime' || key === 'deathdatetime') return 'date';
  if (/diagnos/.test(key) || /诊断|诊/.test(label)) return 'diagnosis';
  if (/date|time/.test(key) || /日期|时间/.test(label)) return 'date';
  if (/dept|department/.test(key) || /科室/.test(label)) return 'department';
  if (/ward/.test(key) || /病区/.test(label)) return 'ward';
  if (/doctor|physician/.test(key) || /医师/.test(label)) return 'doctor';
  if (/drug|medicine/.test(key) || /药品/.test(label)) return 'drug';
  if (/surgery|operation/.test(key) || /手术/.test(label)) return 'surgery';
  if (/exam/.test(key) || /检查|检验/.test(label)) return 'exam';
  return 'general';
}

/* ========= 类型定义 ========= */

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  minHeight?: string | number;
  paperWidth?: number;
  paperHeight?: number;
  pageMargin?: { top: string; right: string; bottom: string; left: string };
  pageSettings?: {
    paperSize?: 'A4' | 'A5' | 'B5';
    orientation?: 'portrait' | 'landscape';
    margins?: { top: number; right: number; bottom: number; left: number };
    headerDistance?: number;
    footerDistance?: number;
    headerHtml?: string;
    footerHtml?: string;
  };
  onPageSettingsChange?: (settings: {
    paperSize: 'A4' | 'A5' | 'B5';
    orientation: 'portrait' | 'landscape';
    margins: { top: number; right: number; bottom: number; left: number };
    headerDistance: number;
    footerDistance: number;
    headerHtml: string;
    footerHtml: string;
  }) => void;
  showRuler?: boolean;
  showGrid?: boolean;
  multiPage?: boolean;
  pageNumberEnabled?: boolean;
  onPageNumberChange?: (enabled: boolean) => void;
  title?: string;
  showTitleBar?: boolean;
  showFieldPanel?: boolean;
  fieldGroups?: Array<{ group: string; count?: number; fields: Array<{ key: string; label: string }> }>;
  onSave?: () => void;
  onPrint?: () => void;
  onExportImage?: () => void;
  onClose?: () => void;
  fieldTypes?: Record<string, {
    type: string;
    label: string;
    options?: string[];
    placeholder?: string;
    unit?: string;
    min?: number;
    max?: number;
  }>;
  onFieldChange?: (key: string, value: string) => void;
  exportFileNamePrefix?: string;
}

/* ========= 工具函数 ========= */

const pad2 = (n: number): string => (n < 10 ? `0${n}` : String(n));

function formatDateTime(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function insertHtmlAtCursor(html: string, editorEl: HTMLElement | null): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) {
    if (editorEl) {
      editorEl.focus();
      const range = document.createRange();
      range.selectNodeContents(editorEl);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    } else {
      return false;
    }
  }
  const activeSel = window.getSelection();
  if (!activeSel || activeSel.rangeCount === 0) return false;
  const range = activeSel.getRangeAt(0);
  range.deleteContents();
  const fragment = range.createContextualFragment(html);
  let lastNode: Node | null = fragment.lastChild;
  range.insertNode(fragment);
  if (lastNode) {
    range.setStartAfter(lastNode);
    range.collapse(true);
    activeSel.removeAllRanges();
    activeSel.addRange(range);
  }
  return true;
}

function execCommand(command: string, value?: string): boolean {
  document.execCommand('styleWithCSS', false, 'true');
  return document.execCommand(command, false, value);
}

/** 将任意日期字符串转为 input type=date 需要的 YYYY-MM-DD 格式 */
function toDateInputValue(val: string): string {
  if (!val) return '';
  // 已经是 YYYY-MM-DD 格式直接返回
  if (/^\d{4}-\d{2}-\d{2}$/.test(val.trim())) return val.trim();
  const d = new Date(val);
  if (isNaN(d.getTime())) return val;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 将任意日期时间字符串转为 datetime-local 需要的 YYYY-MM-DDTHH:mm 格式 */
function toDateTimeLocalValue(val: string): string {
  if (!val) return '';
  // 已经是 datetime-local 格式直接返回
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(val.trim())) return val.trim();
  const d = new Date(val);
  if (isNaN(d.getTime())) {
    // 尝试解析 YYYY-MM-DD HH:mm(:ss) 格式
    const m = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[\sT]+(\d{1,2}):(\d{1,2})/);
    if (m) {
      return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}T${String(m[4]).padStart(2, '0')}:${String(m[5]).padStart(2, '0')}`;
    }
    return '';
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${h}:${min}`;
}

/** 将 datetime-local 值转为 YYYY-MM-DD HH:mm 格式存储 */
function fromDateTimeLocalValue(localStr: string): string {
  if (!localStr) return '';
  const m = localStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m) {
    return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`;
  }
  return localStr;
}

function getCurrentBlock(editorEl: HTMLElement | null): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  let el: HTMLElement | null = sel.anchorNode as HTMLElement;
  while (el && el.nodeType !== 1) el = el.parentElement;
  while (el && editorEl && !editorEl.contains(el)) el = el.parentElement;
  while (el && editorEl && el !== editorEl && el.parentElement !== editorEl) {
    el = el.parentElement;
  }
  if (el && editorEl && el !== editorEl) return el;
  return null;
}

function convertFontTagsToSpans(root: HTMLElement | null) {
  if (!root) return;
  const fonts = root.querySelectorAll('font');
  fonts.forEach((fontEl) => {
    const span = document.createElement('span');
    if (fontEl.getAttribute('face')) {
      span.style.fontFamily = fontEl.getAttribute('face')!;
    }
    if (fontEl.getAttribute('size')) {
      const sizeMap: Record<string, string> = {
        '1': '10px', '2': '13px', '3': '16px', '4': '18px',
        '5': '24px', '6': '32px', '7': '48px',
      };
      span.style.fontSize = sizeMap[fontEl.getAttribute('size')!] || '16px';
    }
    if (fontEl.getAttribute('color')) {
      span.style.color = fontEl.getAttribute('color')!;
    }
    span.innerHTML = fontEl.innerHTML;
    fontEl.parentNode?.replaceChild(span, fontEl);
  });
}

/* ========= 锚定结构标题 ========= */

const ANCHOR_TITLE_KEYWORDS = [
  '主诉', '现病史', '既往史', '个人史', '家族史', '婚育史', '月经史', '生育史',
  '过敏史', '用药史', '体格检查', '专科情况', '专科检查', '辅助检查', '病例特点',
  '拟诊讨论', '病程记录', '查房记录', '护理记录', '病情告知', '病历摘要',
  '治疗经过', '诊疗经过', '出院情况', '出院医嘱', '手术经过', '会诊意见',
  '健康教育', '护理评估', '护理计划', '讨论意见', '交班小结', '阶段小结',
  '康复计划', '用药指导', '饮食指导', '一般检查', '系统检查', '鉴别诊断',
  '诊疗计划', '治疗计划', '处理意见', '评估', '医嘱', '报告', '死亡',
  '会诊', '转科', '交接班', '随访', '营养', '疼痛', '患者目前病情',
  '目前病情', '目前诊断', '主要症状', '体征', '辅助检查结果', '拒绝原因',
  '患者声明', '患者意见', '转科原因', '营养评估', '疼痛评估', '质控',
  '培训记录', '会议记录', '工作总结', '申请', '处方', '同意书', '门诊诊断',
  '诊断', '初步诊断', '诊断依据', '出院诊断', '影像检查报告', '化验检查结果',
  '其他检查资料', '在线评估所见', '疗效评估', '患者提供资料', '目前用药',
  '病程/症状持续时间', '既往诊断',
] as const;

const ANCHOR_TITLE_SET = new Set<string>(ANCHOR_TITLE_KEYWORDS);

/** 去除标题可能的编号前缀（"一、" "1." "（一）" "1、" 等） */
function stripNumberPrefix(text: string): string {
  return text
    .replace(/^[\s\u3000]*[（(]?[一二三四五六七八九十百千零〇两]+[）)][、.．\s]*/, '')
    .replace(/^[\s\u3000]*\d+[、.．\s]+/, '')
    .replace(/^[\s\u3000]*[①-⑳⒜-⒵⑴-⒇]/, '')
    .replace(/^[\s\u3000]*[一二三四五六七八九十]+[、.．\s]+/, '')
    .trim();
}

/** 判断元素是否为锚定标题 */
function isAnchorTitleElement(el: HTMLElement): boolean {
  return el.getAttribute('data-anchor-title') === 'true';
}

/** 判断 h1/h2/h3 的纯文本是否匹配锚定关键词 */
function getAnchorTitleText(el: HTMLElement): string {
  const cnEl = el.querySelector('.emr-section-title-cn');
  const text = ((cnEl?.textContent || el.textContent) || '').trim();
  return stripNumberPrefix(text);
}

function shouldBeAnchorTitle(el: HTMLElement): boolean {
  const tag = el.tagName;
  const isSectionDiv = tag === 'DIV' && el.classList.contains('emr-section-title');
  if (tag !== 'H1' && tag !== 'H2' && tag !== 'H3' && !isSectionDiv) return false;
  const stripped = getAnchorTitleText(el);
  if (!stripped) return false;
  return ANCHOR_TITLE_SET.has(stripped);
}

/** 将符合条件的 h1/h2/h3 标记为锚定标题 */
function processAnchorTitles(editorEl: HTMLElement | null): void {
  if (!editorEl) return;
  const headings = editorEl.querySelectorAll('h1, h2, h3, .emr-section-title');
  headings.forEach((heading) => {
    const el = heading as HTMLElement;
    if (shouldBeAnchorTitle(el)) {
      if (!isAnchorTitleElement(el)) {
        el.setAttribute('contenteditable', 'false');
        el.setAttribute('data-anchor-title', 'true');
        el.classList.add('anchor-title');
      }
    }
  });
  // 确保每个锚定标题后面至少跟着一个可编辑段落
  ensureBodyAfterAnchorTitles(editorEl);
}

/** 确保每个锚定标题后面都有可编辑的正文块 */
function ensureBodyAfterAnchorTitles(editorEl: HTMLElement): void {
  const anchors = editorEl.querySelectorAll('[data-anchor-title="true"]');
  for (let i = anchors.length - 1; i >= 0; i--) {
    const anchor = anchors[i] as HTMLElement;
    const next = anchor.nextElementSibling as HTMLElement | null;
    // 如果下一个元素不存在，或者也是锚定标题，则插入空段落
    if (!next || isAnchorTitleElement(next)) {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      anchor.parentNode?.insertBefore(p, next);
    }
  }
}

/** 获取元素前一个非空兄弟（跳过空文本节点等） */
function getPrevElementSibling(el: HTMLElement): HTMLElement | null {
  let prev: Element | null = el.previousElementSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousElementSibling;
  return prev as HTMLElement | null;
}

/** 获取元素后一个非空兄弟 */
function getNextElementSibling(el: HTMLElement): HTMLElement | null {
  let next: Element | null = el.nextElementSibling;
  while (next && next.nodeType !== 1) next = next.nextElementSibling;
  return next as HTMLElement | null;
}

/** 判断选区中是否包含锚定标题 */
function selectionContainsAnchorTitle(range: Range, editorEl: HTMLElement | null = null): boolean {
  const ancestor = range.commonAncestorContainer;
  const container = ancestor.nodeType === 1
    ? (ancestor as HTMLElement)
    : ancestor.parentElement;
  if (!container) return false;
  // 先快速检查：如果公共祖先里都没有锚定标题，直接返回 false
  const anchors = container.querySelectorAll('[data-anchor-title="true"]');
  if (anchors.length === 0) return false;
  // 再精确检查：是否有锚定标题与选区相交
  for (let i = 0; i < anchors.length; i++) {
    if (range.intersectsNode(anchors[i])) {
      return true;
    }
  }
  return false;
}

/** 删除选区内容但保留所有锚定标题元素 */
function deleteSelectionPreservingAnchors(editorEl: HTMLElement, range: Range): void {
  const sel = window.getSelection();
  if (!sel) return;

  // 找到选区覆盖的所有顶层块级元素（editor 的直接子元素）
  const topChildren = Array.from(editorEl.children) as HTMLElement[];
  const blocksInRange: HTMLElement[] = [];
  let hasAnchorInRange = false;
  for (const child of topChildren) {
    if (range.intersectsNode(child)) {
      blocksInRange.push(child);
      if (isAnchorTitleElement(child)) {
        hasAnchorInRange = true;
      }
    }
  }

  // 没有锚定标题在选区范围内，直接删除
  if (!hasAnchorInRange) {
    range.deleteContents();
    return;
  }

  const startContainer = range.startContainer;
  const startOffset = range.startOffset;
  const endContainer = range.endContainer;
  const endOffset = range.endOffset;

  // 对每个块进行处理（从后往前删除，避免索引偏移问题）
  for (let i = blocksInRange.length - 1; i >= 0; i--) {
    const block = blocksInRange[i];
    if (isAnchorTitleElement(block)) {
      // 锚定标题，跳过不删
      continue;
    }
    const isFirst = i === 0;
    const isLast = i === blocksInRange.length - 1;

    if (isFirst && isLast) {
      // 选区在同一个块内，部分删除
      const innerRange = document.createRange();
      innerRange.selectNodeContents(block);
      innerRange.setStart(startContainer, startOffset);
      innerRange.setEnd(endContainer, endOffset);
      innerRange.deleteContents();
    } else if (isFirst) {
      // 第一个块，从选区起点删到块尾
      const innerRange = document.createRange();
      innerRange.selectNodeContents(block);
      innerRange.setStart(startContainer, startOffset);
      innerRange.deleteContents();
    } else if (isLast) {
      // 最后一个块，从块首删到选区终点
      const innerRange = document.createRange();
      innerRange.selectNodeContents(block);
      innerRange.setEnd(endContainer, endOffset);
      innerRange.deleteContents();
    } else {
      // 中间非锚定块，整个删除
      block.parentNode?.removeChild(block);
    }
  }

  // 确保每个锚定标题后仍有正文块
  ensureBodyAfterAnchorTitles(editorEl);

  // 将光标移到第一个非空块的起始位置
  const newRange = document.createRange();
  let targetBlock: HTMLElement | null = null;
  for (const block of blocksInRange) {
    if (isAnchorTitleElement(block)) {
      // 锚定标题，光标移到它后面的正文块
      const next = block.nextElementSibling as HTMLElement | null;
      if (next && !isAnchorTitleElement(next)) {
        targetBlock = next;
        break;
      }
    } else {
      targetBlock = block;
      break;
    }
  }
  if (targetBlock) {
    newRange.selectNodeContents(targetBlock);
    newRange.collapse(true);
  }
  sel.removeAllRanges();
  if (targetBlock) {
    sel.addRange(newRange);
  }
}

/** 获取光标前紧邻的块元素（前一个顶层兄弟） */
function getBlockBeforeCursor(editorEl: HTMLElement): HTMLElement | null {
  const block = getCurrentBlock(editorEl);
  if (!block) return null;
  return getPrevElementSibling(block);
}

/** 获取光标后紧邻的块元素 */
function getBlockAfterCursor(editorEl: HTMLElement): HTMLElement | null {
  const block = getCurrentBlock(editorEl);
  if (!block) return null;
  return getNextElementSibling(block);
}

/** 判断光标是否在当前块的起始位置 */
function isCursorAtBlockStart(editorEl: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  if (!sel.isCollapsed) return false;
  const range = sel.getRangeAt(0);
  // 如果 startOffset 是 0 且在块级元素的第一个文本节点或元素开头
  const block = getCurrentBlock(editorEl);
  if (!block) return false;
  // 简单判断：range 的 startContainer 是 block 本身且 offset 为 0
  if (range.startContainer === block && range.startOffset === 0) return true;
  // 或者 startContainer 是 block 的第一个子节点且 offset 为 0
  let node: Node | null = range.startContainer;
  while (node && node !== block && node.previousSibling === null) {
    node = node.parentNode;
  }
  return node === block;
}

/** 判断光标是否在当前块的末尾位置 */
function isCursorAtBlockEnd(editorEl: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  if (!sel.isCollapsed) return false;
  const range = sel.getRangeAt(0);
  const block = getCurrentBlock(editorEl);
  if (!block) return false;
  if (range.startContainer === block && range.startOffset === block.childNodes.length) return true;
  let node: Node | null = range.startContainer;
  while (node && node !== block && node.nextSibling === null) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (range.startOffset !== (node as Text).length) return false;
    }
    node = node.parentNode;
  }
  return node === block;
}

/* ========= Hook: 下拉菜单外点关闭 ========= */

function useDropdownMenu() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [openMenu]);

  return { openMenu, setOpenMenu, ref };
}

/* ========= 颜色选择器面板 ========= */

function ColorPickerPanel({
  onSelect,
  onClose,
  currentColor,
}: {
  onSelect: (color: string) => void;
  onClose: () => void;
  currentColor?: string;
}) {
  const [customColor, setCustomColor] = useState(currentColor || '#000000');

  return (
    <div
      className="absolute z-50 bg-white border border-slate-200 rounded shadow-md p-2 w-[220px]"
      style={{ top: '100%', left: 0, marginTop: '2px' }}
    >
      <div className="grid grid-cols-8 gap-1 mb-2">
        {COLOR_PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            className={`w-6 h-6 rounded-sm border hover:scale-110 transition-transform ${
              currentColor?.toLowerCase() === color.toLowerCase()
                ? 'border-blue-500 ring-1 ring-blue-500'
                : 'border-slate-300'
            }`}
            style={{ backgroundColor: color }}
            onClick={() => {
              onSelect(color);
              onClose();
            }}
            aria-label={`颜色 ${color}`}
          />
        ))}
      </div>
      <div className="border-t border-slate-100 pt-2 flex items-center gap-2">
        <span className="text-xs text-slate-500">自定义</span>
        <input
          type="color"
          value={customColor}
          onChange={(e) => setCustomColor(e.target.value)}
          className="w-6 h-6 p-0 border border-slate-300 rounded cursor-pointer"
        />
        <button
          type="button"
          className="text-xs text-blue-600 hover:text-blue-700"
          onClick={() => {
            onSelect(customColor);
            onClose();
          }}
        >
          应用
        </button>
      </div>
    </div>
  );
}

/* ========= 下拉面板容器 ========= */

function DropdownPanel({
  isOpen,
  children,
  width = '140px',
}: {
  isOpen: boolean;
  children: React.ReactNode;
  width?: string;
}) {
  if (!isOpen) return null;
  return (
    <div
      className="absolute z-50 bg-white border border-slate-200 rounded shadow-md py-1"
      style={{ top: '100%', left: 0, marginTop: '2px', width, minWidth: width }}
    >
      {children}
    </div>
  );
}

/* ========= 工具栏按钮 ========= */

function ToolbarButton({
  children,
  onClick,
  title,
  active = false,
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`w-7 h-7 flex items-center justify-center rounded transition-colors ${
        active
          ? 'bg-blue-50 text-blue-600 border border-blue-300'
          : disabled
          ? 'text-slate-300 cursor-not-allowed'
          : 'text-slate-700 hover:bg-slate-100'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-5 bg-slate-200 mx-1" />;
}

/* ========= 主组件 ========= */

export default function RichTextEditor({
  value,
  onChange,
  placeholder = '在此处输入内容...',
  readOnly = false,
  minHeight,
  paperWidth = 210,
  paperHeight = 297,
  pageMargin = { top: '2.54cm', right: '3.17cm', bottom: '2.54cm', left: '3.17cm' },
  showRuler: initialShowRuler = true,
  showGrid: initialShowGrid = false,
  multiPage = false,
  pageNumberEnabled: pageNumberEnabledProp,
  onPageNumberChange,
  title,
  showTitleBar = false,
  showFieldPanel = false,
  fieldGroups: fieldGroupsProp,
  onSave,
  onPrint,
  onExportImage,
  onClose,
  fieldTypes,
  onFieldChange,
  exportFileNamePrefix,
  pageSettings,
  onPageSettingsChange,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showRuler, setShowRuler] = useState(initialShowRuler);
  const [showGrid, setShowGrid] = useState(initialShowGrid);
  const [showEditorMarks, setShowEditorMarks] = useState(false);
  const [pageNumberEnabledInternal, setPageNumberEnabledInternal] = useState(true);
  const isPageNumberControlled = pageNumberEnabledProp !== undefined;
  const pageNumberEnabled = isPageNumberControlled ? pageNumberEnabledProp! : pageNumberEnabledInternal;

  /* ==== 页眉页脚状态 ==== */
  const [headerFooterMode, setHeaderFooterMode] = useState<'none' | 'header' | 'footer'>('none');
  const [headerHtml, setHeaderHtml] = useState(pageSettings?.headerHtml || '');
  const [footerHtml, setFooterHtml] = useState(pageSettings?.footerHtml || '');
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [lastModified, setLastModified] = useState<Date | null>(null);

  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [tableWidthType, setTableWidthType] = useState<'percent' | 'pixel'>('percent');
  const [tableWidthValue, setTableWidthValue] = useState(100);

  const [findDialogOpen, setFindDialogOpen] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [toolbarSearchText, setToolbarSearchText] = useState('');
  const [searchMatchIndex, setSearchMatchIndex] = useState(0);
  const [searchMatchCount, setSearchMatchCount] = useState(0);
  const [titleBarCollapsed, setTitleBarCollapsed] = useState(false);

  const [fieldPanelOpen, setFieldPanelOpen] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [imageTab, setImageTab] = useState<'url' | 'upload'>('url');

  const [pageSetupOpen, setPageSetupOpen] = useState(false);
  const [paperSize, setPaperSize] = useState<'A4' | 'A5' | 'B5'>(pageSettings?.paperSize || 'A4');
  const [pageMargins, setPageMargins] = useState(pageSettings?.margins || {
    top: 20,
    bottom: 20,
    left: 20,
    right: 20,
  });
  const [headerFooterDistance, setHeaderFooterDistance] = useState({
    header: pageSettings?.headerDistance ?? 15,
    footer: pageSettings?.footerDistance ?? 15,
  });

  // 纸张尺寸映射（mm）
  const PAPER_SIZES: Record<string, { w: number; h: number }> = {
    A4: { w: 210, h: 297 },
    A5: { w: 148, h: 210 },
    B5: { w: 176, h: 250 },
  };

  const { openMenu, setOpenMenu, ref: menuBarRef } = useDropdownMenu();

  const [currentFont, setCurrentFont] = useState('"SimSun", "宋体", serif');
  const [currentFontSize, setCurrentFontSize] = useState('12pt');
  const [currentParagraphStyle, setCurrentParagraphStyle] = useState('p');
  const [currentForeColor, setCurrentForeColor] = useState('#000000');
  const [currentBackColor, setCurrentBackColor] = useState('#ffff00');

  const [activeStates, setActiveStates] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    superscript: false,
    subscript: false,
    alignLeft: false,
    alignCenter: false,
    alignRight: false,
    alignJustify: false,
    ul: false,
    ol: false,
    blockquote: false,
  });

  const [isInTable, setIsInTable] = useState(false);

  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeFieldKeys] = useState<Set<string>>(new Set());
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set([(fieldGroupsProp || FIELD_GROUPS)[0]?.group || ''])
  );

  const [formatBrushActive, setFormatBrushActive] = useState(false);
  const [formatBrushLocked, setFormatBrushLocked] = useState(false);

  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [paperOrientation, setPaperOrientation] = useState<'portrait' | 'landscape'>(pageSettings?.orientation || 'portrait');

  /* ==== 标尺滑块状态 ==== */
  const rulerRef = useRef<HTMLDivElement>(null);
  const [rulerFirstLine, setRulerFirstLine] = useState(0);  // px，相对内容左边界
  const [rulerLeftIndent, setRulerLeftIndent] = useState(0); // px，相对内容左边界
  const [rulerRightIndent, setRulerRightIndent] = useState(0); // px，相对内容右边界（正值=向内缩进）
  const [rulerDragging, setRulerDragging] = useState<null | 'firstLine' | 'leftIndent' | 'rightIndent' | 'leftBoth'>(null);

  /* ==== 选中浮动工具条 ==== */
  const [floatToolbarPos, setFloatToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const floatToolbarRef = useRef<HTMLDivElement>(null);
  const [floatColorOpen, setFloatColorOpen] = useState(false);

  const [fieldDialogOpen, setFieldDialogOpen] = useState(false);
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);
  const [activeFieldLabel, setActiveFieldLabel] = useState('');
  const [activeFieldValue, setActiveFieldValue] = useState('');
  const [activeFieldType, setActiveFieldType] = useState('text');
  const activeFieldElRef = useRef<HTMLElement | null>(null);
  const [fieldSearchText, setFieldSearchText] = useState('');
  const [fieldPopoverPos, setFieldPopoverPos] = useState<{ top: number; left: number; positionAbove?: boolean } | null>(null);
  const fieldPopoverRef = useRef<HTMLDivElement | null>(null);
  const [fieldManualInputMode, setFieldManualInputMode] = useState(false);
  const [activeFieldCategory, setActiveFieldCategory] = useState<FieldCategory>('general');

  // 诊断气泡：已选诊断条目（结构化，便于多选/主诊断/删除操作）
  const [diagnosisItems, setDiagnosisItems] = useState<Array<{ name: string; code: string; isPrimary: boolean }>>([]);
  const [icdSearchResults, setIcdSearchResults] = useState<IcdEntry[]>([]);
  const [debouncedFieldSearchText, setDebouncedFieldSearchText] = useState('');
  const [diagnosisDialogOpen, setDiagnosisDialogOpen] = useState(false);
  const formatBrushStyles = useRef<{
    color?: string;
    bgColor?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    fontFamily?: string;
    fontSize?: string;
    lineHeight?: string;
    textAlign?: string;
  } | null>(null);

  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const isProgrammaticChangeRef = useRef(false);
  const lastExternalValueRef = useRef<string>('');
  const isComposingRef = useRef(false);

  const togglePageNumber = useCallback(() => {
    const next = !pageNumberEnabled;
    if (isPageNumberControlled) {
      onPageNumberChange?.(next);
    } else {
      setPageNumberEnabledInternal(next);
    }
  }, [pageNumberEnabled, isPageNumberControlled, onPageNumberChange]);

  /* ==== 页眉页脚操作 ==== */

  const handlePaperDoubleClick = (e: React.MouseEvent) => {
    if (readOnly) return;
    const paperEl = paperRef.current?.querySelector('.paper-page') as HTMLElement | null;
    if (!paperEl) return;
    const rect = paperEl.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const h = rect.height;
    const topZone = Math.min(60, h * 0.15);
    const bottomZone = Math.min(60, h * 0.15);
    if (y < topZone) {
      handleEditHeader();
    } else if (y > h - bottomZone) {
      handleEditFooter();
    }
  };

  const handleEditHeader = () => {
    setHeaderFooterMode('header');
    setTimeout(() => {
      headerRef.current?.focus();
      const range = document.createRange();
      range.selectNodeContents(headerRef.current!);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }, 0);
  };

  const handleEditFooter = () => {
    setHeaderFooterMode('footer');
    setTimeout(() => {
      footerRef.current?.focus();
      const range = document.createRange();
      range.selectNodeContents(footerRef.current!);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }, 0);
  };

  const handleCloseHeaderFooter = () => {
    setHeaderFooterMode('none');
    editorRef.current?.focus();
    if (headerFooterMode === 'header') {
      const plain = headerHtml.replace(/<[^>]+>/g, '').trim();
      if (!plain || !plain.includes('医院')) {
        toast.warning('提示：页眉中的院名为必填项');
      }
    }
  };

  const handleInsertPageNumber = () => {
    if (headerFooterMode === 'none') {
      toast('请先进入页眉或页脚编辑模式，再插入页码');
      return;
    }
    const targetRef = headerFooterMode === 'header' ? headerRef : footerRef;
    const pageNumberHtml = '<span class="page-number-field">第 {页码} 页 / 共 {总页数} 页</span>';
    const targetEl = targetRef.current;
    if (targetEl) {
      targetEl.focus();
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || !targetEl.contains(sel.anchorNode)) {
        const range = document.createRange();
        range.selectNodeContents(targetEl);
        range.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      insertHtmlAtCursor(pageNumberHtml, targetEl);
      if (headerFooterMode === 'header') {
        setHeaderHtml(targetEl.innerHTML);
      } else {
        setFooterHtml(targetEl.innerHTML);
      }
    }
  };

  const handleHeaderInput = () => {
    if (headerRef.current) {
      setHeaderHtml(headerRef.current.innerHTML);
    }
  };

  const handleFooterInput = () => {
    if (footerRef.current) {
      setFooterHtml(footerRef.current.innerHTML);
    }
  };

  const pushHistory = useCallback((html: string) => {
    if (isProgrammaticChangeRef.current) return;
    const hist = historyRef.current;
    if (historyIndexRef.current < hist.length - 1) {
      hist.splice(historyIndexRef.current + 1);
    }
    hist.push(html);
    if (hist.length > 100) hist.shift();
    historyIndexRef.current = hist.length - 1;
  }, []);

  /* ==== 初始化 ==== */

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
      updateCounts();
    }
    // 处理锚定结构标题
    processAnchorTitles(editorRef.current);
    historyRef.current = [editorRef.current?.innerHTML || value || ''];
    historyIndexRef.current = 0;
    lastExternalValueRef.current = value;

    // 监听外部自定义事件，允许父组件通过 dispatchEvent 触发打印/导出
    const handleEditorPrint = (): void => {
      if (onPrint) {
        onPrint();
      } else {
        handlePrint();
      }
    };
    const handleEditorExportImage = (): void => {
      if (onExportImage) {
        onExportImage();
      } else {
        void handleExportImage();
      }
    };
    window.addEventListener('editor-print', handleEditorPrint);
    window.addEventListener('editor-export-image', handleEditorExportImage);
    return () => {
      window.removeEventListener('editor-print', handleEditorPrint);
      window.removeEventListener('editor-export-image', handleEditorExportImage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 仅当 value 是外部驱动变化（不是用户输入产生的回传）时才写入编辑器
  useEffect(() => {
    if (!editorRef.current) return;
    // composition 期间跳过，避免打断中文输入
    if (isComposingRef.current) return;
    // value 与上次外部写入值相同，跳过（用户输入触发的 onChange 回传不会导致重写）
    if (value === lastExternalValueRef.current) return;
    // 内容无实质差异也跳过
    if (editorRef.current.innerHTML === value) return;
    const editor = editorRef.current;
    // 保存选区（如果在编辑器内）
    const sel = window.getSelection();
    let range: Range | null = null;
    if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
      range = sel.getRangeAt(0).cloneRange();
    }
    isProgrammaticChangeRef.current = true;
    editor.innerHTML = value;
    lastExternalValueRef.current = value;
    updateCounts();
    processAnchorTitles(editor);
    historyRef.current = [editor.innerHTML || ''];
    historyIndexRef.current = 0;
    // 恢复选区（如果之前有）
    if (range) {
      try {
        sel?.removeAllRanges();
        sel?.addRange(range);
      } catch {
        // 内容变化后选区可能无效，忽略
      }
    }
    setTimeout(() => { isProgrammaticChangeRef.current = false; }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  /* ==== 选区变化时更新激活状态 ==== */

  useEffect(() => {
    if (readOnly) return;
    const updateActiveStates = () => {
      try {
        setActiveStates({
          bold: document.queryCommandState('bold'),
          italic: document.queryCommandState('italic'),
          underline: document.queryCommandState('underline'),
          strikethrough: document.queryCommandState('strikeThrough'),
          superscript: document.queryCommandState('superscript'),
          subscript: document.queryCommandState('subscript'),
          alignLeft: document.queryCommandState('justifyLeft'),
          alignCenter: document.queryCommandState('justifyCenter'),
          alignRight: document.queryCommandState('justifyRight'),
          alignJustify: document.queryCommandState('justifyFull'),
          ul: document.queryCommandState('insertUnorderedList'),
          ol: document.queryCommandState('insertOrderedList'),
          blockquote: false,
        });
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          let node: Node | null = sel.anchorNode;
          while (node && node.nodeType !== 1) node = node.parentNode;
          if (node && (node as HTMLElement).closest) {
            setIsInTable(!!(node as HTMLElement).closest('table'));
          }
          const block = getCurrentBlock(editorRef.current);
          if (block) {
            const cs = window.getComputedStyle(block);
            if (cs.fontFamily) setCurrentFont(cs.fontFamily);
            if (cs.fontSize) {
              const ptVal = (parseFloat(cs.fontSize) * 0.75).toFixed(1);
              setCurrentFontSize(`${ptVal}pt`);
            }
            if (cs.color) setCurrentForeColor(rgbToHex(cs.color));
            // 段落样式回显
            const tag = block.tagName.toLowerCase();
            if (['p', 'h1', 'h2', 'h3', 'ul', 'ol'].includes(tag)) {
              setCurrentParagraphStyle(tag);
            } else if (block.closest('ul')) {
              setCurrentParagraphStyle('ul');
            } else if (block.closest('ol')) {
              setCurrentParagraphStyle('ol');
            } else {
              setCurrentParagraphStyle('p');
            }
            // 更新标尺滑块位置
            updateRulerFromBlock(block);
          }
          // 更新浮动工具条位置
          updateFloatToolbar();
        }
      } catch (e) {
        // ignore
      }
    };
    document.addEventListener('selectionchange', updateActiveStates);
    return () => document.removeEventListener('selectionchange', updateActiveStates);
  }, [readOnly]);

  function rgbToHex(rgb: string): string {
    const match = rgb.match(/\d+/g);
    if (!match || match.length < 3) return '#000000';
    return '#' + match.slice(0, 3).map((n) => {
      const hex = parseInt(n).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  }

  /* ==== 标尺相关 ==== */

  const getContentWidthPx = (): number => {
    if (!editorRef.current) return 0;
    const cs = window.getComputedStyle(editorRef.current);
    const pl = parseFloat(cs.paddingLeft) || 0;
    const pr = parseFloat(cs.paddingRight) || 0;
    return editorRef.current.clientWidth - pl - pr;
  };

  const getRulerContentWidthPx = (): number => {
    if (!rulerRef.current) return 0;
    return rulerRef.current.clientWidth;
  };

  const updateRulerFromBlock = (block: HTMLElement) => {
    if (!editorRef.current) return;
    const cs = window.getComputedStyle(block);
    const textIndent = parseFloat(cs.textIndent) || 0;
    const marginLeft = parseFloat(cs.marginLeft) || 0;
    const marginRight = parseFloat(cs.marginRight) || 0;
    const editorCs = window.getComputedStyle(editorRef.current);
    const editorContentW = editorRef.current.clientWidth
      - parseFloat(editorCs.paddingLeft || '0')
      - parseFloat(editorCs.paddingRight || '0');
    const rulerW = getRulerContentWidthPx();
    if (editorContentW <= 0 || rulerW <= 0) return;
    const scale = rulerW / editorContentW;
    setRulerFirstLine((textIndent + marginLeft) * scale);
    setRulerLeftIndent(marginLeft * scale);
    setRulerRightIndent(marginRight * scale);
  };

  const applyIndentToCurrentBlock = (firstLinePx: number, leftPx: number, rightPx: number) => {
    const block = getCurrentBlock(editorRef.current);
    if (!block || !editorRef.current) return;
    const rulerW = getRulerContentWidthPx();
    if (rulerW <= 0) return;
    const editorCs = window.getComputedStyle(editorRef.current);
    const editorContentW = editorRef.current.clientWidth
      - parseFloat(editorCs.paddingLeft || '0')
      - parseFloat(editorCs.paddingRight || '0');
    const scale = editorContentW / rulerW;
    const textIndent = Math.max(0, (firstLinePx - leftPx)) * scale;
    const marginLeft = leftPx * scale;
    const marginRight = rightPx * scale;
    block.style.textIndent = `${textIndent}px`;
    block.style.marginLeft = `${marginLeft}px`;
    block.style.marginRight = `${marginRight}px`;
    handleInput();
  };

  const handleRulerMouseDown = (type: 'firstLine' | 'leftIndent' | 'rightIndent' | 'leftBoth') => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRulerDragging(type);
  };

  useEffect(() => {
    if (!rulerDragging) return;
    const rulerEl = rulerRef.current;
    if (!rulerEl) return;
    const rect = rulerEl.getBoundingClientRect();

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX - rect.left;
      const maxX = rect.width;
      const clampedX = Math.max(0, Math.min(maxX, x));
      const rightX = maxX - clampedX;

      if (rulerDragging === 'firstLine') {
        // 首行缩进三角不能拖到左缩进矩形左边（绝对值比较）
        const newVal = Math.max(rulerLeftIndent, clampedX);
        setRulerFirstLine(newVal);
      } else if (rulerDragging === 'leftIndent') {
        // 左缩进矩形移动，首行缩进三角跟随保持相对偏移
        const firstLineOffset = rulerFirstLine - rulerLeftIndent;
        const newLeft = Math.max(0, Math.min(maxX - 10, clampedX));
        const newFirstLine = Math.max(0, newLeft + firstLineOffset);
        setRulerLeftIndent(newLeft);
        setRulerFirstLine(Math.min(newFirstLine, maxX));
      } else if (rulerDragging === 'leftBoth') {
        // 下方矩形整体拖动（左缩进+首行缩进一起动）
        const firstLineOffset = rulerFirstLine - rulerLeftIndent;
        const newLeft = Math.max(0, Math.min(maxX - 10, clampedX));
        setRulerLeftIndent(newLeft);
        setRulerFirstLine(Math.max(0, newLeft + firstLineOffset));
      } else if (rulerDragging === 'rightIndent') {
        setRulerRightIndent(Math.max(0, Math.min(maxX - 10, rightX)));
      }
    };

    const handleMouseUp = () => {
      applyIndentToCurrentBlock(rulerFirstLine, rulerLeftIndent, rulerRightIndent);
      setRulerDragging(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rulerDragging, rulerFirstLine, rulerLeftIndent, rulerRightIndent]);

  /* ==== 浮动工具条 ==== */

  const updateFloatToolbar = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setFloatToolbarPos(null);
      return;
    }
    const range = sel.getRangeAt(0);
    // 确认选区在编辑器内
    if (!editorRef.current?.contains(range.commonAncestorContainer)) {
      setFloatToolbarPos(null);
      return;
    }
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setFloatToolbarPos(null);
      return;
    }
    setFloatToolbarPos({
      top: rect.top + window.scrollY - 40,
      left: rect.left + window.scrollX + rect.width / 2,
    });
  };

  useEffect(() => {
    const handler = () => updateFloatToolbar();
    document.addEventListener('selectionchange', handler);
    window.addEventListener('scroll', handler, true);
    window.addEventListener('resize', handler);
    return () => {
      document.removeEventListener('selectionchange', handler);
      window.removeEventListener('scroll', handler, true);
      window.removeEventListener('resize', handler);
    };
  }, []);

  /* ==== 表格列宽拖动 ==== */

  const handleTableColResizeMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const th = target.closest('th, td') as HTMLTableCellElement | null;
    const table = target.closest('table') as HTMLTableElement | null;
    if (!th || !table) return;
    // 只在靠近右边缘 6px 时触发
    const rect = th.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width - 6) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = th.offsetWidth;
    const cellIndex = th.cellIndex;

    const handleMouseMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX;
      const newWidth = Math.max(40, startWidth + delta);
      // 设置 col 宽度（如果有 colgroup 就用，没有就直接设 td 宽度）
      const colgroup = table.querySelector('colgroup');
      if (colgroup && colgroup.children[cellIndex]) {
        (colgroup.children[cellIndex] as HTMLElement).style.width = `${newWidth}px`;
      } else {
        // 给所有同列单元格设宽度
        for (let i = 0; i < table.rows.length; i++) {
          const cell = table.rows[i].cells[cellIndex];
          if (cell) cell.style.width = `${newWidth}px`;
        }
      }
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      handleInput();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  /* ==== 字数统计 ==== */

  const updateCounts = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const chars = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setCharCount(chars);
    setWordCount(words);
  }, []);

  /* ==== onChange 触发 ==== */

  const emitChange = useCallback(() => {
    if (!editorRef.current) return;
    convertFontTagsToSpans(editorRef.current);
    // 处理锚定结构标题（标记 + 确保正文占位）
    processAnchorTitles(editorRef.current);
    const html = editorRef.current.innerHTML;
    pushHistory(html);
    lastExternalValueRef.current = html;
    onChange(html);
    updateCounts();
    setLastModified(new Date());
  }, [onChange, updateCounts, pushHistory]);

  const handleInput = useCallback(() => {
    // composition 期间不触发 onChange，等 compositionend 统一处理
    if (isComposingRef.current) return;
    emitChange();
  }, [emitChange]);

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false;
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastExternalValueRef.current = html;
      pushHistory(html);
      onChange?.(html);
      updateCounts();
      setLastModified(new Date());
      processAnchorTitles(editorRef.current);
    }
  }, [onChange, updateCounts, pushHistory]);

  const focusEditor = useCallback(() => {
    editorRef.current?.focus();
  }, []);

  /* ==== 格式化操作 ==== */

  const handleBold = () => { focusEditor(); execCommand('bold'); handleInput(); };
  const handleItalic = () => { focusEditor(); execCommand('italic'); handleInput(); };
  const handleUnderline = () => { focusEditor(); execCommand('underline'); handleInput(); };
  const handleStrikethrough = () => { focusEditor(); execCommand('strikeThrough'); handleInput(); };
  const handleSuperscript = () => { focusEditor(); execCommand('superscript'); handleInput(); };
  const handleSubscript = () => { focusEditor(); execCommand('subscript'); handleInput(); };

  const handleAlignLeft = () => { focusEditor(); execCommand('justifyLeft'); handleInput(); };
  const handleAlignCenter = () => { focusEditor(); execCommand('justifyCenter'); handleInput(); };
  const handleAlignRight = () => { focusEditor(); execCommand('justifyRight'); handleInput(); };
  const handleAlignJustify = () => { focusEditor(); execCommand('justifyFull'); handleInput(); };

  const handleAlignDistribute = () => {
    focusEditor();
    const block = getCurrentBlock(editorRef.current);
    if (!block) return;
    if (block.style.textAlignLast === 'justify') {
      block.style.textAlign = '';
      block.style.textAlignLast = '';
      block.style.removeProperty('text-justify');
    } else {
      block.style.textAlign = 'justify';
      block.style.textAlignLast = 'justify';
      block.style.setProperty('text-justify', 'inter-character');
    }
    handleInput();
  };

  const handleFontName = (font: string) => {
    focusEditor();
    execCommand('fontName', font);
    convertFontTagsToSpans(editorRef.current);
    handleInput();
  };

  const handleFontSize = (size: string) => {
    focusEditor();
    execCommand('fontSize', '7');
    const fontEls = editorRef.current?.querySelectorAll('font[size="7"]');
    fontEls?.forEach((el) => {
      const span = document.createElement('span');
      span.style.fontSize = size;
      span.innerHTML = el.innerHTML;
      el.parentNode?.replaceChild(span, el);
    });
    setCurrentFontSize(size);
    handleInput();
  };

  const handleFontSizeIncrease = () => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const node = sel.anchorNode.nodeType === Node.TEXT_NODE
      ? sel.anchorNode.parentElement
      : (sel.anchorNode as HTMLElement);
    if (!node) return;
    const cs = window.getComputedStyle(node);
    const currentSize = parseFloat(cs.fontSize);
    const nextSize = Math.min(currentSize + 2, 72);
    execCommand('fontSize', '7');
    const fontEls = editorRef.current?.querySelectorAll('font[size="7"]');
    fontEls?.forEach((el) => {
      const span = document.createElement('span');
      span.style.fontSize = `${nextSize}px`;
      span.innerHTML = el.innerHTML;
      el.parentNode?.replaceChild(span, el);
    });
    handleInput();
  };

  const handleFontSizeDecrease = () => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const node = sel.anchorNode.nodeType === Node.TEXT_NODE
      ? sel.anchorNode.parentElement
      : (sel.anchorNode as HTMLElement);
    if (!node) return;
    const cs = window.getComputedStyle(node);
    const currentSize = parseFloat(cs.fontSize);
    const nextSize = Math.max(currentSize - 2, 8);
    execCommand('fontSize', '7');
    const fontEls = editorRef.current?.querySelectorAll('font[size="7"]');
    fontEls?.forEach((el) => {
      const span = document.createElement('span');
      span.style.fontSize = `${nextSize}px`;
      span.innerHTML = el.innerHTML;
      el.parentNode?.replaceChild(span, el);
    });
    handleInput();
  };

  const handleForeColor = (color: string) => {
    focusEditor();
    execCommand('foreColor', color);
    setCurrentForeColor(color);
    handleInput();
  };

  const handleBackColor = (color: string) => {
    focusEditor();
    execCommand('hiliteColor', color);
    setCurrentBackColor(color);
    handleInput();
  };

  const handleLineHeight = (lh: string) => {
    focusEditor();
    const block = getCurrentBlock(editorRef.current);
    if (!block) return;
    block.style.lineHeight = lh;
    handleInput();
  };

  const handleParagraphStyle = (style: string) => {
    focusEditor();
    if (style === 'ul' || style === 'ol') {
      execCommand(style === 'ul' ? 'insertUnorderedList' : 'insertOrderedList');
    } else {
      execCommand('formatBlock', `<${style}>`);
    }
    setCurrentParagraphStyle(style);
    handleInput();
  };

  const handleParagraphBefore = () => {
    focusEditor();
    const block = getCurrentBlock(editorRef.current);
    if (!block) return;
    const current = block.style.paddingTop;
    block.style.paddingTop = current === '12px' ? '0' : '12px';
    handleInput();
  };

  const handleParagraphAfter = () => {
    focusEditor();
    const block = getCurrentBlock(editorRef.current);
    if (!block) return;
    const current = block.style.paddingBottom;
    block.style.paddingBottom = current === '12px' ? '0' : '12px';
    handleInput();
  };

  const handleFirstLineIndent = () => {
    focusEditor();
    const block = getCurrentBlock(editorRef.current);
    if (!block) return;
    block.style.textIndent = block.style.textIndent === '2em' ? '0' : '2em';
    handleInput();
    setTimeout(() => updateRulerFromBlock(block), 0);
  };

  /* ==== 全屏 ==== */

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  /* ==== 纸张方向 ==== */

  const basePaperW = PAPER_SIZES[paperSize]?.w ?? paperWidth;
  const basePaperH = PAPER_SIZES[paperSize]?.h ?? paperHeight;
  const effectivePaperW = paperOrientation === 'landscape' ? basePaperH : basePaperW;
  const effectivePaperH = paperOrientation === 'landscape' ? basePaperW : basePaperH;

  const toggleOrientation = () => {
    setPaperOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'));
  };

  const applyPageSetup = () => {
    const minMargin = 10;
    const clamped = {
      top: Math.max(minMargin, pageMargins.top),
      bottom: Math.max(minMargin, pageMargins.bottom),
      left: Math.max(minMargin, pageMargins.left),
      right: Math.max(minMargin, pageMargins.right),
    };
    setPageMargins(clamped);
    setPageSetupOpen(false);
    onPageSettingsChange?.({
      paperSize,
      orientation: paperOrientation,
      margins: clamped,
      headerDistance: headerFooterDistance.header,
      footerDistance: headerFooterDistance.footer,
      headerHtml,
      footerHtml,
    });
    toast(`页面设置已应用：${paperSize} ${paperOrientation === 'portrait' ? '纵向' : '横向'}，边距 ${clamped.top}/${clamped.right}/${clamped.bottom}/${clamped.left}mm`);
  };

  const handleIndentIncrease = () => { focusEditor(); execCommand('indent'); handleInput(); };
  const handleIndentDecrease = () => { focusEditor(); execCommand('outdent'); handleInput(); };

  const handleBulletedList = () => { focusEditor(); execCommand('insertUnorderedList'); handleInput(); };
  const handleNumberedList = () => { focusEditor(); execCommand('insertOrderedList'); handleInput(); };

  const handleBlockquote = () => {
    focusEditor();
    execCommand('formatBlock', 'BLOCKQUOTE');
    handleInput();
  };

  /* ==== 撤销重做 ==== */

  const handleUndo = () => {
    if (!editorRef.current) return;
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      isProgrammaticChangeRef.current = true;
      const html = historyRef.current[historyIndexRef.current] || '';
      editorRef.current.innerHTML = html;
      lastExternalValueRef.current = html;
      onChange(html);
      updateCounts();
      setTimeout(() => { isProgrammaticChangeRef.current = false; }, 0);
    } else {
      execCommand('undo');
      handleInput();
    }
  };

  const handleRedo = () => {
    if (!editorRef.current) return;
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      isProgrammaticChangeRef.current = true;
      const html = historyRef.current[historyIndexRef.current] || '';
      editorRef.current.innerHTML = html;
      lastExternalValueRef.current = html;
      onChange(html);
      updateCounts();
      setTimeout(() => { isProgrammaticChangeRef.current = false; }, 0);
    } else {
      execCommand('redo');
      handleInput();
    }
  };

  const handleRemoveFormat = () => { focusEditor(); execCommand('removeFormat'); handleInput(); };

  const handleInsertLink = () => {
    const selection = window.getSelection();
    const selectedText = selection?.toString() || '';
    if (!selectedText) {
      toast.info('请先选择要添加链接的文字');
      return;
    }
    setLinkUrl('');
    setLinkDialogOpen(true);
  };

  const handleConfirmLink = () => {
    if (!linkUrl.trim()) {
      toast.error('请输入链接地址');
      return;
    }
    let url = linkUrl.trim();
    if (!/^https?:\/\//i.test(url) && !url.startsWith('/')) {
      url = 'https://' + url;
    }
    focusEditor();
    execCommand('createLink', url);
    handleInput();
    setLinkDialogOpen(false);
  };

  const handleUnlink = () => {
    focusEditor();
    execCommand('unlink');
    handleInput();
  };
  const handleSelectAll = () => { focusEditor(); execCommand('selectAll'); };

  /* ==== 格式刷 ==== */

  const handleFormatBrush = (locked = false) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer.nodeType === Node.TEXT_NODE
      ? range.startContainer.parentElement
      : (range.startContainer as HTMLElement);
    if (!node) return;
    const computed = window.getComputedStyle(node);
    const block = getCurrentBlock(editorRef.current);
    const blockStyle = block ? window.getComputedStyle(block) : null;
    formatBrushStyles.current = {
      color: computed.color,
      bgColor: computed.backgroundColor,
      bold: computed.fontWeight === '700' || computed.fontWeight === 'bold',
      italic: computed.fontStyle === 'italic',
      underline: computed.textDecorationLine?.includes('underline'),
      fontFamily: computed.fontFamily,
      fontSize: computed.fontSize,
      lineHeight: blockStyle?.lineHeight || computed.lineHeight,
      textAlign: blockStyle?.textAlign || 'left',
    };
    setFormatBrushActive(true);
    setFormatBrushLocked(locked);
  };

  const exitFormatBrush = () => {
    setFormatBrushActive(false);
    setFormatBrushLocked(false);
    formatBrushStyles.current = null;
  };

  const applyFormatBrush = () => {
    if (!formatBrushActive || !formatBrushStyles.current) return;
    const s = formatBrushStyles.current;
    focusEditor();
    if (s.color) execCommand('foreColor', s.color);
    if (s.bgColor && s.bgColor !== 'rgba(0, 0, 0, 0)' && s.bgColor !== 'transparent') {
      execCommand('hiliteColor', s.bgColor);
    }
    if (s.bold) execCommand('bold');
    if (s.italic) execCommand('italic');
    if (s.underline) execCommand('underline');
    if (s.fontFamily) execCommand('fontName', s.fontFamily);
    convertFontTagsToSpans(editorRef.current);
    if (s.textAlign) {
      if (s.textAlign === 'center') execCommand('justifyCenter');
      else if (s.textAlign === 'right') execCommand('justifyRight');
      else if (s.textAlign === 'justify') execCommand('justifyFull');
      else execCommand('justifyLeft');
    }
    if (s.lineHeight) {
      const block = getCurrentBlock(editorRef.current);
      if (block) block.style.lineHeight = s.lineHeight;
    }
    handleInput();
    if (!formatBrushLocked) {
      setFormatBrushActive(false);
      formatBrushStyles.current = null;
    }
  };

  useEffect(() => {
    if (!formatBrushActive) return;
    const handler = () => {
      if (formatBrushActive) applyFormatBrush();
    };
    const editor = editorRef.current;
    editor?.addEventListener('mouseup', handler);
    return () => editor?.removeEventListener('mouseup', handler);
  }, [formatBrushActive]);

  /* ==== 插入 ==== */

  const insertDate = () => {
    focusEditor();
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    insertHtmlAtCursor(`<span>${dateStr}</span>`, editorRef.current);
    handleInput();
  };

  const insertHorizontalRule = () => {
    focusEditor();
    execCommand('insertHorizontalRule');
    handleInput();
  };

  const insertPageBreak = () => {
    focusEditor();
    insertHtmlAtCursor(
      '<div style="page-break-after:always;border-top:2px dashed #cbd5e1;margin:12px 0;position:relative;text-align:center;">' +
      '<span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#fff;color:#94a3b8;font-size:12px;padding:0 8px;">分页符</span>' +
      '</div>',
      editorRef.current
    );
    handleInput();
  };

  const insertImageFromUrl = () => {
    if (!imageUrl) return;
    focusEditor();
    insertHtmlAtCursor(
      `<img src="${imageUrl}" alt="图片" style="max-width:100%;height:auto;margin:8px 0;" />`,
      editorRef.current
    );
    setImageDialogOpen(false);
    setImageUrl('');
    handleInput();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      focusEditor();
      insertHtmlAtCursor(
        `<img src="${dataUrl}" alt="图片" style="max-width:100%;height:auto;margin:8px 0;" />`,
        editorRef.current
      );
      handleInput();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setImageDialogOpen(false);
  };

  const insertSymbol = (symbol: string) => {
    focusEditor();
    insertHtmlAtCursor(symbol, editorRef.current);
    setOpenMenu(null);
    handleInput();
  };

  const insertField = (fieldKey: string, fieldLabel: string) => {
    focusEditor();
    const html = `<span class="field-placeholder" data-field="${fieldKey}" data-label="${fieldLabel}">{${fieldLabel}}</span>`;
    insertHtmlAtCursor(html, editorRef.current);
    setFieldPanelOpen(false);
    handleInput();
  };

  const handleEditorClick = (e: React.MouseEvent) => {
    if (readOnly) return;
    const target = e.target as HTMLElement;
    const fieldEl = target.closest('.field-placeholder') as HTMLElement | null;
    if (fieldEl) {
      const key = fieldEl.getAttribute('data-field');
      if (!key) return;
      const label = fieldEl.getAttribute('data-label')
        || fieldEl.textContent?.replace(/^\{\{|\}\}$/g, '').trim()
        || key;
      const savedValue = fieldEl.getAttribute('data-value') || '';
      const category = detectFieldType(key, label);
      setActiveFieldKey(key);
      setActiveFieldLabel(label);
      setActiveFieldValue(savedValue);
      setActiveFieldCategory(category);
      setActiveFieldType(fieldTypes?.[key]?.type || 'text');
      setFieldSearchText('');
      setDebouncedFieldSearchText('');
      setIcdSearchResults([]);
      setFieldManualInputMode(false);
      // 诊断类：解析已有值为结构化条目
      if (category === 'diagnosis') {
        setDiagnosisItems(parseDiagnosisItems(savedValue));
      } else {
        setDiagnosisItems([]);
      }
      activeFieldElRef.current = fieldEl;
      // 计算字段元素位置（fixed 定位用视口坐标），并做边界检查
      const rect = fieldEl.getBoundingClientRect();
      const popoverWidth = 360;
      let left = rect.left;
      // 不超出纸张右边界（如果能取到 paper 容器）
      const paperEl = editorRef.current?.closest('.paper-page');
      if (paperEl) {
        const paperRect = paperEl.getBoundingClientRect();
        const maxLeft = paperRect.right - popoverWidth - 8;
        if (left > maxLeft) left = Math.max(paperRect.left, maxLeft);
      } else {
        // 回退到视口边界
        left = Math.min(left, window.innerWidth - popoverWidth - 8);
      }
      // 底部空间不足时显示在上方
      const popoverMaxHeight = 360;
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      let top: number;
      let positionAbove = false;
      if (spaceBelow < 200 && rect.top > popoverMaxHeight + 8) {
        top = rect.top - 8;
        positionAbove = true;
      } else {
        top = rect.bottom + 4;
      }
      setFieldPopoverPos({ top, left, positionAbove } as { top: number; left: number; positionAbove?: boolean });
      // 打开字段浮窗前保存当前编辑器选区，防止浮层交互后丢失光标位置
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && editorRef.current) {
        const range = sel.getRangeAt(0);
        if (editorRef.current.contains(range.commonAncestorContainer)) {
          savedEditorRangeRef.current = range.cloneRange();
        }
      }
      setFieldDialogOpen(true);
      return;
    }
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return;
    const text = node.textContent || '';
    const offset = range.startOffset;
    const charBefore = offset > 0 ? text.charAt(offset - 1) : '';
    const charAt = offset < text.length ? text.charAt(offset) : '';
    let checkChar = '';
    let checkOffset = -1;
    if (charBefore === '☐' || charBefore === '☑') {
      checkChar = charBefore;
      checkOffset = offset - 1;
    } else if (charAt === '☐' || charAt === '☑') {
      checkChar = charAt;
      checkOffset = offset;
    }
    if (checkChar && checkOffset >= 0) {
      e.preventDefault();
      const newChar = checkChar === '☐' ? '☑' : '☐';
      const newText = text.substring(0, checkOffset) + newChar + text.substring(checkOffset + 1);
      node.textContent = newText;
      const newRange = document.createRange();
      newRange.setStart(node, checkOffset + 1);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
      handleInput();
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && formatBrushActive) {
      e.preventDefault();
      exitFormatBrush();
    }

    // ==== 锚定标题保护：阻止删除锚定标题 ====
    if (!editorRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);

    // 情况1：有选区，选区包含锚定标题 → 自定义删除，保留锚定标题
    if (!sel.isCollapsed && (e.key === 'Backspace' || e.key === 'Delete')) {
      if (selectionContainsAnchorTitle(range)) {
        e.preventDefault();
        deleteSelectionPreservingAnchors(editorRef.current, range);
        handleInput();
        return;
      }
    }

    // 情况2：光标在块首按 Backspace，且前一个块是锚定标题 → 阻止
    if (e.key === 'Backspace' && sel.isCollapsed) {
      const block = getCurrentBlock(editorRef.current);
      if (block && isCursorAtBlockStart(editorRef.current)) {
        const prevBlock = getPrevElementSibling(block);
        if (prevBlock && isAnchorTitleElement(prevBlock)) {
          e.preventDefault();
          // 将光标移到锚定标题前的可编辑块末尾（如果有）
          const prevPrev = getPrevElementSibling(prevBlock);
          if (prevPrev && !isAnchorTitleElement(prevPrev)) {
            const newRange = document.createRange();
            newRange.selectNodeContents(prevPrev);
            newRange.collapse(false);
            sel.removeAllRanges();
            sel.addRange(newRange);
          }
          return;
        }
      }
      // 另一种情况：光标在锚定标题内部（虽然 contenteditable=false，但光标可能通过某些方式进入）
      const anchorEl = (range.startContainer as HTMLElement).closest?.('[data-anchor-title="true"]');
      if (anchorEl) {
        e.preventDefault();
        return;
      }
    }

    // 情况3：光标在块尾按 Delete，且后一个块是锚定标题 → 阻止
    if (e.key === 'Delete' && sel.isCollapsed) {
      const block = getCurrentBlock(editorRef.current);
      if (block && isCursorAtBlockEnd(editorRef.current)) {
        const nextBlock = getNextElementSibling(block);
        if (nextBlock && isAnchorTitleElement(nextBlock)) {
          e.preventDefault();
          // 将光标移到锚定标题后的可编辑块开头
          const nextNext = getNextElementSibling(nextBlock);
          if (nextNext && !isAnchorTitleElement(nextNext)) {
            const newRange = document.createRange();
            newRange.selectNodeContents(nextNext);
            newRange.collapse(true);
            sel.removeAllRanges();
            sel.addRange(newRange);
          }
          return;
        }
      }
      // 光标在锚定标题内部
      const anchorEl = (range.startContainer as HTMLElement).closest?.('[data-anchor-title="true"]');
      if (anchorEl) {
        e.preventDefault();
        return;
      }
    }
  };

  const handleDragStart = (e: React.DragEvent): void => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (selectionContainsAnchorTitle(range)) {
      e.preventDefault();
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest?.('[data-anchor-title="true"]')) {
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      if (selectionContainsAnchorTitle(range)) {
        e.preventDefault();
        return;
      }
    }
    // 粘贴后重新扫描锚定标题
    // 使用 setTimeout 确保粘贴已完成
    setTimeout(() => {
      if (editorRef.current) {
        processAnchorTitles(editorRef.current);
        handleInput();
      }
    }, 0);
  };

  const handleCut = (e: React.ClipboardEvent) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (!sel.isCollapsed && selectionContainsAnchorTitle(range)) {
      e.preventDefault();
      // 复制选区内容到剪贴板
      const content = range.cloneContents();
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(content);
      const html = tempDiv.innerHTML;
      const text = tempDiv.textContent || '';
      e.clipboardData.setData('text/html', html);
      e.clipboardData.setData('text/plain', text);
      // 删除选区内容但保留锚定标题
      deleteSelectionPreservingAnchors(editorRef.current, range);
      handleInput();
    }
  };

  const getFieldOptions = (key: string): string[] => {
    const ft = fieldTypes?.[key];
    if (ft?.options && ft.options.length > 0) return ft.options;
    const k = key.toLowerCase();
    const label = ft?.label || '';
    const lc = label.toLowerCase();
    if (ft?.type === 'doctor') return ['乐可', '张医生', '李医生', '王医生', '赵医生', '陈医生', '刘医生', '黄医生'];
    if (ft?.type === 'nurse' || /护士/.test(label)) return ['乐漂', '王护士', '李护士', '张护士', '陈护士'];
    if (ft?.type === 'department' || /科室|部门/.test(label) || k === 'department' || k === 'dept')
      return ['精神心理科', '神经内科', '心血管内科', '呼吸内科', '消化内科', '内分泌科', '普外科', '骨科', '妇产科', '儿科', '急诊科', '重症医学科'];
    if (/病区|ward/.test(k) || /病区/.test(label))
      return ['精神一科', '精神二科', '心理科', '神经内科', '内科病区', '外科病区', 'ICU', '急诊观察'];
    if (/床号|bed/.test(k) || /床号/.test(label))
      return ['01床', '02床', '03床', '04床', '05床', '06床', '07床', '08床', '09床', '10床'];
    if (/性别|gender|sex/.test(k) || /性别/.test(label))
      return ['男', '女'];
    if (/血型|blood.*type|bloodtype/.test(k) || /血型/.test(label))
      return ['A型', 'B型', 'AB型', 'O型', 'Rh阳性', 'Rh阴性'];
    if (/婚姻|marital/.test(k) || /婚姻/.test(label))
      return ['未婚', '已婚', '离异', '丧偶'];
    if (/职业|occupation/.test(k) || /职业/.test(label))
      return ['工人', '农民', '干部', '职员', '学生', '教师', '医生', '自由职业', '退休', '无业'];
    if (/学历|教育|education/.test(k) || /学历|文化程度/.test(label))
      return ['小学', '初中', '高中', '大专', '本科', '硕士', '博士'];
    if (/民族|ethnicity/.test(k) || /民族/.test(label))
      return ['汉族', '蒙古族', '回族', '藏族', '维吾尔族', '壮族', '满族', '其他'];
    if (/麻醉|anesthesia/.test(k) || /麻醉/.test(label))
      return ['全身麻醉', '局部麻醉', '椎管内麻醉', '神经阻滞麻醉', '吸入麻醉', '静脉麻醉', '复合麻醉'];
    if (/手术级别|level.*surgery|surgery.*level/.test(k) || /手术级别/.test(label))
      return ['一级', '二级', '三级', '四级'];
    if (/切口类型|incision/.test(k) || /切口类型/.test(label))
      return ['Ⅰ类', 'Ⅱ类', 'Ⅲ类', 'Ⅳ类'];
    if (/急诊|urgency/.test(k) || /急诊类型/.test(label))
      return ['择期', '急诊', '加急'];
    if (/icu|是否icu/.test(k) || /是否ICU/.test(label))
      return ['是', '否'];
    if (/备血|blood.*prep/.test(k) || /是否备血/.test(label))
      return ['是', '否'];
    if (/皮试|skin.*test/.test(k) || /是否皮试/.test(label))
      return ['是', '否'];
    if (/手术体位|position/.test(k) || /手术体位/.test(label))
      return ['仰卧位', '侧卧位', '俯卧位', '截石位', '坐位', '半卧位'];
    if (/频次|frequency/.test(k) || /频次/.test(label))
      return ['每日一次', '每日两次', '每日三次', '每6小时一次', '每8小时一次', '每12小时一次', '每周一次', '必要时'];
    if (/途径|route/.test(k) || /途径/.test(label))
      return ['口服', '静脉注射', '静脉滴注', '肌肉注射', '皮下注射', '外用', '吸入', '舌下含服'];
    if (/类别|category/.test(k) || /类别/.test(label))
      return ['普通', '加急', '特急', '常规'];
    if (/药品|drug|medicine/.test(k) || /药品/.test(label))
      return ['阿司匹林肠溶片', '硝苯地平缓释片', '奥美拉唑肠溶胶囊', '头孢克肟片', '左氧氟沙星片', '布洛芬缓释胶囊', '二甲双胍片', '阿托伐他汀钙片'];
    if (/诊断|diagnosis/.test(k) || /诊断/.test(label))
      return ['精神分裂症', '抑郁症', '焦虑症', '双相情感障碍', '强迫症', '创伤后应激障碍', '睡眠障碍', '高血压病', '2型糖尿病', '冠心病'];
    if (/手术名称|surgery.*name/.test(k) || /手术名称|拟施手术/.test(label))
      return ['开颅血肿清除术', '脑室腹腔分流术', '脊柱内固定术', '椎间盘切除术', '颅骨修补术', '脑肿瘤切除术', '脑脊液漏修补术', '周围神经减压术'];
    if (/检查项目|exam/.test(k) || /检查项目/.test(label))
      return ['血常规', '尿常规', '肝功能', '肾功能', '电解质', '血糖', '心电图', '胸部CT', '头颅MRI', '腹部B超'];
    return [];
  };

  const QUICK_PHRASES = ['无特殊', '未见异常', '定期复查', '注意休息', '继续观察'];

  // ========== 诊断字段气泡辅助函数 ==========

  // 清理 ICD 编码前缀（icd11:/icd10:/init:）
  const cleanIcdCode = (code: string): string => {
    return code.replace(/^(icd1[01]:|init:)/i, '').trim();
  };

  // 格式化单条诊断显示：名称（编码）
  const formatDiagnosisDisplay = (name: string, code: string): string => {
    const cleanCode = cleanIcdCode(code);
    if (cleanCode) {
      return `${name}（${cleanCode}）`;
    }
    return name;
  };

  // 解析已有文本为诊断条目数组（支持带编号和不带编号格式）
  const parseDiagnosisItems = (text: string): Array<{ name: string; code: string; isPrimary: boolean }> => {
    if (!text.trim()) return [];
    const lines = text.split('\n').filter((line) => line.trim().length > 0);
    const items: Array<{ name: string; code: string; isPrimary: boolean }> = [];
    const seen = new Set<string>();
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/^\s*\d+\.\s*/, '').replace(/\s*★主诊断\s*$/, '').trim();
      // 去掉 init: 前缀
      const cleanedLine = line.replace(/^init:/i, '');
      const match = cleanedLine.match(/^(.+?)[（(]([^()（）]+)[)）]\s*$/);
      let name: string = cleanedLine;
      let code: string = '';
      if (match) {
        name = match[1].trim();
        code = cleanIcdCode(match[2].trim());
      }
      const key = `${name.toLowerCase()}|${code.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ name, code, isPrimary: i === 0 });
    }
    return items;
  };

  // 将诊断条目格式化为最终字符串（带编号 + ★主诊断）
  const formatDiagnosisItemsText = (items: Array<{ name: string; code: string; isPrimary: boolean }>): string => {
    if (items.length === 0) return '';
    return items
      .map((item, index) => {
        const display = formatDiagnosisDisplay(item.name, item.code);
        const primaryTag = item.isPrimary ? '  ★主诊断' : '';
        return `${index + 1}. ${display}${primaryTag}`;
      })
      .join('\n');
  };

  const handleFieldConfirm = () => {
    if (activeFieldElRef.current && activeFieldKey) {
      const label = activeFieldLabel.replace(/[{}]/g, '');
      // 诊断类：用结构化 items 格式化最终值
      let finalValue = activeFieldValue;
      if (activeFieldCategory === 'diagnosis') {
        finalValue = formatDiagnosisItemsText(diagnosisItems);
      }
      if (finalValue) {
        // 有值时：花括号包裹值 {选中值}，保留 data-value
        activeFieldElRef.current.textContent = `{${finalValue}}`;
        activeFieldElRef.current.setAttribute('data-value', finalValue);
        activeFieldElRef.current.setAttribute('data-label', label);
      } else {
        // 无值时：恢复为 {字段名} 占位符样式，去掉 data-value
        activeFieldElRef.current.textContent = `{${label}}`;
        activeFieldElRef.current.removeAttribute('data-value');
        activeFieldElRef.current.setAttribute('data-label', label);
      }
      onFieldChange?.(activeFieldKey, finalValue);
      handleInput();
    }
    setFieldDialogOpen(false);
    setFieldPopoverPos(null);
    setFieldManualInputMode(false);
    setTimeout(() => editorRef.current?.focus(), 0);
  };

  const closeFieldPopover = () => {
    setFieldDialogOpen(false);
    setFieldPopoverPos(null);
  };

  const handleFieldDialogOpenChange = (open: boolean) => {
    setFieldDialogOpen(open);
    if (!open) {
      setFieldPopoverPos(null);
      setTimeout(() => editorRef.current?.focus(), 0);
    }
  };

  // 诊断字段：搜索关键词防抖（200ms）
  useEffect(() => {
    if (activeFieldCategory !== 'diagnosis') return;
    const timer = setTimeout(() => {
      setDebouncedFieldSearchText(fieldSearchText);
    }, 200);
    return () => clearTimeout(timer);
  }, [fieldSearchText, activeFieldCategory]);

  // 诊断字段：防抖后调用 ICD 搜索
  useEffect(() => {
    if (activeFieldCategory !== 'diagnosis') return;
    const kw = debouncedFieldSearchText.trim();
    if (!kw) {
      setIcdSearchResults([]);
      return;
    }
    const results = searchIcd(kw, { limit: 30, version: 'all' });
    setIcdSearchResults(results);
  }, [debouncedFieldSearchText, activeFieldCategory]);

  // 诊断字段：手动输入模式切换或 activeFieldValue 变化时，重新解析结构化条目
  useEffect(() => {
    if (activeFieldCategory !== 'diagnosis') return;
    if (fieldManualInputMode) {
      setDiagnosisItems(parseDiagnosisItems(activeFieldValue));
    }
  }, [fieldManualInputMode, activeFieldValue, activeFieldCategory]);

  // 诊断字段：组件挂载时预加载 ICD-10 数据
  useEffect(() => {
    void loadIcd10();
  }, []);

  // 字段浮层：点击外部自动收起
  useEffect(() => {
    if (!fieldDialogOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      // 点击在字段占位符上：由 handleEditorClick 处理（切换字段）
      if ((target as HTMLElement).closest?.('.field-placeholder')) return;
      // 点击在浮层内：不关闭
      if (fieldPopoverRef.current?.contains(target)) return;
      // 其他地方：关闭浮层（保留已填内容）
      setFieldDialogOpen(false);
      setFieldPopoverPos(null);
    };
    // 延迟一帧绑定，避免本次点击立即触发关闭
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handler);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handler);
    };
  }, [fieldDialogOpen]);

  const savedEditorRangeRef = useRef<Range | null>(null);

  const insertPhraseAtCursor = (phrase: string) => {
    // 优先：富文本编辑器光标处插入
    if (editorRef.current && editorRef.current.isContentEditable) {
      editorRef.current.focus();
      const sel = window.getSelection();
      // 如果保存过选区且当前没有有效选区，恢复保存的选区
      if ((!sel || sel.rangeCount === 0) && savedEditorRangeRef.current) {
        sel?.removeAllRanges();
        sel?.addRange(savedEditorRangeRef.current);
      }
      insertHtmlAtCursor(phrase, editorRef.current);
      handleInput();
      return;
    }

    // 兜底：字段手动输入的 textarea
    const ta = document.getElementById('field-textarea') as HTMLTextAreaElement | null;
    if (ta && document.activeElement === ta) {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newValue = activeFieldValue.slice(0, start) + phrase + activeFieldValue.slice(end);
      setActiveFieldValue(newValue);
      setTimeout(() => {
        ta.focus();
        const pos = start + phrase.length;
        ta.setSelectionRange(pos, pos);
      }, 0);
      return;
    }

    // 最兜底：追加到字段值末尾
    setActiveFieldValue((prev) => prev + phrase);
  };

  /* ==== 表格操作 ==== */

  const insertTable = () => {
    focusEditor();
    const widthStyle = tableWidthType === 'percent' ? `${tableWidthValue}%` : `${tableWidthValue}px`;
    let html = `<table style="border-collapse:collapse;table-layout:fixed;width:${widthStyle};margin:8px 0;border:1px solid #000;" cellpadding="6" cellspacing="0"><colgroup>`;
    for (let c = 0; c < tableCols; c++) {
      html += `<col style="width:${Math.floor(100 / tableCols)}%">`;
    }
    html += '</colgroup>';
    for (let r = 0; r < tableRows; r++) {
      html += '<tr>';
      for (let c = 0; c < tableCols; c++) {
        html += '<td style="border:1px solid #000;padding:6px 8px;min-width:60px;text-align:center;vertical-align:middle;word-break:break-word;">&nbsp;</td>';
      }
      html += '</tr>';
    }
    html += '</table><p><br></p>';
    insertHtmlAtCursor(html, editorRef.current);
    setTableDialogOpen(false);
    handleInput();
  };

  const insertRow = (position: 'above' | 'below') => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const tr = el?.closest('tr') as HTMLTableRowElement | null;
    if (!tr) return;
    const cols = tr.cells.length;
    const newRow = document.createElement('tr');
    for (let i = 0; i < cols; i++) {
      const newTd = document.createElement('td');
      newTd.style.border = '1px solid #000';
      newTd.style.minWidth = '60px';
      newTd.innerHTML = '&nbsp;';
      newRow.appendChild(newTd);
    }
    if (position === 'above') {
      tr.parentNode?.insertBefore(newRow, tr);
    } else {
      tr.parentNode?.insertBefore(newRow, tr.nextSibling);
    }
    handleInput();
  };

  const insertColumn = (position: 'left' | 'right') => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const td = el?.closest('td, th') as HTMLTableCellElement | null;
    const table = el?.closest('table') as HTMLTableElement | null;
    if (!td || !table) return;
    const cellIndex = td.cellIndex;
    const rows = table.rows;
    // 维护 colgroup
    const colgroup = table.querySelector('colgroup');
    const refColEl = colgroup?.children[cellIndex] as HTMLElement | undefined;
    if (colgroup && refColEl) {
      const newCol = document.createElement('col');
      newCol.style.width = refColEl.style.width || 'auto';
      const insertIdx = position === 'left' ? cellIndex : cellIndex + 1;
      const targetCol = colgroup.children[insertIdx] as Element | undefined;
      if (targetCol) {
        colgroup.insertBefore(newCol, targetCol);
      } else {
        colgroup.appendChild(newCol);
      }
    }
    for (let i = 0; i < rows.length; i++) {
      const newTd = document.createElement('td');
      newTd.style.border = '1px solid #000';
      newTd.style.minWidth = '60px';
      newTd.innerHTML = '&nbsp;';
      const refCell = rows[i].cells[position === 'left' ? cellIndex : cellIndex + 1];
      if (refCell) {
        rows[i].insertBefore(newTd, refCell);
      } else {
        rows[i].appendChild(newTd);
      }
    }
    handleInput();
  };

  const deleteRow = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const tr = el?.closest('tr') as HTMLTableRowElement | null;
    const table = el?.closest('table') as HTMLTableElement | null;
    if (!tr || !table || table.rows.length <= 1) return;
    tr.remove();
    handleInput();
  };

  const deleteColumn = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const td = el?.closest('td, th') as HTMLTableCellElement | null;
    const table = el?.closest('table') as HTMLTableElement | null;
    if (!td || !table) return;
    const cellIndex = td.cellIndex;
    const rows = table.rows;
    if (rows[0]?.cells.length <= 1) return;
    for (let i = 0; i < rows.length; i++) {
      rows[i].deleteCell(cellIndex);
    }
    handleInput();
  };

  const mergeCells = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const td = el?.closest('td, th') as HTMLTableCellElement | null;
    if (!td) return;
    const nextTd = td.nextElementSibling as HTMLTableCellElement | null;
    if (nextTd) {
      const colspan = (td.colSpan || 1) + (nextTd.colSpan || 1);
      td.colSpan = colspan;
      td.innerHTML += nextTd.innerHTML;
      nextTd.remove();
      handleInput();
    }
  };

  const splitCell = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const td = el?.closest('td, th') as HTMLTableCellElement | null;
    if (!td || td.colSpan <= 1) return;
    const span = td.colSpan;
    td.colSpan = 1;
    const tr = td.parentElement as HTMLTableRowElement;
    for (let i = 1; i < span; i++) {
      const newTd = document.createElement('td');
      newTd.style.border = '1px solid #000';
      newTd.style.minWidth = '60px';
      newTd.innerHTML = '&nbsp;';
      tr.insertBefore(newTd, td.nextSibling);
    }
    handleInput();
  };

  const deleteTable = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    const table = el?.closest('table') as HTMLTableElement | null;
    if (table) {
      table.remove();
      handleInput();
    }
  };

  /* ==== 多页拆分 ==== */

  const splitIntoPages = useCallback((html: string): string[] => {
    if (!html) return [''];
    const pageBreakRe = /<div[^>]*page-break-after\s*:\s*always[^>]*>[\s\S]*?<\/div>/gi;
    const parts: string[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pageBreakRe.exec(html)) !== null) {
      parts.push(html.slice(lastIndex, match.index));
      lastIndex = match.index + match[0].length;
    }
    parts.push(html.slice(lastIndex));
    return parts.filter((p) => p.trim().length > 0 || parts.length === 1);
  }, []);

  const pages = readOnly && multiPage ? splitIntoPages(value) : null;

  useEffect(() => {
    if (pages) {
      setTotalPages(pages.length);
    } else {
      setTotalPages(1);
    }
  }, [pages, value]);

  useEffect(() => {
    const scrollContainer = paperRef.current?.closest('.overflow-auto') as HTMLElement | null;
    if (!scrollContainer) return;
    const handleScroll = () => {
      const paperEls = scrollContainer.querySelectorAll('.paper-page');
      if (paperEls.length === 0) { setCurrentPage(1); return; }
      const scrollTop = scrollContainer.scrollTop;
      let current = 1;
      for (let i = 0; i < paperEls.length; i++) {
        const el = paperEls[i] as HTMLElement;
        const offsetTop = el.offsetTop - scrollContainer.offsetTop;
        if (offsetTop - 40 <= scrollTop) {
          current = i + 1;
        } else {
          break;
        }
      }
      setCurrentPage(current);
    };
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [pages]);

  /* ==== 工具栏搜索（高亮 + 跳转） ==== */

  const clearSearchHighlight = useCallback(() => {
    if (typeof CSS !== 'undefined' && CSS.highlights) {
      CSS.highlights.delete('search-results');
      CSS.highlights.delete('search-current');
    }
    setSearchMatchCount(0);
    setSearchMatchIndex(0);
  }, []);

  const performSearch = useCallback((keyword: string) => {
    if (!keyword || !editorRef.current) {
      clearSearchHighlight();
      return;
    }
    const editor = editorRef.current;
    const ranges: Range[] = [];
    const treeWalker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.indexOf(keyword) < 0) return NodeFilter.FILTER_REJECT;
        let el: Node | null = node;
        while (el && el !== editor) {
          if (el.nodeType === 1 && ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes((el as HTMLElement).tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          el = el.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let currentNode = treeWalker.nextNode();
    while (currentNode) {
      const text = currentNode.nodeValue || '';
      let start = 0;
      while (start < text.length) {
        const idx = text.indexOf(keyword, start);
        if (idx < 0) break;
        const range = document.createRange();
        range.setStart(currentNode, idx);
        range.setEnd(currentNode, idx + keyword.length);
        ranges.push(range);
        start = idx + keyword.length;
      }
      currentNode = treeWalker.nextNode();
    }
    if (typeof CSS !== 'undefined' && CSS.highlights && 'Highlight' in window) {
      const highlight = new (window as any).Highlight(...ranges);
      CSS.highlights.set('search-results', highlight);
      setSearchMatchCount(ranges.length);
      if (ranges.length > 0) {
        const idx = Math.min(searchMatchIndex, ranges.length - 1);
        const currentHighlight = new (window as any).Highlight(ranges[idx]);
        CSS.highlights.set('search-current', currentHighlight);
        ranges[idx].startContainer.parentElement?.scrollIntoView({ block: 'center' });
      } else {
        CSS.highlights.delete('search-current');
        setSearchMatchIndex(0);
      }
    } else {
      setSearchMatchCount(ranges.length);
    }
  }, [searchMatchIndex, clearSearchHighlight]);

  const goToSearchMatch = (direction: 'next' | 'prev') => {
    if (searchMatchCount === 0) return;
    const newIndex = direction === 'next'
      ? (searchMatchIndex + 1) % searchMatchCount
      : (searchMatchIndex - 1 + searchMatchCount) % searchMatchCount;
    setSearchMatchIndex(newIndex);
  };

  useEffect(() => {
    if (!toolbarSearchText) {
      clearSearchHighlight();
      return;
    }
    const timer = setTimeout(() => performSearch(toolbarSearchText), 150);
    return () => clearTimeout(timer);
  }, [toolbarSearchText, performSearch, clearSearchHighlight]);

  useEffect(() => {
    if (toolbarSearchText && searchMatchCount > 0) {
      performSearch(toolbarSearchText);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchMatchIndex]);

  useEffect(() => {
    if (!toolbarSearchText) return;
    const timer = setTimeout(() => performSearch(toolbarSearchText), 300);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  /* ==== 查找替换 ==== */

  const handleFind = () => {
    if (!findText) return;
    const found = (window as any).find(findText);
    if (!found) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        editorRef.current?.focus();
        (window as any).find(findText);
      }
    }
  };

  const handleReplace = () => {
    if (!findText) return;
    const sel = window.getSelection();
    if (sel && sel.toString().includes(findText)) {
      execCommand('insertText', replaceText);
    }
    handleFind();
    handleInput();
  };

  const handleReplaceAll = () => {
    if (!findText || !editorRef.current) return;
    const content = editorRef.current.innerHTML;
    const regex = new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const newHtml = content.replace(regex, replaceText);
    isProgrammaticChangeRef.current = true;
    editorRef.current.innerHTML = newHtml;
    lastExternalValueRef.current = newHtml;
    handleInput();
    setTimeout(() => { isProgrammaticChangeRef.current = false; }, 0);
    logger.info('全部替换完成');
  };

  /* ==== 打印与导出 ==== */

  const handlePrint = () => {
    // 收集页面中所有 img，等待加载完成后再 print，确保一次成功
    const allImgs: HTMLImageElement[] = Array.from(
      document.querySelectorAll('.print-main img, .paper-page img, [data-print-content] img')
    );
    const pending = allImgs.filter((img) => !img.complete || img.naturalWidth === 0);

    const doPrint = () => {
      window.print();
      logger.info('触发打印');
    };

    if (pending.length === 0) {
      doPrint();
      return;
    }

    let loaded = 0;
    const checkDone = () => {
      loaded += 1;
      if (loaded >= pending.length) {
        doPrint();
      }
    };
    // 超时兜底，最长等 3 秒
    const timeoutId = window.setTimeout(() => {
      doPrint();
    }, 3000);
    pending.forEach((img) => {
      img.addEventListener('load', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
      img.addEventListener('error', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
    });
  };

  const handleExportImage = async () => {
    // 收集所有纸张页面元素
    const pageElements: HTMLElement[] = [];
    const printMain = paperRef.current?.closest('.print-main') || paperRef.current?.parentElement?.parentElement;
    if (printMain) {
      const pages = printMain.querySelectorAll('.paper-page');
      pages.forEach((el) => pageElements.push(el as HTMLElement));
    }
    if (pageElements.length === 0 && paperRef.current) {
      const paperEl = editorRef.current?.closest('.paper-page') || paperRef.current.querySelector('.paper-page');
      if (paperEl) {
        pageElements.push(paperEl as HTMLElement);
      } else if (editorRef.current) {
        pageElements.push(editorRef.current);
      }
    }
    if (pageElements.length === 0) {
      toast.error('未找到可导出的页面内容');
      return;
    }

    // 找到包含 transform: scale 的容器，截图前临时去掉 scale
    const scaleParents: HTMLElement[] = [];
    let cur: HTMLElement | null = pageElements[0].parentElement;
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

    // 导出图片时，临时移除 field-edit-mode 类，让字段显示为纯文本/下划线（打印态）
    const fieldEditEls: HTMLElement[] = [];
    pageElements.forEach((pageEl) => {
      if (pageEl.classList.contains('field-edit-mode')) {
        fieldEditEls.push(pageEl);
        pageEl.classList.remove('field-edit-mode');
      }
    });
    const restoreFieldEditMode = (): void => {
      fieldEditEls.forEach((el) => el.classList.add('field-edit-mode'));
    };

    try {
      // 等待字体加载完成，确保文字不空白
      if (typeof document !== 'undefined' && document.fonts) {
        try {
          await document.fonts.ready;
        } catch (fontErr: unknown) {
          logger.warn('等待字体加载失败', fontErr);
        }
      }
      // 等待两帧重绘 + 短暂延时，确保 scale 移除后重新布局稳定
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => setTimeout(resolve, 150));

      // 二次确认页面元素尺寸正常
      const firstPage = pageElements[0];
      if (firstPage.offsetWidth < 100 || firstPage.offsetHeight < 100) {
        logger.warn('导出图片前页面尺寸异常，再等 300ms', firstPage.offsetWidth, firstPage.offsetHeight);
        await new Promise<void>((resolve) => setTimeout(resolve, 300));
      }
    } catch {
      // 忽略等待过程中的异常，继续导出
    }

    let html2canvas: ((target: HTMLElement, options?: any) => Promise<HTMLCanvasElement>) | null = null;
    try {
      const mod = await import('html2canvas');
      html2canvas = mod.default;
    } catch (importError) {
      logger.error('加载 html2canvas 失败', importError);
      toast.error('导出图片失败：缺少 html2canvas 库');
      restoreScale();
      restoreFieldEditMode();
      return;
    }

    // 预加载所有图片为 dataURL，避免跨域污染 canvas
    const allImages = new Set<string>();
    pageElements.forEach((pageEl) => {
      const imgs = pageEl.querySelectorAll('img');
      imgs.forEach((img) => {
        if (img.src && !img.src.startsWith('data:') && !img.src.startsWith('blob:')) {
          allImages.add(img.src);
        }
      });
    });

    const dataUrlMap = new Map<string, string>();
    for (const src of allImages) {
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const img = document.createElement('img');
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = img.naturalWidth || img.width || 100;
              canvas.height = img.naturalHeight || img.height || 100;
              const ctx = canvas.getContext('2d');
              if (!ctx) { reject(new Error('canvas 2d 不可用')); return; }
              ctx.drawImage(img, 0, 0);
              resolve(canvas.toDataURL('image/png'));
            } catch (e) {
              reject(e);
            }
          };
          img.onerror = () => reject(new Error(`图片加载失败: ${src}`));
          img.src = src;
        });
        dataUrlMap.set(src, dataUrl);
      } catch (imgErr) {
        logger.warn('图片转 dataURL 失败，尝试用原图导出', imgErr);
      }
    }

    // 把页面内所有外链图片替换为 dataURL 版本，避免 canvas 被污染
    const restoreFns: Array<() => void> = [];
    pageElements.forEach((pageEl) => {
      const imgs = pageEl.querySelectorAll('img');
      imgs.forEach((img) => {
        const origSrc = img.src;
        const dataUrl = dataUrlMap.get(origSrc);
        if (dataUrl && !origSrc.startsWith('data:')) {
          img.src = dataUrl;
          restoreFns.push(() => { img.src = origSrc; });
        }
      });
    });

    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const docTitle = (exportFileNamePrefix || title || '文档').replace(/[\\/:*?"<>|]/g, '_');
    const isMulti = pageElements.length > 1;
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < pageElements.length; i += 1) {
      const pageEl = pageElements[i];
      try {
        const canvas = await html2canvas(pageEl, {
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true,
          allowTaint: false,
          logging: false,
        });
        const link = document.createElement('a');
        const pageNum = i + 1;
        link.download = isMulti
          ? `${docTitle}_${dateStr}_第${pageNum}页.png`
          : `${docTitle}_${dateStr}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        successCount += 1;
      } catch (pageError) {
        logger.error(`导出第 ${i + 1} 页图片失败`, pageError);
        const msg = pageError instanceof Error ? pageError.message : String(pageError);
        toast.error(`导出第 ${i + 1} 页失败：${msg}`);
        failCount += 1;
      }
    }

    // 恢复原图 src
    restoreFns.forEach((fn) => fn());
    // 恢复 transform scale
    restoreScale();
    // 恢复 field-edit-mode 类
    restoreFieldEditMode();

    if (successCount > 0) {
      toast.success(`导出成功，共 ${successCount} 张图片${failCount > 0 ? `，${failCount} 张失败` : ''}`);
    }
    logger.info(`导出图片完成，成功 ${successCount} 页，失败 ${failCount} 页`);
  };

  const handlePrintPreview = () => {
    handlePrint();
  };

  /* ==== 菜单项定义 ==== */

  const menuItems = [
    {
      name: '文件',
      items: [
        { label: '新建', icon: FileText, onClick: async () => {
          if (await showConfirm('确定新建文档？当前内容将被清空。')) {
            if (editorRef.current) {
              isProgrammaticChangeRef.current = true;
              editorRef.current.innerHTML = '<p><br></p>';
              lastExternalValueRef.current = '<p><br></p>';
            }
            onChange('');
            historyRef.current = ['<p><br></p>'];
            historyIndexRef.current = 0;
            setTimeout(() => { isProgrammaticChangeRef.current = false; }, 0);
          }
        }},
        { label: '保存', icon: Save, onClick: () => { handleInput(); if (onSave) onSave(); else window.dispatchEvent(new CustomEvent('editor-save')); }, shortcut: 'Ctrl+S' },
        { type: 'divider' },
        { label: '打印预览', icon: Printer, onClick: handlePrint },
        { label: '打印', icon: Printer, onClick: handlePrint, shortcut: 'Ctrl+P' },
        { label: '导出图片', icon: Download, onClick: handleExportImage },
        { type: 'divider' },
        { label: '关闭', icon: X, onClick: () => { if (onClose) onClose(); else window.dispatchEvent(new CustomEvent('editor-close')); } },
      ] as any[],
    },
    {
      name: '编辑',
      items: [
        { label: '撤销', icon: Undo2, onClick: handleUndo, shortcut: 'Ctrl+Z' },
        { label: '重做', icon: Redo2, onClick: handleRedo, shortcut: 'Ctrl+Y' },
        { type: 'divider' },
        { label: '剪切', onClick: () => { focusEditor(); execCommand('cut'); handleInput(); }, shortcut: 'Ctrl+X' },
        { label: '复制', onClick: () => { focusEditor(); execCommand('copy'); }, shortcut: 'Ctrl+C' },
        { label: '粘贴', onClick: () => { focusEditor(); execCommand('paste'); handleInput(); }, shortcut: 'Ctrl+V' },
        { type: 'divider' },
        { label: '查找替换', icon: Search, onClick: () => setFindDialogOpen(true), shortcut: 'Ctrl+H' },
        { label: '全选', onClick: handleSelectAll, shortcut: 'Ctrl+A' },
        { type: 'divider' },
        { label: '清除格式', icon: RemoveFormatting, onClick: handleRemoveFormat },
      ] as any[],
    },
    {
      name: '视图',
      items: [
        { label: showRuler ? '隐藏标尺' : '显示标尺', onClick: () => setShowRuler(!showRuler) },
        { label: showGrid ? '隐藏网格线' : '显示网格线', onClick: () => setShowGrid(!showGrid) },
        { type: 'divider' },
        { label: '页面设置', icon: Settings, onClick: () => setPageSetupOpen(true) },
      ] as any[],
    },
    {
      name: '插入',
      items: [
        { label: '表格', icon: Table, onClick: () => setTableDialogOpen(true) },
        { label: '图片', icon: Image, onClick: () => setImageDialogOpen(true) },
        { type: 'divider' },
        { label: '分页符', icon: Minus, onClick: insertPageBreak },
        { label: '横线', onClick: insertHorizontalRule },
        { type: 'divider' },
        { label: '日期和时间', icon: Calendar, onClick: insertDate },
        { label: '符号', icon: Sparkles, onClick: () => setOpenMenu(openMenu === 'menu-symbol' ? null : 'menu-symbol') },
        { type: 'divider' },
        { label: '字段', icon: Hash, onClick: () => setFieldPanelOpen(true) },
      ] as any[],
    },
    {
      name: '格式',
      items: [
        { label: '加粗', icon: Bold, onClick: handleBold, shortcut: 'Ctrl+B' },
        { label: '斜体', icon: Italic, onClick: handleItalic, shortcut: 'Ctrl+I' },
        { label: '下划线', icon: Underline, onClick: handleUnderline, shortcut: 'Ctrl+U' },
        { label: '删除线', icon: Strikethrough, onClick: handleStrikethrough },
        { type: 'divider' },
        { label: '上标', icon: Superscript, onClick: handleSuperscript },
        { label: '下标', icon: Subscript, onClick: handleSubscript },
        { type: 'divider' },
        { label: '字体颜色', onClick: () => setOpenMenu(openMenu === 'menu-forecolor' ? null : 'menu-forecolor') },
        { label: '突出显示', onClick: () => setOpenMenu(openMenu === 'menu-backcolor' ? null : 'menu-backcolor') },
        { type: 'divider' },
        { label: '清除格式', icon: RemoveFormatting, onClick: handleRemoveFormat },
      ] as any[],
    },
    {
      name: '段落',
      items: [
        { label: '左对齐', icon: AlignLeft, onClick: handleAlignLeft },
        { label: '居中', icon: AlignCenter, onClick: handleAlignCenter },
        { label: '右对齐', icon: AlignRight, onClick: handleAlignRight },
        { label: '两端对齐', icon: AlignJustify, onClick: handleAlignJustify },
        { label: '分散对齐', onClick: handleAlignDistribute },
        { type: 'divider' },
        { label: '行距', onClick: () => setOpenMenu(openMenu === 'menu-lineheight' ? null : 'menu-lineheight') },
        { label: '段前间距', onClick: handleParagraphBefore },
        { label: '段后间距', onClick: handleParagraphAfter },
        { type: 'divider' },
        { label: '首行缩进', onClick: handleFirstLineIndent },
        { label: '增加缩进', icon: IndentIncrease, onClick: handleIndentIncrease },
        { label: '减少缩进', icon: IndentDecrease, onClick: handleIndentDecrease },
        { type: 'divider' },
        { label: '项目符号', icon: List, onClick: handleBulletedList },
        { label: '编号列表', icon: ListOrdered, onClick: handleNumberedList },
        { label: '引用块', icon: Quote, onClick: handleBlockquote },
      ] as any[],
    },
    {
      name: '表格',
      enabled: isInTable,
      items: [
        { label: '插入行（上方）', onClick: () => insertRow('above') },
        { label: '插入行（下方）', onClick: () => insertRow('below') },
        { label: '插入列（左侧）', onClick: () => insertColumn('left') },
        { label: '插入列（右侧）', onClick: () => insertColumn('right') },
        { type: 'divider' },
        { label: '删除行', onClick: deleteRow },
        { label: '删除列', onClick: deleteColumn },
        { type: 'divider' },
        { label: '合并单元格', icon: Merge, onClick: mergeCells },
        { label: '拆分单元格', icon: SplitSquareHorizontal, onClick: splitCell },
        { type: 'divider' },
        { label: '删除表格', icon: Trash2, onClick: deleteTable },
      ] as any[],
    },
    {
      name: '工具',
      items: [
        { label: '字数统计', icon: Hash, onClick: () => toast(`字数：${wordCount} 字\n字符数：${charCount} 个`) },
        { label: '查找替换', icon: Search, onClick: () => setFindDialogOpen(true) },
        { type: 'divider' },
        { label: '格式刷', icon: Paintbrush, onClick: handleFormatBrush },
      ] as any[],
    },
    {
      name: '帮助',
      items: [
        { label: '关于', onClick: () => toast('专业富文本编辑器\n基于 contentEditable 实现') },
        { label: '快捷键', onClick: () => toast('Ctrl+B 加粗\nCtrl+I 斜体\nCtrl+U 下划线\nCtrl+Z 撤销\nCtrl+Y 重做\nCtrl+S 保存\nCtrl+F 查找\nCtrl+H 替换\nCtrl+A 全选') },
      ] as any[],
    },
  ];

  /* ==== DCWriter 风格 10 项菜单栏（基于现有 menuItems 扩展） ==== */

  const dcMenuItems = [
    { name: '文件(F)', icon: FileText, source: menuItems[0], enabled: true },
    { name: '编辑(E)', icon: Type, source: menuItems[1], enabled: true },
    {
      name: '页面设置(S)',
      icon: Settings,
      enabled: true,
      items: [
        { label: '纸张大小', onClick: () => setPageSetupOpen(true) },
        { label: 'A4', onClick: () => { setPaperSize('A4'); toast('已切换为 A4 纸张'); } },
        { label: 'A5', onClick: () => { setPaperSize('A5'); toast('已切换为 A5 纸张'); } },
        { type: 'divider' },
        { label: paperOrientation === 'portrait' ? '纵向' : '横向', onClick: () => {}, disabled: true },
        { label: paperOrientation === 'portrait' ? '切换为横向' : '切换为纵向', onClick: toggleOrientation },
        { type: 'divider' },
        { label: '页边距 - 普通', onClick: () => toast('已应用普通页边距') },
        { label: '页边距 - 窄', onClick: () => toast('已应用窄页边距') },
        { label: '页边距 - 宽', onClick: () => toast('已应用宽页边距') },
        { type: 'divider' },
        { label: showRuler ? '隐藏标尺' : '显示标尺', onClick: () => setShowRuler(!showRuler) },
        { label: showGrid ? '隐藏网格线' : '显示网格线', onClick: () => setShowGrid(!showGrid) },
      ] as any[],
    },
    {
      name: '文档状态(D)',
      icon: Hash,
      enabled: true,
      items: [
        { label: '字数统计', icon: Hash, onClick: () => toast(`字数：${wordCount} 字\n字符数：${charCount} 个\n页数：${totalPages} 页`) },
        { label: '字符数（不计空格）', onClick: () => toast(`字符数：${charCount} 个`) },
        { label: '页数统计', onClick: () => toast(`共 ${totalPages} 页`) },
      ] as any[],
    },
    {
      name: '页眉页脚(F)',
      icon: Rows,
      enabled: true,
      items: [
        { label: '编辑页眉', key: 'editHeader', onClick: handleEditHeader },
        { label: '编辑页脚', key: 'editFooter', onClick: handleEditFooter },
        { label: '插入页码', key: 'insertPageNumber', onClick: handleInsertPageNumber },
        { label: '关闭页眉页脚', key: 'closeHeaderFooter', onClick: handleCloseHeaderFooter },
      ] as any[],
    },
    {
      name: '表格(A)',
      icon: Table,
      enabled: true,
      items: [
        { label: '插入表格', icon: Table, onClick: () => setTableDialogOpen(true) },
        { type: 'divider' },
        { label: '插入行（上方）', onClick: () => { insertRow('above'); setOpenMenu(null); } },
        { label: '插入行（下方）', onClick: () => { insertRow('below'); setOpenMenu(null); } },
        { label: '插入列（左侧）', onClick: () => { insertColumn('left'); setOpenMenu(null); } },
        { label: '插入列（右侧）', onClick: () => { insertColumn('right'); setOpenMenu(null); } },
        { type: 'divider' },
        { label: '删除行', onClick: () => { deleteRow(); setOpenMenu(null); } },
        { label: '删除列', onClick: () => { deleteColumn(); setOpenMenu(null); } },
        { type: 'divider' },
        { label: '合并单元格', icon: Merge, onClick: () => { mergeCells(); setOpenMenu(null); } },
        { label: '拆分单元格', icon: SplitSquareHorizontal, onClick: () => { splitCell(); setOpenMenu(null); } },
        { type: 'divider' },
        { label: '删除表格', icon: Trash2, onClick: () => { deleteTable(); setOpenMenu(null); } },
      ] as any[],
    },
    { name: '段落(L)', icon: AlignLeft, source: menuItems[5], enabled: true },
    {
      name: '工具(T)',
      icon: Sparkles,
      enabled: true,
      items: [
        { label: '字数统计', icon: Hash, onClick: () => toast(`字数：${wordCount} 字\n字符数：${charCount} 个`) },
        { label: '查找替换', icon: Search, onClick: () => setFindDialogOpen(true) },
        { type: 'divider' },
        { label: '全屏显示', onClick: toggleFullscreen },
        { label: showRuler ? '隐藏标尺' : '显示标尺', onClick: () => setShowRuler(!showRuler) },
        { type: 'divider' },
        { label: '格式刷', icon: Paintbrush, onClick: handleFormatBrush },
        { label: '清除格式', icon: RemoveFormatting, onClick: handleRemoveFormat },
      ] as any[],
    },
    {
      name: '元素(O)',
      icon: Image,
      enabled: true,
      items: [
        { label: '插入字段', icon: Hash, onClick: () => setFieldPanelOpen(true) },
        { label: '图片', icon: Image, onClick: () => setImageDialogOpen(true) },
        { type: 'divider' },
        { label: '横线', onClick: insertHorizontalRule },
        { label: '分页符', icon: Minus, onClick: insertPageBreak },
        { label: '日期和时间', icon: Calendar, onClick: insertDate },
      ] as any[],
    },
    {
      name: '选项(R)',
      icon: Settings,
      enabled: true,
      items: [
        { label: showRuler ? '隐藏标尺' : '显示标尺', onClick: () => setShowRuler(!showRuler) },
        { label: showGrid ? '隐藏网格线' : '显示网格线', onClick: () => setShowGrid(!showGrid) },
        { type: 'divider' },
        { label: (autoSaveEnabled ? '关闭' : '开启') + '自动保存', onClick: () => setAutoSaveEnabled(!autoSaveEnabled) },
        { type: 'divider' },
        { label: '关于', onClick: () => toast('专业富文本编辑器\n基于 contentEditable 实现') },
        { label: '快捷键', onClick: () => toast('Ctrl+B 加粗\nCtrl+I 斜体\nCtrl+U 下划线\nCtrl+Z 撤销\nCtrl+Y 重做\nCtrl+S 保存\nCtrl+F 查找\nCtrl+H 替换\nCtrl+A 全选') },
      ] as any[],
    },
  ];

  const fieldGroupsData = fieldGroupsProp || FIELD_GROUPS.map((g) => ({ ...g, count: g.fields.length }));

  const ZOOM_OPTIONS = [
    { label: '50%', value: 50 },
    { label: '75%', value: 75 },
    { label: '100%', value: 100 },
    { label: '125%', value: 125 },
    { label: '150%', value: 150 },
    { label: '200%', value: 200 },
    { label: '页宽', value: 75 },
    { label: '整页', value: 50 },
  ];

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupName)) {
        next.delete(groupName);
      } else {
        next.add(groupName);
      }
      return next;
    });
  };

  const handleTitleSave = () => {
    if (onSave) {
      onSave();
    } else {
      handleInput();
      window.dispatchEvent(new CustomEvent('editor-save'));
    }
  };

  const handleTitlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      handlePrint();
    }
  };

  const handleTitleExportImage = () => {
    if (onExportImage) {
      onExportImage();
    } else {
      handleExportImage();
    }
  };

  const handleTitleClose = () => {
    if (onClose) {
      onClose();
    } else {
      window.dispatchEvent(new CustomEvent('editor-close'));
    }
  };

  /* ==== 渲染 ==== */

  const getMenuItems = (menu: typeof dcMenuItems[0]): any[] => {
    if (menu.source) return menu.source.items;
    return menu.items || [];
  };

  const isMenuEnabled = (menu: typeof dcMenuItems[0]): boolean => {
    if (menu.source) return menu.source.enabled !== false;
    return menu.enabled !== false;
  };

  return (
    <div className="rich-editor-wrapper flex flex-col h-full" ref={menuBarRef}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />
      <style>{`
        .rich-editor-wrapper { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
        .rich-editor-wrapper .paper-page {
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .rich-editor-wrapper .paper-page p,
        .rich-editor-wrapper .paper-page div,
        .rich-editor-wrapper .paper-page span,
        .rich-editor-wrapper .paper-page h1,
        .rich-editor-wrapper .paper-page h2,
        .rich-editor-wrapper .paper-page h3,
        .rich-editor-wrapper .paper-page h4,
        .rich-editor-wrapper .paper-page li,
        .rich-editor-wrapper .paper-page blockquote {
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .rich-editor-wrapper [contenteditable] table { table-layout: fixed; width: 100%; border-collapse: collapse; border: 1px solid #000; font-size: 14px; line-height: 1.6; color: #000; }
        .rich-editor-wrapper [contenteditable] th,
        .rich-editor-wrapper [contenteditable] td {
          border: 1px solid #000;
          padding: 6px 8px;
          text-align: center;
          vertical-align: middle;
          word-break: break-word;
          overflow-wrap: anywhere;
          position: relative;
        }
        .rich-editor-wrapper [contenteditable] td:hover::after,
        .rich-editor-wrapper [contenteditable] th:hover::after {
          content: '';
          position: absolute;
          top: 0;
          right: -3px;
          bottom: 0;
          width: 6px;
          cursor: col-resize;
          z-index: 1;
        }
        .rich-editor-wrapper [contenteditable] th { background-color: #f1f5f9; font-weight: 600; border-bottom-width: 2px; }
        .rich-editor-wrapper [contenteditable] blockquote { margin: 8px 0; padding: 8px 12px 8px 16px; border-left: 3px solid #cbd5e1; background: #f8fafc; color: #475569; font-style: normal; }
        .rich-editor-wrapper [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }
        .rich-editor-wrapper [contenteditable] p { margin: 0; padding: 0; }
        .rich-editor-wrapper [contenteditable] ul, .rich-editor-wrapper [contenteditable] ol { margin: 4px 0; padding-left: 24px; }
        .rich-editor-wrapper [contenteditable] img { max-width: 100%; height: auto; }
        .rich-editor-wrapper [contenteditable] {
          word-break: break-word;
          overflow-wrap: anywhere;
          box-sizing: border-box;
        }
        .rich-editor-wrapper [contenteditable] p,
        .rich-editor-wrapper [contenteditable] div,
        .rich-editor-wrapper [contenteditable] span,
        .rich-editor-wrapper [contenteditable] h1,
        .rich-editor-wrapper [contenteditable] h2,
        .rich-editor-wrapper [contenteditable] h3,
        .rich-editor-wrapper [contenteditable] h4,
        .rich-editor-wrapper [contenteditable] li,
        .rich-editor-wrapper [contenteditable] blockquote {
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .rich-editor-wrapper .show-marks > p::after,
        .rich-editor-wrapper .show-marks > div::after,
        .rich-editor-wrapper .show-marks > h1::after,
        .rich-editor-wrapper .show-marks > h2::after,
        .rich-editor-wrapper .show-marks > h3::after,
        .rich-editor-wrapper .show-marks > h4::after,
        .rich-editor-wrapper .show-marks > ul > li::after,
        .rich-editor-wrapper .show-marks > ol > li::after {
          content: '¶';
          color: #94a3b8;
          font-size: 0.75em;
          margin-left: 2px;
          font-weight: normal;
          user-select: none;
          pointer-events: none;
          opacity: 0.7;
        }
        /* 二级标题（去掉左侧竖线） */
        .rich-editor-wrapper .section-title,
        .rich-editor-wrapper h2 {
          border-left: none;
          padding-left: 0;
          font-size: 16px;
          font-weight: bold;
          margin-top: 16px;
          margin-bottom: 8px;
          line-height: 1.4;
        }
        .rich-editor-wrapper h3 {
          font-size: 14px;
          font-weight: bold;
          margin-top: 12px;
          margin-bottom: 6px;
          line-height: 1.4;
        }
        /* 锚定结构标题：不可编辑，显示为固定标题样式 */
        .rich-editor-wrapper .anchor-title {
          cursor: default;
          user-select: none;
          -webkit-user-select: none;
          position: relative;
          padding: 4px 8px;
          margin-top: 16px;
          margin-bottom: 8px;
          background-color: #f0f7ff;
          border-left: 3px solid #2b6cb0;
          border-radius: 0 4px 4px 0;
          color: #1a365d;
          font-weight: 600;
          pointer-events: none;
        }
        /* 页眉页脚编辑区 */
        /* 搜索高亮 */
        .rich-editor-wrapper [contenteditable]::highlight(search-results) {
          background-color: rgba(255, 235, 59, 0.5);
          color: inherit;
        }
        .rich-editor-wrapper [contenteditable]::highlight(search-current) {
          background-color: rgba(255, 152, 0, 0.7);
          color: inherit;
        }
        .rich-editor-wrapper .header-footer-region {
          font-size: 12px;
          color: #64748b;
          padding: 6px 8px;
          min-height: 24px;
          border: 1px dashed #cbd5e1;
          background-color: #f8fafc;
          border-radius: 2px;
          outline: none;
          line-height: 1.5;
        }
        .rich-editor-wrapper .header-footer-region.active {
          border-color: #2b6cb0;
          background-color: #eff6ff;
          color: #1e3a8a;
        }
        .rich-editor-wrapper .header-footer-region:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }
        .rich-editor-wrapper .page-number-field {
          color: inherit;
          font-size: inherit;
        }
        /* 字段占位符：默认（非编辑态）样式 — 普通文本或下划线 */
        .rich-editor-wrapper .field-placeholder {
          display: inline;
          background: transparent;
          border: none;
          padding: 0;
          color: inherit;
          font-size: inherit;
          font-family: inherit;
          line-height: inherit;
        }
        /* 非编辑态：无值时显示下划线占位 */
        .rich-editor-wrapper .field-placeholder:not([data-value]),
        .rich-editor-wrapper .field-placeholder[data-value=""] {
          display: inline-block;
          border-bottom: 1px solid #94a3b8;
          min-width: 6em;
          text-align: center;
          color: transparent !important;
          padding: 0 2px;
          vertical-align: baseline;
        }
        /* 编辑态：父容器有 .field-edit-mode 时，字段显示花括号样式 {字段名} */
        .rich-editor-wrapper .field-edit-mode .field-placeholder {
          display: inline;
          background-color: #f8fafc;
          color: #475569;
          padding: 0 2px;
          cursor: pointer;
          white-space: nowrap;
          vertical-align: baseline;
          transition: background-color 0.15s ease;
          font-size: inherit;
          line-height: inherit;
          font-family: inherit;
          text-align: left;
          border: none;
          border-radius: 2px;
        }
        .rich-editor-wrapper .field-edit-mode .field-placeholder:hover {
          background-color: #f1f5f9;
        }
        /* 编辑态空值：花括号显示字段名占位，底部不加下划线 */
        .rich-editor-wrapper .field-edit-mode .field-placeholder:not([data-value]),
        .rich-editor-wrapper .field-edit-mode .field-placeholder[data-value=""] {
          display: inline;
          border-bottom: none;
          min-width: 4em;
          text-align: left;
          color: #94a3b8 !important;
          padding: 0 2px;
          vertical-align: baseline;
          white-space: nowrap;
        }

        /* 打印样式 */
        @media print {
          @page { size: A4 portrait; margin: 0; }

          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            width: 210mm !important;
          }

          /* 修复打印空白：flex 容器在子元素隐藏后高度塌陷，改为 block 布局 */
          .rich-editor-wrapper {
            display: block !important;
            height: auto !important;
            width: auto !important;
            overflow: visible !important;
          }

          /* 隐藏所有顶层子元素，只保留打印主区域 */
          .rich-editor-wrapper > * { display: none !important; }
          .rich-editor-wrapper > .print-main {
            display: block !important;
            overflow: visible !important;
            height: auto !important;
            width: 100% !important;
            max-width: none !important;
          }

          /* 打印主区域内：隐藏字段面板 */
          .print-main > .w-80 { display: none !important; }

          /* 左侧编辑滚动区 */
          .print-main > div:first-child {
            overflow: visible !important;
            background: #ffffff !important;
            background-image: none !important;
            width: 100% !important;
            height: auto !important;
          }

          /* 纸张容器 */
          .paper-container {
            width: 100% !important;
            padding: 0 !important;
            transform: none !important;
            max-width: none !important;
            margin: 0 !important;
          }

          .paper-container > div { transform: none !important; }

          /* 每页纸张 */
          .paper-page {
            box-shadow: none !important;
            width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            page-break-after: always;
            break-after: page;
            margin: 0 !important;
            padding: 20mm !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }
          .paper-page p,
          .paper-page div,
          .paper-page span,
          .paper-page h1,
          .paper-page h2,
          .paper-page h3,
          .paper-page h4,
          .paper-page li,
          .paper-page blockquote {
            word-break: break-word !important;
            overflow-wrap: anywhere !important;
          }
          @page { size: A4 portrait; }

          .paper-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          /* 字段占位符：打印时统一非编辑态 */
          .field-placeholder {
            background: transparent !important;
            border: none !important;
            color: #000000 !important;
            padding: 0 !important;
            display: inline !important;
            font-family: inherit !important;
            font-size: inherit !important;
          }
          /* 打印时无值的字段显示下划线 */
          .field-placeholder:not([data-value]),
          .field-placeholder[data-value=""] {
            border-bottom: 1px solid #000 !important;
            display: inline-block !important;
            min-width: 6em !important;
            text-align: center !important;
            padding: 0 2px !important;
            color: transparent !important;
          }

          /* 表格打印 */
          .paper-page table { border-collapse: collapse; table-layout: fixed; width: 100%; border: 1px solid #000; font-size: 14px; line-height: 1.6; color: #000; }
          .paper-page table td, .paper-page table th {
            border: 1px solid #000 !important;
            padding: 6px 8px !important;
            text-align: center;
            vertical-align: middle;
            word-break: break-word;
            overflow-wrap: anywhere !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .paper-page table th {
            background-color: #f1f5f9 !important;
            font-weight: 600;
            border-bottom-width: 2px !important;
          }

          /* 打印态 h2/h3 标题 */
          .section-title,
          h2 {
            border-left: none !important;
            padding-left: 0 !important;
            font-size: 16px !important;
            font-weight: bold !important;
            margin-top: 16px !important;
            margin-bottom: 8px !important;
            line-height: 1.4 !important;
          }

          /* 打印态页眉页脚：去掉边框底纹，只显示内容 */
          .paper-page .header-footer-region,
          .paper-page [data-header-footer-region] {
            border: none !important;
            background: transparent !important;
            color: #000 !important;
            padding: 0 !important;
            min-height: 0 !important;
            outline: none !important;
            font-size: 12px !important;
          }
          .paper-page .header-footer-region:empty:before {
            content: '' !important;
          }
          .paper-page .page-number-field {
            color: #000 !important;
          }

          /* 页脚页码（打印时使用） */
          .paper-page [style*="bottom: 16px"] {
            position: absolute !important;
            bottom: 16px !important;
            left: 0 !important;
            right: 0 !important;
            text-align: center !important;
          }

          /* 确保所有图片正常打印 */
          .paper-page img { max-width: 100%; height: auto; }
        }
      `}</style>

      {/* 1. 蓝色标题条（DCWriter5 风格） */}
      {showTitleBar && !titleBarCollapsed && (
        <div
          className="flex items-center justify-between px-3 flex-shrink-0 text-white select-none"
          style={{
            height: '36px',
            background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
            fontSize: '13px',
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="flex items-center justify-center rounded-sm"
              style={{ width: '22px', height: '22px', backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <FileText size={14} />
            </div>
            <span className="font-medium text-sm">{title || '文书'}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-white/20 transition-colors text-xs"
              onClick={handleTitleSave}
              title="保存"
            >
              <Save size={14} />
              <span>保存</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-white/20 transition-colors text-xs"
              onClick={handleTitlePrint}
              title="打印预览"
            >
              <Printer size={14} />
              <span>打印预览</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-white/20 transition-colors text-xs"
              onClick={handleTitleExportImage}
              title="导出图片"
            >
              <Download size={14} />
              <span>导出图片</span>
            </button>
            <div className="w-px h-5 bg-white/30 mx-1" />
            <button
              type="button"
              className="flex items-center justify-center w-7 h-7 rounded hover:bg-white/20 transition-colors"
              onClick={() => setTitleBarCollapsed(true)}
              title="收起标题栏"
              aria-label="收起标题栏"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* 1b. 折叠后的展开把手 */}
      {showTitleBar && titleBarCollapsed && (
        <div
          className="flex items-center justify-center flex-shrink-0 text-white cursor-pointer select-none transition-all hover:h-2"
          style={{
            height: '4px',
            background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
          }}
          onClick={() => setTitleBarCollapsed(false)}
          onDoubleClick={() => setTitleBarCollapsed(false)}
          title="点击展开标题栏"
          aria-label="展开标题栏"
        >
          <div className="w-12 h-0.5 bg-white/40 rounded-full" />
        </div>
      )}

      {/* 2. 菜单栏（白底） */}
      {!readOnly && (
        <div
          className="flex items-center border-b border-slate-200 px-1 flex-shrink-0 select-none bg-white"
          style={{ height: '28px', fontSize: '12px' }}
        >
          {dcMenuItems.map((menu) => {
            const menuKey = `menu-${menu.name}`;
            const enabled = isMenuEnabled(menu);
            const items = getMenuItems(menu);
            return (
              <div key={menu.name} className="relative">
                <button
                  type="button"
                  className={`px-2.5 h-full transition-colors rounded-sm ${
                    openMenu === menuKey
                      ? 'bg-blue-600 text-white'
                      : enabled
                      ? 'text-slate-700 hover:bg-blue-50 hover:text-blue-600'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                  onClick={() => {
                    if (!enabled) return;
                    setOpenMenu(openMenu === menuKey ? null : menuKey);
                  }}
                  disabled={!enabled}
                >
                  {menu.name}
                </button>
                {openMenu === menuKey && (
                  <div
                    className="absolute z-50 bg-white border border-slate-200 shadow-md py-1 min-w-[170px] rounded-sm"
                    style={{ top: '100%', left: 0, marginTop: '2px', fontSize: '12px' }}
                  >
                    {items.map((item: any, idx: number) => {
                      if (item.type === 'divider') {
                        return <div key={idx} className="border-t border-slate-100 my-1" />;
                      }
                      const IconC = item.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2"
                          onClick={() => {
                            item.onClick?.();
                            setOpenMenu(null);
                          }}
                        >
                          {IconC && <IconC size={13} className="text-slate-400" />}
                          {!IconC && <span className="w-4" />}
                          <span className="flex-1">{item.label}</span>
                          {item.shortcut && (
                            <span className="text-[11px] text-slate-400">{item.shortcut}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!readOnly && (
        <>
          {/* 3. 单行工具栏（白底，单行可横向滚动） */}
          <div
            className="flex items-center px-2 border-b border-slate-200 flex-shrink-0 overflow-x-auto gap-0.5 whitespace-nowrap bg-white"
            style={{ height: '34px' }}
          >
            {/* 组 0：段落样式 */}
            <div className="relative flex-shrink-0">
              <select
                className="h-7 text-xs px-2 pr-6 border border-slate-200 bg-white appearance-none cursor-pointer hover:border-slate-300 focus:outline-none focus:border-blue-400 rounded-sm"
                onChange={(e) => handleParagraphStyle(e.target.value)}
                value={currentParagraphStyle}
                title="段落样式"
                style={{ width: '88px' }}
              >
                {PARAGRAPH_STYLE_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            {/* 组 1：字体 */}
            <div className="relative flex-shrink-0">
              <select
                className="h-7 text-xs px-2 pr-6 border border-slate-200 bg-white appearance-none cursor-pointer hover:border-slate-300 focus:outline-none focus:border-blue-400 rounded-sm"
                onChange={(e) => handleFontName(e.target.value)}
                value={currentFont}
                title="字体"
                style={{ width: '96px' }}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.value}>{f.label}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <div className="relative flex-shrink-0">
              <select
                className="h-7 text-xs px-2 pr-6 border border-slate-200 bg-white appearance-none cursor-pointer hover:border-slate-300 focus:outline-none focus:border-blue-400 rounded-sm"
                onChange={(e) => handleFontSize(e.target.value)}
                value={currentFontSize}
                title="字号"
                style={{ width: '64px' }}
              >
                {FONT_SIZE_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>{f.label}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 2：字形 */}
            <ToolbarButton onClick={handleBold} title="加粗 (Ctrl+B)" active={activeStates.bold} className="h-7 w-7 rounded-sm">
              <Bold size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleItalic} title="斜体 (Ctrl+I)" active={activeStates.italic} className="h-7 w-7 rounded-sm">
              <Italic size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleUnderline} title="下划线 (Ctrl+U)" active={activeStates.underline} className="h-7 w-7 rounded-sm">
              <Underline size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleStrikethrough} title="删除线" active={activeStates.strikethrough} className="h-7 w-7 rounded-sm">
              <Strikethrough size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 3：上下标 */}
            <ToolbarButton onClick={handleSuperscript} title="上标" active={activeStates.superscript} className="h-7 w-7 rounded-sm">
              <Superscript size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleSubscript} title="下标" active={activeStates.subscript} className="h-7 w-7 rounded-sm">
              <Subscript size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 4：字体颜色 */}
            <div className="relative">
              <ToolbarButton
                onClick={() => setOpenMenu(openMenu === 'foreColor' ? null : 'foreColor')}
                title="字体颜色"
                className="h-7 w-7 rounded-sm p-0"
              >
                <div className="flex flex-col items-center justify-center gap-0.5">
                  <Type size={14} className="text-slate-700" />
                  <div
                    className="w-4 h-1 rounded-sm"
                    style={{ backgroundColor: currentForeColor }}
                  />
                </div>
              </ToolbarButton>
              {openMenu === 'foreColor' && (
                <ColorPickerPanel
                  onSelect={handleForeColor}
                  onClose={() => setOpenMenu(null)}
                  currentColor={currentForeColor}
                />
              )}
            </div>

            {/* 组 4.5：背景色 */}
            <div className="relative">
              <ToolbarButton
                onClick={() => setOpenMenu(openMenu === 'backColor' ? null : 'backColor')}
                title="背景色"
                className="h-7 w-7 rounded-sm p-0"
              >
                <div className="flex flex-col items-center justify-center gap-0.5">
                  <Highlighter size={14} className="text-slate-700" />
                  <div
                    className="w-4 h-1 rounded-sm"
                    style={{ backgroundColor: currentBackColor }}
                  />
                </div>
              </ToolbarButton>
              {openMenu === 'backColor' && (
                <ColorPickerPanel
                  onSelect={(color: string) => { handleBackColor(color); setOpenMenu(null); }}
                  onClose={() => setOpenMenu(null)}
                  currentColor={currentBackColor}
                />
              )}
            </div>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 5：对齐 */}
            <ToolbarButton onClick={handleAlignLeft} title="左对齐" active={activeStates.alignLeft} className="h-7 w-7 rounded-sm">
              <AlignLeft size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleAlignCenter} title="居中" active={activeStates.alignCenter} className="h-7 w-7 rounded-sm">
              <AlignCenter size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleAlignRight} title="右对齐" active={activeStates.alignRight} className="h-7 w-7 rounded-sm">
              <AlignRight size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleAlignJustify} title="两端对齐" active={activeStates.alignJustify} className="h-7 w-7 rounded-sm">
              <AlignJustify size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 6：行距 + 段前 + 段后 + 首行缩进 */}
            <div className="relative flex-shrink-0">
              <ToolbarButton
                onClick={() => setOpenMenu(openMenu === 'lineHeight' ? null : 'lineHeight')}
                title="行距"
                className="h-7 hover:bg-slate-100 rounded-sm px-2 w-auto border border-slate-200"
              >
                <span className="text-xs text-slate-700">行距 1.5</span>
              </ToolbarButton>
              <DropdownPanel isOpen={openMenu === 'lineHeight'} width="130px">
                {LINE_HEIGHT_OPTIONS.map((lh) => (
                  <button
                    key={lh.value}
                    type="button"
                    className="w-full px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    onClick={() => { handleLineHeight(lh.value); setOpenMenu(null); }}
                  >
                    {lh.label}
                  </button>
                ))}
              </DropdownPanel>
            </div>

            <ToolbarButton onClick={handleParagraphBefore} title="段前间距" className="h-7 rounded-sm px-2 w-auto border border-slate-200">
              <span className="text-xs text-slate-700">段前 0</span>
            </ToolbarButton>
            <ToolbarButton onClick={handleParagraphAfter} title="段后间距" className="h-7 rounded-sm px-2 w-auto border border-slate-200">
              <span className="text-xs text-slate-700">段后 8</span>
            </ToolbarButton>
            <ToolbarButton onClick={handleFirstLineIndent} title="首行缩进" className="h-7 rounded-sm px-2 w-auto border border-slate-200">
              <span className="text-xs text-slate-700">首行缩进</span>
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 7：列表 + 分栏 */}
            <ToolbarButton onClick={handleBulletedList} title="项目符号" active={activeStates.ul} className="h-7 w-7 rounded-sm">
              <List size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleNumberedList} title="编号列表" active={activeStates.ol} className="h-7 w-7 rounded-sm">
              <ListOrdered size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleBlockquote} title="分栏" className="h-7 w-7 rounded-sm">
              <Rows size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 8：表格 + 插入字段 */}
            <ToolbarButton onClick={() => setTableDialogOpen(true)} title="插入表格" className="h-7 w-7 rounded-sm">
              <Table size={15} />
            </ToolbarButton>

            <ToolbarButton
              onClick={() => setFieldPanelOpen(!fieldPanelOpen)}
              title="插入字段"
              className="h-7 rounded-sm px-2 w-auto border border-slate-200"
            >
              <span className="text-xs text-slate-700">插入字段</span>
            </ToolbarButton>

            <ToolbarButton
              onClick={() => setImageDialogOpen(true)}
              title="插入图片"
              className="h-7 w-7 rounded-sm"
            >
              <Image size={15} />
            </ToolbarButton>

            <div className="relative">
              <ToolbarButton
                onClick={handleInsertLink}
                title="插入链接"
                className="h-7 w-7 rounded-sm"
              >
                <Link size={15} />
              </ToolbarButton>
            </div>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 9：撤销重做格式刷 */}
            <ToolbarButton onClick={handleUndo} title="撤销 (Ctrl+Z)" className="h-7 w-7 rounded-sm">
              <Undo2 size={15} />
            </ToolbarButton>
            <ToolbarButton onClick={handleRedo} title="重做 (Ctrl+Y)" className="h-7 w-7 rounded-sm">
              <Redo2 size={15} />
            </ToolbarButton>
            <span onDoubleClick={(e) => { e.preventDefault(); handleFormatBrush(true); }}>
              <ToolbarButton
                onClick={() => handleFormatBrush(false)}
                title={formatBrushLocked ? '格式刷（锁定中，ESC 退出）' : '格式刷（双击锁定）'}
                active={formatBrushActive}
                className="h-7 w-7 rounded-sm"
              >
                <Paintbrush size={15} />
              </ToolbarButton>
            </span>

            <ToolbarButton
              onClick={handleRemoveFormat}
              title="清除格式"
              className="h-7 w-7 rounded-sm"
            >
              <RemoveFormatting size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 10：缩放 + 查找 */}
            <ToolbarButton
              onClick={() => setZoomLevel(Math.max(50, zoomLevel - 25))}
              title="缩小"
              className="h-7 w-7 rounded-sm"
            >
              <ZoomOut size={15} />
            </ToolbarButton>
            <div className="relative flex-shrink-0">
              <select
                className="h-7 text-xs px-2 pr-6 border border-slate-200 bg-white appearance-none cursor-pointer hover:border-slate-300 focus:outline-none focus:border-blue-400 rounded-sm"
                value={zoomLevel}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                title="缩放"
                style={{ width: '68px' }}
              >
                {ZOOM_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <ToolbarButton
              onClick={() => setZoomLevel(Math.min(200, zoomLevel + 25))}
              title="放大"
              className="h-7 w-7 rounded-sm"
            >
              <ZoomIn size={15} />
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 10.5：显示编辑标记 */}
            <ToolbarButton
              onClick={() => setShowEditorMarks(!showEditorMarks)}
              title={showEditorMarks ? '隐藏编辑标记' : '显示编辑标记'}
              active={showEditorMarks}
              className="h-7 w-7 rounded-sm"
            >
              <span className="text-sm font-serif" style={{ lineHeight: 1 }}>¶</span>
            </ToolbarButton>

            <ToolbarButton
              onClick={toggleFullscreen}
              title={isFullscreen ? '退出全屏' : '全屏显示'}
              className="h-7 w-7 rounded-sm"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize size={15} />}
            </ToolbarButton>

            <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />

            {/* 组 11：搜索框 */}
            <div className="relative flex items-center flex-shrink-0" style={{ width: '200px' }}>
              <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={toolbarSearchText}
                onChange={(e) => setToolbarSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (e.shiftKey) {
                      goToSearchMatch('prev');
                    } else {
                      goToSearchMatch('next');
                    }
                  }
                }}
                placeholder="搜索文档内容..."
                className="w-full h-7 pl-7 pr-14 text-xs border border-slate-200 bg-white rounded-sm focus:outline-none focus:border-blue-400"
                title="搜索 (Ctrl+F)"
              />
              {toolbarSearchText && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 select-none">
                  {searchMatchCount > 0 ? `${searchMatchIndex + 1} / ${searchMatchCount}` : '0 / 0'}
                </div>
              )}
            </div>
          </div>

          {/* 表格工具栏（紧凑单行） */}
          {isInTable && (
            <div className="flex items-center gap-0.5 px-1 py-0.5 border-b border-slate-300 bg-[#e8f0fe] flex-shrink-0 text-[11px]">
              <span className="text-slate-500 mr-1 font-medium">表格</span>
              <ToolbarButton onClick={() => insertRow('above')} title="上方插入行" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <Plus size={11} />
              </ToolbarButton>
              <ToolbarButton onClick={() => insertRow('below')} title="下方插入行" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <Plus size={11} />
              </ToolbarButton>
              <ToolbarButton onClick={() => insertColumn('left')} title="左侧插入列" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <Plus size={11} />
              </ToolbarButton>
              <ToolbarButton onClick={() => insertColumn('right')} title="右侧插入列" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <Plus size={11} />
              </ToolbarButton>
              <div className="w-px h-3 bg-slate-300 mx-0.5" />
              <ToolbarButton onClick={deleteRow} title="删除行" className="border border-slate-300 h-5 w-5 hover:border-red-400 rounded-sm bg-white text-red-500">
                <Trash2 size={11} />
              </ToolbarButton>
              <ToolbarButton onClick={deleteColumn} title="删除列" className="border border-slate-300 h-5 w-5 hover:border-red-400 rounded-sm bg-white text-red-500">
                <Trash2 size={11} />
              </ToolbarButton>
              <div className="w-px h-3 bg-slate-300 mx-0.5" />
              <ToolbarButton onClick={mergeCells} title="合并单元格" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <Merge size={11} />
              </ToolbarButton>
              <ToolbarButton onClick={splitCell} title="拆分单元格" className="border border-slate-300 h-5 w-5 hover:border-slate-400 rounded-sm bg-white">
                <SplitSquareHorizontal size={11} />
              </ToolbarButton>
              <div className="w-px h-3 bg-slate-300 mx-0.5" />
              <ToolbarButton onClick={deleteTable} title="删除表格" className="border border-slate-300 h-5 w-5 hover:border-red-400 rounded-sm bg-white text-red-500">
                <X size={11} />
              </ToolbarButton>
            </div>
          )}
        </>
      )}

      {/* 4. 工具栏与画布之间的分隔线 */}
      <div className="h-px bg-slate-200 flex-shrink-0" />

      {/* 5. 标尺（带刻度数字 + 可拖动滑块） */}
      {showRuler && (
        <div
          className="flex-shrink-0 flex items-end bg-slate-100 border-b border-slate-200 select-none"
          style={{ height: '24px' }}
        >
          <div
            className="h-full mx-auto"
            style={{
              width: `calc(${effectivePaperW}mm * ${zoomLevel / 100} + 80px)`,
              padding: '0 40px',
              boxSizing: 'border-box',
            }}
          >
            <div
              ref={rulerRef}
              className="relative w-full h-full"
              style={{
                backgroundImage: `
                  linear-gradient(to right, #94a3b8 1px, transparent 1px),
                  linear-gradient(to right, #cbd5e1 1px, transparent 1px)
                `,
                backgroundSize: '10mm 14px, 5mm 8px',
                backgroundRepeat: 'repeat-x',
                backgroundPosition: 'bottom, bottom',
              }}
            >
              {/* 刻度数字 */}
              {Array.from({ length: Math.floor(effectivePaperW / 10) }, (_, i) => i + 1).filter((n) => n <= 20).map((cm) => (
                <span
                  key={cm}
                  className="absolute text-[10px] text-slate-500"
                  style={{
                    left: `${cm * 10 / effectivePaperW * 100}%`,
                    top: '1px',
                    transform: 'translateX(-50%)',
                    lineHeight: 1,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {cm}
                </span>
              ))}

              {/* 首行缩进三角（上方） */}
              <div
                className="absolute cursor-ew-resize z-10"
                style={{
                  left: `${rulerFirstLine}px`,
                  top: 0,
                  transform: 'translateX(-50%)',
                  width: '12px',
                  height: '12px',
                }}
                onMouseDown={handleRulerMouseDown('firstLine')}
                title="首行缩进"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" className="drop-shadow-sm">
                  <polygon points="6,0 12,10 0,10" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
                </svg>
              </div>

              {/* 左缩进上方三角（与矩形配合） */}
              <div
                className="absolute cursor-ew-resize z-10"
                style={{
                  left: `${rulerLeftIndent}px`,
                  top: '4px',
                  transform: 'translateX(-50%)',
                  width: '12px',
                  height: '8px',
                }}
                onMouseDown={handleRulerMouseDown('leftIndent')}
                title="左缩进"
              >
                <svg width="12" height="8" viewBox="0 0 12 8" className="drop-shadow-sm">
                  <polygon points="6,0 12,8 0,8" fill="#64748b" stroke="#475569" strokeWidth="1" />
                </svg>
              </div>

              {/* 左缩进下方矩形 */}
              <div
                className="absolute cursor-ew-resize z-10"
                style={{
                  left: `${rulerLeftIndent}px`,
                  bottom: '0',
                  transform: 'translateX(-50%)',
                  width: '12px',
                  height: '8px',
                }}
                onMouseDown={handleRulerMouseDown('leftBoth')}
                title="左缩进（整体拖动）"
              >
                <div className="w-full h-full bg-slate-500 border border-slate-600 rounded-sm shadow-sm" />
              </div>

              {/* 右缩进三角 */}
              <div
                className="absolute cursor-ew-resize z-10"
                style={{
                  right: `${rulerRightIndent}px`,
                  bottom: '0',
                  transform: 'translateX(50%)',
                  width: '12px',
                  height: '14px',
                }}
                onMouseDown={handleRulerMouseDown('rightIndent')}
                title="右缩进"
              >
                <svg width="12" height="14" viewBox="0 0 12 14" className="drop-shadow-sm">
                  <polygon points="6,0 12,14 0,14" fill="#64748b" stroke="#475569" strokeWidth="1" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. 主内容区 */}
      <div className="flex flex-row flex-1 overflow-hidden print-main">
        {/* 左侧编辑区（画布：灰色底 + 居中白纸） */}
        <div
          className={`flex-1 overflow-auto ${
            showGrid ? 'bg-slate-100' : 'bg-[#e5e7eb]'
          }`}
          style={{
            minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
            backgroundImage: showGrid
              ? 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)'
              : 'none',
            backgroundSize: showGrid ? '20px 20px' : 'auto',
          }}
        >
          <div
            className="mx-auto paper-container"
            style={{
              width: `calc(${paperWidth}mm * ${zoomLevel / 100} + 80px)`,
              padding: '24px 40px',
              boxSizing: 'border-box',
            }}
          >
            {readOnly && multiPage && pages ? (
              <div
                className="flex flex-col items-center"
                style={{ gap: `${24 * (zoomLevel / 100)}px`, transformOrigin: 'top center', transform: `scale(${zoomLevel / 100})` }}
              >
                {pages.map((pageHtml, idx) => (
                  <div
                    key={idx}
                    className="bg-white relative flex-shrink-0 paper-page"
                    style={{
                      width: `${effectivePaperW}mm`,
                      minHeight: `${effectivePaperH}mm`,
                      padding: `${pageMargins.top}mm ${pageMargins.right}mm ${pageMargins.bottom}mm ${pageMargins.left}mm`,
                      fontSize: '14px',
                      lineHeight: '1.8',
                      fontFamily: '"SimSun", "宋体", serif',
                      color: '#000',
                      boxSizing: 'border-box',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)',
                      borderRadius: '1px',
                    }}
                  >
                    {headerHtml && (
                      <div
                        data-header-footer-region="header"
                        style={{ fontSize: '12px', color: '#000', marginBottom: '12px', textAlign: 'center' }}
                        dangerouslySetInnerHTML={{ __html: headerHtml }}
                      />
                    )}
                    <div dangerouslySetInnerHTML={{ __html: pageHtml }} />
                    {footerHtml && (
                      <div
                        data-header-footer-region="footer"
                        style={{ fontSize: '12px', color: '#000', marginTop: '12px', textAlign: 'center' }}
                        dangerouslySetInnerHTML={{ __html: footerHtml }}
                      />
                    )}
                    {pageNumberEnabled && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: '16px',
                          textAlign: 'center',
                          fontSize: '12px',
                          color: '#666',
                          lineHeight: 1,
                        }}
                      >
                        — {idx + 1} —
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex justify-center"
                ref={paperRef}
                style={{ transformOrigin: 'top center', transform: `scale(${zoomLevel / 100})`, marginBottom: '16px' }}
                onDoubleClick={handlePaperDoubleClick}
              >
                <div
                  className={`bg-white outline-none paper-page ${!readOnly ? 'field-edit-mode' : ''}`}
                  style={{
                    width: `${effectivePaperW}mm`,
                    minHeight: `${effectivePaperH}mm`,
                    padding: `${pageMargins.top}mm ${pageMargins.right}mm ${pageMargins.bottom}mm ${pageMargins.left}mm`,
                    fontSize: '14px',
                    lineHeight: '1.8',
                    fontFamily: '"SimSun", "宋体", serif',
                    color: '#000',
                    boxSizing: 'border-box',
                    caretColor: '#000',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)',
                    borderRadius: '1px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* 页眉编辑区 */}
                  {(!readOnly && headerFooterMode !== 'none') && (
                    <div
                      ref={headerRef}
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onInput={handleHeaderInput}
                      data-placeholder="请输入页眉内容"
                      data-header-footer-region="header"
                      className={`header-footer-region mb-3 ${headerFooterMode === 'header' ? 'active' : ''}`}
                      style={{ flexShrink: 0 }}
                      dangerouslySetInnerHTML={{ __html: headerHtml }}
                    />
                  )}
                  {/* 只读或关闭页眉页脚时，仍然渲染内容但隐藏边框 */}
                  {(!readOnly && headerFooterMode === 'none' && headerHtml) && (
                    <div
                      data-header-footer-region="header"
                      style={{ display: 'none' }}
                      dangerouslySetInnerHTML={{ __html: headerHtml }}
                    />
                  )}
                  {readOnly && headerHtml && (
                    <div
                      data-header-footer-region="header"
                      style={{ fontSize: '12px', color: '#000', marginBottom: '12px', textAlign: 'center' }}
                      dangerouslySetInnerHTML={{ __html: headerHtml }}
                    />
                  )}

                  {/* 正文编辑区 */}
                  <div
                    ref={editorRef}
                    contentEditable={!readOnly}
                    suppressContentEditableWarning
                    onInput={handleInput}
                    onBlur={handleInput}
                    onCompositionStart={handleCompositionStart}
                    onCompositionEnd={handleCompositionEnd}
                    onClick={handleEditorClick}
                    onKeyDown={handleEditorKeyDown}
                    onPaste={handlePaste}
                    onCut={handleCut}
                    onDragStart={handleDragStart}
                    onMouseDown={handleTableColResizeMouseDown}
                    data-placeholder={placeholder}
                    className={`outline-none flex-1 ${showEditorMarks ? 'show-marks' : ''}`}
                    style={{ minHeight: '200px' }}
                  />

                  {/* 页脚编辑区 */}
                  {(!readOnly && headerFooterMode !== 'none') && (
                    <div
                      ref={footerRef}
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onInput={handleFooterInput}
                      data-placeholder="请输入页脚内容"
                      data-header-footer-region="footer"
                      className={`header-footer-region mt-3 ${headerFooterMode === 'footer' ? 'active' : ''}`}
                      style={{ flexShrink: 0 }}
                      dangerouslySetInnerHTML={{ __html: footerHtml }}
                    />
                  )}
                  {(!readOnly && headerFooterMode === 'none' && footerHtml) && (
                    <div
                      data-header-footer-region="footer"
                      style={{ display: 'none' }}
                      dangerouslySetInnerHTML={{ __html: footerHtml }}
                    />
                  )}
                  {readOnly && footerHtml && (
                    <div
                      data-header-footer-region="footer"
                      style={{ fontSize: '12px', color: '#000', marginTop: '12px', textAlign: 'center' }}
                      dangerouslySetInnerHTML={{ __html: footerHtml }}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 右侧字段库面板 */}
        {showFieldPanel && (
          <div className="w-80 bg-white border-l border-slate-200 flex flex-col flex-shrink-0">
            <div className="h-10 flex items-center gap-2 px-3 border-b border-slate-200 flex-shrink-0">
              <Gem size={16} className="text-blue-500" />
              <span className="font-medium text-slate-800 text-sm">字段库</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {fieldGroupsData.map((group) => {
                const isExpanded = expandedGroups.has(group.group);
                const count = group.count ?? group.fields.length;
                return (
                  <div key={group.group}>
                    <div
                      className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-100 text-xs font-medium text-slate-600 cursor-pointer hover:bg-slate-100"
                      onClick={() => toggleGroup(group.group)}
                    >
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">{isExpanded ? '▾' : '▸'}</span>
                        <span>{group.group}</span>
                      </div>
                      <span className="text-slate-400">{count}</span>
                    </div>
                    {isExpanded && (
                      <div className="p-2 flex flex-wrap gap-1.5">
                        {group.fields.map((field) => {
                          const isActive = activeFieldKeys.has(field.key);
                          return (
                            <button
                              key={field.key}
                              type="button"
                              className={`px-2.5 py-1 text-xs rounded-md cursor-pointer transition-colors ${
                                isActive
                                  ? 'border-blue-400 bg-blue-50 text-blue-700 border'
                                  : 'border border-[#E8C85A] text-slate-700 hover:bg-[#FFE58A]'
                              }`}
                              style={!isActive ? { backgroundColor: '#FFF4C2' } : undefined}
                              onClick={() => insertField(field.key, field.label)}
                            >
                              {field.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 6. 底部状态栏（三栏布局） */}
      <div
        className="flex items-center border-t border-slate-200 text-xs text-slate-500 flex-shrink-0"
        style={{ height: '26px', backgroundColor: '#f1f5f9' }}
      >
        {/* 左侧：保存状态 + 缩放 */}
        <div className="flex items-center gap-3 px-3 flex-shrink-0">
          <span className={autoSaveEnabled ? 'text-green-600' : 'text-slate-400'}>
            {autoSaveEnabled ? '已自动保存' : '自动保存已关闭'}
          </span>
        </div>
        {/* 中间：空 */}
        <div className="flex-1" />
        {/* 右侧：修改时间 + 字数 + 页码 */}
        <div className="flex items-center gap-4 px-3 flex-shrink-0">
          {lastModified && <span>最后修改时间：{formatDateTime(lastModified)}</span>}
          <span>字数：{charCount} 字</span>
          <span>第 {currentPage} 页 / 共 {totalPages} 页</span>
          <button
            type="button"
            className="hover:text-slate-700 transition-colors"
            onClick={() => setZoomLevel(zoomLevel >= 200 ? 50 : Math.min(200, zoomLevel + 25))}
            title="点击切换缩放"
          >
            {zoomLevel}%
          </button>
        </div>
      </div>

      {/* 选中浮动工具条 */}
      {floatToolbarPos && !readOnly && (
        <div
          ref={floatToolbarRef}
          className="fixed z-[9999] flex items-center gap-0.5 bg-white border border-slate-300 rounded-md shadow-lg px-1 py-1"
          style={{
            top: `${floatToolbarPos.top}px`,
            left: `${floatToolbarPos.left}px`,
            transform: 'translateX(-50%)',
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <ToolbarButton onClick={handleBold} title="加粗" active={activeStates.bold} className="h-6 w-6">
            <Bold size={13} />
          </ToolbarButton>
          <ToolbarButton onClick={handleItalic} title="斜体" active={activeStates.italic} className="h-6 w-6">
            <Italic size={13} />
          </ToolbarButton>
          <ToolbarButton onClick={handleUnderline} title="下划线" active={activeStates.underline} className="h-6 w-6">
            <Underline size={13} />
          </ToolbarButton>
          <div className="w-px h-4 bg-slate-200 mx-0.5" />
          <select
            className="h-6 text-[11px] px-1 border border-slate-200 bg-white appearance-none cursor-pointer rounded-sm"
            onChange={(e) => handleFontSize(e.target.value)}
            value={currentFontSize}
            title="字号"
            style={{ width: '52px' }}
          >
            {FONT_SIZE_OPTIONS.slice(0, 8).map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
          <div className="relative">
            <ToolbarButton
              onClick={() => setFloatColorOpen(!floatColorOpen)}
              title="字体颜色"
              className="h-6 w-6 p-0"
            >
              <div className="flex flex-col items-center justify-center gap-0.5">
                <Type size={12} className="text-slate-700" />
                <div className="w-3 h-0.5" style={{ backgroundColor: currentForeColor }} />
              </div>
            </ToolbarButton>
            {floatColorOpen && (
              <div
                className="absolute z-50 bg-white border border-slate-200 rounded shadow-md p-1.5"
                style={{ top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: '2px', width: '180px' }}
              >
                <div className="grid grid-cols-8 gap-0.5">
                  {COLOR_PALETTE.slice(0, 16).map((color) => (
                    <button
                      key={color}
                      type="button"
                      className="w-5 h-5 rounded-sm border border-slate-200 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => {
                        handleForeColor(color);
                        setFloatColorOpen(false);
                      }}
                      aria-label={`颜色 ${color}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 字段侧边浮动面板（保留原逻辑） */}
      {fieldPanelOpen && !showFieldPanel && (
        <div
          className="fixed right-0 top-1/2 -translate-y-1/2 w-72 bg-white border border-slate-200 rounded-l-lg shadow-xl z-40"
          style={{ maxHeight: '70vh', overflow: 'hidden' }}
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 bg-slate-50">
            <span className="font-medium text-sm text-slate-700">插入字段</span>
            <button
              type="button"
              className="text-slate-400 hover:text-slate-600"
              onClick={() => setFieldPanelOpen(false)}
            >
              <X size={16} />
            </button>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 'calc(70vh - 40px)' }}>
            {FIELD_GROUPS.map((group) => (
              <div key={group.group}>
                <div className="px-3 py-1.5 text-xs font-medium text-slate-500 bg-slate-50 border-b border-slate-100">
                  {group.group}
                </div>
                <div className="py-1">
                  {group.fields.map((field) => (
                    <button
                      key={field.key}
                      type="button"
                      className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2"
                      onClick={() => insertField(field.key, field.label)}
                    >
                      <ChevronRight size={12} className="text-slate-400" />
                      {field.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 插入表格对话框 */}
      <Dialog open={tableDialogOpen} onOpenChange={setTableDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>插入表格</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-4">
              <Label className="w-16">行数</Label>
              <Input
                type="number"
                min={1}
                max={50}
                value={tableRows}
                onChange={(e) => setTableRows(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="flex items-center gap-4">
              <Label className="w-16">列数</Label>
              <Input
                type="number"
                min={1}
                max={20}
                value={tableCols}
                onChange={(e) => setTableCols(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="flex items-center gap-4">
              <Label className="w-16">宽度</Label>
              <div className="flex gap-2 flex-1">
                <select
                  className="h-9 px-2 border border-slate-300 rounded-md text-sm"
                  value={tableWidthType}
                  onChange={(e) => setTableWidthType(e.target.value as 'percent' | 'pixel')}
                >
                  <option value="percent">百分比</option>
                  <option value="pixel">像素</option>
                </select>
                <Input
                  type="number"
                  min={1}
                  value={tableWidthValue}
                  onChange={(e) => setTableWidthValue(Math.max(1, Number(e.target.value)))}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTableDialogOpen(false)}>取消</Button>
            <Button onClick={insertTable}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 插入图片对话框 */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>插入图片</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <div className="flex gap-1 mb-4 border-b border-slate-200">
              <button
                type="button"
                className={`px-4 py-1.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  imageTab === 'url'
                    ? 'text-blue-600 border-blue-600'
                    : 'text-slate-500 border-transparent hover:text-slate-700'
                }`}
                onClick={() => setImageTab('url')}
              >
                <Link size={14} className="inline mr-1" />
                URL 链接
              </button>
              <button
                type="button"
                className={`px-4 py-1.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  imageTab === 'upload'
                    ? 'text-blue-600 border-blue-600'
                    : 'text-slate-500 border-transparent hover:text-slate-700'
                }`}
                onClick={() => setImageTab('upload')}
              >
                <Upload size={14} className="inline mr-1" />
                本地上传
              </button>
            </div>
            {imageTab === 'url' ? (
              <div className="space-y-3">
                <Label>图片地址</Label>
                <Input
                  placeholder="请输入图片 URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  支持 http(s):// 开头的图片地址。
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <Label>选择图片</Label>
                <div
                  className="border-2 border-dashed border-slate-300 rounded-md p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-600">点击选择图片</p>
                  <p className="text-xs text-slate-400 mt-1">支持 JPG / PNG / GIF 格式</p>
                </div>
                <p className="text-xs text-slate-500">
                  图片将以 base64 格式内嵌到文档中。
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setImageDialogOpen(false); setImageUrl(''); }}>取消</Button>
            {imageTab === 'url' ? (
              <Button onClick={insertImageFromUrl} disabled={!imageUrl}>插入</Button>
            ) : (
              <Button onClick={() => fileInputRef.current?.click()}>选择图片</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 插入链接对话框 */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>插入链接</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3">
            <Label>链接地址</Label>
            <Input
              placeholder="请输入链接 URL，如 https://example.com"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmLink(); }}
            />
            <p className="text-xs text-slate-500">
              支持 http(s):// 开头的链接地址，未填写协议将自动补充 https://。
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>取消</Button>
            <Button variant="outline" onClick={handleUnlink}>取消链接</Button>
            <Button onClick={handleConfirmLink}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查找替换对话框 */}
      <Dialog open={findDialogOpen} onOpenChange={setFindDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>查找和替换</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center gap-3">
              <Label className="w-20 flex-shrink-0">查找内容</Label>
              <Input
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="输入要查找的文字"
              />
            </div>
            <div className="flex items-center gap-3">
              <Label className="w-20 flex-shrink-0">替换为</Label>
              <Input
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="输入替换文字"
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleFind}>查找下一个</Button>
            <Button variant="outline" onClick={handleReplace}>替换</Button>
            <Button onClick={handleReplaceAll}>全部替换</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 页面设置对话框 */}
      <Dialog open={pageSetupOpen} onOpenChange={setPageSetupOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>页面设置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3">
              <Label className="w-20">纸张大小</Label>
              <select
                className="flex-1 h-9 px-3 border border-slate-300 rounded-md text-sm"
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as 'A4' | 'A5' | 'B5')}
              >
                <option value="A4">A4 (210 × 297 mm)</option>
                <option value="A5">A5 (148 × 210 mm)</option>
                <option value="B5">B5 (176 × 250 mm)</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <Label className="w-20">纸张方向</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={`px-3 h-9 text-sm border rounded-md transition-colors ${paperOrientation === 'portrait' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-300 hover:border-slate-400'}`}
                  onClick={() => setPaperOrientation('portrait')}
                >纵向</button>
                <button
                  type="button"
                  className={`px-3 h-9 text-sm border rounded-md transition-colors ${paperOrientation === 'landscape' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-300 hover:border-slate-400'}`}
                  onClick={() => setPaperOrientation('landscape')}
                >横向</button>
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-slate-700 mb-2">页边距（mm，最小 10mm）</div>
              <div className="grid grid-cols-4 gap-2">
                {(['top', 'right', 'bottom', 'left'] as const).map((key) => (
                  <div key={key} className="flex flex-col gap-1">
                    <Label className="text-xs text-slate-500">{{ top: '上边距', right: '右边距', bottom: '下边距', left: '左边距' }[key]}</Label>
                    <input
                      type="number"
                      min={10}
                      className="h-8 px-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-400"
                      value={pageMargins[key]}
                      onChange={(e) => setPageMargins({ ...pageMargins, [key]: Number(e.target.value) || 10 })}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-slate-700 mb-2">页眉页脚距离（mm）</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-slate-500 w-16">页眉距边界</Label>
                  <input
                    type="number"
                    min={5}
                    className="flex-1 h-8 px-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-400"
                    value={headerFooterDistance.header}
                    onChange={(e) => setHeaderFooterDistance({ ...headerFooterDistance, header: Number(e.target.value) || 5 })}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-slate-500 w-16">页脚距边界</Label>
                  <input
                    type="number"
                    min={5}
                    className="flex-1 h-8 px-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-400"
                    value={headerFooterDistance.footer}
                    onChange={(e) => setHeaderFooterDistance({ ...headerFooterDistance, footer: Number(e.target.value) || 5 })}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPageSetupOpen(false)}>取消</Button>
            <Button onClick={applyPageSetup}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 字段编辑气泡浮层 */}
      {fieldDialogOpen && fieldPopoverPos && (
        <div
          ref={fieldPopoverRef}
          className="fixed z-[9999] bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden"
          style={{
            top: `${fieldPopoverPos.top}px`,
            left: `${fieldPopoverPos.left}px`,
            width: '360px',
            maxWidth: 'calc(100vw - 16px)',
            maxHeight: '360px',
            transform: fieldPopoverPos.positionAbove ? 'translateY(-100%)' : 'none',
            marginTop: fieldPopoverPos.positionAbove ? '-4px' : '0',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 头部 */}
          <div className="px-3 py-2 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-shrink-0">
            <div className="text-sm font-medium text-slate-700">
              {activeFieldLabel.replace(/[{}]/g, '')}
              <span className="text-xs text-slate-400 ml-2 font-normal">
                {activeFieldCategory === 'diagnosis' && '诊断'}
                {activeFieldCategory === 'date' && '日期时间'}
                {activeFieldCategory === 'department' && '科室'}
                {activeFieldCategory === 'ward' && '病区'}
                {activeFieldCategory === 'doctor' && '医师'}
                {activeFieldCategory === 'drug' && '药品'}
                {activeFieldCategory === 'surgery' && '手术'}
                {activeFieldCategory === 'exam' && '检查检验'}
                {activeFieldCategory === 'general' && '通用字段'}
              </span>
            </div>
            <button
              type="button"
              className="text-slate-400 hover:text-slate-600 p-1"
              onClick={closeFieldPopover}
              aria-label="关闭"
            >
              <X size={14} />
            </button>
          </div>

          {/* 内容区 */}
          <div className="overflow-y-auto" style={{ maxHeight: '284px' }}>
            {/* 诊断类：DiagnosisDialog 选择 + 已选列表 */}
            {activeFieldCategory === 'diagnosis' && !fieldManualInputMode && (
              <div className="flex flex-col" style={{ maxHeight: '280px' }}>
                <div className="p-3 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full h-8 text-sm"
                    onClick={() => setDiagnosisDialogOpen(true)}
                  >
                    <Plus size={14} className="mr-1" />
                    添加诊断
                  </Button>
                </div>
                <div className="px-3 pb-3 flex-1 overflow-y-auto">
                  <div className="text-xs text-slate-500 mb-1.5 font-medium flex items-center justify-between">
                    <span>已选诊断（{diagnosisItems.length}）</span>
                    {diagnosisItems.length > 0 && (
                      <button
                        type="button"
                        className="text-xs text-slate-400 hover:text-red-500"
                        onClick={() => {
                          setDiagnosisItems([]);
                          setActiveFieldValue('');
                        }}
                      >
                        清空
                      </button>
                    )}
                  </div>
                  <div className="space-y-1">
                    {diagnosisItems.length === 0 ? (
                      <div className="py-4 text-center text-xs text-slate-400">暂无已选诊断</div>
                    ) : (
                      diagnosisItems.map((item, index) => (
                        <div
                          key={`${item.name}-${item.code}-${index}`}
                          className="flex items-center gap-1.5 px-2 py-1 bg-white rounded border border-slate-200 text-xs"
                        >
                          <span className="text-slate-400 font-mono w-4 flex-shrink-0">{index + 1}.</span>
                          <span className="flex-1 truncate text-slate-700">
                            {formatDiagnosisDisplay(item.name, item.code)}
                          </span>
                          {item.isPrimary ? (
                            <span className="flex-shrink-0 text-amber-500 font-medium" title="主诊断">★主诊断</span>
                          ) : (
                            <button
                              type="button"
                              className="flex-shrink-0 text-slate-400 hover:text-amber-500 transition-colors"
                              onClick={() => {
                                setDiagnosisItems((prev) => {
                                  const target = prev[index];
                                  const others = prev.filter((_, i) => i !== index);
                                  const next = [{ ...target, isPrimary: true }, ...others.map((d) => ({ ...d, isPrimary: false }))];
                                  const text = formatDiagnosisItemsText(next);
                                  setActiveFieldValue(text);
                                  return next;
                                });
                              }}
                              title="设为主诊断"
                            >
                              设主
                            </button>
                          )}
                          <button
                            type="button"
                            className="flex-shrink-0 text-slate-300 hover:text-red-500 transition-colors"
                            onClick={() => {
                              setDiagnosisItems((prev) => {
                                let next = prev.filter((_, i) => i !== index);
                                if (next.length > 0 && !next.some((d) => d.isPrimary)) {
                                  next = next.map((d, i) => ({ ...d, isPrimary: i === 0 }));
                                }
                                const text = formatDiagnosisItemsText(next);
                                setActiveFieldValue(text);
                                return next;
                              });
                            }}
                            title="删除"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <DiagnosisDialog
                  open={diagnosisDialogOpen}
                  onOpenChange={setDiagnosisDialogOpen}
                  multiple={true}
                  value={diagnosisItems.map((item) => ({
                    id: item.code ? `icd:${item.code}` : `name:${item.name}`,
                    name: item.name,
                    icd10: item.code || undefined,
                    isParent: false,
                  }))}
                  onConfirm={(items: DiagnosisDialogItem[]) => {
                    const oldPrimary = diagnosisItems.find((d) => d.isPrimary);
                    const newItems = items.map((it) => ({
                      name: it.name,
                      code: it.icd10 || it.icd11 || '',
                      isPrimary: false,
                    }));
                    if (oldPrimary && newItems.length > 0) {
                      const primaryIdx = newItems.findIndex(
                        (d) => d.name === oldPrimary.name && d.code === oldPrimary.code
                      );
                      if (primaryIdx >= 0) {
                        const [primary] = newItems.splice(primaryIdx, 1);
                        newItems.unshift({ ...primary, isPrimary: true });
                      } else {
                        newItems[0].isPrimary = true;
                      }
                    } else if (newItems.length > 0) {
                      newItems[0].isPrimary = true;
                    }
                    setDiagnosisItems(newItems);
                    setActiveFieldValue(formatDiagnosisItemsText(newItems));
                    setDiagnosisDialogOpen(false);
                  }}
                  allowCustom={true}
                  title="选择诊断"
                />
              </div>
            )}

            {/* 日期类 */}
            {activeFieldCategory === 'date' && !fieldManualInputMode && (
              <div className="p-3 space-y-2">
                <div>
                  <Label className="text-xs text-slate-500 mb-1 block">日期</Label>
                  <Input
                    type="date"
                    value={activeFieldValue ? toDateInputValue(activeFieldValue) : new Date().toISOString().split('T')[0]}
                    onChange={(e) => setActiveFieldValue(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-500 mb-1 block">时间（可选）</Label>
                  <Input
                    type="time"
                    value={(() => {
                      const m = activeFieldValue.match(/(\d{2}:\d{2})/);
                      return m ? m[1] : '';
                    })()}
                    onChange={(e) => {
                      const datePart = toDateInputValue(activeFieldValue) || new Date().toISOString().split('T')[0];
                      if (e.target.value) {
                        setActiveFieldValue(`${datePart} ${e.target.value}`);
                      } else {
                        setActiveFieldValue(datePart);
                      }
                    }}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="flex gap-1.5 pt-1">
                  {['今天', '明天', '昨天'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded hover:bg-blue-100 hover:text-blue-600 transition-colors"
                      onClick={() => {
                        const base = new Date();
                        if (d === '明天') base.setDate(base.getDate() + 1);
                        if (d === '昨天') base.setDate(base.getDate() - 1);
                        const v = base.toISOString().split('T')[0];
                        setActiveFieldValue(v);
                        handleFieldConfirm();
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 字典类：科室 / 病区 / 医师 / 药品 / 手术 / 检查 */}
            {['department', 'ward', 'doctor', 'drug', 'surgery', 'exam'].includes(activeFieldCategory) && !fieldManualInputMode && (
              <div className="p-3 space-y-2">
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="搜索..."
                    value={fieldSearchText}
                    onChange={(e) => setFieldSearchText(e.target.value)}
                    className="pl-8 h-8 text-sm"
                    autoFocus
                  />
                </div>
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <div className="grid grid-cols-[70px_1fr] bg-slate-50 text-xs text-slate-500 px-2 py-1.5 border-b border-slate-200 font-medium">
                    <span>编码</span>
                    <span>名称</span>
                  </div>
                  <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                    {(() => {
                      let data: { code: string; name: string }[] = [];
                      if (activeFieldCategory === 'department') data = MOCK_DEPARTMENTS;
                      else if (activeFieldCategory === 'ward') data = MOCK_WARDS;
                      else if (activeFieldCategory === 'doctor') data = MOCK_DOCTORS;
                      else if (activeFieldCategory === 'drug') data = MOCK_DRUGS;
                      else if (activeFieldCategory === 'surgery') data = MOCK_SURGERIES;
                      else if (activeFieldCategory === 'exam') data = MOCK_EXAMS;
                      const filtered = data.filter(
                        (d) =>
                          d.name.includes(fieldSearchText) ||
                          d.code.toLowerCase().includes(fieldSearchText.toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return <div className="py-6 text-center text-sm text-slate-400">无匹配结果</div>;
                      }
                      return filtered.map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          className={`w-full grid grid-cols-[70px_1fr] px-2 py-1.5 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 transition-colors ${
                            activeFieldValue === item.name ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                          }`}
                          onClick={() => {
                            setActiveFieldValue(item.name);
                            handleFieldConfirm();
                          }}
                        >
                          <span className="font-mono text-xs text-slate-500 truncate">{item.code}</span>
                          <span className="truncate">{item.name}</span>
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* 通用类：患者档案值 + 常用短语 + 手动输入入口 */}
            {activeFieldCategory === 'general' && !fieldManualInputMode && (
              <div className="p-3 space-y-3">
                <div>
                  <div className="text-xs text-slate-500 mb-1.5 font-medium">患者档案值</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {getFieldOptions(activeFieldKey || '').slice(0, 6).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`px-2 py-1.5 text-xs text-left rounded border transition-colors ${
                          activeFieldValue === opt
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        onClick={() => {
                          setActiveFieldValue(opt);
                          handleFieldConfirm();
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                    {getFieldOptions(activeFieldKey || '').length === 0 && (
                      <div className="col-span-2 py-3 text-center text-xs text-slate-400">暂无档案值</div>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1.5 font-medium">常用短语</div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PHRASES.map((phrase) => (
                      <button
                        key={phrase}
                        type="button"
                        className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          // 点击前保存当前编辑器选区，防止失焦丢失光标位置
                          const sel = window.getSelection();
                          if (sel && sel.rangeCount > 0 && editorRef.current) {
                            const range = sel.getRangeAt(0);
                            if (editorRef.current.contains(range.commonAncestorContainer)) {
                              savedEditorRangeRef.current = range.cloneRange();
                            }
                          }
                        }}
                        onClick={() => {
                          insertPhraseAtCursor(phrase);
                          // 插入后关闭字段浮层
                          closeFieldPopover();
                        }}
                      >
                        {phrase}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 手动输入模式 */}
            {fieldManualInputMode && (
              <div className="p-3">
                <Textarea
                  value={activeFieldValue}
                  onChange={(e) => setActiveFieldValue(e.target.value)}
                  placeholder="请输入内容..."
                  className="text-sm"
                  style={{ minHeight: '120px' }}
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* 底部：手动输入按钮 */}
          <div className="px-3 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-shrink-0">
            <button
              type="button"
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
              onClick={() => setFieldManualInputMode(!fieldManualInputMode)}
            >
              {fieldManualInputMode ? '← 返回选择' : '手动输入'}
            </button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={closeFieldPopover}>取消</Button>
              <Button size="sm" onClick={handleFieldConfirm}>确定</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
