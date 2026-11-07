import { useState, useEffect, useRef, useMemo } from 'react';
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
import type { Patient } from '@client/src/data/patients';
import * as patientApi from '@client/src/api/patient';
import type { PatientMaster, PatientCreateRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { cn } from '@client/src/lib/utils';
import {
  upsertGlobalPatient,
  subscribePatientStore,
} from '@client/src/utils/patient-store';

interface PatientSelectBaseProps {
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  items?: Patient[];
  onSearch?: (keyword: string) => void;
  patientType?: 'inpatient' | 'outpatient' | 'all';
}

interface PatientSelectSingleProps extends PatientSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (patient: Patient) => void;
}

interface PatientSelectMultiProps extends PatientSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (patients: Patient[]) => void;
}

type PatientSelectProps = PatientSelectSingleProps | PatientSelectMultiProps;

const GENDER_OPTIONS = ['男', '女', '其他'] as const;

function patientMasterToPatient(pm: PatientMaster): Patient {
  const hasInpatient = (pm.inpatientNos?.length ?? 0) > 0;
  const inpatientNo = pm.inpatientNos?.[0] || '';
  const outpatientNo = pm.outpatientNos?.[0] || '';
  return {
    id: pm.patientKey,
    patientNo: inpatientNo || outpatientNo || '',
    inpatientNo,
    outpatientNo,
    name: pm.name,
    gender: (pm.gender as '男' | '女' | '其他') || '男',
    age: Number(pm.age) || 0,
    phone: pm.phone || '',
    idCard: pm.idCard || '',
    address: '',
    department: (pm.extra?.department as string) || '',
    bedNo: (pm.extra?.bedNo as string) || '',
    patientType: hasInpatient ? '住院' : '门诊',
    diagnosis: '',
  };
}

