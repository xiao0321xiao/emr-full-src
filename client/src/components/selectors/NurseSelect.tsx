import { useState, useMemo, useEffect } from 'react';
import { UserCircle2 } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
import { Skeleton } from '@client/src/components/ui/skeleton';

export interface NurseItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

interface NurseSelectBaseProps {
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

interface NurseSelectSingleProps extends NurseSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (nurse: NurseItem) => void;
}

interface NurseSelectMultiProps extends NurseSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (nurses: NurseItem[]) => void;
}

type NurseSelectProps = NurseSelectSingleProps | NurseSelectMultiProps;

export function NurseSelect(props: NurseSelectProps) {
  const {
    placeholder = '请选择护士',
    width,
    disabled,
    allowCreate = true,
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;
  const { users: serverNurses, loading } = useRoleUsers({ role: 'nurse' });
  const { departments: allDepartments, loading: deptLoading } = useDepartmentSearch();
  const [customNurses, setCustomNurses] = useState<NurseItem[]>([]);
  const [deptFilter, setDeptFilter] = useState<string>('全部科室');
  const [searchKeyword, setSearchKeyword] = useState('');
  const hasSearch = searchKeyword.trim().length > 0;

  // 科室列表
  const departmentList = useMemo(() => {
    return allDepartments
      .map((d) => d.name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'zh-CN'));
  }, [allDepartments]);

  // 搜索词匹配科室名时，自动切回「全部科室」
  useEffect(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return;
    if (deptFilter === '全部科室') return;
    const matched = departmentList.some((d) => d.toLowerCase().includes(kw));
    if (matched) {
      setDeptFilter('全部科室');
    }
  }, [searchKeyword, departmentList, deptFilter]);

  const allNurses = useMemo(
    () => [...serverNurses, ...customNurses].filter((n) => n.name && n.name !== '当班护士'),
    [serverNurses, customNurses]
  );

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  // 按科室筛选 + 确保选中护士在 items 中，避免回显原始 ID
  const displayItems = useMemo(() => {
    let base = allNurses;
    // 搜索状态下科室筛选自动失效，改为全库搜索
    if (!hasSearch && deptFilter && deptFilter !== '全部科室') {
      base = base.filter((n: NurseItem) => n.department === deptFilter);
    }
    if (valueArr.length === 0) return base;
    const existingIds = new Set(base.map((n) => n.id));
    const missing = valueArr.filter((v) => !existingIds.has(v));
    if (missing.length === 0) return base;
    const missingItems = missing.map((v) => {
      if (v.startsWith('name_')) {
        const name = v.slice(5);
        return { id: v, name, department: '自定义', title: '护士' };
      }
      return { id: v, name: v, department: '自定义', title: '护士' };
    });
    return [...missingItems, ...base];
  }, [allNurses, valueArr, deptFilter, hasSearch]);

  // 科室筛选 chips（headerExtra）
  const deptFilterHeader = (
    <div className="px-2 flex items-center gap-2">
      <span className="text-xs text-slate-500 flex-shrink-0">科室：</span>
      <div className="flex-1 flex gap-1 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1 min-h-[24px]">
        {deptLoading ? (
          <>
            <Skeleton className="flex-shrink-0 h-5 w-14 rounded-md" />
            <Skeleton className="flex-shrink-0 h-5 w-16 rounded-md" />
            <Skeleton className="flex-shrink-0 h-5 w-20 rounded-md" />
            <Skeleton className="flex-shrink-0 h-5 w-16 rounded-md" />
            <Skeleton className="flex-shrink-0 h-5 w-20 rounded-md" />
          </>
        ) : (
          ['全部科室', ...departmentList].map((dept) => {
            const active = deptFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={
                  'flex-shrink-0 px-2 py-1 text-xs font-medium rounded-md transition-colors ' +
                  (active
                    ? 'bg-pink-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
                }
              >
                {dept}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  const handleCreate = (keyword: string) => {
    const name = keyword.trim();
    if (!name || name === '当班护士') return;
    const newNurse: NurseItem = {
      id: `nurse_custom_${Date.now()}`,
      name,
      department: '未分配',
      title: '护士',
    };
    setCustomNurses((prev) => [...prev, newNurse]);
    if (multiple) {
      const current = allNurses.filter((n) => valueArr.includes(n.id));
      (props as NurseSelectMultiProps).onChange([...current, newNurse]);
    } else {
      (props as NurseSelectSingleProps).onChange(newNurse);
    }
  };

  const handleChange = (v: NurseItem | NurseItem[]) => {
    if (multiple) {
      (props as NurseSelectMultiProps).onChange(v as NurseItem[]);
    } else {
      (props as NurseSelectSingleProps).onChange(v as NurseItem);
    }
  };

  return (
    <SearchableSelect<NurseItem>
      items={displayItems}
      value={(multiple ? valueArr : valueArr[0] ?? '') as string | string[]}
      onChange={handleChange}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      loading={loading}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      multiple={multiple}
      emptyText={deptFilter && deptFilter !== '全部科室' ? '该科室暂无护士' : '无匹配护士'}
      createText={(kw) => `新建护士：${kw}`}
      headerExtra={deptFilterHeader}
      onSearch={setSearchKeyword}
      disableClientFilter={false}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center flex-shrink-0">
            <UserCircle2 className="w-4 h-4 text-pink-600" />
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

export default NurseSelect;
