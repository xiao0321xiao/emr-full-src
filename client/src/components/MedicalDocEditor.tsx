import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Undo2, Redo2, Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Superscript as SupIcon, Subscript as SubIcon, AlignLeft, AlignCenter,
  AlignRight, AlignJustify, IndentIncrease, IndentDecrease, List, ListOrdered,
  Table as TableIcon, Image as ImageIcon, Link2, Minus, CalendarDays,
  SquareCheck, Omega, Eraser, Printer, Maximize2, Minimize2, PanelLeft,
  ZoomIn, ZoomOut, Type, Highlighter, Pilcrow, FileText, X, Search,
} from 'lucide-react';
import { DOC_STYLES } from '@client/src/utils/doc-template-html';
import './MedicalDocEditor.css';

interface MedicalDocEditorProps {
  value: string;
  onChange: (html: string) => void;
  docName?: string;
  editable?: boolean;
  className?: string;
}

const FONT_FAMILIES = [
  { label: '宋体', value: 'SimSun' },
  { label: '黑体', value: 'SimHei' },
  { label: '楷体', value: 'KaiTi' },
  { label: '仿宋', value: 'FangSong' },
  { label: '微软雅黑', value: 'Microsoft YaHei' },
];

const FONT_SIZES = [
  { label: '小五', value: '1' },
  { label: '五号', value: '2' },
  { label: '小四', value: '3' },
  { label: '四号', value: '4' },
  { label: '三号', value: '5' },
  { label: '二号', value: '6' },
  { label: '一号', value: '7' },
];

const HEADING_STYLES = [
  { label: '正文', value: 'p' },
  { label: '标题一', value: 'h1' },
  { label: '标题二', value: 'h2' },
  { label: '标题三', value: 'h3' },
];

const LINE_HEIGHTS = ['1.2', '1.5', '1.7', '1.8', '2.0', '2.2', '2.5'];
const SYMBOLS = ['Ω', 'α', 'β', 'γ', 'δ', 'μ', 'π', 'σ', '±', '×', '÷', '≤', '≥', '≠', '≈', '∞', '℃', '‰', '①', '②', '③', '④', '⑤', '√', '∠', '⊥', '△', '□', '○', '★', '→', '←', '↑', '↓', '※', '§', '№'];

const stripStyleTags = (html: string) => String(html || '').replace(/<style[\s\S]*?<\/style>/gi, '');

const TButton: React.FC<{
  title: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}> = ({ title, onClick, active, children }) => (
  <button
    type="button"
    title={title}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={`mde-btn${active ? ' mde-btn-active' : ''}`}
  >
    {children}
  </button>
);