export function PatientSelect(props: PatientSelectProps) {
  const {
    allowCreate = false,
    onCreate,
    placeholder = '请选择患者',
    width,
    disabled,
    items,
    onSearch,
    patientType = 'all',
  } = props;

  const multiple = props.multiple ?? false;

  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [filterType, setFilterType] = useState<'inpatient' | 'outpatient' | 'all'>('all');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 创建对话框状态
  const [dialogOpen, setDialogOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<string>('男');
  const [formAge, setFormAge] = useState('');
  const [formInpatientNo, setFormInpatientNo] = useState('');
  const [formOutpatientNo, setFormOutpatientNo] = useState('');

  const useStaticItems = items !== undefined;

  // 订阅全局患者存储变化（已选患者数据更新时同步）
  useEffect(() => {
    const unsubscribe = subscribePatientStore(() => {
      // 全局 store 更新时，刷新已选患者的展示数据
      if (selectedPatient) {
        // 从搜索结果中重新查找，保持与最新数据一致
        const found = searchResults.find((p) => p.id === selectedPatient.id);
        if (found && found !== selectedPatient) {
          setSelectedPatient(found);
        }
      }
    });
    return unsubscribe;
  }, [selectedPatient, searchResults]);

  const valueArr = useMemo(() => {
    if (!multiple) return props.value ? [props.value] : [];
    return props.value;
  }, [multiple, props]);

  useEffect(() => {
    if (!multiple) {
      const val = (props as PatientSelectSingleProps).value;
      if (!val) {
        setSelectedPatient(null);
        return;
      }
      if (useStaticItems && items) {
        const p = items.find((x) => x.id === val);
        if (p) {
          setSelectedPatient(p);
          return;
        }
      }
      const fromSearch = searchResults.find((p) => p.id === val);
      if (fromSearch) {
        setSelectedPatient(fromSearch);
      }
    }
  }, [valueArr, useStaticItems, items, searchResults, multiple, props]);

  useEffect(() => {
    if (useStaticItems) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = keyword.trim();
    if (!kw) {
      setSearchResults([]);
      setLoading(false);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await patientApi.searchPatients(kw);
        // 按 patientType prop 过滤（接口统一返回所有结果）
        const filtered = results.filter((pm: PatientMaster) => {
          if (patientType === 'all') return true;
          const hasIp = (pm.inpatientNos?.length ?? 0) > 0;
          const hasOp = (pm.outpatientNos?.length ?? 0) > 0;
          if (patientType === 'inpatient') return hasIp;
          // outpatient: 有门诊号 或 没有住院号（纯门诊/无号患者）
          return hasOp || !hasIp;
        });
        const patients = filtered.map((pm: PatientMaster) => {
          const p = patientMasterToPatient(pm);
          // 同步到全局患者存储
          try {
            upsertGlobalPatient({
              ...p,
              source: 'his',
            });
          } catch {
            /* ignore */
          }
          return p;
        });
        setSearchResults(patients);
      } catch (err) {
        logger.error('搜索患者失败', err);
        setSearchResults([]);
        toast.error('搜索患者失败，请稍后重试');
      } finally {
        setLoading(false);
        setHasSearched(true);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword, patientType, useStaticItems]);

  const allItems = useMemo(() => {
    const base = useStaticItems && items ? items : searchResults;
    // 按顶部筛选类型过滤
    const filtered = base.filter((p: Patient) => {
      if (filterType === 'all') return true;
      const isIp = p.patientType === '住院' || p.patientType === 'inpatient';
      return filterType === 'inpatient' ? isIp : !isIp;
    });
    const result = [...filtered];
    // 确保已选项在列表中
    const existingIds = new Set(result.map((p) => p.id));
    const selectedProp = multiple
      ? (props as PatientSelectMultiProps).value
      : props.value
      ? [(props as PatientSelectSingleProps).value]
      : [];
    for (const v of selectedProp) {
      if (!existingIds.has(v) && selectedPatient && selectedPatient.id === v) {
        result.unshift(selectedPatient);
      }
    }
    return result;
  }, [useStaticItems, items, searchResults, selectedPatient, multiple, props, filterType]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    if (onSearch) onSearch(kw);
  };

  const openCreateDialog = (kw: string) => {
    setFormName(kw);
    setFormGender('男');
    setFormAge('');
    setFormInpatientNo('');
    setFormOutpatientNo('');
    setDialogOpen(true);
  };

  const handleCreateSubmit = async () => {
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
      const newPatientMaster = await patientApi.createPatient(data);
      const newPatient = patientMasterToPatient(newPatientMaster);
      // 同步到全局患者存储
      try {
        upsertGlobalPatient({
          ...newPatient,
          source: 'manual',
          visitDate: new Date().toISOString().slice(0, 10),
        });
      } catch {
        /* ignore */
      }
      // 加入搜索结果列表
      setSearchResults((prev) => {
        const exists = prev.some((p) => p.id === newPatient.id);
        if (exists) {
          return prev.map((p) => (p.id === newPatient.id ? newPatient : p));
        }
        return [newPatient, ...prev];
      });
      // 自动选中（或加入多选列表）
      if (multiple) {
        const current = allItems.filter((p) => valueArr.includes(p.id));
        (props as PatientSelectMultiProps).onChange([...current, newPatient]);
      } else {
        setSelectedPatient(newPatient);
        (props as PatientSelectSingleProps).onChange(newPatient);
      }
      toast.success('患者创建成功');
      setDialogOpen(false);
      if (onCreate) {
        onCreate(name);
      }
    } catch (error) {
      logger.error('创建患者失败', error);
      const err = error as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        err.response?.data?.error?.message || '创建失败，请稍后重试';
      toast.error(msg);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleChange = (v: Patient | Patient[]) => {
    if (multiple) {
      (props as PatientSelectMultiProps).onChange(v as Patient[]);
    } else {
      (props as PatientSelectSingleProps).onChange(v as Patient);
    }
  };

  const emptyText = useStaticItems
    ? '无匹配患者'
    : !hasSearched && searchResults.length === 0
    ? '输入姓名、住院号或门诊号搜索'
    : loading
    ? '搜索中...'
    : !loading && hasSearched && searchResults.length === 0
    ? '无匹配患者'
    : '';

  return (
    <>
      <SearchableSelect<Patient>
        items={allItems}
        value={
          (multiple ? valueArr : valueArr[0] ?? '') as string | string[]
        }
        onChange={handleChange}
        searchKeys={['name', 'patientNo', 'department']}
        labelKey="name"
        valueKey="id"
        placeholder={placeholder}
        loading={loading}
        allowCreate={allowCreate}
        onCreate={openCreateDialog}
        width={width}
        disabled={disabled}
        emptyText={emptyText}
        multiple={multiple}
        disableClientFilter={!useStaticItems}
        createText={(kw) => `新建患者：${kw}`}
        renderItem={(item, selected) => {
          const isIp =
            item.patientType === '住院' || item.patientType === 'inpatient';
          const typeLabel = isIp ? '住院' : '门诊';
          const typeClass = isIp
            ? 'bg-blue-600 text-white'
            : 'bg-emerald-600 text-white';
          const noPrefix = isIp ? 'ZY' : 'MZ';
          const baseNo = isIp
            ? item.inpatientNo || item.patientNo
            : item.outpatientNo || item.patientNo;
          const displayNo =
            baseNo && !baseNo.startsWith(noPrefix)
              ? `${noPrefix}${baseNo}`
              : baseNo || '—';
          const noLabel = isIp ? '住院号' : '门诊号';
          const noTextClass = isIp ? 'text-blue-700' : 'text-emerald-700';
          return (
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                  isIp ? 'bg-blue-100' : 'bg-emerald-100'
                )}
              >
                <User
                  className={cn(
                    'w-4 h-4',
                    isIp ? 'text-blue-600' : 'text-emerald-600'
                  )}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center gap-1.5">
                  {item.name}
                  <Badge
                    className={`border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0 ${typeClass}`}
                  >
                    {typeLabel}
                  </Badge>
                  <span className="text-xs text-slate-500 font-normal">
                    （{item.gender || '—'}，
                    {item.age != null && item.age !== undefined
                      ? `${item.age}岁`
                      : '年龄不详'}
                    ）
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex items-start gap-1 flex-wrap">
                  <span
                    className={cn(
                      'font-mono font-medium shrink-0',
                      noTextClass
                    )}
                  >
                    {noLabel}：{displayNo}
                  </span>
                  {item.department ? (
                    <span className="text-slate-400 shrink-0">·</span>
                  ) : (
                    ''
                  )}
                  {item.department ? (
                    <span className="break-words min-w-0">
                      {item.department}
                    </span>
                  ) : (
                    ''
                  )}
                  {isIp && item.bedNo ? (
                    <span className="text-slate-400 shrink-0">·</span>
                  ) : (
                    ''
                  )}
                  {isIp && item.bedNo ? (
                    <span className="shrink-0">{item.bedNo}床</span>
                  ) : (
                    ''
                  )}
                </div>
              </div>
            </div>
          );
        }}
        headerExtra={
          <div className="flex gap-1">
            {(['all', 'inpatient', 'outpatient'] as const).map((type) => {
              const label =
                type === 'inpatient'
                  ? '住院'
                  : type === 'outpatient'
                  ? '门诊'
                  : '全部';
              const active = filterType === type;
              return (
                <Button
                  key={type}
                  size="sm"
                  variant={active ? 'default' : 'outline'}
                  className={cn(
                    'flex-1 h-7 text-xs font-normal',
                    active
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'text-slate-600'
                  )}
                  onClick={() => setFilterType(type)}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        }
        onSearch={handleSearch}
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
                      formGender === g &&
                        'bg-blue-600 hover:bg-blue-700'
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
              <label className="text-sm font-medium text-slate-700">
                住院号
              </label>
              <Input
                value={formInpatientNo}
                onChange={(e) => setFormInpatientNo(e.target.value)}
                placeholder="住院患者填写，可选"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                门诊号
              </label>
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
              onClick={handleCreateSubmit}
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

export default PatientSelect;
