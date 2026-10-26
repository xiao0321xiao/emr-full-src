import { useState, useMemo, useEffect, useCallback } from 'react';
import { X, Search, Check, Loader2 } from 'lucide-react';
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

function getDiagnosisItemKey(item: DiagnosisEntry): string {
  return `${item.code}|${item.name}`;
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
  const [data, setData] = useState<DiagnosisEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [selected, setSelected] = useState<Map<string, DiagnosisEntry>>(new Map());

  // 打开弹窗时重置状态、加载数据
  useEffect(() => {
    if (!open) return;
    setKeyword('');
    setActiveChapter('');
    setError(null);
    setRetryKey(0);
    setSelected(new Map());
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
          logger.error('加载诊断数据失败', err);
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

  const chapterList = useMemo(() => getChapterList(data), [data]);

  // 过滤结果：关键词搜索 > 章节筛选
  const displayItems = useMemo<DiagnosisEntry[]>(() => {
    if (data.length === 0) return [];

    if (keyword.trim()) {
      return searchDiagnoses(data, keyword, RESULT_LIMIT);
    }

    if (activeChapter) {
      return data
        .filter((item) => item.chapter === activeChapter)
        .slice(0, CHAPTER_RESULT_LIMIT);
    }

    // 无筛选时显示第一条章节的内容（避免一次渲染太多）
    if (chapterList.length > 0) {
      const firstChapter = chapterList[0].chapter;
      return data
        .filter((item) => item.chapter === firstChapter)
        .slice(0, CHAPTER_RESULT_LIMIT);
    }

    return data.slice(0, CHAPTER_RESULT_LIMIT);
  }, [data, keyword, activeChapter, chapterList]);

  // 无筛选时默认展示第一章
  useEffect(() => {
    if (!keyword.trim() && !activeChapter && chapterList.length > 0) {
      setActiveChapter(chapterList[0].chapter);
    }
  }, [keyword, activeChapter, chapterList]);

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

  const currentChapterItemsCount = activeChapter
    ? chapterList.find((c) => c.chapter === activeChapter)?.count ?? 0
    : 0;

  return (
    <Dialog open={open} onOpenChange={(openVal) => !openVal && onClose()}>
      <DialogContent className="max-w-4xl w-[92vw] max-h-[85vh] min-h-[60vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-5 py-3 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-semibold text-slate-800">
              {title}
            </DialogTitle>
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

        {/* 搜索框 */}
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

        {/* 主体：左侧章节 + 右侧结果 */}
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
            <div className="px-4 py-2 text-xs text-slate-500 border-b border-slate-100 flex items-center justify-between">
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
              {mode === 'multiple' && selected.size > 0 && (
                <span className="text-blue-600">已选 {selected.size} 项</span>
              )}
            </div>

            <ScrollArea className="flex-1">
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
                     return (
                       <div
                         key={itemKey}
                        onClick={() => handleRowClick(item)}
                        role={mode === 'single' ? 'button' : undefined}
                        tabIndex={mode === 'single' ? 0 : undefined}
                        onKeyDown={(e) => {
                          if (mode === 'single' && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleRowClick(item);
                          }
                        }}
                        className={`flex items-start gap-3 px-4 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50/60'
                            : 'hover:bg-slate-50'
                        }`}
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
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex-shrink-0">
                              {item.code}
                            </span>
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {item.name}
                            </span>
                            {item.level && (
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

        {/* 底部操作 */}
        <DialogFooter className="px-5 py-3 border-t border-slate-200 flex-shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            取消
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleConfirm}
            disabled={mode === 'multiple' && selected.size === 0}
          >
            确认{mode === 'multiple' ? `（${selected.size}）` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DiagnosisPicker;
