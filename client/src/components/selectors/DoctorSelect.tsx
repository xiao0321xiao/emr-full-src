import { useMemo } from 'react';
import { Stethoscope } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import type { Doctor } from '@client/src/data/doctors';

interface DoctorSelectProps {
  value: string;
  onChange?: (doctor: Doctor) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  /** 按科室过滤：只显示 departments 包含该科室的医生 */
  deptFilter?: string;
  /** 多选模式开关 */
  multiple?: boolean;
  /** 多选模式下的选中值（医生姓名数组） */
  multiValue?: string[];
  /** 多选模式下的变更回调 */
  onMultiChange?: (doctors: Doctor[]) => void;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function DoctorSelect({
  value,
  onChange,
  placeholder = '请选择医生',
  width,
  disabled,
  allowCreate = true,
  onCreate,
  deptFilter,
  multiple = false,
  multiValue = [],
  onMultiChange,
}: DoctorSelectProps) {
  const { doctors, loading, addDoctor } = useDoctors();

  const idToNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of doctors) {
      map.set(d.id, d.name);
    }
    return map;
  }, [doctors]);

  const nameToIdMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of doctors) {
      map.set(d.name, d.id);
    }
    return map;
  }, [doctors]);

  const displayItems = useMemo(() => {
    if (!deptFilter) return doctors;
    const filtered = doctors.filter((d: Doctor) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.includes(deptFilter);
    });
    if (multiple) {
      const selIds = multiValue
        .map((n) => nameToIdMap.get(n) ?? n);
      const missing = doctors.filter((d: Doctor) =>
        selIds.includes(d.id) && !filtered.find((f) => f.id === d.id)
      );
      return [...filtered, ...missing];
    }
    if (value && UUID_REGEX.test(value)) {
      const found = doctors.find((d: Doctor) => d.id === value);
      if (found && !filtered.find((f) => f.id === found.id)) {
        return [...filtered, found];
      }
    }
    return filtered;
  }, [doctors, deptFilter, value, multiple, multiValue, nameToIdMap]);

  const selectedIds = useMemo(() => {
    if (multiple) {
      return multiValue
        .map((n) => nameToIdMap.get(n) ?? n)
        .filter((v, i, arr) => arr.indexOf(v) === i);
    }
    if (!value) return [];
    if (UUID_REGEX.test(value)) {
      return [value];
    }
    return [nameToIdMap.get(value) ?? value];
  }, [value, multiple, multiValue, nameToIdMap]);

  const selectValue = useMemo(() => {
    if (multiple) return selectedIds;
    return selectedIds[0] ?? '';
  }, [selectedIds, multiple]);

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
      return;
    }
    const newDoc = addDoctor({
      name: keyword,
      department: '未分配',
      departments: ['未分配'],
      title: '医师',
    });
    if (multiple && onMultiChange) {
      const nextDocs = [
        ...multiValue
          .map((n) => displayItems.find((d: Doctor) => d.name === n))
          .filter(Boolean) as Doctor[],
        newDoc,
      ];
      onMultiChange(nextDocs);
    } else {
      onChange(newDoc);
    }
  };

  const handleChange = (v: Doctor | Doctor[]) => {
    if (multiple && onMultiChange) {
      onMultiChange(Array.isArray(v) ? v : [v]);
    } else {
      onChange(Array.isArray(v) ? v[0] : v);
    }
  };

  return (
    <SearchableSelect<Doctor>
      items={displayItems}
      value={selectValue}
      onChange={handleChange}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      multiple={multiple}
      emptyText={deptFilter ? '该科室暂无医生' : '无匹配医生'}
      loading={loading}
      createText={(kw) => `新建医生：${kw}`}
      showChips={multiple}
      renderItem={(item: Doctor) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium whitespace-normal break-words">
              {item.title} {item.name}
              {item.isDirector && (
                <span className="ml-1 text-xs text-amber-600 font-normal">（科主任）</span>
              )}
              <span className="text-slate-400 font-normal">（{item.department}）</span>
            </div>
          </div>
        </div>
      )}
    />
  );
}

export default DoctorSelect;
