import { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronDown, Check, Building2, Plus } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@client/src/components/ui/command';
import { cn } from '@/lib/utils';
import * as api from '@client/src/api';
import type { HisDepartment } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { EXTRA_DEPARTMENTS, mergeWithExtraDepts } from '@client/src/data/departments-extra';

/**
 * 科室类型分组映射
 * 将后端返回的 deptType 映射为中文分组名称
 */
const DEPT_TYPE_LABELS: Record<string, string> = {
  clinical: '临床科室',
  medical_tech: '医技科室',
  functional: '功能科室',
};

export interface SearchableDeptSelectProps {
  /** 当前选中的科室ID */
  value: string;
  /** 选中回调，参数为 (科室ID, 科室名称) */
  onChange: (deptId: string, deptName: string) => void;
  /** 占位文字 */
  placeholder?: string;
  /** 自定义类名 */
  className?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /**
   * 科室数据来源：
   * - 'all': 全部科室（默认，51个）
   * - 'clinical': 仅临床科室
   * - 传入 HisDepartment[] 数组则直接使用
   */
  source?: 'clinical' | 'all' | HisDepartment[];
  /** 是否显示"全部科室"选项（用于筛选场景） */
  showAllOption?: boolean;
  /** "全部科室"选项的显示文字 */
  allOptionLabel?: string;
  /** 允许自定义新建科室 */
  allowCreate?: boolean;
  /** 新建科室回调，不传则内部创建并调用 onChange */
  onCreate?: (keyword: string) => void;
}

/**
 * 可搜索科室下拉组件
 *
 * 功能特点：
 * 1. 基于 Command + Popover 实现，支持输入关键词实时模糊搜索
 * 2. 科室按类型分组显示（临床/医技/功能）
 * 3. 支持键盘上下选择、回车确认
 * 4. 内部自动加载科室列表，也支持外部传入数据
 * 5. 选中后通过 onChange 回调返回科室 ID 和名称
 */
