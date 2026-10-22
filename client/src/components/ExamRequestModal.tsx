import { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Save,
  Send,
  Calculator,
  Check,
} from 'lucide-react';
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
import { toast } from 'sonner';
import {
  getExamItemsByCategory,
  getExamCategories,
  type ExamItem,
} from '@client/src/data/exam-items';

const STORAGE_KEY = 'his_exam_requests';

interface ExamRequestItem {
  item: ExamItem;
  // 检验项目字段
  resultValue?: string;
  resultUnit?: string;
  referenceRange?: string;
  abnormalFlag?: '正常' | '↑' | '↓';
  // 影像项目字段
  findings?: string;
  diagnosis?: string;
  // 心理测评/量表字段
  score?: string;
  interpretation?: string;
  conclusion?: string;
  // 功能类项目（心电脑电等）诊断结论文本共用 diagnosis 字段
}

interface ExamRequestRecord {
  id: string;
  patientId: string;
  patientName: string;
  department: string;
  doctorName: string;
  status: 'submitted' | 'draft';
  items: ExamRequestItem[];
  totalPrice: number;
  createdAt: string;
}

interface ExamRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientName?: string;
  patientId?: string;
  doctorName?: string;
  department?: string;
  initialRecordId?: string;
  mode?: 'create' | 'edit';
}

// 常见检验项目参考范围（mock）
const REFERENCE_RANGES: Record<string, string> = {
  'lab_001': 'WBC: 4-10×10⁹/L\nRBC: 男4.0-5.5 女3.5-5.0×10¹²/L\nHb: 男120-160 女110-150g/L\nPLT: 100-300×10⁹/L',
  'lab_002': 'WBC: 4-10×10⁹/L',
  'lab_004': '100-300×10⁹/L',
  'lab_005': '男120-160g/L  女110-150g/L',
  'lab_006': 'PRO: (-)\nGLU: (-)\nKET: (-)\nBLD: (-)\nLEU: (-)',
  'lab_010': '0-40 U/L',
  'lab_011': '0-40 U/L',
  'lab_012': '3.4-17.1 μmol/L',
  'lab_013': '35-55 g/L',
  'lab_014': '60-80 g/L',
  'lab_015': '0-50 U/L',
  'lab_017': '44-133 μmol/L',
  'lab_018': '2.9-8.2 mmol/L',
  'lab_019': '150-420 μmol/L',
  'lab_022': '<5.2 mmol/L',
  'lab_023': '<1.7 mmol/L',
  'lab_024': '>1.0 mmol/L',
  'lab_025': '<3.4 mmol/L',
  'lab_026': '3.9-6.1 mmol/L',
  'lab_027': '4.0-6.0%',
  'lab_031': '3.5-5.5 mmol/L',
  'lab_032': '135-145 mmol/L',
  'lab_033': '96-108 mmol/L',
  'lab_034': '2.1-2.6 mmol/L',
  'lab_036': '<0.04 ng/mL',
  'lab_037': '0-25 U/L',
  'lab_039': '<100 pg/mL',
  'lab_041': '11-14秒',
  'lab_042': '25-37秒',
  'lab_043': '2-4 g/L',
  'lab_044': '<0.5 mg/L',
  'lab_046': '0.27-4.2 mIU/L',
  'lab_047': '3.1-6.8 pmol/L',
  'lab_048': '12-22 pmol/L',
  'lab_051': '<25 ng/mL',
  'lab_052': '<5.0 ng/mL',
  'lab_053': '0-4.0 ng/mL',
  'lab_054': '<35 U/mL',
  'lab_055': '<37 U/mL',
  'lab_056': '男<3.4 女<2.6 mg/L',
  'lab_057': '0-8 mm/h',
  'lab_058': '<10 mg/L',
  'lab_059': '<0.05 ng/mL',
};

