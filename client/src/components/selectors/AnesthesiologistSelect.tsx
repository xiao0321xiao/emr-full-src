import { useState, useEffect, useMemo } from 'react';
import { Syringe } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listUsers } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisUser } from '@shared/api.interface';

export interface AnesthesiologistItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function hisUserToAnesthesiologist(user: HisUser): AnesthesiologistItem {
  return {
    id: user.id,
    name: user.realName,
    department: user.department || '麻醉科',
    title: user.title || '麻醉医师',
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
  const [serverAnes, setServerAnes] = useState<AnesthesiologistItem[]>([]);
  const [customAnes, setCustomAnes] = useState<AnesthesiologistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listUsers({ role: 'doctor' });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        // 过滤：科室含"麻醉"的医生
        const anes = active.filter((u: HisUser) =>
          (u.department || '').includes('麻醉')
        );
        if (mounted) {
          setServerAnes(anes.map(hisUserToAnesthesiologist));
        }
      } catch (err) {
        logger.error('加载麻醉医师列表失败', err);
        if (mounted) setServerAnes([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const allAnes = useMemo(
    () => [...serverAnes, ...customAnes],
    [serverAnes, customAnes]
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
      items={allAnes}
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
      emptyText="无匹配麻醉医师"
      createText={(kw) => `新建麻醉医师：${kw}`}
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
