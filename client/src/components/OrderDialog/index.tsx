import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Star,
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
import { Badge } from '@client/src/components/ui/badge';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { ScrollArea } from '@client/src/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';

import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import {
  DRUG_SPEC_LIST,
  findDrugSpecsByGenericName,
  type DrugSpecItem,
  extractDoseUnitFromSpec,
} from '@client/src/data/drugs';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { COMMON_DRUG_GROUPS, type CommonDrugTemplate } from './common-drug-groups';

export interface DiagnosisItem {
  code: string;
  name: string;
  isMain: boolean;
}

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

  diagnoses: DiagnosisItem[];
  unitPrice: string;
  totalAmount: string;
  totalQuantity: string;
}

interface OrderDialogBaseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  orderType: 'long_term' | 'temp';
  categoryOptions?: string[];
}

interface OrderDialogSingleProps extends OrderDialogBaseProps {
  mode?: 'single';
  initialData?: Partial<OrderFormData>;
  onConfirm: (data: OrderFormData) => void;
}

interface OrderDialogMultiProps extends OrderDialogBaseProps {
  mode: 'multi';
  initialData?: Partial<OrderFormData>[];
  onConfirm: (data: OrderFormData[]) => void;
}

export type OrderDialogProps = OrderDialogSingleProps | OrderDialogMultiProps;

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

// ============== 工具函数 ==============

function genSegmentId(): string {
  return `seg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function genRowId(): string {
  return `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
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

function getDailyTimes(frequency: string): number {
  if (frequency.includes('每日1次') || frequency.includes('QD')) return 1;
  if (frequency.includes('每日2次') || frequency.includes('BID')) return 2;
  if (frequency.includes('每日3次') || frequency.includes('TID')) return 3;
  if (frequency.includes('每日4次') || frequency.includes('QID')) return 4;
  if (frequency.includes('每6小时')) return 4;
  if (frequency.includes('每8小时')) return 3;
  if (frequency.includes('每12小时')) return 2;
  if (frequency.includes('每晚1次') || frequency.includes('QN')) return 1;
  if (frequency.includes('每周1次')) return 1 / 7;
  if (frequency.includes('隔日')) return 0.5;
  if (frequency.includes('必要时') || frequency.includes('PRN')) return 0;
  if (frequency === '立即执行') return 1;
  return 0;
}

// 从包装规格解析每盒最小单位数量，如 "20片/盒" → 20
function extractPackageQty(packageSpec: string): number {
  const m = packageSpec.match(/(\d+)(片|粒|支|袋|瓶|ml|mg|g)/);
  if (m) return Number(m[1]) || 0;
  return 0;
}

interface DrugRowState {
  id: string;
  searchKeyword: string;
  showDropdown: boolean;
  selectedDrug: DrugSpecItem | null;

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
  showNonDrug: boolean;

  isRefused: boolean;
  refuseType: string;
  refuseReason: string;

  unitPrice: string;
  diagnoses: DiagnosisItem[];
}

function createEmptyRow(orderType: 'long_term' | 'temp', categoryDefault: string): DrugRowState {
  return {
    id: genRowId(),
    searchKeyword: '',
    showDropdown: false,
    selectedDrug: null,
    usageMode: 'simple',
    doseAmount: '',
    doseUnit: 'mg',
    frequency: orderType === 'long_term' ? '每日1次(QD)' : '立即执行',
    timeSpec: '不限',
    segments: [
      { id: genSegmentId(), timePoint: '早餐后', doseAmount: '', doseUnit: 'mg' },
      { id: genSegmentId(), timePoint: '午餐后', doseAmount: '', doseUnit: 'mg' },
      { id: genSegmentId(), timePoint: '晚餐后', doseAmount: '', doseUnit: 'mg' },
    ],
    usageRoute: '口服',
    administrationRoute: '请选择途径',
    courseDays: '',
    boxCount: '1',
    category: categoryDefault,
    executionTime: '',
    remark: '',
    nonDrugAdvice: '',
    showNonDrug: false,
    isRefused: false,
    refuseType: '',
    refuseReason: '',
    unitPrice: '',
    diagnoses: [],
  };
}

function createRowFromDrug(
  drug: DrugSpecItem,
  orderType: 'long_term' | 'temp',
  categoryDefault: string,
  template?: Partial<CommonDrugTemplate>,
): DrugRowState {
  const row = createEmptyRow(orderType, categoryDefault);
  const unit = inferDoseUnit(drug);
  const doseNum = extractDoseNumber(drug.spec) || '';
  const defaultDose = drug.defaultDosage?.match(/(\d+(?:\.\d+)?)/)?.[1] || doseNum;
  const defaultFreq = drug.defaultFrequency || (orderType === 'long_term' ? '每日1次(QD)' : '立即执行');
  const defaultUsage = drug.defaultUsage || '口服';
  let adminRoute = '请选择途径';
  if (defaultUsage === '口服') adminRoute = '口服';
  else if (/静脉/.test(defaultUsage)) adminRoute = '静脉';
  else if (/肌肉/.test(defaultUsage)) adminRoute = '肌肉';
  else if (/皮下/.test(defaultUsage)) adminRoute = '皮下';

  row.selectedDrug = drug;
  row.searchKeyword = `${drug.genericName} ${drug.brandName ? `(${drug.brandName})` : ''} ${drug.spec}`;
  row.doseUnit = unit;
  row.doseAmount = template?.doseAmount || defaultDose;
  row.frequency = template?.frequency || defaultFreq;
  row.timeSpec = template?.timeSpec || '不限';
  row.usageRoute = template?.usageRoute || defaultUsage;
  row.administrationRoute = template?.administrationRoute || adminRoute;
  row.courseDays = template?.courseDays || '';
  row.unitPrice = drug.price ? String(drug.price) : '';
  row.segments = row.segments.map((s) => ({
    ...s,
    doseUnit: unit,
    doseAmount: s.doseAmount || defaultDose,
  }));
  return row;
}

interface ComputeTotalsInput {
  selectedDrug: DrugSpecItem | null;
  usageMode: 'simple' | 'segmented';
  doseAmount: string;
  doseUnit: string;
  frequency: string;
  courseDays: string;
  segments: Array<{ id: string; timePoint: string; doseAmount: string; doseUnit: string }>;
  boxCount: string;
  unitPrice: string;
}

function computeRowTotals(input: ComputeTotalsInput): { totalQty: string; totalAmount: string; qtyDisplay: string } {
  const { selectedDrug, usageMode, doseAmount, doseUnit, frequency, courseDays, segments, boxCount, unitPrice } = input;

  let dailyDose = 0;
  if (usageMode === 'simple') {
    const dose = parseFloat(doseAmount) || 0;
    const times = getDailyTimes(frequency);
    dailyDose = dose * times;
  } else {
    dailyDose = segments.reduce((sum, s) => sum + (parseFloat(s.doseAmount) || 0), 0);
  }

  const days = parseFloat(courseDays) || 0;
  const totalQtyNum = dailyDose * (days > 0 ? days : 1);
  const totalQtyStr = totalQtyNum > 0 ? String(Number(totalQtyNum.toFixed(4))) : '';

  // 按包装显示
  let qtyDisplay = totalQtyStr ? `${totalQtyStr}${doseUnit}` : '';
  if (selectedDrug && boxCount) {
    const pkgQty = extractPackageQty(selectedDrug.packageSpec);
    const boxes = parseFloat(boxCount) || 0;
    if (pkgQty > 0 && boxes > 0) {
      qtyDisplay = `${boxes}盒/${pkgQty * boxes}${doseUnit}`;
    }
  }

  const price = parseFloat(unitPrice) || 0;
  let totalAmountNum = 0;
  if (selectedDrug && price > 0) {
    // 按盒计价：单价是每盒价格
    const pkgQty = extractPackageQty(selectedDrug.packageSpec);
    const boxes = parseFloat(boxCount) || 0;
    if (pkgQty > 0 && selectedDrug.unit === '盒') {
      totalAmountNum = price * boxes;
    } else {
      // 按最小单位计价
      totalAmountNum = price * totalQtyNum;
    }
  }
  const totalAmountStr = totalAmountNum > 0 ? totalAmountNum.toFixed(2) : '';

  return { totalQty: totalQtyStr, totalAmount: totalAmountStr, qtyDisplay };
}

function buildPreviewForRow(row: DrugRowState): { title: string; detail: string } {
  const { selectedDrug, usageMode, doseAmount, doseUnit, frequency, timeSpec, segments, usageRoute, courseDays, remark, boxCount } = row;
  if (!selectedDrug) return { title: '', detail: '' };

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
        return `${label} ${s.doseAmount}${s.doseUnit}`;
      });
      detail = `${usageRoute}，${segStrs.join(' / ')}`;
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
}

