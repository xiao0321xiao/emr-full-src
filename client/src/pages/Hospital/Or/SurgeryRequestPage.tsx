import { useState, useMemo } from 'react';
import ReactDOMServer from 'react-dom/server';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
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
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { SearchableTableSelect } from '@client/src/components/SearchableTableSelect';
import { Textarea } from '@client/src/components/ui/textarea';
import { PatientSelect, DepartmentSelect, SurgerySelect, DiagnosisSelect, BedSelect, DoctorSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';
import type { DiagnosisItem } from '@client/src/components/selectors/DiagnosisSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { PRINT_HEADER_CSS, buildPrintHeaderHtml } from '@client/src/utils/print-header';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import SurgeryRequestPrint, { SurgeryRequestPrint as SurgeryRequestPrintNamed } from '@client/src/components/SurgeryRequestPrint';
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
  submitSurgeryRequest,
  approveSurgeryRequest,
  scheduleSurgery,
  startSurgery,
  completeSurgery,
  cancelSurgeryRequest,
  deleteSurgeryRequest,
} from '@client/src/api/his';
import { getWardsByDepartment, BED_LIST } from '@client/src/data/beds';
import { searchSurgeries } from '@client/src/data/surgery-search';
import { SURGERY_SITES } from '@client/src/data/surgery-sites';
import type {
  HisSurgeryRequest,
  HisSurgeryStatus,
  HisSurgeryLevel,
  HisSurgeryType,
} from '@shared/api.interface';
import { INITIAL_ROOMS } from './constants';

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

