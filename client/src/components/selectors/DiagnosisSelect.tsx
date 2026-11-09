import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, Check, Loader2 } from 'lucide-react';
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
import { searchIcd, loadIcd10, lookupIcd10ByName, lookupIcd11ByName, formatDiagnosisDualCode, loadIcd11, getIcdTotalCount } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
import { formatDiagnosisWithCode } from '@client/src/utils/diagnosis-icd';
import { logger } from '@lark-apaas/client-toolkit/logger';

export interface DiagnosisItem {
  id: string;
  name: string;
  code: string;
  icdType: 'ICD-10' | 'ICD-11';
}

function icdEntryToDiagnosis(entry: IcdEntry): DiagnosisItem {
  return {
    id: entry.key,
    name: entry.name,
    code: entry.code,
    icdType: entry.version,
  };
}

interface DiagnosisSelectBaseProps {
  placeholder?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  className?: string;
  /** ICD 版本筛选，默认 all */
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
  /** 是否双码显示，默认 true */
  dualCodeDisplay?: boolean;
  /** 选中值是否包含双码格式文本，默认 true */
  dualCodeValue?: boolean;
}

interface DiagnosisSelectSingleProps extends DiagnosisSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (diagnosis: DiagnosisItem) => void;
}

interface DiagnosisSelectMultiProps extends DiagnosisSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (diagnoses: DiagnosisItem[]) => void;
  onConfirm?: (diagnoses: DiagnosisItem[]) => void;
  selected?: DiagnosisItem[];
}

type DiagnosisSelectProps =
  | DiagnosisSelectSingleProps
  | DiagnosisSelectMultiProps;

/**
 * 诊断/ICD 选择器
 * - 搜索驱动：用户输入关键词后前端搜索 ICD 条目
 * - 支持 allowCreate 自定义输入
 * - 渲染：诊断名称 + ICD编码
 * - 支持单选（默认）和多选模式
 *   - 单选：选中即关闭，onChange 回调
 *   - 多选：点击条目切换勾选，底部"确认"/"取消"按钮，确认后调用 onConfirm/onChange
 */
