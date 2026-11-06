import { useState, useEffect, useMemo } from 'react';
import { Syringe } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import type { Doctor } from '@client/src/data/doctors';

export interface AnesthesiologistItem {
  id: string;
  name: string;
  department: string;
  title: string;
}

function doctorToAnesthesiologist(doc: Doctor): AnesthesiologistItem {
  const depts = doc.departments && doc.departments.length > 0 ? doc.departments : [doc.department];
  const anesthesiaDept = depts.find((d) => d.includes('麻醉')) || depts[0];
  return {
    id: doc.id,
    name: doc.name,
    department: doc.isAllDepartments ? '全科室' : anesthesiaDept,
    title: doc.title,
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
  const { doctors, loading } = useDoctors();
  const [customAnes, setCustomAnes] = useState<AnesthesiologistItem[]>([]);

  const allAnes = useMemo(() => {
    // 过滤：科室含"麻醉"或全科室医生
    const filtered = doctors.filter((d: Doctor) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.some((dept) => dept.includes('麻醉'));
    });
    return [...filtered.map(doctorToAnesthesiologist), ...customAnes];
  }, [doctors, customAnes]);

  // 兜底：如果医生列表为空（API 失败/无权限），使用 DEFAULT_DOCTORS 中的麻醉科医生
  const displayItems = useMemo(() => {
    if (allAnes.length > 0) return allAnes;
    const fallback = DEFAULT_DOCTORS.filter((d) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments || [d.department];
      return depts.some((dept) => dept.includes('麻醉'));
    });
    return fallback.map(doctorToAnesthesiologist);
  }, [allAnes]);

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
      emptyText="无匹配麻醉医师"
      createText={(kw) => `新建麻醉医师：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
            <Syringe className="w-4 h-4 text-orange-600" />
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

export default AnesthesiologistSelect;
