import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Pill } from 'lucide-react';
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
import { listDrugInventory } from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisDrugInventory } from '@shared/api.interface';
import {
  loadNhsaDrugs,
  searchNhsaDrugs,
  getNhsaDrugStatus,
  type NhsaDrugItem,
} from '@client/src/data/drug-nhsa-loader';

type DrugSource = 'common' | 'nhsa';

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
 * 将医保库药品转换为 DrugSpecItem 格式（兼容核心字段）
 */
function nhsaDrugToDrugSpec(d: NhsaDrugItem): DrugSpecItem {
  return {
    id: d.code,                      // id 用医保编码
    genericName: d.genericName,      // 通用名
    brandName: d.tradeName || d.genericName, // 商品名，无则用通用名
    dosageForm: d.dosageForm,        // 剂型
    spec: d.spec,                    // 规格
    packageSpec: '',
    manufacturer: d.manufacturer,    // 厂家
    unit: '盒',
    price: 0,
    stock: 0,
    defaultUsage: '',
    defaultFrequency: '',
    defaultDosage: '',
    category: '医保目录',
  };
}

/**
 * 将 HIS 药品库存数据转换为 DrugSpecItem 格式
 */
function hisDrugToDrugSpec(inv: HisDrugInventory): DrugSpecItem {
  return {
    id: inv.id,
    genericName: inv.drugName,
    brandName: inv.drugName,
    dosageForm: '',
    spec: inv.specLabel || '',
    packageSpec: '',
    manufacturer: inv.manufacturer || '',
    unit: inv.unit,
    price: inv.unitPrice,
    stock: inv.quantity,
    defaultUsage: '',
    defaultFrequency: '',
    defaultDosage: '',
    category: inv.category || '其他',
  };
}

