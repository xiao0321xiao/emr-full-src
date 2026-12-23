import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, ChevronUp, ChevronDown, Star, Trash2, Edit3, Check } from 'lucide-react';
import { searchIcd, loadIcd10, loadIcd11, getIcd10Entries, getIcd11Entries, type IcdEntry } from '@client/src/data/icd-search';
import { splitDiagnosisEntries } from '@client/src/utils/diagnosis-text';

// ICD-10/11 编码搜索选择器组件
// 用途：在诊断录入时，通过疾病名或 ICD 编码快速检索并选择诊断条目
// 选中后自动拼接到下方 textarea，格式为："1. 疾病名"（仅显示名称，编码用于搜索匹配）
interface IcdSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
  className?: string;
  enableNumbering?: boolean;
  compact?: boolean;
}

interface DiagnosisItem {
  text: string;
  isPrimary: boolean;
  isSuspected: boolean;
}

// 解析已有文本为诊断条目列表，兼容带编号和不带编号的格式
// 作用：将已有的纯文本诊断列表转换为结构化条目，便于后续增删排序和重新编号
// 主诊断规则：第一条（编号 1. 开头）被标记为 isPrimary=true，用于列表高亮和排序时的位置保持
function parseDiagnosisText(text: string): DiagnosisItem[] {
  if (!text.trim()) return [];
  // 兼容旧数据：多个诊断曾被顿号/分号串成一行，这里先拆成独立条目
  const lines = splitDiagnosisEntries(text);
  const seen = new Set<string>();
  const items: DiagnosisItem[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const rawText = line.replace(/^\d+\.\s*/, '').trim();
    const SUSPECTED_PREFIX = '疑似：';
    const isSuspected = rawText.startsWith(SUSPECTED_PREFIX);
    const diagText = isSuspected ? rawText.slice(SUSPECTED_PREFIX.length).trim() : rawText;
    const key = diagText.toLowerCase().trim();
    // 跳过重复诊断（忽略大小写和疑似前缀）
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      text: diagText,
      isPrimary: i === 0,
      isSuspected,
    });
  }
  return items;
}

// 将诊断条目列表格式化为带编号的文本
// 作用：结构化条目写回 textarea 时统一格式，保证输出始终是「N. 诊断名」的编号列表
// 设计原因：内部操作的是结构化 items，写回时统一格式化，避免手动编辑时编号混乱
function formatDiagnosisText(items: DiagnosisItem[], enableNumbering: boolean): string {
  if (items.length === 0) return '';
  const formatLine = (item: DiagnosisItem): string => {
    return item.isSuspected ? `疑似：${item.text}` : item.text;
  };
  if (!enableNumbering) {
    return items.map((item) => formatLine(item)).join('\n');
  }
  return items.map((item, index) => `${index + 1}. ${formatLine(item)}`).join('\n');
}

