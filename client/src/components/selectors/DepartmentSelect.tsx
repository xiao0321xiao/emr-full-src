import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import type { HisDepartment } from '@shared/api.interface';

interface DepartmentSelectProps {
  value: string;
  onChange: (dept: HisDepartment) => void;
  departments?: HisDepartment[];
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
}

export function DepartmentSelect({
  value,
  onChange,
  departments,
  placeholder = '请选择科室',
  width,
  disabled,
  allowCreate = false,
  onCreate,
}: DepartmentSelectProps) {
  const baseItems = departments && departments.length > 0 ? departments : EXTRA_DEPARTMENTS;
  const [customItems, setCustomItems] = useState<HisDepartment[]>([]);
  const items = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newDept: HisDepartment = {
        id: `custom_dept_${Date.now()}`,
        name: keyword,
        code: 'CUSTOM',
        deptType: 'clinical',
        description: keyword,
      };
      setCustomItems((prev) => [...prev, newDept]);
      onChange(newDept);
    }
  };

  return (
    <SearchableSelect<HisDepartment>
      items={items}
      value={value}
      onChange={(v) => onChange(v as HisDepartment)}
      searchKeys={['name', 'code']}
      labelKey="name"
      valueKey="id"
      subLabelKey="code"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText="无匹配科室"
      createText={(kw) => `新建科室：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{item.name}</span>
          <span className="text-xs text-slate-400">{item.code}</span>
        </div>
      )}
    />
  );
}

export default DepartmentSelect;
