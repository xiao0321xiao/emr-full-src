import { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Save,
  Send,
  Calculator,
  Check,
  Plus,
  Eye,
  Edit3,
  QrCode,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@client/src/components/ui/tabs';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import { QRCodeCanvas } from 'qrcode.react';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';
import { toast } from 'sonner';
import {
  getExamItemsByCategory,
  getExamCategories,
  type ExamItem,
} from '@client/src/data/exam-items';
import { SCALE_LIST_FOR_EXAM, SCALE_CATEGORIES } from '@client/src/data/scales';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  buildExamRequestPdfHtml,
  buildExamRequestEmail,
} from '@client/src/utils/email-templates';
import { generatePdfBase64FromHtml } from '@client/src/utils/email-pdf';
import { sendEmail } from '@client/src/api/email';

const STORAGE_KEY = 'his_exam_requests';
const SCALE_CATEGORY_NAME = '心理测评';

// 量表分类 key → 显示名映射
const SCALE_CATEGORY_NAME_MAP: Record<string, string> = SCALE_CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.key]: c.name }),
  {} as Record<string, string>
);

interface ScaleQrTask {
  id: string;
  scaleKey: string;
  scaleName: string;
  testUrl: string;
}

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
  patientEmail?: string;
  patientKey?: string;
  recordId?: string;
  recordNo?: string;
  requestNo: string;
  department: string;
  doctorName: string;
  clinicalIndication?: string;
  status: 'submitted' | 'draft';
  items: ExamRequestItem[];
  totalPrice: number;
  createdAt: string;
}

type ExamModalMode = 'create' | 'edit' | 'view-result' | 'enter-result';

interface ExamRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientName?: string;
  patientId?: string;
  patientEmail?: string;
  patientKey?: string;
  recordId?: string;
  recordNo?: string;
  doctorName?: string;
  department?: string;
  initialRecordId?: string;
  mode?: ExamModalMode;
  onSuccess?: (record: ExamRequestRecord) => void;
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

// 将量表转换为 ExamItem（基于全量 SCALE_LIST_FOR_EXAM，252 个）
function buildScaleExamItems(): ExamItem[] {
  return SCALE_LIST_FOR_EXAM.map((scale) => ({
    id: `scale_${scale.key}`,
    name: scale.name,
    code: scale.key.toUpperCase(),
    category: SCALE_CATEGORY_NAME,
    subCategory: SCALE_CATEGORY_NAME_MAP[scale.category] || '其他',
    type: 'lab' as const,
    price: scale.price ?? 0,
    unit: '项',
    description: scale.aliases?.join('，') || '',
  }));
}

