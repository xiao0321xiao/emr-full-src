import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, ChevronDown } from 'lucide-react';
import { searchIcd, loadIcd10, loadIcd11 } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
import { listCustomDiagnoses, createCustomDiagnosis } from '@client/src/api/clinic-custom-diagnoses';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { lookupDiagnosisCode } from '@client/src/utils/diagnosis-split';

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
  icdVersion?: 'ICD-10' | 'ICD-11' | 'all';
  dualCodeDisplay?: boolean;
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

export function DiagnosisSelect(props: DiagnosisSelectProps) {
  const {
    placeholder = '搜索诊断/ICD编码...',
    disabled = false,
    allowCreate = true,
    icdVersion = 'all',
    dualCodeDisplay = true,
  } = props;

  const multiple = props.multiple ?? false;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [icdLoaded, setIcdLoaded] = useState(false);
  const [customItems, setCustomItems] = useState<DiagnosisItem[]>([]);
  const [dbItems, setDbItems] = useState<DiagnosisItem[]>([]);

  useEffect(() => {
    Promise.all([loadIcd10(), loadIcd11()])
      .then(() => setIcdLoaded(true))
      .catch((err) => {
        logger.error('ICD数据加载失败', err);
        setIcdLoaded(true);
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    listCustomDiagnoses()
      .then((items) => {
        if (cancelled) return;
        setDbItems(
          items.map((item) => ({
            id: `cust:${item.id}`,
            name: item.name,
            code: (item as { icd10?: string }).icd10 || 'CUSTOM',
            icdType: 'ICD-10' as const,
          })),
        );
      })
      .catch((err) => logger.warn('加载数据库自定义诊断失败', err));
    return () => {
      cancelled = true;
    };
  }, []);

  const doSearch = useCallback((kw: string) => {
    const trimmed = kw.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const entries = searchIcd(trimmed, {
        version: icdVersion === 'all' ? undefined : icdVersion,
        limit: 50,
      });
      setResults(entries.map(icdEntryToDiagnosis));
    } catch (err) {
      logger.error('ICD搜索失败', err);
      setResults([]);
    }
    setTimeout(() => setIsSearching(false), 50);
  }, [icdVersion]);

  useEffect(() => {
    if (icdLoaded && keyword.trim()) {
      doSearch(keyword);
    }
  }, [icdLoaded, keyword, doSearch]);

  const selectedProp = multiple
    ? (props as DiagnosisSelectMultiProps).selected ?? []
    : [];

  const allItems = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const matchDb = dbItems.filter((d) => !kw || d.name.toLowerCase().includes(kw) || d.code.toLowerCase().includes(kw));
    const matchCustom = customItems.filter((d) => !kw || d.name.toLowerCase().includes(kw) || d.code.toLowerCase().includes(kw));
    const resultIds = new Set(results.map((d) => d.id));
    const customIds = new Set([...matchCustom, ...matchDb].map((d) => d.id));
    const extra = selectedProp.filter(
      (d) => !resultIds.has(d.id) && !customIds.has(d.id)
    );
    return [...results, ...matchDb, ...matchCustom, ...extra];
  }, [results, customItems, dbItems, selectedProp, keyword]);

  const valueArr = useMemo(() => {
    if (!multiple) return (props as DiagnosisSelectSingleProps).value
      ? [(props as DiagnosisSelectSingleProps).value]
      : [];
    return (props as DiagnosisSelectMultiProps).value ?? [];
  }, [multiple, props]);

  const displayLabel = (item: DiagnosisItem): string => {
    if (dualCodeDisplay && item.code && item.code !== 'CUSTOM') {
      return `${item.name}（${item.code}）`;
    }
    return item.name;
  };

  const selectedItems = useMemo(() => {
    const allMap = new Map<string, DiagnosisItem>();
    [...allItems, ...dbItems, ...customItems, ...selectedProp].forEach((d) => {
      allMap.set(d.id, d);
    });
    /* 单选用业务页面常直接传诊断名称（如病案首页），不能只按 id 匹配 */
    if (!multiple && valueArr.length === 1) {
      const value = valueArr[0];
      const found = allMap.get(value)
        || [...allMap.values()].find((d) => d.name === value || d.code === value);
      if (found) return [found];
      if (value) {
        return [{
          id: value,
          name: value,
          code: lookupDiagnosisCode(value),
          icdType: 'ICD-10' as const,
        }];
      }
      return [];
    }
    return valueArr
      .map((id) => allMap.get(id))
      .filter(Boolean) as DiagnosisItem[];
  }, [valueArr, allItems, customItems, selectedProp, multiple]);

  const handleToggle = () => {
    if (disabled) return;
    const next = !open;
    setOpen(next);
    setKeyword('');
    if (next) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  };

  const handleClose = useCallback(() => {
    setOpen(false);
    setKeyword('');
  }, []);

  const handleSelectItem = (item: DiagnosisItem) => {
    if (multiple) {
      const ids = valueArr.includes(item.id)
        ? valueArr.filter((v) => v !== item.id)
        : [...valueArr, item.id];
      const allMap = new Map<string, DiagnosisItem>();
      [...allItems, ...dbItems, ...customItems, ...selectedProp].forEach((d) => {
        allMap.set(d.id, d);
      });
      const items = ids
        .map((id) => allMap.get(id))
        .filter(Boolean) as DiagnosisItem[];
      (props as DiagnosisSelectMultiProps).onChange(items);
      setKeyword('');
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      (props as DiagnosisSelectSingleProps).onChange(item);
      handleClose();
    }
  };

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (multiple) {
      const ids = valueArr.filter((v) => v !== id);
      const allMap = new Map<string, DiagnosisItem>();
      [...allItems, ...dbItems, ...customItems, ...selectedProp].forEach((d) => {
        allMap.set(d.id, d);
      });
      const items = ids
        .map((_id) => allMap.get(_id))
        .filter(Boolean) as DiagnosisItem[];
      (props as DiagnosisSelectMultiProps).onChange(items);
    } else {
      (props as DiagnosisSelectSingleProps).onChange({
        id: '',
        name: '',
        code: '',
        icdType: 'ICD-10',
      });
    }
  };

  const handleCreate = async () => {
    const trimmed = keyword.trim();
    if (!trimmed || !allowCreate) return;
    const customDiag: DiagnosisItem = {
      id: `custom_diag_${Date.now()}`,
      name: trimmed,
      code: 'CUSTOM',
      icdType: 'ICD-10',
    };
    setCustomItems((prev) => [...prev, customDiag]);

    let currentItems: DiagnosisItem[];
    if (multiple) {
      const ids = [...valueArr, customDiag.id];
      const allMap = new Map<string, DiagnosisItem>();
      [...allItems, ...customItems, customDiag, ...selectedProp].forEach((d) => {
        allMap.set(d.id, d);
      });
      currentItems = ids
        .map((id) => allMap.get(id))
        .filter(Boolean) as DiagnosisItem[];
      (props as DiagnosisSelectMultiProps).onChange(currentItems);
      setKeyword('');
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      currentItems = [customDiag];
      (props as DiagnosisSelectSingleProps).onChange(customDiag);
      handleClose();
    }

    try {
      const saved = await createCustomDiagnosis({ name: trimmed });
      const persisted: DiagnosisItem = {
        id: `cust:${saved.id}`,
        name: saved.name,
        code: 'CUSTOM',
        icdType: 'ICD-10',
      };
      setDbItems((prev) => [...prev, persisted]);
      setCustomItems((prev) => prev.filter((d) => d.id !== customDiag.id));
      const nextItems = currentItems.map((d) => (d.id === customDiag.id ? persisted : d));
      if (multiple) {
        (props as DiagnosisSelectMultiProps).onChange(nextItems);
      } else {
        (props as DiagnosisSelectSingleProps).onChange(persisted);
      }
    } catch (err) {
      logger.warn('保存自定义诊断到数据库失败', err);
    }
  };

  const handlePanelMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      handleClose();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (allowCreate && keyword.trim() && allItems.length === 0) {
        handleCreate();
      } else if (allItems.length > 0) {
        handleSelectItem(allItems[0]);
      }
    }
  };

  /* 面板脱离文档流渲染到 body：避免被弹窗的 overflow-hidden / max-h 裁切出多余空白带 */
  const [panelPos, setPanelPos] = useState<{ top: number; left: number; width: number } | null>(null);
  useEffect(() => {
    if (!open) {
      setPanelPos(null);
      return;
    }
    const update = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 12;
      const top = below >= 200 ? rect.bottom + 4 : Math.max(8, Math.min(rect.top - 8, window.innerHeight - 320));
      setPanelPos({ top, left: rect.left, width: rect.width });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open]);

  const hasSelected = selectedItems.length > 0;

  return (
    <div ref={wrapperRef} className="relative w-full min-w-0">
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`w-full min-w-0 overflow-hidden flex items-center gap-2 min-h-[36px] px-3 py-1.5 border rounded-md text-left transition-colors ${
          disabled
            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent'
        }`}
      >
        {hasSelected ? (
          <div className="flex-1 min-w-0 flex flex-wrap gap-1">
            {selectedItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 min-w-0 max-w-full px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-sm"
              >
                <span className="truncate max-w-full">
                  {displayLabel(item)}
                </span>
                {!disabled && (
                  <X
                    className="w-3.5 h-3.5 flex-shrink-0 cursor-pointer hover:text-blue-900"
                    onClick={(e) => handleRemove(item.id, e)}
                  />
                )}
              </span>
            ))}
          </div>
        ) : (
          <span className="flex-1 text-slate-400 text-sm">{placeholder}</span>
        )}
        <ChevronDown
          className={`w-4 h-4 flex-shrink-0 text-slate-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && panelPos
        ? createPortal(
        <>
          <div
            className="fixed inset-0 z-[10000] bg-transparent"
            onClick={handleClose}
          />
          <div
            className="fixed z-[10001] bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden"
            style={{ top: panelPos.top, left: panelPos.left, width: panelPos.width }}
            onMouseDown={handlePanelMouseDown}
            onPointerDown={handlePanelMouseDown}
          >
            <div className="px-3 py-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  placeholder="搜索诊断名称或ICD编码..."
                  className="flex-1 text-sm outline-none bg-transparent text-slate-700 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div
              className="max-h-[320px] overflow-y-auto"
              onMouseDown={(e) => e.stopPropagation()}
            >
              {isSearching && (
                <div className="py-6 text-center text-sm text-slate-400">
                  搜索中...
                </div>
              )}

              {!isSearching && keyword.trim() && allItems.length === 0 && (
                <div className="py-6 text-center">
                  <div className="text-sm text-slate-400 mb-2">无匹配诊断</div>
                  {allowCreate && (
                    <button
                      type="button"
                      onClick={handleCreate}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + 自定义诊断：{keyword.trim()}
                    </button>
                  )}
                </div>
              )}

              {!isSearching && !keyword.trim() && (
                <div className="py-6 text-center text-sm text-slate-400">
                  输入关键词搜索
                </div>
              )}

              {!isSearching && allItems.length > 0 && (
                <div>
                  {allItems.map((item) => {
                    const selected = valueArr.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectItem(item)}
                        className={`px-3 py-2 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="text-sm font-medium truncate flex items-center gap-2">
                          {item.name}
                          {item.code && item.code !== 'CUSTOM' && (
                            <span className="text-xs font-normal text-slate-400 flex-shrink-0">
                              ({item.code})
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {allowCreate && keyword.trim() && (
                    <div
                      onClick={handleCreate}
                      className="px-3 py-2 cursor-pointer hover:bg-slate-50 text-blue-600 border-t border-slate-100"
                    >
                      <div className="text-sm font-medium">
                        + 自定义诊断：{keyword.trim()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>,
        document.body,
      )
        : null}
    </div>
  );
}

export default DiagnosisSelect;
