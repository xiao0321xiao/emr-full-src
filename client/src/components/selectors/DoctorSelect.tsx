import { useMemo, useState, useEffect } from 'react';
import { Stethoscope } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
import { Skeleton } from '@client/src/components/ui/skeleton';
import type { Doctor } from '@client/src/data/doctors';

interface DoctorSelectProps {
  value: string;
  onChange?: (doctor: Doctor) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  /** 初始选中的科室（用于本科室优先排序），不传则全部科室无偏好 */
  preferredDept?: string;
  /** 多选模式开关 */
  multiple?: boolean;
  /** 多选模式下的选中值（医生姓名数组） */
  multiValue?: string[];
  /** 多选模式下的变更回调 */
  onMultiChange?: (doctors: Doctor[]) => void;
  /** 初始科室过滤值，不传则默认全部科室；与内部科室筛选 tab 联动 */
  deptFilter?: string;
  /** 面板开合回调（外层弹窗需要临时放开 overflow 时用） */
  onPanelOpenChange?: (open: boolean) => void;
}

const TITLE_RANK: Record<string, number> = {
  主任医师: 5,
  副主任医师: 4,
  主治医师: 3,
  住院医师: 2,
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 选择医生时固定置顶的人员及顺序（乐可 → 黄昕柔 → 小乖） */
export const PINNED_DOCTOR_ORDER = ['乐可', '黄昕柔', '小乖'];

export function DoctorSelect({
  value,
  onChange,
  placeholder = '请选择医生',
  width,
  disabled,
  allowCreate = true,
  onCreate,
  preferredDept,
  multiple = false,
  multiValue = [],
  onMultiChange,
  deptFilter: initialDeptFilter = '全部科室',
  onPanelOpenChange,
}: DoctorSelectProps) {
  const { doctors, loading, addDoctor } = useDoctors();
  const { departments: allDepartments, loading: deptLoading } = useDepartmentSearch();
  const [deptFilter, setDeptFilter] = useState<string>(initialDeptFilter);

  // 科室列表（来自科室接口，不再从 doctors 推导）
  const departmentList = useMemo(() => {
    return allDepartments
      .map((d) => d.name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'zh-CN'));
  }, [allDepartments]);

  // 搜索关键词
  const [searchKeyword, setSearchKeyword] = useState('');
  const hasSearch = searchKeyword.trim().length > 0;

  // 搜索词匹配科室名时，自动切回「全部科室」（搜索跨科室，停在某科室会漏结果）
  useEffect(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return;
    if (deptFilter === '全部科室') return;
    const matched = departmentList.some((d) => d.toLowerCase().includes(kw));
    if (matched) {
      setDeptFilter('全部科室');
    }
  }, [searchKeyword, departmentList, deptFilter]);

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
    let baseDoctors = [...doctors];
    // 搜索状态下科室筛选自动失效，改为全库搜索
    // 非搜索状态下，按科室筛选（"全部科室" 不过滤）
    if (!hasSearch && deptFilter && deptFilter !== '全部科室') {
      baseDoctors = baseDoctors.filter((d: Doctor) => {
        // 置顶人员始终保留（不论当前筛选哪个科室）
        if (PINNED_DOCTOR_ORDER.includes(d.name)) return true;
        if (d.isAllDepartments) return true;
        const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
        return depts.includes(deptFilter);
      });
    }

    // 本科室医生优先排序（preferredDept 或当前选中的筛选科室）
    const priorityDept = (deptFilter && deptFilter !== '全部科室')
      ? deptFilter
      : preferredDept;
    /* 排序：置顶名单（乐可 → 黄昕柔 → 小乖）按固定顺序永远在最前 → 科主任/全科室 → 本科室优先 → 职称高到低 → 姓名 */
    const pinnedRank = (name: string, empNo?: string) => {
      let idx = PINNED_DOCTOR_ORDER.indexOf(name);
      if (idx === -1 && String(empNo || '') === 'X0001') idx = 2; // 小乖工号兜底
      return idx === -1 ? PINNED_DOCTOR_ORDER.length : idx;
    };
    baseDoctors.sort((a: Doctor, b: Doctor) => {
      const pa = pinnedRank(a.name, a.empNo);
      const pb = pinnedRank(b.name, b.empNo);
      if (pa !== pb) return pa - pb;
      const aDir = a.isDirector || a.isAllDepartments ? 0 : 1;
      const bDir = b.isDirector || b.isAllDepartments ? 0 : 1;
      if (aDir !== bDir) return aDir - bDir;
      if (priorityDept) {
        const aDepts = a.departments && a.departments.length > 0 ? a.departments : [a.department];
        const bDepts = b.departments && b.departments.length > 0 ? b.departments : [b.department];
        const aInDept = a.isAllDepartments || aDepts.includes(priorityDept) ? 0 : 1;
        const bInDept = b.isAllDepartments || bDepts.includes(priorityDept) ? 0 : 1;
        if (aInDept !== bInDept) return aInDept - bInDept;
      }
      const ra = TITLE_RANK[a.title || ''] ?? 0;
      const rb = TITLE_RANK[b.title || ''] ?? 0;
      if (ra !== rb) return rb - ra;
      return a.name.localeCompare(b.name, 'zh-CN');
    });

    // 确保已选项始终在列表中（避免回显原始 ID）
    const selIds = multiple
      ? multiValue.map((n) => nameToIdMap.get(n) ?? n)
      : value && UUID_REGEX.test(value) ? [value] : [];

    const missing = doctors.filter((d: Doctor) =>
      selIds.includes(d.id) && !baseDoctors.find((f) => f.id === d.id)
    );
    return [...baseDoctors, ...missing];
  }, [doctors, deptFilter, preferredDept, value, multiple, multiValue, nameToIdMap, hasSearch]);

  // 搜索时展开多科室医生：每个科室显示为独立条目（带科室后缀）
  // 无搜索时保持原有单条展示（避免列表过长）
  // 全科室医生不展开（科室太多），直接显示为一条带「全科室」标记
  const expandedItems = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return displayItems;

    const expanded: Doctor[] = [];
    const seen = new Set<string>();
    const MAX_DEPT_EXPAND = 20; // 最多展开的科室数

    for (const doc of displayItems) {
      const depts = doc.departments && doc.departments.length > 0
        ? doc.departments
        : [doc.department];

      const nameMatch = doc.name.toLowerCase().includes(kw);
      const titleMatch = doc.title.toLowerCase().includes(kw);
      const deptMatched = depts.filter((d) => d.toLowerCase().includes(kw));

      // 全科室医生且名字/职称匹配：只显示一条，标记全科室
      if (doc.isAllDepartments && (nameMatch || titleMatch)) {
        const key = doc.id;
        if (!seen.has(key)) {
          seen.add(key);
          expanded.push({
            ...doc,
            department: '全科室',
            departments: depts.slice(0, 5),
          });
        }
        continue;
      }

      // 全科室医生且仅科室匹配：显示匹配的科室（最多 20 个）
      if (doc.isAllDepartments && deptMatched.length > 0) {
        const showDepts = deptMatched.slice(0, MAX_DEPT_EXPAND);
        for (const dept of showDepts) {
          const key = `${doc.id}__${dept}`;
          if (seen.has(key)) continue;
          seen.add(key);
          expanded.push({
            ...doc,
            id: key,
            department: dept,
            departments: [dept],
          });
        }
        continue;
      }

      // 普通多科室医生
      if (nameMatch || titleMatch) {
        // 名字/职称匹配 → 展开所有科室（最多 MAX_DEPT_EXPAND 个）
        const showDepts = depts.slice(0, MAX_DEPT_EXPAND);
        for (const dept of showDepts) {
          const key = `${doc.id}__${dept}`;
          if (seen.has(key)) continue;
          seen.add(key);
          expanded.push({
            ...doc,
            id: key,
            department: dept,
            departments: [dept],
          });
        }
      } else if (deptMatched.length > 0) {
        // 仅科室匹配 → 只展开匹配的科室
        for (const dept of deptMatched) {
          const key = `${doc.id}__${dept}`;
          if (seen.has(key)) continue;
          seen.add(key);
          expanded.push({
            ...doc,
            id: key,
            department: dept,
            departments: [dept],
          });
        }
      }
    }
    return expanded;
  }, [displayItems, searchKeyword]);

  // 科室筛选下拉（headerExtra）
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
                    ? 'bg-blue-600 text-white'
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

  // 展开模式下的 id → 原始 doctor 映射（选择时还原为原始医生）
  const resolveDoctor = (item: Doctor): Doctor => {
    if (!item.id.includes('__')) return item;
    const realId = item.id.split('__')[0];
    const found = doctors.find((d) => d.id === realId);
    return found || item;
  };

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
    } else if (onChange) {
      onChange(newDoc);
    }
  };

  const handleChange = (v: Doctor | Doctor[]) => {
    const resolve = (d: Doctor) => resolveDoctor(d);
    if (multiple && onMultiChange) {
      const arr = Array.isArray(v) ? v : [v];
      // 去重：同一医生（按原始 id）只保留一个
      const seen = new Set<string>();
      const unique: Doctor[] = [];
      for (const d of arr) {
        const real = resolve(d);
        if (seen.has(real.id)) continue;
        seen.add(real.id);
        unique.push(real);
      }
      onMultiChange(unique);
    } else if (onChange) {
      const item = Array.isArray(v) ? v[0] : v;
      onChange(resolve(item));
    }
  };

  return (
    <SearchableSelect<Doctor>
      items={expandedItems}
      value={selectValue}
      onChange={handleChange}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      renderSelectedLabel={(item) => (
        <span className="text-sm truncate">
          {item.name}
          {item.department && item.department !== '全科室' && (
            <span className="text-slate-400 ml-1">/ {item.department}</span>
          )}
        </span>
      )}
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      multiple={multiple}
      emptyText={deptFilter && deptFilter !== '全部科室' ? '该科室暂无医生' : '无匹配医生'}
      loading={loading}
      createText={(kw) => `新建医生：${kw}`}
      showChips={multiple}
      maxVisible={500}
      onSearch={setSearchKeyword}
      disableClientFilter
      panelMinWidth={520}
      onOpenChange={onPanelOpenChange}
      headerExtra={deptFilterHeader}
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
              {item.department && (
                <span className="text-slate-500 font-normal ml-1">/ {item.department}</span>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
}

export default DoctorSelect;
