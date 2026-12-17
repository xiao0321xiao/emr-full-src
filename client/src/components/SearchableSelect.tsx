import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, X, Plus, Check, Loader2 } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { cn } from '@/lib/utils';

export interface SearchableSelectProps<T> {
  items: T[];
  value: string | string[];
  onChange: (value: T | T[]) => void;
  searchKeys: (keyof T)[];
  labelKey: keyof T;
  valueKey: keyof T;
  subLabelKey?: keyof T;
  placeholder?: string;
  multiple?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  width?: string;
  disabled?: boolean;
  emptyText?: string;
  createText?: (keyword: string) => string;
  loading?: boolean;
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelectedLabel?: (item: T) => React.ReactNode;
  align?: 'start' | 'center' | 'end';
  onSearch?: (keyword: string) => void;
  showChips?: boolean;
  disableClientFilter?: boolean;
  headerExtra?: React.ReactNode;
  maxVisible?: number;
  confirmMode?: boolean;
  onConfirm?: (items: T[]) => void;
  isItemDisabled?: (item: T) => boolean;
  onOpenChange?: (open: boolean) => void;
  /** 面板最小宽度（px），医生这类长文本列表需要比触发器更宽 */
  panelMinWidth?: number;
  /** 面板是否允许向上翻转（默认允许，空间不足时向上展开） */
  flipUp?: boolean;
}

