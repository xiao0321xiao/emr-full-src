import { useState, useMemo } from 'react';
import { Trash2, Pill, Search, Copy } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { DrugSelect } from '@client/src/components/selectors';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import {
  DOSAGE_UNIT_OPTIONS,
  USAGE_OPTIONS,
} from '@client/src/data/drug-database';
import {
  FREQUENCY_OPTIONS,
  TIME_OPTIONS,
  FREQUENCY_PRESETS,
} from '@client/src/data/prescription-meta';
import type { DrugSpecItem } from '@client/src/data/drugs';

// ========== Types ==========

export type DosageMode = 'simple' | 'flexible';

export interface MedicationItem {
  id: string;
  // 药品基础信息
  drugId: string;
  genericName: string;
  brandName: string;
  spec: string;
  manufacturer: string;
  dosageForm: string;
  unit: string;
  price: number;
  // 用法用量
  dosageMode: DosageMode;
  // 简易模式
  dosageAmount: string;
  dosageUnit: string;
  frequency: string;
  timing: string;
  // 分时段模式
  morningDosage: string;
  noonDosage: string;
  eveningDosage: string;
  bedtimeDosage: string;
  frequencyPreset: string;
  // 通用
  usage: string;
  days: number;
  quantity: number;
  note: string;
  patientRefused?: boolean;
}

// ========== Helpers ==========

