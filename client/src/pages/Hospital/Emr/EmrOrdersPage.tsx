import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatAge } from '@shared/utils/age';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { logger } from '@lark-apaas/client-toolkit/logger';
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
  Monitor,
  Printer,
  Eye,
  Wand2,
  Loader2,
  X,
  ListTodo,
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
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { getAiHealth } from '@client/src/api/ai';
import { listDocRecords, getDocRecord } from '@client/src/api/emr-docs';
import { searchAssessments } from '@client/src/api';
import { generateOrderSuggestionText } from '@client/src/utils/ai-order-writer';
import { parseAiOrderSuggestions, type AiOrderSuggestion } from '@client/src/utils/ai-orders';
import { normalizeAiOrderSuggestions } from '@client/src/utils/ai-order-normalize';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { deriveWardFromDept, resolvePatientDisplayNo, getPatientNoLabel } from '@client/src/utils/patient-info';
import { listOrders, createOrder, stopOrder, deleteOrder, listInpatients } from '@client/src/api/his';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { useEmrPatientSafe } from '@client/src/pages/Hospital/Emr/EmrPatientContext';
import type { HisOrder, CreateHisOrderRequest } from '@shared/api.interface';

interface OrderItem {
  id: string;
  orderType?: 'long_term' | 'temporary' | 'long-term' | 'temp';
  inpatientId?: string;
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
  nurseName?: string;
  nurseSignatureUrl?: string;
  nurseSignedAt?: string;
  executedBy?: string;
  executedAt?: string;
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

const INITIAL_LONG_TERM_ORDERS: OrderItem[] = [];

const INITIAL_TEMP_ORDERS: OrderItem[] = [];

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
  { key: 'all', label: '全部', icon: <ListTodo className="w-4 h-4" /> },
  { key: 'drug', label: '药品', icon: <Pill className="w-4 h-4" /> },
  { key: 'exam', label: '检查', icon: <Microscope className="w-4 h-4" /> },
  { key: 'lab', label: '检验', icon: <Activity className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗', icon: <Syringe className="w-4 h-4" /> },
  { key: 'nursing', label: '护理', icon: <BedDouble className="w-4 h-4" /> },
  { key: 'monitor', label: '监护', icon: <Monitor className="w-4 h-4" /> },
  { key: 'diet', label: '饮食', icon: <Stethoscope className="w-4 h-4" /> },
];

/* 分类 key → 医嘱类型中文名（与 OrderItem.type 对齐） */
const CATEGORY_KEY_TO_LABEL: Record<string, string> = {
  drug: '药品',
  exam: '检查',
  lab: '检验',
  treatment: '治疗',
  nursing: '护理',
  monitor: '监护',
  diet: '饮食',
};

const TEMPLATE_CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'drug', label: '药物组套' },
  { key: 'exam', label: '检查组套' },
  { key: 'lab', label: '检验组套' },
  { key: 'nursing', label: '护理组套' },
] as const;

type TemplateCategoryKey = (typeof TEMPLATE_CATEGORIES)[number]['key'];

const escapeHtml = (s?: string): string =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));

