import { useState, useEffect, useMemo } from 'react';
import { Syringe } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import type { Doctor } from '@client/src/data/doctors';

export interface AnesthesiologistItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function doctorToAnesthesiologist(doc: Doctor): AnesthesiologistItem {
  const depts = doc.departments && doc.departments.length > 0 ? doc.departments : [doc.department];
  const anesthesiaDept = depts.find((d) => d.includes('麻醉')) || depts[0];
  return {
    id: doc.id,
    name: doc.name,
    department: doc.isAllDepartments ? '全科室' : anesthesiaDept,
    title: doc.title,
  };
}

interface AnesthesiologistSelectBaseProps {
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

interface AnesthesiologistSelectSingleProps extends AnesthesiologistSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (anesthesiologist: AnesthesiologistItem) => void;
}

interface AnesthesiologistSelectMultiProps extends AnesthesiologistSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (anesthesiologists: AnesthesiologistItem[]) => void;
}

type AnesthesiologistSelectProps = AnesthesiologistSelectSingleProps | AnesthesiologistSelectMultiProps;

export function AnesthesiologistSelect(props: AnesthesiologistSelectProps) {
  const {
    placeholder = '请选择麻醉医师',
    width,
    disabled,
    allowCreate = true,
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;
  const { doctors, loading } = useDoctors();
  const { departments: allDepartments, loading: deptLoading } = useDepartmentSearch();
  const [customAnes, setCustomAnes] = useState<AnesthesiologistItem[]>([]);
  const [deptFilter, setDeptFilter] = useState<string>('全部科室');
  const [searchKeyword, setSearchKeyword] = useState('');
  const hasSearch = searchKeyword.trim().length > 0;

  // 麻醉相关科室列表
  const departmentList = useMemo(() => {
    return allDepartments
      .map((d) => d.name)
      .filter((name) => name.includes('麻醉'))
      .sort((a, b) => a.localeCompare(b, 'zh-CN'));
  }, [allDepartments]);

  // 搜索词匹配麻醉科室名时，自动切回「全部科室」
  useEffect(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return;
    if (deptFilter === '全部科室') return;
    const matched = departmentList.some((d) => d.toLowerCase().includes(kw));
    if (matched) {
      setDeptFilter('全部科室');
    }
  }, [searchKeyword, departmentList, deptFilter]);

  const allAnes = useMemo(() => {
    // 过滤：科室含"麻醉"或全科室医生
    const filtered = doctors.filter((d: Doctor) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.some((dept) => dept.includes('麻醉'));
    });
    return [...filtered.map(doctorToAnesthesiologist), ...customAnes];
  }, [doctors, customAnes]);

  // 兜底：如果医生列表为空（API 失败/无权限），使用 DEFAULT_DOCTORS 中的麻醉科医生
  const baseItems = useMemo(() => {
    if (allAnes.length > 0) return allAnes;
    const fallback = DEFAULT_DOCTORS.filter((d) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments || [d.department];
      return depts.some((dept) => dept.includes('麻醉'));
    });
    return fallback.map(doctorToAnesthesiologist);
  }, [allAnes]);

  // 按科室筛选（搜索状态下跨科室）
  const displayItems = useMemo(() => {
    if (hasSearch || !deptFilter || deptFilter === '全部科室') return baseItems;
    return baseItems.filter((a) => a.department === deptFilter || a.department === '全科室');
  }, [baseItems, deptFilter, hasSearch]);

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
                    ? 'bg-orange-600 text-white'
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

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const handleCreate = (keyword: string) => {
    const newItem: AnesthesiologistItem = {
      id: `anes_custom_${Date.now()}`,
      name: keyword,
      department: '麻醉科',
      title: '麻醉医师',
    };
    setCustomAnes((prev) => [...prev, newItem]);
    if (multiple) {
      const current = allAnes.filter((a) => valueArr.includes(a.id));
      (props as AnesthesiologistSelectMultiProps).onChange([...current, newItem]);
    } else {
      (props as AnesthesiologistSelectSingleProps).onChange(newItem);
    }
  };

  const handleChange = (v: AnesthesiologistItem | AnesthesiologistItem[]) => {
    if (multiple) {
      (props as AnesthesiologistSelectMultiProps).onChange(v as AnesthesiologistItem[]);
    } else {
      (props as AnesthesiologistSelectSingleProps).onChange(v as AnesthesiologistItem);
    }
  };

  return (
    <SearchableSelect<AnesthesiologistItem>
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
      emptyText={deptFilter && deptFilter !== '全部科室' ? '该科室暂无麻醉医师' : '无匹配麻醉医师'}
      createText={(kw) => `新建麻醉医师：${kw}`}
      headerExtra={deptFilterHeader}
      onSearch={setSearchKeyword}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
            <Syringe className="w-4 h-4 text-orange-600" />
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

export default AnesthesiologistSelect;