export default function SurgeryRequestPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SurgeryTab>('mine');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisSurgeryRequest | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});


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
    surgeonName: '乐可',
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
    surgerySite: '',
    surgeryPosition: '',
    incisionType: '',
    needIcu: '否',
    bloodPreparation: '否',
    bloodAmount: '',
    skinTest: '否',
    isDaySurgery: '否',
    patientCondition: '',
    surgeryPurpose: '',
    medicalRecordNo: '',
    allergies: '',
    pastHistory: '',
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
    surgeryLevel: HisSurgeryLevel;
    surgeryType: HisSurgeryType;
  }
  const [surgeryRows, setSurgeryRows] = useState<SurgeryRow[]>([
    { id: `surg_row_0`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
  ]);

  const addSurgeryRow = () => {
    setSurgeryRows((prev) => [
      ...prev,
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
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
  const defaultSurgeonName = currentUser?.userName || '乐可';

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
    return items;
  }, [data, tabStatusFilter, activeTab]);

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

  // 新建
  const createMutation = useMutation({
    mutationFn: () => {
      // 诊断多选数组 join 为逗号分隔字符串，兼容后端 diagnosis string 字段
      const diagnosisStr = form.diagnosisItems
        .map((d) => d.name)
        .filter(Boolean)
        .join('、');
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { diagnosis: _diagIds, diagnosisItems, surgeonTitle: _st, assistantTitle: _at, ...rest } = form;
      const primary = primarySurgery;
      return createSurgeryRequest({
        ...rest,
        diagnosis: diagnosisStr,
        surgeryName: allSurgeryNamesStr || form.surgeryName || '未指定手术',
        surgeryLevel: primary.surgeryLevel || form.surgeryLevel,
        surgeryType: primary.surgeryType || form.surgeryType,
        surgerySite: form.surgerySite,
        surgeryPosition: form.surgeryPosition,
        incisionType: form.incisionType,
        needIcu: form.needIcu,
        bloodPreparation: form.bloodPreparation,
        bloodAmount: form.bloodPreparation === '是' ? form.bloodAmount : '',
        skinTest: form.skinTest,
        isDaySurgery: form.isDaySurgery,
        patientCondition: form.patientCondition,
        surgeryPurpose: form.surgeryPurpose,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术申请创建成功');
      setCreateOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('创建手术申请失败', err);
      toast.error('创建失败');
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

    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      patientGender: genderCode as 'male' | 'female' | 'other',
      patientAge: String(patient.age || ''),
      department: patient.department || '',
      surgeryDepartment: patient.department || '',
      ward: '',
      bedNo: patient.bedNo || '',
      inpatientNo: patient.inpatientNo || '',
      outpatientNo: patient.outpatientNo || '',
      diagnosis: diagIds,
      diagnosisItems: diagItems,
    }));
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedSurgeryDeptId(matchedDept?.id || '');
    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId('');
    // 重置手术行为空行
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
    setSelectedSurgeryId('');
  };

  // 科室选择联动：清空病区和床号，不自动选中病区
  const handleDepartmentChange = (dept: { id: string; name: string }) => {
    setSelectedDeptId(dept.id);
    setForm((prev) => ({
      ...prev,
      department: dept.name,
      ward: '',
      bedNo: '',
    }));
    setSelectedBedId('');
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
        return [{ id: `surg_row_${Date.now()}`, surgeryId: surgery.id, surgeryName: surgery.name, surgeryLevel: newLevel, surgeryType: 'elective' }];
      }
      const updated = [...prev];
      updated[0] = { ...updated[0], surgeryId: surgery.id, surgeryName: surgery.name, surgeryLevel: newLevel };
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
      department: '',
      surgeryDepartment: '',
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
      surgerySite: '',
      surgeryPosition: '',
      incisionType: '',
      needIcu: '否',
      bloodPreparation: '否',
      bloodAmount: '',
      skinTest: '否',
      isDaySurgery: '否',
      patientCondition: '',
      surgeryPurpose: '',
      medicalRecordNo: '',
      allergies: '',
      pastHistory: '',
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
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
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

    // 床位匹配（BedSelect 用 id 作 valueKey）
    let matchedBedId = '';
    if (record.bedNo) {
      const bed = BED_LIST.find((b) => b.bedNo === record.bedNo);
      matchedBedId = bed?.id || '';
    }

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
      surgeryDepartment: record.surgeryDepartment || record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
      inpatientNo: record.inpatientId || '',
      outpatientNo: record.clinicRecordId || '',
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
      surgerySite: record.surgerySite || '',
      surgeryPosition: record.surgeryPosition || '',
      incisionType: record.incisionType || '',
      needIcu: record.needIcu || '否',
      bloodPreparation: record.bloodPreparation || '否',
      bloodAmount: record.bloodAmount || '',
      skinTest: record.skinTest || '否',
      isDaySurgery: record.isDaySurgery || '否',
      patientCondition: record.patientCondition || '',
      surgeryPurpose: record.surgeryPurpose || '',
      medicalRecordNo: record.medicalRecordNo || '',
      allergies: record.allergies || '',
      pastHistory: record.pastHistory || '',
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

    // 手术行：从已保存的手术名初始化
    if (surgeryNamesFromRecord.length > 0) {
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
          surgeryLevel: idx === 0 ? (record.surgeryLevel || 'level_2') : 'level_2',
          surgeryType: idx === 0 ? (record.surgeryType || 'elective') : 'elective',
        };
      });
      setSurgeryRows(rows);
      setSelectedSurgeryId(rows[0]?.surgeryId || matchedSurgeryId);
    } else {
      setSurgeryRows([
        { id: `edit_surg_0_${Date.now()}`, surgeryId: matchedSurgeryId, surgeryName: firstSurgeryName, surgeryLevel: record.surgeryLevel || 'level_2', surgeryType: record.surgeryType || 'elective' },
      ]);
      setSelectedSurgeryId(matchedSurgeryId);
    }

    setSelectedPatientId('');
    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId(matchedBedId);
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedSurgeryDeptId(matchedSurgeryDept?.id || matchedDept?.id || '');
    setEditOpen(true);
  };

  const editMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecord) return Promise.reject(new Error('无记录'));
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
      return updateSurgeryRequest(selectedRecord.id, {
        patientName: form.patientName,
        patientGender: form.patientGender,
        patientAge: form.patientAge,
        department: form.department,
        surgeryDepartment: form.surgeryDepartment,
        ward: form.ward,
        bedNo: form.bedNo,
        surgeryName: surgeryNames || form.surgeryName,
        surgeryLevel: primary?.surgeryLevel || form.surgeryLevel,
        surgeryType: primary?.surgeryType || form.surgeryType,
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
        surgerySite: form.surgerySite,
        surgeryPosition: form.surgeryPosition,
        incisionType: form.incisionType,
        needIcu: form.needIcu,
        bloodPreparation: form.bloodPreparation,
        bloodAmount: form.bloodPreparation === '是' ? form.bloodAmount : '',
        skinTest: form.skinTest,
        isDaySurgery: form.isDaySurgery,
        patientCondition: form.patientCondition,
        surgeryPurpose: form.surgeryPurpose,
        medicalRecordNo: form.medicalRecordNo,
        allergies: form.allergies,
        pastHistory: form.pastHistory,
        comorbidities: form.comorbidities,
        surgeryCode: form.surgeryCode,
        implants: form.implants,
        preoperativeMeds: form.preoperativeMeds,
        preoperativePrep: form.preoperativePrep,
        anesthesiaRequirements: form.anesthesiaRequirements,
        intraoperativeRequirements: form.intraoperativeRequirements,
        postoperativeNotes: form.postoperativeNotes,
        specialNotes: form.specialNotes,
        deptApprovalOpinion: form.deptApprovalOpinion,
        anesthesiaOpinion: form.anesthesiaOpinion,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术申请更新成功');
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

  // 签名图 HTML 辅助
  const buildSignatureImgHtml = (name: string, role: 'doctor' | 'anesthesia' | 'nurse' = 'doctor'): string => {
    if (!name) return '';
    const sigUrl = getSignatureByName(name, role);
    return `<img src="${sigUrl}" class="signature-img" alt="${name}签名" onerror="this.style.display='none'" />`;
  };

  // ===== A4 文档版式 =====
  const buildPrintHtml = (r: HisSurgeryRequest, autoPrint = true): string => {
    const genderText = r.patientGender === 'male' ? '男' : r.patientGender === 'female' ? '女' : '';
    const levelText = SURGERY_LEVELS.find((l) => l.value === r.surgeryLevel)?.label || '';
    const typeText = SURGERY_TYPES.find((t) => t.value === r.surgeryType)?.label || '';
    const requestDate = r.createdAt ? new Date(r.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-') : '';
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>手术申请单 - ${r.patientName}</title>
<style>
  @page { size: A4; margin: 15mm 18mm; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  .print-page { position: relative; width: 210mm; padding: 15mm 18mm; box-sizing: border-box; background: #fff; page-break-after: always; }
  ${PRINT_HEADER_CSS}
  .print-header-right { bottom: 4px; top: auto; transform: none; font-family: "SimSun", "宋体", serif; }
  .print-header-divider { margin-bottom: 16px; }
  .info-table { width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; }
  .info-table td { border: 1px solid #000; padding: 4px 6px; font-size: 14px; background: #fff; color: #000; word-break: break-word; overflow-wrap: anywhere; white-space: pre-wrap; line-height: 1.5; vertical-align: middle; }
  .info-label { width: 90px; background: #fff !important; color: #000 !important; text-align: right; font-weight: bold; padding-right: 8px; white-space: nowrap; }
  .info-label::after { content: "："; }
  .section-title { font-weight: bold; font-size: 15px; margin: 14px 0 8px; border-bottom: 1px solid #000; padding-bottom: 4px; color: #000; }
  .content-box { border: 1px solid #000; padding: 10px 12px; min-height: 60px; white-space: pre-wrap; line-height: 1.8; background: #fff; color: #000; word-break: break-word; overflow-wrap: anywhere; }
  .signature-block-v2 { margin-top: 24px; display: flex; flex-direction: row; flex-wrap: wrap; gap: 12px 24px; justify-content: flex-end; page-break-inside: avoid; }
  .signature-item-v2 { min-width: 160px; width: 160px; display: flex; flex-direction: column; gap: 4px; align-items: stretch; }
  .signature-item-top { display: flex; align-items: baseline; justify-content: space-between; font-size: 13px; font-weight: 400; color: #000; white-space: nowrap; width: 100%; }
  .signature-item-top .left-label { flex-shrink: 0; font-size: 13px; font-weight: 400; color: #000; }
  .signature-item-top .right-title { flex-shrink: 0; font-size: 12px; }
  .signature-img-wrap { width: 160px; height: 40px; display: flex; align-items: center; justify-content: center; margin-top: 2px; border-bottom: 1px solid #000; overflow: visible; }
  .signature-img-wrap img { height: 38px; width: auto; max-width: 100%; object-fit: contain; background: transparent; display: block; }
  .signature-item-date { font-size: 12px; color: #000; text-align: right; white-space: nowrap; }
</style></head><body>
  <div class="print-page">
    ${buildPrintHeaderHtml({
      emblemUrl,
      title: '手 术 申 请 单',
      cnFontSize: 22,
      cnLetterSpacing: '4px',
      enFontSize: 11,
      enLetterSpacing: '0.5px',
      titleFontSize: 24,
      titleLetterSpacing: '0.25em',
      titleMarginTop: 2,
      titleMarginBottom: 4,
      hospitalBlockWidth: 260,
      cnEnGap: 0,
      rightContentHtml: `<div>申请单号：${r.requestNo || ''}</div>`,
    })}

    <table class="info-table">
      <tr>
        <td class="info-label">患者姓名</td>
        <td style="width: 28%;">${r.patientName || ''}</td>
        <td class="info-label">性别</td>
        <td style="width: 22%;">${genderText}</td>
        <td class="info-label">年龄</td>
        <td style="width: 20%;">${r.patientAge || ''} 岁</td>
      </tr>
      <tr>
        <td class="info-label">申请科室</td>
        <td>${r.department || ''}</td>
        <td class="info-label">手术科室</td>
        <td>${r.surgeryDepartment || ''}</td>
        <td class="info-label">病房</td>
        <td>${r.ward || ''}</td>
      </tr>
      <tr>
        <td class="info-label">床号</td>
        <td>${r.bedNo || ''}</td>
        <td class="info-label"></td>
        <td></td>
        <td class="info-label"></td>
        <td></td>
      </tr>
    </table>

    <div class="section-title">术前诊断</div>
    <div class="content-box">${r.diagnosis || ''}</div>

    <div class="section-title">手术名称</div>
    <div class="content-box">${r.surgeryName || ''}（${levelText} · ${typeText}）</div>

    <div class="section-title">手术指征 / 理由</div>
    <div class="content-box" style="min-height: 80px;">${r.indication || ''}</div>

    <table class="info-table" style="margin-top: 14px;">
      <tr>
        <td class="info-label">手术部位</td>
        <td style="width: 22%;">${r.surgerySite || ''}</td>
        <td class="info-label">手术体位</td>
        <td style="width: 22%;">${r.surgeryPosition || ''}</td>
        <td class="info-label">切口类型</td>
        <td style="width: 22%;">${r.incisionType || ''}</td>
      </tr>
      <tr>
        <td class="info-label">是否ICU</td>
        <td>${r.needIcu || '否'}</td>
        <td class="info-label">是否备血</td>
        <td>${r.bloodPreparation || '否'}</td>
        <td class="info-label">备血量</td>
        <td>${r.bloodAmount || ''}</td>
      </tr>
      <tr>
        <td class="info-label">是否皮试</td>
        <td>${r.skinTest || '否'}</td>
        <td class="info-label">是否日间</td>
        <td>${r.isDaySurgery || '否'}</td>
        <td class="info-label"></td>
        <td></td>
      </tr>
    </table>

    <div class="section-title">病情</div>
    <div class="content-box" style="min-height: 60px;">${r.patientCondition || ''}</div>

    <div class="section-title">手术目的</div>
    <div class="content-box" style="min-height: 60px;">${r.surgeryPurpose || ''}</div>

    <table class="info-table" style="margin-top: 14px;">
      <tr>
        <td class="info-label">拟施麻醉方式</td>
        <td style="width: 40%;">${r.anesthesiaType || ''}</td>
        <td class="info-label">手术医师</td>
        <td>${r.surgeonName || ''}</td>
      </tr>
      <tr>
        <td class="info-label">助手</td>
        <td>${r.assistantName || ''}</td>
        <td class="info-label">麻醉医师</td>
        <td>${r.anesthesiologistName || ''}</td>
      </tr>
    </table>

    <div class="signature-block-v2">
      <div class="signature-item-v2">
        <div class="signature-item-top">
          <span class="left-label">申请医师：${r.surgeonName || ''}</span>
        </div>
        <div class="signature-img-wrap">
          ${buildSignatureImgHtml(r.surgeonName || '', 'doctor')}
        </div>
        <div class="signature-item-date">${requestDate}</div>
      </div>
      <div class="signature-item-v2">
        <div class="signature-item-top">
          <span class="left-label">科主任审批：${r.deptApprover || ''}</span>
        </div>
        <div class="signature-img-wrap">
          ${buildSignatureImgHtml(r.deptApprover || '', 'doctor')}
        </div>
        <div class="signature-item-date">${requestDate}</div>
      </div>
      <div class="signature-item-v2">
        <div class="signature-item-top">
          <span class="left-label">麻醉科审批：${r.anesthesiologistName || ''}</span>
        </div>
        <div class="signature-img-wrap">
          ${buildSignatureImgHtml(r.anesthesiologistName || '', 'anesthesia')}
        </div>
        <div class="signature-item-date">${requestDate}</div>
      </div>
    </div>

    <div style="border-bottom: 2px solid #000; margin-top: 40px;"></div>
  </div>
</body></html>
`;
  };

  const handlePrint = () => {
    const printEl = document.getElementById('surgery-request-paper');
    if (!printEl) {
      toast.error('未找到打印内容');
      return;
    }
    const clone = printEl.cloneNode(true) as HTMLElement;
    clone.style.width = '100%';
    clone.style.minHeight = 'auto';
    clone.style.padding = '0';
    clone.style.margin = '0';

    const imgs = clone.querySelectorAll('img');
    imgs.forEach((img: HTMLImageElement) => {
      if (img.src && !img.src.startsWith('data:')) {
        img.setAttribute('src', img.src);
      }
    });

    const css = `
      @page { size: A4; margin: 15mm 12mm; }
      body {
        font-family: "SimSun","宋体",serif;
        font-size: 12px;
        color: #000;
        margin: 0;
        background: #fff;
        line-height: 1.4;
      }
      table { border-collapse: collapse; width: 100%; table-layout: fixed; }
      th, td { border: 1px solid #000; padding: 3px 6px; font-size: 12px; font-family: "SimSun","宋体",serif; color: #000; vertical-align: middle; }
      th { font-weight: 700; background: #fff; text-align: center; }
      img { max-height: 38px; width: auto; object-fit: contain; vertical-align: bottom; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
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
      @media print {
        .print-toolbar { display: none !important; }
        body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
      }
    `;

    const toolbar = `
      <div class="print-toolbar">
        <button type="button" class="btn-primary" onclick="window.print()">打印</button>
        <button type="button" class="btn-secondary" onclick="window.close()">关闭</button>
        <span class="hint">若未自动弹出打印对话框，请点击上方『打印』按钮</span>
      </div>
    `;

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${toolbar}${clone.outerHTML}</body></html>`;
    const patientName = selectedRecord?.patientName || form.patientName || '';

    const w = window.open('', '_blank', 'width=900,height=1200');
    if (!w) {
      toast.error('浏览器拦截了打印弹窗，请允许弹窗后重试');
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();

    const doPrint = (): void => {
      try {
        w.focus();
        w.print();
        w.close();
      } catch (_) { /* ignore */ }
    };

    const fontsReady = w.document.fonts && w.document.fonts.ready
      ? w.document.fonts.ready
      : Promise.resolve();
    const imgEls = Array.from(w.document.images);
    const imgPromises = imgEls.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });
    Promise.all([fontsReady, ...imgPromises]).then(() => {
      setTimeout(doPrint, 200);
    }).catch(() => {
      setTimeout(doPrint, 200);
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
        await exportA4PagedImages(printEl, { fileName: `手术申请单_${selectedRecord.patientName}` });
        toast.success('导出图片成功');
      } catch (innerErr) {
        logger.error('手术申请单导出图片失败', innerErr);
      }
    } catch (e) {
      logger.error('手术申请单导出图片失败', e);
    }
  };

  // 打开发送邮件弹窗
  const openEmailDialog = () => {
    if (!selectedRecord) return;
    const patientName = selectedRecord.patientName || '患者';
    const defaultSubject = `【奶龙国第一人民医院】手术申请单 - ${patientName}`;
    const defaultBody = `您好，${patientName}：\n\n您的手术申请单已提交，现将申请单信息告知如下：\n\n患者姓名：${patientName}\n手术名称：${selectedRecord.surgeryName || ''}\n申请科室：${selectedRecord.department || ''}\n手术科室：${selectedRecord.surgeryDepartment || selectedRecord.department || ''}\n主刀医生：${selectedRecord.surgeonName || ''}\n申请时间：${selectedRecord.createdAt || ''}\n\n如有疑问，请联系您的主治医生。\n\n奶龙国第一人民医院`;
    setEmailForm({
      recipientEmail: '',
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

      const result = await sendSurgeryRequestEmail(selectedRecord.id, {
        recipientEmail: emailForm.recipientEmail,
        subject: emailForm.subject || undefined,
        body: emailForm.body || undefined,
        attachDocument: emailForm.attachDocument,
        imageBase64,
      });

      if (result.success) {
        toast.success('邮件发送成功');
        setEmailDialogOpen(false);
      } else {
        toast.error(result.error || '邮件发送失败');
      }
    } catch (e) {
      logger.error('发送手术申请单邮件失败', e);
      toast.error('邮件发送失败，请稍后重试');
    } finally {
      setEmailSending(false);
    }
  };

  // 导出空白模板
  const handleExportTemplate = async () => {
    toast.info('正在生成空白模板...');
    try {
      const blankRecord: HisSurgeryRequest = {
        id: 'template',
        requestNo: '______________',
        patientName: '',
        patientGender: '',
        patientAge: '',
        department: '',
        surgeryDepartment: '',
        ward: '',
        bedNo: '',
        surgeryName: '',
        surgeryLevel: 'level_2',
        surgeryType: 'elective',
        anesthesiaType: '',
        diagnosis: '',
        indication: '',
        surgerySite: '',
        surgeryPosition: '',
        incisionType: '',
        needIcu: '否',
        bloodPreparation: '否',
        bloodAmount: '',
        skinTest: '否',
        isDaySurgery: '否',
        patientCondition: '',
        surgeryPurpose: '',
        surgeonName: '',
        assistantName: '',
        anesthesiologistName: '',
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const html = buildPrintHtml(blankRecord);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.print-page') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出模板失败：内容构建失败');
        return;
      }
      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.opacity = '1';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      const { exportNodeToDocx } = await import('@client/src/utils/export-html-to-docx');
      try {
        await exportNodeToDocx(printNode, { fileName: '手术申请单_空白模板.docx' });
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
          onClick={() => setCreateOpen(true)}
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
                  <TableCell colSpan={10} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-slate-400 text-sm">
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
                  <TableCell className="text-sm text-slate-600">{item.surgeryDepartment || '-'}</TableCell>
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
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-red-600"
                        onClick={() => handleAction('delete', item)}
                        aria-label="删除手术申请"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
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
        paperPadding="15mm 18mm"
        footerActions={
          <>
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
                <DepartmentSelect
                  value={selectedDeptId}
                  onChange={handleDepartmentChange}
                  placeholder="请选择申请科室"
                />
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
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={form.department ? '请选择病区' : '请先选择申请科室'} />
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
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <SurgerySelect
                          value={row.surgeryId}
                          onChange={(s) => {
                            const item = s as SurgeryItem;
                            const newLevel = GRADE_TO_LEVEL[item.grade] || 'level_2';
                            updateSurgeryRow(row.id, { surgeryId: item.id, surgeryName: item.name, surgeryLevel: newLevel });
                            if (idx === 0) {
                              setSelectedSurgeryId(item.id);
                              setForm((prev) => ({ ...prev, surgeryName: item.name, surgeryLevel: newLevel }));
                            }
                          }}
                          placeholder="搜索手术名称/编码"
                          enableModal={false}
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
                  onValueChange={(v) => setForm({ ...form, anesthesiaType: v })}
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
                    onChange={(d) => setForm({ ...form, surgeonName: d.name, surgeonTitle: d.title })}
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
                    value={form.surgerySite}
                    onChange={(v) => setForm({ ...form, surgerySite: v })}
                    options={SURGERY_SITES.map((s) => ({ ...s, value: s.name, label: s.name }))}
                    columns={[
                      { key: 'name', label: '部位名称', width: '40%' },
                      { key: 'category', label: '分类', width: '25%' },
                      { key: 'description', label: '说明' },
                    ]}
                    placeholder="请选择手术部位"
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
                  <Input
                    type="date"
                    value={form.scheduledDate ? form.scheduledDate.slice(0, 10) : ''}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">预计时长（分钟）</Label>
                  <Input
                    type="number"
                    value={form.estimatedDuration}
                    onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                    className="h-9"
                    placeholder="请输入预计时长"
                  />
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
                  onChange={(e) => setForm({ ...form, postoperativeNotes: e.target.value })}
                  rows={2}
                  placeholder="请描述术后注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">特殊注意</Label>
                <Textarea
                  value={form.specialNotes}
                  onChange={(e) => setForm({ ...form, specialNotes: e.target.value })}
                  rows={2}
                  placeholder="请描述特殊注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">科主任意见</Label>
                <Textarea
                  value={form.deptApprovalOpinion}
                  onChange={(e) => setForm({ ...form, deptApprovalOpinion: e.target.value })}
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
            </div>
          </div>
      </A4DocumentDialog>

      {/* 编辑申请对话框 */}
      <A4DocumentDialog
        open={editOpen}
        onOpenChange={(o) => { if (!o) { setEditOpen(false); resetForm(); } }}
        title="编辑手术申请"
        paperPadding="15mm 18mm"
        footerActions={
          <>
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
                <DepartmentSelect
                  value={selectedDeptId}
                  onChange={handleDepartmentChange}
                  placeholder="请选择申请科室"
                />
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
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder={form.department ? '请选择病区' : '请先选择申请科室'} />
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
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <SurgerySelect
                          value={row.surgeryId}
                          onChange={(s) => {
                            const item = s as SurgeryItem;
                            const newLevel = GRADE_TO_LEVEL[item.grade] || 'level_2';
                            updateSurgeryRow(row.id, { surgeryId: item.id, surgeryName: item.name, surgeryLevel: newLevel });
                            if (idx === 0) {
                              setSelectedSurgeryId(item.id);
                              setForm((prev) => ({ ...prev, surgeryName: item.name, surgeryLevel: newLevel }));
                            }
                          }}
                          placeholder="搜索手术名称/编码"
                          enableModal={false}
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
                  onValueChange={(v) => setForm({ ...form, anesthesiaType: v })}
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
                    onChange={(d) =>
                      setForm({ ...form, surgeonName: d.name, surgeonTitle: d.title })
                    }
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
                    onChange={(d) => setForm({ ...form, anesthesiologistName: d.name })}
                    placeholder="请选择麻醉医师"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">洗手护士</Label>
                  <Input
                    value={form.scrubNurse}
                    onChange={(e) => setForm({ ...form, scrubNurse: e.target.value })}
                    className="h-9"
                    placeholder="请输入洗手护士姓名"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">巡回护士</Label>
                  <Input
                    value={form.circulatingNurse}
                    onChange={(e) => setForm({ ...form, circulatingNurse: e.target.value })}
                    className="h-9"
                    placeholder="请输入巡回护士姓名"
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
                    value={form.surgerySite}
                    onChange={(v) => setForm({ ...form, surgerySite: v })}
                    options={SURGERY_SITES.map((s) => ({ ...s, value: s.name, label: s.name }))}
                    columns={[
                      { key: 'name', label: '部位名称', width: '40%' },
                      { key: 'category', label: '分类', width: '25%' },
                      { key: 'description', label: '说明' },
                    ]}
                    placeholder="请选择手术部位"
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
                  <Input
                    type="date"
                    value={form.scheduledDate ? form.scheduledDate.slice(0, 10) : ''}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">预计时长（分钟）</Label>
                  <Input
                    type="number"
                    value={form.estimatedDuration}
                    onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                    className="h-9"
                    placeholder="请输入预计时长"
                  />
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
                  onChange={(e) => setForm({ ...form, postoperativeNotes: e.target.value })}
                  rows={2}
                  placeholder="请描述术后注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">特殊注意</Label>
                <Textarea
                  value={form.specialNotes}
                  onChange={(e) => setForm({ ...form, specialNotes: e.target.value })}
                  rows={2}
                  placeholder="请描述特殊注意事项"
                />
              </div>
              <div className="col-span-2 mt-3">
                <Label className="text-sm text-slate-600 mb-1 block">科主任意见</Label>
                <Textarea
                  value={form.deptApprovalOpinion}
                  onChange={(e) => setForm({ ...form, deptApprovalOpinion: e.target.value })}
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
        paperPadding="0"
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
              <Mail className="w-4 h-4 mr-1" /> 发送邮件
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
              patient: selectedRecord.patientName,
              gender: selectedRecord.patientGender === 'male' ? '男' : selectedRecord.patientGender === 'female' ? '女' : '',
              age: selectedRecord.patientAge || '',
              dept: selectedRecord.department || '',
              surgeryDept: selectedRecord.surgeryDepartment || selectedRecord.department || '',
              bedNo: selectedRecord.bedNo || '',
              patientNo: selectedRecord.inpatientId || '',
              surgeries: [selectedRecord.surgeryName || ''],
              surgerySite: selectedRecord.surgerySite || '',
              surgeryPosition: selectedRecord.surgeryPosition || '',
              incisionType: selectedRecord.incisionType || '',
              needIcu: selectedRecord.needIcu || '',
              bloodPreparation: selectedRecord.bloodPreparation || '',
              bloodAmount: selectedRecord.bloodAmount || '',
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
              pastMedicalHistory: selectedRecord.pastHistory || '',
              comorbidities: selectedRecord.comorbidities || '',
              surgeryCode: selectedRecord.surgeryCode || '',
              implants: selectedRecord.implants || '',
              preoperativeMeds: selectedRecord.preoperativeMeds || '',
              preoperativePrep: selectedRecord.preoperativePrep || '',
              anesthesiaRequirements: selectedRecord.anesthesiaRequirements || '',
              intraoperativeRequirements: selectedRecord.intraoperativeRequirements || '',
              postoperativeNotes: selectedRecord.postoperativeNotes || '',
              specialNotes: selectedRecord.specialNotes || '',
              directorOpinion: selectedRecord.deptApprovalOpinion || '',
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
              anesthesiologistSignName: selectedRecord.anesthesiaApprover || '',
              anesDate: selectedRecord.anesthesiaApprovedAt || '',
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
            <Button onClick={handleSendEmail} disabled={emailSending}>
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
                  <DoctorSelect
                    value={actionForm.approverName || ''}
                    onChange={(d) =>
                      setActionForm({ ...actionForm, approverName: d.name })
                    }
                    placeholder="请选择审批人"
                  />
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
                    <div className="relative">
                      <Input
                        type="date"
                        value={actionForm.scheduledDate || ''}
                        onChange={(e) =>
                          setActionForm({ ...actionForm, scheduledDate: e.target.value })
                        }
                        className="h-9 pr-10"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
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
                确定删除该手术申请？删除后无法恢复。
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
              <Check className="w-4 h-4 mr-1" /> 确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
