import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Search,
  Folder,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  docTemplates,
  type DocTemplate,
} from '@client/src/data/doc-templates';
import { getDocHistory } from '@client/src/utils/doc-storage';
import type { DocRecord } from '@shared/api.interface';

// 精神专科量表 → 心理测评助手 scaleKey 映射
// 找不到对应量表时返回 null，保持原有行为（跳空白文书）
const PSYCH_SCALE_KEY_MAP: Record<string, string | null> = {
  '汉密尔顿抑郁量表(HAMD)报告单': 'hrsd',
  '汉密尔顿焦虑量表(HAMA)报告单': 'hama',
  '阳性与阴性症状量表(PANSS)报告单': 'panss-cn',
  '社会功能缺陷筛选量表(SDSS)报告单': null, // 暂无对应 scale key
  '躁狂量表(BRMS/杨氏躁狂量表)报告单': 'brms',
  '自杀意念量表报告单': 'sioss',
};

function getAssessmentScaleKey(doc: DocTemplate): string | null {
  if (doc.cat !== '精神专科') return null;
  const key = PSYCH_SCALE_KEY_MAP[doc.name];
  if (key !== undefined) return key;
  return null;
}

interface CategoryDocListProps {
  categories?: string[];
  docIds?: number[];
  basePath: string;
  title?: string;
  showCategoryTabs?: boolean;
  emptyTip?: string;
  className?: string;
}