const genId = (): string =>
  `med_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const parseDosage = (defaultDosage: string): { amount: string; unit: string } => {
  if (!defaultDosage) return { amount: '', unit: 'mg' };
  const m = defaultDosage.match(/^([\d.]+)\s*(.+)$/);
  if (m) return { amount: m[1], unit: m[2].trim() };
  return { amount: defaultDosage, unit: 'mg' };
};

const buildFromDrug = (drug: DrugSpecItem): MedicationItem => {
  const { amount: defAmount, unit: defUnit } = parseDosage(drug.defaultDosage || '');
  const specUnit = extractUnitFromSpec(drug.spec);
  const finalUnit = defUnit || specUnit || 'mg';
  return {
    id: genId(),
    drugId: drug.id,
    genericName: drug.genericName,
    brandName: drug.brandName || drug.genericName,
    spec: drug.spec,
    manufacturer: drug.manufacturer,
    dosageForm: drug.dosageForm,
    unit: drug.unit,
    price: drug.price,
    dosageMode: 'simple',
    dosageAmount: defAmount,
    dosageUnit: finalUnit,
  frequency: drug.defaultFrequency || FREQUENCY_OPTIONS[0],
  timing: '',
  morningDosage: defAmount,
  noonDosage: '',
  eveningDosage: defAmount,
  bedtimeDosage: '',
  frequencyPreset: '',
  usage: drug.defaultUsage && USAGE_OPTIONS.includes(drug.defaultUsage)
    ? drug.defaultUsage
    : '口服',
  days: 7,
  quantity: 1,
    note: '',
    patientRefused: false,
  };
};

function extractUnitFromSpec(spec: string): string {
  if (!spec) return 'mg';
  const m = spec.match(/(\d+(?:\.\d+)?)\s*(mg|g|ml|μg|mcg|IU|万单位)/i);
  return m ? m[2] : 'mg';
}

const computeSubtotal = (item: MedicationItem): number =>
  Number((item.price * item.quantity).toFixed(2));

const computeTotalDailyDose = (item: MedicationItem): string => {
  if (item.dosageMode !== 'flexible') {
    return item.dosageAmount ? `${item.dosageAmount}${item.dosageUnit}` : '';
  }
  const parts: string[] = [];
  if (item.morningDosage) parts.push(`早${item.morningDosage}`);
  if (item.noonDosage) parts.push(`中${item.noonDosage}`);
  if (item.eveningDosage) parts.push(`晚${item.eveningDosage}`);
  if (item.bedtimeDosage) parts.push(`睡前${item.bedtimeDosage}`);
  return parts.length > 0 ? parts.join('/') : '';
};

// ========== Component ==========

export interface MedicationEditorProps {
  value: MedicationItem[];
  onChange: (items: MedicationItem[]) => void;
  /** 是否只读 */
  readOnly?: boolean;
  className?: string;
}

export function MedicationEditor({
  value,
  onChange,
  readOnly = false,
  className = '',
}: MedicationEditorProps) {
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [pendingDrug, setPendingDrug] = useState<DrugSpecItem | null>(null);

  const totalCost = useMemo(
    () => value.reduce((sum, it) => sum + computeSubtotal(it), 0),
    [value],
  );

  // ====== 添加药品 ======
  const handleDrugPickForAdd = (drug: DrugSpecItem) => {
    // DrugSelect 单选模式选中直接回调
    setPendingDrug(drug);
  };

  const handleConfirmAddDrug = () => {
    if (!pendingDrug) return;
    // 避免重复
    if (value.some((it) => it.drugId === pendingDrug.id)) {
      setSearchDialogOpen(false);
      setPendingDrug(null);
      return;
    }
    const newItem = buildFromDrug(pendingDrug);
    onChange([...value, newItem]);
    setSearchDialogOpen(false);
    setPendingDrug(null);
  };

  const handleOpenSearch = () => {
    setPendingDrug(null);
    setSearchDialogOpen(true);
  };

  // ====== 更新/删除 ======
  const updateItem = (id: string, patch: Partial<MedicationItem>) => {
    onChange(
      value.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  };

  const removeItem = (id: string) => {
    onChange(value.filter((it) => it.id !== id));
  };

  const toggleMode = (id: string, mode: DosageMode) => {
    const item = value.find((it) => it.id === id);
    if (!item || item.dosageMode === mode) return;
    if (mode === 'flexible') {
      // 简易 → 分时段：把当前剂量填充到早/晚
      const dose = item.dosageAmount;
      updateItem(id, {
        dosageMode: 'flexible',
        morningDosage: dose,
        eveningDosage: dose,
        noonDosage: '',
        bedtimeDosage: '',
        frequencyPreset: '每日2次（早晚）',
      });
    } else {
      // 分时段 → 简易：取早上剂量
      updateItem(id, {
        dosageMode: 'simple',
        dosageAmount: item.morningDosage || item.eveningDosage || '',
      });
    }
  };

  // ====== 分时段：复制到其他时段 ======
  const copyDoseToAll = (id: string, source: keyof Pick<
    MedicationItem,
    'morningDosage' | 'noonDosage' | 'eveningDosage' | 'bedtimeDosage'
  >) => {
    const item = value.find((it) => it.id === id);
    if (!item) return;
    const val = item[source];
    updateItem(id, {
      morningDosage: val,
      noonDosage: val,
      eveningDosage: val,
      bedtimeDosage: val,
    });
  };

  // ====== 频次模板应用 ======
  const applyFrequencyPreset = (id: string, preset: string) => {
    updateItem(id, { frequencyPreset: preset });
    // 根据模板更新时段剂量分配（仅调整显示语义，剂量值保留）
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pill size={16} className="text-blue-600" />
          <span className="text-sm font-medium text-slate-800">药物治疗</span>
          {value.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              {value.length} 种
            </Badge>
          )}
        </div>
        {!readOnly && (
          <Button
            type="button"
            size="sm"
            onClick={handleOpenSearch}
            className="gap-1"
          >
            <Search size={14} />
            搜索并添加药品
          </Button>
        )}
      </div>

      {/* 药品列表 */}
      {value.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-slate-200 rounded-md bg-slate-50/50">
          <Pill size={32} className="mx-auto text-slate-300 mb-2" />
          <div className="text-sm text-slate-400">暂无药物</div>
          <div className="text-xs text-slate-400 mt-1">
            点击上方「搜索并添加药品」开始开具
          </div>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 font-medium">
                <tr>
                  <th className="px-2 py-2 text-center w-8 align-middle">序号</th>
                  <th className="px-2 py-2 text-left min-w-[180px] align-middle">
                    药品名称
                  </th>
                  <th className="px-2 py-2 text-left w-20 align-middle">用法</th>
                  <th className="px-2 py-2 text-left w-32 align-middle">剂量</th>
                  <th className="px-2 py-2 text-left w-36 align-middle">频次</th>
                  <th className="px-2 py-2 text-right w-16 align-middle">疗程</th>
                  <th className="px-2 py-2 text-right w-20 align-middle">小计</th>
                  {!readOnly && (
                    <th className="px-2 py-2 text-center w-10 align-middle">
                      操作
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {value.map((item, idx) => (
                  <MedicationRow
                    key={item.id}
                    item={item}
                    index={idx}
                    readOnly={readOnly}
                    onUpdate={(patch) => updateItem(item.id, patch)}
                    onRemove={() => removeItem(item.id)}
                    onToggleMode={(mode) => toggleMode(item.id, mode)}
                    onCopyToAll={(src) => copyDoseToAll(item.id, src)}
                    onApplyPreset={(p) => applyFrequencyPreset(item.id, p)}
                  />
                ))}
              </tbody>
            </table>
          </div>
          {/* 合计行 */}
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 text-sm">
            <span className="text-slate-500">合计：</span>
            <span className="font-bold text-emerald-600">
              ¥{totalCost.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* 搜索药品弹窗 */}
      <Dialog open={searchDialogOpen} onOpenChange={setSearchDialogOpen}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle className="text-base">搜索并添加药品</DialogTitle>
            <DialogDescription className="text-xs">
              输入药品名称、通用名、商品名或厂家进行搜索
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs text-slate-500 mb-1.5 block">
                搜索药品
              </Label>
              <DrugSelect
                value=""
                onChange={handleDrugPickForAdd}
                placeholder="搜索药品（通用名/商品名/规格/厂家）..."
                allowCustom={true}
              />
            </div>

            {pendingDrug && (
              <div className="p-3 border border-blue-200 bg-blue-50/50 rounded-md space-y-1">
                <div className="font-medium text-sm text-slate-800">
                  {pendingDrug.genericName}
                  {pendingDrug.brandName &&
                    pendingDrug.brandName !== pendingDrug.genericName && (
                      <span className="text-slate-500 font-normal ml-1">
                        （{pendingDrug.brandName}）
                      </span>
                    )}
                </div>
                <div className="text-xs text-slate-500">
                  {pendingDrug.dosageForm} {pendingDrug.spec} ·{' '}
                  {pendingDrug.manufacturer}
                </div>
                <div className="text-xs text-emerald-600 font-medium">
                  ¥{pendingDrug.price.toFixed(2)}/{pendingDrug.unit}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSearchDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmAddDrug}
              disabled={!pendingDrug}
            >
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ========== Row Component ==========

interface MedicationRowProps {
  item: MedicationItem;
  index: number;
  readOnly: boolean;
  onUpdate: (patch: Partial<MedicationItem>) => void;
  onRemove: () => void;
  onToggleMode: (mode: DosageMode) => void;
  onCopyToAll: (source: keyof Pick<
    MedicationItem,
    'morningDosage' | 'noonDosage' | 'eveningDosage' | 'bedtimeDosage'
  >) => void;
  onApplyPreset: (preset: string) => void;
}

function MedicationRow({
  item,
  index,
  readOnly,
  onUpdate,
  onRemove,
  onToggleMode,
  onCopyToAll,
  onApplyPreset,
}: MedicationRowProps) {
  const [expanded, setExpanded] = useState(false);
  const subtotal = computeSubtotal(item);
  const dailyDose = computeTotalDailyDose(item);

  return (
    <>
      <tr
        className={`hover:bg-slate-50/70 cursor-pointer ${
          item.patientRefused ? 'opacity-60' : ''
        }`}
        onClick={() => !readOnly && setExpanded((v) => !v)}
      >
        <td className="px-2 py-2 text-center text-slate-500 align-middle">
          {index + 1}
        </td>
        <td className="px-2 py-2 align-middle">
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <div
                className={`font-medium text-sm leading-tight whitespace-normal break-words ${
                  item.patientRefused
                    ? 'text-slate-400 line-through'
                    : 'text-slate-800'
                }`}
              >
                {item.genericName}
              </div>
              {item.brandName && item.brandName !== item.genericName && (
                <div
                  className={`text-xs leading-tight mt-1 whitespace-normal break-words ${
                    item.patientRefused ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  （{item.brandName}）
                </div>
              )}
              <div
                className="text-[11px] text-slate-400 leading-tight mt-1 truncate"
                title={`${item.dosageForm} ${item.spec} · ${item.manufacturer}`}
              >
                {item.dosageForm} {item.spec} · {item.manufacturer}
              </div>
            </div>
            {item.patientRefused && (
              <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                患者拒绝
              </Badge>
            )}
          </div>
        </td>
        <td className="px-2 py-2 align-middle text-slate-700">
          {item.usage}
        </td>
        <td className="px-2 py-2 align-middle text-slate-700">
          {dailyDose || '—'}
          {item.dosageMode === 'flexible' && (
            <Badge variant="outline" className="ml-1 text-[10px]">
              分时段
            </Badge>
          )}
        </td>
        <td className="px-2 py-2 align-middle text-slate-700">
          {item.dosageMode === 'flexible'
            ? item.frequencyPreset || '自定义'
            : item.frequency || '—'}
          {item.timing && (
            <div className="text-[10px] text-slate-400 mt-0.5">
              {item.timing}
            </div>
          )}
        </td>
        <td className="px-2 py-2 text-right align-middle text-slate-700">
          {item.days} 天
        </td>
        <td
          className={`px-2 py-2 text-right font-medium align-middle ${
            item.patientRefused
              ? 'text-slate-400 line-through'
              : 'text-emerald-600'
          }`}
        >
          ¥{subtotal.toFixed(2)}
        </td>
        {!readOnly && (
          <td className="px-2 py-2 text-center align-middle">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-slate-400 hover:text-red-500"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              aria-label="删除药品"
            >
              <Trash2 size={14} />
            </Button>
          </td>
        )}
      </tr>

      {/* 展开的编辑面板 */}
      {expanded && !readOnly && (
        <tr>
          <td colSpan={8} className="bg-slate-50 px-4 py-3">
            <div className="space-y-3">
              {/* 用法模式切换 */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 flex-shrink-0">
                  用法模式：
                </span>
                <div className="inline-flex border border-slate-200 rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onToggleMode('simple')}
                    className={`px-3 py-1 text-xs transition-colors ${
                      item.dosageMode !== 'flexible'
                        ? 'bg-[#3182ce] text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    简易模式
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMode('flexible')}
                    className={`px-3 py-1 text-xs border-l border-slate-200 transition-colors ${
                      item.dosageMode === 'flexible'
                        ? 'bg-[#3182ce] text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    分时段模式
                  </button>
                </div>
              </div>

              {/* 剂量编辑区 */}
              {item.dosageMode === 'flexible' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      {
                        key: 'morningDosage' as const,
                        label: '早上',
                      },
                      { key: 'noonDosage' as const, label: '中午' },
                      {
                        key: 'eveningDosage' as const,
                        label: '晚上',
                      },
                      {
                        key: 'bedtimeDosage' as const,
                        label: '睡前',
                      },
                    ].map((slot) => (
                      <div key={slot.key}>
                        <label className="text-xs text-slate-500 block mb-1 text-center">
                          {slot.label}
                          <button
                            type="button"
                            className="ml-1 text-blue-500 hover:text-blue-700 inline-flex items-center"
                            onClick={() => onCopyToAll(slot.key)}
                            title="复制到所有时段"
                          >
                            <Copy size={10} />
                          </button>
                        </label>
                        <div className="grid grid-cols-2 gap-1">
                          <Input
                            type="text"
                            value={item[slot.key]}
                            onChange={(e) =>
                              onUpdate({ [slot.key]: e.target.value })
                            }
                            placeholder="剂量"
                            className="h-7 text-xs text-center"
                          />
                          <Select
                            value={item.dosageUnit}
                            onValueChange={(v) =>
                              onUpdate({ dosageUnit: v })
                            }
                          >
                            <SelectTrigger className="h-7 text-xs px-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {DOSAGE_UNIT_OPTIONS.map((u) => (
                                <SelectItem
                                  key={u}
                                  value={u}
                                  className="text-xs"
                                >
                                  {u}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 频次模板 */}
                  <div className="w-64">
                    <label className="text-xs text-slate-500 block mb-1">
                      频次模板
                    </label>
                    <ComboboxSelect
                      value={item.frequencyPreset}
                      onChange={(val) => onApplyPreset(val)}
                      options={FREQUENCY_PRESETS.map((opt) => ({
                        value: opt,
                        label: opt,
                      }))}
                      placeholder="请选择频次模板"
                      searchPlaceholder="搜索频次..."
                      allowCustom={true}
                      size="default"
                      className="w-full"
                    />
                  </div>
                </div>
              ) : (
                /* 简易模式 */
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">
                      每次剂量
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <Input
                        type="text"
                        value={item.dosageAmount}
                        onChange={(e) =>
                          onUpdate({ dosageAmount: e.target.value })
                        }
                        placeholder="剂量"
                        className="h-7 text-xs"
                      />
                      <Select
                        value={item.dosageUnit}
                        onValueChange={(v) => onUpdate({ dosageUnit: v })}
                      >
                        <SelectTrigger className="h-7 text-xs px-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DOSAGE_UNIT_OPTIONS.map((u) => (
                            <SelectItem key={u} value={u} className="text-xs">
                              {u}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">
                      频次
                    </label>
                    <ComboboxSelect
                      value={item.frequency}
                      onChange={(val) => onUpdate({ frequency: val })}
                      options={FREQUENCY_OPTIONS.map((opt) => ({
                        value: opt,
                        label: opt,
                      }))}
                      placeholder="请选择频次"
                      searchPlaceholder="搜索频次..."
                      allowCustom={true}
                      size="default"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">
                      时间
                    </label>
                    <ComboboxSelect
                      value={item.timing}
                      onChange={(val) => onUpdate({ timing: val })}
                      options={[
                        { value: '', label: '不限' },
                        ...TIME_OPTIONS.map((opt) => ({
                          value: opt,
                          label: opt,
                        })),
                      ]}
                      placeholder="不限"
                      searchPlaceholder="搜索用药时机..."
                      allowCustom={true}
                      size="default"
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {/* 用法 / 疗程 / 数量 */}
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">
                    用法
                  </label>
                  <ComboboxSelect
                    value={item.usage}
                    onChange={(val) => onUpdate({ usage: val })}
                    options={USAGE_OPTIONS.map((r) => ({
                      value: r,
                      label: r,
                    }))}
                    placeholder="请选择用法"
                    searchPlaceholder="搜索用法..."
                    allowCustom={true}
                    size="default"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">
                    疗程（天）
                  </label>
                  <Input
                    type="number"
                    value={item.days}
                    onChange={(e) =>
                      onUpdate({ days: Number(e.target.value) || 0 })
                    }
                    min={1}
                    className="h-7 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">
                    数量（{item.unit}）
                  </label>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      onUpdate({ quantity: Number(e.target.value) || 0 })
                    }
                    min={1}
                    className="h-7 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">
                    备注
                  </label>
                  <Input
                    type="text"
                    value={item.note}
                    onChange={(e) => onUpdate({ note: e.target.value })}
                    placeholder="备注/注意事项"
                    className="h-7 text-xs"
                  />
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default MedicationEditor;
