import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, X, Loader2, Hospital, Stethoscope } from 'lucide-react';
import type { Patient } from '@client/src/data/patients';
import { Badge } from '@client/src/components/ui/badge';
import { cn } from '@client/src/lib/utils';
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@client/src/components/ui/toggle-group';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { useEmrPatientSafe } from '@client/src/pages/Hospital/Emr/EmrPatientContext';

interface PatientSelectProps {
  value?: string;
  onChange?: (patient: Patient | null) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  patientType?: 'inpatient' | 'outpatient' | 'all';
  /** 是否与全局患者上下文同步（默认 true） */
  useGlobal?: boolean;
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
  useGlobal = true,
}: PatientSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<
    'inpatient' | 'outpatient' | 'all'
  >(patientType);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const hasSearchedRef = useRef(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 全局患者上下文（EMR 内生效，EMR 外为 [null, noop]）
  const [globalPatient, setGlobalPatient] = useEmrPatientSafe();

  // 生效的 value：props 优先，其次全局（仅当 useGlobal=true 且在 EMR 上下文内）
  const effectiveValue = value !== undefined ? value : (useGlobal && globalPatient ? globalPatient.id : undefined);

  // 外部 patientType prop 变化时同步内部筛选
  useEffect(() => {
    setFilterType(patientType);
  }, [patientType]);

  // 同步 value/globalPatient → selectedPatient
  useEffect(() => {
    const targetId = effectiveValue;
    if (!targetId) {
      setSelectedPatient(null);
      return;
    }
    // 先从搜索结果找
    const fromResults = searchResults.find((p) => p.id === targetId);
    if (fromResults) {
      setSelectedPatient(fromResults);
      return;
    }
    // 再从全局上下文找（页面刚加载时搜索结果可能为空）
    if (useGlobal && globalPatient && globalPatient.id === targetId) {
      setSelectedPatient(globalPatient);
      return;
    }
  }, [effectiveValue, searchResults, useGlobal, globalPatient]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = search.trim();
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const results: Patient[] = [];
      try {
        // 后端搜索始终拉全量，前端按 filterType 筛选展示
        try {
          const res = await api.searchPatients({
            keyword: kw,
            page: 1,
            pageSize: 50,
          });
          results.push(...res.items.map(searchItemToPatient));
        } catch (err) {
          logger.warn('搜索门诊患者失败', err);
        }
        try {
          const res = await api.listInpatients({
            page: 1,
            pageSize: 50,
            keyword: kw,
          });
          results.push(...res.items.map(inpatientToPatient));
        } catch (err) {
          logger.warn('搜索住院患者失败', err);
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
  }, [search]);

  const isInpatient = (p: Patient): boolean =>
    p.patientType === '住院' || p.patientType === 'inpatient';

  const displayPatients = useMemo(() => {
    if (filterType === 'all') return searchResults;
    if (filterType === 'inpatient')
      return searchResults.filter((p) => isInpatient(p));
    return searchResults.filter((p) => !isInpatient(p));
  }, [searchResults, filterType]);

  const inpatientList = useMemo(
    () => displayPatients.filter((p) => isInpatient(p)),
    [displayPatients],
  );
  const outpatientList = useMemo(
    () => displayPatients.filter((p) => !isInpatient(p)),
    [displayPatients],
  );

  const handleSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    if (onChange) onChange(patient);
    if (useGlobal) setGlobalPatient(patient);
    setOpen(false);
    setSearch('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPatient(null);
    if (onChange) onChange(null);
    if (useGlobal) setGlobalPatient(null);
    setSearch('');
  };

  useEffect(() => {
     if (open && inputRef.current) {
       inputRef.current.focus();
     }
   }, [open]);


  const emptyText = loading
    ? '加载中...'
    : searchResults.length === 0
    ? '未找到匹配的患者'
    : '';

  const formatPatientNo = (patient: Patient, type: 'inpatient' | 'outpatient'): string => {
    if (type === 'inpatient') {
      const no = patient.inpatientNo || patient.patientNo || '';
      if (no && !no.startsWith('ZY')) return `ZY${no}`;
      return no || '—';
    }
    const no = patient.outpatientNo || patient.patientNo || '';
    if (no && !no.startsWith('MZ')) return `MZ${no}`;
    return no || '—';
  };

  const renderPatientItem = (
    patient: Patient,
    type: 'inpatient' | 'outpatient',
  ) => (
    <div
      key={patient.id}
      className={cn(
        'px-3 py-2 rounded-md cursor-pointer hover:bg-slate-100 transition-colors',
        selectedPatient?.id === patient.id && 'bg-blue-50',
      )}
      onClick={() => handleSelect(patient)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-slate-800 flex items-center gap-1.5 min-w-0">
          {patient.name}
          {type === 'inpatient' ? (
            <Badge className="bg-blue-600 text-white border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0">
              住院
            </Badge>
          ) : (
            <Badge className="bg-emerald-600 text-white border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0">
              门诊
            </Badge>
          )}
        </span>
        <span className={cn(
          'text-xs font-mono font-medium shrink-0',
          type === 'inpatient' ? 'text-blue-700' : 'text-emerald-700',
        )}>
          {formatPatientNo(patient, type)}
        </span>
      </div>
      <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-2 pl-0.5">
        <span>
          {patient.gender} · {patient.age}岁
        </span>
        {type === 'inpatient' && patient.department && (
          <span className="truncate flex items-center gap-1">
            <Hospital className="w-3 h-3 text-slate-400" />
            {patient.department}
            {patient.bedNo ? ` · ${patient.bedNo}床` : ''}
          </span>
        )}
        {type === 'outpatient' && patient.department && (
          <span className="truncate flex items-center gap-1">
            <Stethoscope className="w-3 h-3 text-slate-400" />
            {patient.department}
          </span>
        )}
      </div>
      {patient.diagnosis && (
        <div className="mt-0.5 text-xs text-slate-400 pl-0.5 truncate">
          {patient.diagnosis}
        </div>
      )}
    </div>
  );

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
        className="w-[360px] p-2 z-[1000]"
        align="start"
        side="bottom"
        sideOffset={4}
      >
        {/* 搜索框 + 筛选按钮 固定区 */}
        <div className="sticky top-0 z-10 bg-popover pb-2 space-y-2">
          <div className="relative">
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
          <ToggleGroup
            type="single"
            value={filterType}
            onValueChange={(v) => v && setFilterType(v as typeof filterType)}
            variant="outline"
            className="w-full"
          >
            <ToggleGroupItem
              value="all"
              className="flex-1 text-xs"
            >
              全部
            </ToggleGroupItem>
            <ToggleGroupItem
              value="inpatient"
              className="flex-1 gap-1 text-xs"
            >
              <Hospital className="w-3.5 h-3.5" />
              住院
            </ToggleGroupItem>
            <ToggleGroupItem
              value="outpatient"
              className="flex-1 gap-1 text-xs"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              门诊
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* 患者列表 滚动区 */}
        <div
          className="max-h-[320px] overflow-y-auto overflow-x-hidden -mx-2 px-2 py-1"
          onWheel={(e) => {
            const el = e.currentTarget;
            const { scrollTop, scrollHeight, clientHeight } = el;
            if (scrollHeight <= clientHeight + 1) return;
            const goingDown = e.deltaY > 0;
            const goingUp = e.deltaY < 0;
            const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
            const atTop = scrollTop <= 0;
            if ((goingDown && atBottom) || (goingUp && atTop)) {
              e.stopPropagation();
            }
          }}
        >
          {displayPatients.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              {emptyText}
            </div>
          ) : filterType === 'all' ? (
            <>
              {inpatientList.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-50 sticky top-0">
                    <span className="flex items-center gap-1">
                      <Hospital className="w-3 h-3" />
                      住院患者
                    </span>
                  </div>
                  {inpatientList.map((patient) =>
                    renderPatientItem(patient, 'inpatient'),
                  )}
                </div>
              )}
              {outpatientList.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-50 sticky top-0">
                    <span className="flex items-center gap-1">
                      <Stethoscope className="w-3 h-3" />
                      门诊患者
                    </span>
                  </div>
                  {outpatientList.map((patient) =>
                    renderPatientItem(patient, 'outpatient'),
                  )}
                </div>
              )}
            </>
          ) : (
            displayPatients.map((patient) =>
              renderPatientItem(patient, filterType),
            )
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
