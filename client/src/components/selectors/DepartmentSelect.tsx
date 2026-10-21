import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import type { HisDepartment } from '@shared/api.interface';

interface DepartmentSelectBaseProps {
  departments?: HisDepartment[];
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
}

interface DepartmentSelectSingleProps extends DepartmentSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (dept: HisDepartment) => void;
}

interface DepartmentSelectMultiProps extends DepartmentSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (depts: HisDepartment[]) => void;
}

type DepartmentSelectProps = DepartmentSelectSingleProps | DepartmentSelectMultiProps;

export function DepartmentSelect(props: DepartmentSelectProps) {
  const {
    departments,
    placeholder = '请选择科室',
    width,
    disabled,
    allowCreate = false,
    onCreate,
    multiple = false,
  } = props;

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
      if (multiple && props.multiple) {
        const currentIds = Array.isArray(props.value) ? props.value : [];
        props.onChange([
          ...items.filter((d) => currentIds.includes(d.id)),
          newDept,
        ]);
      } else {
        (props as DepartmentSelectSingleProps).onChange(newDept);
      }
    }
  };

  const handleChange = (v: HisDepartment | HisDepartment[]) => {
    if (multiple) {
      (props as DepartmentSelectMultiProps).onChange(v as HisDepartment[]);
    } else {
      (props as DepartmentSelectSingleProps).onChange(v as HisDepartment);
    }
  };

  const value = multiple
    ? (props as DepartmentSelectMultiProps).value
    : (props as DepartmentSelectSingleProps).value;

  return (
    <SearchableSelect<HisDepartment>
      items={items}
      value={value}
      onChange={handleChange}
      searchKeys={['name', 'code']}
      labelKey="name"
      valueKey="id"
      subLabelKey="code"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      multiple={multiple}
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