export default function CategoryDocList({
  categories,
  docIds,
  basePath,
  title = '文书列表',
  showCategoryTabs = true,
  emptyTip = '暂无该类文书',
  className = '',
}: CategoryDocListProps) {
  const navigate = useNavigate();

  // 初始激活分类：优先从 sessionStorage 读取（仅 showCategoryTabs 时启用持久化）
  const getInitialCat = (): string => {
    if (!showCategoryTabs) return '全部';
    try {
      const saved = typeof window !== 'undefined'
        ? sessionStorage.getItem('docCenterActiveCat')
        : null;
      return saved || '全部';
    } catch {
      return '全部';
    }
  };
  const [activeCat, setActiveCat] = useState<string>(getInitialCat);

  // activeCat 变化时写入 sessionStorage（仅 showCategoryTabs 时）
  useEffect(() => {
    if (!showCategoryTabs) return;
    try {
      sessionStorage.setItem('docCenterActiveCat', activeCat);
    } catch {
      // 忽略存储异常
    }
  }, [activeCat, showCategoryTabs]);

  const [searchText, setSearchText] = useState('');
  const [historyCounts, setHistoryCounts] = useState<Record<number, number>>({});

  const visibleDocs = useMemo(() => {
    if (docIds && docIds.length > 0) {
      return docTemplates.filter((d: DocTemplate) => docIds.includes(d.id));
    }
    if (!categories || categories.length === 0) return docTemplates;
    return docTemplates.filter((d: DocTemplate) => categories.includes(d.cat));
  }, [categories, docIds]);

  // 异步加载所有文书的历史记录数（云端优先，本地兜底）
  useEffect(() => {
    let cancelled = false;
    async function loadCounts() {
      const counts: Record<number, number> = {};
      for (const doc of visibleDocs) {
        try {
          const history = await getDocHistory(doc.id);
          if (cancelled) return;
          counts[doc.id] = history.length;
        } catch {
          counts[doc.id] = 0;
        }
      }
      if (!cancelled) setHistoryCounts(counts);
    }
    loadCounts();
    return () => { cancelled = true; };
  }, [visibleDocs]);

  const visibleCats = useMemo(() => {
    if (docIds && docIds.length > 0) {
      return Array.from(
        new Set(
          docTemplates
            .filter((d: DocTemplate) => docIds.includes(d.id))
            .map((d: DocTemplate) => d.cat)
        )
      );
    }
    if (!categories || categories.length === 0) {
      return Array.from(new Set(docTemplates.map((d: DocTemplate) => d.cat)));
    }
    return categories;
  }, [categories, docIds]);

  const filteredDocs = visibleDocs.filter((doc: DocTemplate) => {
    const matchCat = activeCat === '全部' || doc.cat === activeCat;
    const matchSearch =
      !searchText ||
      doc.name.includes(searchText) ||
      doc.desc.includes(searchText);
    return matchCat && matchSearch;
  });

  const catCounts = visibleCats.reduce(
    (acc: Record<string, number>, cat: string) => {
      acc[cat] = visibleDocs.filter((d: DocTemplate) => d.cat === cat).length;
      return acc;
    },
    {}
  );

  const hasPsychCat = visibleCats.includes('精神专科');
  const normalCats = visibleCats.filter((c: string) => c !== '精神专科');
  const tabOptions = ['全部', ...visibleCats];

  const renderCatButton = (cat: string) => {
    const count =
      cat === '全部'
        ? visibleDocs.length
        : catCounts[cat] || 0;
    if (cat !== '全部' && count === 0) return null;
    return (
      <button
        key={cat}
        onClick={() => setActiveCat(cat)}
        className={`w-full flex items-center justify-between px-2 py-2 text-sm rounded-md transition-colors ${
          activeCat === cat
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-slate-600 hover:bg-slate-50'
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {cat === '全部' ? (
            <FileText size={14} />
          ) : (
            <ChevronRight size={14} />
          )}
          <span className="truncate">{cat}</span>
        </span>
        <span className="text-xs text-slate-400 flex-shrink-0">
          {count}
        </span>
      </button>
    );
  };

  return (
    <div className={`flex flex-col md:flex-row gap-4 h-full ${className}`}>
      {showCategoryTabs && visibleCats.length > 1 && (
        <aside className="w-full md:w-52 flex-shrink-0 bg-white rounded-lg border border-slate-200 p-3 flex flex-col max-h-64 md:max-h-none overflow-y-auto">
          <div className="flex items-center gap-2 mb-3 px-2">
            <Folder size={18} className="text-blue-600" />
            <span className="font-semibold text-slate-800 text-sm">{title}</span>
            <Badge variant="secondary" className="ml-auto text-xs">
              {visibleDocs.length}
            </Badge>
          </div>
          <div className="flex-1 overflow-y-auto -mx-1">
            {/* 全部 + 普通分类 */}
            {renderCatButton('全部')}
            {normalCats.map((cat: string) => renderCatButton(cat))}

            {/* 精神科文书独立分组 */}
            {hasPsychCat && (
              <div className="mt-3 pt-2 border-t border-slate-200">
                <div className="px-2 pb-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
                  精神科文书
                </div>
                {renderCatButton('精神专科')}
              </div>
            )}
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
          {(!showCategoryTabs || visibleCats.length <= 1) && (
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <FileText size={18} className="text-blue-600" />
              {title}
              <Badge variant="secondary" className="text-xs font-normal">
                {visibleDocs.length} 份
              </Badge>
            </h2>
          )}
          <div className="relative flex-1 max-w-md ml-auto w-full sm:w-auto">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜索文书名称、用途..."
              className="pl-9"
            />
          </div>
          {showCategoryTabs && visibleCats.length > 1 && (
            <div className="text-sm text-slate-500">
              共{' '}
              <span className="font-semibold text-slate-700">
                {filteredDocs.length}
              </span>{' '}
              份文书
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto -mx-1 px-1">
          {filteredDocs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <FileText size={40} className="mb-3 opacity-50" />
              <p>{emptyTip}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredDocs.map((doc: DocTemplate) => {
                const historyCount = historyCounts[doc.id] ?? 0;
                return (
                  <Card
                    key={doc.id}
                    className="cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all group"
                    onClick={async () => {
                      try {
                        const history: DocRecord[] = await getDocHistory(doc.id);
                        if (history.length > 0) {
                          navigate(`${basePath}/${doc.id}/${history[0].id}`);
                        } else {
                          const scaleKey = getAssessmentScaleKey(doc);
                          if (scaleKey) {
                            // 精神专科量表 → 跳心理测评助手答题页
                            navigate(`/assessment/${scaleKey}`);
                          } else {
                            navigate(`${basePath}/${doc.id}/new`);
                          }
                        }
                      } catch {
                        const scaleKey = getAssessmentScaleKey(doc);
                        if (scaleKey) {
                          navigate(`/assessment/${scaleKey}`);
                        } else {
                          navigate(`${basePath}/${doc.id}/new`);
                        }
                      }
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                          <FileText size={20} className="text-blue-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-slate-800 truncate">
                            {doc.name}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {doc.cat} · #{doc.id}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 mb-3 h-8">
                        {doc.desc}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={12} />
                          {historyCount > 0
                            ? `${historyCount} 份历史`
                            : '暂无记录'}
                        </div>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            const scaleKey = getAssessmentScaleKey(doc);
                            if (scaleKey) {
                              // 精神专科量表 → 跳心理测评助手答题页
                              navigate(`/assessment/${scaleKey}`);
                            } else {
                              navigate(`${basePath}/${doc.id}/new`);
                            }
                          }}
                          className="gap-1"
                        >
                          <Plus size={14} />
                          新建
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
