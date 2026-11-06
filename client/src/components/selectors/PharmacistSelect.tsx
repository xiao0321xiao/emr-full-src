import { useState, useEffect, useMemo } from 'react';
import { Pill } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listUsers } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisUser } from '@shared/api.interface';

export interface PharmacistItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function hisUserToPharmacist(user: HisUser): PharmacistItem {
  return {
    id: user.id,
    name: user.realName,
    department: user.department || '药剂科',
    title: user.title || '药师',
  };
}

interface PharmacistSelectBaseProps {
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

interface PharmacistSelectSingleProps extends PharmacistSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (pharmacist: PharmacistItem) => void;
}

interface PharmacistSelectMultiProps extends PharmacistSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (pharmacists: PharmacistItem[]) => void;
}

type PharmacistSelectProps = PharmacistSelectSingleProps | PharmacistSelectMultiProps;

export function PharmacistSelect(props: PharmacistSelectProps) {
  const {
    placeholder = '请选择药师',
    width,
    disabled,
    allowCreate = true,
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;
  const [serverPharmacists, setServerPharmacists] = useState<PharmacistItem[]>([]);
  const [customPharmacists, setCustomPharmacists] = useState<PharmacistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listUsers({ role: 'pharmacist' });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        if (mounted) {
          setServerPharmacists(active.map(hisUserToPharmacist));
        }
      } catch (err) {
        logger.error('加载药师列表失败', err);
        if (mounted) setServerPharmacists([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const allPharmacists = useMemo(
    () => [...serverPharmacists, ...customPharmacists],
    [serverPharmacists, customPharmacists]
  );

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const handleCreate = (keyword: string) => {
    const newPharmacist: PharmacistItem = {
      id: `pharmacist_custom_${Date.now()}`,
      name: keyword,
      department: '药剂科',
      title: '药师',
    };
    setCustomPharmacists((prev) => [...prev, newPharmacist]);
    if (multiple) {
      const current = allPharmacists.filter((p) => valueArr.includes(p.id));
      (props as PharmacistSelectMultiProps).onChange([...current, newPharmacist]);
    } else {
      (props as PharmacistSelectSingleProps).onChange(newPharmacist);
    }
  };

  const handleChange = (v: PharmacistItem | PharmacistItem[]) => {
    if (multiple) {
      (props as PharmacistSelectMultiProps).onChange(v as PharmacistItem[]);
    } else {
      (props as PharmacistSelectSingleProps).onChange(v as PharmacistItem);
    }
  };

  return (
    <SearchableSelect<PharmacistItem>
      items={allPharmacists}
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
      emptyText="无匹配药师"
      createText={(kw) => `新建药师：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <Pill className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{item.name}</div>
            <div className="text-xs text-slate-500 line-clamp-2 leading-snug">
              {item.department} · {item.title}
            </div>
          </div>
        </div>
      )}
    />
  );
}

export default PharmacistSelect;
