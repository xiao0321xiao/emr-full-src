import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  RefreshCw,
} from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Label } from '@client/src/components/ui/label';
import {
  Card,
  CardContent,
} from '@client/src/components/ui/card';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { ScrollArea } from '@client/src/components/ui/scroll-area';

import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import {
  DRUG_SPEC_LIST,
  searchDrugSpecs,
  type DrugSpecItem,
  extractDoseUnitFromSpec,
} from '@client/src/data/drugs';

export interface OrderFormData {
  drugId: string;
  drugName: string;
  manufacturer: string;
  spec: string;
  brandName: string;
  packageSpec: string;
  unit: string;

  usageMode: 'simple' | 'segmented';

  doseAmount: string;
  doseUnit: string;
  frequency: string;
  timeSpec: string;

  segments: Array<{ id: string; timePoint: string; doseAmount: string; doseUnit: string }>;

  usageRoute: string;
  administrationRoute: string;
  courseDays: string;
  boxCount: string;

  category: string;
  executionTime: string;
  remark: string;
  nonDrugAdvice: string;

  isRefused: boolean;
  refuseType: string;
  refuseReason: string;

  previewTitle: string;
  previewDetail: string;
  contentText: string;
}

export interface OrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  orderType: 'long_term' | 'temp';
  initialData?: Partial<OrderFormData>;
  onConfirm: (data: OrderFormData) => void;
  categoryOptions?: string[];
}

const FREQUENCY_OPTIONS = [
  '不限',
  '每日1次(QD)',
  '每日2次(BID)',
  '每日3次(TID)',
  '每日4次(QID)',
  '每6小时1次(Q6H)',
  '每8小时1次(Q8H)',
  '每12小时1次(Q12H)',
  '每晚1次(QN)',
  '每周1次',
  '隔日1次(QOD)',
  '必要时(PRN)',
  '立即执行',
];

const TIME_OPTIONS = [
  '不限',
  '晨起空腹',
  '早餐后',
  '午餐后',
  '晚餐后',
  '睡前',
  '餐中',
  '空腹',
];

const USAGE_ROUTE_OPTIONS = [
  '口服',
  '静脉滴注',
  '静脉注射',
  '肌肉注射',
  '皮下注射',
  '外用',
  '雾化吸入',
  '舌下含服',
  '直肠给药',
  '鼻饲',
];

const ADMINISTRATION_ROUTE_OPTIONS = [
  '请选择途径',
  '口服',
  '静脉',
  '肌肉',
  '皮下',
  '外用',
  '吸入',
  '舌下',
  '直肠',
];

const DOSE_UNIT_OPTIONS = ['mg', 'g', 'ml', '片', '粒', '支', '单位', 'μg'];

const SEGMENT_TIME_OPTIONS = [
  '早餐前',
  '早餐后',
  '午餐前',
  '午餐后',
  '晚餐前',
  '晚餐后',
  '睡前',
  '晨起',
];

const DEFAULT_CATEGORY_OPTIONS = [
  '药物治疗',
  '心理治疗',
  '康复治疗',
  '辅助检查',
  '其他',
];

const REFUSE_TYPE_OPTIONS = [
  '拒绝药物',
  '拒绝检查',
  '拒绝治疗',
  '其他',
];

const TIME_POINT_LABEL_MAP: Record<string, string> = {
  '早餐前': '早',
  '早餐后': '早',
  '午餐前': '午',
  '午餐后': '午',
  '晚餐前': '晚',
  '晚餐后': '晚',
  '睡前': '睡前',
  '晨起': '晨起',
};

