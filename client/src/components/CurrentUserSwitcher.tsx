import { useState, useEffect, useRef } from 'react';
import { Search, X, Plus, UserCircle2, ChevronDown } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { toast } from 'sonner';
import { listUsers } from '@client/src/api/his';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { DEFAULT_NURSES } from '@client/src/data/nurses';
import type { HisUser } from '@shared/api.interface';
import { cn } from '@/lib/utils';

interface CurrentStaff {
  id: string;
  name: string;
  department: string;
  title: string;
}

interface CurrentUserSwitcherProps {
  roleLabel: string;
  storageKey: string;
  defaultName?: string;
  extraInfo?: string;
  source?: 'doctor' | 'nurse';
  className?: string;
}

function hisUserToStaff(user: HisUser): CurrentStaff {
  return {
    id: user.id,
    name: user.realName,
    department: user.department || '未分配',
    title: user.title || '医师',
  };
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
  const [serverStaff, setServerStaff] = useState<CurrentStaff[]>([]);
  const [customStaff, setCustomStaff] = useState<CurrentStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await listUsers({ role: source });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        const mapped = active.map(hisUserToStaff);
        const builtin = source === 'doctor'
          ? DEFAULT_DOCTORS
              .filter((d) => d.name === '奶蛙' && !mapped.some((s) => s.name === d.name))
              .map((d) => ({ id: `default_${d.id}`, name: d.name, department: d.department, title: d.title }))
          : DEFAULT_NURSES
              .filter((n) => !mapped.some((s) => s.name === n.name))
              .map((n) => ({ id: `default_${n.id}`, name: n.name, department: n.department, title: n.title }));
        const staffList = [...mapped, ...builtin];
        if (mounted) {
          setServerStaff(staffList);
          const saved = loadFromStorage(storageKey);
          if (saved) {
            setCurrentStaff(saved);
          } else if (defaultName) {
            const matched = staffList.find((s) => s.name === defaultName);
            if (matched) setCurrentStaff(matched);
          }
        }
      } catch {
        setServerStaff([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [storageKey, defaultName, source]);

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

  const allStaff: CurrentStaff[] = [...serverStaff, ...customStaff];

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
  const visibleStaff = filtered.slice(0, 80);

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

  const displayName = loading ? '加载中...' : currentStaff?.name || '未选择';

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
          {roleLabel}：{displayName}
        </span>
        <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-72 bg-white rounded-md shadow-lg border border-slate-200 z-[2000] overflow-hidden"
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
            {loading ? (
              <div className="py-6 text-center text-sm text-slate-400">加载中...</div>
            ) : filtered.length === 0 && !showCreate ? (
              <div className="py-6 text-center text-sm text-slate-400">无匹配人员</div>
            ) : (
              <>
                {visibleStaff.map((item) => {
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
