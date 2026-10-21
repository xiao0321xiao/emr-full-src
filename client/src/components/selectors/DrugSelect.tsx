import { Pill } from 'lucide-react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DRUG_LIST, type DrugItem } from '@client/src/data/drug-database';

interface DrugSelectProps {
  value: string;
  onChange: (drug: DrugItem) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
}

export function DrugSelect({
  value,
  onChange,
  placeholder = '请选择药品',
  width,
  disabled,
}: DrugSelectProps) {
  return (
    <SearchableSelect<DrugItem>
      items={DRUG_LIST}
      value={value}
      onChange={(v) => onChange(v as DrugItem)}
      searchKeys={['genericName', 'brandName', 'manufacturer']}
      labelKey="genericName"
      valueKey="id"
      placeholder={placeholder}
      width={width}
      disabled={disabled}
      emptyText="无匹配药品"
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
