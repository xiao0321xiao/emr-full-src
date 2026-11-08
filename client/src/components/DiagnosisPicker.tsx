import { useState, useMemo, useEffect, useCallback } from 'react';
import { X, Search, Check, Loader2, Plus } from 'lucide-react';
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
import { ScrollArea } from '@client/src/components/ui/scroll-area';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  loadDiagnosisData,
  searchDiagnoses,
  getChapterList,
  type DiagnosisEntry,
} from '@client/src/data/diagnosis-loader';

type DiagnosisTab = 'psych' | 'general';

const CUSTOM_DIAG_LS_KEY = 'emr-custom-diagnoses';

interface CustomDiagnosisEntry extends DiagnosisEntry {
  isCustom: true;
}

function getDiagnosisItemKey(item: DiagnosisEntry): string {
  return `${item.code}|${item.name}`;
}

function isCustomEntry(item: DiagnosisEntry): item is CustomDiagnosisEntry {
  return (item as CustomDiagnosisEntry).isCustom === true;
}

export interface DiagnosisPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (items: DiagnosisEntry[]) => void;
  title?: string;
  mode?: 'single' | 'multiple';
  selectedCodes?: string[];
}

const RESULT_LIMIT = 200;
const CHAPTER_RESULT_LIMIT = 200;