export function DiagnosisSelect(props: DiagnosisSelectProps) {
  const {
    placeholder = '搜索诊断/ICD编码...',
    disabled = false,
    allowCreate = true,
    className = '',
    icdVersion = 'all',
    dualCodeDisplay = true,
    dualCodeValue = true,
  } = props;

  const multiple = props.multiple ?? false;

  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<DiagnosisItem | null>(null);
  // 多选模式下的临时选中（确认前的状态）
  const [tempSelected, setTempSelected] = useState<DiagnosisItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Portal 定位坐标
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    void loadIcd10();
    void loadIcd11();
  }, []);

  const getDualCodeText = (name: string, icdType: 'ICD-10' | 'ICD-11', code: string): string => {
    if (!dualCodeDisplay) {
      return formatDiagnosisWithCode(name, code);
    }
    let icd10Code: string | undefined;
    let icd11Code: string | undefined;
    if (icdType === 'ICD-10') {
      icd10Code = code;
      icd11Code = lookupIcd11ByName(name);
    } else {
      icd11Code = code;
      icd10Code = lookupIcd10ByName(name);
    }
    return formatDiagnosisDualCode(name, icd10Code, icd11Code);
  };

  const valueArr = useMemo(() => {
    if (!multiple) return (props as DiagnosisSelectSingleProps).value
      ? [(props as DiagnosisSelectSingleProps).value]
      : [];
    return (props as DiagnosisSelectMultiProps).value ?? [];
  }, [multiple, props]);

  // 选中值回显
  useEffect(() => {
    if (!multiple) {
      const val = (props as DiagnosisSelectSingleProps).value;
      if (!val) {
        if (selectedDiagnosis) setSelectedDiagnosis(null);
        return;
      }
      if (selectedDiagnosis?.id === val) return;
      // 先尝试从搜索结果中找
      const found = results.find((d) => d.id === val);
      if (found) {
        setSelectedDiagnosis(found);
        return;
      }
      // 搜索结果中没有，主动从 ICD 库中查找
      const lookup = async () => {
        try {
          const entries = await searchIcd(val, { limit: 50, version: icdVersion });
          const exact = entries.find((e) => e.key === val);
          if (exact) {
            setSelectedDiagnosis(icdEntryToDiagnosis(exact));
            return;
          }
          if (entries.length > 0) {
            const diag = icdEntryToDiagnosis(entries[0]);
            if (diag.id === val) {
              setSelectedDiagnosis(diag);
            }
          }
        } catch (err) {
          logger.error('回显诊断失败', err);
        }
      };
      void lookup();
    }
  }, [valueArr, results, selectedDiagnosis?.id, icdVersion, multiple, props]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    const searchKw = kw.trim();
    if (!searchKw) {
      setResults([]);
      setActiveIndex(0);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    try {
      const entries = searchIcd(searchKw, {
        limit: 30,
        version: icdVersion,
      });
      setResults(entries.map(icdEntryToDiagnosis));
      setActiveIndex(0);
    } catch (err) {
      logger.error('ICD搜索失败', err);
      setResults([]);
    }
    // 前端搜索实际很快，延迟一小段让用户感知到加载反馈
    setTimeout(() => setIsSearching(false), 150);
  };

  const handleFocus = () => {
    setOpen(true);
    // 聚焦时将当前值填充到输入框，方便用户直接继续编辑
    if (!keyword && !multiple) {
      if (selectedDiagnosis) {
        const display = dualCodeValue
          ? getDualCodeText(selectedDiagnosis.name, selectedDiagnosis.icdType, selectedDiagnosis.code)
          : formatDiagnosisWithCode(selectedDiagnosis.name, selectedDiagnosis.code);
        setKeyword(display);
        handleSearch(display);
        return;
      }
      if (props.value) {
        const singleVal = (props as DiagnosisSelectSingleProps).value;
        setKeyword(singleVal);
        handleSearch(singleVal);
        return;
      }
    }
    if (multiple) {
      // 多选模式：打开时同步已选项到临时状态
      syncTempSelected();
    }
    if (keyword) handleSearch(keyword);
  };

  // 打开下拉时同步多选临时状态
  const syncTempSelected = () => {
    const selectedProp = (props as DiagnosisSelectMultiProps).selected;
    if (selectedProp && selectedProp.length > 0) {
      setTempSelected(selectedProp);
      return;
    }
    // 从 value + 当前结果中查找
    const valArr = valueArr;
    const fromResults = results.filter((d) => valArr.includes(d.id));
    setTempSelected(fromResults);
  };

  const isTempSelected = (id: string) => {
    return tempSelected.some((d) => d.id === id);
  };

  const handleSelect = (item: DiagnosisItem) => {
    if (multiple) {
      // 多选模式：切换勾选，不关闭
      setTempSelected((prev) => {
        const exists = prev.some((d) => d.id === item.id);
        if (exists) {
          return prev.filter((d) => d.id !== item.id);
        }
        return [...prev, item];
      });
    } else {
      // 单选模式：选中即关闭，保持 keyword 为选中项名称（输入框可继续编辑）
      setSelectedDiagnosis(item);
      (props as DiagnosisSelectSingleProps).onChange(item);
      setKeyword(
        dualCodeValue
          ? getDualCodeText(item.name, item.icdType, item.code)
          : formatDiagnosisWithCode(item.name, item.code),
      );
      setOpen(false);
    }
  };

  const handleAddCustom = () => {
    if (!keyword.trim()) return;
    const customDiag: DiagnosisItem = {
      id: `custom_diag_${Date.now()}`,
      name: keyword.trim(),
      code: 'CUSTOM',
      icdType: 'ICD-10',
    };
    if (multiple) {
      setTempSelected((prev) => {
        if (prev.some((d) => d.id === customDiag.id)) return prev;
        return [...prev, customDiag];
      });
      setKeyword('');
    } else {
      setSelectedDiagnosis(customDiag);
      (props as DiagnosisSelectSingleProps).onChange(customDiag);
      setKeyword(keyword.trim());
      setOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
        if (multiple) syncTempSelected();
      }
      return;
    }
    const extra = allowCreate && keyword.trim() ? 1 : 0;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < results.length + extra - 1 ? prev + 1 : prev,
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
        } else if (allowCreate && keyword.trim()) {
          handleAddCustom();
        }
        break;
      case 'Escape':
        if (multiple) {
          handleCancel();
        } else {
          setOpen(false);
        }
        break;
    }
  };

  const handleBlurCommit = () => {
    if (multiple) return;
    if (!allowCreate) return;
    const singleProps = props as DiagnosisSelectSingleProps;
    const kw = keyword.trim();
    if (!kw) {
      // 清空：如果原已有值，则保持原值显示
      if (singleProps.value) {
        // 恢复显示文本
        if (selectedDiagnosis) {
          setKeyword(
            dualCodeValue
              ? getDualCodeText(selectedDiagnosis.name, selectedDiagnosis.icdType, selectedDiagnosis.code)
              : formatDiagnosisWithCode(selectedDiagnosis.name, selectedDiagnosis.code),
          );
        } else {
          setKeyword(singleProps.value);
        }
      }
      return;
    }
    // 检查是否匹配已有结果中的某一项（精确按名称）
    const exactMatch = results.find((r) => r.name.toLowerCase() === kw.toLowerCase());
    if (exactMatch) {
      setSelectedDiagnosis(exactMatch);
      (props as DiagnosisSelectSingleProps).onChange(exactMatch);
      return;
    }
    // 自定义值：提交
    const customDiag: DiagnosisItem = {
      id: `custom_diag_${Date.now()}`,
      name: kw,
      code: 'CUSTOM',
      icdType: 'ICD-10',
    };
    setSelectedDiagnosis(customDiag);
    (props as DiagnosisSelectSingleProps).onChange(customDiag);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        if (multiple) {
          // 多选模式：点击外部视为取消
          handleCancel();
        } else {
          // 单选模式：失焦提交当前值再关闭
          handleBlurCommit();
          setOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [multiple, keyword, allowCreate, selectedDiagnosis]);

  // 下拉列表滚动边界处理：滚到顶/底时阻止页面继续滚动
  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (!el) return;
    // 找到内部的滚动容器（max-h-80 overflow-y-auto 的 div）
    const scrollEl = el.querySelector('.diag-scroll-area') as HTMLDivElement | null;
    if (!scrollEl) return;
    const handleWheel = (e: WheelEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = scrollEl;
      const goingDown = e.deltaY > 0;
      const goingUp = e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      const atTop = scrollTop <= 0;
      if ((goingDown && atBottom) || (goingUp && atTop)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    scrollEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      scrollEl.removeEventListener('wheel', handleWheel);
    };
  }, [open, results.length]);

  // 更新下拉列表位置（Portal + fixed 定位，避免被父容器裁剪）
  // 增加边界碰撞检测：下方空间不足时向上展开
  const updateDropdownPos = useCallback(() => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    const gap = 4;
    // 预估下拉最大高度（max-h-[320px] + 上下边距 = 约 320px）
    const estimatedDropdownHeight = 320;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number;
    if (spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow) {
      // 下方空间不足且上方空间更大 → 向上展开
      top = rect.top + window.scrollY - gap - estimatedDropdownHeight;
    } else {
      // 向下展开（默认）
      top = rect.bottom + window.scrollY + gap;
    }

    setDropdownPos({
      top,
      left: rect.left + window.scrollX,
      width: rect.width,
    });
  }, []);

  // 打开时计算位置 + 监听滚动/resize
  useEffect(() => {
    if (!open) {
      setDropdownPos(null);
      return;
    }
    updateDropdownPos();
    const handleScrollOrResize = () => updateDropdownPos();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, updateDropdownPos]);

  const handleConfirm = () => {
    const multiProps = props as DiagnosisSelectMultiProps;
    if (multiProps.onConfirm) {
      multiProps.onConfirm(tempSelected);
    }
    multiProps.onChange(tempSelected);
    setOpen(false);
    setKeyword('');
    setResults([]);
    setActiveIndex(0);
  };

  const handleCancel = () => {
    setTempSelected([]);
    setOpen(false);
  };

  const displayText = useMemo(() => {
    if (multiple) {
      const valArr = valueArr;
      if (valArr.length === 0) return '';
      const selectedProp = (props as DiagnosisSelectMultiProps).selected;
      if (selectedProp && selectedProp.length > 0) {
        if (selectedProp.length <= 2) {
          return selectedProp
            .map((d) => dualCodeValue
              ? getDualCodeText(d.name, d.icdType, d.code)
              : formatDiagnosisWithCode(d.name, d.code))
            .join('、');
        }
        const first = selectedProp[0];
        const firstText = dualCodeValue
          ? getDualCodeText(first.name, first.icdType, first.code)
          : formatDiagnosisWithCode(first.name, first.code);
        return `${firstText} 等${selectedProp.length}项`;
      }
      return valArr.length > 0 ? `已选 ${valArr.length} 项` : '';
    }
    if (selectedDiagnosis) {
      return dualCodeValue
        ? getDualCodeText(selectedDiagnosis.name, selectedDiagnosis.icdType, selectedDiagnosis.code)
        : formatDiagnosisWithCode(selectedDiagnosis.name, selectedDiagnosis.code);
    }
    return '';
  }, [selectedDiagnosis, multiple, valueArr, props, dualCodeValue]);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
        />
        <Input
          ref={inputRef}
          className={`pl-9 ${isSearching ? 'pr-9' : ''}`}
          placeholder={placeholder}
          value={keyword || displayText}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
        )}
      </div>

      {/* 下拉列表（Portal 渲染到 body，fixed 定位，避免被父容器裁剪） */}
      {open && dropdownPos && typeof document !== 'undefined' && createPortal(
        <div
          ref={listRef}
          className="fixed z-[1000] bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden flex flex-col"
          style={{
            top: dropdownPos.top,
            left: dropdownPos.left,
            width: dropdownPos.width,
          }}
        >
          {/* 顶部状态栏：匹配数 + 库内总数 */}
          <div className="px-3 py-1.5 text-xs text-slate-500 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
            <span>
              {results.length > 0
                ? `找到 ${results.length} 条匹配`
                : keyword
                ? '无匹配结果'
                : '输入关键词搜索'}
            </span>
            <span className="text-slate-400">
              {isSearching ? '搜索中…' : `共 ${getIcdTotalCount(icdVersion).total.toLocaleString()} 条`}
            </span>
          </div>
          <div className="diag-scroll-area max-h-[320px] overflow-y-auto">
            {results.length === 0 ? (
              isSearching ? (
                <div className="p-4 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  正在搜索...
                </div>
              ) : (
                <div className="p-4 text-center text-sm text-slate-400">
                  {keyword ? '无匹配诊断' : '请输入关键词搜索'}
                  {allowCreate && keyword && (
                    <div className="mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAddCustom}
                        className="w-full"
                      >
                        + 自定义诊断：{keyword}
                      </Button>
                    </div>
                  )}
                </div>
              )
            ) : (
              <>
                {results.map((item, idx) => {
                  const selected = multiple ? isTempSelected(item.id) : false;
                  return (
                    <div
                      key={item.id}
                      className={`px-3 py-2 cursor-pointer border-b border-slate-50 last:border-b-0 ${
                        idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                      } ${selected ? 'bg-blue-50/70' : ''}`}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                    >
                      <div className="flex items-center gap-2">
                        {multiple && (
                          <div
                            className={`flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center ${
                              selected
                                ? 'border-blue-500 bg-blue-500 text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">
                            {item.name}
                            {item.code && (
                              <span className="text-xs text-slate-400 font-normal">
                                ({item.code})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {allowCreate && keyword && results.length > 0 && (
                  <div
                    className={`px-3 py-2 cursor-pointer border-t border-slate-100 ${
                      activeIndex === results.length ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                    onClick={handleAddCustom}
                    onMouseEnter={() => setActiveIndex(results.length)}
                  >
                    <div className="text-sm text-blue-600 font-medium">
                      + 自定义诊断：{keyword}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 多选模式底部操作栏 */}
          {multiple && (
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-200 bg-slate-50 flex-shrink-0">
              <span className="text-xs text-slate-500">
                已选{' '}
                <span className="font-semibold text-blue-600">
                  {tempSelected.length}
                </span>{' '}
                项
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                  className="h-7 text-xs"
                >
                  取消
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirm}
                  disabled={tempSelected.length === 0}
                  className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                >
                  确认
                </Button>
              </div>
            </div>
          )}
        </div>
      , document.body)}
    </div>
  );
}

export default DiagnosisSelect;
