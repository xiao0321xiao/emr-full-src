import { useState, useEffect, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { Search, X, Plus, UserCircle2, ChevronDown } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { toast } from 'sonner';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import { cn } from '@/lib/utils';

interface OaUserSwitcherProps {
  /** 角色标签，如 "行政人员" */
  roleLabel: string;
  /** localStorage 存储的 key */
  storageKey: string;
  className?: string;
}

function loadFromStorage(key: string): HisUser | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as HisUser;
  } catch {
    // ignore
  }
  return null;
}

function saveToStorage(key: string, user: HisUser): void {
  try {
    localStorage.setItem(key, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export function OaUserSwitcher({
  roleLabel,
  storageKey,
  className,
}: OaUserSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [currentUser, setCurrentUser] = useState<HisUser | null>(null);
  const [users, setUsers] = useState<HisUser[]>([]);
  const [loading, setLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 初始化：从 localStorage 读取，初始为空（不自动选）
  useEffect(() => {
    const saved = loadFromStorage(storageKey);
    if (saved) {
      setCurrentUser(saved);
    }
    // 加载用户列表
    const fetchUsers = async () => {
      try {
        const res = await listUsers();
        setUsers(res.items);
      } catch {
        // 失败保持空
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [storageKey]);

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

  const filtered = users.filter((item) => {
    const kw = search.trim().toLowerCase();
    if (!kw) return true;
    return (
      item.realName.toLowerCase().includes(kw) ||
      (item.department && item.department.toLowerCase().includes(kw)) ||
      (item.title && item.title.toLowerCase().includes(kw))
    );
  });

  const handleSelect = (user: HisUser) => {
    setCurrentUser(user);
    saveToStorage(storageKey, user);
    setOpen(false);
    setSearch('');
    toast.success(`已切换为 ${roleLabel}：${user.realName}`);
  };

  const handleClear = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setOpen(false);
    toast.info(`已清除当前${roleLabel}选择`);
  };

  const showCreate = search.trim().length > 0;

  const handleCreateCustom = () => {
    const kw = search.trim();
    if (!kw) return;
    // 创建一个自定义用户（仅 localStorage，不写入后端）
    const customUser: HisUser = {
      id: `custom_${Date.now()}`,
      username: kw,
      employeeNo: '',
      realName: kw,
      roles: [],
      isActive: true,
      department: '未分配',
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [customUser, ...prev]);
    setCurrentUser(customUser);
    saveToStorage(storageKey, customUser);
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
          {roleLabel}：{currentUser?.realName || '未选择'}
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

          {currentUser && (
            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-slate-500 hover:text-red-600"
              >
                清除当前选择
              </button>
            </div>
          )}

          <div className="max-h-72 overflow-y-auto py-1">
            {loading ? (
              <ListLoader />
            ) : filtered.length === 0 && !showCreate ? (
              <div className="py-6 text-center text-sm text-slate-400">无匹配人员</div>
            ) : (
              <>
                {filtered.map((item) => {
                  const selected = currentUser?.id === item.id;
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
                      <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                        <UserCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.realName}</div>
                        <div className="text-xs text-slate-500 truncate">
                          {item.department || '未分配'} · {item.title || '员工'}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {showCreate && (
                  <div
                    role="option"
                    onClick={handleCreateCustom}
                    className="px-3 py-2 cursor-pointer transition-colors hover:bg-blue-50 text-blue-600 flex items-center gap-2 text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    新建人员：{search.trim()}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OaUserSwitcher;
