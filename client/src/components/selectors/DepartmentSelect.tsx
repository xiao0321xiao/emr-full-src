import { useState, useEffect, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { listDepartments } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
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
    allowCreate = true,
    onCreate,
    multiple = false,
  } = props;

  const [serverDepts, setServerDepts] = useState<HisDepartment[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listDepartments();
        if (mounted) {
          setServerDepts(Array.isArray(res) ? res : []);
        }
      } catch (err) {
        logger.error('加载科室列表失败，使用本地字典', err);
        if (mounted) setServerDepts(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const baseItems = useMemo(() => {
    if (departments && departments.length > 0) return departments;
    if (serverDepts && serverDepts.length > 0) return serverDepts;
    return EXTRA_DEPARTMENTS;
  }, [departments, serverDepts]);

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
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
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
