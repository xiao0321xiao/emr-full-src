import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, X, Loader2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { Patient } from '@client/src/data/patients';
import { cn } from '@client/src/lib/utils';
import * as patientApi from '@client/src/api/patient';
import type { PatientMaster, PatientCreateRequest } from '@shared/api.interface';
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

const PAGE_SIZE = 20;
const RECENT_PATIENTS_KEY = 'emr_recent_patients';
const MAX_RECENT = 5;

function getRecentPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(RECENT_PATIENTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, MAX_RECENT) as Patient[];
  } catch {
    return [];
  }
}

function saveRecentPatient(patient: Patient) {
  try {
    const list = getRecentPatients().filter(
      (p) => p.id !== patient.id,
    );
    list.unshift(patient);
    const trimmed = list.slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_PATIENTS_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}

function patientMasterToPatient(
  pm: PatientMaster,
  type: 'inpatient' | 'outpatient',
): Patient {
  const extra = pm.extra || {};
  const department = (extra.department as string) || '';
  const ward = (extra.ward as string) || '';
  const bedNo = (extra.bedNo as string) || '';
  const diagnosis = (extra.diagnosis as string) || '';
  return {
    id: pm.patientKey,
    patientNo: type === 'inpatient' ? pm.inpatientNos[0] : pm.outpatientNos[0],
    inpatientNo: pm.inpatientNos?.[0] || '',
    outpatientNo: pm.outpatientNos?.[0] || '',
    name: pm.name,
    gender: (pm.gender as '男' | '女' | '其他') || '男',
    age: Number(pm.age) || 0,
    phone: pm.phone || '',
    idCard: pm.idCard || '',
    address: '',
    department,
    ward,
    bedNo,
    patientType: type === 'inpatient' ? '住院' : '门诊',
    diagnosis,
    admissionDate: '',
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
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [page, setPage] = useState(1);
  const [recentPatients, setRecentPatients] = useState<Patient[]>([]);

  // 录入 Dialog 状态
  const [createOpen, setCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<string>('男');
  const [formAge, setFormAge] = useState('');
  const [formInpatientNo, setFormInpatientNo] = useState('');
  const [formOutpatientNo, setFormOutpatientNo] = useState('');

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

  // 打开选择器时加载全部患者（不输入也显示）
  useEffect(() => {
    if (!open) return;
    // 加载最近使用患者
    setRecentPatients(getRecentPatients());
    // 如果已有结果，不重复加载
    if (searchResults.length > 0) return;
    loadPatients('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, open]);

  const loadPatients = async (kw: string) => {
    setLoading(true);
    try {
      const masters = await patientApi.searchPatients(kw);
      const results: Patient[] = [];
      // 先放住院组，再放门诊组（住院优先排序）
      for (const pm of masters) {
        if ((pm.inpatientNos?.length || 0) > 0) {
          results.push(patientMasterToPatient(pm, 'inpatient'));
        }
      }
      for (const pm of masters) {
        if ((pm.outpatientNos?.length || 0) > 0) {
          results.push(patientMasterToPatient(pm, 'outpatient'));
        }
      }
      setSearchResults(results);
    } catch (err) {
      logger.error('搜索患者失败', err);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const isInpatient = (p: Patient): boolean =>
    p.patientType === '住院' || p.patientType === 'inpatient';

  const displayPatients = useMemo(() => {
    let list: Patient[];
    if (filterType === 'inpatient') {
      list = searchResults.filter((p) => isInpatient(p));
    } else if (filterType === 'outpatient') {
      list = searchResults.filter((p) => !isInpatient(p));
    } else {
      // all 模式下按 patientKey 去重，取第一个出现的（住院优先）
      const seen = new Set<string>();
      const deduped: Patient[] = [];
      for (const p of searchResults) {
        if (!seen.has(p.id)) {
          seen.add(p.id);
          deduped.push(p);
        }
      }
      list = deduped;
    }
    return list;
  }, [searchResults, filterType]);

  const showEmptyHint = useMemo(() => {
    return (
      !loading &&
      displayPatients.length === 0 &&
      search.trim() === ''
    );
  }, [loading, displayPatients.length, search]);

  const showCreateEntry = useMemo(() => {
    return (
      !loading &&
      displayPatients.length === 0 &&
      search.trim() !== ''
    );
  }, [loading, displayPatients.length, search]);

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
    saveRecentPatient(patient);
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

  const openCreateDialog = () => {
    setFormName(search.trim());
    setFormGender('男');
    setFormAge('');
    setFormInpatientNo('');
    setFormOutpatientNo('');
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    const name = formName.trim();
    if (!name) {
      toast.error('请输入患者姓名');
      return;
    }
    const data: PatientCreateRequest = {
      name,
      gender: formGender || undefined,
      age: formAge.trim() || undefined,
      inpatientNo: formInpatientNo.trim() || undefined,
      outpatientNo: formOutpatientNo.trim() || undefined,
    };
    setCreateLoading(true);
    try {
      const newMaster = await patientApi.createPatient(data);
      toast.success('患者创建成功');
      // 判断新患者的默认类型：有住院号优先住院
      const defaultType: 'inpatient' | 'outpatient' =
        (newMaster.inpatientNos?.length || 0) > 0 ? 'inpatient' : 'outpatient';
      const newPatient = patientMasterToPatient(newMaster, defaultType);
      // 加入结果列表（放到最前面）
      setSearchResults((prev) => [newPatient, ...prev]);
      handleSelect(newPatient);
      setCreateOpen(false);
    } catch (error) {
      logger.error('创建患者失败', error);
      const err = error as { response?: { data?: { error?: { message?: string } } } };
      const msg = err.response?.data?.error?.message || '创建失败，请稍后重试';
      toast.error(msg);
    } finally {
      setCreateLoading(false);
    }
  };

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const getVisitDate = (patient: Patient): string => {
    return patient.admissionDate || (patient as { visitDate?: string }).visitDate || '';
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '—';
    return dateStr.slice(0, 10);
  };

  const getPatientNo = (patient: Patient): string => {
    if (isInpatient(patient)) return patient.inpatientNo || patient.patientNo || '—';
    return patient.outpatientNo || patient.patientNo || '—';
  };

  // 是否显示「最近使用」区块（仅在无搜索、无筛选、且有最近记录时显示）
  const showRecent = useMemo(() => {
    return (
      !loading &&
      search.trim() === '' &&
      filterType === 'all' &&
      recentPatients.length > 0
    );
  }, [loading, search, filterType, recentPatients]);

  const categoryTabs: { value: 'all' | 'inpatient' | 'outpatient'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'outpatient', label: '门诊' },
    { value: 'inpatient', label: '住院' },
  ];

  return (
    <>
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
          <span className="flex items-start gap-2 flex-1 min-w-0">
            <User className="w-4 h-4 shrink-0 mt-0.5" />
            {selectedPatient ? (
              <span className="line-clamp-2 leading-snug">
                {selectedPatient.name} · {selectedPatient.gender} ·{' '}
                {selectedPatient.age}岁
              </span>
            ) : (
              <span className="truncate">{placeholder}</span>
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
        className="w-[520px] p-0 z-[1000]"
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

        {/* 分类 Tab */}
        <div className="px-4 border-b border-slate-100">
          <div className="flex gap-6">
            {categoryTabs.map((tab) => {
              const active = filterType === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilterType(tab.value)}
                  className={cn(
                    'relative py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'text-blue-600'
                      : 'text-slate-500 hover:text-slate-700',
                  )}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 表格区 */}
        <div className="max-h-[360px] overflow-y-auto">
          {loading && displayPatients.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              加载中...
            </div>
          ) : showEmptyHint ? (
            <div className="py-10 px-4 text-center">
              <User className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm text-slate-500 mb-4">暂无患者，可直接录入</p>
              <Button onClick={openCreateDialog} className="w-full">
                <Plus className="w-4 h-4 mr-1.5" />
                点击直接录入患者
              </Button>
            </div>
          ) : showCreateEntry ? (
            <div className="py-8 px-4">
              <div className="py-8 text-center text-sm text-slate-400 mb-2">
                未找到匹配的患者
              </div>
              <button
                type="button"
                onClick={openCreateDialog}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors font-medium"
              >
                <Plus className="w-4 h-4" />
                未找到？点击直接录入患者
              </button>
            </div>
          ) : (
            <>
              {/* 最近使用 */}
              {showRecent && (
                <div className="px-4 py-2 border-b border-slate-100">
                  <div className="text-xs font-medium text-slate-400 mb-1.5">最近使用</div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentPatients.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelect(p)}
                        className="px-2.5 py-1 text-xs rounded-md bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        {p.name} · {p.gender} · {p.age}岁
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {/* 表头 */}
              <div className="px-4 py-2 sticky top-0 bg-white z-10 border-b border-slate-200">
                <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-600">
                  <div className="col-span-2">病历号</div>
                  <div className="col-span-2">姓名</div>
                  <div className="col-span-1">性别</div>
                  <div className="col-span-1">年龄</div>
                  <div className="col-span-3">科室</div>
                  <div className="col-span-3 truncate">就诊日期</div>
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
                    <div className="grid grid-cols-12 gap-2 text-sm text-slate-700 items-start py-0.5">
                      <div className="col-span-2 break-all font-mono text-xs text-slate-500">
                        {getPatientNo(patient)}
                      </div>
                      <div className="col-span-2 font-medium text-slate-800 break-words">
                        {patient.name}
                      </div>
                      <div className="col-span-1 truncate">{patient.gender || '—'}</div>
                      <div className="col-span-1 truncate">
                        {patient.age ? `${patient.age}岁` : '—'}
                      </div>
                      <div className="col-span-3 text-slate-600 break-words">
                        {patient.department || '—'}
                      </div>
                      <div className="col-span-3 truncate text-slate-500 text-xs">
                        {formatDate(getVisitDate(patient))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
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

      {/* 录入患者 Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">录入患者信息</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                姓名 <span className="text-red-500">*</span>
              </label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="请输入患者姓名"
                className="h-9"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">性别</label>
                <div className="flex gap-2">
                  {(['男', '女', '其他'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormGender(g)}
                      className={cn(
                        'flex-1 h-9 text-sm rounded-md border transition-colors',
                        formGender === g
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-600 hover:border-blue-400',
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">年龄</label>
                <Input
                  value={formAge}
                  onChange={(e) => setFormAge(e.target.value)}
                  placeholder="年龄"
                  className="h-9"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">住院号</label>
                <Input
                  value={formInpatientNo}
                  onChange={(e) => setFormInpatientNo(e.target.value)}
                  placeholder="住院号"
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">门诊号</label>
                <Input
                  value={formOutpatientNo}
                  onChange={(e) => setFormOutpatientNo(e.target.value)}
                  placeholder="门诊号"
                  className="h-9"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={createLoading}
            >
              取消
            </Button>
            <Button onClick={handleCreate} disabled={createLoading}>
              {createLoading ? '创建中...' : '确认创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
