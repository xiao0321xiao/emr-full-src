import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Search, Pill, Plus, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  DRUG_SPEC_LIST,
  searchDrugSpecs,
  findDrugSpecsByGenericName,
  formatDrugDisplayName,
  dedupDrugSpecs,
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
import {
  loadCustomDrugs,
  saveCustomDrug,
  searchCustomDrugs,
  findCustomDrugsByGenericName,
} from '@client/src/utils/custom-drug-store';

const DOSAGE_FORM_OPTIONS = [
  '片剂', '胶囊', '注射液', '缓释片', '控释片',
  '颗粒', '口服液', '软膏', '贴剂', '粉针剂',
  '冻干粉针', '滴眼剂', '滴鼻剂', '气雾剂', '栓剂',
  '散剂', '丸剂',
];

const UNIT_OPTIONS = ['盒', '瓶', '支', '袋', '片', '粒', '包'];

const CATEGORY_OPTIONS = [
  '抗精神病药', '抗抑郁药', '抗焦虑药', '催眠镇静药', '心境稳定剂',
  '抗癫痫药', '抗震颤麻痹药', '中枢神经兴奋药', '抗痴呆药',
  '抗生素', '消化系统', '心血管系统', '内分泌系统', '呼吸系统',
  '止痛抗炎', '维生素/营养', '外用药', '其他',
];

const USAGE_OPTIONS = ['口服', '舌下含服', '静脉滴注', '静脉注射', '肌内注射', '皮下注射', '外用', '吸入', '直肠给药'];
const FREQUENCY_OPTIONS = [
  '每日1次(QD)', '每日2次(BID)', '每日3次(TID)', '每日4次(QID)',
  '每6小时1次(Q6H)', '每8小时1次(Q8H)', '每12小时1次(Q12H)',
  '每周1次(QW)', '每周2次(BIW)', '每月1次(QM)',
  '必要时(PRN)', '睡前(QN)', '晨起空腹', '餐中', '餐后',
];

interface DrugSelectBaseProps {
  placeholder?: string;
  disabled?: boolean;
  /** 是否允许自定义添加（默认 true） */
  allowCustom?: boolean;
  className?: string;
}

interface DrugSelectSingleProps extends DrugSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (drug: DrugSpecItem) => void;
}

interface DrugSelectMultiProps extends DrugSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (drugs: DrugSpecItem[]) => void;
  onConfirm?: (drugs: DrugSpecItem[]) => void;
  selected?: DrugSpecItem[];
}