function buildContentTextForRow(row: DrugRowState): string {
  const {
    selectedDrug, usageMode, doseAmount, doseUnit, frequency, timeSpec, segments,
    usageRoute, administrationRoute, courseDays, boxCount, category, executionTime,
    remark, nonDrugAdvice, isRefused, refuseType, refuseReason,
  } = row;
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
}

function rowToOrderFormData(row: DrugRowState): OrderFormData | null {
  if (!row.selectedDrug) return null;
  const preview = buildPreviewForRow(row);
  const contentText = buildContentTextForRow(row);
  const totals = computeRowTotals(row);
  return {
    drugId: row.selectedDrug.id,
    drugName: row.selectedDrug.genericName,
    manufacturer: row.selectedDrug.manufacturer,
    spec: row.selectedDrug.spec,
    brandName: row.selectedDrug.brandName,
    packageSpec: row.selectedDrug.packageSpec,
    unit: row.selectedDrug.unit,
    usageMode: row.usageMode,
    doseAmount: row.doseAmount,
    doseUnit: row.doseUnit,
    frequency: row.frequency,
    timeSpec: row.timeSpec,
    segments: row.segments,
    usageRoute: row.usageRoute,
    administrationRoute: row.administrationRoute,
    courseDays: row.courseDays,
    boxCount: row.boxCount,
    category: row.category,
    executionTime: row.executionTime,
    remark: row.remark,
    nonDrugAdvice: row.nonDrugAdvice,
    isRefused: row.isRefused,
    refuseType: row.refuseType,
    refuseReason: row.refuseReason,
    previewTitle: preview.title,
    previewDetail: preview.detail,
    contentText,
    diagnoses: row.diagnoses,
    unitPrice: row.unitPrice,
    totalAmount: totals.totalAmount,
    totalQuantity: totals.qtyDisplay,
  };
}

