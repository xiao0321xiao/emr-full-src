import { useState, useEffect, useMemo } from 'react';
import { UserCircle2 } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';

export interface NurseItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function hisUserToNurse(user: HisUser): NurseItem {
  return {
    id: user.id,
    name: user.realName,
    department: user.department || '未分配',
    title: user.title || '护士',
  };
}

interface NurseSelectProps {
  value: string;
  onChange: (nurse: NurseItem) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

export function NurseSelect({
  value,
  onChange,
  placeholder = '请选择护士',
  width,
  disabled,
  allowCreate = true,
}: NurseSelectProps) {
  const [serverNurses, setServerNurses] = useState<NurseItem[]>([]);
  const [customNurses, setCustomNurses] = useState<NurseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listUsers({ role: 'nurse' });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        if (mounted) {
          setServerNurses(active.map(hisUserToNurse));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const allNurses = useMemo(
    () => [...serverNurses, ...customNurses],
    [serverNurses, customNurses]
  );

  const handleCreate = (keyword: string) => {
    const newNurse: NurseItem = {
      id: `nurse_custom_${Date.now()}`,
      name: keyword,
      department: '未分配',
      title: '护士',
    };
    setCustomNurses((prev) => [...prev, newNurse]);
    onChange(newNurse);
  };

  return (
    <SearchableSelect<NurseItem>
      items={allNurses}
      value={value}
      onChange={(v) => onChange(v as NurseItem)}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      emptyText="无匹配护士"
      createText={(kw) => `新建护士：${kw}`}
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
