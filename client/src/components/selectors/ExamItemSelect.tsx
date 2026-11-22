import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { EXAM_ITEMS, EXAM_CATEGORIES, type ExamItem } from '@client/src/data/exam-items';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Search, Check, Grid3X3, Loader2 } from 'lucide-react';
import { listExamItems } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { ExamItem as SharedExamItem } from '@shared/api.interface';
import {
  loadLoincItems,
  searchLoincItems,
  type LoincItem,
} from '@client/src/data/loinc-loader';
import {
  loadRadLexItems,
  searchRadLexItems,
  extractModality,
  type RadLexItem,
} from '@client/src/data/radlex-loader';

interface ExamItemSelectProps {
  value: string[];
  onChange: (items: ExamItem[]) => void;
  typeFilter?: 'lab' | 'imaging';
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  /** 是否显示"查看全部"按钮，点击打开弹窗形式 */
  enableModal?: boolean;
}

function sharedExamToLocal(item: SharedExamItem): ExamItem {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    category: item.category,
    type: item.type,
    price: item.price,
    unit: item.unit,
    specimen: item.specimen,
    description: item.description,
    subCategory: item.subCategory,
    aliases: item.aliases,
  };
}

const SEARCH_RESULT_LIMIT = 50;
const LAZY_LOAD_KEYWORD_MIN = 2;

function loincToExamItem(item: LoincItem): ExamItem {
  const displayName = item.nameZh || item.longName;
  return {
    id: `loinc:${item.code}`,
    name: displayName,
    code: item.code,
    category: `LOINC ${item.classZh || item.loincClass}`,
    type: 'lab',
    price: 0,
    unit: item.propertyZh || '',
    specimen: item.systemZh || '',
    description: item.shortName || item.component,
    subCategory: item.classZh || item.loincClass,
    aliases: item.nameZh && item.nameZh !== item.longName ? [item.longName, item.shortName, item.component] : [item.shortName, item.component],
  };
}

function radLexToExamItem(item: RadLexItem): ExamItem {
  const modality = extractModality(item);
  return {
    id: `radlex:${item.code}`,
    name: item.longName,
    code: item.code,
    category: `影像 ${modality}`,
    type: 'imaging',
    price: 0,
    unit: '项',
    description: item.preferredName || item.partName,
    subCategory: modality,
  };
}

function isLoincItem(id: string): boolean {
  return id.startsWith('loinc:');
}

function isRadLexItem(id: string): boolean {
  return id.startsWith('radlex:');
}

function SourceTag({ id }: { id: string }): React.ReactNode {
  if (isLoincItem(id)) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700 flex-shrink-0">
        LOINC
      </span>
    );
  }
  if (isRadLexItem(id)) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-700 flex-shrink-0">
        RadLex
      </span>
    );
  }
  return null;
}

