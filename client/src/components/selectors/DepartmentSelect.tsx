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
}

export function DepartmentSelect({
  value,
  onChange,
  departments,
  placeholder = '请选择科室',
  width,
  disabled,
}: DepartmentSelectProps) {
  const items = departments && departments.length > 0 ? departments : EXTRA_DEPARTMENTS;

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
      width={width}
      disabled={disabled}
      emptyText="无匹配科室"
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
