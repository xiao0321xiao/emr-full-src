import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import {
  EXTRA_DEPARTMENTS,
  mergeWithExtraDepts,
  DEPT_ALIAS_GROUPS,
} from '@client/src/data/departments-extra';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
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

  // 外部传入 departments 时用外部数据，否则走 hook 缓存
  const { departments: hookDepts, loading } = useDepartmentSearch();

  const value = multiple
    ? (props as DepartmentSelectMultiProps).value
    : (props as DepartmentSelectSingleProps).value;

  const baseItems = useMemo(() => {
    const normalizeNames = (list: typeof EXTRA_DEPARTMENTS) =>
      list.map((d) => {
        const idText = String(d.id || '');
        const nameText = String(d.name || '');
        const extra = EXTRA_DEPARTMENTS.find((e) => e.id === idText || e.name === nameText);
        /* 后端科室表偶尔把 name 存成 dept-psy-02 这类 ID，下拉会直接显示原始 ID。
           这里按同 ID 的标准科室名纠正，只改显示，不动 id。 */
        if (extra && (!nameText || nameText === idText || nameText.startsWith('dept'))) {
          return { ...d, name: extra.name };
        }
        return d;
      });
    if (departments && departments.length > 0) {
      return mergeWithExtraDepts(normalizeNames(departments));
    }
    if (hookDepts && hookDepts.length > 0) {
      return normalizeNames(hookDepts);
    }
    return EXTRA_DEPARTMENTS;
  }, [departments, hookDepts]);

  const [customItems, setCustomItems] = useState<HisDepartment[]>([]);
  const itemsWithCustom = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  // 确保选中项始终在 items 列表中，避免回显原始 ID
  const baseItemsWithSelected = useMemo(() => {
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
      : hookDepts && hookDepts.length > 0
        ? hookDepts
        : EXTRA_DEPARTMENTS;
    // 先按 ID 精确匹配
    const foundById = new Map<string, HisDepartment>();
    for (const v of missing) {
      const dept = fullPool.find((d) => d.id === v);
      if (dept) foundById.set(v, dept);
    }
    // 剩余未匹配：尝试按名称匹配（值可能本身就是科室名）
    const stillMissing = missing.filter((v) => !foundById.has(v));
    for (const v of stillMissing) {
      const dept = fullPool.find((d) => d.name === v);
      if (dept) foundById.set(v, dept);
    }
    // 仍未匹配：如果值看起来像编码，尝试按 code 匹配；最后构造一个仅含 name 的虚拟项
    const stillMissing2 = stillMissing.filter((v) => !foundById.has(v));
    for (const v of stillMissing2) {
      const dept = fullPool.find((d) => d.code === v);
      if (dept) {
        foundById.set(v, dept);
        continue;
      }
      // 都不匹配：值本身作为名称显示（不显示编码/ID）
      foundById.set(v, {
        id: v,
        name: v,
        code: 'UNKNOWN',
        deptType: 'clinical',
        description: v,
      });
    }
    const missingItems = missing.map((v) => foundById.get(v)!).filter(Boolean);
    return [...itemsWithCustom, ...missingItems];
  }, [itemsWithCustom, value, multiple, departments, hookDepts]);

  // 别名搜索扩展：关键词命中别名组中任一成员，则整组科室都加入结果
  const [searchKeyword, setSearchKeyword] = useState('');
  const items = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return baseItemsWithSelected;

    // 1. 常规名称匹配
    const nameMatched = baseItemsWithSelected.filter((d) =>
      d.name.toLowerCase().includes(kw),
    );
    const matchedNames = new Set(nameMatched.map((d) => d.name));

    // 2. 别名组扩展：检查哪些别名组被关键词命中
    const expandedNames = new Set<string>(matchedNames);
    for (const group of DEPT_ALIAS_GROUPS) {
      const groupHit = group.some((name) => name.toLowerCase().includes(kw));
      if (groupHit) {
        for (const name of group) expandedNames.add(name);
      }
    }

    // 3. 返回匹配结果（保持 baseItemsWithSelected 的顺序）
    return baseItemsWithSelected.filter((d) => expandedNames.has(d.name));
  }, [baseItemsWithSelected, searchKeyword]);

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
        // 用全量列表而非过滤后的列表，避免搜索期间已选项丢失
        props.onChange([
          ...baseItemsWithSelected.filter((d) => currentIds.includes(d.id)),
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
      searchKeys={['name']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      loading={loading}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      disableClientFilter
      onSearch={setSearchKeyword}
      width={width}
      disabled={disabled || loading}
      multiple={multiple}
      emptyText="无匹配科室"
      createText={(kw) => `新建科室：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center justify-between w-full whitespace-nowrap">
          <span className="text-sm font-medium text-slate-700">{item.name}</span>
        </div>
      )}
      renderSelectedLabel={(item) => (
        <span className="text-xs whitespace-nowrap">{item.name}</span>
      )}
    />
  );
}

export default DepartmentSelect;
