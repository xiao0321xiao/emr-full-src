import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { BED_LIST, type BedItem } from '@client/src/data/beds';

interface BedSelectProps {
  value: string;
  onChange: (bed: BedItem) => void;
  department?: string;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
}

export function BedSelect({
  value,
  onChange,
  department,
  placeholder = '请选择床位',
  width,
  disabled,
}: BedSelectProps) {
  const items = department
    ? BED_LIST.filter((bed) => bed.department === department)
    : BED_LIST;

  const statusMap: Record<string, { label: string; color: string }> = {
    empty: { label: '空床', color: 'text-green-600 bg-green-50' },
    occupied: { label: '占用', color: 'text-red-600 bg-red-50' },
    cleaning: { label: '整理中', color: 'text-amber-600 bg-amber-50' },
    maintenance: { label: '维修', color: 'text-slate-600 bg-slate-100' },
  };

  return (
    <SearchableSelect<BedItem>
      items={items}
      value={value}
      onChange={(v) => onChange(v as BedItem)}
      searchKeys={['bedNo', 'department', 'ward']}
      labelKey="bedNo"
      valueKey="id"
      placeholder={placeholder}
      width={width}
      disabled={disabled}
      emptyText="无匹配床位"
      renderItem={(item) => {
        const status = statusMap[item.status] || statusMap.empty;
        return (
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{item.bedNo}</span>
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
