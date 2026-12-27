import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export type SelectOption = {
  /** 实际写入表单的值 */
  value: string;
  /** 主文本（医生姓名、部位名、诊断名…） */
  label: string;
  /** 次要说明：科室 · 职称、编码等，右侧浅灰显示 */
  hint?: string;
};

type SearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** 允许手工输入候选以外的值（部位、说明这类） */
  allowCustom?: boolean;
  className?: string;
  disabled?: boolean;
};

type PanelRect = { left: number; top: number; width: number; up: boolean };

/**
 * 系统自己的下拉：输入框 + 自绘候选面板。
 * 候选逐行显示「主文本 + 科室·职称」，比浏览器原生 datalist 详细，也统一了全站样式。
 * 面板挂在 body 上（fixed 定位），不会被弹窗的 overflow 裁掉，长科室名也能完整显示。
 */
export default function SearchSelect({
  value,
  onChange,
  options,
  placeholder,
  allowCustom = true,
  className,
  disabled,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [rect, setRect] = useState<PanelRect | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const list = useMemo(() => {
    const kw = (open ? keyword : '').trim().toLowerCase();
    if (!kw) return options;
    return options.filter((item) => `${item.label} ${item.hint || ''}`.toLowerCase().includes(kw));
  }, [open, keyword, options]);

  useLayoutEffect(() => {
    if (!open) {
      setRect(null);
      return;
    }
    const measure = () => {
      const el = boxRef.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const maxWidth = Math.max(220, Math.min(460, window.innerWidth - 16));
      const width = Math.min(Math.max(box.width, 280), maxWidth);
      let left = box.left;
      if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - 8 - width);
      const spaceBelow = window.innerHeight - box.bottom;
      const up = spaceBelow < 240 && box.top > spaceBelow;
      setRect({ left, top: up ? box.top - 4 : box.bottom + 4, width, up });
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (boxRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
      setKeyword('');
      setActiveIndex(-1);
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [open]);

  const pick = (item: SelectOption) => {
    onChange(item.value);
    setOpen(false);
    setKeyword('');
    setActiveIndex(-1);
  };

  return (
    <div ref={boxRef} className={`relative ${className || ''}`}>
      <div className="relative">
        <input
          type="text"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200 disabled:bg-slate-50"
          onChange={(e) => {
            onChange(e.target.value);
            setKeyword(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((prev) => Math.min(prev + 1, list.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter') {
              if (open && activeIndex >= 0 && list[activeIndex]) {
                e.preventDefault();
                pick(list[activeIndex]);
              }
            } else if (e.key === 'Escape') {
              setOpen(false);
              setKeyword('');
            }
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="展开选项"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      {open && rect
        ? createPortal(
            <div
              ref={panelRef}
              style={{
                position: 'fixed',
                left: rect.left,
                top: rect.top,
                width: rect.width,
                transform: rect.up ? 'translateY(-100%)' : undefined,
                zIndex: 5000,
              }}
              className="max-h-60 overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-xl"
            >
              {list.length === 0 && (
                <div className="px-3 py-2 text-xs text-slate-400">
                  {allowCustom ? '没有匹配项，可直接使用输入的内容' : '没有匹配项'}
                </div>
              )}
              {list.map((item, index) => (
                <button
                  key={`${item.value}-${index}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(item)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex w-full items-start gap-3 px-3 py-2 text-left text-sm ${
                    index === activeIndex ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="shrink-0 whitespace-nowrap font-medium">{item.label}</span>
                  {item.hint ? (
                    <span className="min-w-0 flex-1 text-right text-xs leading-5 text-slate-400">{item.hint}</span>
                  ) : null}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
