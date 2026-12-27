import { useState, useMemo, useRef, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, X, Loader2, ChevronLeft, ChevronRight, Trash2, Plus } from 'lucide-react';
import type { Patient } from '@client/src/data/patients';
import { cn } from '@client/src/lib/utils';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { useEmrPatientSafe } from '@client/src/pages/Hospital/Emr/EmrPatientContext';
import { showConfirm } from '@lark-apaas/client-toolkit';

interface PatientSelectProps {
  value?: string;
  onChange?: (patient: Patient | null) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  patientType?: 'inpatient' | 'outpatient' | 'all';
  /** 是否与全局患者上下文同步（默认 true） */
  useGlobal?: boolean;
  /** 是否显示每行删除按钮 */
  allowDelete?: boolean;
  /** 删除回调 */
  onDelete?: (patientId: string) => void;
  /** 是否允许手输新建患者 */
  allowCreate?: boolean;
  /** 新建回调 */
  onCreate?: (keyword: string) => void;
}

const PAGE_SIZE = 20;

function searchItemToPatient(item: PatientSearchItem): Patient {
  const raw = item as PatientSearchItem & {
    inpatientNos?: string[];
    outpatientNos?: string[];
    inpatient_no?: string;
    extra?: Record<string, unknown> | null;
    _created_at?: string;
    visitDate?: string;
    admissions?: Array<{ inpatientNo?: string; admissionDate?: string; department?: string; bedNo?: string }>;
  };
  const inpatientNo = raw.inpatientNo || raw.inpatientNos?.[0] || raw.inpatient_no || raw.admissions?.[0]?.inpatientNo || '';
  const outpatientNo = raw.outpatientNo || raw.outpatientNos?.[0] || '';
  const extra = (raw.extra || {}) as Record<string, unknown>;
  const firstAdm = raw.admissions?.[0];
  const department = item.department
    || (extra.department as string)
    || firstAdm?.department
    || '';
  const admissionDate = firstAdm?.admissionDate
    || (extra.admissionDate as string)
    || (raw as { _created_at?: string; visitDate?: string })._created_at
    || (raw as { visitDate?: string }).visitDate
    || '';
  // 出院信息：主档 discharged / dischargeDate 决定该患者归属「出院」分类
  const dischargeDate = (raw as { dischargeDate?: string }).dischargeDate
    || (extra.dischargeDate as string)
    || '';
  const status = (raw as { status?: string }).status || (extra.status as string) || '';
  const p = {
    id: item.id,
    patientNo: item.patientNo,
    inpatientNo,
    inpatientNos: raw.inpatientNos,
    outpatientNo,
    outpatientNos: raw.outpatientNos,
    name: item.name,
    gender: (item.gender as '男' | '女' | '其他') || '男',
    age: item.age ? Number(item.age) || 0 : 0,
    phone: item.phone || '',
    idCard: item.idCard || '',
    address: item.address || '',
    department,
    bedNo: item.bedNo || (extra.bedNo as string) || firstAdm?.bedNo || '',
    patientType: item.patientType === 'inpatient' || item.patientType === '住院' ? '住院' : '门诊',
    admissionDate,
    diagnosis: item.diagnosis || (extra.diagnosis as string) || '',
    dischargeDate,
  } as Patient & { status?: string; dischargeDate?: string };
  if (status) p.status = status;
  return p;
}

function inpatientToPatient(ip: HisInpatient): Patient {
  return {
    id: ip.patientId || ip.id,
    patientNo: ip.inpatientNo,
    inpatientNo: ip.inpatientNo,
    admissions: [{ inpatientNo: ip.inpatientNo, admissionDate: ip.admissionDate, department: ip.currentDeptName || ip.admittingDeptName, bedNo: ip.bedNo, inpatientId: ip.id }],
    name: ip.patientName,
    gender: (ip.gender as '男' | '女' | '其他') || '男',
    age: ip.age ? Number(ip.age) || 0 : 0,
    phone: ip.phone || '',
    idCard: ip.idCard || '',
    address: ip.address || '',
    department: ip.currentDeptName || ip.admittingDeptName || '',
    ward: ip.ward || '',
    bedNo: ip.bedNo || '',
    patientType: '住院',
    admissionDate: ip.admissionDate,
    dischargeDate: ip.dischargeDate,
    diagnosis: ip.diagnosis || '',
  };
}

