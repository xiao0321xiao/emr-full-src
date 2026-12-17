import { useState, useMemo, useEffect, useRef } from 'react';
import ReactDOMServer from 'react-dom/server';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import {
  ClipboardList,
  Plus,
  Search,
  Eye,
  X,
  Check,
  Clock,
  Printer,
  Image as ImageIcon,
  FileText,
  Edit3,
  Trash2,
  Calendar,
  Mail,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { aiChat } from '@client/src/api/ai';
import AiFloatingPanel from '@client/src/components/AiFloatingPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { DatePicker } from '@client/src/components/ui/date-picker';
import { SearchableTableSelect } from '@client/src/components/SearchableTableSelect';
import { Textarea } from '@client/src/components/ui/textarea';
import { PatientSelect, DepartmentSelect, SurgerySelect, DiagnosisSelect, BedSelect, DoctorSelect, NurseSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';
import type { DiagnosisItem } from '@client/src/components/selectors/DiagnosisSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { SignatureEditor } from '@client/src/components/SignatureEditor';
import type { SignatureEditorValue } from '@client/src/components/SignatureEditor';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import { Image } from '@client/src/components/ui/image';
import SurgeryRequestPrint, { SurgeryRequestPrint as SurgeryRequestPrintNamed } from '@client/src/components/SurgeryRequestPrint';
import { DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { sendSurgeryRequestEmail } from '@client/src/api/email';
import {
  listSurgeryRequests,
  createSurgeryRequest,
  updateSurgeryRequest,
  getSurgeryRequest,
  submitSurgeryRequest,
  approveSurgeryRequest,
  scheduleSurgery,
  startSurgery,
  completeSurgery,
  cancelSurgeryRequest,
  deleteSurgeryRequest,
  getInpatientEmail,
} from '@client/src/api/his';
import { getWardsByDepartment } from '@client/src/data/beds';
import { searchSurgeries } from '@client/src/data/surgery-search';
import { SURGERY_SITES } from '@client/src/data/surgery-sites';
import type {
  HisSurgeryRequest,
  HisSurgeryStatus,
  HisSurgeryLevel,
  HisSurgeryType,
} from '@shared/api.interface';
import { INITIAL_ROOMS } from './constants';
import { showConfirm } from '@lark-apaas/client-toolkit';

type SurgeryTab = 'mine' | 'pending_approval' | 'scheduled' | 'all';

// 完整115间手术室：100间普通 + 10间门诊 + 5间急诊
const OPERATING_ROOMS = INITIAL_ROOMS.map((r) => `${r.code} ${r.name}`);

const STATUS_LABELS: Record<HisSurgeryStatus, string> = {
  draft: '草稿',
  pending_dept_approval: '待科主任审批',
  dept_approved: '科室已通过',
  pending_anesthesia: '待麻醉审批',
  approved: '已审批',
  scheduled: '已排程',
  in_progress: '手术中',
  completed: '已完成',
  cancelled: '已取消',
};

const STATUS_COLORS: Record<HisSurgeryStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  pending_dept_approval: 'bg-amber-100 text-amber-700',
  dept_approved: 'bg-blue-100 text-blue-700',
  pending_anesthesia: 'bg-purple-100 text-purple-700',
  approved: 'bg-indigo-100 text-indigo-700',
  scheduled: 'bg-cyan-100 text-cyan-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SURGERY_LEVELS: { value: HisSurgeryLevel; label: string }[] = [
  { value: 'level_1', label: '一级' },
  { value: 'level_2', label: '二级' },
  { value: 'level_3', label: '三级' },
  { value: 'level_4', label: '四级' },
];

const SURGERY_TYPES: { value: HisSurgeryType; label: string }[] = [
  { value: 'elective', label: '择期' },
  { value: 'emergency', label: '急诊' },
];

const ANESTHESIA_TYPES = [
  '全身麻醉',
  '椎管内麻醉',
  '神经阻滞麻醉',
  '局部麻醉',
  '静脉麻醉',
  '吸入麻醉',
  '复合麻醉',
];

// 麻醉方式 → 麻醉要求模板（单向带出，用户可手动修改）
const ANESTHESIA_REQUIREMENT_TEMPLATES: Record<string, string> = {
  '全身麻醉': '气管插管全身麻醉',
  '椎管内麻醉': '腰麻/硬膜外麻醉',
  '神经阻滞麻醉': '',
  '局部麻醉': '',
  '静脉麻醉': '',
  '吸入麻醉': '',
  '复合麻醉': '',
};

// ===== localStorage 草稿缓存（仅缓存三个大文本字段，用于网络异常或未保存就关闭时兜底） =====
const LOCAL_STORAGE_KEY_PREFIX = 'surgery_request_draft_';
const DRAFT_FIELDS = ['postoperativeNotes', 'specialNotes', 'deptApprovalOpinion'] as const;
type DraftFieldName = (typeof DRAFT_FIELDS)[number];
type DraftFormData = { [K in DraftFieldName]?: string };

function saveDraftToLocalStorage(requestId: string, formData: DraftFormData): void {
  try {
    const key = LOCAL_STORAGE_KEY_PREFIX + requestId;
    const existing = localStorage.getItem(key);
    const existingData = existing ? (JSON.parse(existing) as DraftFormData & { updatedAt?: number }) : {};
    localStorage.setItem(
      key,
      JSON.stringify({ ...existingData, ...formData, updatedAt: Date.now() }),
    );
  } catch (_e) {
    // ignore
  }
}

function getDraftFromLocalStorage(requestId: string): DraftFormData | null {
  try {
    const key = LOCAL_STORAGE_KEY_PREFIX + requestId;
    const data = localStorage.getItem(key);
    return data ? (JSON.parse(data) as DraftFormData) : null;
  } catch (_e) {
    return null;
  }
}

function clearDraftFromLocalStorage(requestId: string): void {
  try {
    const key = LOCAL_STORAGE_KEY_PREFIX + requestId;
    localStorage.removeItem(key);
  } catch (_e) {
    // ignore
  }
}

export default function SurgeryRequestPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SurgeryTab>('mine');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisSurgeryRequest | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});

  const { doctors } = useDoctors();
  const anesthesiologists = useMemo(() => {
    const list = doctors.length > 0 ? doctors : DEFAULT_DOCTORS;
    return list.filter((d) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.some((dept) => dept.includes('麻醉'));
    });
  }, [doctors]);

  const deptList = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d: { departments?: string[]; department?: string }) => {
      if (d.departments && d.departments.length > 0) {
        d.departments.forEach((dept: string) => set.add(dept));
      } else if (d.department) {
        set.add(d.department);
      }
    });
    return Array.from(set).sort();
  }, [doctors]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);

  const checkScrollState = (): void => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    checkScrollState();
  }, [deptList]);


  // 表单状态
  const [form, setForm] = useState({
    patientName: '',
    patientGender: 'male',
    patientAge: '',
    department: '',
    surgeryDepartment: '',
    ward: '',
    bedNo: '',
    inpatientNo: '',
    outpatientNo: '',
    surgeryName: '',
    surgeryLevel: 'level_2' as HisSurgeryLevel,
    surgeryType: 'elective' as HisSurgeryType,
    anesthesiaType: '全身麻醉',
    diagnosis: [] as string[],
    diagnosisItems: [] as DiagnosisItem[],
    indication: '',
    surgeonName: '',
    surgeonTitle: '主治医师',
    assistantName: '',
    assistantTitle: '',
    secondAssistantName: '',
    anesthesiologistName: '',
    scrubNurse: '',
    circulatingNurse: '',
    operatingRoom: '',
    scheduledDate: '',
    estimatedDuration: '',
    surgerySite: [] as string[],
    surgeryPosition: '',
    incisionType: '',
    needIcu: '否',
    bloodPreparation: '否',
    bloodAmount: '',
    bloodLoss: '',
    skinTest: '否',
    isDaySurgery: '否',
    patientCondition: '',
    surgeryPurpose: '',
    medicalRecordNo: '',
    allergies: '',
    pastHistory: '',
    pastSurgeryHistory: '',
    comorbidities: '',
    surgeryCode: '',
    implants: '',
    preoperativeMeds: '',
    preoperativePrep: '',
    anesthesiaRequirements: '',
    intraoperativeRequirements: '',
    postoperativeNotes: '',
    specialNotes: '',
    deptApprovalOpinion: '',
    anesthesiaOpinion: '',
  });

  // localStorage 草稿缓存相关
  const draftDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentDraftRequestIdRef = useRef<string>('');

  const [aiBusy, setAiBusy] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);

  /** 把 AI 返回的 JSON 文本写入手术申请单各字段；一键撰写与对话窗口共用 */
  const applySurgeryAiText = (rawText: string): boolean => {
    const raw = String(rawText || '').replace(/```json|```/gi, '').trim();
    const s = raw.indexOf('{');
    const e = raw.lastIndexOf('}');
    if (s < 0 || e <= s) return false;
    let obj: Record<string, unknown>;
    try {
      obj = JSON.parse(raw.slice(s, e + 1)) as Record<string, unknown>;
    } catch {
      return false;
    }
    const text = (k: string): string => (typeof obj[k] === 'string' ? String(obj[k]).trim() : '');
    const pick = (k: string, opts: string[], fallback: string): string => {
      const v = text(k);
      return opts.includes(v) ? v : fallback;
    };
    const arr = Array.isArray(obj.diagnosis)
      ? (obj.diagnosis as unknown[]).map((x) => String(x || '').trim()).filter(Boolean)
      : [];
    const yn = (k: string, fallback: string): string => pick(k, ['是', '否'], fallback);
    setForm((prev) => ({
      ...prev,
      diagnosis: arr.length ? arr : prev.diagnosis,
      diagnosisItems: arr.length
        ? arr.map((name, i) => ({ key: `ai_${i}_${name}`, name }))
        : prev.diagnosisItems,
      indication: text('indication') || prev.indication,
      patientCondition: text('patientCondition') || prev.patientCondition,
      surgeryPurpose: text('surgeryPurpose') || prev.surgeryPurpose,
      allergies: text('allergies') || prev.allergies,
      pastHistory: text('pastHistory') || prev.pastHistory,
      pastSurgeryHistory: text('pastSurgeryHistory') || prev.pastSurgeryHistory,
      comorbidities: text('comorbidities') || prev.comorbidities,
      preoperativeMeds: text('preoperativeMeds') || prev.preoperativeMeds,
      preoperativePrep: text('preoperativePrep') || prev.preoperativePrep,
      anesthesiaRequirements: text('anesthesiaRequirements') || prev.anesthesiaRequirements,
      intraoperativeRequirements: text('intraoperativeRequirements') || prev.intraoperativeRequirements,
      postoperativeNotes: text('postoperativeNotes') || prev.postoperativeNotes,
      specialNotes: text('specialNotes') || prev.specialNotes,
      estimatedDuration: text('estimatedDuration') || prev.estimatedDuration,
      bloodAmount: text('bloodAmount') || prev.bloodAmount,
      bloodLoss: text('bloodLoss') || prev.bloodLoss,
      surgeryLevel: pick('surgeryLevel', ['level_1', 'level_2', 'level_3', 'level_4'], prev.surgeryLevel) as typeof prev.surgeryLevel,
      surgeryType: pick('surgeryType', ['elective', 'urgent'], prev.surgeryType) as typeof prev.surgeryType,
      anesthesiaType: ANESTHESIA_TYPES.includes(text('anesthesiaType')) ? text('anesthesiaType') : prev.anesthesiaType,
      needIcu: yn('needIcu', prev.needIcu),
      bloodPreparation: yn('bloodPreparation', prev.bloodPreparation),
      skinTest: yn('skinTest', prev.skinTest),
      isDaySurgery: yn('isDaySurgery', prev.isDaySurgery),
    }));
    toast.success('AI 已填写手术申请单内容，请核对后再提交');
    return true;
  };

  const surgeryAiSystem = `你是三甲医院外科主治医师。根据患者信息、拟行手术和医生在对话中提出的具体要求，撰写规范的手术申请单内容。
只输出一个 JSON 对象，不要 Markdown，不要解释。
键名固定为：diagnosis（字符串数组，规范的术前诊断名称）、indication、patientCondition、surgeryPurpose、
allergies、pastHistory、pastSurgeryHistory、comorbidities、preoperativeMeds、preoperativePrep、
anesthesiaRequirements、intraoperativeRequirements、postoperativeNotes、specialNotes、estimatedDuration、bloodAmount、bloodLoss、
surgeryLevel（level_1/level_2/level_3/level_4）、surgeryType（elective/urgent）、anesthesiaType、
needIcu（是/否）、bloodPreparation（是/否）、skinTest（是/否）、isDaySurgery（是/否）。
内容要具体、克制，符合病历书写规范；没有依据的项目填“—”。医生对话中的要求优先执行。`;

  const surgeryAiContext = (): string =>
    `患者：${form.patientName || '未填写'}，${form.patientGender === 'female' ? '女' : '男'}，${form.patientAge || ''}岁；` +
    `科室：${form.department || ''}；拟行手术：${form.surgeryName || '未填写'}；` +
    `术前诊断：${form.diagnosis.join('、') || '未填写'}；麻醉方式：${form.anesthesiaType || '未填写'}。`;

  const handleAiFillSurgery = async (): Promise<void> => {
    if (aiBusy) return;
    setAiBusy(true);
    const tid = toast.loading('本地 AI 正在撰写手术申请单…');
    try {
      const res = await aiChat({
        system: surgeryAiSystem,
        message: `${surgeryAiContext()}\n\n请按固定 JSON 键名输出完整内容。`,
        temperature: 0.2,
        maxTokens: 2200,
      });
      if (!applySurgeryAiText(String(res.reply || ''))) throw new Error('AI 未返回有效 JSON');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI 撰写失败，请稍后重试');
    } finally {
      toast.dismiss(tid);
      setAiBusy(false);
    }
  };

  const autosaveDraftDebounced = (requestId: string, patch: DraftFormData): void => {
    currentDraftRequestIdRef.current = requestId;
    if (draftDebounceRef.current) clearTimeout(draftDebounceRef.current);
    draftDebounceRef.current = setTimeout(() => {
      saveDraftToLocalStorage(requestId, patch);
    }, 500);
  };

  // 编辑态下三个文本域变更：更新 form + 防抖写入 localStorage
  const handleDraftFieldChange = (field: DraftFieldName, value: string): void => {
    setForm({ ...form, [field]: value });
    const draftId = selectedRecord?.id || currentDraftRequestIdRef.current;
    if (draftId && editOpen) {
      autosaveDraftDebounced(draftId, { [field]: value } as DraftFormData);
    }
  };

  // 患者选中 ID（用于 PatientSelect 回显）
  const [selectedPatientId, setSelectedPatientId] = useState('');
  // 手术选中 ID（用于 SurgerySelect 回显）
  const [selectedSurgeryId, setSelectedSurgeryId] = useState('');
  // 诊断选中 ID 数组（用于 DiagnosisSelect 多选回显）
  const [selectedDiagnosisIds, setSelectedDiagnosisIds] = useState<string[]>([]);
  const [selectedDiagnosisItems, setSelectedDiagnosisItems] = useState<DiagnosisItem[]>([]);
  // 床位选中 ID（用于 BedSelect 回显）
  const [selectedBedId, setSelectedBedId] = useState('');
  // 科室选中 ID（用于 DepartmentSelect 回显）
  const [selectedDeptId, setSelectedDeptId] = useState('');
  // 手术科室选中 ID（用于 DepartmentSelect 回显）
  const [selectedSurgeryDeptId, setSelectedSurgeryDeptId] = useState('');
  // 申请科室是否可编辑（默认只读，点「修改」后变可编辑）
  const [deptEditable, setDeptEditable] = useState(false);

  // 签名状态
  interface SurgeryRequestSignatures {
    applicant: SignatureEditorValue;
    deptApprover: SignatureEditorValue;
    anesthesiaApprover: SignatureEditorValue;
  }
  const EMPTY_SIGNATURE: SignatureEditorValue = { signerName: '', signImageKey: '', signedAt: '' };
  const [signatures, setSignatures] = useState<SurgeryRequestSignatures>({
    applicant: { ...EMPTY_SIGNATURE },
    deptApprover: { ...EMPTY_SIGNATURE },
    anesthesiaApprover: { ...EMPTY_SIGNATURE },
  });

  // 麻醉方式切换：带出对应麻醉要求模板（单向带出，用户可手动修改）
  const handleAnesthesiaTypeChange = (type: string) => {
    const template = ANESTHESIA_REQUIREMENT_TEMPLATES[type] ?? '';
    setForm({
      ...form,
      anesthesiaType: type,
      anesthesiaRequirements: template,
    });
  };

  const openCreate = () => {
    setSignatures({
      applicant: {
        signerName: form.surgeonName || defaultSurgeonName,
        signImageKey: form.surgeonName || defaultSurgeonName,
        signedAt: new Date().toISOString(),
      },
      deptApprover: { ...EMPTY_SIGNATURE },
      anesthesiaApprover: {
        signerName: '乐漂',
        signImageKey: '乐漂',
        signedAt: new Date().toISOString(),
      },
    });
    setCreateOpen(true);
  };

  // ===== 邮件相关 =====
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailForm, setEmailForm] = useState({
    recipientEmail: '',
    subject: '',
    body: '',
    attachDocument: true,
  });
  const [emailSending, setEmailSending] = useState(false);

  // ===== 多手术支持 =====
  interface SurgeryRow {
    id: string;
    surgeryId: string;
    surgeryName: string;
    surgeryCode: string;
    surgeryLevel: HisSurgeryLevel;
    surgeryType: HisSurgeryType;
  }
  const [surgeryRows, setSurgeryRows] = useState<SurgeryRow[]>([
    { id: `surg_row_0`, surgeryId: '', surgeryName: '', surgeryCode: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
  ]);

  const addSurgeryRow = () => {
    setSurgeryRows((prev) => [
      ...prev,
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryCode: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
  };

  const removeSurgeryRow = (rowId: string) => {
    setSurgeryRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((r) => r.id !== rowId);
    });
  };

  const updateSurgeryRow = (rowId: string, patch: Partial<SurgeryRow>) => {
    setSurgeryRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
    );
  };

  // 当前登录用户（主刀医师默认值）
  const currentUser = useCurrentUserProfile();
  const defaultSurgeonName = currentUser?.name || '';

  const tabStatusFilter = useMemo(() => {
    switch (activeTab) {
      case 'pending_approval':
        return ['pending_dept_approval', 'pending_anesthesia'];
      case 'scheduled':
        return ['scheduled', 'in_progress'];
      default:
        return undefined;
    }
  }, [activeTab]);

  const { data, isLoading } = useQuery({
    queryKey: ['surgery-requests', activeTab, search],
    queryFn: () =>
      listSurgeryRequests({
        page: 1,
        pageSize: 50,
        keyword: search || undefined,
      }),
  });

  const filteredItems = useMemo(() => {
    let items = data?.items ?? [];
    if (tabStatusFilter) {
      items = items.filter((i) => tabStatusFilter.includes(i.status));
    }
    if (activeTab === 'mine') {
      items = items.filter((i) => i.status === 'draft' || i.status === 'pending_dept_approval');
    }
    if (deptFilter !== 'all') {
      items = items.filter((i) => i.department === deptFilter || i.surgeryDepartment === deptFilter);
    }
    return items;
  }, [data, tabStatusFilter, activeTab, deptFilter]);

  // 手术行 → 主手术信息（取第一行）
  const primarySurgery = useMemo(() => {
    const first = surgeryRows.find((r) => r.surgeryName);
    return first || surgeryRows[0];
  }, [surgeryRows]);

  // 所有手术名称拼接
  const allSurgeryNamesStr = useMemo(() => {
    return surgeryRows
      .filter((r) => r.surgeryName)
      .map((r) => r.surgeryName)
      .join('、');
  }, [surgeryRows]);

  // 生成申请单编号：SQ + YYYYMMDD + 3位序号 + 5位防伪码
  // TODO: 3位序号应从后端取当日已申请数+1，当前用列表长度估算
  const generateRequestNo = (): string => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const ymd = `${y}${m}${d}`;
    // 前端估算序号：当前列表数量 + 1（仅作前端展示用，实际以后端生成的为准）
    const seqNum = Math.min(999, (data?.items?.length ?? 0) + 1);
    const seq = String(seqNum).padStart(3, '0');
    // 5位防伪码：剔除 O/0/I/1 易混字符
    const ANTI_FORGERY_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    const randArr = new Uint32Array(5);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(randArr);
      for (let i = 0; i < 5; i++) {
        code += ANTI_FORGERY_CHARS[randArr[i] % ANTI_FORGERY_CHARS.length];
      }
    } else {
      for (let i = 0; i < 5; i++) {
        code += ANTI_FORGERY_CHARS[Math.floor(Math.random() * ANTI_FORGERY_CHARS.length)];
      }
    }
    return `SQ${ymd}${seq}${code}`;
  };

  // 新建
  const createMutation = useMutation({
    mutationFn: () => {
      // 前端必填校验
      if (!form.patientName || !form.patientName.trim()) {
        toast.error('请填写患者姓名');
        return Promise.reject(new Error('patientName required'));
      }
      const hasSurgery = surgeryRows.some(
        (r) => (r.surgeryName && r.surgeryName.trim()) || (r.surgeryCode && r.surgeryCode.trim()),
      );
      if (!hasSurgery) {
        toast.error('请至少填写一项手术名称');
        return Promise.reject(new Error('surgery required'));
      }
      // 诊断多选数组 join 为逗号分隔字符串，兼容后端 diagnosis string 字段
      const diagnosisStr = form.diagnosisItems
        .map((d) => d.name)
        .filter(Boolean)
        .join('、');
      const { diagnosis: _diagIds, diagnosisItems, surgeonTitle: _st, assistantTitle: _at, surgeryCode: _sc, ...rest } = form;
      const primary = primarySurgery;
      // 保存前过滤 UUID 格式的编号（住院号/门诊号/病历号）
      const safeInpatientNo = UUID_REGEX.test(rest.inpatientNo || '') ? '' : rest.inpatientNo || '';
      const safeOutpatientNo = UUID_REGEX.test(rest.outpatientNo || '') ? '' : rest.outpatientNo || '';
      const safeMedicalRecordNo = UUID_REGEX.test(rest.medicalRecordNo || '') ? '' : rest.medicalRecordNo || '';
      const generatedNo = generateRequestNo();
      return createSurgeryRequest({
        ...rest,
        inpatientNo: safeInpatientNo,
        outpatientNo: safeOutpatientNo,
        medicalRecordNo: safeMedicalRecordNo,
        requestNo: generatedNo,
        status: 'draft',
        diagnosis: diagnosisStr,
        surgeryName: allSurgeryNamesStr || form.surgeryName || '未指定手术',
        surgeryCode: primary.surgeryCode || form.surgeryCode || '',
        surgeryLevel: primary.surgeryLevel || form.surgeryLevel,
        surgeryType: primary.surgeryType || form.surgeryType,
        surgeryItems: surgeryRows
          .filter((r) => r.surgeryName || r.surgeryCode)
          .map((r) => {
            const row = r;
            let itemName = row.surgeryName || '';
            const isPlaceholder = !itemName || itemName.startsWith('手术编码 ');
            if (isPlaceholder && row.surgeryCode) {
              try {
                const results = searchSurgeries(row.surgeryCode, { limit: 10, system: 'all' });
                const byCode = results.find((e) => e.code === row.surgeryCode);
                if (byCode) itemName = byCode.name;
              } catch (_e) {
                // ignore
              }
            }
            if (!itemName) itemName = row.surgeryCode ? `手术编码 ${row.surgeryCode}` : '';
            return {
              name: itemName,
              code: row.surgeryCode,
              level: row.surgeryLevel,
              type: row.surgeryType,
            };
          }),
        surgerySite: Array.isArray(form.surgerySite) ? form.surgerySite.join('、') : form.surgerySite,
        surgeryPosition: form.surgeryPosition,
        incisionType: form.incisionType,
        needIcu: form.needIcu,
        bloodPreparation: form.bloodPreparation,
        bloodAmount: form.bloodPreparation === '是' ? form.bloodAmount : '',
        bloodLoss: form.bloodLoss,
        scheduledDate: form.scheduledDate,
        secondAssistantName: form.secondAssistantName,
        anesthesiologistName: form.anesthesiologistName,
        skinTest: form.skinTest,
        isDaySurgery: form.isDaySurgery,
        patientCondition: form.patientCondition,
        surgeryPurpose: form.surgeryPurpose,
        // 大文本字段确保都包含
        deptApprovalOpinion: form.deptApprovalOpinion,
        anesthesiaOpinion: form.anesthesiaOpinion,
        intraoperativeRequirements: form.intraoperativeRequirements,
        specialNotes: form.specialNotes,
        postoperativeNotes: form.postoperativeNotes,
        preoperativePrep: form.preoperativePrep,
        preoperativeMeds: form.preoperativeMeds,
        implants: form.implants,
        applicantSignerName: signatures.applicant.signerName,
        applicantSignImageKey: signatures.applicant.signImageKey,
        applicantSignedAt: signatures.applicant.signedAt,
        deptApproverSignerName: signatures.deptApprover.signerName,
        deptApproverSignImageKey: signatures.deptApprover.signImageKey,
        deptApproverSignedAt: signatures.deptApprover.signedAt,
        anesthesiaApproverSignerName: signatures.anesthesiaApprover.signerName,
        anesthesiaApproverSignImageKey: signatures.anesthesiaApprover.signImageKey,
        anesthesiaApproverSignedAt: signatures.anesthesiaApprover.signedAt,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术申请创建成功');
      setCreateOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      logger.error('创建手术申请失败', err);
      const msg = err?.response?.data?.error?.message;
      const fieldErrors = err?.response?.data?.error?.fieldErrors;
      let fieldMsg = '';
      if (fieldErrors && typeof fieldErrors === 'object') {
        const firstKey = Object.keys(fieldErrors)[0];
        if (firstKey && Array.isArray(fieldErrors[firstKey]) && fieldErrors[firstKey].length > 0) {
          fieldMsg = fieldErrors[firstKey][0];
        }
      }
      toast.error(msg || fieldMsg || '创建失败');
    },
  });

  // 提交
  const submitMutation = useMutation({
    mutationFn: (id: string) => submitSurgeryRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('已提交申请');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('提交失败', err);
      toast.error('提交失败');
    },
  });

  // 审批
  const approveMutation = useMutation({
    mutationFn: (id: string) =>
      approveSurgeryRequest(id, {
        approvalType: actionForm.approvalType as 'department' | 'anesthesia',
        approverName: actionForm.approverName || '审批人',
        opinion: actionForm.opinion,
        approved: actionForm.approved === 'true',
        approvedAt: actionForm.approvalDate || undefined,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('审批完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('审批失败', err);
      toast.error('审批失败');
    },
  });

  // 排程
  const scheduleMutation = useMutation({
    mutationFn: (id: string) =>
      scheduleSurgery(id, {
        scheduledDate: actionForm.scheduledDate,
        scheduledTime: actionForm.scheduledTime,
        operatingRoom: actionForm.operatingRoom,
        anesthesiologistName: actionForm.anesthesiologistName,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术已排程');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('排程失败', err);
      toast.error('排程失败');
    },
  });

  // 开始手术
  const startMutation = useMutation({
    mutationFn: (id: string) => startSurgery(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术开始');
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('开始手术失败', err);
      toast.error('操作失败');
    },
  });

  // 完成手术
  const completeMutation = useMutation({
    mutationFn: (id: string) =>
      completeSurgery(id, {
        actualStartTime: actionForm.actualStartTime || new Date().toISOString(),
        actualEndTime: actionForm.actualEndTime || new Date().toISOString(),
        surgerySummary: actionForm.surgerySummary || '',
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术已完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('完成手术失败', err);
      toast.error('操作失败');
    },
  });

  // 取消
  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelSurgeryRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('已取消申请');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
      setEditOpen(false);
    },
    onError: (err) => {
      logger.error('取消失败', err);
      const msg = (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || '取消失败，请重试';
      toast.error(msg);
    },
  });

  // 删除
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSurgeryRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('已删除');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('删除失败', err);
      const resp = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      const status = resp.response?.status;
      const msg = resp.response?.data?.error?.message || '删除失败，请重试';
      toast.error(status ? `删除失败（${status}）：${msg}` : msg);
    },
  });

  const GRADE_TO_LEVEL: Record<string, HisSurgeryLevel> = {
    '一级': 'level_1',
    '二级': 'level_2',
    '三级': 'level_3',
    '四级': 'level_4',
  };

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // 如果是 UUID 则显示空，否则显示原值（住院号/门诊号等不应显示 UUID）
  const hideIfUuid = (value: string | null | undefined): string => {
    if (!value) return '';
    if (UUID_REGEX.test(value)) return '';
    return value;
  };

  // 科室编码/ID → 中文名解析
  const resolveDeptName = (value: string | null | undefined): string => {
    if (!value) return '';
    // 已经是中文名（不含 dept- 前缀且不是纯大写编码）直接返回
    if (!value.startsWith('dept-') && /[\u4e00-\u9fa5]/.test(value)) return value;
    // 按 id / code / name 多种方式匹配
    const d = EXTRA_DEPARTMENTS.find(
      (x) => x.id === value || x.code === value || x.name === value,
    );
    if (d) return d.name;
    // 模糊匹配：value 包含 dept 前缀时可能是其他来源的编码
    if (value.startsWith('dept-')) {
      const byFuzzy = EXTRA_DEPARTMENTS.find(
        (x) => x.id.includes(value) || value.includes(x.id),
      );
      if (byFuzzy) return byFuzzy.name;
    }
    return value;
  };

  // 患者选择联动：自动回填性别/年龄/科室/床号/住院号/门诊号/诊断（不自动选病区）
  const handlePatientChange = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    const genderCode = patient.gender === '女' ? 'female' : patient.gender === '男' ? 'male' : 'other';
    // 尝试匹配科室 ID（用于 DepartmentSelect 回显）
    const matchedDept = patient.department
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === patient.department ||
            d.name.includes(patient.department!) ||
            patient.department!.includes(d.name),
        )
      : null;
    // 诊断：从患者 diagnosis 字段解析（支持逗号/分号/顿号分隔的多个诊断）
    const diagText = patient.diagnosis || '';
    const diagNames: string[] = diagText
      ? diagText.split(/[,，;；、]/).map((s) => s.trim()).filter(Boolean)
      : [];
    const diagItems: DiagnosisItem[] = diagNames.map((name, idx) => ({
      id: `patient_diag_${idx}_${Date.now()}`,
      name,
      code: '',
      icdType: 'ICD-10' as const,
    }));
    const diagIds = diagItems.map((d) => d.id);

    // 科室如果是 dept- 前缀的编码，翻译成中文名
    const deptName = patient.department
      ? resolveDeptName(patient.department)
      : '';
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      patientGender: genderCode as 'male' | 'female' | 'other',
      patientAge: String(patient.age || ''),
      department: deptName,
      surgeryDepartment: deptName,
      ward: '',
      bedNo: patient.bedNo || '',
      inpatientNo: hideIfUuid(patient.inpatientNo) || '',
      outpatientNo: hideIfUuid(patient.outpatientNo) || '',
      diagnosis: diagIds,
      diagnosisItems: diagItems,
    }));
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedSurgeryDeptId(matchedDept?.id || '');
    setDeptEditable(false);
    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId('');
    // 重置手术行为空行
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryCode: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
    setSelectedSurgeryId('');
  };

  // 科室选择联动：清空病区和床号，不自动选中病区；选完后恢复只读
  const handleDepartmentChange = (dept: { id: string; name: string }) => {
    setSelectedDeptId(dept.id);
    setForm((prev) => ({
      ...prev,
      department: dept.name,
      ward: '',
      bedNo: '',
    }));
    setSelectedBedId('');
    setDeptEditable(false);
  };

  // 点击「修改」申请科室：二次确认后进入可编辑状态
  const handleModifyDept = async () => {
    if (await showConfirm('申请科室应与患者住院科室一致，确认手动修改？')) {
      setDeptEditable(true);
    }
  };

  // 病区选择
  const handleWardChange = (wardName: string) => {
    setForm((prev) => ({ ...prev, ward: wardName, bedNo: '' }));
    setSelectedBedId('');
  };

  // 当前科室下的病区列表
  const wardOptions = useMemo(() => {
    if (!form.department) return [];
    return getWardsByDepartment(form.department);
  }, [form.department]);

  // 床位选择
  const handleBedChange = (bed: { id: string; bedNo: string }) => {
    setSelectedBedId(bed.id);
    setForm((prev) => ({ ...prev, bedNo: bed.bedNo }));
  };

  // 手术选择联动：自动回填手术级别（更新第一行）
  const handleSurgeryChange = (surgery: SurgeryItem) => {
    setSelectedSurgeryId(surgery.id);
    const newLevel = GRADE_TO_LEVEL[surgery.grade] || 'level_2';
    setForm((prev) => ({
      ...prev,
      surgeryName: surgery.name,
      surgeryLevel: newLevel,
    }));
    // 同时更新第一行手术
    setSurgeryRows((prev) => {
      if (prev.length === 0) {
        return [{ id: `surg_row_${Date.now()}`, surgeryId: surgery.id, surgeryName: surgery.name, surgeryCode: surgery.icd9Code || '', surgeryLevel: newLevel, surgeryType: 'elective' }];
      }
      const updated = [...prev];
      updated[0] = { ...updated[0], surgeryId: surgery.id, surgeryName: surgery.name, surgeryCode: surgery.icd9Code || '', surgeryLevel: newLevel };
      return updated;
    });
  };

  // 诊断选择（多选模式）
  const handleDiagnosisChange = (diags: DiagnosisItem[]) => {
    const ids = diags.map((d) => d.id);
    setSelectedDiagnosisIds(ids);
    setSelectedDiagnosisItems(diags);
    setForm((prev) => ({ ...prev, diagnosis: ids, diagnosisItems: diags }));
  };

  const resetForm = () => {
    setForm({
      patientName: '',
      patientGender: 'male',
      patientAge: '',
      department: currentUser?.department || '',
      surgeryDepartment: currentUser?.department || '',
      ward: '',
      bedNo: '',
      inpatientNo: '',
      outpatientNo: '',
      surgeryName: '',
      surgeryLevel: 'level_2',
      surgeryType: 'elective',
      anesthesiaType: '全身麻醉',
      diagnosis: [],
      diagnosisItems: [],
      indication: '',
      surgeonName: defaultSurgeonName,
      surgeonTitle: '主治医师',
      assistantName: '',
      assistantTitle: '',
      secondAssistantName: '',
      anesthesiologistName: '',
      scrubNurse: '',
      circulatingNurse: '',
      operatingRoom: '',
      scheduledDate: '',
      estimatedDuration: '',
      surgerySite: [] as string[],
      surgeryPosition: '',
      incisionType: '',
      needIcu: '否',
      bloodPreparation: '否',
      bloodAmount: '',
      bloodLoss: '',
      skinTest: '否',
      isDaySurgery: '否',
      patientCondition: '',
      surgeryPurpose: '',
      medicalRecordNo: '',
      allergies: '',
      pastHistory: '',
      pastSurgeryHistory: '',
      comorbidities: '',
      surgeryCode: '',
      implants: '',
      preoperativeMeds: '',
      preoperativePrep: '',
      anesthesiaRequirements: '',
      intraoperativeRequirements: '',
      postoperativeNotes: '',
      specialNotes: '',
      deptApprovalOpinion: '',
      anesthesiaOpinion: '',
    });
    setSelectedPatientId('');
    setSelectedSurgeryId('');
    setSelectedDiagnosisIds([]);
    setSelectedDiagnosisItems([]);
    setSelectedBedId('');
    setSelectedDeptId('');
    setSelectedSurgeryDeptId('');
    setDeptEditable(false);
    setSignatures({
      applicant: { ...EMPTY_SIGNATURE },
      deptApprover: { ...EMPTY_SIGNATURE },
      anesthesiaApprover: { ...EMPTY_SIGNATURE },
    });
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryCode: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
  };

  // ===== 编辑相关 =====
  const openEdit = (record: HisSurgeryRequest) => {
    setSelectedRecord(record);

    // 尝试匹配科室 ID（支持编码、名称多种匹配方式）
    let matchedDept: { id: string; name: string } | null = null;
    if (record.department) {
      // 1. 先按 ID 精确匹配（值可能就是 dept-xxx 编码）
      matchedDept = EXTRA_DEPARTMENTS.find((d) => d.id === record.department) || null;
      // 2. 按名称精确匹配
      if (!matchedDept) {
        matchedDept = EXTRA_DEPARTMENTS.find((d) => d.name === record.department) || null;
      }
      // 3. 按 code 匹配
      if (!matchedDept) {
        matchedDept = EXTRA_DEPARTMENTS.find((d) => d.code === record.department) || null;
      }
      // 4. 模糊名称匹配
      if (!matchedDept) {
        matchedDept =
          EXTRA_DEPARTMENTS.find(
            (d) =>
              d.name.includes(record.department!) ||
              record.department!.includes(d.name),
          ) || null;
      }
    }

    // 尝试匹配手术科室 ID
    let matchedSurgeryDept: { id: string; name: string } | null = null;
    if (record.surgeryDepartment) {
      matchedSurgeryDept = EXTRA_DEPARTMENTS.find((d) => d.id === record.surgeryDepartment) || null;
      if (!matchedSurgeryDept) {
        matchedSurgeryDept = EXTRA_DEPARTMENTS.find((d) => d.name === record.surgeryDepartment) || null;
      }
      if (!matchedSurgeryDept) {
        matchedSurgeryDept = EXTRA_DEPARTMENTS.find((d) => d.code === record.surgeryDepartment) || null;
      }
      if (!matchedSurgeryDept) {
        matchedSurgeryDept =
          EXTRA_DEPARTMENTS.find(
            (d) =>
              d.name.includes(record.surgeryDepartment!) ||
              record.surgeryDepartment!.includes(d.name),
          ) || null;
      }
    }

    // 尝试匹配手术 ID（支持名称搜索匹配）
    let matchedSurgeryId = '';
    if (record.surgeryName) {
      try {
        const surgeryResults = searchSurgeries(record.surgeryName, { limit: 20, system: 'all' });
        if (surgeryResults.length > 0) {
          const exact = surgeryResults.find(
            (e) => e.name === record.surgeryName || record.surgeryName!.startsWith(e.name),
          );
          matchedSurgeryId = exact ? exact.key : surgeryResults[0]?.key || '';
        }
      } catch (e) {
        logger.warn('编辑时手术匹配失败', e);
        matchedSurgeryId = '';
      }
    }

    // 诊断：从记录的 diagnosis 字符串解析为多选数组
    const diagText = record.diagnosis || '';
    const diagNames: string[] = diagText
      ? diagText.split(/[,，;；、]/).map((s) => s.trim()).filter(Boolean)
      : [];
    const diagItems: DiagnosisItem[] = diagNames.map((name, idx) => ({
      id: `record_diag_${idx}_${Date.now()}`,
      name,
      code: '',
      icdType: 'ICD-10' as const,
    }));
    const diagIds = diagItems.map((d) => d.id);

    // 床位回显：直接沿用记录床号，真实床位列表由 BedSelect 从后端加载
    let matchedBedId = record.bedNo || '';

    // 解析手术名称为多行（支持顿号分隔的多手术）
    const surgeryNamesFromRecord: string[] = record.surgeryName
      ? record.surgeryName.split(/[、,，;；]/).map((s) => s.trim()).filter(Boolean)
      : [];
    const firstSurgeryName = surgeryNamesFromRecord[0] || record.surgeryName || '';

    // 预填充表单数据
    setForm({
      patientName: record.patientName,
      patientGender: record.patientGender || 'male',
      patientAge: record.patientAge || '',
      department: matchedDept?.name || record.department || '',
      surgeryDepartment: matchedSurgeryDept?.name || record.surgeryDepartment || matchedDept?.name || record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
      inpatientNo: hideIfUuid(record.inpatientId) || hideIfUuid((record as HisSurgeryRequest & { inpatientNo?: string }).inpatientNo) || '',
      outpatientNo: hideIfUuid(record.clinicRecordId) || hideIfUuid((record as HisSurgeryRequest & { outpatientNo?: string }).outpatientNo) || '',
      surgeryName: firstSurgeryName,
      surgeryLevel: record.surgeryLevel || 'level_2',
      surgeryType: record.surgeryType || 'elective',
      anesthesiaType: record.anesthesiaType || '全身麻醉',
      diagnosis: diagIds,
      diagnosisItems: diagItems,
      indication: record.indication || '',
      surgeonName: record.surgeonName || defaultSurgeonName,
      surgeonTitle: '',
      assistantName: record.assistantName || '',
      assistantTitle: '',
      secondAssistantName: record.secondAssistantName || '',
      anesthesiologistName: record.anesthesiologistName || '',
      scrubNurse: record.scrubNurse || '',
      circulatingNurse: record.circulatingNurse || '',
      operatingRoom: record.operatingRoom || '',
      scheduledDate: record.scheduledDate || '',
      estimatedDuration: record.estimatedDuration || '',
      surgerySite: (record.surgerySite || '').split('、').filter(Boolean),
      surgeryPosition: record.surgeryPosition || '',
      incisionType: record.incisionType || '',
      needIcu: record.needIcu || '否',
      bloodPreparation: record.bloodPreparation || '否',
      bloodAmount: record.bloodAmount || '',
      bloodLoss: record.bloodLoss || '',
      skinTest: record.skinTest || '否',
      isDaySurgery: record.isDaySurgery || '否',
      patientCondition: record.patientCondition || '',
      surgeryPurpose: record.surgeryPurpose || '',
      medicalRecordNo: hideIfUuid(record.medicalRecordNo) || '',
      allergies: record.allergies || '',
      pastHistory: record.pastHistory || '',
      pastSurgeryHistory: (record as HisSurgeryRequest & { pastSurgeryHistory?: string }).pastSurgeryHistory || '',
      comorbidities: record.comorbidities || '',
      surgeryCode: record.surgeryCode || '',
      implants: record.implants || '',
      preoperativeMeds: record.preoperativeMeds || '',
      preoperativePrep: record.preoperativePrep || '',
      anesthesiaRequirements: record.anesthesiaRequirements || '',
      intraoperativeRequirements: record.intraoperativeRequirements || '',
      postoperativeNotes: record.postoperativeNotes || '',
      specialNotes: record.specialNotes || '',
      deptApprovalOpinion: record.deptApprovalOpinion || '',
      anesthesiaOpinion: record.anesthesiaOpinion || '',
    });

    // localStorage 草稿兜底：服务端为空时，从本地缓存恢复（仅这三个文本域）
    try {
      const draft = getDraftFromLocalStorage(record.id);
      if (draft) {
        setForm((prev) => {
          const next = { ...prev };
          if (!prev.postoperativeNotes && draft.postoperativeNotes) {
            next.postoperativeNotes = draft.postoperativeNotes;
          }
          if (!prev.specialNotes && draft.specialNotes) {
            next.specialNotes = draft.specialNotes;
          }
          if (!prev.deptApprovalOpinion && draft.deptApprovalOpinion) {
            next.deptApprovalOpinion = draft.deptApprovalOpinion;
          }
          return next;
        });
      }
    } catch (_e) {
      // ignore
    }

    // 手术行：优先用后端返回的 surgeryItems 数组，否则从名称反查
    if (record.surgeryItems && record.surgeryItems.length > 0) {
      const rows: SurgeryRow[] = record.surgeryItems.map((item, idx) => {
        const itemName = item.name || (item.code ? `手术编码 ${item.code}` : '');
        const isPlaceholder = !item.name || item.name.startsWith('手术编码 ');
        let resolvedName = item.name || '';
        let surgId = '';
        try {
          const keyword = (isPlaceholder && item.code) ? item.code : itemName;
          const results = searchSurgeries(keyword, { limit: 10, system: 'all' });
          if (isPlaceholder && item.code) {
            const byCode = results.find((e) => e.code === item.code);
            if (byCode) {
              resolvedName = byCode.name;
              surgId = byCode.key;
            } else {
              resolvedName = item.name || `手术编码 ${item.code}`;
            }
          } else {
            const exact = results.find((e) => e.name === itemName);
            surgId = exact ? exact.key : results[0]?.key || '';
          }
        } catch (_e) {
          if (isPlaceholder && item.code && !resolvedName) {
            resolvedName = `手术编码 ${item.code}`;
          }
        }
        return {
          id: `edit_surg_${idx}_${Date.now()}`,
          surgeryId: surgId,
          surgeryName: resolvedName || itemName,
          surgeryCode: item.code || '',
          surgeryLevel: (item.level as HisSurgeryLevel) || (idx === 0 ? (record.surgeryLevel || 'level_2') : 'level_2'),
          surgeryType: (item.type as HisSurgeryType) || (idx === 0 ? (record.surgeryType || 'elective') : 'elective'),
        };
      });
      setSurgeryRows(rows);
      setSelectedSurgeryId(rows[0]?.surgeryId || matchedSurgeryId);
    } else if (surgeryNamesFromRecord.length > 0) {
      const rows: SurgeryRow[] = surgeryNamesFromRecord.map((name, idx) => {
        let surgId = '';
        try {
          const results = searchSurgeries(name, { limit: 5, system: 'all' });
          const exact = results.find((e) => e.name === name);
          surgId = exact ? exact.key : results[0]?.key || '';
        } catch (_e) {
          surgId = '';
        }
        return {
          id: `edit_surg_${idx}_${Date.now()}`,
          surgeryId: surgId,
          surgeryName: name,
          surgeryCode: '',
          surgeryLevel: idx === 0 ? (record.surgeryLevel || 'level_2') : 'level_2',
          surgeryType: idx === 0 ? (record.surgeryType || 'elective') : 'elective',
        };
      });
      setSurgeryRows(rows);
      setSelectedSurgeryId(rows[0]?.surgeryId || matchedSurgeryId);
    } else {
      setSurgeryRows([
        { id: `edit_surg_0_${Date.now()}`, surgeryId: matchedSurgeryId, surgeryName: firstSurgeryName, surgeryCode: record.surgeryCode || '', surgeryLevel: record.surgeryLevel || 'level_2', surgeryType: record.surgeryType || 'elective' },
      ]);
      setSelectedSurgeryId(matchedSurgeryId);
    }

    setSelectedPatientId('');
    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId(matchedBedId);
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedSurgeryDeptId(matchedSurgeryDept?.id || matchedDept?.id || '');
    setDeptEditable(false);

    // 初始化签名状态
    const deptAllEmpty = !record.deptApproverSignerName && !record.deptApproverSignImageKey && !record.deptApproverSignedAt;
    const anesAllEmpty = !record.anesthesiaApproverSignerName && !record.anesthesiaApproverSignImageKey && !record.anesthesiaApproverSignedAt;
    setSignatures({
      applicant: {
        signerName: record.applicantSignerName || '',
        signImageKey: record.applicantSignImageKey || '',
        signedAt: record.applicantSignedAt || '',
      },
      deptApprover: deptAllEmpty && record.deptApprover
        ? { signerName: record.deptApprover, signImageKey: record.deptApprover, signedAt: record.deptApprovedAt || '' }
        : {
            signerName: record.deptApproverSignerName || '',
            signImageKey: record.deptApproverSignImageKey || '',
            signedAt: record.deptApproverSignedAt || '',
          },
      anesthesiaApprover: anesAllEmpty && record.anesthesiaApprover
        ? { signerName: record.anesthesiaApprover, signImageKey: record.anesthesiaApprover, signedAt: record.anesthesiaApprovedAt || '' }
        : {
            signerName: record.anesthesiaApproverSignerName || '',
            signImageKey: record.anesthesiaApproverSignImageKey || '',
            signedAt: record.anesthesiaApproverSignedAt || '',
          },
    });

    setEditOpen(true);
  };

  const editMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecord) return Promise.reject(new Error('无记录'));
      if (!form.patientName || !form.patientName.trim()) {
        toast.error('请填写患者姓名');
        return Promise.reject(new Error('patientName required'));
      }
      const hasSurgery = surgeryRows.some(
        (r) => (r.surgeryName && r.surgeryName.trim()) || (r.surgeryCode && r.surgeryCode.trim()),
      );
      if (!hasSurgery) {
        toast.error('请至少填写一项手术名称');
        return Promise.reject(new Error('surgery required'));
      }
      // 诊断多选数组 join 为逗号分隔字符串，兼容后端 diagnosis string 字段
      const diagnosisStr = form.diagnosisItems
        .map((d) => d.name)
        .filter(Boolean)
        .join('、');
      // 所有手术名称拼接
      const surgeryNames = surgeryRows
        .filter((r) => r.surgeryName)
        .map((r) => r.surgeryName)
        .join('、');
      const primary = surgeryRows.find((r) => r.surgeryName) || surgeryRows[0];
      // 保存前过滤 UUID 格式的编号
      const safeInpatientNo = UUID_REGEX.test(form.inpatientNo || '') ? '' : form.inpatientNo || '';
      const safeOutpatientNo = UUID_REGEX.test(form.outpatientNo || '') ? '' : form.outpatientNo || '';
      const safeMedicalRecordNo = UUID_REGEX.test(form.medicalRecordNo || '') ? '' : form.medicalRecordNo || '';
      return updateSurgeryRequest(selectedRecord.id, {
        patientName: form.patientName,
        patientGender: form.patientGender,
        patientAge: form.patientAge,
        department: form.department,
        surgeryDepartment: form.surgeryDepartment,
        ward: form.ward,
        bedNo: form.bedNo,
        inpatientNo: safeInpatientNo,
        outpatientNo: safeOutpatientNo,
        surgeryName: surgeryNames || form.surgeryName,
        surgeryCode: primary?.surgeryCode || form.surgeryCode || '',
        surgeryLevel: primary?.surgeryLevel || form.surgeryLevel,
        surgeryType: primary?.surgeryType || form.surgeryType,
        surgeryItems: surgeryRows
          .filter((r) => r.surgeryName || r.surgeryCode)
          .map((r) => {
            const row = r;
            let itemName = row.surgeryName || '';
            const isPlaceholder = !itemName || itemName.startsWith('手术编码 ');
            if (isPlaceholder && row.surgeryCode) {
              try {
                const results = searchSurgeries(row.surgeryCode, { limit: 10, system: 'all' });
                const byCode = results.find((e) => e.code === row.surgeryCode);
                if (byCode) itemName = byCode.name;
              } catch (_e) {
                // ignore
              }
            }
            if (!itemName) itemName = row.surgeryCode ? `手术编码 ${row.surgeryCode}` : '';
            return {
              name: itemName,
              code: row.surgeryCode,
              level: row.surgeryLevel,
              type: row.surgeryType,
            };
          }),
        anesthesiaType: form.anesthesiaType,
        diagnosis: diagnosisStr,
        indication: form.indication,
        surgeonName: form.surgeonName,
        assistantName: form.assistantName,
        secondAssistantName: form.secondAssistantName,
        anesthesiologistName: form.anesthesiologistName,
        scrubNurse: form.scrubNurse,
        circulatingNurse: form.circulatingNurse,
        operatingRoom: form.operatingRoom,
        scheduledDate: form.scheduledDate,
        estimatedDuration: form.estimatedDuration,
        surgerySite: Array.isArray(form.surgerySite) ? form.surgerySite.join('、') : form.surgerySite,
        surgeryPosition: form.surgeryPosition,
        incisionType: form.incisionType,
        needIcu: form.needIcu,
        bloodPreparation: form.bloodPreparation,
        bloodAmount: form.bloodPreparation === '是' ? form.bloodAmount : '',
        bloodLoss: form.bloodLoss,
        skinTest: form.skinTest,
        isDaySurgery: form.isDaySurgery,
        patientCondition: form.patientCondition,
        surgeryPurpose: form.surgeryPurpose,
        medicalRecordNo: safeMedicalRecordNo,
        allergies: form.allergies,
        pastHistory: form.pastHistory,
        pastSurgeryHistory: form.pastSurgeryHistory,
        comorbidities: form.comorbidities,
        implants: form.implants,
        preoperativeMeds: form.preoperativeMeds,
        preoperativePrep: form.preoperativePrep,
        anesthesiaRequirements: form.anesthesiaRequirements,
        intraoperativeRequirements: form.intraoperativeRequirements,
        postoperativeNotes: form.postoperativeNotes,
        specialNotes: form.specialNotes,
        deptApprovalOpinion: form.deptApprovalOpinion,
        anesthesiaOpinion: form.anesthesiaOpinion,
        applicantSignerName: signatures.applicant.signerName,
        applicantSignImageKey: signatures.applicant.signImageKey,
        applicantSignedAt: signatures.applicant.signedAt,
        deptApproverSignerName: signatures.deptApprover.signerName,
        deptApproverSignImageKey: signatures.deptApprover.signImageKey,
        deptApproverSignedAt: signatures.deptApprover.signedAt,
        anesthesiaApproverSignerName: signatures.anesthesiaApprover.signerName,
        anesthesiaApproverSignImageKey: signatures.anesthesiaApprover.signImageKey,
        anesthesiaApproverSignedAt: signatures.anesthesiaApprover.signedAt,
      });
    },
    retry: false,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      if (selectedRecord) {
        try {
          const fresh = await getSurgeryRequest(selectedRecord.id);
          setSelectedRecord(fresh);
        } catch (_e) {
          // ignore
        }
      }
      if (selectedRecord && selectedRecord.status !== 'draft') {
        toast.info('已撤销审批，请重新提交审批');
      } else {
        toast.success('手术申请更新成功');
      }
      // 保存成功后清除本地草稿缓存
      if (selectedRecord?.id) clearDraftFromLocalStorage(selectedRecord.id);
      setEditOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('更新手术申请失败', err);
      const msg = (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || '更新失败';
      toast.error(msg);
    },
  });

  const openDetail = (record: HisSurgeryRequest) => {
    setSelectedRecord(record);
    setDetailOpen(true);
  };

  const handleAction = (type: string, record: HisSurgeryRequest) => {
    setSelectedRecord(record);
    setActionForm({});
    if (type === 'submit' || type === 'start' || type === 'cancel') {
      setActionDialog({ type, open: true });
    } else {
      setActionDialog({ type, open: true });
    }
  };

  useEffect(() => {
    if (!actionDialog.open) return;
    const isApproval = actionDialog.type === 'dept_approve' || actionDialog.type === 'anesthesia_approve' || actionDialog.type === 'dept_reject';
    if (!isApproval) return;
    if (actionForm.approvalDate) return;
    const now = new Date();
    const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
    setActionForm((f) => ({ ...f, approvalDate: localIso }));
  }, [actionDialog.open, actionDialog.type, actionForm.approvalDate]);

  useEffect(() => {
    if (!actionDialog.open || actionDialog.type !== 'anesthesia_approve') return;
    if (actionForm.approverName) return;
    if (anesthesiologists.length > 0) {
      const lePiao = anesthesiologists.find((d: { name: string }) => d.name === '乐漂');
      const defaultName = lePiao ? lePiao.name : anesthesiologists[0].name;
      setActionForm((f) => ({ ...f, approverName: defaultName }));
    }
  }, [actionDialog.open, actionDialog.type, anesthesiologists, actionForm.approverName]);

  const confirmAction = () => {
    if (!selectedRecord) return;
    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate(selectedRecord.id);
        break;
      case 'dept_approve':
        setActionForm((f) => ({ ...f, approvalType: 'department', approved: 'true' }));
        setTimeout(() => approveMutation.mutate(selectedRecord.id), 0);
        break;
      case 'dept_reject':
        setActionForm((f) => ({ ...f, approvalType: 'department', approved: 'false' }));
        setTimeout(() => approveMutation.mutate(selectedRecord.id), 0);
        break;
      case 'anesthesia_approve':
        setActionForm((f) => ({ ...f, approvalType: 'anesthesia', approved: 'true' }));
        setTimeout(() => approveMutation.mutate(selectedRecord.id), 0);
        break;
      case 'schedule':
        scheduleMutation.mutate(selectedRecord.id);
        break;
      case 'start':
        startMutation.mutate(selectedRecord.id);
        break;
      case 'complete':
        completeMutation.mutate(selectedRecord.id);
        break;
      case 'cancel':
        cancelMutation.mutate(selectedRecord.id);
        break;
      case 'delete':
        deleteMutation.mutate(selectedRecord.id);
        break;
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    approveMutation.isPending ||
    scheduleMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending ||
    deleteMutation.isPending;



  const handlePrint = () => {
    const printEl = document.getElementById('surgery-request-paper');
    if (!printEl) {
      toast.error('未找到打印内容');
      return;
    }

    const inlineStyles = (src: HTMLElement, dst: HTMLElement): void => {
      const cs = getComputedStyle(src);
      let styleStr = '';
      for (let i = 0; i < cs.length; i++) {
        const prop = cs[i];
        styleStr += `${prop}:${cs.getPropertyValue(prop)};`;
      }
      dst.setAttribute('style', styleStr);

      const srcChildren = Array.from(src.children) as HTMLElement[];
      const dstChildren = Array.from(dst.children) as HTMLElement[];
      for (let i = 0; i < srcChildren.length && i < dstChildren.length; i++) {
        inlineStyles(srcChildren[i], dstChildren[i]);
      }
    };

    const imageToBase64 = async (src: string): Promise<string> => {
      if (!src || src.startsWith('data:')) return src;
      try {
        const resp = await fetch(src, { cache: 'force-cache' });
        const blob = await resp.blob();
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (_) {
        return src;
      }
    };

    const waitForImages = (root: HTMLElement): Promise<void[]> => {
      const imgs = Array.from(root.querySelectorAll('img'));
      return Promise.all(
        imgs.map((img: HTMLImageElement) => new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => resolve();
        })),
      );
    };

    const embedImagesBase64 = async (root: HTMLElement): Promise<void> => {
      const imgs = Array.from(root.querySelectorAll('img'));
      const tasks = imgs.map(async (img: HTMLImageElement) => {
        const src = img.currentSrc || img.src;
        if (!src || src.startsWith('data:')) return;
        try {
          const b64 = await imageToBase64(src);
          if (b64 && b64.startsWith('data:')) {
            img.src = b64;
            if (img.srcset) img.srcset = '';
            img.style.display = 'block';
            img.style.visibility = 'visible';
            img.style.opacity = '1';
          }
        } catch (_) { /* 失败保留原src */ }
      });
      await Promise.all(tasks);
    };

    waitForImages(printEl).then(() => {
      const clone = printEl.cloneNode(true) as HTMLElement;
      inlineStyles(printEl, clone);

      embedImagesBase64(clone).then(() => {
      const css = `
        @page { size: A4; margin: 20mm 20mm 20mm 20mm; }
        html, body {
          margin: 0;
          padding: 0;
          background: #fff;
          height: auto;
          overflow: visible;
        }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-toolbar {
          position: sticky;
          top: 0;
          z-index: 9999;
          background: #f1f5f9;
          padding: 8px 16px;
          border-bottom: 1px solid #cbd5e1;
          display: flex;
          align-items: center;
          gap: 12px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .print-toolbar button {
          padding: 6px 16px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .print-toolbar .btn-primary {
          background: #2b6cb0;
          color: #fff;
        }
        .print-toolbar .btn-secondary {
          background: #fff;
          color: #4a5568;
          border: 1px solid #cbd5e1;
        }
        .print-toolbar .hint {
          color: #718096;
          font-size: 12px;
        }
        .print-page {
          width: 170mm;
          min-height: 257mm;
          padding: 0;
          box-sizing: border-box;
          background: #fff;
          margin: 0 auto;
          overflow: visible;
          transform-origin: top center;
        }
        .print-page .print-content {
          width: 100%;
          height: auto;
          transform-origin: top center;
        }
        .print-page #surgery-request-paper,
        .print-page [id$="-paper"] {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .no-break-inside {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        table.print-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: auto;
        }
        table.print-table thead {
          display: table-header-group;
        }
        table.print-table th,
        table.print-table td {
          border: 1px solid #000;
          padding: 2px;
          vertical-align: middle;
          font-size: 9.5pt;
        }
        table.print-table th {
          font-weight: 700;
          text-align: center;
          background: #fff;
          white-space: nowrap;
        }
        @media print {
          .print-toolbar { display: none !important; }
          body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
          .print-page {
            margin: 0 !important;
            width: 100%;
            min-height: auto;
          }
          .no-break-inside {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          table.print-table thead {
            display: table-header-group !important;
          }
          img {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .doc-hospital-emblem,
          .print-emblem-visible {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .doc-emblem-wrap {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            overflow: visible !important;
            filter: none !important;
          }
        }
      `;

      const toolbar = `
        <div class="print-toolbar">
          <button type="button" class="btn-primary" onclick="window.print()">打印</button>
          <button type="button" class="btn-secondary" onclick="window.close()">关闭</button>
          <span class="hint">若未自动弹出打印对话框，请点击上方『打印』按钮</span>
        </div>
      `;

      const contentHtml = clone.outerHTML;

      const fitScript = `
        <script>
        (function() {
          function doPrint() {
            try { window.focus(); window.print(); } catch(e) {}
          }

          function fitToPage() {
            var page = document.querySelector('.print-page');
            var content = document.querySelector('.print-content');
            if (!page || !content) return;

            var pageH = page.offsetHeight || (297 * 3.78 - 2 * 20 * 3.78);
            var availH = pageH;
            var contentH = content.offsetHeight;

            if (contentH > availH) {
              var scale = availH / contentH;
              if (scale < 0.85) scale = 0.85;
              content.style.transform = 'scale(' + scale + ')';
              content.style.transformOrigin = 'top center';
              content.style.width = (100 / scale) + '%';
            }
          }

          function waitForResources() {
            var fontsReady = (document.fonts && document.fonts.ready)
              ? document.fonts.ready
              : Promise.resolve();
            var imgs = Array.prototype.slice.call(document.images);
            var imgPromises = imgs.map(function(img) {
              if (img.complete && img.naturalWidth > 0) {
                return Promise.resolve();
              }
              return new Promise(function(resolve) {
                img.onload = resolve;
                img.onerror = resolve;
              });
            });
            Promise.all([fontsReady].concat(imgPromises)).then(function() {
              requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                  fitToPage();
                  setTimeout(doPrint, 100);
                });
              });
            }).catch(function() {
              setTimeout(doPrint, 300);
            });
          }

          if (document.readyState === 'complete') {
            waitForResources();
          } else {
            window.addEventListener('load', waitForResources);
          }
        })();
        <\/script>
      `;

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${toolbar}<div class="print-page"><div class="print-content">${contentHtml}</div></div>${fitScript}</body></html>`;
      const patientName = selectedRecord?.patientName || form.patientName || '';

      const w = window.open('', '_blank', 'width=900,height=1200');
      if (!w) {
        toast.error('浏览器拦截了打印弹窗，请允许弹窗后重试');
        return;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
      });
    });
  };

  const handleExportImage = async () => {
    if (!selectedRecord) {
      toast.warning('没有可导出的手术申请单');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const printEl = document.getElementById('surgery-request-paper');
      if (!printEl) {
        toast.error('导出图片失败：未找到内容');
        return;
      }

      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        await exportA4PagedImages(printEl, {
          fileName: `手术申请单_${selectedRecord.patientName}`,
          mergeToLongImage: true,
          continuous: true,
          allowLastPageBorrow: false,
        });
        toast.success('导出图片成功');
      } catch (innerErr) {
        logger.error('手术申请单导出图片失败', innerErr);
      }
    } catch (e) {
      logger.error('手术申请单导出图片失败', e);
    }
  };

  // 打开发送邮件弹窗
  const openEmailDialog = async () => {
    if (!selectedRecord) return;
    const patientName = selectedRecord.patientName || '患者';
    const requestNo = selectedRecord.requestNo || '';
    const defaultSubject = `手术申请单 - ${patientName} - ${requestNo}`;
    const defaultBody = `您好，${patientName}：\n\n您的手术申请单已提交，现将申请单信息告知如下：\n\n患者姓名：${patientName}\n手术名称：${selectedRecord.surgeryName || ''}\n申请科室：${selectedRecord.department || ''}\n手术科室：${selectedRecord.surgeryDepartment || selectedRecord.department || ''}\n主刀医生：${selectedRecord.surgeonName || ''}\n申请时间：${selectedRecord.createdAt || ''}\n\n如有疑问，请联系您的主治医生。\n\n奶龙国奶蛙市第一人民医院`;

    // 默认邮箱：如果有住院号，从后端查询
    let defaultEmail = '';
    if (selectedRecord.inpatientId) {
      try {
        const result = await getInpatientEmail(selectedRecord.inpatientId);
        defaultEmail = result.email || '';
      } catch (e) {
        logger.warn('查询住院患者邮箱失败', e);
      }
    }

    setEmailForm({
      recipientEmail: defaultEmail,
      subject: defaultSubject,
      body: defaultBody,
      attachDocument: true,
    });
    setEmailDialogOpen(true);
  };

  // 发送手术申请单邮件
  const handleSendEmail = async () => {
    if (!selectedRecord || !emailForm.recipientEmail) {
      toast.error('请填写收件人邮箱');
      return;
    }
    if (!EMAIL_REGEX.test(emailForm.recipientEmail)) {
      toast.error('邮箱格式不正确');
      return;
    }
    setEmailSending(true);
    try {
      // 如需附上文书图片，从页面 DOM 生成
      let imageBase64: string | undefined;
      if (emailForm.attachDocument) {
        const printEl = document.getElementById('surgery-request-paper');
        if (printEl) {
          try {
            const html2canvas = (await import('html2canvas')).default;
            const canvas = await html2canvas(printEl, {
              scale: 2,
              backgroundColor: '#ffffff',
              useCORS: true,
            });
            imageBase64 = canvas.toDataURL('image/png');
          } catch (imgErr) {
            logger.warn('文书图片生成失败，将不附图片', imgErr);
          }
        }
      }

      const bodyText = String(emailForm.body || '').trim();
      const docHtml = imageBase64
        ? `<!DOCTYPE html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>` +
          `<body style="margin:0;padding:0;background:#eef2f7;font-family:'Microsoft YaHei',Arial,sans-serif;">` +
          `<div style="max-width:760px;margin:0 auto;padding:12px 8px;">` +
          (bodyText
            ? `<div style="background:#fff;border:1px solid #dbe3ec;border-bottom:0;padding:12px 14px;font-size:12px;line-height:1.8;color:#334155;white-space:pre-wrap;">${bodyText
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')}</div>`
            : '') +
          `<div style="background:#fff;border:1px solid #dbe3ec;padding:8px;">` +
          `<div style="font-size:11px;color:#64748b;margin:0 0 6px 2px;">手术申请单原始文书</div>` +
          `<img src="${imageBase64}" alt="手术申请单" style="display:block;width:100%;max-width:100%;height:auto;border:0;" />` +
          `</div></div></body></html>`
        : undefined;

      const result = await sendSurgeryRequestEmail(selectedRecord.id, {
        recipientEmail: emailForm.recipientEmail,
        subject: emailForm.subject || undefined,
        body: emailForm.body || undefined,
        html: docHtml,
        attachDocument: emailForm.attachDocument,
        imageBase64,
      });

      if (result.success) {
        toast.success('已提交发送，可在邮件日志查看');
        setEmailDialogOpen(false);
      } else {
        toast.error(result.error || '邮件发送失败');
      }
    } catch (e: any) {
      logger.error('发送手术申请单邮件失败', e);
      const errMsg = e?.response?.data?.error?.message || e?.message || '邮件发送失败，请稍后重试';
      toast.error(errMsg);
    } finally {
      setEmailSending(false);
    }
  };

  // 导出空白模板（PNG 格式，A4 比例，无患者数据无签名）
  const handleExportTemplate = async () => {
    toast.info('正在生成空白模板...');
    try {
      const blankData = {
        id: 'template',
        patient: '',
        gender: '',
        age: '',
        dept: '',
        surgeryDept: '',
        bedNo: '',
        patientNo: '',
        surgeries: [''],
        surgerySite: '',
        surgeryPosition: '',
        incisionType: '',
        needIcu: '否',
        bloodPreparation: '否',
        bloodAmount: '',
        bloodLoss: '',
        skinTest: '否',
        level: '',
        date: '',
        doctor: '',
        firstAssistant: '',
        secondAssistant: '',
        anesthesiologist: '',
        scrubNurse: '',
        circulatingNurse: '',
        operatingRoom: '',
        estimatedDuration: '',
        pastHistory: '',
        pastSurgeryHistory: '',
        comorbidities: '',
        surgeryCode: '',
        implants: '',
        preoperativeMeds: '',
        preoperativePrep: '',
        anesthesiaRequirements: '',
        intraoperativeRequirements: '',
        postoperativeNotes: '',
        specialNotes: '',
        directorOpinion: '',
        anesthesiaOpinion: '',
        urgency: '择期',
        anesthesiaType: '',
        diagnosis: [],
        surgeryIndication: '',
        surgeryPurpose: '',
        createdAt: '',
        directorSignName: '',
        anesthesiologistSignName: '',
        anesDate: '',
        patientCondition: '',
        isDaySurgery: '否',
      };

      const html = ReactDOMServer.renderToStaticMarkup(
        <SurgeryRequestPrint data={blankData} embedded />,
      );

      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('#surgery-request-paper') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出模板失败：内容构建失败');
        return;
      }
      printNode.style.boxSizing = 'border-box';
      printNode.style.width = '794px';
      printNode.style.padding = '20mm';
      printNode.style.background = '#fff';

      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.opacity = '1';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      try {
        const { toPng } = await import('html-to-image');
        const dataUrl = await toPng(printNode, {
          pixelRatio: 3,
          cacheBust: true,
          backgroundColor: '#ffffff',
        });

        const link = document.createElement('a');
        link.download = '手术申请单_模板.png';
        link.href = dataUrl;
        link.click();
        toast.success('导出空白模板成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('手术申请单导出模板失败', e);
      toast.error('导出模板失败，请稍后重试');
    }
  };

  const handleExportDocx = async () => {
    if (!selectedRecord) return;
    try {
      const printEl = document.getElementById('surgery-request-paper');
      if (!printEl) {
        toast.error('导出 Word 失败：未找到内容');
        return;
      }
      const { exportNodeToDocx } = await import('@client/src/utils/export-html-to-docx');
      await exportNodeToDocx(printEl, {
        fileName: `手术申请单_${selectedRecord.patientName}.docx`,
        margins: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
      });
    } catch (e) {
      logger.error('手术申请单导出 Word 失败', e);
    }
  };

  const tabs: { key: SurgeryTab; label: string }[] = [
    { key: 'mine', label: '我的申请' },
    { key: 'pending_approval', label: '待我审批' },
    { key: 'scheduled', label: '手术排程' },
    { key: 'all', label: '全部' },
  ];

  return (
    <div className="space-y-4">
      <style>{`
        .dept-chips-container {
          scrollbar-width: thin;
          scrollbar-color: #9aa4b2 transparent;
        }
        .dept-chips-container::-webkit-scrollbar {
          height: 8px;
        }
        .dept-chips-container::-webkit-scrollbar-track {
          background: transparent;
        }
        .dept-chips-container::-webkit-scrollbar-thumb {
          background-color: #9aa4b2;
          border-radius: 4px;
        }
        .dept-chips-container::-webkit-scrollbar-thumb:hover {
          background-color: #718096;
        }
      `}</style>
      {/* 顶部标题 */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术申请</h1>
            <p className="text-sm text-slate-500">手术申请与审批流程管理</p>
          </div>
        </div>
        <Button
          className="bg-[#2b6cb0] hover:bg-[#2c5282]"
          onClick={openCreate}
        >
          <Plus className="w-4 h-4 mr-1" /> 新建申请
        </Button>
      </div>

      {/* Tab + 搜索 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <Button
                key={t.key}
                size="sm"
                variant={activeTab === t.key ? 'default' : 'ghost'}
                className="h-8 text-xs"
                style={activeTab === t.key ? { backgroundColor: '#2b6cb0' } : undefined}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </Button>
            ))}
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div className="relative flex-1 min-w-[200px] max-w-md ml-auto">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索申请单号 / 患者 / 手术名称"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* 科室筛选 chips */}
      <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm border border-slate-200 mb-4">
        <span className="text-sm text-slate-600 shrink-0 font-medium">科室：</span>
        <button
          type="button"
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed text-lg"
          aria-label="向左滚动"
          disabled={!canScrollLeft}
          onClick={() => {
            const el = scrollRef.current;
            if (el) el.scrollBy({ left: -200, behavior: 'smooth' });
          }}
        >
          ‹
        </button>
        <div
          ref={scrollRef}
          className="flex-1 flex gap-2 overflow-x-auto overflow-y-hidden whitespace-nowrap flex-nowrap pb-1 dept-chips-container"
          onScroll={() => checkScrollState()}
          onWheel={(e) => {
            if (e.shiftKey) return;
            const el = scrollRef.current;
            if (!el) return;
            if (e.deltaY !== 0) {
              el.scrollLeft += e.deltaY;
              e.preventDefault();
            }
          }}
          onMouseDown={(e) => {
            const el = scrollRef.current;
            if (!el) return;
            isDraggingRef.current = true;
            dragStartXRef.current = e.pageX - el.offsetLeft;
            dragScrollLeftRef.current = el.scrollLeft;
            el.style.cursor = 'grabbing';
          }}
          onMouseMove={(e) => {
            if (!isDraggingRef.current) return;
            const el = scrollRef.current;
            if (!el) return;
            e.preventDefault();
            const x = e.pageX - el.offsetLeft;
            const walk = x - dragStartXRef.current;
            el.scrollLeft = dragScrollLeftRef.current - walk;
          }}
          onMouseUp={() => {
            isDraggingRef.current = false;
            const el = scrollRef.current;
            if (el) el.style.cursor = 'grab';
          }}
          onMouseLeave={() => {
            isDraggingRef.current = false;
            const el = scrollRef.current;
            if (el) el.style.cursor = 'grab';
          }}
          style={{ cursor: 'grab' }}
        >
          <button
            type="button"
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap shrink-0 transition-colors ${
              deptFilter === 'all'
                ? 'bg-[#2b6cb0] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            onClick={() => setDeptFilter('all')}
          >
            全部科室
          </button>
          {deptList.map((dept) => (
            <button
              key={dept}
              type="button"
              className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap shrink-0 transition-colors ${
                deptFilter === dept
                  ? 'bg-[#2b6cb0] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              onClick={() => setDeptFilter(dept)}
            >
              {dept}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed text-lg"
          aria-label="向右滚动"
          disabled={!canScrollRight}
          onClick={() => {
            const el = scrollRef.current;
            if (el) el.scrollBy({ left: 200, behavior: 'smooth' });
          }}
        >
          ›
        </button>
      </div>

      {/* 列表 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            申请列表
            <Badge variant="secondary" className="text-xs">
              共 {filteredItems.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>申请单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>手术科室</TableHead>
                <TableHead>级别</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-slate-400 text-sm">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
              {filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">
                    {item.requestNo}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    {item.patientName}
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">{item.surgeryName}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.department ? resolveDeptName(item.department) : '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{resolveDeptName(item.surgeryDepartment || item.department) || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {SURGERY_LEVELS.find((l) => l.value === item.surgeryLevel)?.label}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {SURGERY_TYPES.find((t) => t.value === item.surgeryType)?.label}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${STATUS_COLORS[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.surgeonName || '-'}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString('zh-CN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => openDetail(item)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> 查看
                      </Button>
                      {item.status !== 'cancelled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-[#2b6cb0]"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 重新编辑
                        </Button>
                      )}
                      {item.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => handleAction('submit', item)}
                        >
                          提交
                        </Button>
                      )}
                      {item.status === 'pending_dept_approval' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-blue-600 border-blue-200"
                          onClick={() => handleAction('dept_approve', item)}
                        >
                          审批
                        </Button>
                      )}
                      {item.status === 'pending_anesthesia' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-purple-600 border-purple-200"
                          onClick={() => handleAction('anesthesia_approve', item)}
                        >
                          麻醉审批
                        </Button>
                      )}
                      {item.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-cyan-600 border-cyan-200"
                          onClick={() => handleAction('schedule', item)}
                        >
                          排程
                        </Button>
                      )}
                      {item.status === 'scheduled' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-yellow-600 border-yellow-200"
                          onClick={() => handleAction('start', item)}
                        >
                          开始手术
                        </Button>
                      )}
                      {item.status === 'in_progress' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-emerald-600 border-emerald-200"
                          onClick={() => handleAction('complete', item)}
                        >
                          完成手术
                        </Button>
                      )}
                      {item.status !== 'completed' && item.status !== 'cancelled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-500"
                          onClick={() => handleAction('cancel', item)}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {item.status === 'cancelled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-600"
                          onClick={() => handleAction('delete', item)}
                          aria-label="删除手术申请"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建申请对话框 */}
      <A4DocumentDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="新建手术申请"
        paperPadding="20mm"
        footerActions={
          <>
            <Button variant="outline" className="mr-auto" onClick={() => setAiPanelOpen(true)}>
              <Sparkles className="mr-1 h-4 w-4 text-indigo-600" />
              AI 对话撰写
            </Button>
            <Button variant="outline" onClick={() => { setCreateOpen(false); resetForm(); }}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !form.patientName || surgeryRows.every((r) => !r.surgeryName)}
            >
              {createMutation.isPending ? '创建中...' : '创建申请'}
            </Button>
          </>
        }
      >
        <div className="space-y-4" style={{ fontSize: 14 }}>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者姓名 *</Label>
              <PatientSelect
                value={selectedPatientId}
                onChange={handlePatientChange}
                placeholder="搜索患者姓名/住院号/门诊号"
                patientType="all"
                allowDelete
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">性别</Label>
                <Select
                  value={form.patientGender}
                  onValueChange={(v) => setForm({ ...form, patientGender: v })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男</SelectItem>
                    <SelectItem value="female">女</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">年龄</Label>
                <Input
                  value={form.patientAge}
                  onChange={(e) => setForm({ ...form, patientAge: e.target.value })}
                  placeholder="岁"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">住院号</Label>
                <Input
                  value={form.inpatientNo}
                  onChange={(e) => setForm({ ...form, inpatientNo: e.target.value })}
                  className="h-9"
                  placeholder="自动带出"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">申请科室</Label>
                {deptEditable ? (
                  <DepartmentSelect
                    value={selectedDeptId}
                    onChange={handleDepartmentChange}
                    placeholder="请选择申请科室"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-9 px-3 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-600 flex items-center cursor-not-allowed">
                      {form.department || '请选择患者自动带出'}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 flex-shrink-0"
                      onClick={handleModifyDept}
                    >
                      修改
                    </Button>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">手术科室</Label>
                <DepartmentSelect
                  value={selectedSurgeryDeptId}
                  onChange={(dept) => {
                    setSelectedSurgeryDeptId(dept.id);
                    setForm((prev) => ({ ...prev, surgeryDepartment: dept.name }));
                  }}
                  placeholder="请选择手术科室"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">病房</Label>
                <Select
                  value={form.ward}
                  onValueChange={handleWardChange}
                  disabled={!form.department}
                >
                  <SelectTrigger className="h-9 w-full">
                    <span className={form.ward ? '' : 'text-muted-foreground'}>
                      {form.ward || (form.department ? '请选择病区' : '请先选择申请科室')}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {wardOptions.map((w) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">床号</Label>
                <BedSelect
                  value={selectedBedId}
                  onChange={handleBedChange}
                  department={form.department || undefined}
                  ward={form.ward || undefined}
                  placeholder={form.ward ? '请选择床位' : '请先选择病区'}
                  disabled={!form.ward}
                />
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium text-slate-700">手术信息</div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={addSurgeryRow}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> 添加手术
                </Button>
              </div>

              {/* 手术行列表：一行一手术 */}
              <div className="space-y-3 mb-3">
                {surgeryRows.map((row, idx) => (
                  <div key={row.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-slate-500">手术 {idx + 1}</span>
                      {surgeryRows.length > 1 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 px-2"
                          onClick={() => removeSurgeryRow(row.id)}
                        >
                          <X className="w-3 h-3 mr-1" /> 移除
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-3">
                        <SurgerySelect
                          value={row.surgeryId}
                          onChange={(s) => {
                            const item = s as SurgeryItem;
                            const newLevel = GRADE_TO_LEVEL[item.grade] || 'level_2';
                            updateSurgeryRow(row.id, { surgeryId: item.id, surgeryName: item.name, surgeryCode: item.icd9Code || '', surgeryLevel: newLevel });
                            if (idx === 0) {
                              setSelectedSurgeryId(item.id);
                              setForm((prev) => ({ ...prev, surgeryName: item.name, surgeryLevel: newLevel, surgeryCode: item.icd9Code || '' }));
                            }
                          }}
                          placeholder="搜索手术名称/编码"
                          enableModal={false}
                        />
                        {(row.surgeryName || row.surgeryCode) && (
                          <div className="mt-1 text-xs text-slate-600 font-mono">
                            {row.surgeryName || `手术编码 ${row.surgeryCode}`}
                            {row.surgeryCode && <span className="text-slate-500">（{row.surgeryCode}）</span>}
                          </div>
                        )}
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">手术编码</Label>
                        <Input
                          value={row.surgeryCode}
                          onChange={(e) => {
                            updateSurgeryRow(row.id, { surgeryCode: e.target.value });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryCode: e.target.value }));
                            }
                          }}
                          placeholder="ICD-9-CM-3 编码"
                          className="h-8 text-xs font-mono bg-slate-50"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">级别</Label>
                        <Select
                          value={row.surgeryLevel}
                          onValueChange={(v) => {
                            const lv = v as HisSurgeryLevel;
                            updateSurgeryRow(row.id, { surgeryLevel: lv });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryLevel: lv }));
                            }
                          }}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SURGERY_LEVELS.map((l) => (
                              <SelectItem key={l.value} value={l.value}>
                                {l.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">类型</Label>
                        <Select
                          value={row.surgeryType}
                          onValueChange={(v) => {
                            const tp = v as HisSurgeryType;
                            updateSurgeryRow(row.id, { surgeryType: tp });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryType: tp }));
                            }
                          }}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SURGERY_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉方式</Label>
                <Select
                  value={form.anesthesiaType}
                  onValueChange={handleAnesthesiaTypeChange}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANESTHESIA_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">术者</Label>
                  <DoctorSelect
                    value={form.surgeonName}
                    onChange={(d) => {
                      setForm({ ...form, surgeonName: d.name, surgeonTitle: d.title });
                      setSignatures((s) => ({
                        ...s,
                        applicant: {
                          signerName: d.name,
                          signImageKey: d.name,
                          signedAt: s.applicant.signedAt || new Date().toISOString(),
                        },
                      }));
                    }}
                    placeholder="请选择术者"
                  />
                  {form.surgeonTitle && (
                    <div className="text-xs text-slate-400 mt-1">职称：{form.surgeonTitle}</div>
                  )}
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">助手</Label>
                  <DoctorSelect
                    value={form.assistantName}
                    onChange={(d) => setForm({ ...form, assistantName: d.name, assistantTitle: d.title })}
                    placeholder="请选择助手"
                  />
                  {form.assistantTitle && (
                    <div className="text-xs text-slate-400 mt-1">职称：{form.assistantTitle}</div>
                  )}
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">第二助手</Label>
                  <DoctorSelect
                    value={form.secondAssistantName || ''}
                    onChange={(d) =>
                      setForm({ ...form, secondAssistantName: d.name })
                    }
                    placeholder="请选择第二助手"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">麻醉医师</Label>
                  <AnesthesiologistSelect
                    value={form.anesthesiologistName || ''}
                    onChange={(d) => {
                      setForm({ ...form, anesthesiologistName: d.name });
                      setSignatures((s) => ({
                        ...s,
                        anesthesiaApprover: {
                          signerName: d.name,
                          signImageKey: d.name,
                          signedAt: s.anesthesiaApprover.signedAt || new Date().toISOString(),
                        },
                      }));
                    }}
                    placeholder="请选择麻醉医师"
                  />
                </div>
              </div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前诊断（可多选）</Label>
                <DiagnosisSelect
                  multiple
                  value={selectedDiagnosisIds}
                  selected={selectedDiagnosisItems}
                  onChange={handleDiagnosisChange}
                  placeholder="搜索诊断名称或ICD编码，可多选或回车新增自定义诊断"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">手术指征</Label>
                <Textarea
                  value={form.indication}
                  onChange={(e) => setForm({ ...form, indication: e.target.value })}
                  rows={3}
                  placeholder="请描述手术指征"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术部位</Label>
                  <SearchableTableSelect
                    multiple={true}
                    value={form.surgerySite}
                    onChange={(v) => setForm({ ...form, surgerySite: v })}
                    options={SURGERY_SITES.map((s) => ({ ...s, value: s.name, label: s.name }))}
                    columns={[
                      { key: 'name', label: '部位名称', width: '40%' },
                      { key: 'category', label: '分类', width: '25%' },
                      { key: 'description', label: '说明' },
                    ]}
                    placeholder="请选择手术部位（可多选）"
                    searchPlaceholder="搜索部位名称/分类..."
                    allowCustom={true}
                    valueKey="value"
                    labelKey="label"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术体位</Label>
                  <Select
                    value={form.surgeryPosition}
                    onValueChange={(v) => setForm({ ...form, surgeryPosition: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="请选择手术体位" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="仰卧位">仰卧位</SelectItem>
                      <SelectItem value="侧卧位">侧卧位</SelectItem>
                      <SelectItem value="俯卧位">俯卧位</SelectItem>
                      <SelectItem value="截石位">截石位</SelectItem>
                      <SelectItem value="坐位">坐位</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">切口类型</Label>
                  <Select
                    value={form.incisionType}
                    onValueChange={(v) => setForm({ ...form, incisionType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="请选择切口类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="I类（清洁）">I类（清洁）</SelectItem>
                      <SelectItem value="II类（清洁-污染）">II类（清洁-污染）</SelectItem>
                      <SelectItem value="III类（污染）">III类（污染）</SelectItem>
                      <SelectItem value="IV类（感染）">IV类（感染）</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否ICU</Label>
                  <Select
                    value={form.needIcu}
                    onValueChange={(v) => setForm({ ...form, needIcu: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否备血</Label>
                  <Select
                    value={form.bloodPreparation}
                    onValueChange={(v) => setForm({ ...form, bloodPreparation: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.bloodPreparation === '是' && (
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">备血量</Label>
                    <Input
                      value={form.bloodAmount}
                      onChange={(e) => setForm({ ...form, bloodAmount: e.target.value })}
                      className="h-9"
                      placeholder="请输入备血量"
                    />
                  </div>
                )}
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">预计出血量</Label>
                    <Input
                      value={form.bloodLoss}
                      onChange={(e) => setForm({ ...form, bloodLoss: e.target.value })}
                      className="h-9"
                      placeholder="请输入预计出血量"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">是否皮试</Label>
                  <Select
                    value={form.skinTest}
                    onValueChange={(v) => setForm({ ...form, skinTest: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否日间</Label>
                  <Select
                    value={form.isDaySurgery}
                    onValueChange={(v) => setForm({ ...form, isDaySurgery: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">病情</Label>
                <Textarea
                  value={form.patientCondition}
                  onChange={(e) => setForm({ ...form, patientCondition: e.target.value })}
                  rows={2}
                  placeholder="请描述病情"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">既往史</Label>
                <Textarea
                  value={form.pastHistory}
                  onChange={(e) => setForm({ ...form, pastHistory: e.target.value })}
                  rows={2}
                  placeholder="请描述既往病史"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">既往手术史</Label>
                <Textarea
                  value={form.pastSurgeryHistory}
                  onChange={(e) => setForm({ ...form, pastSurgeryHistory: e.target.value })}
                  rows={2}
                  placeholder="请描述既往手术史"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">合并症</Label>
                <Textarea
                  value={form.comorbidities}
                  onChange={(e) => setForm({ ...form, comorbidities: e.target.value })}
                  rows={2}
                  placeholder="请描述合并症"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术编码</Label>
                  <Input
                    value={form.surgeryCode}
                    onChange={(e) => setForm({ ...form, surgeryCode: e.target.value })}
                    className="h-9"
                    placeholder="请输入手术编码"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术间</Label>
                  <SearchableSelect
                    items={OPERATING_ROOMS.map((r) => ({ value: r, label: r }))}
                    value={form.operatingRoom}
                    onChange={(v) => setForm({ ...form, operatingRoom: (v as { value: string; label: string }).value })}
                    searchKeys={['label']}
                    labelKey="label"
                    valueKey="value"
                    placeholder="请选择或输入手术间"
                    allowCreate
                    onCreate={(kw) => setForm({ ...form, operatingRoom: kw })}
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术日期</Label>
                  <DatePicker
                    value={form.scheduledDate ? form.scheduledDate.slice(0, 10) : ''}
                    onChange={(val) => setForm({ ...form, scheduledDate: val })}
                    placeholder="请选择手术日期"
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">预计时长（分钟）</Label>
                  <div className="flex items-center">
                    <Input
                      type="number"
                      value={form.estimatedDuration}
                      onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                      className="h-9 flex-1 rounded-r-none border-r-0"
                      placeholder="请输入预计时长"
                    />
                    <span className="flex h-9 items-center rounded-r-md border border-l-0 border-input bg-secondary/30 px-3 text-sm text-slate-500">分钟</span>
                  </div>
                </div>
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">植入物/器材</Label>
                <Textarea
                  value={form.implants}
                  onChange={(e) => setForm({ ...form, implants: e.target.value })}
                  rows={2}
                  placeholder="请描述植入物或器材"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前用药</Label>
                <Textarea
                  value={form.preoperativeMeds}
                  onChange={(e) => setForm({ ...form, preoperativeMeds: e.target.value })}
                  rows={2}
                  placeholder="请描述术前用药"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前准备</Label>
                <Textarea
                  value={form.preoperativePrep}
                  onChange={(e) => setForm({ ...form, preoperativePrep: e.target.value })}
                  rows={2}
                  placeholder="请描述术前准备"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉要求</Label>
                <Textarea
                  value={form.anesthesiaRequirements}
                  onChange={(e) => setForm({ ...form, anesthesiaRequirements: e.target.value })}
                  rows={2}
                  placeholder="请描述麻醉要求"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术中特殊要求</Label>
                <Textarea
                  value={form.intraoperativeRequirements}
                  onChange={(e) => setForm({ ...form, intraoperativeRequirements: e.target.value })}
                  rows={2}
                  placeholder="请描述术中特殊要求"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术后注意事项</Label>
                <Textarea
                  value={form.postoperativeNotes}
                  onChange={(e) => handleDraftFieldChange('postoperativeNotes', e.target.value)}
                  rows={2}
                  placeholder="请描述术后注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">特殊注意</Label>
                <Textarea
                  value={form.specialNotes}
                  onChange={(e) => handleDraftFieldChange('specialNotes', e.target.value)}
                  rows={2}
                  placeholder="请描述特殊注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">科主任意见</Label>
                <Textarea
                  value={form.deptApprovalOpinion}
                  onChange={(e) => handleDraftFieldChange('deptApprovalOpinion', e.target.value)}
                  rows={2}
                  placeholder="请输入科主任意见"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉科意见</Label>
                <Textarea
                  value={form.anesthesiaOpinion}
                  onChange={(e) => setForm({ ...form, anesthesiaOpinion: e.target.value })}
                  rows={2}
                  placeholder="请输入麻醉科意见"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">手术目的</Label>
                <Textarea
                  value={form.surgeryPurpose}
                  onChange={(e) => setForm({ ...form, surgeryPurpose: e.target.value })}
                  rows={2}
                  placeholder="请描述手术目的"
                />
              </div>
              <div className="col-span-2 mt-4 pt-4 border-t border-dashed border-slate-200">
                <Label className="text-sm font-semibold text-slate-700 mb-3 block">签名</Label>
                <div className="grid grid-cols-3 gap-3">
                  <SignatureEditor
                    label="申请医师签名"
                    role="doctor"
                    value={signatures.applicant}
                    onChange={(v) => {
                      setSignatures((s) => ({ ...s, applicant: v }));
                      if (v.signerName && v.signerName !== form.surgeonName) {
                        setForm((f) => ({ ...f, surgeonName: v.signerName }));
                      }
                    }}
                    defaultDate={new Date().toISOString()}
                  />
                  <SignatureEditor
                    label="科主任审批签名"
                    role="doctor"
                    value={signatures.deptApprover}
                    onChange={(v) => setSignatures((s) => ({ ...s, deptApprover: v }))}
                    defaultDate={new Date().toISOString()}
                  />
                  <SignatureEditor
                    label="麻醉科审批签名"
                    role="anesthesia"
                    value={signatures.anesthesiaApprover}
                    onChange={(v) => {
                      setSignatures((s) => ({ ...s, anesthesiaApprover: v }));
                      if (v.signerName && v.signerName !== form.anesthesiologistName) {
                        setForm((f) => ({ ...f, anesthesiologistName: v.signerName }));
                      }
                    }}
                    defaultDate={new Date().toISOString()}
                  />
                </div>
              </div>
            </div>
          </div>
      </A4DocumentDialog>

      {/* 编辑申请对话框 */}
      <A4DocumentDialog
        open={editOpen}
        onOpenChange={(o) => { if (!o) { setEditOpen(false); resetForm(); } }}
        title="编辑手术申请"
        paperPadding="20mm"
        footerActions={
          <>
            <Button variant="outline" className="mr-auto" onClick={() => setAiPanelOpen(true)}>
              <Sparkles className="mr-1 h-4 w-4 text-indigo-600" />
              AI 对话撰写
            </Button>
            <Button variant="outline" onClick={() => { setEditOpen(false); resetForm(); }}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => editMutation.mutate()}
              disabled={editMutation.isPending || !form.patientName || surgeryRows.every((r) => !r.surgeryName)}
            >
              {editMutation.isPending ? '保存中...' : '保存修改'}
            </Button>
          </>
        }
      >
        <div className="space-y-4" style={{ fontSize: 14 }}>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者姓名 *</Label>
              <Input
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                className="h-9"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">性别</Label>
                <Select
                  value={form.patientGender}
                  onValueChange={(v) => setForm({ ...form, patientGender: v })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男</SelectItem>
                    <SelectItem value="female">女</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">年龄</Label>
                <Input
                  value={form.patientAge}
                  onChange={(e) => setForm({ ...form, patientAge: e.target.value })}
                  placeholder="岁"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">住院号</Label>
                <Input
                  value={form.inpatientNo}
                  onChange={(e) => setForm({ ...form, inpatientNo: e.target.value })}
                  className="h-9"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">门诊号</Label>
                <Input
                  value={form.outpatientNo}
                  onChange={(e) => setForm({ ...form, outpatientNo: e.target.value })}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">病历号</Label>
                <Input
                  value={form.medicalRecordNo}
                  onChange={(e) => setForm({ ...form, medicalRecordNo: e.target.value })}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">过敏史</Label>
                <Input
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  className="h-9"
                  placeholder="如青霉素过敏等"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">申请科室</Label>
                {deptEditable ? (
                  <DepartmentSelect
                    value={selectedDeptId}
                    onChange={handleDepartmentChange}
                    placeholder="请选择申请科室"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-9 px-3 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-600 flex items-center cursor-not-allowed">
                      {form.department || '请选择患者自动带出'}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 flex-shrink-0"
                      onClick={handleModifyDept}
                    >
                      修改
                    </Button>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">手术科室</Label>
                <DepartmentSelect
                  value={selectedSurgeryDeptId}
                  onChange={(dept) => {
                    setSelectedSurgeryDeptId(dept.id);
                    setForm((prev) => ({ ...prev, surgeryDepartment: dept.name }));
                  }}
                  placeholder="请选择手术科室"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">病房</Label>
                <Select
                  value={form.ward}
                  onValueChange={handleWardChange}
                  disabled={!form.department}
                >
                  <SelectTrigger className="h-9 w-full">
                    <span className={form.ward ? '' : 'text-muted-foreground'}>
                      {form.ward || (form.department ? '请选择病区' : '请先选择申请科室')}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {wardOptions.map((w) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">床号</Label>
                <BedSelect
                  value={selectedBedId}
                  onChange={handleBedChange}
                  department={form.department || undefined}
                  ward={form.ward || undefined}
                  placeholder={form.ward ? '请选择床位' : '请先选择病区'}
                  disabled={!form.ward}
                />
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium text-slate-700">手术信息</div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={addSurgeryRow}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> 添加手术
                </Button>
              </div>

              {/* 手术行列表：一行一手术 */}
              <div className="space-y-3 mb-3">
                {surgeryRows.map((row, idx) => (
                  <div key={row.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-slate-500">手术 {idx + 1}</span>
                      {surgeryRows.length > 1 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 px-2"
                          onClick={() => removeSurgeryRow(row.id)}
                        >
                          <X className="w-3 h-3 mr-1" /> 移除
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-3">
                        <SurgerySelect
                          value={row.surgeryId}
                          onChange={(s) => {
                            const item = s as SurgeryItem;
                            const newLevel = GRADE_TO_LEVEL[item.grade] || 'level_2';
                            updateSurgeryRow(row.id, { surgeryId: item.id, surgeryName: item.name, surgeryCode: item.icd9Code || '', surgeryLevel: newLevel });
                            if (idx === 0) {
                              setSelectedSurgeryId(item.id);
                              setForm((prev) => ({ ...prev, surgeryName: item.name, surgeryLevel: newLevel, surgeryCode: item.icd9Code || '' }));
                            }
                          }}
                          placeholder="搜索手术名称/编码"
                          enableModal={false}
                        />
                        {(row.surgeryName || row.surgeryCode) && (
                          <div className="mt-1 text-xs text-slate-600 font-mono">
                            {row.surgeryName || `手术编码 ${row.surgeryCode}`}
                            {row.surgeryCode && <span className="text-slate-500">（{row.surgeryCode}）</span>}
                          </div>
                        )}
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">手术编码</Label>
                        <Input
                          value={row.surgeryCode}
                          onChange={(e) => {
                            updateSurgeryRow(row.id, { surgeryCode: e.target.value });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryCode: e.target.value }));
                            }
                          }}
                          placeholder="ICD-9-CM-3 编码"
                          className="h-8 text-xs font-mono bg-slate-50"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">级别</Label>
                        <Select
                          value={row.surgeryLevel}
                          onValueChange={(v) => {
                            const lv = v as HisSurgeryLevel;
                            updateSurgeryRow(row.id, { surgeryLevel: lv });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryLevel: lv }));
                            }
                          }}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SURGERY_LEVELS.map((l) => (
                              <SelectItem key={l.value} value={l.value}>
                                {l.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-slate-500 mb-1 block">类型</Label>
                        <Select
                          value={row.surgeryType}
                          onValueChange={(v) => {
                            const tp = v as HisSurgeryType;
                            updateSurgeryRow(row.id, { surgeryType: tp });
                            if (idx === 0) {
                              setForm((prev) => ({ ...prev, surgeryType: tp }));
                            }
                          }}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SURGERY_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉方式</Label>
                <Select
                  value={form.anesthesiaType}
                  onValueChange={handleAnesthesiaTypeChange}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANESTHESIA_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">术者</Label>
                  <DoctorSelect
                    value={form.surgeonName || ''}
                    onChange={(d) => {
                      setForm({ ...form, surgeonName: d.name, surgeonTitle: d.title });
                      setSignatures((s) => ({
                        ...s,
                        applicant: {
                          signerName: d.name,
                          signImageKey: d.name,
                          signedAt: s.applicant.signedAt || new Date().toISOString(),
                        },
                      }));
                    }}
                    placeholder="请选择术者"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">助手</Label>
                  <DoctorSelect
                    value={form.assistantName || ''}
                    onChange={(d) =>
                      setForm({ ...form, assistantName: d.name, assistantTitle: d.title })
                    }
                    placeholder="请选择助手"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">第二助手</Label>
                  <DoctorSelect
                    value={form.secondAssistantName || ''}
                    onChange={(d) =>
                      setForm({ ...form, secondAssistantName: d.name })
                    }
                    placeholder="请选择第二助手"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">麻醉医师</Label>
                  <AnesthesiologistSelect
                    value={form.anesthesiologistName || ''}
                    onChange={(d) => {
                      setForm({ ...form, anesthesiologistName: d.name });
                      setSignatures((s) => ({
                        ...s,
                        anesthesiaApprover: {
                          signerName: d.name,
                          signImageKey: d.name,
                          signedAt: s.anesthesiaApprover.signedAt || new Date().toISOString(),
                        },
                      }));
                    }}
                    placeholder="请选择麻醉医师"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">洗手护士</Label>
                  <NurseSelect
                    value={form.scrubNurse}
                    onChange={(n) => setForm({ ...form, scrubNurse: n.name })}
                    placeholder="请选择洗手护士"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">巡回护士</Label>
                  <NurseSelect
                    value={form.circulatingNurse}
                    onChange={(n) => setForm({ ...form, circulatingNurse: n.name })}
                    placeholder="请选择巡回护士"
                  />
                </div>
              </div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前诊断（可多选）</Label>
                <DiagnosisSelect
                  multiple
                  value={selectedDiagnosisIds}
                  selected={selectedDiagnosisItems}
                  onChange={handleDiagnosisChange}
                  placeholder="搜索诊断名称或ICD编码，可多选或回车新增自定义诊断"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">手术指征</Label>
                <Textarea
                  value={form.indication}
                  onChange={(e) => setForm({ ...form, indication: e.target.value })}
                  rows={3}
                  placeholder="请描述手术指征"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术部位</Label>
                  <SearchableTableSelect
                    multiple={true}
                    value={form.surgerySite}
                    onChange={(v) => setForm({ ...form, surgerySite: v })}
                    options={SURGERY_SITES.map((s) => ({ ...s, value: s.name, label: s.name }))}
                    columns={[
                      { key: 'name', label: '部位名称', width: '40%' },
                      { key: 'category', label: '分类', width: '25%' },
                      { key: 'description', label: '说明' },
                    ]}
                    placeholder="请选择手术部位（可多选）"
                    searchPlaceholder="搜索部位名称/分类..."
                    allowCustom={true}
                    valueKey="value"
                    labelKey="label"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术体位</Label>
                  <Select
                    value={form.surgeryPosition}
                    onValueChange={(v) => setForm({ ...form, surgeryPosition: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="请选择手术体位" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="仰卧位">仰卧位</SelectItem>
                      <SelectItem value="侧卧位">侧卧位</SelectItem>
                      <SelectItem value="俯卧位">俯卧位</SelectItem>
                      <SelectItem value="截石位">截石位</SelectItem>
                      <SelectItem value="坐位">坐位</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">切口类型</Label>
                  <Select
                    value={form.incisionType}
                    onValueChange={(v) => setForm({ ...form, incisionType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="请选择切口类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="I类（清洁）">I类（清洁）</SelectItem>
                      <SelectItem value="II类（清洁-污染）">II类（清洁-污染）</SelectItem>
                      <SelectItem value="III类（污染）">III类（污染）</SelectItem>
                      <SelectItem value="IV类（感染）">IV类（感染）</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否ICU</Label>
                  <Select
                    value={form.needIcu}
                    onValueChange={(v) => setForm({ ...form, needIcu: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否备血</Label>
                  <Select
                    value={form.bloodPreparation}
                    onValueChange={(v) => setForm({ ...form, bloodPreparation: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.bloodPreparation === '是' && (
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">备血量</Label>
                    <Input
                      value={form.bloodAmount}
                      onChange={(e) => setForm({ ...form, bloodAmount: e.target.value })}
                      className="h-9"
                      placeholder="请输入备血量"
                    />
                  </div>
                )}
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">预计出血量</Label>
                    <Input
                      value={form.bloodLoss}
                      onChange={(e) => setForm({ ...form, bloodLoss: e.target.value })}
                      className="h-9"
                      placeholder="请输入预计出血量"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">是否皮试</Label>
                  <Select
                    value={form.skinTest}
                    onValueChange={(v) => setForm({ ...form, skinTest: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">是否日间</Label>
                  <Select
                    value={form.isDaySurgery}
                    onValueChange={(v) => setForm({ ...form, isDaySurgery: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="是">是</SelectItem>
                      <SelectItem value="否">否</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">病情</Label>
                <Textarea
                  value={form.patientCondition}
                  onChange={(e) => setForm({ ...form, patientCondition: e.target.value })}
                  rows={2}
                  placeholder="请描述病情"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">既往史</Label>
                <Textarea
                  value={form.pastHistory}
                  onChange={(e) => setForm({ ...form, pastHistory: e.target.value })}
                  rows={2}
                  placeholder="请描述既往病史"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">既往手术史</Label>
                <Textarea
                  value={form.pastSurgeryHistory}
                  onChange={(e) => setForm({ ...form, pastSurgeryHistory: e.target.value })}
                  rows={2}
                  placeholder="请描述既往手术史"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">合并症</Label>
                <Textarea
                  value={form.comorbidities}
                  onChange={(e) => setForm({ ...form, comorbidities: e.target.value })}
                  rows={2}
                  placeholder="请描述合并症"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术编码</Label>
                  <Input
                    value={form.surgeryCode}
                    onChange={(e) => setForm({ ...form, surgeryCode: e.target.value })}
                    className="h-9"
                    placeholder="请输入手术编码"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术间</Label>
                  <SearchableSelect
                    items={OPERATING_ROOMS.map((r) => ({ value: r, label: r }))}
                    value={form.operatingRoom}
                    onChange={(v) => setForm({ ...form, operatingRoom: (v as { value: string; label: string }).value })}
                    searchKeys={['label']}
                    labelKey="label"
                    valueKey="value"
                    placeholder="请选择或输入手术间"
                    allowCreate
                    onCreate={(kw) => setForm({ ...form, operatingRoom: kw })}
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术日期</Label>
                  <DatePicker
                    value={form.scheduledDate ? form.scheduledDate.slice(0, 10) : ''}
                    onChange={(val) => setForm({ ...form, scheduledDate: val })}
                    placeholder="请选择手术日期"
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">预计时长（分钟）</Label>
                  <div className="flex items-center">
                    <Input
                      type="number"
                      value={form.estimatedDuration}
                      onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                      className="h-9 flex-1 rounded-r-none border-r-0"
                      placeholder="请输入预计时长"
                    />
                    <span className="flex h-9 items-center rounded-r-md border border-l-0 border-input bg-secondary/30 px-3 text-sm text-slate-500">分钟</span>
                  </div>
                </div>
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">植入物/器材</Label>
                <Textarea
                  value={form.implants}
                  onChange={(e) => setForm({ ...form, implants: e.target.value })}
                  rows={2}
                  placeholder="请描述植入物或器材"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前用药</Label>
                <Textarea
                  value={form.preoperativeMeds}
                  onChange={(e) => setForm({ ...form, preoperativeMeds: e.target.value })}
                  rows={2}
                  placeholder="请描述术前用药"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术前准备</Label>
                <Textarea
                  value={form.preoperativePrep}
                  onChange={(e) => setForm({ ...form, preoperativePrep: e.target.value })}
                  rows={2}
                  placeholder="请描述术前准备"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉要求</Label>
                <Textarea
                  value={form.anesthesiaRequirements}
                  onChange={(e) => setForm({ ...form, anesthesiaRequirements: e.target.value })}
                  rows={2}
                  placeholder="请描述麻醉要求"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术中特殊要求</Label>
                <Textarea
                  value={form.intraoperativeRequirements}
                  onChange={(e) => setForm({ ...form, intraoperativeRequirements: e.target.value })}
                  rows={2}
                  placeholder="请描述术中特殊要求"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">术后注意事项</Label>
                <Textarea
                  value={form.postoperativeNotes}
                  onChange={(e) => handleDraftFieldChange('postoperativeNotes', e.target.value)}
                  rows={2}
                  placeholder="请描述术后注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">特殊注意</Label>
                <Textarea
                  value={form.specialNotes}
                  onChange={(e) => handleDraftFieldChange('specialNotes', e.target.value)}
                  rows={2}
                  placeholder="请描述特殊注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">科主任意见</Label>
                <Textarea
                  value={form.deptApprovalOpinion}
                  onChange={(e) => handleDraftFieldChange('deptApprovalOpinion', e.target.value)}
                  rows={2}
                  placeholder="请输入科主任意见"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉科意见</Label>
                <Textarea
                  value={form.anesthesiaOpinion}
                  onChange={(e) => setForm({ ...form, anesthesiaOpinion: e.target.value })}
                  rows={2}
                  placeholder="请输入麻醉科意见"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">手术目的</Label>
                <Textarea
                  value={form.surgeryPurpose}
                  onChange={(e) => setForm({ ...form, surgeryPurpose: e.target.value })}
                  rows={2}
                  placeholder="请描述手术目的"
                />
              </div>
              <div className="col-span-2 mt-4 pt-4 border-t border-dashed border-slate-200">
                <Label className="text-sm font-semibold text-slate-700 mb-3 block">签名</Label>
                <div className="grid grid-cols-3 gap-3">
                  <SignatureEditor
                    label="申请医师签名"
                    role="doctor"
                    value={signatures.applicant}
                    onChange={(v) => {
                      setSignatures((s) => ({ ...s, applicant: v }));
                      if (v.signerName && v.signerName !== form.surgeonName) {
                        setForm((f) => ({ ...f, surgeonName: v.signerName }));
                      }
                    }}
                    defaultDate={new Date().toISOString()}
                  />
                  <SignatureEditor
                    label="科主任审批签名"
                    role="doctor"
                    value={signatures.deptApprover}
                    onChange={(v) => setSignatures((s) => ({ ...s, deptApprover: v }))}
                    defaultDate={new Date().toISOString()}
                  />
                  <SignatureEditor
                    label="麻醉科审批签名"
                    role="anesthesia"
                    value={signatures.anesthesiaApprover}
                    onChange={(v) => {
                      setSignatures((s) => ({ ...s, anesthesiaApprover: v }));
                      if (v.signerName && v.signerName !== form.anesthesiologistName) {
                        setForm((f) => ({ ...f, anesthesiologistName: v.signerName }));
                      }
                    }}
                    defaultDate={new Date().toISOString()}
                  />
                </div>
              </div>
            </div>
          </div>
      </A4DocumentDialog>

      {/* 详情对话框 - A4 样式 */}
      <A4DocumentDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={`手术申请详情 - ${selectedRecord?.patientName || ''}`}
        titleBadge={
          selectedRecord && (
            <Badge
              variant="secondary"
              className={`text-xs ${STATUS_COLORS[selectedRecord.status]}`}
            >
              {STATUS_LABELS[selectedRecord.status]}
            </Badge>
          )
        }
        paperPadding="20mm"
        footerActions={
          <>
            {selectedRecord && selectedRecord.status !== 'cancelled' && (
              <Button
                variant="outline"
                onClick={() => {
                  setDetailOpen(false);
                  setTimeout(() => selectedRecord && openEdit(selectedRecord), 50);
                }}
              >
                <Edit3 className="w-4 h-4 mr-1" /> 重新编辑
              </Button>
            )}
            <Button variant="outline" onClick={handleExportTemplate} className="btn-nowrap">
              <FileText className="w-4 h-4 mr-1" /> 导出模板
            </Button>
            <Button variant="outline" onClick={handleExportDocx} className="btn-nowrap">
              <FileText className="w-4 h-4 mr-1" /> 导出Word
            </Button>
            <Button variant="outline" onClick={handleExportImage} className="btn-nowrap">
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={openEmailDialog} className="btn-nowrap">
              <Mail className="w-4 h-4 mr-1" /> 发送到患者邮箱
            </Button>
            <Button onClick={handlePrint} className="btn-nowrap">
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        {selectedRecord && (
          <SurgeryRequestPrint
            className="surgery-request-print"
            data={{
              id: selectedRecord.id,
              requestNo: selectedRecord.requestNo,
              patient: selectedRecord.patientName,
              gender: selectedRecord.patientGender === 'male' ? '男' : selectedRecord.patientGender === 'female' ? '女' : '',
              age: selectedRecord.patientAge || '',
              dept: resolveDeptName(selectedRecord.department),
              surgeryDept: resolveDeptName(selectedRecord.surgeryDepartment || selectedRecord.department),
              bedNo: selectedRecord.bedNo || '',
              patientNo: hideIfUuid(selectedRecord.inpatientId)
                || hideIfUuid((selectedRecord as HisSurgeryRequest & { inpatientNo?: string }).inpatientNo)
                || hideIfUuid((selectedRecord as HisSurgeryRequest & { outpatientNo?: string }).outpatientNo)
                || '',
              medicalRecordNo: hideIfUuid(selectedRecord.medicalRecordNo) || '',
              outpatientNoDisplay: hideIfUuid(selectedRecord.clinicRecordId)
                || hideIfUuid((selectedRecord as HisSurgeryRequest & { outpatientNo?: string }).outpatientNo)
                || '',
              surgeries: selectedRecord.surgeryItems && selectedRecord.surgeryItems.length > 0
                ? selectedRecord.surgeryItems.map((item) => ({
                    name: item.name,
                    code: item.code || '',
                    level: item.level || '',
                  }))
                : [{ name: selectedRecord.surgeryName || '', code: selectedRecord.surgeryCode || '', level: '' }],
              surgerySite: selectedRecord.surgerySite || '',
              surgeryPosition: selectedRecord.surgeryPosition || '',
              incisionType: selectedRecord.incisionType || '',
              needIcu: selectedRecord.needIcu || '',
              bloodPreparation: selectedRecord.bloodPreparation || '',
              bloodAmount: selectedRecord.bloodAmount || '',
              bloodLoss: selectedRecord.bloodLoss || '',
              skinTest: selectedRecord.skinTest || '',
              level: SURGERY_LEVELS.find((l) => l.value === selectedRecord.surgeryLevel)?.label || '',
              date: selectedRecord.scheduledDate || '',
              doctor: selectedRecord.surgeonName || '',
              firstAssistant: selectedRecord.assistantName || '',
              secondAssistant: selectedRecord.secondAssistantName || '',
              anesthesiologist: selectedRecord.anesthesiologistName || '',
              scrubNurse: selectedRecord.scrubNurse || '',
              circulatingNurse: selectedRecord.circulatingNurse || '',
              operatingRoom: selectedRecord.operatingRoom || '',
              estimatedDuration: selectedRecord.estimatedDuration || '',
              estimatedDurationDisplay: selectedRecord.estimatedDuration
                ? `${selectedRecord.estimatedDuration}${/分钟/.test(String(selectedRecord.estimatedDuration)) ? '' : ' 分钟'}`
                : '',
              pastHistory: selectedRecord.pastHistory || '',
              pastSurgeryHistory: (selectedRecord as HisSurgeryRequest & { pastSurgeryHistory?: string }).pastSurgeryHistory || '',
              comorbidities: selectedRecord.comorbidities || '',
              patientCondition: selectedRecord.patientCondition || '',
              surgeryCode: selectedRecord.surgeryCode || '',
              implants: selectedRecord.implants || '',
              preoperativeMeds: selectedRecord.preoperativeMeds || '',
              preoperativePrep: selectedRecord.preoperativePrep || '',
              anesthesiaRequirements: selectedRecord.anesthesiaRequirements || '',
              intraoperativeRequirements: selectedRecord.intraoperativeRequirements || '',
              postoperativeNotes: selectedRecord.postoperativeNotes
                || getDraftFromLocalStorage(selectedRecord.id)?.postoperativeNotes
                || '',
              specialNotes: selectedRecord.specialNotes
                || getDraftFromLocalStorage(selectedRecord.id)?.specialNotes
                || '',
              directorOpinion: selectedRecord.deptApprovalOpinion
                || getDraftFromLocalStorage(selectedRecord.id)?.deptApprovalOpinion
                || '',
              anesthesiaOpinion: selectedRecord.anesthesiaOpinion || '',
              urgency: SURGERY_TYPES.find((t) => t.value === selectedRecord.surgeryType)?.label || '择期',
              anesthesiaType: selectedRecord.anesthesiaType || '',
              diagnosis: selectedRecord.diagnosis
                ? [{ key: 'd1', name: selectedRecord.diagnosis, code: '' }]
                : [],
              surgeryIndication: selectedRecord.indication || '',
              surgeryPurpose: selectedRecord.surgeryPurpose || '',
              createdAt: selectedRecord.createdAt,
              directorSignName: selectedRecord.deptApprover || '',
              directorTitle: '',
              directorApprovedAt: selectedRecord.deptApprovedAt || '',
              anesthesiologistSignName: selectedRecord.anesthesiaApprover || '',
              anesDate: selectedRecord.anesthesiaApprovedAt || '',
              applicantTitle: '',
              applicantSignerName: selectedRecord.applicantSignerName || '',
              applicantSignImageKey: selectedRecord.applicantSignImageKey || '',
              applicantSignedAt: selectedRecord.applicantSignedAt || '',
              deptApproverSignerName: selectedRecord.deptApproverSignerName || '',
              deptApproverSignImageKey: selectedRecord.deptApproverSignImageKey || '',
              deptApproverSignedAt: selectedRecord.deptApproverSignedAt || '',
              anesthesiaApproverSignerName: selectedRecord.anesthesiaApproverSignerName || '',
              anesthesiaApproverSignImageKey: selectedRecord.anesthesiaApproverSignImageKey || '',
              anesthesiaApproverSignedAt: selectedRecord.anesthesiaApproverSignedAt || '',
            }}
            embedded
          />
        )}
      </A4DocumentDialog>

      {/* 发送邮件对话框 */}
      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>发送手术申请单邮件</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="email-recipient">收件人邮箱 *</Label>
              <Input
                id="email-recipient"
                type="email"
                placeholder="请输入收件人邮箱"
                value={emailForm.recipientEmail}
                onChange={(e) => setEmailForm({ ...emailForm, recipientEmail: e.target.value })}
              />
              {emailForm.recipientEmail && !EMAIL_REGEX.test(emailForm.recipientEmail) && (
                <p className="text-xs text-red-500">邮箱格式不正确</p>
              )}
              {!emailForm.recipientEmail && (
                <p className="text-xs text-red-500">请填写收件人邮箱</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-subject">主题</Label>
              <Input
                id="email-subject"
                placeholder="邮件主题"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-body">正文</Label>
              <Textarea
                id="email-body"
                placeholder="邮件正文"
                value={emailForm.body}
                onChange={(e) => setEmailForm({ ...emailForm, body: e.target.value })}
                rows={8}
                className="resize-y"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="email-attach"
                checked={emailForm.attachDocument}
                onCheckedChange={(checked) =>
                  setEmailForm({ ...emailForm, attachDocument: Boolean(checked) })
                }
              />
              <label
                htmlFor="email-attach"
                className="text-sm font-medium leading-none cursor-pointer text-slate-700"
              >
                附上文书图片
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSendEmail} disabled={emailSending || !emailForm.recipientEmail || !EMAIL_REGEX.test(emailForm.recipientEmail)}>
              {emailSending ? '发送中...' : '发送'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 操作对话框 */}
      <Dialog open={actionDialog.open} onOpenChange={(o) => !o && setActionDialog({ type: '', open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.type === 'submit' && '提交申请'}
              {actionDialog.type === 'dept_approve' && '科主任审批'}
              {actionDialog.type === 'dept_reject' && '拒绝申请'}
              {actionDialog.type === 'anesthesia_approve' && '麻醉审批'}
              {actionDialog.type === 'schedule' && '手术排程'}
              {actionDialog.type === 'start' && '开始手术'}
              {actionDialog.type === 'complete' && '完成手术'}
              {actionDialog.type === 'cancel' && '取消申请'}
              {actionDialog.type === 'delete' && '删除申请'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(actionDialog.type === 'dept_approve' ||
              actionDialog.type === 'anesthesia_approve' ||
              actionDialog.type === 'dept_reject') && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审批人</Label>
                  {actionDialog.type === 'anesthesia_approve' ? (
                    <AnesthesiologistSelect
                      value={actionForm.approverName || ''}
                      onChange={(a) =>
                        setActionForm({ ...actionForm, approverName: a.name })
                      }
                      placeholder="请选择麻醉科审批人"
                    />
                  ) : (
                    <DoctorSelect
                      value={actionForm.approverName || ''}
                      onChange={(d) =>
                        setActionForm({ ...actionForm, approverName: d.name })
                      }
                      placeholder="请选择审批人"
                    />
                  )}
                </div>
                {actionForm.approverName && (
                  <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 border border-dashed border-slate-200 rounded-md">
                    <Image
                      src={getSignatureByName(actionForm.approverName, actionDialog.type === 'anesthesia_approve' ? 'anesthesia' : 'doctor')}
                      alt={`${actionForm.approverName}签名预览`}
                      className="h-8 w-auto max-w-[140px] object-contain opacity-90"
                    />
                    <span className="text-xs text-slate-500">签名将使用该人签名图</span>
                  </div>
                )}
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审批日期</Label>
                  <Input
                    type="datetime-local"
                    step="1"
                    value={actionForm.approvalDate || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, approvalDate: e.target.value })
                    }
                    className="h-9"
                  />
                  <p className="text-xs text-slate-400 mt-1">请手动选择审批日期和时间（时分秒可编辑）</p>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审批意见</Label>
                  <Textarea
                    value={actionForm.opinion || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, opinion: e.target.value })
                    }
                    rows={3}
                    placeholder="请输入审批意见"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'schedule' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">手术日期</Label>
                    <DatePicker
                      value={actionForm.scheduledDate || ''}
                      onChange={(val) =>
                        setActionForm({ ...actionForm, scheduledDate: val })
                      }
                      placeholder="请选择手术日期"
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">手术时间</Label>
                    <div className="relative">
                      <Input
                        type="time"
                        value={actionForm.scheduledTime || ''}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, scheduledTime: e.target.value })
                        }
                        className="h-9 pr-10"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">手术室</Label>
                    <SearchableSelect
                      items={OPERATING_ROOMS.map((r) => ({ id: r, name: r }))}
                      value={actionForm.operatingRoom || ''}
                      onChange={(item: { id: string; name: string }) =>
                        setActionForm({ ...actionForm, operatingRoom: item.id })
                      }
                      searchKeys={['name']}
                      labelKey="name"
                      valueKey="id"
                      placeholder="请选择手术室"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">麻醉师</Label>
                    <AnesthesiologistSelect
                      value={actionForm.anesthesiologistName || ''}
                      onChange={(a) =>
                        setActionForm({ ...actionForm, anesthesiologistName: a.name })
                      }
                      placeholder="请选择麻醉医师"
                    />
                  </div>
                </div>
              </>
            )}
            {actionDialog.type === 'complete' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">实际开始时间</Label>
                    <div className="relative">
                      <Input
                        type="datetime-local"
                        value={actionForm.actualStartTime || ''}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, actualStartTime: e.target.value })
                        }
                        className="h-9 pr-10"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">实际结束时间</Label>
                    <div className="relative">
                      <Input
                        type="datetime-local"
                        value={actionForm.actualEndTime || ''}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, actualEndTime: e.target.value })
                        }
                        className="h-9 pr-10"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术小结</Label>
                  <Textarea
                    value={actionForm.surgerySummary || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, surgerySummary: e.target.value })
                    }
                    rows={4}
                    placeholder="请填写手术小结"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'submit' && (
              <p className="text-sm text-slate-600">确定提交该手术申请？提交后将进入科主任审批流程。</p>
            )}
            {actionDialog.type === 'start' && (
              <p className="text-sm text-slate-600">确定开始手术？状态将变更为「手术中」。</p>
            )}
            {actionDialog.type === 'cancel' && (
              <p className="text-sm text-slate-600">确定取消该手术申请？取消后不可恢复。</p>
            )}
            {actionDialog.type === 'delete' && (
              <p className="text-sm text-slate-600">
                确认删除该申请记录？删除后不可恢复。
                {selectedRecord && (
                  <span className="block mt-2 text-xs text-slate-500">
                    患者：{selectedRecord.patientName}｜手术：{selectedRecord.surgeryName}｜编号：{selectedRecord.requestNo}
                  </span>
                )}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ type: '', open: false })}>
              取消
            </Button>
            <Button
              className={
                actionDialog.type === 'cancel' || actionDialog.type === 'delete'
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-[#2b6cb0] hover:bg-[#2c5282]'
              }
              onClick={confirmAction}
              disabled={isActionPending}
            >
              {actionDialog.type === 'delete' ? (
                <>
                  <Trash2 className="w-4 h-4 mr-1" /> 删除
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-1" /> 确认
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiFloatingPanel
        open={aiPanelOpen}
        title="AI · 手术申请单"
        system={surgeryAiSystem}
        context={surgeryAiContext()}
        onInsert={(text) => {
          if (!applySurgeryAiText(text)) {
            toast.error('AI 回复不是有效 JSON，请让它按手术申请单格式重写');
          }
        }}
        onClose={() => setAiPanelOpen(false)}
        storageKey="or-surgery-request-ai-panel"
        fieldLabel="手术申请单"
        insertLabel="写入申请单"
        placeholder="告诉 AI 这台手术要怎么写，例如：患者有青霉素过敏，手术时长预计2小时，需要备血400ml…"
        emptyHint="直接说要求，AI 会按手术申请单格式撰写；也可以先点下方快捷指令。"
        quickPrompts={[
          { label: '按现有病情撰写', prompt: '请根据当前患者信息、拟行手术和术前诊断，撰写完整的手术申请单内容。' },
          { label: '补充过敏与备血', prompt: '请撰写手术申请单，并重点写清过敏史、备血需求和术前准备。' },
          { label: '按急诊手术写', prompt: '请按急诊手术撰写手术申请单，突出手术指征、风险与术中术后注意事项。' },
        ]}
      />
    </div>
  );
}
