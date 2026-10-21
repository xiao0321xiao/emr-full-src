import { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Plus,
  Trash2,
  Save,
  Send,
  Calculator,
  FlaskConical,
  ImageIcon,
  ChevronDown,
  ChevronUp,
  FileText,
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
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { toast } from 'sonner';
import {
  EXAM_ITEMS,
  LAB_ITEMS,
  IMAGING_ITEMS,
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
  const [activeTab, setActiveTab] = useState<'lab' | 'imaging'>('lab');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<ExamRequestItem[]>([]);
  const [resultSectionCollapsed, setResultSectionCollapsed] = useState(false);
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
          setResultSectionCollapsed(false);
        }
      } catch {
        // ignore
      }
    } else {
      setSelectedItems([]);
      setCurrentRecordId('');
      setResultSectionCollapsed(false);
    }
    setSearchQuery('');
    setActiveTab('lab');
  }, [open, initialRecordId]);

  // 根据当前tab和搜索过滤项目
  const filteredItems = useMemo(() => {
    const base = activeTab === 'lab' ? LAB_ITEMS : IMAGING_ITEMS;
    const kw = searchQuery.trim().toLowerCase();
    if (!kw) return base;
    return base.filter(
      (item) =>
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw)
    );
  }, [activeTab, searchQuery]);

  // 按类别分组
  const groupedItems = useMemo(() => {
    const groups: Record<string, ExamItem[]> = {};
    for (const item of filteredItems) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [filteredItems]);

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
    setActiveTab('lab');
  };

  // 实验室项目列表
  const labSelected = selectedItems.filter((si) => si.item.type === 'lab');
  const imagingSelected = selectedItems.filter((si) => si.item.type === 'imaging');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0">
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
          {/* 上半部分：检查项目选择 */}
          <div className="px-6 py-4 border-b border-slate-200">
            <div className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <FlaskConical size={16} className="text-blue-600" />
              检查项目选择
            </div>

            {/* Tab 切换 */}
            <div className="flex gap-1 mb-3 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                  activeTab === 'lab'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <FlaskConical size={14} />
                检验项目
                <span className="text-xs bg-slate-100 px-1.5 rounded-full">
                  {labSelected.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('imaging')}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                  activeTab === 'imaging'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <ImageIcon size={14} />
                影像检查
                <span className="text-xs bg-slate-100 px-1.5 rounded-full">
                  {imagingSelected.length}
                </span>
              </button>
            </div>

            {/* 搜索框 */}
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`搜索${activeTab === 'lab' ? '检验' : '影像'}项目名称或编码...`}
                className="pl-9"
              />
            </div>

            {/* 项目列表 - 按类别分组 */}
            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-md">
              {Object.entries(groupedItems).length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  无匹配项目
                </div>
              ) : (
                Object.entries(groupedItems).map(([category, items]) => (
                  <div key={category}>
                    <div className="bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 border-b border-slate-200 sticky top-0">
                      {category}
                    </div>
                    {items.map((item) => {
                      const selected = isItemSelected(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center gap-3 px-3 py-2 border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors ${
                            selected ? 'bg-blue-50' : 'hover:bg-slate-50'
                          }`}
                          onClick={() => toggleItem(item)}
                        >
                          <Checkbox
                            checked={selected}
                            onCheckedChange={() => toggleItem(item)}
                            id={`exam-item-${item.id}`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-slate-800">
                              {item.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {item.code} · {item.category}
                            </div>
                          </div>
                          <div className="text-sm font-medium text-amber-600">
                            ¥{item.price.toFixed(2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* 已选项目汇总 */}
            {selectedItems.length > 0 && (
              <div className="mt-3 bg-slate-50 rounded-md p-3">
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
            )}
          </div>

          {/* 下半部分：检查结果录入 */}
          <div className="px-6 py-4">
            <button
              type="button"
              onClick={() => setResultSectionCollapsed(!resultSectionCollapsed)}
              className="w-full flex items-center justify-between mb-3 text-sm font-semibold text-slate-700"
            >
              <span className="flex items-center gap-2">
                <FileText size={16} className="text-blue-600" />
                检查结果录入
                <span className="text-xs text-slate-400 font-normal">
                  （共 {selectedItems.length} 项待填写）
                </span>
              </span>
              {resultSectionCollapsed ? (
                <ChevronDown size={16} className="text-slate-400" />
              ) : (
                <ChevronUp size={16} className="text-slate-400" />
              )}
            </button>

            {!resultSectionCollapsed && selectedItems.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-200 rounded-md">
                请先在上方选择检查项目
              </div>
            )}

            {!resultSectionCollapsed && selectedItems.length > 0 && (
              <div className="space-y-4">
                {/* 检验结果 */}
                {labSelected.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 bg-blue-500 rounded-full" />
                      检验项目结果
                    </div>
                    <div className="border border-slate-200 rounded-md overflow-hidden">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600">
                            <th className="px-3 py-2 text-left font-medium">项目名称</th>
                            <th className="px-3 py-2 text-left font-medium w-28">结果</th>
                            <th className="px-3 py-2 text-left font-medium w-20">单位</th>
                            <th className="px-3 py-2 text-left font-medium w-32">参考范围</th>
                            <th className="px-3 py-2 text-left font-medium w-24">异常标记</th>
                            <th className="px-3 py-2 w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {labSelected.map((si) => (
                            <tr key={si.item.id} className="hover:bg-slate-50/50">
                              <td className="px-3 py-2">
                                <div className="font-medium text-slate-800">{si.item.name}</div>
                                <div className="text-xs text-slate-400">{si.item.code}</div>
                              </td>
                              <td className="px-3 py-2">
                                <Input
                                  value={si.resultValue || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'resultValue', e.target.value)
                                  }
                                  placeholder="结果"
                                  className="h-7 text-sm"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <Input
                                  value={si.resultUnit || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'resultUnit', e.target.value)
                                  }
                                  placeholder="单位"
                                  className="h-7 text-sm"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <Input
                                  value={si.referenceRange || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'referenceRange', e.target.value)
                                  }
                                  placeholder="参考范围"
                                  className="h-7 text-sm text-xs"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <Select
                                  value={si.abnormalFlag || '正常'}
                                  onValueChange={(v) =>
                                    updateResultField(si.item.id, 'abnormalFlag', v)
                                  }
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="正常">正常</SelectItem>
                                    <SelectItem value="↑">↑ 升高</SelectItem>
                                    <SelectItem value="↓">↓ 降低</SelectItem>
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="px-3 py-2">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-slate-400 hover:text-red-500"
                                  onClick={() => removeItem(si.item.id)}
                                  aria-label="移除"
                                >
                                  <Trash2 size={13} />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 影像结果 */}
                {imagingSelected.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                      影像检查结果
                    </div>
                    <div className="space-y-3">
                      {imagingSelected.map((si) => (
                        <div
                          key={si.item.id}
                          className="border border-slate-200 rounded-md p-3 bg-slate-50/30"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-sm font-medium text-slate-800">
                              {si.item.name}
                              <span className="text-xs text-slate-400 ml-2">
                                {si.item.code} · {si.item.category}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-red-500"
                              onClick={() => removeItem(si.item.id)}
                              aria-label="移除"
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <Label className="text-xs text-slate-500 mb-1 block">影像所见</Label>
                              <Textarea
                                value={si.findings || ''}
                                onChange={(e) =>
                                  updateResultField(si.item.id, 'findings', e.target.value)
                                }
                                placeholder="请输入影像所见描述"
                                rows={3}
                                className="text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-slate-500 mb-1 block">影像诊断</Label>
                              <Textarea
                                value={si.diagnosis || ''}
                                onChange={(e) =>
                                  updateResultField(si.item.id, 'diagnosis', e.target.value)
                                }
                                placeholder="请输入影像诊断结论"
                                rows={2}
                                className="text-sm"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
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
