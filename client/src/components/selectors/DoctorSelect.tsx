import { Stethoscope } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import type { Doctor } from '@client/src/data/doctors';

interface DoctorSelectProps {
  value: string;
  onChange: (doctor: Doctor) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
}

export function DoctorSelect({
  value,
  onChange,
  placeholder = '请选择医生',
  width,
  disabled,
  allowCreate = false,
  onCreate,
}: DoctorSelectProps) {
  const { doctors, loading, addDoctor } = useDoctors();

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newDoc = addDoctor({
        name: keyword,
        department: '未分配',
        departments: ['未分配'],
        title: '医师',
      });
      onChange(newDoc);
    }
  };

  return (
    <SearchableSelect<Doctor>
      items={doctors}
      value={value}
      onChange={(v) => onChange(v as Doctor)}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      emptyText="无匹配医生"
      createText={(kw) => `新建医生：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{item.name}</div>
            <div className="text-xs text-slate-500 truncate">
              {item.department} · {item.title}
            </div>
          </div>
        </div>
      )}
    />
  );
}

export default DoctorSelect;