export default function PatientSelect({
  value,
  onChange,
  placeholder = '请选择患者',
  width,
  disabled,
  patientType = 'all',
  useGlobal = true,
  allowDelete = false,
  onDelete,
  allowCreate = false,
  onCreate,
}: PatientSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<
    'inpatient' | 'outpatient' | 'all' | 'discharged'
  >(patientType);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [page, setPage] = useState(1);

  // 全局患者上下文（EMR 内生效，EMR 外为 [null, noop]）
  const [globalPatient, setGlobalPatient] = useEmrPatientSafe();

  // 生效的 value：props 有具体患者时优先；否则沿用全局选中患者。
  // 这样住院工作站任一子目录重新打开，都会自动带出上次选择的患者。
  const effectiveValue = value ? value : (useGlobal && globalPatient ? globalPatient.id : value);

  // 页面本地筛选状态（如“全部患者”）首次挂载时，吸收全局选中患者；
  // 只在首次/全局患者变化时同步一次，用户手动清空后不会又被强行选回。
  const adoptedGlobalRef = useRef<string>('');
  useEffect(() => {
    if (!useGlobal || !globalPatient || !onChange) return;
    if (value) {
      adoptedGlobalRef.current = globalPatient.id;
      return;
    }
    if (adoptedGlobalRef.current === globalPatient.id) return;
    adoptedGlobalRef.current = globalPatient.id;
    onChange(globalPatient);
  }, [useGlobal, globalPatient?.id, value, onChange]);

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
    const fromResults = searchResults.find((p) => p.id === targetId);
    if (fromResults) {
      setSelectedPatient(fromResults);
      return;
    }
    if (useGlobal && globalPatient && globalPatient.id === targetId) {
      setSelectedPatient(globalPatient);
      return;
    }
  }, [effectiveValue, searchResults, useGlobal, globalPatient]);

  // 选中患者后强制收起弹层：避免弹层残留在页面上遮挡后续弹窗按钮
  useEffect(() => {
    if (open && selectedPatient) setOpen(false);
  }, [selectedPatient?.id]);

  // 打开选择器时加载全部患者（不输入也显示）
  useEffect(() => {
    if (!open) return;
    // 如果已有结果，不重复加载
    if (searchResults.length > 0) return;
    loadPatients('');
  }, [open]);

  // 搜索防抖
  useEffect(() => {
    if (!open) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = search.trim();
    debounceRef.current = setTimeout(() => {
      loadPatients(kw);
    }, 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, open]);

  const loadPatients = async (kw: string) => {
    setLoading(true);
    const results: Patient[] = [];
    try {
      try {
        const res = await api.searchPatients({
          keyword: kw,
          page: 1,
          pageSize: 50,
        });
        // 兼容两种返回：裸数组 / { items: [...] }
        const raw = res as unknown;
        const list = (Array.isArray(raw)
          ? raw
          : (raw as { items?: unknown[] })?.items ?? []) as PatientSearchItem[];
        results.push(...list.map(searchItemToPatient));
      } catch (err) {
        logger.warn('搜索门诊患者失败', err);
      }
      try {
        const res = await api.listInpatients({
          page: 1,
          pageSize: 50,
          keyword: kw,
        });
        // 兼容两种返回：裸数组 / { items: [...] }
        const rawIp = res as unknown;
        const listIp = (Array.isArray(rawIp)
          ? rawIp
          : (rawIp as { items?: unknown[] })?.items ?? []) as HisInpatient[];
        results.push(...listIp.map(inpatientToPatient));
      } catch (err) {
        logger.warn('搜索住院患者失败', err);
      }
      const merged = new Map<string, Patient>();
      for (const p of results) {
        /* 住院记录按住院号区分：同一位患者多次住院各占一条，方便按每次住院选文书 */
        const key = p.patientType === '住院' && p.inpatientNo ? p.id + '#' + p.inpatientNo : p.id;
        if (!merged.has(key)) merged.set(key, p);
      }
      setSearchResults([...merged.values()]);
    } catch (err) {
      logger.error('搜索患者失败', err);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const isInpatient = (p: Patient): boolean =>
    p.patientType === '住院' || p.patientType === 'inpatient';

  /* 已办理出院：主档状态 discharged 或已有出院日期 */
  const isDischarged = (p: Patient): boolean => {
    const raw = p as unknown as { status?: string; dischargeDate?: string };
    return raw.status === 'discharged' || !!raw.dischargeDate;
  };

  const effectiveFilter = filterType === 'all' ? 'inpatient' : filterType;
  const displayPatients = useMemo(() => {
    const dateValue = (p: Patient): number => {
      const raw = p.admissionDate || (p as { visitDate?: string }).visitDate || '';
      const t = raw ? new Date(String(raw).replace(/\//g, '-').replace(' ', 'T')).getTime() : NaN;
      return Number.isNaN(t) ? -1 : t;
    };
    /* 有关键词时跨全部分类检索：门诊、住院、出院都列出来，便于直接找到人 */
    if (search.trim()) {
      return searchResults.slice().sort((a, b) => dateValue(b) - dateValue(a));
    }
    if (effectiveFilter === 'inpatient') {
      /* 住院列表按入院顺序（入院日期升序）排列，先入院的在前；同日按住院号数字序 */
      return searchResults
        .filter((p) => isInpatient(p) && !isDischarged(p))
        .slice()
        .sort((a, b) => {
          const ta = dateValue(a);
          const tb = dateValue(b);
          if (ta !== tb) return (ta < 0 ? Number.MAX_SAFE_INTEGER : ta) - (tb < 0 ? Number.MAX_SAFE_INTEGER : tb);
          return String(a.inpatientNo || a.patientNo || '').localeCompare(
            String(b.inpatientNo || b.patientNo || ''),
            undefined,
            { numeric: true },
          );
        });
    }
    if (effectiveFilter === 'outpatient') {
      /* 门诊列表按就诊日期倒序，最新就诊在前 */
      return searchResults
        .filter((p) => !isInpatient(p))
        .slice()
        .sort((a, b) => dateValue(b) - dateValue(a));
    }
    if (effectiveFilter === 'discharged') {
      /* 出院患者：已办理出院的住院患者，按出院日期倒序，最近出院的在前 */
      const anyOf = (p: Patient) => p as unknown as { status?: string; dischargeDate?: string };
      return searchResults
        .filter((p) => isDischarged(p) && (isInpatient(p) || !!p.inpatientNo))
        .slice()
        .sort((a, b) => {
          const da = String(anyOf(a).dischargeDate || '');
          const db = String(anyOf(b).dischargeDate || '');
          return db.localeCompare(da);
        });
    }
    return searchResults;
  }, [searchResults, filterType, search]);

  // 分页
  const totalPages = Math.max(1, Math.ceil(displayPatients.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedPatients = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return displayPatients.slice(start, start + PAGE_SIZE);
  }, [displayPatients, currentPage]);

  // 筛选变化时回到第一页
  useEffect(() => {
    setPage(1);
  }, [filterType, search]);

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

  const handleDelete = async (e: React.MouseEvent, patient: Patient) => {
    e.stopPropagation();
    if (!await showConfirm('确定要删除该患者吗？')) return;
    setSearchResults((prev) => prev.filter((p) => p.id !== patient.id));
    if (onDelete) onDelete(patient.id);
  };

  const handleCreate = () => {
    const kw = search.trim();
    if (!kw) return;
    if (onCreate) onCreate(kw);
    setOpen(false);
    setSearch('');
  };

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const getVisitDate = (patient: Patient): string => {
    const anyOf = patient as unknown as { dischargeDate?: string; visitDate?: string } & Patient;
    if (filterType === 'discharged') return anyOf.dischargeDate || patient.admissionDate || '';
    if (filterType === 'inpatient') return patient.admissionDate || '';
    return anyOf.visitDate || '';
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '—';
    return dateStr.slice(0, 10);
  };

  const getPatientNo = (patient: Patient): string => {
    if (isInpatient(patient)) return patient.inpatientNo || patient.patientNo || '—';
    return patient.outpatientNo || patient.patientNo || '—';
  };

  const categoryButtons: { value: 'all' | 'inpatient' | 'outpatient' | 'discharged'; label: string }[] = [
    { value: 'outpatient', label: '门诊' },
    { value: 'inpatient', label: '住院' },
    { value: 'discharged', label: '出院' },
  ];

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
                {formatAge(selectedPatient.age)}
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
        className="p-0 z-40"
        style={{ width: 'min(560px, calc(100vw - 32px))', maxWidth: 'calc(100vw - 32px)' }}
        align="start"
        side="bottom"
        sideOffset={4}
      >
        {/* 顶部搜索框 */}
        <div className="px-4 pt-3 pb-2 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索患者姓名/病历号/科室"
              className="pl-9 h-9 text-sm"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
          </div>
        </div>

        {/* 分类按钮 */}
        <div className="px-4 py-2 flex gap-1 border-b border-slate-100">
          {categoryButtons.map((btn) => {
            const active = filterType === btn.value;
            return (
              <button
                key={btn.value}
                type="button"
                onClick={() => setFilterType(btn.value)}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* 表格区 */}
        <div className="max-h-[360px] overflow-y-auto">
          {loading && displayPatients.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              加载中...
            </div>
          ) : displayPatients.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              未找到匹配的患者
            </div>
          ) : (
            <>
              {/* 表头 */}
              <div className="px-4 py-2 sticky top-0 bg-white z-10 border-b border-slate-200">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-600">
                  <div className="col-span-2 truncate">病历号</div>
                  <div className="col-span-2 truncate">姓名</div>
                  <div className="col-span-1 truncate">性别</div>
                  <div className="col-span-1 truncate">年龄</div>
                  <div className="col-span-3 truncate">科室</div>
                  <div className={cn('truncate', allowDelete ? 'col-span-2' : 'col-span-3')}>
                    {filterType === 'inpatient' ? '住院日期' : filterType === 'discharged' ? '出院日期' : '就诊日期'}
                  </div>
                  {allowDelete && <div className="col-span-1" />}
                </div>
              </div>
              {/* 数据行 */}
              <div>
                {pagedPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className={cn(
                      'px-4 py-2 cursor-pointer transition-colors',
                      selectedPatient?.id === patient.id
                        ? 'bg-blue-50'
                        : 'hover:bg-slate-50',
                    )}
                    onClick={() => handleSelect(patient)}
                  >
                    <div className="grid grid-cols-12 gap-2 text-sm text-slate-700 items-center">
                      <div className="col-span-2 truncate font-mono text-xs text-slate-500">
                        {getPatientNo(patient)}
                      </div>
                      <div className="col-span-2 truncate font-medium text-slate-800">
                        {patient.name}
                      </div>
                      <div className="col-span-1 truncate">{patient.gender || '—'}</div>
                      <div className="col-span-1 truncate">
                        {formatAge(patient.age)}
                      </div>
                      <div className="col-span-3 truncate text-slate-600">
                        {patient.department || '—'}
                      </div>
                      <div className={cn('truncate text-slate-500 text-xs', allowDelete ? 'col-span-2' : 'col-span-3')}>
                        {formatDate(getVisitDate(patient))}
                      </div>
                      {allowDelete && (
                        <div className="col-span-1 flex justify-end">
                          <button
                            type="button"
                            className="opacity-50 hover:opacity-100 text-muted-foreground hover:text-red-500 transition-opacity"
                            onClick={(e) => handleDelete(e, patient)}
                            aria-label={`删除患者${patient.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 新建患者入口 */}
              {allowCreate && search.trim() && (
                <div>
                  <div className="border-t border-slate-100" />
                  <div
                    className="px-4 py-2.5 cursor-pointer transition-colors hover:bg-slate-50 flex items-center gap-2 text-primary font-medium"
                    onClick={handleCreate}
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span className="text-sm">新建患者：{search.trim()}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* 分页 */}
        {displayPatients.length > PAGE_SIZE && (
          <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              共 {displayPatients.length} 位患者
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={cn(
                  'w-7 h-7 flex items-center justify-center rounded border transition-colors',
                  currentPage === 1
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 hover:border-blue-400 hover:text-blue-600',
                )}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 min-w-[40px] text-center">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={cn(
                  'w-7 h-7 flex items-center justify-center rounded border transition-colors',
                  currentPage === totalPages
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 hover:border-blue-400 hover:text-blue-600',
                )}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
