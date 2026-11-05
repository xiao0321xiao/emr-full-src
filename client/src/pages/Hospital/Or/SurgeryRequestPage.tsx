import { useState, useMemo } from 'react';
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
  Calendar,
  Check,
  Clock,
  Printer,
  Image as ImageIcon,
  FileText,
  Edit3,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
} from '@client/src/api/his';
import { getWardsByDepartment, BED_LIST } from '@client/src/data/beds';
import { searchSurgeries } from '@client/src/data/surgery-search';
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
  const [a4ViewOpen, setA4ViewOpen] = useState(false);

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
    surgeryType: 'elective' as HisSurgeryType,
    anesthesiaType: '全身麻醉',
    diagnosis: [] as string[],
    diagnosisItems: [] as DiagnosisItem[],
    indication: '',
    surgeonName: '乐可',
    surgeonTitle: '主治医师',
    assistantName: '',
    assistantTitle: '',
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
      ward: '',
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
    });
    setSelectedPatientId('');
    setSelectedSurgeryId('');
    setSelectedDiagnosisIds([]);
    setSelectedDiagnosisItems([]);
    setSelectedBedId('');
    setSelectedDeptId('');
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
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    approveMutation.isPending ||
    scheduleMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending;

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
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  .info-table td { border: 1px solid #000; padding: 6px 8px; font-size: 14px; }
  .info-label { width: 90px; background: transparent; text-align: right; font-weight: bold; padding-right: 8px; white-space: nowrap; }
  .info-label::after { content: "："; }
  .section-title { font-weight: bold; font-size: 15px; margin: 14px 0 8px; border-bottom: 1px solid #000; padding-bottom: 4px; }
  .content-box { border: 1px solid #000; padding: 10px 12px; min-height: 60px; white-space: pre-wrap; line-height: 1.8; background: #fff; }
  .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; page-break-inside: avoid; }
  .signature-col { flex: 1; min-width: 0; }
  .signature-line-wrap { display: flex; align-items: flex-end; gap: 4px; }
  .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 40px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
  .signature-img { max-width: 140px; max-height: 40px; width: auto; height: auto; object-fit: contain; opacity: 0.9; background: transparent; flex-shrink: 0; }
  .signature-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
  .signature-date-wrap { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
  .signature-date-placeholder { white-space: nowrap; flex-shrink: 0; visibility: hidden; font-size: 14px; }
  .signature-date-inner { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
  .signature-date-label { white-space: nowrap; flex-shrink: 0; font-size: 14px; }
  .signature-date-value { flex: 1; border-bottom: 1px solid #000; padding: 0 4px; font-size: 14px; min-height: 22px; }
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
        <td class="info-label">病房</td>
        <td>${r.ward || ''}</td>
        <td class="info-label">床号</td>
        <td>${r.bedNo || ''}</td>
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

    <div class="signature-block">
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">手术医师签名：</span>
          <span class="signature-line">
            ${r.surgeonName ? `<span class="signature-name">${r.surgeonName}</span>` : ''}
            ${buildSignatureImgHtml(r.surgeonName || '', 'doctor')}
          </span>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">手术医师签名：</span>
          <span class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${requestDate}</span>
          </span>
        </div>
      </div>
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">助手签名：</span>
          <span class="signature-line">
            ${r.assistantName ? `<span class="signature-name">${r.assistantName}</span>` : ''}
            ${buildSignatureImgHtml(r.assistantName || '', 'doctor')}
          </span>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">助手签名：</span>
          <span class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${requestDate}</span>
          </span>
        </div>
      </div>
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">麻醉医师签名：</span>
          <span class="signature-line">
            ${r.anesthesiologistName ? `<span class="signature-name">${r.anesthesiologistName}</span>` : ''}
            ${buildSignatureImgHtml(r.anesthesiologistName || '', 'anesthesia')}
          </span>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">麻醉医师签名：</span>
          <span class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${requestDate}</span>
          </span>
        </div>
      </div>
    </div>

    <div class="signature-block" style="margin-top: 24px;">
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">科主任签名：</span>
          <span class="signature-line">
            ${r.deptApprover ? `<span class="signature-name">${r.deptApprover}</span>` : ''}
            ${buildSignatureImgHtml(r.deptApprover || '', 'doctor')}
          </span>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">科主任签名：</span>
          <span class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${requestDate}</span>
          </span>
        </div>
      </div>
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">申请医师签名：</span>
          <span class="signature-line">
            ${r.surgeonName ? `<span class="signature-name">${r.surgeonName}</span>` : ''}
            ${buildSignatureImgHtml(r.surgeonName || '', 'doctor')}
          </span>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">申请医师签名：</span>
          <span class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${requestDate}</span>
          </span>
        </div>
      </div>
      <div class="signature-col"></div>
    </div>
  </div>
${autoPrint ? `<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>` : ''}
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
    const htmlContent = buildPrintHtml(r);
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
      const html = buildPrintHtml(selectedRecord);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.print-page') as HTMLElement | null;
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
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建申请对话框 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建手术申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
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
                  placeholder="请选择床位"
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
                    deptFilter={form.department || undefined}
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
                    deptFilter={form.department || undefined}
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
            </div>
          </div>
          <DialogFooter>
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
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑申请对话框 */}
      <Dialog open={editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(false); resetForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑手术申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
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
                  placeholder="请选择床位"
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
            </div>
          </div>
          <DialogFooter>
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
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情对话框 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>手术申请详情</span>
              {selectedRecord && (
                <Badge
                  variant="secondary"
                  className={`text-xs ${STATUS_COLORS[selectedRecord.status]}`}
                >
                  {STATUS_LABELS[selectedRecord.status]}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="flex gap-1 border-b border-slate-200 pb-2 mb-3">
            <Button
              size="sm"
              variant="default"
              className="h-7 text-xs"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              <FileText className="w-3.5 h-3.5 mr-1" /> 详情
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => setA4ViewOpen(true)}
            >
              <Eye className="w-3.5 h-3.5 mr-1" /> A4 查看
            </Button>
          </div>

          {selectedRecord && (
            <div className="space-y-4 text-sm overflow-y-auto flex-1 min-h-0">
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-xs whitespace-nowrap">申请单号</span>
                  <span className="font-mono text-slate-800 truncate">{selectedRecord.requestNo}</span>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请时间</div>
                  <div className="text-slate-800">
                    {new Date(selectedRecord.createdAt).toLocaleString('zh-CN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">手术级别</div>
                  <div className="text-slate-800">
                    {SURGERY_LEVELS.find((l) => l.value === selectedRecord.surgeryLevel)?.label}
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">患者信息</div>
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[18%] font-medium text-center">姓名</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800 w-[15%]">{selectedRecord.patientName}</td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[12%] font-medium text-center">性别</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800 w-[10%]">{selectedRecord.patientGender === 'male' ? '男' : '女'}</td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[12%] font-medium text-center">年龄</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.patientAge || '-'}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">科室</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.department || '-'}</td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">病房</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.ward || '-'}</td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">床号</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.bedNo || '-'}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">住院号</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800" colSpan={5}>{selectedRecord.inpatientId || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">手术信息</div>
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[18%] font-medium text-center">手术名称</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800" colSpan={3}>{selectedRecord.surgeryName}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">手术类型</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800 w-[32%]">
                        {SURGERY_TYPES.find((t) => t.value === selectedRecord.surgeryType)?.label}
                      </td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[18%] font-medium text-center">手术级别</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">
                        {SURGERY_LEVELS.find((l) => l.value === selectedRecord.surgeryLevel)?.label}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">麻醉方式</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.anesthesiaType || '-'}</td>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center">术者</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.surgeonName || '-'}</td>
                    </tr>
                  </tbody>
                </table>
                {selectedRecord.scheduledDate && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700 font-medium mb-2">
                      <Calendar className="w-4 h-4" />
                      手术排程
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-blue-800 text-xs">
                      <div>日期：{selectedRecord.scheduledDate}</div>
                      <div>时间：{selectedRecord.scheduledTime || '-'}</div>
                      <div>手术室：{selectedRecord.operatingRoom || '-'}</div>
                      <div>麻醉师：{selectedRecord.anesthesiologistName || '-'}</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="border-t border-slate-200 pt-3">
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 w-[18%] font-medium text-center align-top">诊断</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.diagnosis || '-'}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center align-top">手术指征</td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">{selectedRecord.indication || '-'}</td>
                    </tr>
                    {selectedRecord.surgerySummary && (
                      <tr>
                        <td className="border border-slate-300 bg-slate-50 px-3 py-2 text-slate-600 font-medium text-center align-top">手术小结</td>
                        <td className="border border-slate-300 px-3 py-2 text-slate-800 whitespace-pre-wrap">{selectedRecord.surgerySummary}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <DialogFooter className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
            {selectedRecord && (
              <>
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
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* A4 预览弹窗 */}
      <A4DocumentDialog
        open={a4ViewOpen}
        onOpenChange={setA4ViewOpen}
        title={`手术申请单 - ${selectedRecord?.patientName || ''}`}
        paperPadding="0"
        footerActions={
          <>
            {selectedRecord && selectedRecord.status !== 'completed' && selectedRecord.status !== 'cancelled' && (
              <Button
                variant="outline"
                onClick={() => {
                  setA4ViewOpen(false);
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
        {selectedRecord && a4ViewOpen && (
          <iframe
            title="手术申请单 A4 预览"
            srcDoc={buildPrintHtml(selectedRecord, false)}
            style={{
              width: '210mm',
              height: '297mm',
              border: 'none',
              display: 'block',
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
                    <Input
                      type="date"
                      value={actionForm.scheduledDate || ''}
                      onChange={(e) =>
                        setActionForm({ ...actionForm, scheduledDate: e.target.value })
                      }
                      className="h-9"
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
                    <Input
                      type="datetime-local"
                      value={actionForm.actualStartTime || ''}
                      onChange={(e) =>
                        setActionForm({ ...actionForm, actualStartTime: e.target.value })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">实际结束时间</Label>
                    <Input
                      type="datetime-local"
                      value={actionForm.actualEndTime || ''}
                      onChange={(e) =>
                        setActionForm({ ...actionForm, actualEndTime: e.target.value })
                      }
                      className="h-9"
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
    </div>
  );
}