/**
 * 药品选择器（基于规格库 / 药品库存 API）
 * - 优先从 API 拉取药品库存数据，失败 fallback 到前端内置字典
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

  // 药品来源：common=常用药品(默认), nhsa=医保药品库
  const [drugSource, setDrugSource] = useState<DrugSource>('common');

  // 医保库加载状态与搜索结果（单独保存，保留完整字段）
  const [nhsaLoading, setNhsaLoading] = useState(false);
  const [nhsaResults, setNhsaResults] = useState<NhsaDrugItem[]>([]);
  const nhsaLoadedRef = useRef(false);
  const nhsaSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // HIS API 加载状态
  const [apiDrugs, setApiDrugs] = useState<DrugSpecItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await listDrugInventory();
        if (mounted) {
          if (Array.isArray(res) && res.length > 0) {
            setApiDrugs(res.map(hisDrugToDrugSpec));
          } else {
            setApiDrugs(null);
          }
        }
      } catch (err) {
        logger.error('加载药品库存失败，使用本地字典', err);
        if (mounted) setApiDrugs(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // 切换到医保库时懒加载数据
  const handleSwitchSource = useCallback((source: DrugSource) => {
    setDrugSource(source);
    setResults([]);
    setNhsaResults([]);
    setActiveIndex(0);
    if (source === 'nhsa' && !nhsaLoadedRef.current) {
      const status = getNhsaDrugStatus();
      if (status.loaded) {
        nhsaLoadedRef.current = true;
        setNhsaLoading(false);
      } else {
        setNhsaLoading(true);
        loadNhsaDrugs().then(() => {
          nhsaLoadedRef.current = true;
          setNhsaLoading(false);
        });
      }
    }
  }, []);

  // 搜索函数：常用药品搜索，返回 DrugSpecItem[]
  const doSearchCommon = (kw: string): DrugSpecItem[] => {
    const trimmed = kw.trim();
    if (!trimmed) return [];
    if (apiDrugs && apiDrugs.length > 0) {
      const kwLower = trimmed.toLowerCase();
      return apiDrugs.filter(
        (drug) =>
          drug.genericName.toLowerCase().includes(kwLower) ||
          drug.brandName.toLowerCase().includes(kwLower) ||
          drug.spec.toLowerCase().includes(kwLower) ||
          drug.manufacturer.toLowerCase().includes(kwLower)
      ).slice(0, 30);
    }
    return searchDrugSpecs(trimmed);
  };

  // 医保库搜索（返回 NhsaDrugItem[]，保留完整字段）
  const doSearchNhsa = (kw: string): NhsaDrugItem[] => {
    const trimmed = kw.trim();
    if (!trimmed) return [];
    return searchNhsaDrugs(trimmed, { limit: 50 });
  };

  // 按通用名查找：仅用于常用药品规格分组
  const findByGenericName = (genericName: string): DrugSpecItem[] => {
    if (apiDrugs && apiDrugs.length > 0) {
      const exact = apiDrugs.filter((d) => d.genericName === genericName);
      if (exact.length > 0) return exact;
      return apiDrugs.filter((d) =>
        d.genericName.includes(genericName) || genericName.includes(d.genericName)
      );
    }
    return findDrugSpecsByGenericName(genericName);
  };

  // 规格选择弹窗
  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [specGroup, setSpecGroup] = useState<DrugSpecItem[]>([]);
  const [specGenericName, setSpecGenericName] = useState('');

  // 医保库搜索做防抖（200ms），避免每次按键都遍历 26 万条
  const debouncedNhsaSearch = useCallback((kw: string) => {
    if (nhsaSearchTimerRef.current) {
      clearTimeout(nhsaSearchTimerRef.current);
    }
    nhsaSearchTimerRef.current = setTimeout(() => {
      const items = doSearchNhsa(kw);
      setNhsaResults(items);
      setActiveIndex(0);
    }, 200);
  }, []);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    if (drugSource === 'nhsa' && nhsaLoadedRef.current) {
      debouncedNhsaSearch(kw);
    } else if (drugSource === 'nhsa') {
      // 医保库还在加载，清空结果
      setNhsaResults([]);
      setActiveIndex(0);
    } else {
      const items = doSearchCommon(kw);
      setResults(items);
      setActiveIndex(0);
    }
  };

  const handleFocus = () => {
    setOpen(true);
    if (keyword) {
      if (drugSource === 'nhsa' && !nhsaLoadedRef.current) {
        setNhsaResults([]);
      } else {
        handleSearch(keyword);
      }
    } else if (drugSource === 'common') {
      // 聚焦时显示前 20 条（仅常用药品）
      const top20 = apiDrugs && apiDrugs.length > 0
        ? apiDrugs.slice(0, 20)
        : DRUG_SPEC_LIST.slice(0, 20);
      setResults(top20);
      setActiveIndex(0);
    } else {
      // 医保库无关键词时不展示全量
      setNhsaResults([]);
    }
  };

  const handleSelectNhsa = (d: NhsaDrugItem) => {
    // 医保库来源：直接选中，不弹规格选择窗
    const drug = nhsaDrugToDrugSpec(d);
    onChange(drug);
    setOpen(false);
    setKeyword(formatDrugDisplayName(drug));
  };

  const handleSelect = (drug: DrugSpecItem) => {
    // 常用药品：同一通用名多个规格 → 弹出规格选择窗
    const sameGeneric = findByGenericName(drug.genericName);
    if (sameGeneric.length > 1) {
      setSpecGroup(sameGeneric);
      setSpecGenericName(drug.genericName);
      setSpecDialogOpen(true);
      setOpen(false);
    } else {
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
    const listCount = currentResultsCount + (showCustomOption ? 1 : 0);
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < listCount - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (drugSource === 'nhsa') {
          if (activeIndex < nhsaResults.length) {
            handleSelectNhsa(nhsaResults[activeIndex]);
          }
        } else {
          if (activeIndex < results.length) {
            handleSelect(results[activeIndex]);
          } else if (showCustomOption) {
            handleAddCustom();
          }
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

  const displayPlaceholder = loading ? '加载中...' : placeholder;
  const isNhsaLoading = drugSource === 'nhsa' && nhsaLoading;
  const currentResultsCount = drugSource === 'nhsa' ? nhsaResults.length : results.length;
  const showCustomOption = allowCustom && keyword && drugSource === 'common';

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          ref={inputRef}
          className={`pl-9 ${value ? '' : ''}`}
          placeholder={displayPlaceholder}
          value={keyword}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled || loading}
        />
      </div>

      {/* 下拉列表 */}
      {open && (
        <div
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-80 overflow-hidden flex flex-col"
        >
          {/* Tab 切换 */}
          <div className="flex border-b border-slate-200 bg-slate-50 flex-shrink-0">
            <button
              type="button"
              className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
                drugSource === 'common'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-white -mb-px'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              onClick={() => handleSwitchSource('common')}
            >
              常用药品
            </button>
            <button
              type="button"
              className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
                drugSource === 'nhsa'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-white -mb-px'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              onClick={() => handleSwitchSource('nhsa')}
            >
              医保药品库
              {drugSource === 'nhsa' && nhsaLoading && (
                <span className="ml-1 text-xs text-slate-400 font-normal">加载中...</span>
              )}
            </button>
          </div>

          {/* 搜索结果区 */}
          <div className="overflow-y-auto flex-1">
            {isNhsaLoading ? (
              <div className="p-6 text-center text-sm text-slate-400">
                <div className="inline-block animate-pulse">正在加载医保药品库（26.2 万条）...</div>
              </div>
            ) : currentResultsCount === 0 ? (
              <div className="p-4 text-center text-sm text-slate-400">
                {keyword ? '未找到相关药品' : (
                  drugSource === 'nhsa' ? '请输入关键词搜索医保药品' : '请输入关键词搜索'
                )}
                {showCustomOption && (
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
                {drugSource === 'common'
                  ? results.map((drug, idx) => (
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
                              {drug.dosageForm && <span>{drug.dosageForm}</span>}
                              {drug.dosageForm && drug.spec && <span className="text-slate-300">|</span>}
                              {drug.spec && <span>{drug.spec}</span>}
                              {(drug.dosageForm || drug.spec) && drug.manufacturer && (
                                <span className="text-slate-300">|</span>
                              )}
                              {drug.manufacturer && <span className="truncate">{drug.manufacturer}</span>}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-sm text-blue-600 font-semibold">¥{drug.price.toFixed(2)}</div>
                            <div className="text-[11px] text-slate-400">/{drug.unit}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  : nhsaResults.map((d, idx) => (
                      <div
                        key={d.code}
                        className={`px-3 py-2 cursor-pointer border-b border-slate-50 last:border-b-0 ${
                          idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                        }`}
                        onClick={() => handleSelectNhsa(d)}
                        onMouseEnter={() => setActiveIndex(idx)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-slate-800 truncate flex items-center gap-1.5">
                              {d.genericName}
                              {d.tradeName && (
                                <span className="text-slate-500 font-normal">（{d.tradeName}）</span>
                              )}
                              <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 font-normal bg-emerald-50 text-emerald-700 border-emerald-100">
                                医保
                              </Badge>
                              {d.otc === 1 && (
                                <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 font-normal bg-orange-50 text-orange-700 border-orange-100">
                                  OTC
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                              {d.dosageForm && <span>{d.dosageForm}</span>}
                              {d.dosageForm && d.spec && <span className="text-slate-300">|</span>}
                              {d.spec && <span>{d.spec}</span>}
                              {(d.dosageForm || d.spec) && d.manufacturer && (
                                <span className="text-slate-300">|</span>
                              )}
                              {d.manufacturer && <span className="truncate">{d.manufacturer}</span>}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5 truncate">
                              批准文号：{d.approvalNumber || '-'}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-[11px] text-slate-400">医保编码</div>
                            <div className="text-xs text-slate-500 font-mono truncate max-w-[80px]">{d.code}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                {showCustomOption && currentResultsCount > 0 && (
                  <div
                    className={`px-3 py-2 cursor-pointer border-t border-slate-100 ${
                      activeIndex === currentResultsCount ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                    onClick={handleAddCustom}
                    onMouseEnter={() => setActiveIndex(currentResultsCount)}
                  >
                    <div className="text-sm text-blue-600 font-medium">+ 自定义添加：{keyword}</div>
                  </div>
                )}
              </>
            )}
          </div>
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
                        <Badge variant="secondary" className="text-xs font-normal">{drug.dosageForm || '-'}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-700">{drug.spec || '-'}</TableCell>
                      <TableCell className="text-slate-600">{drug.manufacturer || '-'}</TableCell>
                      <TableCell className="text-slate-500 text-sm">{drug.packageSpec || '-'}</TableCell>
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
