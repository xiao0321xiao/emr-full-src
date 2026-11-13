import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, Plus, X, Check, ChevronDown } from 'lucide-react';
import { cn } from '@client/src/lib/utils';
import { logger } from '@lark-apaas/client-toolkit/logger';

export interface TableSelectOption {
  value: string;
  label: string;
  [key: string]: string | undefined;
}

interface SearchableTableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: TableSelectOption[];
  columns: Array<{ key: string; label: string; width?: string }>;
  placeholder?: string;
  searchPlaceholder?: string;
  allowCustom?: boolean;
  valueKey?: string;
  labelKey?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function SearchableTableSelect({
  value,
  onChange,
  options,
  columns,
  placeholder = '请选择',
  searchPlaceholder = '搜索...',
  allowCustom = true,
  valueKey = 'value',
  labelKey = 'label',
  className,
  disabled = false,
  ariaLabel,
}: SearchableTableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter((opt) =>
      Object.values(opt).some(
        (v) => v && String(v).toLowerCase().includes(q),
      ),
    );
  }, [options, search]);

  const displayValue = useMemo(() => {
    if (!value) return '';
    const found = options.find((o) => o[valueKey] === value);
    return found ? found[labelKey] ?? '' : value;
  }, [value, options, valueKey, labelKey]);

  const handleSelect = useCallback(
    (option: TableSelectOption) => {
      onChange(option[valueKey] ?? option[labelKey] ?? '');
      setOpen(false);
      setSearch('');
    },
    [onChange, valueKey, labelKey],
  );

  const handleCustomConfirm = useCallback(() => {
    const trimmed = search.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setOpen(false);
    setSearch('');
  }, [search, onChange]);

  const positionPopover = useCallback(() => {
    if (!triggerRef.current || !popoverRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const pop = popoverRef.current;
    pop.style.position = 'fixed';
    pop.style.top = `${rect.bottom + window.scrollY + 4}px`;
    pop.style.left = `${rect.left + window.scrollX}px`;
    const minWidth = 280;
    pop.style.width = `${Math.max(rect.width, minWidth)}px`;
    pop.style.zIndex = '9999';
  }, []);

  useEffect(() => {
    if (open) {
      positionPopover();
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open, positionPopover]);

  useEffect(() => {
    const handleResize = () => {
      if (open) positionPopover();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [open, positionPopover]);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!open) return;
      if (
        popoverRef.current?.contains(e.target as Node) ||
        triggerRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [search, open]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) {
        if (e.key === 'Enter' || e.key === 'ArrowDown') {
          setOpen(true);
          e.preventDefault();
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) =>
          Math.min(i + 1, filteredOptions.length - 1),
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredOptions[activeIndex]) {
          handleSelect(filteredOptions[activeIndex]);
        } else if (allowCustom && search.trim()) {
          handleCustomConfirm();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    },
    [open, filteredOptions, activeIndex, handleSelect, allowCustom, search, handleCustomConfirm],
  );

  useEffect(() => {
    if (!listRef.current || !open) return;
    const activeEl = listRef.current.querySelector<HTMLTableRowElement>(
      `[data-index="${activeIndex}"]`,
    );
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div className={cn('relative w-full', className)}>
      <div
        ref={triggerRef}
        role="combobox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        className={cn(
          'flex items-center h-9 px-3 border rounded-md cursor-text bg-white',
          disabled && 'opacity-50 cursor-not-allowed bg-slate-50',
          open ? 'border-primary ring-2 ring-primary/20' : 'border-input hover:border-slate-400',
        )}
        onClick={() => !disabled && setOpen(true)}
      >
        <input
          ref={inputRef}
          type="text"
          className="flex-1 bg-transparent outline-none text-sm min-w-0"
          value={open ? search : displayValue}
          placeholder={displayValue || placeholder}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => !disabled && setOpen(true)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          readOnly={disabled}
        />
        <div className="flex items-center gap-1 flex-shrink-0">
          {value && !disabled && (
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 hover:bg-slate-100"
              onClick={handleClear}
              aria-label="清除"
            >
              <X className="h-3.5 w-3.5 text-slate-400" />
            </Button>
          )}
          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-400 transition-transform',
              open && 'rotate-180',
            )}
          />
        </div>
      </div>

      {open && createPortal(
        <div
          ref={popoverRef}
          className="fixed bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden"
          style={{ zIndex: 9999 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 p-2 border-b border-slate-100 bg-slate-50/50">
            <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 text-sm border-slate-200"
              autoFocus
              onKeyDown={handleKeyDown}
            />
          </div>

          <div
            ref={listRef}
            className="overflow-y-auto overflow-x-hidden overscroll-contain"
            style={{
              maxHeight: '320px',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <table className="w-full text-sm border-collapse">
              <thead className="sticky top-0 bg-slate-100 z-10">
                <tr>
                  <th
                    className="text-left px-3 py-2 font-medium text-slate-600 border-b border-slate-200"
                    style={{ width: '40px' }}
                  >
                    <span className="sr-only">选中</span>
                  </th>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className="text-left px-3 py-2 font-medium text-slate-600 border-b border-slate-200"
                      style={{ width: col.width }}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOptions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-3 py-6 text-center text-slate-400 text-sm"
                    >
                      {allowCustom && search.trim()
                        ? '无匹配项，可点下方自定义添加'
                        : '无匹配项'}
                    </td>
                  </tr>
                ) : (
                  filteredOptions.map((opt, idx) => {
                    const isSelected = opt[valueKey] === value;
                    const isActive = idx === activeIndex;
                    return (
                      <tr
                        key={opt[valueKey] ?? `${idx}`}
                        data-index={idx}
                        className={cn(
                          'cursor-pointer transition-colors',
                          isActive && 'bg-primary/5',
                          isSelected && 'bg-primary/10',
                          'hover:bg-slate-50',
                        )}
                        onClick={() => handleSelect(opt)}
                      >
                        <td className="px-3 py-2 border-b border-slate-100 w-10">
                          {isSelected && (
                            <Check className="h-4 w-4 text-primary" />
                          )}
                        </td>
                        {columns.map((col) => (
                          <td
                            key={col.key}
                            className="px-3 py-2 border-b border-slate-100 text-slate-700"
                          >
                            {opt[col.key] ?? ''}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {allowCustom && (
            <div className="border-t border-slate-100 p-2 bg-slate-50/50">
              <Button
                variant="outline"
                size="sm"
                className="w-full h-8 text-sm justify-start text-blue-600 border-blue-200 hover:bg-blue-50"
                disabled={!search.trim()}
                onClick={handleCustomConfirm}
              >
                <Plus className="h-4 w-4 mr-1" />
                自定义：{search.trim() ? `"${search.trim()}"` : '输入后可添加'}
              </Button>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
