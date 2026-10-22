import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, X } from 'lucide-react';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';
import { cn } from '@client/src/lib/utils';

interface PatientSelectProps {
  value?: string;
  onChange: (patient: Patient | null) => void;
  placeholder?: string;
  width?: string;
}

export default function PatientSelect({
  value,
  onChange,
  placeholder = '搜索患者（姓名/病案号/手机号）',
  width,
}: PatientSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedPatient = useMemo(
    () => PATIENT_LIST.find((p) => p.id === value) ?? null,
    [value],
  );

  const filteredPatients = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return PATIENT_LIST.slice(0, 10);
    return PATIENT_LIST.filter(
      (p) =>
        p.name.toLowerCase().includes(kw) ||
        p.patientNo.toLowerCase().includes(kw) ||
        p.phone.includes(kw),
    ).slice(0, 20);
  }, [search]);

  const handleSelect = (patient: Patient) => {
    onChange(patient);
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
            !selectedPatient && 'text-muted-foreground',
          )}
          style={{ width: width || '100%' }}
        >
          <span className="flex items-center gap-2 truncate">
            <User className="w-4 h-4 shrink-0" />
            {selectedPatient ? (
              <span className="truncate">
                {selectedPatient.name} · {selectedPatient.gender} ·{' '}
                {selectedPatient.age}岁
              </span>
            ) : (
              placeholder
            )}
          </span>
          {selectedPatient ? (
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
        className="w-[360px] p-2"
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
            placeholder="输入姓名、病案号或手机号搜索"
            className="pl-8"
          />
        </div>
        <div className="max-h-[320px] overflow-y-auto">
          {filteredPatients.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              未找到匹配的患者
            </div>
          ) : (
            filteredPatients.map((patient) => (
              <div
                key={patient.id}
                className={cn(
                  'px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
                  selectedPatient?.id === patient.id && 'bg-blue-50',
                )}
                onClick={() => handleSelect(patient)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {patient.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {patient.patientNo}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-2">
                  <span>
                    {patient.gender} · {patient.age}岁
                  </span>
                  <span>{patient.department}</span>
                  <span>{patient.patientType}</span>
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {patient.diagnosis}
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
