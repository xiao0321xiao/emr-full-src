import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { cn } from '@client/src/lib/utils';

interface SearchableInputProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  emptyText?: string;
  className?: string;
  inputClassName?: string;
  maxResults?: number;
}

/** 可输入、可搜索、可从候选列表中选取的输入框；候选为空时仍允许手工填写。 */
export function SearchableInput({
  value,
  onChange,
  options,
  placeholder,
  emptyText = '没有匹配项，可直接手工填写',
  className,
  inputClassName,
  maxResults = 80,
}: SearchableInputProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return options.slice(0, maxResults);
    const hit = options.filter((o) => o.toLowerCase().includes(q));
    /* 以搜索词开头的地址优先，其次按长度从短到长，避免「湖南省」把同省所有街道排前面 */
    hit.sort((a, b) => {
      const sa = a.toLowerCase().startsWith(q) ? 0 : 1;
      const sb = b.toLowerCase().startsWith(q) ? 0 : 1;
      return sa - sb || a.length - b.length || a.localeCompare(b, 'zh-CN');
    });
    return hit.slice(0, maxResults);
  }, [keyword, options, maxResults]);

  const choose = (option: string) => {
    onChange(option);
    setKeyword('');
    setOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setKeyword(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setKeyword(value);
            setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 180)}
          placeholder={placeholder}
          className={cn('h-9 pr-8', inputClassName)}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="展开候选"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setKeyword(value);
            setOpen((v) => !v);
          }}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          {keyword.trim() ? <Search className="h-3.5 w-3.5" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>
      {open && (
        <div className="absolute left-0 right-0 top-full z-[120] mt-1 max-h-56 overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-xl">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400">{emptyText}</div>
          ) : (
            filtered.map((option) => (
              <button
                key={option}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
                className={cn(
                  'block w-full px-3 py-1.5 text-left text-sm hover:bg-blue-50 hover:text-blue-700',
                  option === value ? 'bg-blue-50 text-blue-700' : 'text-slate-700',
                )}
              >
                {option}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
