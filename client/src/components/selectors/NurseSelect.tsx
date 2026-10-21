import { useState, useMemo } from 'react';
import { UserCircle2, Search, X } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';

export interface NurseItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

// 常见护士列表（本地静态数据，也支持新建）
const DEFAULT_NURSES: NurseItem[] = [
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
  { id: 'nurse_011', name: '徐护士', department: '神经内科', title: '护士' },
  { id: 'nurse_012', name: '孙护士', department: '心内科', title: '主管护师' },
];

const STORAGE_KEY = 'his_custom_nurses';

function loadCustomNurses(): NurseItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveCustomNurses(nurses: NurseItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nurses));
  } catch {
    // ignore
  }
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
  const [customNurses, setCustomNurses] = useState<NurseItem[]>(() => loadCustomNurses());

  const allNurses = useMemo(
    () => [...DEFAULT_NURSES, ...customNurses],
    [customNurses]
  );

  const handleCreate = (keyword: string) => {
    const newNurse: NurseItem = {
      id: `nurse_custom_${Date.now()}`,
      name: keyword,
      department: '未分配',
      title: '护士',
    };
    const updated = [...customNurses, newNurse];
    setCustomNurses(updated);
    saveCustomNurses(updated);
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
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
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
