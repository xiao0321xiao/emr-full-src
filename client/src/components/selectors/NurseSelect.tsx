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

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  // 确保选中护士在 items 中，避免回显原始 ID
  const displayItems = useMemo(() => {
    if (valueArr.length === 0) return allNurses;
    const existingIds = new Set(allNurses.map((n) => n.id));
    const missing = valueArr.filter((v) => !existingIds.has(v));
    if (missing.length === 0) return allNurses;
    const missingItems = missing.map((v) => {
      if (v.startsWith('name_')) {
        const name = v.slice(5);
        return { id: v, name, department: '自定义', title: '护士' };
      }
      return { id: v, name: v, department: '自定义', title: '护士' };
    });
    return [...missingItems, ...allNurses];
  }, [allNurses, valueArr, multiple]);

  const handleCreate = (keyword: string) => {
    const newNurse: NurseItem = {
      id: `nurse_custom_${Date.now()}`,
      name: keyword,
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