const formatBackendDateTime = (value?: string | Date): string => {
  if (!value) return '';
  const d = new Date(value as string);
  if (isNaN(d.getTime())) return String(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const categoryLabel = (category?: string): string => {
  switch (category) {
    case 'drug': return '药品';
    case 'nursing': return '护理';
    case 'diet': return '饮食';
    case 'monitor': return '监护';
    case 'examination': return '检查';
    case 'treatment': return '治疗';
    default: return '治疗';
  }
};

const categoryToBackend = (label: string): CreateHisOrderRequest['orderCategory'] => {
  switch (label) {
    case '药品': return 'drug';
    case '护理': return 'nursing';
    case '饮食': return 'diet';
    case '监护': return 'monitor';
    case '检查':
    case '检验': return 'examination';
    default: return 'treatment';
  }
};

const normalizeOrderStatus = (status?: string): string => {
  if (!status) return 'pending';
  if (status === 'active' || status === 'verified') return 'ongoing';
  if (status === 'executed') return 'completed';
  return status;
};

const normalizeBackendOrder = (order: HisOrder): OrderItem => ({
  id: order.id,
  orderType: order.orderType,
  inpatientId: order.inpatientId,
  type: categoryLabel(order.orderCategory),
  name: order.content,
  specification: (order as { specification?: string }).specification || '-',
  dosage: order.dosage || '-',
  frequency: order.frequency || '-',
  route: order.route || '-',
  startTime: formatBackendDateTime(order.startTime || order.createdAt),
  execTime: formatBackendDateTime(order.executedAt || order.startTime || order.createdAt),
  status: normalizeOrderStatus(order.status),
  doctor: order.doctorName || '',
  nurseName: order.nurseName || '',
  nurseSignatureUrl: order.nurseSignatureUrl || '',
  nurseSignedAt: formatBackendDateTime(order.nurseSignedAt || order.executedAt),
  executedBy: order.nurseName || '',
  executedAt: formatBackendDateTime(order.executedAt),
  stopTime: formatBackendDateTime(order.stopTime),
});

/* 工作台草稿落盘：只存尚无后端 id 的本地条目（manual-/ai-/tpl- 前缀），
   NIS 医嘱执行页在后端不可用时会读取同一份 localStorage 兜底，执行时自动补推后端 */
const DRAFT_STORAGE_PREFIX = 'emr_workbench_orders_';
const isLocalDraftOrder = (o: OrderItem): boolean => /^(manual-|ai-|tpl-)/.test(String(o.id || ''));

function persistWorkbenchDrafts(inpatientId: string, longTerm: OrderItem[], temp: OrderItem[]): void {
  if (!inpatientId) return;
  try {
    localStorage.setItem(
      `${DRAFT_STORAGE_PREFIX}${inpatientId}`,
      JSON.stringify({ longTerm: longTerm.filter(isLocalDraftOrder), temp: temp.filter(isLocalDraftOrder) }),
    );
  } catch { /* 本地存储不可用时忽略 */ }
}

const nowMinuteText = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function EmrOrdersPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'long-term' | 'temp'>('all');
  const [orderCategory, setOrderCategory] = useState<string>('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  // EMR 当前患者可能是住院记录 id（IN_<患者主档id>_<序号>），医嘱表与草稿都按患者主档 id 存取
  const patientMasterId = selectedPatient?.id?.match(/^IN_(.+)_\d+$/)?.[1] || selectedPatient?.id || '';
  /* 与全局患者上下文同步：选中患者后其它工作台页签保持一致，未手动选择时自动带出当前患者 */
  const [globalPatient] = useEmrPatientSafe();
  const [searchParams] = useSearchParams();
  useEffect(() => {
    if (!selectedPatient && globalPatient) setSelectedPatient(globalPatient);
  }, [globalPatient, selectedPatient]);

  /* 患者主档里不一定带最新住院病区/床号，按住院记录回填，保证医嘱单抬头病区、床号不为空 */
  useEffect(() => {
    if (!selectedPatient?.id) return;
    if (selectedPatient.ward && selectedPatient.bedNo) return;
    let cancelled = false;
    void listInpatients({ page: 1, pageSize: 500 })
      .then((res) => {
        if (cancelled) return;
        const hit = res.items.find((p) =>
          p.id === selectedPatient.id
          || p.patientId === selectedPatient.patientKey
          || p.inpatientNo === selectedPatient.patientNo
          || p.patientName === selectedPatient.name,
        );
        if (!hit) return;
        setSelectedPatient((prev) => (prev ? {
          ...prev,
          ward: prev.ward || hit.ward || '',
          bedNo: prev.bedNo || hit.bedNo || '',
          department: prev.department || hit.currentDeptName || hit.admittingDeptName || '',
          patientNo: prev.patientNo || hit.inpatientNo || '',
        } : prev));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [selectedPatient?.id, selectedPatient?.ward, selectedPatient?.bedNo]);
  /* 从住院工作站带患者跳转过来时，直接按 URL 里的住院记录/患者主档定位，避免还要再选一次患者 */
  useEffect(() => {
    const targetId = searchParams.get('inpatientId') || searchParams.get('patientId');
    if (!targetId || selectedPatient?.id === targetId) return;
    let cancelled = false;
    void listInpatients({ page: 1, pageSize: 500 })
      .then((res) => {
        if (cancelled) return;
        const hit = res.items.find((p) => p.id === targetId || p.patientId === targetId || p.inpatientNo === targetId);
        if (!hit) return;
        setSelectedPatient({
          id: hit.id,
          patientKey: hit.patientId,
          patientNo: hit.inpatientNo,
          inpatientNo: hit.inpatientNo,
          name: hit.patientName,
          gender: hit.gender || '未知',
          age: hit.age || '',
          phone: hit.phone || '',
          idCard: hit.idCard || '',
          address: hit.address || '',
          department: hit.currentDeptName || hit.admittingDeptName || '',
          ward: hit.ward,
          bedNo: hit.bedNo,
          diagnosis: hit.diagnosis || '',
          patientType: 'inpatient',
        } as Patient);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [searchParams, selectedPatient?.id]);
  /* 开嘱人取当前登录医师实名，未登录时退回默认署名，避免医嘱开立人写死 */
  const { currentUser } = useHisAuth();
  const currentDoctorName = String(currentUser?.realName || currentUser?.username || '').trim() || '乐可';
  const [searchDrug, setSearchDrug] = useState<string>('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [aiPromptText, setAiPromptText] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<AiOrderSuggestion[]>([]);
  const [showAiOrderDialog, setShowAiOrderDialog] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [longTermOrders, setLongTermOrders] = useState<OrderItem[]>(INITIAL_LONG_TERM_ORDERS);
  const [tempOrders, setTempOrders] = useState<OrderItem[]>(INITIAL_TEMP_ORDERS);

  // 模板弹窗状态
  const [templateDialogOpen, setTemplateDialogOpen] = useState<boolean>(false);
  const [templateSearch, setTemplateSearch] = useState<string>('');
  const [templateCategory, setTemplateCategory] = useState<TemplateCategoryKey>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  /* 单条医嘱录入弹窗（原「添加医嘱」只是占位提示，改为真落库开具） */
  const [orderFormOpen, setOrderFormOpen] = useState(false);
  const [orderFormBusy, setOrderFormBusy] = useState(false);
  const [orderForm, setOrderForm] = useState({
    type: '药品',
    name: '',
    specification: '',
    dosage: '',
    frequency: '',
    route: '',
  });

  const allOrders = [...longTermOrders, ...tempOrders];
  const currentOrders = activeTab === 'temp' ? tempOrders : longTermOrders;
  const setCurrentOrders = activeTab === 'temp' ? setTempOrders : setLongTermOrders;
  /* 「全部医嘱」页签合并长期 + 临时；分类筛选在页签范围内过滤 */
  const tabOrders = activeTab === 'temp' ? tempOrders : activeTab === 'long-term' ? longTermOrders : allOrders;
  const visibleOrders = orderCategory === 'all'
    ? tabOrders
    : tabOrders.filter((o: OrderItem) => o.type === CATEGORY_KEY_TO_LABEL[orderCategory]);
  /* 「全部医嘱」视图下新增/落库默认归入长期医嘱 */
  const actingIsLongTerm = activeTab !== 'temp';

  useEffect(() => {
    let cancelled = false;
    const rawPatientId = selectedPatient?.id;
    // EMR 当前患者可能是住院记录 id（IN_<患者主档id>_<序号>），医嘱表存的是患者主档 id，这里统一还原
    const patientId = rawPatientId?.match(/^IN_(.+)_\d+$/)?.[1] || rawPatientId;
    if (!patientId) {
      setLongTermOrders([]);
      setTempOrders([]);
      setSelectedOrders([]);
      return;
    }
    const loadOrders = async () => {
      try {
        const [longRows, tempRows] = await Promise.all([
          listOrders({ inpatientId: patientId, orderType: 'long_term' }),
          listOrders({ inpatientId: patientId, orderType: 'temporary' }),
        ]);
        if (cancelled) return;
        // 本地/云端接口可能忽略 inpatientId/orderType 过滤参数而返回全部医嘱，这里按患者主档 id 和 orderType 双重兜底，
        // 避免其他住院患者的医嘱串到当前患者，也避免长期/临时页签重复计数
        const belongsToPatient = (order: OrderItem) =>
          !order.inpatientId || String(order.inpatientId) === String(patientId);
        const normalizedLong = longRows
          .map(normalizeBackendOrder)
          .filter((order) => belongsToPatient(order) && order.orderType !== 'temporary');
        const normalizedTemp = tempRows
          .map(normalizeBackendOrder)
          .filter((order) => belongsToPatient(order) && order.orderType === 'temporary');
        setLongTermOrders(normalizedLong);
        setTempOrders(normalizedTemp);
        setSelectedOrders([]);
      } catch (err) {
        if (!cancelled) toast.error('医嘱加载失败，请稍后重试');
      }
    };
    loadOrders();
    return () => { cancelled = true; };
  }, [selectedPatient?.id]);

  useEffect(() => {
    let cancelled = false;
    getAiHealth()
      .then(({ enabled }) => { if (!cancelled) setAiAvailable(enabled); })
      .catch(() => { if (!cancelled) setAiAvailable(false); });
    return () => { cancelled = true; };
  }, []);

  const handleVoidOrder = async (order: OrderItem) => {
    const isLongTerm = actingIsLongTerm;
    const actionLabel = isLongTerm ? '停嘱' : '作废';
    if (!(await showConfirm(`确定要${actionLabel}「${order.name}」吗？`))) return;

    const newStatus = isLongTerm ? 'stopped' : 'cancelled';
    const backendId = order.id.startsWith('tpl-') ? null : order.id;
    if (backendId) {
      try {
        await stopOrder(backendId);
      } catch (err) {
        toast.error(`${actionLabel}失败，请稍后重试`);
        return;
      }
    }
    setCurrentOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    setSelectedOrders((prev) => prev.filter((id) => id !== order.id));
    toast(`医嘱已${actionLabel}`);
  };

  const handleBatchDelete = async () => {
    if (selectedOrders.length === 0) {
      toast('请先选择要删除的医嘱');
      return;
    }
    if (!(await showConfirm(`确定要删除选中的 ${selectedOrders.length} 条医嘱吗？`))) return;

    const count = selectedOrders.length;
    const backendIds = selectedOrders.filter((id) => !id.startsWith('tpl-'));
    try {
      await Promise.all(backendIds.map((id) => deleteOrder(id)));
    } catch (err) {
      toast.error('部分医嘱删除失败，请稍后重试');
      return;
    }
    setCurrentOrders((prev) => prev.filter((o) => !selectedOrders.includes(o.id)));
    setSelectedOrders([]);
    toast(`已删除 ${count} 条医嘱`);
  };

  const toggleOrder = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedOrders.length === visibleOrders.length && visibleOrders.length > 0) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(visibleOrders.map((o: OrderItem) => o.id));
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

  // 把模板医嘱插入当前激活的 tab（按名称去重，已存在的同名医嘱不再重复添加），并同步到云端 HIS
  const applyOrderTemplate = async (tpl: OrderTemplate) => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    const isLongTerm = actingIsLongTerm;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const currentList = isLongTerm ? longTermOrders : tempOrders;
    const existingNames = new Set(currentList.map((o: OrderItem) => o.name));
    const pendingItems = tpl.items.filter((item: OrderTemplateItem) => !existingNames.has(item.name));
    if (pendingItems.length === 0) {
      toast.info(`模板「${tpl.name}」中的医嘱均已存在，无新增`);
      return;
    }

    const newItems: OrderItem[] = [];
    for (const item of pendingItems) {
      try {
        const created = await createOrder({
          inpatientId: patientMasterId,
          orderType: isLongTerm ? 'long_term' : 'temporary',
          orderCategory: categoryToBackend(item.type),
          content: item.name,
          dosage: item.dosage === '-' ? undefined : item.dosage,
          frequency: item.frequency === '-' ? undefined : item.frequency,
          route: item.route === '-' ? undefined : item.route,
          doctorName: currentDoctorName,
        });
        newItems.push({
          id: created.id,
          orderType: isLongTerm ? 'long_term' : 'temporary',
          type: item.type,
          name: item.name,
          specification: item.specification,
          dosage: item.dosage,
          frequency: item.frequency,
          route: item.route,
          startTime: isLongTerm ? dateStr : undefined,
          execTime: isLongTerm ? undefined : dateStr,
          status: isLongTerm ? 'ongoing' : 'pending',
          doctor: currentDoctorName,
        });
      } catch (err) {
        toast.error(`医嘱「${item.name}」保存失败，请稍后重试`);
        return;
      }
    }

    const setter = isLongTerm ? setLongTermOrders : setTempOrders;
    setter((prev) => [...prev, ...newItems]);
    toast.success(`已引用模板「${tpl.name}」，新增 ${newItems.length} 条医嘱`);
  };

  // 从弹窗插入
  const handleInsertFromDialog = async () => {
    const tpl = ORDER_TEMPLATES.find((t) => t.id === selectedTemplateId);
    if (!tpl) return;
    await applyOrderTemplate(tpl);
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
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    persistWorkbenchDrafts(patientMasterId, longTermOrders, tempOrders);
    const count = [...longTermOrders, ...tempOrders].filter(isLocalDraftOrder).length;
    toast.success(count > 0
      ? `草稿已保存（${count} 条），护士站医嘱执行页可直接读取`
      : '当前医嘱均已落库，无需再存草稿');
  };

  const handleSubmitReview = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (currentOrders.length === 0) {
      toast.error('当前没有可提交的医嘱');
      return;
    }
    toast.success(`已提交 ${currentOrders.length} 条医嘱至护士站待核对`);
  };

  const handleAddOrder = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    setOrderForm({
      type: categoryLabel(orderCategory),
      name: '',
      specification: '',
      dosage: '',
      frequency: '',
      route: '',
    });
    setOrderFormOpen(true);
  };

  const handleModifyOrder = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (selectedOrders.length !== 1) {
      toast.error('请勾选 1 条要修改的医嘱');
      return;
    }
    const target = currentOrders.find((o) => o.id === selectedOrders[0]);
    if (!target) {
      toast.error('未找到选中的医嘱');
      return;
    }
    const clean = (v: string) => (v && v !== '-' ? v : '');
    setOrderForm({
      type: target.type,
      name: target.name,
      specification: clean(target.specification),
      dosage: clean(target.dosage),
      frequency: clean(target.frequency),
      route: clean(target.route),
    });
    setOrderFormOpen(true);
    toast.info('已带入该条医嘱，保存后作为新医嘱开具；原医嘱请用「作废」处理');
  };

  /* 提交录入的医嘱：优先落库（护士站即时可见），后端不可用时存本地草稿并提示 */
  const submitOrderFromForm = async () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    const name = orderForm.name.trim();
    if (!name) {
      toast.error('请填写医嘱内容');
      return;
    }
    const orderType: 'long_term' | 'temporary' = actingIsLongTerm ? 'long_term' : 'temporary';
    const dash = (v: string) => (v.trim() ? v.trim() : '-');
    setOrderFormBusy(true);
    let item: OrderItem | null = null;
    try {
      const created = await createOrder({
        inpatientId: patientMasterId,
        orderType,
        orderCategory: categoryToBackend(orderForm.type),
        content: name,
        dosage: orderForm.dosage.trim() || undefined,
        frequency: orderForm.frequency.trim() || undefined,
        route: orderForm.route.trim() || undefined,
        doctorName: currentDoctorName,
      });
      if (created?.id) {
        item = {
          id: created.id,
          orderType,
          type: orderForm.type,
          name,
          specification: dash(orderForm.specification),
          dosage: dash(orderForm.dosage),
          frequency: dash(orderForm.frequency),
          route: dash(orderForm.route),
          startTime: nowMinuteText(),
          status: 'pending',
          doctor: currentDoctorName,
        };
        toast.success('已开具医嘱，护士站医嘱执行页同步可见');
      }
    } catch (err) {
      logger.error('createOrder failed', err);
      toast.error('后端暂不可用，已存为本地草稿，护士站恢复后可自动补推');
    } finally {
      setOrderFormBusy(false);
    }
    if (!item) {
      item = {
        id: `manual-${Date.now()}`,
        type: orderForm.type,
        name,
        specification: dash(orderForm.specification),
        dosage: dash(orderForm.dosage),
        frequency: dash(orderForm.frequency),
        route: dash(orderForm.route),
        startTime: nowMinuteText(),
        status: 'pending',
        doctor: currentDoctorName,
      };
    }
    if (actingIsLongTerm) {
      const next = [...longTermOrders, item];
      setLongTermOrders(next);
      persistWorkbenchDrafts(patientMasterId, next, tempOrders);
    } else {
      const next = [...tempOrders, item];
      setTempOrders(next);
      persistWorkbenchDrafts(patientMasterId, longTermOrders, next);
    }
    setOrderFormOpen(false);
  };

  /* ---------- AI 开医嘱 ---------- */
  const AI_CATEGORY_TO_TYPE: Record<string, string> = {
    '药物治疗': '药品',
    '检查化验': '检查',
    '护理常规': '护理',
    '饮食': '饮食',
    '手术相关': '手术',
    '其他': '其他',
  };

  const detectTargetCategory = (prompt?: string): string => {
    const t = String(prompt || '');
    if (/检查|化验|检验|影像|心电|超声|B超|CT|核磁|MRI|胸片|X线|内镜|脑电|量表|测评/.test(t)) return '检查化验';
    if (/护理|测血压|测体温|护理常规|护理级别/.test(t)) return '护理常规';
    if (/饮食|膳食|营养|流质|半流质/.test(t)) return '饮食';
    if (/手术|操作|处置/.test(t)) return '手术相关';
    if (/用药|口服|注射|输液|肌注|静滴|静注|药片|胶囊|注射液/.test(t)) return '药物治疗';
    return '';
  };

  const nowDateTime = (): string => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  /** 读取该患者全部门诊/住院病历与量表结果，AI 开医嘱前必须先看这些资料 */
  const loadOrderClinicalContext = async (p: Patient): Promise<string> => {
    const blocks: string[] = [];
    try {
      const res = await listDocRecords({ patientId: p.id });
      const items = [...(res?.items || [])].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      for (const item of items.slice(0, 20)) {
        let rec = item;
        if (!rec.richHtml) {
          try {
            rec = (await getDocRecord(item.id)) || item;
          } catch {
            rec = item;
          }
        }
        const html = rec?.richHtml || '';
        const text = html.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        blocks.push(`【${rec.docName || item.docName || '病历文书'}｜${String(rec.updatedAt || item.updatedAt || '').slice(0, 10)}】${text.slice(0, 1200)}`);
        if (blocks.join('\n').length > 14000) break;
      }
    } catch (error) {
      logger.warn('[AI医嘱] 读取病历失败', error);
    }
    try {
      const res = await searchAssessments({ userName: p.name, pageSize: 20 });
      for (const a of (res?.items || []).slice(0, 12)) {
        blocks.push(`【量表｜${String(a.createdAt || '').slice(0, 10)}】${a.scaleName}：总分 ${a.totalScore ?? '—'}，分级 ${a.resultLevel || '—'}，结论 ${a.resultDiagnosis || '—'}，建议 ${a.resultSuggestion || '—'}`);
      }
    } catch (error) {
      logger.warn('[AI医嘱] 读取量表失败', error);
    }
    return blocks.join('\n').slice(0, 16000);
  };

  const handleAiSuggest = async (doctorPrompt?: string): Promise<void> => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (aiLoading) return;
    setAiLoading(true);
    try {
      const existing = allOrders.map((o) => o.name).filter(Boolean).join('；');
      const targetCategory = detectTargetCategory(doctorPrompt);
      const categoryConstraint = targetCategory
        ? `【类别硬性约束】本次医生明确要求只开具「${targetCategory}」类医嘱；严禁开具其他类别。每条医嘱类别必须标注为「${targetCategory}」。`
        : '依据患者病情综合开具各类医嘱。';
      const text = await generateOrderSuggestionText({
        patient: selectedPatient,
        existingOrders: existing,
        clinicalHistory: await loadOrderClinicalContext(selectedPatient),
        instruction: [
          categoryConstraint,
          doctorPrompt?.trim() ? `医生补充要求：${doctorPrompt.trim()}` : '',
        ].filter(Boolean).join('\n'),
      });
      let suggestions = parseAiOrderSuggestions(text);
      if (targetCategory) {
        suggestions = suggestions.filter((s) => s.category === targetCategory);
      }
      // 药品剂量/频次按本地药品规格库校准，校准项在弹窗内逐条标注
      suggestions = normalizeAiOrderSuggestions(suggestions);
      if (suggestions.length === 0) {
        toast.warning(targetCategory ? `AI 未生成符合「${targetCategory}」类别的医嘱，请补充具体项目后重试` : 'AI 未解析出可开具的医嘱，请补充病情后重试');
        return;
      }
      setAiSuggestions(suggestions);
      setShowAiOrderDialog(true);
    } catch (e) {
      logger.error('AI 开医嘱失败', e);
      const err = e as { message?: string; response?: { status?: number; data?: { message?: string } } };
      const reason = err?.response?.status === 503
        ? '大模型服务未配置或不可用（需配置 LLM_API_URL）'
        : String(err?.response?.data?.message || err?.message || '未知错误').slice(0, 120);
      toast.error(`AI 生成医嘱建议失败：${reason}`);
    } finally {
      setAiLoading(false);
    }
  };

  const openAiPrompt = (): void => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!aiAvailable) {
      toast.error('AI 服务未配置或不可用（线上需配置 LLM_API_URL / LLM_MODEL），请联系管理员');
      return;
    }
    setAiPromptText('');
    setAiPromptOpen(true);
  };

  const confirmAiPrompt = (): void => {
    const prompt = aiPromptText;
    setAiPromptOpen(false);
    void handleAiSuggest(prompt);
  };

  const toggleAiSuggestion = (idx: number): void => {
    setAiSuggestions((prev) => prev.map((s, i) => (i === idx ? { ...s, selected: !s.selected } : s)));
  };

  const confirmAiOrders = async (): Promise<void> => {
    const picked = aiSuggestions.filter((s) => s.selected);
    if (picked.length === 0) {
      toast.error('请至少勾选一条医嘱');
      return;
    }
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }

    const dateStr = nowDateTime();
    const newItems: OrderItem[] = [];
    for (const s of picked) {
      const type = AI_CATEGORY_TO_TYPE[s.category] || '其他';
      const orderType: 'long_term' | 'temporary' = ['检查化验', '手术相关', '其他'].includes(s.category)
        ? 'temporary'
        : 'long_term';
      try {
        const created = await createOrder({
          inpatientId: patientMasterId,
          orderType,
          orderCategory: categoryToBackend(type),
          content: s.content,
          dosage: s.dosage && s.dosage !== '-' ? s.dosage : undefined,
          frequency: s.frequency && s.frequency !== '-' ? s.frequency : undefined,
          route: s.route && s.route !== '-' ? s.route : undefined,
          doctorName: currentDoctorName,
          // 规格/厂家随医嘱带出，落库到备注（his_orders 无独立列）
          remark:
            [s.specification && `规格：${s.specification}`, s.manufacturer && `厂家：${s.manufacturer}`]
              .filter(Boolean)
              .join('；') || undefined,
        });
        newItems.push({
          id: created.id,
          orderType,
          type,
          name: s.content,
          specification: s.specification || '-',
          dosage: s.dosage || '-',
          frequency: s.frequency || '-',
          route: s.route || '-',
          startTime: orderType === 'long_term' ? dateStr : undefined,
          execTime: orderType === 'temporary' ? dateStr : undefined,
          status: orderType === 'long_term' ? 'ongoing' : 'pending',
          doctor: currentDoctorName,
        });
      } catch (err) {
        logger.error(`AI 医嘱「${s.content}」保存失败`, err);
        toast.error(`医嘱「${s.content}」保存失败，请稍后重试`);
        return;
      }
    }

    const addedLong = newItems.filter((o) => o.orderType === 'long_term');
    const addedTemp = newItems.filter((o) => o.orderType === 'temporary');
    if (addedLong.length) setLongTermOrders((prev) => [...prev, ...addedLong]);
    if (addedTemp.length) setTempOrders((prev) => [...prev, ...addedTemp]);
    toast.success(`已开具 ${newItems.length} 条医嘱，请核对`);
    setShowAiOrderDialog(false);
    setAiSuggestions([]);
  };

  /* ---------- 查看 / 打印 ---------- */
  const HOSPITAL_NAME = '奶龙国第一人民医院';
  const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

  const buildPrintHtml = (): string => {
    const emblemUrl = typeof window !== 'undefined' ? new URL(nailongEmblem, window.location.href).href : nailongEmblem;
    const ward = selectedPatient?.ward || deriveWardFromDept(selectedPatient?.department || '') || '';
    const patientNo = resolvePatientDisplayNo(selectedPatient);
    const noLabel = getPatientNoLabel(patientNo);
    const printOrders = visibleOrders;

    const splitDateTime = (iso?: string): [string, string] => {
      if (!iso) return ['', ''];
      const raw = String(iso).trim();
      if (raw.includes(' ')) {
        const [d, t] = raw.split(/\s+/, 2);
        return [d || '', t || ''];
      }
      const d = new Date(raw);
      if (isNaN(d.getTime())) return [raw, ''];
      const pad = (n: number) => String(n).padStart(2, '0');
      return [
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      ];
    };

    const sigCell = (name?: string, signatureUrl?: string, role: 'doctor' | 'nurse' = 'doctor'): string => {
      const sigUrl = signatureUrl
        || (name ? getSignatureByName(name, role) : '')
        || (role === 'nurse' && name ? getDoctorSignature(name) : '');
      return `
        <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
          ${sigUrl ? `<img src="${sigUrl}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
        </div>
        <div style="font-size:11px;color:#000;text-align:center;margin-top:2px;">${name ? escapeHtml(name) : ''}</div>`;
    };

    const contentHtml = (order: OrderItem): string => {
      const detailParts: string[] = [];
      const spec = order.specification && order.specification !== '-' ? order.specification : '';
      const dose = order.dosage && order.dosage !== '-' ? order.dosage : '';
      // 规格与剂量一致时只保留一次，避免「5mg qn 5mg qn」重复
      if (spec && spec !== dose) detailParts.push(escapeHtml(spec));
      if (dose) detailParts.push(escapeHtml(dose));
      if (order.route && order.route !== '-') detailParts.push(escapeHtml(order.route));
      if (order.frequency && order.frequency !== '-') detailParts.push(escapeHtml(order.frequency));
      const lines: string[] = [`<div style="font-weight:bold;">${escapeHtml(order.name)}</div>`];
      if (detailParts.length > 0) lines.push(`<div style="font-size:12px;color:#000;">${detailParts.join('　')}</div>`);
      if (order.type) lines.push(`<div style="font-size:11px;color:#000;">${escapeHtml(order.type)}</div>`);
      return lines.join('');
    };

    const longTable = (rows: OrderItem[]): string => {
      const body = rows.length === 0
        ? '<tr><td colspan="9" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
        : rows.map((order) => {
            const [startDate, startTime] = splitDateTime(order.startTime);
            const [stopDate, stopTime] = splitDateTime(order.stopTime);
            const stopped = order.status === 'stopped' || order.status === 'cancelled';
            const rowStyle = stopped ? 'color:#94a3b8;' : '';
            return `
              <tr style="${rowStyle}">
                <td style="text-align:center;white-space:nowrap;">${startDate || '-'}</td>
                <td style="text-align:center;white-space:nowrap;">${startTime || '-'}</td>
                <td>${contentHtml(order)}</td>
                <td>${sigCell(order.doctor)}</td>
                <td>${sigCell(order.nurseName || order.executedBy || '', order.nurseSignatureUrl, 'nurse')}</td>
                <td style="text-align:center;white-space:nowrap;padding-left:2px;padding-right:2px;">${stopDate || ''}</td>
                <td style="text-align:center;white-space:nowrap;padding-left:2px;padding-right:2px;">${stopTime || ''}</td>
                <td></td>
                <td></td>
              </tr>`;
          }).join('');
      return `
      <table class="print-table">
        <thead>
          <tr>
            <th rowspan="2" style="width:14%;">日期</th>
            <th rowspan="2" style="width:7%;">时间</th>
            <th rowspan="2" style="width:19%;">医嘱</th>
            <th rowspan="2" style="width:10%;">医生签名</th>
            <th rowspan="2" style="width:9%;">护士签名</th>
            <th colspan="2" style="width:22%;">停止</th>
            <th rowspan="2" style="width:10%;">医生签名</th>
            <th rowspan="2" style="width:9%;">护士签名</th>
          </tr>
          <tr>
            <th style="width:11%;">日期</th>
            <th style="width:11%;">时间</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>`;
    };

    const tempTable = (rows: OrderItem[]): string => {
      const body = rows.length === 0
        ? '<tr><td colspan="8" style="text-align:center;padding:40px;color:#94a3b8;">暂无医嘱记录</td></tr>'
        : rows.map((order) => {
            const [orderDate, orderTime] = splitDateTime(order.execTime || order.startTime);
            const [execDate, execTime] = splitDateTime(order.execTime);
            const cancelled = order.status === 'cancelled';
            const rowStyle = cancelled ? 'color:#94a3b8;' : '';
            return `
              <tr style="${rowStyle}">
                <td style="text-align:center;white-space:nowrap;">${orderDate || '-'}</td>
                <td style="text-align:center;white-space:nowrap;">${orderTime || '-'}</td>
                <td>${contentHtml(order)}</td>
                <td>${sigCell(order.doctor)}</td>
                <td>${sigCell(order.nurseName || order.executedBy || '', order.nurseSignatureUrl, 'nurse')}</td>
                <td style="text-align:center;white-space:nowrap;">${execDate || ''}</td>
                <td style="text-align:center;white-space:nowrap;">${execTime || ''}</td>
                <td style="text-align:center;"></td>
              </tr>`;
          }).join('');
      return `
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:14%;">日期</th>
            <th style="width:8%;">时间</th>
            <th style="width:26%;">医嘱</th>
            <th style="width:11%;">医生签名</th>
            <th style="width:10%;">护士签名</th>
            <th style="width:13%;">执行日期</th>
            <th style="width:9%;">执行时间</th>
            <th style="width:9%;">护士签名</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>`;
    };

    const tableHtml = activeTab === 'temp'
      ? tempTable(printOrders)
      : activeTab === 'long-term'
        ? longTable(printOrders)
        : `
          <div style="font-size:15px;font-weight:bold;text-align:center;margin:14px 0 6px;">长期医嘱</div>
          ${longTable(printOrders.filter((o) => o.orderType !== 'temporary'))}
          <div style="font-size:15px;font-weight:bold;text-align:center;margin:22px 0 6px;">临时医嘱</div>
          ${tempTable(printOrders.filter((o) => o.orderType === 'temporary'))}
        `;

    return `
<!DOCTYPE html><html><head><meta charset="utf-8"><title>医嘱单</title><style>
  @page { size: A4 portrait; margin: 12mm 12mm; }
  @page { @bottom-center { content: "第 " counter(page) " 页"; font-size: 9pt; color: #666; } }
  body { font-family: "SimSun","宋体","SimHei",Georgia,serif; font-size:13px; line-height:1.6; color:#000; margin:0; padding:0; }
  /* 屏幕预览按 A4 页边距留白；打印时由 @page 承担 */
  @media screen { body { padding: 12mm; box-sizing: border-box; } }
  @media print { body { padding: 0; } }
  .hospital-head { display:flex; flex-direction:column; align-items:center; margin-bottom:6px; }
  .logo-row { display:flex; align-items:center; gap:12px; }
  .print-logo { width:60px; height:60px; border-radius:50%; object-fit:cover; }
  .hospital-text { text-align:center; }
  .print-hospital-name { display:block; margin:0 auto; font-size:23px; font-weight:bold; color:#000; line-height:1.2; letter-spacing:2px; white-space:nowrap; }
  .print-hospital-en { display:block; margin:2px auto 0; font-size:11px; color:#000; letter-spacing:0.5px; white-space:nowrap; }
  .print-title { text-align:center; font-size:20px; font-weight:bold; color:#000; margin:6px 0 10px 0; letter-spacing:0.2em; }
  .info-row { display:flex; align-items:center; font-size:12.5px; color:#000; line-height:1.9; margin:2px 0 10px 0; }
  .info-row .cell { display:flex; align-items:center; white-space:nowrap; flex:1; }
  .info-row .cell.wide { flex:1.4; }
  .info-row .val { display:inline-block; flex:1; min-width:3em; padding:0 2px; text-align:center; overflow:hidden; text-overflow:ellipsis; }
  .print-table { width:100%; border-collapse:collapse; font-size:12px; table-layout:fixed; border:1px solid #000; border-bottom:1px solid #000; }
  .print-table th,.print-table td { border:1px solid #000; border-width:1px; border-style:solid; padding:5px 4px; vertical-align:middle; }
  .print-table th { font-weight:bold; text-align:center; color:#000; background:transparent; white-space:nowrap; font-size:11.5px; }
  .print-table tbody tr { break-inside:avoid; page-break-inside:avoid; }
  .print-table tbody tr:last-child td { border-bottom:1px solid #000 !important; }
  body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  * { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  img { max-width:100%; }
</style></head><body>
  <div class="hospital-head">
    <div class="logo-row">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div class="hospital-text">
        <div class="print-hospital-name">${escapeHtml(HOSPITAL_NAME)}</div>
        <div class="print-hospital-en">${escapeHtml(HOSPITAL_EN)}</div>
      </div>
    </div>
  </div>
  <h1 class="print-title">${activeTab === 'temp' ? '临时医嘱单' : activeTab === 'long-term' ? '长期医嘱单' : '医嘱单'}</h1>
  <div class="info-row">
    <div class="cell">姓名：<span class="val">${escapeHtml(selectedPatient?.name || '')}</span></div>
    <div class="cell">性别：<span class="val">${escapeHtml(selectedPatient?.gender || '')}</span></div>
    <div class="cell">年龄：<span class="val">${selectedPatient?.age ? escapeHtml(formatAge(selectedPatient.age)) : ''}</span></div>
    <div class="cell wide">病区：<span class="val">${escapeHtml(ward)}</span></div>
    <div class="cell">床号：<span class="val">${escapeHtml(selectedPatient?.bedNo || '')}</span></div>
    <div class="cell wide">${escapeHtml(noLabel)}：<span class="val">${escapeHtml(patientNo)}</span></div>
  </div>
  ${tableHtml}
</body></html>`;
  };

  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '医嘱单');
  };

  const handlePreview = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    setViewMode(true);
  };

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
              <div className="text-xs text-slate-500">
                {[selectedPatient?.gender, formatAge(selectedPatient?.age), selectedPatient?.department]
                  .filter((v) => v && v !== '-')
                  .join(' · ') || '-'}
              </div>
              <div className="text-xs text-slate-400">
                {selectedPatient?.bedNo ? `${selectedPatient.bedNo} 床` : '床位未分配'}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-400">住院号</div>
              <div className="text-slate-700 font-medium">{selectedPatient?.inpatientNo || selectedPatient?.patientNo || '-'}</div>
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
            {ORDER_CATEGORIES.map((cat) => {
              const catCount = cat.key === 'all'
                ? tabOrders.length
                : tabOrders.filter((o: OrderItem) => o.type === CATEGORY_KEY_TO_LABEL[cat.key]).length;
              const active = orderCategory === cat.key;
              return (
              <button
                key={cat.key}
                onClick={() => setOrderCategory(cat.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors outline-none focus-visible:ring-0 ${
                  active
                    ? 'bg-blue-50 text-blue-600 font-medium shadow-none'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat.icon}
                {cat.label}
                <Badge variant="secondary" className="ml-auto text-xs">
                  {catCount}
                </Badge>
              </button>
              );
            })}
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
            <CardTitle className="text-base font-medium flex items-center gap-2 shrink-0 whitespace-nowrap">
              <Pill className="w-4 h-4 text-blue-600" />
              医嘱录入
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
              <Button size="sm" variant="default" onClick={openAiPrompt} disabled={aiLoading}>
                {aiLoading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1" />}
                AI 开医嘱
              </Button>
              <Button size="sm" variant="outline" onClick={openTemplateDialog}>
                <FileText className="w-4 h-4 mr-1" />
                模板引用
              </Button>
              <Button size="sm" variant="outline" onClick={handleBatchDelete}>
                <Trash2 className="w-4 h-4 mr-1" />
                批量删除
              </Button>
              <Button size="sm" variant="outline" onClick={handlePreview}>
                <Eye className="w-4 h-4 mr-1" />
                查看
              </Button>
              <Button size="sm" variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印医嘱单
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
            <Tabs value={activeTab} onValueChange={(val: string) => setActiveTab(val as 'all' | 'long-term' | 'temp')}>
              <TabsList className="gap-1 bg-transparent h-auto py-0">
                <TabsTrigger
                  value="all"
                  className="outline-none focus-visible:ring-0 rounded-md h-9 px-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 data-[state=active]:shadow-none data-[state=active]:border-transparent"
                >
                  <ListTodo className="w-4 h-4 mr-1" />
                  全部医嘱
                  <Badge variant="secondary" className="ml-1 text-xs">{allOrders.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="long-term"
                  className="outline-none focus-visible:ring-0 rounded-md h-9 px-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 data-[state=active]:shadow-none data-[state=active]:border-transparent"
                >
                  <Clock className="w-4 h-4 mr-1" />
                  长期医嘱
                  <Badge variant="secondary" className="ml-1 text-xs">{longTermOrders.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="temp"
                  className="outline-none focus-visible:ring-0 rounded-md h-9 px-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 data-[state=active]:shadow-none data-[state=active]:border-transparent"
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
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-10">
                      <Checkbox
                        checked={selectedOrders.length === visibleOrders.length && visibleOrders.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="whitespace-nowrap text-left">医嘱名称</TableHead>
                    <TableHead className="whitespace-nowrap text-left">用法</TableHead>
                    <TableHead className="whitespace-nowrap text-left">{activeTab === 'temp' ? '执行时间' : '开始时间'}</TableHead>
                    <TableHead className="whitespace-nowrap">状态</TableHead>
                    <TableHead className="text-right whitespace-nowrap">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-48 text-center text-sm text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                          <ListTodo className="w-8 h-8 text-slate-300" />
                          <span>当前患者暂无{activeTab === 'long-term' ? '长期' : activeTab === 'temp' ? '临时' : ''}医嘱</span>
                          <span className="text-xs text-slate-400">可在上方搜索添加，或切换左侧患者</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : visibleOrders.map((order: OrderItem) => {
                    const isTemp = order.orderType === 'temp' || order.orderType === 'temporary';
                    return (
                      <TableRow key={order.id} className="hover:bg-slate-50">
                        <TableCell>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onCheckedChange={() => toggleOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell className="font-medium text-slate-800 max-w-[210px] text-left">
                          <div className="flex items-center gap-1 min-w-0">
                            {activeTab === 'all' && (
                              <Badge variant="outline" className="text-[10px] border-0 bg-slate-100 text-slate-700 px-1.5 py-0 shrink-0">
                                {isTemp ? '临时' : '长期'}
                              </Badge>
                            )}
                            <span className="truncate" title={order.name}>{order.name}</span>
                            {!(order.name && order.type && order.name.includes(order.type)) && (
                              <span className="shrink-0">{getTypeBadge(order.type)}</span>
                            )}
                          </div>
                          {order.specification && order.specification !== '-' && (
                            <div className="text-[11px] text-slate-400 truncate" title={order.specification}>{order.specification}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 whitespace-nowrap">
                          {[order.dosage, order.frequency, order.route]
                            .map((value) => String(value ?? '').trim())
                            .filter((value) => value && value !== '-' && value !== '—')
                            .filter((value, index, values) => {
                              // 剂量里已带 qd/bid/tid/qn 等频次缩写时，不再重复显示中文频次
                              if (index === 1 && /\b(qd|bid|tid|qid|qn|hs|qw|qod|prn|st)\b/i.test(values[0])) {
                                return false;
                              }
                              return true;
                            })
                            .join(' · ') || '-'}
                        </TableCell>
                        <TableCell className="text-[12px] text-slate-600 whitespace-nowrap">{order.startTime || order.execTime || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="flex justify-end gap-0.5">
                            {isTemp ? (
                              <>
                                <Button size="sm" variant="ghost" className="text-[11px] h-6 px-1.5">查看</Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-[11px] h-6 px-1.5 text-red-500"
                                  onClick={() => handleVoidOrder(order)}
                                  disabled={order.status === 'cancelled' || order.status === 'stopped'}
                                >
                                  作废
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button size="sm" variant="ghost" className="text-[11px] h-6 px-1.5" onClick={handleModifyOrder}>修改</Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-[11px] h-6 px-1.5 text-red-500"
                                  onClick={() => handleVoidOrder(order)}
                                  disabled={order.status === 'stopped'}
                                >
                                  停嘱
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI 提要求弹窗 */}
      <Dialog open={aiPromptOpen} onOpenChange={setAiPromptOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>AI 开医嘱 — 请补充病情或用药要求</DialogTitle>
          </DialogHeader>
          <Textarea
            value={aiPromptText}
            onChange={(e) => setAiPromptText(e.target.value)}
            rows={5}
            placeholder="如：双相情感障碍躁狂发作，予心境稳定剂联合抗精神病药，辅助改善睡眠，避免重复已开药物……"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAiPromptOpen(false)}>取消</Button>
            <Button onClick={confirmAiPrompt} disabled={aiLoading}>
              {aiLoading ? '生成中...' : '确认生成'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI 医嘱建议勾选弹窗 */}
      <Dialog open={showAiOrderDialog} onOpenChange={setShowAiOrderDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI 医嘱建议（请核对勾选）</DialogTitle>
          </DialogHeader>
          <div className="text-xs text-amber-600 mb-3">
            AI 建议仅供参考，药品用法用量与检查项目需由医生核对后开具。
          </div>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {aiSuggestions.map((s, idx) => (
              <div key={idx} className="flex items-start gap-2 border border-slate-200 rounded-md p-2.5">
                <Checkbox
                  checked={s.selected}
                  onCheckedChange={() => toggleAiSuggestion(idx)}
                  className="mt-1"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">{s.category}</Badge>
                    <span className="text-sm text-slate-800 break-all">{s.content}</span>
                  </div>
                  {(s.specification || s.manufacturer || s.dosage || s.frequency || s.route) && (
                    <div className="text-xs text-slate-500 mt-1">
                      {[
                        s.specification && `规格：${s.specification}`,
                        s.manufacturer && `厂家：${s.manufacturer}`,
                        s.dosage && `剂量：${s.dosage}`,
                        s.frequency && `频次：${s.frequency}`,
                        s.route && `用法：${s.route}`,
                      ]
                        .filter(Boolean).join('　')}
                    </div>
                  )}
                  {s.normalized && s.normalized.length > 0 && (
                    <div className="text-xs text-amber-600 mt-1 leading-5">
                      {s.normalized.map((n, i) => (
                        <div key={i}>{n}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAiOrderDialog(false)}>取消</Button>
            <Button onClick={confirmAiOrders} disabled={aiSuggestions.filter((s) => s.selected).length === 0}>
              确认开具（{aiSuggestions.filter((s) => s.selected).length}）
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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

      {/* 单条医嘱录入弹窗 */}
      <Dialog open={orderFormOpen} onOpenChange={setOrderFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              开具医嘱
            </DialogTitle>
            <DialogDescription>
              {activeTab === 'long-term' ? '长期医嘱' : activeTab === 'temp' ? '临时医嘱' : '全部医嘱'} · {selectedPatient?.name || '未选择患者'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500">医嘱类型</label>
                <select
                  className="mt-1 w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                  value={orderForm.type}
                  onChange={(e) => setOrderForm((prev) => ({ ...prev, type: e.target.value }))}
                >
                  {['药品', '护理', '饮食', '监护', '检查', '检验', '治疗'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500">规格</label>
                <Input
                  className="mt-1 h-9"
                  placeholder="如 0.5g/片（可空）"
                  value={orderForm.specification}
                  onChange={(e) => setOrderForm((prev) => ({ ...prev, specification: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-500">医嘱内容 <span className="text-red-500">*</span></label>
              <Input
                className="mt-1 h-9"
                placeholder="如 注射用头孢曲松钠 2g 静滴 qd"
                value={orderForm.name}
                onChange={(e) => setOrderForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-slate-500">剂量</label>
                <Input
                  className="mt-1 h-9"
                  placeholder="如 2g"
                  value={orderForm.dosage}
                  onChange={(e) => setOrderForm((prev) => ({ ...prev, dosage: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">频次</label>
                <Input
                  className="mt-1 h-9"
                  placeholder="如 每日一次"
                  value={orderForm.frequency}
                  onChange={(e) => setOrderForm((prev) => ({ ...prev, frequency: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">途径</label>
                <Input
                  className="mt-1 h-9"
                  placeholder="如 静脉滴注"
                  value={orderForm.route}
                  onChange={(e) => setOrderForm((prev) => ({ ...prev, route: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOrderFormOpen(false)} disabled={orderFormBusy}>取消</Button>
            <Button onClick={() => void submitOrderFromForm()} disabled={orderFormBusy}>
              {orderFormBusy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              开具并落库
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* A4 查看预览 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50 rounded-t-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">医嘱单 - A4 预览</span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-3.5 h-3.5 mr-1" />打印
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setViewMode(false)} aria-label="关闭">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-slate-100 flex justify-center">
              <iframe
                title="医嘱单预览"
                srcDoc={buildPrintHtml()}
                style={{ width: '794px', minHeight: '1123px', height: '1123px', border: '1px solid #cbd5e1', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', background: '#fff' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
