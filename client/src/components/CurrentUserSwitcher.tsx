import { useState, useEffect, useRef } from 'react';
import { Search, X, Plus, UserCircle2, ChevronDown } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { toast } from 'sonner';
import { DEFAULT_DOCTORS, type Doctor } from '@client/src/data/doctors';
import { cn } from '@/lib/utils';

interface CurrentStaff {
  id: string;
  name: string;
  department: string;
  title: string;
}

interface CurrentUserSwitcherProps {
  /** 角色标签，如 "主治医师"、"责任护士"、"影像医师" 等 */
  roleLabel: string;
  /** localStorage 存储的 key，不同子系统独立 */
  storageKey: string;
  /** 默认人员姓名（用于找不到 localStorage 或匹配失败时的初始回退） */
  defaultName?: string;
  /** 额外显示在右侧的科室/病区信息，不参与切换 */
  extraInfo?: string;
  /** 人员列表来源：doctor 或 nurse，默认 doctor */
  source?: 'doctor' | 'nurse';
  className?: string;
}

// 静态护士数据（与 NurseSelect 保持一致的子集）
const DEFAULT_NURSES: CurrentStaff[] = [
  { id: 'nurse_001', name: '张护士', department: '内科', title: '主管护师' },
  { id: 'nurse_002', name: '李护士', department: '内科', title: '护师' },
  { id: 'nurse_003', name: '王护士', department: '外科', title: '主管护师' },
  { id: 'nurse_004', name: '赵护士', department: '外科', title: '护士' },
  { id: 'nurse_005', name: '刘护士', department: '儿科', title: '护师' },
  { id: 'nurse_006', name: '陈护士', department: '妇产科', title: '主管护师' },
  { id: 'nurse_007', name: '杨护士', department: '急诊科', title: '护师' },
  { id: 'nurse_008', name: '黄护士', department: '内科', title: '护士' },
  { id: 'nurse_009', name: '周护士', department: '手术室', title: '主管护师' },
  { id: 'nurse_010', name: '吴护士', department: 'ICU', title: '护师' },
  { id: 'nurse_012', name: '孙护士', department: '心内科', title: '主管护师' },
];

function getStaffList(source: 'doctor' | 'nurse'): CurrentStaff[] {
  if (source === 'nurse') return DEFAULT_NURSES;
  return DEFAULT_DOCTORS.map((d: Doctor) => ({
    id: d.id,
    name: d.name,
    department: d.department,
    title: d.title,
  }));
}

function loadFromStorage(key: string): CurrentStaff | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as CurrentStaff;
  } catch {
    // ignore
  }
  return null;
}

function saveToStorage(key: string, staff: CurrentStaff): void {
  try {
    localStorage.setItem(key, JSON.stringify(staff));
  } catch {
    // ignore
  }
}

export function CurrentUserSwitcher({
  roleLabel,
  storageKey,
  defaultName,
  extraInfo,
  source = 'doctor',
  className,
}: CurrentUserSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [currentStaff, setCurrentStaff] = useState<CurrentStaff | null>(null);
  const [customStaff, setCustomStaff] = useState<CurrentStaff[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 初始化：从 localStorage 读取，没有则用默认姓名匹配，再没有用列表第一个
  useEffect(() => {
    const list = getStaffList(source);
    const saved = loadFromStorage(storageKey);
    if (saved) {
      // 校验 saved 是否仍在列表或自定义列表中（不在则视为有效自定义人员）
      setCurrentStaff(saved);
    } else if (defaultName) {
      const matched =
        list.find((s) => s.name === defaultName) ||
        list.find((s) => s.name.includes(defaultName.replace(/[医师护士主管]/g, '')));
      if (matched) {
        setCurrentStaff(matched);
      } else {
        setCurrentStaff(list[0] ?? null);
      }
    } else {
      setCurrentStaff(list[0] ?? null);
    }
  }, [storageKey, defaultName, source]);

  // 点击外部关闭
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  useEffect(() => {
    if (open && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [open]);

  const allStaff: CurrentStaff[] = [...getStaffList(source), ...customStaff];

  const filtered = allStaff.filter((item) => {
    const kw = search.trim().toLowerCase();
    if (!kw) return true;
    return (
      item.name.toLowerCase().includes(kw) ||
      item.department.toLowerCase().includes(kw) ||
      item.title.toLowerCase().includes(kw)
    );
  });

  const showCreate = search.trim().length > 0;

  const handleSelect = (staff: CurrentStaff) => {
    setCurrentStaff(staff);
    saveToStorage(storageKey, staff);
    setOpen(false);
    setSearch('');
    toast.success(`已切换为 ${roleLabel}：${staff.name}`);
  };

  const handleCreate = () => {
    const kw = search.trim();
    if (!kw) return;
    const newStaff: CurrentStaff = {
      id: `custom_${Date.now()}`,
      name: kw,
      department: '未分配',
      title: roleLabel,
    };
    setCustomStaff((prev) => [...prev, newStaff]);
    setCurrentStaff(newStaff);
    saveToStorage(storageKey, newStaff);
    setOpen(false);
    setSearch('');
    toast.success(`已切换为 ${roleLabel}：${kw}`);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors',
          'px-2 py-1 rounded-md hover:bg-slate-100',
          className
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <UserCircle2 size={16} className="text-slate-400" />
        <span>
          {roleLabel}：{currentStaff?.name || '未选择'}
        </span>
        <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-72 bg-white rounded-md shadow-lg border border-slate-200 z-50 overflow-hidden"
          role="listbox"
        >
          <div className="flex items-center border-b border-slate-200 px-3 py-2">
            <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <Input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索姓名/科室..."
              className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="ml-1 p-1 text-slate-400 hover:text-slate-600"
                aria-label="清空搜索"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {filtered.length === 0 && !showCreate ? (
              <div className="py-6 text-center text-sm text-slate-400">无匹配人员</div>
            ) : (
              <>
                {filtered.map((item) => {
                  const selected = currentStaff?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        'px-3 py-2 cursor-pointer transition-colors flex items-center gap-2',
                        selected ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-700'
                      )}
                    >
                      <div
                        className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0',
                          source === 'nurse' ? 'bg-pink-100' : 'bg-emerald-100'
                        )}
                      >
                        <UserCircle2
                          className={cn(
                            'w-4 h-4',
                            source === 'nurse' ? 'text-pink-600' : 'text-emerald-600'
                          )}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className="text-xs text-slate-500 truncate">
                          {item.department} · {item.title}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {showCreate && (
                  <div
                    role="option"
                    onClick={handleCreate}
                    className="px-3 py-2 cursor-pointer transition-colors hover:bg-blue-50 text-blue-600 flex items-center gap-2 text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    新建人员：{search.trim()}
                  </div>
                )}
              </>
            )}
          </div>
          {extraInfo && (
            <div className="border-t border-slate-100 px-3 py-2 text-xs text-slate-400 bg-slate-50">
              {extraInfo}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CurrentUserSwitcher;