const TSelect: React.FC<{
  title: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ label: string; value: string }>;
  width?: number;
  /* 下拉打开前先记下当前选区：原生 select 一按下就会把正文里的选区抢走，
     不提前保存的话，选完字号再执行命令时选区已经没了，效果等于没改 */
  onOpen?: () => void;
}> = ({ title, value, onChange, options, width = 84, onOpen }) => (
  <select
    title={title}
    className="mde-select"
    style={{ width }}
    value={value}
    onMouseDown={(e) => { e.stopPropagation(); onOpen?.(); }}

    onChange={(e) => onChange(e.target.value)}
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

const MedicalDocEditor: React.FC<MedicalDocEditorProps> = ({
  value,
  onChange,
  docName = '',
  editable = true,
  className = '',
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [symbolOpen, setSymbolOpen] = useState(false);
  const [fontSize, setFontSize] = useState('3');
  const [fontFamily, setFontFamily] = useState('SimSun');
  const [heading, setHeading] = useState('p');
  const [lineHeight, setLineHeight] = useState('1.8');
  const [stats, setStats] = useState({ words: 0, pages: 1 });
  const [headings, setHeadings] = useState<Array<{ text: string; level: number; index: number }>>([]);

  const syncFromProp = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    const raw = stripStyleTags(value || '');
    const next = raw.includes('doc-full-document') ? raw : `<div class="doc-full-document">${raw || '<p><br></p>'}</div>`;
    if (el.innerHTML !== next) el.innerHTML = next;
  }, [value]);

  useEffect(() => {
    if (!focused) syncFromProp();
  }, [focused, syncFromProp]);

  const refreshStats = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    const text = (el.innerText || '').replace(/\s+/g, '');
    const doc = el.querySelector('.doc-full-document') as HTMLElement | null;
    const height = doc?.scrollHeight || el.scrollHeight || 1123;
    const pages = Math.max(1, Math.ceil(height / 1123));
    setStats({ words: text.length, pages });

    const nodes = Array.from(
      el.querySelectorAll<HTMLElement>('.doc-section-title, h1, h2, h3')
    ).filter((n) => (n.innerText || '').trim());
    setHeadings(nodes.map((n, index) => ({
      text: (n.innerText || '').trim(),
      level: n.tagName === 'H1' ? 1 : n.tagName === 'H2' ? 2 : 3,
      index,
    })));
  }, []);

  useEffect(() => {
    const t = window.setTimeout(refreshStats, 120);
    return () => window.clearTimeout(t);
  }, [value, refreshStats]);

  const emit = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    onChange(el.innerHTML);
    refreshStats();
  }, [onChange, refreshStats]);

  /* 记住最后一次有效选区：点工具栏/下拉会让正文丢选区，改字体、字号、行距前先把它还原。
     以前只有按钮用了 mousedown preventDefault，原生 select 拉不出菜单没法拦，
     于是选完字号再执行命令时选区已塌陷，文字看着完全没变。 */
  const selRef = useRef<Range | null>(null);

  const saveSelection = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const r = sel.getRangeAt(0);
    if (el.contains(r.commonAncestorContainer)) selRef.current = r.cloneRange();
  }, []);

  const restoreSelection = useCallback((): boolean => {
    const el = pageRef.current;
    if (!el) return false;
    const sel = window.getSelection();
    if (!sel) return false;
    const liveInside = sel.rangeCount > 0 && !!sel.anchorNode && el.contains(sel.anchorNode);
    const liveSelection = liveInside && !sel.isCollapsed;
    if (!liveSelection && selRef.current && el.contains(selRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(selRef.current);
      return true;
    }
    return liveSelection;
  }, []);

  const exec = useCallback((cmd: string, val?: string) => {
    pageRef.current?.focus();
    try {
      restoreSelection();
      document.execCommand('styleWithCSS', false, 'true');
      document.execCommand(cmd, false, val);
      saveSelection();
    } catch {
      /* noop */
    }
    emit();
  }, [emit, restoreSelection, saveSelection]);

  const applyBlockStyle = useCallback((prop: string, val: string) => {
    const el = pageRef.current;
    if (!el) return;
    el.focus();
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    let node: Node | null = range.startContainer;
    while (node && node !== el && !(node instanceof HTMLElement && /^(P|DIV|LI|H1|H2|H3|TD|TH)$/.test(node.tagName))) {
      node = node.parentNode;
    }
    const block = node instanceof HTMLElement ? node : null;
    if (block) {
      (block.style as any)[prop] = val;
      saveSelection();
      emit();
    }
  }, [emit, restoreSelection, saveSelection]);

  const insertHtml = useCallback((html: string) => {
    pageRef.current?.focus();
    try {
      document.execCommand('insertHTML', false, html);
    } catch {
      /* noop */
    }
    emit();
  }, [emit]);

  const handlePrint = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    const host = document.createElement('iframe');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';
    document.body.appendChild(host);
    const win = host.contentWindow;
    if (!win) { host.remove(); return; }
    const doc = win.document;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      ${DOC_STYLES}
      @page { size: A4 portrait; margin: 0; }
      html, body { margin: 0; padding: 0; background: #fff; }
      .doc-full-document { width: 210mm !important; min-height: 0 !important; margin: 0 !important; padding: 16mm 15mm !important; box-shadow: none !important; }
      .doc-page-break { page-break-after: always; break-after: page; }
      table { border-collapse: collapse; }
      th, td { border: 1px solid #000; }
    </style></head><body>${el.innerHTML}</body></html>`);
    doc.close();
    const run = () => { try { win.focus(); win.print(); } finally { window.setTimeout(() => host.remove(), 1200); } };
    if (doc.readyState === 'complete') window.setTimeout(run, 180);
    else host.onload = () => window.setTimeout(run, 100);
  }, []);

  const insertTable = useCallback(() => {
    const rows = 3; const cols = 3;
    const cells = Array.from({ length: rows }, () => `<tr>${Array.from({ length: cols }, () => '<td><br></td>').join('')}</tr>`).join('');
    insertHtml(`<table style="width:100%;border-collapse:collapse;margin:8px 0"><tbody>${cells}</tbody></table><p><br></p>`);
  }, [insertHtml]);

  const insertImage = useCallback((file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => insertHtml(`<img src="${reader.result}" style="max-width:100%;height:auto" />`);
    reader.readAsDataURL(file);
  }, [insertHtml]);

  const insertLink = useCallback(() => {
    const url = window.prompt('请输入链接地址', 'https://');
    if (!url) return;
    insertHtml(`<a href="${url}" target="_blank" rel="noreferrer">${url}</a>`);
  }, [insertHtml]);

  const insertDate = useCallback(() => {
    const d = new Date();
    const text = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    insertHtml(text);
  }, [insertHtml]);

  const insertCheckbox = useCallback(() => {
    insertHtml('<label contenteditable="false" style="display:inline-flex;align-items:center;gap:4px"><input type="checkbox" /> 同意</label>&nbsp;&nbsp;');
  }, [insertHtml]);

  const insertPageBreak = useCallback(() => {
    insertHtml('<div class="doc-page-break" contenteditable="false"><br></div><p><br></p>');
  }, [insertHtml]);

  const scrollToHeading = useCallback((index: number) => {
    const el = pageRef.current;
    if (!el) return;
    const nodes = el.querySelectorAll<HTMLElement>('.doc-section-title, h1, h2, h3');
    nodes[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const pageStyle = useMemo(() => ({ zoom: `${zoom}%` } as React.CSSProperties), [zoom]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`medical-doc-editor${fullscreen ? ' mde-fullscreen' : ''} ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: DOC_STYLES }} />

      {editable && (
        <div className="mde-toolbar">
          <div className="mde-toolbar-left">
            <TButton title="撤销" onClick={() => exec('undo')}><Undo2 size={16} /></TButton>
            <TButton title="重做" onClick={() => exec('redo')}><Redo2 size={16} /></TButton>
            <span className="mde-sep" />
            <TSelect title="段落样式" value={heading} width={84}
              options={HEADING_STYLES} onOpen={saveSelection}
              onChange={(v) => { setHeading(v); exec('formatBlock', `<${v}>`); }} />
            <span className="mde-sep" />
            <TSelect title="字体" value={fontFamily} width={92}
              options={FONT_FAMILIES} onOpen={saveSelection}
              onChange={(v) => { setFontFamily(v); exec('fontName', v); }} />
            <TSelect title="字号" value={fontSize} width={72}
              options={FONT_SIZES} onOpen={saveSelection}
              onChange={(v) => { setFontSize(v); exec('fontSize', v); }} />
            <span className="mde-sep" />
            <TButton title="加粗" onClick={() => exec('bold')}><Bold size={16} /></TButton>
            <TButton title="斜体" onClick={() => exec('italic')}><Italic size={16} /></TButton>
            <TButton title="下划线" onClick={() => exec('underline')}><UnderlineIcon size={16} /></TButton>
            <TButton title="删除线" onClick={() => exec('strikeThrough')}><Strikethrough size={16} /></TButton>
            <TButton title="上标" onClick={() => exec('superscript')}><SupIcon size={16} /></TButton>
            <TButton title="下标" onClick={() => exec('subscript')}><SubIcon size={16} /></TButton>
            <span className="mde-sep" />
            <label className="mde-color" title="文字颜色">
              <Type size={15} />
              <input type="color" defaultValue="#000000" onChange={(e) => exec('foreColor', e.target.value)} />
            </label>
            <label className="mde-color" title="背景颜色">
              <Highlighter size={15} />
              <input type="color" defaultValue="#fef08a" onChange={(e) => exec('hiliteColor', e.target.value)} />
            </label>
            <TButton title="清除格式" onClick={() => exec('removeFormat')}><Eraser size={16} /></TButton>

            <span className="mde-sep" />
            <TButton title="左对齐" onClick={() => exec('justifyLeft')}><AlignLeft size={16} /></TButton>
            <TButton title="居中" onClick={() => exec('justifyCenter')}><AlignCenter size={16} /></TButton>
            <TButton title="右对齐" onClick={() => exec('justifyRight')}><AlignRight size={16} /></TButton>
            <TButton title="两端对齐" onClick={() => exec('justifyFull')}><AlignJustify size={16} /></TButton>
            <TButton title="减少缩进" onClick={() => exec('outdent')}><IndentDecrease size={16} /></TButton>
            <TButton title="增加缩进" onClick={() => exec('indent')}><IndentIncrease size={16} /></TButton>
            <TSelect title="行距" value={lineHeight} width={64}
              options={LINE_HEIGHTS.map((l) => ({ label: l, value: l }))} onOpen={saveSelection}
              onChange={(v) => { setLineHeight(v); applyBlockStyle('lineHeight', v); }} />

            <span className="mde-sep" />
            <TButton title="有序列表" onClick={() => exec('insertOrderedList')}><ListOrdered size={16} /></TButton>
            <TButton title="无序列表" onClick={() => exec('insertUnorderedList')}><List size={16} /></TButton>
            <TButton title="插入表格" onClick={insertTable}><TableIcon size={16} /></TButton>
            <TButton title="插入图片" onClick={() => fileRef.current?.click()}><ImageIcon size={16} /></TButton>
            <TButton title="插入链接" onClick={insertLink}><Link2 size={16} /></TButton>
            <TButton title="分隔线" onClick={() => insertHtml('<hr style="border:none;border-top:1px solid #000;margin:10px 0" />')}><Minus size={16} /></TButton>
            <TButton title="插入日期" onClick={insertDate}><CalendarDays size={16} /></TButton>
            <TButton title="插入勾选框" onClick={insertCheckbox}><SquareCheck size={16} /></TButton>
            <TButton title="插入符号" onClick={() => setSymbolOpen((s) => !s)}><Omega size={16} /></TButton>
            <TButton title="分页" onClick={insertPageBreak}><FileText size={16} /></TButton>

            <span className="mde-sep" />
            <TButton title="目录" active={outlineOpen} onClick={() => setOutlineOpen((s) => !s)}><PanelLeft size={16} /></TButton>
            <TButton title="打印" onClick={handlePrint}><Printer size={16} /></TButton>
            <TButton title={fullscreen ? '退出全屏' : '全屏'} onClick={() => setFullscreen((s) => !s)}>
              {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </TButton>
          </div>
          {symbolOpen && (
            <div className="mde-symbols">
              {SYMBOLS.map((s) => (
                <button type="button" key={s} onMouseDown={(e) => e.preventDefault()} onClick={() => { insertHtml(s); setSymbolOpen(false); }}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mde-body">
        {outlineOpen && (
          <aside className="mde-outline">
            <div className="mde-outline-head">
              <span>目录</span>
              <button type="button" onClick={() => setOutlineOpen(false)}><X size={14} /></button>
            </div>
            {headings.length === 0 ? (
              <div className="mde-outline-empty">暂无章节标题</div>
            ) : headings.map((h) => (
              <button
                type="button"
                key={`${h.index}-${h.text}`}
                className="mde-outline-item"
                style={{ paddingLeft: 12 + Math.max(0, h.level - 1) * 12 }}
                onClick={() => scrollToHeading(h.index)}
              >
                {h.text}
              </button>
            ))}
          </aside>
        )}

        <div className="mde-canvas">
          <div className="mde-paper" style={pageStyle}>
            {docName && <div className="mde-paper-label">{docName}</div>}
            <div
              ref={pageRef}
              className="emr-native-canvas mde-page"
              contentEditable={editable}
              suppressContentEditableWarning
              spellCheck={false}
              onFocus={() => setFocused(true)}
              onBlur={() => { setFocused(false); emit(); }}
              onInput={emit}
              onMouseUp={saveSelection}
              onKeyUp={saveSelection}
              onSelect={saveSelection}
            />
          </div>
        </div>
      </div>

      <div className="mde-statusbar">
        <span>共 {stats.pages} 页</span>
        <span>{stats.words} 字</span>
        <span className="mde-status-spacer" />
        <TButton title="缩小" onClick={() => setZoom((z) => Math.max(50, z - 10))}><ZoomOut size={14} /></TButton>
        <button type="button" className="mde-zoom" onClick={() => setZoom(100)}>{zoom}%</button>
        <TButton title="放大" onClick={() => setZoom((z) => Math.min(160, z + 10))}><ZoomIn size={14} /></TButton>
        <button type="button" className="mde-fit" onClick={() => setZoom(100)}>适应宽度</button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => { insertImage(e.target.files?.[0] || null); e.target.value = ''; }}
      />
    </div>
  );
};

export default MedicalDocEditor;
