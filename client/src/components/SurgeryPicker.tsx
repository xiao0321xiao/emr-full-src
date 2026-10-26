import { useState, useMemo, useEffect, useCallback, useRef, memo } from 'react';
import { X, Search, Check, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@client/src/components/ui/tabs';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { ScrollArea } from '@client/src/components/ui/scroll-area';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  loadSurgeryData,
  searchSurgeries,
  getChapterList,
  type SurgeryEntry,
  type SurgeryCodeSystem,
} from '@client/src/data/surgery-loader';

export interface SurgeryPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (items: SurgeryEntry[]) => void;
  defaultSystem?: SurgeryCodeSystem;
  title?: string;
  mode?: 'single' | 'multiple';
  selectedCodes?: string[];
}

const ROW_HEIGHT = 56;
const BUFFER_ROWS = 30;

export function SurgeryPicker({
  open,
  onClose,
  onSelect,
  defaultSystem = 'icd9cm3',
  title = '选择手术',
  mode = 'single',
  selectedCodes = [],
}: SurgeryPickerProps) {
  const [system, setSystem] = useState<SurgeryCodeSystem>(defaultSystem);
  const [keyword, setKeyword] = useState('');
  const [activeChapter, setActiveChapter] = useState<string>('');
  const [data, setData] = useState<SurgeryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [selected, setSelected] = useState<Map<string, SurgeryEntry>>(new Map());
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const prevOpenRef = useRef(open);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const setScrollContainer = useCallback((el: HTMLDivElement | null) => {
    scrollContainerRef.current = el;
    if (!el) {
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
      return;
    }
    setViewportHeight(el.clientHeight);
    resizeObserverRef.current = new ResizeObserver(() => {
      if (el.clientHeight > 0) setViewportHeight(el.clientHeight);
    });
    resizeObserverRef.current.observe(el);
  }, []);

  // 打开弹窗时重置状态、加载默认体系数据
  // 仅在 open 从 false→true 的上升沿重置 UI 状态，避免 selectedCodes
  // 引用变化（父组件 inline 数组）导致 system 被意外重置回 defaultSystem
  useEffect(() => {
    const wasClosed = !prevOpenRef.current;
    const justOpened = wasClosed && open;

    if (justOpened) {
      setSystem(defaultSystem);
      setKeyword('');
      setActiveChapter('');
      setError(null);
      setRetryKey(0);
    }

    // 同步外部已选编码（打开时或已选列表变化时均更新）
    if (open) {
      if (mode === 'multiple' && selectedCodes.length > 0) {
        const initial = new Map<string, SurgeryEntry>();
        for (const code of selectedCodes) {
          initial.set(code, { code, name: '', system: defaultSystem });
        }
        setSelected(initial);
      } else if (justOpened) {
        setSelected(new Map());
      }
    }

    prevOpenRef.current = open;
  }, [open, defaultSystem, mode, selectedCodes]);

  // 切换体系时加载数据
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        const result = await loadSurgeryData(system);
        if (!cancelled) {
          setData(result);
          // 数据加载完成后默认选中第一章（一次性设置，避免循环）
          const chapters = getChapterList(result);
          setActiveChapter(chapters.length > 0 ? chapters[0].chapter : '');
          // 补全已选项的名称等信息
          setSelected((prev) => {
            if (prev.size === 0) return prev;
            const next = new Map(prev);
            for (const entry of result) {
              if (next.has(entry.code)) {
                next.set(entry.code, entry);
              }
            }
            return next;
          });
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : '加载失败';
          setError(msg);
          logger.error('加载手术数据失败', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, system, retryKey]);

  const chapterList = useMemo(() => getChapterList(data), [data]);

  // 过滤结果：关键词搜索 > 章节筛选（全量，不做条数截断）
  const displayItems = useMemo<SurgeryEntry[]>(() => {
    if (data.length === 0) return [];

    if (keyword.trim()) {
      return searchSurgeries(data, keyword, Infinity);
    }

    if (activeChapter) {
      return data.filter((item) => item.chapter === activeChapter);
    }

    // 无筛选时显示第一条章节的内容
    if (chapterList.length > 0) {
      const firstChapter = chapterList[0].chapter;
      return data.filter((item) => item.chapter === firstChapter);
    }

    return data.slice();
  }, [data, keyword, activeChapter, chapterList]);

  // 当前展示章节（用于左侧高亮：有 activeChapter 用它，否则回退到第一章）
  const displayChapter = useMemo(() => {
    if (activeChapter) return activeChapter;
    if (chapterList.length > 0) return chapterList[0].chapter;
    return '';
  }, [activeChapter, chapterList]);

  const handleToggleItem = useCallback(
    (item: SurgeryEntry) => {
      if (mode === 'single') {
        setSelected(new Map([[item.code, item]]));
      } else {
        setSelected((prev) => {
          const next = new Map(prev);
          if (next.has(item.code)) {
            next.delete(item.code);
          } else {
            next.set(item.code, item);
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
    (item: SurgeryEntry) => {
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

  // 虚拟滚动：监听容器高度变化（通过 callback ref 设置，确保元素挂载即测量）
  // （原 useEffect 已迁移到 setScrollContainer callback ref 中，此处保留空位避免行数变化过大）

  // 数据切换时重置滚动位置
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, [system, keyword, activeChapter]);

  // 虚拟滚动可见范围计算
  const { startIndex, endIndex, topPadding, bottomPadding } = useMemo(() => {
    const total = displayItems.length;
    if (total === 0 || viewportHeight === 0) {
      return { startIndex: 0, endIndex: 0, topPadding: 0, bottomPadding: 0 };
    }
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
    const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT) + BUFFER_ROWS * 2;
    const end = Math.min(total, start + visibleCount);
    return {
      startIndex: start,
      endIndex: end,
      topPadding: start * ROW_HEIGHT,
      bottomPadding: (total - end) * ROW_HEIGHT,
    };
  }, [displayItems.length, scrollTop, viewportHeight]);

  const visibleItems = useMemo(
    () => displayItems.slice(startIndex, endIndex),
    [displayItems, startIndex, endIndex],
  );

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>): void => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const systemLabel =
    system === 'icd9cm3' ? '手术编码 ICD-9-CM-3 国临版' : '手术编码 ICD-10-PCS';

  const currentChapterItemsCount = displayChapter
    ? chapterList.find((c) => c.chapter === displayChapter)?.count ?? 0
    : 0;

  return (
    <Dialog open={open} onOpenChange={(openVal) => !openVal && onClose()}>
      <DialogContent className="max-w-4xl w-[92vw] max-h-[85vh] min-h-[60vh] flex flex-col p-0 gap-0" showCloseButton={false}>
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

        {/* 编码体系切换 */}
        <div className="px-5 py-3 border-b border-slate-100 flex-shrink-0">
          <Tabs
            value={system}
            onValueChange={(v) => setSystem(v as SurgeryCodeSystem)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="icd9cm3">手术编码 ICD-9-CM-3 国临版</TabsTrigger>
              <TabsTrigger value="icd10pcs">手术编码 ICD-10-PCS</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* 搜索框 */}
        <div className="px-5 py-3 border-b border-slate-100 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={`搜索${systemLabel}编码、名称${system === 'icd9cm3' ? '或拼音首字母' : ''}`}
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
                          displayChapter === ch.chapter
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
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            <div className="px-4 py-2 text-xs text-slate-500 border-b border-slate-100 flex items-center justify-between">
              <span>
                {keyword.trim()
                  ? `搜索结果：共 ${displayItems.length} 条`
                  : displayChapter
                    ? `${displayChapter}：${currentChapterItemsCount} 条`
                    : '结果'}
              </span>
              {mode === 'multiple' && selected.size > 0 && (
                <span className="text-blue-600">已选 {selected.size} 项</span>
              )}
            </div>

            <div
              ref={setScrollContainer}
              className="flex-1 min-h-0 overflow-y-auto"
              onScroll={handleScroll}
            >
              {loading && data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Loader2 size={28} className="animate-spin mb-3" />
                  <span className="text-sm">加载{systemLabel}数据中...</span>
                  {system === 'icd10pcs' && (
                    <span className="text-xs mt-1">
                      共约 7.9 万条数据，首次加载约需几秒
                    </span>
                  )}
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
                <div style={{ paddingTop: topPadding, paddingBottom: bottomPadding }}>
                  {visibleItems.map((item) => {
                    const isSelected = selected.has(item.code);
                    return (
                      <SurgeryRow
                        key={`${item.system}-${item.code}`}
                        item={item}
                        mode={mode}
                        isSelected={isSelected}
                        onRowClick={handleRowClick}
                        onToggle={handleToggleItem}
                      />
                    );
                  })}
                </div>
              )}
            </div>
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

export default SurgeryPicker;

interface SurgeryRowProps {
  item: SurgeryEntry;
  mode: 'single' | 'multiple';
  isSelected: boolean;
  onRowClick: (item: SurgeryEntry) => void;
  onToggle: (item: SurgeryEntry) => void;
}

const SurgeryRow = memo(function SurgeryRow({
  item,
  mode,
  isSelected,
  onRowClick,
  onToggle,
}: SurgeryRowProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (mode === 'single' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onRowClick(item);
    }
  };

  return (
    <div
      onClick={() => onRowClick(item)}
      role={mode === 'single' ? 'button' : undefined}
      tabIndex={mode === 'single' ? 0 : undefined}
      onKeyDown={handleKeyDown}
      style={{ height: ROW_HEIGHT }}
      className={`flex items-start gap-3 px-4 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${
        isSelected
          ? 'bg-blue-50/60'
          : 'hover:bg-slate-50'
      }`}
    >
      {mode === 'multiple' && (
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggle(item)}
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
              {item.level}
            </Badge>
          )}
        </div>
        {item.nameEn && item.nameEn !== item.name && (
          <div className="text-xs text-slate-400 mt-0.5 truncate">
            {item.nameEn}
          </div>
        )}
        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
          {item.category && <span>{item.category}</span>}
          {item.bodySystem && <span>· {item.bodySystem}</span>}
          {item.rootOperation && item.rootOperation !== item.category && (
            <span>· {item.rootOperation}</span>
          )}
        </div>
      </div>
      {mode === 'single' && isSelected && (
        <Check size={16} className="text-blue-600 flex-shrink-0" />
      )}
    </div>
  );
});
