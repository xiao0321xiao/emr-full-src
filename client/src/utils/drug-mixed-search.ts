import { useCallback, useRef, useState } from 'react';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import {
  DRUG_SPEC_LIST,
  searchDrugSpecs,
  type DrugSpecItem,
} from '@client/src/data/drugs';
import {
  loadNhsaDrugs,
  searchNhsaDrugs,
  getNhsaDrugStatus,
  type NhsaDrugItem,
} from '@client/src/data/drug-nhsa-loader';

export interface HospitalDrugItem {
  id?: string;
  drugKey?: string;
  name: string;
  spec?: string;
  manufacturer?: string;
  unit?: string;
  price?: number;
  stock?: number;
}

export interface MixedDrugResult {
  drug: DrugSpecItem;
  source: 'hospital' | 'common' | 'nhsa';
  nhsaItem?: NhsaDrugItem;
  hospitalItem?: HospitalDrugItem;
}

/** 医院药库条目 → 统一药品结构 */
export function hospitalDrugToDrugSpec(d: HospitalDrugItem): DrugSpecItem {
  return {
    id: `hospital-${d.id || d.drugKey || d.name}`,
    genericName: d.name,
    brandName: d.name,
    dosageForm: '片剂',
    spec: d.spec || '',
    packageSpec: d.spec || '',
    manufacturer: d.manufacturer || '',
    unit: d.unit || '盒',
    price: Number(d.price) || 0,
    stock: Number(d.stock) || 0,
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '',
    category: '医院药库',
  };
}

/**
 * 将医保库药品转换为 DrugSpecItem 格式（兼容核心字段）
 */
export function nhsaDrugToDrugSpec(d: NhsaDrugItem): DrugSpecItem {
  return {
    id: `nhsa-${d.code}`,
    genericName: d.genericName,
    brandName: d.tradeName || d.genericName,
    dosageForm: d.dosageForm || '片剂',
    spec: d.spec || '',
    packageSpec: '',
    manufacturer: d.manufacturer || '',
    unit: '盒',
    price: 0,
    stock: 0,
    defaultUsage: d.dosageForm?.includes('注射') ? '静脉滴注' : '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: d.spec || '',
    category: '医保目录',
  };
}

interface UseMixedDrugSearchOptions {
  /** 常用药返回条数（默认 20） */
  commonLimit?: number;
  /** 医保目录返回条数（默认 30） */
  nhsaLimit?: number;
}

/**
 * 混合药品搜索 Hook
 * - 有关键词：同时搜常用药 + 医保全量，合并返回
 * - 无关键词：返回常用药前 N 条
 * - 医保库懒加载（首次搜索有内容时触发）
 */
export function useMixedDrugSearch(options: UseMixedDrugSearchOptions = {}) {
  const { commonLimit = 20, nhsaLimit = 30 } = options;

  const [nhsaLoading, setNhsaLoading] = useState(false);
  const nhsaLoadedRef = useRef(false);
  const nhsaSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mixedResults, setMixedResults] = useState<MixedDrugResult[]>([]);
  const [nhsaTotal, setNhsaTotal] = useState(0);

  // 触发医保库懒加载
  const triggerNhsaLoad = useCallback((): Promise<void> => {
    if (nhsaLoadedRef.current) return Promise.resolve();
    const status = getNhsaDrugStatus();
    if (status.loaded) {
      nhsaLoadedRef.current = true;
      setNhsaLoading(false);
      return Promise.resolve();
    }
    setNhsaLoading(true);
    return loadNhsaDrugs().then(() => {
      nhsaLoadedRef.current = true;
      setNhsaLoading(false);
    });
  }, []);

  /**
   * 执行混合搜索（防抖：医保搜索 200ms 防抖，常用药即时）
   */
  const search = useCallback(
    (keyword: string) => {
      const trimmed = keyword.trim();

      // 无关键词：返回常用药前 commonLimit 条
      if (!trimmed) {
        const common: MixedDrugResult[] = DRUG_SPEC_LIST.slice(0, commonLimit).map(
          (drug) => ({ drug, source: 'common' as const }),
        );
        setMixedResults(common);
        setNhsaTotal(0);
        return;
      }

      // 有关键词：医院药库优先，其次常用药，最后医保目录
      const commonResults = searchDrugSpecs(trimmed).slice(0, commonLimit);
      const commonMapped: MixedDrugResult[] = commonResults.map((drug) => ({
        drug,
        source: 'common' as const,
      }));

      const hospitalPromise = axiosForBackend
        .get('/api/his/drugs', { params: { q: trimmed }, timeout: 8000 })
        .then((res) => (Array.isArray(res?.data?.data) ? res.data.data : []) as HospitalDrugItem[])
        .catch(() => [] as HospitalDrugItem[]);

      hospitalPromise.then((hospitalRows) => {
        const hospitalMapped: MixedDrugResult[] = hospitalRows.map((item) => ({
          drug: hospitalDrugToDrugSpec(item),
          source: 'hospital' as const,
          hospitalItem: item,
        }));
        const seen = new Set<string>();
        const merged: MixedDrugResult[] = [];
        for (const r of [...hospitalMapped, ...commonMapped]) {
          const key = `${r.drug.genericName}|${r.drug.spec}|${r.drug.manufacturer}`;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(r);
          }
        }
        setMixedResults(merged);
      });

      // 触发医保库加载 + 防抖搜索
      triggerNhsaLoad().then(() => {
        if (nhsaSearchTimerRef.current) {
          clearTimeout(nhsaSearchTimerRef.current);
        }
        nhsaSearchTimerRef.current = setTimeout(async () => {
          const kw = keyword.trim();
          if (!kw) return;

          const hospitalRows = await hospitalPromise;
          const hospitalMapped: MixedDrugResult[] = hospitalRows.map((item) => ({
            drug: hospitalDrugToDrugSpec(item),
            source: 'hospital' as const,
            hospitalItem: item,
          }));

          const result = searchNhsaDrugs(kw, { limit: nhsaLimit * 3 });
          setNhsaTotal(result.total);

          const nhsaMapped: MixedDrugResult[] = result.items
            .slice(0, nhsaLimit)
            .map((item) => ({
              drug: nhsaDrugToDrugSpec(item),
              source: 'nhsa' as const,
              nhsaItem: item,
            }));

          // 合并 + 去重（按通用名+规格+厂家）
          const seen = new Set<string>();
          const merged: MixedDrugResult[] = [];

          for (const r of [...hospitalMapped, ...commonMapped]) {
            const key = `${r.drug.genericName}|${r.drug.spec}|${r.drug.manufacturer}`;
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(r);
            }
          }
          for (const r of nhsaMapped) {
            const key = `${r.drug.genericName}|${r.drug.spec}|${r.drug.manufacturer}`;
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(r);
            }
          }

          setMixedResults(merged);
        }, 200);
      });
    },
    [commonLimit, nhsaLimit, triggerNhsaLoad],
  );

  return {
    results: mixedResults,
    nhsaLoading,
    nhsaTotal,
    search,
    triggerNhsaLoad,
  };
}
