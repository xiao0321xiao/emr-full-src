import { useState, useMemo, useEffect } from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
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
  Stamp,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { DepartmentSelect, SurgerySelect, DiagnosisSelect, BedSelect, DoctorSelect } from '@client/src/components/selectors';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';
import type { DiagnosisItem } from '@client/src/components/selectors/DiagnosisSelect';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import {
  SignatureStampBlock,
} from '@client/src/components/signature-stamp-block';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import { formatDateTime } from '@client/src/utils/date-time';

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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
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
import { getSurgeryDetails } from '@client/src/data/surgery-loader';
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

// localStorage key 前缀：保存盖章状态
const STAMP_STORAGE_PREFIX = 'surgery_request_stamped_';

const getStampedFromStorage = (id: string): boolean => {
  try {
    return localStorage.getItem(STAMP_STORAGE_PREFIX + id) === '1';
  } catch (_e) {
    return false;
  }
};

const setStampedToStorage = (id: string, stamped: boolean): void => {
  try {
    if (stamped) {
      localStorage.setItem(STAMP_STORAGE_PREFIX + id, '1');
    } else {
      localStorage.removeItem(STAMP_STORAGE_PREFIX + id);
    }
  } catch (_e) {
    // ignore
  }
};

// ===== 日期 / 日期时间选择器小组件 =====

interface PopoverDatePickerProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

