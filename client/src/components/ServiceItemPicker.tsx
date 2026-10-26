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
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  loadServiceItems,
  searchServiceItems,
  getCategoryList,
  type ServiceItem,
} from '@client/src/data/service-item-loader';

export interface ServiceItemPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: ServiceItem) => void;
  title?: string;
}

const RESULT_LIMIT = 100;
const CATEGORY_RESULT_LIMIT = 100;

export function ServiceItemPicker({
  open,
  onClose,
  onSelect,
  title = '选择医疗服务项目',
}: ServiceItemPickerProps) {
  const [keyword, setKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [data, setData] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [selectedCode, setSelectedCode] = useState<string>('');

  // 打开弹窗时重置状态、加载数据
  useEffect(() => {
    if (!open) return;
    setKeyword('');
    setActiveCategory('');
    setError(null);
    setRetryKey(0);
    setSelectedCode('');
  }, [open]);

  // 加载医疗服务项目数据
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        const result = await loadServiceItems();
        if (!cancelled) {
          setData(result);
          setActiveCategory('');
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : '加载失败';
          setError(msg);
          logger.error('加载医疗服务项目数据失败', err);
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

  const categoryList = useMemo(() => getCategoryList(data), [data]);

  // 过滤结果：关键词搜索 > 分类筛选
  const displayItems = useMemo<ServiceItem[]>(() => {
    if (data.length === 0) return [];

    if (keyword.trim()) {
      return searchServiceItems(data, keyword, RESULT_LIMIT);
    }

    if (activeCategory) {
      return data
        .filter((item) => item.category === activeCategory)
        .slice(0, CATEGORY_RESULT_LIMIT);
    }

    // 无筛选时显示第一分类的内容（避免一次渲染太多）
    if (categoryList.length > 0) {
      const firstCategory = categoryList[0].category;
      return data
        .filter((item) => item.category === firstCategory)
        .slice(0, CATEGORY_RESULT_LIMIT);
    }

    return data.slice(0, CATEGORY_RESULT_LIMIT);
  }, [data, keyword, activeCategory, categoryList]);

  // 无筛选时默认展示第一分类
  useEffect(() => {
    if (!keyword.trim() && !activeCategory && categoryList.length > 0) {
      setActiveCategory(categoryList[0].category);
    }
  }, [keyword, activeCategory, categoryList]);

  const handleRowClick = useCallback(
    (item: ServiceItem) => {
      setSelectedCode(item.code);
      onSelect(item);
      onClose();
    },
    [onSelect, onClose],
  );

  const currentCategoryItemsCount = activeCategory
    ? categoryList.find((c) => c.category === activeCategory)?.count ?? 0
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
              placeholder="搜索项目名称、分类"
              className="pl-9"
            />
          </div>
        </div>

        {/* 主体：左侧分类 + 右侧结果 */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* 左侧分类列表 */}
          {!keyword.trim() && (
            <div className="w-52 border-r border-slate-200 flex flex-col bg-slate-50/50 flex-shrink-0">
              <div className="px-3 py-2 text-xs font-medium text-slate-500 border-b border-slate-200">
                项目分类
              </div>
              <ScrollArea className="flex-1">
                {loading && data.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                    加载中...
                  </div>
                ) : (
                  <div className="py-1">
                    {categoryList.map((cat) => (
                      <button
                        key={cat.category}
                        type="button"
                        onClick={() => setActiveCategory(cat.category)}
                        className={`w-full text-left px-3 py-2 text-xs border-l-2 transition-colors ${
                          activeCategory === cat.category
                            ? 'bg-blue-50 border-l-blue-500 text-blue-700 font-medium'
                            : 'border-l-transparent text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="truncate">{cat.category}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {cat.count} 项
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
            <div className="px-4 py-2 text-xs text-slate-500 border-b border-slate-100">
              {keyword.trim()
                ? `搜索结果：共 ${Math.min(displayItems.length, RESULT_LIMIT)} 条${
                    displayItems.length >= RESULT_LIMIT ? '（已限制显示）' : ''
                  }`
                : activeCategory
                  ? `${activeCategory}：${currentCategoryItemsCount} 条${
                      displayItems.length >= CATEGORY_RESULT_LIMIT
                        ? '（仅显示前 100 条，请搜索缩小范围）'
                        : ''
                    }`
                  : '结果'}
            </div>

            <ScrollArea className="flex-1">
              {loading && data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Loader2 size={28} className="animate-spin mb-3" />
                  <span className="text-sm">加载医疗服务项目数据中...</span>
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
                    const isSelected = selectedCode === item.code;
                    return (
                      <div
                        key={item.code}
                        onClick={() => handleRowClick(item)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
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
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex-shrink-0">
                              {item.code}
                            </span>
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {item.name}
                            </span>
                            {item.unit && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-5 px-1.5 flex-shrink-0 bg-slate-100 text-slate-600"
                              >
                                {item.unit}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 mt-1 truncate">
                            {item.category}
                          </div>
                        </div>
                        {isSelected && (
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
            disabled={!selectedCode}
            onClick={() => {
              const item = data.find((it) => it.code === selectedCode);
              if (item) {
                onSelect(item);
                onClose();
              }
            }}
          >
            确认
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ServiceItemPicker;
