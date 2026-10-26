import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { BED_LIST, type BedItem } from '@client/src/data/beds';

/** 将床位号格式化为 XXX床（按病区相对编号 001-100） */
function formatBedNo(bedNo: string): string {
  if (!bedNo) return '';
  const match = bedNo.match(/\d+/);
  if (!match) {
    if (bedNo.includes('床')) return bedNo;
    return `${bedNo}床`;
  }
  const num = parseInt(match[0], 10);
  const rel = ((num - 1) % 100) + 1;
  return `${String(rel).padStart(3, '0')}床`;
}

interface BedSelectProps {
  value: string;
  onChange: (bed: BedItem) => void;
  department?: string;
  onlyEmpty?: boolean;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  items?: BedItem[];
}

export function BedSelect({
  value,
  onChange,
  department,
  onlyEmpty = false,
  placeholder = '请选择床位',
  width,
  disabled,
  allowCreate = false,
  onCreate,
  items: itemsProp,
}: BedSelectProps) {
  const baseItems = itemsProp ?? BED_LIST;
  const [customItems, setCustomItems] = useState<BedItem[]>([]);
  const allItems = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  const displayItems = useMemo(() => {
    let items = department
      ? allItems.filter((bed) => bed.department === department)
      : allItems;
    // 完全匹配为空时尝试模糊匹配
    if (department && items.length === 0) {
      items = allItems.filter(
        (bed) =>
          bed.department.includes(department) ||
          department.includes(bed.department)
      );
    }
    // 只显示空床
    if (onlyEmpty) {
      items = items.filter((bed) => bed.status === 'empty');
    }
    // 确保选中床位在列表中，避免回显原始 ID
    if (value) {
      const found = items.find((bed) => bed.id === value);
      if (!found) {
        const selected = allItems.find((bed) => bed.id === value);
        if (selected) {
          return [selected, ...items];
        }
      }
    }
    return items;
  }, [allItems, department, onlyEmpty, value]);

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newBed: BedItem = {
        id: `custom_bed_${Date.now()}`,
        bedNo: keyword,
        department: department || '自定义',
        ward: '自定义',
        roomNo: '',
        bedType: 'general',
        status: 'empty',
        price: 0,
      };
      setCustomItems((prev) => [...prev, newBed]);
      onChange(newBed);
    }
  };

  const statusMap: Record<string, { label: string; color: string }> = {
    empty: { label: '空床', color: 'text-green-600 bg-green-50' },
    occupied: { label: '占用', color: 'text-red-600 bg-red-50' },
    cleaning: { label: '整理中', color: 'text-amber-600 bg-amber-50' },
    maintenance: { label: '维修', color: 'text-slate-600 bg-slate-100' },
  };

  return (
    <SearchableSelect<BedItem>
      items={displayItems}
      value={value}
      onChange={(v) => onChange(v as BedItem)}
      searchKeys={['bedNo', 'department', 'ward']}
      labelKey="bedNo"
      valueKey="id"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText="无匹配床位"
      createText={(kw) => `新建床位：${kw}`}
      renderSelectedLabel={(item) => formatBedNo(item.bedNo)}
      renderItem={(item) => {
        const status = statusMap[item.status] || statusMap.empty;
        return (
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{formatBedNo(item.bedNo)}</span>
              <span className="text-xs text-slate-500">
                {item.department} · {item.ward}
              </span>
            </div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}
            >
              {status.label}
            </span>
          </div>
        );
      }}
    />
  );
}

export default BedSelect;
