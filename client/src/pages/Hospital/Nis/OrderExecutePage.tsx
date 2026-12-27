import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Syringe,
  Search,
  CheckCircle,
  Pill,
  Droplets,
  Thermometer,
  Activity,
  Clock,
  AlertTriangle,
  User,
  BedDouble,
  QrCode,
  Filter,
  FileCheck,
  X,
  Eye,
  Stethoscope,
  Salad,
  Microscope,
  AlertCircle,
  RefreshCw,
  Download,
  Printer,
  ChevronDown,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';

import { Popover, PopoverContent, PopoverTrigger } from '@client/src/components/ui/popover';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import type { HisOrder } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printFullHtml } from '@client/src/pages/Hospital/Emr/utils/print-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  listOrders,
  listPatients,
  listInpatients,
  listUsers,
  verifyOrder,
  executeOrder,
  signOrder,
  sendOrderToPharmacy,
  createOrder,
  batchVerifyOrders,
  batchExecuteOrders,
  batchSignOrders,
  signStopOrder,
} from '@client/src/api/his';

const NURSE_NAME = '当班护士';

/* 全站统一院徽地址，打印执行单表头复用 */
const EMBLEM_URL = typeof window !== 'undefined'
  ? new URL(nailongEmblem, window.location.href).href
  : nailongEmblem;

type NurseOption = { name: string; signatureUrl?: string };

/* 工作台本地草稿 id 前缀（与 EmrOrdersPage 一致）；其余视为后端 uuid */
const LOCAL_DRAFT_PREFIX = /^(manual-|ai-|tpl-)/;
const isLocalDraftId = (id: string) => LOCAL_DRAFT_PREFIX.test(String(id));

/* 内置样例医嘱指纹：不进入护士站兜底列表，避免残留演示数据 */
const BUILTIN_SAMPLE_NAMES = ['阿司匹林肠溶片', '硝苯地平控释片', '二级护理', '血常规', '心电图'];

/* 后端患者类型取值不统一（住院/门诊/inpatient/outpatient），下拉分组与徽标统一规范成中文 */
const normalizePatientType = (t?: string): '住院' | '门诊' => {
  const v = String(t || '').toLowerCase();
  return v === 'inpatient' || v === '住院' ? '住院' : '门诊';
};

/* 工作台中文类型 -> 后端医嘱类别枚举（与工作台 TYPE_TO_BACKEND_CATEGORY 对齐） */
const LOCAL_TYPE_TO_CATEGORY: Record<string, HisOrder['orderCategory']> = {
  '药品': 'drug',
  '检查': 'examination',
  '检验': 'examination',
  '治疗': 'treatment',
  '手术': 'treatment',
  '护理': 'nursing',
  '饮食': 'diet',
  '监护': 'monitor',
  '其他': 'monitor',
};

/** 读取浏览器 localStorage 中工作台保存的医嘱草稿（后端未及时同步时的兜底，保证护士站可见） */
function readLocalDraftOrders(): HisOrder[] {
  const out: HisOrder[] = [];
  try {
    const PREFIX = 'emr_workbench_orders_';
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PREFIX)) continue;
      const inpatientId = key.slice(PREFIX.length);
      let parsed: { longTerm?: any[]; temp?: any[] } | null = null;
      try { parsed = JSON.parse(localStorage.getItem(key) || ''); } catch { continue; }
      if (!parsed) continue;
      const rows = [
        ...(parsed.longTerm || []).map((o) => ({ ...o, orderType: 'long-term' as const })),
        ...(parsed.temp || []).map((o) => ({ ...o, orderType: 'temp' as const })),
      ];
      rows.forEach((o, idx) => {
        if (!o || !o.name) return;
        if (BUILTIN_SAMPLE_NAMES.includes(o.name)) return;
        out.push({
          /* 优先用补推后端后回写的 backendId；没有则给一个稳定的本地合成 id，
             保证同一条草稿每次读出来 id 一致，不会每次操作都重新建一条后端医嘱 */
          id: String(o.backendId || o.id || `manual-${inpatientId}-${o.orderType}-${idx}`),
          inpatientId,
          orderType: o.orderType === 'long-term' ? 'long_term' : 'temporary',
          orderCategory: LOCAL_TYPE_TO_CATEGORY[o.type] || 'monitor',
          content: String(o.name || ''),
          dosage: o.dosage && o.dosage !== '-' ? o.dosage : undefined,
          frequency: o.frequency && o.frequency !== '-' ? o.frequency : undefined,
          route: o.route && o.route !== '-' ? o.route : undefined,
          startTime: o.startTime || undefined,
          status: o.status || 'pending',
          doctorName: o.doctor || '乐可',
        });
      });
    }
  } catch { /* 本地存储不可用时忽略兜底 */ }
  return out;
}

/** 本地草稿补推后端成功后，把后端 id 回写到 localStorage，避免同一草稿被反复建单 */
function writeBackDraftId(order: HisOrder, backendId: string) {
  if (!backendId) return;
  try {
    const PREFIX = 'emr_workbench_orders_';
    const targetKey = `${PREFIX}${order.inpatientId}`;
    const raw = localStorage.getItem(targetKey);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { longTerm?: any[]; temp?: any[] };
    const list = (order.orderType === 'long_term' ? parsed.longTerm : parsed.temp) || [];
    let hit = false;
    list.forEach((o: any) => {
      if (!o || o.backendId) return;
      if (String(o.name || '') !== order.content) return;
      if ((o.startTime || undefined) !== (order.startTime || undefined)) return;
      o.backendId = backendId;
      hit = true;
    });
    if (hit) localStorage.setItem(targetKey, JSON.stringify(parsed));
  } catch { /* 本地存储不可用时忽略 */ }
}

