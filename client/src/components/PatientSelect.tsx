import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, X, Loader2 } from 'lucide-react';
import type { Patient } from '@client/src/data/patients';
import { cn } from '@client/src/lib/utils';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface PatientSelectProps {
  value?: string;
  onChange: (patient: Patient | null) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  patientType?: 'inpatient' | 'outpatient' | 'all';
}

function searchItemToPatient(item: PatientSearchItem): Patient {
  return {
    id: item.id,
    patientNo: item.patientNo,
    inpatientNo: item.inpatientNo,
    outpatientNo: item.outpatientNo,
    name: item.name,
    gender: (item.gender as '男' | '女' | '其他') || '男',
    age: item.age ? Number(item.age) || 0 : 0,
    phone: item.phone || '',
    idCard: item.idCard || '',
    address: item.address || '',
    department: '',
    bedNo: '',
    patientType: item.patientType === 'inpatient' ? '住院' : '门诊',
    diagnosis: '',
  };
}

function inpatientToPatient(ip: HisInpatient): Patient {
  return {
    id: ip.id,
    patientNo: ip.inpatientNo,
    inpatientNo: ip.inpatientNo,
    name: ip.patientName,
    gender: (ip.gender as '男' | '女' | '其他') || '男',
    age: ip.age ? Number(ip.age) || 0 : 0,
    phone: ip.phone || '',
    idCard: ip.idCard || '',
    address: ip.address || '',
    department: ip.currentDeptName || ip.admittingDeptName || '',
    bedNo: ip.bedNo || '',
    patientType: '住院',
    admissionDate: ip.admissionDate,
    diagnosis: ip.diagnosis || '',
  };
}

export default function PatientSelect({
  value,
  onChange,
  placeholder = '搜索患者（姓名/病案号/手机号）',
  width,
  disabled,
  patientType = 'all',
}: PatientSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const hasSearchedRef = useRef(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    if (!value) {
      setSelectedPatient(null);
      return;
    }
    const fromResults = searchResults.find((p) => p.id === value);
    if (fromResults) {
      setSelectedPatient(fromResults);
    }
  }, [value, searchResults]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = search.trim();
    if (!kw) {
      setSearchResults([]);
      setLoading(false);
      hasSearchedRef.current = false;
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const results: Patient[] = [];
      try {
        if (patientType === 'all' || patientType === 'outpatient') {
          try {
            const res = await api.searchPatients({
              keyword: kw,
              page: 1,
              pageSize: 20,
            });
            results.push(...res.items.map(searchItemToPatient));
          } catch (err) {
            logger.warn('搜索门诊患者失败', err);
          }
        }
        if (patientType === 'all' || patientType === 'inpatient') {
          try {
            const res = await api.listInpatients({
              page: 1,
              pageSize: 20,
              keyword: kw,
            });
            results.push(...res.items.map(inpatientToPatient));
          } catch (err) {
            logger.warn('搜索住院患者失败', err);
          }
        }
        setSearchResults(results);
        hasSearchedRef.current = true;
      } catch (err) {
        logger.error('搜索患者失败', err);
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, patientType]);

  const displayPatients = useMemo(() => {
    if (!search.trim() && searchResults.length === 0) {
      return [];
    }
    return searchResults;
  }, [search, searchResults]);

  const handleSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    onChange(patient);
    setOpen(false);
    setSearch('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPatient(null);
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

  const emptyText = loading
    ? '搜索中...'
    : hasSearchedRef.current
    ? '未找到匹配的患者'
    : '输入关键词搜索患者';

  return (
    <Popover open={open} onOpenChange={(o) => !disabled && setOpen(o)}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between font-normal',
            !selectedPatient && 'text-muted-foreground',
            disabled && 'opacity-50 cursor-not-allowed',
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
          {loading && (
            <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
          )}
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
          {displayPatients.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              {emptyText}
            </div>
          ) : (
            displayPatients.map((patient) => (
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
