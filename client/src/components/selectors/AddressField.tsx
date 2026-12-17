import { useEffect, useRef, useState } from 'react';
import { Input } from '@client/src/components/ui/input';
import { SearchableInput } from '@client/src/components/SearchableInput';

interface AddressParts {
  province: string;
  city: string;
  county: string;
  detail: string;
}

const EMPTY: AddressParts = { province: '', city: '', county: '', detail: '' };

/** 把「湖南省 张家界市 永定区 xx路」拆成省/市/区县/详细地址，便于分别填写。 */
export function splitAddress(value?: string): AddressParts {
  let rest = String(value ?? '').trim().replace(/\s+/g, '');
  if (!rest) return { ...EMPTY };
  let province = '';
  let city = '';
  let county = '';
  const pm = rest.match(/^(.+?(?:省|自治区|特别行政区|北京市|上海市|天津市|重庆市))/);
  if (pm) {
    province = pm[1];
    rest = rest.slice(province.length);
  }
  /* 直辖市不再重复填市 */
  const municipality = /^(北京市|上海市|天津市|重庆市)$/.test(province);
  if (rest && !municipality) {
    const cm = rest.match(/^(.+?(?:自治州|地区|盟|市))/);
    if (cm) {
      city = cm[1];
      rest = rest.slice(city.length);
    }
  }
  if (rest) {
    const dm = rest.match(/^(.+?(?:自治县|区|县|旗|市))/);
    if (dm) {
      county = dm[1];
      rest = rest.slice(county.length);
    }
  }
  return { province, city, county, detail: rest };
}

function joinAddress(parts: AddressParts): string {
  return [parts.province, parts.city, parts.county, parts.detail]
    .map((v) => v.trim())
    .filter(Boolean)
    .join(' ');
}

interface AddressFieldProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
}

/** 地址输入：上方可搜索完整地址，下方分省 / 市 / 区县 / 详细地址四格，互不粘连。 */
export function AddressField({ value, onChange, options, placeholder }: AddressFieldProps) {
  const [parts, setParts] = useState<AddressParts>(() => splitAddress(value));
  const lastJoined = useRef(value);

  useEffect(() => {
    if (value !== lastJoined.current) {
      setParts(splitAddress(value));
      lastJoined.current = value;
    }
  }, [value]);

  const emit = (next: AddressParts) => {
    setParts(next);
    const joined = joinAddress(next);
    lastJoined.current = joined;
    onChange(joined);
  };

  return (
    <div className="space-y-2 min-w-0">
      <SearchableInput
        value={value}
        onChange={(v) => {
          const parsed = splitAddress(v);
          setParts(parsed);
          lastJoined.current = v;
          onChange(v);
        }}
        options={options}
        placeholder={placeholder}
      />
      <div className="grid grid-cols-4 gap-2">
        <Input
          value={parts.province}
          onChange={(e) => emit({ ...parts, province: e.target.value })}
          placeholder="省 / 自治区 / 直辖市"
        />
        <Input
          value={parts.city}
          onChange={(e) => emit({ ...parts, city: e.target.value })}
          placeholder="市 / 自治州"
        />
        <Input
          value={parts.county}
          onChange={(e) => emit({ ...parts, county: e.target.value })}
          placeholder="区 / 县"
        />
        <Input
          value={parts.detail}
          onChange={(e) => emit({ ...parts, detail: e.target.value })}
          placeholder="乡镇 / 街道 / 门牌"
        />
      </div>
    </div>
  );
}
