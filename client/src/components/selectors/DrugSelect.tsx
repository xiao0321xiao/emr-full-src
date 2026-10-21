import { useState, useMemo } from 'react';
import { Pill } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DRUG_LIST, type DrugItem } from '@client/src/data/drug-database';

interface DrugSelectProps {
  value: string;
  onChange: (drug: DrugItem) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
}

export function DrugSelect({
  value,
  onChange,
  placeholder = '请选择药品',
  width,
  disabled,
  allowCreate = false,
  onCreate,
}: DrugSelectProps) {
  const [customItems, setCustomItems] = useState<DrugItem[]>([]);
  const items = useMemo(
    () => [...DRUG_LIST, ...customItems],
    [customItems]
  );

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newDrug: DrugItem = {
        id: `custom_drug_${Date.now()}`,
        genericName: keyword,
        brandName: '',
        spec: '自定义',
        manufacturer: '自定义',
        price: 0,
        unit: '盒',
        defaultUsage: '口服',
        defaultFrequency: '每日3次(TID)',
        defaultDosage: '遵医嘱',
      };
      setCustomItems((prev) => [...prev, newDrug]);
      onChange(newDrug);
    }
  };

  return (
    <SearchableSelect<DrugItem>
      items={items}
      value={value}
      onChange={(v) => onChange(v as DrugItem)}
      searchKeys={['genericName', 'brandName', 'manufacturer']}
      labelKey="genericName"
      valueKey="id"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      emptyText="无匹配药品"
      createText={(kw) => `新建药品：${kw}`}
      renderItem={(item) => (
        <div className="flex items-start gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Pill className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">
              {item.genericName}
              <span className="text-xs text-slate-400 ml-2">
                {item.brandName}
              </span>
            </div>
            <div className="text-xs text-slate-500 truncate">
              {item.spec} · {item.manufacturer}
            </div>
            <div className="text-xs text-amber-600 font-medium mt-0.5">
              ¥{item.price.toFixed(2)}/{item.unit}
            </div>
          </div>
        </div>
      )}
    />
  );
}

export default DrugSelect;
