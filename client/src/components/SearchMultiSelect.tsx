import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, X, Plus, Check, Loader2 } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { cn } from '@/lib/utils';

export interface SearchMultiSelectProps<T extends object> {
  items: T[];
  value: string | string[];
  onChange: (value: string | string[] | T | T[]) => void;
  labelKey: keyof T;
  valueKey: keyof T;
  subLabelKey?: keyof T;
  searchKeys?: (keyof T)[];
  placeholder?: string;
  multiple?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  disabled?: boolean;
  loading?: boolean;
  emptyText?: string;
  maxHeight?: number;
  onSearch?: (keyword: string) => void;
  width?: string | number;
  className?: string;
  confirmMode?: boolean;
  onConfirm?: (items: T[]) => void;
  createText?: (keyword: string) => string;
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelectedLabel?: (item: T) => React.ReactNode;
  headerExtra?: React.ReactNode;
}

export function SearchMultiSelect<T extends object>({
  items,
  value,
  onChange,
  labelKey,
  valueKey,
  subLabelKey,
  searchKeys,
  placeholder = '请选择',
  multiple = false,
  allowCreate = false,
  onCreate,
  disabled = false,
  loading = false,
  emptyText = '无匹配结果',
  maxHeight = 320,
  onSearch,
  width,
  className,
  confirmMode,
  onConfirm,
  createText = (kw: string) => `新建：${kw}`,
  renderItem,
  renderSelectedLabel,
  headerExtra,
}: SearchMultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [tempValues, setTempValues] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const activeIndexRef = useRef(0);
  const openedOnceRef = useRef(false);

  const effectiveSearchKeys = searchKeys ?? [labelKey];
  const effectiveConfirmMode = multiple ? (confirmMode ?? false) : false;
  const isRemote = Boolean(onSearch);

  // ----- value helpers -----
  const valueArr = useMemo<string[]>(() => {
    if (multiple) return (value as string[]) ?? [];
    return value ? [value as string] : [];
  }, [value, multiple]);

  const workingValues = useMemo<string[]>(() => {
    if (multiple && effectiveConfirmMode) return tempValues;
    return valueArr;
  }, [multiple, effectiveConfirmMode, tempValues, valueArr]);

  const getVal = (item: T, key: keyof T): string => {
    const v = item[key];
    return v == null ? '' : String(v);
  };

  const isSelected = (item: T): boolean => {
    return workingValues.includes(getVal(item, valueKey));
  };

  // ----- selected items for display -----
  const selectedItems = useMemo<T[]>(() => {
    return items.filter((item) => valueArr.includes(getVal(item, valueKey)));
  }, [items, valueArr, valueKey]);

  const customValueLabels = useMemo<string[]>(() => {
    if (!multiple) return [];
    const valSet = new Set(items.map((it) => getVal(it, valueKey)));
    return valueArr.filter((v) => !valSet.has(v));
  }, [valueArr, items, multiple, valueKey]);

  // ----- filtering -----
  useEffect(() => {
    if (isRemote) {
      setDebouncedSearch(search);
      return;
    }
    const timer = setTimeout(() => setDebouncedSearch(search), 150);
    return () => clearTimeout(timer);
  }, [search, isRemote]);

  useEffect(() => {
    if (onSearch) onSearch(search);
  }, [search, onSearch]);

  const filteredItems = useMemo<T[]>(() => {
    if (isRemote) return items;
    const kw = debouncedSearch.trim().toLowerCase();
    if (!kw) return items;
    return items.filter((item) =>
      effectiveSearchKeys.some((key) => {
        const val = getVal(item, key);
        return val.toLowerCase().includes(kw);
      })
    );
  }, [items, debouncedSearch, effectiveSearchKeys, isRemote]);

  const showCreateOption =
    allowCreate && search.trim().length > 0 &&
    (filteredItems.length === 0 ||
      !filteredItems.some(
        (it) => getVal(it, labelKey).toLowerCase() === search.trim().toLowerCase()
      ));

  // selectable list includes create option at the end
  const selectableItems = useMemo<(T | null)[]>(() => {
    const base: (T | null)[] = [...filteredItems];
    if (showCreateOption) base.push(null);
    return base;
  }, [filteredItems, showCreateOption]);

  // ----- open / close -----
  const handleOpen = () => {
    if (disabled) return;
    if (multiple && effectiveConfirmMode && !openedOnceRef.current) {
      setTempValues(valueArr.slice());
      openedOnceRef.current = true;
    }
    // reset temp values from external value each time we open
    if (multiple && effectiveConfirmMode) {
      setTempValues(valueArr.slice());
    }
    setOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const handleClose = useCallback(() => {
    setOpen(false);
    setSearch('');
  }, []);

  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let target: HTMLElement | null = null;
    const el = containerRef.current;
    if (el) {
      target = el.closest('[data-slot="dialog-content"], [role="dialog"]') as HTMLElement | null;
    }
    if (!target) target = document.body;
    setPortalContainer(target);
  }, []);

  // outside click: mousedown on document, close if target not inside panel or trigger
  useEffect(() => {
    if (!open) return;
    const handleDocMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const insidePanel =
        panelRef.current && panelRef.current.contains(target);
      const insideTrigger =
        containerRef.current && containerRef.current.contains(target);
      if (!insidePanel && !insideTrigger) {
        handleClose();
      }
    };
    document.addEventListener('mousedown', handleDocMouseDown);
    return () => document.removeEventListener('mousedown', handleDocMouseDown);
  }, [open, handleClose]);

  // ----- portal panel positioning -----
  const positionPanel = useCallback(() => {
    if (!containerRef.current || !panelRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const panel = panelRef.current;
    const isInDialog = portalContainer && portalContainer !== document.body;

    if (isInDialog) {
      panel.style.position = 'absolute';
      const containerRect = portalContainer!.getBoundingClientRect();
      panel.style.left = `${rect.left - containerRect.left}px`;
      panel.style.width = `${rect.width}px`;
      const panelHeight = panel.offsetHeight || maxHeight + 60;
      const spaceBelow = containerRect.bottom - rect.bottom - 8;
      const spaceAbove = rect.top - containerRect.top - 8;
      if (spaceBelow < panelHeight && spaceAbove > spaceBelow) {
        panel.style.top = `${rect.top - containerRect.top - panelHeight - 4}px`;
      } else {
        panel.style.top = `${rect.bottom - containerRect.top + 4}px`;
      }
    } else {
      panel.style.position = 'fixed';
      panel.style.width = `${rect.width}px`;
      panel.style.left = `${rect.left}px`;
      const panelHeight = panel.offsetHeight || maxHeight + 60;
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      if (spaceBelow < panelHeight && spaceAbove > spaceBelow) {
        panel.style.top = `${rect.top - panelHeight - 4}px`;
      } else {
        panel.style.top = `${rect.bottom + 4}px`;
      }
    }
    panel.style.zIndex = '999999';
  }, [portalContainer, maxHeight]);

  useEffect(() => {
    if (!open) return;
    positionPanel();
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      positionPanel();
      raf2 = requestAnimationFrame(() => positionPanel());
    });
    const handleReposition = () => positionPanel();
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, positionPanel]);

  // ----- selection logic -----
  const emitValueFromItems = (vals: string[]) => {
    const matchedItems = items.filter((it) =>
      vals.includes(getVal(it, valueKey))
    );
    // custom values not in items are preserved as string values
    const itemValSet = new Set(matchedItems.map((it) => getVal(it, valueKey)));
    const customVals = vals.filter((v) => !itemValSet.has(v));
    if (multiple) {
      const customItems = customVals.map(
        (v) =>
          ({
            [valueKey]: v,
            [labelKey]: v,
          } as unknown as T)
      );
      onChange([...matchedItems, ...customItems] as T[]);
    } else {
      if (matchedItems[0]) {
        onChange(matchedItems[0]);
      } else if (customVals[0]) {
        onChange(customVals[0]);
      }
    }
  };

  const handleSelect = (item: T) => {
    const itemVal = getVal(item, valueKey);
    if (multiple) {
      const current = workingValues;
      const next = current.includes(itemVal)
        ? current.filter((v) => v !== itemVal)
        : [...current, itemVal];
      if (effectiveConfirmMode) {
        setTempValues(next);
      } else {
        emitValueFromItems(next);
      }
      searchInputRef.current?.focus();
    } else {
      // single select: commit and close
      onChange(item);
      setOpen(false);
      setSearch('');
    }
  };

  const handleConfirm = () => {
    if (!multiple || !effectiveConfirmMode) return;
    const vals = tempValues.slice();
    emitValueFromItems(vals);
    if (onConfirm) {
      const matched = items.filter((it) =>
        vals.includes(getVal(it, valueKey))
      );
      const itemValSet = new Set(matched.map((it) => getVal(it, valueKey)));
      const customVals = vals.filter((v) => !itemValSet.has(v));
      const customItems = customVals.map(
        (v) =>
          ({
            [valueKey]: v,
            [labelKey]: v,
          } as unknown as T)
      );
      onConfirm([...matched, ...customItems] as T[]);
    }
    setOpen(false);
    setSearch('');
  };

  const handleClear = () => {
    if (multiple && effectiveConfirmMode) {
      setTempValues([]);
    } else if (multiple) {
      emitValueFromItems([]);
    } else {
      onChange('');
    }
    searchInputRef.current?.focus();
  };

  const handleCreate = () => {
    const kw = search.trim();
    if (!kw) return;
    if (onCreate) {
      onCreate(kw);
    }
    setSearch('');
    if (!multiple) {
      setOpen(false);
    }
    if (multiple && effectiveConfirmMode) {
      setTempValues((prev) => [...prev, kw]);
    }
    searchInputRef.current?.focus();
  };

  const handleRemoveTag = (val: string, e: ReactMouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    const next = valueArr.filter((v) => v !== val);
    if (multiple) {
      emitValueFromItems(next);
    }
  };

  const handleClearTrigger = (e: ReactMouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    if (multiple) {
      emitValueFromItems([]);
    } else {
      onChange('');
    }
  };

  // ----- keyboard navigation -----
  useEffect(() => {
    setActiveIndex(0);
    activeIndexRef.current = 0;
  }, [debouncedSearch, open]);

  useEffect(() => {
    if (!open || !listRef.current || selectableItems.length === 0) return;
    const listEl = listRef.current;
    const idx = Math.max(
      0,
      Math.min(activeIndex, selectableItems.length - 1)
    );
    const itemEl = listEl.querySelector<HTMLElement>(
      `[data-option-index="${idx}"]`
    );
    if (itemEl) {
      const listRect = listEl.getBoundingClientRect();
      const itemRect = itemEl.getBoundingClientRect();
      if (itemRect.top < listRect.top) {
        listEl.scrollTop -= listRect.top - itemRect.top + 4;
      } else if (itemRect.bottom > listRect.bottom) {
        listEl.scrollTop += itemRect.bottom - listRect.bottom + 4;
      }
    }
  }, [activeIndex, open, selectableItems.length]);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
      return;
    }
    const total = selectableItems.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (total === 0) return;
      setActiveIndex((prev) => {
        const next = (prev + 1) % total;
        activeIndexRef.current = next;
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (total === 0) return;
      setActiveIndex((prev) => {
        const next = (prev - 1 + total) % total;
        activeIndexRef.current = next;
        return next;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (total === 0) return;
      const idx = activeIndexRef.current;
      const item = selectableItems[idx];
      if (item === null) {
        handleCreate();
      } else if (item) {
        handleSelect(item as T);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  const handleItemMouseEnter = (idx: number) => {
    setActiveIndex(idx);
    activeIndexRef.current = idx;
  };

  // ----- trigger display -----
  const hasValue = valueArr.length > 0;

  const singleLabel = useMemo(() => {
    if (multiple) return null;
    if (selectedItems[0]) {
      if (renderSelectedLabel) return renderSelectedLabel(selectedItems[0]);
      return getVal(selectedItems[0], labelKey);
    }
    const v = value as string;
    if (v) return v;
    return null;
  }, [multiple, selectedItems, renderSelectedLabel, labelKey, value]);

  // ----- render -----
  return (
    <div
      ref={containerRef}
      className={cn('relative', className)}
      style={{ width: width ?? '100%' }}
    >
      {/* Trigger */}
      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={handleOpen}
        className={cn(
          'flex items-center gap-1 w-full min-h-9 px-2.5 py-1',
          'rounded-md border border-slate-200 bg-white',
          'hover:border-slate-300 transition-colors cursor-text',
          'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          multiple && hasValue && 'h-auto min-h-[36px]'
        )}
      >
        {multiple && hasValue ? (
          <div className="flex flex-wrap gap-1 flex-1 min-w-0 pr-1">
            {selectedItems.map((item) => {
              const val = getVal(item, valueKey);
              const label = renderSelectedLabel
                ? (renderSelectedLabel(item) as React.ReactNode)
                : getVal(item, labelKey);
              return (
                <Badge
                  key={val}
                  variant="secondary"
                  className="flex items-center gap-1 h-6 py-0 px-2 text-xs font-normal"
                >
                  <span className="max-w-[140px] truncate">{label}</span>
                  <button
                    type="button"
                    onClick={(e) => handleRemoveTag(val, e)}
                    className="ml-0.5 text-slate-500 hover:text-red-500 flex-shrink-0"
                    aria-label={`移除${String(label)}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              );
            })}
            {customValueLabels.map((val) => (
              <Badge
                key={val}
                variant="secondary"
                className="flex items-center gap-1 h-6 py-0 px-2 text-xs font-normal"
              >
                <span className="max-w-[140px] truncate">{val}</span>
                <button
                  type="button"
                  onClick={(e) => handleRemoveTag(val, e)}
                  className="ml-0.5 text-slate-500 hover:text-red-500 flex-shrink-0"
                  aria-label={`移除${val}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        ) : singleLabel ? (
          <span className="flex-1 truncate text-sm text-slate-800 text-left">
            {singleLabel}
          </span>
        ) : (
          <span className="flex-1 truncate text-sm text-slate-400 text-left">
            {placeholder}
          </span>
        )}

        <div className="flex items-center gap-0.5 flex-shrink-0">
          {hasValue && !disabled && (
            <button
              type="button"
              onClick={handleClearTrigger}
              className="p-1 text-slate-400 hover:text-slate-600"
              aria-label="清空"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={cn(
              'w-4 h-4 text-slate-400 transition-transform',
              open && 'rotate-180'
            )}
          />
        </div>
      </div>

      {/* Panel */}
      {open && portalContainer && createPortal(
        <div
          ref={panelRef}
          data-dropdown-panel
          className="bg-white border border-slate-200 rounded-lg shadow-[0_4px_20px_rgba(0_0_0_0.12)] flex flex-col overflow-hidden pointer-events-auto"
          style={{ position: 'fixed', zIndex: 9999 }}

        >
          {/* Search input */}
          <div className="flex items-center px-3 py-2 border-b border-slate-100 flex-shrink-0">
            <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <Input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="搜索..."
              className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setSearch('');
                  searchInputRef.current?.focus();
                }}
                className="ml-1 p-1 text-slate-400 hover:text-slate-600"
                aria-label="清空搜索"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {loading && (
              <Loader2 className="w-4 h-4 text-slate-400 animate-spin ml-1 flex-shrink-0" />
            )}
          </div>

          {/* Header extra */}
          {headerExtra && (
            <div className="px-3 py-2 border-b border-slate-100 flex-shrink-0">
              {headerExtra}
            </div>
          )}

          {/* List */}
          <div
            ref={listRef}
            role="listbox"
            className="overflow-y-auto overflow-x-hidden px-2 py-1"
            style={{
              maxHeight: `${maxHeight}px`,
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {filteredItems.length === 0 && !showCreateOption ? (
              <div className="py-6 text-center text-sm text-slate-400">
                {emptyText}
              </div>
            ) : (
              <>
                {filteredItems.map((item, idx) => {
                  const selected = isSelected(item);
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={getVal(item, valueKey)}
                      data-option-index={idx}
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => handleItemMouseEnter(idx)}
                      className={cn(
                        'px-3 py-2 rounded-md cursor-pointer transition-colors',
                        selected
                          ? 'bg-blue-50 text-blue-700'
                          : isActive
                            ? 'bg-slate-100 text-slate-900'
                            : 'hover:bg-slate-50 text-slate-700'
                      )}
                    >
                      {renderItem ? (
                        renderItem(item, selected)
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          <div className="text-sm font-medium">
                            {getVal(item, labelKey)}
                          </div>
                          {subLabelKey &&
                            getVal(item, subLabelKey) && (
                              <div className="text-xs text-slate-500">
                                {getVal(item, subLabelKey)}
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {showCreateOption && (
                  <div
                    data-option-index={filteredItems.length}
                    role="option"
                    onClick={handleCreate}
                    onMouseEnter={() =>
                      handleItemMouseEnter(filteredItems.length)
                    }
                    className={cn(
                      'px-3 py-2 rounded-md cursor-pointer transition-colors flex items-center gap-2 text-sm font-medium',
                      activeIndex === filteredItems.length
                        ? 'bg-blue-50 text-blue-700'
                        : 'hover:bg-blue-50 text-blue-600'
                    )}
                  >
                    <Plus className="w-4 h-4" />
                    {createText(search.trim())}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer: confirm + clear (multi select) */}
          {multiple && (
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-slate-50 flex-shrink-0 pointer-events-auto">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleClear}
                className="h-7 text-xs"
              >
                清空
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  已选{' '}
                  <span className="font-semibold text-blue-600">
                    {valueArr.length}
                  </span>{' '}
                  项
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="h-7 text-xs"
                >
                  确定
                </Button>
              </div>
            </div>
          )}
        </div>,
        portalContainer
      )}
    </div>
  );
}

export default SearchMultiSelect;
