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
  Palette,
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
import { logger } from '@lark-apaas/client-toolkit/logger';

/* ========= 配置常量 ========= */

const FONT_OPTIONS = [
  { label: '宋体', value: '"SimSun", "宋体", serif' },
  { label: '黑体', value: '"SimHei", "黑体", "Microsoft YaHei", sans-serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", "微软雅黑", sans-serif' },
  { label: '楷体', value: '"KaiTi", "楷体", serif' },
  { label: '仿宋', value: '"FangSong", "仿宋", serif' },
  { label: 'Palatino', value: "Palatino, 'Palatino Linotype', serif" },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
];

const FONT_SIZE_OPTIONS = [
  { label: '初号', value: '42px' },
  { label: '小初', value: '36px' },
  { label: '一号', value: '26px' },
  { label: '小一', value: '24px' },
  { label: '二号', value: '22px' },
  { label: '小二', value: '18px' },
  { label: '三号', value: '16px' },
  { label: '小三', value: '15px' },
  { label: '四号', value: '14px' },
  { label: '小四', value: '12px' },
  { label: '五号', value: '10.5px' },
  { label: '小五', value: '9px' },
  { label: '六号', value: '7.5px' },
];

const LINE_HEIGHT_OPTIONS = ['1.0', '1.2', '1.5', '2.0', '2.5', '3.0'];

const COLOR_PALETTE = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#ffffff',
  '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0',
  '#002060', '#7030a0', '#e36c09', '#f79646', '#9bbb59', '#4f81bd', '#8064a2', '#4bacc6',
];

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

/* ========= 类型定义 ========= */

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  minHeight?: string | number;
  /** 纸张大小（mm），默认 A4 */
  paperWidth?: number;
  paperHeight?: number;
  pageMargin?: { top: string; right: string; bottom: string; left: string };
  showRuler?: boolean;
  showGrid?: boolean;
  /** 是否多页堆叠显示（仅 readOnly 模式下按分页符拆分多页） */
  multiPage?: boolean;
  /** 页码开关（受控） */
  pageNumberEnabled?: boolean;
  /** 页码开关变化回调 */
  onPageNumberChange?: (enabled: boolean) => void;
}

/* ========= 工具函数 ========= */

