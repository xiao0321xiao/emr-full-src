import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import History from '@tiptap/extension-history';
import Paragraph from '@tiptap/extension-paragraph';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Image from '@tiptap/extension-image';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo,
  Redo,
  Eraser,
  Image as ImageIcon,
  Grid3X3,
  IndentIncrease,
  Highlighter,
  Type,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';

import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

// ---------------------------------------------------------------------------
// 字号映射（中文字号 → 像素值）
// ---------------------------------------------------------------------------
const FONT_SIZES: { label: string; value: string }[] = [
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
  { label: '小六', value: '6.5px' },
  { label: '七号', value: '5.5px' },
];

const FONT_FAMILIES: { label: string; value: string }[] = [
  { label: '宋体', value: 'SimSun, serif' },
  { label: '黑体', value: 'SimHei, sans-serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", sans-serif' },
  { label: '楷体', value: 'KaiTi, serif' },
  { label: '仿宋', value: 'FangSong, serif' },
];

const LINE_HEIGHTS: { label: string; value: string }[] = [
  { label: '单倍', value: '1' },
  { label: '1.5倍', value: '1.5' },
  { label: '2倍', value: '2' },
  { label: '固定24磅', value: '24px' },
  { label: '固定32磅', value: '32px' },
];

const PRESET_COLORS = [
  '#000000', '#333333', '#666666', '#999999', '#cccccc',
  '#ff0000', '#ff6600', '#ffcc00', '#33cc33', '#3399ff',
  '#0000ff', '#9933ff', '#cc33cc', '#ff3399', '#ff9966',
];

const HIGHLIGHT_COLORS = [
  '#ffff00', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722',
  '#8bc34a', '#4caf50', '#00bcd4', '#2196f3', '#3f51b5',
  '#9c27b0', '#e91e63', '#f44336', '#9e9e9e', '#607d8b',
];

// 默认工具栏项（按顺序）
const DEFAULT_TOOLBAR_ITEMS = [
  'fontFamily', 'fontSize', 'bold', 'italic', 'underline', 'strike',
  'color', 'highlight', 'align', 'indent', 'lineHeight',
  'list', 'table', 'image', 'history', 'clearFormat',
];

// ---------------------------------------------------------------------------
// 工具：将纯文本包装为 <p> 标签（如果不是 HTML）
// ---------------------------------------------------------------------------
function ensureHtml(text: string): string {
  if (!text) return '<p></p>';
  // 简单判断：包含 < 开头的标签即视为 HTML
  if (/^\s*</.test(text)) return text;
  // 纯文本，按换行分段
  const paragraphs = text.split(/\n+/).map(
    (line: string) => `<p>${line || '&nbsp;'}</p>`,
  );
  return paragraphs.join('');
}

// ---------------------------------------------------------------------------
// 自定义扩展：ExtendedTextStyle
// 在 TextStyle mark 基础上增加 fontFamily / fontSize 属性
// ---------------------------------------------------------------------------
const ExtendedTextStyle = TextStyle.extend({
  name: 'textStyle',
  addAttributes() {
    return {
      ...this.parent?.(),
      fontFamily: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.style.fontFamily || null,
        renderHTML: (attributes: { fontFamily?: string }) => {
          if (!attributes.fontFamily) return {};
          return { style: `font-family: ${attributes.fontFamily}` };
        },
      },
      fontSize: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.style.fontSize || null,
        renderHTML: (attributes: { fontSize?: string }) => {
          if (!attributes.fontSize) return {};
          return { style: `font-size: ${attributes.fontSize}` };
        },
      },
    };
  },
});

// ---------------------------------------------------------------------------
// 自定义扩展：带 lineHeight / textIndent 属性的 Paragraph
// 基于 Paragraph 节点扩展，增加行高和首行缩进属性
// ---------------------------------------------------------------------------

const CustomParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      lineHeight: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.style.lineHeight || null,
        renderHTML: (attributes: { lineHeight?: string }) => {
          if (!attributes.lineHeight) return {};
          return { style: `line-height: ${attributes.lineHeight}` };
        },
      },
      textIndent: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.style.textIndent || null,
        renderHTML: (attributes: { textIndent?: string }) => {
          if (!attributes.textIndent) return {};
          return { style: `text-indent: ${attributes.textIndent}` };
        },
      },
    };
  },
});

