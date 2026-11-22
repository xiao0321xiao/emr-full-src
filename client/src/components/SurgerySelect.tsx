import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, Stethoscope, X } from 'lucide-react';
import { SURGERY_LIBRARY, type SurgeryItem } from '@client/src/data/surgery-library';
import { cn } from '@client/src/lib/utils';

interface SurgerySelectProps {
  value?: string;
  onChange: (surgery: SurgeryItem | null) => void;
  placeholder?: string;
  className?: string;
  /** 按科室过滤，不传则展示全部 */
  dept?: string;
}

export default function SurgerySelect({
  value,
  onChange,
  placeholder = '搜索手术名称',
  className,
  dept,
}: SurgerySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const sourceSurgeries = useMemo(() => {
    if (!dept) return SURGERY_LIBRARY;
    return SURGERY_LIBRARY.filter((s) => s.dept === dept);
  }, [dept]);

  const selectedSurgery = useMemo(
    () =>
      sourceSurgeries.find((s) => s.id === value) ??
      sourceSurgeries.find((s) => s.name === value) ??
      null,
    [sourceSurgeries, value],
  );

  const filteredSurgeries = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return sourceSurgeries.slice(0, 15);
    return sourceSurgeries
      .filter((s) => {
        if (s.name.toLowerCase().includes(kw)) return true;
        if (s.dept.toLowerCase().includes(kw)) return true;
        if (s.aliases?.some((a) => a.toLowerCase().includes(kw))) return true;
        return false;
      })
      .slice(0, 30);
  }, [sourceSurgeries, search]);

  const handleSelect = (surgery: SurgeryItem) => {
    onChange(surgery);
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
            !selectedSurgery && 'text-muted-foreground',
            className,
          )}
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="flex items-center gap-2 truncate flex-1 min-w-0">
            <Stethoscope className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            {selectedSurgery ? (
              <span className="truncate text-slate-800">
                {selectedSurgery.name}
                {selectedSurgery.grade ? `（${selectedSurgery.grade}）` : ''}
              </span>
            ) : (
              <span className="truncate">{placeholder}</span>
            )}
          </span>
          {selectedSurgery ? (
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
            placeholder="输入手术名称或科室搜索"
            className="pl-8"
          />
        </div>
        <div className="max-h-[320px] overflow-y-auto">
          {filteredSurgeries.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              未找到匹配的手术
            </div>
          ) : (
            filteredSurgeries.map((surgery) => (
              <div
                key={surgery.id}
                className={cn(
                  'px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
                  selectedSurgery?.id === surgery.id && 'bg-blue-50',
                )}
                onClick={() => handleSelect(surgery)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800 text-sm">
                    {surgery.name}
                  </span>
                  {surgery.grade && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">
                      {surgery.grade}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-2">
                  <span>{surgery.dept}</span>
                  {surgery.price !== undefined && (
                    <span className="text-emerald-600">¥{surgery.price}</span>
                  )}
                  {surgery.note && (
                    <span className="text-slate-400">{surgery.note}</span>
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
