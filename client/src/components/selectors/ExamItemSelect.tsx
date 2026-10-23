import { useState, useEffect, useMemo } from 'react';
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
import { Search, Check, Grid3X3 } from 'lucide-react';
import { listExamItems } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { ExamItem as SharedExamItem } from '@shared/api.interface';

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
        const res = await listExamItems({ pageSize: 500 });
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
  const items = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  // ===== 弹窗模式状态 =====
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<string>('全部');
  const [modalSearch, setModalSearch] = useState('');
  const [modalSelected, setModalSelected] = useState<ExamItem[]>([]);

  const categoryTabs = useMemo(() => ['全部', ...categories], [categories]);

  const modalFilteredItems = useMemo(() => {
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

  // 打开弹窗时同步当前已选项
  const handleOpenModal = () => {
    const selected = items.filter((it) => value.includes(it.id));
    setModalSelected(selected);
    setModalCategory('全部');
    setModalSearch('');
    setModalOpen(true);
  };

  const isModalSelected = (id: string) => {
    return modalSelected.some((si) => si.id === id);
  };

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
      const currentItems = items.filter((it) => value.includes(it.id));
      onChange([...currentItems, newItem]);
    }
  };

  const displayPlaceholder = loading ? '加载中...' : placeholder;

  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1 min-w-0">
        <SearchableSelect<ExamItem>
          items={items}
          value={value}
          onChange={(v) => onChange(v as ExamItem[])}
          searchKeys={['name', 'code', 'category', 'aliases']}
          labelKey="name"
          valueKey="id"
          multiple
          placeholder={displayPlaceholder}
          allowCreate={allowCreate}
          onCreate={handleCreate}
          width={width}
          disabled={disabled || loading}
          emptyText="无匹配项目"
          createText={(kw) => `新建项目：${kw}`}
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
                  {item.name}
                </div>
                <div className="text-xs text-slate-500 ml-6">
                  {item.category} · {item.code}
                </div>
              </div>
              <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                ¥{item.price.toFixed(2)}
              </div>
            </div>
          )}
        />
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
                placeholder="搜索项目名称或编码..."
                className="pl-9"
              />
            </div>

            {/* 项目列表 - 多选勾选 */}
            <div className="max-h-[40vh] overflow-y-auto border border-slate-200 rounded-md">
              {modalFilteredItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  无匹配项目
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
                          {item.code} · {item.category}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                        ¥{item.price.toFixed(2)}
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
