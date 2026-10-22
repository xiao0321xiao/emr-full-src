import { useState, useMemo } from 'react';
import { User } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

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
}: PatientSelectProps) {
  const patientList = items ?? PATIENT_LIST;
  const [customItems, setCustomItems] = useState<Patient[]>([]);
  const allItems = useMemo(
    () => [...patientList, ...customItems],
    [patientList, customItems]
  );

  const handleCreate = (keyword: string) => {
    const newPatient: Patient = {
      id: `custom_patient_${Date.now()}`,
      name: keyword,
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
    onChange(newPatient);
    if (onCreate) {
      onCreate(keyword);
    }
  };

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
      emptyText="无匹配患者"
      createText={(kw) => `新建患者：${kw}`}
      renderItem={(item, selected) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">
              {item.name}
              <span className="text-xs text-slate-400 ml-2">
                {item.gender} · {item.age != null && item.age !== undefined ? `${item.age}岁` : '—'}
              </span>
            </div>
            <div className="text-xs text-slate-500 truncate">
              {item.department} · {item.bedNo} · {item.patientNo}
            </div>
          </div>
        </div>
      )}
      onSearch={onSearch}
    />
  );
}

export default PatientSelect;
