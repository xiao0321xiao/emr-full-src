import { useState, useRef, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { searchIcd, loadIcd10 } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
import { logger } from '@lark-apaas/client-toolkit/logger';

export interface DiagnosisItem {
  id: string;
  name: string;
  code: string;
  icdType: 'ICD-10' | 'ICD-11';
}

function icdEntryToDiagnosis(entry: IcdEntry): DiagnosisItem {
  return {
    id: entry.key,
    name: entry.name,
    code: entry.code,
    icdType: entry.version,
  };
}

interface DiagnosisSelectProps {
  value: string;
  onChange: (diagnosis: DiagnosisItem) => void;
  placeholder?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  className?: string;
  /** ICD 版本筛选，默认 all */
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
}

/**
 * 诊断/ICD 选择器
 * - 搜索驱动：用户输入关键词后前端搜索 ICD 条目
 * - 支持 allowCreate 自定义输入
 * - 渲染：诊断名称 + ICD编码
 */
export function DiagnosisSelect({
  value,
  onChange,
  placeholder = '搜索诊断/ICD编码...',
  disabled = false,
  allowCreate = true,
  className = '',
  icdVersion = 'all',
}: DiagnosisSelectProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<DiagnosisItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadIcd10();
  }, []);

  // 选中值回显
  useEffect(() => {
    if (!value) {
      if (selectedDiagnosis) setSelectedDiagnosis(null);
      return;
    }
    if (selectedDiagnosis?.id === value) return;
    // 先尝试从搜索结果中找
    const found = results.find((d) => d.id === value);
    if (found) {
      setSelectedDiagnosis(found);
      setKeyword(`${found.name} (${found.code})`);
      return;
    }
    // 搜索结果中没有，主动从 ICD 库中查找
    const lookup = async () => {
      try {
        const entries = await searchIcd(value, { limit: 50, version: icdVersion });
        const exact = entries.find((e) => e.key === value);
        if (exact) {
          const diag = icdEntryToDiagnosis(exact);
          setSelectedDiagnosis(diag);
          setKeyword(`${diag.name} (${diag.code})`);
          return;
        }
        // 精确匹配不到，试试第一条结果
        if (entries.length > 0) {
          const diag = icdEntryToDiagnosis(entries[0]);
          if (diag.id === value) {
            setSelectedDiagnosis(diag);
            setKeyword(`${diag.name} (${diag.code})`);
          }
        }
      } catch (err) {
        logger.error('回显诊断失败', err);
      }
    };
    void lookup();
  }, [value, results, selectedDiagnosis?.id, icdVersion]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    const searchKw = kw.trim();
    if (!searchKw) {
      setResults([]);
      setActiveIndex(0);
      return;
    }
    try {
      const entries = searchIcd(searchKw, {
        limit: 30,
        version: icdVersion,
      });
      setResults(entries.map(icdEntryToDiagnosis));
      setActiveIndex(0);
    } catch (err) {
      logger.error('ICD搜索失败', err);
      setResults([]);
    }
  };

  const handleFocus = () => {
    setOpen(true);
    if (keyword) handleSearch(keyword);
  };

  const handleSelect = (item: DiagnosisItem) => {
    setSelectedDiagnosis(item);
    onChange(item);
    if (!value) {
      setKeyword('');
      setResults([]);
      setActiveIndex(0);
    } else {
      setKeyword(`${item.name} (${item.code})`);
    }
    setOpen(false);
  };

  const handleAddCustom = () => {
    if (!keyword.trim()) return;
    const customDiag: DiagnosisItem = {
      id: `custom_diag_${Date.now()}`,
      name: keyword.trim(),
      code: 'CUSTOM',
      icdType: 'ICD-10',
    };
    setSelectedDiagnosis(customDiag);
    onChange(customDiag);
    setKeyword(keyword.trim());
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
      }
      return;
    }
    const extra = allowCreate && keyword.trim() ? 1 : 0;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < results.length + extra - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex < results.length) {
          handleSelect(results[activeIndex]);
        } else if (allowCreate && keyword.trim()) {
          handleAddCustom();
        }
        break;
      case 'Escape':
        setOpen(false);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayText = useMemo(() => {
    if (selectedDiagnosis) return `${selectedDiagnosis.name} (${selectedDiagnosis.code})`;
    return '';
  }, [selectedDiagnosis]);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          ref={inputRef}
          className="pl-9"
          placeholder={placeholder}
          value={open ? keyword : displayText}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
      </div>

      {/* 下拉列表 */}
      {open && (
        <div
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-72 overflow-y-auto"
        >
          {results.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-400">
              {keyword ? '无匹配诊断' : '请输入关键词搜索'}
              {allowCreate && keyword && (
                <div className="mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddCustom}
                    className="w-full"
                  >
                    + 自定义诊断：{keyword}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {results.map((item, idx) => (
                <div
                  key={item.id}
                  className={`px-3 py-2 cursor-pointer border-b border-slate-50 last:border-b-0 ${
                    idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                          {item.code}
                        </Badge>
                        <span className="text-slate-400">{item.icdType}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {allowCreate && keyword && results.length > 0 && (
                <div
                  className={`px-3 py-2 cursor-pointer border-t border-slate-100 ${
                    activeIndex === results.length ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  onClick={handleAddCustom}
                  onMouseEnter={() => setActiveIndex(results.length)}
                >
                  <div className="text-sm text-blue-600 font-medium">
                    + 自定义诊断：{keyword}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default DiagnosisSelect;
