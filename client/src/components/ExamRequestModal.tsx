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
  ChevronDown,
  ChevronUp,
  FileText,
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
  EXAM_CATEGORIES,
  getExamItemsByCategory,
  getExamCategories,
  searchExamItems,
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

// 常用检查项目预设结果模板（按项目ID或名称关键字匹配）
const PRESET_TEMPLATES: Record<string, string[]> = {
  // 心电图相关
  'func_001': [
    '窦性心律、正常心电图',
    '窦性心动过速，心率110次/分，节律齐',
    '窦性心动过缓，心率55次/分，节律齐',
    '房性早搏，偶发',
    '室性早搏，偶发',
    '大致正常心电图',
    'ST段压低，考虑心肌缺血',
    '心房颤动，心室率约95次/分',
  ],
  'func_002': [
    '未见明显异常',
    '偶发房性早搏',
    '频发室性早搏',
    '阵发性房颤',
    'ST-T动态改变',
  ],
  // 脑电图相关
  'func_006': [
    '背景活动以α波为主，调节调幅可，未见明显痫样放电及局灶性慢波',
    '轻度异常脑电图：背景θ波稍多',
    '中度异常脑电图：弥漫性慢波增多',
    '可见痫样放电（棘波、尖波发放），考虑癫痫可能',
  ],
  'func_011': [
    '未见明显异常',
    '可见痫样放电',
    '睡眠结构异常',
    '轻度异常',
  ],
  // 脑电地形图
  'func_020': [
    '未见明显异常',
    'α波分布不对称',
    '弥漫性慢波功率增高',
    '局灶性慢波功率增高（颞叶）',
  ],
  // P300
  'func_019': [
    '正常范围',
    '潜伏期延长',
    '波幅降低',
    '异常',
  ],
  // 肺功能
  'func_005': [
    '正常',
    '轻度阻塞性通气功能障碍',
    '中度阻塞性通气功能障碍',
    '限制性通气功能障碍',
    '混合性通气功能障碍',
  ],
  // 胸片DR（功能科）
  'func_013': [
    '未见明显异常',
    '双肺纹理增多，考虑支气管炎',
    '右下肺斑片状阴影，考虑肺部感染',
    '心影增大，建议进一步检查',
    '陈旧性肺结核',
  ],
  // 胃肠镜
  'func_014': [
    '未见明显异常',
    '慢性浅表性胃炎',
    '慢性萎缩性胃炎',
    '胃息肉',
    '胃溃疡',
    '结肠息肉',
  ],
  // 心理测评科
  'psych_001': [
    '智力平常（IQ 90-109）',
    '智力高于平常（IQ 110-119）',
    '边界智力（IQ 70-79）',
    '轻度智力缺陷（IQ 50-69）',
    '智力超常（IQ≥130）',
  ],
  'psych_003': [
    '以阳性症状为主',
    '以阴性症状为主',
    '混合性症状',
    '症状轻度，社会功能尚可',
    '症状重度，社会功能受损明显',
  ],
  'psych_005': [
    '无抑郁（HAMD<8）',
    '轻度抑郁（HAMD 8-17）',
    '中度抑郁（HAMD 18-24）',
    '重度抑郁（HAMD>24）',
  ],
  'psych_006': [
    '无焦虑（HAMA<7）',
    '轻度焦虑（HAMA 7-14）',
    '中度焦虑（HAMA 15-21）',
    '重度焦虑（HAMA>21）',
  ],
  // 血常规
  'lab_001': [
    '白细胞计数、红细胞计数、血红蛋白、血小板计数均在正常范围',
    '白细胞计数升高（12.5×10^9/L），中性粒细胞比例78%，考虑感染可能',
    '贫血：血红蛋白105g/L，红细胞计数3.5×10^12/L，MCV 85fL，正细胞正色素性',
    '血小板减少（65×10^9/L），白细胞及红细胞计数正常',
  ],
  // 头颅CT / 头颅MRI（放射科常用）
  'rad_011': [
    '未见明显异常',
    '脑萎缩（脑室系统扩大，脑沟增宽）',
    '腔隙性脑梗死（基底节区）',
    '脑白质脱髓鞘改变',
  ],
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
  const [activeCategory, setActiveCategory] = useState<string>('全部');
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
    setActiveCategory('全部');
  }, [open, initialRecordId]);

  // 科室分类标签（全部 + 各科室）
  const categoryTabs = useMemo(() => ['全部', ...getExamCategories()], []);

  // 根据当前分类和搜索过滤项目
  const filteredItems = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const base = activeCategory === '全部'
      ? EXAM_ITEMS
      : getExamItemsByCategory(activeCategory);
    if (!kw) return base;
    return base.filter(
      (item) =>
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw)
    );
  }, [activeCategory, searchQuery]);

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
    setActiveCategory('全部');
  };

  // 按项目类别分组显示结果录入
  const labSelected = selectedItems.filter((si) => si.item.type === 'lab');
  const imagingSelected = selectedItems.filter(
    (si) => si.item.type === 'imaging' && isImagingCategory(si.item.category)
  );
  const functionalSelected = selectedItems.filter(
    (si) => si.item.type === 'imaging' && si.item.category === '功能科'
  );
  const psychSelected = selectedItems.filter(
    (si) => si.item.type === 'imaging' && si.item.category === '心理测评科'
  );

  // 判断是否属于影像类科室（需要影像所见+影像诊断）
  function isImagingCategory(cat: string): boolean {
    return ['放射科', '超声科', '核医学科', '内镜中心', '病理科'].includes(cat);
  }

  // 从 auxiliary-exam 风格的预设结果中获取（按名称匹配）
  const getPresetResults = (item: ExamItem): string[] => {
    const direct = PRESET_TEMPLATES[item.id];
    if (direct) return direct;
    // 按名称模糊匹配
    const name = item.name;
    for (const key of Object.keys(PRESET_TEMPLATES)) {
      if (name.includes(key) || key.includes(name)) {
        return PRESET_TEMPLATES[key];
      }
    }
    return [''];
  };

  const categoryItemCount = useMemo(() => {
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
          {/* 上半部分：检查项目选择 */}
          <div className="px-6 py-4 border-b border-slate-200">
            <div className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <FlaskConical size={16} className="text-blue-600" />
              检查项目选择
            </div>

            {/* 科室分类标签栏 - 横向滚动 */}
            <div className="flex gap-1 mb-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
              {categoryTabs.map((cat) => {
                const count = categoryItemCount[cat] || 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`flex-shrink-0 px-3 py-1.5 text-sm font-medium rounded-full transition-colors flex items-center gap-1.5 ${
                      activeCategory === cat
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                    {count > 0 && (
                      <span
                        className={`text-xs px-1.5 rounded-full ${
                          activeCategory === cat
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-100 text-blue-600'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 搜索框 */}
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`搜索项目名称或编码...`}
                className="pl-9"
              />
            </div>

            {/* 项目列表 - 多选勾选 */}
            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-md">
              {filteredItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  无匹配项目
                </div>
              ) : (
                filteredItems.map((item) => {
                  const selected = isItemSelected(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 px-3 py-2.5 border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors ${
                        selected ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                      onClick={() => toggleItem(item)}
                    >
                      <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selected
                          ? 'border-blue-500 bg-blue-500 text-white'
                          : 'border-slate-300'
                      }`}>
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-800">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.code} · {item.category}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                        ¥{item.price.toFixed(2)}
                      </div>
                    </div>
                  );
                })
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

                {/* 影像结果（放射/超声/核医学/内镜/病理） */}
                {imagingSelected.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                      影像检查结果
                    </div>
                    <div className="space-y-3">
                      {imagingSelected.map((si) => {
                        const presets = getPresetResults(si.item);
                        const hasPresets = presets.length > 1;
                        return (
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
                            {hasPresets && (
                              <div className="mb-2">
                                <Label className="text-xs text-slate-500 mb-1 block">预设模板</Label>
                                <Select
                                  value=""
                                  onValueChange={(v) => {
                                    if (v) {
                                      updateResultField(si.item.id, 'diagnosis', v);
                                    }
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue placeholder="选择预设模板快速填入诊断" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {presets.filter(p => p).map((p, idx) => (
                                      <SelectItem key={idx} value={p} className="text-xs">
                                        {p.length > 40 ? p.slice(0, 40) + '...' : p}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                             <div className="space-y-1.5">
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
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 功能科结果（心电图/脑电图/肺功能等）——仅诊断结论文本 */}
                {functionalSelected.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 bg-purple-500 rounded-full" />
                      功能检查结果
                    </div>
                    <div className="space-y-3">
                      {functionalSelected.map((si) => {
                        const presets = getPresetResults(si.item);
                        const hasPresets = presets.length > 1;
                        return (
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
                            {hasPresets && (
                              <div className="mb-2">
                                <Label className="text-xs text-slate-500 mb-1 block">预设模板</Label>
                                <Select
                                  value=""
                                  onValueChange={(v) => {
                                    if (v) {
                                      updateResultField(si.item.id, 'diagnosis', v);
                                    }
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue placeholder="选择预设模板快速填入" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {presets.filter(p => p).map((p, idx) => (
                                      <SelectItem key={idx} value={p} className="text-xs">
                                        {p.length > 50 ? p.slice(0, 50) + '...' : p}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                            <div>
                              <Label className="text-xs text-slate-500 mb-1 block">诊断结论</Label>
                              <Textarea
                                value={si.diagnosis || ''}
                                onChange={(e) =>
                                  updateResultField(si.item.id, 'diagnosis', e.target.value)
                                }
                                placeholder="请输入检查诊断结论"
                                rows={3}
                                className="text-sm"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 心理测评/量表结果 */}
                {psychSelected.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <span className="w-1 h-4 bg-pink-500 rounded-full" />
                      心理测评结果
                    </div>
                    <div className="space-y-3">
                      {psychSelected.map((si) => {
                        const presets = getPresetResults(si.item);
                        const hasPresets = presets.length > 1;
                        return (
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
                            {hasPresets && (
                              <div className="mb-2">
                                <Label className="text-xs text-slate-500 mb-1 block">预设模板</Label>
                                <Select
                                  value=""
                                  onValueChange={(v) => {
                                    if (v) {
                                      updateResultField(si.item.id, 'conclusion', v);
                                    }
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue placeholder="选择预设模板快速填入结论" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {presets.filter(p => p).map((p, idx) => (
                                      <SelectItem key={idx} value={p} className="text-xs">
                                        {p.length > 50 ? p.slice(0, 50) + '...' : p}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                             <div className="space-y-1.5">
                              <div>
                                <Label className="text-xs text-slate-500 mb-1 block">得分</Label>
                                <Input
                                  value={si.score || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'score', e.target.value)
                                  }
                                  placeholder="量表得分/原始分/标准分"
                                  className="h-8 text-sm"
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-slate-500 mb-1 block">结果解释</Label>
                                <Textarea
                                  value={si.interpretation || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'interpretation', e.target.value)
                                  }
                                  placeholder="各维度得分情况、因子分析等"
                                  rows={3}
                                  className="text-sm"
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-slate-500 mb-1 block">结论</Label>
                                <Textarea
                                  value={si.conclusion || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'conclusion', e.target.value)
                                  }
                                  placeholder="综合评估结论及建议"
                                  rows={2}
                                  className="text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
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
