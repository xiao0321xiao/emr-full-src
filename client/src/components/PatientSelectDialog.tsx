import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Search, User, Hospital, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as patientApi from '@client/src/api/patient';
import type { PatientMaster, PatientCreateRequest } from '@shared/api.interface';
import type { PatientInfo } from '@client/src/services/patient-service';
import { cn } from '@client/src/lib/utils';

interface PatientSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (patient: PatientInfo) => void;
  defaultTab?: 'all' | 'inpatient' | 'outpatient';
  placeholder?: string;
}

const TABS: { key: 'all' | 'inpatient' | 'outpatient'; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: '全部', icon: <User className="w-3.5 h-3.5" /> },
  { key: 'inpatient', label: '住院', icon: <Hospital className="w-3.5 h-3.5" /> },
  { key: 'outpatient', label: '门诊', icon: <Stethoscope className="w-3.5 h-3.5" /> },
];

const GENDER_OPTIONS = ['男', '女', '其他'] as const;

function patientMasterToInfo(
  p: PatientMaster,
  type: 'inpatient' | 'outpatient',
): PatientInfo {
  return {
    id: p.patientKey,
    name: p.name,
    gender: p.gender || '未知',
    age: p.age || '',
    type,
    inpatientNo: p.inpatientNos?.[0] || '',
    outpatientNo: p.outpatientNos?.[0] || '',
    department: (p.extra?.department as string) || '',
    ward: (p.extra?.ward as string) || '',
    bedNo: (p.extra?.bedNo as string) || '',
    admissionDate: '',
    clinicDept: (p.extra?.department as string) || '',
    visitDate: '',
    idCardNo: p.idCard,
    diagnosis: (p.extra?.diagnosis as string) || '',
    status: '',
    phone: p.phone,
  };
}

