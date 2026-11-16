import React, { useEffect, useState, useMemo } from 'react';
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
import { Search } from 'lucide-react';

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
}

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px'];
const FONT_FAMILIES = [
  { label: '宋体', value: '"SimSun", "Songti SC", serif' },
  { label: '黑体', value: '"SimHei", "STHeiti", sans-serif' },
  { label: '楷体', value: '"KaiTi", "STKaiti", serif' },
  { label: '仿宋', value: '"FangSong", "STFangsong", serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
];

const ToolbarButton: React.FC<{
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ active, onClick, title, children }) => (
  <button
    type="button"
    title={title}
    onMouseDown={(e) => { e.preventDefault(); onClick(); }}
    className={`px-2 py-1 text-sm rounded hover:bg-slate-100 border border-transparent ${
      active ? 'bg-blue-50 text-blue-600 border-blue-200' : 'text-slate-700'
    }`}
    style={{ minWidth: '28px' }}
  >
    {children}
  </button>
);

const ToolbarDivider: React.FC = () => (
  <div className="w-px h-5 bg-slate-200 mx-1" />
);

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
    ],
    content: value || '',
    editable,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
  });

  const [diagOpen, setDiagOpen] = useState(false);
  const [diagSearch, setDiagSearch] = useState('');
  const [diagSelected, setDiagSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor && editable !== editor.isEditable) {
      editor.setEditable(editable);
    }
  }, [editable, editor]);

  const filteredDiagnoses = useMemo(() => {
    if (!diagSearch.trim()) return diagnosisOptions.slice(0, 100);
    const q = diagSearch.trim().toLowerCase();
    return diagnosisOptions
      .filter((d) => d.name.toLowerCase().includes(q) || (d.department || '').includes(q))
      .slice(0, 200);
  }, [diagSearch, diagnosisOptions]);

  if (!editor) return null;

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

  const insertTable = () => {
    const rowsStr = window.prompt('行数：', '3');
    if (!rowsStr) return;
    const colsStr = window.prompt('列数：', '3');
    if (!colsStr) return;
    const rows = Math.min(20, Math.max(1, parseInt(rowsStr, 10) || 3));
    const cols = Math.min(10, Math.max(1, parseInt(colsStr, 10) || 3));
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
  };

  const setFontSize = (size: string) => {
    editor.chain().focus().setMark('textStyle', { fontSize: size }).run();
  };

  const setFontFamily = (family: string) => {
    editor.chain().focus().setMark('textStyle', { fontFamily: family }).run();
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

  return (
    <div className={`rich-editor-wrapper ${className}`}>
      {editable && (
        <div className="rich-editor-toolbar" data-edit-only="true">
          <ToolbarButton
            title="撤销"
            onClick={() => editor.chain().focus().undo().run()}
          >
            ↶
          </ToolbarButton>
          <ToolbarButton
            title="重做"
            onClick={() => editor.chain().focus().redo().run()}
          >
            ↷
          </ToolbarButton>
          <ToolbarDivider />
          <select
            className="text-sm px-1 py-1 border border-slate-200 rounded"
            onMouseDown={(e) => e.stopPropagation()}
            onChange={(e) => { e.preventDefault(); setFontSize(e.target.value); }}
            defaultValue=""
            title="字号"
          >
            <option value="" disabled>字号</option>
            {FONT_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            className="text-sm px-1 py-1 border border-slate-200 rounded"
            onChange={(e) => { e.preventDefault(); setFontFamily(e.target.value); }}
            defaultValue=""
            title="字体"
          >
            <option value="" disabled>字体</option>
            {FONT_FAMILIES.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
          <ToolbarDivider />
          <ToolbarButton
            active={editor.isActive('bold')}
            title="加粗"
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('italic')}
            title="斜体"
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('underline')}
            title="下划线"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <u>U</u>
          </ToolbarButton>
          <ToolbarDivider />
          <input
            type="color"
            title="文字颜色"
            className="w-7 h-7 p-0 border border-slate-200 rounded cursor-pointer"
            onInput={(e) => {
              const color = (e.target as HTMLInputElement).value;
              editor.chain().focus().setColor(color).run();
            }}
            defaultValue="#000000"
          />
          <ToolbarDivider />
          <ToolbarButton
            active={editor.isActive({ textAlign: 'left' })}
            title="左对齐"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
          >
            ⬅
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive({ textAlign: 'center' })}
            title="居中"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
          >
            ⬌
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive({ textAlign: 'right' })}
            title="右对齐"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
          >
            ➡
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            title="增加缩进"
            onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
          >
            ⇥
          </ToolbarButton>
          <ToolbarButton
            title="减少缩进"
            onClick={() => editor.chain().focus().liftListItem('listItem').run()}
          >
            ⇤
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            active={editor.isActive('orderedList')}
            title="有序列表"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            1.
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('bulletList')}
            title="无序列表"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            •
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton title="插入表格" onClick={insertTable}>
            表格
          </ToolbarButton>
          {editor.isActive('table') && (
            <>
              <ToolbarButton
                title="上方插入行"
                onClick={() => editor.chain().focus().addRowBefore().run()}
              >
                行↑
              </ToolbarButton>
              <ToolbarButton
                title="下方插入行"
                onClick={() => editor.chain().focus().addRowAfter().run()}
              >
                行↓
              </ToolbarButton>
              <ToolbarButton
                title="左侧插入列"
                onClick={() => editor.chain().focus().addColumnBefore().run()}
              >
                列←
              </ToolbarButton>
              <ToolbarButton
                title="右侧插入列"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
              >
                列→
              </ToolbarButton>
              <ToolbarButton
                title="删除行"
                onClick={() => editor.chain().focus().deleteRow().run()}
              >
                删行
              </ToolbarButton>
              <ToolbarButton
                title="删除列"
                onClick={() => editor.chain().focus().deleteColumn().run()}
              >
                删列
              </ToolbarButton>
            </>
          )}
          <ToolbarDivider />
          <ToolbarButton title="插入图片" onClick={insertImageBase64}>
            图片
          </ToolbarButton>
          <ToolbarDivider />
          {diagnosisOptions.length > 0 && (
            <>
              <ToolbarButton title="插入诊断" onClick={() => setDiagOpen(true)}>
                诊断
              </ToolbarButton>
            </>
          )}
          {signatureImage !== undefined && (
            <ToolbarButton
              title={signatureImage ? '插入医师签名' : '该医师未上传签名'}
              onClick={handleInsertSignature}
            >
              签名
            </ToolbarButton>
          )}
          {emblemImage && (
            <ToolbarButton title="插入院徽" onClick={handleInsertEmblem}>
              院徽
            </ToolbarButton>
          )}
          <ToolbarDivider />
          <ToolbarButton
            title="清除格式"
            onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          >
            清除
          </ToolbarButton>
        </div>
      )}
      <div className="rich-editor-content">
        <EditorContent editor={editor} />
      </div>

      <Dialog open={diagOpen} onOpenChange={setDiagOpen}>
        <DialogContent className="max-w-xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>插入诊断</DialogTitle>
          </DialogHeader>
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
          <div className="flex-1 overflow-y-auto border border-slate-200 rounded-md">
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
          <DialogFooter className="mt-3">
            <div className="text-xs text-slate-500 mr-auto">
              已选 {diagSelected.size} 项
            </div>
            <Button variant="outline" size="sm" onClick={() => setDiagOpen(false)}>
              取消
            </Button>
            <Button size="sm" onClick={handleInsertDiagnosis} disabled={diagSelected.size === 0}>
              插入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RichTextEditor;
