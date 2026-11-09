import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Search, ChevronDown, X, Plus, Check, Loader2 } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@client/src/components/ui/popover';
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
  /** 加载状态，显示旋转动画 */
  loading?: boolean;
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelectedLabel?: (item: T) => React.ReactNode;
  align?: 'start' | 'center' | 'end';
  onSearch?: (keyword: string) => void;
  showChips?: boolean;
  disableClientFilter?: boolean;
  /** 搜索框下方、列表上方的自定义内容区（如筛选按钮） */
  headerExtra?: React.ReactNode;
  /** 最多渲染条数，默认 100；传 Infinity 表示全量显示 */
  maxVisible?: number;
  /** 多选确认模式：打开后勾选不立即生效，点确认才提交，点取消则还原 */
  confirmMode?: boolean;
  /** 确认模式下的确认回调，未传则仍调用 onChange */
  onConfirm?: (items: T[]) => void;
  /** 触发按钮自定义样式类 */
  triggerClassName?: string;
  /** 可编辑模式：触发为输入框，可直接键入文本；仅单选模式有效 */
  editable?: boolean;
  /** 可编辑模式下，失焦时是否自动提交当前输入为自定义值（需配合 allowCreate） */
  commitOnBlur?: boolean;
  /** 可编辑模式下，点击清除按钮的回调；不传则用空值提交逻辑 */
  onClear?: () => void;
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
   triggerClassName = '',
   editable = false,
   commitOnBlur = true,
   onClear,
  }: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);
   const [search, setSearch] = useState('');
   const [debouncedSearch, setDebouncedSearch] = useState('');
   const searchInputRef = useRef<HTMLInputElement>(null);
   const listRef = useRef<HTMLDivElement>(null);
  // 多选确认模式下的临时选中项
  const [tempValues, setTempValues] = useState<string[]>([]);
  // 是否刚打开过（用于同步初始 tempValues）
  const openedOnceRef = useRef(false);

  // 搜索防抖：200ms 后才真正过滤，避免快速输入时每击键都重算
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

  // 多选确认模式：当前操作的 values（打开弹窗期间的临时状态）
  const workingValues = multiple && confirmMode ? tempValues : valueArr;

  const getVal = (item: T, key: keyof T): unknown => item[key];

  const selectedItems = useMemo(
    () => items.filter((item) => valueArr.includes(String(getVal(item, valueKey)))),
    [items, valueArr, valueKey]
  );

  // 确认模式下的临时选中 items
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

  // 通知外部搜索关键词变化（用于异步搜索）
  useEffect(() => {
    if (onSearch) {
      onSearch(search);
    }
  }, [search, onSearch]);

  const isSelected = (item: T): boolean =>
    workingValues.includes(String(getVal(item, valueKey)));

  const handleSelect = (item: T) => {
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
    } else {
      onChange(item);
      setOpen(false);
      setSearch('');
    }
  };

  // 确认模式：打开时同步初始值，取消时清空临时值
  const handleOpenChange = (o: boolean) => {
    if (disabled) return;
    if (o && multiple && confirmMode) {
      setTempValues(valueArr.slice());
      openedOnceRef.current = true;
    }
    if (!o) {
      // 关闭时清空搜索词，下次打开保持干净状态
      setSearch('');
      if (multiple && confirmMode) {
        // 外部点击关闭 → 视为取消，保留原值
        // 不主动 setTempValues，保持关闭时状态一致
      }
    }
    setOpen(o);
  };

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

  const handleCreate = (customKeyword?: string) => {
    const kw = (customKeyword ?? search).trim();
    if (!kw) return;
    if (onCreate) {
      onCreate(kw);
    }
    setSearch('');
    if (!multiple) setOpen(false);
    if (multiple && confirmMode) {
      setTempValues((prev) => [...prev, kw]);
    }
  };

  // ===== 可编辑模式：输入框直接编辑 + 失焦提交 =====
  const [editableFocused, setEditableFocused] = useState(false);

  // 可编辑模式下的显示文本
  const editableDisplayText = useMemo(() => {
    if (multiple) return '';
    if (editableFocused) return search;
    if (selectedItems[0]) {
      if (renderSelectedLabel) {
        // renderSelectedLabel 可能返回 ReactNode，可编辑模式下取文本 fallback
        const labelVal = String(getVal(selectedItems[0], labelKey));
        return labelVal;
      }
      return String(getVal(selectedItems[0], labelKey));
    }
    return customSingleLabel ?? '';
  }, [multiple, editableFocused, selectedItems, renderSelectedLabel, labelKey, customSingleLabel, search]);

  // 可编辑模式：打开时初始化搜索词为当前显示文本
  useEffect(() => {
    if (editable && open && !multiple && !editableFocused) {
      // 打开且非聚焦态（如点击下拉箭头），将搜索词设为当前值
      setSearch(editableDisplayText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editable, multiple]);

  const handleEditableFocus = () => {
    if (disabled) return;
    setEditableFocused(true);
    setOpen(true);
    // 聚焦时用当前显示文本填充搜索
    if (!search) {
      setSearch(editableDisplayText);
    }
  };

  const handleEditableBlur = () => {
    setEditableFocused(false);
    // 延迟一下，让点击下拉项先完成
    setTimeout(() => {
      if (listRef.current && document.activeElement && listRef.current.contains(document.activeElement)) {
        return;
      }
      if (commitOnBlur && allowCreate && !multiple) {
        const kw = search.trim();
        if (kw) {
          // 检查是否精确匹配已有项
          const exact = items.find(
            (item) => String(getVal(item, labelKey)).toLowerCase() === kw.toLowerCase()
          );
          if (exact) {
            onChange(exact);
          } else if (!valueArr.includes(kw) || customSingleLabel !== kw) {
            // 自定义值：提交
            handleCreate(kw);
          }
        }
      }
      setOpen(false);
    }, 150);
  };

  const handleEditableKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const kw = search.trim();
      if (!kw) {
        setOpen(false);
        return;
      }
      // 如果有匹配项且第一项可见，选第一项
      if (filteredItems.length > 0) {
        const first = filteredItems[0];
        const firstLabel = String(getVal(first, labelKey));
        // 如果输入和第一项 label 精确匹配，直接选
        if (firstLabel.toLowerCase() === kw.toLowerCase()) {
          handleSelect(first);
          return;
        }
      }
      // 否则：允许自定义则创建，不允许则选第一项
      if (allowCreate) {
        handleCreate(kw);
      } else if (filteredItems.length > 0) {
        handleSelect(filteredItems[0]);
      }
    }
    if (e.key === 'Escape') {
      setSearch('');
      setOpen(false);
    }
  };

  // 可编辑模式下，选中项后更新 search 为显示 label（保持输入框显示选中项文本）
  useEffect(() => {
    if (editable && !multiple && !open && selectedItems[0]) {
      setSearch(String(getVal(selectedItems[0], labelKey)));
    }
  }, [editable, multiple, open, selectedItems, labelKey]);

  const handleRemove = (itemVal: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!multiple) return;
    const current = value as string[];
    const next = current.filter((v) => v !== itemVal);
    const nextItems = items.filter((it) =>
      next.includes(String(getVal(it, valueKey)))
    );
    // 保留自定义项（不在 items 中的 value）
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
    // 不显示原始 ID/编码作为展示标签（避免显示 dept-xxx、SURG-xxx 等编码）
    // 如果值看起来像 ID/编码（含连字符、UUID、纯数字+字母组合），返回 null 让 placeholder 兜底
    const looksLikeId = /^[a-z]+[-_]/i.test(singleValue) ||  // dept-xxx、surg_xxx
      /^[0-9a-f]{8}-/i.test(singleValue) ||                  // UUID
      /^custom_/.test(singleValue) ||                          // 自定义项
      /^[A-Z]+-\d/.test(singleValue);                          // SURG-001、ICD-xxx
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

  useEffect(() => {
     if (open && searchInputRef.current) {
       setTimeout(() => searchInputRef.current?.focus(), 0);
     }
   }, [open]);

  // 列表滚动边界处理：滚动到顶/底时阻止页面继续滚动（scroll chaining）
  // 直接绑定在列表元素上，使用非捕获模式，确保列表自身可以正常滚动
  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      // 没有滚动条时不拦截，让滚轮事件自然穿透到父级
      if (scrollHeight <= clientHeight + 1) return;
      const goingDown = e.deltaY > 0;
      const goingUp = e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      const atTop = scrollTop <= 0;
      // 到达边界时才阻止默认行为，防止滚动连带到页面
      if ((goingDown && atBottom) || (goingUp && atTop)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [open]);

  const visibleItems = useMemo(() => {
    if (filteredItems.length <= maxVisible) return filteredItems;
    return filteredItems.slice(0, maxVisible);
  }, [filteredItems, maxVisible]);

  const showCreateOption = allowCreate && search.trim().length > 0;
  const hasMoreItems = filteredItems.length > maxVisible;

  // 可编辑模式：Input 触发 + Portal 下拉
  if (editable && !multiple) {
    return (
      <div className="relative" style={{ width: width || '100%' }}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <Input
            ref={searchInputRef as React.RefObject<HTMLInputElement>}
            className="pl-9 pr-8"
            placeholder={placeholder}
            value={editableDisplayText}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!open) setOpen(true);
              if (onSearch) onSearch(e.target.value);
            }}
            onFocus={handleEditableFocus}
            onBlur={handleEditableBlur}
            onKeyDown={handleEditableKeyDown}
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
          />
          {(search || valueArr.length > 0) && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setSearch('');
                if (onClear) {
                  onClear();
                } else if (multiple) {
                  onChange([] as unknown as T[]);
                }
                searchInputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="清除"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 下拉列表 */}
        {open && (
          <div
            ref={listRef}
            className="absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-slate-200 rounded-md shadow-lg flex flex-col overflow-hidden max-h-80"
          >
            {headerExtra && (
              <div className="pb-2 mb-2 border-b border-slate-200 flex-shrink-0">
                {headerExtra}
              </div>
            )}
            <div className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 px-2 py-1 bg-white">
              {loading ? (
                <div className="py-6 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  加载中...
                </div>
              ) : filteredItems.length === 0 && !showCreateOption ? (
                <div className="py-6 text-center text-sm text-slate-400">
                  {emptyText}
                </div>
              ) : (
                <>
                  {visibleItems.map((item) => {
                    const selected = isSelected(item);
                    return (
                      <div
                        key={String(getVal(item, valueKey))}
                        onClick={() => handleSelect(item)}
                        className={cn(
                          'px-3 py-2 rounded-md cursor-pointer transition-colors',
                          selected
                            ? 'bg-blue-50 text-blue-700'
                            : 'hover:bg-slate-50 text-slate-700'
                        )}
                      >
                        {renderItem ? (
                          renderItem(item, selected)
                        ) : (
                          <div className="flex flex-col gap-0.5">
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
                      onClick={() => handleCreate()}
                      className="px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-blue-50 text-blue-600 flex items-center gap-2 text-sm font-medium"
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
          </div>
        )}
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-disabled={disabled}
          className={cn(
            'justify-between bg-white font-normal w-full',
            disabled && 'opacity-50 cursor-not-allowed',
            (multiple && totalSelected > 0) && 'h-auto py-1.5',
            (multiple && showChips && totalSelected > 0) && 'items-start',
            triggerClassName,
          )}
           style={{ width: width || '100%' }}
         >
           {multiple && showChips ? (
             <div className="flex flex-wrap gap-1 flex-1 min-w-0 pr-1">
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
                         <span className="max-w-[120px] truncate">{label}</span>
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
                       <span className="max-w-[120px] truncate">{val}</span>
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
      </PopoverTrigger>
       <PopoverContent
           className="w-[var(--radix-popover-trigger-width)] p-0 z-[1000] bg-white shadow-lg border border-slate-200 flex flex-col overflow-hidden"
          align={align}
          side="bottom"
          sideOffset={4}
          avoidCollisions
          collisionPadding={8}
          style={{
            width: 'var(--radix-popover-trigger-width)',
            maxHeight: 'min(var(--radix-popover-content-available-height, 400px), 400px)',
            backgroundColor: '#fff',
          }}
        >
         <div className="flex items-center border-b border-slate-200 pb-2 mb-2 mx-2 mt-2 flex-shrink-0">
          <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
          <Input
            ref={searchInputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索..."
            className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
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
            className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 px-2 py-1 bg-white"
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
                return (
                  <div
                    key={String(getVal(item, valueKey))}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'px-3 py-2 rounded-md cursor-pointer transition-colors',
                      selected
                        ? 'bg-blue-50 text-blue-700'
                        : 'hover:bg-slate-50 text-slate-700'
                    )}
                  >
                    {renderItem ? (
                      renderItem(item, selected)
                    ) : (
                      <div className="flex flex-col gap-0.5">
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
                  onClick={handleCreate}
                  className="px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-blue-50 text-blue-600 flex items-center gap-2 text-sm font-medium"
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

          {/* 多选确认模式底部操作栏 */}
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
      </PopoverContent>
    </Popover>
  );
}

export default SearchableSelect;
