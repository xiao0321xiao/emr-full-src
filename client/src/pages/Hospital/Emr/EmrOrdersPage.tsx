import { useEffect, useState } from 'react';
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
  ClipboardCheck,
  Scissors,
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
import SearchSelect, { type SelectOption } from '@client/src/components/ui/search-select';
import DiagnosisPicker from '@client/src/components/ui/diagnosis-picker';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  BODY_SITES, SURGERY_SITES, SPECIMEN_TYPES, COMMON_DIAGNOSES, ANESTHESIA_TYPES,
  PREP_NOTES, NURSING_LEVELS, DIET_TYPES, MEAL_TIMES, ASSESS_ROLES, ASSESS_FREQS,
  MONITOR_DURATIONS, URGENCY_LEVELS, SURGERY_URGENCY, INSURANCE_TYPES, SKIN_TESTS,
} from '@client/src/data/order-field-options';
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
import { normalizeAiOrderSuggestions, classifyAiOrderType } from '@client/src/utils/ai-order-normalize';
import {
  listPresetOrderItems,
  findPresetOrderItem,
  searchPresetOrderItems,
  presetItemLabel,
  resolveOrderPrice,
  orderAccruedAmount,
  orderAmountDetail,
  formatMoney,
} from '@client/src/utils/order-pricing';
import { drugPieceInfo } from '@client/src/utils/drug-dosage';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { deriveWardFromDept, resolvePatientDisplayNo, getPatientNoLabel } from '@client/src/utils/patient-info';
import { listOrders, createOrder, stopOrder, deleteOrder } from '@client/src/api/his';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { useEmrPatientSafe } from '@client/src/pages/Hospital/Emr/EmrPatientContext';
import type { HisOrder, CreateHisOrderRequest } from '@shared/api.interface';

/** 给药途径集合：护理、治疗类医嘱没有给药途径，历史数据被兜底存成「口服」，展示时要剔除 */
const DRUG_ROUTE_SET = new Set([
  '口服', '静脉滴注', '静脉注射', '肌内注射', '皮下注射', '舌下含服', '外用',
  '雾化吸入', '直肠给药', '鼻饲', '静脉泵入', '微量泵入', '含服', '滴眼', '滴鼻',
]);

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
  price?: number;
  startTime?: string;
  execTime?: string;
  status: string;
  doctor: string;
  stopTime?: string;
  nurseName?: string;
  nurseSignedAt?: string;
  executedBy?: string;
  executedAt?: string;
  /** 原始备注（已去掉 [类型:x] 标记） */
  remark?: string;
  /** 备注里的类型专属信息（部位、标本、评定方式、术者…），列表里以浅色小字展示 */
  detail?: string;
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
  { key: 'scale', label: '量表', icon: <ClipboardCheck className="w-4 h-4" /> },
  { key: 'treatment', label: '治疗', icon: <Syringe className="w-4 h-4" /> },
  { key: 'nursing', label: '护理', icon: <BedDouble className="w-4 h-4" /> },
  { key: 'monitor', label: '监护', icon: <Monitor className="w-4 h-4" /> },
  { key: 'diet', label: '饮食', icon: <Stethoscope className="w-4 h-4" /> },
  { key: 'surgery', label: '手术', icon: <Scissors className="w-4 h-4" /> },
  { key: 'other', label: '其他', icon: <FileText className="w-4 h-4" /> },
];

/* 分类 key → 医嘱类型中文名（与 OrderItem.type 对齐）
   后端 orderCategory 只有 drug / nursing / diet / monitor / examination / treatment 六种：
   检查、检验、量表都落在 examination 里，手术落在 treatment 里。读回时先看备注里的
   「[类型:xx]」标记，再按医嘱内容细分，否则量表、检验会被一律显示成「药品」。 */
const CATEGORY_KEY_TO_LABEL: Record<string, string> = {
  drug: '药品',
  exam: '检查',
  examination: '检查',
  lab: '检验',
  laboratory: '检验',
  scale: '量表',
  assessment: '量表',
  surgery: '手术',
  operation: '手术',
  treatment: '治疗',
  nursing: '护理',
  monitor: '监护',
  diet: '饮食',
  other: '其他',
};

/* 医嘱类型全集：项目库筛选、类型下拉、开单专属字段都按这套走 */
const ORDER_TYPE_OPTIONS = ['药品', '检查', '检验', '量表', '治疗', '护理', '监护', '饮食', '手术', '其他'];

/* 备注里的类型标记，用来还原后端存不下的大类细分（[类型:量表]） */
const ORDER_TYPE_TAG_RE = /\[类型[:：]\s*([^\]]+)\]/;
const orderTypeTagOf = (text?: string): string => {
  const m = String(text || '').match(ORDER_TYPE_TAG_RE);
  return m ? m[1].trim() : '';
};
const stripOrderTypeTag = (text?: string): string => String(text || '').replace(ORDER_TYPE_TAG_RE, '').trim();

