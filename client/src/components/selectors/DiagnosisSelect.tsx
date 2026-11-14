import { useState, useMemo, useEffect, useCallback } from 'react';
import { Check } from 'lucide-react';
import { SearchMultiSelect } from '@client/src/components/SearchMultiSelect';
import { searchIcd, loadIcd10, loadIcd11 } from '@client/src/data/icd-search';
import type { IcdEntry } from '@client/src/data/icd-search';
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

  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [icdLoaded, setIcdLoaded] = useState(false);
  const [customItems, setCustomItems] = useState<DiagnosisItem[]>([]);

  useEffect(() => {
    Promise.all([loadIcd10(), loadIcd11()])
      .then(() => setIcdLoaded(true))
      .catch((err) => {
        logger.error('ICD数据加载失败', err);
        setIcdLoaded(true);
      });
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
    setTimeout(() => setIsSearching(false), 100);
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
    const resultIds = new Set(results.map((d) => d.id));
    const customIds = new Set(customItems.map((d) => d.id));
    const extra = selectedProp.filter(
      (d) => !resultIds.has(d.id) && !customIds.has(d.id)
    );
    return [...results, ...customItems, ...extra];
  }, [results, customItems, selectedProp]);

  const valueArr = useMemo(() => {
    if (!multiple) return (props as DiagnosisSelectSingleProps).value
      ? [(props as DiagnosisSelectSingleProps).value]
      : [];
    return (props as DiagnosisSelectMultiProps).value ?? [];
  }, [multiple, props]);

  const handleSearch = async (kw: string) => {
    setKeyword(kw);
    if (!icdLoaded) return;
    doSearch(kw);
  };

  const handleCreate = (kw: string) => {
    const customDiag: DiagnosisItem = {
      id: `custom_diag_${Date.now()}`,
      name: kw.trim(),
      code: 'CUSTOM',
      icdType: 'ICD-10',
    };
    setCustomItems((prev) => [...prev, customDiag]);
    if (multiple) {
      const current = [...valueArr, customDiag.id];
      const items = allItems.filter((d) => current.includes(d.id));
      const missing = current.filter((v) => !items.some((i) => i.id === v));
      const missingItems = missing.map((v) => ({
        id: v,
        name: v.startsWith('custom_diag_') ? v : v,
        code: 'CUSTOM',
        icdType: 'ICD-10' as const,
      }));
      const allSelected = [...items, ...missingItems];
      (props as DiagnosisSelectMultiProps).onChange(allSelected);
    } else {
      (props as DiagnosisSelectSingleProps).onChange(customDiag);
    }
  };

  const handleChange = (val: DiagnosisItem | DiagnosisItem[]) => {
    if (multiple) {
      (props as DiagnosisSelectMultiProps).onChange(val as DiagnosisItem[]);
    } else {
      (props as DiagnosisSelectSingleProps).onChange(val as DiagnosisItem);
    }
  };

  const displayLabel = (item: DiagnosisItem): string => {
    if (dualCodeDisplay && item.code && item.code !== 'CUSTOM') {
      return `${item.name}（${item.code}）`;
    }
    return item.name;
  };

  return (
    <SearchMultiSelect<DiagnosisItem>
      items={allItems}
      value={multiple ? valueArr : valueArr[0] ?? ''}
      onChange={handleChange}
      searchKeys={['name', 'code']}
      labelKey="name"
      valueKey="id"
      placeholder={placeholder}
      disabled={disabled}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      multiple={multiple}
      confirmMode={false}
      onConfirm={multiple ? (props as DiagnosisSelectMultiProps).onConfirm : undefined}
      loading={isSearching}
      onSearch={handleSearch}
      emptyText="无匹配诊断"
      createText={(kw) => `+ 自定义诊断：${kw}`}
      maxHeight={320}
      renderItem={(item, selected) => (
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
            <div className="text-sm font-medium text-slate-800 truncate flex items-center gap-2">
              {item.name}
              {item.code && item.code !== 'CUSTOM' && (
                <span className="text-xs text-slate-400 font-normal flex-shrink-0">
                  ({item.code})
                </span>
              )}
            </div>
          </div>
        </div>
      )}
      renderSelectedLabel={(item) => displayLabel(item)}
    />
  );
}

export default DiagnosisSelect;