/* 时间统一成本地 yyyy-MM-dd HH:mm，避免直接抛 ISO 字符串给护士看 */
const formatDateTime = (v?: string) => {
  if (!v) return '-';
  const d = new Date(v);
  if (!Number.isFinite(d.getTime())) return String(v);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const ORDER_TYPE_LABELS: Record<HisOrder['orderType'], string> = {
  long_term: '长期医嘱',
  temporary: '临时医嘱',
};

const CATEGORY_LABELS: Record<HisOrder['orderCategory'], string> = {
  drug: '药品',
  nursing: '护理',
  diet: '膳食',
  monitor: '监护',
  examination: '检查',
  treatment: '治疗',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '待核对',
  active: '有效中',
  verified: '已核对',
  executed: '已执行',
  stopped: '已停止',
  cancelled: '已作废',
};

/* 执行备注常用短语：护士点一下就填上，避免每次都手打，也统一了交班口径 */
const EXEC_NOTE_PRESETS = ['患者拒服', '餐后服用', '静推 5 分钟', '穿刺一次成功', '患者外出未执行'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  verified: 'bg-blue-100 text-blue-700 border-blue-200',
  executed: 'bg-green-100 text-green-700 border-green-200',
  stopped: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PHARMACY_STATUS_LABELS: Record<string, string> = {
  none: '未发送',
  not_applicable: '不适用',
  pending_dispense: '待发药',
  dispensed: '已发药',
};

const getCategoryIcon = (category: HisOrder['orderCategory']) => {
  switch (category) {
    case 'drug': return <Pill className="w-4 h-4" />;
    case 'nursing': return <Activity className="w-4 h-4" />;
    case 'diet': return <Salad className="w-4 h-4" />;
    case 'monitor': return <Thermometer className="w-4 h-4" />;
    case 'examination': return <Microscope className="w-4 h-4" />;
    case 'treatment': return <Syringe className="w-4 h-4" />;
  }
};

const getCategoryColor = (category: HisOrder['orderCategory']) => {
  switch (category) {
    case 'drug': return 'bg-purple-100 text-purple-600';
    case 'nursing': return 'bg-blue-100 text-blue-600';
    case 'diet': return 'bg-emerald-100 text-emerald-600';
    case 'monitor': return 'bg-amber-100 text-amber-600';
    case 'examination': return 'bg-indigo-100 text-indigo-600';
    case 'treatment': return 'bg-rose-100 text-rose-600';
  }
};

export default function OrderExecutePage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  /* 分页：一页展示 5000 条医嘱，全科医嘱基本一页看完，不再频繁翻页 */
  const navigate = useNavigate();
  const PAGE_SIZE = 5000;
  const [page, setPage] = useState(1);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<HisOrder | null>(null);
  const [executeNote, setExecuteNote] = useState('');
  /* 单条执行确认弹窗：执行中的医嘱 + 提交中状态 */
  const [execTarget, setExecTarget] = useState<HisOrder | null>(null);
  const [execBusy, setExecBusy] = useState(false);
  /* 扫码执行：扫码枪即键盘输入，回车即提交，识别床号/腕带号/患者姓名/医嘱内容 */
  const [scanOpen, setScanOpen] = useState(false);
  /* 扫码一次命中多条时必须让护士自己挑，不能默认取第一条——同床多条待执行极易张冠李戴 */
  const [scanHits, setScanHits] = useState<HisOrder[]>([]);
  const [scanCode, setScanCode] = useState('');
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [patientMap, setPatientMap] = useState<Record<string, { patientName?: string; bedNo?: string; patientType?: '住院' | '门诊' }>>({});
  const [patientItems, setPatientItems] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  /* 范围筛选：与全站一致提供「全部患者 / 全部住院 / 全部门诊」三档 */
  const [scopeFilter, setScopeFilter] = useState<'all' | 'inpatient' | 'outpatient' | 'discharged'>('all');
  /* 加载失败单独记一句原因，空列表要能区分「后端挂了」和「本来就没有医嘱」 */
  const [loadError, setLoadError] = useState('');
  /* 高级筛选：开嘱时间范围 + 只看未签名，展开后才占位 */
  const [advOpen, setAdvOpen] = useState(false);
  const [advRange, setAdvRange] = useState<'all' | 'today' | '3d'>('all');
  const [advUnsignedOnly, setAdvUnsignedOnly] = useState(false);
  /* 列表排序：默认开嘱时间倒序 */
  const [sortBy, setSortBy] = useState<'time_desc' | 'time_asc' | 'bed_asc'>('time_desc');
  /* 记录上一次的医嘱集合，用于自动刷新时判断有没有新开医嘱 */
  const ordersRef = useRef<HisOrder[]>([]);
  const ordersInitedRef = useRef(false);
  /* 最后一次拉取成功时间：让护士知道自动刷新在工作 */
  const [lastRefreshAt, setLastRefreshAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  /* 批量勾选的医嘱 id 集合 */
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  /* 护士名单 + 当前执行护士：医嘱单签名必须落到具体护士，不能用固定占位名 */
  const [nurseOptions, setNurseOptions] = useState<NurseOption[]>([]);
  /* 执行护士默认沿用上一次选的人（localStorage 记忆），没有记忆时默认置顶护士「乐辰」 */
  const LAST_NURSE_KEY = 'his_last_execute_nurse';
  const PINNED_NURSE_NAME = '乐辰';
  const [nursePickerOpen, setNursePickerOpen] = useState(false);
  const [nurseKeyword, setNurseKeyword] = useState('');
  const [activeNurse, setActiveNurse] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_NURSE_KEY) || PINNED_NURSE_NAME;
    } catch {
      return PINNED_NURSE_NAME;
    }
  });
  const listRef = useRef<HTMLDivElement>(null);

  /* 操作成功后把列表滚动回顶部：护士做完一条/一批，新结果直接出现在最上方，不用手动回滚 */
  const scrollListTop = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  };

  const fetchOrders = async (silent = false) => {
    /* 静默刷新（核对/执行/发药后）不切换骨架屏，避免列表 DOM 重建导致滚动位置回到置顶 */
    if (!silent) setLoading(true);
    /* 本地工作台草稿作为兜底：后端成功时与后端合并，后端不可用时单独顶上，避免护士站整页空白 */
    const localDrafts = readLocalDraftOrders();
    try {
      const backend = await listOrders();
      const seen = new Set<string>();
      const merged: HisOrder[] = [];
      [...backend, ...localDrafts].forEach((o) => {
        /* 去重带上患者与开嘱时间：不同患者的同名医嘱、同患者的重复给药医嘱都不能被错误合并 */
        const key = o.id
          ? `id:${o.id}`
          : `${o.inpatientId || ''}::${o.orderType}::${o.content}::${o.startTime || ''}`;
        if (seen.has(key)) return;
        seen.add(key);
        merged.push(o);
      });
      if (ordersInitedRef.current) {
        const prevIds = new Set(ordersRef.current.map((o) => o.id));
        const added = merged.filter((o) => !prevIds.has(o.id)).length;
        if (added > 0) toast.info(`新增 ${added} 条医嘱，请核对`);
      }
      ordersInitedRef.current = true;
      /* 历史数据里的占位执行人「当班护士」不等于真实签名：统一清空，
         让这些医嘱重新进入未签名/可补签列表，避免看起来已签但实际无签名。 */
      setOrders(merged.map((o) => (
        String(o.nurseName || '').trim() === NURSE_NAME
          ? { ...o, nurseName: '', nurseSignatureUrl: undefined }
          : o
      )));
      setLoadError('');
    } catch (err: any) {
      setOrders(localDrafts);
      const msg = err?.response?.data?.error?.message || '加载医嘱列表失败';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      if (!silent) setLoading(false);
      setLastRefreshAt(new Date());
    }
  };

  const fetchPatients = async () => {
    try {
      const r = await listPatients({ pageSize: 500 });
      const m: Record<string, { patientName?: string; bedNo?: string; patientType?: '住院' | '门诊' }> = {};
      const items: Patient[] = (r.items || []).map((p: any) => {
        const type = normalizePatientType(p.patientType);
        const name = p.patientName || p.name || '';
        const inpatientNo = p.inpatientNo || '';
        const outpatientNo = p.outpatientNo || '';
        m[p.id] = { patientName: name, bedNo: p.bedNo, patientType: type };
        return {
          id: p.id,
          patientNo: inpatientNo || outpatientNo || p.patientNo || '',
          inpatientNo,
          outpatientNo,
          name,
          gender: p.gender || '',
          age: p.age != null ? Number(p.age) || 0 : 0,
          phone: p.phone || '',
          idCard: p.idCard || '',
          address: p.address || '',
          department: p.department || '',
          bedNo: p.bedNo || '',
          patientType: type,
          diagnosis: p.diagnosis || '',
        };
      });
      setPatientMap(m);
      setPatientItems(items);
    } catch {
      /* 患者主档接口不可用时退回住院患者列表，保证护士下拉里仍有可执行患者 */
      try {
        const r2 = await listInpatients({ page: 1, pageSize: 300 });
        const rows = (r2 as any)?.items || [];
        const m: Record<string, { patientName?: string; bedNo?: string; patientType?: '住院' | '门诊' }> = {};
        const items: Patient[] = rows.map((p: any) => {
          const name = p.patientName || p.name || '';
          const inpatientNo = p.inpatientNo || '';
          m[p.id] = { patientName: name, bedNo: p.bedNo, patientType: '住院' };
          return {
            id: p.id,
            patientNo: inpatientNo,
            inpatientNo,
            outpatientNo: '',
            name,
            gender: p.gender || '',
            age: p.age != null ? Number(p.age) || 0 : 0,
            phone: p.phone || '',
            idCard: p.idCard || '',
            address: p.address || '',
            department: p.currentDeptName || p.admittingDeptName || '',
            bedNo: p.bedNo || '',
            patientType: '住院',
            diagnosis: p.diagnosis || '',
          };
        });
        setPatientMap(m);
        setPatientItems(items);
      } catch {
        /* 两种患者来源都不可用时不阻断医嘱列表 */
      }
    }
  };

  /* 拉取护士名单：签名落到具体护士（realName / signatureUrl 由后端档案提供） */
  const fetchNurses = async () => {
    try {
      const r = await listUsers({ role: 'nurse' });
      const items = (r as any)?.items || [];
      const list: NurseOption[] = items
        .map((u: any) => ({
          name: String(u.realName || u.real_name || u.name || u.username || '').trim(),
          signatureUrl: u.signatureUrl || u.signature_url || undefined,
        }))
        .filter((n: NurseOption) => n.name && n.name !== NURSE_NAME);
      const dedup = Array.from(new Map(list.map((n) => [n.name, n])).values());
      dedup.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
      /* 置顶护士「乐辰」永远排第一，其余按拼音 */
      const pinnedIdx = dedup.findIndex((n) => n.name === PINNED_NURSE_NAME);
      if (pinnedIdx > 0) {
        const [pinned] = dedup.splice(pinnedIdx, 1);
        dedup.unshift(pinned);
      }
      setNurseOptions(dedup);
    } catch {
      /* 护士档案不可用时不阻断页面，但执行前仍必须手动填写实名护士 */
    }
  };

  useEffect(() => {
    fetchOrders();
    void fetchPatients();
    void fetchNurses();
  }, []);

  /* 记住上一次选择的执行护士：下次打开医嘱执行页自动带出 */
  useEffect(() => {
    const name = String(activeNurse || '').trim();
    if (!name) return;
    try {
      localStorage.setItem(LAST_NURSE_KEY, name);
    } catch { /* 隐私模式忽略 */ }
  }, [activeNurse]);

  /* 医嘱集合变化时同步给 ref，供自动刷新比对新开医嘱 */
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  /* 护士站常驻页面：每 60 秒静默刷新一次，新开医嘱不用手动点 */
  useEffect(() => {
    let tick = 0;
    const timer = window.setInterval(() => {
      void fetchOrders(true);
      /* 每 4 分钟同步一次患者映射，新入院/新转科患者也能被住院/门诊范围正确识别 */
      tick += 1;
      if (tick % 4 === 0) void fetchPatients();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeNurseSignatureUrl = nurseOptions.find((n) => n.name === activeNurse)?.signatureUrl;

  /* 护士上千人，普通下拉既不能搜也卡：改成可输入搜索的浮层列表 */
  const filteredNurseOptions = nurseKeyword.trim()
    ? nurseOptions.filter((n) => n.name.includes(nurseKeyword.trim()))
    : nurseOptions;

  /* 种子/历史医嘱可能缺 status、patientName、bedNo：状态缺省按待核对处理，患者信息按 inpatientId 回患者库补全 */
  /* 患者类型解析：患者映射里没有该患者时用床号兜底，避免「全部住院/全部门诊」把未知类型医嘱整段过滤成空表 */
  const resolveOrderPatientType = (o: HisOrder): '住院' | '门诊' | '' => {
    const mapped = patientMap[o.inpatientId]?.patientType;
    if (mapped) return mapped;
    if (o.bedNo) return '住院';
    return '';
  };

  const normalizedOrders: HisOrder[] = orders.map((o) => ({
    ...o,
    status: (o.status || 'pending') as HisOrder['status'],
    patientName: o.patientName || patientMap[o.inpatientId]?.patientName || '',
    bedNo: o.bedNo || patientMap[o.inpatientId]?.bedNo || '',
  }));

  const isPendingStatus = (status?: string) => !status || status === 'pending' || status === 'active';
  const isDoneStatus = (status?: string) => status === 'verified' || status === 'executed';
  /* Tab 口径与统计卡不同：核对后还没执行的医嘱仍属「待处理」，护士需要在列表里继续执行；
     已执行/已停止/已作废归入「已完成」，避免停在两个 Tab 之外看不见 */
  const isTodoStatus = (status?: string) => !status || status === 'pending' || status === 'active' || status === 'verified';
  const isDoneTabStatus = (status?: string) => status === 'executed' || status === 'stopped' || status === 'cancelled';

  const filtered = normalizedOrders.filter((o) => {
    let matchTab = true;
    if (activeTab === 'pending') matchTab = isTodoStatus(o.status);
    else if (activeTab === 'done') matchTab = isDoneTabStatus(o.status);
    const matchCategory = categoryFilter === 'all' || o.orderCategory === categoryFilter;
    const orderType = resolveOrderPatientType(o);
    const matchScope =
      scopeFilter === 'all'
      || ((scopeFilter === 'inpatient' || scopeFilter === 'discharged') && orderType !== '门诊')
      || (scopeFilter === 'outpatient' && orderType === '门诊');
    const matchPatient = !selectedPatientId || o.inpatientId === selectedPatientId;
    /* 关键词按去空格/忽略大小写匹配，含床号与医嘱内容，避免输入空格或大写英文搜不到 */
    const kw = searchKeyword.trim().toLowerCase();
    const matchKw =
      !kw
      || (o.patientName || '').toLowerCase().includes(kw)
      || (o.content || '').toLowerCase().includes(kw)
      || (o.bedNo || '').toLowerCase().includes(kw)
      || (o.dosage || '').toLowerCase().includes(kw)
      || (o.route || '').toLowerCase().includes(kw)
      || (o.doctorName || '').toLowerCase().includes(kw)
      || String(o.id || '').toLowerCase().includes(kw);
    /* 高级筛选：开嘱时间范围（无开嘱时间的按不匹配处理，避免误放进「今日」）+ 只看未签名 */
    const matchAdvRange = (() => {
      if (advRange === 'all') return true;
      const t = o.startTime ? new Date(o.startTime).getTime() : NaN;
      if (!Number.isFinite(t)) return false;
      const diff = Date.now() - t;
      return advRange === 'today' ? diff < 24 * 3600 * 1000 : diff < 3 * 24 * 3600 * 1000;
    })();
    const matchAdvUnsigned = !advUnsignedOnly || !String(o.nurseName || '').trim();
    /* 选了具体患者时以患者为准，未选时按住院/门诊范围过滤 */
    return matchTab && matchCategory && matchScope && matchPatient && matchKw && matchAdvRange && matchAdvUnsigned;
  }).sort((a, b) => {
    /* 默认按开嘱时间倒序（最新在前），也可切床号升序，避免护士在几十条里自己找 */
    if (sortBy === 'bed_asc') {
      return String(a.bedNo || '').localeCompare(String(b.bedNo || ''), 'zh-CN', { numeric: true });
    }
    const ta = a.startTime ? new Date(a.startTime).getTime() : 0;
    const tb = b.startTime ? new Date(b.startTime).getTime() : 0;
    return sortBy === 'time_asc' ? ta - tb : tb - ta;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pagedOrders = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  /* 一页 5000 条是全量数据，但 DOM 一次性渲染几千行会卡死浏览器、
     连护士下拉都点不动。这里改成分片渲染：先渲染 200 行，滚到底自动续 200 行，
     仍是同一个「页」，只是分批挂到页面上。 */
  const RENDER_CHUNK = 200;
  const [renderLimit, setRenderLimit] = useState(RENDER_CHUNK);
  const visibleOrders = pagedOrders.slice(0, renderLimit);
  const hasMoreToRender = renderLimit < pagedOrders.length;

  /* 筛选条件一变就回到第一页并清空勾选，避免上一屏选中的医嘱被误批量执行 */
  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [activeTab, scopeFilter, selectedPatientId, categoryFilter, searchKeyword, advRange, advUnsignedOnly, sortBy]);

  /* 筛选或翻页后重新从第一片开始渲染 */
  useEffect(() => {
    setRenderLimit(RENDER_CHUNK);
  }, [activeTab, scopeFilter, selectedPatientId, categoryFilter, searchKeyword, advRange, advUnsignedOnly, sortBy, safePage]);

  /* 统计卡与当前范围/患者筛选保持一致，避免顶部数字与列表条数对不上 */
  const scopeOrders = normalizedOrders.filter((o) => {
    /* 选了具体患者时以患者为准，否则按住院/门诊范围统计，保证卡片数字与列表一致 */
    if (selectedPatientId) return o.inpatientId === selectedPatientId;
    const type = resolveOrderPatientType(o);
    if (scopeFilter === 'inpatient' || scopeFilter === 'discharged') return type !== '门诊';
    if (scopeFilter === 'outpatient') return type === '门诊';
    return true;
  });
  const verifiedCount = scopeOrders.filter((o) => o.status === 'verified').length;
  const executedCount = scopeOrders.filter((o) => o.status === 'executed').length;
  const stoppedCount = scopeOrders.filter((o) => o.status === 'stopped').length;
  const todoTabCount = scopeOrders.filter((o) => isTodoStatus(o.status)).length;
  const doneTabCount = scopeOrders.filter((o) => isDoneTabStatus(o.status)).length;

  /* 护理记录须实名：仍是占位「当班护士」或空姓名时，禁止核对/执行/签名 */
  const requireNamedNurse = () => {
    const name = String(activeNurse || '').trim();
    if (!name || name === NURSE_NAME) {
      toast.error('请先在右上角选择执行护士（必须选择具体护士，不能用“当班护士”）');
      return false;
    }
    return true;
  };

  /* 本地工作台草稿尚无后端 id：核对/执行前先补推后端落库，拿到后端 id 再走状态路由；已是后端记录则原样返回 */
  const backendIdCache = useRef<Map<string, string>>(new Map());
  const ensureBackendOrder = async (order: HisOrder): Promise<string> => {
    if (!isLocalDraftId(order.id)) return order.id;
    const cached = backendIdCache.current.get(order.id);
    if (cached) return cached;
    const res = await createOrder({
      inpatientId: order.inpatientId,
      orderType: order.orderType,
      orderCategory: order.orderCategory,
      content: order.content,
      dosage: order.dosage,
      frequency: order.frequency,
      route: order.route,
      doctorName: order.doctorName,
    });
    const backendId = res?.id || order.id;
    /* 缓存 + 回写：同一条草稿只建一次后端记录，避免核对/执行/签名反复生成重复医嘱 */
    if (res?.id) {
      backendIdCache.current.set(order.id, res.id);
      writeBackDraftId(order, res.id);
    }
    return backendId;
  };

  const handleVerify = async (order: HisOrder) => {
    if (!requireNamedNurse()) return;
    try {
      const backendId = await ensureBackendOrder(order);
      await verifyOrder(backendId, activeNurse, activeNurseSignatureUrl);
      toast.success(`已由 ${activeNurse} 核对`);
      void fetchOrders(true);
      scrollListTop();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '核对失败';
      toast.error(msg);
    }
  };

  const handleExecute = async (order: HisOrder) => {
    /* 执行前先弹确认框：可写执行备注（如患者拒服、静推时长），确认后才落库 */
    setExecTarget(order);
    setExecuteNote('');
  };

  const confirmExecute = async () => {
    const order = execTarget;
    if (!order) return;
    if (!requireNamedNurse()) return;
    setExecBusy(true);
    try {
      const backendId = await ensureBackendOrder(order);
      const note = executeNote.trim();
      await executeOrder(backendId, activeNurse, activeNurseSignatureUrl, note || undefined);
      toast.success(note ? `已由 ${activeNurse} 执行，已记录备注` : `已由 ${activeNurse} 执行`);
      setExecTarget(null);
      setExecuteNote('');
      void fetchOrders(true);
      scrollListTop();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '执行失败';
      toast.error(msg);
    } finally {
      setExecBusy(false);
    }
  };

  const handleSendToPharmacy = async (order: HisOrder) => {
    try {
      /* 本地草稿无后端 id：先补推落库，否则发药接口必然失败 */
      const backendId = await ensureBackendOrder(order);
      await sendOrderToPharmacy(backendId);
      toast.success('已发送至药房');
      void fetchOrders(true);
      scrollListTop();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || '发送药房失败';
      toast.error(msg);
    }
  };

  /* ===== 批量勾选 / 批量操作 ===== */
  const toggleSelect = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id); else next.delete(id);
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  /* 医嘱状态判定（必须定义在使用处之前，否则列表非空时会触发 TDZ 报错） */
  const canVerify = (order: HisOrder) =>
    !order.status || order.status === 'pending' || order.status === 'active';

  const canExecute = (order: HisOrder) =>
    order.status === 'verified';

  const canSendToPharmacy = (order: HisOrder) =>
    order.orderCategory === 'drug' &&
    (order.status === 'verified' || order.status === 'executed') &&
    (!order.pharmacyStatus || order.pharmacyStatus === 'none' || order.pharmacyStatus === 'not_applicable');

  /* 当前页可被勾选的医嘱（存在可执行动作） */
  const selectableOrders = pagedOrders.filter(
    (o) => canVerify(o) || canExecute(o) || canSendToPharmacy(o),
  );
  const selectableIds = selectableOrders.map((o) => o.id);
  const allSelected =
    selectableIds.length > 0 && selectableIds.every((id) => selectedIds.has(id));

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      selectableIds.forEach((id) => { if (checked) next.add(id); else next.delete(id); });
      return next;
    });
  };

  /* 批量执行一组同类动作，逐条调用现有单条接口；成功/失败分别汇总提示 */
  const runBatch = async (
    targets: HisOrder[],
    action: (order: HisOrder) => Promise<void>,
    successLabel: string,
  ) => {
    if (targets.length === 0) {
      toast.info('当前勾选的医嘱无可执行操作');
      return;
    }
    let ok = 0;
    const failed: string[] = [];
    for (const order of targets) {
      try {
        await action(order);
        ok += 1;
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err?.message || '失败';
        failed.push(`${order.content}：${msg}`);
      }
    }
    if (ok > 0) toast.success(`已${successLabel} ${ok} 条`);
    if (failed.length > 0) toast.error(`${failed.length} 条失败：${failed.slice(0, 2).join('；')}`);
    clearSelection();
    void fetchOrders(true);
    scrollListTop();
  };

  /* 批量操作先弹确认：一次动多名患者的医嘱，必须让护士看清条数再落库 */
  const [batchConfirm, setBatchConfirm] = useState<{ action: 'verify' | 'execute' | 'pharmacy' | 'sign'; count: number } | null>(null);
  const BATCH_ACTION_TEXT: Record<'verify' | 'execute' | 'pharmacy' | 'sign', { title: string; desc: string; ok: string }> = {
    verify: { title: '批量核对医嘱', desc: '将把勾选的医嘱标记为「已核对」，核对人记为你当前选择的护士。', ok: '确认核对' },
    execute: { title: '批量执行医嘱', desc: '将对勾选的医嘱登记执行时间与执行护士，执行后不可撤销。', ok: '确认执行' },
    pharmacy: { title: '批量发送药房', desc: '将把勾选的药品医嘱推送至住院药房备药。', ok: '确认发送' },
    sign: { title: '批量补签名', desc: '将为当前列表所有未签名医嘱补签当前护士签名（不改动医嘱状态）。', ok: '确认签名' },
  };

  const askBatch = (action: 'verify' | 'execute' | 'pharmacy' | 'sign', count: number) => {
    if (count === 0) {
      toast.info('没有符合条件的医嘱');
      return;
    }
    if (action !== 'pharmacy' && !requireNamedNurse()) return;
    setBatchConfirm({ action, count });
  };

  const runConfirmedBatch = () => {
    const action = batchConfirm?.action;
    setBatchConfirm(null);
    if (!action) return;
    if (action === 'verify') void batchVerify();
    else if (action === 'execute') void batchExecute();
    else if (action === 'pharmacy') void batchSendToPharmacy();
    else void batchSign();
  };

  const askBatchVerify = () => askBatch('verify', filtered.filter((o) => selectedIds.has(o.id) && canVerify(o)).length);
  const askBatchExecute = () => askBatch('execute', filtered.filter((o) => selectedIds.has(o.id) && canExecute(o)).length);
  const askBatchPharmacy = () => askBatch('pharmacy', filtered.filter((o) => selectedIds.has(o.id) && canSendToPharmacy(o)).length);
  const askBatchSign = () => askBatch('sign', unsignedCount);

  /* 勾选几百上千条时逐条打接口会慢到像没生效：草稿先并发补推落库，再按批提交后端一次改多行 */
  const BATCH_SUBMIT_SIZE = 500;
  const DRAFT_CONCURRENCY = 8;

  const runBatchAction = async (
    targets: HisOrder[],
    action: 'verify' | 'execute' | 'sign',
    successLabel: string,
  ) => {
    if (targets.length === 0) {
      toast.info('当前勾选的医嘱无可执行操作');
      return;
    }
    if (!requireNamedNurse()) return;
    const loadingId = toast.loading(`正在${successLabel} ${targets.length} 条医嘱，请稍候…`);
    try {
      const ids: string[] = [];
      let draftFailed = 0;
      for (let i = 0; i < targets.length; i += DRAFT_CONCURRENCY) {
        const slice = targets.slice(i, i + DRAFT_CONCURRENCY);
        const resolved = await Promise.all(
          slice.map(async (order) => {
            try {
              return await ensureBackendOrder(order);
            } catch {
              draftFailed += 1;
              return '';
            }
          }),
        );
        resolved.forEach((id) => { if (id) ids.push(id); });
      }

      const submit = action === 'verify'
        ? batchVerifyOrders
        : action === 'execute' ? batchExecuteOrders : batchSignOrders;
      let updated = 0;
      let missing = 0;
      for (let i = 0; i < ids.length; i += BATCH_SUBMIT_SIZE) {
        const chunk = ids.slice(i, i + BATCH_SUBMIT_SIZE);
        const res = await submit(chunk, activeNurse, activeNurseSignatureUrl);
        updated += Number(res?.updated || 0);
        missing += Number(res?.missing || 0);
      }

      toast.dismiss(loadingId);
      if (updated > 0) toast.success(`已${successLabel} ${updated} 条医嘱`);
      if (missing + draftFailed > 0) {
        toast.warning(`${missing + draftFailed} 条未处理（可能已被删除或状态不允许）`);
      }
      if (updated === 0 && missing + draftFailed === 0) toast.info('没有需要处理的医嘱');
      clearSelection();
      void fetchOrders(true);
      scrollListTop();
    } catch (err: any) {
      toast.dismiss(loadingId);
      const msg = err?.response?.data?.message || err?.message || `${successLabel}失败`;
      toast.error(msg);
    }
  };

  const batchVerify = () => runBatchAction(
    filtered.filter((o) => selectedIds.has(o.id) && canVerify(o)),
    'verify',
    '核对',
  );

  const batchExecute = () => runBatchAction(
    filtered.filter((o) => selectedIds.has(o.id) && canExecute(o)),
    'execute',
    '执行',
  );

  /* 一键签名：给当前列表里所有缺护士签名的医嘱补签当前护士（不改动医嘱状态） */
  const batchSign = () => runBatchAction(
    filtered.filter((o) => !String(o.nurseName || '').trim()),
    'sign',
    '签名',
  );
  const unsignedCount = filtered.filter((o) => !String(o.nurseName || '').trim()).length;

  const batchSendToPharmacy = () =>
    runBatch(
      filtered.filter((o) => selectedIds.has(o.id) && canSendToPharmacy(o)),
      async (o) => {
        const backendId = await ensureBackendOrder(o);
        await sendOrderToPharmacy(backendId);
      },
      '发送药房',
    );

  /* 护士补签停嘱签名：医生在医嘱单上停嘱后，护士在这里补签，打印「停止-护士签名」才有名字 */
  const handleSignStop = async (order: HisOrder) => {
    if (!requireNamedNurse()) return;
    try {
      await signStopOrder(order.id, activeNurse, activeNurseSignatureUrl);
      toast.success('停嘱签名已完成');
      void fetchOrders(true);
    } catch {
      toast.error('停嘱签名失败，请稍后重试');
    }
  };

  const handleView = (order: HisOrder) => {
    setSelectedOrder(order);
    setShowDetail(true);
  };

  const handleScanCode = () => {
    setScanOpen(true);
    setScanCode('');
    setScanHits([]);
  };

  /* 扫码/扫码枪录入后匹配医嘱：床号、患者姓名、医嘱内容、或医嘱 id（腕带码可直接绑 id） */
  const submitScan = () => {
    const code = scanCode.trim();
    if (!code) return;
    const lower = code.toLowerCase();
    const hits = normalizedOrders.filter((o) =>
      String(o.bedNo || '').toLowerCase() === lower
      || String(o.patientName || '').toLowerCase() === lower
      || String(o.id || '').toLowerCase() === lower
      || String(o.content || '').toLowerCase().includes(lower),
    );
    if (hits.length === 0) {
      toast.error(`未匹配到「${code}」的医嘱，请核对床号/腕带码`);
      return;
    }
    const pending = hits.filter((o) => canExecute(o) || !o.status || o.status === 'pending' || o.status === 'active');
    const ordered = [...pending, ...hits.filter((o) => !pending.includes(o))];
    /* 命中多条先列候选，让护士按床号+医嘱内容自己确认，避免默认取第一条点错人 */
    if (ordered.length > 1) {
      setScanHits(ordered.slice(0, 10));
      toast.info(`匹配到 ${ordered.length} 条医嘱，请选择要处理的一条`);
      return;
    }
    applyScanTarget(ordered[0]);
  };

  /* 选中某条扫码结果后的统一动作：定位患者并打开执行确认或详情 */
  const applyScanTarget = (targetOrder: HisOrder) => {
    setScanOpen(false);
    setScanCode('');
    setScanHits([]);
    setScopeFilter('all');
    setSelectedPatientId(targetOrder.inpatientId);
    if (canExecute(targetOrder)) {
      setExecTarget(targetOrder);
      setExecuteNote('');
    } else {
      setSelectedOrder(targetOrder);
      setShowDetail(true);
      toast.info('该医嘱当前不可执行，已为你打开详情');
    }
  };

  const handleAdvancedFilter = () => {
    setAdvOpen((v) => !v);
  };

  /* 导出当前筛选结果为 CSV，护士长可直接拿去统计/交接班 */
  const exportCsv = () => {
    const headers = ['患者', '床号', '医嘱内容', '剂量', '频次', '途径', '类型', '状态', '开嘱时间', '执行护士', '执行时间', '备注'];
    const rows = filtered.map((o) => [
      o.patientName || '',
      o.bedNo || '',
      o.content || '',
      o.dosage || '',
      o.frequency || '',
      o.route || '',
      ORDER_TYPE_LABELS[o.orderType] || o.orderType,
      STATUS_LABELS[o.status] || o.status,
      formatDateTime(o.startTime || o.createdAt),
      o.nurseName || '',
      formatDateTime(o.executedAt),
      o.remark || '',
    ]);
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    const scopeLabel = scopeFilter === 'all' ? '全部患者' : scopeFilter === 'inpatient' ? '住院' : scopeFilter === 'discharged' ? '出院' : '门诊';
    a.href = url;
    a.download = `医嘱执行单_${scopeLabel}_${stamp}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条医嘱`);
  };

  /* 打印 A4 医嘱执行单：沿用全站统一院徽表头，护士可直接打印签字核对 */
  const printExecutionSheet = () => {
    if (filtered.length === 0) return;
    const scopeText = scopeFilter === 'all' ? '全部患者' : scopeFilter === 'inpatient' ? '住院患者' : scopeFilter === 'discharged' ? '出院患者' : '门诊患者';
    /* 选了具体患者时，执行单抬头直接写患者/床号/科室/住院号，便于按人打印装订 */
    const selPatient = selectedPatientId ? patientItems.find((p) => p.id === selectedPatientId) : undefined;
    const patientNo = selPatient ? (selPatient.inpatientNo || selPatient.patientNo || '') : '';
    const patientLine = selPatient
      ? [selPatient.name, selPatient.bedNo ? `${selPatient.bedNo} 床` : '', selPatient.department, patientNo ? `住院号 ${patientNo}` : '']
        .filter(Boolean)
        .join(' · ')
      : '';
    const executedCount = filtered.filter((o) => o.status === 'executed').length;
    const rows: string[] = [];
    for (let i = 0; i < filtered.length; i += 1) {
      const o = filtered[i];
      rows.push(
        '<tr>'
        + `<td style="text-align:center">${i + 1}</td>`
        + `<td style="text-align:center">${o.bedNo || '-'}</td>`
        + `<td>${o.patientName || '-'}</td>`
        + `<td>${o.content || '-'}</td>`
        + `<td style="text-align:center">${o.dosage || '-'}</td>`
        + `<td style="text-align:center">${o.frequency || '-'}</td>`
        + `<td style="text-align:center">${o.route || '-'}</td>`
        + `<td style="text-align:center">${STATUS_LABELS[o.status] || o.status}</td>`
        + `<td style="text-align:center">${formatDateTime(o.startTime || o.createdAt)}</td>`
        + `<td style="text-align:center">${formatDateTime(o.executedAt)}</td>`
        + `<td style="text-align:center">${o.nurseName || ''}</td>`
        + `<td>${o.remark || ''}</td>`
        + '</tr>',
      );
    }
    const headerHtml = buildPrintHeaderHtml({ emblemUrl: EMBLEM_URL, title: '医 嘱 执 行 单' });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>医嘱执行单</title><style>
@page { size: A4 portrait; margin: 14mm 10mm 14mm 10mm; }
${PRINT_HEADER_CSS}
body { font-family: "SimSun","宋体",serif; font-size: 10pt; color: #1a1a1a; margin: 0; }
.exec-meta { display: flex; justify-content: space-between; font-size: 9pt; color: #334155; margin: 6px 0 8px 0; }
.exec-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 9pt; }
.exec-table th, .exec-table td { border: 1px solid #333; padding: 4px 4px; vertical-align: middle; }
.exec-table th { text-align: center; font-weight: bold; }
.exec-table td { word-break: break-all; line-height: 1.35; }
.exec-footer { display: flex; justify-content: space-between; margin-top: 18px; font-size: 10pt; }
</style></head><body>
${headerHtml}
<div class="exec-meta"><span>${patientLine ? `患者：${patientLine}` : `范围：${scopeText}`}</span><span>共 ${filtered.length} 条 · 已执行 ${executedCount} 条</span></div>
<table class="exec-table">
<colgroup><col style="width:4%"/><col style="width:5%"/><col style="width:8%"/><col style="width:20%"/><col style="width:8%"/><col style="width:7%"/><col style="width:7%"/><col style="width:7%"/><col style="width:10%"/><col style="width:10%"/><col style="width:5%"/><col style="width:9%"/></colgroup>
<thead><tr><th>序号</th><th>床号</th><th>患者</th><th>医嘱内容</th><th>剂量</th><th>频次</th><th>途径</th><th>状态</th><th>开嘱时间</th><th>执行时间</th><th>护士</th><th>备注</th></tr></thead>
<tbody>${rows.join('')}</tbody>
</table>
<div class="exec-footer"><span>执行护士签名：____________</span><span>核对护士签名：____________</span><span>打印时间：${formatDateTime(new Date().toISOString())}</span></div>
</body></html>`;
    printFullHtml(html, '医嘱执行单');
  };

  /* 详情里的护士签名：后端医嘱表暂无签名图字段，用当前护士档案里的签名图按姓名兜底 */
  const detailSignatureUrl = selectedOrder
    ? (selectedOrder.nurseSignatureUrl || nurseOptions.find((n) => n.name === (selectedOrder.nurseName || ''))?.signatureUrl)
    : undefined;

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">医嘱执行</h1>
            <p className="text-sm text-slate-500">护士站医嘱核对 · 执行 · 发药</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 h-9 px-2 rounded-lg border border-slate-200 bg-white">
            <User className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-500 whitespace-nowrap">执行护士</span>
            {nurseOptions.length > 0 ? (
              <Popover open={nursePickerOpen} onOpenChange={(v) => { setNursePickerOpen(v); if (!v) setNurseKeyword(''); }}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="h-7 w-[120px] px-1 text-sm text-left text-slate-700 flex items-center justify-between gap-1 rounded hover:bg-slate-50"
                  >
                    <span className="truncate">{activeNurse || '选择护士'}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 p-0">
                  <div className="p-2 border-b border-slate-100">
                    <Input
                      autoFocus
                      value={nurseKeyword}
                      onChange={(e) => setNurseKeyword(e.target.value)}
                      placeholder="输入姓名搜索护士"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {filteredNurseOptions.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-400">没有匹配的护士</div>
                    ) : (
                      filteredNurseOptions.map((n) => (
                        <button
                          key={n.name}
                          type="button"
                          onClick={() => { setActiveNurse(n.name); setNursePickerOpen(false); setNurseKeyword(''); }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-sm text-left hover:bg-slate-100 ${n.name === activeNurse ? 'text-blue-600 font-medium' : 'text-slate-700'}`}
                        >
                          <span className="truncate">{n.name}</span>
                          {n.name === activeNurse && <Check className="w-3.5 h-3.5" />}
                        </button>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <Input
                value={activeNurse}
                onChange={(e) => setActiveNurse(e.target.value)}
                placeholder="输入护士姓名"
                className="h-7 w-[120px] border-0 shadow-none px-1 text-sm text-slate-700"
              />
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => void fetchOrders()}>
            <Clock className="w-4 h-4 mr-1" />
            刷新
          </Button>
          <Button variant="outline" size="sm" onClick={handleScanCode}>
            <QrCode className="w-4 h-4 mr-1" />
            扫码执行
          </Button>
        </div>
      </div>

      {/* 后端不可用提示：此时列表是本地工作台草稿，必须让护士知道数据来源 */}
      {loadError && orders.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1">
            医嘱后端暂时不可用（{loadError}），当前列表显示本地工作台草稿 {orders.length} 条，核对/执行时会自动补推落库；恢复后点「重新加载」同步后端数据。
          </span>
          <Button variant="outline" size="sm" className="h-7 text-xs shrink-0" onClick={() => void fetchOrders()}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> 重新加载
          </Button>
        </div>
      )}

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-3" data-ai-section-type="card-stat">
        <Card
          className="overflow-hidden cursor-pointer hover:border-blue-300 transition-colors"
          onClick={() => setActiveTab('pending')}
          title="点击查看待处理医嘱（含已核对未执行）"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{todoTabCount}</div>
              <div className="text-sm text-slate-500">待处理</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card
          className="overflow-hidden cursor-pointer hover:border-blue-300 transition-colors"
          onClick={() => setActiveTab('pending')}
          title="点击查看已核对医嘱（在「待处理」里继续执行）"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{verifiedCount}</div>
              <div className="text-sm text-slate-500">已核对</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card
          className="overflow-hidden cursor-pointer hover:border-blue-300 transition-colors"
          onClick={() => setActiveTab('done')}
          title="点击查看已执行医嘱"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-emerald-600">{executedCount}</div>
              <div className="text-sm text-slate-500">已执行</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card
          className="overflow-hidden cursor-pointer hover:border-blue-300 transition-colors"
          onClick={() => setActiveTab('done')}
          title="点击查看已停止医嘱"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-600">{stoppedCount}</div>
              <div className="text-sm text-slate-500">已停止</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          {/* 范围三档：与全站一致的全部患者 / 全部住院 / 全部门诊 */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shrink-0">
            {([
              { key: 'all', label: '全部患者' },
              { key: 'inpatient', label: '全部住院' },
              { key: 'outpatient', label: '全部门诊' },
              { key: 'discharged', label: '全部出院' },
            ] as const).map((it) => (
              <button
                key={it.key}
                type="button"
                className={`h-8 px-3 text-xs rounded-md transition-colors ${
                  scopeFilter === it.key
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                onClick={() => {
                  setScopeFilter(it.key);
                  setSelectedPatientId('');
                }}
              >
                {it.label}
              </button>
            ))}
          </div>
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者/床号/医嘱内容/剂量/用法"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
            <PatientSelect
              items={patientItems}
              value={selectedPatientId}
              onChange={(p) => {
                /* 选了具体患者就回到「全部患者」范围，避免患者与住院/门诊范围互相打架导致空列表 */
                setSelectedPatientId(p.id);
                setScopeFilter('all');
              }}
              placeholder="全部患者 / 选择患者"
              patientType="all"
              typeFilter={scopeFilter}
              onTypeFilterChange={(t) => {
                /* 下拉内三档与列表范围联动，避免两套筛选互相打架 */
                setScopeFilter(t);
                setSelectedPatientId('');
              }}
              width="100%"
            />
            {selectedPatientId && (
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-2 shrink-0 text-slate-400 hover:text-red-500"
                onClick={() => setSelectedPatientId('')}
                title="清除患者筛选，查看全部"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {[
              { key: 'all', label: '全部' },
              { key: 'drug', label: '药品' },
              { key: 'nursing', label: '护理' },
              { key: 'examination', label: '检查' },
              { key: 'treatment', label: '治疗' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setCategoryFilter(item.key)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  categoryFilter === item.key
                    ? 'bg-white text-blue-600 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-9 ml-auto"
            disabled={filtered.length === 0}
            onClick={printExecutionSheet}
            title="打印当前筛选结果为 A4 医嘱执行单"
          >
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            disabled={filtered.length === 0}
            onClick={exportCsv}
            title="导出当前筛选结果为 CSV"
          >
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button
            variant={advOpen || advRange !== 'all' || advUnsignedOnly ? 'default' : 'outline'}
            size="sm"
            className="h-9"
            onClick={handleAdvancedFilter}
          >
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
            {(advRange !== 'all' || advUnsignedOnly) && (
              <span className="ml-1 text-xs">
                {[advRange !== 'all' ? '时间' : '', advUnsignedOnly ? '未签名' : ''].filter(Boolean).join('/')}
              </span>
            )}
          </Button>
          {advOpen && (
            <div className="basis-full flex items-center gap-4 pt-2 mt-1 border-t border-slate-100 flex-wrap">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                开嘱时间
                <div className="flex items-center rounded-md border border-slate-200 bg-white p-0.5 ml-1">
                  {([
                    { key: 'all', label: '全部' },
                    { key: 'today', label: '今日' },
                    { key: '3d', label: '近3日' },
                  ] as const).map((it) => (
                    <button
                      key={it.key}
                      type="button"
                      className={`h-7 px-2.5 text-xs rounded transition-colors ${
                        advRange === it.key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                      onClick={() => setAdvRange(it.key)}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 accent-blue-600"
                  checked={advUnsignedOnly}
                  onChange={(e) => setAdvUnsignedOnly(e.target.checked)}
                />
                只看未签名
              </label>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-slate-500"
                onClick={() => {
                  setAdvRange('all');
                  setAdvUnsignedOnly(false);
                }}
              >
                重置条件
              </Button>
              <span className="text-xs text-slate-400 ml-auto">当前命中 {filtered.length} 条</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 医嘱列表 */}
      <Card ref={listRef} className="overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <CardHeader className="py-2 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <TabsList className="w-auto">
              <TabsTrigger value="pending" className="text-sm">
                待处理
                <Badge variant="secondary" className="ml-1.5 text-xs">{todoTabCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="done" className="text-sm">
                已完成
                <Badge variant="secondary" className="ml-1.5 text-xs">
                  {doneTabCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="all" className="text-sm">全部</TabsTrigger>
            </TabsList>
            <CardTitle className="text-sm text-slate-500 font-normal flex items-center gap-2">
              <span>共 {filtered.length} 条</span>
              {lastRefreshAt && (
                <span className="text-[11px] text-slate-400">
                  更新 {lastRefreshAt.toLocaleTimeString('zh-CN', { hour12: false })}
                </span>
              )}
            </CardTitle>
          </CardHeader>

          {/* 批量操作条 */}
          <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-200 bg-slate-50/60 flex-wrap">
            <label className="flex items-center gap-2 text-xs text-slate-600 select-none">
              <input
                type="checkbox"
                className="w-4 h-4 accent-blue-600 rounded"
                checked={allSelected}
                onChange={(e) => toggleSelectAll(e.target.checked)}
              />
              全选本页可操作医嘱
            </label>
            <span className="text-xs text-slate-400">已选 {selectedIds.size} 条</span>
            <div className="flex items-center gap-2 ml-auto">
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={askBatchVerify} disabled={selectedIds.size === 0}>
                一键核对
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={askBatchExecute} disabled={selectedIds.size === 0}>
                一键执行
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={askBatchPharmacy} disabled={selectedIds.size === 0}>
                一键发送药房
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                onClick={askBatchSign}
                disabled={unsignedCount === 0}
                title={`对当前列表 ${unsignedCount} 条未签名医嘱补签「${activeNurse}」`}
              >
                一键签名{unsignedCount > 0 ? `（${unsignedCount}）` : ''}
              </Button>
              {selectedIds.size > 0 && (
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={clearSelection}>
                  取消选择
                </Button>
              )}
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="w-10 px-2 py-2.5 text-center text-xs font-medium text-slate-500">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-blue-600 rounded align-middle"
                        checked={allSelected}
                        disabled={selectableIds.length === 0}
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                        title="全选当前可操作医嘱"
                      />
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类别</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">患者</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">床号</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">医嘱内容</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">类型</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">频次</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 hover:text-slate-700"
                        onClick={() => setSortBy((v) => (v === 'time_desc' ? 'time_asc' : 'time_desc'))}
                        title="点击切换开嘱时间排序"
                      >
                        开嘱时间
                        <span className="text-[10px] text-slate-400">{sortBy === 'time_asc' ? '↑' : '↓'}</span>
                      </button>
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 hover:text-slate-700"
                        onClick={() => setSortBy('bed_asc')}
                        title="按床号升序"
                      >
                        状态{sortBy === 'bed_asc' ? <span className="text-[10px] text-slate-400">床↑</span> : null}
                      </button>
                    </th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                        <div className="animate-pulse">加载中...</div>
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                        {loadError ? (
                          <>
                            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-400" />
                            <div className="text-red-500 mb-1">医嘱数据加载失败：{loadError}</div>
                            <div className="text-xs text-slate-400 mb-3">后端暂时不可用，可稍后重试；本地工作台草稿仍会显示</div>
                            <Button variant="outline" size="sm" onClick={() => void fetchOrders()}>
                              <RefreshCw className="w-3.5 h-3.5 mr-1" /> 重新加载
                            </Button>
                          </>
                        ) : orders.length === 0 ? (
                          <>
                            <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <div className="mb-1">暂无医嘱数据</div>
                            <div className="text-xs text-slate-400 mb-3">医师工作台开具医嘱后，这里会自动同步出现</div>
                            <div className="flex items-center justify-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => void fetchOrders()}>
                                <RefreshCw className="w-3.5 h-3.5 mr-1" /> 重新加载
                              </Button>
                              <Button size="sm" onClick={() => navigate('/hospital/emr/orders')}>
                                <Stethoscope className="w-3.5 h-3.5 mr-1" /> 去医师工作台开嘱
                              </Button>
                            </div>
                          </>
                        ) : (
                          <>
                            <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <div className="mb-1">当前筛选条件下没有医嘱</div>
                            <div className="text-xs text-slate-400 mb-3">共 {orders.length} 条医嘱，换个范围或患者再看</div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setScopeFilter('all');
                                setSelectedPatientId('');
                                setCategoryFilter('all');
                                setSearchKeyword('');
                                setActiveTab('pending');
                                setAdvRange('all');
                                setAdvUnsignedOnly(false);
                              }}
                            >
                              清空筛选
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ) : (
                    visibleOrders.map((order) => {
                      const selectable = canVerify(order) || canExecute(order) || canSendToPharmacy(order);
                      return (
                      <tr
                        key={order.id}
                        className={`hover:bg-slate-50 ${selectedIds.has(order.id) ? 'bg-blue-50/60' : ''}`}
                        onClick={(e) => {
                          /* 点击行空白处也可勾选，方便连续多选；按钮/链接点击不触发 */
                          const target = e.target as HTMLElement;
                          if (target.closest('button') || target.closest('a') || target.closest('input')) return;
                          if (!selectable) return;
                          toggleSelect(order.id, !selectedIds.has(order.id));
                        }}
                      >
                        <td className="px-2 py-3 text-center">
                          {selectable && (
                            <input
                              type="checkbox"
                              className="w-4 h-4 accent-blue-600 rounded align-middle"
                              checked={selectedIds.has(order.id)}
                              onChange={(e) => toggleSelect(order.id, e.target.checked)}
                            />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center ${getCategoryColor(order.orderCategory)}`}>
                            {getCategoryIcon(order.orderCategory)}
                          </div>
                          <div className="text-xs text-slate-400 text-center mt-0.5">
                            {CATEGORY_LABELS[order.orderCategory]}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="font-medium text-slate-800">{order.patientName || '-'}</div>
                            {order.orderUrgency === 'stat' && (
                              <Badge variant="destructive" className="text-xs">急</Badge>
                            )}
                            {isLocalDraftId(order.id) && (
                              <Badge variant="secondary" className="text-[10px] text-amber-700 bg-amber-100" title="来自医师工作台本地草稿，核对/执行时会自动落库">
                                本地
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-1 text-slate-600">
                            <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                            {order.bedNo || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.content}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">
                            {ORDER_TYPE_LABELS[order.orderType]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{order.frequency || '-'}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(order.startTime || order.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`text-xs border ${STATUS_COLORS[order.status] || ''}`}
                          >
                            {STATUS_LABELS[order.status] || order.status}
                          </Badge>
                          {order.nurseName && (
                            <div className="text-[10px] text-slate-400 mt-0.5">{order.nurseName}</div>
                          )}
                          {/* 医生停嘱后，护士站这里要能看到停嘱医生与停嘱时间 */}
                          {((order as any).stopDoctor || ((order as any).doctor && order.status === 'stopped')) && (
                            <div className="text-[10px] text-rose-500 mt-0.5">
                              停嘱：{(order as any).stopDoctor || (order as any).doctor}
                              {(order as any).stopTime ? ` ${formatDateTime((order as any).stopTime)}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canVerify(order) && (
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs"
                                onClick={() => handleVerify(order)}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                核对
                              </Button>
                            )}
                            {canExecute(order) && (
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs"
                                onClick={() => handleExecute(order)}
                              >
                                <Syringe className="w-3 h-3 mr-1" />
                                执行
                              </Button>
                            )}
                            {canSendToPharmacy(order) && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => handleSendToPharmacy(order)}
                              >
                                <Pill className="w-3 h-3 mr-1" />
                                发送药房
                              </Button>
                            )}

                            <button
                              className="text-sm text-slate-500 hover:text-slate-600 inline-flex items-center gap-1"
                              onClick={() => handleView(order)}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              详情
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {/* 分片渲染进度：一页 5000 条仍是一页，只把 DOM 分批挂载，避免整页卡死 */}
            {hasMoreToRender && (
              <div className="flex items-center justify-center gap-3 px-4 py-2 border-t border-slate-200 bg-slate-50/60 text-xs text-slate-600">
                <span>已显示 {visibleOrders.length}/{pagedOrders.length} 条</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => setRenderLimit((n) => n + RENDER_CHUNK)}
                >
                  继续加载 {RENDER_CHUNK} 条
                </Button>
              </div>
            )}
            {/* 分页：只在超过一页时出现，避免空列表还占一行 */}
            {filtered.length > PAGE_SIZE && (
              <div className="flex items-center justify-between px-4 py-2 border-t border-slate-200 bg-slate-50/60 text-xs text-slate-600">
                <span>
                  第 {safePage}/{pageCount} 页 · 本页 {pagedOrders.length} 条 · 共 {filtered.length} 条
                </span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-7 text-xs" disabled={safePage <= 1} onClick={() => setPage(1)}>
                    首页
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                    上一页
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>
                    下一页
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" disabled={safePage >= pageCount} onClick={() => setPage(pageCount)}>
                    末页
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Card>

      {/* 医嘱详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>医嘱详情</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getCategoryColor(selectedOrder.orderCategory)}`}>
                    {getCategoryIcon(selectedOrder.orderCategory)}
                  </div>
                  <div>
                    <div className="font-medium text-slate-800">
                      {selectedOrder.patientName || '-'} · {selectedOrder.bedNo || '-'}
                    </div>
                    <div className="text-xs text-slate-500">医嘱编号：{selectedOrder.id}</div>
                  </div>
                </div>
                <div className="text-sm text-slate-700 bg-white rounded p-2 border border-blue-100">
                  {selectedOrder.content}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-xs text-slate-400">医嘱类型</Label>
                  <div className="text-slate-700">{ORDER_TYPE_LABELS[selectedOrder.orderType]}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">医嘱类别</Label>
                  <div className="text-slate-700">{CATEGORY_LABELS[selectedOrder.orderCategory]}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">剂量</Label>
                  <div className="text-slate-700">{selectedOrder.dosage || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">频次</Label>
                  <div className="text-slate-700">{selectedOrder.frequency || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">用法</Label>
                  <div className="text-slate-700">{selectedOrder.route || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">状态</Label>
                  <div className="text-slate-700">
                    {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">开立医师</Label>
                  <div className="text-slate-700">{selectedOrder.doctorName || '-'}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">执行护士</Label>
                  <div className="text-slate-700 flex items-center gap-2">
                    {detailSignatureUrl ? (
                      <img
                        src={detailSignatureUrl}
                        alt={selectedOrder.nurseName || '护士签名'}
                        className="h-7 w-auto object-contain"
                      />
                    ) : null}
                    <span>{selectedOrder.nurseName || '-'}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">开始时间</Label>
                  <div className="text-slate-700">{formatDateTime(selectedOrder.startTime || selectedOrder.createdAt)}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">执行时间</Label>
                  <div className="text-slate-700">{formatDateTime(selectedOrder.executedAt)}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">药房状态</Label>
                  <div className="text-slate-700">
                    {PHARMACY_STATUS_LABELS[selectedOrder.pharmacyStatus || ''] || '不适用'}
                  </div>
                </div>
                {selectedOrder.remark && (
                  <div className="col-span-2">
                    <Label className="text-xs text-slate-400">备注</Label>
                    <div className="text-slate-700 whitespace-pre-wrap break-words">{selectedOrder.remark}</div>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            {selectedOrder && canVerify(selectedOrder) && (
              <Button
                size="sm"
                variant="default"
                onClick={() => { setShowDetail(false); void handleVerify(selectedOrder); }}
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1" /> 核对
              </Button>
            )}
            {selectedOrder && canExecute(selectedOrder) && (
              <Button
                size="sm"
                variant="default"
                onClick={() => { setShowDetail(false); handleExecute(selectedOrder); }}
              >
                <Syringe className="w-3.5 h-3.5 mr-1" /> 执行
              </Button>
            )}
            {selectedOrder && canSendToPharmacy(selectedOrder) && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setShowDetail(false); void handleSendToPharmacy(selectedOrder); }}
              >
                <Pill className="w-3.5 h-3.5 mr-1" /> 发送药房
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowDetail(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量操作确认弹窗 */}
      <Dialog open={!!batchConfirm} onOpenChange={(open) => { if (!open) setBatchConfirm(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">
              {batchConfirm ? BATCH_ACTION_TEXT[batchConfirm.action].title : ''}
            </DialogTitle>
          </DialogHeader>
          {batchConfirm && (
            <div className="space-y-2 text-sm">
              <div className="text-slate-600">{BATCH_ACTION_TEXT[batchConfirm.action].desc}</div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700">
                本次共 <span className="font-semibold text-blue-700">{batchConfirm.count}</span> 条医嘱
              </div>
              <div className="text-xs text-slate-500">操作人：{activeNurse}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchConfirm(null)}>取消</Button>
            <Button onClick={runConfirmedBatch}>
              {batchConfirm ? BATCH_ACTION_TEXT[batchConfirm.action].ok : '确认'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 执行确认弹窗：核对护士与执行备注一起确认，备注写入后端 remark */}
      <Dialog open={!!execTarget} onOpenChange={(open) => { if (!open && !execBusy) { setExecTarget(null); setExecuteNote(''); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">确认执行医嘱</DialogTitle>
          </DialogHeader>
          {execTarget && (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-slate-800">{execTarget.patientName || '未知患者'}</span>
                  {execTarget.bedNo && <Badge variant="secondary" className="text-xs">{execTarget.bedNo} 床</Badge>}
                  <Badge variant="outline" className="text-xs">{ORDER_TYPE_LABELS[execTarget.orderType]}</Badge>
                </div>
                <div className="text-slate-700">{execTarget.content}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {[execTarget.dosage, execTarget.frequency, execTarget.route].filter(Boolean).join(' · ') || '—'}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <User className="w-4 h-4 text-slate-400" />
                执行护士：<span className="font-medium text-slate-800">{activeNurse}</span>
                {activeNurseSignatureUrl && <Badge variant="outline" className="text-xs">已带签名</Badge>}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-600">执行备注（选填）</Label>
                <div className="flex flex-wrap gap-1.5">
                  {EXEC_NOTE_PRESETS.map((txt) => (
                    <button
                      key={txt}
                      type="button"
                      className="text-[11px] px-2 py-0.5 rounded-full border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                      onClick={() => setExecuteNote((prev) => {
                        const base = prev.trim();
                        const next = base ? `${base}；${txt}` : txt;
                        return next.slice(0, 200);
                      })}
                    >
                      {txt}
                    </button>
                  ))}
                </div>
                <Textarea
                  value={executeNote}
                  onChange={(e) => setExecuteNote(e.target.value)}
                  placeholder="如：患者拒服、静推 5 分钟、穿刺一次成功等"
                  className="text-sm min-h-[72px]"
                  maxLength={200}
                />
                <div className="text-right text-[11px] text-slate-400">{executeNote.length}/200</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={execBusy} onClick={() => { setExecTarget(null); setExecuteNote(''); }}>
              取消
            </Button>
            <Button disabled={execBusy} onClick={() => void confirmExecute()}>
              {execBusy ? '执行中...' : '确认执行'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 扫码执行弹窗：扫码枪录入后回车定位患者与医嘱 */}
      <Dialog open={scanOpen} onOpenChange={(open) => { setScanOpen(open); if (!open) setScanCode(''); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">扫码执行</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="text-xs text-slate-600">扫描腕带 / 床头码 / 医嘱条码</Label>
            <div className="flex items-center gap-2">
              <Input
                autoFocus
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    submitScan();
                  }
                }}
                placeholder="扫码枪录入，或手动输入床号 / 姓名 / 医嘱关键字"
                className="text-sm h-9"
              />
              <Button size="sm" className="h-9 shrink-0" onClick={submitScan}>
                定位
              </Button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              扫码枪等同键盘输入，扫完自动回车即可定位；匹配到可执行医嘱会直接打开执行确认，不可执行则打开医嘱详情。
            </p>
          </div>
          {scanHits.length > 0 && (
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto">
              <div className="text-xs text-slate-500">匹配到 {scanHits.length} 条，点选要处理的一条：</div>
              {scanHits.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => applyScanTarget(o)}
                  className="w-full text-left rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/60 px-3 py-2 transition-colors"
                >
                  <div className="flex items-center gap-2 text-sm text-slate-800">
                    {o.bedNo && <Badge variant="secondary" className="text-xs">{o.bedNo} 床</Badge>}
                    <span className="font-medium">{o.patientName || '未知患者'}</span>
                    <Badge variant="outline" className={`text-xs border ${STATUS_COLORS[o.status] || ''}`}>
                      {STATUS_LABELS[o.status] || o.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{o.content}</div>
                  <div className="text-[11px] text-slate-400">
                    {[o.dosage, o.frequency, o.route].filter(Boolean).join(' · ') || '—'}
                  </div>
                </button>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setScanOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
