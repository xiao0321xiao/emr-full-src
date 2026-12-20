import { useDeferredValue, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, Plus } from 'lucide-react';
import { searchIcdGrouped } from '@client/src/data/icd-search';
import { DIAGNOSIS_COMBO_OPTIONS } from '@client/src/data/clinic';

/* 诊断弹窗里的「搜索框 + 结果列表」单独成组件：
   原来 query 状态挂在门诊主页上（上万行 JSX），每敲一个字都会整页重渲染，
   一次约 700ms 长任务，表现为「点开选择诊断后好卡」。
   现在输入状态与结果计算都收在这个小组件内，敲字只重渲染这几十行结果。 */

export interface SearchableDiagnosis {
  key: string;
  name: string;
  icd10?: string;
  icd11?: string;
  aliases?: string[];
  source: 'combo' | 'general';
}

export interface QuickDiagnosisResult {
  key: string;
  baseName: string;
  icd10?: string;
  icd11?: string;
  source: 'combo' | 'general' | 'icd10' | 'icd11' | 'custom';
  selected: boolean;
  isCustom?: boolean;
  icdVersion?: string;
  icdCode?: string;
}

interface Props {
  diagnoses: SearchableDiagnosis[];
  selectedKeys: string[];
  /** 已选自定义诊断名（小写） */
  selectedCustomNames: string[];
  customDiagnoses?: Array<{ id: string; name: string }>;
  inputClass?: string;
  placeholder?: string;
  onPick: (r: QuickDiagnosisResult) => void;
  /** 无搜索词时显示的默认浏览区（科室分组手风琴） */
  children?: ReactNode;
}

const FONT = { fontFamily: '"SimSun", "宋体", serif' } as const;

const DiagnosisQuickSearch = ({
  diagnoses,
  selectedKeys,
  selectedCustomNames,
  customDiagnoses,
  inputClass,
  placeholder = '搜索疾病名称、ICD编码、别名...',
  onPick,
  children,
}: Props) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const index = useMemo(
    () =>
      diagnoses.map((d) => ({
        nameLower: d.name.toLowerCase(),
        icd10Lower: d.icd10 ? d.icd10.toLowerCase() : '',
        icd11Lower: d.icd11 ? d.icd11.toLowerCase() : '',
        aliasLower: (d.aliases ?? []).map((a: string) => a.toLowerCase()),
      })),
    [diagnoses],
  );

  const selectedKeySet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const selectedNameSet = useMemo(() => new Set(selectedCustomNames), [selectedCustomNames]);

  const results = useMemo<QuickDiagnosisResult[]>(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return [];
    const list: QuickDiagnosisResult[] = [];
    let comboCount = 0;
    for (let i = 0; i < diagnoses.length; i++) {
      if (comboCount >= 8) break;
      const d = diagnoses[i];
      const lower = index[i];
      const nameMatch = lower.nameLower.includes(q);
      const icd10Match = lower.icd10Lower.includes(q);
      const icd11Match = lower.icd11Lower.includes(q);
      const aliasMatch = lower.aliasLower.some((a) => a.includes(q));
      let extraMatch = false;
      if (d.source === 'combo') {
        const combo = DIAGNOSIS_COMBO_OPTIONS[d.key];
        if (combo) {
          extraMatch =
            (combo.subtypes?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.episodeTypes?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.severity?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.specifiers?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.courses?.some((s: string) => s.toLowerCase().includes(q)) ?? false);
        }
      }
      if (nameMatch || icd10Match || icd11Match || aliasMatch || extraMatch) {
        list.push({
          key: d.key,
          baseName: d.name,
          icd10: d.icd10,
          icd11: d.icd11,
          source: d.source,
          selected: selectedKeySet.has(d.key),
        });
        comboCount++;
      }
    }
    // ICD 编码库搜索（按诊断名分组，双码，总上限 30）
    const icdLimit = Math.max(0, 30 - list.length);
    if (icdLimit > 0) {
      const hits = searchIcdGrouped(deferredQuery.trim(), { limit: icdLimit + 10, version: 'all' });
      for (const entry of hits) {
        if (list.length >= 30) break;
        const dup = list.some(
          (r) =>
            (entry.icd10Code && r.icd10 === entry.icd10Code) ||
            (entry.icd11Code && r.icd11 === entry.icd11Code) ||
            r.baseName === entry.name,
        );
        if (dup) continue;
        list.push({
          key: entry.key,
          baseName: entry.name,
          icd10: entry.icd10Code,
          icd11: entry.icd11Code,
          source: entry.version === 'both' || entry.version === 'ICD-10' ? 'icd10' : 'icd11',
          selected: selectedKeySet.has(entry.key),
          icdVersion: entry.version === 'both' ? 'ICD-10' : entry.version,
          icdCode: entry.icd10Code || entry.icd11Code || '',
        });
      }
    }
    const customHits = customDiagnoses?.filter((d) => d.name.toLowerCase().includes(q)) ?? [];
    for (const cd of customHits) {
      if (list.length >= 30) break;
      list.push({
        key: `custom:${cd.id}`,
        baseName: cd.name,
        source: 'custom',
        selected: selectedNameSet.has(cd.name.toLowerCase()),
        isCustom: true,
      });
    }
    return list;
  }, [deferredQuery, diagnoses, index, selectedKeySet, selectedNameSet, customDiagnoses]);

  return (
    <>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
        style={FONT}
      />
      {query.trim() && results.length > 0 ? (
        <div className="space-y-1 max-h-[58vh] overflow-y-auto border border-[#e2e8f0] rounded-[2px]">
          {results.map((d) => {
            const isCustom = d.source === 'custom';
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onPick(d)}
                className={`w-full px-2 py-1.5 text-left text-sm flex items-center gap-2 border-b border-[#e2e8f0] last:border-b-0 transition-colors ${
                  d.selected
                    ? 'bg-[#eff6ff] text-[#2563eb] border-l-[3px] border-l-[#2563eb]'
                    : 'hover:bg-[#f7fafc] text-[#1a202c]'
                }`}
                style={FONT}
              >
                {d.selected ? (
                  <Check className="w-3.5 h-3.5 text-[#38a169] flex-shrink-0" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-[#3182ce] flex-shrink-0" />
                )}
                <span className="flex-1 truncate">{d.baseName}</span>
                <span className="flex items-center gap-1 flex-shrink-0">
                  {isCustom && (
                    <span className="text-[10px] px-1 py-0.5 rounded-sm bg-[#fef3c7] text-[#92400e] flex-shrink-0">
                      自定义
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        children
      )}
    </>
  );
};

export default DiagnosisQuickSearch;
