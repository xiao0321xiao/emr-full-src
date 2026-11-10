import { useState, useMemo, useEffect, useRef, useCallback, useTransition, useDeferredValue } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Building2, Pill, QrCode, Search, ChevronDown, ListChecks } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { SCALE_CATEGORIES, SCALE_LIST_FOR_EXAM, scales, type ScaleForExam } from '@client/src/data/scales';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import CategoryTabs from '@client/src/components/CategoryTabs';
import CategoryTabsSkeleton from '@client/src/components/CategoryTabsSkeleton';
import ScaleCard from '@client/src/components/ScaleCard';
import ScaleCardSkeleton from '@client/src/components/ScaleCardSkeleton';
import AnnouncementBanner from '@client/src/components/AnnouncementBanner';
import { Button } from '@client/src/components/ui/button';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import HisLoginDialog from '@client/src/components/HisLoginDialog';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';

const BATCH_SIZE = 50;

const HomePage = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [debouncedSearchKeyword, setDebouncedSearchKeyword] = useState<string>('');
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [showBatchDialog, setShowBatchDialog] = useState(false);
  const [showHospitalLogin, setShowHospitalLogin] = useState(false);
  const [selectedScales, setSelectedScales] = useState<string[]>([]);
  const [batchSelectedScales, setBatchSelectedScales] = useState<string[]>([]);
  const [batchCategory, setBatchCategory] = useState<string>('all');
  const [expandedBatchCategories, setExpandedBatchCategories] = useState<Set<string>>(new Set());
  const [qrCategory, setQrCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const [expandedQrCategories, setExpandedQrCategories] = useState<Set<string>>(new Set());
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isPending, startTransition] = useTransition();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // 首帧优化：让浏览器先绘制骨架屏，再执行数据计算与卡片渲染
  useEffect(() => {
    // 用 requestIdleCallback 或 setTimeout 推迟到下一帧后再显示真实内容
    // 确保骨架屏能被先绘制出来，避免白屏
    const handle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setIsInitializing(false))
      : window.setTimeout(() => setIsInitializing(false), 0);
    return () => {
      if (window.requestIdleCallback) {
        window.cancelIdleCallback(handle as number);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  // 搜索防抖：300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(() => {
        setDebouncedSearchKeyword(searchKeyword);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  // 分类简介生成（用于 EXTRA 量表，原 scales 量表有自己的 briefIntro）
  const buildBriefIntro = (scale: ScaleForExam): string => {
    const cat = SCALE_CATEGORIES.find((c) => c.key === scale.category);
    return `专业心理测评量表，用于评估${cat?.name ?? '心理健康'}相关状态，帮助您了解自身心理状况。`;
  };

  // 将 ScaleForExam 转为卡片展示所需的轻量对象
  // 对于 scales 中已有的量表，保留原 total 和 briefIntro；EXTRA 量表构造最小展示对象
  const displayScales = useMemo(() => {
    return SCALE_LIST_FOR_EXAM.map((s) => {
      const fullScale = scales[s.key];
      if (fullScale) {
        return {
          key: fullScale.key,
          name: fullScale.name,
          category: fullScale.category,
          total: fullScale.total,
          briefIntro: fullScale.briefIntro,
          coverImage: fullScale.coverImage,
        };
      }
      return {
        key: s.key,
        name: s.name,
        category: s.category,
        total: 20,
        briefIntro: buildBriefIntro(s),
        coverImage: s.coverImage ?? '',
      };
    });
  }, []);

  // 展示所有在 SCALE_LIST_FOR_EXAM 中有量表的分类（覆盖 21 个全部分类），并在最前面加"全部"
  const validCategories = useMemo(() => {
    const scaleCategories = new Set(displayScales.map((s) => s.category));
    const filtered = SCALE_CATEGORIES.filter((cat) => scaleCategories.has(cat.key));
    return [{ key: 'all', name: '全部' }, ...filtered];
  }, [displayScales]);

  // 确保当前分类有效，否则回退到"全部"
  const effectiveCategory = useMemo(() => {
    if (validCategories.some((c) => c.key === activeCategory)) {
      return activeCategory;
    }
    return 'all';
  }, [activeCategory, validCategories]);

  // 将搜索关键词延迟处理，避免输入时阻塞 UI
  const deferredKeyword = useDeferredValue(debouncedSearchKeyword);

  // 按搜索关键词过滤（搜索时忽略分类，直接在所有量表中搜索；匹配名称或别名）
  const filteredScales = useMemo(() => {
    const keyword = deferredKeyword.trim().toLowerCase();
    if (!keyword) {
      return effectiveCategory === 'all'
        ? displayScales
        : displayScales.filter((s) => s.category === effectiveCategory);
    }

    const isAbbrKeyword = /^[a-z][a-z0-9-]{1,8}$/.test(keyword);

    const scored = displayScales
      .map((s) => {
        const nameLower = s.name.toLowerCase();
        let score = 0;

        // 1. 名称中括号内缩写精确匹配（优先级最高）
        const bracketMatch = s.name.match(/[（(]([A-Za-z0-9\-]+)[)）]/);
        if (bracketMatch && bracketMatch[1].toLowerCase() === keyword) {
          score += 100;
        }

        // 2. 名称包含关键词
        if (nameLower.includes(keyword)) {
          // 关键词在开头或紧随括号后，加分
          if (nameLower.startsWith(keyword)) score += 50;
          else score += 30;
        }

        // 3. 别名匹配
        const examItem = SCALE_LIST_FOR_EXAM.find((item) => item.key === s.key);
        if (examItem?.aliases) {
          for (const alias of examItem.aliases) {
            const aliasLower = alias.toLowerCase();
            if (aliasLower === keyword) {
              score += 80; // 别名精确匹配
              break;
            }
            if (isAbbrKeyword) {
              // 缩写搜索时：别名中作为独立单词出现才算匹配（避免SDS匹配到SDSS）
              const wordRegex = new RegExp(
                `(^|[^a-z0-9])${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`,
                'i',
              );
              if (wordRegex.test(alias)) {
                score += 20;
                break;
              }
            } else if (aliasLower.includes(keyword)) {
              score += 10;
              break;
            }
          }
        }

        // 4. key 精确匹配
        if (s.key.toLowerCase() === keyword) score += 60;

        return { scale: s, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.scale);

    return scored;
  }, [displayScales, effectiveCategory, deferredKeyword]);

  // 切换分类或搜索结果变化时，重置可见数量
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [effectiveCategory, deferredKeyword]);

  // 当前可见的量表列表
  const visibleScales = useMemo(() => {
    return filteredScales.slice(0, visibleCount);
  }, [filteredScales, visibleCount]);

  const hasMore = visibleCount < filteredScales.length;
  const isSearchDebouncing = searchKeyword !== debouncedSearchKeyword;
  const isListLoading = isInitializing || isPending || (searchKeyword.length > 0 && deferredKeyword !== debouncedSearchKeyword);

  // 无限滚动：监听底部 sentinel 元素
  useEffect(() => {
    if (!hasMore) return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredScales.length));
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, filteredScales.length]);

  const toggleQrCategoryExpand = useCallback((catKey: string) => {
    setExpandedQrCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catKey)) {
        next.delete(catKey);
      } else {
        next.add(catKey);
      }
      return next;
    });
  }, []);

  const qrFilteredScales = useMemo(() => {
    return qrCategory === 'all' || qrCategory === ''
      ? displayScales
      : displayScales.filter((s) => s.category === qrCategory);
  }, [qrCategory, displayScales]);

  const activeCategoryName = useMemo(() =>
    validCategories.find((c) => c.key === effectiveCategory)?.name ?? '全部'
  , [validCategories, effectiveCategory]);
  const isSearching = searchKeyword.trim().length > 0;

  // 二维码弹窗用的纯分类列表（不含"全部"，弹窗里单独有全部按钮）
  const qrCategories = useMemo(
    () => validCategories.filter((c) => c.key !== 'all'),
    [validCategories],
  );

  const toggleScale = (key: string, checked: boolean) => {
    setSelectedScales((prev) =>
      checked ? [...prev, key] : prev.filter((k) => k !== key),
    );
  };

  const toggleCategoryAll = (categoryKey: string, checked: boolean) => {
    const catScales = displayScales.filter((s) => s.category === categoryKey).map((s) => s.key);
    setSelectedScales((prev) => {
      if (checked) {
        const merged = new Set(prev);
        catScales.forEach((k) => merged.add(k));
        return Array.from(merged);
      } else {
        return prev.filter((k) => !catScales.includes(k));
      }
    });
  };

  // 多量表同时测相关状态
  const toggleBatchScale = (key: string, checked: boolean) => {
    setBatchSelectedScales((prev) =>
      checked ? [...prev, key] : prev.filter((k) => k !== key),
    );
  };

  const toggleBatchCategoryAll = (categoryKey: string, checked: boolean) => {
    const catScales = displayScales.filter((s) => s.category === categoryKey).map((s) => s.key);
    setBatchSelectedScales((prev) => {
      if (checked) {
        const merged = new Set(prev);
        catScales.forEach((k) => merged.add(k));
        return Array.from(merged);
      } else {
        return prev.filter((k) => !catScales.includes(k));
      }
    });
  };

  const toggleBatchCategoryExpand = useCallback((catKey: string) => {
    setExpandedBatchCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catKey)) {
        next.delete(catKey);
      } else {
        next.add(catKey);
      }
      return next;
    });
  }, []);

  const batchFilteredScales = useMemo(() => {
    return batchCategory === 'all' || batchCategory === ''
      ? displayScales
      : displayScales.filter((s) => s.category === batchCategory);
  }, [batchCategory, displayScales]);

  const handleOpenBatch = () => {
    setBatchSelectedScales([]);
    setBatchCategory('all');
    setExpandedBatchCategories(new Set());
    setShowBatchDialog(true);
  };

  const handleStartBatchAssessment = () => {
    if (batchSelectedScales.length === 0) return;
    const firstScale = batchSelectedScales[0];
    setShowBatchDialog(false);
    navigate(`/assessment/${firstScale}?batch=${encodeURIComponent(batchSelectedScales.join(','))}`);
  };

  const batchQrUrl = selectedScales.length > 0
    ? resolveAppUrl(`/clinic/assessment-task?scales=${encodeURIComponent(selectedScales.join(','))}`)
    : '';

  const handleOpenQr = () => {
    setSelectedScales([]);
    setQrCategory('all');
    setExpandedQrCategories(new Set());
    setShowQrDialog(true);
  };

  const { isAuthenticated } = useHisAuth();

  const handleHospitalClick = () => {
    if (isAuthenticated) {
      navigate('/hospital');
    } else {
      setShowHospitalLogin(true);
    }
  };

  const handleHospitalLoginSuccess = () => {
    navigate('/hospital');
  };

  return (
    <div className="flex-1">
      <AnnouncementBanner />
        {/* 搜索框 */}
      <div className="bg-white border-b border-gray-200 pt-4 pb-2">
        <div className="max-w-[960px] mx-auto px-4 md:px-6">
          <div className="relative max-w-xl mx-auto md:mx-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718096]" />
            <Input
              type="text"
              placeholder="搜索量表名称，如：抑郁、焦虑、SDS"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="pl-10 h-10 rounded-lg bg-[#f7fafc] border-gray-200 focus:border-[#3182ce] focus:ring-[#3182ce]/20"
            />
          </div>
          <div className="max-w-xl mx-auto md:mx-0 mt-2 flex items-center justify-between">
            <span className="text-sm text-[#718096]">
              {isInitializing ? '加载中...' : `共 ${filteredScales.length} 个量表`}
            </span>
            {(isSearchDebouncing || isPending) && (
              <span className="text-sm text-[#3182ce]">搜索中...</span>
            )}
          </div>
        </div>
      </div>

      {isInitializing ? (
        <CategoryTabsSkeleton count={Math.min(validCategories.length, 8)} />
      ) : (
        <CategoryTabs
          activeKey={effectiveCategory}
          onChange={(key) => {
            startTransition(() => setActiveCategory(key));
          }}
          categories={validCategories}
        />
      )}

      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6">
          {/* 功能入口区 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Link
            to="/smart-select"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#2b6cb0] to-[#3182ce] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <div>
                <div className="font-bold text-base">症状自测</div>
                <div className="text-xs text-white/80">智能推荐量表组合</div>
              </div>
            </div>
          </Link>
          <Link
            to="/encyclopedia"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#38a169] to-[#48bb78] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="font-bold text-base">精神疾病百科</div>
                <div className="text-xs text-white/80">40+疾病科普知识</div>
              </div>
            </div>
          </Link>
          <Link
            to="/medication"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#dd6b20] to-[#ed8936] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Pill size={20} />
              </div>
              <div>
                <div className="font-bold text-base">药物手册</div>
                <div className="text-xs text-white/80">精神科用药参考</div>
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleHospitalClick}
            className="w-full text-left rounded-xl p-4 bg-gradient-to-br from-[#1a365d] to-[#2c5282] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <div className="font-bold text-base">医院系统</div>
                <div className="text-xs text-white/80">HIS/EMR/LIS/PACS 全系统导航</div>
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-bold text-[#1a202c] tracking-tight">
            {isSearching ? `搜索结果（${filteredScales.length}）` : `${activeCategoryName}测评`}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenBatch}
            >
              <ListChecks className="w-4 h-4 mr-1" />
              多量表同时测
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenQr}
            >
              <QrCode className="w-4 h-4 mr-1" />
              批量测评二维码
            </Button>
          </div>
        </div>

        {isListLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: Math.min(6, visibleCount) }).map((_, i) => (
              <ScaleCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredScales.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleScales.map((scale) => (
                <ScaleCard key={scale.key} scale={scale} />
              ))}
            </div>
            {hasMore ? (
              <div ref={sentinelRef} className="flex items-center justify-center py-8 text-sm text-[#718096]">
                已加载 {visibleCount} / 共 {filteredScales.length} 个量表，向下滚动加载更多...
              </div>
            ) : filteredScales.length > BATCH_SIZE ? (
              <div className="text-center py-4 text-sm text-[#718096]">
                已加载全部 {filteredScales.length} 个量表
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
            <svg
              className="w-16 h-16 mb-3 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-base">{isSearching ? '未找到相关量表' : '暂无测评量表'}</p>
          </div>
        )}
      </main>

      {/* 多量表同时测弹窗 */}
      <Dialog open={showBatchDialog} onOpenChange={setShowBatchDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-blue-600" />
              多量表同时测评
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col gap-3">
            {/* 分类筛选 */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={batchCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setBatchCategory('all')}
              >
                全部
              </Button>
              {qrCategories.map((cat) => (
                <Button
                  key={cat.key}
                  size="sm"
                  variant={batchCategory === cat.key ? 'default' : 'outline'}
                  onClick={() => setBatchCategory(cat.key)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
            {/* 量表列表 */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
              {batchCategory === 'all'
                ? qrCategories.map((cat) => {
                    const catScales = displayScales.filter((s) => s.category === cat.key);
                    const allChecked = catScales.every((s) => batchSelectedScales.includes(s.key));
                    const isExpanded = expandedBatchCategories.has(cat.key);
                    return (
                      <div key={cat.key} className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleBatchCategoryExpand(cat.key)}
                          className="w-full flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                        >
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 transition-transform flex-shrink-0 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                          <Checkbox
                            id={`batch-cat-${cat.key}`}
                            checked={allChecked}
                            onCheckedChange={(v) => {
                              toggleBatchCategoryAll(cat.key, !!v);
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <label
                            htmlFor={`batch-cat-${cat.key}`}
                            className="text-sm font-medium text-slate-700 cursor-pointer flex-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {cat.name}（{catScales.length}个）
                          </label>
                        </button>
                        {isExpanded && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-0.5 p-2">
                            {catScales.map((scale) => (
                              <div key={scale.key} className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded">
                                <Checkbox
                                  id={`batch-scale-${scale.key}`}
                                  checked={batchSelectedScales.includes(scale.key)}
                                  onCheckedChange={(v) => toggleBatchScale(scale.key, !!v)}
                                />
                                <label
                                  htmlFor={`batch-scale-${scale.key}`}
                                  className="text-sm text-slate-600 cursor-pointer flex-1 break-words leading-snug"
                                >
                                  {scale.name}
                                </label>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                : batchFilteredScales.map((scale) => (
                    <div key={scale.key} className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded">
                      <Checkbox
                        id={`batch-scale-${scale.key}`}
                        checked={batchSelectedScales.includes(scale.key)}
                        onCheckedChange={(v) => toggleBatchScale(scale.key, !!v)}
                      />
                      <label
                        htmlFor={`batch-scale-${scale.key}`}
                        className="text-sm text-slate-700 cursor-pointer flex-1 break-words leading-snug"
                      >
                        {scale.name}
                      </label>
                    </div>
                  ))}
            </div>
            {/* 底部操作 */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <span className="text-sm text-slate-500">
                已选 <span className="font-bold text-blue-600">{batchSelectedScales.length}</span> 个量表
              </span>
              <Button
                onClick={handleStartBatchAssessment}
                disabled={batchSelectedScales.length === 0}
                className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              >
                开始测评
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 批量测评二维码弹窗 */}
      <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              批量测评二维码
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-4">
            {/* 左侧：量表选择 */}
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="flex flex-wrap gap-2 mb-3">
                <Button
                  size="sm"
                  variant={qrCategory === 'all' ? 'default' : 'outline'}
                  onClick={() => setQrCategory('all')}
                >
                  全部
                </Button>
                {qrCategories.map((cat) => (
                  <Button
                    key={cat.key}
                    size="sm"
                    variant={qrCategory === cat.key ? 'default' : 'outline'}
                    onClick={() => setQrCategory(cat.key)}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
              <div className="space-y-2">
                {qrCategory === 'all'
                  ? qrCategories.map((cat) => {
                      const catScales = displayScales.filter((s) => s.category === cat.key);
                      const allChecked = catScales.every((s) => selectedScales.includes(s.key));
                      const isExpanded = expandedQrCategories.has(cat.key);
                      return (
                        <div key={cat.key} className="border border-slate-200 rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleQrCategoryExpand(cat.key)}
                            className="w-full flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                          >
                            <ChevronDown
                              className={`w-4 h-4 text-slate-500 transition-transform flex-shrink-0 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                            <Checkbox
                              id={`cat-${cat.key}`}
                              checked={allChecked}
                              onCheckedChange={(v) => {
                                toggleCategoryAll(cat.key, !!v);
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <label
                              htmlFor={`cat-${cat.key}`}
                              className="text-sm font-medium text-slate-700 cursor-pointer flex-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {cat.name}（{catScales.length}个）
                            </label>
                          </button>
                          {isExpanded && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-0.5 p-2">
                              {catScales.map((scale) => (
                                <div key={scale.key} className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded">
                                  <Checkbox
                                    id={`qr-scale-${scale.key}`}
                                    checked={selectedScales.includes(scale.key)}
                                    onCheckedChange={(v) => toggleScale(scale.key, !!v)}
                                  />
                                  <label
                                    htmlFor={`qr-scale-${scale.key}`}
                                    className="text-sm text-slate-600 cursor-pointer flex-1 break-words leading-snug"
                                  >
                                    {scale.name}
                                  </label>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  : qrFilteredScales.map((scale) => (
                      <div key={scale.key} className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded">
                        <Checkbox
                          id={`qr-scale-${scale.key}`}
                          checked={selectedScales.includes(scale.key)}
                          onCheckedChange={(v) => toggleScale(scale.key, !!v)}
                        />
                        <label
                          htmlFor={`qr-scale-${scale.key}`}
                          className="text-sm text-slate-700 cursor-pointer flex-1 break-words leading-snug"
                        >
                          {scale.name}
                        </label>
                      </div>
                    ))}
              </div>
            </div>
            {/* 右侧：二维码预览 */}
            <div className="md:w-64 flex-shrink-0 flex flex-col items-center justify-start pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 md:pl-4">
              <div className="text-sm text-slate-500 mb-3 text-center">
                已选 <span className="font-bold text-blue-600">{selectedScales.length}</span> 个量表
              </div>
              {selectedScales.length > 0 ? (
                <div className="bg-white p-4 rounded-lg border border-slate-200">
                  <QRCodeCanvas
                    value={batchQrUrl}
                    size={180}
                    level="M"
                    includeMargin={false}
                  />
                </div>
              ) : (
                <div className="w-[180px] h-[180px] bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-sm">
                  请选择量表
                </div>
              )}
              <p className="text-xs text-slate-400 mt-3 text-center">
                扫码后依次完成选中量表测评
              </p>
            </div>
          </div>
        </DialogContent>
        </Dialog>

      {/* 医院系统登录弹窗 */}
      <HisLoginDialog
        open={showHospitalLogin}
        onOpenChange={setShowHospitalLogin}
        redirectTo="/hospital"
        onSuccess={handleHospitalLoginSuccess}
      />
    </div>
  );
};

export default HomePage;