export function ExamItemSelect({
  value,
  onChange,
  typeFilter,
  placeholder = '请选择检查/检验项目',
  width,
  disabled,
  allowCreate = true,
  onCreate,
  enableModal = true,
}: ExamItemSelectProps) {
  // API 加载
  const [apiItems, setApiItems] = useState<ExamItem[] | null>(null);
  const [apiCategories, setApiCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listExamItems({});
        if (mounted) {
          const items = res.items || [];
          if (items.length > 0) {
            setApiItems(items.map(sharedExamToLocal));
            setApiCategories(res.categories || []);
          } else {
            setApiItems(null);
          }
        }
      } catch (err) {
        logger.error('加载检查项目失败，使用本地字典', err);
        if (mounted) setApiItems(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const baseItems = useMemo(() => {
    const source = apiItems && apiItems.length > 0 ? apiItems : EXAM_ITEMS;
    if (typeFilter) {
      return source.filter((item) => item.type === typeFilter);
    }
    return source;
  }, [apiItems, typeFilter]);

  const categories = useMemo(() => {
    if (apiCategories.length > 0) return apiCategories;
    return EXAM_CATEGORIES as unknown as string[];
  }, [apiCategories]);

  const [customItems, setCustomItems] = useState<ExamItem[]>([]);

  // ===== LOINC / RadLex 懒加载状态 =====
  const [loincData, setLoincData] = useState<LoincItem[]>([]);
  const [radLexData, setRadLexData] = useState<RadLexItem[]>([]);
  const [loincLoading, setLoincLoading] = useState(false);
  const [radLexLoading, setRadLexLoading] = useState(false);
  const loincLoadTriggeredRef = useRef(false);
  const radLexLoadTriggeredRef = useRef(false);

  // 触发懒加载 LOINC（搜索关键词 ≥ 2 字符时触发，仅触发一次）
  const triggerLoincLoad = () => {
    if (loincLoadTriggeredRef.current) return;
    if (typeFilter && typeFilter !== 'lab') return;
    loincLoadTriggeredRef.current = true;
    setLoincLoading(true);
    loadLoincItems()
      .then((data) => {
        setLoincData(data);
      })
      .catch((err) => {
        logger.error('加载 LOINC 数据失败', err);
        loincLoadTriggeredRef.current = false;
      })
      .finally(() => {
        setLoincLoading(false);
      });
  };

  const triggerRadLexLoad = () => {
    if (radLexLoadTriggeredRef.current) return;
    if (typeFilter && typeFilter !== 'imaging') return;
    radLexLoadTriggeredRef.current = true;
    setRadLexLoading(true);
    loadRadLexItems()
      .then((data) => {
        setRadLexData(data);
      })
      .catch((err) => {
        logger.error('加载 RadLex 数据失败', err);
        radLexLoadTriggeredRef.current = false;
      })
      .finally(() => {
        setRadLexLoading(false);
      });
  };

  // 下拉模式搜索关键词（用于 LOINC/RadLex 懒加载触发）
  const [dropdownSearch, setDropdownSearch] = useState('');
  const dropdownDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleDropdownSearch = (keyword: string) => {
    setDropdownSearch(keyword);
    if (dropdownDebounceRef.current) {
      clearTimeout(dropdownDebounceRef.current);
    }
    dropdownDebounceRef.current = setTimeout(() => {
      if (keyword.trim().length >= LAZY_LOAD_KEYWORD_MIN) {
        if (!typeFilter || typeFilter === 'lab') triggerLoincLoad();
        if (!typeFilter || typeFilter === 'imaging') triggerRadLexLoad();
      }
    }, 200);
  };

  // 下拉模式：搜索合并（本地 + LOINC + RadLex）
  // 分布：本地/API 前 20 条 + LOINC 中 20 条 + RadLex 后 10 条 = 最多 50 条
  const dropdownItems = useMemo<ExamItem[]>(() => {
    const kw = dropdownSearch.trim();
    const localItems = [...baseItems, ...customItems];
    const kwLower = kw.toLowerCase();
    const allLocalItems = kw
      ? localItems.filter((item) => {
          const nameMatch = item.name.toLowerCase().includes(kwLower);
          const codeMatch = item.code.toLowerCase().includes(kwLower);
          const categoryMatch = item.category.toLowerCase().includes(kwLower);
          const aliasMatch = (item.aliases || []).some((alias) =>
            alias.toLowerCase().includes(kwLower),
          );
          return nameMatch || codeMatch || categoryMatch || aliasMatch;
        })
      : localItems;

    if (!kw) return allLocalItems.slice(0, SEARCH_RESULT_LIMIT);

    const localPart = allLocalItems.slice(0, 20);

    // LOINC 结果（仅 lab 或不过滤时）
    let loincPart: ExamItem[] = [];
    if (
      (!typeFilter || typeFilter === 'lab') &&
      loincData.length > 0 &&
      kw.length >= LAZY_LOAD_KEYWORD_MIN
    ) {
      loincPart = searchLoincItems(loincData, kw, 20).map(loincToExamItem);
    }

    // RadLex 结果（仅 imaging 或不过滤时）
    let radLexPart: ExamItem[] = [];
    if (
      (!typeFilter || typeFilter === 'imaging') &&
      radLexData.length > 0 &&
      kw.length >= LAZY_LOAD_KEYWORD_MIN
    ) {
      radLexPart = searchRadLexItems(radLexData, kw, 10).map(radLexToExamItem);
    }

    // 按来源分组合并：本地 → LOINC → RadLex，去重
    const seen = new Set<string>();
    const merged: ExamItem[] = [];
    for (const item of localPart) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    for (const item of loincPart) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    for (const item of radLexPart) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }

    return merged.slice(0, SEARCH_RESULT_LIMIT);
  }, [baseItems, customItems, dropdownSearch, loincData, radLexData, typeFilter]);

  // 选中项（用于 onChange 回传时保持 LOINC/RadLex 项信息）
  // 表单历史数据可能存项目名（换行拼接）而非 id，因此同时建立 id 与 name 双索引做兜底回显
  const allItemMap = useMemo(() => {
    const byId = new Map<string, ExamItem>();
    const byName = new Map<string, ExamItem>();
    const indexItem = (item: ExamItem) => {
      if (!byId.has(item.id)) byId.set(item.id, item);
      if (!byName.has(item.name)) byName.set(item.name, item);
    };
    for (const item of baseItems) indexItem(item);
    for (const item of customItems) indexItem(item);
    for (const item of dropdownItems) indexItem(item);
    return { byId, byName };
  }, [baseItems, customItems, dropdownItems]);

  const resolveItem = (v: string): ExamItem | undefined =>
    allItemMap.byId.get(v) || allItemMap.byName.get(v);

  const resolveValueToId = (v: string): string => resolveItem(v)?.id ?? v;

  const handleDropdownChange = (selected: ExamItem[]) => {
    // 确保所有选中项都有完整信息（从 map 中查找，id 未命中再按名称兜底）
    const enriched = value
      .map((v) => resolveItem(v))
      .filter((it): it is ExamItem => it != null);
    // 加入本次新选中的
    const enrichedIds = new Set(enriched.map((it) => it.id));
    for (const item of selected) {
      if (!enrichedIds.has(item.id)) {
        enriched.push(item);
        enrichedIds.add(item.id);
      }
    }
    // 只保留当前 value 里的（去掉已取消的）
    const valueSet = new Set(selected.map((it) => it.id));
    onChange(enriched.filter((it) => valueSet.has(it.id)));
  };

  const standardLoading = loincLoading || radLexLoading;

  // ===== 弹窗模式状态 =====
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<string>('全部');
  const [modalSearch, setModalSearch] = useState('');
  const [modalSelected, setModalSelected] = useState<ExamItem[]>([]);
  const modalListRef = useRef<HTMLDivElement>(null);

  const categoryTabs = useMemo(() => ['全部', ...categories], [categories]);

  // 弹窗模式：搜索/分类过滤（仅本地项）
  const modalBaseFilteredItems = useMemo(() => {
    const kw = modalSearch.trim().toLowerCase();
    const base = modalCategory === '全部'
      ? baseItems
      : baseItems.filter((item) => item.category === modalCategory);
    if (!kw) return base;
    return base.filter(
      (item) =>
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw) ||
        (item.aliases || []).some((alias) =>
          alias.toLowerCase().includes(kw),
        )
    );
  }, [baseItems, modalCategory, modalSearch]);

  // 弹窗模式：LOINC / RadLex 搜索结果
  const modalStandardItems = useMemo<ExamItem[]>(() => {
    const kw = modalSearch.trim();
    if (!kw || kw.length < LAZY_LOAD_KEYWORD_MIN) return [];

    let loincResults: ExamItem[] = [];
    if (
      (!typeFilter || typeFilter === 'lab') &&
      loincData.length > 0 &&
      modalCategory === '全部'
    ) {
      loincResults = searchLoincItems(loincData, kw, SEARCH_RESULT_LIMIT).map(
        loincToExamItem,
      );
    }

    let radLexResults: ExamItem[] = [];
    if (
      (!typeFilter || typeFilter === 'imaging') &&
      radLexData.length > 0 &&
      modalCategory === '全部'
    ) {
      radLexResults = searchRadLexItems(radLexData, kw, SEARCH_RESULT_LIMIT).map(
        radLexToExamItem,
      );
    }

    return [...loincResults, ...radLexResults].slice(0, SEARCH_RESULT_LIMIT);
  }, [modalSearch, loincData, radLexData, typeFilter, modalCategory]);

  const modalFilteredItems = useMemo(() => {
    if (modalSearch.trim().length >= LAZY_LOAD_KEYWORD_MIN && modalCategory === '全部') {
      // 搜索模式：本地 + 标准编码库
      return [...modalBaseFilteredItems, ...modalStandardItems].slice(0, SEARCH_RESULT_LIMIT + 20);
    }
    return modalBaseFilteredItems;
  }, [modalBaseFilteredItems, modalStandardItems, modalSearch, modalCategory]);

  // 弹窗搜索触发懒加载
  useEffect(() => {
    if (!modalOpen) return;
    const kw = modalSearch.trim();
    if (kw.length >= LAZY_LOAD_KEYWORD_MIN) {
      if (!typeFilter || typeFilter === 'lab') triggerLoincLoad();
      if (!typeFilter || typeFilter === 'imaging') triggerRadLexLoad();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalSearch, modalOpen]);

  // 打开弹窗时同步当前已选项
  const handleOpenModal = () => {
    // value 里可能存项目名（历史数据）或 id，也可能是 LOINC/RadLex 项，分别兜底补全
    const selected: ExamItem[] = [];
    for (const v of value) {
      const existing = allItemMap.byId.get(v) || allItemMap.byName.get(v);
      if (existing) {
        selected.push(existing);
      } else if (isLoincItem(v) && loincData.length > 0) {
        const code = v.slice('loinc:'.length);
        const found = loincData.find((it) => it.code === code);
        if (found) selected.push(loincToExamItem(found));
      } else if (isRadLexItem(v) && radLexData.length > 0) {
        const code = v.slice('radlex:'.length);
        const found = radLexData.find((it) => it.code === code);
        if (found) selected.push(radLexToExamItem(found));
      }
    }
    setModalSelected(selected);
    setModalCategory('全部');
    setModalSearch('');
    setModalOpen(true);
  };

  const isModalSelected = (id: string) => {
    return modalSelected.some((si) => si.id === id);
  };

  // 弹窗列表滚动边界处理：滚到顶/底时阻止滚动穿透到外层页面


  const toggleModalItem = (item: ExamItem) => {
    setModalSelected((prev) => {
      const exists = prev.some((si) => si.id === item.id);
      if (exists) {
        return prev.filter((si) => si.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const handleModalConfirm = () => {
    onChange(modalSelected);
    setModalOpen(false);
  };

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newItem: ExamItem = {
        id: `custom_exam_${Date.now()}`,
        name: keyword,
        code: 'CUSTOM',
        category: '自定义',
        type: typeFilter || 'lab',
        price: 0,
        unit: '项',
      };
      setCustomItems((prev) => [...prev, newItem]);
      const resolved = value
        .map((v) => resolveItem(v))
        .filter((it): it is ExamItem => it != null);
      const resolvedIds = new Set(resolved.map((it) => it.id));
      const unresolvedItems = value
        .filter((v) => !resolveItem(v))
        .map((v) => ({
          id: `custom_exam_${v}`,
          name: v,
          code: 'CUSTOM',
          category: '自定义',
          type: typeFilter || 'lab',
          price: 0,
          unit: '项',
        }));
      onChange([...resolved, ...unresolvedItems.filter((it) => !resolvedIds.has(it.id)), newItem]);
    }
  };

  const displayPlaceholder = loading ? '加载中...' : placeholder;

  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1 min-w-0">
        <SearchableSelect<ExamItem>
          items={dropdownItems}
          value={value.map(resolveValueToId)}
          onChange={handleDropdownChange}
          searchKeys={['name', 'code', 'category', 'aliases']}
          labelKey="name"
          valueKey="id"
          multiple
          loading={loading || standardLoading}
          placeholder={displayPlaceholder}
          allowCreate={allowCreate}
          onCreate={handleCreate}
          width={width}
          disabled={disabled || loading}
          emptyText={standardLoading ? '正在加载标准编码库...' : '无匹配项目'}
          createText={(kw) => `新建项目：${kw}`}
          onSearch={handleDropdownSearch}
          disableClientFilter
          renderItem={(item, selected) => (
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center gap-2">
                  <span
                    className={
                      selected
                        ? 'w-4 h-4 rounded border-2 border-blue-500 bg-blue-500 flex items-center justify-center text-white text-xs flex-shrink-0'
                        : 'w-4 h-4 rounded border-2 border-slate-300 flex-shrink-0'
                    }
                  >
                    {selected ? '✓' : ''}
                  </span>
                  <span className="truncate">{item.name}</span>
                  <SourceTag id={item.id} />
                </div>
                <div className="text-xs text-slate-500 ml-6 truncate">
                  {item.category} · {item.code}
                </div>
              </div>
              <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                {item.price > 0 ? `¥${item.price.toFixed(2)}` : ''}
              </div>
            </div>
          )}
        />
        {standardLoading && (
          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-400">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>正在加载标准编码库...</span>
          </div>
        )}
      </div>
      {enableModal && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpenModal}
          disabled={disabled || loading}
          className="flex-shrink-0 h-9"
        >
          <Grid3X3 size={14} className="mr-1.5" />
          查看全部
        </Button>
      )}

      {/* 弹窗形式 - 按科室分类 */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[70vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b border-slate-200">
            <DialogTitle className="text-lg">选择检查/检验项目</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {/* 科室分类标签栏 - 横向滚动 */}
            <div className="flex gap-1 mb-3 overflow-x-auto pb-1 -mx-1 px-1">
              {categoryTabs.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setModalCategory(cat)}
                  className={`flex-shrink-0 px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    modalCategory === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* 搜索框 */}
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                placeholder="搜索项目名称或编码...（支持 LOINC / RadLex 标准编码）"
                className="pl-9"
              />
              {standardLoading && (
                <Loader2 className="absolute right-2.5 top-2.5 w-4 h-4 text-slate-400 animate-spin" />
              )}
            </div>

            {/* 项目列表 - 多选勾选 */}
            <div
              ref={modalListRef}
              className="max-h-[40vh] overflow-y-auto overflow-x-hidden border border-slate-200 rounded-md overscroll-contain"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {modalFilteredItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  {standardLoading ? '正在加载标准编码库...' : '无匹配项目'}
                </div>
              ) : (
                modalFilteredItems.map((item) => {
                  const selected = isModalSelected(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 px-3 py-2.5 border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors ${
                        selected ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                      onClick={() => toggleModalItem(item)}
                    >
                      <div
                        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                          selected
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-800 flex items-center gap-2">
                          <span className="truncate">{item.name}</span>
                          <SourceTag id={item.id} />
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {item.code} · {item.category}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                        {item.price > 0 ? `¥${item.price.toFixed(2)}` : ''}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <DialogFooter className="px-6 py-3 border-t border-slate-200">
            <div className="flex-1 text-sm text-slate-500">
              已选 <span className="font-semibold text-blue-600">{modalSelected.length}</span> 项
            </div>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              取消
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleModalConfirm}
              disabled={modalSelected.length === 0}
            >
              确认选择
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ExamItemSelect;
