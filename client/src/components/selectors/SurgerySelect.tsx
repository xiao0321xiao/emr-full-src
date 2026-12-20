import { useState, useMemo, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';
import {
  searchSurgeries,
  loadSurgeryIcd9,
  loadSurgeryIcd10Pcs,
  getSurgeryIcd9Status,
  getSurgeryIcd10PcsStatus,
  getIcd9Data,
  getIcd10PcsData,
} from '@client/src/data/surgery-search';
import type { SurgeryEntry } from '@client/src/data/surgery-search';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Search, Check, Grid3X3 } from 'lucide-react';

interface SurgerySelectProps {
  value: string | string[];
  onChange: (item: SurgeryItem | SurgeryItem[]) => void;
  multiple?: boolean;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  /** 按章节过滤 */
  chapterFilter?: string;
  /** 是否显示"查看全部"按钮，弹窗形式 */
  enableModal?: boolean;
}

const GRADE_COLORS: Record<string, string> = {
  '一级': 'bg-green-50 text-green-700',
  '二级': 'bg-blue-50 text-blue-700',
  '三级': 'bg-amber-50 text-amber-700',
  '四级': 'bg-red-50 text-red-700',
};

/**
 * 将 SurgeryEntry 转换为 SurgeryItem（兼容旧值类型）
 */
function entryToItem(entry: SurgeryEntry): SurgeryItem {
  return {
    id: entry.key,
    name: entry.name,
    icd9Code: entry.code,
    chapter: entry.chapter || '',
    chapterCode: '',
    system: entry.system,
    grade: (entry.grade as '一级' | '二级' | '三级' | '四级') || '一级',
    price: entry.price,
    aliases: [],
  };
}

