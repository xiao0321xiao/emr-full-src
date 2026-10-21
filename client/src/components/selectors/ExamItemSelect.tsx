import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';

interface ExamItemSelectProps {
  value: string[];
  onChange: (items: ExamItem[]) => void;
  typeFilter?: 'lab' | 'imaging';
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
}

export function ExamItemSelect({
  value,
  onChange,
  typeFilter,
  placeholder = '请选择检查/检验项目',
  width,
  disabled,
  allowCreate = false,
  onCreate,
}: ExamItemSelectProps) {
  const baseItems = typeFilter
    ? EXAM_ITEMS.filter((item) => item.type === typeFilter)
    : EXAM_ITEMS;
  const [customItems, setCustomItems] = useState<ExamItem[]>([]);
  const items = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newItem: ExamItem = {
        id: `custom_exam_${Date.now()}`,
        name: keyword,
        code: 'CUSTOM',
        category: '自定义',
        type: typeFilter || 'lab',
        price: 0,
        unit: '项',
      };
      setCustomItems((prev) => [...prev, newItem]);
      const currentItems = items.filter((it) => value.includes(it.id));
      onChange([...currentItems, newItem]);
    }
  };

  return (
    <SearchableSelect<ExamItem>
      items={items}
      value={value}
      onChange={(v) => onChange(v as ExamItem[])}
      searchKeys={['name', 'code', 'category']}
      labelKey="name"
      valueKey="id"
      multiple
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText="无匹配项目"
      createText={(kw) => `新建项目：${kw}`}
      renderItem={(item, selected) => (
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium flex items-center gap-2">
              <span
                className={
                  selected
                    ? 'w-4 h-4 rounded border-2 border-blue-500 bg-blue-500 flex items-center justify-center text-white text-xs flex-shrink-0'
                    : 'w-4 h-4 rounded border-2 border-slate-300 flex-shrink-0'
                }
              >
                {selected ? '✓' : ''}
              </span>
              {item.name}
            </div>
            <div className="text-xs text-slate-500 ml-6">
              {item.category} · {item.code}
            </div>
          </div>
          <div className="text-sm font-medium text-amber-600 flex-shrink-0">
            ¥{item.price.toFixed(2)}
          </div>
        </div>
      )}
    />
  );
}

export default ExamItemSelect;
