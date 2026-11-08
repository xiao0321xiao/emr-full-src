import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { User } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as patientApi from '@client/src/api/patient';
import type { PatientMaster, PatientCreateRequest } from '@shared/api.interface';
import { cn } from '@client/src/lib/utils';

export interface UnifiedPatientSelectProps {
  value: string;
  onChange: (patient: PatientMaster) => void;
  placeholder?: string;
  disabled?: boolean;
  width?: string;
  allowCreate?: boolean;
}

interface PatientDisplayItem {
  _listKey: string;
  _group: 'inpatient' | 'outpatient';
  _isFirstInGroup: boolean;
  patient: PatientMaster;
  name: string;
}

const GENDER_OPTIONS = ['男', '女', '其他'] as const;

function getDisplayItems(patients: PatientMaster[]): PatientDisplayItem[] {
  const inpatientItems: PatientDisplayItem[] = [];
  const outpatientItems: PatientDisplayItem[] = [];

  for (const p of patients) {
    const hasInpatient = p.inpatientNos && p.inpatientNos.length > 0;
    const hasOutpatient = p.outpatientNos && p.outpatientNos.length > 0;

    if (hasInpatient) {
      inpatientItems.push({
        _listKey: `inpatient_${p.patientKey}`,
        _group: 'inpatient',
        _isFirstInGroup: false,
        patient: p,
        name: p.name,
      });
    }

    if (hasOutpatient || !hasInpatient) {
      outpatientItems.push({
        _listKey: `outpatient_${p.patientKey}`,
        _group: 'outpatient',
        _isFirstInGroup: false,
        patient: p,
        name: p.name,
      });
    }
  }

  if (inpatientItems.length > 0) {
    inpatientItems[0]._isFirstInGroup = true;
  }
  if (outpatientItems.length > 0) {
    outpatientItems[0]._isFirstInGroup = true;
  }

  return [...inpatientItems, ...outpatientItems];
}

