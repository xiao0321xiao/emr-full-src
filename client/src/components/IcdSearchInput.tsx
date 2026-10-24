import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, ChevronUp, ChevronDown, Star, Trash2, Edit3, Check } from 'lucide-react';
import { searchIcd, loadIcd10, type IcdEntry } from '@client/src/data/icd-search';

// ICD-10/11 编码搜索选择器组件
// 用途：在诊断录入时，通过疾病名或 ICD 编码快速检索并选择诊断条目
// 选中后自动拼接到下方 textarea，格式为："1. 疾病名（ICD-10 A00.0）"
interface IcdSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
  className?: string;
  enableNumbering?: boolean;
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
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  return lines.map((line) => {
    const rawText = line.replace(/^\d+\.\s*/, '').trim();
    const isSuspected = rawText.startsWith('疑似：');
    return {
      text: isSuspected ? rawText.slice(4).trim() : rawText,
      isPrimary: /^1\.\s*/.test(line),
      isSuspected,
    };
  });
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
}) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editQuery, setEditQuery] = useState('');
  const [editSuspected, setEditSuspected] = useState(false);
  const [editFocused, setEditFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // 解析当前 value 为诊断条目数组（用于编号管理）
  const items = useMemo(() => parseDiagnosisText(value), [value]);

  // ICD 搜索：最多返回 20 条结果，支持按 ICD 版本过滤（ICD-10 / ICD-11 / 全部）
  // 设计：使用 useMemo 缓存搜索结果，只在关键词或版本变化时重新计算，避免每次渲染都全量过滤
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchIcd(query.trim(), { limit: 20, version: icdVersion });
  }, [query, icdVersion]);

  const showDropdown = focused && query.trim() && results.length > 0;

  useEffect(() => {
    void loadIcd10();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 将条目数组写回 value
  const commitItems = (newItems: DiagnosisItem[]) => {
    onChange(formatDiagnosisText(newItems, enableNumbering));
  };

  // 选中诊断条目：拼接到列表末尾，自动续号
  // 输出格式："N. 疾病名（ICD-10 A00.0）"
  // 设计：第一条自动成为主诊断（isPrimary），后续追加的依次编号
  const handleSelect = (entry: IcdEntry) => {
    const line = `${entry.name}（${entry.version} ${entry.code}）`;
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

  // 编辑时选中ICD搜索结果，替换该条诊断
  const handleEditSelectEntry = (entry: IcdEntry) => {
    if (editingIndex === null) return;
    const line = `${entry.name}（${entry.version} ${entry.code}）`;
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

  // 编辑模式下的 ICD 搜索结果
  const editResults = useMemo(() => {
    if (!editQuery.trim()) return [];
    return searchIcd(editQuery.trim(), { limit: 15, version: icdVersion });
  }, [editQuery, icdVersion]);

  const showEditDropdown = editFocused && editQuery.trim() && editResults.length > 0 && editingIndex !== null;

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
              title={`${entry.name}（${entry.version} ${entry.code}）`}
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

      {/* 诊断条目列表（带操作按钮） */}
      {enableNumbering && items.length > 0 && (
        <div className="mt-2 border border-slate-300 rounded-md overflow-hidden">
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
                        onChange={(e) => setEditQuery(e.target.value)}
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
                      {showEditDropdown && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                          {editResults.map((entry) => (
                            <button
                              key={entry.key}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleEditSelectEntry(entry);
                              }}
                              className="w-full px-3 py-1.5 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 flex items-center gap-2"
                              title={`${entry.name}（${entry.version} ${entry.code}）`}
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