// ---------------------------------------------------------------------------
// 自定义 Image 扩展（支持 resize 手柄）
// ---------------------------------------------------------------------------
const ResizableImage = Image.extend({
  name: 'image',
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('width') || element.style.width || null,
        renderHTML: (attributes: { width?: string }) => {
          if (!attributes.width) return {};
          return { width: attributes.width };
        },
      },
      height: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('height') || element.style.height || null,
        renderHTML: (attributes: { height?: string }) => {
          if (!attributes.height) return {};
          return { height: attributes.height };
        },
      },
    };
  },
});

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface DCWriterProps {
  value: string;
  onChange: (html: string) => void;
  onBlur?: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  readOnly?: boolean;
  className?: string;
  toolbarItems?: string[];
  onImageUpload?: (file: File) => Promise<string>;
}

// ---------------------------------------------------------------------------
// 颜色选择器组件
// ---------------------------------------------------------------------------
interface ColorPickerProps {
  colors: string[];
  value?: string;
  onChange: (color: string) => void;
  trigger: React.ReactNode;
}

const ColorPicker: React.FC<ColorPickerProps> = ({
  colors,
  value,
  onChange,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <div className="grid grid-cols-5 gap-1">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              className={cn(
                'h-6 w-6 rounded-sm border transition-transform hover:scale-110',
                value === color && 'ring-2 ring-primary ring-offset-1',
              )}
              style={{ backgroundColor: color }}
              onClick={() => {
                onChange(color);
                setOpen(false);
              }}
              aria-label={`颜色 ${color}`}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

// ---------------------------------------------------------------------------
// 表格插入网格选择器
// ---------------------------------------------------------------------------
interface TableGridPickerProps {
  onSelect: (rows: number, cols: number) => void;
  trigger: React.ReactNode;
}

const TableGridPicker: React.FC<TableGridPickerProps> = ({
  onSelect,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(
    null,
  );
  const rows = 8;
  const cols = 10;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <div
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${cols}, 18px)` }}
          onMouseLeave={() => setHoverCell(null)}
        >
          {Array.from({ length: rows * cols }).map((_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const isActive =
              hoverCell && r <= hoverCell.r && c <= hoverCell.c;
            return (
              <button
                key={i}
                type="button"
                className={cn(
                  'h-4 w-[18px] border rounded-sm transition-colors',
                  isActive
                    ? 'bg-primary/30 border-primary'
                    : 'bg-white border-muted-foreground/30',
                )}
                onMouseEnter={() => setHoverCell({ r, c })}
                onClick={() => {
                  onSelect(r + 1, c + 1);
                  setOpen(false);
                }}
                aria-label={`${r + 1} 行 ${c + 1} 列`}
              />
            );
          })}
        </div>
        <div className="mt-2 text-center text-xs text-muted-foreground">
          {hoverCell
            ? `${hoverCell.r + 1} × ${hoverCell.c + 1} 表格`
            : '选择表格大小'}
        </div>
      </PopoverContent>
    </Popover>
  );
};

// ---------------------------------------------------------------------------
// 工具栏按钮
// ---------------------------------------------------------------------------
interface ToolbarButtonProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  onClick,
  active,
  disabled,
  title,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    aria-pressed={active}
    className={cn(
      'inline-flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors',
      'hover:bg-muted hover:text-muted-foreground',
      'disabled:cursor-not-allowed disabled:opacity-50',
      active && 'bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary',
    )}
  >
    {children}
  </button>
);

// ---------------------------------------------------------------------------
// 主组件
// ---------------------------------------------------------------------------
const DCWriter: React.FC<DCWriterProps> = ({
  value,
  onChange,
  onBlur,
  placeholder,
  minHeight = '200px',
  readOnly = false,
  className,
  toolbarItems,
  onImageUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastValueRef = useRef(value);

  const items = useMemo(
    () => (toolbarItems && toolbarItems.length > 0
      ? toolbarItems
      : DEFAULT_TOOLBAR_ITEMS),
    [toolbarItems],
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        paragraph: false, // 用自定义的 CustomParagraph 替换
        history: false, // 单独配置 history 以支持 depth
      }),
      History.configure({
        depth: 100,
      }),
      CustomParagraph,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      ExtendedTextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableCell,
      TableHeader,
      ResizableImage.configure({
        inline: false,
        allowBase64: true,
      }),
    ],
    content: ensureHtml(value),
    editable: !readOnly,
    editorProps: {
      attributes: {
        class: 'dcwriter-content',
        'data-placeholder': placeholder || '',
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      lastValueRef.current = html;
      onChange(html);
    },
    onBlur: ({ editor: ed }) => {
      const html = ed.getHTML();
      onBlur?.(html);
    },
  });

  // 外部 value 变化时同步到编辑器（仅当值确实不同时）
  useEffect(() => {
    if (!editor || readOnly) return;
    if (value !== lastValueRef.current) {
      lastValueRef.current = value;
      const current = editor.getHTML();
      if (current !== value) {
        editor.commands.setContent(ensureHtml(value), false);
      }
    }
  }, [value, editor, readOnly]);

  // readOnly 切换
  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!readOnly);
  }, [editor, readOnly]);

  const handleImageUpload = useCallback(
    async (file: File): Promise<string> => {
      if (onImageUpload) {
        return onImageUpload(file);
      }
      // 默认转 base64
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },
    [onImageUpload],
  );

  const insertImage = useCallback(async () => {
    if (!editor) return;
    fileInputRef.current?.click();
  }, [editor]);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editor) return;
      try {
        const url = await handleImageUpload(file);
        editor.chain().focus().setImage({ src: url }).run();
      } catch (err) {
        logger.error('图片上传失败', err);
      }
      e.target.value = '';
    },
    [editor, handleImageUpload],
  );

  // 只读模式：纯渲染
  if (readOnly) {
    return (
      <div
        className={cn(
          'dcwriter dcwriter-readonly dcwriter-content prose max-w-none',
          className,
        )}
        style={{ minHeight }}
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: ensureHtml(value) }}
      />
    );
  }

  if (!editor) {
    return (
      <div
        className={cn('dcwriter rounded-md border bg-white', className)}
        style={{ minHeight }}
      />
    );
  }

  return (
    <div className={cn('dcwriter rounded-md border bg-white', className)}>
      {/* 工具栏 */}
      <div className="dcwriter-toolbar flex flex-wrap items-center gap-1 border-b bg-white px-2 py-1 print:hidden">
        {items.includes('fontFamily') && (
          <ToolbarFontFamily editor={editor} />
        )}

        {items.includes('fontSize') && (
          <ToolbarFontSize editor={editor} />
        )}

        {hasAny(items, ['bold', 'italic', 'underline', 'strike']) && (
          <Separator orientation="vertical" className="mx-1 h-5" />
        )}

        {items.includes('bold') && (
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive('bold')}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            title="加粗 (Ctrl+B)"
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
        )}

        {items.includes('italic') && (
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive('italic')}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            title="斜体 (Ctrl+I)"
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
        )}

        {items.includes('underline') && (
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            active={editor.isActive('underline')}
            disabled={!editor.can().chain().focus().toggleUnderline().run()}
            title="下划线 (Ctrl+U)"
          >
            <UnderlineIcon className="h-4 w-4" />
          </ToolbarButton>
        )}

        {items.includes('strike') && (
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive('strike')}
            disabled={!editor.can().chain().focus().toggleStrike().run()}
            title="删除线"
          >
            <Strikethrough className="h-4 w-4" />
          </ToolbarButton>
        )}

        {hasAny(items, ['color', 'highlight']) && (
          <Separator orientation="vertical" className="mx-1 h-5" />
        )}

        {items.includes('color') && (
          <ToolbarColor editor={editor} />
        )}

        {items.includes('highlight') && (
          <ToolbarHighlight editor={editor} />
        )}

        {items.includes('align') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
              active={editor.isActive({ textAlign: 'left' })}
              title="左对齐"
            >
              <AlignLeft className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign('center').run()}
              active={editor.isActive({ textAlign: 'center' })}
              title="居中对齐"
            >
              <AlignCenter className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
              active={editor.isActive({ textAlign: 'right' })}
              title="右对齐"
            >
              <AlignRight className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign('justify').run()}
              active={editor.isActive({ textAlign: 'justify' })}
              title="两端对齐"
            >
              <AlignJustify className="h-4 w-4" />
            </ToolbarButton>
          </>
        )}

        {items.includes('indent') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarIndent editor={editor} />
          </>
        )}

        {items.includes('lineHeight') && (
          <ToolbarLineHeight editor={editor} />
        )}

        {items.includes('list') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive('bulletList')}
              disabled={!editor.can().chain().focus().toggleBulletList().run()}
              title="项目符号"
            >
              <List className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive('orderedList')}
              disabled={!editor.can().chain().focus().toggleOrderedList().run()}
              title="编号列表"
            >
              <ListOrdered className="h-4 w-4" />
            </ToolbarButton>
          </>
        )}

        {items.includes('table') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <TableGridPicker
              trigger={
                <ToolbarButton title="插入表格" onClick={() => {}}>
                  <Grid3X3 className="h-4 w-4" />
                </ToolbarButton>
              }
              onSelect={(rows, cols) => {
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows, cols, withHeaderRow: true })
                  .run();
              }}
            />
          </>
        )}

        {items.includes('image') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarButton title="插入图片" onClick={insertImage}>
              <ImageIcon className="h-4 w-4" />
            </ToolbarButton>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </>
        )}

        {items.includes('history') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarButton
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="撤销 (Ctrl+Z)"
            >
              <Undo className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="重做 (Ctrl+Y)"
            >
              <Redo className="h-4 w-4" />
            </ToolbarButton>
          </>
        )}

        {items.includes('clearFormat') && (
          <>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <ToolbarButton
              onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
              title="清除格式"
            >
              <Eraser className="h-4 w-4" />
            </ToolbarButton>
          </>
        )}
      </div>

      {/* 编辑区域 */}
      <EditorContent
        editor={editor}
        className="dcwriter-editor"
        style={{ '--min-h': minHeight } as CSSProperties}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// 工具栏子组件（保持主组件清晰）
// ---------------------------------------------------------------------------
const ToolbarFontFamily: React.FC<{ editor: Editor }> = ({ editor }) => {
  const currentFontFamily =
    (editor.getAttributes('textStyle').fontFamily as string) || '';
  const currentLabel =
    FONT_FAMILIES.find((f) => f.value === currentFontFamily)?.label || '字体';

  return (
    <div className="flex items-center">
      <Type className="mr-1 h-4 w-4 text-muted-foreground" />
      <Select
        value={currentFontFamily}
        onValueChange={(val) => {
          if (!val) {
            editor
              .chain()
              .focus()
              .updateMark('textStyle', { fontFamily: null })
              .run();
            return;
          }
          editor
            .chain()
            .focus()
            .setMark('textStyle', { fontFamily: val })
            .run();
        }}
      >
        <SelectTrigger size="sm" className="h-8 w-[110px] border-0 bg-transparent px-2">
          <SelectValue placeholder="字体" />
        </SelectTrigger>
        <SelectContent position="popper" align="start" searchable={false}>
          {FONT_FAMILIES.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              <span style={{ fontFamily: f.value }}>{f.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

const ToolbarFontSize: React.FC<{ editor: Editor }> = ({ editor }) => {
  const currentFontSize =
    (editor.getAttributes('textStyle').fontSize as string) || '';
  const currentLabel =
    FONT_SIZES.find((f) => f.value === currentFontSize)?.label || '字号';

  return (
    <Select
      value={currentFontSize}
      onValueChange={(val) => {
        if (!val) {
          editor
            .chain()
            .focus()
            .updateMark('textStyle', { fontSize: null })
            .run();
          return;
        }
        editor
          .chain()
          .focus()
          .setMark('textStyle', { fontSize: val })
          .run();
      }}
    >
      <SelectTrigger size="sm" className="h-8 w-[80px] border-0 bg-transparent px-2">
        <SelectValue placeholder="字号" />
      </SelectTrigger>
      <SelectContent position="popper" align="start" searchable={false}>
        {FONT_SIZES.map((f) => (
          <SelectItem key={f.value} value={f.value}>
            {f.label}
            <span className="ml-2 text-xs text-muted-foreground">
              ({f.value})
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const ToolbarColor: React.FC<{ editor: Editor }> = ({ editor }) => {
  const currentColor = (editor.getAttributes('textStyle').color as string) || '';

  return (
    <ColorPicker
      colors={PRESET_COLORS}
      value={currentColor}
      onChange={(color) => {
        editor.chain().focus().setColor(color).run();
      }}
      trigger={
        <div className="relative">
          <ToolbarButton title="字体颜色" onClick={() => {}}>
            <span className="relative inline-flex h-4 w-4 items-center justify-center font-bold text-[10px]">
              A
              <span
                className="absolute -bottom-0.5 left-0 right-0 h-1 rounded-sm"
                style={{ backgroundColor: currentColor || '#000' }}
              />
            </span>
          </ToolbarButton>
        </div>
      }
    />
  );
};

const ToolbarHighlight: React.FC<{ editor: Editor }> = ({ editor }) => {
  const currentHighlight =
    (editor.getAttributes('highlight').color as string) || '';

  return (
    <ColorPicker
      colors={HIGHLIGHT_COLORS}
      value={currentHighlight}
      onChange={(color) => {
        editor.chain().focus().toggleHighlight({ color }).run();
      }}
      trigger={
        <ToolbarButton
          title="背景色"
          onClick={() => {}}
          active={editor.isActive('highlight')}
        >
          <Highlighter className="h-4 w-4" />
        </ToolbarButton>
      }
    />
  );
};

const ToolbarIndent: React.FC<{ editor: Editor }> = ({ editor }) => {
  const isIndented =
    editor.getAttributes('paragraph').textIndent === '2em';

  return (
    <ToolbarButton
      title="首行缩进"
      active={isIndented}
      onClick={() => {
        const chain = editor.chain().focus();
        if (isIndented) {
          chain.updateAttributes('paragraph', { textIndent: null }).run();
        } else {
          chain.updateAttributes('paragraph', { textIndent: '2em' }).run();
        }
      }}
    >
      <IndentIncrease className="h-4 w-4" />
    </ToolbarButton>
  );
};

const ToolbarLineHeight: React.FC<{ editor: Editor }> = ({ editor }) => {
  const currentLh =
    (editor.getAttributes('paragraph').lineHeight as string) || '';
  const currentLabel =
    LINE_HEIGHTS.find((l) => l.value === currentLh)?.label || '行距';

  return (
    <Select
      value={currentLh}
      onValueChange={(val) => {
        const chain = editor.chain().focus();
        if (!val) {
          chain.updateAttributes('paragraph', { lineHeight: null }).run();
        } else {
          chain.updateAttributes('paragraph', { lineHeight: val }).run();
        }
      }}
    >
      <SelectTrigger size="sm" className="h-8 w-[85px] border-0 bg-transparent px-2">
        <SelectValue placeholder="行距" />
      </SelectTrigger>
      <SelectContent position="popper" align="start" searchable={false}>
        {LINE_HEIGHTS.map((lh) => (
          <SelectItem key={lh.value} value={lh.value}>
            {lh.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

// ---------------------------------------------------------------------------
// 工具函数
// ---------------------------------------------------------------------------
function hasAny(arr: string[], items: string[]): boolean {
  return items.some((item) => arr.includes(item));
}

// ---------------------------------------------------------------------------
// 样式（注入到 document.head，组件自包含）
// ---------------------------------------------------------------------------
const STYLE_ID = 'dcwriter-styles';

function injectStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* ---------- 编辑器内容区 ---------- */
    .dcwriter-editor .ProseMirror {
      outline: none;
      padding: 12px 16px;
      min-height: var(--min-h, 200px);
      color: #1a202c;
      font-size: 14px;
      line-height: 1.6;
      overflow-y: auto;
    }

    .dcwriter-editor .ProseMirror p {
      margin: 0.5em 0;
    }

    .dcwriter-editor .ProseMirror.ProseMirror-empty::before {
      content: attr(data-placeholder);
      color: #a0aec0;
      pointer-events: none;
      float: left;
      height: 0;
    }

    .dcwriter-editor .ProseMirror h1 { font-size: 2em; font-weight: bold; margin: 0.67em 0; }
    .dcwriter-editor .ProseMirror h2 { font-size: 1.5em; font-weight: bold; margin: 0.83em 0; }
    .dcwriter-editor .ProseMirror h3 { font-size: 1.17em; font-weight: bold; margin: 1em 0; }

    .dcwriter-editor .ProseMirror ul,
    .dcwriter-editor .ProseMirror ol {
      padding-left: 1.5em;
      margin: 0.5em 0;
    }
    .dcwriter-editor .ProseMirror ul { list-style: disc; }
    .dcwriter-editor .ProseMirror ol { list-style: decimal; }

    .dcwriter-editor .ProseMirror blockquote {
      border-left: 3px solid #cbd5e0;
      padding-left: 1em;
      margin: 0.5em 0;
      color: #4a5568;
    }

    .dcwriter-editor .ProseMirror code {
      background: #f1f5f9;
      padding: 2px 4px;
      border-radius: 3px;
      font-family: monospace;
      font-size: 0.9em;
    }

    .dcwriter-editor .ProseMirror pre {
      background: #1e293b;
      color: #e2e8f0;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 0.5em 0;
    }
    .dcwriter-editor .ProseMirror pre code {
      background: transparent;
      color: inherit;
      padding: 0;
    }

    .dcwriter-editor .ProseMirror hr {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 1em 0;
    }

    /* ---------- 表格样式 ---------- */
    .dcwriter-editor .ProseMirror table {
      border-collapse: collapse;
      table-layout: fixed;
      width: 100%;
      margin: 0.5em 0;
      overflow: hidden;
    }
    .dcwriter-editor .ProseMirror table td,
    .dcwriter-editor .ProseMirror table th {
      border: 1px solid #cbd5e0;
      padding: 6px 8px;
      vertical-align: top;
      position: relative;
      min-width: 1px;
    }
    .dcwriter-editor .ProseMirror table th {
      background: #f7fafc;
      font-weight: 600;
      text-align: left;
    }
    .dcwriter-editor .ProseMirror table .selectedCell::after {
      position: absolute;
      inset: 0;
      background: rgba(59, 130, 246, 0.1);
      pointer-events: none;
      content: '';
    }

    .dcwriter-editor .ProseMirror .column-resize-handle {
      position: absolute;
      right: -2px;
      top: 0;
      bottom: 0;
      width: 4px;
      background: #3b82f6;
      cursor: col-resize;
      opacity: 0;
      transition: opacity 0.15s;
    }
    .dcwriter-editor .ProseMirror table td:hover .column-resize-handle,
    .dcwriter-editor .ProseMirror table th:hover .column-resize-handle {
      opacity: 1;
    }

    /* ---------- 图片样式 ---------- */
    .dcwriter-editor .ProseMirror img {
      max-width: 100%;
      height: auto;
    }
    .dcwriter-editor .ProseMirror img.ProseMirror-selectednode {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }

    /* ---------- 只读模式 ---------- */
    .dcwriter-readonly {
      color: #1a202c;
      line-height: 1.6;
      word-break: break-word;
    }
    .dcwriter-readonly p { margin: 0.5em 0; }
    .dcwriter-readonly h1 { font-size: 2em; font-weight: bold; margin: 0.67em 0; }
    .dcwriter-readonly h2 { font-size: 1.5em; font-weight: bold; margin: 0.83em 0; }
    .dcwriter-readonly h3 { font-size: 1.17em; font-weight: bold; margin: 1em 0; }
    .dcwriter-readonly ul, .dcwriter-readonly ol {
      padding-left: 1.5em;
      margin: 0.5em 0;
    }
    .dcwriter-readonly ul { list-style: disc; }
    .dcwriter-readonly ol { list-style: decimal; }
    .dcwriter-readonly table {
      border-collapse: collapse;
      width: 100%;
      margin: 0.5em 0;
    }
    .dcwriter-readonly table td,
    .dcwriter-readonly table th {
      border: 1px solid #cbd5e0;
      padding: 6px 8px;
    }
    .dcwriter-readonly table th {
      background: #f7fafc;
      font-weight: 600;
    }
    .dcwriter-readonly img { max-width: 100%; height: auto; }
    .dcwriter-readonly blockquote {
      border-left: 3px solid #cbd5e0;
      padding-left: 1em;
      margin: 0.5em 0;
      color: #4a5568;
    }

    /* ---------- 打印样式 ---------- */
    @media print {
      .dcwriter {
        border: none !important;
        box-shadow: none !important;
      }
      .dcwriter-toolbar {
        display: none !important;
      }
      .dcwriter-editor .ProseMirror {
        padding: 0 !important;
        min-height: auto !important;
      }
    }
  `;
  document.head.appendChild(style);
}

// 组件加载时注入样式
if (typeof window !== 'undefined') {
  injectStyles();
}

export default DCWriter;
export type { DCWriterProps };
