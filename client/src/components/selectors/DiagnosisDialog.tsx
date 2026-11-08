import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Search, ChevronDown, Plus, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  COMBO_DIAGNOSIS_CATEGORIES,
  PSYCHIATRY_COMBO_CATEGORIES,
  GENERAL_COMBO_CATEGORIES,
  DIAGNOSIS_COMBO_OPTIONS,
} from '@client/src/data/diagnosis-combo';
import type { ComboDiagnosisCategory } from '@client/src/data/diagnosis-combo';
import {
  searchIcd,
  loadIcd10,
  getIcdChapters,
  getIcdByChapter,
} from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
import { logger } from '@lark-apaas/client-toolkit/logger';

// ============ 类型定义 ============

export interface DiagnosisDialogItem {
  id: string;
  name: string;
  icd10?: string;
  icd11?: string;
  category?: string;
  isParent?: boolean;
}

interface DiagnosisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  multiple?: boolean;
  value?: DiagnosisDialogItem[];
  onConfirm: (items: DiagnosisDialogItem[]) => void;
  allowCustom?: boolean;
  title?: string;
}

type TabType = 'psychiatry' | 'general';

// ============ 工具函数 ============

/** 从 combo 生成诊断条目 */
function comboToItem(
  key: string,
  categoryName: string,
): DiagnosisDialogItem | null {
  const combo = DIAGNOSIS_COMBO_OPTIONS[key];
  if (!combo) return null;
  return {
    id: `combo:${key}`,
    name: combo.baseName,
    icd10: combo.icd10,
    icd11: combo.icd11,
    category: categoryName,
    isParent: true,
  };
}

/** 从 ICD entry 生成诊断条目 */
function icdToItem(entry: IcdEntry): DiagnosisDialogItem {
  return {
    id: entry.key,
    name: entry.name,
    icd10: entry.version === 'ICD-10' ? entry.code : undefined,
    icd11: entry.version === 'ICD-11' ? entry.code : undefined,
    category: entry.chapter,
    isParent: false,
  };
}

// combo key → 分类名 Map（懒初始化）
let comboCategoryMap: Map<string, string> | null = null;

function getComboCategoryMap(): Map<string, string> {
  if (comboCategoryMap) return comboCategoryMap;
  const map = new Map<string, string>();
  for (const cat of COMBO_DIAGNOSIS_CATEGORIES) {
    for (const key of cat.keys) {
      map.set(key, cat.name);
    }
  }
  comboCategoryMap = map;
  return map;
}

/** 搜索 combo baseName / 别名，返回匹配的诊断条目 */
function searchCombo(keyword: string, limit = 50): DiagnosisDialogItem[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  const categoryMap = getComboCategoryMap();
  const results: DiagnosisDialogItem[] = [];
  for (const [key, combo] of Object.entries(DIAGNOSIS_COMBO_OPTIONS)) {
    const baseName = combo.baseName || '';
    const aliases = combo.aliases || [];
    const nameMatch = baseName.toLowerCase().includes(kw);
    const aliasMatch = aliases.some((a: string) => a.toLowerCase().includes(kw));
    if (!nameMatch && !aliasMatch) continue;
    const categoryName = categoryMap.get(key) || '';
    const item = comboToItem(key, categoryName);
    if (item) results.push(item);
    if (results.length >= limit) break;
  }
  return results;
}

// ============ 主组件 ============

