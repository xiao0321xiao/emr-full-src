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
  multiple?: false;
}

interface SearchableTableMultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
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
  multiple: true;
  maxTagCount?: number;
}

type Props = SearchableTableSelectProps | SearchableTableMultiSelectProps;

function isMulti(props: Props): props is SearchableTableMultiSelectProps {
  return props.multiple === true;
}

export function SearchableTableSelect(props: Props) {
  const {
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
  } = props;

  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let target: HTMLElement | null = null;
    const el = triggerRef.current;
    if (el) {
      target = el.closest('[data-slot="dialog-content"], [role="dialog"]') as HTMLElement | null;
    }
    if (!target) target = document.body;
    setPortalContainer(target);
  }, []);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const valueArr = useMemo<string[]>(() => {
    if (isMulti(props)) return props.value;
    return props.value ? [props.value] : [];
  }, [props]);

  const setValueArr = useCallback((next: string[]) => {
    if (isMulti(props)) {
      props.onChange(next);
    } else {
      props.onChange(next[0] ?? '');
    }
  }, [props]);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter((opt) =>
      Object.values(opt).some(
        (v) => v && String(v).toLowerCase().includes(q),
      ),
    );
  }, [options, search]);

  const getLabel = useCallback((val: string): string => {
    const found = options.find((o) => o[valueKey] === val);
    return found ? found[labelKey] ?? '' : val;
  }, [options, valueKey, labelKey]);

  const toggleOption = useCallback((optVal: string) => {
    const exists = valueArr.includes(optVal);
    if (exists) {
      setValueArr(valueArr.filter((v) => v !== optVal));
    } else {
      setValueArr([...valueArr, optVal]);
    }
  }, [valueArr, setValueArr]);

  const handleSelect = useCallback(
    (option: TableSelectOption) => {
      const optVal = option[valueKey] ?? option[labelKey] ?? '';
      if (!optVal) return;
      if (isMulti(props)) {
        toggleOption(optVal);
      } else {
        setValueArr([optVal]);
        setOpen(false);
        setSearch('');
      }
    },
    [props, valueKey, labelKey, toggleOption, setValueArr],
  );

  const handleCustomConfirm = useCallback(() => {
    const trimmed = search.trim();
    if (!trimmed) return;
    if (isMulti(props)) {
      if (!valueArr.includes(trimmed)) {
        props.onChange([...valueArr, trimmed]);
      }
      setSearch('');
    } else {
      props.onChange(trimmed);
      setOpen(false);
      setSearch('');
    }
  }, [search, props, valueArr]);

  const handleRemoveTag = useCallback((e: React.MouseEvent, val: string) => {
    e.stopPropagation();
    setValueArr(valueArr.filter((v) => v !== val));
  }, [valueArr, setValueArr]);

  const handleClear = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setValueArr([]);
  }, [setValueArr]);

  const positionPopover = useCallback(() => {
    if (!triggerRef.current || !popoverRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const pop = popoverRef.current;
    const isInDialog = portalContainer && portalContainer !== document.body;

    if (isInDialog) {
      pop.style.position = 'absolute';
      const containerRect = portalContainer!.getBoundingClientRect();
      pop.style.left = `${rect.left - containerRect.left}px`;
      pop.style.width = `${rect.width}px`;
      const popHeight = pop.offsetHeight || 320;
      const spaceBelow = containerRect.bottom - rect.bottom - 8;
      const spaceAbove = rect.top - containerRect.top - 8;
      if (spaceBelow < popHeight && spaceAbove > spaceBelow) {
        pop.style.top = `${rect.top - containerRect.top - popHeight - 4}px`;
      } else {
        pop.style.top = `${rect.bottom - containerRect.top + 4}px`;
      }
    } else {
      pop.style.position = 'fixed';
      pop.style.width = `${rect.width}px`;
      pop.style.left = `${rect.left}px`;
      const popHeight = pop.offsetHeight || 320;
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      if (spaceBelow < popHeight && spaceAbove > spaceBelow) {
        pop.style.top = `${rect.top - popHeight - 4}px`;
      } else {
        pop.style.top = `${rect.bottom + 4}px`;
      }
    }
    pop.style.zIndex = '999999';
  }, [portalContainer]);

  useEffect(() => {
    if (open) {
      positionPopover();
      const raf1 = requestAnimationFrame(() => {
        positionPopover();
        const raf2 = requestAnimationFrame(() => positionPopover());
        return () => cancelAnimationFrame(raf2);
      });
      setTimeout(() => inputRef.current?.focus(), 0);
      return () => cancelAnimationFrame(raf1);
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
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (filteredOptions[activeIndex]) {
          handleSelect(filteredOptions[activeIndex]);
        } else if (allowCustom && search.trim() && isMulti(props)) {
          handleCustomConfirm();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    },
    [open, filteredOptions, activeIndex, handleSelect, allowCustom, search, handleCustomConfirm, props],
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

  const maxTagCount = isMulti(props) ? (props.maxTagCount ?? 5) : 0;
  const displayTags = useMemo(() => {
    if (!isMulti(props)) return [];
    if (valueArr.length <= maxTagCount) return valueArr.map((v) => ({ v, label: getLabel(v) }));
    return [
      ...valueArr.slice(0, maxTagCount).map((v) => ({ v, label: getLabel(v) })),
      { v: '__more__', label: `+${valueArr.length - maxTagCount}` },
    ];
  }, [props, valueArr, maxTagCount, getLabel]);

  const showTags = isMulti(props) && valueArr.length > 0;
  const showInputPlaceholder = !open && (!showTags || valueArr.length === 0);

  return (
    <div className={cn('relative w-full', className)}>
      <div
        ref={triggerRef}
        role="combobox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-multiselectable={isMulti(props)}
        className={cn(
          'flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 border rounded-md cursor-text bg-white min-h-9',
          disabled && 'opacity-50 cursor-not-allowed bg-slate-50',
          open ? 'border-primary ring-2 ring-primary/20' : 'border-input hover:border-slate-400',
        )}
        onClick={() => !disabled && setOpen(true)}
      >
        {showTags && displayTags.map(({ v, label }) => (
          v === '__more__' ? (
            <span
              key="more"
              className="inline-flex items-center h-6 px-2 text-xs text-slate-500 bg-slate-100 rounded"
            >
              {label}
            </span>
          ) : (
            <span
              key={v}
              className="inline-flex items-center h-6 px-2 text-xs text-slate-700 bg-slate-100 rounded gap-1"
            >
              <span className="max-w-[120px] truncate">{label}</span>
              {!disabled && (
                <button
                  type="button"
                  className="flex items-center justify-center text-slate-400 hover:text-slate-600"
                  onClick={(e) => handleRemoveTag(e, v)}
                  aria-label={`移除${label}`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          )
        ))}
        <input
          ref={inputRef}
          type="text"
          className="flex-1 min-w-[80px] bg-transparent outline-none text-sm"
          value={open ? search : ''}
          placeholder={showInputPlaceholder ? placeholder : ''}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => !disabled && setOpen(true)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          readOnly={disabled}
        />
        <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
          {valueArr.length > 0 && !disabled && (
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

      {open && portalContainer && createPortal(
        <div
          ref={popoverRef}
          data-dropdown-panel
          className="bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden pointer-events-auto"
          style={{ zIndex: 9999 }}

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
                    style={{ width: '32px' }}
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
                    const optVal = opt[valueKey] ?? '';
                    const isSelected = valueArr.includes(optVal);
                    const isActive = idx === activeIndex;
                    return (
                      <tr
                        key={optVal || `${idx}`}
                        data-index={idx}
                        className={cn(
                          'cursor-pointer transition-colors',
                          isActive && 'bg-primary/5',
                          isSelected && 'bg-primary/10',
                          'hover:bg-slate-50',
                        )}
                        onClick={() => handleSelect(opt)}
                      >
                        <td className="px-3 py-2 border-b border-slate-100 w-8">
                          <span
                            className={cn(
                              'inline-flex items-center justify-center w-4 h-4 rounded border text-white',
                              isSelected
                                ? 'bg-primary border-primary'
                                : 'border-slate-300 bg-white',
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                          </span>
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

          {isMulti(props) && (
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-slate-50/80">
              <span className="text-xs text-slate-500">
                已选 {valueArr.length} 项
              </span>
              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={() => setOpen(false)}
              >
                完成
              </Button>
            </div>
          )}
        </div>,
        portalContainer,
      )}
    </div>
  );
}

export default SearchableTableSelect;
