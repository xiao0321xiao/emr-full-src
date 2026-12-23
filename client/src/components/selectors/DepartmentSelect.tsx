import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import {
  EXTRA_DEPARTMENTS,
  mergeWithExtraDepts,
  DEPT_ALIAS_GROUPS,
} from '@client/src/data/departments-extra';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
import { sortWardList } from '@client/src/utils/ward-order';
import type { HisDepartment } from '@shared/api.interface';

interface DepartmentSelectBaseProps {
  departments?: HisDepartment[];
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  /** 是否同时列出科室下属病区（床位管理等按病区筛选的场景使用） */
  includeWards?: boolean;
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
    includeWards = false,
    multiple = false,
  } = props;

  // 外部传入 departments 时用外部数据，否则走 hook 缓存
  const { departments: hookDepts, loading } = useDepartmentSearch();

  const value = multiple
    ? (props as DepartmentSelectMultiProps).value
    : (props as DepartmentSelectSingleProps).value;

  const baseItems = useMemo(() => {
    let list: HisDepartment[];
    if (departments && departments.length > 0) {
      list = mergeWithExtraDepts(departments);
    } else if (hookDepts && hookDepts.length > 0) {
      list = hookDepts;
    } else {
      list = EXTRA_DEPARTMENTS;
    }
    // 科室选择器默认只列科室；床位管理等场景需要按病区筛选时显式开启 includeWards
    if (includeWards) {
      // mergeWithExtraDepts 只保留标准科室名，会把院内病区丢掉，这里补回真实病区记录
      const extraWards = list.filter((d) => /病区$/.test(String(d.name || '').trim()));
      const seenIds = new Set(list.map((d) => d.id));
      const seenNames = new Set(list.map((d) => d.name));
      const source = departments && departments.length > 0 ? departments : hookDepts || [];
      for (const ward of source) {
        const name = String(ward.name || '').trim();
        if (!/病区$/.test(name) || seenIds.has(ward.id) || seenNames.has(name)) continue;
        extraWards.push(ward);
        seenIds.add(ward.id);
        seenNames.add(name);
      }
      const psyIndex = list.findIndex((d) => d.name === '精神病学科' || d.code === 'PSYCH');
      /* 病区顺序统一：精神病学科一病区、二病区 → 临床心理一~四病区 → 其他病区 */
      const sortedWards = sortWardList(extraWards);
      if (psyIndex >= 0) {
        list = [...list.slice(0, psyIndex + 1), ...sortedWards, ...list.slice(psyIndex + 1)];
      } else {
        list = [...sortedWards, ...list];
      }
      return list;
    }
    return list.filter((d) => !/病区$/.test(String(d.name || '').trim()));
  }, [departments, hookDepts, includeWards]);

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
      // 仍在标准科室池中找不到时，回查内置科室表，避免把 dept-xxx 编码直接显示给用户
      const extraDept = EXTRA_DEPARTMENTS.find(
        (d) => d.id === v || d.name === v || d.code === v,
      );
      if (extraDept) {
        foundById.set(v, extraDept);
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
