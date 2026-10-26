import { useState, useEffect, useRef, useMemo } from 'react';
import { User } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { Patient } from '@client/src/data/patients';
import * as api from '@client/src/api/his';
import type { HisInpatient, PatientSearchItem } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface PatientSelectProps {
  value: string;
  onChange: (patient: Patient) => void;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  items?: Patient[];
  onSearch?: (keyword: string) => void;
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

export function PatientSelect({
  value,
  onChange,
  allowCreate = false,
  onCreate,
  placeholder = '请选择患者',
  width,
  disabled,
  items,
  onSearch,
  patientType = 'all',
}: PatientSelectProps) {
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSearchedRef = useRef(false);
  const [customItems, setCustomItems] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const useStaticItems = items !== undefined;

  useEffect(() => {
    if (!value) {
      setSelectedPatient(null);
      return;
    }
    const found = customItems.find((p) => p.id === value);
    if (found) {
      setSelectedPatient(found);
      return;
    }
    if (useStaticItems && items) {
      const p = items.find((x) => x.id === value);
      if (p) setSelectedPatient(p);
      return;
    }
    const fromSearch = searchResults.find((p) => p.id === value);
    if (fromSearch) {
      setSelectedPatient(fromSearch);
    }
  }, [value, customItems, useStaticItems, items, searchResults]);

  useEffect(() => {
    if (useStaticItems) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const kw = keyword.trim();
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
  }, [keyword, patientType, useStaticItems]);

  const allItems = useMemo(() => {
    const base = useStaticItems && items ? items : searchResults;
    const result = [...base, ...customItems];
    if (selectedPatient && !result.some((p) => p.id === selectedPatient.id)) {
      result.unshift(selectedPatient);
    }
    return result;
  }, [useStaticItems, items, searchResults, customItems, selectedPatient]);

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
    setSelectedPatient(newPatient);
    onChange(newPatient);
    if (onCreate) {
      onCreate(kw);
    }
  };

  const emptyText = useStaticItems
    ? '无匹配患者'
    : loading
    ? '搜索中...'
    : hasSearchedRef.current
    ? '无匹配患者'
    : '输入关键词搜索患者';

  return (
    <SearchableSelect<Patient>
      items={allItems}
      value={value}
      onChange={(v) => onChange(v as Patient)}
      searchKeys={['name', 'patientNo', 'department']}
      labelKey="name"
      valueKey="id"
      subLabelKey="patientNo"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText={emptyText}
      createText={(kw) => `新建患者：${kw}`}
      renderItem={(item, selected) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">
              {item.name}
              <span className="text-xs text-slate-500 ml-2 font-normal">
                （{item.gender || '—'}，{item.age != null && item.age !== undefined ? `${item.age}岁` : '年龄不详'}）
              </span>
            </div>
            <div className="text-xs text-slate-500 truncate">
              {item.department} · {item.bedNo || '—'}床 · {item.patientNo || '—'}
            </div>
          </div>
        </div>
      )}
      onSearch={handleSearch}
    />
  );
}

export default PatientSelect;
