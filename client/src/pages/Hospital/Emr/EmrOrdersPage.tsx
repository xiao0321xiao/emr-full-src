import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import OrderDialog, { type OrderFormData } from '@client/src/components/OrderDialog';
import {
  Pill,
  Plus,
  Search,
  Trash2,
  Save,
  CheckCircle,
  Clock,
  AlertTriangle,
  User,
  BedDouble,
  FileText,
  Stethoscope,
  Syringe,
  Microscope,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';

interface OrderItem {
  id: string;
  type: string;
  name: string;
  specification: string;
  dosage: string;
  frequency: string;
  route: string;
  startTime?: string;
  execTime?: string;
  status: string;
  doctor: string;
  stopTime?: string;
  content: string;
  category: string;
  orderType: 'long_term' | 'temp';
}

interface OrderTemplateItem {
  type: string;
  name: string;
  specification: string;
  dosage: string;
  frequency: string;
  route: string;
}

interface OrderTemplate {
  id: string;
  name: string;
  category: 'drug' | 'exam' | 'lab' | 'nursing';
  orderType: 'long-term' | 'temp';
  description: string;
  items: OrderTemplateItem[];
}

const INITIAL_LONG_TERM_ORDERS: OrderItem[] = [
  {
    id: 'lt-1',
    type: '药品',
    name: '阿司匹林肠溶片',
    specification: '100mg',
    dosage: '100mg',
    frequency: '每日一次',
    route: '口服',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐康',
    content: '阿司匹林肠溶片 100mg\n厂家：拜耳\n剂量：每次100mg，每日1次(QD)\n用法：口服\n数量：1盒\n类别：药物治疗',
    category: '药物治疗',
    orderType: 'long_term',
  },
  {
    id: 'lt-2',
    type: '药品',
    name: '硝苯地平控释片',
    specification: '30mg',
    dosage: '30mg',
    frequency: '每日一次',
    route: '口服',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐清',
    content: '硝苯地平控释片 30mg\n厂家：拜新同\n剂量：每次30mg，每日1次(QD)\n用法：口服\n数量：1盒\n类别：药物治疗',
    category: '药物治疗',
    orderType: 'long_term',
  },
  {
    id: 'lt-3',
    type: '护理',
    name: '二级护理',
    specification: '-',
    dosage: '-',
    frequency: '每日一次',
    route: '-',
    startTime: '2026-10-20 08:00',
    status: 'ongoing',
    doctor: '乐怡',
    content: '二级护理',
    category: '护理常规',
    orderType: 'long_term',
  },
];

const INITIAL_TEMP_ORDERS: OrderItem[] = [
  {
    id: 'tmp-1',
    type: '检验',
    name: '血常规',
    specification: '-',
    dosage: '-',
    frequency: '一次',
    route: '-',
    execTime: '2026-10-22 09:00',
    status: 'completed',
    doctor: '乐意',
    content: '血常规\n类别：检查化验\n执行时间：2026-10-22 09:00',
    category: '检查化验',
    orderType: 'temp',
  },
  {
    id: 'tmp-2',
    type: '检查',
    name: '心电图',
    specification: '-',
    dosage: '-',
    frequency: '一次',
    route: '-',
    execTime: '2026-10-23 10:00',
    status: 'pending',
    doctor: '乐辉',
    content: '心电图\n类别：检查化验\n执行时间：2026-10-23 10:00',
    category: '检查化验',
    orderType: 'temp',
  },
];

const ORDER_TEMPLATES: OrderTemplate[] = [
  {
    id: 'tpl-rehydration',
    name: '常规补液组套',
    category: 'drug',
    orderType: 'long-term',
    description: '生理盐水 + 葡萄糖 + 维生素C + 氯化钾基础补液',
    items: [
      { type: '药品', name: '0.9%氯化钠注射液', specification: '500ml', dosage: '500ml', frequency: '每日一次', route: '静脉滴注' },
      { type: '药品', name: '5%葡萄糖注射液', specification: '500ml', dosage: '500ml', frequency: '每日一次', route: '静脉滴注' },
      { type: '药品', name: '维生素C注射液', specification: '2g', dosage: '2g', frequency: '每日一次', route: '静脉滴注' },
      { type: '药品', name: '氯化钾注射液', specification: '10ml', dosage: '10ml', frequency: '每日一次', route: '静脉滴注' },
    ],
  },
  {
    id: 'tpl-antiinfect',
    name: '抗感染组套',
    category: 'drug',
    orderType: 'long-term',
    description: '常见细菌感染经验性抗感染方案',
    items: [
      { type: '药品', name: '注射用头孢曲松钠', specification: '2g', dosage: '2g', frequency: '每日一次', route: '静脉滴注' },
      { type: '药品', name: '0.9%氯化钠注射液', specification: '100ml', dosage: '100ml', frequency: '每日一次', route: '静脉滴注' },
      { type: '检验', name: '血常规+CRP', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检验', name: '降钙素原', specification: '-', dosage: '-', frequency: '一次', route: '-' },
    ],
  },
  {
    id: 'tpl-antihypertensive',
    name: '降压基础组套',
    category: 'drug',
    orderType: 'long-term',
    description: '高血压常规降压用药组合',
    items: [
      { type: '药品', name: '硝苯地平控释片', specification: '30mg', dosage: '30mg', frequency: '每日一次', route: '口服' },
      { type: '药品', name: '缬沙坦胶囊', specification: '80mg', dosage: '80mg', frequency: '每日一次', route: '口服' },
    ],
  },
  {
    id: 'tpl-antidiabetic',
    name: '降糖基础组套',
    category: 'drug',
    orderType: 'long-term',
    description: '2型糖尿病常规降糖方案',
    items: [
      { type: '药品', name: '二甲双胍片', specification: '0.5g', dosage: '0.5g', frequency: '每日三次', route: '口服' },
      { type: '药品', name: '格列美脲片', specification: '2mg', dosage: '2mg', frequency: '每日一次', route: '口服' },
      { type: '检验', name: '空腹血糖', specification: '-', dosage: '-', frequency: '每日一次', route: '-' },
    ],
  },
  {
    id: 'tpl-analgesia',
    name: '止痛组套',
    category: 'drug',
    orderType: 'long-term',
    description: '中度疼痛止痛与对症治疗',
    items: [
      { type: '药品', name: '布洛芬缓释胶囊', specification: '0.3g', dosage: '0.3g', frequency: '每12小时一次', route: '口服' },
      { type: '药品', name: '奥美拉唑肠溶胶囊', specification: '20mg', dosage: '20mg', frequency: '每日一次', route: '口服' },
    ],
  },
  {
    id: 'tpl-sedation',
    name: '镇静安眠组套',
    category: 'drug',
    orderType: 'temp',
    description: '失眠/焦虑镇静助眠方案',
    items: [
      { type: '药品', name: '艾司唑仑片', specification: '1mg', dosage: '1mg', frequency: '每晚一次', route: '口服' },
    ],
  },
  {
    id: 'tpl-preop-exam',
    name: '术前常规检查组套',
    category: 'exam',
    orderType: 'temp',
    description: '术前常规检查与化验项目',
    items: [
      { type: '检查', name: '心电图', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检查', name: '胸部正位片', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检查', name: '腹部B超', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检验', name: '血常规', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检验', name: '尿常规', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检验', name: '生化全项', specification: '-', dosage: '-', frequency: '一次', route: '-' },
      { type: '检验', name: '凝血功能', specification: '-', dosage: '-', frequency: '一次', route: '-' },
    ],
  },
  {
    id: 'tpl-nursing-basic',
    name: '基础护理组套',
    category: 'nursing',
    orderType: 'long-term',
    description: '住院基础护理常规',
    items: [
      { type: '护理', name: '二级护理', specification: '-', dosage: '-', frequency: '每日一次', route: '-' },
      { type: '护理', name: '测血压', specification: '-', dosage: '-', frequency: '每日两次', route: '-' },
      { type: '护理', name: '测体温', specification: '-', dosage: '-', frequency: '每日四次', route: '-' },
    ],
  },
];

const ORDER_CATEGORIES = [
  { key: 'drug', label: '药品', icon: <Pill className="w-4 h-4" /> },
  { key: 'exam', label: '检查', icon: <Microscope className="w-4 h-4" /> },
  { key: 'lab', label: '检验', icon: <Activity className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗', icon: <Syringe className="w-4 h-4" /> },
  { key: 'nursing', label: '护理', icon: <BedDouble className="w-4 h-4" /> },
  { key: 'diet', label: '饮食', icon: <Stethoscope className="w-4 h-4" /> },
];

const TEMPLATE_CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'drug', label: '药物组套' },
  { key: 'exam', label: '检查组套' },
  { key: 'lab', label: '检验组套' },
  { key: 'nursing', label: '护理组套' },
] as const;

type TemplateCategoryKey = (typeof TEMPLATE_CATEGORIES)[number]['key'];

export default function EmrOrdersPage() {
  const [activeTab, setActiveTab] = useState<'long-term' | 'temp'>('long-term');
  const [orderCategory, setOrderCategory] = useState<string>('drug');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchDrug, setSearchDrug] = useState<string>('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [longTermOrders, setLongTermOrders] = useState<OrderItem[]>(INITIAL_LONG_TERM_ORDERS);
  const [tempOrders, setTempOrders] = useState<OrderItem[]>(INITIAL_TEMP_ORDERS);

  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderItem | null>(null);
  const [orderDialogType, setOrderDialogType] = useState<'long_term' | 'temp'>('long_term');

  // 模板弹窗状态
  const [templateDialogOpen, setTemplateDialogOpen] = useState<boolean>(false);
  const [templateSearch, setTemplateSearch] = useState<string>('');
  const [templateCategory, setTemplateCategory] = useState<TemplateCategoryKey>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  // 医嘱说明/备注（富文本）
  const [orderNotes, setOrderNotes] = useState('<p><br></p>');
  const NOTES_STORAGE_KEY = 'emr_orders_notes';

  // 纯文本与 HTML 互转（富文本编辑器兼容）
  const plainTextToHtml = (text: string): string => {
    if (!text) return '<p><br></p>';
    return text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
  };
  const isHtml = (text: string): boolean => {
    return /^<p[> ]/i.test(text?.trim() || '');
  };

  const currentOrders = activeTab === 'long-term' ? longTermOrders : tempOrders;
  const setCurrentOrders = activeTab === 'long-term' ? setLongTermOrders : setTempOrders;

  const handleVoidOrder = async (order: OrderItem) => {
    const isLongTerm = activeTab === 'long-term';
    const actionLabel = isLongTerm ? '停嘱' : '作废';
    if (!(await showConfirm(`确定要${actionLabel}「${order.name}」吗？`))) return;

    const newStatus = isLongTerm ? 'stopped' : 'cancelled';
    setCurrentOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    setSelectedOrders((prev) => prev.filter((id) => id !== order.id));
    toast(`医嘱已${actionLabel}`);
  };

  const handleBatchDelete = async () => {
    if (selectedOrders.length === 0) {
      toast('请先选择要作废的医嘱');
      return;
    }
    if (!(await showConfirm(`确定要作废选中的 ${selectedOrders.length} 条医嘱吗？`))) return;

    const isLongTerm = activeTab === 'long-term';
    const newStatus = isLongTerm ? 'stopped' : 'cancelled';
    const count = selectedOrders.length;
    setCurrentOrders((prev) =>
      prev.map((o) =>
        selectedOrders.includes(o.id) ? { ...o, status: newStatus } : o
      )
    );
    setSelectedOrders([]);
    toast(`已批量作废 ${count} 条医嘱`);
  };

  const toggleOrder = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedOrders.length === currentOrders.length && currentOrders.length > 0) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(currentOrders.map((o: OrderItem) => o.id));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ongoing':
        return <Badge variant="default" className="text-xs bg-emerald-500">执行中</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-xs text-slate-600">已完成</Badge>;
      case 'stopped':
        return <Badge variant="secondary" className="text-xs">已停止</Badge>;
      case 'cancelled':
        return <Badge variant="secondary" className="text-xs">已作废</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待执行</Badge>;
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      药品: 'bg-blue-100 text-blue-700',
      检查: 'bg-purple-100 text-purple-700',
      检验: 'bg-emerald-100 text-emerald-700',
      治疗: 'bg-amber-100 text-amber-700',
      护理: 'bg-pink-100 text-pink-700',
      监护: 'bg-cyan-100 text-cyan-700',
    };
    return (
      <Badge variant="outline" className={`text-xs ${colors[type] || 'bg-slate-100 text-slate-700'} border-0`}>
        {type}
      </Badge>
    );
  };

  // 把模板医嘱插入当前激活的 tab（按名称去重，已存在的同名医嘱不再重复添加）
  const applyOrderTemplate = (tpl: OrderTemplate) => {
    const isLongTerm = activeTab === 'long-term';
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const baseTs = Date.now();
    const currentList = isLongTerm ? longTermOrders : tempOrders;
    const existingNames = new Set(currentList.map((o: OrderItem) => o.name));
    const categoryMap: Record<string, string> = {
      药品: '药物治疗', 检查: '检查化验', 检验: '检查化验', 治疗: '其他', 护理: '护理常规', 饮食: '饮食',
    };
    const newItems: OrderItem[] = tpl.items
      .filter((item: OrderTemplateItem) => !existingNames.has(item.name))
      .map((item: OrderTemplateItem, idx: number) => {
        const contentLines = [
          `${item.name}${item.specification && item.specification !== '-' ? ` ${item.specification}` : ''}`,
        ];
        if (item.dosage && item.dosage !== '-') contentLines.push(`剂量：${item.dosage}`);
        contentLines.push(`用法：${item.route || '-'}`);
        contentLines.push(`频次：${item.frequency}`);
        contentLines.push(`类别：${categoryMap[item.type] || '其他'}`);
        return {
          id: `tpl-${tpl.id}-${baseTs}-${idx}`,
          type: item.type,
          name: item.name,
          specification: item.specification,
          dosage: item.dosage,
          frequency: item.frequency,
          route: item.route,
          startTime: isLongTerm ? dateStr : undefined,
          execTime: isLongTerm ? undefined : dateStr,
          status: 'pending',
          doctor: '乐可',
          content: contentLines.join('\n'),
          category: categoryMap[item.type] || '其他',
          orderType: isLongTerm ? 'long_term' : 'temp',
        };
      });
    if (newItems.length === 0) {
      toast.info(`模板「${tpl.name}」中的医嘱均已存在，无新增`);
      return;
    }
    const setter = isLongTerm ? setLongTermOrders : setTempOrders;
    setter((prev) => [...prev, ...newItems]);
    toast.success(`已引用模板「${tpl.name}」，新增 ${newItems.length} 条医嘱`);
  };

  // 从弹窗插入
  const handleInsertFromDialog = () => {
    const tpl = ORDER_TEMPLATES.find((t) => t.id === selectedTemplateId);
    if (!tpl) return;
    applyOrderTemplate(tpl);
    setTemplateDialogOpen(false);
    setSelectedTemplateId(null);
  };

  // 弹窗过滤后的模板列表
  const filteredTemplates = ORDER_TEMPLATES.filter((t) => {
    const matchCat = templateCategory === 'all' || t.category === templateCategory;
    const matchKw = !templateSearch ||
      t.name.includes(templateSearch) ||
      t.description.includes(templateSearch);
    return matchCat && matchKw;
  });

  const openTemplateDialog = () => {
    setTemplateSearch('');
    setTemplateCategory('all');
    setSelectedTemplateId(null);
    setTemplateDialogOpen(true);
  };

  const handleSaveDraft = () => {
    toast('草稿已保存');
  };

  const handleSubmitReview = () => {
    toast('已提交审核');
  };

  const handleAddOrder = () => {
    setOrderDialogType(activeTab === 'long-term' ? 'long_term' : 'temp');
    setEditingOrder(null);
    setOrderDialogOpen(true);
  };

  const handleOrderConfirm = (data: OrderFormData) => {
    const isLongTerm = orderDialogType === 'long_term';
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const dosageText = data.usageMode === 'simple'
      ? `${data.doseAmount}${data.doseUnit}`
      : data.segments
          .filter((s) => s.doseAmount && parseFloat(s.doseAmount) > 0)
          .map((s) => `${s.timePoint}${s.doseAmount}${s.doseUnit}`)
          .join('、');
    const newOrder: OrderItem = {
      id: `ord-${Date.now()}`,
      type: '药品',
      name: data.drugName,
      specification: data.spec,
      dosage: dosageText,
      frequency: data.frequency,
      route: data.usageRoute,
      startTime: isLongTerm ? dateStr : undefined,
      execTime: isLongTerm ? undefined : dateStr,
      status: 'pending',
      doctor: '乐可',
      content: data.contentText,
      category: data.category,
      orderType: orderDialogType,
    };
    const setter = isLongTerm ? setLongTermOrders : setTempOrders;
    setter((prev) => [newOrder, ...prev]);
    setOrderDialogOpen(false);
    toast.success('医嘱已开具');
  };

  const handleModifyOrder = (order: OrderItem) => {
    setEditingOrder(order);
    setOrderDialogType(order.orderType);
    setOrderDialogOpen(true);
  };

  const handleOrderEditConfirm = (data: OrderFormData) => {
    if (!editingOrder) return;
    const dosageText = data.usageMode === 'simple'
      ? `${data.doseAmount}${data.doseUnit}`
      : data.segments
          .filter((s) => s.doseAmount && parseFloat(s.doseAmount) > 0)
          .map((s) => `${s.timePoint}${s.doseAmount}${s.doseUnit}`)
          .join('、');
    const patch = {
      name: data.drugName,
      specification: data.spec,
      dosage: dosageText,
      frequency: data.frequency,
      route: data.usageRoute,
      content: data.contentText,
      category: data.category,
    };
    if (editingOrder.orderType === 'long_term') {
      setLongTermOrders((prev) => prev.map((o) => o.id === editingOrder.id ? { ...o, ...patch } : o));
    } else {
      setTempOrders((prev) => prev.map((o) => o.id === editingOrder.id ? { ...o, ...patch } : o));
    }
    setEditingOrder(null);
    setOrderDialogOpen(false);
    toast.success('医嘱已更新');
  };

  const orderDialogInitialData = useMemo(() => {
    if (!editingOrder) return undefined;
    return {
      drugName: editingOrder.name,
      spec: editingOrder.specification,
      doseAmount: editingOrder.dosage.replace(/[a-zA-Z\u4e00-\u9fa5]+/g, ''),
      doseUnit: editingOrder.dosage.match(/[a-zA-Z\u4e00-\u9fa5]+/)?.[0] || 'mg',
      frequency: editingOrder.frequency,
      usageRoute: editingOrder.route,
      category: editingOrder.category,
      contentText: editingOrder.content,
    };
  }, [editingOrder]);

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* 左侧患者信息 + 医嘱分类 */}
      <Card className="w-full lg:w-72 flex-shrink-0 flex flex-col overflow-hidden max-h-64 lg:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            当前患者
          </CardTitle>
          <PatientSelect
            value={selectedPatient?.id}
            onChange={setSelectedPatient}
            placeholder="选择患者"
          />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-slate-800">{selectedPatient?.name || '未选择'}</div>
              <div className="text-xs text-slate-500">{selectedPatient?.gender || '-'} · {selectedPatient?.age || '-'}岁 · {selectedPatient?.department || '-'}</div>
              <div className="text-xs text-slate-400">{selectedPatient?.bedNo || '-'} 床</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-400">住院号</div>
              <div className="text-slate-700 font-medium">{selectedPatient?.patientNo || '-'}</div>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-400">入院日期</div>
              <div className="text-slate-700 font-medium">{selectedPatient?.admissionDate || '-'}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-3">
          <h4 className="text-sm font-medium text-slate-700 mb-2">医嘱分类</h4>
          <div className="space-y-1">
            {ORDER_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setOrderCategory(cat.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  orderCategory === cat.key
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat.icon}
                {cat.label}
                <Badge variant="secondary" className="ml-auto text-xs">
                  {cat.key === 'drug' ? '12' : cat.key === 'exam' ? '5' : cat.key === 'lab' ? '6' : cat.key === 'treatment' ? '3' : cat.key === 'nursing' ? '4' : '2'}
                </Badge>
              </button>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-medium text-slate-700 mb-2">医嘱模板</h4>
            <div className="space-y-1">
              {ORDER_TEMPLATES.slice(0, 5).map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => applyOrderTemplate(tpl)}
                  title={tpl.description}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors text-left"
                >
                  <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{tpl.name}</span>
                  <Badge variant="secondary" className="ml-auto text-xs flex-shrink-0">{tpl.items.length}</Badge>
                </button>
              ))}
              <button
                onClick={openTemplateDialog}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <FileText className="w-4 h-4" />
                更多模板...
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 右侧医嘱主区 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* 顶部操作栏 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Pill className="w-4 h-4 text-blue-600" />
              医嘱录入
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
              <Button size="sm" variant="outline" onClick={openTemplateDialog}>
                <FileText className="w-4 h-4 mr-1" />
                模板引用
              </Button>
              <Button size="sm" variant="outline" onClick={handleBatchDelete}>
                <Trash2 className="w-4 h-4 mr-1" />
                批量删除
              </Button>
              <Button size="sm" variant="outline" onClick={handleSaveDraft}>
                <Save className="w-4 h-4 mr-1" />
                保存草稿
              </Button>
              <Button size="sm" variant="default" onClick={handleSubmitReview}>
                <CheckCircle className="w-4 h-4 mr-1" />
                提交审核
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* 医嘱列表 */}
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="border-b border-slate-200 bg-white px-4">
            <Tabs value={activeTab} onValueChange={(val: string) => setActiveTab(val as 'long-term' | 'temp')}>
              <TabsList className="gap-1 bg-transparent h-auto py-0">
                <TabsTrigger
                  value="long-term"
                  className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                >
                  <Clock className="w-4 h-4 mr-1" />
                  长期医嘱
                  <Badge variant="secondary" className="ml-1 text-xs">{longTermOrders.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="temp"
                  className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  临时医嘱
                  <Badge variant="secondary" className="ml-1 text-xs">{tempOrders.length}</Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* 搜索/添加栏 */}
          <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50">
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索药品/检查/检验项目..."
                className="pl-8 text-sm h-9"
                value={searchDrug}
                onChange={(e) => setSearchDrug(e.target.value)}
              />
            </div>
            <Button size="sm" variant="default" className="w-full sm:w-auto" onClick={handleAddOrder}>
              <Plus className="w-4 h-4 mr-1" />
              添加医嘱
            </Button>
            <span className="text-xs text-slate-500 ml-auto sm:ml-0 text-center sm:text-right">
              已选择 {selectedOrders.length} 条
            </span>
          </div>

          <CardContent className="flex-1 overflow-y-auto p-0">
            {activeTab === 'long-term' && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="w-10">
                        <Checkbox
                          checked={selectedOrders.length === longTermOrders.length && longTermOrders.length > 0}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead style={{ width: '40%' }}>医嘱内容</TableHead>
                      <TableHead>开始时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>开具医生</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {longTermOrders.map((order: OrderItem) => (
                      <TableRow key={order.id} className="hover:bg-slate-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onCheckedChange={() => toggleOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell>{getTypeBadge(order.type)}</TableCell>
                        <TableCell className="align-top">
                          <div className="whitespace-pre-wrap text-sm leading-relaxed">{order.content}</div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{order.startTime}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.doctor}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" className="text-xs h-7 px-2" onClick={() => handleModifyOrder(order)}>修改</Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 px-2 text-red-500"
                              onClick={() => handleVoidOrder(order)}
                              disabled={order.status === 'stopped'}
                            >
                              停嘱
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {activeTab === 'temp' && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="w-10">
                        <Checkbox
                          checked={selectedOrders.length === tempOrders.length && tempOrders.length > 0}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead style={{ width: '40%' }}>医嘱内容</TableHead>
                      <TableHead>执行时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>开具医生</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tempOrders.map((order: OrderItem) => (
                      <TableRow key={order.id} className="hover:bg-slate-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onCheckedChange={() => toggleOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell>{getTypeBadge(order.type)}</TableCell>
                        <TableCell className="align-top">
                          <div className="whitespace-pre-wrap text-sm leading-relaxed">{order.content}</div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{order.execTime}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-sm text-slate-600">{order.doctor}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" className="text-xs h-7 px-2">查看</Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 px-2 text-red-500"
                              onClick={() => handleVoidOrder(order)}
                              disabled={order.status === 'cancelled' || order.status === 'stopped'}
                            >
                              作废
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 医嘱说明 / 备注 */}
        <Card className="mt-4 print:hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              医嘱说明 / 备注
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <RichTextEditor
              value={orderNotes}
              onChange={setOrderNotes}
              minHeight="160px"
              showTitleBar={false}
            />
          </CardContent>
        </Card>
      </div>

      {/* OrderDialog 新增/编辑弹窗 */}
      <OrderDialog
        open={orderDialogOpen}
        onOpenChange={(open) => {
          setOrderDialogOpen(open);
          if (!open) setEditingOrder(null);
        }}
        title={editingOrder ? '编辑医嘱' : (orderDialogType === 'long_term' ? '新开长期医嘱' : '新开临时医嘱')}
        orderType={orderDialogType}
        initialData={orderDialogInitialData}
        onConfirm={editingOrder ? handleOrderEditConfirm : handleOrderConfirm}
      />

      {/* 模板引用弹窗 */}
      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              模板引用
            </DialogTitle>
            <DialogDescription>
              选择医嘱模板，快速批量插入到当前医嘱列表
            </DialogDescription>
          </DialogHeader>

          {/* 分类过滤 + 搜索 */}
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <div className="flex gap-1 flex-wrap">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <Button
                  key={cat.key}
                  size="sm"
                  variant={templateCategory === cat.key ? 'default' : 'outline'}
                  className="text-xs h-7"
                  onClick={() => setTemplateCategory(cat.key)}
                >
                  {cat.label}
                </Button>
              ))}
            </div>
            <div className="relative flex-1 ml-auto">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索模板名称或描述..."
                className="pl-8 text-sm h-8"
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
              />
            </div>
          </div>

          {/* 模板列表 */}
          <div className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
            {filteredTemplates.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                没有找到匹配的模板
              </div>
            ) : (
              filteredTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedTemplateId === tpl.id
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-800 flex items-center gap-2">
                        {tpl.name}
                        <Badge variant="secondary" className="text-xs">
                          {tpl.items.length} 条医嘱
                        </Badge>
                        <Badge variant="outline" className="text-xs text-slate-500">
                          {tpl.orderType === 'long-term' ? '长期' : '临时'}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{tpl.description}</div>
                    </div>
                    {selectedTemplateId === tpl.id && (
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setTemplateDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              size="sm"
              variant="default"
              onClick={handleInsertFromDialog}
              disabled={!selectedTemplateId}
            >
              应用
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
