import { useId } from 'react';
import { Input } from '@client/src/components/ui/input';

type ComboBoxProps = {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * 可输入的下拉：点开有候选（原生 datalist），也能直接手打。
 * 医生姓名、部位、诊断这类“有标准值但又要允许临时补充”的格子用它，
 * 不再是一个空白输入框。
 */
export default function ComboBox({ value, onChange, options, placeholder, className, disabled }: ComboBoxProps) {
  const listId = useId();
  const items = Array.from(new Set(options.filter((item) => String(item || '').trim())));
  return (
    <>
      <Input
        list={listId}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        className={className}
        onChange={(e) => onChange(e.target.value)}
      />
      <datalist id={listId}>
        {items.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </>
  );
}
