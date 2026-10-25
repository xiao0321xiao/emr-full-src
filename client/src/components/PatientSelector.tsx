import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, User } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@client/src/components/ui/popover';
import { usePatients } from '@client/src/hooks/usePatients';
import type { Patient } from '@client/src/data/patients';

interface PatientSelectorProps {
  selectedPatientId: string;
  onSelect: (patient: Patient) => void;
}

export function PatientSelector({ selectedPatientId, onSelect }: PatientSelectorProps) {
  const { patients } = usePatients();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const filteredPatients = useMemo(() => {
    const keyword = search.trim();
    if (!keyword) return patients;
    const matched = patients.filter(
      (p) =>
        p.name.includes(keyword) ||
        p.patientNo.includes(keyword)
    );
    // 按姓名匹配优先排序
    matched.sort((a, b) => {
      const aNameMatch = a.name.includes(keyword) ? 1 : 0;
      const bNameMatch = b.name.includes(keyword) ? 1 : 0;
      if (aNameMatch !== bNameMatch) return bNameMatch - aNameMatch;
      return a.name.localeCompare(b.name);
    });
    return matched;
  }, [patients, search]);

  const handleSelect = (patient: Patient) => {
    onSelect(patient);
    setOpen(false);
    setSearch('');
  };

  useEffect(() => {
     if (open && searchInputRef.current) {
       searchInputRef.current.focus();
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
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-64 justify-between bg-white font-normal"
            >
              {selectedPatient ? (
                <span className="truncate">
                  {selectedPatient.name}
                  <span className="text-slate-400 ml-2 text-xs">
                    {selectedPatient.patientNo}
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">请选择患者</span>
              )}
              <ChevronDown className="w-4 h-4 ml-2 flex-shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-2" align="start">
            <div className="flex items-center border-b border-slate-200 pb-2 mb-2">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <Input
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                 placeholder="搜索姓名、住院号..."
                className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0"
              />
            </div>
            <div
              ref={listRef}
              className="max-h-72 overflow-y-auto"
              onWheel={(e) => {
                const el = listRef.current;
                if (!el) return;
                e.stopPropagation();
                e.preventDefault();
                el.scrollTop += e.deltaY;
              }}
            >
              {filteredPatients.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">
                  无匹配患者
                </div>
              ) : (
                filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => handleSelect(patient)}
                    className={`px-3 py-2 rounded-md cursor-pointer transition-colors ${
                      selectedPatientId === patient.id
                        ? 'bg-blue-50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-800">
                          {patient.name}
                          <span className="text-xs text-slate-400 ml-2">
                            {patient.gender} · {patient.age}岁
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                           {patient.department} · {patient.bedNo} · {patient.patientNo}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {selectedPatient && (
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span>
            <span className="text-slate-400">科室：</span>
            <span className="text-slate-700">{selectedPatient.department}</span>
          </span>
          <span>
            <span className="text-slate-400">床号：</span>
            <span className="text-slate-700">{selectedPatient.bedNo}</span>
          </span>
          <span>
            <span className="text-slate-400">住院号：</span>
            <span className="text-slate-700">{selectedPatient.patientNo}</span>
          </span>
        </div>
      )}
    </div>
  );
}
