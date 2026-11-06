import { useState, useEffect, useMemo } from 'react';
import { Activity } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listUsers } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisUser } from '@shared/api.interface';

export interface TherapistItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function hisUserToTherapist(user: HisUser): TherapistItem {
  return {
    id: user.id,
    name: user.realName,
    department: user.department || '康复医学科',
    title: user.title || '康复治疗师',
  };
}

const FALLBACK_THERAPISTS: TherapistItem[] = [
  { id: 'therapist_fallback_1', name: '乐康', department: '康复医学科', title: '主任治疗师' },
  { id: 'therapist_fallback_2', name: '乐意', department: '康复医学科', title: '主管治疗师' },
  { id: 'therapist_fallback_3', name: '乐山', department: '康复医学科', title: '治疗师' },
  { id: 'therapist_fallback_4', name: '乐天', department: '康复医学科', title: '物理治疗师' },
  { id: 'therapist_fallback_5', name: '乐清', department: '康复医学科', title: '作业治疗师' },
];

interface TherapistSelectBaseProps {
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
}

interface TherapistSelectSingleProps extends TherapistSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (therapist: TherapistItem) => void;
}

interface TherapistSelectMultiProps extends TherapistSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (therapists: TherapistItem[]) => void;
}

type TherapistSelectProps = TherapistSelectSingleProps | TherapistSelectMultiProps;

export function TherapistSelect(props: TherapistSelectProps) {
  const {
    placeholder = '请选择治疗师',
    width,
    disabled,
    allowCreate = true,
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;
  const [serverTherapists, setServerTherapists] = useState<TherapistItem[]>([]);
  const [customTherapists, setCustomTherapists] = useState<TherapistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listUsers({ role: 'therapist' });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        if (mounted) {
          if (active.length > 0) {
            setServerTherapists(active.map(hisUserToTherapist));
          } else {
            // 无 therapist 角色时尝试 nurse 角色作为补充
            const nurseRes = await listUsers({ role: 'nurse' });
            const nurses: HisUser[] = nurseRes.items || [];
            const activeNurses = nurses.filter((u: HisUser) => u.isActive);
            const fromNurses = activeNurses
              .filter((u: HisUser) =>
                (u.title || '').includes('治疗') ||
                (u.department || '').includes('康复')
              )
              .map(hisUserToTherapist);
            setServerTherapists(fromNurses.length > 0 ? fromNurses : FALLBACK_THERAPISTS);
          }
        }
      } catch (err) {
        logger.error('加载治疗师列表失败，使用默认数据', err);
        if (mounted) setServerTherapists(FALLBACK_THERAPISTS);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const allTherapists = useMemo(
    () => [...serverTherapists, ...customTherapists],
    [serverTherapists, customTherapists]
  );

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const handleCreate = (keyword: string) => {
    const newTherapist: TherapistItem = {
      id: `therapist_custom_${Date.now()}`,
      name: keyword,
      department: '康复医学科',
      title: '康复治疗师',
    };
    setCustomTherapists((prev) => [...prev, newTherapist]);
    if (multiple) {
      const current = allTherapists.filter((t) => valueArr.includes(t.id));
      (props as TherapistSelectMultiProps).onChange([...current, newTherapist]);
    } else {
      (props as TherapistSelectSingleProps).onChange(newTherapist);
    }
  };

  const handleChange = (v: TherapistItem | TherapistItem[]) => {
    if (multiple) {
      (props as TherapistSelectMultiProps).onChange(v as TherapistItem[]);
    } else {
      (props as TherapistSelectSingleProps).onChange(v as TherapistItem);
    }
  };

  return (
    <SearchableSelect<TherapistItem>
      items={allTherapists}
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
      emptyText="无匹配治疗师"
      createText={(kw) => `新建治疗师：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
            <Activity className="w-4 h-4 text-teal-600" />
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

export default TherapistSelect;
