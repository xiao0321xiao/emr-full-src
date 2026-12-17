import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Superscript as SupIcon,
  Subscript as SubIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  ListOrdered,
  List,
  Table as TableIcon,
  Image as ImageIcon,
  Stethoscope,
  Signature,
  Award,
  Undo2,
  Redo2,
  Search,
  Pilcrow,
  Type,
  Palette,
  Highlighter,
  Eraser,
  Omega,
  Printer,
  Settings,
  Eye,
  Edit3,
  Layout,
  Plus,
  Minus,
  Trash2,
  Merge,
  Split,
  X,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Checkbox } from '@client/src/components/ui/checkbox';

export interface DiagnosisOption {
  id: string;
  name: string;
  source: 'preset' | 'custom';
  department?: string;
}

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  editable?: boolean;
  className?: string;
  diagnosisOptions?: DiagnosisOption[];
  signatureImage?: string;
  signatureLabel?: string;
  emblemImage?: string;
  onNoSignature?: () => void;
  /** 是否显示 AI 写作入口（由页面根据 /api/ai/health 控制） */
  enableAi?: boolean;
  aiDocName?: string;
  aiPatient?: { name?: string; gender?: string; age?: string };
}

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px'];
const FONT_FAMILIES = [
  { label: '宋体', value: '"SimSun", "Songti SC", serif' },
  { label: '黑体', value: '"SimHei", "STHeiti", sans-serif' },
  { label: '楷体', value: '"KaiTi", "STKaiti", serif' },
  { label: '仿宋', value: '"FangSong", "STFangsong", serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
];

const LINE_HEIGHTS = ['1.0', '1.2', '1.5', '1.8', '2.0', '2.5', '3.0'];

const HEADING_STYLES = [
  { label: '正文', value: 'paragraph' },
  { label: '标题1', value: 'heading1' },
  { label: '标题2', value: 'heading2' },
  { label: '标题3', value: 'heading3' },
  { label: '引用', value: 'blockquote' },
];

const SYMBOLS = [
  'Ω', 'α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π',
  'σ', 'τ', 'φ', 'ω', '±', '×', '÷', '≤', '≥', '≠',
  '≈', '∞', '∠', '⊥', '∥', '△', '□', '○', '☆', '★',
  '→', '←', '↑', '↓', '↔', '⇐', '⇒', '⇔', '①', '②',
  '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '‰', '℃',
  '℉', '㎡', '㎎', '㎏', '㎜', '㎝', '㎞', '㏄', 'μ', '§',
  '¶', '№', '©', '®', '™', '✓', '✗', '✕', '※', '※',
];

/* ---------- Draggable Hook ---------- */

interface DraggableState {
  x: number;
  y: number;
  dragging: boolean;
}

function useDraggable(initialX = 0, initialY = 0) {
  const [pos, setPos] = useState<DraggableState>({ x: initialX, y: initialY, dragging: false });
  const startRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    startRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    setPos((p) => ({ ...p, dragging: true }));

    const onMove = (ev: MouseEvent) => {
      if (!startRef.current) return;
      const dx = ev.clientX - startRef.current.startX;
      const dy = ev.clientY - startRef.current.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const newX = Math.max(-Math.abs(startRef.current.origX + dx) + 100, Math.min(vw - 200, startRef.current.origX + dx));
      const newY = Math.max(0, Math.min(vh - 80, startRef.current.origY + dy));
      setPos({ x: newX, y: newY, dragging: true });
    };

    const onUp = () => {
      setPos((p) => ({ ...p, dragging: false }));
      startRef.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [pos.x, pos.y]);

  const reset = useCallback(() => {
    setPos({ x: 0, y: 0, dragging: false });
  }, []);

  return { pos, onMouseDown, reset };
}

/* ---------- Toolbar Primitives ---------- */

const ToolbarButton: React.FC<{
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md';
}> = ({ active, onClick, title, children, size = 'md' }) => (
  <button
    type="button"
    title={title}
    onMouseDown={(e) => { e.preventDefault(); onClick(); }}
    className={`rte-toolbar-btn ${
      size === 'sm' ? 'rte-toolbar-btn-sm' : ''
    } ${active ? 'rte-toolbar-btn-active' : ''}`}
  >
    {children}
  </button>
);

const ToolbarDivider: React.FC = () => (
  <div className="rte-toolbar-divider" />
);

const ToolbarSelect: React.FC<{
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[];
  title: string;
  width?: string;
}> = ({ value, onChange, options, title, width = '90px' }) => (
  <select
    className="rte-toolbar-select"
    title={title}
    style={{ width }}
    onMouseDown={(e) => e.stopPropagation()}
    value={value}
    onChange={(e) => { e.preventDefault(); onChange(e.target.value); }}
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

const ToolbarColorPicker: React.FC<{
  title: string;
  defaultValue?: string;
  onChange: (color: string) => void;
  icon: React.ReactNode;
}> = ({ title, defaultValue = '#000000', onChange, icon }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <button
      type="button"
      title={title}
      className="rte-toolbar-btn relative"
      onMouseDown={(e) => { e.preventDefault(); inputRef.current?.click(); }}
    >
      {icon}
      <input
        ref={inputRef}
        type="color"
        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        defaultValue={defaultValue}
        onInput={(e) => {
          onChange((e.target as HTMLInputElement).value);
        }}
      />
    </button>
  );
};

/* ---------- Draggable Modal ---------- */

interface DraggableModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: number;
  footer?: React.ReactNode;
}