export function ExamRequestModal({
  open,
  onOpenChange,
  patientName = '',
  patientId = '',
  doctorName = '',
  department = '',
  initialRecordId = '',
  mode = 'create',
}: ExamRequestModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<ExamRequestItem[]>([]);
  const [currentRecordId, setCurrentRecordId] = useState<string>('');

  useEffect(() => {
    if (!open) {
      setCurrentRecordId('');
      return;
    }
    if (initialRecordId) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const list: ExamRequestRecord[] = raw ? JSON.parse(raw) : [];
        const record = list.find((r) => r.id === initialRecordId);
        if (record) {
          setSelectedItems(record.items || []);
          setCurrentRecordId(record.id);
        }
      } catch {
        // ignore
      }
    } else {
      setSelectedItems([]);
      setCurrentRecordId('');
    }
    setSearchQuery('');
  }, [open, initialRecordId]);

  // 所有分类
  const allCategories = useMemo(() => getExamCategories(), []);

  // 按分类分组 + 搜索过滤
  const groupedItems = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const groups: { category: string; items: ExamItem[] }[] = [];
    for (const cat of allCategories) {
      const catItems = getExamItemsByCategory(cat);
      const filtered = kw
        ? catItems.filter(
            (item) =>
              item.name.toLowerCase().includes(kw) ||
              item.code.toLowerCase().includes(kw) ||
              item.category.toLowerCase().includes(kw)
          )
        : catItems;
      if (filtered.length > 0) {
        groups.push({ category: cat, items: filtered });
      }
    }
    return groups;
  }, [allCategories, searchQuery]);

  const totalPrice = useMemo(() => {
    return selectedItems.reduce((sum, reqItem) => sum + reqItem.item.price, 0);
  }, [selectedItems]);

  const isItemSelected = (id: string) => {
    return selectedItems.some((si) => si.item.id === id);
  };

  const toggleItem = (item: ExamItem) => {
    setSelectedItems((prev) => {
      const exists = prev.some((si) => si.item.id === item.id);
      if (exists) {
        return prev.filter((si) => si.item.id !== item.id);
      }
      return [
        ...prev,
        {
          item,
          resultValue: '',
          resultUnit: item.unit,
          referenceRange: REFERENCE_RANGES[item.id] || '',
          abnormalFlag: '正常',
          findings: '',
          diagnosis: '',
          score: '',
          interpretation: '',
          conclusion: '',
        },
      ];
    });
  };

  const removeItem = (id: string) => {
    setSelectedItems((prev) => prev.filter((si) => si.item.id !== id));
  };

  const updateResultField = (
    id: string,
    field: keyof ExamRequestItem,
    value: string
  ) => {
    setSelectedItems((prev) =>
      prev.map((si) => (si.item.id === id ? { ...si, [field]: value } : si))
    );
  };

  const handleSave = (submit: boolean) => {
    if (selectedItems.length === 0) {
      toast.error('请至少选择一个检查项目');
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: ExamRequestRecord[] = raw ? JSON.parse(raw) : [];
      if (mode === 'edit' && currentRecordId) {
        const idx = list.findIndex((r) => r.id === currentRecordId);
        if (idx >= 0) {
          list[idx] = {
            ...list[idx],
            items: selectedItems,
            totalPrice,
            status: submit ? 'submitted' : list[idx].status,
          };
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        toast.success(submit ? '检查结果已保存' : '草稿已保存');
        if (submit) {
          onOpenChange(false);
        }
      } else {
        const record: ExamRequestRecord = {
          id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          patientId,
          patientName,
          department,
          doctorName,
          status: submit ? 'submitted' : 'draft',
          items: selectedItems,
          totalPrice,
          createdAt: new Date().toISOString(),
        };
        list.push(record);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        toast.success(submit ? '检查申请已提交' : '草稿已保存');
        if (submit) {
          handleReset();
          onOpenChange(false);
        }
      }
    } catch {
      toast.error('保存失败');
    }
  };

  const handleReset = () => {
    setSelectedItems([]);
    setSearchQuery('');
  };

  // 每个分类的已选数量
  const categorySelectedCount = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const si of selectedItems) {
      counts[si.item.category] = (counts[si.item.category] || 0) + 1;
    }
    return counts;
  }, [selectedItems]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[70vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b border-slate-200">
          <DialogTitle className="text-lg flex items-center justify-between">
            <span>{mode === 'edit' ? '检查结果录入' : '辅助检查申请'}</span>
            {patientName && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-600 font-normal">
                患者：{patientName}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {/* 搜索框 */}
          <div className="px-6 pt-4 pb-3 border-b border-slate-200">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索项目名称或编码..."
                className="pl-9"
              />
            </div>
          </div>

          {/* 按分类垂直分组的项目列表 */}
          <div className="px-6 py-4 space-y-4">
            {groupedItems.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                无匹配项目
              </div>
            ) : (
              groupedItems.map((group) => {
                const selectedCount = categorySelectedCount[group.category] || 0;
                const totalCount = group.items.length;
                return (
                  <div key={group.category} className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                    {/* 分类标题栏 */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200">
                      <span className="w-1 h-4 bg-blue-500 rounded-sm" />
                      <span className="text-sm font-semibold text-slate-700">
                        {group.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        （{selectedCount}/{totalCount} 已选）
                      </span>
                    </div>

                    {/* 项目列表 */}
                    <div className="divide-y divide-slate-100">
                      {group.items.map((item: ExamItem) => {
                        const selected = isItemSelected(item.id);
                        const selectedItem = selectedItems.find(
                          (si) => si.item.id === item.id
                        );
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-3 px-3 py-2.5 transition-colors ${
                              selected ? 'bg-blue-50/40' : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            {/* 勾选框 */}
                            <button
                              type="button"
                              onClick={() => toggleItem(item)}
                              className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                selected
                                  ? 'border-blue-500 bg-blue-500 text-white'
                                  : 'border-slate-300 hover:border-slate-400'
                              }`}
                              aria-label={selected ? `取消选择 ${item.name}` : `选择 ${item.name}`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </button>

                            {/* 项目名称 */}
                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => toggleItem(item)}
                            >
                              <div className={`text-sm font-medium truncate ${
                                selected ? 'text-slate-800' : 'text-slate-700'
                              }`}>
                                {item.name}
                              </div>
                            </div>

                            {/* 结果输入框 */}
                            <div className="flex-shrink-0 w-32">
                              <Input
                                value={selectedItem?.resultValue || ''}
                                onChange={(e) =>
                                  updateResultField(item.id, 'resultValue', e.target.value)
                                }
                                placeholder="结果"
                                disabled={!selected}
                                className={`h-8 text-sm text-right ${
                                  !selected
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-60'
                                    : 'bg-slate-50 focus:bg-white'
                                }`}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>

                            {/* 单位框 */}
                            <div className="flex-shrink-0 w-16 h-8 flex items-center justify-center border border-slate-300 rounded-md bg-slate-50 text-xs text-slate-500">
                              {item.unit || '单位'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* 已选项目汇总 */}
          {selectedItems.length > 0 && (
            <div className="px-6 pb-4">
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <Calculator size={14} className="text-blue-600" />
                    已选 {selectedItems.length} 项
                  </span>
                  <span className="text-sm font-semibold text-emerald-600">
                    合计：¥{totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedItems.map((si) => (
                    <Badge
                      key={si.item.id}
                      variant="secondary"
                      className="bg-white text-slate-700 border border-slate-200 gap-1.5 pr-1"
                    >
                      {si.item.name}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(si.item.id);
                        }}
                        className="ml-1 text-slate-400 hover:text-red-500"
                        aria-label={`移除${si.item.name}`}
                      >
                        <X size={12} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-3 border-t border-slate-200 gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            variant="secondary"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700"
            onClick={() => handleSave(false)}
          >
            <Save size={14} className="mr-1.5" />
            保存草稿
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => handleSave(true)}
          >
            <Send size={14} className="mr-1.5" />
            {mode === 'edit' ? '保存结果' : '提交申请'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ExamRequestModal;
