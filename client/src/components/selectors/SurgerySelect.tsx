import { useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { SURGERY_CATALOG } from '@client/src/data/surgery-catalog';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';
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
  const baseItems = useMemo(() => {
    if (chapterFilter) {
      return SURGERY_CATALOG.filter((item) => item.chapter === chapterFilter);
    }
    return SURGERY_CATALOG;
  }, [chapterFilter]);

  const [customItems, setCustomItems] = useState<SurgeryItem[]>([]);
  const items = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  // ===== 弹窗模式状态 =====
  const [modalOpen, setModalOpen] = useState(false);
  const [modalChapter, setModalChapter] = useState<string>('全部');
  const [modalSearch, setModalSearch] = useState('');
  const [modalSelected, setModalSelected] = useState<SurgeryItem[]>([]);

  const chapterTabs = useMemo(() => {
    const chapters = Array.from(new Set(SURGERY_CATALOG.map((s) => s.chapter)));
    return ['全部', ...chapters];
  }, []);

  const modalFilteredItems = useMemo(() => {
    const kw = modalSearch.trim().toLowerCase();
    const base = modalChapter === '全部'
      ? baseItems
      : baseItems.filter((item) => item.chapter === modalChapter);
    if (!kw) return base;
    return base.filter(
      (item) =>
        item.name.toLowerCase().includes(kw) ||
        item.icd9Code.toLowerCase().includes(kw) ||
        item.system.toLowerCase().includes(kw) ||
        (item.aliases || []).some((alias) =>
          alias.toLowerCase().includes(kw),
        )
    );
  }, [baseItems, modalChapter, modalSearch]);

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const handleOpenModal = () => {
    const selected = items.filter((it) => valueArr.includes(it.id));
    setModalSelected(selected);
    setModalChapter('全部');
    setModalSearch('');
    setModalOpen(true);
  };

  const isModalSelected = (id: string) => {
    return modalSelected.some((si) => si.id === id);
  };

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
          {item.name}
        </div>
        <div className="text-xs text-slate-500 ml-6">
          {item.system} · {item.icd9Code}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${GRADE_COLORS[item.grade] || 'bg-slate-50 text-slate-600'}`}>
          {item.grade}
        </span>
        {item.price !== undefined && item.price > 0 && (
          <span className="text-sm font-medium text-amber-600">
            ¥{item.price.toFixed(0)}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1 min-w-0">
        <SearchableSelect<SurgeryItem>
          items={items}
          value={value}
          onChange={(v) => onChange(v as SurgeryItem | SurgeryItem[])}
          searchKeys={['name', 'icd9Code', 'system', 'chapter', 'aliases']}
          labelKey="name"
          valueKey="id"
          multiple={multiple}
          placeholder={placeholder}
          allowCreate={allowCreate}
          onCreate={handleCreate}
          width={width}
          disabled={disabled}
          emptyText="无匹配手术"
          createText={(kw) => `新建手术：${kw}`}
          renderItem={renderItem}
        />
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
            {/* 章节分类标签栏 */}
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
                placeholder="搜索手术名称或编码..."
                className="pl-9"
              />
            </div>

            {/* 项目列表 - 多选勾选 */}
            <div className="max-h-[40vh] overflow-y-auto border border-slate-200 rounded-md">
              {modalFilteredItems.length === 0 ? (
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
                          {item.icd9Code} · {item.chapter}
                        </div>
                      </div>
                      <span className={`text-[11px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${GRADE_COLORS[item.grade] || 'bg-slate-50 text-slate-600'}`}>
                        {item.grade}
                      </span>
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

export default SurgerySelect;