const DraggableModal: React.FC<DraggableModalProps> = ({
  open, onClose, title, children, width = 440, footer,
}) => {
  const { pos, onMouseDown, reset } = useDraggable(0, 0);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 pt-20"
         onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        className="bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden"
        style={{
          width,
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          userSelect: pos.dragging ? 'none' : 'auto',
        }}
      >
        <div
          className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-move flex items-center justify-between"
          onMouseDown={onMouseDown}
        >
          <span className="text-sm font-medium text-slate-700">{title}</span>
          <button
            type="button"
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
            onClick={onClose}
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-auto" style={{ maxHeight: '60vh' }}>
          {children}
        </div>
        {footer && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- Main Component ---------- */

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = '开始书写...',
  editable = true,
  className = '',
  diagnosisOptions = [],
  signatureImage,
  signatureLabel,
  emblemImage,
  onNoSignature,
  enableAi = false,
  aiDocName = '',
  aiPatient,
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Image.configure({
        HTMLAttributes: { class: 'rich-doc-image' },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableCell.configure({
        HTMLAttributes: { class: 'rich-cell' },
      }),
      TableHeader.configure({
        HTMLAttributes: { class: 'rich-th' },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Subscript,
      Superscript,
    ],
    content: value || '',
    editable,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
  });

  // Dialog states
  const [diagOpen, setDiagOpen] = useState(false);
  const [diagSearch, setDiagSearch] = useState('');
  const [diagSelected, setDiagSelected] = useState<Set<string>>(new Set());

  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');

  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState('3');
  const [tableCols, setTableCols] = useState('3');

  const [symbolOpen, setSymbolOpen] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');

  const [marginOpen, setMarginOpen] = useState(false);
  const [pageMargin, setPageMargin] = useState('0');

  const [showMarks, setShowMarks] = useState(false);
  const [isEditable, setIsEditable] = useState(editable);

  // Heading / font / line-height current value states (display only)
  const [currentHeading, setCurrentHeading] = useState('paragraph');
  const [currentFont, setCurrentFont] = useState('');
  const [currentFontSize, setCurrentFontSize] = useState('');
  const [currentLineHeight, setCurrentLineHeight] = useState('1.8');

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor && editable !== editor.isEditable) {
      editor.setEditable(editable);
      setIsEditable(editable);
    }
  }, [editable, editor]);

  // Update toolbar state when selection changes
  useEffect(() => {
    if (!editor) return;
    const updateState = () => {
      if (editor.isActive('heading', { level: 1 })) setCurrentHeading('heading1');
      else if (editor.isActive('heading', { level: 2 })) setCurrentHeading('heading2');
      else if (editor.isActive('heading', { level: 3 })) setCurrentHeading('heading3');
      else if (editor.isActive('blockquote')) setCurrentHeading('blockquote');
      else setCurrentHeading('paragraph');

      const attrs = editor.getAttributes('textStyle');
      if (attrs.fontFamily) setCurrentFont(attrs.fontFamily);
      if (attrs.fontSize) setCurrentFontSize(attrs.fontSize);
      if (attrs.lineHeight) setCurrentLineHeight(attrs.lineHeight);
    };
    editor.on('selectionUpdate', updateState);
    editor.on('transaction', updateState);
    return () => {
      editor.off('selectionUpdate', updateState);
      editor.off('transaction', updateState);
    };
  }, [editor]);

  // Page margin effect
  useEffect(() => {
    const prose = document.querySelector('.rich-editor-content .ProseMirror') as HTMLElement | null;
    if (prose) {
      prose.style.padding = pageMargin;
    }
  }, [pageMargin, editor]);

  const filteredDiagnoses = useMemo(() => {
    if (!diagSearch.trim()) return diagnosisOptions.slice(0, 100);
    const q = diagSearch.trim().toLowerCase();
    return diagnosisOptions
      .filter((d) => d.name.toLowerCase().includes(q) || (d.department || '').includes(q))
      .slice(0, 200);
  }, [diagSearch, diagnosisOptions]);

  if (!editor) return null;

  /* ------ Handlers ------ */

  const insertImageBase64 = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        editor.chain().focus().setImage({ src: result }).run();
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleInsertTable = () => {
    const rows = Math.min(20, Math.max(1, parseInt(tableRows, 10) || 3));
    const cols = Math.min(10, Math.max(1, parseInt(tableCols, 10) || 3));
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
    setTableDialogOpen(false);
  };

  const setFontSize = (size: string) => {
    setCurrentFontSize(size);
    editor.chain().focus().setMark('textStyle', { fontSize: size }).run();
  };

  const setFontFamily = (family: string) => {
    setCurrentFont(family);
    editor.chain().focus().setMark('textStyle', { fontFamily: family }).run();
  };

  const setLineHeight = (lh: string) => {
    setCurrentLineHeight(lh);
    editor.chain().focus().setMark('textStyle', { lineHeight: lh }).run();
  };

  const setHeading = (h: string) => {
    setCurrentHeading(h);
    const chain = editor.chain().focus();
    if (h === 'paragraph') chain.setParagraph();
    else if (h === 'heading1') chain.toggleHeading({ level: 1 });
    else if (h === 'heading2') chain.toggleHeading({ level: 2 });
    else if (h === 'heading3') chain.toggleHeading({ level: 3 });
    else if (h === 'blockquote') chain.toggleBlockquote();
    chain.run();
  };

  const handleInsertDiagnosis = () => {
    if (diagSelected.size === 0) return;
    const sorted = diagnosisOptions.filter((d) => diagSelected.has(d.id));
    const text = sorted.map((d, i) => `${i + 1}. ${d.name}`).join('\n');
    editor.chain().focus().insertContent(`<p>${text.replace(/\n/g, '<br>')}</p>`).run();
    setDiagOpen(false);
    setDiagSelected(new Set());
    setDiagSearch('');
  };

  const handleInsertSignature = () => {
    if (!signatureImage) {
      onNoSignature?.();
      return;
    }
    editor.chain().focus().setImage({ src: signatureImage, alt: signatureLabel || '医师签名' }).run();
  };

  const handleInsertEmblem = () => {
    if (!emblemImage) return;
    editor.chain().focus().setImage({ src: emblemImage, alt: '院徽' }).run();
  };

  const toggleDiag = (id: string) => {
    const next = new Set(diagSelected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDiagSelected(next);
  };

  const handleHighlight = (color: string) => {
    editor.chain().focus().toggleHighlight({ color }).run();
  };

  const handleToggleEditable = () => {
    const next = !isEditable;
    setIsEditable(next);
    editor.setEditable(next);
  };

  const handleFind = () => {
    if (!findQuery) return;
    // Use tiptap find via commands - simple scroll to first match
    const found = (editor.chain().focus() as any).find(findQuery);
    // find returns a chain, we just run it
    try {
      found.run();
    } catch {
      // find might not be available; fall back to text search
      const text = editor.getText();
      const idx = text.indexOf(findQuery);
      if (idx >= 0) {
        editor.commands.setTextSelection({ from: idx + 1, to: idx + 1 + findQuery.length });
      }
    }
  };

  const handleReplace = () => {
    if (!findQuery) return;
    // Simple replace: find first and replace
    const { state } = editor;
    const docText = state.doc.textBetween(0, state.doc.content.size);
    const from = docText.indexOf(findQuery);
    if (from >= 0) {
      editor
        .chain()
        .focus()
        .setTextSelection({ from: from + 1, to: from + 1 + findQuery.length })
        .insertContent(replaceQuery)
        .run();
    }
  };

  const handleReplaceAll = () => {
    if (!findQuery) return;
    const { state } = editor;
    const docText = state.doc.textBetween(0, state.doc.content.size);
    if (docText.indexOf(findQuery) === -1) return;
    // Do a loop of find + replace
    let count = 0;
    const maxIter = 1000;
    const chain = editor.chain().focus();
    let currentText = editor.getText();
    while (currentText.includes(findQuery) && count < maxIter) {
      const idx = currentText.indexOf(findQuery);
      editor.commands.setTextSelection({ from: idx + 1, to: idx + 1 + findQuery.length });
      editor.commands.insertContent(replaceQuery);
      currentText = editor.getText();
      count += 1;
    }
    void chain;
  };

  const insertSymbol = (sym: string) => {
    editor.chain().focus().insertContent(sym).run();
  };

  const handleAiGenerate = async () => {
    const p = aiPrompt.trim();
    if (!p || aiLoading) return;
    setAiLoading(true);
    setAiResult('');
    try {
      const { from, to } = editor.state.selection;
      const selected = editor.state.doc.textBetween(from, to, '\n').trim();
      const docText = editor.getText().slice(0, 5000);
      const patientLine = aiPatient
        ? `患者：${aiPatient.name || '未填写'}，${aiPatient.gender || ''}，${aiPatient.age || ''}`.trim()
        : '';
      const system = [
        '你是医院电子病历写作助手。只输出可直接写入病历正文的中文内容，不要输出解释、前言、Markdown 代码围栏或“以下是”之类的话。',
        '保持病历书写的客观、简洁、规范；不得编造未提供的检查结果、诊断或用药；不确定的内容用“待补充”。',
      ].join('\n');
      const user = [
        aiDocName ? `当前文书：${aiDocName}` : '',
        patientLine,
        selected ? `选中内容：\n${selected}` : '',
        `现有正文（供上下文参考）：\n${docText}`,
        `写作要求：${p}`,
      ].filter(Boolean).join('\n\n');
      const res = await aiChat({ system, messages: [{ role: 'user', content: user }], temperature: 0.25, maxTokens: 2000 });
      const reply = cleanDocMarkdown(stripThink(res.reply || ''));
      if (!reply) throw new Error('AI 未返回内容');
      setAiResult(reply);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'AI 生成失败，请检查本地模型是否启动');
    } finally {
      setAiLoading(false);
    }
  };

  const insertAiResult = () => {
    const text = aiResult.trim();
    if (!text) return;
    const html = text.split(/\n+/).map((line) => `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('');
    editor.chain().focus().insertContent(html).run();
    setAiOpen(false);
    setAiPrompt('');
    setAiResult('');
  };

  const handlePrint = () => {
    const contentHtml = editor.getHTML();
    const host = document.createElement('iframe');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText =
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';
    document.body.appendChild(host);

    const win = host.contentWindow;
    if (!win) {
      host.remove();
      return;
    }

    const doc = win.document;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${aiDocName || '病历文书'}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm 18mm; }
        html, body { margin: 0; padding: 0; background: #fff; }
        body { color: #000; font-family: "SimSun", "宋体", serif; font-size: 14pt; line-height: 1.8; }
        .print-doc { width: 100%; }
        .print-doc p { margin: 0 0 0.6em; text-indent: 2em; }
        .print-doc h1, .print-doc h2, .print-doc h3 { text-align: center; margin: 0.5em 0; }
        .print-doc table { width: 100%; border-collapse: collapse; }
        .print-doc td, .print-doc th { border: 1px solid #000; padding: 4px 6px; }
        .print-doc img { max-width: 100%; height: auto; }
        .print-doc .is-empty::before { content: none; }
        .print-doc * { color: #000 !important; background: transparent !important; }
        .print-doc hr { border: 0; border-top: 1px solid #000; }
      </style></head><body><div class="print-doc">${contentHtml}</div></body></html>`);
    doc.close();

    const doPrint = () => {
      try {
        win.focus();
        win.print();
      } finally {
        window.setTimeout(() => host.remove(), 1200);
      }
    };
    if (doc.readyState === 'complete') {
      window.setTimeout(doPrint, 120);
    } else {
      host.onload = () => window.setTimeout(doPrint, 80);
    }
  };

  const handleIndentIncrease = () => {
    // Try list indent first; for paragraph, use textStyle margin-left
    if (editor.isActive('listItem')) {
      editor.chain().focus().sinkListItem('listItem').run();
    } else {
      // Use setMark with textStyle and paddingLeft as fallback
      const attrs = editor.getAttributes('textStyle');
      const currentIndent = attrs.marginLeft ? parseInt(attrs.marginLeft, 10) : 0;
      const newIndent = Math.min(200, currentIndent + 28);
      editor.chain().focus().setMark('textStyle', { marginLeft: `${newIndent}px` }).run();
    }
  };

  const handleIndentDecrease = () => {
    if (editor.isActive('listItem')) {
      editor.chain().focus().liftListItem('listItem').run();
    } else {
      const attrs = editor.getAttributes('textStyle');
      const currentIndent = attrs.marginLeft ? parseInt(attrs.marginLeft, 10) : 0;
      const newIndent = Math.max(0, currentIndent - 28);
      if (newIndent === 0) {
        (editor.chain().focus() as any).removeMark('textStyle', 'marginLeft').run();
      } else {
        editor.chain().focus().setMark('textStyle', { marginLeft: `${newIndent}px` }).run();
      }
    }
  };

  /* ------ Render ------ */

  return (
    <div className={`rich-editor-wrapper rte-wrapper ${className}`}>
      {editable && (
        <div className="rte-toolbar-container" data-edit-only="true">
          {/* Row 1 */}
          <div className="rte-toolbar-row">
            <ToolbarButton
              active={showMarks}
              title="显示/隐藏编辑标记"
              onClick={() => {
                setShowMarks((s) => !s);
                document.querySelector('.rte-wrapper')?.classList.toggle('rte-show-marks');
              }}
            >
              <Pilcrow className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarSelect
              value={currentHeading}
              onChange={setHeading}
              options={HEADING_STYLES}
              title="样式"
              width="80px"
            />

            <ToolbarSelect
              value={currentFont || ''}
              onChange={setFontFamily}
              options={[
                { label: '字体', value: '' },
                ...FONT_FAMILIES.map((f) => ({ label: f.label, value: f.value })),
              ]}
              title="字体"
              width="90px"
            />

            <ToolbarSelect
              value={currentFontSize || ''}
              onChange={setFontSize}
              options={[
                { label: '字号', value: '' },
                ...FONT_SIZES.map((s) => ({ label: s, value: s })),
              ]}
              title="字号"
              width="72px"
            />

            <ToolbarDivider />

            <ToolbarButton
              active={editor.isActive('bold')}
              title="加粗"
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive('italic')}
              title="斜体"
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive('underline')}
              title="下划线"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            >
              <UnderlineIcon className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive('strike')}
              title="删除线"
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarButton
              active={editor.isActive('superscript')}
              title="上标"
              onClick={() => editor.chain().focus().toggleSuperscript().run()}
            >
              <SupIcon className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive('subscript')}
              title="下标"
              onClick={() => editor.chain().focus().toggleSubscript().run()}
            >
              <SubIcon className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarColorPicker
              title="文字颜色"
              defaultValue="#000000"
              onChange={(c) => editor.chain().focus().setColor(c).run()}
              icon={<Type className="w-4 h-4" />}
            />
            <ToolbarColorPicker
              title="背景色"
              defaultValue="#fef08a"
              onChange={handleHighlight}
              icon={<Highlighter className="w-4 h-4" />}
            />

            <ToolbarButton
              title="清除格式"
              onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
            >
              <Eraser className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarButton
              title="查找替换"
              onClick={() => setFindOpen(true)}
            >
              <Search className="w-4 h-4" />
            </ToolbarButton>

            {enableAi && (
              <ToolbarButton
                title="AI 写作"
                onClick={() => { setAiResult(''); setAiOpen(true); }}
              >
                <Sparkles className="w-4 h-4" />
              </ToolbarButton>
            )}
          </div>

          {/* Row 2 */}
          <div className="rte-toolbar-row rte-toolbar-row-2">
            <ToolbarButton
              active={editor.isActive({ textAlign: 'left' })}
              title="左对齐"
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
            >
              <AlignLeft className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive({ textAlign: 'center' })}
              title="居中"
              onClick={() => editor.chain().focus().setTextAlign('center').run()}
            >
              <AlignCenter className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive({ textAlign: 'right' })}
              title="右对齐"
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
            >
              <AlignRight className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive({ textAlign: 'justify' })}
              title="两端对齐"
              onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            >
              <AlignJustify className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarButton
              title="减少缩进"
              onClick={handleIndentDecrease}
            >
              <IndentDecrease className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="增加缩进"
              onClick={handleIndentIncrease}
            >
              <IndentIncrease className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarSelect
              value={currentLineHeight || '1.8'}
              onChange={setLineHeight}
              options={LINE_HEIGHTS.map((l) => ({ label: l, value: l }))}
              title="行距"
              width="64px"
            />

            <ToolbarDivider />

            <ToolbarButton
              active={editor.isActive('orderedList')}
              title="有序列表"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive('bulletList')}
              title="无序列表"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarButton title="插入表格" onClick={() => setTableDialogOpen(true)}>
              <TableIcon className="w-4 h-4" />
            </ToolbarButton>
            {editor.isActive('table') && (
              <div className="flex items-center gap-0.5 ml-0.5">
                <ToolbarButton size="sm" title="上方插入行" onClick={() => editor.chain().focus().addRowBefore().run()}>
                  <Plus className="w-3 h-3" />↑
                </ToolbarButton>
                <ToolbarButton size="sm" title="下方插入行" onClick={() => editor.chain().focus().addRowAfter().run()}>
                  <Plus className="w-3 h-3" />↓
                </ToolbarButton>
                <ToolbarButton size="sm" title="左侧插入列" onClick={() => editor.chain().focus().addColumnBefore().run()}>
                  ←<Plus className="w-3 h-3" />
                </ToolbarButton>
                <ToolbarButton size="sm" title="右侧插入列" onClick={() => editor.chain().focus().addColumnAfter().run()}>
                  <Plus className="w-3 h-3" />→
                </ToolbarButton>
                <ToolbarButton size="sm" title="删除行" onClick={() => editor.chain().focus().deleteRow().run()}>
                  <Trash2 className="w-3 h-3" />行
                </ToolbarButton>
                <ToolbarButton size="sm" title="删除列" onClick={() => editor.chain().focus().deleteColumn().run()}>
                  <Trash2 className="w-3 h-3" />列
                </ToolbarButton>
                <ToolbarButton size="sm" title="合并单元格" onClick={() => {
                  try { editor.chain().focus().mergeCells().run(); } catch { /* noop */ }
                }}>
                  <Merge className="w-3 h-3" />
                </ToolbarButton>
                <ToolbarButton size="sm" title="拆分单元格" onClick={() => {
                  try { editor.chain().focus().splitCell().run(); } catch { /* noop */ }
                }}>
                  <Split className="w-3 h-3" />
                </ToolbarButton>
              </div>
            )}

            <ToolbarButton title="插入符号" onClick={() => setSymbolOpen(true)}>
              <Omega className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarButton title="插入图片" onClick={insertImageBase64}>
              <ImageIcon className="w-4 h-4" />
            </ToolbarButton>
            {diagnosisOptions.length > 0 && (
              <ToolbarButton title="插入诊断" onClick={() => setDiagOpen(true)}>
                <Stethoscope className="w-4 h-4" />
              </ToolbarButton>
            )}
            {signatureImage !== undefined && (
              <ToolbarButton
                title={signatureImage ? '插入医师签名' : '该医师未上传签名'}
                onClick={handleInsertSignature}
              >
                <Signature className="w-4 h-4" />
              </ToolbarButton>
            )}
            {emblemImage && (
              <ToolbarButton title="插入院徽" onClick={handleInsertEmblem}>
                <Award className="w-4 h-4" />
              </ToolbarButton>
            )}

            <ToolbarDivider />

            <ToolbarButton
              title="撤销"
              onClick={() => editor.chain().focus().undo().run()}
            >
              <Undo2 className="w-4 h-4" />
            </ToolbarButton>
            <ToolbarButton
              title="重做"
              onClick={() => editor.chain().focus().redo().run()}
            >
              <Redo2 className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarButton
              active={isEditable}
              title={isEditable ? '编辑态（点击切换只读）' : '只读态（点击切换编辑）'}
              onClick={handleToggleEditable}
            >
              {isEditable ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </ToolbarButton>

            <ToolbarButton title="页边距设置" onClick={() => setMarginOpen(true)}>
              <Layout className="w-4 h-4" />
            </ToolbarButton>

            <ToolbarButton title="打印预览" onClick={handlePrint}>
              <Printer className="w-4 h-4" />
            </ToolbarButton>
          </div>
        </div>
      )}
      <div className="rich-editor-content">
        <EditorContent editor={editor} />
      </div>

      {/* Diagnosis Dialog (kept using shadcn Dialog, but also draggable via wrapper) */}
      {diagnosisOptions.length > 0 && (
        <DraggableModal
          open={diagOpen}
          onClose={() => setDiagOpen(false)}
          title="插入诊断"
          width={560}
          footer={
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">已选 {diagSelected.size} 项</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setDiagOpen(false)}>
                  取消
                </Button>
                <Button size="sm" onClick={handleInsertDiagnosis} disabled={diagSelected.size === 0}>
                  插入
                </Button>
              </div>
            </div>
          }
        >
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索诊断名称或科室..."
              value={diagSearch}
              onChange={(e) => setDiagSearch(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto border border-slate-200 rounded-md max-h-80">
            {filteredDiagnoses.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">无匹配诊断</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredDiagnoses.map((d) => (
                  <label
                    key={d.id}
                    className="flex items-start gap-3 px-3 py-2 hover:bg-slate-50 cursor-pointer"
                  >
                    <Checkbox
                      checked={diagSelected.has(d.id)}
                      onCheckedChange={() => toggleDiag(d.id)}
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-800">{d.name}</div>
                      <div className="text-xs text-slate-400">
                        {d.department || '通用'}
                        {d.source === 'custom' && ' · 自定义'}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </DraggableModal>
      )}

      {/* Find & Replace Dialog */}
      <DraggableModal
        open={findOpen}
        onClose={() => setFindOpen(false)}
        title="查找和替换"
        width={420}
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">查找内容</label>
            <Input
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              placeholder="输入要查找的文本"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">替换为</label>
            <Input
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              placeholder="输入替换文本"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={handleFind}>
              查找下一个
            </Button>
            <Button size="sm" variant="outline" onClick={handleReplace}>
              替换
            </Button>
            <Button size="sm" onClick={handleReplaceAll}>
              全部替换
            </Button>
          </div>
          <p className="text-xs text-slate-400 pt-1">
            提示：查找基于纯文本匹配，不区分样式。
          </p>
        </div>
      </DraggableModal>

      {/* Insert Table Dialog */}
      <DraggableModal
        open={tableDialogOpen}
        onClose={() => setTableDialogOpen(false)}
        title="插入表格"
        width={360}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setTableDialogOpen(false)}>
              取消
            </Button>
            <Button size="sm" onClick={handleInsertTable}>
              插入
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">行数</label>
            <Input
              type="number"
              min={1}
              max={20}
              value={tableRows}
              onChange={(e) => setTableRows(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">列数</label>
            <Input
              type="number"
              min={1}
              max={10}
              value={tableCols}
              onChange={(e) => setTableCols(e.target.value)}
            />
          </div>
        </div>
      </DraggableModal>

      {/* Symbol Panel */}
      <DraggableModal
        open={symbolOpen}
        onClose={() => setSymbolOpen(false)}
        title="符号"
        width={440}
      >
        <div className="grid grid-cols-10 gap-1">
          {SYMBOLS.map((s, i) => (
            <button
              key={i}
              type="button"
              className="h-9 flex items-center justify-center border border-slate-200 rounded hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 text-base font-serif transition-colors"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                insertSymbol(s);
                setSymbolOpen(false);
              }}
              title={s}
            >
              {s}
            </button>
          ))}
        </div>
      </DraggableModal>

      {/* AI 写作对话框 */}
      {enableAi && (
        <DraggableModal
          open={aiOpen}
          onClose={() => { if (!aiLoading) setAiOpen(false); }}
          title="AI 写作"
          width={560}
          footer={
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">生成结果只会插入当前光标处，不会自动保存</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setAiOpen(false)} disabled={aiLoading}>
                  取消
                </Button>
                <Button size="sm" onClick={handleAiGenerate} disabled={aiLoading || !aiPrompt.trim()}>
                  {aiLoading ? '生成中…' : aiResult ? '重新生成' : '生成'}
                </Button>
                {aiResult && (
                  <Button size="sm" onClick={insertAiResult}>插入正文</Button>
                )}
              </div>
            </div>
          }
        >
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">写作要求</label>
              <textarea
                className="w-full h-24 text-sm px-2.5 py-2 border border-slate-200 rounded focus:outline-none focus:border-blue-400 resize-none"
                placeholder="例如：根据现有病史补写今天的日常病程记录，包含主观感受、查体、处理意见"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                autoFocus
              />
            </div>
            {aiResult && (
              <div>
                <label className="block text-xs text-slate-500 mb-1">生成预览</label>
                <div className="max-h-64 overflow-auto border border-slate-200 rounded p-3 text-sm text-slate-700 whitespace-pre-wrap bg-slate-50">
                  {aiResult}
                </div>
              </div>
            )}
            <p className="text-xs text-slate-400">
              AI 内容为辅助草稿，插入后请医师核对修改再保存。
            </p>
          </div>
        </DraggableModal>
      )}

      {/* Page Margin Dialog */}
      <DraggableModal
        open={marginOpen}
        onClose={() => setMarginOpen(false)}
        title="页边距设置"
        width={380}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setMarginOpen(false)}>
              关闭
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">页边距</label>
            <div className="flex gap-2">
              <select
                className="flex-1 text-sm px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:border-blue-400"
                value={pageMargin}
                onChange={(e) => setPageMargin(e.target.value)}
              >
                <option value="10mm">窄 (10mm)</option>
                <option value="15mm">普通 (15mm)</option>
                <option value="20mm">宽 (20mm)</option>
                <option value="25mm">特宽 (25mm)</option>
                <option value="30mm">超宽 (30mm)</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            设置编辑器内容区域的内边距，影响打印效果。
          </p>
        </div>
      </DraggableModal>
    </div>
  );
};

export default RichTextEditor;