export function SearchableSelect<T extends object>({
  items,
  value,
  onChange,
  searchKeys,
  labelKey,
  valueKey,
  subLabelKey,
  placeholder = '请选择',
  multiple = false,
  allowCreate = false,
  onCreate,
  loading = false,
  width,
  disabled = false,
  emptyText = '无匹配结果',
  createText = (kw: string) => `新建：${kw}`,
  renderItem,
  renderSelectedLabel,
  align = 'start',
  onSearch,
  showChips = false,
  disableClientFilter = false,
  headerExtra,
  maxVisible = 100,
  confirmMode = false,
  onConfirm,
  isItemDisabled,
  onOpenChange,
  panelMinWidth = 200,
  flipUp = true,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const [tempValues, setTempValues] = useState<string[]>([]);
  const openedOnceRef = useRef(false);

  useEffect(() => {
    if (disableClientFilter) {
      setDebouncedSearch(search);
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, disableClientFilter]);

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const workingValues = multiple && confirmMode ? tempValues : valueArr;

  const getVal = (item: T, key: keyof T): unknown => item[key];

  const selectedItems = useMemo(
    () => items.filter((item) => valueArr.includes(String(getVal(item, valueKey)))),
    [items, valueArr, valueKey]
  );

  const tempSelectedItems = useMemo(
    () => items.filter((item) => tempValues.includes(String(getVal(item, valueKey)))),
    [items, tempValues, valueKey]
  );

  const filteredItems = useMemo(() => {
    const kw = debouncedSearch.trim().toLowerCase();
    if (!kw || disableClientFilter) return items;
    return items.filter((item) =>
      searchKeys.some((key) => {
        const val = getVal(item, key);
        return val != null && String(val).toLowerCase().includes(kw);
      })
    );
  }, [items, debouncedSearch, searchKeys, disableClientFilter]);

  useEffect(() => {
    if (onSearch) {
      onSearch(search);
    }
  }, [search, onSearch]);

  const isSelected = (item: T): boolean =>
    workingValues.includes(String(getVal(item, valueKey)));

  const handleSelect = (item: T) => {
    if (isItemDisabled && isItemDisabled(item)) return;
    if (multiple) {
      const current = (multiple && confirmMode ? tempValues : value) as string[];
      const itemVal = String(getVal(item, valueKey));
      const next = current.includes(itemVal)
        ? current.filter((v) => v !== itemVal)
        : [...current, itemVal];
      if (confirmMode) {
        setTempValues(next);
      } else {
        const nextItems = items.filter((it) =>
          next.includes(String(getVal(it, valueKey)))
        );
        onChange(nextItems);
      }
      searchInputRef.current?.focus();
    } else {
      onChange(item);
      setOpen(false);
      setSearch('');
    }
  };

  const handleToggle = () => {
    if (disabled) return;
    if (open) {
      handleClose();
    } else {
      handleOpen();
    }
  };

  const handleOpen = () => {
    if (disabled) return;
    if (multiple && confirmMode && !openedOnceRef.current) {
      setTempValues(valueArr.slice());
      openedOnceRef.current = true;
    }
    setOpen(true);
    onOpenChange?.(true);
    searchInputRef.current?.focus();
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    });
  };

  const handleClose = useCallback(() => {
    if (!open) return;
    setOpen(false);
    setSearch('');
    onOpenChange?.(false);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      const container = containerRef.current;
      const panel = panelRef.current;
      const insideContainer = container?.contains(target);
      const insidePanel = panel?.contains(target);
      if (!insideContainer && !insidePanel) {
        handleClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };

    timer = setTimeout(() => {
      if (!mounted) return;
      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('touchstart', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    }, 0);

    return () => {
      mounted = false;
      if (timer) clearTimeout(timer);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, handleClose]);

  const handleConfirm = () => {
    if (!multiple || !confirmMode) return;
    const nextItems = items.filter((it) =>
      tempValues.includes(String(getVal(it, valueKey)))
    );
    if (onConfirm) onConfirm(nextItems);
    onChange(nextItems);
    setOpen(false);
    setSearch('');
  };

  const handleCancel = () => {
    setTempValues([]);
    setOpen(false);
  };

  const handleCreate = () => {
    const kw = search.trim();
    if (!kw) return;
    if (onCreate) {
      onCreate(kw);
    }
    setSearch('');
    if (!multiple) setOpen(false);
    if (multiple && confirmMode) {
      setTempValues((prev) => [...prev, kw]);
    }
    searchInputRef.current?.focus();
  };

  const handleRemove = (itemVal: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!multiple) return;
    const current = value as string[];
    const next = current.filter((v) => v !== itemVal);
    const nextItems = items.filter((it) =>
      next.includes(String(getVal(it, valueKey)))
    );
    const itemValSet = new Set(items.map((it) => String(getVal(it, valueKey))));
    const customVals = next.filter((v) => !itemValSet.has(v));
    const customItems = customVals.map((v) => ({
      [valueKey]: v,
      [labelKey]: v,
    } as unknown as T));
    onChange([...nextItems, ...customItems]);
  };

  const customSingleLabel = useMemo(() => {
    if (multiple) return null;
    if (selectedItems.length > 0) return null;
    const singleValue = value as string;
    if (!singleValue) return null;
    const looksLikeId = /^[a-z]+[-_]/i.test(singleValue) ||
      /^[0-9a-f]{8}-/i.test(singleValue) ||
      /^custom_/.test(singleValue) ||
      /^[A-Z]+-\d/.test(singleValue);
    if (looksLikeId) return null;
    return singleValue;
  }, [value, selectedItems, multiple]);

  const customMultiItems = useMemo(() => {
    if (!multiple) return [] as string[];
    const valArr = value as string[];
    const itemVals = new Set(items.map((it) => String(getVal(it, valueKey))));
    return valArr.filter((v) => !itemVals.has(v));
  }, [value, items, multiple, valueKey]);

  const customMultiCount = customMultiItems.length;

  const triggerLabel = useMemo(() => {
    if (multiple) {
      const total = selectedItems.length + customMultiCount;
      if (total === 0) return null;
      const labels = selectedItems.map((item) => String(getVal(item, labelKey)));
      const allLabels = [...labels, ...customMultiItems];
      if (allLabels.length <= 2) {
        return allLabels.join('、');
      }
      return `${allLabels.slice(0, 2).join('、')} 等${allLabels.length}项`;
    }
    if (selectedItems[0]) {
      if (renderSelectedLabel) return renderSelectedLabel(selectedItems[0]);
      return String(getVal(selectedItems[0], labelKey));
    }
    return customSingleLabel;
  }, [selectedItems, customMultiCount, customMultiItems, customSingleLabel, multiple, labelKey, renderSelectedLabel]);

  const totalSelected = selectedItems.length + customMultiCount;

  const visibleItems = useMemo(() => {
    if (filteredItems.length <= maxVisible) return filteredItems;
    return filteredItems.slice(0, maxVisible);
  }, [filteredItems, maxVisible]);

  const showCreateOption = allowCreate && search.trim().length > 0;
  const hasMoreItems = filteredItems.length > maxVisible;

  const selectableItems = useMemo(() => {
    const base = visibleItems.filter(
      (item) => !(isItemDisabled && isItemDisabled(item))
    );
    if (showCreateOption) {
      return [...base, null];
    }
    return base;
  }, [visibleItems, showCreateOption, isItemDisabled]);

  const [activeIndex, setActiveIndex] = useState(0);

  /* 面板方向与高度：默认向下展开，下方空间不足时向上翻，
     并把列表高度收进可视区域，避免被外层弹窗/clip 挤成内部小滚动条。
     面板改为挂到 body 的 fixed 浮层，避免被外层弹窗、表格行、overflow 裁切或盖住。 */
  const [panelLayout, setPanelLayout] = useState<{
    up: boolean;
    maxH: number;
    left: number;
    width: number;
    top: number;
    bottom: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const measure = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const up = flipUp && below < 260 && above > below;
      const avail = up ? above : below;
      setPanelLayout({
        up,
        maxH: Math.max(160, Math.min(320, avail - 64)),
        left: rect.left,
        width: rect.width,
        top: rect.top,
        bottom: rect.bottom,
      });
    };
    measure();
    const onScroll = () => measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, flipUp]);

  useEffect(() => {
    setActiveIndex(0);
    activeIndexRef.current = 0;
  }, [debouncedSearch, open]);

  useEffect(() => {
    if (!open || !listRef.current || selectableItems.length === 0) return;
    const listEl = listRef.current;
    const idx = Math.max(0, Math.min(activeIndex, selectableItems.length - 1));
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

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!open) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
        return;
      }
      const total = selectableItems.length;
      if (total === 0) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleClose();
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % total;
          activeIndexRef.current = next;
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + total) % total;
          activeIndexRef.current = next;
          return next;
        });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const idx = activeIndexRef.current;
        const item = selectableItems[idx];
        if (item === null) {
          handleCreate();
        } else if (item) {
          handleSelect(item);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    },
    [open, selectableItems]
  );

  const handleItemMouseEnter = (idx: number) => {
    setActiveIndex(idx);
    activeIndexRef.current = idx;
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ width: width || '100%' }}
    >
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={open}
        aria-disabled={disabled}
        onClick={handleToggle}
        className={cn(
          'justify-between bg-white font-normal w-full',
          disabled && 'opacity-50 cursor-not-allowed',
          (multiple && totalSelected > 0) && 'h-auto py-1.5',
          (multiple && showChips && totalSelected > 0) && 'items-start'
        )}
      >
        {multiple && showChips ? (
          <div className="flex flex-wrap gap-1.5 flex-1 min-w-0 pr-1 max-h-24 overflow-y-auto">
            {totalSelected === 0 ? (
              <span className="text-slate-400 text-sm">{placeholder}</span>
            ) : (
              <>
                {selectedItems.map((item) => {
                  const val = String(getVal(item, valueKey));
                  const label = String(getVal(item, labelKey));
                  return (
                    <Badge
                      key={val}
                      variant="secondary"
                      className="flex items-center gap-1 h-6 py-0 px-2 text-xs font-normal"
                    >
                      <span className="text-xs whitespace-nowrap">{label}</span>
                      <button
                        type="button"
                        onClick={(e) => handleRemove(val, e)}
                        className="ml-0.5 text-slate-500 hover:text-red-500 flex-shrink-0"
                        aria-label={`移除${label}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  );
                })}
                {customMultiItems.map((val) => (
                  <Badge
                    key={val}
                    variant="secondary"
                    className="flex items-center gap-1 h-6 py-0 px-2 text-xs font-normal"
                  >
                    <span className="text-xs whitespace-nowrap">{val}</span>
                    <button
                      type="button"
                      onClick={(e) => handleRemove(val, e)}
                      className="ml-0.5 text-slate-500 hover:text-red-500 flex-shrink-0"
                      aria-label={`移除${val}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </>
            )}
          </div>
        ) : triggerLabel ? (
          <span className="truncate text-left flex-1">{triggerLabel}</span>
        ) : (
          <span className="text-slate-400 truncate text-left flex-1">
            {placeholder}
          </span>
        )}
        <ChevronDown className="w-4 h-4 ml-2 flex-shrink-0 opacity-50" />
      </Button>

      {open && panelLayout && createPortal(
        <div
          ref={panelRef}
          data-dropdown-panel
          className="fixed bg-white shadow-2xl border border-slate-300 rounded-md flex flex-col overflow-hidden"
          style={{
            left: Math.max(8, Math.min(panelLayout.left, window.innerWidth - Math.max(panelLayout.width, panelMinWidth) - 8)),
            width: Math.max(panelLayout.width, panelMinWidth),
            ...(panelLayout.up
              ? { bottom: window.innerHeight - panelLayout.top + 4 }
              : { top: panelLayout.bottom + 4 }),
            zIndex: 2147482000,
            /* 面板 portal 到 body：弹窗（Radix Dialog modal）会把 body 设成 pointer-events:none，
               不显式放开就会吞掉第一次点击（表现为点两下才选中）。 */
            pointerEvents: 'auto',
          }}
        >
          <div className="flex items-center border-b border-slate-200 pb-2 mb-2 mx-2 mt-2 flex-shrink-0">
            <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <Input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="搜索..."
              className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0"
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
          </div>

          {headerExtra && (
            <div className="pb-2 mb-2 border-b border-slate-200 flex-shrink-0">
              {headerExtra}
            </div>
          )}

          <div
            ref={listRef}
            className="overflow-y-auto overflow-x-auto flex-1 min-h-0 px-2 py-1 bg-white"
            style={{
              maxHeight: panelLayout.maxH + 'px',
              WebkitOverflowScrolling: 'touch',
              overscrollBehavior: 'contain',
            }}
          >
            {filteredItems.length === 0 && !showCreateOption ? (
              loading ? (
                <div className="py-6 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  加载中...
                </div>
              ) : (
                <div className="py-6 text-center text-sm text-slate-400">
                  {emptyText}
                </div>
              )
            ) : (
              <>
                {visibleItems.map((item) => {
                  const selected = isSelected(item);
                  const selectableIdx = selectableItems.indexOf(item as T);
                  const isActive = selectableIdx === activeIndex;
                  return (
                    <div
                      key={String(getVal(item, valueKey))}
                      data-option-index={selectableIdx >= 0 ? selectableIdx : undefined}
                      /* 按住列表项时不要让搜索框失焦：失焦会触发列表重渲染，
                         mousedown 的元素被替换掉，click 就落空，表现为「点两下才选中」 */
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => {
                        if (selectableIdx >= 0) handleItemMouseEnter(selectableIdx);
                      }}
                      className={cn(
                        'px-3 py-2 rounded-md transition-colors w-max min-w-full',
                        isItemDisabled && isItemDisabled(item)
                          ? 'opacity-50 cursor-not-allowed pointer-events-none'
                          : 'cursor-pointer',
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
                        <div className="flex flex-col gap-0.5 whitespace-nowrap">
                          <div className="text-sm font-medium">
                            {String(getVal(item, labelKey))}
                          </div>
                          {subLabelKey && getVal(item, subLabelKey) != null && (
                            <div className="text-xs text-slate-500">
                              {String(getVal(item, subLabelKey))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {showCreateOption && (
                  <div
                    data-option-index={selectableItems.length - 1}
                    onClick={handleCreate}
                    onMouseEnter={() => {
                      setActiveIndex(selectableItems.length - 1);
                      activeIndexRef.current = selectableItems.length - 1;
                    }}
                    className={cn(
                      'px-3 py-2 rounded-md cursor-pointer transition-colors flex items-center gap-2 text-sm font-medium w-max min-w-full',
                      activeIndex === selectableItems.length - 1
                        ? 'bg-blue-50 text-blue-700'
                        : 'hover:bg-blue-50 text-blue-600'
                    )}
                  >
                    <Plus className="w-4 h-4" />
                    {createText(search.trim())}
                  </div>
                )}
                {hasMoreItems && !showCreateOption && (
                  <div className="px-3 py-2 text-center text-xs text-slate-400">
                    共 {filteredItems.length} 条，仅显示前 {maxVisible} 条，继续输入关键词缩小范围
                  </div>
                )}
              </>
            )}
          </div>

          {multiple && confirmMode && (
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-200 bg-slate-50 flex-shrink-0">
              <span className="text-xs text-slate-500">
                已选{' '}
                <span className="font-semibold text-blue-600">
                  {tempValues.length}
                </span>{' '}
                项
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                  className="h-7 text-xs"
                >
                  取消
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirm}
                  disabled={tempValues.length === 0}
                  className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                >
                  确认
                </Button>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

export default SearchableSelect;
