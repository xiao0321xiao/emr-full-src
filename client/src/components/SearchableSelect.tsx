import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, X, Plus } from 'lucide-react';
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
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelectedLabel?: (item: T) => React.ReactNode;
  align?: 'start' | 'center' | 'end';
  onSearch?: (keyword: string) => void;
  showChips?: boolean;
  disableClientFilter?: boolean;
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
  }: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);
   const [search, setSearch] = useState('');
   const searchInputRef = useRef<HTMLInputElement>(null);
   const listRef = useRef<HTMLDivElement>(null);

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const getVal = (item: T, key: keyof T): unknown => item[key];

  const selectedItems = useMemo(
    () => items.filter((item) => valueArr.includes(String(getVal(item, valueKey)))),
    [items, valueArr, valueKey]
  );

  const filteredItems = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw || disableClientFilter) return items;
    return items.filter((item) =>
      searchKeys.some((key) => {
        const val = getVal(item, key);
        return val != null && String(val).toLowerCase().includes(kw);
      })
    );
  }, [items, search, searchKeys]);

  // 通知外部搜索关键词变化（用于异步搜索）
  useEffect(() => {
    if (onSearch) {
      onSearch(search);
    }
  }, [search, onSearch]);

  const isSelected = (item: T): boolean =>
    valueArr.includes(String(getVal(item, valueKey)));

  const handleSelect = (item: T) => {
    if (multiple) {
      const current = value as string[];
      const itemVal = String(getVal(item, valueKey));
      const next = current.includes(itemVal)
        ? current.filter((v) => v !== itemVal)
        : [...current, itemVal];
      const nextItems = items.filter((it) =>
        next.includes(String(getVal(it, valueKey)))
      );
      onChange(nextItems);
    } else {
      onChange(item);
      setOpen(false);
      setSearch('');
    }
  };

  const handleCreate = () => {
    const kw = search.trim();
    if (!kw) return;
    if (onCreate) {
      onCreate(kw);
    }
    setSearch('');
    if (!multiple) setOpen(false);
  };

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
    return singleValue ? singleValue : null;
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

  useEffect(() => {
    if (!open) return;
    const handleWheel = (e: WheelEvent) => {
      const el = listRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) return;
      const { scrollTop, scrollHeight, clientHeight } = el;
      const goingDown = e.deltaY > 0;
      const goingUp = e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      const atTop = scrollTop <= 0;
      if ((goingDown && atBottom) || (goingUp && atTop)) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => {
      document.removeEventListener('wheel', handleWheel, { capture: true });
    };
  }, [open]);

  const showCreateOption = allowCreate && search.trim().length > 0;

  return (
    <Popover open={open} onOpenChange={(o) => !disabled && setOpen(o)}>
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
             (multiple && showChips && totalSelected > 0) && 'items-start'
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
          className="w-[var(--radix-popover-trigger-width)] p-2 overflow-hidden"
          align={align}
          side="bottom"
          sideOffset={4}
          avoidCollisions
          collisionPadding={8}
          style={{
            width: 'var(--radix-popover-trigger-width)',
            maxHeight: 'min(var(--radix-popover-content-available-height, 320px), 320px)',
          }}
          onWheel={(e) => {
            const el = listRef.current;
            if (!el) return;
            const { scrollTop, scrollHeight, clientHeight } = el;
            const goingDown = e.deltaY > 0;
            const goingUp = e.deltaY < 0;
            const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
            const atTop = scrollTop <= 0;
            if ((goingDown && !atBottom) || (goingUp && !atTop)) {
              el.scrollTop += e.deltaY;
              e.stopPropagation();
              e.preventDefault();
            } else if ((goingDown && atBottom) || (goingUp && atTop)) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
        >
         <div className="flex items-center border-b border-slate-200 pb-2 mb-2 flex-shrink-0">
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

         <div
           ref={listRef}
            className="overflow-y-auto"
             style={{ maxHeight: 'calc(min(var(--radix-popover-content-available-height, 320px), 320px) - 60px)' }}
             onWheel={(e) => {
               const el = listRef.current;
               if (!el) return;
               const { scrollTop, scrollHeight, clientHeight } = el;
               const goingDown = e.deltaY > 0;
               const goingUp = e.deltaY < 0;
               const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
               const atTop = scrollTop <= 0;
               if ((goingDown && atBottom) || (goingUp && atTop)) {
                 e.stopPropagation();
                 e.preventDefault();
               }
             }}
          >
          {filteredItems.length === 0 && !showCreateOption ? (
            <div className="py-6 text-center text-sm text-slate-400">
              {emptyText}
            </div>
          ) : (
            <>
              {filteredItems.map((item) => {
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
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default SearchableSelect;