function insertHtmlAtCursor(html: string) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const range = sel.getRangeAt(0);
  range.deleteContents();
  const fragment = range.createContextualFragment(html);
  let lastNode: Node | null = null;
  if (fragment.lastChild) {
    lastNode = fragment.lastChild;
  }
  range.insertNode(fragment);
  if (lastNode) {
    range.setStartAfter(lastNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  return true;
}

function execCommand(command: string, value?: string) {
  document.execCommand('styleWithCSS', false, 'true');
  document.execCommand(command, false, value);
}

/* ========= 下拉菜单 Hook ========= */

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

/* ========= 颜色选择器 ========= */

function ColorPicker({
  onSelect,
  onClose,
}: {
  onSelect: (color: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute z-50 bg-white border border-slate-200 rounded-md shadow-lg p-2"
      style={{ top: '100%', left: 0, marginTop: '2px' }}
    >
      <div className="grid grid-cols-8 gap-1">
        {COLOR_PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            className="w-5 h-5 rounded-sm border border-slate-300 hover:scale-110 transition-transform"
            style={{ backgroundColor: color }}
            onClick={() => {
              onSelect(color);
              onClose();
            }}
            aria-label={`颜色 ${color}`}
          />
        ))}
      </div>
    </div>
  );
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
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showRuler, setShowRuler] = useState(initialShowRuler);
  const [showGrid, setShowGrid] = useState(initialShowGrid);
  const [pageNumberEnabledInternal, setPageNumberEnabledInternal] = useState(true);
  const isPageNumberControlled = pageNumberEnabledProp !== undefined;
  const pageNumberEnabled = isPageNumberControlled ? pageNumberEnabledProp! : pageNumberEnabledInternal;
  const togglePageNumber = () => {
    const next = !pageNumberEnabled;
    if (isPageNumberControlled) {
      onPageNumberChange?.(next);
    } else {
      setPageNumberEnabledInternal(next);
    }
  };
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  // 表格插入对话框
  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  // 查找替换对话框
  const [findDialogOpen, setFindDialogOpen] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  // 字段面板
  const [fieldPanelOpen, setFieldPanelOpen] = useState(false);

  // 图片插入对话框
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  // 页面设置
  const [pageSetupOpen, setPageSetupOpen] = useState(false);
  const [paperSize, setPaperSize] = useState<'A4' | 'A5' | 'B5'>('A4');

  // 菜单项下拉
  const { openMenu, setOpenMenu, ref: menuBarRef } = useDropdownMenu();

  // 初始化内容
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
      updateCounts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 当外部 value 变化时同步（如模板加载）
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
      updateCounts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const updateCounts = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const chars = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setCharCount(chars);
    setWordCount(words);
  }, []);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      updateCounts();
    }
  }, [onChange, updateCounts]);

  // 聚焦编辑器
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
    // 自定义分散对齐：给选中的块级元素加样式
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    // 找最近的块级父元素
    let el: HTMLElement | null = range.startContainer as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    while (el && editorRef.current && !editorRef.current.contains(el)) el = el.parentElement;
    while (el && editorRef.current && el !== editorRef.current && el.parentElement !== editorRef.current) {
      el = el.parentElement;
    }
    if (el && editorRef.current && el !== editorRef.current) {
      if (el.style.textAlignLast === 'justify') {
        el.style.textAlign = '';
        el.style.textAlignLast = '';
        el.style.setProperty('text-justify', '');
      } else {
        el.style.textAlign = 'justify';
        el.style.textAlignLast = 'justify';
        el.style.setProperty('text-justify', 'inter-character');
      }
    }
    handleInput();
  };

  const handleFontName = (font: string) => { focusEditor(); execCommand('fontName', font); handleInput(); };
  const handleFontSize = (size: string) => {
    focusEditor();
    // 用 span 包裹选中文字设置字号
    execCommand('fontSize', '7'); // 先用7号占坑
    // 找到刚插入的 font 标签替换为 span 设置自定义 size
    const fontEls = editorRef.current?.querySelectorAll('font[size="7"]');
    fontEls?.forEach((el) => {
      const span = document.createElement('span');
      span.style.fontSize = size;
      span.innerHTML = el.innerHTML;
      el.parentNode?.replaceChild(span, el);
    });
    handleInput();
  };

  const handleForeColor = (color: string) => { focusEditor(); execCommand('foreColor', color); handleInput(); };
  const handleBackColor = (color: string) => { focusEditor(); execCommand('hiliteColor', color); handleInput(); };

  const handleLineHeight = (lh: string) => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    while (el && editorRef.current && !editorRef.current.contains(el)) el = el.parentElement;
    while (el && editorRef.current && el !== editorRef.current && el.parentElement !== editorRef.current) {
      el = el.parentElement;
    }
    if (el && editorRef.current && el !== editorRef.current) {
      el.style.lineHeight = lh;
    }
    handleInput();
  };

  const handleParagraphSpacing = (type: 'before' | 'after', amount: string) => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    while (el && editorRef.current && !editorRef.current.contains(el)) el = el.parentElement;
    while (el && editorRef.current && el !== editorRef.current && el.parentElement !== editorRef.current) {
      el = el.parentElement;
    }
    if (el && editorRef.current && el !== editorRef.current) {
      if (type === 'before') {
        el.style.marginTop = amount;
      } else {
        el.style.marginBottom = amount;
      }
    }
    handleInput();
  };

  const handleIndentIncrease = () => { focusEditor(); execCommand('indent'); handleInput(); };
  const handleIndentDecrease = () => { focusEditor(); execCommand('outdent'); handleInput(); };

  const handleFirstLineIndent = () => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    while (el && editorRef.current && !editorRef.current.contains(el)) el = el.parentElement;
    while (el && editorRef.current && el !== editorRef.current && el.parentElement !== editorRef.current) {
      el = el.parentElement;
    }
    if (el && editorRef.current && el !== editorRef.current) {
      el.style.textIndent = el.style.textIndent === '2em' ? '0' : '2em';
    }
    handleInput();
  };

  const handleBulletedList = () => { focusEditor(); execCommand('insertUnorderedList'); handleInput(); };
  const handleNumberedList = () => { focusEditor(); execCommand('insertOrderedList'); handleInput(); };
  const handleBlockquote = () => {
    focusEditor();
    execCommand('formatBlock', 'BLOCKQUOTE');
    handleInput();
  };

  const handleUndo = () => { focusEditor(); execCommand('undo'); handleInput(); };
  const handleRedo = () => { focusEditor(); execCommand('redo'); handleInput(); };

  const handleRemoveFormat = () => { focusEditor(); execCommand('removeFormat'); handleInput(); };

  const handleSelectAll = () => { focusEditor(); execCommand('selectAll'); };

  const [formatBrushActive, setFormatBrushActive] = useState(false);
  const formatBrushStyles = useRef<{ color?: string; bgColor?: string; bold?: boolean; italic?: boolean; underline?: boolean; fontFamily?: string; fontSize?: string } | null>(null);

  const handleFormatBrush = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer.nodeType === Node.TEXT_NODE
      ? range.startContainer.parentElement
      : (range.startContainer as HTMLElement);
    if (!node) return;
    const computed = window.getComputedStyle(node);
    formatBrushStyles.current = {
      color: computed.color,
      bgColor: computed.backgroundColor,
      bold: computed.fontWeight === '700' || computed.fontWeight === 'bold',
      italic: computed.fontStyle === 'italic',
      underline: computed.textDecorationLine?.includes('underline'),
      fontFamily: computed.fontFamily,
      fontSize: computed.fontSize,
    };
    setFormatBrushActive(true);
  };

  const applyFormatBrush = () => {
    if (!formatBrushActive || !formatBrushStyles.current) return;
    const s = formatBrushStyles.current;
    if (s.color) execCommand('foreColor', s.color);
    if (s.bgColor && s.bgColor !== 'rgba(0, 0, 0, 0)' && s.bgColor !== 'transparent') {
      execCommand('hiliteColor', s.bgColor);
    }
    if (s.bold) execCommand('bold');
    if (s.italic) execCommand('italic');
    if (s.underline) execCommand('underline');
    if (s.fontFamily) execCommand('fontName', s.fontFamily);
    handleInput();
    setFormatBrushActive(false);
    formatBrushStyles.current = null;
  };

  const insertDate = () => {
    focusEditor();
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    execCommand('insertHTML', `<span>${dateStr}</span>`);
    handleInput();
  };

  /* ==== 多页拆分（按分页符） ==== */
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

  /* ==== 表格操作 ==== */

  const insertTable = () => {
    focusEditor();
    let html = '<table style="border-collapse:collapse;width:100%;margin:8px 0;" border="1" cellpadding="6" cellspacing="0">';
    for (let r = 0; r < tableRows; r++) {
      html += '<tr>';
      for (let c = 0; c < tableCols; c++) {
        html += '<td style="border:1px solid #000;min-width:60px;">&nbsp;</td>';
      }
      html += '</tr>';
    }
    html += '</table><p><br></p>';
    insertHtmlAtCursor(html);
    setTableDialogOpen(false);
    handleInput();
  };

  const insertRow = (position: 'above' | 'below') => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let el: HTMLElement | null = sel.anchorNode as HTMLElement;
    while (el && el.nodeType !== 1) el = el.parentElement;
    let td = el?.closest('td, th') as HTMLTableCellElement | null;
    let tr = td?.closest('tr') as HTMLTableRowElement | null;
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
    if (!tr || !table) return;
    if (table.rows.length <= 1) return;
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
    // 简化：只合并同一行相邻两格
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

  // 检测当前是否在表格内
  const [isInTable, setIsInTable] = useState(false);
  useEffect(() => {
    const check = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) { setIsInTable(false); return; }
      let el: Node | null = sel.anchorNode;
      while (el && el.nodeType !== 1) el = el.parentNode;
      if (el && (el as HTMLElement).closest) {
        setIsInTable(!!(el as HTMLElement).closest('table'));
      } else {
        setIsInTable(false);
      }
    };
    document.addEventListener('selectionchange', check);
    return () => document.removeEventListener('selectionchange', check);
  }, []);

  /* ==== 插入操作 ==== */

  const insertHorizontalRule = () => {
    focusEditor();
    execCommand('insertHorizontalRule');
    handleInput();
  };

  const insertPageBreak = () => {
    focusEditor();
    insertHtmlAtCursor('<div style="page-break-after:always;border-top:2px dashed #cbd5e1;margin:12px 0;position:relative;"><span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#fff;color:#94a3b8;font-size:12px;padding:0 8px;">分页符</span></div>');
    handleInput();
  };

  const insertImage = () => {
    if (!imageUrl) return;
    focusEditor();
    insertHtmlAtCursor(`<img src="${imageUrl}" alt="图片" style="max-width:100%;height:auto;margin:8px 0;" />`);
    setImageDialogOpen(false);
    setImageUrl('');
    handleInput();
  };

  const insertSymbol = (symbol: string) => {
    focusEditor();
    insertHtmlAtCursor(symbol);
    handleInput();
  };

  const insertField = (fieldKey: string, fieldLabel: string) => {
    focusEditor();
    const html = `<span class="field-placeholder" data-field="${fieldKey}" style="background:#fef3c7;color:#d97706;padding:1px 4px;border-radius:2px;font-size:0.9em;">{${fieldLabel}}</span>`;
    insertHtmlAtCursor(html);
    setFieldPanelOpen(false);
    handleInput();
  };

  /* ==== 查找替换 ==== */

  const handleFind = () => {
    if (!findText) return;
    const found = (window as any).find(findText);
    if (!found) {
      // 从头再找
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
    // 简单替换：注意这会破坏格式，只替换纯文本场景
    const regex = new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    editorRef.current.innerHTML = content.replace(regex, replaceText);
    handleInput();
    logger.info(`全部替换完成`);
  };

  /* ==== 打印和导出 ==== */

  const handlePrint = () => {
    if (!editorRef.current) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      logger.error('无法打开打印窗口');
      return;
    }
    const content = editorRef.current.innerHTML;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>文档打印</title>
        <style>
          @page { size: A4; margin: 2.54cm 3.17cm; ${pageNumberEnabled ? '@bottom-center { content: "第 " counter(page) " 页 / 共 " counter(pages) " 页"; font-size: 10pt; color: #666; font-family: SimSun, serif; }' : ''} }
          body {
            font-family: 'SimSun', '宋体', serif;
            font-size: 14px;
            line-height: 1.8;
            color: #000;
            margin: 0;
          }
          table { border-collapse: collapse; table-layout: fixed; width: 100%; }
          table td, table th { border: 1px solid #000; padding: 6px; text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; }
          .field-placeholder {
            background: transparent !important;
            border: none !important;
            color: inherit !important;
            padding: 0 !important;
          }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const handleExportImage = async () => {
    if (!editorRef.current) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(editorRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.download = `文档_${dateStr}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      logger.error('导出图片失败', error);
      throw error;
    }
  };

  /* ==== 菜单项定义 ==== */

  const menuItems = [
    {
      name: '文件',
      items: [
        { label: '新建', onClick: () => { if (confirm('确定新建文档？当前内容将被清空。')) { onChange(''); editorRef.current!.innerHTML = '<p><br></p>'; } } },
        { label: '打开', onClick: () => alert('打开功能待实现') },
        { label: '保存', onClick: () => { handleInput(); window.dispatchEvent(new CustomEvent('editor-save')); } },
        { label: '另存为', onClick: () => alert('另存为功能待实现') },
        { label: '打印预览', onClick: handlePrint },
        { label: '打印', onClick: handlePrint },
        { label: '导出图片', onClick: handleExportImage },
        { label: '关闭', onClick: () => window.dispatchEvent(new CustomEvent('editor-close')) },
      ],
    },
    {
      name: '编辑',
      items: [
        { label: '撤销', onClick: handleUndo, shortcut: 'Ctrl+Z' },
        { label: '重做', onClick: handleRedo, shortcut: 'Ctrl+Y' },
        { label: '剪切', onClick: () => { focusEditor(); execCommand('cut'); handleInput(); }, shortcut: 'Ctrl+X' },
        { label: '复制', onClick: () => { focusEditor(); execCommand('copy'); }, shortcut: 'Ctrl+C' },
        { label: '粘贴', onClick: () => { focusEditor(); execCommand('paste'); handleInput(); }, shortcut: 'Ctrl+V' },
        { label: '粘贴为纯文本', onClick: () => { focusEditor(); setTimeout(() => { const sel = window.getSelection(); if (sel && sel.rangeCount > 0) { const range = sel.getRangeAt(0); navigator.clipboard?.readText().then(t => { range.deleteContents(); range.insertNode(document.createTextNode(t)); handleInput(); }); } }, 0); } },
        { label: '查找替换', onClick: () => setFindDialogOpen(true), shortcut: 'Ctrl+H' },
        { label: '全选', onClick: handleSelectAll, shortcut: 'Ctrl+A' },
      ],
    },
    {
      name: '查看',
      items: [
        { label: showRuler ? '隐藏标尺' : '显示标尺', onClick: () => setShowRuler(!showRuler) },
        { label: showGrid ? '隐藏网格线' : '显示网格线', onClick: () => setShowGrid(!showGrid) },
        { label: '缩放 100%', onClick: () => {} },
        { label: '页宽', onClick: () => {} },
        { label: '整页', onClick: () => {} },
      ],
    },
    {
      name: '插入',
      items: [
        { label: '表格', onClick: () => setTableDialogOpen(true) },
        { label: '图片', onClick: () => setImageDialogOpen(true) },
        { label: '分页符', onClick: insertPageBreak },
        { label: '横线', onClick: insertHorizontalRule },
        { label: '符号', onClick: () => { const sym = prompt('请输入特殊符号，如：★☆◆◇○●□■△▲▽▼←↑→↓※§℃‰', '★'); if (sym) insertSymbol(sym); } },
        { label: '字段', onClick: () => setFieldPanelOpen(true) },
      ],
    },
    {
      name: '格式',
      items: [
        { label: '加粗', onClick: handleBold, shortcut: 'Ctrl+B' },
        { label: '斜体', onClick: handleItalic, shortcut: 'Ctrl+I' },
        { label: '下划线', onClick: handleUnderline, shortcut: 'Ctrl+U' },
        { label: '删除线', onClick: handleStrikethrough },
        { label: '上标', onClick: handleSuperscript },
        { label: '下标', onClick: handleSubscript },
        { label: '清除格式', onClick: handleRemoveFormat },
      ],
    },
    {
      name: '段落',
      items: [
        { label: '左对齐', onClick: handleAlignLeft },
        { label: '居中', onClick: handleAlignCenter },
        { label: '右对齐', onClick: handleAlignRight },
        { label: '两端对齐', onClick: handleAlignJustify },
        { label: '分散对齐', onClick: handleAlignDistribute },
        { label: '首行缩进', onClick: handleFirstLineIndent },
        { label: '增加缩进', onClick: handleIndentIncrease },
        { label: '减少缩进', onClick: handleIndentDecrease },
        { label: '项目符号', onClick: handleBulletedList },
        { label: '编号列表', onClick: handleNumberedList },
      ],
    },
    {
      name: '表格',
      enabled: isInTable,
      items: [
        { label: '插入行（上方）', onClick: () => insertRow('above') },
        { label: '插入行（下方）', onClick: () => insertRow('below') },
        { label: '插入列（左侧）', onClick: () => insertColumn('left') },
        { label: '插入列（右侧）', onClick: () => insertColumn('right') },
        { label: '删除行', onClick: deleteRow },
        { label: '删除列', onClick: deleteColumn },
        { label: '合并单元格', onClick: mergeCells },
        { label: '拆分单元格', onClick: splitCell },
        { label: '删除表格', onClick: deleteTable },
      ],
    },
    {
      name: '页面设置',
      items: [
        { label: '纸张大小', onClick: () => setPageSetupOpen(true) },
        { label: '页边距', onClick: () => setPageSetupOpen(true) },
        { label: '页眉页脚距', onClick: () => alert('页眉页脚距设置待实现') },
        { label: '行号显示', onClick: () => alert('行号显示待实现') },
      ],
    },
    {
      name: '页眉页脚',
      items: [
        { label: '编辑页眉', onClick: () => alert('页眉编辑待实现') },
        { label: '编辑页脚', onClick: () => alert('页脚编辑待实现') },
        { label: '首页不同', onClick: () => alert('首页不同待实现') },
        { label: '奇偶页不同', onClick: () => alert('奇偶页不同待实现') },
      ],
    },
    {
      name: '工具',
      items: [
        { label: '字数统计', onClick: () => alert(`字数：${wordCount} 字\n字符数：${charCount} 个`) },
        { label: '查找替换', onClick: () => setFindDialogOpen(true) },
      ],
    },
    {
      name: '元素',
      items: [
        { label: '插入字段', onClick: () => setFieldPanelOpen(true) },
        { label: '插入签名', onClick: () => window.dispatchEvent(new CustomEvent('editor-insert-signature')) },
      ],
    },
    {
      name: '选项',
      items: [
        { label: '编辑器设置', onClick: () => alert('编辑器设置待实现') },
      ],
    },
  ];

  /* ==== 渲染 ==== */

  return (
    <div className="rich-editor-wrapper flex flex-col" ref={menuBarRef}>
      <style>{`
        .rich-editor-wrapper [contenteditable] table { table-layout: fixed; width: 100%; border-collapse: collapse; }
        .rich-editor-wrapper [contenteditable] th,
        .rich-editor-wrapper [contenteditable] td { text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; padding: 4px 6px; }
        .rich-editor-wrapper [contenteditable] .patient-info-bar table { table-layout: fixed; width: 100%; }
        .rich-editor-wrapper [contenteditable] .patient-info-bar td { padding: 3px 6px; font-size: 12px; white-space: nowrap; vertical-align: bottom; }
        .rich-editor-wrapper [contenteditable] blockquote { margin: 8px 0; padding: 8px 12px 8px 16px; border-left: 3px solid #cbd5e1; background: #f8fafc; color: #475569; font-style: normal; }
      `}</style>
      {/* 菜单栏 */}
      {!readOnly && (
        <div className="flex items-center border-b border-slate-200 bg-slate-50 px-2 py-1 text-sm">
          {menuItems.map((menu) => (
            <div key={menu.name} className="relative">
              <button
                type="button"
                className={`px-3 py-1 rounded text-slate-700 hover:bg-slate-200 transition-colors ${
                  openMenu === menu.name ? 'bg-slate-200' : ''
                } ${menu.enabled === false ? 'opacity-40 cursor-not-allowed' : ''}`}
                onClick={() => {
                  if (menu.enabled === false) return;
                  setOpenMenu(openMenu === menu.name ? null : menu.name);
                }}
                disabled={menu.enabled === false}
              >
                {menu.name}
              </button>
              {openMenu === menu.name && (
                <div
                  className="absolute z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[160px]"
                  style={{ top: '100%', left: 0, marginTop: '2px' }}
                >
                  {menu.items.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center justify-between gap-4"
                      onClick={() => {
                        item.onClick();
                        setOpenMenu(null);
                      }}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span className="text-xs text-slate-400">{item.shortcut}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="ml-auto text-xs text-slate-400">
            字数：{charCount}
          </div>
        </div>
      )}

      {/* 格式工具栏 */}
      {!readOnly && (
        <div className="flex items-center flex-wrap gap-1 px-2 py-1 border-b border-slate-200 bg-white">
          {/* 字体 */}
          <select
            className="h-7 text-xs px-1 border border-slate-300 rounded bg-white"
            onChange={(e) => handleFontName(e.target.value)}
            defaultValue=""
            title="字体"
          >
            <option value="" disabled>字体</option>
            {FONT_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>{f.label}</option>
            ))}
          </select>

          {/* 字号 */}
          <select
            className="h-7 text-xs px-1 border border-slate-300 rounded bg-white"
            onChange={(e) => handleFontSize(e.target.value)}
            defaultValue=""
            title="字号"
          >
            <option value="" disabled>字号</option>
            {FONT_SIZE_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>{f.label}</option>
            ))}
          </select>

          <ToolbarDivider />

          {/* 加粗/斜体/下划线/删除线 */}
          <ToolbarButton onClick={handleBold} title="加粗 (Ctrl+B)"><Bold size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleItalic} title="斜体 (Ctrl+I)"><Italic size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleUnderline} title="下划线 (Ctrl+U)"><Underline size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleStrikethrough} title="删除线"><Strikethrough size={14} /></ToolbarButton>

          {/* 字体颜色 */}
          <div className="relative">
            <ToolbarButton onClick={() => setOpenMenu(openMenu === 'foreColor' ? null : 'foreColor')} title="字体颜色">
              <div className="flex flex-col items-center gap-0.5">
                <Type size={14} />
                <div className="w-4 h-1 bg-red-500" />
              </div>
            </ToolbarButton>
            {openMenu === 'foreColor' && (
              <ColorPicker
                onSelect={(c) => handleForeColor(c)}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>

          {/* 背景色 */}
          <div className="relative">
            <ToolbarButton onClick={() => setOpenMenu(openMenu === 'backColor' ? null : 'backColor')} title="背景色">
              <div className="flex flex-col items-center gap-0.5">
                <Highlighter size={14} />
                <div className="w-4 h-1 bg-yellow-300" />
              </div>
            </ToolbarButton>
            {openMenu === 'backColor' && (
              <ColorPicker
                onSelect={(c) => handleBackColor(c)}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>

          {/* 上下标 */}
          <ToolbarButton onClick={handleSuperscript} title="上标"><Superscript size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleSubscript} title="下标"><Subscript size={14} /></ToolbarButton>

          <ToolbarDivider />

          {/* 对齐 */}
          <ToolbarButton onClick={handleAlignLeft} title="左对齐"><AlignLeft size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleAlignCenter} title="居中"><AlignCenter size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleAlignRight} title="右对齐"><AlignRight size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleAlignJustify} title="两端对齐"><AlignJustify size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleAlignDistribute} title="分散对齐" className="text-[10px] font-bold px-1">
            分散
          </ToolbarButton>

          <ToolbarDivider />

          {/* 行距 */}
          <div className="relative">
            <ToolbarButton onClick={() => setOpenMenu(openMenu === 'lineHeight' ? null : 'lineHeight')} title="行距">
              <div className="flex items-center gap-1 text-xs">
                行距
                <ChevronDown size={12} />
              </div>
            </ToolbarButton>
            {openMenu === 'lineHeight' && (
              <div
                className="absolute z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[100px]"
                style={{ top: '100%', left: 0, marginTop: '2px' }}
              >
                {LINE_HEIGHT_OPTIONS.map((lh) => (
                  <button
                    key={lh}
                    type="button"
                    className="w-full px-3 py-1 text-left text-sm text-slate-700 hover:bg-slate-100"
                    onClick={() => { handleLineHeight(lh); setOpenMenu(null); }}
                  >
                    {lh} 倍
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 段前段后距 */}
          <ToolbarButton onClick={() => handleParagraphSpacing('before', '12px')} title="段前间距">
            <span className="text-xs">段前</span>
          </ToolbarButton>
          <ToolbarButton onClick={() => handleParagraphSpacing('after', '12px')} title="段后间距">
            <span className="text-xs">段后</span>
          </ToolbarButton>

          {/* 首行缩进 */}
          <ToolbarButton onClick={handleFirstLineIndent} title="首行缩进">
            <span className="text-xs">首行</span>
          </ToolbarButton>

          {/* 减少/增加缩进 */}
          <ToolbarButton onClick={handleIndentDecrease} title="减少缩进"><IndentDecrease size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleIndentIncrease} title="增加缩进"><IndentIncrease size={14} /></ToolbarButton>

          <ToolbarDivider />

          {/* 列表 */}
          <ToolbarButton onClick={handleBulletedList} title="项目符号"><List size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleNumberedList} title="编号列表"><ListOrdered size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleBlockquote} title="引用块"><Quote size={14} /></ToolbarButton>

          <ToolbarDivider />

          {/* 表格 */}
          <ToolbarButton onClick={() => setTableDialogOpen(true)} title="插入表格"><Table size={14} /></ToolbarButton>

          {/* 图片 */}
          <ToolbarButton onClick={() => setImageDialogOpen(true)} title="插入图片"><Image size={14} /></ToolbarButton>

          {/* 横线 */}
          <ToolbarButton onClick={insertHorizontalRule} title="插入横线"><Minus size={14} /></ToolbarButton>

          {/* 分页符 */}
          <ToolbarButton onClick={insertPageBreak} title="插入分页符">
            <span className="text-[10px]">分页</span>
          </ToolbarButton>

          {/* 日期 */}
          <ToolbarButton onClick={insertDate} title="插入日期">
            <span className="text-[10px]">日期</span>
          </ToolbarButton>

          {/* 字段 */}
          <ToolbarButton onClick={() => setFieldPanelOpen(true)} title="插入字段">
            <div className="flex items-center gap-0.5 text-xs">
              <FileText size={12} />
              字段
            </div>
          </ToolbarButton>

          <ToolbarDivider />

          {/* 撤销重做 */}
          <ToolbarButton onClick={handleUndo} title="撤销 (Ctrl+Z)"><Undo2 size={14} /></ToolbarButton>
          <ToolbarButton onClick={handleRedo} title="重做 (Ctrl+Y)"><Redo2 size={14} /></ToolbarButton>

          {/* 清除格式 */}
          <ToolbarButton onClick={handleRemoveFormat} title="清除格式"><RemoveFormatting size={14} /></ToolbarButton>

          {/* 格式刷 */}
          <ToolbarButton
            onClick={handleFormatBrush}
            title="格式刷"
            className={formatBrushActive ? 'bg-yellow-100 text-yellow-700' : ''}
          >
            <Paintbrush size={14} />
          </ToolbarButton>

          <ToolbarDivider />

          {/* 页码开关 */}
          <ToolbarButton
            onClick={togglePageNumber}
            title={pageNumberEnabled ? '关闭页码' : '开启页码'}
            className={pageNumberEnabled ? 'bg-blue-50 text-blue-600' : ''}
          >
            <div className="flex flex-col items-center gap-0.5">
              <FileText size={12} />
              <span className="text-[8px]">{pageNumberEnabled ? '页码开' : '页码关'}</span>
            </div>
          </ToolbarButton>

          {/* 打印 */}
          <ToolbarButton onClick={handlePrint} title="打印"><Printer size={14} /></ToolbarButton>

          {/* 导出图片 */}
          <ToolbarButton onClick={handleExportImage} title="导出图片"><Download size={14} /></ToolbarButton>

          {/* 查找 */}
          <ToolbarButton onClick={() => setFindDialogOpen(true)} title="查找替换"><Search size={14} /></ToolbarButton>
        </div>
      )}

      {/* 表格工具栏（选中表格时显示） */}
      {!readOnly && isInTable && (
        <div className="flex items-center gap-1 px-2 py-1 border-b border-slate-200 bg-blue-50 text-xs">
          <span className="text-slate-600 mr-2">表格：</span>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => insertRow('above')}>
            <Plus size={12} className="mr-1" />上方插入行
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => insertRow('below')}>
            <Plus size={12} className="mr-1" />下方插入行
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => insertColumn('left')}>
            <Plus size={12} className="mr-1" />左侧插入列
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => insertColumn('right')}>
            <Plus size={12} className="mr-1" />右侧插入列
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={deleteRow}>
            <Trash2 size={12} className="mr-1" />删除行
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={deleteColumn}>
            <Trash2 size={12} className="mr-1" />删除列
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={mergeCells}>
            <Merge size={12} className="mr-1" />合并
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={splitCell}>
            <SplitSquareHorizontal size={12} className="mr-1" />拆分
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2 text-red-600 hover:text-red-700" onClick={deleteTable}>
            <Trash2 size={12} className="mr-1" />删除表格
          </Button>
        </div>
      )}

      {/* 标尺 */}
      {showRuler && (
        <div
          className="bg-slate-50 border-b border-slate-200 border-l border-slate-200 flex items-end"
          style={{
            height: '20px',
            width: `${paperWidth}mm`,
            margin: '0 auto',
            paddingLeft: pageMargin.left,
            paddingRight: pageMargin.right,
            boxSizing: 'border-box',
            position: 'relative',
          }}
        >
          {/* 刻度 */}
          <div
            className="relative w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(to right, #cbd5e1 0, #cbd5e1 1px, transparent 1px, transparent 5mm),
                repeating-linear-gradient(to right, #94a3b8 0, #94a3b8 1px, transparent 1px, transparent 10mm)`,
              backgroundSize: '5mm 8px, 10mm 12px',
              backgroundRepeat: 'repeat-x',
              backgroundPosition: 'bottom',
            }}
          />
        </div>
      )}

      {/* 编辑区（A4 纸张容器） */}
      <div
        className={`flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-4 ${showGrid ? 'bg-slate-100' : ''}`}
        style={{
          minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
          backgroundImage: showGrid
            ? 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)'
            : 'none',
          backgroundSize: showGrid ? '20px 20px' : 'auto',
        }}
      >
        {readOnly && multiPage && pages ? (
          <div
            className="flex flex-col items-center mx-auto"
            style={{ gap: '20px' }}
          >
            {pages.map((pageHtml, idx) => (
              <div
                key={idx}
                className="bg-white shadow-lg relative"
                style={{
                  width: `${paperWidth}mm`,
                  minHeight: `${paperHeight}mm`,
                  padding: `${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left}`,
                  fontSize: '14px',
                  lineHeight: '1.8',
                  fontFamily: '"SimSun", "宋体", serif',
                  color: '#000',
                  boxSizing: 'border-box',
                  flexShrink: 0,
                  pageBreakAfter: 'always',
                }}
                dangerouslySetInnerHTML={{ __html: pageHtml }}
              />
            ))}
          </div>
        ) : (
          <div
            ref={editorRef}
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onInput={handleInput}
            onBlur={handleInput}
            data-placeholder={placeholder}
            className="mx-auto bg-white shadow-lg outline-none"
            style={{
              width: `${paperWidth}mm`,
              minHeight: `${paperHeight}mm`,
              padding: `${pageMargin.top} ${pageMargin.right} ${pageMargin.bottom} ${pageMargin.left}`,
              fontSize: '14px',
              lineHeight: '1.8',
              fontFamily: '"SimSun", "宋体", serif',
              color: '#000',
              boxSizing: 'border-box',
              caretColor: '#000',
            }}
          />
        )}
      </div>

      {/* 底部状态栏 */}
      <div className="flex items-center justify-between px-3 py-1 border-t border-slate-200 bg-slate-50 text-xs text-slate-500">
        <span>页数：1 / 1</span>
        <span>字符数：{charCount}  字数：{wordCount}</span>
        <span>纸张：{paperSize}</span>
      </div>

      {/* 字段侧边面板 */}
      {fieldPanelOpen && (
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
              ✕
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
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4">
              <Label className="w-20">行数</Label>
              <Input
                type="number"
                min={1}
                max={50}
                value={tableRows}
                onChange={(e) => setTableRows(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="flex items-center gap-4">
              <Label className="w-20">列数</Label>
              <Input
                type="number"
                min={1}
                max={20}
                value={tableCols}
                onChange={(e) => setTableCols(Math.max(1, Number(e.target.value)))}
              />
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
          <div className="space-y-4 py-4">
            <Label>图片 URL</Label>
            <Input
              placeholder="请输入图片地址"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <p className="text-xs text-slate-500">
              支持直接粘贴图片 URL 地址，或使用上传功能。
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImageDialogOpen(false)}>取消</Button>
            <Button onClick={insertImage} disabled={!imageUrl}>插入</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查找替换对话框 */}
      <Dialog open={findDialogOpen} onOpenChange={setFindDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>查找和替换</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <Label className="w-16 flex-shrink-0">查找内容</Label>
              <Input
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="输入要查找的文字"
              />
            </div>
            <div className="flex items-center gap-3">
              <Label className="w-16 flex-shrink-0">替换为</Label>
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
          <div className="space-y-4 py-4">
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
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Label className="text-xs">上边距</Label>
                <span className="text-xs text-slate-500">2.54cm</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">下边距</Label>
                <span className="text-xs text-slate-500">2.54cm</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">左边距</Label>
                <span className="text-xs text-slate-500">3.17cm</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">右边距</Label>
                <span className="text-xs text-slate-500">3.17cm</span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              <Settings size={12} className="inline mr-1" />
              更多页边距自定义功能开发中...
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPageSetupOpen(false)}>取消</Button>
            <Button onClick={() => setPageSetupOpen(false)}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ToolbarButton({
  children,
  onClick,
  title,
  className = '',
}: {
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      className={`h-7 px-2 flex items-center justify-center rounded hover:bg-slate-200 active:bg-slate-300 text-slate-700 transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-5 bg-slate-300 mx-1" />;
}