/** 没有类型标记的历史医嘱：按内容判断细分类型，避免检查/检验/量表一律显示成药品 */
const classifyOrderText = (text: string, fallback?: string): string => {
  const t = String(text || '');
  if (/量表|问卷|自评|他评|测评|心理测查|评定表|筛查表/.test(t)) return '量表';
  if (/CT|核磁|MRI|B超|彩超|超声|X线|胸片|DR|心电|脑电|肌电|内镜|胃镜|肠镜|造影|影像|放射|X光/.test(t)) return '检查';
  if (/血|尿|便|粪|痰|生化|常规|培养|涂片|抗体|抗原|免疫|凝血|肝肾功|电解质|血糖|血脂|甲功|激素|微生物|PCR/.test(t)) return '检验';
  if (/手术|切除术|缝合|清创|切开|复位|内固定|置管|穿刺|拔除/.test(t)) return '手术';
  if (/护理|测血压|测体温|翻身|叩背|口腔护理|会阴护理|巡视|更换床/.test(t)) return '护理';
  if (/监护|心电监护|血氧|生命体征监测/.test(t)) return '监护';
  if (/饮食|膳食|普食|流食|半流食|糖尿病饮食|低盐|低脂|鼻饲/.test(t)) return '饮食';
  return fallback || '其他';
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

const categoryLabel = (category?: string, content?: string, remark?: string): string => {
  const tag = orderTypeTagOf(remark);
  if (tag && ORDER_TYPE_OPTIONS.includes(tag)) return tag;
  const mapped = CATEGORY_KEY_TO_LABEL[String(category || '').trim()];
  /* 检查/治疗两个大桶里混着检查、检验、量表、手术，按内容细分 */
  if (!mapped || mapped === '检查' || mapped === '治疗') {
    return classifyOrderText(String(content || ''), mapped || '其他');
  }
  return mapped;
};

const categoryToBackend = (label: string): CreateHisOrderRequest['orderCategory'] => {
  switch (label) {
    case '药品': return 'drug';
    case '护理': return 'nursing';
    case '饮食': return 'diet';
    case '监护': return 'monitor';
    case '检查':
    case '检验':
    case '量表': return 'examination';
    default: return 'treatment';
  }
};

/* 开单表单：通用字段 + 按医嘱类型的专属字段（检查部位、检验标本、量表评定方式、
   护理级别、饮食类型、手术术者麻醉等），每种处方要填什么一目了然 */
export type OrderFormState = {
  type: string;
  name: string;
  specification: string;
  dosage: string;
  frequency: string;
  route: string;
  price: string;
  /* 用法模式：简易模式（单一剂量）/ 分时段模式（早中晚睡前分别给药） */
  usageMode: 'simple' | 'interval';
  timePoint: string;
  usage: string;
  courseDays: string;
  quantity: string;
  quantityUnit: string;
  doseUnit: string;
  morningDose: string;
  noonDose: string;
  eveningDose: string;
  bedtimeDose: string;
  frequencyTemplate: string;
  /* 类型专属字段 */
  bodyPart: string;      // 检查部位 / 治疗部位 / 手术部位
  specimen: string;      // 检验标本
  assessRole: string;    // 量表评定方式（自评/他评/医师评/护士评/家属评）
  assessFreq: string;    // 量表评定频次
  nursingLevel: string;  // 护理级别
  dietType: string;      // 饮食类型
  mealTimes: string;     // 餐次
  surgeon: string;       // 术者
  assistant: string;     // 助手
  anesthesia: string;    // 麻醉方式
  surgeryDate: string;   // 拟手术日期
  monitorDuration: string; // 监护时长
  urgency: string;       // 加急程度
  clinicalDiag: string;  // 临床诊断 / 申请理由
  skinTest: string;      // 皮试
  insurance: string;     // 医保类别
  note: string;          // 备注
};

const emptyOrderForm = (type = '药品'): OrderFormState => ({
  type,
  name: '',
  specification: '',
  dosage: '',
  frequency: '',
  route: '',
  price: '',
  usageMode: 'simple',
  timePoint: '',
  usage: type === '药品' ? '口服' : '',
  courseDays: '',
  quantity: '1',
  quantityUnit: type === '饮食' || type === '护理' || type === '监护' ? '次' : '盒',
  doseUnit: 'mg',
  morningDose: '',
  noonDose: '',
  eveningDose: '',
  bedtimeDose: '',
  frequencyTemplate: '',
  bodyPart: '',
  specimen: '',
  assessRole: '',
  assessFreq: '',
  nursingLevel: '',
  dietType: '',
  mealTimes: '',
  surgeon: '',
  assistant: '',
  anesthesia: '',
  surgeryDate: '',
  monitorDuration: '',
  urgency: '否',
  clinicalDiag: '',
  skinTest: '不需要',
  insurance: '',
  note: '',
});

/** 把类型专属字段拼成可读备注，前面带上类型标记供回读识别 */
const buildOrderRemark = (form: OrderFormState, extra: string[]): string | undefined => {
  const parts: string[] = [];
  const push = (label: string, value: string) => {
    const v = String(value || '').trim();
    if (v) parts.push(`${label}：${v}`);
  };
  if (form.type === '检查' || form.type === '检验' || form.type === '治疗' || form.type === '手术') push('部位', form.bodyPart);
  if (form.type === '检验') push('标本', form.specimen);
  if (form.type === '量表') {
    push('评定方式', form.assessRole);
    push('评定频次', form.assessFreq);
  }
  if (form.type === '护理') push('护理级别', form.nursingLevel);
  if (form.type === '饮食') {
    push('饮食类型', form.dietType);
    push('餐次', form.mealTimes);
  }
  if (form.type === '监护') push('监护时长', form.monitorDuration);
  if (form.type === '手术') {
    push('术者', form.surgeon);
    push('助手', form.assistant);
    push('麻醉', form.anesthesia);
    push('拟手术日期', form.surgeryDate);
  }
  if (['检查', '检验', '手术'].includes(form.type)) push('加急', form.urgency === '否' ? '' : form.urgency);
  if (['检查', '检验', '治疗', '手术'].includes(form.type)) push('临床诊断', form.clinicalDiag);
  if (form.type === '药品') {
    push('皮试', form.skinTest === '不需要' ? '' : form.skinTest);
    push('医保', form.insurance);
  }
  extra.forEach((item) => { if (String(item || '').trim()) parts.push(item.trim()); });
  push('备注', form.note);
  return [`[类型:${form.type}]`, ...parts].join(' ').trim() || undefined;
};

const normalizeOrderStatus = (status?: string): string => {
  if (!status) return 'pending';
  if (status === 'active' || status === 'verified') return 'ongoing';
  if (status === 'executed') return 'completed';
  return status;
};

const normalizeBackendOrder = (order: HisOrder): OrderItem => {
  const remarkRaw = String((order as { remark?: string }).remark || '');
  const type = categoryLabel(order.orderCategory, order.content, remarkRaw);
  const detail = stripOrderTypeTag(remarkRaw).replace(/[；;]\s*$/, '');
  return {
    id: order.id,
    orderType: order.orderType,
    inpatientId: order.inpatientId,
    type,
    name: order.content,
    specification: (order as { specification?: string }).specification || '-',
    dosage: order.dosage || '-',
    frequency: order.frequency || '-',
    route: order.route || '-',
    price: resolveOrderPrice(order.content, type, Number(order.price) || undefined),
    startTime: formatBackendDateTime(order.startTime || order.createdAt),
    execTime: formatBackendDateTime(order.executedAt || order.startTime || order.createdAt),
    status: normalizeOrderStatus(order.status),
    doctor: order.doctorName || '',
    nurseName: order.nurseName || '',
    nurseSignedAt: formatBackendDateTime(order.nurseSignedAt || order.executedAt),
    executedBy: order.nurseName || '',
    executedAt: formatBackendDateTime(order.executedAt),
    stopTime: formatBackendDateTime(order.stopTime),
    remark: stripOrderTypeTag(remarkRaw),
    detail,
  };
};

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
  useEffect(() => {
    if (!selectedPatient && globalPatient) setSelectedPatient(globalPatient);
  }, [globalPatient, selectedPatient]);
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
  /* 弹窗内直接选「长期医嘱 / 临时医嘱」：null 表示跟随当前页签 */
  const [orderTermOverride, setOrderTermOverride] = useState<'long-term' | 'temp' | null>(null);
  const [orderFormPickType, setOrderFormPickType] = useState('药品');
  const [orderFormPickSearch, setOrderFormPickSearch] = useState('');
  /* 项目库多选：一次勾多条一起开，不必一条条录 */
  const [orderFormPicked, setOrderFormPicked] = useState<string[]>([]);
  const [orderBatchBusy, setOrderBatchBusy] = useState(false);
  const [orderForm, setOrderForm] = useState<OrderFormState>(() => emptyOrderForm());

  /* 术者/助手这些格子给系统自己的医生下拉：显示姓名 + 科室 · 职称 */
  const { doctors } = useDoctors();
  const doctorOptions = (doctors || [])
    .filter((doc) => String(doc?.name || '').trim())
    .map((doc) => ({
      value: String(doc.name).trim(),
      label: String(doc.name).trim(),
      hint: [doc.department, doc.title].filter(Boolean).join(' · '),
    }));

  const allOrders = [...longTermOrders, ...tempOrders];
  const currentOrders = activeTab === 'temp' ? tempOrders : longTermOrders;
  const setCurrentOrders = activeTab === 'temp' ? setTempOrders : setLongTermOrders;
  /* 「全部医嘱」页签合并长期 + 临时；分类筛选在页签范围内过滤 */
  const tabOrders = activeTab === 'temp' ? tempOrders : activeTab === 'long-term' ? longTermOrders : allOrders;
  const visibleOrders = orderCategory === 'all'
    ? tabOrders
    : tabOrders.filter((o: OrderItem) => o.type === CATEGORY_KEY_TO_LABEL[orderCategory]);
  /* 长期每日医嘱按已执行天数累计，合计金额与病案首页口径保持一致 */
  const orderFee = (o: OrderItem) => orderAccruedAmount({
    orderType: o.orderType,
    status: o.status,
    frequency: o.frequency,
    price: o.price,
    startTime: o.startTime,
    stopTime: o.stopTime,
  });
  const visibleTotal = visibleOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + orderFee(o), 0);
  const allOrdersTotal = allOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + orderFee(o), 0);
  /* 「全部医嘱」视图下新增/落库默认归入长期医嘱 */
  const actingIsLongTerm = activeTab !== 'temp';
  /* 弹窗内选择的医嘱性质优先于页签，默认跟随当前页签 */
  const formIsLongTerm = (orderTermOverride ?? (actingIsLongTerm ? 'long-term' : 'temp')) === 'long-term';
  const formOrderType: 'long_term' | 'temporary' = formIsLongTerm ? 'long_term' : 'temporary';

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
      量表: 'bg-indigo-100 text-indigo-700',
      治疗: 'bg-amber-100 text-amber-700',
      护理: 'bg-pink-100 text-pink-700',
      监护: 'bg-cyan-100 text-cyan-700',
      饮食: 'bg-lime-100 text-lime-700',
      手术: 'bg-rose-100 text-rose-700',
      其他: 'bg-slate-100 text-slate-700',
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
      const itemPrice = resolveOrderPrice(item.name, item.type);
      try {
        const created = await createOrder({
          inpatientId: patientMasterId,
          orderType: isLongTerm ? 'long_term' : 'temporary',
          orderCategory: categoryToBackend(item.type),
          content: item.name,
          dosage: item.dosage === '-' ? undefined : item.dosage,
          frequency: item.frequency === '-' ? undefined : item.frequency,
          route: item.route === '-' ? undefined : item.route,
          price: itemPrice,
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
          price: itemPrice,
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

  const applyPresetToForm = (item: ReturnType<typeof listPresetOrderItems>[number]) => {
    const clean = (v: string) => (v && v !== '-' ? v : '');
    const doseUnitMatch = String(item.dosage || '').match(/(mg|g|ml|μg|ug|片|粒|袋|支|喷|滴)/i);
    setOrderForm({
      ...emptyOrderForm(item.type),
      type: item.type,
      name: item.name,
      specification: clean(item.specification),
      dosage: clean(item.dosage),
      frequency: clean(item.frequency),
      route: clean(item.route),
      price: String(item.price),
      usage: item.type === '药品' ? (clean(item.route) || '口服') : clean(item.route),
      quantityUnit: clean(item.unit) || '盒',
      doseUnit: doseUnitMatch ? doseUnitMatch[1].toLowerCase() : 'mg',
      frequencyTemplate: clean(item.frequency),
    });
  };

  const handleAddOrder = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    const initialType = categoryLabel(orderCategory);
    setOrderForm(emptyOrderForm(initialType === '其他' && orderCategory === 'all' ? '药品' : initialType));
    setOrderFormPickType(initialType);
    setOrderFormPickSearch('');
    setOrderFormPicked([]);
    setOrderTermOverride(null);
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
      ...emptyOrderForm(target.type),
      type: target.type,
      name: target.name,
      specification: clean(target.specification),
      dosage: clean(target.dosage),
      frequency: clean(target.frequency),
      route: clean(target.route),
      price: target.price ? String(target.price) : '',
      usage: target.type === '药品' ? (clean(target.route) || '口服') : clean(target.route),
      frequencyTemplate: clean(target.frequency),
      note: clean(target.remark || target.detail || ''),
    });
    setOrderFormPickType(target.type);
    setOrderFormPickSearch('');
    setOrderTermOverride(null);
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
    /* 分时段模式：把早/中/晚/睡前剂量拼成标准剂量串；简易模式沿用单一剂量 */
    const isInterval = orderForm.usageMode === 'interval';
    const doseUnit = orderForm.doseUnit.trim() || 'mg';
    const intervalParts = [
      ['早上', orderForm.morningDose],
      ['中午', orderForm.noonDose],
      ['晚上', orderForm.eveningDose],
      ['睡前', orderForm.bedtimeDose],
    ]
      .filter(([, value]) => String(value).trim())
      .map(([label, value]) => `${label}${String(value).trim()}${doseUnit}`);
    if (isInterval && intervalParts.length === 0) {
      toast.error('分时段模式至少填写一个时段的剂量');
      return;
    }
    const dosageText = isInterval ? intervalParts.join('；') : orderForm.dosage.trim();
    const frequencyText = isInterval
      ? orderForm.frequencyTemplate.trim() || '分时段给药'
      : orderForm.frequency.trim();
    const routeText = [orderForm.usage.trim(), orderForm.route.trim()]
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index)
      .join('/');
    const extraNotes = [
      orderForm.courseDays.trim() ? `疗程${orderForm.courseDays.trim()}天` : '',
      orderForm.quantity.trim() ? `数量${orderForm.quantity.trim()}${orderForm.quantityUnit.trim() || '盒'}` : '',
      isInterval ? `分时段：${intervalParts.join('、')}` : '',
    ].filter(Boolean);
    const remarkText = buildOrderRemark(orderForm, extraNotes);
    const remarkDetail = stripOrderTypeTag(remarkText);
    const preset = findPresetOrderItem(name, orderForm.type);
    const priceValue = Number(orderForm.price) > 0 ? Number(orderForm.price) : Number(preset?.price) || 0;
    if (!(priceValue > 0)) {
      toast.error('该医嘱未匹配到医院预设价格，请填写单价（元）');
      return;
    }
    const orderType: 'long_term' | 'temporary' = formOrderType;
    const dash = (v: string) => (v.trim() ? v.trim() : '-');
    setOrderFormBusy(true);
    let item: OrderItem | null = null;
    try {
      const created = await createOrder({
        inpatientId: patientMasterId,
        orderType,
        orderCategory: categoryToBackend(orderForm.type),
        content: name,
        dosage: dosageText || undefined,
        frequency: frequencyText || undefined,
        route: routeText || undefined,
        price: priceValue,
        doctorName: currentDoctorName,
        remark: remarkText,
      });
      if (created?.id) {
        item = {
          id: created.id,
          orderType,
          type: orderForm.type,
          name,
          specification: dash(orderForm.specification),
          dosage: dash(dosageText),
          frequency: dash(frequencyText),
          route: dash(routeText),
          price: priceValue,
          startTime: nowMinuteText(),
          status: 'pending',
          doctor: currentDoctorName,
          remark: remarkDetail,
          detail: remarkDetail,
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
        price: priceValue,
        startTime: nowMinuteText(),
        status: 'pending',
        doctor: currentDoctorName,
        remark: remarkDetail,
        detail: remarkDetail,
      };
    }
    if (formIsLongTerm) {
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

  /* 项目库多选批量开具：一次把勾选的多条医嘱一起落库 */
  const submitPickedPresets = async () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    const picked = formPresetItems.filter((item) => orderFormPicked.includes(item.key));
    if (picked.length === 0) {
      toast.error('请先勾选要开具的项目');
      return;
    }
    const orderType: 'long_term' | 'temporary' = formOrderType;
    const dash = (v: string) => (v && v !== '-' ? v : '-');
    setOrderBatchBusy(true);
    const createdList: OrderItem[] = [];
    try {
      for (const item of picked) {
        const priceValue = Number(item.price) || 0;
        const dosage = item.dosage && item.dosage !== '-' ? item.dosage : undefined;
        const freq = item.frequency && item.frequency !== '-' ? item.frequency : undefined;
        const route = item.route && item.route !== '-' ? item.route : undefined;
        let createdId = '';
        try {
          const created = await createOrder({
            inpatientId: patientMasterId,
            orderType,
            orderCategory: categoryToBackend(item.type),
            content: item.name,
            dosage,
            frequency: freq,
            route: item.type === '药品' ? (route || '口服') : route,
            price: priceValue,
            doctorName: currentDoctorName,
            remark: `[类型:${item.type}]`,
          });
          createdId = created?.id || '';
        } catch (err) {
          logger.warn('批量开医嘱单条失败，转本地草稿', err);
        }
        createdList.push({
          id: createdId || `manual-${Date.now()}-${createdList.length}`,
          orderType,
          type: item.type,
          name: item.name,
          specification: dash(item.specification),
          dosage: dash(dosage || ''),
          frequency: dash(freq || ''),
          route: dash(item.type === '药品' ? (route || '口服') : (route || '')),
          price: priceValue,
          startTime: nowMinuteText(),
          status: 'pending',
          doctor: currentDoctorName,
        });
      }
      if (createdList.length > 0) {
        if (formIsLongTerm) {
          const next = [...longTermOrders, ...createdList];
          setLongTermOrders(next);
          persistWorkbenchDrafts(patientMasterId, next, tempOrders);
        } else {
          const next = [...tempOrders, ...createdList];
          setTempOrders(next);
          persistWorkbenchDrafts(patientMasterId, longTermOrders, next);
        }
        toast.success(`已开具 ${createdList.length} 条医嘱`);
        setOrderFormPicked([]);
        setOrderFormOpen(false);
      }
    } finally {
      setOrderBatchBusy(false);
    }
  };

  /* 统一的「开具」入口：勾选了项目库项目就批量开，否则按右侧表单开单条 */
  const handleSubmitOrders = async () => {
    if (orderFormPicked.length > 0) {
      await submitPickedPresets();
      return;
    }
    await submitOrderFromForm();
  };

  /* ---------- AI 开医嘱 ---------- */
  /* AI 返回的大类 → 医嘱类型；量表/检验在「检查化验」里，落库前再按内容细分 */
  const AI_CATEGORY_TO_TYPE: Record<string, string> = {
    '药物治疗': '药品',
    '检查化验': '检查',
    '检查': '检查',
    '检验': '检验',
    '化验': '检验',
    '量表': '量表',
    '心理量表': '量表',
    '心理测评': '量表',
    '护理常规': '护理',
    '护理': '护理',
    '饮食': '饮食',
    '术前准备': '手术',
    '手术相关': '手术',
    '手术': '手术',
    '监护': '监护',
    '治疗': '治疗',
    '其他': '其他',
  };

  const detectTargetCategories = (prompt?: string): string[] => {
    const t = String(prompt || '');
    const list: string[] = [];
    if (/检查|化验|检验|影像|心电|超声|B超|CT|核磁|MRI|胸片|X线|内镜|脑电|量表|测评|心理测查/.test(t)) list.push('检查化验');
    if (/护理|测血压|测体温|护理级别/.test(t)) list.push('护理常规');
    if (/饮食|膳食|营养|流质|半流质/.test(t)) list.push('饮食');
    if (/手术|操作|处置|性别肯定|变性|重置/.test(t)) list.push('手术相关');
    if (/用药|口服|注射|输液|肌注|静滴|静注|药片|胶囊|注射液|开药|药物/.test(t)) list.push('药物治疗');
    return list;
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

  /* 症状/诊断关键词 → 医院项目库检索词，用于 AI 不可用时的本地保底开单 */
  const LOCAL_SCALE_HINTS: Array<{ match: RegExp; keys: string[] }> = [
    { match: /双相|躁狂|情绪高涨|情感高涨|心境/, keys: ['杨氏躁狂', '心境障碍', '汉密尔顿抑郁', '抑郁自评', '焦虑自评', '症状自评', '睡眠'] },
    { match: /抑郁|情绪低落|心境低落/, keys: ['抑郁自评', '汉密尔顿抑郁', '患者健康问卷', '症状自评'] },
    { match: /焦虑|紧张|恐惧/, keys: ['焦虑自评', '汉密尔顿焦虑', '广泛性焦虑'] },
    { match: /睡眠|失眠/, keys: ['匹兹堡睡眠', '失眠严重'] },
    { match: /自杀|自伤/, keys: ['自杀', '贝克绝望'] },
    { match: /幻觉|妄想|精神病性|精神分裂/, keys: ['阳性症状', '阴性症状', '简明精神病'] },
    { match: /认知|记忆|痴呆|智能/, keys: ['简易智能', '蒙特利尔', '认知'] },
    { match: /人格/, keys: ['人格'] },
    { match: /强迫/, keys: ['强迫'] },
    { match: /创伤|应激/, keys: ['创伤', '应激'] },
    { match: /解离/, keys: ['解离'] },
  ];
  const LOCAL_DRUG_HINTS: Array<{ match: RegExp; keys: string[] }> = [
    { match: /双相|躁狂|心境/, keys: ['丙戊酸钠', '碳酸锂', '喹硫平', '拉莫三嗪'] },
    { match: /抑郁/, keys: ['舍曲林', '艾司西酞普兰', '文拉法辛'] },
    { match: /焦虑|失眠|睡眠/, keys: ['劳拉西泮', '唑吡坦', '丁螺环酮'] },
    { match: /幻觉|妄想|精神病性|精神分裂/, keys: ['奥氮平', '利培酮', '阿立哌唑'] },
    { match: /强迫/, keys: ['氟伏沙明', '舍曲林', '氯米帕明'] },
  ];

  /** AI 无结果时的本地保底：直接从医院项目库按症状关键词取量表、检查和药品 */
  const buildLocalOrderFallback = (prompt: string, categories: string[]): AiOrderSuggestion[] => {
    const text = String(prompt || '');
    const wantsScale = /量表|测评|心理测查|心理检查|量表检查/.test(text) || categories.includes('检查化验');
    const wantsDrug = /药|用药|口服|治疗/.test(text) || categories.includes('药物治疗');
    const out: AiOrderSuggestion[] = [];
    const push = (item: ReturnType<typeof listPresetOrderItems>[number], category: string) => {
      if (out.some((o) => o.content === item.name)) return;
      out.push({
        category,
        content: item.name,
        dosage: item.dosage && item.dosage !== '-' ? item.dosage : undefined,
        frequency: item.frequency && item.frequency !== '-' ? item.frequency : undefined,
        route: item.route && item.route !== '-' ? item.route : undefined,
        specification: item.specification !== '-' ? item.specification : undefined,
        price: item.price,
        selected: true,
      });
    };
    if (wantsScale) {
      const keys: string[] = [];
      for (const hint of LOCAL_SCALE_HINTS) {
        if (hint.match.test(text)) keys.push(...hint.keys);
      }
      if (keys.length === 0) keys.push('症状自评', '抑郁自评', '焦虑自评');
      for (const item of searchPresetOrderItems(keys, '量表', 8)) push(item, '检查化验');
    }
    if (wantsDrug) {
      const keys: string[] = [];
      for (const hint of LOCAL_DRUG_HINTS) {
        if (hint.match.test(text)) keys.push(...hint.keys);
      }
      for (const item of searchPresetOrderItems(keys.length ? keys : ['舍曲林'], '药品', 4)) push(item, '药物治疗');
    }
    /* 兜底：AI 与关键词都没命中时也要给出可勾选的候选，避免点「AI 开医嘱」后弹一句“未解析出”就没下文 */
    if (out.length === 0) {
      for (const item of searchPresetOrderItems(['护理', '饮食'], '护理', 3)) push(item, '护理常规');
      for (const item of searchPresetOrderItems(['抑郁自评', '焦虑自评', '症状自评'], '量表', 3)) push(item, '检查化验');
      const drugKeys = ['舍曲林', '艾司西酞普兰'];
      for (const item of searchPresetOrderItems(drugKeys, '药品', 2)) push(item, '药物治疗');
    }
    return out;
  };

  const handleAiSuggest = async (doctorPrompt?: string): Promise<void> => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (aiLoading) return;
    setAiLoading(true);
    toast.loading('AI 正在结合病历分析医嘱…', { id: 'ai-order-loading' });
    /* 先算好医院项目库候选，但不再抢先弹窗——否则医生看到的是“秒出”的固定项目，
       会误以为是内置模板。等大模型真的返回后再合并；模型失败才用这批候选兜底。 */
    const searchText = [String(doctorPrompt || ''), selectedPatient?.diagnosis || ''].filter(Boolean).join(' ');
    let immediate: AiOrderSuggestion[] = [];
    try {
      immediate = buildLocalOrderFallback(searchText, detectTargetCategories(searchText));
    } catch (localErr) {
      logger.warn('本地候选医嘱生成失败', localErr);
    }
    try {
      const existing = allOrders.map((o) => o.name).filter(Boolean).join('；');
      const targetCategories = detectTargetCategories(doctorPrompt);
      const categoryConstraint = targetCategories.length > 0
        ? `【类别要求】本次医生要求开具以下类别：${targetCategories.join('、')}；这些类别都要覆盖，不要漏掉其中任何一类，也不要开与要求无关的类别。`
        : '依据患者病情综合开具各类医嘱。';
      const clinicalHistory = await loadOrderClinicalContext(selectedPatient);
      const instructionText = [
        categoryConstraint,
        doctorPrompt?.trim() ? `医生补充要求：${doctorPrompt.trim()}` : '',
      ].filter(Boolean).join('\n');
      /* 大模型偶发卡住会让按钮一直转圈、后续点击无反应：加超时兜底，超时后释放按钮 */
      const askAi = (mode: 'full' | 'compact'): Promise<string> => Promise.race([
        generateOrderSuggestionText({
          patient: selectedPatient,
          existingOrders: existing,
          clinicalHistory,
          instruction: instructionText,
          mode,
        }),
        new Promise<string>((_, reject) => {
          setTimeout(() => reject(new Error('AI 生成超时（45秒），请稍后重试或改用项目库直接选择')), 45000);
        }),
      ]);
      let text = await askAi('full');
      let parsed = parseAiOrderSuggestions(text);
      if (parsed.length === 0) {
        /* 本地大模型上下文吃紧/不按协议输出时会返回空内容，换极简提示词再要一次 */
        text = await askAi('compact');
        parsed = parseAiOrderSuggestions(text);
      }
      let suggestionPool = targetCategories.length === 0
        ? parsed
        : parsed.filter((s) => targetCategories.includes(s.category));
      // 药品剂量/频次按本地药品规格库校准，校准项在弹窗内逐条标注
      suggestionPool = normalizeAiOrderSuggestions(suggestionPool);
      /* 逐条回落到医院自己的项目库：量表/手术/检查/药品统一取库内标准名称、规格和价格 */
      suggestionPool = suggestionPool.map((s) => {
        const type = AI_CATEGORY_TO_TYPE[s.category] || '其他';
        const preset = findPresetOrderItem(s.content, type) || findPresetOrderItem(s.content);
        if (!preset) return s;
        return {
          ...s,
          content: preset.name,
          specification: preset.specification && preset.specification !== '-' ? preset.specification : s.specification,
          dosage: preset.dosage && preset.dosage !== '-' ? preset.dosage : s.dosage,
          frequency: preset.frequency && preset.frequency !== '-' ? preset.frequency : s.frequency,
          route: preset.route && preset.route !== '-' ? preset.route : s.route,
          price: preset.price,
        };
      });
      /* AI 结果与本地项目库候选合并（AI 优先），医生总能勾到东西 */
      const merged = [...suggestionPool];
      for (const item of immediate) {
        if (!merged.some((s) => s.content === item.content)) merged.push(item);
      }
      if (merged.length === 0) {
        toast.warning(targetCategories.length > 0
          ? `AI 未生成符合「${targetCategories.join('、')}」的医嘱，请把项目名称写具体后重试`
          : 'AI 未解析出可开具的医嘱，请补充病情后重试');
        return;
      }
      setAiSuggestions(merged);
      setShowAiOrderDialog(true);
      if (suggestionPool.length === 0) {
        toast.info('AI 未返回可用医嘱，已展示医院项目库候选，请核对后勾选');
      }
    } catch (e) {
      logger.error('AI 开医嘱失败', e);
      const err = e as { message?: string; response?: { status?: number; data?: { message?: string } } };
      const reason = err?.response?.status === 503
        ? '大模型服务未配置或不可用（需配置 LLM_API_URL）'
        : String(err?.response?.data?.message || err?.message || '未知错误').slice(0, 120);
      /* 大模型超时/报错也不能让医生空手而归：按关键词从医院项目库兜底开单 */
      try {
        const fallback = immediate.length > 0
          ? immediate
          : buildLocalOrderFallback(searchText, detectTargetCategories(searchText));
        if (fallback.length > 0) {
          setAiSuggestions(fallback);
          setShowAiOrderDialog(true);
          toast.info(`AI 生成失败（${reason}），已从医院项目库按关键词匹配出候选医嘱，请核对后勾选`);
          return;
        }
      } catch (fallbackErr) {
        logger.warn('本地兜底开单失败', fallbackErr);
      }
      toast.error(`AI 生成医嘱建议失败：${reason}`);
    } finally {
      toast.dismiss('ai-order-loading');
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
      const baseType = AI_CATEGORY_TO_TYPE[s.category] || '其他';
      const matched = findPresetOrderItem(s.content, baseType) || findPresetOrderItem(s.content);
      const type = matched?.type || classifyOrderText(s.content, baseType);
      const orderType: 'long_term' | 'temporary' = ['检查化验', '手术相关', '其他'].includes(s.category) || type === '量表'
        ? 'temporary'
        : 'long_term';
      const price = resolveOrderPrice(s.content, type, s.price);
      try {
        const created = await createOrder({
          inpatientId: patientMasterId,
          orderType,
          orderCategory: categoryToBackend(type),
          content: s.content,
          dosage: s.dosage && s.dosage !== '-' ? s.dosage : undefined,
          frequency: s.frequency && s.frequency !== '-' ? s.frequency : undefined,
          route: s.route && s.route !== '-' ? s.route : undefined,
          price,
          doctorName: currentDoctorName,
          // 规格/厂家随医嘱带出，落库到备注（his_orders 无独立列）；类型标记用于回读时细分
          remark: `[类型:${type}]` + [
            s.specification && `规格：${s.specification}`,
            s.manufacturer && `厂家：${s.manufacturer}`,
          ].filter(Boolean).map((x) => ` ${x}`).join(''),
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
          price,
          startTime: orderType === 'long_term' ? dateStr : undefined,
          execTime: orderType === 'temporary' ? dateStr : undefined,
          status: orderType === 'long_term' ? 'ongoing' : 'pending',
          doctor: currentDoctorName,
          remark: [s.specification && `规格：${s.specification}`, s.manufacturer && `厂家：${s.manufacturer}`].filter(Boolean).join('；'),
          detail: [s.specification && `规格：${s.specification}`, s.manufacturer && `厂家：${s.manufacturer}`].filter(Boolean).join('；'),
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
  const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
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

    const sigCell = (name?: string): string => {
      const sigUrl = name ? getDoctorSignature(name) : '';
      return `
        <div style="display:flex;align-items:flex-end;justify-content:center;min-height:30px;overflow:hidden;">
          ${sigUrl && name ? `<img src="${sigUrl}" alt="签名" style="height:24px;width:auto;object-fit:contain;background:transparent;" />` : ''}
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
                <td>${sigCell(order.nurseName || order.executedBy || '')}</td>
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
                <td>${sigCell(order.nurseName || order.executedBy || '')}</td>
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
  .hospital-text { display:inline-flex; flex-direction:column; align-items:stretch; text-align:center; }
  .print-hospital-name { display:block; margin:0 auto; font-size:23px; font-weight:bold; color:#000; line-height:1.2; letter-spacing:2px; white-space:nowrap; }
  .print-hospital-en { display:block; width:100%; box-sizing:border-box; margin:2px auto 0; font-size:11px; color:#000; letter-spacing:0.5px; text-align:justify; text-align-last:justify; }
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

  const formPresetItems = listPresetOrderItems(orderFormPickType)
    .filter((item) => {
      const q = orderFormPickSearch.trim().toLowerCase();
      if (!q) return true;
      return `${item.name}${item.specification}${item.searchText}`.toLowerCase().includes(q);
    })
    .slice(0, 300);
  const formMatchedPreset = orderForm.name ? findPresetOrderItem(orderForm.name, orderForm.type) : undefined;
  /* 不同医嘱类别对应不同的录入字段：药品才需要剂量/频次/用法，量表/检查/手术只需次数与单价 */
  const isDrugOrder = orderForm.type === '药品';
  const isNursingOrder = ['护理', '监护'].includes(orderForm.type);
  const showFreqField = ['药品', '护理', '监护', '饮食', '治疗'].includes(orderForm.type);
  const showCourseField = ['药品', '护理', '治疗'].includes(orderForm.type);
  const showDoseField = orderForm.type === '药品';

  /* 按医嘱类型给出该填什么：检查填部位、检验填标本、量表选评定方式、手术填术者麻醉，
     每种处方的开单字段都齐，不再只有名称和单价两个空 */
  const renderTypeSpecificFields = () => {
    const textField = (label: string, key: keyof OrderFormState, placeholder: string) => (
      <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <Input
          className="mt-1 h-9"
          placeholder={placeholder}
          value={String(orderForm[key] ?? '')}
          onChange={(e) => setOrderForm((prev) => ({ ...prev, [key]: e.target.value }))}
        />
      </div>
    );
    const selectField = (label: string, key: keyof OrderFormState, options: string[], placeholder = '请选择') => (
      <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <select
          className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
          value={String(orderForm[key] ?? '')}
          onChange={(e) => setOrderForm((prev) => ({ ...prev, [key]: e.target.value }))}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );

    /* 可输入的下拉：候选是标准值（部位、诊断、常用说明），也能直接手打补充 */
    const toOptions = (list: string[]): SelectOption[] => list.map((item) => ({ value: item, label: item }));
    const comboField = (label: string, key: keyof OrderFormState, options: string[], placeholder: string) => (
      <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <SearchSelect
          className="mt-1"
          placeholder={placeholder}
          options={toOptions(options)}
          value={String(orderForm[key] ?? '')}
          onChange={(v) => setOrderForm((prev) => ({ ...prev, [key]: v }))}
        />
      </div>
    );
    /* 临床诊断走本院诊断库（ICD-10/ICD-11/自定义诊断），不再用固定几个候选 */
    const diagnosisField = (label: string, placeholder = '点选诊断（诊断库），或直接输入') => (
      <div key="clinicalDiag">
        <label className="text-xs text-slate-500">{label}</label>
        <DiagnosisPicker
          className="mt-1"
          placeholder={placeholder}
          value={String(orderForm.clinicalDiag ?? '')}
          onChange={(v) => setOrderForm((prev) => ({ ...prev, clinicalDiag: v }))}
        />
      </div>
    );
    /* 医生下拉：带科室和职称，选人不用记名字 */
    const staffField = (label: string, key: keyof OrderFormState, placeholder: string) => (
      <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <SearchSelect
          className="mt-1"
          placeholder={placeholder}
          options={doctorOptions}
          value={String(orderForm[key] ?? '')}
          onChange={(v) => setOrderForm((prev) => ({ ...prev, [key]: v }))}
        />
      </div>
    );
    /* 日期直接给日期控件，带日历可选，不再让人猜格式 */
    const dateField = (label: string, key: keyof OrderFormState) => (
      <div key={key}>
        <label className="text-xs text-slate-500">{label}</label>
        <Input
          type="date"
          className="mt-1 h-9"
          value={String(orderForm[key] ?? '')}
          onChange={(e) => setOrderForm((prev) => ({ ...prev, [key]: e.target.value }))}
        />
      </div>
    );

    if (orderForm.type === '检查') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {comboField('检查部位', 'bodyPart', BODY_SITES, '点选部位，或直接输入')}
          {selectField('加急', 'urgency', URGENCY_LEVELS)}
          {diagnosisField('临床诊断 / 申请理由', '点选诊断，或写申请理由')}
          {selectField('医保类别', 'insurance', INSURANCE_TYPES)}
        </div>
      );
    }
    if (orderForm.type === '检验') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('标本类型', 'specimen', SPECIMEN_TYPES)}
          {selectField('加急', 'urgency', URGENCY_LEVELS)}
          {diagnosisField('临床诊断 / 申请理由', '点选诊断，或写申请理由')}
          {selectField('医保类别', 'insurance', INSURANCE_TYPES)}
        </div>
      );
    }
    if (orderForm.type === '量表') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('评定方式', 'assessRole', ASSESS_ROLES)}
          {selectField('评定频次', 'assessFreq', ASSESS_FREQS)}
          {textField('测评说明', 'note', '如 用于基线评估，治疗 2 周后复评')}
        </div>
      );
    }
    if (orderForm.type === '护理') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('护理级别', 'nursingLevel', NURSING_LEVELS)}
          {textField('护理说明', 'note', '如 每班巡视，防跌倒坠床')}
        </div>
      );
    }
    if (orderForm.type === '监护') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('监护时长', 'monitorDuration', MONITOR_DURATIONS)}
          {textField('监护说明', 'note', '如 持续心电血氧监护，异常即报')}
        </div>
      );
    }
    if (orderForm.type === '饮食') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('饮食类型', 'dietType', DIET_TYPES)}
          {selectField('餐次', 'mealTimes', MEAL_TIMES)}
          {textField('饮食说明', 'note', '如 糖尿病饮食，忌甜食')}
        </div>
      );
    }
    if (orderForm.type === '治疗') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {comboField('治疗部位', 'bodyPart', BODY_SITES, '点选部位，或直接输入')}
          {diagnosisField('临床诊断 / 申请理由', '点选诊断，或写申请理由')}
          {textField('治疗说明', 'note', '如 每日一次，10 次一疗程')}
        </div>
      );
    }
    if (orderForm.type === '手术') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {comboField('手术部位', 'bodyPart', SURGERY_SITES, '点选术区，或直接输入')}
          {staffField('术者', 'surgeon', '点选主刀医师（含科室职称）')}
          {staffField('助手', 'assistant', '点选助手医师（含科室职称）')}
          {selectField('麻醉方式', 'anesthesia', ANESTHESIA_TYPES)}
          {dateField('拟手术日期', 'surgeryDate')}
          {selectField('加急', 'urgency', SURGERY_URGENCY)}
          {diagnosisField('临床诊断')}
          {comboField('术前说明', 'note', PREP_NOTES, '点选常用术前准备，或补充说明')}
        </div>
      );
    }
    if (orderForm.type === '药品') {
      return (
        <div className="grid grid-cols-2 gap-3">
          {selectField('皮试', 'skinTest', SKIN_TESTS)}
          {selectField('医保类别', 'insurance', INSURANCE_TYPES)}
          {textField('用药说明', 'note', '如 与餐同服，注意监测血常规')}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-3">
        {textField('备注 / 说明', 'note', '补充说明')}
      </div>
    );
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
              已选择 {selectedOrders.length} 条　当前合计 <span className="font-semibold text-emerald-700">¥{formatMoney(visibleTotal)}</span>
              {activeTab === 'all' && <span className="ml-2">全部医嘱 ¥{formatMoney(allOrdersTotal)}</span>}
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
                    <TableHead className="whitespace-nowrap text-right">单价</TableHead>
                    <TableHead className="whitespace-nowrap text-right">金额（累计）</TableHead>
                    <TableHead className="whitespace-nowrap text-left">{activeTab === 'temp' ? '执行时间' : '开始时间'}</TableHead>
                    <TableHead className="whitespace-nowrap">状态</TableHead>
                    <TableHead className="text-right whitespace-nowrap">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-48 text-center text-sm text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                          <ListTodo className="w-8 h-8 text-slate-300" />
                          <span>当前患者暂无{activeTab === 'long-term' ? '长期' : activeTab === 'temp' ? '临时' : ''}医嘱</span>
                          <span className="text-xs text-slate-400">可在上方搜索添加，或切换左侧患者</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : visibleOrders.map((order: OrderItem) => {
                    const isTemp = order.orderType === 'temp' || order.orderType === 'temporary';
                    /* 长期每日医嘱（如精神科防走失监护）按天数累计金额 */
                    const fee = orderAmountDetail({
                      orderType: order.orderType,
                      status: order.status,
                      frequency: order.frequency,
                      price: order.price,
                      startTime: order.startTime,
                      stopTime: order.stopTime,
                    });
                    /* 护理、治疗类医嘱本身没有给药途径，历史数据里被兜底存成了「口服」，展示时过滤掉 */
                    const routeText = order.type === '药品' || !DRUG_ROUTE_SET.has(String(order.route || '').trim()) ? order.route : '';
                    /* 药品按片/粒计价：剂量折算片数、每片单价，日金额 = 每片单价 × 每日片数 */
                    const piece = order.type === '药品'
                      ? drugPieceInfo({
                          name: order.name,
                          specification: order.specification,
                          dosage: order.dosage,
                          frequency: order.frequency,
                          packPrice: order.price,
                        })
                      : null;
                    const pieceDays = fee.daily ? fee.days : 1;
                    const pieceTotal = piece ? Math.round(piece.dailyAmount * pieceDays * 100) / 100 : fee.amount;
                    const doseCell = piece
                      ? [piece.doseText, order.frequency, routeText].map((value) => String(value ?? '').trim()).filter((value) => value && value !== '-' && value !== '—').join(' · ')
                      : '';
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
                          {order.detail && (
                            <div className="text-[11px] text-sky-600 truncate" title={order.detail}>{order.detail}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 whitespace-nowrap">
                          {doseCell || [order.dosage, order.frequency, routeText]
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
                        <TableCell className="text-[12px] text-slate-700 whitespace-nowrap text-right">
                          ¥{piece ? piece.unitPrice.toFixed(2) : formatMoney(Number(order.price) || 0)}
                          {piece ? (
                            <span className="ml-0.5 text-[10px] text-slate-400">/{piece.pieceUnit}</span>
                          ) : fee.daily && <span className="ml-0.5 text-[10px] text-slate-400">/天</span>}
                        </TableCell>
                        <TableCell className="text-[12px] font-medium text-emerald-700 whitespace-nowrap text-right">
                          ¥{formatMoney(pieceTotal)}
                          {fee.daily && <span className="ml-1 text-[10px] font-normal text-slate-400">（{fee.days}天）</span>}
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
                    <Badge variant="outline" className="text-xs">{classifyAiOrderType(s.category, s.content)}</Badge>
                    <span className="text-sm text-slate-800 break-all">{s.content}</span>
                  </div>
                  {(s.specification || s.manufacturer || s.dosage || s.frequency || s.route) && (
                    <div className="text-xs text-slate-500 mt-1">
                      {[
                        s.specification && `规格：${s.specification}`,
                        s.manufacturer && `厂家：${s.manufacturer}`,
                        s.dosage && `剂量：${s.dosage}`,
                        s.frequency && `频次：${s.frequency}`,
                        s.category === '药物治疗' && s.route && `用法：${s.route}`,
                        `单价：¥${formatMoney(resolveOrderPrice(s.content, classifyAiOrderType(s.category, s.content), s.price))}`,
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
        <DialogContent className="sm:max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              开具医嘱
            </DialogTitle>
            <DialogDescription>
              {activeTab === 'long-term' ? '长期医嘱' : activeTab === 'temp' ? '临时医嘱' : '全部医嘱'} · {selectedPatient?.name || '未选择患者'}
            </DialogDescription>
          </DialogHeader>

          {/* 医嘱性质：在弹窗里直接选长期 / 临时，不必退回页签再开 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">医嘱性质</span>
            <div className="inline-flex overflow-hidden rounded-md border border-slate-300">
              {([['long-term', '长期医嘱'], ['temp', '临时医嘱']] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOrderTermOverride(key)}
                  className={`px-4 py-1.5 text-[13px] transition ${
                    (formIsLongTerm ? 'long-term' : 'temp') === key
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-400">
              {formIsLongTerm ? '按长期医嘱落库，长期医嘱单可见' : '按临时医嘱落库，临时医嘱单可见'}
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            {/* 医院预设项目库：直接点选，自动带出规格、剂量、频次、用法和单价 */}
            <div className="min-w-0 self-start rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-slate-800">医院项目库</div>
                  <div className="text-[11px] text-slate-500">点选项目自动带出用法与预设价格，无需手工输入</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const keys = formPresetItems.map((i) => i.key);
                      const allPicked = keys.length > 0 && keys.every((k) => orderFormPicked.includes(k));
                      setOrderFormPicked(allPicked ? [] : keys);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600 hover:border-blue-300 hover:text-blue-700"
                  >
                    {formPresetItems.length > 0 && formPresetItems.every((i) => orderFormPicked.includes(i.key)) ? '取消全选' : '全选本页'}
                  </button>
                  <Badge variant="secondary" className="text-xs">
                    {orderFormPicked.length > 0 ? `已选 ${orderFormPicked.length} / ${formPresetItems.length}` : `${formPresetItems.length} 项`}
                  </Badge>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {['全部', ...ORDER_TYPE_OPTIONS].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setOrderFormPickType(t);
                      setOrderForm((prev) => ({ ...prev, type: t === '全部' ? prev.type : t, name: '', price: '' }));
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs transition ${
                      orderFormPickType === t
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="relative mt-2">
                <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  className="h-8 pl-7 text-sm"
                  placeholder="搜索项目名称、规格或药品名..."
                  value={orderFormPickSearch}
                  onChange={(e) => setOrderFormPickSearch(e.target.value)}
                />
              </div>
              <div className="mt-2 max-h-[52vh] min-h-[220px] space-y-1 overflow-y-auto pr-1">
                {formPresetItems.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">没有匹配的医院预设项目，可在右侧自定义录入</div>
                ) : formPresetItems.map((item) => {
                  const selected = orderForm.name === item.name && orderForm.type === item.type;
                  const picked = orderFormPicked.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => applyPresetToForm(item)}
                      className={`relative w-full rounded-md border py-2 pl-8 pr-2.5 text-left transition ${
                        picked
                          ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-300'
                          : selected
                            ? 'border-blue-400 bg-blue-50/70'
                            : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={picked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          setOrderFormPicked((prev) => (prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key]));
                        }}
                        className="absolute left-2.5 top-3 h-4 w-4 cursor-pointer accent-blue-600"
                        aria-label={`勾选 ${item.name}`}
                      />
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-slate-800">{item.name}</div>
                          <div className="mt-0.5 truncate text-[11px] text-slate-500">
                            {[item.specification !== '-' ? item.specification : '', item.dosage !== '-' ? item.dosage : '', item.frequency !== '-' ? item.frequency : '', item.route !== '-' ? item.route : '']
                              .filter(Boolean).join(' · ') || item.type}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-[13px] font-semibold text-emerald-700">¥{formatMoney(item.price)}</div>
                          <div className="text-[10px] text-slate-400">/{item.unit}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 已选医嘱明细：支持修改剂量、频次、用法，价格随项目自动带出 */}
            <div className="min-w-0 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500">医嘱类型</label>
                  <select
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    value={orderForm.type}
                    onChange={(e) => {
                      const t = e.target.value;
                      setOrderFormPickType(t);
                      setOrderForm((prev) => ({ ...prev, type: t, name: '', price: '' }));
                    }}
                  >
                    {ORDER_TYPE_OPTIONS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500">规格</label>
                  <Input
                    className="mt-1 h-9"
                    placeholder="如 0.5g/片"
                    value={orderForm.specification}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, specification: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500">医嘱内容 <span className="text-red-500">*</span></label>
                <Input
                  className="mt-1 h-9"
                  placeholder="左侧点选项目，或在此输入自定义医嘱"
                  list="emr-order-preset-options"
                  value={orderForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setOrderForm((prev) => {
                      const matched = findPresetOrderItem(name, prev.type);
                      return { ...prev, name, price: matched ? String(matched.price) : prev.price };
                    });
                  }}
                />
                <datalist id="emr-order-preset-options">
                  {listPresetOrderItems(orderForm.type).slice(0, 800).map((item) => (
                    <option key={item.key} value={item.name}>{presetItemLabel(item)}</option>
                  ))}
                </datalist>
              </div>

              {/* 该类型要开的专属字段：检查部位、检验标本、量表评定方式、手术术者麻醉… */}
              {renderTypeSpecificFields()}

              {showDoseField && (
                <>
              <div>
                <label className="text-xs text-slate-500">用法模式</label>
                <div className="mt-1 inline-flex overflow-hidden rounded-md border border-slate-300">
                  {([
                    ['simple', '简易模式'],
                    ['interval', '分时段模式'],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setOrderForm((prev) => ({ ...prev, usageMode: mode }))}
                      className={`px-3 py-1.5 text-[13px] transition ${
                        orderForm.usageMode === mode ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {orderForm.usageMode === 'simple' ? (
                <>
                  <div>
                    <label className="text-xs text-slate-500">每次剂量</label>
                    <div className="mt-1 flex items-center gap-2">
                      <Input
                        className="h-9 min-w-0 flex-1"
                        inputMode="decimal"
                        placeholder="如 25，可填 6.5"
                        value={orderForm.dosage}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, dosage: e.target.value }))}
                      />
                      <select
                        className="h-9 w-[84px] shrink-0 rounded-md border border-slate-200 bg-white px-1 text-sm text-slate-700"
                        value={orderForm.doseUnit}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, doseUnit: e.target.value }))}
                      >
                        {['mg', 'g', 'ml', 'μg', '片', '粒', '袋', '支', '喷', '滴'].map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                    {(() => {
                      if (!isDrugOrder || !String(orderForm.dosage || '').trim()) return null;
                      const piece = drugPieceInfo({
                        name: orderForm.name,
                        specification: orderForm.specification,
                        dosage: `${orderForm.dosage}${orderForm.doseUnit}`,
                        frequency: orderForm.frequency,
                        packPrice: Number(orderForm.price) || undefined,
                      });
                      if (!piece) return null;
                      return (
                        <div className="mt-1 text-[12px] leading-[1.6] text-teal-700">
                          自动折算：{piece.piecesPerDose}{piece.pieceUnit}/次 × {piece.timesPerDay} 次 = {piece.piecesPerDay}{piece.pieceUnit}/天，约 ¥{piece.dailyAmount.toFixed(2)}/天
                        </div>
                      );
                    })()}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-500">频次</label>
                      <select
                        className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                        value={orderForm.frequency}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, frequency: e.target.value }))}
                      >
                        <option value="">请选择频次</option>
                        {['每日1次(QD)', '每日2次(BID)', '每日3次(TID)', '每晚1次(QN)', '每8小时1次(Q8H)', '每12小时1次(Q12H)', '必要时(PRN)', '每周1次(QW)', '分时段给药'].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">时间</label>
                      <select
                        className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                        value={orderForm.timePoint}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, timePoint: e.target.value }))}
                      >
                        <option value="">不指定</option>
                        {['早上', '中午', '晚上', '睡前', '空腹', '餐前', '餐后'].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {([
                      ['morningDose', '早上'],
                      ['noonDose', '中午'],
                      ['eveningDose', '晚上'],
                      ['bedtimeDose', '睡前'],
                    ] as const).map(([field, label]) => (
                      <div key={field}>
                        <label className="text-xs text-slate-500">{label}</label>
                        <div className="mt-1 flex items-center gap-1">
                          <Input
                            className="h-9"
                            placeholder="剂量"
                            value={orderForm[field]}
                            onChange={(e) => setOrderForm((prev) => ({ ...prev, [field]: e.target.value }))}
                          />
                          <span className="shrink-0 text-[12px] text-slate-400">{orderForm.doseUnit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-500">剂量单位</label>
                      <select
                        className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                        value={orderForm.doseUnit}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, doseUnit: e.target.value }))}
                      >
                        {['mg', 'g', 'ml', 'μg', '片', '粒', '袋', '支', '喷', '滴'].map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">频次模板</label>
                      <select
                        className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                        value={orderForm.frequencyTemplate}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, frequencyTemplate: e.target.value }))}
                      >
                        <option value="">分时段给药</option>
                        {['每日1次（早上）', '每日2次（早晚）', '每日3次（早中晚）', '每日4次（早中晚睡前）', '每晚1次（睡前）', '按需服用'].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
              </>)}

              <div className="grid grid-cols-2 gap-3">
                {showDoseField && (
                <div>
                  <label className="text-xs text-slate-500">用法</label>
                  <select
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    value={orderForm.usage}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, usage: e.target.value }))}
                  >
                    {['口服', '外用', '静脉滴注', '静脉注射', '肌内注射', '皮下注射', '舌下含服', '雾化吸入', '鼻饲'].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                )}
                {showDoseField && (
                <div>
                  <label className="text-xs text-slate-500">途径</label>
                  <Input
                    className="mt-1 h-9"
                    placeholder="如 口服 / 静脉滴注"
                    value={orderForm.route}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, route: e.target.value }))}
                  />
                </div>
                )}
                {showFreqField && !showDoseField && (
                <div>
                  <label className="text-xs text-slate-500">执行频次</label>
                  <select
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    value={orderForm.frequency}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, frequency: e.target.value }))}
                  >
                    <option value="">请选择频次</option>
                    {['每日1次(QD)', '每日2次(BID)', '每日3次(TID)', '每日4次(QID)', '每晚1次(QN)', '必要时(PRN)', '每周1次(QW)'].map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                )}
                {showFreqField && !showDoseField && (
                <div>
                  <label className="text-xs text-slate-500">执行时间</label>
                  <select
                    className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    value={orderForm.timePoint}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, timePoint: e.target.value }))}
                  >
                    <option value="">不指定</option>
                    {['早上', '中午', '晚上', '睡前', '空腹', '餐前', '餐后'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                )}
                {showCourseField && !isDrugOrder && (
                <div>
                  <label className="text-xs text-slate-500">疗程（天）</label>
                  <Input
                    className="mt-1 h-9"
                    inputMode="numeric"
                    placeholder="如 28"
                    value={orderForm.courseDays}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, courseDays: e.target.value }))}
                  />
                </div>
                )}
                {!isDrugOrder && (
                <div>
                  <label className="text-xs text-slate-500">{isNursingOrder ? '数量' : '申请次数'}</label>
                  <div className="mt-1 flex gap-1.5">
                    <Input
                      className="h-9"
                      inputMode="decimal"
                      placeholder="1"
                      value={orderForm.quantity}
                      onChange={(e) => setOrderForm((prev) => ({ ...prev, quantity: e.target.value }))}
                    />
                    <select
                      className="h-9 w-[72px] shrink-0 rounded-md border border-slate-200 bg-white px-1 text-sm text-slate-700"
                      value={orderForm.quantityUnit}
                      onChange={(e) => setOrderForm((prev) => ({ ...prev, quantityUnit: e.target.value }))}
                    >
                      {(isNursingOrder ? ['盒', '支', '瓶', '袋', '片', '粒', '次'] : ['次', '项']).map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>
                )}
                <div>
                  <label className="text-xs text-slate-500">{isDrugOrder ? '单价（元/盒，自动折算每片）' : '单价（元）'}</label>
                  <Input
                    className="mt-1 h-9"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="选择项目后自动带出"
                    value={orderForm.price}
                    onChange={(e) => setOrderForm((prev) => ({ ...prev, price: e.target.value }))}
                  />
                </div>
              </div>

              <div className="rounded-md bg-slate-50 px-3 py-2 text-[12px] leading-[1.7] text-slate-600">
                <span className="font-medium text-slate-700">将写入：</span>
                {isDrugOrder ? (
                  <>
                    {orderForm.usageMode === 'interval'
                      ? `剂量 ${[orderForm.morningDose && `早${orderForm.morningDose}${orderForm.doseUnit}`, orderForm.noonDose && `中${orderForm.noonDose}${orderForm.doseUnit}`, orderForm.eveningDose && `晚${orderForm.eveningDose}${orderForm.doseUnit}`, orderForm.bedtimeDose && `睡前${orderForm.bedtimeDose}${orderForm.doseUnit}`].filter(Boolean).join('、') || '—'} · 频次 ${orderForm.frequencyTemplate || '分时段给药'}`
                      : `剂量 ${orderForm.dosage || '—'}${orderForm.doseUnit} · 频次 ${orderForm.frequency || '—'}${orderForm.timePoint ? ` · ${orderForm.timePoint}` : ''}`}
                    {orderForm.usage ? ` · 用法 ${orderForm.usage}` : ''}
                    {(() => {
                      const piece = drugPieceInfo({
                        name: orderForm.name,
                        specification: orderForm.specification,
                        dosage: `${orderForm.dosage || ''}${orderForm.doseUnit}`,
                        frequency: orderForm.frequency,
                        packPrice: Number(orderForm.price) || undefined,
                      });
                      if (!piece) return null;
                      return ` · 折算 ${piece.piecesPerDose}${piece.pieceUnit}/次、${piece.piecesPerDay}${piece.pieceUnit}/天 · ¥${piece.dailyAmount.toFixed(2)}/天`;
                    })()}
                  </>
                ) : showFreqField ? (
                  <>
                    {`执行频次 ${orderForm.frequency || '—'}${orderForm.timePoint ? ` · ${orderForm.timePoint}` : ''}`}
                    {orderForm.courseDays ? ` · 疗程 ${orderForm.courseDays} 天` : ''}
                    {orderForm.quantity ? ` · 数量 ${orderForm.quantity}${orderForm.quantityUnit}` : ''}
                  </>
                ) : (
                  <>
                    {`${orderForm.type} 单次申请 ${orderForm.quantity || '1'}${orderForm.quantityUnit || '次'}${orderForm.name ? `：${orderForm.name}` : ''}`}
                  </>
                )}
              </div>

              {isDrugOrder && (() => {
                const piece = drugPieceInfo({
                  name: orderForm.name,
                  specification: orderForm.specification,
                  dosage: orderForm.dosage ? `${orderForm.dosage}${orderForm.doseUnit}` : '',
                  frequency: orderForm.frequency,
                  packPrice: Number(orderForm.price) || undefined,
                });
                if (!piece) return null;
                const courseDays = Number(orderForm.courseDays) || 0;
                return (
                  <div className="rounded-md bg-teal-50 px-3 py-2 text-[12px] leading-[1.7] text-teal-800">
                    <span className="font-medium">按片计价：</span>
                    ¥{piece.unitPrice.toFixed(2)}/{piece.pieceUnit} × {piece.piecesPerDose}{piece.pieceUnit}/次 × {piece.timesPerDay} 次 = ¥{piece.dailyAmount.toFixed(2)}/天
                    {courseDays > 0 ? `，疗程 ${courseDays} 天合计 ¥${(piece.dailyAmount * courseDays).toFixed(2)}` : ''}
                    <span className="ml-1 text-teal-600">（每盒 {piece.packCount}{piece.pieceUnit}，按整盒价折算出每{piece.pieceUnit}单价；片数可填小数，如 6.5）</span>
                  </div>
                );
              })()}

              <div className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {orderForm.name
                  ? formMatchedPreset
                    ? `已匹配医院预设价：¥${formatMoney(formMatchedPreset.price)}/${formMatchedPreset.unit}；保存后自动计入住院费用与病案首页。${actingIsLongTerm && /每日|每天|每晚|每晨|q\s*d|q\s*n|bid|tid|qid|qd|qn/i.test(orderForm.frequency || '') ? '长期每日医嘱按天累计计费，开嘱当天算 1 天。' : ''}`
                    : `自定义医嘱：将按「${orderForm.type}」类别兜底价自动计价，也可在上方直接改单价。`
                  : '请从左侧项目库点选，或在医嘱内容中输入；单价会自动带出并计入费用合计。'}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOrderFormOpen(false)} disabled={orderFormBusy || orderBatchBusy}>取消</Button>
            <Button onClick={() => void handleSubmitOrders()} disabled={orderFormBusy || orderBatchBusy}>
              {orderFormBusy || orderBatchBusy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              {orderFormPicked.length > 0 ? `开具（已选 ${orderFormPicked.length} 项）` : '开具'}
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
