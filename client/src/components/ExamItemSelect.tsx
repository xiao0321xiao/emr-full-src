import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, Stethoscope, X } from 'lucide-react';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import { cn } from '@client/src/lib/utils';

interface ExamItemSelectProps {
  value?: string;
  onChange: (item: ExamItem | null) => void;
  placeholder?: string;
  className?: string;
  /** 按分类过滤，不传则展示全部 */
  category?: string;
}

export default function ExamItemSelect({
  value,
  onChange,
  placeholder = '搜索检查项目',
  className,
  category,
}: ExamItemSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const sourceItems = useMemo(() => {
    if (!category) return EXAM_ITEMS;
    return EXAM_ITEMS.filter((item) => item.category === category);
  }, [category]);

  const selectedItem = useMemo(
    () => sourceItems.find((i) => i.id === value) ?? null,
    [sourceItems, value],
  );

  const filteredItems = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return sourceItems.slice(0, 15);
    return sourceItems
      .filter((item) => {
        if (item.name.toLowerCase().includes(kw)) return true;
        if (item.code.toLowerCase().includes(kw)) return true;
        if (item.category.toLowerCase().includes(kw)) return true;
        if (item.subCategory?.toLowerCase().includes(kw)) return true;
        if (item.aliases?.some((a) => a.toLowerCase().includes(kw))) return true;
        return false;
      })
      .slice(0, 30);
  }, [sourceItems, search]);

  const handleSelect = (item: ExamItem) => {
    onChange(item);
    setOpen(false);
    setSearch('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setSearch('');
  };

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'w-full flex items-center justify-between text-left text-sm font-normal border-0 border-b border-slate-400 h-7 px-1 bg-transparent focus:outline-none focus:border-blue-500',
            !selectedItem && 'text-muted-foreground',
            className,
          )}
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="flex items-center gap-2 truncate flex-1 min-w-0">
            <Stethoscope className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            {selectedItem ? (
              <span className="truncate text-slate-800">
                {selectedItem.name}
              </span>
            ) : (
              <span className="truncate">{placeholder}</span>
            )}
          </span>
          {selectedItem ? (
            <X
              className="w-3.5 h-3.5 shrink-0 opacity-50 hover:opacity-100 text-slate-500"
              onClick={handleClear}
            />
          ) : (
            <Search className="w-3.5 h-3.5 shrink-0 opacity-50 text-slate-400" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[380px] p-2"
        align="start"
        side="bottom"
        sideOffset={4}
      >
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="输入检查项目名称、编码或科室搜索"
            className="pl-8"
          />
        </div>
        <div className="max-h-[320px] overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              未找到匹配的检查项目
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
                  selectedItem?.id === item.id && 'bg-blue-50',
                )}
                onClick={() => handleSelect(item)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800 text-sm">
                    {item.name}
                  </span>
                  <span className="text-xs text-slate-400">{item.code}</span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {item.category}
                  </span>
                  {item.subCategory && (
                    <span className="text-slate-500">{item.subCategory}</span>
                  )}
                  {item.specimen && (
                    <span className="text-slate-400">标本：{item.specimen}</span>
                  )}
                  {item.price !== undefined && (
                    <span className="text-emerald-600 ml-auto">¥{item.price}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
