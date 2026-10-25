import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, Pill, X } from 'lucide-react';
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import { cn } from '@client/src/lib/utils';

interface DrugSelectProps {
  value?: string;
  onChange: (drug: DrugSpecItem | null) => void;
  placeholder?: string;
  width?: string;
  /** 按分类过滤，不传则展示全部 */
  category?: string;
}

export default function DrugSelect({
  value,
  onChange,
  placeholder = '搜索药品（名称/规格/厂家）',
  width,
  category,
}: DrugSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const sourceDrugs = useMemo(() => {
    if (!category) return DRUG_SPEC_LIST;
    return DRUG_SPEC_LIST.filter((d) => d.category === category);
  }, [category]);

  const selectedDrug = useMemo(
    () => sourceDrugs.find((d) => d.id === value) ?? null,
    [sourceDrugs, value],
  );

  const filteredDrugs = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return sourceDrugs.slice(0, 12);
    return sourceDrugs.filter(
      (d) =>
        d.genericName.toLowerCase().includes(kw) ||
        d.brandName.toLowerCase().includes(kw) ||
        d.spec.toLowerCase().includes(kw) ||
        d.manufacturer.toLowerCase().includes(kw) ||
        d.dosageForm.toLowerCase().includes(kw),
    ).slice(0, 20);
  }, [sourceDrugs, search]);

  const handleSelect = (drug: DrugSpecItem) => {
    onChange(drug);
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

   useEffect(() => {
     if (!open) return;
     const handleWheel = (e: WheelEvent) => {
       const el = listRef.current;
       if (!el) return;
       if (!el.contains(e.target as Node)) return;
       e.stopPropagation();
       e.preventDefault();
       el.scrollTop += e.deltaY;
     };
     document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
     return () => {
       document.removeEventListener('wheel', handleWheel, { capture: true });
     };
   }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal',
            !selectedDrug && 'text-muted-foreground',
          )}
          style={{ width: width || '100%' }}
        >
          <span className="flex items-center gap-2 truncate">
            <Pill className="w-4 h-4 shrink-0" />
            {selectedDrug ? (
              <span className="truncate">
                {selectedDrug.genericName}（{selectedDrug.brandName}）
                {selectedDrug.spec}
              </span>
            ) : (
              placeholder
            )}
          </span>
          {selectedDrug ? (
            <X
              className="w-4 h-4 shrink-0 opacity-50 hover:opacity-100"
              onClick={handleClear}
            />
          ) : (
            <Search className="w-4 h-4 shrink-0 opacity-50" />
          )}
        </Button>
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
            placeholder="输入药品名称、规格或厂家搜索"
            className="pl-8"
          />
        </div>
        <div
          ref={listRef}
          className="max-h-[320px] overflow-y-auto"
          onWheel={(e) => {
            const el = listRef.current;
            if (!el) return;
            e.stopPropagation();
            e.preventDefault();
            el.scrollTop += e.deltaY;
          }}
        >
          {filteredDrugs.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              未找到匹配的药品
            </div>
          ) : (
            filteredDrugs.map((drug) => (
              <div
                key={drug.id}
                className={cn(
                  'px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
                  selectedDrug?.id === drug.id && 'bg-blue-50',
                )}
                onClick={() => handleSelect(drug)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {drug.genericName}
                  </span>
                  <span className="text-xs text-emerald-600">
                    ¥{drug.price.toFixed(2)}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-2">
                  <span className="text-blue-600">{drug.brandName}</span>
                  <span>{drug.spec}</span>
                  <span>{drug.dosageForm}</span>
                </div>
                <div className="mt-0.5 text-xs text-slate-400 flex items-center justify-between">
                  <span>{drug.manufacturer}</span>
                  <span>{drug.packageSpec}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