export default function PatientSelectDialog({
  open,
  onOpenChange,
  onSelect,
  defaultTab = 'all',
  placeholder,
}: PatientSelectDialogProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'inpatient' | 'outpatient'>(defaultTab);
  const [keyword, setKeyword] = useState('');
  const [allPatients, setAllPatients] = useState<PatientMaster[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 录入 Dialog 状态
  const [createOpen, setCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<string>('男');
  const [formAge, setFormAge] = useState('');
  const [formInpatientNo, setFormInpatientNo] = useState('');
  const [formOutpatientNo, setFormOutpatientNo] = useState('');

  // 前端 Tab 过滤
  const patients = useMemo(() => {
    if (activeTab === 'inpatient') {
      return allPatients.filter((p) => (p.inpatientNos?.length || 0) > 0);
    }
    if (activeTab === 'outpatient') {
      return allPatients.filter(
        (p) => (p.outpatientNos?.length || 0) > 0 || (p.inpatientNos?.length || 0) === 0,
      );
    }
    return allPatients;
  }, [allPatients, activeTab]);

  // 打开弹窗时加载一批患者并聚焦
  useEffect(() => {
    if (open) {
      setKeyword('');
      setSelectedIndex(0);
      setAllPatients([]);
      setHasSearched(false);
      setCreateOpen(false);

      // 打开即加载患者列表（空关键字）
      let cancelled = false;
      setLoading(true);
      patientApi.listPatients({ limit: 50 })
        .then((results) => {
          if (cancelled) return;
          setAllPatients(results);
          setHasSearched(true);
        })
        .catch((error) => {
          if (cancelled) return;
          logger.error('加载患者列表失败', error);
          setAllPatients([]);
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false);
            setSelectedIndex(0);
          }
        });

      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
    return () => {
      // no-op cancelled 标记由下一次 open 或关键字搜索重置
    };
  }, [open]);

  // 搜索（防抖 300ms）
  useEffect(() => {
    if (!open) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const kw = keyword.trim();
    if (!kw) {
      setAllPatients([]);
      setHasSearched(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    let cancelled = false;

    debounceRef.current = setTimeout(async () => {
      try {
        const results = await patientApi.searchPatients(kw);
        if (cancelled) return;
        setAllPatients(results);
      } catch (error) {
        if (cancelled) return;
        logger.error('搜索患者失败', error);
        toast.error('搜索患者失败，请稍后重试');
        setAllPatients([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasSearched(true);
          setSelectedIndex(0);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword, open]);

  // Tab 切换时重置选中
  useEffect(() => {
    setSelectedIndex(0);
  }, [activeTab]);

  // 选中项滚动到可视区域
  useEffect(() => {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll('[data-patient-item]');
    const el = items[selectedIndex] as HTMLElement | undefined;
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleSelect = useCallback(
    (p: PatientMaster) => {
      const isInpatient = (p.inpatientNos?.length || 0) > 0;
      const info = patientMasterToInfo(p, isInpatient ? 'inpatient' : 'outpatient');
      onSelect(info);
      onOpenChange(false);
    },
    [onSelect, onOpenChange],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (patients.length > 0) {
        setSelectedIndex((prev) => Math.min(prev + 1, patients.length - 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (patients.length > 0) {
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
    } else if (e.key === 'Enter' && patients.length > 0) {
      e.preventDefault();
      handleSelect(patients[selectedIndex]);
    } else if (e.key === 'Escape') {
      onOpenChange(false);
    }
  };

  const getTypeBadge = (type: 'all' | 'inpatient' | 'outpatient', p?: PatientMaster) => {
    if (type === 'all') {
      const hasInpatient = (p?.inpatientNos?.length || 0) > 0;
      const hasOutpatient = (p?.outpatientNos?.length || 0) > 0;
      if (hasInpatient && hasOutpatient) {
        return (
          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">
            住/门诊
          </span>
        );
      }
      if (hasInpatient) {
        return (
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
            住院
          </span>
        );
      }
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
          门诊
        </span>
      );
    }
    if (type === 'inpatient') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
          住院
        </span>
      );
    }
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
        门诊
      </span>
    );
  };

  const showCreateEntry = useMemo(() => {
    return hasSearched && !loading && allPatients.length === 0;
  }, [hasSearched, loading, allPatients.length]);

  const openCreateDialog = () => {
    setFormName(keyword.trim());
    setFormGender('男');
    setFormAge('');
    setFormInpatientNo('');
    setFormOutpatientNo('');
    setCreateOpen(true);
  };

  const handleCreate = useCallback(async () => {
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
      const newPatient = await patientApi.createPatient(data);
      toast.success('患者创建成功');
      const info = patientMasterToInfo(newPatient, formInpatientNo.trim() ? 'inpatient' : 'outpatient');
      onSelect(info);
      setCreateOpen(false);
      onOpenChange(false);
    } catch (error) {
      logger.error('创建患者失败', error);
      const err = error as { response?: { data?: { error?: { message?: string } } } };
      const msg = err.response?.data?.error?.message || '创建失败，请稍后重试';
      toast.error(msg);
    } finally {
      setCreateLoading(false);
    }
  }, [formName, formGender, formAge, formInpatientNo, formOutpatientNo, onSelect, onOpenChange]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-3">
            <DialogTitle className="text-base">选择患者</DialogTitle>
          </DialogHeader>

          {/* 搜索框 */}
          <div className="px-5 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                ref={inputRef}
                className="pl-9 h-10 text-sm"
                placeholder={
                  placeholder ||
                  '搜索姓名 / 住院号 / 门诊号 / 床号 / 身份证号'
                }
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          </div>

          {/* Tab 切换 */}
          <div className="flex gap-1 px-5 pb-3 border-b">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* 患者列表 */}
          <div
            ref={listRef}
            className="max-h-96 overflow-y-auto"
            data-ai-section-type="card-list"
          >
            {loading ? (
              <div className="p-10 text-center text-slate-400 text-sm">
                搜索中...
              </div>
            ) : patients.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-sm leading-relaxed">
                {!keyword.trim() ? (
                  <>
                    暂无患者数据
                    <br />
                    <span className="text-xs">可直接录入新患者</span>
                    {showCreateEntry && (
                      <div>
                        <button
                          type="button"
                          className="text-blue-600 hover:text-blue-700 text-xs mt-2 underline"
                          onClick={openCreateDialog}
                        >
                          点击录入患者
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    未找到匹配患者
                    <br />
                    <span className="text-xs">可切换分组或检查关键字</span>
                    {showCreateEntry && (
                      <div>
                        <button
                          type="button"
                          className="text-blue-600 hover:text-blue-700 text-xs mt-2 underline"
                          onClick={openCreateDialog}
                        >
                          未找到？点击直接录入患者
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {patients.map((p, i) => {
                  const inpatientNo = p.inpatientNos?.[0];
                  const outpatientNo = p.outpatientNos?.[0];
                  const department = p.extra?.department as string | undefined;
                  const ward = p.extra?.ward as string | undefined;
                  const bedNo = p.extra?.bedNo as string | undefined;
                  return (
                    <div
                      key={p.patientKey}
                      data-patient-item
                      role="button"
                      tabIndex={0}
                      aria-label={`选择患者 ${p.name}`}
                      className={cn(
                        'px-5 py-3 cursor-pointer transition-colors',
                        i === selectedIndex ? 'bg-blue-50' : 'hover:bg-slate-50',
                      )}
                      onClick={() => handleSelect(p)}
                      onMouseEnter={() => setSelectedIndex(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelect(p);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-slate-800">
                            {p.name}
                          </span>
                        </div>
                        {getTypeBadge(activeTab, p)}
                      </div>
                      <div className="text-xs text-slate-500 mt-1.5 ml-10 flex flex-wrap gap-x-4 gap-y-1">
                        <span>{p.gender || '—'}</span>
                        <span>{p.age ? `${p.age}岁` : '年龄不详'}</span>
                        {inpatientNo && (
                          <span>住院号：{inpatientNo}</span>
                        )}
                        {outpatientNo && (
                          <span>门诊号：{outpatientNo}</span>
                        )}
                        {department && <span>{department}</span>}
                        {bedNo && <span>床号：{bedNo}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 底部提示 */}
          <div className="px-5 py-2.5 border-t bg-slate-50 text-xs text-slate-400 flex items-center justify-between">
            <span>共 {patients.length} 条结果</span>
            <span className="hidden sm:inline">
              ↑↓ 选择 · 回车确认 · Esc 关闭
            </span>
          </div>
        </DialogContent>
      </Dialog>

      {/* 录入患者 Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>录入新患者</DialogTitle>
            <DialogDescription>
              填写患者基本信息，创建后自动选中
            </DialogDescription>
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
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">性别</label>
              <div className="flex gap-2">
                {GENDER_OPTIONS.map((g) => (
                  <Button
                    key={g}
                    type="button"
                    variant={formGender === g ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'flex-1 h-9',
                      formGender === g && 'bg-blue-600 hover:bg-blue-700'
                    )}
                    onClick={() => setFormGender(g)}
                  >
                    {g}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">年龄</label>
              <Input
                value={formAge}
                onChange={(e) => setFormAge(e.target.value)}
                placeholder="如 35 或 35岁"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">住院号</label>
              <Input
                value={formInpatientNo}
                onChange={(e) => setFormInpatientNo(e.target.value)}
                placeholder="住院患者填写，可选"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">门诊号</label>
              <Input
                value={formOutpatientNo}
                onChange={(e) => setFormOutpatientNo(e.target.value)}
                placeholder="门诊患者填写，可选"
              />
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
            <Button
              onClick={handleCreate}
              disabled={createLoading || !formName.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createLoading ? '创建中...' : '确认创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
