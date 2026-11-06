import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, ChevronUp, ChevronDown, Star, Trash2, Edit3, Check } from 'lucide-react';
import { searchIcd, loadIcd10, loadIcd11, getIcd10Entries, getIcd11Entries, getIcdChapters, getIcdByChapter, getIcdTotalCount, type IcdEntry } from '@client/src/data/icd-search';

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
}

interface DiagnosisItem {
  text: string;
  icdCode?: string;
  isPrimary: boolean;
  isSuspected: boolean;
}

// 判断是否为纯英文诊断名（不含中文字符）
function isPureEnglishName(name: string): boolean {
  return !/[\u4e00-\u9fa5]/.test(name);
}

// 清理 ICD 编码前缀，去掉 icd11: / icd10: 等前缀，只保留编码本身
function cleanIcdCode(code: string): string {
  return code.replace(/^icd1[01]:/i, '').trim();
}

// 格式化单条诊断显示：中文诊断名（ICD编码）
// - 纯英文名且无中文名时，用编码作为名称显示
// - 去掉 icd11:/icd10: 前缀
function formatDiagnosisDisplay(name: string, code?: string): string {
  const displayName = name.trim();
  const cleanCode = code ? cleanIcdCode(code) : '';
  // 纯英文诊断名：如果有编码，用编码作为名称显示（括号内为英文名）
  if (isPureEnglishName(displayName)) {
    if (cleanCode) {
      return `${cleanCode}（${displayName}）`;
    }
    return displayName;
  }
  // 中文名 + 编码
  if (cleanCode) {
    return `${displayName}（${cleanCode}）`;
  }
  return displayName;
}

// 解析已有文本为诊断条目列表，兼容带编号和不带编号的格式
// 作用：将已有的纯文本诊断列表转换为结构化条目，便于后续增删排序和重新编号
// 主诊断规则：第一条（编号 1. 开头）被标记为 isPrimary=true，用于列表高亮和排序时的位置保持
// 同时尝试从「病名（编码）」格式中分离出 icdCode
function parseDiagnosisText(text: string): DiagnosisItem[] {
  if (!text.trim()) return [];
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  const seen = new Set<string>();
  const items: DiagnosisItem[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const rawText = line.replace(/^\d+\.\s*/, '').trim();
    const isSuspected = rawText.startsWith('疑似：');
    const diagText = isSuspected ? rawText.slice(4).trim() : rawText;
    // 尝试从「病名（编码）」中分离出编码
    const match = diagText.match(/^(.+?)[（(]([^()（）]+)[)）]\s*$/);
    let diagnosisName: string = diagText;
    let icdCode: string | undefined;
    if (match) {
      diagnosisName = match[1].trim();
      icdCode = cleanIcdCode(match[2].trim());
    }
    const key = diagnosisName.toLowerCase().trim();
    // 跳过重复诊断（忽略大小写和疑似前缀）
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      text: diagnosisName,
      icdCode,
      isPrimary: i === 0,
      isSuspected,
    });
  }
  return items;
}

