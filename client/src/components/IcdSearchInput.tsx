import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { searchIcd, type IcdEntry } from '@client/src/data/icd-search';

// ICD-10/11 编码搜索选择器组件
// 用途：在诊断录入时，通过疾病名或 ICD 编码快速检索并选择诊断条目
// 选中后自动拼接到下方 textarea，格式为："疾病名（ICD-10 A00.0）"
interface IcdSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
  className?: string;
}

export const IcdSearchInput: React.FC<IcdSearchInputProps> = ({
  value,
  onChange,
  placeholder = '请输入诊断名称或ICD编码',
  rows = 2,
  label,
  icdVersion = 'all',
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // ICD 搜索：最多返回 20 条结果，支持按 ICD 版本过滤（ICD-10 / ICD-11 / 全部）
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchIcd(query.trim(), { limit: 20, version: icdVersion });
  }, [query, icdVersion]);

  const showDropdown = focused && query.trim() && results.length > 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 选中诊断条目：拼接到 textarea 中，多条用换行分隔
  // 输出格式："疾病名（ICD-10 A00.0）" 或 "疾病名（ICD-11 XXXX）"
  const handleSelect = (entry: IcdEntry) => {
    const line = `${entry.name}（${entry.version} ${entry.code}）`;
    if (value.trim()) {
      onChange(value + '\n' + line);
    } else {
      onChange(line);
    }
    setQuery('');
    setFocused(false);
  };

  const clearQuery = () => {
    setQuery('');
  };

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      {label && (
        <label className="block text-sm text-slate-600 mb-1">{label}</label>
      )}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder={placeholder}
          className="w-full border border-slate-300 rounded-md pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        {query && (
          <button
            type="button"
            onClick={clearQuery}
            className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
            aria-label="清除搜索"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 max-h-64 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
          {results.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => handleSelect(entry)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 flex items-center gap-2"
            >
              <span className="flex-1 truncate text-slate-800">{entry.name}</span>
              <span className="flex items-center gap-1 flex-shrink-0">
                <span className="text-[10px] px-1 py-0.5 rounded bg-blue-50 text-blue-600 flex-shrink-0">
                  {entry.version}
                </span>
                <span className="text-xs text-slate-400 font-mono">{entry.code}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full mt-2 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
        placeholder="已选诊断（可手动编辑）"
      />
    </div>
  );
};
