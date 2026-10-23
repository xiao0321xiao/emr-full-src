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

interface AnesthesiologistSelectProps {
  value: string;
  onChange: (anesthesiologist: AnesthesiologistItem) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

export function AnesthesiologistSelect({
  value,
  onChange,
  placeholder = '请选择麻醉医师',
  width,
  disabled,
  allowCreate = true,
}: AnesthesiologistSelectProps) {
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

  const handleCreate = (keyword: string) => {
    const newItem: AnesthesiologistItem = {
      id: `anes_custom_${Date.now()}`,
      name: keyword,
      department: '麻醉科',
      title: '麻醉医师',
    };
    setCustomAnes((prev) => [...prev, newItem]);
    onChange(newItem);
  };

  return (
    <SearchableSelect<AnesthesiologistItem>
      items={allAnes}
      value={value}
      onChange={(v) => onChange(v as AnesthesiologistItem)}
      searchKeys={['name', 'department', 'title']}
      labelKey="name"
      valueKey="id"
      placeholder={loading ? '加载中...' : placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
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
