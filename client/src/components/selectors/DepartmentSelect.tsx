import { useState, useEffect, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXTRA_DEPARTMENTS, mergeWithExtraDepts } from '@client/src/data/departments-extra';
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

  const value = multiple
    ? (props as DepartmentSelectMultiProps).value
    : (props as DepartmentSelectSingleProps).value;

  const baseItems = useMemo(() => {
    if (departments && departments.length > 0) {
      return mergeWithExtraDepts(departments);
    }
    if (serverDepts && serverDepts.length > 0) {
      return mergeWithExtraDepts(serverDepts);
    }
    return EXTRA_DEPARTMENTS;
  }, [departments, serverDepts]);

  const [customItems, setCustomItems] = useState<HisDepartment[]>([]);
  const itemsWithCustom = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  // 确保选中项始终在 items 列表中，避免回显原始 ID
  const items = useMemo(() => {
    const valArr = multiple
      ? (value as string[])
      : value ? [value as string] : [];
    if (valArr.length === 0) return itemsWithCustom;
    const existingIds = new Set(itemsWithCustom.map((d) => d.id));
    const missing = valArr.filter((v) => !existingIds.has(v));
    if (missing.length === 0) return itemsWithCustom;
    // 从全量 base 池中找（包括 EXTRA_DEPARTMENTS）
    const fullPool = departments && departments.length > 0
      ? mergeWithExtraDepts(departments)
      : serverDepts && serverDepts.length > 0
        ? mergeWithExtraDepts(serverDepts)
        : EXTRA_DEPARTMENTS;
    const missingItems = missing
      .map((v) => fullPool.find((d) => d.id === v))
      .filter(Boolean) as HisDepartment[];
    return [...itemsWithCustom, ...missingItems];
  }, [itemsWithCustom, value, multiple, departments, serverDepts]);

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