export function UnifiedPatientSelect({
  value,
  onChange,
  placeholder = '请选择患者',
  disabled = false,
  width,
  allowCreate = true,
}: UnifiedPatientSelectProps) {
  const [keyword, setKeyword] = useState('');
  const [patients, setPatients] = useState<PatientMaster[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefillRef = useRef('');

  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<string>('男');
  const [formAge, setFormAge] = useState('');
  const [formInpatientNo, setFormInpatientNo] = useState('');
  const [formOutpatientNo, setFormOutpatientNo] = useState('');

  const displayItems = useMemo(
    () => getDisplayItems(patients),
    [patients]
  );

  const selectValue = useMemo(() => {
    if (!value) return '';
    const found = displayItems.find((it) => it.patient.patientKey === value);
    return found ? found._listKey : '';
  }, [value, displayItems]);

  const inpatientCount = useMemo(
    () => patients.filter((p) => p.inpatientNos?.length > 0).length,
    [patients]
  );
  const outpatientCount = useMemo(() => {
    let count = 0;
    for (const p of patients) {
      const hasIp = p.inpatientNos?.length > 0;
      const hasOp = p.outpatientNos?.length > 0;
      if (hasOp || !hasIp) count += 1;
    }
    return count;
  }, [patients]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = keyword.trim();
    if (!kw) {
      setPatients([]);
      setLoading(false);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await patientApi.searchPatients(kw);
        setPatients(results);
      } catch (error) {
        logger.error('搜索患者失败', error);
        setPatients([]);
        toast.error('搜索患者失败，请稍后重试');
      } finally {
        setLoading(false);
        setHasSearched(true);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword]);

  const handleSearch = useCallback((kw: string) => {
    setKeyword(kw);
  }, []);

  const handleSelectChange = useCallback(
    (item: PatientDisplayItem) => {
      onChange(item.patient);
    },
    [onChange]
  );

  const openCreateDialog = useCallback((kw: string) => {
    prefillRef.current = kw;
    setFormName(kw);
    setFormGender('男');
    setFormAge('');
    setFormInpatientNo('');
    setFormOutpatientNo('');
    setDialogOpen(true);
  }, []);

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
      onChange(newPatient);
      setPatients((prev) => {
        const exists = prev.some((p) => p.patientKey === newPatient.patientKey);
        if (exists) {
          return prev.map((p) =>
            p.patientKey === newPatient.patientKey ? newPatient : p
          );
        }
        return [newPatient, ...prev];
      });
      setDialogOpen(false);
    } catch (error) {
      logger.error('创建患者失败', error);
      const err = error as { response?: { data?: { error?: { message?: string } } } };
      const msg = err.response?.data?.error?.message || '创建失败，请稍后重试';
      toast.error(msg);
    } finally {
      setCreateLoading(false);
    }
  }, [formName, formGender, formAge, formInpatientNo, formOutpatientNo, onChange]);

  const showCreateEntry = useMemo(() => {
    if (!allowCreate) return false;
    if (!keyword.trim()) return false;
    return hasSearched && !loading && patients.length === 0;
  }, [allowCreate, keyword, hasSearched, loading, patients.length]);

  const emptyText = useMemo(() => {
    if (loading) return '搜索中...';
    if (!hasSearched && keyword.trim()) return '搜索中...';
    if (!keyword.trim()) return '输入姓名、住院号或门诊号搜索';
    return '无匹配患者';
  }, [loading, hasSearched, keyword]);

  const renderItem = useCallback(
    (item: PatientDisplayItem, selected: boolean) => {
      const isInpatient = item._group === 'inpatient';
      const typeLabel = isInpatient ? '住院' : '门诊';
      const p = item.patient;
      const inpatientNo = p.inpatientNos?.[0];
      const outpatientNo = p.outpatientNos?.[0];
      const department = p.extra?.department as string | undefined;
      const bedNo = p.extra?.bedNo as string | undefined;
      const primaryNo = isInpatient ? inpatientNo : outpatientNo;
      const noLabel = isInpatient ? '住院号' : '门诊号';

      return (
        <div className="flex flex-col">
          {item._isFirstInGroup && (
            <div
              className={cn(
                '-mx-3 -mt-2 mb-1.5 px-3 py-1.5 text-xs font-medium rounded-t-md',
                isInpatient
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-emerald-50 text-emerald-600'
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {typeLabel}患者 ({isInpatient ? inpatientCount : outpatientCount})
            </div>
          )}
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                isInpatient ? 'bg-blue-100' : 'bg-emerald-100'
              )}
            >
              <User
                className={cn(
                  'w-4 h-4',
                  isInpatient ? 'text-blue-600' : 'text-emerald-600'
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium flex items-center gap-1.5">
                <span className="truncate">{p.name}</span>
                <Badge
                  className={cn(
                    'border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0',
                    isInpatient
                      ? 'bg-blue-600 text-white'
                      : 'bg-emerald-600 text-white'
                  )}
                >
                  {typeLabel}
                </Badge>
                <span className="text-xs text-slate-500 font-normal">
                  （{p.gender || '—'}
                  {p.age ? `，${p.age}岁` : ''}）
                </span>
              </div>
              <div className="text-xs text-slate-500 flex items-start gap-1 flex-wrap">
                <span
                  className={cn(
                    'font-mono font-medium shrink-0',
                    isInpatient ? 'text-blue-700' : 'text-emerald-700'
                  )}
                >
                  {noLabel}：{primaryNo || '—'}
                </span>
                {department && <span className="text-slate-400 shrink-0">·</span>}
                {department && (
                  <span className="break-words min-w-0">{department}</span>
                )}
                {isInpatient && bedNo && (
                  <span className="text-slate-400 shrink-0">·</span>
                )}
                {isInpatient && bedNo && (
                  <span className="shrink-0">{bedNo}床</span>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    },
    [inpatientCount, outpatientCount]
  );

  const renderSelectedLabel = useCallback(
    (item: PatientDisplayItem) => {
      return <span className="truncate">{item.patient.name}</span>;
    },
    []
  );

  return (
    <>
      <SearchableSelect<PatientDisplayItem>
        items={displayItems}
        value={selectValue}
        onChange={handleSelectChange}
        searchKeys={['name']}
        labelKey="name"
        valueKey="_listKey"
        placeholder={placeholder}
        loading={loading}
        width={width}
        disabled={disabled}
        emptyText={emptyText}
        disableClientFilter
        onSearch={handleSearch}
        renderItem={renderItem}
        renderSelectedLabel={renderSelectedLabel}
        allowCreate={showCreateEntry}
        onCreate={() => openCreateDialog(keyword.trim())}
        createText={() => '未找到？点击直接录入患者'}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
              onClick={() => setDialogOpen(false)}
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

export default UnifiedPatientSelect;