export function ExamRequestModal({
  open,
  onOpenChange,
  patientName = '',
  patientId = '',
  patientEmail = '',
  patientKey = '',
  recordId = '',
  recordNo = '',
  doctorName = '',
  department = '',
  initialRecordId = '',
  mode = 'create',
  onSuccess,
}: ExamRequestModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<ExamRequestItem[]>([]);
  const [currentRecordId, setCurrentRecordId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'apply' | 'result'>('apply');
  const [customItemName, setCustomItemName] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState('');
  const [scaleSearchQuery, setScaleSearchQuery] = useState('');
  const [debouncedScaleSearch, setDebouncedScaleSearch] = useState('');

  // 根据 mode 确定默认 tab
  useEffect(() => {
    if (mode === 'view-result' || mode === 'enter-result') {
      setActiveTab('result');
    } else {
      setActiveTab('apply');
    }
  }, [mode, open]);

  // 是否为只读模式
  const isReadonly = mode === 'view-result';
  // 是否为结果录入/查看模式（tab 在 result 侧）
  const isResultMode = activeTab === 'result';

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
    setScaleSearchQuery('');
    setDebouncedScaleSearch('');
    setCustomItemName('');
    setCustomItemPrice('');
  }, [open, initialRecordId]);

  // 所有分类（含心理测评）
  const allCategories = useMemo(() => {
    const base = getExamCategories();
    // 确保心理测评分类在列表中
    if (!base.includes(SCALE_CATEGORY_NAME)) {
      return [...base, SCALE_CATEGORY_NAME];
    }
    return base;
  }, []);

  // 量表 ExamItem 列表
  const scaleExamItems = useMemo(() => buildScaleExamItems(), []);

  // 心理测评搜索防抖 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedScaleSearch(scaleSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [scaleSearchQuery]);

  const isScaleSearching = scaleSearchQuery !== debouncedScaleSearch;

  // 心理测评分类专属搜索结果（仅在全局搜索为空时使用）
  const scaleSearchResults = useMemo(() => {
    const kw = debouncedScaleSearch.trim().toLowerCase();
    if (!kw) return [];
    const filtered = scaleExamItems.filter(
      (item: ExamItem) =>
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        (item.subCategory && item.subCategory.toLowerCase().includes(kw)) ||
        (item.description && item.description.toLowerCase().includes(kw))
    );
    return filtered.slice(0, 200);
  }, [debouncedScaleSearch, scaleExamItems]);

  // 心理测评搜索匹配总数（用于提示，不受截断影响）
  const scaleSearchTotalCount = useMemo(() => {
    const kw = debouncedScaleSearch.trim().toLowerCase();
    if (!kw) return 0;
    return scaleExamItems.filter(
      (item: ExamItem) =>
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw) ||
        (item.subCategory && item.subCategory.toLowerCase().includes(kw)) ||
        (item.description && item.description.toLowerCase().includes(kw))
    ).length;
  }, [debouncedScaleSearch, scaleExamItems]);

  // 按分类分组 + 搜索过滤
  const groupedItems = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const groups: { category: string; items: ExamItem[] }[] = [];
    for (const cat of allCategories) {
      let catItems: ExamItem[];
      if (cat === SCALE_CATEGORY_NAME) {
        catItems = scaleExamItems;
      } else {
        catItems = getExamItemsByCategory(cat);
      }
      const filtered = kw
        ? catItems.filter(
            (item) =>
              item.name.toLowerCase().includes(kw) ||
              item.code.toLowerCase().includes(kw) ||
              item.category.toLowerCase().includes(kw) ||
              (item.description && item.description.toLowerCase().includes(kw))
          )
        : catItems;
      if (filtered.length > 0) {
        groups.push({ category: cat, items: filtered });
      }
    }
    return groups;
  }, [allCategories, searchQuery, scaleExamItems]);

  // 搜索无结果时是否显示"自定义添加"提示
  const showCustomHint = useMemo(() => {
    const kw = searchQuery.trim();
    return kw.length > 0 && groupedItems.length === 0;
  }, [searchQuery, groupedItems]);

  const totalPrice = useMemo(() => {
    return selectedItems.reduce((sum, reqItem) => sum + reqItem.item.price, 0);
  }, [selectedItems]);

  const isItemSelected = (id: string) => {
    return selectedItems.some((si) => si.item.id === id);
  };

  const toggleItem = (item: ExamItem) => {
    if (isReadonly) return;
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
    if (isReadonly) return;
    setSelectedItems((prev) => prev.filter((si) => si.item.id !== id));
  };

  const updateResultField = (
    id: string,
    field: keyof ExamRequestItem,
    value: string
  ) => {
    if (isReadonly) return;
    setSelectedItems((prev) =>
      prev.map((si) => (si.item.id === id ? { ...si, [field]: value } : si))
    );
  };

  // 添加自定义项目
  const handleAddCustomItem = () => {
    const name = customItemName.trim();
    if (!name) {
      toast.error('请输入项目名称');
      return;
    }
    const price = parseFloat(customItemPrice) || 0;
    const customItem: ExamItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      code: 'CUSTOM',
      category: '自定义',
      type: 'lab',
      price,
      unit: '项',
    };
    setSelectedItems((prev) => [
      ...prev,
      {
        item: customItem,
        resultValue: '',
        resultUnit: '项',
        referenceRange: '',
        abnormalFlag: '正常',
        findings: '',
        diagnosis: '',
        score: '',
        interpretation: '',
        conclusion: '',
      },
    ]);
    setCustomItemName('');
    setCustomItemPrice('');
    toast.success(`已添加自定义项目：${name}`);
  };

  const handleSave = (submit: boolean) => {
    if (selectedItems.length === 0) {
      toast.error('请至少选择一个检查项目');
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: ExamRequestRecord[] = raw ? JSON.parse(raw) : [];
      if ((mode === 'edit' || mode === 'enter-result') && currentRecordId) {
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
        const now = new Date();
        const requestNo = `JC${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const record: ExamRequestRecord = {
          id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          patientId,
          patientName,
          patientEmail,
          patientKey,
          recordId,
          recordNo,
          requestNo,
          department,
          doctorName,
          clinicalIndication: '',
          status: submit ? 'submitted' : 'draft',
          items: selectedItems,
          totalPrice,
          createdAt: now.toISOString(),
        };
        list.push(record);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        toast.success(submit ? '检查申请已提交' : '草稿已保存');
        if (submit) {
          if (record.patientEmail) {
            void (async () => {
              try {
                const emailItems = record.items.map((ei) => ({
                  examName: ei.item.name,
                  examDept: ei.item.category || '-',
                  notes: (ei.item as { notes?: string }).notes || undefined,
                }));
                const pdfItems = record.items.map((ei) => ({
                  name: ei.item.name,
                  category: ei.item.category || '',
                  specimen: (ei.item as { specimen?: string }).specimen || '',
                  price: ei.item.price || 0,
                }));
                const { subject, html } = buildExamRequestEmail({
                  patientName: record.patientName,
                  examItems: emailItems,
                  doctorName: record.doctorName,
                  issueTime: new Date(record.createdAt).toLocaleString('zh-CN', {
                    timeZone: 'Asia/Shanghai',
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  requestNo: record.requestNo,
                });
                const pdfHtml = buildExamRequestPdfHtml({
                  requestNo: record.requestNo,
                  patientName: record.patientName,
                  department: record.department,
                  doctorName: record.doctorName,
                  items: pdfItems,
                  totalPrice: record.totalPrice,
                  issueDate: new Date(record.createdAt)
                    .toLocaleDateString('zh-CN', {
                      timeZone: 'Asia/Shanghai',
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                    }),
                  clinicalIndication: record.clinicalIndication,
                });
                const { base64 } = await generatePdfBase64FromHtml({
                  html: pdfHtml,
                  filename: `检查申请单_${record.requestNo}.pdf`,
                });
                await sendEmail({
                  to: record.patientEmail,
                  subject,
                  html,
                  patientKey: record.patientKey,
                  patientName: record.patientName,
                  recordId: record.recordId,
                  recordNo: record.recordNo,
                  documentType: 'exam_request',
                  sendMode: 'auto',
                  attachments: [
                    {
                      filename: `检查申请单_${record.requestNo}.pdf`,
                      contentBase64: base64,
                    },
                  ],
                });
              } catch (err) {
                logger.warn('检查申请单自动发信失败', err);
              }
            })();
          }
          handleReset();
          onOpenChange(false);
          onSuccess?.(record);
        }
      }
    } catch {
      toast.error('保存失败');
    }
  };

  const handleReset = () => {
    setSelectedItems([]);
    setSearchQuery('');
    setScaleSearchQuery('');
    setDebouncedScaleSearch('');
    setCustomItemName('');
    setCustomItemPrice('');
  };

  // 每个分类的已选数量
  const categorySelectedCount = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const si of selectedItems) {
      counts[si.item.category] = (counts[si.item.category] || 0) + 1;
    }
    return counts;
  }, [selectedItems]);

  // 已选中心理测评量表项
  const selectedScaleItems = useMemo(
    () => selectedItems.filter((si) => isScaleItem(si.item)),
    [selectedItems]
  );

  // 量表二维码弹窗
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [scaleQrTasks, setScaleQrTasks] = useState<ScaleQrTask[]>([]);

  const handleGenerateScaleQr = () => {
    if (selectedScaleItems.length === 0) {
      toast.error('请先选择心理测评量表');
      return;
    }
    const tasks: ScaleQrTask[] = selectedScaleItems.map((si) => {
      // 从 scale_xxx 格式还原 scale key
      const scaleKey = si.item.id.replace(/^scale_/, '');
      const taskId = `exam_scale_${Date.now()}_${scaleKey}_${Math.random().toString(36).slice(2, 7)}`;
      const taskPath = `/assessment/${scaleKey}?taskId=${taskId}`;
      const fullUrl = resolveAppUrl(taskPath);
      return {
        id: taskId,
        scaleKey,
        scaleName: si.item.name,
        testUrl: fullUrl,
      };
    });
    setScaleQrTasks(tasks);
    setQrModalOpen(true);
  };

  // 按 subCategory 对单分类内的项目进一步分组
  const groupItemsBySubCategory = (items: ExamItem[]) => {
    const subGroups: { subCategory: string; items: ExamItem[] }[] = [];
    const subGroupMap = new Map<string, ExamItem[]>();
    for (const item of items) {
      const sub = item.subCategory || '其他';
      if (!subGroupMap.has(sub)) {
        subGroupMap.set(sub, []);
      }
      subGroupMap.get(sub)!.push(item);
    }
    // 保持 subCategory 顺序：按首次出现顺序
    for (const [subCategory, subItems] of subGroupMap) {
      subGroups.push({ subCategory, items: subItems });
    }
    // 将"其他"排到最后
    subGroups.sort((a, b) => {
      if (a.subCategory === '其他') return 1;
      if (b.subCategory === '其他') return -1;
      return 0;
    });
    return subGroups;
  };

  // 判断项目是否为量表
  const isScaleItem = (item: ExamItem) => item.category === SCALE_CATEGORY_NAME;
  // 判断项目是否为影像类
  const isImagingItem = (item: ExamItem) => item.type === 'imaging';

  // 弹窗标题
  const getTitle = () => {
    if (mode === 'view-result') return '查看检查结果';
    if (mode === 'enter-result') return '录入检查结果';
    if (mode === 'edit') return '编辑检查申请';
    return '辅助检查申请';
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b border-slate-200">
          <DialogTitle className="text-lg flex items-center justify-between">
            <span>{getTitle()}</span>
            {patientName && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-600 font-normal">
                患者：{patientName}
              </Badge>
            )}
          </DialogTitle>
          {/* Tab 切换 */}
          <div className="mt-3">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'apply' | 'result')}>
              <TabsList>
                <TabsTrigger value="apply">
                  <Check size={14} className="mr-1.5" />
                  开具申请
                </TabsTrigger>
                <TabsTrigger value="result">
                  <Edit3 size={14} className="mr-1.5" />
                  查看/录入结果
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {/* ========== 开具申请 Tab ========== */}
          {activeTab === 'apply' && (
            <>
              {/* 搜索框 */}
              <div className="px-6 pt-4 pb-3 border-b border-slate-200">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索项目名称或编码..."
                    className="pl-9"
                    disabled={isReadonly}
                  />
                </div>
              </div>

              {/* 自定义项目输入 */}
              {!isReadonly && (
                <div className="px-6 py-3 border-b border-slate-200 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-600 flex-shrink-0">自定义项目：</span>
                    <Input
                      value={customItemName}
                      onChange={(e) => setCustomItemName(e.target.value)}
                      placeholder="项目名称"
                      className="flex-1 h-8 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddCustomItem();
                      }}
                    />
                    <Input
                      value={customItemPrice}
                      onChange={(e) => setCustomItemPrice(e.target.value)}
                      placeholder="价格(元)"
                      className="w-24 h-8 text-sm"
                      type="number"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddCustomItem();
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={handleAddCustomItem}
                      className="h-8 bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus size={14} className="mr-1" />
                      添加
                    </Button>
                  </div>
                </div>
              )}

              {/* 搜索无结果提示 */}
              {showCustomHint && (
                <div className="px-6 py-6 text-center text-slate-400 text-sm border-b border-slate-200">
                  未找到匹配项目，可使用上方"自定义项目"功能添加
                </div>
              )}

              {/* 按分类垂直分组的项目列表 */}
              <div className="px-6 py-4 space-y-4">
                {groupedItems.length === 0 && !showCustomHint ? (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    无匹配项目
                  </div>
                ) : (
                  groupedItems.map((group) => {
                    const selectedCount = categorySelectedCount[group.category] || 0;
                    const totalCount = group.items.length;
                    const isScaleCategory = group.category === SCALE_CATEGORY_NAME;
                    const useScaleSearch = isScaleCategory && !searchQuery.trim();
                    const displayItems = useScaleSearch ? scaleSearchResults : group.items;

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

                        {/* 心理测评分类专属搜索框（全局搜索为空时显示） */}
                        {useScaleSearch && (
                          <div className="px-3 py-2.5 border-b border-slate-200 bg-white">
                            <div className="relative">
                              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                              <Input
                                value={scaleSearchQuery}
                                onChange={(e) => setScaleSearchQuery(e.target.value)}
                                placeholder="搜索量表名称、编码或分类..."
                                className="pl-9 h-9 text-sm"
                                disabled={isReadonly}
                              />
                            </div>
                          </div>
                        )}

                        {/* 心理测评搜索为空时的提示 */}
                        {useScaleSearch && !debouncedScaleSearch.trim() && !isScaleSearching && (
                          <div className="px-3 py-8 text-center text-slate-400 text-sm">
                            请输入关键词搜索量表
                          </div>
                        )}

                        {/* 心理测评搜索中状态 */}
                        {useScaleSearch && isScaleSearching && (
                          <div className="px-3 py-6 text-center text-slate-400 text-sm">
                            搜索中...
                          </div>
                        )}

                        {/* 心理测评搜索无结果 */}
                        {useScaleSearch && debouncedScaleSearch.trim() && !isScaleSearching && scaleSearchResults.length === 0 && (
                          <div className="px-3 py-6 text-center text-slate-400 text-sm">
                            未找到匹配的量表
                          </div>
                        )}

                        {/* 按子分组展示项目 */}
                        {(!useScaleSearch || (debouncedScaleSearch.trim() && !isScaleSearching && scaleSearchResults.length > 0)) && (
                          <div>
                            {groupItemsBySubCategory(displayItems).map((subGroup) => (
                              <div key={subGroup.subCategory}>
                                {/* 子分组标题 */}
                                <div className="px-3 py-1.5 bg-slate-50/50 border-b border-slate-100">
                                  <span className="text-xs font-medium text-slate-500">
                                    {subGroup.subCategory}
                                    <span className="text-slate-400 font-normal ml-1">
                                      ({subGroup.items.length}项)
                                    </span>
                                  </span>
                                </div>
                                {/* 子分组项目列表 */}
                                <div className="divide-y divide-slate-100">
                                  {subGroup.items.map((item: ExamItem) => {
                                    const selected = isItemSelected(item.id);
                                    const isScale = item.category === SCALE_CATEGORY_NAME;
                                    const subtitle = isScale
                                      ? item.description
                                      : item.code;
                                    return (
                                      <div
                                        key={item.id}
                                        className={`flex items-center gap-3 px-3 py-2.5 transition-colors border-l-4 ${
                                          selected
                                            ? 'bg-blue-50/60 border-blue-500'
                                            : 'bg-white border-transparent hover:bg-slate-50'
                                        } ${isReadonly ? 'cursor-default' : 'cursor-pointer'}`}
                                        onClick={() => toggleItem(item)}
                                      >
                                        {/* 勾选框 */}
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleItem(item);
                                          }}
                                          disabled={isReadonly}
                                          className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                            selected
                                              ? 'border-blue-500 bg-blue-500 text-white'
                                              : 'border-slate-300 hover:border-slate-400'
                                          } ${isReadonly ? 'opacity-60 cursor-default' : ''}`}
                                          aria-label={selected ? `取消选择 ${item.name}` : `选择 ${item.name}`}
                                        >
                                          {selected && <Check className="w-3.5 h-3.5" />}
                                        </button>

                                        {/* 项目名称 */}
                                        <div className="flex-1 min-w-0">
                                          <div className={`text-sm font-medium truncate ${
                                            selected ? 'text-slate-900' : 'text-slate-700'
                                          }`}>
                                            {item.name}
                                          </div>
                                          {subtitle && (
                                            <div className="text-xs text-slate-400 truncate">
                                              {subtitle}
                                            </div>
                                          )}
                                        </div>

                                        {/* 价格 */}
                                        <div className="flex-shrink-0 text-sm text-emerald-600 font-medium w-20 text-right">
                                          {item.price > 0 ? `¥${item.price.toFixed(0)}` : '免费'}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                            {/* 搜索结果截断提示 */}
                            {useScaleSearch && scaleSearchTotalCount > 100 && (
                              <div className="px-3 py-2 bg-amber-50 border-t border-amber-100 text-xs text-amber-700 text-center">
                                共 {scaleSearchTotalCount} 条匹配，仅显示前 100 条，请输入更精确的关键词
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* 已选项目汇总 */}
              {selectedItems.length > 0 && (
                <div className="px-6 pb-4 space-y-2">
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
                          {!isReadonly && (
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
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {/* 心理测评量表二维码入口 */}
                  {selectedScaleItems.length > 0 && !isReadonly && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleGenerateScaleQr}
                      className="w-full border-purple-200 text-purple-600 hover:bg-purple-50 hover:text-purple-700"
                    >
                      <QrCode size={14} className="mr-1.5" />
                      生成心理测评二维码（{selectedScaleItems.length} 项）
                    </Button>
                  )}
                </div>
              )}
            </>
          )}

          {/* ========== 查看/录入结果 Tab ========== */}
          {activeTab === 'result' && (
            <div className="px-6 py-4">
              {selectedItems.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">
                  {mode === 'view-result' || mode === 'enter-result'
                    ? '暂无检查项目'
                    : '请先在"开具申请"页签选择检查项目'}
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedItems.map((si) => (
                    <div
                      key={si.item.id}
                      className="border border-slate-200 rounded-lg overflow-hidden bg-white"
                    >
                      {/* 项目标题 */}
                      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="w-1 h-4 bg-blue-500 rounded-sm" />
                          <span className="text-sm font-semibold text-slate-700">
                            {si.item.name}
                          </span>
                          {isScaleItem(si.item) && (
                            <Badge variant="secondary" className="bg-purple-50 text-purple-600 text-[10px] h-5 border-purple-100">
                              量表
                            </Badge>
                          )}
                          {isImagingItem(si.item) && (
                            <Badge variant="secondary" className="bg-amber-50 text-amber-600 text-[10px] h-5 border-amber-100">
                              影像
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-slate-400">{si.item.category}</span>
                      </div>

                      {/* 结果字段区 */}
                      <div className="p-4 space-y-3">
                        {/* 检验类：结果值 + 单位 + 参考范围 + 异常标记 */}
                        {!isScaleItem(si.item) && !isImagingItem(si.item) && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">结果值</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-800 py-1.5">
                                  {si.resultValue || '-'}
                                </div>
                              ) : (
                                <Input
                                  value={si.resultValue || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'resultValue', e.target.value)
                                  }
                                  placeholder="请输入结果"
                                  className="h-8 text-sm"
                                />
                              )}
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">单位</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-800 py-1.5">
                                  {si.resultUnit || si.item.unit || '-'}
                                </div>
                              ) : (
                                <Input
                                  value={si.resultUnit || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'resultUnit', e.target.value)
                                  }
                                  placeholder="单位"
                                  className="h-8 text-sm"
                                />
                              )}
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">参考范围</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-600 py-1.5 whitespace-pre-line">
                                  {si.referenceRange || '-'}
                                </div>
                              ) : (
                                <Textarea
                                  value={si.referenceRange || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'referenceRange', e.target.value)
                                  }
                                  placeholder="参考范围"
                                  className="min-h-[32px] text-sm"
                                  rows={1}
                                />
                              )}
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">异常标记</label>
                              {isReadonly ? (
                                <div className="text-sm py-1.5">
                                  {si.abnormalFlag === '↑' && (
                                    <span className="text-red-600 font-medium">↑ 升高</span>
                                  )}
                                  {si.abnormalFlag === '↓' && (
                                    <span className="text-blue-600 font-medium">↓ 降低</span>
                                  )}
                                  {(!si.abnormalFlag || si.abnormalFlag === '正常') && (
                                    <span className="text-slate-600">正常</span>
                                  )}
                                </div>
                              ) : (
                                <select
                                  value={si.abnormalFlag || '正常'}
                                  onChange={(e) =>
                                    updateResultField(
                                      si.item.id,
                                      'abnormalFlag',
                                      e.target.value as '正常' | '↑' | '↓'
                                    )
                                  }
                                  className="w-full h-8 text-sm border border-slate-300 rounded-md px-2 bg-white"
                                >
                                  <option value="正常">正常</option>
                                  <option value="↑">↑ 升高</option>
                                  <option value="↓">↓ 降低</option>
                                </select>
                              )}
                            </div>
                          </div>
                        )}

                        {/* 影像类：影像所见 + 诊断 */}
                        {isImagingItem(si.item) && (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">影像所见</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 rounded p-3">
                                  {si.findings || ''}
                                </div>
                              ) : (
                                <Textarea
                                  value={si.findings || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'findings', e.target.value)
                                  }
                                  placeholder="请输入影像所见描述"
                                  rows={3}
                                  className="text-sm"
                                />
                              )}
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">诊断结论</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 rounded p-3">
                                  {si.diagnosis || ''}
                                </div>
                              ) : (
                                <Textarea
                                  value={si.diagnosis || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'diagnosis', e.target.value)
                                  }
                                  placeholder="请输入诊断结论"
                                  rows={2}
                                  className="text-sm"
                                />
                              )}
                            </div>
                          </div>
                        )}

                        {/* 量表类：得分 + 解释 + 结论 */}
                        {isScaleItem(si.item) && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">量表得分</label>
                                {isReadonly ? (
                                  <div className="text-sm text-slate-800 py-1.5 font-medium">
                                    {si.score || '-'}
                                  </div>
                                ) : (
                                  <Input
                                    value={si.score || ''}
                                    onChange={(e) =>
                                      updateResultField(si.item.id, 'score', e.target.value)
                                    }
                                    placeholder="得分"
                                    className="h-8 text-sm"
                                  />
                                )}
                              </div>
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">结果解释</label>
                                {isReadonly ? (
                                  <div className="text-sm text-slate-700 py-1.5">
                                    {si.interpretation || '-'}
                                  </div>
                                ) : (
                                  <Input
                                    value={si.interpretation || ''}
                                    onChange={(e) =>
                                      updateResultField(si.item.id, 'interpretation', e.target.value)
                                    }
                                    placeholder="如：中度抑郁、筛查阳性等"
                                    className="h-8 text-sm"
                                  />
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1">诊断结论 / 建议</label>
                              {isReadonly ? (
                                <div className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 rounded p-3">
                                  {si.conclusion || ''}
                                </div>
                              ) : (
                                <Textarea
                                  value={si.conclusion || ''}
                                  onChange={(e) =>
                                    updateResultField(si.item.id, 'conclusion', e.target.value)
                                  }
                                  placeholder="请输入诊断结论与专业建议"
                                  rows={3}
                                  className="text-sm"
                                />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-3 border-t border-slate-200 gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          {mode !== 'view-result' && (
            <>
              {activeTab === 'apply' && (
                <Button
                  variant="secondary"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700"
                  onClick={() => handleSave(false)}
                >
                  <Save size={14} className="mr-1.5" />
                  保存草稿
                </Button>
              )}
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => handleSave(true)}
              >
                <Send size={14} className="mr-1.5" />
                {mode === 'edit' || mode === 'enter-result' ? '保存结果' : '提交申请'}
              </Button>
            </>
          )}
          {mode === 'view-result' && (
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => onOpenChange(false)}
            >
              <Eye size={14} className="mr-1.5" />
              关闭
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
      </Dialog>

      {/* 量表二维码弹窗 */}
      <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">心理测评二维码</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="text-center text-sm text-slate-500">
              共 {scaleQrTasks.length} 个测评任务 · 扫码完成测评
            </div>
            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {scaleQrTasks.map((task) => (
                <div
                  key={task.id}
                  className="border border-slate-200 rounded-lg p-3 flex flex-col items-center bg-white"
                >
                  <div className="p-2 bg-white border border-slate-200 rounded-md">
                    <QRCodeCanvas
                      value={task.testUrl}
                      size={100}
                      includeMargin
                    />
                  </div>
                  <div className="text-xs font-medium text-slate-700 mt-2 text-center line-clamp-2">
                    {task.scaleName}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 break-all w-full text-center">
                    <UniversalLink
                      to={task.testUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      答题链接
                    </UniversalLink>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              className="w-full bg-purple-600 hover:bg-purple-700"
              onClick={() => setQrModalOpen(false)}
            >
              完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default ExamRequestModal;