type DrugSelectProps = DrugSelectSingleProps | DrugSelectMultiProps;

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
export function DrugSelect(props: DrugSelectProps) {
  const {
    placeholder = '搜索药品（通用名/商品名/规格/厂家）...',
    disabled = false,
    allowCustom = true,
    className = '',
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;

  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DrugSpecItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Portal 用的定位坐标
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number } | null>(null);

  // 多选模式下的临时选中项
  const [tempSelected, setTempSelected] = useState<Map<string, DrugSpecItem>>(
    new Map(),
  );

  // 医保库加载状态与搜索结果（单独保存，保留完整字段）
  // 搜索时同时搜 common + nhsa，合并展示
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

  // 触发医保库懒加载（首次搜索有内容时触发）
  const triggerNhsaLoad = useCallback(() => {
    if (nhsaLoadedRef.current) return;
    nhsaLoadedRef.current = true; // 设为 true 避免重复触发
    const status = getNhsaDrugStatus();
    if (status.loaded) {
      setNhsaLoading(false);
      return;
    }
    setNhsaLoading(true);
    loadNhsaDrugs().then(() => {
      setNhsaLoading(false);
    });
  }, []);

  // 搜索函数：常用药品搜索，返回 DrugSpecItem[]（合并自定义药品）
  const doSearchCommon = (kw: string): DrugSpecItem[] => {
    const trimmed = kw.trim();
    if (!trimmed) {
      // 无关键词：返回前 20 条常用 + 所有自定义（自定义排在库内之后）
      const base = apiDrugs && apiDrugs.length > 0
        ? apiDrugs.slice(0, 20)
        : DRUG_SPEC_LIST.slice(0, 20);
      const custom = loadCustomDrugs();
      return [...base, ...custom];
    }
    const kwLower = trimmed.toLowerCase();
    let baseResults: DrugSpecItem[] = [];
    if (apiDrugs && apiDrugs.length > 0) {
      baseResults = apiDrugs.filter(
        (drug) =>
          drug.genericName.toLowerCase().includes(kwLower) ||
          drug.brandName.toLowerCase().includes(kwLower) ||
          drug.spec.toLowerCase().includes(kwLower) ||
          drug.manufacturer.toLowerCase().includes(kwLower)
      ).slice(0, 30);
    } else {
      baseResults = searchDrugSpecs(trimmed);
    }
    const customResults = searchCustomDrugs(trimmed);
    // 库内在前，自定义在后，先按 id 去重，再按 通用名+规格+厂家 去重
    const seen = new Set<string>();
    const merged: DrugSpecItem[] = [];
    for (const d of [...baseResults, ...customResults]) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        merged.push(d);
      }
    }
    return dedupDrugSpecs(merged);
  };

  // 医保库搜索（返回 NhsaDrugItem[]，保留完整字段）
  const [nhsaTotal, setNhsaTotal] = useState(0);
  const doSearchNhsa = (kw: string): NhsaDrugItem[] => {
    const trimmed = kw.trim();
    if (!trimmed) { setNhsaTotal(0); return []; }
    const result = searchNhsaDrugs(trimmed, { limit: 200 });
    setNhsaTotal(result.total);
    return result.items;
  };

  // 按通用名查找：仅用于常用药品规格分组（含自定义药品）
  const findByGenericName = (genericName: string): DrugSpecItem[] => {
    let base: DrugSpecItem[] = [];
    if (apiDrugs && apiDrugs.length > 0) {
      const exact = apiDrugs.filter((d) => d.genericName === genericName);
      if (exact.length > 0) base = exact;
      else base = apiDrugs.filter((d) =>
        d.genericName.includes(genericName) || genericName.includes(d.genericName)
      );
    } else {
      base = findDrugSpecsByGenericName(genericName);
    }
    const custom = findCustomDrugsByGenericName(genericName);
    return [...base, ...custom];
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

  // 合并后的搜索结果：common 前 20 条 + nhsa 后 30 条 = 最多 50 条
  const mergedResults: DrugSpecItem[] = useMemo(() => {
    const commonPart = results.slice(0, 20);
    const nhsaPart = nhsaResults.slice(0, 30).map(nhsaDrugToDrugSpec);
    // 去重：按 id 去重（common 里可能已有的医保编码不重复展示）
    const seen = new Set<string>();
    const merged: DrugSpecItem[] = [];
    for (const d of commonPart) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        merged.push(d);
      }
    }
    for (const d of nhsaPart) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        merged.push(d);
      }
    }
    return merged.slice(0, 50);
  }, [results, nhsaResults]);

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    // 常用药品：同步搜索
    const commonItems = doSearchCommon(kw);
    setResults(commonItems);
    setActiveIndex(0);
    // 医保库：有内容时触发加载 + 防抖搜索
    if (kw.trim()) {
      triggerNhsaLoad();
      if (getNhsaDrugStatus().loaded) {
        debouncedNhsaSearch(kw);
      }
    } else {
      setNhsaResults([]);
    }
  };

  const handleFocus = () => {
    setOpen(true);
    // 聚焦时如果没有 keyword 但已有选中值，预填显示文本方便直接编辑
    if (!keyword && !multiple) {
      const val = (props as DrugSelectSingleProps).value;
      if (val) {
        // 从搜索结果或已有数据中回显
        const found = results.find((d) => d.id === val);
        if (found) {
          const display = formatDrugDisplayName(found);
          setKeyword(display);
          handleSearch(display);
          return;
        }
        // 自定义值：直接显示值本身
        if (val.startsWith('custom_')) {
          // 尝试从自定义药品库查找
          const customs = loadCustomDrugs();
          const custom = customs.find((d) => d.id === val);
          if (custom) {
            const display = formatDrugDisplayName(custom);
            setKeyword(display);
            handleSearch(display);
            return;
          }
        }
      }
    }
    if (keyword) {
      handleSearch(keyword);
    } else {
      // 聚焦时显示前 20 条常用药品（医保库无关键词不展示全量）
      const top20 = apiDrugs && apiDrugs.length > 0
        ? apiDrugs.slice(0, 20)
        : DRUG_SPEC_LIST.slice(0, 20);
      setResults(top20);
      setNhsaResults([]);
      setActiveIndex(0);
    }
  };

  // 从 nhsa drug 中提取原始数据（如果有的话）
  const getNhsaRawById = (id: string): NhsaDrugItem | undefined => {
    return nhsaResults.find((d) => d.code === id);
  };

  const handleSelect = (drug: DrugSpecItem) => {
    if (multiple) {
      // 多选模式：直接切换勾选，不弹规格选择窗
      setTempSelected((prev) => {
        const next = new Map(prev);
        if (next.has(drug.id)) {
          next.delete(drug.id);
        } else {
          next.set(drug.id, drug);
        }
        return next;
      });
      return;
    }
    // 单选：医保库来源 → 直接选中，不弹规格选择窗
    const rawNhsa = getNhsaRawById(drug.id);
    if (rawNhsa) {
      (props as DrugSelectSingleProps).onChange(drug);
      setOpen(false);
      setKeyword(formatDrugDisplayName(drug));
      return;
    }
    // 单选：同一通用名多个规格 → 弹出规格选择窗
    const sameGeneric = findByGenericName(drug.genericName);
    if (sameGeneric.length > 1) {
      setSpecGroup(sameGeneric);
      setSpecGenericName(drug.genericName);
      setSpecDialogOpen(true);
      setOpen(false);
    } else {
      (props as DrugSelectSingleProps).onChange(drug);
      setOpen(false);
      setKeyword(formatDrugDisplayName(drug));
    }
  };



  const handleConfirmSpec = (drug: DrugSpecItem) => {
    if (multiple) {
      setTempSelected((prev) => {
        const next = new Map(prev);
        next.set(drug.id, drug);
        return next;
      });
      setSpecDialogOpen(false);
      setOpen(true);
    } else {
      (props as DrugSelectSingleProps).onChange(drug);
      setSpecDialogOpen(false);
      setKeyword(formatDrugDisplayName(drug));
    }
  };

  // 自定义药品弹窗
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [customDialogMode, setCustomDialogMode] = useState<'add-spec' | 'new-drug'>('add-spec');
  const [customForm, setCustomForm] = useState({
    genericName: '',
    brandName: '',
    dosageForm: '片剂',
    dosageFormCustom: '',
    dosageFormUseCustom: false,
    spec: '',
    packageSpec: '',
    manufacturer: '',
    unit: '盒',
    price: '',
    category: '其他',
    defaultUsage: '口服',
    defaultFrequency: '每日1次(QD)',
    defaultDosage: '',
  });
  const [customFormErrors, setCustomFormErrors] = useState<Record<string, string>>({});

  const openCustomDialog = (mode: 'add-spec' | 'new-drug', baseDrug?: DrugSpecItem) => {
    setCustomDialogMode(mode);
    if (baseDrug) {
      // 基于已有药品自定义：预填所有字段，只改规格/价格等差异部分
      setCustomForm({
        genericName: baseDrug.genericName,
        brandName: baseDrug.brandName,
        dosageForm: DOSAGE_FORM_OPTIONS.includes(baseDrug.dosageForm) ? baseDrug.dosageForm : '片剂',
        dosageFormCustom: DOSAGE_FORM_OPTIONS.includes(baseDrug.dosageForm) ? '' : baseDrug.dosageForm,
        dosageFormUseCustom: !DOSAGE_FORM_OPTIONS.includes(baseDrug.dosageForm) && !!baseDrug.dosageForm,
        spec: baseDrug.spec,
        packageSpec: baseDrug.packageSpec,
        manufacturer: baseDrug.manufacturer,
        unit: UNIT_OPTIONS.includes(baseDrug.unit) ? baseDrug.unit : '盒',
        price: baseDrug.price ? String(baseDrug.price) : '',
        category: CATEGORY_OPTIONS.includes(baseDrug.category) ? baseDrug.category : '其他',
        defaultUsage: USAGE_OPTIONS.includes(baseDrug.defaultUsage) ? baseDrug.defaultUsage : '口服',
        defaultFrequency: FREQUENCY_OPTIONS.includes(baseDrug.defaultFrequency)
          ? baseDrug.defaultFrequency
          : '每日1次(QD)',
        defaultDosage: baseDrug.defaultDosage || '',
      });
    } else if (mode === 'add-spec' && keyword.trim()) {
      // 从搜索框直接进入：尝试用 keyword 作为通用名
      setCustomForm({
        genericName: keyword.trim(),
        brandName: '',
        dosageForm: '片剂',
        dosageFormCustom: '',
        dosageFormUseCustom: false,
        spec: '',
        packageSpec: '',
        manufacturer: '',
        unit: '盒',
        price: '',
        category: '其他',
        defaultUsage: '口服',
        defaultFrequency: '每日1次(QD)',
        defaultDosage: '',
      });
    } else {
      setCustomForm({
        genericName: '',
        brandName: '',
        dosageForm: '片剂',
        dosageFormCustom: '',
        dosageFormUseCustom: false,
        spec: '',
        packageSpec: '',
        manufacturer: '',
        unit: '盒',
        price: '',
        category: '其他',
        defaultUsage: '口服',
        defaultFrequency: '每日1次(QD)',
        defaultDosage: '',
      });
    }
    setCustomFormErrors({});
    setCustomDialogOpen(true);
  };

  const validateCustomForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!customForm.genericName.trim()) errors.genericName = '请填写药品通用名';
    if (!customForm.spec.trim()) errors.spec = '请填写规格';
    if (!customForm.packageSpec.trim()) errors.packageSpec = '请填写包装规格';
    if (!customForm.manufacturer.trim()) errors.manufacturer = '请填写生产厂家';
    const priceNum = parseFloat(customForm.price);
    if (!customForm.price || isNaN(priceNum) || priceNum < 0) errors.price = '请填写正确的单价';
    if (customForm.dosageFormUseCustom && !customForm.dosageFormCustom.trim()) {
      errors.dosageForm = '请填写自定义剂型';
    }
    setCustomFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCustomSubmit = () => {
    if (!validateCustomForm()) return;
    const priceNum = parseFloat(customForm.price) || 0;
    const finalDosageForm = customForm.dosageFormUseCustom
      ? customForm.dosageFormCustom.trim()
      : customForm.dosageForm;
    const customDrug: DrugSpecItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      genericName: customForm.genericName.trim(),
      brandName: customForm.brandName.trim() || customForm.genericName.trim(),
      dosageForm: finalDosageForm,
      spec: customForm.spec.trim(),
      packageSpec: customForm.packageSpec.trim(),
      manufacturer: customForm.manufacturer.trim(),
      unit: customForm.unit,
      price: priceNum,
      stock: 0,
      defaultUsage: customForm.defaultUsage,
      defaultFrequency: customForm.defaultFrequency,
      defaultDosage: customForm.defaultDosage.trim(),
      category: customForm.category,
    };
    saveCustomDrug(customDrug);
    if (multiple) {
      setTempSelected((prev) => {
        const next = new Map(prev);
        next.set(customDrug.id, customDrug);
        return next;
      });
      setCustomDialogOpen(false);
    } else {
      (props as DrugSelectSingleProps).onChange(customDrug);
      setCustomDialogOpen(false);
      setOpen(false);
      setSpecDialogOpen(false);
      setKeyword(formatDrugDisplayName(customDrug));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
      }
      return;
    }
    const listCount = mergedResults.length + (showCustomOption ? 1 : 0);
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
        if (activeIndex < mergedResults.length) {
          handleSelect(mergedResults[activeIndex]);
        } else if (showCustomOption) {
          openCustomDialog('add-spec');
        }
        break;
      case 'Escape':
        setOpen(false);
        break;
    }
  };

  // 单选失焦时：如果输入的文本不匹配任何药品，且 allowCustom，快速创建一个最简自定义药品
  const handleBlurQuickCustom = () => {
    if (multiple) return;
    if (!allowCustom) return;
    const kw = keyword.trim();
    if (!kw) return;
    // 检查是否匹配现有结果
    const exactMatch = mergedResults.find(
      (d) => d.genericName.toLowerCase() === kw.toLowerCase() ||
        formatDrugDisplayName(d).toLowerCase() === kw.toLowerCase(),
    );
    if (exactMatch) {
      (props as DrugSelectSingleProps).onChange(exactMatch);
      setKeyword(formatDrugDisplayName(exactMatch));
      return;
    }
    // 检查当前选中的药品显示名是否就是 keyword（即值未变，只是聚焦失焦）
    const currentVal = (props as DrugSelectSingleProps).value;
    if (currentVal) {
      const currentDrug = mergedResults.find((d) => d.id === currentVal);
      if (currentDrug) {
        const currentDisplay = formatDrugDisplayName(currentDrug);
        if (currentDisplay.toLowerCase() === kw.toLowerCase()) {
          return; // 值未变，不重复提交
        }
      } else {
        // 自定义药品：从本地存储查找
        const customs = loadCustomDrugs();
        const customDrug = customs.find((d) => d.id === currentVal);
        if (customDrug) {
          const currentDisplay = formatDrugDisplayName(customDrug);
          if (currentDisplay.toLowerCase() === kw.toLowerCase()) {
            return; // 值未变
          }
        }
      }
    }
    // 快速创建最简自定义药品（通用名=keyword，其他字段留空）
    const quickCustom: DrugSpecItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      genericName: kw,
      brandName: kw,
      dosageForm: '',
      spec: '',
      packageSpec: '',
      manufacturer: '',
      unit: '',
      price: 0,
      stock: 0,
      defaultUsage: '',
      defaultFrequency: '',
      defaultDosage: '',
      category: '快速录入',
    };
    saveCustomDrug(quickCustom);
    (props as DrugSelectSingleProps).onChange(quickCustom);
    setKeyword(formatDrugDisplayName(quickCustom));
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        // 单选：失焦时快速提交自定义输入
        if (!multiple && allowCustom) {
          handleBlurQuickCustom();
        }
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, allowCustom, multiple, mergedResults]);

  // 更新下拉列表位置（Portal + fixed 定位，避免被父容器裁剪）
  // 增加边界碰撞检测：下方空间不足时向上展开
  const updateDropdownPos = useCallback(() => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    const gap = 4;
    // 预估下拉最大高度（max-h-80=320px + 头部约 44px + 边框 = 约 368px）
    const estimatedDropdownHeight = 368;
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

  // 打开/关闭时更新位置 + 监听滚动 resize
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

  // 下拉列表滚动边界处理：滚到顶/底时阻止页面继续滚动
  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (!el) return;
    const scrollEl = el.querySelector('.drug-scroll-area') as HTMLDivElement | null;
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
  }, [open, mergedResults.length]);

  const getStockBadge = (stock: number) => {
    if (stock > 100) return <Badge variant="secondary" className="text-xs">库存充足</Badge>;
    if (stock > 20) return <Badge variant="default" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-50">库存一般</Badge>;
    return <Badge variant="destructive" className="text-xs">库存不足</Badge>;
  };

  const displayPlaceholder = loading ? '加载中...' : placeholder;
  const isNhsaLoading = nhsaLoading;
  const showCustomOption = allowCustom && keyword;

  // 多选模式：打开时同步已选项到临时状态
  const syncTempSelected = () => {
    if (!multiple) return;
    const selectedProp = (props as DrugSelectMultiProps).selected;
    const valArr = Array.isArray(value) ? value : [];
    const map = new Map<string, DrugSpecItem>();
    if (selectedProp && selectedProp.length > 0) {
      for (const d of selectedProp) map.set(d.id, d);
    }
    // 从搜索结果中补全
    for (const d of results) {
      if (valArr.includes(d.id) && !map.has(d.id)) map.set(d.id, d);
    }
    setTempSelected(map);
  };

  // 包裹 handleFocus 同步多选临时状态
  const originalHandleFocus = handleFocus;
  const handleFocusWrapped = () => {
    if (multiple) syncTempSelected();
    originalHandleFocus();
  };

  const handleConfirmMulti = () => {
    const items = Array.from(tempSelected.values());
    const multiProps = props as DrugSelectMultiProps;
    if (multiProps.onConfirm) multiProps.onConfirm(items);
    multiProps.onChange(items);
    setOpen(false);
    setKeyword('');
    setTempSelected(new Map());
  };

  const handleCancelMulti = () => {
    setTempSelected(new Map());
    setOpen(false);
  };

  const displayText = (() => {
    if (!multiple) return keyword;
    const selectedProp = (props as DrugSelectMultiProps).selected;
    if (selectedProp && selectedProp.length > 0) {
      if (selectedProp.length <= 2) {
        return selectedProp.map((d) => formatDrugDisplayName(d)).join('、');
      }
      return `${formatDrugDisplayName(selectedProp[0])} 等${selectedProp.length}项`;
    }
    const valArr = Array.isArray(value) ? value : [];
    return valArr.length > 0 ? `已选 ${valArr.length} 项` : '';
  })();

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          ref={inputRef}
          className={`pl-9 ${value ? '' : ''}`}
          placeholder={displayPlaceholder}
          value={keyword || displayText}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={handleFocusWrapped}
          onKeyDown={handleKeyDown}
          disabled={disabled || loading}
        />
      </div>

      {/* 下拉列表（Portal 渲染到 body，fixed 定位，避免被父容器裁剪） */}
      {open && dropdownPos && typeof document !== 'undefined' && createPortal(
        <div
          ref={listRef}
          className="fixed z-[1000] mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-80 overflow-hidden flex flex-col"
          style={{
            top: dropdownPos.top,
            left: dropdownPos.left,
            width: dropdownPos.width,
          }}
        >
           {/* 头部：加载状态 + 新增按钮 */}
           <div className="flex border-b border-slate-200 bg-slate-50 flex-shrink-0 items-center px-3 py-1.5 gap-2">
             <div className="flex-1 text-xs text-slate-500">
               {isNhsaLoading ? (
                 <span className="inline-flex items-center gap-1">
                   <span className="inline-block w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                   正在加载医保药品库（26.2 万条）...
                 </span>
               ) : keyword && nhsaTotal > 0 ? (
                 <span>医保目录匹配 <span className="font-medium text-slate-700">{nhsaTotal}</span> 条</span>
               ) : (
                 <span>常用药品 + 医保目录，合并搜索</span>
               )}
             </div>
             {allowCustom && (
                <button
                  type="button"
                  className="px-2 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded flex items-center gap-1 flex-shrink-0 transition-colors"
                  onClick={() => openCustomDialog('new-drug')}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">新增</span>
                </button>
              )}
           </div>

          {/* 搜索结果区 */}
          <div className="drug-scroll-area overflow-y-auto flex-1 max-h-[320px]">
            {mergedResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-400">
                {keyword ? '未找到相关药品' : '请输入关键词搜索'}
                {showCustomOption && (
                   <div className="mt-2 space-y-1">
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={() => openCustomDialog('add-spec')}
                       className="w-full"
                     >
                       <Plus className="w-3.5 h-3.5 mr-1" />
                       自定义规格：{keyword}
                     </Button>
                     <Button
                       variant="ghost"
                       size="sm"
                       onClick={() => openCustomDialog('new-drug')}
                       className="w-full text-slate-500"
                     >
                       全新添加药品
                     </Button>
                   </div>
                 )}
              </div>
            ) : (
              <>
                {mergedResults.map((drug, idx) => {
                  const selected = multiple && tempSelected.has(drug.id);
                  const isNhsa = drug.category === '医保目录';
                  const rawNhsa = isNhsa ? getNhsaRawById(drug.id) : null;
                  return (
                    <div
                      key={drug.id}
                      className={`px-3 py-2 cursor-pointer border-b border-slate-50 last:border-b-0 ${selected ? 'bg-blue-50/70' : ''} ${idx === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                      onClick={() => handleSelect(drug)}
                      onMouseEnter={() => setActiveIndex(idx)}
                    >
                      <div className="flex items-start gap-2">
                        {multiple && (
                          <div
                            className={`flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center mt-0.5 ${selected ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300'}`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                           <div className="text-sm font-medium text-slate-800 truncate flex items-center gap-1.5">
                             {drug.genericName}
                             {drug.brandName && drug.brandName !== drug.genericName && (
                               <span className="text-slate-500 font-normal">（{drug.brandName}）</span>
                             )}
                             {isNhsa && (
                               <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 font-normal bg-emerald-50 text-emerald-700 border-emerald-100">
                                 医保
                               </Badge>
                             )}
                             {drug.id.startsWith('custom_') && (
                               <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 font-normal bg-purple-50 text-purple-700 border-purple-100">
                                  自定义
                               </Badge>
                             )}
                             {rawNhsa && rawNhsa.otc === 1 && (
                               <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 font-normal bg-orange-50 text-orange-700 border-orange-100">
                                 OTC
                               </Badge>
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
                          {isNhsa && rawNhsa && (
                            <div className="text-xs text-slate-400 mt-0.5 truncate">
                              批准文号：{rawNhsa.approvalNumber || '-'}
                            </div>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          {drug.price > 0 ? (
                            <>
                              <div className="text-sm text-blue-600 font-semibold">¥{drug.price.toFixed(2)}</div>
                              <div className="text-[11px] text-slate-400">/{drug.unit}</div>
                            </>
                          ) : isNhsa ? (
                            <>
                              <div className="text-[11px] text-slate-400">医保编码</div>
                              <div className="text-xs text-slate-500 font-mono truncate max-w-[80px]">{drug.id}</div>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {showCustomOption && mergedResults.length > 0 && (
                  <div
                    className={`px-3 py-2 cursor-pointer border-t border-slate-100 ${
                      activeIndex === mergedResults.length ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                    onClick={() => {
                      const base = results[0];
                      if (base) openCustomDialog('add-spec', base);
                      else openCustomDialog('add-spec');
                    }}
                    onMouseEnter={() => setActiveIndex(mergedResults.length)}
                  >
                    <div className="text-sm text-blue-600 font-medium flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      自定义规格：{keyword}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">基于以上药品信息快速添加新规格</div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 多选模式底部操作栏 */}
          {multiple && (
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-200 bg-slate-50 flex-shrink-0">
              <span className="text-xs text-slate-500">
                已选 <span className="font-semibold text-blue-600">{tempSelected.size}</span> 项
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleCancelMulti} className="h-7 text-xs">
                  取消
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirmMulti}
                  disabled={tempSelected.size === 0}
                  className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                >
                  确认
                </Button>
              </div>
            </div>
          )}
        </div>
      , document.body)}

      {/* 自定义药品弹窗 */}
      <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-blue-600" />
              {customDialogMode === 'add-spec' ? '自定义规格' : '新增药品'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              填写药品详细信息，保存后将作为自定义药品加入可选列表
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto -mx-6 px-6 space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-slate-600">通用名 <span className="text-red-500">*</span></Label>
              <Input
                value={customForm.genericName}
                onChange={(e) => setCustomForm({ ...customForm, genericName: e.target.value })}
                placeholder="如：阿莫西林胶囊"
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-slate-600">品牌 / 商品名</Label>
              <Input
                value={customForm.brandName}
                onChange={(e) => setCustomForm({ ...customForm, brandName: e.target.value })}
                placeholder="如：阿莫仙"
                className="h-9 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">剂型</Label>
                <Select value={customForm.dosageForm} onValueChange={(v) => setCustomForm({ ...customForm, dosageForm: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOSAGE_FORM_OPTIONS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">规格</Label>
                <Input
                  value={customForm.spec}
                  onChange={(e) => setCustomForm({ ...customForm, spec: e.target.value })}
                  placeholder="如：0.25g*30片"
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">包装规格</Label>
                <Input
                  value={customForm.packageSpec}
                  onChange={(e) => setCustomForm({ ...customForm, packageSpec: e.target.value })}
                  placeholder="如：30片/盒"
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">生产厂家</Label>
                <Input
                  value={customForm.manufacturer}
                  onChange={(e) => setCustomForm({ ...customForm, manufacturer: e.target.value })}
                  placeholder="如：珠海联邦制药"
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">计价单位</Label>
                <Select value={customForm.unit} onValueChange={(v) => setCustomForm({ ...customForm, unit: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNIT_OPTIONS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">单价（元）</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={customForm.price}
                  onChange={(e) => setCustomForm({ ...customForm, price: e.target.value })}
                  placeholder="如：25.80"
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setCustomDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleCustomSubmit}
              disabled={!customForm.genericName.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              保存并选择
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