// ============== 诊断行内选择器 ==============

function DiagnosisEditor({
  diagnoses,
  onChange,
}: {
  diagnoses: DiagnosisItem[];
  onChange: (list: DiagnosisItem[]) => void;
}) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleAddDiagnosis = (text: string) => {
    // 解析文本格式："病名（编码）"
    const match = text.match(/^(.+?)[（(]([^()（）]+)[)）]\s*$/);
    const name = match ? match[1].trim() : text.trim();
    const code = match ? match[2].trim() : '';
    if (!name) return;
    if (diagnoses.some((d) => d.name === name)) return;
    const isFirst = diagnoses.length === 0;
    onChange([...diagnoses, { code, name, isMain: isFirst }]);
  };

  const handleRemove = (code: string, name: string) => {
    const next = diagnoses.filter((d) => !(d.name === name && d.code === code));
    // 如果删了主诊断，把第一个设为主诊断
    if (next.length > 0 && !next.some((d) => d.isMain)) {
      next[0] = { ...next[0], isMain: true };
    }
    onChange(next);
  };

  const handleSetMain = (code: string, name: string) => {
    onChange(
      diagnoses.map((d) => ({
        ...d,
        isMain: d.name === name && d.code === code,
      })),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {diagnoses.map((d) => (
          <div
            key={`${d.code}-${d.name}`}
            className={`group inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${
              d.isMain
                ? 'bg-[#ebf8ff] border-[#3182ce] text-[#2b6cb0]'
                : 'bg-[#f7fafc] border-[#e2e8f0] text-[#4a5568]'
            }`}
          >
            {d.isMain && <Star className="w-3 h-3 fill-current" />}
            <span className="max-w-[160px] truncate">
              {d.name}
              {d.code && <span className="text-[#718096] ml-0.5">({d.code})</span>}
            </span>
            {!d.isMain && (
              <button
                type="button"
                className="opacity-0 group-hover:opacity-100 text-[#718096] hover:text-[#2b6cb0] transition-opacity"
                onClick={() => handleSetMain(d.code, d.name)}
                title="设为主诊断"
              >
                <Star className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              className="text-[#a0aec0] hover:text-[#e53e3e]"
              onClick={() => handleRemove(d.code, d.name)}
              title="删除"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-6 px-2 text-xs border-dashed"
            >
              <Plus className="w-3 h-3 mr-1" />
              添加诊断
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[380px] p-0" align="start">
            <div className="p-3">
              <IcdSearchInput
                value=""
                onChange={(val) => {
                  // 取第一行（最新添加的那条）
                  const line = val.split('\n').filter(Boolean).pop();
                  if (line) {
                    const cleaned = line.replace(/^\d+\.\s*/, '').trim();
                    handleAddDiagnosis(cleaned);
                  }
                  setPopoverOpen(false);
                }}
                placeholder="搜索诊断名称或ICD编码"
                rows={1}
                enableNumbering={false}
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

// ============== 单药行组件 ==============

interface DrugRowProps {
  row: DrugRowState;
  index: number;
  totalRows: number;
  orderType: 'long_term' | 'temp';
  categoryOptions: string[];
  expanded: boolean;
  onExpandChange: (open: boolean) => void;
  onUpdate: (id: string, patch: Partial<DrugRowState>) => void;
  onRemove: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

function DrugRow({
  row,
  index,
  totalRows,
  orderType: _orderType,
  categoryOptions,
  expanded,
  onExpandChange,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
}: DrugRowProps) {
  const { results: drugResults, search: searchDrugs, nhsaLoading } = useMixedDrugSearch({
    commonLimit: 20,
    nhsaLimit: 20,
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [specDialogOpen, setSpecDialogOpen] = useState(false);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onUpdate(row.id, { showDropdown: false });
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.id]);

  const totals = useMemo(() => computeRowTotals(row), [row]);
  const preview = useMemo(() => buildPreviewForRow(row), [row]);

  const sameGenericDrugs = useMemo(() => {
    if (!row.selectedDrug) return [];
    return DRUG_SPEC_LIST.filter(
      (d) => d.genericName === row.selectedDrug!.genericName && d.id !== row.selectedDrug!.id,
    );
  }, [row.selectedDrug]);

  const handleSearchChange = (value: string) => {
    onUpdate(row.id, { searchKeyword: value, showDropdown: true });
    searchDrugs(value);
  };

  const handleSelectDrug = (drug: DrugSpecItem) => {
    const unit = inferDoseUnit(drug);
    const doseNum = extractDoseNumber(drug.spec) || '';
    let doseAmount = doseNum;
    if (drug.defaultDosage) {
      const m = drug.defaultDosage.match(/(\d+(?:\.\d+)?)/);
      if (m) doseAmount = m[1];
    }
    const frequency = drug.defaultFrequency ||
      (row.frequency && row.frequency !== '每日1次(QD)' && row.frequency !== '立即执行'
        ? row.frequency
        : (_orderType === 'long_term' ? '每日1次(QD)' : '立即执行'));
    const usageRoute = drug.defaultUsage || row.usageRoute || '口服';
    let administrationRoute = row.administrationRoute;
    if (drug.defaultUsage === '口服') administrationRoute = '口服';
    else if (/静脉/.test(drug.defaultUsage || '')) administrationRoute = '静脉';
    else if (/肌肉/.test(drug.defaultUsage || '')) administrationRoute = '肌肉';
    else if (/皮下/.test(drug.defaultUsage || '')) administrationRoute = '皮下';

    const newSegments = row.segments.map((s) => ({
      ...s,
      doseUnit: unit,
      doseAmount: s.doseAmount || doseNum,
    }));

    onUpdate(row.id, {
      selectedDrug: drug,
      searchKeyword: `${drug.genericName} ${drug.brandName ? `(${drug.brandName})` : ''} ${drug.spec}`,
      showDropdown: false,
      doseUnit: unit,
      doseAmount,
      frequency,
      usageRoute,
      administrationRoute,
      unitPrice: drug.price ? String(drug.price) : row.unitPrice,
      segments: newSegments,
    });
  };

  const addSegment = () => {
    onUpdate(row.id, {
      segments: [
        ...row.segments,
        { id: genSegmentId(), timePoint: '睡前', doseAmount: '', doseUnit: row.doseUnit },
      ],
    });
  };

  const removeSegment = (id: string) => {
    onUpdate(row.id, {
      segments: row.segments.filter((s) => s.id !== id),
    });
  };

  const updateSegment = (id: string, field: string, value: string) => {
    onUpdate(row.id, {
      segments: row.segments.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    });
  };

  const updateDiagnoses = (diagnoses: DiagnosisItem[]) => {
    onUpdate(row.id, { diagnoses });
  };

  return (
    <Card className="border-[#e2e8f0] overflow-hidden">
      {/* 行头部：药名摘要 + 操作 */}
      <div
        className="px-4 py-3 flex items-start gap-3 bg-[#f7fafc] border-b border-[#e2e8f0] cursor-pointer"
        onClick={() => onExpandChange(!expanded)}
      >
        <div className="pt-0.5 shrink-0">
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-[#718096]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#718096]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#718096] font-medium">#{index + 1}</span>
            <span className="text-sm font-semibold text-[#1a202c] truncate">
              {row.selectedDrug
                ? row.selectedDrug.genericName
                : '未选择药品'}
              {row.selectedDrug?.brandName && row.selectedDrug.brandName !== row.selectedDrug.genericName && (
                <span className="text-[#4a5568] font-normal ml-1">
                  （{row.selectedDrug.brandName}）
                </span>
              )}
            </span>
            {row.selectedDrug?.spec && (
              <span className="text-xs text-[#718096]">{row.selectedDrug.spec}</span>
            )}
          </div>
          <div className="text-xs text-[#4a5568] mt-0.5 truncate">
            {preview.detail || '—'}
          </div>
          {row.diagnoses.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {row.diagnoses.slice(0, 3).map((d) => (
                <Badge
                  key={`${d.code}-${d.name}`}
                  variant={d.isMain ? 'default' : 'secondary'}
                  className="text-[10px] px-1.5 py-0 h-4 font-normal"
                  style={d.isMain ? { backgroundColor: '#ebf8ff', color: '#2b6cb0', border: '1px solid #bee3f8' } : undefined}
                >
                  {d.isMain && <Star className="w-2.5 h-2.5 mr-0.5 fill-current" />}
                  {d.name}
                </Badge>
              ))}
              {row.diagnoses.length > 3 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                  +{row.diagnoses.length - 3}
                </Badge>
              )}
            </div>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-semibold text-[#c53030]">
            {totals.totalAmount ? `¥${totals.totalAmount}` : '—'}
          </div>
          <div className="text-[10px] text-[#718096]">
            {totals.qtyDisplay || ''}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[#718096] hover:text-[#2b6cb0]"
            onClick={() => onMoveUp(row.id)}
            disabled={index === 0}
            aria-label="上移"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[#718096] hover:text-[#2b6cb0]"
            onClick={() => onMoveDown(row.id)}
            disabled={index === totalRows - 1}
            aria-label="下移"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[#a0aec0] hover:text-[#e53e3e]"
            onClick={() => onRemove(row.id)}
            disabled={totalRows <= 1}
            aria-label="删除"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 展开内容 */}
      {expanded && (
        <div className="p-4 space-y-4">
          {/* 药品选择 */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[#4a5568]">药品选择</Label>
            <div className="relative" ref={dropdownRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                <Input
                  ref={searchInputRef}
                  placeholder="输入药品名/商品名搜索"
                  value={row.searchKeyword}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => {
                    onUpdate(row.id, { showDropdown: true });
                    if (row.searchKeyword) searchDrugs(row.searchKeyword);
                  }}
                  className="pl-9"
                />
              </div>
              {row.showDropdown && (
                <div className="absolute z-50 mt-1 w-full bg-white border rounded-md shadow-lg max-h-56 overflow-hidden">
                  <ScrollArea className="max-h-56">
                    {drugResults.length === 0 && !nhsaLoading ? (
                      <div className="py-6 text-center text-sm text-[#a0aec0]">未找到匹配的药品</div>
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

            {row.selectedDrug && (
              <div className="flex items-start justify-between gap-4 p-3 border border-[#e2e8f0] rounded-md bg-[#f7fafc]">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#1a202c] truncate">
                    {row.selectedDrug.genericName}
                    {row.selectedDrug.brandName && row.selectedDrug.brandName !== row.selectedDrug.genericName && (
                      <span className="text-[#4a5568] font-normal ml-1">（{row.selectedDrug.brandName}）</span>
                    )}
                  </div>
                  <div className="text-xs text-[#718096] mt-0.5">{row.selectedDrug.manufacturer}</div>
                  <div className="text-xs text-[#718096]">
                    {row.selectedDrug.spec} · {row.selectedDrug.packageSpec}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSpecDialogOpen(true)}
                  className="shrink-0"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  更换规格
                </Button>
              </div>
            )}
          </div>

          {/* 用法模式切换 */}
          <Tabs
            value={row.usageMode}
            onValueChange={(v) => onUpdate(row.id, { usageMode: v as 'simple' | 'segmented' })}
            className="w-full"
          >
            <TabsList className="w-64">
              <TabsTrigger value="simple">简易模式</TabsTrigger>
              <TabsTrigger value="segmented">分时段模式</TabsTrigger>
            </TabsList>

            <TabsContent value="simple" className="mt-3 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm text-[#4a5568]">每次剂量</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={row.doseAmount}
                      onChange={(e) => onUpdate(row.id, { doseAmount: e.target.value })}
                      placeholder="剂量"
                      className="flex-1"
                    />
                    <Select
                      value={row.doseUnit}
                      onValueChange={(v) => onUpdate(row.id, { doseUnit: v })}
                    >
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
                  <Select
                    value={row.frequency}
                    onValueChange={(v) => onUpdate(row.id, { frequency: v })}
                  >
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
                  <Select
                    value={row.timeSpec}
                    onValueChange={(v) => onUpdate(row.id, { timeSpec: v })}
                  >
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

              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm text-[#4a5568]">用法</Label>
                  <Select
                    value={row.usageRoute}
                    onValueChange={(v) => onUpdate(row.id, { usageRoute: v })}
                  >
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
                  <Select
                    value={row.administrationRoute}
                    onValueChange={(v) => onUpdate(row.id, { administrationRoute: v })}
                  >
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
                    value={row.courseDays}
                    onChange={(e) => onUpdate(row.id, { courseDays: e.target.value })}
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
                        onUpdate(row.id, {
                          boxCount: String(Math.max(1, (parseInt(row.boxCount) || 1) - 1)),
                        })
                      }
                    >
                      <span className="text-base leading-none">−</span>
                    </Button>
                    <Input
                      type="number"
                      value={row.boxCount}
                      onChange={(e) => onUpdate(row.id, { boxCount: e.target.value })}
                      className="text-center"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 shrink-0"
                      onClick={() =>
                        onUpdate(row.id, {
                          boxCount: String((parseInt(row.boxCount) || 0) + 1),
                        })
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
                  {row.segments.map((seg, idx) => (
                    <div key={seg.id} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-4 space-y-1.5">
                        <Label className="text-xs text-[#718096]">时间点</Label>
                        <Select
                          value={seg.timePoint}
                          onValueChange={(v) => updateSegment(seg.id, 'timePoint', v)}
                        >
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
                        <Select
                          value={seg.doseUnit}
                          onValueChange={(v) => updateSegment(seg.id, 'doseUnit', v)}
                        >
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
                          disabled={row.segments.length <= 1}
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
                  <Select
                    value={row.usageRoute}
                    onValueChange={(v) => onUpdate(row.id, { usageRoute: v })}
                  >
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
                  <Select
                    value={row.administrationRoute}
                    onValueChange={(v) => onUpdate(row.id, { administrationRoute: v })}
                  >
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
                    value={row.courseDays}
                    onChange={(e) => onUpdate(row.id, { courseDays: e.target.value })}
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
                        onUpdate(row.id, {
                          boxCount: String(Math.max(1, (parseInt(row.boxCount) || 1) - 1)),
                        })
                      }
                    >
                      <span className="text-base leading-none">−</span>
                    </Button>
                    <Input
                      type="number"
                      value={row.boxCount}
                      onChange={(e) => onUpdate(row.id, { boxCount: e.target.value })}
                      className="text-center"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 shrink-0"
                      onClick={() =>
                        onUpdate(row.id, {
                          boxCount: String((parseInt(row.boxCount) || 0) + 1),
                        })
                      }
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* 单价 / 金额 / 总量 */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-[#f7fafc] border border-[#e2e8f0] rounded-md">
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">单价（元）</Label>
              <Input
                type="number"
                value={row.unitPrice}
                onChange={(e) => onUpdate(row.id, { unitPrice: e.target.value })}
                placeholder="手动输入"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">总量</Label>
              <div className="h-9 px-3 flex items-center text-sm text-[#4a5568] border border-[#e2e8f0] rounded-md bg-white">
                {totals.qtyDisplay || '—'}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">金额</Label>
              <div className="h-9 px-3 flex items-center text-sm font-semibold text-[#c53030] border border-[#e2e8f0] rounded-md bg-white">
                {totals.totalAmount ? `¥${totals.totalAmount}` : '—'}
              </div>
            </div>
          </div>

          {/* 关联诊断 */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[#4a5568]">关联诊断</Label>
            <DiagnosisEditor
              diagnoses={row.diagnoses}
              onChange={updateDiagnoses}
            />
          </div>

          {/* 处方预览 */}
          <Card className="border-[#bee3f8] bg-[#ebf8ff]">
            <CardContent className="p-4 space-y-2">
              <div className="text-xs font-medium text-[#2b6cb0]">处方预览</div>
              <div className="text-sm font-semibold text-[#1a202c]">
                {preview.title || '请选择药品'}
              </div>
              <div className="text-sm text-[#4a5568]">
                {preview.detail || '—'}
              </div>
            </CardContent>
          </Card>

          {/* 备注 */}
          <div className="space-y-1.5">
            <Label className="text-sm text-[#4a5568]">备注（作用/用途）</Label>
            <Textarea
              value={row.remark}
              onChange={(e) => onUpdate(row.id, { remark: e.target.value })}
              placeholder="如：稳定心境、控制思维奔逸"
              className="resize-none h-[60px]"
            />
          </div>

          {/* 非药物治疗 */}
          <div className="border border-[#e2e8f0] rounded-md overflow-hidden">
            <button
              type="button"
              className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-[#4a5568] hover:bg-[#f7fafc] bg-white"
              onClick={() => onUpdate(row.id, { showNonDrug: !row.showNonDrug })}
            >
              <span>非药物治疗/其他建议</span>
              {row.showNonDrug ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {row.showNonDrug && (
              <div className="px-4 pb-4 pt-2 border-t border-[#e2e8f0] bg-[#f7fafc]">
                <Textarea
                  value={row.nonDrugAdvice}
                  onChange={(e) => onUpdate(row.id, { nonDrugAdvice: e.target.value })}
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
              <Select
                value={row.category}
                onValueChange={(v) => onUpdate(row.id, { category: v })}
              >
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
                value={row.executionTime}
                onChange={(e) => onUpdate(row.id, { executionTime: e.target.value })}
                placeholder="如：今日 09:00"
              />
            </div>
          </div>

          {/* 患者拒绝 */}
          <div className="space-y-2 border-t border-[#e2e8f0] pt-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`refuse-check-${row.id}`}
                checked={row.isRefused}
                onCheckedChange={(v) => onUpdate(row.id, { isRefused: !!v })}
              />
              <label
                htmlFor={`refuse-check-${row.id}`}
                className="text-sm text-[#4a5568] cursor-pointer"
              >
                患者拒绝该医嘱
              </label>
            </div>
            {row.isRefused && (
              <div className="grid grid-cols-2 gap-3 pl-6">
                <div className="space-y-1.5">
                  <Label className="text-xs text-[#718096]">拒绝类型</Label>
                  <Select
                    value={row.refuseType}
                    onValueChange={(v) => onUpdate(row.id, { refuseType: v })}
                  >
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
                    value={row.refuseReason}
                    onChange={(e) => onUpdate(row.id, { refuseReason: e.target.value })}
                    placeholder="如：担心副作用"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 规格选择子对话框 */}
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
    </Card>
  );
}

// ============== 主组件 ==============

export default function OrderDialog(props: OrderDialogProps) {
  const {
    open,
    onOpenChange,
    title = '新开医嘱',
    orderType,
    categoryOptions = DEFAULT_CATEGORY_OPTIONS,
  } = props;

  const mode = props.mode ?? 'single';
  const categoryDefault = categoryOptions[0] || '药物治疗';

  // ====== Single 模式：保持原有状态结构 ======
  const { results: drugResults, search: searchDrugs, nhsaLoading } = useMixedDrugSearch({
    commonLimit: 30,
    nhsaLimit: 30,
  });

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

  const [category, setCategory] = useState(categoryDefault);
  const [executionTime, setExecutionTime] = useState('');
  const [remark, setRemark] = useState('');
  const [nonDrugAdvice, setNonDrugAdvice] = useState('');
  const [showNonDrug, setShowNonDrug] = useState(false);

  const [isRefused, setIsRefused] = useState(false);
  const [refuseType, setRefuseType] = useState('');
  const [refuseReason, setRefuseReason] = useState('');

  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [diagnoses, setDiagnoses] = useState<DiagnosisItem[]>([]);
  const [unitPrice, setUnitPrice] = useState('');

  // ====== Multi 模式状态 ======
  const [rows, setRows] = useState<DrugRowState[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // 初始化 single 模式
  useEffect(() => {
    if (mode !== 'single') return;
    if (!open) return;
    const d = (props as OrderDialogSingleProps).initialData;
    if (d) {
      setSearchKeyword(d.drugName || '');
      setDoseAmount(d.doseAmount || '');
      setDoseUnit(d.doseUnit || 'mg');
      setFrequency(d.frequency || (orderType === 'long_term' ? '每日1次(QD)' : '立即执行'));
      setTimeSpec(d.timeSpec || '不限');
      setUsageMode(d.usageMode || 'simple');
      if (d.segments && d.segments.length > 0) {
        setSegments(d.segments.map((s) => ({ ...s, id: s.id || genSegmentId() })));
      } else {
        setSegments([
          { id: genSegmentId(), timePoint: '早餐后', doseAmount: '', doseUnit: 'mg' },
          { id: genSegmentId(), timePoint: '午餐后', doseAmount: '', doseUnit: 'mg' },
          { id: genSegmentId(), timePoint: '晚餐后', doseAmount: '', doseUnit: 'mg' },
        ]);
      }
      setUsageRoute(d.usageRoute || '口服');
      setAdministrationRoute(d.administrationRoute || '请选择途径');
      setCourseDays(d.courseDays || '');
      setBoxCount(d.boxCount || '1');
      setCategory(d.category || categoryDefault);
      setExecutionTime(d.executionTime || '');
      setRemark(d.remark || '');
      setNonDrugAdvice(d.nonDrugAdvice || '');
      setShowNonDrug(false);
      setIsRefused(!!d.isRefused);
      setRefuseType(d.refuseType || '');
      setRefuseReason(d.refuseReason || '');
      setDiagnoses(d.diagnoses || []);
      setUnitPrice(d.unitPrice || '');
      if (d.drugId) {
        const found = DRUG_SPEC_LIST.find((x) => x.id === d.drugId);
        if (found) setSelectedDrug(found);
        else setSelectedDrug(null);
      } else {
        setSelectedDrug(null);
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
      setCategory(categoryDefault);
      setExecutionTime('');
      setRemark('');
      setNonDrugAdvice('');
      setShowNonDrug(false);
      setIsRefused(false);
      setRefuseType('');
      setRefuseReason('');
      setDiagnoses([]);
      setUnitPrice('');
    }
  }, [open, mode, (props as OrderDialogSingleProps).initialData, orderType, categoryDefault]);

  // 初始化 multi 模式
  useEffect(() => {
    if (mode !== 'multi') return;
    if (!open) return;
    const initArr = (props as OrderDialogMultiProps).initialData;
    if (initArr && initArr.length > 0) {
      const newRows: DrugRowState[] = initArr.map((d) => {
        const row = createEmptyRow(orderType, categoryDefault);
        if (d.drugId) {
          const found = DRUG_SPEC_LIST.find((x) => x.id === d.drugId);
          if (found) {
            row.selectedDrug = found;
            row.searchKeyword = `${found.genericName} ${found.brandName ? `(${found.brandName})` : ''} ${found.spec}`;
          }
        }
        row.doseAmount = d.doseAmount || '';
        row.doseUnit = d.doseUnit || 'mg';
        row.frequency = d.frequency || (orderType === 'long_term' ? '每日1次(QD)' : '立即执行');
        row.timeSpec = d.timeSpec || '不限';
        row.usageMode = d.usageMode || 'simple';
        if (d.segments && d.segments.length > 0) {
          row.segments = d.segments.map((s) => ({ ...s, id: s.id || genSegmentId() }));
        }
        row.usageRoute = d.usageRoute || '口服';
        row.administrationRoute = d.administrationRoute || '请选择途径';
        row.courseDays = d.courseDays || '';
        row.boxCount = d.boxCount || '1';
        row.category = d.category || categoryDefault;
        row.executionTime = d.executionTime || '';
        row.remark = d.remark || '';
        row.nonDrugAdvice = d.nonDrugAdvice || '';
        row.isRefused = !!d.isRefused;
        row.refuseType = d.refuseType || '';
        row.refuseReason = d.refuseReason || '';
        row.diagnoses = d.diagnoses || [];
        row.unitPrice = d.unitPrice || (row.selectedDrug?.price ? String(row.selectedDrug.price) : '');
        return row;
      });
      setRows(newRows);
      // 默认展开第一行
      setExpandedRows(new Set(newRows.slice(0, 1).map((r) => r.id)));
    } else {
      const firstRow = createEmptyRow(orderType, categoryDefault);
      setRows([firstRow]);
      setExpandedRows(new Set([firstRow.id]));
    }
  }, [open, mode, (props as OrderDialogMultiProps).initialData, orderType, categoryDefault]);

  // ====== Single 模式函数 ======
  useEffect(() => {
    if (mode !== 'single') return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [mode]);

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
      setUnitPrice(drug.price ? String(drug.price) : '');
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

  const handleSingleConfirm = () => {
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

    const totals = computeRowTotals({
      selectedDrug,
      usageMode,
      doseAmount,
      doseUnit,
      frequency,
      courseDays,
      segments,
      boxCount,
      unitPrice,
    });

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
      diagnoses,
      unitPrice,
      totalAmount: totals.totalAmount,
      totalQuantity: totals.qtyDisplay,
    };
    (props as OrderDialogSingleProps).onConfirm(data);
    onOpenChange(false);
  };

  // ====== Multi 模式函数 ======
  const updateRow = (id: string, patch: Partial<DrugRowState>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    setExpandedRows((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const moveRowUp = (id: string) => {
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveRowDown = (id: string) => {
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.id === id);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  };

  const addRow = () => {
    const newRow = createEmptyRow(orderType, categoryDefault);
    setRows((prev) => [...prev, newRow]);
    setExpandedRows((prev) => new Set([...prev, newRow.id]));
  };

  const toggleExpand = (id: string, open: boolean) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const applyCommonGroup = (groupId: string) => {
    const group = COMMON_DRUG_GROUPS.find((g) => g.id === groupId);
    if (!group) return;

    const newRows: DrugRowState[] = [];
    let skipped = 0;
    for (const template of group.drugs) {
      const matches = findDrugSpecsByGenericName(template.genericName);
      let drug: DrugSpecItem | null = null;
      if (matches.length > 0) {
        // 优先选有 price、库存充足的默认规格（第一个精确匹配通常就是）
        drug = matches[0];
      }
      if (!drug) {
        skipped += 1;
        continue;
      }
      newRows.push(createRowFromDrug(drug, orderType, categoryDefault, template));
    }

    if (skipped > 0) {
      logger.warn(`常用药组 ${group.name} 中有 ${skipped} 个药品未匹配到`);
    }

    setRows((prev) => [...prev, ...newRows]);
    setExpandedRows((prev) => {
      const next = new Set(prev);
      newRows.forEach((r) => next.add(r.id));
      return next;
    });
  };

  const totalAmount = useMemo(() => {
    let sum = 0;
    for (const row of rows) {
      const t = computeRowTotals(row);
      if (t.totalAmount) sum += parseFloat(t.totalAmount);
    }
    return sum > 0 ? sum.toFixed(2) : '';
  }, [rows]);

  const handleMultiConfirm = () => {
    const validRows = rows.filter((r) => {
      if (!r.selectedDrug) return false;
      if (r.usageMode === 'simple') {
        return r.doseAmount && parseFloat(r.doseAmount) > 0;
      }
      return r.segments.some((s) => s.doseAmount && parseFloat(s.doseAmount) > 0);
    });

    if (validRows.length === 0) {
      logger.warn('没有有效的医嘱行');
      return;
    }

    const dataArr: OrderFormData[] = [];
    for (const row of validRows) {
      const data = rowToOrderFormData(row);
      if (data) dataArr.push(data);
    }

    (props as OrderDialogMultiProps).onConfirm(dataArr);
    onOpenChange(false);
  };

  // ====== 渲染 ======
  const handleConfirm = mode === 'single' ? handleSingleConfirm : handleMultiConfirm;

  // Single 模式渲染（保持原样）
  const renderSingle = () => (
    <>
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

          {/* 单价/总量/金额（single 模式加一行） */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-[#f7fafc] border border-[#e2e8f0] rounded-md">
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">单价（元）</Label>
              <Input
                type="number"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="手动输入"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">总量</Label>
              <div className="h-9 px-3 flex items-center text-sm text-[#4a5568] border border-[#e2e8f0] rounded-md bg-white">
                {(() => {
                  const totals = computeRowTotals({
                    selectedDrug,
                    usageMode,
                    doseAmount,
                    doseUnit,
                    frequency,
                    courseDays,
                    segments,
                    boxCount,
                    unitPrice,
                  });
                  return totals.qtyDisplay || '—';
                })()}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-[#4a5568]">金额</Label>
              <div className="h-9 px-3 flex items-center text-sm font-semibold text-[#c53030] border border-[#e2e8f0] rounded-md bg-white">
                {(() => {
                  const totals = computeRowTotals({
                    selectedDrug,
                    usageMode,
                    doseAmount,
                    doseUnit,
                    frequency,
                    courseDays,
                    segments,
                    boxCount,
                    unitPrice,
                  });
                  return totals.totalAmount ? `¥${totals.totalAmount}` : '—';
                })()}
              </div>
            </div>
          </div>

          {/* 关联诊断 */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[#4a5568]">关联诊断</Label>
            <DiagnosisEditor diagnoses={diagnoses} onChange={setDiagnoses} />
          </div>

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
    </>
  );

  // Multi 模式渲染
  const renderMulti = () => (
    <>
      {/* 顶部工具栏：常用药组下拉 */}
      <div className="px-6 py-3 border-b border-[#e2e8f0] flex items-center justify-between gap-3 bg-[#f7fafc]">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-[#4a5568]">常用药组：</span>
          <Select onValueChange={applyCommonGroup} value="">
            <SelectTrigger className="w-[240px]">
              <SelectValue placeholder="选择药组批量添加" />
            </SelectTrigger>
            <SelectContent>
              {COMMON_DRUG_GROUPS.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="w-4 h-4 mr-1" />
          添加药品
        </Button>
      </div>

      <ScrollArea className="flex-1 px-6 py-4">
        <div className="space-y-3">
          {rows.map((row, index) => (
            <DrugRow
              key={row.id}
              row={row}
              index={index}
              totalRows={rows.length}
              orderType={orderType}
              categoryOptions={categoryOptions}
              expanded={expandedRows.has(row.id)}
              onExpandChange={(open) => toggleExpand(row.id, open)}
              onUpdate={updateRow}
              onRemove={removeRow}
              onMoveUp={moveRowUp}
              onMoveDown={moveRowDown}
            />
          ))}
        </div>
      </ScrollArea>

      <DialogFooter className="px-6 py-3 border-t gap-2 flex items-center justify-between">
        <div className="text-right flex-1 mr-4">
          <span className="text-sm text-[#718096]">合计：</span>
          <span className="text-lg font-bold text-[#c53030]">
            {totalAmount ? `¥${totalAmount}` : '—'}
          </span>
        </div>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button onClick={handleConfirm} className="bg-[#2b6cb0] hover:bg-[#2c5282]">
          确认开具（{rows.filter((r) => r.selectedDrug).length}）
        </Button>
      </DialogFooter>
    </>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`sm:max-w-[1000px] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 ${
          mode === 'multi' ? 'sm:max-w-[1080px]' : ''
        }`}
      >
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold text-[#1a202c]">{title}</DialogTitle>
        </DialogHeader>

        {mode === 'single' ? renderSingle() : renderMulti()}
      </DialogContent>
    </Dialog>
  );
}