export function DiagnosisDialog(props: DiagnosisDialogProps) {
  const {
    open,
    onOpenChange,
    multiple = true,
    value = [],
    onConfirm,
    allowCustom = true,
    title = '选择诊断',
  } = props;

  const [tab, setTab] = useState<TabType>('psychiatry');
  const [keyword, setKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<DiagnosisDialogItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(
    new Set(),
  );
  const [icdChapters, setIcdChapters] = useState<string[]>([]);
  const [chapterItems, setChapterItems] = useState<
    Record<string, DiagnosisDialogItem[]>
  >({});
  const [selected, setSelected] = useState<DiagnosisDialogItem[]>([]);

  // 自定义诊断输入
  const [customName, setCustomName] = useState('');
  const [customIcd10, setCustomIcd10] = useState('');
  const [customIcd11, setCustomIcd11] = useState('');

  const searchTimerRef = useRef<number | null>(null);

  // 打开时初始化
  useEffect(() => {
    if (open) {
      setSelected(value ? [...value] : []);
      setKeyword('');
      setSearchResults([]);
      setTab('psychiatry');
      setExpandedCats(new Set());
      setExpandedChapters(new Set());
      setCustomName('');
      setCustomIcd10('');
      setCustomIcd11('');
      void loadIcd10();
    }
  }, [open, value]);

  // 加载 ICD-10 章节列表
  useEffect(() => {
    if (open && tab === 'general') {
      const loadChapters = async () => {
        try {
          await loadIcd10();
          const chapters = getIcdChapters('ICD-10');
          setIcdChapters(chapters);
        } catch (err) {
          logger.error('加载ICD章节失败', err);
        }
      };
      void loadChapters();
    }
  }, [open, tab]);

  // 防抖搜索
  const handleSearch = useCallback(
    (kw: string) => {
      setKeyword(kw);
      const trimmed = kw.trim();

      if (searchTimerRef.current) {
        window.clearTimeout(searchTimerRef.current);
        searchTimerRef.current = null;
      }

      if (!trimmed) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      searchTimerRef.current = window.setTimeout(() => {
        try {
          const icdEntries = searchIcd(trimmed, { limit: 50, version: 'all' });
          const icdItems = icdEntries.map(icdToItem);
          const comboItems = searchCombo(trimmed, 30);
          const seenIds = new Set<string>();
          const merged: DiagnosisDialogItem[] = [];
          for (const item of comboItems) {
            if (seenIds.has(item.id)) continue;
            seenIds.add(item.id);
            merged.push(item);
          }
          for (const item of icdItems) {
            if (seenIds.has(item.id)) continue;
            seenIds.add(item.id);
            merged.push(item);
            if (merged.length >= 60) break;
          }
          setSearchResults(merged);
        } catch (err) {
          logger.error('诊断搜索失败', err);
          setSearchResults([]);
        }
        setIsSearching(false);
      }, 200);
    },
    [],
  );

  // 精神科分类列表
  const psychiatryCategories = PSYCHIATRY_COMBO_CATEGORIES;

  // 全科分类列表
  const generalCategories = GENERAL_COMBO_CATEGORIES;

  // 搜索态时不分页签，统一展示结果
  const isSearchingMode = keyword.trim().length > 0;

  // 切换分类展开/收起
  const toggleCategory = (name: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  // 切换 ICD 章节展开/收起（懒加载）
  const toggleChapter = (chapter: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapter)) {
        next.delete(chapter);
      } else {
        next.add(chapter);
        // 懒加载章节条目
        if (!chapterItems[chapter]) {
          try {
            const entries = getIcdByChapter(chapter, 'ICD-10', 300);
            setChapterItems((prevItems) => ({
              ...prevItems,
              [chapter]: entries.map(icdToItem),
            }));
          } catch (err) {
            logger.error('加载章节失败', err);
          }
        }
      }
      return next;
    });
  };

  // 判断条目是否已选
  const isSelected = (id: string) => selected.some((s) => s.id === id);

  // 切换选中状态
  const toggleItem = (item: DiagnosisDialogItem) => {
    setSelected((prev) => {
      const exists = prev.some((s) => s.id === item.id);
      if (exists) {
        return prev.filter((s) => s.id !== item.id);
      }
      if (multiple) {
        return [...prev, item];
      }
      return [item];
    });
  };

  // 添加自定义诊断
  const handleAddCustom = () => {
    if (!customName.trim()) return;
    const customItem: DiagnosisDialogItem = {
      id: `custom:${Date.now()}`,
      name: customName.trim(),
      icd10: customIcd10.trim() || undefined,
      icd11: customIcd11.trim() || undefined,
      category: '自定义',
      isParent: false,
    };
    setSelected((prev) => {
      if (prev.some((s) => s.id === customItem.id)) return prev;
      return [...prev, customItem];
    });
    setCustomName('');
    setCustomIcd10('');
    setCustomIcd11('');
  };

  // 清空已选
  const handleClear = () => {
    setSelected([]);
  };

  // 取消
  const handleCancel = () => {
    onOpenChange(false);
  };

  // 确定
  const handleConfirm = () => {
    onConfirm(selected);
    onOpenChange(false);
  };

  // 渲染分类条目列表
  const renderCategoryItems = (category: ComboDiagnosisCategory) => {
    const items: DiagnosisDialogItem[] = [];
    for (const key of category.keys) {
      const item = comboToItem(key, category.name);
      if (item) items.push(item);
    }
    return items.map((item) => (
      <div
        key={item.id}
        onClick={() => toggleItem(item)}
        className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-slate-50 ${
          isSelected(item.id) ? 'bg-blue-50/60' : ''
        }`}
      >
        <Checkbox checked={isSelected(item.id)} onCheckedChange={() => toggleItem(item)} />
        <span
          className={`flex-1 truncate ${
            isSelected(item.id) ? 'font-medium text-primary' : 'text-slate-800'
          }`}
        >
          {item.name}
        </span>
        {item.icd10 && (
          <span className="shrink-0 text-xs text-slate-400">{item.icd10}</span>
        )}
      </div>
    ));
  };

  // 渲染搜索结果列表
  const renderSearchResults = () => {
    if (isSearching) {
      return (
        <div className="flex items-center justify-center py-12 text-sm text-slate-400">
          搜索中...
        </div>
      );
    }
    if (searchResults.length === 0) {
      return (
        <div className="flex items-center justify-center py-12 text-sm text-slate-400">
          未找到匹配的诊断
        </div>
      );
    }
    return searchResults.map((item) => (
      <div
        key={item.id}
        onClick={() => toggleItem(item)}
        className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-slate-50 ${
          isSelected(item.id) ? 'bg-blue-50/60' : ''
        }`}
      >
        <Checkbox checked={isSelected(item.id)} onCheckedChange={() => toggleItem(item)} />
        <span
          className={`flex-1 truncate ${
            isSelected(item.id) ? 'font-medium text-primary' : 'text-slate-800'
          }`}
        >
          {item.name}
        </span>
        <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
          {item.icd10 && <span>{item.icd10}</span>}
          {item.icd11 && <span className="text-slate-300">{item.icd11}</span>}
        </div>
      </div>
    ));
  };

  // 渲染分类折叠区（精神科 / 全科）
  const renderCategoryList = (categories: ComboDiagnosisCategory[]) => (
    <div className="divide-y divide-slate-100">
      {categories.map((category) => {
        const isExpanded = expandedCats.has(category.name);
        return (
          <div key={category.name} className="last:border-b">
            <button
              type="button"
              onClick={() => toggleCategory(category.name)}
              className="flex w-full items-center justify-between bg-slate-50/50 px-4 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100/70"
            >
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-slate-700">
                  {category.name}
                </span>
                <span className="text-xs font-normal text-slate-400">
                  ({category.keys.length})
                </span>
              </span>
              <ChevronDown
                className={`size-4 text-slate-400 transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isExpanded && (
              <div className="divide-y divide-slate-50">
                {renderCategoryItems(category)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  // 渲染全科 ICD 章节列表
  const renderGeneralChapters = () => {
    if (icdChapters.length === 0) {
      return (
        <div className="flex items-center justify-center py-12 text-sm text-slate-400">
          加载中...
        </div>
      );
    }
    return (
      <div className="divide-y divide-slate-100">
        {icdChapters.map((chapter) => {
          const isExpanded = expandedChapters.has(chapter);
          const items = chapterItems[chapter] ?? [];
          return (
            <div key={chapter} className="last:border-b">
              <button
                type="button"
                onClick={() => toggleChapter(chapter)}
                className="flex w-full items-center justify-between bg-slate-50/50 px-4 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100/70"
              >
                <span className="text-[13px] font-semibold text-slate-700">
                  {chapter}
                </span>
                <ChevronDown
                  className={`size-4 text-slate-400 transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isExpanded && (
                <div className="divide-y divide-slate-50">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => toggleItem(item)}
                      className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-slate-50 ${
                        isSelected(item.id) ? 'bg-blue-50/60' : ''
                      }`}
                    >
                      <Checkbox
                        checked={isSelected(item.id)}
                        onCheckedChange={() => toggleItem(item)}
                      />
                      <span
                        className={`flex-1 truncate ${
                          isSelected(item.id)
                            ? 'font-medium text-primary'
                            : 'text-slate-800'
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.icd10 && (
                        <span className="shrink-0 text-xs text-slate-400">
                          {item.icd10}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // 当前展示内容
  const content = useMemo(() => {
    if (isSearchingMode) {
      return renderSearchResults();
    }
    if (tab === 'psychiatry') {
      return renderCategoryList(psychiatryCategories);
    }
    // 全科页签：显示 ICD-10 章节
    return renderGeneralChapters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isSearchingMode,
    tab,
    searchResults,
    isSearching,
    expandedCats,
    expandedChapters,
    chapterItems,
    icdChapters,
    selected,
  ]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[80vh] w-[720px] max-w-[720px] flex-col gap-0 p-0"
        showCloseButton={false}
      >
        {/* 标题栏 */}
        <DialogHeader className="border-b border-slate-100 px-6 py-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-semibold">
              {title}
            </DialogTitle>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="关闭"
            >
              <X className="size-4" />
            </button>
          </div>
        </DialogHeader>

        {/* 搜索框 */}
        <div className="border-b border-slate-100 px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={keyword}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="搜索疾病名称 / ICD 编码 / 别名"
              className="pl-9"
              autoFocus
            />
          </div>
        </div>

        {/* 页签 */}
        <div className="flex border-b border-slate-100 px-6">
          <button
            type="button"
            onClick={() => setTab('psychiatry')}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === 'psychiatry'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            精神科
          </button>
          <button
            type="button"
            onClick={() => setTab('general')}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === 'general'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            全科
          </button>
        </div>

        {/* 分类/搜索结果列表（可滚动） */}
        <div className="max-h-[400px] flex-1 overflow-y-auto">{content}</div>

        {/* 自定义诊断区 */}
        {allowCustom && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-3">
            <div className="flex items-center gap-2">
              <Input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="自定义诊断名称"
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddCustom();
                }}
              />
              <Input
                value={customIcd10}
                onChange={(e) => setCustomIcd10(e.target.value)}
                placeholder="ICD-10"
                className="w-24"
              />
              <Input
                value={customIcd11}
                onChange={(e) => setCustomIcd11(e.target.value)}
                placeholder="ICD-11"
                className="w-24"
              />
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={handleAddCustom}
                disabled={!customName.trim()}
              >
                <Plus className="size-4" />
                添加
              </Button>
            </div>
          </div>
        )}

        {/* 底部操作栏 */}
        <DialogFooter className="border-t border-slate-100 px-6 py-3">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                已选 <span className="font-medium text-primary">{selected.length}</span> 项
              </span>
              {selected.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  className="h-auto px-2 py-1 text-xs text-slate-500 hover:text-slate-700"
                >
                  清空
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={handleCancel}
              >
                取消
              </Button>
              <Button type="button" variant="default" size="default" onClick={handleConfirm}>
                确定
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