function genSegmentId(): string {
  return `seg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function inferDoseUnit(drug: DrugSpecItem): string {
  const form = drug.dosageForm || '';
  if (/片|缓释片|控释片|肠溶片|分散片|咀嚼片|泡腾片|舌下片|含片|糖衣片/.test(form)) {
    return '片';
  }
  if (/胶囊|软胶囊|肠溶胶囊/.test(form)) {
    return '粒';
  }
  if (/注射液|注射剂|粉针剂|冻干粉/.test(form)) {
    return 'ml';
  }
  if (/口服溶液|糖浆|合剂|混悬液|干混悬剂|滴剂/.test(form)) {
    return 'ml';
  }
  if (/颗粒|散剂|冲剂/.test(form)) {
    return '袋';
  }
  const fromSpec = extractDoseUnitFromSpec(drug.spec);
  if (fromSpec) return fromSpec;
  return 'mg';
}

function extractDoseNumber(spec: string): string {
  const match = spec.match(/(\d+(?:\.\d+)?)\s*(?:mg|g|ml|μg)\b/i);
  if (match) return match[1];
  return '';
}

export default function OrderDialog({
  open,
  onOpenChange,
  title = '新开医嘱',
  orderType,
  initialData,
  onConfirm,
  categoryOptions = DEFAULT_CATEGORY_OPTIONS,
}: OrderDialogProps) {
  const { results: drugResults, search: searchDrugs, nhsaLoading } = useMixedDrugSearch({ commonLimit: 30, nhsaLimit: 30 });

  const [searchKeyword, setSearchKeyword] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState<DrugSpecItem | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [usageMode, setUsageMode] = useState<'simple' | 'segmented'>('simple');

  const [doseAmount, setDoseAmount] = useState('');
  const [doseUnit, setDoseUnit] = useState('mg');
  const [frequency, setFrequency] = useState(orderType === 'long_term' ? '每日1次(QD)' : '立即执行');
  const [timeSpec, setTimeSpec] = useState('不限');

  const [segments, setSegments] = useState<Array<{ id: string; timePoint: string; doseAmount: string; doseUnit: string }>>([
    { id: genSegmentId(), timePoint: '早餐后', doseAmount: '', doseUnit: 'mg' },
    { id: genSegmentId(), timePoint: '午餐后', doseAmount: '', doseUnit: 'mg' },
    { id: genSegmentId(), timePoint: '晚餐后', doseAmount: '', doseUnit: 'mg' },
  ]);

  const [usageRoute, setUsageRoute] = useState('口服');
  const [administrationRoute, setAdministrationRoute] = useState('请选择途径');
  const [courseDays, setCourseDays] = useState('');
  const [boxCount, setBoxCount] = useState('1');

  const [category, setCategory] = useState(categoryOptions[0] || '药物治疗');
  const [executionTime, setExecutionTime] = useState('');
  const [remark, setRemark] = useState('');
  const [nonDrugAdvice, setNonDrugAdvice] = useState('');
  const [showNonDrug, setShowNonDrug] = useState(false);

  const [isRefused, setIsRefused] = useState(false);
  const [refuseType, setRefuseType] = useState('');
  const [refuseReason, setRefuseReason] = useState('');

  const [specDialogOpen, setSpecDialogOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      const d = initialData;
      setSearchKeyword(d.drugName || '');
      setDoseAmount(d.doseAmount || '');
      setDoseUnit(d.doseUnit || 'mg');
      setFrequency(d.frequency || (orderType === 'long_term' ? '每日1次(QD)' : '立即执行'));
      setTimeSpec(d.timeSpec || '不限');
      setUsageMode(d.usageMode || 'simple');
      if (d.segments && d.segments.length > 0) {
        setSegments(d.segments.map((s) => ({ ...s, id: s.id || genSegmentId() })));
      }
      setUsageRoute(d.usageRoute || '口服');
      setAdministrationRoute(d.administrationRoute || '请选择途径');
      setCourseDays(d.courseDays || '');
      setBoxCount(d.boxCount || '1');
      setCategory(d.category || categoryOptions[0] || '药物治疗');
      setExecutionTime(d.executionTime || '');
      setRemark(d.remark || '');
      setNonDrugAdvice(d.nonDrugAdvice || '');
      setIsRefused(!!d.isRefused);
      setRefuseType(d.refuseType || '');
      setRefuseReason(d.refuseReason || '');
      if (d.drugId) {
        const found = DRUG_SPEC_LIST.find((x) => x.id === d.drugId);
        if (found) setSelectedDrug(found);
      }
    } else {
      setSearchKeyword('');
      setSelectedDrug(null);
      setDoseAmount('');
      setDoseUnit('mg');
      setFrequency(orderType === 'long_term' ? '每日1次(QD)' : '立即执行');
      setTimeSpec('不限');
      setUsageMode('simple');
      setSegments([
        { id: genSegmentId(), timePoint: '早餐后', doseAmount: '', doseUnit: 'mg' },
        { id: genSegmentId(), timePoint: '午餐后', doseAmount: '', doseUnit: 'mg' },
        { id: genSegmentId(), timePoint: '晚餐后', doseAmount: '', doseUnit: 'mg' },
      ]);
      setUsageRoute('口服');
      setAdministrationRoute('请选择途径');
      setCourseDays('');
      setBoxCount('1');
      setCategory(categoryOptions[0] || '药物治疗');
      setExecutionTime('');
      setRemark('');
      setNonDrugAdvice('');
      setShowNonDrug(false);
      setIsRefused(false);
      setRefuseType('');
      setRefuseReason('');
    }
  }, [open, initialData, orderType, categoryOptions]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchKeyword(value);
      searchDrugs(value);
      setShowDropdown(true);
    },
    [searchDrugs],
  );

  const handleSelectDrug = useCallback(
    (drug: DrugSpecItem) => {
      setSelectedDrug(drug);
      setSearchKeyword(`${drug.genericName} ${drug.brandName ? `(${drug.brandName})` : ''} ${drug.spec}`);
      setShowDropdown(false);
      const unit = inferDoseUnit(drug);
      setDoseUnit(unit);
      const doseNum = extractDoseNumber(drug.spec) || '';
      if (drug.defaultDosage) {
        const m = drug.defaultDosage.match(/(\d+(?:\.\d+)?)/);
        setDoseAmount(m ? m[1] : doseNum);
      } else {
        setDoseAmount(doseNum);
      }
      if (drug.defaultFrequency) {
        setFrequency(drug.defaultFrequency);
      } else {
        setFrequency(orderType === 'long_term' ? '每日1次(QD)' : '立即执行');
      }
      if (drug.defaultUsage) {
        setUsageRoute(drug.defaultUsage);
        if (drug.defaultUsage === '口服') {
          setAdministrationRoute('口服');
        } else if (/静脉/.test(drug.defaultUsage)) {
          setAdministrationRoute('静脉');
        } else if (/肌肉/.test(drug.defaultUsage)) {
          setAdministrationRoute('肌肉');
        } else if (/皮下/.test(drug.defaultUsage)) {
          setAdministrationRoute('皮下');
        }
      }
      setSegments((segs) =>
        segs.map((s) => ({
          ...s,
          doseUnit: unit,
          doseAmount: s.doseAmount || doseNum,
        })),
      );
    },
    [orderType],
  );

  const sameGenericDrugs = useMemo(() => {
    if (!selectedDrug) return [];
    return DRUG_SPEC_LIST.filter(
      (d) => d.genericName === selectedDrug.genericName && d.id !== selectedDrug.id,
    );
  }, [selectedDrug]);

  const addSegment = () => {
    setSegments((prev) => [
      ...prev,
      { id: genSegmentId(), timePoint: '睡前', doseAmount: '', doseUnit: doseUnit },
    ]);
  };

  const removeSegment = (id: string) => {
    setSegments((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSegment = (id: string, field: string, value: string) => {
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const buildPreview = useMemo(() => {
    if (!selectedDrug) {
      return { title: '', detail: '' };
    }
    const drugLabel = selectedDrug.genericName;
    const specLabel = selectedDrug.spec;
    const manuLabel = selectedDrug.manufacturer;
    const boxLabel = boxCount ? ` × ${boxCount}盒` : '';
    const title = `${drugLabel}[${manuLabel}][${specLabel}]${boxLabel}`;

    let detail = '';
    if (usageMode === 'simple') {
      const dosePart = doseAmount ? `每次${doseAmount}${doseUnit}` : '';
      const freqPart = frequency && frequency !== '不限' ? `，${frequency}` : '';
      detail = `${usageRoute}${dosePart ? `，${dosePart}` : ''}${freqPart}`;
    } else {
      const validSegs = segments.filter((s) => s.doseAmount && parseFloat(s.doseAmount) > 0);
      if (validSegs.length > 0) {
        const segStrs = validSegs.map((s) => {
          const label = TIME_POINT_LABEL_MAP[s.timePoint] || s.timePoint;
          return `${label}${s.doseAmount}${s.doseUnit}`;
        });
        detail = `${usageRoute}，${segStrs.join('、')}`;
      } else {
        detail = `${usageRoute}`;
      }
    }

    if (timeSpec && timeSpec !== '不限' && usageMode === 'simple') {
      detail += `，${timeSpec}`;
    }
    if (courseDays) {
      detail += `，疗程${courseDays}天`;
    }
    if (remark) {
      detail += `（${remark}）`;
    }

    return { title, detail };
  }, [selectedDrug, usageMode, doseAmount, doseUnit, frequency, timeSpec, segments, usageRoute, courseDays, remark, boxCount]);

  const buildContentText = useCallback((): string => {
    if (!selectedDrug) return '';
    const lines: string[] = [];
    lines.push(`${selectedDrug.genericName} ${selectedDrug.spec}`);
    if (selectedDrug.manufacturer) {
      lines.push(`厂家：${selectedDrug.manufacturer}`);
    }
    if (usageMode === 'simple') {
      const dosePart = doseAmount ? `每次${doseAmount}${doseUnit}` : '';
      const freqPart = frequency && frequency !== '不限' ? `，${frequency}` : '';
      if (dosePart || freqPart) {
        lines.push(`剂量：${dosePart}${freqPart}`);
      }
      if (timeSpec && timeSpec !== '不限') {
        lines.push(`时间：${timeSpec}`);
      }
    } else {
      const validSegs = segments.filter((s) => s.doseAmount && parseFloat(s.doseAmount) > 0);
      if (validSegs.length > 0) {
        const segStrs = validSegs.map((s) => `${s.timePoint} ${s.doseAmount}${s.doseUnit}`);
        lines.push(`分时段：${segStrs.join('；')}`);
      }
    }
    lines.push(`用法：${usageRoute}`);
    if (administrationRoute && administrationRoute !== '请选择途径') {
      lines.push(`给药途径：${administrationRoute}`);
    }
    if (courseDays) {
      lines.push(`疗程：${courseDays}天`);
    }
    if (boxCount) {
      lines.push(`数量：${boxCount}盒`);
    }
    lines.push(`类别：${category}`);
    if (executionTime) {
      lines.push(`执行时间：${executionTime}`);
    }
    if (remark) {
      lines.push(`备注：${remark}`);
    }
    if (nonDrugAdvice) {
      lines.push(`非药物建议：${nonDrugAdvice}`);
    }
    if (isRefused) {
      lines.push(`患者拒绝：${refuseType || '未指定'}`);
      if (refuseReason) lines.push(`拒绝原因：${refuseReason}`);
    }
    return lines.join('\n');
  }, [selectedDrug, usageMode, doseAmount, doseUnit, frequency, timeSpec, segments, usageRoute, administrationRoute, courseDays, boxCount, category, executionTime, remark, nonDrugAdvice, isRefused, refuseType, refuseReason]);

  const handleConfirm = () => {
    if (!selectedDrug) {
      logger.warn('医嘱未选择药品');
      return;
    }
    if (usageMode === 'simple') {
      if (!doseAmount || parseFloat(doseAmount) <= 0) {
        logger.warn('医嘱剂量无效');
        return;
      }
    } else {
      const hasValid = segments.some((s) => s.doseAmount && parseFloat(s.doseAmount) > 0);
      if (!hasValid) {
        logger.warn('分时段医嘱无有效剂量');
        return;
      }
    }

    const preview = buildPreview;
    const contentText = buildContentText();

    const data: OrderFormData = {
      drugId: selectedDrug.id,
      drugName: selectedDrug.genericName,
      manufacturer: selectedDrug.manufacturer,
      spec: selectedDrug.spec,
      brandName: selectedDrug.brandName,
      packageSpec: selectedDrug.packageSpec,
      unit: selectedDrug.unit,
      usageMode,
      doseAmount,
      doseUnit,
      frequency,
      timeSpec,
      segments,
      usageRoute,
      administrationRoute,
      courseDays,
      boxCount,
      category,
      executionTime,
      remark,
      nonDrugAdvice,
      isRefused,
      refuseType,
      refuseReason,
      previewTitle: preview.title,
      previewDetail: preview.detail,
      contentText,
    };
    onConfirm(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold text-[#1a202c]">{title}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-5">
            {/* 药品选择 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#4a5568]">药品选择</Label>
              <div className="relative" ref={dropdownRef}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <Input
                    ref={searchInputRef}
                    placeholder="输入药品名/商品名搜索"
                    value={searchKeyword}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => {
                      setShowDropdown(true);
                      if (searchKeyword) searchDrugs(searchKeyword);
                    }}
                    className="pl-9"
                  />
                </div>
                {showDropdown && (
                  <div className="absolute z-50 mt-1 w-full bg-white border rounded-md shadow-lg max-h-64 overflow-hidden">
                    <ScrollArea className="max-h-64">
                      {drugResults.length === 0 && !nhsaLoading ? (
                        <div className="py-8 text-center text-sm text-[#a0aec0]">未找到匹配的药品</div>
                      ) : (
                        <div className="py-1">
                          {drugResults.map((r) => (
                            <div
                              key={r.drug.id}
                              className="px-3 py-2 hover:bg-[#f7fafc] cursor-pointer text-sm"
                              onClick={() => handleSelectDrug(r.drug)}
                            >
                              <div className="font-medium text-[#1a202c]">
                                {r.drug.genericName}
                                {r.drug.brandName && r.drug.brandName !== r.drug.genericName && (
                                  <span className="text-[#718096] font-normal ml-1">（{r.drug.brandName}）</span>
                                )}
                              </div>
                              <div className="text-xs text-[#718096]">
                                {r.drug.spec} · {r.drug.manufacturer}
                              </div>
                            </div>
                          ))}
                          {nhsaLoading && (
                            <div className="px-3 py-2 text-xs text-[#a0aec0] text-center">正在搜索医保目录...</div>
                          )}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                )}
              </div>

              {selectedDrug && (
                <Card className="mt-2 border-[#e2e8f0] bg-[#f7fafc]">
                  <CardContent className="p-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-semibold text-[#1a202c] truncate">
                        {selectedDrug.genericName}
                        {selectedDrug.brandName && selectedDrug.brandName !== selectedDrug.genericName && (
                          <span className="text-[#4a5568] font-normal ml-1">（{selectedDrug.brandName}）</span>
                        )}
                      </div>
                      <div className="text-xs text-[#718096] mt-1">{selectedDrug.manufacturer}</div>
                      <div className="text-xs text-[#718096] mt-0.5">
                        {selectedDrug.spec} · {selectedDrug.packageSpec}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSpecDialogOpen(true)}
                      className="shrink-0"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      更换厂家规格
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* 用法模式切换 */}
            <Tabs value={usageMode} onValueChange={(v) => setUsageMode(v as 'simple' | 'segmented')} className="w-full">
              <TabsList className="w-64">
                <TabsTrigger value="simple">简易模式</TabsTrigger>
                <TabsTrigger value="segmented">分时段模式</TabsTrigger>
              </TabsList>

              <TabsContent value="simple" className="mt-3 space-y-4">
                {/* 第一行：剂量 / 频次 / 时间 */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">每次剂量</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={doseAmount}
                        onChange={(e) => setDoseAmount(e.target.value)}
                        placeholder="剂量"
                        className="flex-1"
                      />
                      <Select value={doseUnit} onValueChange={setDoseUnit}>
                        <SelectTrigger className="w-[88px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DOSE_UNIT_OPTIONS.map((u) => (
                            <SelectItem key={u} value={u}>{u}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">频次</Label>
                    <Select value={frequency} onValueChange={setFrequency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <ScrollArea className="max-h-56">
                          {FREQUENCY_OPTIONS.map((f) => (
                            <SelectItem key={f} value={f}>{f}</SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">时间</Label>
                    <Select value={timeSpec} onValueChange={setTimeSpec}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* 第二行：用法 / 给药途径 / 疗程 / 盒数 */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">用法</Label>
                    <Select value={usageRoute} onValueChange={setUsageRoute}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <ScrollArea className="max-h-56">
                          {USAGE_ROUTE_OPTIONS.map((r) => (
                            <SelectItem key={r} value={r}>{r}</SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">给药途径</Label>
                    <Select value={administrationRoute} onValueChange={setAdministrationRoute}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMINISTRATION_ROUTE_OPTIONS.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">疗程（天）</Label>
                    <Input
                      type="number"
                      value={courseDays}
                      onChange={(e) => setCourseDays(e.target.value)}
                      placeholder="天数"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">盒数</Label>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() =>
                          setBoxCount((v) => String(Math.max(1, (parseInt(v) || 1) - 1)))
                        }
                      >
                        <span className="text-base leading-none">−</span>
                      </Button>
                      <Input
                        type="number"
                        value={boxCount}
                        onChange={(e) => setBoxCount(e.target.value)}
                        className="text-center"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() =>
                          setBoxCount((v) => String((parseInt(v) || 0) + 1))
                        }
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="segmented" className="mt-3 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm text-[#4a5568]">分时段用药</Label>
                    <Button variant="outline" size="sm" onClick={addSegment}>
                      <Plus className="w-3 h-3 mr-1" />
                      添加时段
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {segments.map((seg, idx) => (
                      <div key={seg.id} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-4 space-y-1.5">
                          <Label className="text-xs text-[#718096]">时间点</Label>
                          <Select value={seg.timePoint} onValueChange={(v) => updateSegment(seg.id, 'timePoint', v)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SEGMENT_TIME_OPTIONS.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-3 space-y-1.5">
                          <Label className="text-xs text-[#718096]">剂量</Label>
                          <Input
                            type="number"
                            value={seg.doseAmount}
                            onChange={(e) => updateSegment(seg.id, 'doseAmount', e.target.value)}
                            placeholder="剂量"
                          />
                        </div>
                        <div className="col-span-3 space-y-1.5">
                          <Label className="text-xs text-[#718096]">单位</Label>
                          <Select value={seg.doseUnit} onValueChange={(v) => updateSegment(seg.id, 'doseUnit', v)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {DOSE_UNIT_OPTIONS.map((u) => (
                                <SelectItem key={u} value={u}>{u}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2 flex justify-end pb-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-[#a0aec0] hover:text-[#e53e3e]"
                            onClick={() => removeSegment(seg.id)}
                            disabled={segments.length <= 1}
                            aria-label={`删除第${idx + 1}段`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">用法</Label>
                    <Select value={usageRoute} onValueChange={setUsageRoute}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <ScrollArea className="max-h-56">
                          {USAGE_ROUTE_OPTIONS.map((r) => (
                            <SelectItem key={r} value={r}>{r}</SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">给药途径</Label>
                    <Select value={administrationRoute} onValueChange={setAdministrationRoute}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMINISTRATION_ROUTE_OPTIONS.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">疗程（天）</Label>
                    <Input
                      type="number"
                      value={courseDays}
                      onChange={(e) => setCourseDays(e.target.value)}
                      placeholder="天数"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm text-[#4a5568]">盒数</Label>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() =>
                          setBoxCount((v) => String(Math.max(1, (parseInt(v) || 1) - 1)))
                        }
                      >
                        <span className="text-base leading-none">−</span>
                      </Button>
                      <Input
                        type="number"
                        value={boxCount}
                        onChange={(e) => setBoxCount(e.target.value)}
                        className="text-center"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() =>
                          setBoxCount((v) => String((parseInt(v) || 0) + 1))
                        }
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* 处方预览 */}
            <Card className="border-[#bee3f8] bg-[#ebf8ff]">
              <CardContent className="p-4 space-y-2">
                <div className="text-xs font-medium text-[#2b6cb0]">处方预览</div>
                <div className="text-sm font-semibold text-[#1a202c]">
                  {buildPreview.title || '请选择药品'}
                </div>
                <div className="text-sm text-[#4a5568]">
                  {buildPreview.detail || '—'}
                </div>
              </CardContent>
            </Card>

            {/* 备注 */}
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">备注（作用/用途）</Label>
              <Textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="如：稳定心境、控制思维奔逸"
                className="resize-none h-[60px]"
              />
            </div>

            {/* 非药物治疗 */}
            <div className="border border-[#e2e8f0] rounded-md overflow-hidden">
              <button
                type="button"
                className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-[#4a5568] hover:bg-[#f7fafc] bg-white"
                onClick={() => setShowNonDrug((v) => !v)}
              >
                <span>非药物治疗/其他建议</span>
                {showNonDrug ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {showNonDrug && (
                <div className="px-4 pb-4 pt-2 border-t border-[#e2e8f0] bg-[#f7fafc]">
                  <Textarea
                    value={nonDrugAdvice}
                    onChange={(e) => setNonDrugAdvice(e.target.value)}
                    placeholder="如：心理治疗、康复指导、饮食建议等"
                    className="resize-none h-[72px] bg-white"
                  />
                </div>
              )}
            </div>

            {/* 类别 / 执行时间 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm text-[#4a5568]">类别</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm text-[#4a5568]">执行时间</Label>
                <Input
                  value={executionTime}
                  onChange={(e) => setExecutionTime(e.target.value)}
                  placeholder="如：今日 09:00"
                />
              </div>
            </div>

            {/* 患者拒绝 */}
            <div className="space-y-2 border-t border-[#e2e8f0] pt-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="refuse-check"
                  checked={isRefused}
                  onCheckedChange={(v) => setIsRefused(!!v)}
                />
                <label htmlFor="refuse-check" className="text-sm text-[#4a5568] cursor-pointer">
                  患者拒绝该医嘱
                </label>
              </div>
              {isRefused && (
                <div className="grid grid-cols-2 gap-3 pl-6">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#718096]">拒绝类型</Label>
                    <Select value={refuseType} onValueChange={setRefuseType}>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        {REFUSE_TYPE_OPTIONS.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#718096]">拒绝原因</Label>
                    <Input
                      value={refuseReason}
                      onChange={(e) => setRefuseReason(e.target.value)}
                      placeholder="如：担心副作用"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-3 border-t gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleConfirm} className="bg-[#2b6cb0] hover:bg-[#2c5282]">
            确认开具
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* 更换厂家规格子对话框 */}
      <Dialog open={specDialogOpen} onOpenChange={setSpecDialogOpen}>
        <DialogContent className="sm:max-w-[560px] max-h-[70vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-base font-semibold">更换厂家/规格</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-4">
            {sameGenericDrugs.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#a0aec0]">暂无同通用名的其他规格</div>
            ) : (
              <div className="space-y-2">
                {sameGenericDrugs.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 border border-[#e2e8f0] rounded-md hover:border-[#2b6cb0] hover:bg-[#f7fafc] cursor-pointer transition-colors"
                    onClick={() => {
                      handleSelectDrug(d);
                      setSpecDialogOpen(false);
                    }}
                  >
                    <div className="text-sm font-medium text-[#1a202c]">
                      {d.genericName}
                      {d.brandName && d.brandName !== d.genericName && (
                        <span className="text-[#718096] font-normal ml-1">（{d.brandName}）</span>
                      )}
                    </div>
                    <div className="text-xs text-[#718096] mt-1">
                      {d.spec} · {d.packageSpec} · {d.manufacturer}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
