import { useState, useRef, useEffect } from 'react';
import { Search, X, Pill } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  DRUG_SPEC_LIST,
  searchDrugSpecs,
  findDrugSpecsByGenericName,
  formatDrugDisplayName,
  type DrugSpecItem,
} from '@client/src/data/drugs';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface DrugSelectProps {
  value: string;
  onChange: (drug: DrugSpecItem) => void;
  placeholder?: string;
  disabled?: boolean;
  /** 是否允许自定义添加（默认 true） */
  allowCustom?: boolean;
  className?: string;
}

/**
 * 药品选择器（基于规格库）
 * - 搜索结果直接命中具体规格 → 直接选中
 * - 只匹配到通用名层级（同一通用名多个规格）→ 弹出规格选择弹窗
 * - 处方行显示格式："通用名（商品名）剂型 规格 厂家"
 */
export function DrugSelect({
  value,
  onChange,
  placeholder = '搜索药品（通用名/商品名/规格/厂家）...',
  disabled = false,
  allowCustom = true,
  className = '',
}: DrugSelectProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DrugSpecItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // 规格选择弹窗
  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [specGroup, setSpecGroup] = useState<DrugSpecItem[]>([]);
  const [specGenericName, setSpecGenericName] = useState('');

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    const items = searchDrugSpecs(kw);
    setResults(items);
    setActiveIndex(0);
  };

  const handleFocus = () => {
    setOpen(true);
    if (keyword) handleSearch(keyword);
    else {
      setResults(DRUG_SPEC_LIST.slice(0, 20));
      setActiveIndex(0);
    }
  };

  const handleSelect = (drug: DrugSpecItem) => {
    // 先检查：同一通用名是否有多个规格 → 是则弹出规格选择窗
    const sameGeneric = findDrugSpecsByGenericName(drug.genericName);
    if (sameGeneric.length > 1) {
      setSpecGroup(sameGeneric);
      setSpecGenericName(drug.genericName);
      setSpecDialogOpen(true);
      setOpen(false);
    } else {
      // 只有一条规格，直接选中
      onChange(drug);
      setOpen(false);
      setKeyword(formatDrugDisplayName(drug));
    }
  };

  const handleConfirmSpec = (drug: DrugSpecItem) => {
    onChange(drug);
    setSpecDialogOpen(false);
    setKeyword(formatDrugDisplayName(drug));
  };

  const handleAddCustom = () => {
    if (!keyword.trim()) return;
    const customDrug: DrugSpecItem = {
      id: `custom_${Date.now()}`,
      genericName: keyword.trim(),
      brandName: keyword.trim(),
      dosageForm: '片剂',
      spec: '',
      packageSpec: '',
      manufacturer: '自定义',
      unit: '盒',
      price: 0,
      stock: 0,
      defaultUsage: '口服',
      defaultFrequency: '每日1次(QD)',
      defaultDosage: '',
      category: '其他',
    };
    onChange(customDrug);
    setOpen(false);
    setKeyword(keyword.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < results.length + (allowCustom ? 1 : 0) - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex < results.length) {
          handleSelect(results[activeIndex]);
        } else if (allowCustom) {
          handleAddCustom();
        }
        break;
      case 'Escape':
        setOpen(false);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStockBadge = (stock: number) => {
    if (stock > 100) return <Badge variant="secondary" className="text-xs">库存充足</Badge>;
    if (stock > 20) return <Badge variant="default" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-50">库存一般</Badge>;
    return <Badge variant="destructive" className="text-xs">库存不足</Badge>;
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          ref={inputRef}
          className={`pl-9 ${value ? '' : ''}`}
          placeholder={placeholder}
          value={keyword}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
      </div>

      {/* 下拉列表 */}
      {open && (
        <div
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-72 overflow-y-auto"
        >
          {results.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-400">
              {keyword ? '无匹配药品' : '请输入关键词搜索'}
              {allowCustom && keyword && (
                <div className="mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddCustom}
                    className="w-full"
                  >
                    + 自定义添加：{keyword}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {results.map((drug, idx) => (
                <div
                  key={drug.id}
                  className={`px-3 py-2 cursor-pointer border-b border-slate-50 last:border-b-0 ${
                    idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  onClick={() => handleSelect(drug)}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {drug.genericName}
                        {drug.brandName && drug.brandName !== drug.genericName && (
                          <span className="text-slate-500 font-normal">（{drug.brandName}）</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span>{drug.dosageForm}</span>
                        <span className="text-slate-300">|</span>
                        <span>{drug.spec}</span>
                        <span className="text-slate-300">|</span>
                        <span>{drug.manufacturer}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm text-blue-600 font-semibold">¥{drug.price.toFixed(2)}</div>
                      <div className="text-[11px] text-slate-400">/{drug.unit}</div>
                    </div>
                  </div>
                </div>
              ))}
              {allowCustom && keyword && results.length > 0 && (
                <div
                  className={`px-3 py-2 cursor-pointer border-t border-slate-100 ${
                    activeIndex === results.length ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  onClick={handleAddCustom}
                  onMouseEnter={() => setActiveIndex(results.length)}
                >
                  <div className="text-sm text-blue-600 font-medium">+ 自定义添加：{keyword}</div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 规格选择弹窗 */}
      <Dialog open={specDialogOpen} onOpenChange={setSpecDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-blue-600" />
              选择规格 / 厂家 — <span className="text-blue-600">{specGenericName}</span>
              <Badge variant="secondary" className="ml-2 text-xs font-normal">
                共 {specGroup.length} 个规格
              </Badge>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            {specGroup.length === 0 ? (
              <div className="text-center py-8 text-slate-400">暂无规格数据</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="font-medium text-slate-600">商品名</TableHead>
                    <TableHead className="font-medium text-slate-600">剂型</TableHead>
                    <TableHead className="font-medium text-slate-600">规格</TableHead>
                    <TableHead className="font-medium text-slate-600">厂家</TableHead>
                    <TableHead className="font-medium text-slate-600">包装</TableHead>
                    <TableHead className="font-medium text-slate-600">单位</TableHead>
                    <TableHead className="font-medium text-slate-600 text-right">单价</TableHead>
                    <TableHead className="font-medium text-slate-600 text-center">库存</TableHead>
                    <TableHead className="font-medium text-slate-600 text-center w-20">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {specGroup.map((drug) => (
                    <TableRow
                      key={drug.id}
                      className="cursor-pointer hover:bg-blue-50/50 transition-colors"
                      onClick={() => handleConfirmSpec(drug)}
                    >
                      <TableCell className="font-medium text-slate-800">{drug.brandName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs font-normal">{drug.dosageForm}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-700">{drug.spec}</TableCell>
                      <TableCell className="text-slate-600">{drug.manufacturer}</TableCell>
                      <TableCell className="text-slate-500 text-sm">{drug.packageSpec}</TableCell>
                      <TableCell className="text-slate-500">{drug.unit}</TableCell>
                      <TableCell className="text-right font-semibold text-blue-600">¥{drug.price.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <span className={`text-sm ${drug.stock > 100 ? 'text-green-600' : drug.stock > 20 ? 'text-amber-600' : 'text-red-500'}`}>
                          {drug.stock}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button size="sm" variant="default" className="h-7 text-xs bg-blue-600 hover:bg-blue-700">
                          选择
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSpecDialogOpen(false)}>
              取消
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default DrugSelect;