export const IcdSearchInput: React.FC<IcdSearchInputProps> = ({
  value,
  onChange,
  placeholder = '请输入诊断名称或ICD编码',
  rows = 2,
  label,
  icdVersion = 'all',
  className = '',
  enableNumbering = true,
  compact = false,
}) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editQuery, setEditQuery] = useState('');
  const [debouncedEditQuery, setDebouncedEditQuery] = useState('');
  const [editSuspected, setEditSuspected] = useState(false);
  const [editFocused, setEditFocused] = useState(false);
  const [icdReady, setIcdReady] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const editDropdownRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const [dropdownPos, setDropdownPos] = useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);
  const [editDropdownPos, setEditDropdownPos] = useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);

  // 搜索防抖 200ms，避免快速输入时每次都全量过滤 ICD 数据
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(timer);
  }, [query]);

  // 编辑模式搜索也防抖
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedEditQuery(editQuery), 200);
    return () => clearTimeout(timer);
  }, [editQuery]);

  // ICD 字典懒加载完成后重算搜索结果，避免首次查询时字典尚未缓存而一直返回空
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadIcd10(), loadIcd11()]).then(() => {
      if (!cancelled) setIcdReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 解析当前 value 为诊断条目数组（用于编号管理）
  const items = useMemo(() => parseDiagnosisText(value), [value]);

  // ICD 搜索：最多返回 20 条结果，支持按 ICD 版本过滤（ICD-10 / ICD-11 / 全部）
  // 设计：使用 useMemo 缓存搜索结果，只在关键词或版本变化时重新计算，避免每次渲染都全量过滤
  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    void loadIcd10();
    void loadIcd11();
    return searchIcd(debouncedQuery.trim(), { limit: 20, version: icdVersion });
  }, [debouncedQuery, icdVersion, icdReady]);

  // 将搜索结果按诊断名分组，合并 ICD-10 和 ICD-11 双码显示
  interface GroupedDiagnosis {
    name: string;
    icd10Code?: string;
    icd11Code?: string;
    primaryEntry: IcdEntry;
  }

  const groupedResults = useMemo<GroupedDiagnosis[]>(() => {
    if (results.length === 0) return [];
    // 如果只查单一版本，不分组，直接返回原结果
    if (icdVersion !== 'all') {
      return results.map((e) => ({
        name: e.name,
        icd10Code: e.version === 'ICD-10' ? e.code : undefined,
        icd11Code: e.version === 'ICD-11' ? e.code : undefined,
        primaryEntry: e,
      }));
    }
    // 按名称分组，合并双码
    const map = new Map<string, GroupedDiagnosis>();
    for (const entry of results) {
      const existing = map.get(entry.name);
      if (existing) {
        if (entry.version === 'ICD-10') existing.icd10Code = entry.code;
        if (entry.version === 'ICD-11') existing.icd11Code = entry.code;
      } else {
        map.set(entry.name, {
          name: entry.name,
          icd10Code: entry.version === 'ICD-10' ? entry.code : undefined,
          icd11Code: entry.version === 'ICD-11' ? entry.code : undefined,
          primaryEntry: entry,
        });
      }
    }
    return Array.from(map.values()).slice(0, 20);
  }, [results, icdVersion]);

  // 生成诊断显示文本（仅疾病名，不带 ICD 编码后缀）
  const formatDualCodeDisplay = (name: string, _icd10?: string, _icd11?: string): string => {
    return name;
  };

  // 根据诊断名从全量 ICD 数据中查找双码（用于已选诊断补全）
  const lookupDualCodes = (name: string): { icd10?: string; icd11?: string } => {
    const result: { icd10?: string; icd11?: string } = {};
    try {
      const icd10Entries = getIcd10Entries();
      const icd11Entries = getIcd11Entries();
      const match10 = icd10Entries.find((e) => e.name === name);
      const match11 = icd11Entries.find((e) => e.name === name);
      if (match10) result.icd10 = match10.code;
      if (match11) result.icd11 = match11.code;
    } catch {
      // data not loaded yet
    }
    return result;
  };

  const showDropdown = focused && debouncedQuery.trim() && groupedResults.length > 0;

  useEffect(() => {
    void loadIcd10();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideWrapper = wrapperRef.current?.contains(target);
      const insideDropdown = dropdownRef.current?.contains(target);
      if (!insideWrapper && !insideDropdown) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!showDropdown) {
      setDropdownPos(null);
      return;
    }
    const updatePosition = () => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpward = spaceBelow < 256 && spaceAbove > spaceBelow;
      setDropdownPos({
        left: rect.left,
        width: rect.width,
        top: openUpward ? Math.max(8, rect.top - 260) : rect.bottom + 4,
        bottom: undefined,
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [showDropdown, debouncedQuery]);

  // 将条目数组写回 value
  const commitItems = (newItems: DiagnosisItem[]) => {
    onChange(formatDiagnosisText(newItems, enableNumbering));
  };

  // 选中诊断条目：拼接到列表末尾，自动续号（仅疾病名，不带 ICD 编码后缀）
  // 输出格式："N. 疾病名"
  // 设计：第一条自动成为主诊断（isPrimary），后续追加的依次编号
  // 去重：按诊断名称大小写不敏感比较，已存在则不重复添加并提示用户
  const handleSelect = (group: GroupedDiagnosis) => {
    const line = formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code);
    const lineLower = line.toLowerCase().trim();
    // 去重检查：忽略编号、疑似前缀和大小写
    const exists = items.some(
      (item) => item.text.toLowerCase().trim() === lineLower
    );
    if (exists) {
      setQuery('');
      setFocused(false);
      return;
    }
    const newItems: DiagnosisItem[] = [
      ...items,
      { text: line, isPrimary: items.length === 0, isSuspected: false },
    ];
    commitItems(newItems);
    setQuery('');
    setFocused(false);
  };

  const clearQuery = () => {
    setQuery('');
  };

  // 上移
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const newItems = [...items];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    // 主诊断始终是第一条
    newItems.forEach((item, i) => {
      item.isPrimary = i === 0;
    });
    commitItems(newItems);
  };

  // 下移
  const handleMoveDown = (index: number) => {
    if (index >= items.length - 1) return;
    const newItems = [...items];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    newItems.forEach((item, i) => {
      item.isPrimary = i === 0;
    });
    commitItems(newItems);
  };

  // 删除
  const handleRemove = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    newItems.forEach((item, i) => {
      item.isPrimary = i === 0;
    });
    commitItems(newItems);
  };

  // 设为主诊断（移到第一位）
  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const newItems = [...items];
    const [target] = newItems.splice(index, 1);
    newItems.unshift(target);
    newItems.forEach((item, i) => {
      item.isPrimary = i === 0;
    });
    commitItems(newItems);
  };

  // 切换疑似状态
  const handleToggleSuspected = (index: number) => {
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      isSuspected: !newItems[index].isSuspected,
    };
    commitItems(newItems);
  };

  // 开始编辑某条诊断
  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditQuery(items[index].text);
    setEditSuspected(items[index].isSuspected);
    setEditFocused(true);
    setTimeout(() => editInputRef.current?.focus(), 0);
  };

  // 保存编辑（直接用输入框的文本）
  const handleSaveEdit = () => {
    if (editingIndex === null) return;
    const newItems = [...items];
    newItems[editingIndex] = {
      ...newItems[editingIndex],
      text: editQuery.trim() || newItems[editingIndex].text,
      isSuspected: editSuspected,
    };
    commitItems(newItems);
    setEditingIndex(null);
    setEditQuery('');
    setEditSuspected(false);
  };

  // 编辑时选中ICD搜索结果，替换该条诊断（双码）
  const handleEditSelectEntry = (group: GroupedDiagnosis) => {
    if (editingIndex === null) return;
    const line = formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code);
    const newItems = [...items];
    newItems[editingIndex] = {
      ...newItems[editingIndex],
      text: line,
      isSuspected: editSuspected,
    };
    commitItems(newItems);
    setEditingIndex(null);
    setEditQuery('');
    setEditSuspected(false);
    setEditFocused(false);
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditQuery('');
    setEditSuspected(false);
    setEditFocused(false);
  };

  // 编辑模式下的 ICD 搜索结果（也做分组双码显示）
  const editResults = useMemo(() => {
    if (!debouncedEditQuery.trim()) return [];
    void loadIcd10();
    void loadIcd11();
    return searchIcd(debouncedEditQuery.trim(), { limit: 15, version: icdVersion });
  }, [debouncedEditQuery, icdVersion, icdReady]);

  const editGroupedResults = useMemo<GroupedDiagnosis[]>(() => {
    if (editResults.length === 0) return [];
    if (icdVersion !== 'all') {
      return editResults.map((e) => ({
        name: e.name,
        icd10Code: e.version === 'ICD-10' ? e.code : undefined,
        icd11Code: e.version === 'ICD-11' ? e.code : undefined,
        primaryEntry: e,
      }));
    }
    const map = new Map<string, GroupedDiagnosis>();
    for (const entry of editResults) {
      const existing = map.get(entry.name);
      if (existing) {
        if (entry.version === 'ICD-10') existing.icd10Code = entry.code;
        if (entry.version === 'ICD-11') existing.icd11Code = entry.code;
      } else {
        map.set(entry.name, {
          name: entry.name,
          icd10Code: entry.version === 'ICD-10' ? entry.code : undefined,
          icd11Code: entry.version === 'ICD-11' ? entry.code : undefined,
          primaryEntry: entry,
        });
      }
    }
    return Array.from(map.values()).slice(0, 15);
  }, [editResults, icdVersion]);

  const showEditDropdown = editFocused && debouncedEditQuery.trim() && editGroupedResults.length > 0 && editingIndex !== null;

  useEffect(() => {
    if (!showEditDropdown) {
      setEditDropdownPos(null);
      return;
    }
    const updatePosition = () => {
      const el = editInputRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpward = spaceBelow < 208 && spaceAbove > spaceBelow;
      setEditDropdownPos({
        left: rect.left,
        width: rect.width,
        top: openUpward ? Math.max(8, rect.top - 212) : rect.bottom + 4,
        bottom: undefined,
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [showEditDropdown, debouncedEditQuery]);

  return (
    <div className={`relative w-full flex-1 min-w-0 ${className}`} ref={wrapperRef}>
      {label && (
        <label className="block text-sm text-slate-600 mb-1">{label}</label>
      )}
      <div className="relative" data-edit-only>
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={compact ? (query || value) : query}
          onChange={(e) => {
            setQuery(e.target.value);
            setDebouncedQuery(e.target.value);
            if (compact) onChange(e.target.value);
          }}
          onFocus={() => {
            setFocused(true);
            wrapperRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }}
          placeholder={placeholder}
          className="w-full border border-slate-300 rounded-md pl-7 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          style={{ paddingLeft: '30px', paddingRight: '32px' }}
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
      {showDropdown && dropdownPos && createPortal(
        <div
          ref={dropdownRef}
          className="fixed max-h-64 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50"
          style={{
            left: dropdownPos.left,
            width: dropdownPos.width,
            top: dropdownPos.top,
            bottom: dropdownPos.bottom,
          }}
        >
          {groupedResults.map((group) => (
            <button
              key={group.primaryEntry.key}
              type="button"
              onClick={() => handleSelect(group)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 flex items-center gap-2"
              title={formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code)}
            >
              <span className="flex-1 truncate text-slate-800">{group.name}</span>
              <span className="flex items-center gap-1.5 flex-shrink-0">
                {group.icd10Code && (
                  <span className="text-[10px] px-1 py-0.5 rounded bg-blue-50 text-blue-600 flex-shrink-0 font-mono">
                    {group.icd10Code}
                  </span>
                )}
                {group.icd11Code && (
                  <span className="text-[10px] px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 flex-shrink-0 font-mono">
                    {group.icd11Code}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>,
        document.body
      )}

      {/* 诊断条目列表（带操作按钮）— 编辑专用，打印时剔除 */}
      {!compact && enableNumbering && items.length > 0 && (
        <div className="mt-2 border border-slate-300 rounded-md overflow-hidden" data-edit-only>
          {items.map((item, index) => (
            <div
              key={index}
              className={`border-b border-slate-100 last:border-b-0 ${
                item.isPrimary ? 'bg-blue-50/50' : ''
              }`}
            >
              {editingIndex === index ? (
                <div className="relative px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex-shrink-0 w-7 text-xs font-medium ${
                        item.isPrimary ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    >
                      {index + 1}.
                    </span>
                    <div className="relative flex-1">
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editQuery}
                        onChange={(e) => {
                          setEditQuery(e.target.value);
                          setDebouncedEditQuery(e.target.value);
                        }}
                        onFocus={() => setEditFocused(true)}
                        onBlur={() => setTimeout(() => setEditFocused(false), 150)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveEdit();
                          } else if (e.key === 'Escape') {
                            handleCancelEdit();
                          }
                        }}
                        className="w-full border border-blue-400 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      {showEditDropdown && editDropdownPos && createPortal(
                        <div
                          ref={editDropdownRef}
                          className="fixed max-h-52 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50"
                          style={{
                            left: editDropdownPos.left,
                            width: editDropdownPos.width,
                            top: editDropdownPos.top,
                            bottom: editDropdownPos.bottom,
                          }}
                        >
                          {editGroupedResults.map((group) => (
                            <button
                              key={group.primaryEntry.key}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleEditSelectEntry(group);
                              }}
                              className="w-full px-3 py-1.5 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 flex items-center gap-2"
                              title={formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code)}
                            >
                              <span className="flex-1 truncate text-slate-800">{group.name}</span>
                              <span className="flex items-center gap-1.5 flex-shrink-0">
                                {group.icd10Code && (
                                  <span className="text-[10px] px-1 py-0.5 rounded bg-blue-50 text-blue-600 flex-shrink-0 font-mono">
                                    {group.icd10Code}
                                  </span>
                                )}
                                {group.icd11Code && (
                                  <span className="text-[10px] px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 flex-shrink-0 font-mono">
                                    {group.icd11Code}
                                  </span>
                                )}
                              </span>
                            </button>
                          ))}
                        </div>,
                        document.body
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveEdit}
                      className="p-1 text-green-600 hover:text-green-700 bg-green-50 rounded"
                      aria-label="保存编辑"
                      title="保存"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <label className="flex items-center gap-1 text-xs text-slate-500 cursor-pointer ml-1 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={editSuspected}
                        onChange={(e) => setEditSuspected(e.target.checked)}
                        className="w-3.5 h-3.5 accent-blue-500"
                      />
                      疑似
                    </label>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="p-1 text-slate-400 hover:text-slate-600 bg-slate-100 rounded"
                      aria-label="取消编辑"
                      title="取消"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 text-sm">
                  <span
                    className={`flex-shrink-0 w-7 text-xs font-medium ${
                      item.isPrimary ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    {index + 1}.
                  </span>
                  <span
                    className={`flex-1 truncate ${
                      item.isSuspected ? 'text-slate-500' : 'text-slate-800'
                    }`}
                    title={item.isSuspected ? `疑似：${item.text}` : item.text}
                  >
                    {item.isSuspected ? `疑似：${item.text}` : item.text}
                  </span>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(index)}
                      className="p-1 text-slate-400 hover:text-blue-500"
                      aria-label="编辑"
                      title="编辑"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(index)}
                      disabled={index === 0}
                      className="p-1 text-slate-400 hover:text-amber-500 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="设为主诊断"
                      title="设为主诊断"
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="上移"
                      title="上移"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={index === items.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="下移"
                      title="下移"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(index)}
                      className="p-1 text-slate-400 hover:text-red-500"
                      aria-label="删除"
                      title="删除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <label className="flex items-center gap-1 text-xs text-slate-500 cursor-pointer ml-1">
                      <input
                        type="checkbox"
                        checked={item.isSuspected}
                        onChange={() => handleToggleSuspected(index)}
                        className="w-3.5 h-3.5 accent-blue-500"
                      />
                      疑似
                    </label>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!compact && (
      <textarea
        value={value}
        onChange={(e) => {
          // 手动编辑文本域时也做去重处理，避免重复诊断被保留
          const raw = e.target.value;
          const lines = raw.split('\n');
          const seen = new Set<string>();
          const deduped: string[] = [];
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) {
              deduped.push(line);
              continue;
            }
            // 去掉编号和疑似前缀后比较
            const normalized = trimmed
              .replace(/^\d+\.\s*/, '')
              .replace(/^疑似：/, '')
              .trim()
              .toLowerCase();
            if (seen.has(normalized)) continue;
            seen.add(normalized);
            deduped.push(line);
          }
          onChange(deduped.join('\n'));
        }}
        rows={rows}
        className="doc-field-textarea w-full mt-2 border border-slate-300 rounded-md px-1 py-0.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        style={{
          minHeight: '3.2em',
          lineHeight: '1.6',
          boxSizing: 'border-box',
        }}
        placeholder="已选诊断（可手动编辑）"
      />
      )}
    </div>
  );
};