export function DiagnosisPicker({
  open,
  onClose,
  onSelect,
  title = '选择诊断',
  mode = 'single',
  selectedCodes = [],
}: DiagnosisPickerProps) {
  const [keyword, setKeyword] = useState('');
  const [activeChapter, setActiveChapter] = useState<string>('');
  const [activeTab, setActiveTab] = useState<DiagnosisTab>('psych');
  const [data, setData] = useState<DiagnosisEntry[]>([]);
  const [customDiags, setCustomDiags] = useState<CustomDiagnosisEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [selected, setSelected] = useState<Map<string, DiagnosisEntry>>(new Map());
  // 自定义诊断输入
  const [customName, setCustomName] = useState('');
  const [customCode, setCustomCode] = useState('');

  // ===== 加载自定义诊断（localStorage）=====
  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(CUSTOM_DIAG_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomDiagnosisEntry[];
        if (Array.isArray(parsed)) {
          setCustomDiags(parsed.filter((d) => d && d.code && d.name));
        }
      }
    } catch (err) {
      logger.warn('读取自定义诊断失败', err);
    }
  }, [open]);

  const saveCustomToStorage = useCallback((items: CustomDiagnosisEntry[]) => {
    try {
      localStorage.setItem(CUSTOM_DIAG_LS_KEY, JSON.stringify(items));
    } catch (err) {
      logger.warn('保存自定义诊断失败', err);
    }
  }, []);

  // 打开弹窗时重置状态、加载数据
  useEffect(() => {
    if (!open) return;
    setKeyword('');
    setActiveChapter('');
    setActiveTab('psych');
    setError(null);
    setRetryKey(0);
    setSelected(new Map());
    setCustomName('');
    setCustomCode('');
    // 同步外部已选编码（多选模式下，按 code 匹配，同一 code 下的第一个条目作为已选）
    if (mode === 'multiple' && selectedCodes.length > 0) {
      const initial = new Map<string, DiagnosisEntry>();
      for (const code of selectedCodes) {
        initial.set(code, { code, name: '', chapter: '', level: '' });
      }
      setSelected(initial);
    }
  }, [open, mode, selectedCodes]);

  // 加载 ICD-10 数据
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        const result = await loadDiagnosisData();
        if (!cancelled) {
          setData(result);
          setActiveChapter('');
          // 补全已选项的名称等信息（按 code 匹配，更新为完整条目，使用复合 key）
          setSelected((prev) => {
            if (prev.size === 0) return prev;
            const next = new Map<string, DiagnosisEntry>();
            const prevEntries = Array.from(prev.values());
            for (const entry of result) {
              const matched = prevEntries.find((p) => p.code === entry.code);
              if (matched) {
                next.set(getDiagnosisItemKey(entry), entry);
              }
            }
            // 保留未匹配到的条目（保持原 key）
            for (const entry of prevEntries) {
              const hasMatch = result.some((r) => r.code === entry.code);
              if (!hasMatch) {
                next.set(getDiagnosisItemKey(entry), entry);
              }
            }
            return next;
          });
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : '加载失败';
          setError(msg);
          logger.warn('加载诊断数据失败', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, retryKey]);

  // ===== 合并数据：自定义诊断 + 加载的 ICD 数据 =====
  const allData = useMemo<DiagnosisEntry[]>(() => {
    return [...customDiags, ...data];
  }, [customDiags, data]);

  // ===== 按 tab 过滤 =====
  const tabFilteredData = useMemo<DiagnosisEntry[]>(() => {
    return allData.filter((item) => {
      // 自定义诊断始终跟随当前 tab 匹配
      if (isCustomEntry(item)) {
        return item.tab === activeTab;
      }
      // 无 tab 字段（旧数据）默认显示在精神科
      if (!item.tab) return activeTab === 'psych';
      return item.tab === activeTab;
    });
  }, [allData, activeTab]);

  const chapterList = useMemo(
    () => getChapterList(tabFilteredData.filter((d) => !isCustomEntry(d))),
    [tabFilteredData],
  );

  // 过滤结果：关键词搜索 > 章节筛选
  const displayItems = useMemo<DiagnosisEntry[]>(() => {
    if (tabFilteredData.length === 0) return [];

    // 自定义诊断单独处理（始终显示在顶部，搜索时也按名称/编码匹配）
    const customItems = tabFilteredData.filter(isCustomEntry);

    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      const customMatches = customItems.filter(
        (item) =>
          item.name.toLowerCase().includes(kw) ||
          item.code.toLowerCase().includes(kw),
      );
      const standardItems = tabFilteredData.filter((d) => !isCustomEntry(d));
      const searchResults = searchDiagnoses(standardItems, keyword, RESULT_LIMIT);
      return [...customMatches, ...searchResults].slice(0, RESULT_LIMIT + customMatches.length);
    }

    if (activeChapter) {
      const chapterItems = tabFilteredData
        .filter((item) => !isCustomEntry(item) && item.chapter === activeChapter)
        .slice(0, CHAPTER_RESULT_LIMIT);
      // 章节浏览时，自定义诊断也显示在顶部
      return [...customItems, ...chapterItems];
    }

    // 无筛选时显示第一条章节的内容（避免一次渲染太多）
    if (chapterList.length > 0) {
      const firstChapter = chapterList[0].chapter;
      const chapterItems = tabFilteredData
        .filter((item) => !isCustomEntry(item) && item.chapter === firstChapter)
        .slice(0, CHAPTER_RESULT_LIMIT);
      return [...customItems, ...chapterItems];
    }

    return [...customItems, ...tabFilteredData.slice(0, CHAPTER_RESULT_LIMIT)];
  }, [tabFilteredData, keyword, activeChapter, chapterList]);

  // 无筛选时默认展示第一章
  useEffect(() => {
    if (!keyword.trim() && !activeChapter && chapterList.length > 0) {
      setActiveChapter(chapterList[0].chapter);
    }
  }, [keyword, activeChapter, chapterList]);

  // 切换 tab 时重置章节选择
  useEffect(() => {
    setActiveChapter('');
  }, [activeTab]);

  const handleToggleItem = useCallback(
    (item: DiagnosisEntry) => {
      const key = getDiagnosisItemKey(item);
      if (mode === 'single') {
        setSelected(new Map([[key, item]]));
      } else {
        setSelected((prev) => {
          const next = new Map(prev);
          if (next.has(key)) {
            next.delete(key);
          } else {
            next.set(key, item);
          }
          return next;
        });
      }
    },
    [mode],
  );

  const handleConfirm = useCallback(() => {
    const items = Array.from(selected.values()).filter((it) => it.name);
    onSelect(items);
    onClose();
  }, [selected, onSelect, onClose]);

  const handleRowClick = useCallback(
    (item: DiagnosisEntry) => {
      if (mode === 'single') {
        // 单选模式：点击即确认
        onSelect([item]);
        onClose();
      } else {
        handleToggleItem(item);
      }
    },
    [mode, handleToggleItem, onSelect, onClose],
  );

  // ===== 添加自定义诊断 =====
  const handleAddCustom = useCallback(() => {
    const name = customName.trim();
    if (!name) return;
    const code = customCode.trim() || 'CUSTOM';

    const newCustom: CustomDiagnosisEntry = {
      code,
      name,
      chapter: '自定义诊断',
      level: '',
      category: '自定义诊断',
      tab: activeTab,
      isParent: true,
      isCustom: true,
    };

    const key = getDiagnosisItemKey(newCustom);
    // 避免重复（同 code + name 视为同一条）
    const exists = customDiags.some((d) => getDiagnosisItemKey(d) === key);
    if (exists) {
      // 已存在则直接选中
      handleToggleItem(newCustom);
    } else {
      const next = [newCustom, ...customDiags];
      setCustomDiags(next);
      saveCustomToStorage(next);
      handleToggleItem(newCustom);
    }

    setCustomName('');
    setCustomCode('');
  }, [customName, customCode, activeTab, customDiags, saveCustomToStorage, handleToggleItem]);

  const currentChapterItemsCount = activeChapter
    ? chapterList.find((c) => c.chapter === activeChapter)?.count ?? 0
    : 0;

  const selectedCount = selected.size;

  return (
    <Dialog open={open} onOpenChange={(openVal) => !openVal && onClose()}>
      <DialogContent className="max-w-4xl w-[92vw] max-h-[85vh] min-h-[60vh] flex flex-col p-0 gap-0">
        {/* ===== Header ===== */}
        <DialogHeader className="px-5 py-3 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DialogTitle className="text-base font-semibold text-slate-800">
                {title}
              </DialogTitle>
              {mode === 'multiple' && selectedCount > 0 && (
                <Badge variant="secondary" className="bg-blue-50 text-blue-600 text-xs">
                  已选 {selectedCount} 项
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-slate-400 hover:text-slate-600"
              onClick={onClose}
              aria-label="关闭"
            >
              <X size={16} />
            </Button>
          </div>
        </DialogHeader>

        {/* ===== 搜索框 ===== */}
        <div className="px-5 py-3 border-b border-slate-100 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索 ICD-10 编码、名称"
              className="pl-9"
            />
          </div>
        </div>

        {/* ===== Tab 切换 ===== */}
        <div className="px-5 py-2 border-b border-slate-100 flex-shrink-0">
          <div className="inline-flex bg-slate-100 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('psych')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'psych'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              精神科
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'general'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              全科
            </button>
          </div>
        </div>

        {/* ===== 主体：左侧章节 + 右侧结果 ===== */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* 左侧章节列表 */}
          {!keyword.trim() && (
            <div className="w-56 border-r border-slate-200 flex flex-col bg-slate-50/50 flex-shrink-0">
              <div className="px-3 py-2 text-xs font-medium text-slate-500 border-b border-slate-200">
                章节列表
              </div>
              <ScrollArea className="flex-1">
                {loading && data.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                    加载中...
                  </div>
                ) : (
                  <div className="py-1">
                    {chapterList.map((ch) => (
                      <button
                        key={ch.chapter}
                        type="button"
                        onClick={() => setActiveChapter(ch.chapter)}
                        className={`w-full text-left px-3 py-2 text-xs border-l-2 transition-colors ${
                          activeChapter === ch.chapter
                            ? 'bg-blue-50 border-l-blue-500 text-blue-700 font-medium'
                            : 'border-l-transparent text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="truncate">{ch.chapter}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {ch.chapterCode && <span>{ch.chapterCode} · </span>}
                          {ch.count} 项
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          )}

          {/* 右侧结果列表 */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="px-4 py-2 text-xs text-slate-500 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <span>
                {keyword.trim()
                  ? `搜索结果：共 ${Math.min(displayItems.length, RESULT_LIMIT)} 条${
                      displayItems.length >= RESULT_LIMIT ? '（已限制显示）' : ''
                    }`
                  : activeChapter
                    ? `${activeChapter}：${currentChapterItemsCount} 条${
                        displayItems.length >= CHAPTER_RESULT_LIMIT
                          ? '（仅显示前 200 条，请搜索缩小范围）'
                          : ''
                      }`
                    : '结果'}
              </span>
              {mode === 'multiple' && selectedCount > 0 && (
                <span className="text-blue-600 font-medium">已选 {selectedCount} 项</span>
              )}
            </div>

            <ScrollArea className="flex-1 min-h-0">
              {loading && data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Loader2 size={28} className="animate-spin mb-3" />
                  <span className="text-sm">加载 ICD-10 数据中...</span>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <span className="text-sm text-red-500">{error}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => setRetryKey((k) => k + 1)}
                  >
                    重试
                  </Button>
                </div>
              ) : displayItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <span className="text-sm">无匹配结果</span>
                </div>
              ) : (
                <div className="py-1">
                  {displayItems.map((item) => {
                    const itemKey = getDiagnosisItemKey(item);
                    const isSelected = selected.has(itemKey);
                    const isParent = item.isParent ?? false;
                    const isCustom = isCustomEntry(item);

                    return (
                      <div
                        key={itemKey}
                        onClick={() => handleRowClick(item)}
                        role={mode === 'single' ? 'button' : undefined}
                        tabIndex={mode === 'single' ? 0 : undefined}
                        onKeyDown={(e) => {
                          if (
                            mode === 'single' &&
                            (e.key === 'Enter' || e.key === ' ')
                          ) {
                            e.preventDefault();
                            handleRowClick(item);
                          }
                        }}
                        className={`flex items-start gap-3 px-4 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${
                          isParent && !isCustom
                            ? 'bg-slate-50/70'
                            : ''
                        } ${
                          isSelected
                            ? 'bg-blue-50'
                            : 'hover:bg-slate-50'
                        } ${!isParent && !isCustom ? 'pl-10' : ''}`}
                      >
                        {mode === 'multiple' && (
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleToggleItem(item)}
                            className="mt-0.5 h-4 w-4 flex-shrink-0"
                            aria-label={`选择 ${item.name}`}
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {isParent && !isCustom && (
                              <span
                                className="text-slate-400 text-xs flex-shrink-0"
                                aria-hidden="true"
                              >
                                ▶
                              </span>
                            )}
                            <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex-shrink-0">
                              {item.code}
                            </span>
                            <span
                              className={`truncate ${
                                isParent || isCustom
                                  ? 'text-sm font-semibold text-slate-900'
                                  : 'text-sm font-medium text-slate-800'
                              }`}
                            >
                              {item.name}
                            </span>
                            {isCustom && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-5 px-1.5 flex-shrink-0 bg-amber-50 text-amber-700 border-amber-200 border"
                              >
                                自定义
                              </Badge>
                            )}
                            {item.level && !isCustom && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-5 px-1.5 flex-shrink-0 bg-slate-100 text-slate-600"
                              >
                                {item.level}级
                              </Badge>
                            )}
                          </div>
                        </div>
                        {mode === 'single' && isSelected && (
                          <Check size={16} className="text-blue-600 flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>

        {/* ===== 自定义诊断区域 ===== */}
        <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-3 flex-shrink-0">
          <div className="text-xs font-medium text-slate-500 mb-2">自定义诊断：</div>
          <div className="flex items-center gap-2">
            <Input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="疾病名称（必填）"
              className="flex-1 h-8 text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
            <Input
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="ICD 编码（选填）"
              className="w-36 h-8 text-sm font-mono"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddCustom}
              disabled={!customName.trim()}
              className="h-8"
            >
              <Plus size={14} className="mr-1" />
              添加
            </Button>
          </div>
        </div>

        {/* ===== 底部操作 ===== */}
        <DialogFooter className="px-5 py-3 border-t border-slate-200 flex-shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            取消
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleConfirm}
            disabled={mode === 'multiple' && selectedCount === 0}
          >
            确认{mode === 'multiple' && selectedCount > 0 ? `（${selectedCount}）` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DiagnosisPicker;