const PopoverDatePicker = ({
  value,
  onChange,
  placeholder = '选择日期',
}: PopoverDatePickerProps) => {
  const [open, setOpen] = useState(false);
  const selected = value ? new Date(value + 'T00:00:00') : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="flex items-center border border-slate-300 rounded-md h-9 px-2 bg-white cursor-pointer hover:border-slate-400">
          <span className="flex-1 text-sm text-slate-900 font-normal">
            {value || <span className="text-slate-400">{placeholder}</span>}
          </span>
          <CalendarIcon className="w-4 h-4 text-slate-400" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (date) {
              const y = date.getFullYear();
              const m = String(date.getMonth() + 1).padStart(2, '0');
              const d = String(date.getDate()).padStart(2, '0');
              onChange(`${y}-${m}-${d}`);
            }
            setOpen(false);
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

interface PopoverDateTimePickerProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

const PopoverDateTimePicker = ({
  value,
  onChange,
  placeholder = '选择日期时间',
}: PopoverDateTimePickerProps) => {
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState<Date | undefined>(
    value ? new Date(value) : undefined,
  );
  const [tempTime, setTempTime] = useState<string>(
    value && value.length >= 16 ? value.slice(11, 16) : '00:00',
  );

  const handleOpenChange = (o: boolean) => {
    if (o && value) {
      setTempDate(new Date(value));
      setTempTime(value.length >= 16 ? value.slice(11, 16) : '00:00');
    }
    setOpen(o);
  };

  const handleConfirm = () => {
    if (tempDate) {
      const y = tempDate.getFullYear();
      const m = String(tempDate.getMonth() + 1).padStart(2, '0');
      const d = String(tempDate.getDate()).padStart(2, '0');
      const timeStr = tempTime || '00:00';
      onChange(`${y}-${m}-${d}T${timeStr}`);
    }
    setOpen(false);
  };

  const displayValue = value
    ? value.replace('T', ' ').slice(0, 16)
    : '';

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div className="flex items-center border border-slate-300 rounded-md h-9 px-2 bg-white cursor-pointer hover:border-slate-400">
          <span className="flex-1 text-sm text-slate-900 font-normal">
            {displayValue || <span className="text-slate-400">{placeholder}</span>}
          </span>
          <CalendarIcon className="w-4 h-4 text-slate-400" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={tempDate}
          onSelect={(d) => setTempDate(d || undefined)}
          initialFocus
        />
        <div className="p-3 border-t border-slate-200 flex items-center gap-2">
          <input
            type="time"
            value={tempTime}
            onChange={(e) => setTempTime(e.target.value)}
            className="flex-1 h-8 px-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-400"
          />
          <button
            type="button"
            onClick={handleConfirm}
            className="px-3 h-8 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            确定
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default function SurgeryRequestPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SurgeryTab>('mine');
  const [search, setSearch] = useState('');

  // 页面顶部患者选择栏
  const [pagePatient, setPagePatient] = useState<PatientInfo | null>(null);

  // 表单弹窗（新建 / 重新编辑共用同一个）
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisSurgeryRequest | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});

  // 删除确认
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<HisSurgeryRequest | null>(null);

  // 详情页盖章状态
  const [detailStamped, setDetailStamped] = useState(false);

  // 表单状态
  const [form, setForm] = useState({
    patientName: '',
    patientGender: 'male',
    patientAge: '',
    department: '',
    ward: '',
    bedNo: '',
    inpatientNo: '',
    outpatientNo: '',
    surgeryName: '',
    surgeryLevel: 'level_2' as HisSurgeryLevel,
    surgeryCode: '',
    surgerySite: '',
    surgeryType: 'elective' as HisSurgeryType,
    anesthesiaType: '全身麻醉',
    diagnosis: [] as string[],
    diagnosisItems: [] as DiagnosisItem[],
    indication: '',
    surgeonName: '乐可',
    surgeonTitle: '',
  });

  // 表单内选中的患者信息（PatientSearchBar 回显用）
  const [formPatient, setFormPatient] = useState<PatientInfo | null>(null);
  // 手术选中 ID（用于 SurgerySelect 回显）
  const [selectedSurgeryId, setSelectedSurgeryId] = useState('');
  // 诊断选中 ID 数组（用于 DiagnosisSelect 多选回显）
  const [selectedDiagnosisIds, setSelectedDiagnosisIds] = useState<string[]>([]);
  const [selectedDiagnosisItems, setSelectedDiagnosisItems] = useState<DiagnosisItem[]>([]);
  // 床位选中 ID（用于 BedSelect 回显）
  const [selectedBedId, setSelectedBedId] = useState('');
  // 科室选中 ID（用于 DepartmentSelect 回显）
  const [selectedDeptId, setSelectedDeptId] = useState('');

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
      case 'mine':
        return ['draft', 'pending_dept_approval', 'dept_approved', 'pending_anesthesia', 'approved', 'scheduled', 'in_progress', 'completed'];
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
      const currentName = currentUser?.userName || '';
      if (currentName) {
        items = items.filter((i) => i.surgeonName === currentName);
      }
    }
    return items;
  }, [data, tabStatusFilter, activeTab, currentUser]);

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
      const { diagnosis: _diagIds, diagnosisItems, surgeonTitle: _st, ...rest } = form;
      const primary = primarySurgery;
      return createSurgeryRequest({
        ...rest,
        diagnosis: diagnosisStr,
        surgeryName: allSurgeryNamesStr || form.surgeryName || '未指定手术',
        surgeryLevel: primary.surgeryLevel || form.surgeryLevel,
        surgeryType: primary.surgeryType || form.surgeryType,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术申请创建成功');
      setFormOpen(false);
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
      toast.success('删除成功');
      setDeleteConfirmOpen(false);
      setRecordToDelete(null);
    },
    onError: (err) => {
      logger.error('删除手术申请失败', err);
      const msg = (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || '删除失败';
      toast.error(msg);
    },
  });

  const GRADE_TO_LEVEL: Record<string, HisSurgeryLevel> = {
    '一级': 'level_1',
    '二级': 'level_2',
    '三级': 'level_3',
    '四级': 'level_4',
  };

  // 患者选择联动（PatientSearchBar 选中后自动回填）
  const handleFormPatientSelect = (patient: PatientInfo) => {
    setFormPatient(patient);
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
      patientAge: patient.age ? patient.age.replace(' 岁', '').replace('岁', '') : '',
      department: patient.department || '',
      ward: patient.ward || '',
      bedNo: patient.bedNo || '',
      inpatientNo: patient.inpatientNo || '',
      outpatientNo: patient.outpatientNo || '',
      diagnosis: diagIds,
      diagnosisItems: diagItems,
    }));
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId('');
    // 重置手术行为空行
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
    setSelectedSurgeryId('');
  };

  // 科室选择联动：清空病区、床号和医生，不自动选中病区
  const handleDepartmentChange = (dept: { id: string; name: string }) => {
    setSelectedDeptId(dept.id);
    setForm((prev) => ({
      ...prev,
      department: dept.name,
      ward: '',
      bedNo: '',
      surgeonName: '',
      surgeonTitle: '',
      anesthesiologistName: '',
      anesthesiologistTitle: '',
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

  // 联动字段"手动修改"标记：用户手工改过的字段不被联动覆盖
  const [surgeryFieldDirty, setSurgeryFieldDirty] = useState<{
    level: boolean;
    code: boolean;
    site: boolean;
    anesthesia: boolean;
  }>({
    level: false,
    code: false,
    site: false,
    anesthesia: false,
  });

  // 手术选择联动：自动回填手术级别、编码、术区、麻醉方式
  // 仅当用户未手动修改该字段时才自动填充（手工覆盖优先）
  const handleSurgeryChange = (surgery: SurgeryItem) => {
    setSelectedSurgeryId(surgery.id);
    const details = getSurgeryDetails(
      surgery.name,
      surgery.icd9Code || '',
      'icd9cm3',
    );
    const newLevel = GRADE_TO_LEVEL[details.surgeryGrade] || 'level_2';

    setForm((prev) => {
      const next = { ...prev };
      next.surgeryName = surgery.name;
      if (!surgeryFieldDirty.level) next.surgeryLevel = newLevel;
      if (!surgeryFieldDirty.code) next.surgeryCode = details.code || surgery.icd9Code || '';
      if (!surgeryFieldDirty.site) next.surgerySite = details.bodySite || '';
      if (!surgeryFieldDirty.anesthesia) next.anesthesiaType = details.anesthesiaType || '全身麻醉';
      return next;
    });
    // 同时更新第一行手术
    setSurgeryRows((prev) => {
      if (prev.length === 0) {
        return [{
          id: `surg_row_${Date.now()}`,
          surgeryId: surgery.id,
          surgeryName: surgery.name,
          surgeryLevel: newLevel,
          surgeryType: 'elective',
        }];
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
      ward: '',
      bedNo: '',
      inpatientNo: '',
      outpatientNo: '',
      surgeryName: '',
      surgeryLevel: 'level_2',
      surgeryCode: '',
      surgerySite: '',
      surgeryType: 'elective',
      anesthesiaType: '全身麻醉',
      diagnosis: [],
      diagnosisItems: [],
      indication: '',
      surgeonName: defaultSurgeonName,
      surgeonTitle: '',
    });
    setSurgeryFieldDirty({
      level: false,
      code: false,
      site: false,
      anesthesia: false,
    });
    setFormPatient(null);
    setSelectedSurgeryId('');
    setSelectedDiagnosisIds([]);
    setSelectedDiagnosisItems([]);
    setSelectedBedId('');
    setSelectedDeptId('');
    setSurgeryRows([
      { id: `surg_row_${Date.now()}`, surgeryId: '', surgeryName: '', surgeryLevel: 'level_2', surgeryType: 'elective' },
    ]);
    setEditingRecordId(null);
  };

  // ===== 打开新建弹窗（自动带入页面顶部已选患者） =====
  const openCreateForm = () => {
    resetForm();
    if (pagePatient) {
      handleFormPatientSelect(pagePatient);
    }
    setEditingRecordId(null);
    setFormOpen(true);
  };

  // ===== 重新编辑：载入记录到表单，打开同一个弹窗 =====
  const openEdit = (record: HisSurgeryRequest) => {
    setSelectedRecord(record);

    // 尝试匹配科室 ID（支持编码、名称多种匹配方式）
    let matchedDept: { id: string; name: string } | null = null;
    if (record.department) {
      matchedDept = EXTRA_DEPARTMENTS.find((d) => d.id === record.department) || null;
      if (!matchedDept) {
        matchedDept = EXTRA_DEPARTMENTS.find((d) => d.name === record.department) || null;
      }
      if (!matchedDept) {
        matchedDept = EXTRA_DEPARTMENTS.find((d) => d.code === record.department) || null;
      }
      if (!matchedDept) {
        matchedDept =
          EXTRA_DEPARTMENTS.find(
            (d) =>
              d.name.includes(record.department!) ||
              record.department!.includes(d.name),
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

    // 构造 PatientInfo 供 PatientSearchBar 回显
    const patientInfo: PatientInfo = {
      id: record.inpatientId || record.clinicRecordId || `record_${record.id}`,
      name: record.patientName,
      gender: record.patientGender === 'male' ? '男' : record.patientGender === 'female' ? '女' : '-',
      age: record.patientAge ? `${record.patientAge} 岁` : '-',
      type: record.inpatientId ? 'inpatient' : 'outpatient',
      inpatientNo: record.inpatientId || '',
      outpatientNo: record.clinicRecordId || '',
      department: record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
      diagnosis: record.diagnosis || '',
    };

    // 预填充表单数据
    setForm({
      patientName: record.patientName,
      patientGender: record.patientGender || 'male',
      patientAge: record.patientAge || '',
      department: matchedDept?.name || record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
      inpatientNo: record.inpatientId || '',
      outpatientNo: record.clinicRecordId || '',
      surgeryName: firstSurgeryName,
      surgeryLevel: record.surgeryLevel || 'level_2',
      surgeryCode: (record as { surgeryCode?: string }).surgeryCode || '',
      surgerySite: (record as { surgerySite?: string }).surgerySite || '',
      surgeryType: record.surgeryType || 'elective',
      anesthesiaType: record.anesthesiaType || '全身麻醉',
      diagnosis: diagIds,
      diagnosisItems: diagItems,
      indication: record.indication || '',
      surgeonName: record.surgeonName || defaultSurgeonName,
      surgeonTitle: '',
    });
    setFormPatient(patientInfo);
    setSurgeryFieldDirty({
      level: false,
      code: false,
      site: false,
      anesthesia: false,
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

    setSelectedDiagnosisIds(diagIds);
    setSelectedDiagnosisItems(diagItems);
    setSelectedBedId(matchedBedId);
    setSelectedDeptId(matchedDept?.id || '');
    setEditingRecordId(record.id);
    setFormOpen(true);
  };

  // 编辑保存
  const editMutation = useMutation({
    mutationFn: () => {
      if (!editingRecordId) return Promise.reject(new Error('无记录'));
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
      return updateSurgeryRequest(editingRecordId, {
        patientName: form.patientName,
        patientGender: form.patientGender,
        patientAge: form.patientAge,
        department: form.department,
        ward: form.ward,
        bedNo: form.bedNo,
        surgeryName: surgeryNames || form.surgeryName,
        surgeryLevel: primary?.surgeryLevel || form.surgeryLevel,
        surgeryType: primary?.surgeryType || form.surgeryType,
        anesthesiaType: form.anesthesiaType,
        diagnosis: diagnosisStr,
        indication: form.indication,
        surgeonName: form.surgeonName,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surgery-requests'] });
      toast.success('手术申请更新成功');
      setFormOpen(false);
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
    setDetailStamped(getStampedFromStorage(record.id));
    setDetailOpen(true);
  };

  const handleAction = (type: string, record: HisSurgeryRequest) => {
    setSelectedRecord(record);
    setActionForm({});
    setActionDialog({ type, open: true });
  };

  const handleDeleteClick = (record: HisSurgeryRequest) => {
    setRecordToDelete(record);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (recordToDelete) {
      deleteMutation.mutate(recordToDelete.id);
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
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    approveMutation.isPending ||
    scheduleMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending;

  // 盖章切换
  const toggleStamp = () => {
    if (!selectedRecord) return;
    const next = !detailStamped;
    setDetailStamped(next);
    setStampedToStorage(selectedRecord.id, next);
    // 强制刷新 iframe（重建 srcDoc）
    if (selectedRecord) {
      const rec = selectedRecord;
      setSelectedRecord(null);
      setTimeout(() => setSelectedRecord(rec), 0);
    }
  };

  // 签名图 HTML 辅助
  const buildSignatureImgHtml = (name: string, role: 'doctor' | 'anesthesia' | 'nurse' = 'doctor'): string => {
    if (!name) return '';
    const sigUrl = getSignatureByName(name, role);
    return `<img src="${sigUrl}" class="signature-img" alt="${name}签名" onerror="this.style.display='none'" />`;
  };

  // ===== A4 文档版式（查看 / 打印 / 导出图片 / 导出 PDF 同源） =====
  const buildPrintHtml = (r: HisSurgeryRequest, stamped: boolean, autoPrint = true): string => {
    const genderText = r.patientGender === 'male' ? '男' : r.patientGender === 'female' ? '女' : '';
    const levelText = SURGERY_LEVELS.find((l) => l.value === r.surgeryLevel)?.label || '';
    const typeText = SURGERY_TYPES.find((t) => t.value === r.surgeryType)?.label || '';
    const requestDate = formatDateTime(r.createdAt);
    const scheduledDateStr = r.scheduledDate ? formatDateTime(r.scheduledDate) : '';
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const sealUrl = new URL(hospitalSeal, window.location.href).href;

    const CN_FONT_SIZE = 36;
    const EN_FONT_SIZE = 12;
    const EMBLEM_SIZE = Math.round(CN_FONT_SIZE * 1.28);
    const HOSPITAL_CN = '奶龙国第一人民医院';
    const HOSPITAL_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

    const surgeonSigUrl = getSignatureByName(r.surgeonName || '', 'doctor');
    const anesSigUrl = getSignatureByName(r.anesthesiologistName || '', 'anesthesia');
    const deptApproverSigUrl = getSignatureByName(r.deptApprover || '', 'doctor');

    const SIGN_LABEL_WIDTH = 96;
    const SIGN_LINE_WIDTH = 200;

    const signBlock = (signLabel: string, doctorName: string, sigUrl: string, date: string, withStamp: boolean): string => {
      const nameDisplay = doctorName || '';
      const sigImgHtml = sigUrl
        ? `<img src="${sigUrl}" class="sr-sign-img" alt="${doctorName || ''}签名" onerror="this.style.display='none'" />`
        : `<span class="sr-sign-name">${nameDisplay}</span>`;
      return `
        <div class="sr-sign-block">
          <div class="sr-sign-row">
            <span class="sr-sign-label">${signLabel}</span>
            <span class="sr-sign-value">
              ${withStamp ? `<img src="${sealUrl}" class="sr-stamp" alt="医院业务专用章" />` : ''}
              ${sigImgHtml}
            </span>
          </div>
          <div class="sr-sign-row">
            <span class="sr-sign-label">日　　期：</span>
            <span class="sr-sign-value sr-date-value">${date}</span>
          </div>
        </div>
      `;
    };

    return `
<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>手术申请单 - ${r.patientName || ''}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: "SimSun", "宋体", "Songti SC", serif; font-size: 14px; color: #000; line-height: 1.6; }

  .sr-page {
    position: relative;
    width: 210mm;
    min-height: 297mm;
    padding: 20mm;
    box-sizing: border-box;
    background: #fff;
    page-break-after: always;
  }
  .sr-page:last-child { page-break-after: auto; }

  /* ========== 页眉 ========== */
  .sr-header { text-align: center; margin-bottom: 6px; }
  .sr-header-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .sr-emblem {
    width: ${EMBLEM_SIZE}px;
    height: ${EMBLEM_SIZE}px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }
  .sr-hospital-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
  }
  .sr-hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: ${CN_FONT_SIZE}px;
    font-weight: bold;
    line-height: 1.2;
    color: #000;
    white-space: nowrap;
    letter-spacing: 0;
  }
  .sr-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: ${EN_FONT_SIZE}px;
    line-height: 1.2;
    color: #333;
    white-space: nowrap;
    letter-spacing: 0;
    transform-origin: center center;
    display: inline-block;
  }

  /* ========== 主标题 ========== */
  .sr-main-title {
    text-align: center;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 24px;
    font-weight: bold;
    letter-spacing: 0.3em;
    margin: 10px 0 4px;
    color: #000;
  }
  .sr-sub-info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    margin-bottom: 6px;
    white-space: nowrap;
  }
  .sr-divider {
    border-bottom: 1px solid #000;
    margin-bottom: 12px;
  }

  /* ========== 信息表格 ========== */
  .sr-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 12px;
  }
  .sr-table td {
    border: 1px solid #000;
    padding: 6px 8px;
    font-size: 14px;
    text-align: center;
    vertical-align: middle;
    word-break: break-word;
    overflow-wrap: anywhere;
    white-space: normal;
  }
  .sr-table td.sr-label {
    font-weight: bold;
    background: transparent;
    width: 12%;
    white-space: nowrap;
  }
  .sr-table td.sr-label-wide { width: 14%; font-weight: bold; white-space: nowrap; }
  .sr-table td.sr-val { width: 13%; }
  .sr-table td.sr-multiline {
    text-align: left;
  }

  /* ========== 二级标题区块 ========== */
  .sr-section {
    margin-bottom: 12px;
  }
  .sr-section-title-row {
    margin-bottom: 4px;
  }
  .sr-section-title {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 15px;
    font-weight: bold;
    color: #000;
    display: inline-block;
  }
  .sr-section-title-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 11px;
    color: #555;
    margin-left: 8px;
    font-weight: normal;
  }
  .sr-section-divider {
    border-bottom: 1px solid #000;
    margin-bottom: 6px;
  }
  .sr-section-box {
    border: 1px solid #000;
    padding: 10px 12px;
    min-height: 44px;
    white-space: pre-wrap;
    word-break: break-all;
    line-height: 1.8;
    background: #fff;
    font-size: 14px;
  }
  .sr-section-box.tall { min-height: 72px; }

  /* ========== 签名区 ========== */
  .sr-signature-area {
    margin-top: 28px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px 40px;
    page-break-inside: avoid;
  }
  .sr-sign-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
  }
  .sr-sign-row {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    line-height: 1.4;
  }
  .sr-sign-label {
    flex-shrink: 0;
    width: ${SIGN_LABEL_WIDTH}px;
    min-width: ${SIGN_LABEL_WIDTH}px;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-ideograph;
    white-space: nowrap;
    padding-bottom: 2px;
    box-sizing: border-box;
  }
  .sr-sign-value {
    flex-shrink: 0;
    width: ${SIGN_LINE_WIDTH}px;
    min-width: ${SIGN_LINE_WIDTH}px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding-bottom: 2px;
    min-height: 28px;
    box-sizing: border-box;
    position: relative;
  }
  /* 查看/打印/导出态：不显示横线 */
  .sr-sign-name {
    font-family: "KaiTi", "楷体", "STKaiti", cursive;
    font-size: 20px;
    line-height: 1.1;
    color: #000;
    white-space: nowrap;
  }
  .sr-sign-img {
    max-width: 90px;
    max-height: 28px;
    width: auto;
    height: auto;
    object-fit: contain;
    background: transparent;
    display: block;
  }
  .sr-date-value {
    font-size: 13px;
    white-space: nowrap;
  }
  .sr-stamp {
    position: absolute;
    right: -10px;
    bottom: -10px;
    width: 110px;
    height: 110px;
    z-index: 0;
    opacity: 0.85;
    transform: rotate(-8deg);
    pointer-events: none;
    object-fit: contain;
  }

  /* ========== 页脚 ========== */
  .sr-page-footer {
    position: absolute;
    bottom: 8mm;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 10px;
    color: #888;
  }
</style></head><body>
  <div class="sr-page">
    <!-- 页眉：院徽 + 院名中英文 -->
    <div class="sr-header">
      <div class="sr-header-row">
        <img src="${emblemUrl}" class="sr-emblem" alt="院徽" />
        <div class="sr-hospital-block">
          <div class="sr-hospital-cn" id="srHospCn">${HOSPITAL_CN}</div>
          <div class="sr-hospital-en" id="srHospEn">${HOSPITAL_EN}</div>
        </div>
      </div>
    </div>

    <!-- 主标题 -->
    <div class="sr-main-title">手 术 申 请 单</div>

    <!-- 单号 / 类型行 -->
    <div class="sr-sub-info-row">
      <span>申请单号：${r.requestNo || ''}</span>
      <span>类型：${typeText}</span>
    </div>

    <!-- 标题下横线 -->
    <div class="sr-divider"></div>

    <!-- 患者信息表 -->
    <table class="sr-table">
      <tr>
        <td class="sr-label">患者姓名</td>
        <td class="sr-val">${r.patientName || ''}</td>
        <td class="sr-label">性别</td>
        <td class="sr-val">${genderText}</td>
        <td class="sr-label">年龄</td>
        <td class="sr-val">${r.patientAge || ''}岁</td>
        <td class="sr-label">床号</td>
        <td class="sr-val">${r.bedNo || ''}</td>
      </tr>
      <tr>
        <td class="sr-label">申请科室</td>
        <td class="sr-val sr-multiline">${r.department || ''}</td>
        <td class="sr-label">病房</td>
        <td class="sr-val sr-multiline">${r.ward || ''}</td>
        <td class="sr-label-wide">住院号</td>
        <td colspan="3" class="sr-multiline">${r.inpatientId || ''}</td>
      </tr>
    </table>

    <!-- 术前诊断 -->
    <div class="sr-section">
      <div class="sr-section-title-row">
        <span class="sr-section-title">术前诊断</span>
        <span class="sr-section-title-en">Preoperative Diagnosis</span>
      </div>
      <div class="sr-section-divider"></div>
      <div class="sr-section-box">${r.diagnosis || ''}</div>
    </div>

    <!-- 手术名称 -->
    <div class="sr-section">
      <div class="sr-section-title-row">
        <span class="sr-section-title">手术名称</span>
        <span class="sr-section-title-en">Operation Name</span>
      </div>
      <div class="sr-section-divider"></div>
      <div class="sr-section-box">${r.surgeryName || ''}${levelText ? `（${levelText}${typeText ? ' · ' + typeText : ''}）` : ''}</div>
    </div>

    <!-- 手术指征 / 理由 -->
    <div class="sr-section">
      <div class="sr-section-title-row">
        <span class="sr-section-title">手术指征 / 理由</span>
        <span class="sr-section-title-en">Indication / Reason</span>
      </div>
      <div class="sr-section-divider"></div>
      <div class="sr-section-box tall">${r.indication || ''}</div>
    </div>

    <!-- 麻醉 / 手术信息表 -->
    <table class="sr-table" style="margin-top: 4px;">
      <tr>
        <td class="sr-label-wide">拟施麻醉方式</td>
        <td class="sr-val sr-multiline">${r.anesthesiaType || ''}</td>
        <td class="sr-label-wide">手术医师</td>
        <td class="sr-val sr-multiline">${r.surgeonName || ''}</td>
        <td class="sr-label-wide">手术部位</td>
        <td class="sr-val sr-multiline">${(r as { surgerySite?: string }).surgerySite || ''}</td>
      </tr>
      <tr>
        <td class="sr-label-wide">麻醉医师</td>
        <td class="sr-val sr-multiline">${r.anesthesiologistName || ''}</td>
        <td class="sr-label-wide">拟手术日期</td>
        <td class="sr-val">${scheduledDateStr}</td>
        <td class="sr-label-wide">手术室</td>
        <td class="sr-val">${r.operatingRoom || ''}</td>
      </tr>
    </table>

    <!-- 签名区（2x2） -->
    <div class="sr-signature-area">
      ${signBlock('手术医师签名：', r.surgeonName || '', surgeonSigUrl, requestDate, stamped)}
      ${signBlock('麻醉医师签名：', r.anesthesiologistName || '', anesSigUrl, requestDate, false)}
      ${signBlock('科主任签名：', r.deptApprover || '', deptApproverSigUrl, requestDate, false)}
      ${signBlock('申请医师签名：', r.surgeonName || '', surgeonSigUrl, requestDate, false)}
    </div>

    <!-- 页脚 -->
    <div class="sr-page-footer">第 1 页 / 共 1 页</div>
  </div>

  <script>
  (function() {
    // 英文院名与中文等宽：letter-spacing（上限0.2em）+ scaleX 补足
    function matchEnWidth() {
      var cn = document.getElementById('srHospCn');
      var en = document.getElementById('srHospEn');
      if (!cn || !en) return;
      en.style.letterSpacing = '0';
      en.style.transform = 'none';
      var cnWidth = cn.getBoundingClientRect().width;
      var enWidth = en.getBoundingClientRect().width;
      if (cnWidth === 0 || enWidth === 0) return;
      var text = en.textContent || '';
      var gaps = text.length - 1;
      var enSize = ${EN_FONT_SIZE};
      var maxLs = 0.2 * enSize;
      en.style.transformOrigin = 'center center';
      if (gaps > 0 && enWidth < cnWidth) {
        var diff = cnWidth - enWidth;
        var ls = diff / gaps;
        if (ls <= maxLs) {
          en.style.letterSpacing = ls + 'px';
        } else {
          en.style.letterSpacing = maxLs + 'px';
        }
        var afterLsW = en.getBoundingClientRect().width;
        if (Math.abs(afterLsW - cnWidth) > 0.5) {
          var scale = cnWidth / afterLsW;
          en.style.transform = 'scaleX(' + scale + ')';
        } else {
          en.style.transform = 'none';
        }
      } else if (enWidth > cnWidth) {
        var scale2 = cnWidth / enWidth;
        en.style.letterSpacing = '0';
        en.style.transform = 'scaleX(' + scale2 + ')';
      }
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(matchEnWidth).catch(function() { matchEnWidth(); });
    }
    if (document.readyState === 'complete') { matchEnWidth(); }
    else { window.addEventListener('load', matchEnWidth); }

    ${autoPrint ? `
    function doPrint() { try { window.focus(); window.print(); } catch(e) {} }
    if (document.readyState === 'complete') { setTimeout(doPrint, 300); }
    else { window.addEventListener('load', function() { setTimeout(doPrint, 300); }); }
    ` : ''}
  })();
  <\/script>
</body></html>
`;
  };

  const handlePrint = (r: HisSurgeryRequest) => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      import('sonner').then(({ toast }) => {
        toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      });
      return;
    }
    const htmlContent = buildPrintHtml(r, detailStamped);
    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  };

  const handleExportImage = async () => {
    if (!selectedRecord) {
      toast.warning('没有可导出的手术申请单');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const html = buildPrintHtml(selectedRecord, detailStamped);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.sr-page') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出图片失败：内容构建失败');
        return;
      }
      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.visibility = 'hidden';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        await exportA4PagedImages(printNode, { fileName: `手术申请单_${selectedRecord.patientName}` });
        toast.success('导出图片成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('手术申请单导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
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
        ward: '',
        bedNo: '',
        surgeryName: '',
        surgeryLevel: 'level_2',
        surgeryType: 'elective',
        anesthesiaType: '',
        diagnosis: '',
        indication: '',
        surgeonName: '',
        anesthesiologistName: '',
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const html = buildPrintHtml(blankRecord, false);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.sr-page') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出模板失败：内容构建失败');
        return;
      }
      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.visibility = 'hidden';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        await exportA4PagedImages(printNode, { fileName: '手术申请单_空白模板' });
        toast.success('导出模板成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('手术申请单导出模板失败', e);
      toast.error('导出模板失败，请稍后重试');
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
          onClick={openCreateForm}
        >
          <Plus className="w-4 h-4 mr-1" /> 新建申请
        </Button>
      </div>

      {/* 页面顶部患者搜索栏 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <PatientSearchBar
          patient={pagePatient}
          onSelect={setPagePatient}
          placeholder="选择患者后，新建手术申请时将自动回填患者信息"
          showArrow={false}
        />
      </Card>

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
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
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
                    {formatDateTime(item.createdAt)}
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
                      {item.status !== 'completed' && item.status !== 'cancelled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-[#2b6cb0]"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 重新编辑
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteClick(item)}
                        aria-label={`删除 ${item.patientName} 的手术申请`}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> 删除
                      </Button>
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
                          aria-label="取消申请"
                        >
                          <X className="w-3.5 h-3.5" />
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

      {/* 新建 / 编辑共用表单对话框 */}
      <A4DocumentDialog
        open={formOpen}
        onOpenChange={(o) => { if (!o) { setFormOpen(false); resetForm(); } }}
        title={editingRecordId ? '编辑手术申请' : '新建手术申请'}
        paperPadding="15mm 18mm"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setFormOpen(false); resetForm(); }}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => {
                if (editingRecordId) {
                  editMutation.mutate();
                } else {
                  createMutation.mutate();
                }
              }}
              disabled={
                (editingRecordId ? editMutation.isPending : createMutation.isPending) ||
                !form.patientName ||
                surgeryRows.every((r) => !r.surgeryName)
              }
            >
              {editingRecordId
                ? (editMutation.isPending ? '保存中...' : '保存修改')
                : (createMutation.isPending ? '创建中...' : '创建申请')}
            </Button>
          </>
        }
      >
        <div className="space-y-4" style={{ fontSize: 14 }}>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者 *</Label>
              <PatientSearchBar
                patient={formPatient}
                onSelect={handleFormPatientSelect}
                placeholder="点击搜索选择患者"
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
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">科室</Label>
                <DepartmentSelect
                  value={selectedDeptId}
                  onChange={handleDepartmentChange}
                  placeholder="请选择科室"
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
                    <SelectValue placeholder={form.department ? '请选择病区' : '请先选择科室'} />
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
                            const details = getSurgeryDetails(
                              item.name,
                              item.icd9Code || '',
                              'icd9cm3',
                            );
                            const newLevel = GRADE_TO_LEVEL[details.surgeryGrade] || 'level_2';
                            updateSurgeryRow(row.id, { surgeryId: item.id, surgeryName: item.name, surgeryLevel: newLevel });
                            if (idx === 0) {
                              setSelectedSurgeryId(item.id);
                              setForm((prev) => {
                                const next = { ...prev, surgeryName: item.name };
                                if (!surgeryFieldDirty.level) next.surgeryLevel = newLevel;
                                if (!surgeryFieldDirty.code) next.surgeryCode = details.code || item.icd9Code || '';
                                if (!surgeryFieldDirty.site) next.surgerySite = details.bodySite || '';
                                if (!surgeryFieldDirty.anesthesia) next.anesthesiaType = details.anesthesiaType || '全身麻醉';
                                return next;
                              });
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
                              setSurgeryFieldDirty((prev) => ({ ...prev, level: true }));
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

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术编码</Label>
                  <Input
                    value={form.surgeryCode}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, surgeryCode: e.target.value }));
                      setSurgeryFieldDirty((prev) => ({ ...prev, code: true }));
                    }}
                    className="h-9"
                    placeholder="暂无编码信息"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">手术部位/术区</Label>
                  <Input
                    value={form.surgerySite}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, surgerySite: e.target.value }));
                      setSurgeryFieldDirty((prev) => ({ ...prev, site: true }));
                    }}
                    className="h-9"
                    placeholder="暂无术区信息"
                  />
                </div>
              </div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">麻醉方式</Label>
                <Select
                  value={form.anesthesiaType}
                  onValueChange={(v) => {
                    setForm({ ...form, anesthesiaType: v });
                    setSurgeryFieldDirty((prev) => ({ ...prev, anesthesia: true }));
                  }}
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
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">手术医师</Label>
                <DoctorSelect
                  value={form.surgeonName}
                  onChange={(d) => setForm({ ...form, surgeonName: d.name, surgeonTitle: d.title })}
                  placeholder={form.department ? '请选择手术医师' : '请先选择科室'}
                  deptFilter={form.department || undefined}
                  disabled={!form.department}
                />
                {form.surgeonTitle && (
                  <div className="text-xs text-slate-400 mt-1">职称：{form.surgeonTitle}</div>
                )}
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

              {/* 医师签名预览 */}
              <div className="border-t border-slate-200 pt-4 mt-4">
                <div className="text-sm font-medium text-slate-700 mb-3">医师签名预览</div>
                <SignatureStampBlock
                  doctorName={form.surgeonName || ''}
                  signatureImg={form.surgeonName ? getSignatureByName(form.surgeonName, 'doctor') : ''}
                  date={formatDateTime(new Date())}
                  stamped={false}
                  signLabel="医师签名："
                  dateLabel="日　　期："
                  lineWidth={220}
                  labelWidth={88}
                  fontSize={14}
                  alignRight={true}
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
            <Button
              variant="outline"
              size="sm"
              onClick={toggleStamp}
              className={detailStamped ? 'text-[#2b6cb0] border-[#2b6cb0]' : ''}
            >
              <Stamp className="w-4 h-4 mr-1" />
              {detailStamped ? '取消盖章' : '盖章'}
            </Button>
            {selectedRecord && selectedRecord.status !== 'completed' && selectedRecord.status !== 'cancelled' && (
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
            <Button variant="outline" onClick={handleExportTemplate}>
              <FileText className="w-4 h-4 mr-1" /> 导出模板
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={() => selectedRecord && handlePrint(selectedRecord)}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        {selectedRecord && (
          <iframe
            title="手术申请单预览"
            srcDoc={buildPrintHtml(selectedRecord, detailStamped, false)}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              display: 'block',
              background: '#fff',
            }}
            onLoad={(e) => {
              const iframe = e.currentTarget;
              const doc = iframe.contentDocument;
              if (!doc) return;
              const page = doc.querySelector('.sr-page') as HTMLElement | null;
              if (page) {
                iframe.style.height = page.offsetHeight + 20 + 'px';
              }
            }}
          />
        )}
      </A4DocumentDialog>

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
                    <PopoverDatePicker
                      value={actionForm.scheduledDate || ''}
                      onChange={(v) =>
                        setActionForm({ ...actionForm, scheduledDate: v })
                      }
                      placeholder="请选择手术日期"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">手术时间</Label>
                    <Input
                      type="time"
                      value={actionForm.scheduledTime || ''}
                      onChange={(e) =>
                        setActionForm({ ...actionForm, scheduledTime: e.target.value })
                      }
                      className="h-9"
                    />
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
                    <PopoverDateTimePicker
                      value={actionForm.actualStartTime || ''}
                      onChange={(v) =>
                        setActionForm({ ...actionForm, actualStartTime: v })
                      }
                      placeholder="请选择开始时间"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">实际结束时间</Label>
                    <PopoverDateTimePicker
                      value={actionForm.actualEndTime || ''}
                      onChange={(v) =>
                        setActionForm({ ...actionForm, actualEndTime: v })
                      }
                      placeholder="请选择结束时间"
                    />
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ type: '', open: false })}>
              取消
            </Button>
            <Button
              className={
                actionDialog.type === 'cancel'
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

      {/* 删除确认对话框 */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除该手术申请（{recordToDelete?.patientName || ''} - {recordToDelete?.surgeryName || ''}）吗？
              删除后不可恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? '删除中...' : '确认删除'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