export function SurgerySelect({
  value,
  onChange,
  multiple = false,
  placeholder = '请选择手术/术式',
  width,
  disabled,
  allowCreate = true,
  onCreate,
  chapterFilter,
  enableModal = true,
}: SurgerySelectProps) {
  // 加载状态（用于显示加载提示）
  const [loading, setLoading] = useState(true);

  // 组件 mount 时预加载 ICD-9-CM-3（主要使用的库）
  useEffect(() => {
    let mounted = true;
    void loadSurgeryIcd9().then(() => {
      if (mounted) {
        setLoading(false);
        // 立即更新 dataTick 以触发 baseItems 重算，避免 loading 已变 false 但列表仍为空
        setDataTick((t) => t + 1);
      }
    });
    // ICD-10-PCS 后台静默加载
    void loadSurgeryIcd10Pcs();
    return () => {
      mounted = false;
    };
  }, []);

  const [dataTick, setDataTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const s9 = getSurgeryIcd9Status();
      const s10 = getSurgeryIcd10PcsStatus();
      if (s9.loaded || s10.loaded) {
        setDataTick((t) => t + 1);
      }
      if (s9.loaded && s10.loaded) {
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, []);

  // 全量 ICD-9-CM-3 作为基础数据（懒加载完成后从缓存取）
  const baseItems = useMemo(() => {
    void dataTick;
    const icd9Data = getIcd9Data();
    const items = icd9Data.map((entry) => entryToItem(entry));
    if (chapterFilter) {
      return items.filter((item) => item.chapter === chapterFilter);
    }
    return items.slice(0, 500);
  }, [chapterFilter, dataTick]);

  const [customItems, setCustomItems] = useState<SurgeryItem[]>([]);

  // 搜索结果（懒加载 + 搜索）
  const [searchKeyword, setSearchKeyword] = useState('');
  const searchResults = useMemo(() => {
    if (!searchKeyword.trim()) return [] as SurgeryEntry[];
    return searchSurgeries(searchKeyword, {
      limit: 50,
      system: 'all',
    });
  }, [searchKeyword]);

  // 将搜索结果转为 SurgeryItem 列表
  const searchResultItems = useMemo(() => {
    return searchResults.map((entry) => entryToItem(entry));
  }, [searchResults]);

  // 合并展示用的 items：
  // - 有关键词时：搜索结果 + 自定义项
  // - 无关键词时：精选目录 + 自定义项（保留原有快速浏览体验）
  // 始终确保当前选中项在列表中（避免 baseItems 只有前500条导致回显失败）
  const items = useMemo(() => {
    let base: SurgeryItem[];
    if (searchKeyword.trim()) {
      base = [...searchResultItems, ...customItems];
    } else {
      base = [...baseItems, ...customItems];
    }
    // 补全选中项
    const values = Array.isArray(value) ? value : value ? [value as string] : [];
    if (values.length > 0) {
      const existingKeys = new Set(base.map((it) => it.id));
      const missing = values.filter((v) => !existingKeys.has(v));
      if (missing.length > 0) {
        const icd9Data = getIcd9Data();
        const icd10Data = getIcd10PcsData();
        const allEntries = [...icd9Data, ...icd10Data];
        for (const v of missing) {
          const entry = allEntries.find((e) => e.key === v);
          if (entry) base.push(entryToItem(entry));
        }
      }
    }
    return base;
  }, [searchKeyword, searchResultItems, baseItems, customItems, value]);

  const handleSearch = useCallback((kw: string) => {
    setSearchKeyword(kw);
  }, []);

  // ===== 弹窗模式状态 =====
  const [modalOpen, setModalOpen] = useState(false);
  const [modalChapter, setModalChapter] = useState<string>('全部');
  const [modalSearch, setModalSearch] = useState('');
  const [modalSelected, setModalSelected] = useState<SurgeryItem[]>([]);
  const modalListRef = useRef<HTMLDivElement>(null);

  // 弹窗章节 tabs 使用全量 ICD-9-CM-3 的章节
  const chapterTabs = useMemo(() => {
    void dataTick;
    const icd9Data = getIcd9Data();
    const chapterSet = new Set<string>();
    for (const entry of icd9Data) {
      if (entry.chapter) chapterSet.add(entry.chapter);
    }
    const chapters = Array.from(chapterSet).sort();
    return ['全部', ...chapters];
  }, [dataTick]);

  // 弹窗模式下的搜索结果
  const modalSearchResults = useMemo(() => {
    const kw = modalSearch.trim();
    if (!kw) return [] as SurgeryEntry[];
    return searchSurgeries(kw, { limit: 200, system: 'all' });
  }, [modalSearch]);

  // 弹窗模式下的列表：
  // - 有搜索关键词 → 搜索结果（两体系混合）
  // - 无搜索关键词 → 全量ICD-9-CM-3 + 章节筛选（限制 500 条）
  const modalFilteredItems = useMemo(() => {
    const kw = modalSearch.trim();
    if (kw) {
      return modalSearchResults.map((entry) => entryToItem(entry));
    }
    void dataTick;
    const icd9Data = getIcd9Data();
    let filtered = icd9Data;
    if (modalChapter !== '全部') {
      filtered = icd9Data.filter((e) => e.chapter === modalChapter);
    }
    return filtered.slice(0, 500).map((entry) => entryToItem(entry));
  }, [modalSearch, modalSearchResults, modalChapter, dataTick]);

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const handleOpenModal = () => {
    // 从 value 中找出已选中的 item（从全量数据匹配）
    const selectedMap = new Map<string, SurgeryItem>();
    void dataTick;
    const allEntries = [...getIcd9Data(), ...getIcd10PcsData()];
    for (const entry of allEntries) {
      if (valueArr.includes(entry.key)) {
        selectedMap.set(entry.key, entryToItem(entry));
      }
    }
    for (const it of customItems) {
      if (valueArr.includes(it.id)) selectedMap.set(it.id, it);
    }
    // 剩余未匹配的（可能是老格式 id）
    const remaining = valueArr.filter((v) => !selectedMap.has(v));
    if (remaining.length > 0 && searchResults.length > 0) {
      for (const entry of searchResults) {
        if (remaining.includes(entry.key)) {
          selectedMap.set(entry.key, entryToItem(entry));
        }
      }
    }
    setModalSelected(Array.from(selectedMap.values()));
    setModalChapter('全部');
    setModalSearch('');
    setModalOpen(true);
  };

  const isModalSelected = (id: string) => {
    return modalSelected.some((si) => si.id === id);
  };

  // 弹窗列表滚动边界处理：滚到顶/底时阻止滚动穿透到外层页面


  const toggleModalItem = (item: SurgeryItem) => {
    setModalSelected((prev) => {
      const exists = prev.some((si) => si.id === item.id);
      if (exists) {
        return prev.filter((si) => si.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const handleModalConfirm = () => {
    if (multiple) {
      (onChange as (items: SurgeryItem[]) => void)(modalSelected);
    } else if (modalSelected.length > 0) {
      (onChange as (item: SurgeryItem) => void)(modalSelected[0]);
    }
    setModalOpen(false);
  };

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
      return;
    }
    const newItem: SurgeryItem = {
      id: `custom_surgery_${Date.now()}`,
      name: keyword,
      icd9Code: 'CUSTOM',
      chapter: '自定义',
      chapterCode: '',
      system: '自定义',
      grade: '一级',
      aliases: [],
    };
    setCustomItems((prev) => [...prev, newItem]);

    if (multiple) {
      const currentItems = items.filter((it) => valueArr.includes(it.id));
      (onChange as (items: SurgeryItem[]) => void)([...currentItems, newItem]);
    } else {
      (onChange as (item: SurgeryItem) => void)(newItem);
    }
  };

  const renderItem = (item: SurgeryItem, selected: boolean) => (
    <div className="flex items-center justify-between gap-2">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium flex items-center gap-2">
          {multiple && (
            <span
              className={
                selected
                  ? 'w-4 h-4 rounded border-2 border-blue-500 bg-blue-500 flex items-center justify-center text-white text-xs flex-shrink-0'
                  : 'w-4 h-4 rounded border-2 border-slate-300 flex-shrink-0'
              }
            >
              {selected ? '✓' : ''}
            </span>
          )}
          <span className="truncate">{item.name}</span>
          {item.icd9Code && (
            <span className="text-xs text-slate-400 font-normal flex-shrink-0">
              ({item.icd9Code})
            </span>
          )}
        </div>
        <div className="text-xs text-slate-500 ml-6">
          {item.system}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {item.grade && (
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${
              GRADE_COLORS[item.grade] || 'bg-slate-50 text-slate-600'
            }`}
          >
            {item.grade}
          </span>
        )}
        {item.price !== undefined && item.price > 0 && (
          <span className="text-sm font-medium text-amber-600">
            ¥{item.price.toFixed(0)}
          </span>
        )}
      </div>
    </div>
  );

  const icd9Status = getSurgeryIcd9Status();
  const icd10PcsStatus = getSurgeryIcd10PcsStatus();
  const isLoading = loading || (!icd9Status.loaded && icd9Status.loading);
  const emptyText = isLoading
    ? '加载中...'
    : !icd9Status.loaded && icd9Status.error
      ? '数据加载失败'
      : '无匹配手术';

  const renderSelectedLabel = useCallback((item: SurgeryItem): ReactNode => {
    return (
      <span className="truncate">
        {item.name}
        {item.icd9Code && <span className="text-slate-400 ml-1 text-xs">({item.icd9Code})</span>}
      </span>
    );
  }, []);

  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1 min-w-0">
        <SearchableSelect<SurgeryItem>
          items={items}
          value={value}
          onChange={(v) => onChange(v as SurgeryItem | SurgeryItem[])}
          searchKeys={['name', 'icd9Code', 'system', 'chapter']}
          labelKey="name"
          valueKey="id"
          multiple={multiple}
          loading={isLoading}
          placeholder={isLoading ? '加载中...' : placeholder}
          allowCreate={allowCreate}
          onCreate={handleCreate}
          width={width}
          disabled={disabled}
          emptyText={emptyText}
          createText={(kw) => `新建手术：${kw}`}
          renderItem={renderItem}
          renderSelectedLabel={renderSelectedLabel}
          onSearch={handleSearch}
          disableClientFilter={true}
          onOpenChange={(open) => {
            if (open) {
              // 打开下拉时确保数据正在加载（已加载/加载中则复用缓存 promise）
              const status = getSurgeryIcd9Status();
              if (!status.loaded) {
                void loadSurgeryIcd9().then(() => {
                  setLoading(false);
                  setDataTick((t) => t + 1);
                });
              }
            }
          }}
        />
        {(icd9Status.loaded || icd10PcsStatus.loaded) && (
          <div className="text-[11px] text-slate-400 mt-1 px-1">
            已接入：
            {icd9Status.loaded && `ICD-9-CM-3 ${icd9Status.count.toLocaleString()} 条`}
            {icd9Status.loaded && icd10PcsStatus.loaded && ' / '}
            {icd10PcsStatus.loaded &&
              `ICD-10-PCS ${icd10PcsStatus.count.toLocaleString()} 条`}
          </div>
        )}
      </div>
      {enableModal && multiple && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpenModal}
          disabled={disabled}
          className="flex-shrink-0 h-9"
        >
          <Grid3X3 size={14} className="mr-1.5" />
          查看全部
        </Button>
      )}

      {/* 弹窗形式 - 按章节分类 */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[70vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b border-slate-200">
            <DialogTitle className="text-lg">选择手术/术式</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {/* 章节分类标签栏（仅 ICD-9-CM-3 章节） */}
            <div className="flex gap-1 mb-3 overflow-x-auto pb-1 -mx-1 px-1">
              {chapterTabs.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setModalChapter(ch)}
                  className={`flex-shrink-0 px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    modalChapter === ch
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            {/* 搜索框 */}
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                placeholder="搜索手术名称或编码（支持 ICD-9-CM-3 + ICD-10-PCS）..."
                className="pl-9"
              />
            </div>

            {/* 项目列表 - 多选勾选 */}
            <div
              ref={modalListRef}
              className="max-h-[40vh] overflow-y-auto overflow-x-hidden border border-slate-200 rounded-md overscroll-contain"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {isLoading && modalFilteredItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  加载中...
                </div>
              ) : modalFilteredItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  无匹配手术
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
                        <div className="text-sm font-medium text-slate-800">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.system}
                          {item.chapter && ` · ${item.chapter}`}
                        </div>
                      </div>
                      {item.grade && (
                        <span
                          className={`text-[11px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${
                            GRADE_COLORS[item.grade] || 'bg-slate-50 text-slate-600'
                          }`}
                        >
                          {item.grade}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <DialogFooter className="px-6 py-3 border-t border-slate-200">
            <div className="flex-1 text-sm text-slate-500">
              已选{' '}
              <span className="font-semibold text-blue-600">
                {modalSelected.length}
              </span>{' '}
              项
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

export default SurgerySelect;
