import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, Stethoscope, X } from 'lucide-react';
import type { Doctor } from '@client/src/data/doctors';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { cn } from '@client/src/lib/utils';

interface DoctorSelectProps {
  value?: string;
  onChange: (doctor: Doctor | null) => void;
  placeholder?: string;
  width?: string;
  /** 按科室过滤，不传则展示全部 */
  department?: string;
}

export default function DoctorSelect({
  value,
  onChange,
  placeholder = '搜索医生（姓名/科室）',
  width,
  department,
}: DoctorSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { doctors, loading } = useDoctors();

  // 搜索防抖 200ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  const sourceDoctors = useMemo(() => {
    if (!department) return doctors;
    return doctors.filter(
      (d) =>
        d.isAllDepartments ||
        d.department === department ||
        d.departments?.includes(department),
    );
  }, [doctors, department]);

  const selectedDoctor = useMemo(
    () => sourceDoctors.find((d) => d.id === value) ?? null,
    [sourceDoctors, value],
  );

  const filteredDoctors = useMemo(() => {
    const kw = debouncedSearch.trim().toLowerCase();
    let results: Doctor[];
    if (!kw) {
      results = sourceDoctors;
    } else {
      results = sourceDoctors.filter(
        (d) =>
          d.name.toLowerCase().includes(kw) ||
          d.department.toLowerCase().includes(kw) ||
          d.title.toLowerCase().includes(kw) ||
          d.departments?.some((dep) =>
            dep.toLowerCase().includes(kw),
          ),
      );
    }
    // 全量显示匹配结果，不截断
    return results;
  }, [sourceDoctors, debouncedSearch]);

  const handleSelect = (doctor: Doctor) => {
    onChange(doctor);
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
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal',
            !selectedDoctor && 'text-muted-foreground',
          )}
          style={{ width: width || '100%' }}
          disabled={loading}
        >
          <span className="flex items-center gap-2 truncate">
            <Stethoscope className="w-4 h-4 shrink-0" />
            {selectedDoctor ? (
              <span className="truncate">
                {selectedDoctor.name} · {selectedDoctor.title}
              </span>
              ) : loading ? (
                '加载中...'
              ) : (
                placeholder
              )}
          </span>
          {selectedDoctor ? (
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
        className="w-[320px] p-0 flex flex-col overflow-hidden"
        align="start"
        side="bottom"
        sideOffset={4}
        style={{ maxHeight: 'min(var(--radix-popover-content-available-height, 400px), 400px)' }}
      >
        <div className="relative p-2 flex-shrink-0 border-b border-slate-100">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="输入医生姓名或科室搜索"
            className="pl-8 h-8 text-sm"
          />
        </div>
        <div className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 p-1">
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-400">
              加载中...
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              未找到匹配的医生
            </div>
          ) : (
            filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                  className={cn(
                  'px-2 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
                   selectedDoctor?.id === doctor.id && 'bg-blue-50',
                )}
                onClick={() => handleSelect(doctor)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {doctor.name}
                    {doctor.isDirector && (
                      <span className="ml-1 text-xs text-amber-600 font-normal">（科主任）</span>
                    )}
                  </span>
                  <span className="text-xs text-blue-600">
                    {doctor.title}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {doctor.department}
                </div>
                {doctor.specialty && (
                  <div className="mt-0.5 text-xs text-slate-400 truncate">
                    {doctor.specialty}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