// 将诊断条目列表格式化为带编号的文本
// 作用：结构化条目写回 textarea 时统一格式，保证输出始终是「N. 诊断名（编码）」的编号列表
// 设计原因：内部操作的是结构化 items，写回时统一格式化，避免手动编辑时编号混乱
function formatDiagnosisText(items: DiagnosisItem[], enableNumbering: boolean): string {
  if (items.length === 0) return '';
  const formatLine = (item: DiagnosisItem): string => {
    const display = formatDiagnosisDisplay(item.text, item.icdCode);
    return item.isSuspected ? `疑似：${display}` : display;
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
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editQuery, setEditQuery] = useState('');
  const [debouncedEditQuery, setDebouncedEditQuery] = useState('');
  const [editSuspected, setEditSuspected] = useState(false);
  const [editFocused, setEditFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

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

  // 解析当前 value 为诊断条目数组（用于编号管理）
  const items = useMemo(() => parseDiagnosisText(value), [value]);

  // ICD 搜索：最多返回 20 条结果，支持按 ICD 版本过滤（ICD-10 / ICD-11 / 全部）
  // 设计：使用 useMemo 缓存搜索结果，只在关键词或版本变化时重新计算，避免每次渲染都全量过滤
  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    return searchIcd(debouncedQuery.trim(), { limit: 20, version: icdVersion });
  }, [debouncedQuery, icdVersion]);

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

  // 生成诊断显示文本：中文诊断名（ICD编码）
  // 优先显示 ICD-11 编码，其次 ICD-10
  // 纯英文诊断名时用编码作为主名称
  const formatDualCodeDisplay = (name: string, icd10?: string, icd11?: string): string => {
    const code = icd11 || icd10;
    return formatDiagnosisDisplay(name, code);
  };

  // 从搜索结果中获取 ICD 编码（用于写入 DiagnosisItem）
  const getCodeFromGroup = (group: GroupedDiagnosis): string | undefined => {
    return group.icd11Code || group.icd10Code;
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

  const [icd11Loading, setIcd11Loading] = useState(false);
  const [icd11Loaded, setIcd11Loaded] = useState(false);
  const [icd11Error, setIcd11Error] = useState<string | null>(null);

  // 浏览模式：search（搜索）/ chapter（分类树）
  const [browseMode, setBrowseMode] = useState<'search' | 'chapter'>('search');
  // 当前选中的章节（分类树模式）
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  // 章节列表
  const [chapters, setChapters] = useState<string[]>([]);
  // 章节内条目
  const [chapterEntries, setChapterEntries] = useState<GroupedDiagnosis[]>([]);
  // 键盘选中索引
  const [activeIndex, setActiveIndex] = useState(0);
  const dropdownListRef = useRef<HTMLDivElement>(null);

  const showDropdown = focused && debouncedQuery.trim() && groupedResults.length > 0;
  const showChapterDropdown = focused && !debouncedQuery.trim() && browseMode === 'chapter';

  useEffect(() => {
    void loadIcd10();
  }, []);

  useEffect(() => {
    if (icdVersion === 'ICD-11' || icdVersion === 'all') {
      setIcd11Loading(true);
      setIcd11Error(null);
      loadIcd11()
        .then(() => setIcd11Loaded(true))
        .catch((err: unknown) => setIcd11Error(err instanceof Error ? err.message : '加载失败'))
        .finally(() => setIcd11Loading(false));
    }
  }, [icdVersion]);

  // 加载章节列表（数据就绪后）
  useEffect(() => {
    const chs = getIcdChapters(icdVersion);
    setChapters(chs);
  }, [icdVersion, icd11Loaded, icd11Loading]);

  // 选中章节时加载该章节内条目
  useEffect(() => {
    if (!selectedChapter) {
      setChapterEntries([]);
      return;
    }
    const entries = getIcdByChapter(selectedChapter, icdVersion, 200);
    // 按名称分组去重
    const map = new Map<string, GroupedDiagnosis>();
    for (const entry of entries) {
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
    setChapterEntries(Array.from(map.values()).slice(0, 200));
  }, [selectedChapter, icdVersion, icd11Loaded]);

  // 当前显示的结果列表（用于键盘导航）
  const currentResults = browseMode === 'search' ? groupedResults : chapterEntries;

  // 总条目数
  const totalCounts = getIcdTotalCount(icdVersion);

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
  // 输出格式："N. 中文诊断名（ICD编码）"
  // 设计：第一条自动成为主诊断（isPrimary），后续追加的依次编号
  // 去重：按诊断名称大小写不敏感比较，已存在则不重复添加
  // 过滤：纯英文诊断名且没有中文名时，仍可添加但用编码作为主显示
  const handleSelectGroup = (group: GroupedDiagnosis) => {
    const nameLower = group.name.toLowerCase().trim();
    // 去重检查：忽略编号、疑似前缀和大小写
    const exists = items.some(
      (item) => item.text.toLowerCase().trim() === nameLower
    );
    if (exists) {
      setQuery('');
      setFocused(false);
      return;
    }
    const newItems: DiagnosisItem[] = [
      ...items,
      {
        text: group.name,
        icdCode: getCodeFromGroup(group),
        isPrimary: items.length === 0,
        isSuspected: false,
      },
    ];
    commitItems(newItems);
    setQuery('');
    setFocused(false);
    setActiveIndex(0);
  };

  const handleSelect = handleSelectGroup;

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
  const handleEditSelectEntry = (group: GroupedDiagnosis) => {
    if (editingIndex === null) return;
    const newItems = [...items];
    newItems[editingIndex] = {
      ...newItems[editingIndex],
      text: group.name,
      icdCode: getCodeFromGroup(group),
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
    return searchIcd(debouncedEditQuery.trim(), { limit: 15, version: icdVersion });
  }, [debouncedEditQuery, icdVersion]);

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

  return (
    <div className={`relative w-full max-w-full ${className}`} ref={wrapperRef}>
      {label && (
        <label className="block text-sm text-slate-600 mb-1">{label}</label>
      )}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // 有输入自动切换到搜索模式
            if (e.target.value.trim()) {
              setBrowseMode('search');
              setSelectedChapter(null);
            }
            setActiveIndex(0);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => {
            const visibleCount = currentResults.length;
            if (visibleCount === 0 && !(showChapterDropdown && !selectedChapter)) return;
            switch (e.key) {
              case 'ArrowDown':
                e.preventDefault();
                setActiveIndex((prev) =>
                  prev < visibleCount - 1 ? prev + 1 : prev
                );
                break;
              case 'ArrowUp':
                e.preventDefault();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
                break;
              case 'Enter':
                e.preventDefault();
                if (activeIndex < visibleCount) {
                  handleSelectGroup(currentResults[activeIndex]);
                }
                break;
              case 'Escape':
                setFocused(false);
                break;
            }
          }}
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

      {(showDropdown || showChapterDropdown) && (
        <div className="absolute top-full left-0 right-0 mt-1 flex flex-col bg-white border border-slate-300 rounded-md shadow-lg z-50 overflow-hidden" style={{ maxHeight: '80vh' }}>
          {/* 顶部 Tab 切换 + 总数 */}
          <div className="flex items-center justify-between px-2 py-1 bg-slate-50 border-b border-slate-200 flex-shrink-0">
            <div className="flex gap-1">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setBrowseMode('search');
                  setSelectedChapter(null);
                  setActiveIndex(0);
                }}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  browseMode === 'search'
                    ? 'bg-white text-blue-600 font-medium shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                搜索
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setBrowseMode('chapter');
                  setSelectedChapter(null);
                  setActiveIndex(0);
                }}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  browseMode === 'chapter'
                    ? 'bg-white text-blue-600 font-medium shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                分类浏览
              </button>
            </div>
            <span className="text-xs text-slate-400 flex-shrink-0">
              {icd11Loading
                ? 'ICD-11 加载中…'
                : icd11Error
                ? 'ICD-11 加载失败'
                : `共 ${totalCounts.total.toLocaleString()} 条`}
            </span>
          </div>

          {/* 匹配数 / 章节路径提示 */}
          {browseMode === 'search' && showDropdown && (
            <div className="px-3 py-1 text-xs text-slate-500 bg-slate-50/50 border-b border-slate-100 flex-shrink-0">
              找到 <span className="font-medium text-slate-700">{groupedResults.length}</span> 条匹配结果
            </div>
          )}
          {browseMode === 'chapter' && selectedChapter && (
            <div className="px-3 py-1 text-xs text-slate-500 bg-slate-50/50 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
              <span className="truncate">{selectedChapter}</span>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setSelectedChapter(null);
                  setActiveIndex(0);
                }}
                className="text-blue-600 hover:text-blue-700 flex-shrink-0 ml-2"
              >
                返回分类
              </button>
            </div>
          )}

          {/* 结果列表区 */}
          <div ref={dropdownListRef} className="overflow-y-auto flex-1 min-h-0">
            {/* 搜索模式结果 */}
            {browseMode === 'search' &&
              groupedResults.map((group, idx) => (
                <button
                  key={group.primaryEntry.key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelectGroup(group)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full px-3 py-2 text-left text-sm border-b border-slate-100 last:border-b-0 flex items-center gap-2 ${
                    idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  title={formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code)}
                >
                  <span className="flex-1 whitespace-normal break-words text-slate-800 min-w-0">
                    {group.name}
                  </span>
                  <span className="flex items-center gap-1.5 flex-shrink-0 self-start mt-0.5">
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

            {/* 分类树模式：章节目录 */}
            {browseMode === 'chapter' && !selectedChapter && (
              <div className="py-1">
                {chapters.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-slate-400">
                    {icd11Loading ? '数据加载中…' : '暂无章节数据'}
                  </div>
                ) : (
                  chapters.map((ch, idx) => (
                    <button
                      key={ch}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSelectedChapter(ch);
                        setActiveIndex(0);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full px-3 py-1.5 text-left text-sm border-b border-slate-50 last:border-b-0 flex items-center justify-between ${
                        idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-slate-700 truncate">{ch}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 transform -rotate-90 flex-shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}

            {/* 分类树模式：章节内条目列表 */}
            {browseMode === 'chapter' && selectedChapter && (
              <>
                {chapterEntries.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-slate-400">
                    该章节暂无诊断条目
                  </div>
                ) : (
                  chapterEntries.map((group, idx) => (
                    <button
                      key={group.primaryEntry.key}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectGroup(group)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full px-3 py-2 text-left text-sm border-b border-slate-100 last:border-b-0 flex items-center gap-2 ${
                        idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                      title={formatDualCodeDisplay(group.name, group.icd10Code, group.icd11Code)}
                    >
                      <span className="flex-1 whitespace-normal break-words text-slate-800 min-w-0">
                        {group.name}
                      </span>
                      <span className="flex items-center gap-1.5 flex-shrink-0 self-start mt-0.5">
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
                  ))
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* 诊断条目列表（带操作按钮） */}
      {enableNumbering && items.length > 0 && (
        <div className="mt-2 border border-slate-300 rounded-md overflow-x-visible overflow-y-hidden">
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
                              <span className="flex-1 whitespace-normal break-words text-slate-800 min-w-0">{group.name}</span>
                              <span className="flex items-center gap-1.5 flex-shrink-0 self-start mt-0.5">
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
                <div className="flex items-start gap-2 px-3 py-2 text-sm min-w-0 w-full">
                  <span
                    className={`flex-shrink-0 w-6 text-xs font-medium pt-0.5 ${
                      item.isPrimary ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    {index + 1}.
                  </span>
                  <div
                    className={`flex-1 min-w-0 break-words whitespace-normal leading-relaxed ${
                      item.isSuspected ? 'text-slate-500' : 'text-slate-800'
                    }`}
                    title={item.isSuspected
                      ? `疑似：${formatDiagnosisDisplay(item.text, item.icdCode)}`
                      : formatDiagnosisDisplay(item.text, item.icdCode)}
                  >
                    {item.isSuspected
                      ? `疑似：${formatDiagnosisDisplay(item.text, item.icdCode)}`
                      : formatDiagnosisDisplay(item.text, item.icdCode)}
                  </div>
                  <div className="flex items-center gap-0.5 flex-shrink-0 self-start pt-0.5">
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
        className="w-full mt-2 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        placeholder="已选诊断（可手动编辑）"
      />
    </div>
  );
};