export function SearchableDeptSelect({
  value,
  onChange,
  placeholder = '请选择科室',
  className,
  disabled = false,
  source = 'all',
  showAllOption = false,
  allOptionLabel = '全部科室',
  allowCreate = false,
  onCreate,
}: SearchableDeptSelectProps) {
  // 科室列表数据
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [customDepts, setCustomDepts] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  /**
   * 加载科室列表
   * - 若 source 为数组则直接使用
   * - 若 source 为字符串则调用 API 加载
   */
  useEffect(() => {
    if (Array.isArray(source)) {
      setDepartments(mergeWithExtraDepts(source));
      return;
    }
    const load = async () => {
      try {
        setLoading(true);
        const deptType = source === 'clinical' ? 'clinical' : undefined;
        const list = await api.his.listDepartments(deptType);
        // 以 EXTRA_DEPARTMENTS 51 个为基准，merge 后端数据
        const merged = mergeWithExtraDepts(list);
        // 临床模式时仅保留临床科室
        if (deptType === 'clinical') {
          setDepartments(merged.filter((d) => d.deptType === 'clinical'));
        } else {
          setDepartments(merged);
        }
        } catch (e: unknown) {
          logger.error('加载科室列表失败', e);
        } finally {
          setLoading(false);
        }
      };
    void load();
  }, [source]);

  const allDepartments = useMemo(
    () => [...departments, ...customDepts],
    [departments, customDepts]
  );

  /**
   * 按科室类型分组
   * 将扁平的科室数组按 deptType 分组，便于在下拉中分组展示
   */
  const groupedDepts = useMemo(() => {
    const groups: Record<string, HisDepartment[]> = {};
    for (const dept of allDepartments) {
      const key = dept.deptType || 'other';
      if (!groups[key]) groups[key] = [];
      groups[key].push(dept);
    }
    return groups;
  }, [allDepartments]);

  /** 当前选中的科室名称 */
  const selectedName = useMemo(() => {
    if (!value) return '';
    const found = allDepartments.find((d) => d.id === value);
    return found?.name || '';
  }, [value, allDepartments]);

  /**
   * 处理科室选择
   * 选中后关闭弹窗并触发 onChange 回调
   */
  const handleSelect = (deptId: string) => {
    const dept = allDepartments.find((d) => d.id === deptId);
    onChange(deptId, dept?.name || '');
    setOpen(false);
  };

  /**
   * 滚轮事件处理：打开下拉时监听 document wheel 事件（capture + passive:false）
   * 确保滚轮在列表区域内时只滚动列表内容、不滚动页面
   */
  useEffect(() => {
    if (!open) return;
    const handleWheel = (e: WheelEvent) => {
      const el = listRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) return;
      e.stopPropagation();
      e.preventDefault();
      el.scrollTop += e.deltaY;
    };
    document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => {
      document.removeEventListener('wheel', handleWheel, { capture: true });
    };
  }, [open]);

  /**
   * 模糊搜索过滤
   * Command 组件内置了搜索能力，这里通过 filter 回调实现：
   * 匹配科室名称、科室编码、拼音首字母（简单匹配）
   */
  const searchFilter = (value: string, search: string): number => {
    if (value.startsWith('create:')) return 1;
    if (!search) return 1;
    const dept = allDepartments.find((d) => d.id === value);
    if (!dept) return 0;
    const keyword = search.toLowerCase();
    if (dept.name.toLowerCase().includes(keyword)) return 1;
    if (dept.code?.toLowerCase().includes(keyword)) return 1;
    return 0;
  };

  const handleCreateDept = () => {
    const kw = searchValue.trim();
    if (!kw) return;
    if (onCreate) {
      onCreate(kw);
      setOpen(false);
    } else {
      const newDept: HisDepartment = {
        id: `custom_dept_${Date.now()}`,
        name: kw,
        code: 'CUSTOM',
        deptType: 'clinical',
        description: kw,
      };
      setCustomDepts((prev) => [...prev, newDept]);
      onChange(newDept.id, newDept.name);
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(
            'flex w-full items-center justify-between rounded-md border border-slate-300 px-3 py-2 text-sm text-left transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
            'hover:border-slate-400',
            disabled && 'opacity-50 cursor-not-allowed bg-slate-50',
            className
          )}
        >
          <span className={cn('truncate', !selectedName && 'text-slate-400')}>
            {value === '' && showAllOption
              ? allOptionLabel
              : selectedName || placeholder}
          </span>
          <ChevronDown
            size={16}
            className={cn(
              'text-slate-400 shrink-0 transition-transform',
              open && 'rotate-180'
            )}
          />
        </button>
      </PopoverTrigger>
       <PopoverContent
         className="w-[--radix-popover-trigger-width] p-0"
         align="start"
         side="bottom"
         sideOffset={4}
         avoidCollisions
         collisionPadding={8}
         style={{
           maxHeight: 'min(var(--radix-popover-content-available-height, 320px), 320px)',
         }}
         onWheel={(e) => {
           const el = listRef.current;
           if (!el) return;
           e.stopPropagation();
           e.preventDefault();
           el.scrollTop += e.deltaY;
         }}
       >
        <Command filter={searchFilter} className="h-auto">
          {/* 搜索输入框：输入关键词实时过滤科室列表 */}
           <CommandInput
             placeholder="搜索科室名称..."
             className="h-9 flex-shrink-0"
             value={searchValue}
             onValueChange={setSearchValue}
           />
          <CommandList ref={listRef} className="max-h-[280px] overflow-y-auto">
            {loading ? (
              <div className="py-6 text-center text-sm text-slate-400">
                加载中...
              </div>
            ) : (
              <>
                {allowCreate && searchValue.trim() && (
                  <CommandItem
                    value={`create:${searchValue}`}
                    onSelect={handleCreateDept}
                    className="text-blue-600"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    新建科室：{searchValue.trim()}
                  </CommandItem>
                )}
                {!allowCreate && <CommandEmpty>未找到匹配的科室</CommandEmpty>}
                {allowCreate && !searchValue.trim() && departments.length === 0 && customDepts.length === 0 && (
                  <div className="py-6 text-center text-sm text-slate-400">
                    未找到匹配的科室
                  </div>
                )}

                {/* "全部科室"选项，用于筛选场景 */}
                {showAllOption && (
                  <CommandGroup heading="快捷选项">
                    <CommandItem value="" onSelect={() => handleSelect('')}>
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === '' ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      {allOptionLabel}
                    </CommandItem>
                  </CommandGroup>
                )}

                {/* 按类型分组展示科室列表 */}
                {Object.entries(groupedDepts).map(([deptType, deptList]) => (
                  <CommandGroup
                    key={deptType}
                    heading={DEPT_TYPE_LABELS[deptType] || deptType}
                  >
                    {deptList.map((dept) => (
                      <CommandItem
                        key={dept.id}
                        value={dept.id}
                        onSelect={() => handleSelect(dept.id)}
                      >
                         <Building2 className="mr-2 h-4 w-4 text-slate-400" />
                         <span className="flex-1">{dept.name}</span>
                         <Check
                          className={cn(
                            'ml-2 h-4 w-4',
                            value === dept.id ? 'opacity-100 text-blue-600' : 'opacity-0'
                          )}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default SearchableDeptSelect;
