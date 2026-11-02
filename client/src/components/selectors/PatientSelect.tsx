import { useState, useEffect, useRef, useMemo } from 'react';
import { User } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { Patient } from '@client/src/data/patients';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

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
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const hasSearchedRef = useRef(false);
  const [customItems, setCustomItems] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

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
      const found = customItems.find((p) => p.id === val);
      if (found) {
        setSelectedPatient(found);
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
      }
    }
  }, [valueArr, customItems, useStaticItems, items, searchResults, multiple, props]);

  useEffect(() => {
    if (useStaticItems) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = keyword.trim();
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
      } catch (err) {
        logger.error('搜索患者失败', err);
        setSearchResults([]);
      } finally {
        setLoading(false);
        setHasSearched(true);
        hasSearchedRef.current = true;
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [keyword, patientType, useStaticItems]);

  const allItems = useMemo(() => {
    const base = useStaticItems && items ? items : searchResults;
    const result = [...base, ...customItems];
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
  }, [useStaticItems, items, searchResults, customItems, selectedPatient, multiple, props]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    if (onSearch) onSearch(kw);
  };

  const handleCreate = (kw: string) => {
    const newPatient: Patient = {
      id: `custom_patient_${Date.now()}`,
      name: kw,
      gender: '男',
      age: 0,
      patientNo: 'CUSTOM',
      phone: '',
      idCard: '',
      address: '',
      department: '',
      bedNo: '',
      patientType: '门诊',
      diagnosis: '',
    };
    setCustomItems((prev) => [...prev, newPatient]);
    if (multiple) {
      const current = allItems.filter((p) => valueArr.includes(p.id));
      (props as PatientSelectMultiProps).onChange([...current, newPatient]);
    } else {
      setSelectedPatient(newPatient);
      (props as PatientSelectSingleProps).onChange(newPatient);
    }
    if (onCreate) {
      onCreate(kw);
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
    ? '输入姓名或住院号搜索'
    : loading
    ? '搜索中...'
    : !loading && hasSearched && searchResults.length === 0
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
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText={emptyText}
      multiple={multiple}
      createText={(kw) => `新建患者：${kw}`}
      renderItem={(item, selected) => {
        const isIp = item.patientType === '住院' || item.patientType === 'inpatient';
        const typeLabel = isIp ? '住院' : '门诊';
        const typeClass = isIp ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700';
        const noLabel = isIp ? '住院号' : '门诊号';
        return (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium flex items-center gap-1.5">
              {item.name}
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${typeClass} flex-shrink-0`}>
                {typeLabel}
              </span>
              <span className="text-xs text-slate-500 font-normal">
                （{item.gender || '—'}，
                {item.age != null && item.age !== undefined
                  ? `${item.age}岁`
                  : '年龄不详'}
                ）
              </span>
            </div>
            <div className="text-xs text-slate-500 truncate">
              {item.department || '—'} · {isIp ? `${item.bedNo || '—'}床` : '床号 ×'} ·{' '}
              {noLabel}：{item.patientNo || '—'}
            </div>
          </div>
        </div>
        );
      }}
      onSearch={handleSearch}
    />
  );
}

export default PatientSelect;
