import { useState, useEffect, useRef, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { User, Trash2 } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import type { Patient } from '@client/src/data/patients';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { cn } from '@client/src/lib/utils';
import { toast } from 'sonner';
import {
  getRecentPatients,
  searchGlobalPatients,
  getAllGlobalPatients,
  removeGlobalPatient,
} from '@client/src/utils/patient-store';
import { showConfirm } from '@lark-apaas/client-toolkit';

interface PatientSelectBaseProps {
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  items?: Patient[];
  onSearch?: (keyword: string) => void;
  patientType?: 'inpatient' | 'outpatient' | 'all';
  allowDelete?: boolean;
  onDeleted?: (patientId: string) => void;
  /** 受控的住院/门诊筛选：传入时下拉内三档与外部（如护士站列表范围）联动 */
  typeFilter?: 'all' | 'inpatient' | 'outpatient';
  onTypeFilterChange?: (type: 'all' | 'inpatient' | 'outpatient') => void;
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
    || raw._created_at
    || raw.visitDate
    || '';
  return {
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
  };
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
    bedNo: ip.bedNo || '',
    patientType: '住院',
    admissionDate: ip.admissionDate,
    diagnosis: ip.diagnosis || '',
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
    allowDelete = false,
    onDeleted,
  } = props;

  const multiple = props.multiple ?? false;

  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [innerType, setInnerType] = useState<'inpatient' | 'outpatient' | 'all'>(patientType);
  const activeType = props.typeFilter ?? innerType;
  const changeType = (type: 'all' | 'inpatient' | 'outpatient') => {
    if (props.onTypeFilterChange) props.onTypeFilterChange(type);
    else setInnerType(type);
  };
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const hasSearchedRef = useRef(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchError, setSearchError] = useState<string>('');

  const useStaticItems = items !== undefined;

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
        if (p) setSelectedPatient(p);
        return;
      }
      const fromSearch = searchResults.find((p) => p.id === val);
      if (fromSearch) {
        setSelectedPatient(fromSearch);
        return;
      }
      const fromGlobal = getAllGlobalPatients().find((p) => p.id === val);
      if (fromGlobal) setSelectedPatient(fromGlobal);
    }
  }, [valueArr, useStaticItems, items, searchResults, multiple, props]);

  useEffect(() => {
    if (useStaticItems) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = keyword.trim();
    setLoading(true);
    setSearchError('');
    debounceRef.current = setTimeout(async () => {
      const results: Patient[] = [];
      const seenIds = new Set<string>();
      let apiFailed = false;
      let apiEmpty = false;

      try {
        const res = await api.searchPatients({
          keyword: kw || undefined,
          patientType: activeType,
          page: 1,
          pageSize: 20,
        });
        // 兼容两种返回：裸数组 / { items: [...] }
        const raw = res as unknown;
        const list = (Array.isArray(raw)
          ? raw
          : (raw as { items?: unknown[] })?.items ?? []) as PatientSearchItem[];
        for (const item of list) {
          const p = searchItemToPatient(item);
          if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            results.push(p);
          }
        }
        apiEmpty = results.length === 0;
      } catch (err) {
        logger.warn('搜索患者失败，使用本地兜底', err);
        apiFailed = true;
      }

      // 后端不可用或结果为空时，使用本地 patient-store 兜底
      if (apiFailed || apiEmpty) {
        const localResults: Patient[] = kw
          ? searchGlobalPatients(kw, activeType as 'all' | 'inpatient' | 'outpatient').slice(0, 20)
          : getRecentPatients(20, activeType as 'all' | 'inpatient' | 'outpatient');
        for (const p of localResults) {
          if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            results.push(p);
          }
        }
        if (apiFailed) {
          setSearchError('');
        }
      }

      // 住院记录里才有当前科室/病区/床号；患者主档可能只有姓名、性别、住院号。
      // 统一在这里补齐，所有引用 PatientSelect 的页面都能拿到完整住院位置。
      if (activeType !== 'outpatient') {
        try {
          const ipRes = await api.listInpatients({ page: 1, pageSize: 200 });
          const ipList: HisInpatient[] = Array.isArray(ipRes)
            ? (ipRes as HisInpatient[])
            : (((ipRes as unknown as { items?: HisInpatient[] })?.items) || []);
          const ipMap = new Map<string, HisInpatient>();
          for (const ip of ipList) {
            const pid = String((ip as any).patientId || (ip as any).patient_id || '');
            if (pid) ipMap.set(pid, ip);
          }
          for (const p of results) {
            const ip = ipMap.get(String(p.id));
            if (!ip) continue;
            const anyIp = ip as any;
            p.department = p.department || anyIp.currentDeptName || anyIp.admittingDeptName || '';
            p.ward = p.ward || anyIp.ward || '';
            p.bedNo = p.bedNo || anyIp.bedNo || '';
            p.inpatientNo = p.inpatientNo || anyIp.inpatientNo || '';
            p.patientType = '住院';
            p.admissionDate = p.admissionDate || anyIp.admissionDate || anyIp.createdAt || '';
          }
        } catch {
          // 住院接口不可用时保持原搜索结果，不阻塞选择
        }
      }

      setSearchResults(results);
      setLoading(false);
      setHasSearched(true);
      hasSearchedRef.current = true;
    }, kw ? 300 : 0);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword, activeType, useStaticItems]);

  const allItems = useMemo(() => {
    let base = useStaticItems && items ? items : searchResults;
    // 按 activeType 过滤（静态 items 和远程搜索结果都生效）
    if (activeType !== 'all') {
      const typeLabel = activeType === 'inpatient' ? '住院' : '门诊';
      base = base.filter(
        (p: Patient) => p.patientType === typeLabel || p.patientType === activeType,
      );
    }
    // 确保已选项在列表中
    const result = [...base];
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
  }, [useStaticItems, items, searchResults, selectedPatient, multiple, props, activeType]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    if (onSearch) onSearch(kw);
  };

  const handleDelete = async (e: React.MouseEvent, item: Patient) => {
    e.stopPropagation();
    if (!await showConfirm(`确认删除该患者「${item.name}」？不可恢复`)) {
      return;
    }
    try {
      await api.deletePatient(item.id);
      toast.success('已删除');
      removeGlobalPatient(item.id);
      setSearchResults((prev) => prev.filter((p) => p.id !== item.id));
      if (multiple) {
        const val = (props as PatientSelectMultiProps).value;
        if (val?.includes(item.id)) {
          const remaining = val.filter((v) => v !== item.id);
          const remainingPatients: Patient[] = remaining
            .map((id) => searchResults.find((p) => p.id === id)
              || (items && items.find((p) => p.id === id))
              || { id, name: id, patientNo: '' })
            .filter(Boolean) as Patient[];
          (props as PatientSelectMultiProps).onChange(remainingPatients);
        }
      } else {
        const val = (props as PatientSelectSingleProps).value;
        if (val === item.id) {
          setSelectedPatient(null);
        }
      }
      if (onDeleted) onDeleted(item.id);
    } catch (err: unknown) {
      const msg = (err as any)?.response?.data?.error?.message || '删除失败';
      toast.error(msg);
      logger.error('删除患者失败', err);
    }
  };

  const handleChange = (v: Patient | Patient[]) => {
    if (multiple) {
      (props as PatientSelectMultiProps).onChange(v as Patient[]);
    } else {
      (props as PatientSelectSingleProps).onChange(v as Patient);
    }
  };

  const kw = keyword.trim();
  const emptyText = useStaticItems
    ? '无匹配患者'
    : loading || !hasSearched
    ? '加载中...'
    : searchError
    ? searchError
    : searchResults.length === 0
    ? '无匹配患者'
    : '';

  return (
    <SearchableSelect<Patient>
      items={allItems}
      value={(multiple ? valueArr : valueArr[0] ?? '') as string | string[]}
      onChange={handleChange}
      searchKeys={['name', 'patientNo', 'department']}
      labelKey="name"
      valueKey="id"
      placeholder={placeholder}
      loading={loading}
      allowCreate={allowCreate}
      onCreate={onCreate}
      createText={(kw: string) => `新增并使用该患者「${kw}」`}
      width={width}
      disabled={disabled}
      emptyText={emptyText}
      multiple={multiple}
      renderItem={(item, selected) => {
        const isIp = item.patientType === '住院' || item.patientType === 'inpatient';
        const typeLabel = isIp ? '住院' : '门诊';
        const typeClass = isIp ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white';
        const noPrefix = isIp ? 'ZY' : 'MZ';
        const baseNo = isIp ? (item.inpatientNo || item.patientNo) : (item.outpatientNo || item.patientNo);
        const displayNo = baseNo && !baseNo.startsWith(noPrefix) ? `${noPrefix}${baseNo}` : (baseNo || '—');
        const noLabel = isIp ? '住院号' : '门诊号';
        const noTextClass = isIp ? 'text-blue-700' : 'text-emerald-700';
        return (
        <div className="flex items-center gap-2 w-full">
          <div className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
            isIp ? 'bg-blue-100' : 'bg-emerald-100',
          )}>
            <User className={cn('w-4 h-4', isIp ? 'text-blue-600' : 'text-emerald-600')} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium flex items-center gap-1.5">
              {item.name}
              <Badge className={`border-0 h-5 px-1.5 text-[10px] font-semibold shrink-0 ${typeClass}`}>
                {typeLabel}
              </Badge>
              <span className="text-xs text-slate-500 font-normal">
                （{item.gender || '—'}，
                {item.age != null && item.age !== undefined
                  ? formatAge(item.age)
                  : '年龄不详'}
                ）
              </span>
            </div>
            <div className="text-xs text-slate-500 truncate flex items-center gap-1">
              <span className={cn('font-mono font-medium', noTextClass)}>{noLabel}：{displayNo}</span>
              {item.department ? <span className="text-slate-400">·</span> : ''}
              {item.department ? <span className="truncate">{item.department}</span> : ''}
              {isIp && item.bedNo ? <span className="text-slate-400">·</span> : ''}
              {isIp && item.bedNo ? <span>{item.bedNo}床</span> : ''}
            </div>
          </div>
          {allowDelete && (
            <Button
              size="icon"
              variant="ghost"
              className="w-7 h-7 text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0"
              onClick={(e) => handleDelete(e, item)}
              aria-label={`删除患者${item.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
        );
      }}
      headerExtra={
        <div className="flex gap-1">
          {(['all', 'inpatient', 'outpatient'] as const).map((type) => {
            const label = type === 'inpatient' ? '住院' : type === 'outpatient' ? '门诊' : '全部';
            const active = activeType === type;
            return (
              <Button
                key={type}
                size="sm"
                variant={active ? 'default' : 'outline'}
                className={cn(
                  'flex-1 h-7 text-xs font-normal',
                  active ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-600',
                )}
                onClick={() => changeType(type)}
              >
                {label}
              </Button>
            );
          })}
        </div>
      }
      onSearch={handleSearch}
    />
  );
}

export default PatientSelect;
