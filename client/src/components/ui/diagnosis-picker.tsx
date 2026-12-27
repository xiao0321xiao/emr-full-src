import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Search } from 'lucide-react';
import { searchIcd, loadIcd10, loadIcd11 } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
import { listCustomDiagnoses } from '@client/src/api/clinic-custom-diagnoses';

type PickerItem = {
  key: string;
  name: string;
  code: string;
  version: 'ICD-10' | 'ICD-11' | '自定义';
};

type DiagnosisPickerProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** 允许直接用手打内容当诊断/申请理由 */
  allowCustom?: boolean;
  className?: string;
  disabled?: boolean;
};

type PanelRect = { left: number; top: number; width: number; up: boolean };

function entryToItem(entry: IcdEntry): PickerItem {
  return { key: entry.key, name: entry.name, code: entry.code, version: entry.version };
}

/**
 * 医嘱里的「临床诊断」选择器：直接检索本院诊断库（ICD-10 / ICD-11 + 自定义诊断）。
 * 面板挂在 body 上（fixed 定位），弹窗再窄也不会被裁掉。
 */
export default function DiagnosisPicker({
  value,
  onChange,
  placeholder = '点选诊断（诊断库），或直接输入',
  allowCustom = true,
  className,
  disabled,
}: DiagnosisPickerProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<PickerItem[]>([]);
  const [customDb, setCustomDb] = useState<PickerItem[]>([]);
  const [rect, setRect] = useState<PanelRect | null>(null);
  const [ready, setReady] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    Promise.all([loadIcd10(), loadIcd11()])
      .then(() => setReady(true))
      .catch(() => setReady(true));
    listCustomDiagnoses()
      .then((items) => {
        setCustomDb(
          items.map((item) => ({
            key: `cust:${item.id}`,
            name: item.name,
            code: (item as { icd10?: string }).icd10 || '自定义',
            version: '自定义' as const,
          })),
        );
      })
      .catch(() => setCustomDb([]));
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setRect(null);
      return;
    }
    const measure = () => {
      const el = boxRef.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const width = Math.min(Math.max(box.width, 320), Math.max(240, window.innerWidth - 16));
      let left = box.left;
      if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - 8 - width);
      const spaceBelow = window.innerHeight - box.bottom;
      const up = spaceBelow < 300 && box.top > spaceBelow;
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
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [open]);

  const list = useMemo(() => {
    const kw = keyword.trim();
    const customHits = customDb.filter(
      (item) => kw && (item.name.includes(kw) || item.code.toLowerCase().includes(kw.toLowerCase())),
    );
    let icdHits: PickerItem[] = [];
    if (kw && ready) {
      try {
        icdHits = searchIcd(kw, { limit: 40 }).map(entryToItem);
      } catch {
        icdHits = [];
      }
    }
    const seen = new Set<string>();
    return [...customHits, ...icdHits].filter((item) => {
      const id = `${item.name}|${item.code}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [keyword, customDb, ready]);

  const commit = (item: PickerItem) => {
    const label = item.code && item.code !== '自定义' ? `${item.name}（${item.code}）` : item.name;
    onChange(label);
    setOpen(false);
    setKeyword('');
  };

  const commitManual = () => {
    const text = keyword.trim();
    if (!text) return;
    onChange(text);
    setOpen(false);
    setKeyword('');
  };

  const openPanel = () => {
    if (disabled) return;
    setOpen(true);
    setKeyword('');
    setTimeout(() => inputRef.current?.focus(), 0);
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
          onChange={(e) => onChange(e.target.value)}
          onFocus={openPanel}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key === 'Enter' && open) {
              e.preventDefault();
              if (list[0]) commit(list[0]);
              else if (allowCustom) commitManual();
            }
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openPanel())}
          className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="打开诊断库"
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
              className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setOpen(false);
                    }
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (list[0]) commit(list[0]);
                      else if (allowCustom) commitManual();
                    }
                  }}
                  placeholder="输入诊断名称或 ICD 编码，如 抑郁 / F32"
                  className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="max-h-[300px] overflow-y-auto">
                {!ready && (
                  <div className="px-3 py-4 text-center text-xs text-slate-400">诊断库加载中…</div>
                )}
                {ready && !keyword.trim() && (
                  <div className="px-3 py-4 text-center text-xs text-slate-400">
                    输入关键词检索诊断库（ICD-10 / ICD-11 / 自定义诊断）
                  </div>
                )}
                {ready && keyword.trim() && list.length === 0 && (
                  <div className="px-3 py-4 text-center text-xs text-slate-400">
                    诊断库无匹配项
                    {allowCustom ? '，可直接使用输入内容' : ''}
                  </div>
                )}
                {list.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commit(item)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {item.code !== '自定义' ? item.code : '自定义'}
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-1 text-[10px] text-slate-500">
                      {item.version}
                    </span>
                  </button>
                ))}
                {allowCustom && keyword.trim() && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={commitManual}
                    className="w-full border-t border-slate-100 px-3 py-2 text-left text-sm text-blue-600 hover:bg-slate-50"
                  >
                    直接使用「{keyword.trim()}」
                  </button>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
