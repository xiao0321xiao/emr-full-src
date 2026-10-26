import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { X, Search, Check, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  loadLoincItems,
  searchLoincItems,
  getLoincClassList,
  type LoincItem,
} from '@client/src/data/loinc-loader';
import {
  loadRadLexItems,
  searchRadLexItems,
  getRadLexModalityList,
  type RadLexItem,
} from '@client/src/data/radlex-loader';

export type LabTestPickerTab = 'loinc' | 'radlex';

export type LabTestPickerItem =
  | { source: 'loinc'; item: LoincItem }
  | { source: 'radlex'; item: RadLexItem };

export interface LabTestPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: LabTestPickerItem) => void;
  title?: string;
  defaultTab?: LabTestPickerTab;
}

const RESULT_LIMIT = 50;
const CHAPTER_RESULT_LIMIT = 50;
const SEARCH_DEBOUNCE_MS = 200;

export function LabTestPicker({
  open,
  onClose,
  onSelect,
  title = '选择检验/检查项目',
  defaultTab = 'loinc',
}: LabTestPickerProps) {
  const [activeTab, setActiveTab] = useState<LabTestPickerTab>(defaultTab);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('');

  const [loincData, setLoincData] = useState<LoincItem[]>([]);
  const [radlexData, setRadLexData] = useState<RadLexItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 打开弹窗时重置状态
  useEffect(() => {
    if (!open) return;
    setActiveTab(defaultTab);
    setKeyword('');
    setDebouncedKeyword('');
    setActiveCategory('');
    setError(null);
    setRetryKey(0);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, [open, defaultTab]);

  // 搜索防抖
  useEffect(() => {
    if (!open) return;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [keyword, open]);

  // 切换 Tab 时加载对应数据
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        if (activeTab === 'loinc') {
          if (loincData.length === 0) {
            const result = await loadLoincItems();
            if (!cancelled) {
              setLoincData(result);
              const classes = getLoincClassList(result);
              setActiveCategory(classes.length > 0 ? classes[0].loincClass : '');
            }
          } else {
            // 已有数据，确保分类选中
            const classes = getLoincClassList(loincData);
            if (classes.length > 0 && !activeCategory) {
              setActiveCategory(classes[0].loincClass);
            }
          }
        } else {
          if (radlexData.length === 0) {
            const result = await loadRadLexItems();
            if (!cancelled) {
              setRadLexData(result);
              const modalities = getRadLexModalityList(result);
              setActiveCategory(
                modalities.length > 0 ? modalities[0].modality : '',
              );
            }
          } else {
            const modalities = getRadLexModalityList(radlexData);
            if (modalities.length > 0 && !activeCategory) {
              setActiveCategory(modalities[0].modality);
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : '加载失败';
          setError(msg);
          logger.error('加载检验/检查项目数据失败', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeTab, retryKey]);

  const loincClassList = useMemo(
    () => getLoincClassList(loincData),
    [loincData],
  );

  const radlexModalityList = useMemo(
    () => getRadLexModalityList(radlexData),
    [radlexData],
  );

  // 当前分类列表（根据 activeTab 切换）
  const categoryList = useMemo(() => {
    if (activeTab === 'loinc') {
      return loincClassList.map((c) => ({
        key: c.loincClass,
        label: c.classZh || c.loincClass,
        sub: `${c.count} 项`,
        count: c.count,
      }));
    }
    return radlexModalityList.map((m) => ({
      key: m.modality,
      label: m.modality,
      sub: `${m.count} 项`,
      count: m.count,
    }));
  }, [activeTab, loincClassList, radlexModalityList]);

  // 当前数据总量
  const currentDataLength = activeTab === 'loinc'
    ? loincData.length
    : radlexData.length;

  // 过滤结果
  const displayItems = useMemo<LabTestPickerItem[]>(() => {
    if (currentDataLength === 0) return [];

    if (debouncedKeyword.trim()) {
      if (activeTab === 'loinc') {
        return searchLoincItems(loincData, debouncedKeyword, RESULT_LIMIT).map(
          (item) => ({ source: 'loinc' as const, item }),
        );
      }
      return searchRadLexItems(radlexData, debouncedKeyword, RESULT_LIMIT).map(
        (item) => ({ source: 'radlex' as const, item }),
      );
    }

    if (activeCategory) {
      if (activeTab === 'loinc') {
        return loincData
          .filter((item) => item.loincClass === activeCategory)
          .slice(0, CHAPTER_RESULT_LIMIT)
          .map((item) => ({ source: 'loinc' as const, item }));
      }
      // RadLex：按模态过滤
      return radlexData
        .filter((item) => {
          // 用同一个模态提取逻辑过滤
          const upper = item.longName.trim();
          const modPrefixes: Record<string, string[]> = {
            CT: ['CT'],
            MRI: ['MRI', 'MR'],
            'X线': ['XR', 'DX'],
            'X线摄影': ['DX'],
            'X线透视': ['RF'],
            透视: ['FL'],
            超声: ['US'],
            核医学: ['NM'],
            PET: ['PET', 'PT'],
            钼靶: ['MG'],
            血管造影: ['XA'],
            内镜: ['ES'],
            其他: ['OP'],
          };
          const prefixes = modPrefixes[activeCategory] || [];
          if (prefixes.length === 0 && activeCategory === '其他') {
            // 其他：所有没匹配上主要模态的
            const allPrefixes = ['CT', 'MRI', 'MR', 'XR', 'DX', 'RF', 'FL', 'US', 'NM', 'PET', 'PT', 'MG', 'XA', 'ES'];
            return !allPrefixes.some((p) => upper.startsWith(p + ' ') || upper.startsWith(p + '-'));
          }
          return prefixes.some(
            (p) => upper.startsWith(p + ' ') || upper.startsWith(p + '-'),
          );
        })
        .slice(0, CHAPTER_RESULT_LIMIT)
        .map((item) => ({ source: 'radlex' as const, item }));
    }

    return [];
  }, [
    activeTab,
    debouncedKeyword,
    activeCategory,
    loincData,
    radlexData,
    currentDataLength,
  ]);

  // 当前展示分类
  const displayCategory = useMemo(() => {
    if (activeCategory) return activeCategory;
    if (categoryList.length > 0) return categoryList[0].key;
    return '';
  }, [activeCategory, categoryList]);

  const currentCategoryItemsCount = useMemo(() => {
    if (!displayCategory) return 0;
    const found = categoryList.find((c) => c.key === displayCategory);
    return found?.count ?? 0;
  }, [displayCategory, categoryList]);

  const handleItemClick = useCallback(
    (entry: LabTestPickerItem) => {
      // 单选模式：点击即确认
      onSelect(entry);
      onClose();
    },
    [onSelect, onClose],
  );

  const tabLabel = activeTab === 'loinc' ? 'LOINC' : 'RadLex';
  const isSearching = debouncedKeyword.trim().length > 0;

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

        {/* Tab 切换 */}
        <div className="px-5 py-3 border-b border-slate-100 flex-shrink-0">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as LabTestPickerTab)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="loinc">检验项目（LOINC）</TabsTrigger>
              <TabsTrigger value="radlex">影像检查（RadLex）</TabsTrigger>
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
              placeholder={`搜索${tabLabel}编码、名称（中英文）`}
              className="pl-9"
            />
            {loading && keyword !== debouncedKeyword && (
              <Loader2
                size={14}
                className="absolute right-3 top-3 w-4 h-4 animate-spin text-slate-400"
              />
            )}
          </div>
        </div>

        {/* 主体：左侧分类 + 右侧结果 */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* 左侧分类列表 */}
          {!isSearching && (
            <div className="w-52 border-r border-slate-200 flex flex-col bg-slate-50/50 flex-shrink-0">
              <div className="px-3 py-2 text-xs font-medium text-slate-500 border-b border-slate-200">
                {activeTab === 'loinc' ? '分类列表' : '影像模态'}
              </div>
              <ScrollArea className="flex-1">
                {loading && currentDataLength === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                    加载中...
                  </div>
                ) : (
                  <div className="py-1">
                    {categoryList.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setActiveCategory(cat.key)}
                        className={`w-full text-left px-3 py-2 text-xs border-l-2 transition-colors ${
                          displayCategory === cat.key
                            ? 'bg-blue-50 border-l-blue-500 text-blue-700 font-medium'
                            : 'border-l-transparent text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="truncate">{cat.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {cat.sub}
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
              {isSearching
                ? `搜索结果：共 ${Math.min(displayItems.length, RESULT_LIMIT)} 条${
                    displayItems.length >= RESULT_LIMIT ? '（已限制显示）' : ''
                  }`
                : displayCategory
                  ? `${displayCategory}：${currentCategoryItemsCount} 条${
                      displayItems.length >= CHAPTER_RESULT_LIMIT
                        ? '（仅显示前 50 条，请搜索缩小范围）'
                        : ''
                    }`
                  : '结果'}
            </div>

            <ScrollArea className="flex-1">
              {loading && currentDataLength === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Loader2 size={28} className="animate-spin mb-3" />
                  <span className="text-sm">加载{tabLabel}数据中...</span>
                  {activeTab === 'loinc' && (
                    <span className="text-xs mt-1">
                      共约 10 万条数据，首次加载约需几秒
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
                <div className="py-1">
                  {displayItems.map((entry, index) => {
                    const itemKey =
                      entry.source === 'loinc'
                        ? `loinc-${entry.item.code}`
                        : `radlex-${entry.item.code}`;
                    return (
                      <div
                        key={`${itemKey}-${index}`}
                        onClick={() => handleItemClick(entry)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleItemClick(entry);
                          }
                        }}
                        className="group flex items-start gap-3 px-4 py-2.5 border-b border-slate-100 cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex-shrink-0">
                              {entry.source === 'loinc'
                                ? entry.item.code
                                : entry.item.code}
                            </span>
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {entry.source === 'loinc'
                                ? entry.item.longName
                                : entry.item.longName}
                            </span>
                          </div>
                          {entry.source === 'loinc' ? (
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 flex-wrap">
                              {entry.item.classZh && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] h-5 px-1.5 flex-shrink-0 bg-slate-100 text-slate-600"
                                >
                                  {entry.item.classZh}
                                </Badge>
                              )}
                              {entry.item.systemZh && (
                                <span>标本：{entry.item.systemZh}</span>
                              )}
                              {!entry.item.systemZh && entry.item.system && (
                                <span>标本：{entry.item.system}</span>
                              )}
                              {entry.item.scaleZh && (
                                <span>· {entry.item.scaleZh}</span>
                              )}
                              {entry.item.propertyZh && (
                                <span>· {entry.item.propertyZh}</span>
                              )}
                              {entry.item.nameZh &&
                                entry.item.nameZh !== entry.item.component && (
                                  <span className="text-slate-500">
                                    · {entry.item.nameZh}
                                  </span>
                                )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 flex-wrap">
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-5 px-1.5 flex-shrink-0 bg-slate-100 text-slate-600"
                              >
                                {displayCategory || '影像'}
                              </Badge>
                              {entry.item.partName && (
                                <span>部位：{entry.item.partName}</span>
                              )}
                              {entry.item.preferredName &&
                                entry.item.preferredName !==
                                  entry.item.longName && (
                                  <span className="text-slate-500 truncate">
                                    · {entry.item.preferredName}
                                  </span>
                                )}
                            </div>
                          )}
                        </div>
                        <Check
                          size={16}
                          className="text-blue-600 flex-shrink-0 opacity-0 group-hover:opacity-100 self-center"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default LabTestPicker;
