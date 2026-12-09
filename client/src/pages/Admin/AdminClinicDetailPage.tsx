import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { formatPrescriptionDisplay } from '@client/src/data/clinic';
import {
  adminGetClinicRecord,
  adminUpdateClinicRecord,
 } from '@client/src/api/clinic';
import {
  getAssessmentsByClinicRecordId,
  listUnlinkedAssessments,
  linkAssessmentToClinicRecord,
  unlinkAssessmentFromClinicRecord,
} from '@client/src/api';
import { buildPrintHtml, printClinicRecord } from '@client/src/utils/clinic-print';
import type {
  ClinicRecord,
  UpdateClinicRecordRequest,
  ClinicDiagnosisItem,
  ClinicPrescriptionItem,
  ClinicAssessmentResult,
} from '@shared/api.interface';
import {
  ArrowLeft,
  Pencil,
  Save,
  Loader2,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Printer,
  ThumbsUp,
  Send,
  Undo2,
  X,
  Search,
  Plus,
  Trash2,
  Link2,
} from 'lucide-react';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { getDepartmentDisplayName } from '@client/src/utils/department-map';
import { normalizeDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import { formatAge } from '@shared/utils/age';
import { AUXILIARY_EXAM_CATEGORIES } from '@client/src/data/auxiliary-exam';
import { parseAuxExamText } from '@client/src/data/clinic';
import type { ParsedAuxExamResult } from '@client/src/data/clinic';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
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
  TabsContent,
} from '@client/src/components/ui/tabs';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';


const DEPARTMENT_OPTIONS = [
  { value: '精神科', label: '精神科' },
  { value: '心理科', label: '心理科' },
  { value: '儿童精神科', label: '儿童精神科' },
  { value: '内科', label: '内科' },
  { value: '外科', label: '外科' },
  { value: '儿科', label: '儿科' },
  { value: '妇科', label: '妇科' },
  { value: '皮肤科', label: '皮肤科' },
  { value: '眼科', label: '眼科' },
  { value: '耳鼻喉科', label: '耳鼻喉科' },
  { value: '口腔科', label: '口腔科' },
];

function normalizeGenderLabel_(value?: string): string {
  const s = String(value || '').trim();
  if (/男/.test(s)) return '男';
  if (/女/.test(s)) return '女';
  return '';
}

function parseAgeNumber_(value?: number | string): number | null {
  const n = Number(String(value == null ? '' : value).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.round(n) : null;
}

interface DoctorItem {
  id: string;
  name: string;
  department: string;
  title: string;
  /** 是否全科室医生：任何科室过滤下都显示 */
  isAllDepartments?: boolean;
}

const DOCTOR_LIST: DoctorItem[] = [
  // 全科室（乐可：所有科室医生 + 所有科室科主任）
  { id: 'd000', name: '乐可', department: '全科医学科', title: '主治医师', isAllDepartments: true },
  // 精神科
  { id: 'd001', name: '乐清', department: '精神科', title: '主任医师' },
  { id: 'd002', name: '乐意', department: '精神科', title: '副主任医师' },
  { id: 'd003', name: '乐康', department: '精神科', title: '主治医师' },
  { id: 'd004', name: '乐安', department: '精神科', title: '主治医师' },
  { id: 'd005', name: '乐平', department: '精神科', title: '住院医师' },
  // 心理科
  { id: 'd006', name: '乐怡', department: '心理科', title: '主任医师' },
  { id: 'd007', name: '乐悦', department: '心理科', title: '副主任医师' },
  { id: 'd008', name: '乐山', department: '心理科', title: '主治医师' },
  { id: 'd009', name: '乐天', department: '心理科', title: '心理治疗师' },
  { id: 'd010', name: '乐明', department: '心理科', title: '主治医师' },
  // 儿童精神科
  { id: 'd011', name: '乐欣', department: '儿童精神科', title: '主任医师' },
  { id: 'd012', name: '乐韵', department: '儿童精神科', title: '副主任医师' },
  // 内科
  { id: 'd013', name: '乐华', department: '内科', title: '主任医师' },
  { id: 'd014', name: '乐荣', department: '内科', title: '副主任医师' },
  { id: 'd015', name: '乐富', department: '内科', title: '主治医师' },
  { id: 'd016', name: '罗红梅', department: '内科', title: '主治医师' },
  // 外科
  { id: 'd017', name: '梁伟强', department: '外科', title: '主任医师' },
  { id: 'd018', name: '谢俊杰', department: '外科', title: '副主任医师' },
  { id: 'd019', name: '宋晓东', department: '外科', title: '主治医师' },
  // 妇儿科
  { id: 'd020', name: '叶秀兰', department: '妇科', title: '主任医师' },
  { id: 'd021', name: '范晓红', department: '妇科', title: '副主任医师' },
  { id: 'd022', name: '许佳怡', department: '儿科', title: '主任医师' },
  { id: 'd023', name: '韩子轩', department: '儿科', title: '主治医师' },
  // 其他科室
  { id: 'd024', name: '冯丽萍', department: '皮肤科', title: '副主任医师' },
  { id: 'd025', name: '董建国', department: '皮肤科', title: '主治医师' },
  { id: 'd026', name: '程晓光', department: '眼科', title: '主任医师' },
  { id: 'd027', name: '曹慧敏', department: '耳鼻喉科', title: '副主任医师' },
  { id: 'd028', name: '田梦琪', department: '口腔科', title: '主治医师' },
];

const QC_UI_BY_STATUS: Record<'draft' | 'pending' | 'approved' | 'rejected', '草稿' | '待审核' | '已审核' | '已退回'> = {
  draft: '草稿',
  pending: '待审核',
  approved: '已审核',
  rejected: '已退回',
};

const AdminClinicDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAdmin, logout } = useAdminAuth();
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qcSaving, setQcSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(() => {
    return searchParams.get('mode') === 'edit';
  });

  // 病历审核状态（本地状态演示用）
  const [recordStatus, setRecordStatus] = useState<'草稿' | '待审核' | '已审核' | '已退回'>('草稿');
  const [returnReason, setReturnReason] = useState('');
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  // 可编辑字段的本地状态
  const [editForm, setEditForm] = useState<UpdateClinicRecordRequest>({});

  // 医生选择器状态
  const [doctorSelectorOpen, setDoctorSelectorOpen] = useState(false);
  const [doctorSearch, setDoctorSearch] = useState('');
  const printRef = useRef<HTMLDivElement>(null);
  const [doctorDeptFilter, setDoctorDeptFilter] = useState('');

  // 辅助检查编辑器状态
  const [auxExamState, setAuxExamState] = useState<ParsedAuxExamResult>({
    checked: {},
    customNames: {},
    other: '',
  });
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [scaleDialogOpen, setScaleDialogOpen] = useState(false);
  const [examDialogTab, setExamDialogTab] = useState('');
  const [examDialogSearch, setExamDialogSearch] = useState('');
  const [scaleDialogTab, setScaleDialogTab] = useState('');
  const [scaleDialogSearch, setScaleDialogSearch] = useState('');
  const [dialogSelected, setDialogSelected] = useState<Set<string>>(new Set());

  // 心理测评记录
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
  const [assessmentsLoading, setAssessmentsLoading] = useState(false);
  const [assessmentsError, setAssessmentsError] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkCandidates, setLinkCandidates] = useState<ClinicAssessmentResult[]>([]);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [selectedLinkIds, setSelectedLinkIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (!id) return;
    fetchRecord();
  }, [isAdmin, id]);

  const fetchRecord = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await adminGetClinicRecord(id);
      setRecord(data);
      setRecordStatus(QC_UI_BY_STATUS[data.qcStatus || 'pending']);
      setReturnReason(data.qcComment || '');
      // 初始化编辑表单
      setEditForm({
         patientName: data.patientName,
         gender: data.gender,
         age: data.age,
         phone: data.phone,
         department: data.department,
         visitDate: data.visitDate,
         chiefComplaint: data.chiefComplaint,
         presentIllness: data.presentIllness,
         pastHistory: data.pastHistory,
         personalHistory: data.personalHistory,
         familyHistory: data.familyHistory,
         auxiliaryExam: data.auxiliaryExam,
         nonDrugTreatment: data.nonDrugTreatment,
         healthEducation: data.healthEducation,
         doctorName: data.doctorName,
         diagnoses: data.diagnoses ? [...data.diagnoses] : [],
         prescriptions: data.prescriptions ? [...data.prescriptions] : [],
       });
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  };

  const updateQcStatus = async (
    status: 'draft' | 'pending' | 'approved' | 'rejected',
    comment?: string,
  ) => {
    if (!id || qcSaving) return;
    setQcSaving(true);
    try {
      await adminUpdateClinicRecord(id, { qcStatus: status, qcComment: comment });
      setRecordStatus(QC_UI_BY_STATUS[status]);
      if (comment !== undefined) setReturnReason(comment);
      setRecord((prev) => (prev ? { ...prev, qcStatus: status, qcComment: comment ?? prev.qcComment } : prev));
      toast.success(
        status === 'approved'
          ? '病历已审核通过'
          : status === 'pending'
            ? '病历已提交审核'
            : status === 'rejected'
              ? `病历已退回${comment ? `，原因：${comment}` : ''}`
              : '病历已保存为草稿',
      );
      return true;
    } catch (err) {
      logger.error('更新病历质控状态失败', err);
      toast.error('质控状态保存失败，请稍后重试');
      return false;
    } finally {
      setQcSaving(false);
    }
  };

  // 关联历史测评候选：按就诊日期接近度排序，并核对性别、年龄与作答可靠性
  const visitDay = useMemo(() => {
    const raw = record?.visitDate || record?.createdAt;
    if (!raw) return null;
    const d = new Date(raw);
    if (!Number.isFinite(d.getTime())) return null;
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }, [record?.visitDate, record?.createdAt]);

  const candidateDayGap = (createdAt?: string): number | null => {
    if (visitDay === null || !createdAt) return null;
    const d = new Date(createdAt);
    if (!Number.isFinite(d.getTime())) return null;
    const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
    return Math.round(Math.abs(day - visitDay));
  };

  const candidateProfileIssues = (candidate: ClinicAssessmentResult): string[] => {
    const issues: string[] = [];
    const recordGender = normalizeGenderLabel_(record?.gender);
    const candidateGender = normalizeGenderLabel_(candidate.gender);
    if (recordGender && candidateGender && recordGender !== candidateGender) issues.push('性别不一致');
    const recordAge = parseAgeNumber_(record?.age);
    const candidateAge = parseAgeNumber_(candidate.age);
    if (recordAge !== null && candidateAge !== null && recordAge !== candidateAge) {
      issues.push(`年龄不一致（病历${recordAge}岁/报告${candidateAge}岁）`);
    }
    return issues;
  };

  const candidateReliabilityIssue = (candidate: ClinicAssessmentResult): string => {
    const reliability = candidate.reliability;
    if (!reliability) return '';
    if (reliability.straightLineDetected) return '作答可靠性低：检测到连续相同选项';
    if (reliability.level === 'low') return '作答可靠性低';
    return '';
  };

  const candidateReliabilityUnassessed = (candidate: ClinicAssessmentResult): boolean => {
    const reliability = candidate.reliability;
    if (!reliability) return true;
    return !reliability.level;
  };

  const isHighConfidenceCandidate = (candidate: ClinicAssessmentResult): boolean => {
    const gap = candidateDayGap(candidate.createdAt);
    return gap !== null
      && gap <= 1
      && candidateProfileIssues(candidate).length === 0
      && !candidateReliabilityUnassessed(candidate)
      && !candidateReliabilityIssue(candidate)
      && candidate.reliability?.level === 'high';
  };

  const sortedLinkCandidates = useMemo(() => (
    [...linkCandidates].sort((a, b) => {
      const da = candidateDayGap(a.createdAt);
      const db = candidateDayGap(b.createdAt);
      if (da !== null && db !== null && da !== db) return da - db;
      if (da === null && db !== null) return 1;
      if (db === null && da !== null) return -1;
      return (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0);
    })
  ), [linkCandidates, visitDay]);

  const highConfidenceCandidateIds = useMemo(() => (
    sortedLinkCandidates.filter((candidate) => isHighConfidenceCandidate(candidate)).map((candidate) => candidate.id)
  ), [sortedLinkCandidates, visitDay, record?.gender, record?.age]);

  const loadAssessments = async (silent = false): Promise<void> => {
    if (!id) return;
    if (!silent) setAssessmentsLoading(true);
    setAssessmentsError('');
    try {
      const results = await getAssessmentsByClinicRecordId(id);
      setAssessmentResults(results || []);
    } catch (err: unknown) {
      logger.error('获取测评记录失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setAssessmentsError(
        axiosErr.response?.data?.error?.message || '加载测评记录失败',
      );
      setAssessmentResults([]);
    } finally {
      if (!silent) setAssessmentsLoading(false);
    }
  };

  // 加载测评记录
  useEffect(() => {
    if (!id) return;
    void loadAssessments();
  }, [id]);

  const openLinkDialog = async (): Promise<void> => {
    if (!record?.patientName?.trim()) {
      toast.error('病历缺少患者姓名，无法筛选历史报告');
      return;
    }
    setLinkOpen(true);
    setLinkLoading(true);
    setLinkCandidates([]);
    setSelectedLinkIds([]);
    try {
      const rows = await listUnlinkedAssessments(record.patientName.trim());
      setLinkCandidates(rows || []);
    } catch (err) {
      logger.warn('加载未关联历史测评失败', err);
      toast.error('加载历史报告失败，请稍后重试');
    } finally {
      setLinkLoading(false);
    }
  };

  const toggleLinkCandidate = (assessmentId: string): void => {
    setSelectedLinkIds((prev) => (
      prev.includes(assessmentId) ? prev.filter((item) => item !== assessmentId) : [...prev, assessmentId]
    ));
  };

  const toggleAllLinkCandidates = (): void => {
    setSelectedLinkIds((prev) => (
      prev.length === sortedLinkCandidates.length ? [] : sortedLinkCandidates.map((item) => item.id)
    ));
  };

  const selectHighConfidenceCandidates = (): void => {
    setSelectedLinkIds(highConfidenceCandidateIds);
  };

  const handleLinkSelected = async (): Promise<void> => {
    if (!id || selectedLinkIds.length === 0) return;
    setLinkingId('__batch__');
    let okCount = 0;
    let failMsg = '';
    try {
      for (const assessmentId of selectedLinkIds) {
        try {
          const ok = await linkAssessmentToClinicRecord(assessmentId, id, record?.patientName);
          if (!ok) throw new Error('关联失败');
          okCount += 1;
        } catch (err) {
          logger.warn('批量关联历史测评失败', err);
          const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
          failMsg = data?.message || data?.error?.message || '关联失败，请核对姓名后重试';
          break;
        }
      }
      if (okCount > 0) toast.success(`已关联 ${okCount} 份历史报告`);
      if (failMsg) {
        toast.error(okCount > 0 ? `已关联 ${okCount} 份，剩余失败：${failMsg}` : failMsg);
      }
      setLinkOpen(false);
      setSelectedLinkIds([]);
      await loadAssessments(true);
    } finally {
      setLinkingId(null);
    }
  };

  const handleUnlinkAssessment = async (assessmentId: string): Promise<void> => {
    if (!id) return;
    setUnlinkingId(assessmentId);
    try {
      const ok = await unlinkAssessmentFromClinicRecord(assessmentId, id);
      if (!ok) throw new Error('取消关联失败');
      toast.success('已取消关联，报告已回到未关联列表');
      await loadAssessments(true);
    } catch (err) {
      logger.warn('取消关联历史测评失败', err);
      const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
      const msg = data?.message || data?.error?.message;
      toast.error(msg || '取消关联失败，请重试');
    } finally {
      setUnlinkingId(null);
    }
  };

  // 查看模式 iframe HTML（预加载签名 dataUrl + 默认盖章）
  const [viewHtml, setViewHtml] = useState<string>('');

  useEffect(() => {
    if (!record || isEditing) return;
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      const html = buildPrintHtml(
        record,
        [],
        undefined,
      );
      setViewHtml(html);
    })();
    return () => {
      cancelled = true;
    };
  }, [record, isEditing]);

  // 构建门诊病历 A4 文档 HTML（复用 clinic-print 共享模板）
  const handlePrint = () => {
    if (!record) return;
    try {
      printClinicRecord(record);
    } catch (err: unknown) {
      logger.error('打印病历失败', err);
      toast.error('打印失败');
    }
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    setError('');
    setSaveSuccess(false);
    try {
      // 序列化辅助检查状态为文本后保存
      const auxExamText = serializeAuxExam(auxExamState);
      const saveForm = { ...editForm, auxiliaryExam: auxExamText };
      await adminUpdateClinicRecord(id, saveForm);
      setSaveSuccess(true);
      setIsEditing(false);
      // 重新拉取最新数据
      fetchRecord();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      logger.error('保存病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试',
      );
    } finally {
      setSaving(false);
    }
  };

   const handleEdit = () => {
     if (!record) return;
     setEditForm({
       patientName: record.patientName,
       gender: record.gender,
       age: record.age,
       phone: record.phone,
       department: record.department,
       visitDate: record.visitDate,
       chiefComplaint: record.chiefComplaint,
       presentIllness: record.presentIllness,
       pastHistory: record.pastHistory,
       personalHistory: record.personalHistory,
       familyHistory: record.familyHistory,
       auxiliaryExam: record.auxiliaryExam,
       nonDrugTreatment: record.nonDrugTreatment,
       healthEducation: record.healthEducation,
       doctorName: record.doctorName,
       diagnoses: record.diagnoses ? [...record.diagnoses] : [],
       prescriptions: record.prescriptions ? [...record.prescriptions] : [],
     });
     // 解析辅助检查文本为结构化状态
     const parsed = parseAuxExamText(record.auxiliaryExam || '', AUXILIARY_EXAM_CATEGORIES);
     setAuxExamState(parsed);
     setIsEditing(true);
     setSaveSuccess(false);
   };

  const updateField = (
    field: keyof UpdateClinicRecordRequest,
    value: string,
  ) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  // 科室下拉：历史记录可能存英文科室代码，选项表以中文为 value；
  // 补入当前值项并用映射表回显中文，避免编辑态直显英文 key。
  const departmentSelectOptions = (() => {
    const opts = DEPARTMENT_OPTIONS.map((o) => ({ value: o.value, label: o.label }));
    const cur = editForm.department || '';
    if (cur && !opts.some((o) => o.value === cur)) {
      opts.unshift({ value: cur, label: getDepartmentDisplayName(cur) });
    }
    return opts;
  })();

  // ===== 辅助检查编辑器 =====
  const GENERAL_PRESET_RESULTS = [
    '正常',
    '未见明显异常',
    '轻度异常',
    '异常',
    '明显异常',
  ];

  // 非心理测评的分类（添加检查弹窗用）
  const examCategories = AUXILIARY_EXAM_CATEGORIES.filter(
    (c) => !c.items.every((item) => item.isScale),
  );
  // 心理测评分类（添加量表弹窗用）
  const scaleCategories = AUXILIARY_EXAM_CATEGORIES.filter((c) =>
    c.items.some((item) => item.isScale),
  );

  // 通过 key 查找检查项信息
  const findExamItemByKey = (
    key: string,
  ): { item: typeof AUXILIARY_EXAM_CATEGORIES[number]['items'][number]; categoryName: string } | null => {
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      const item = cat.items.find((it) => it.key === key);
      if (item) {
        return { item, categoryName: cat.name };
      }
    }
    return null;
  };

  // 序列化辅助检查状态为文本（可被 parseAuxExamText 解析）
  const serializeAuxExam = (state: ParsedAuxExamResult): string => {
    const lines: string[] = [];
    // 已选检查项
    for (const [key, info] of Object.entries(state.checked)) {
      if (!info.checked) continue;
      const name = state.customNames[key] || findExamItemByKey(key)?.item.name || key;
      if (info.result) {
        lines.push(`${name}：${info.result}`);
      } else {
        lines.push(`【待查】${name}`);
      }
    }
    // 其他说明
    if (state.other.trim()) {
      lines.push(`其他：${state.other.trim()}`);
    }
    return lines.join('\n');
  };

  // 打开添加检查弹窗
  const openExamDialog = () => {
    const initial = new Set<string>();
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (info.checked && !key.startsWith('custom-exam-') && !key.startsWith('scale-')) {
        initial.add(key);
      }
    }
    setDialogSelected(initial);
    if (examCategories.length > 0) {
      setExamDialogTab(examCategories[0].key);
    }
    setExamDialogSearch('');
    setExamDialogOpen(true);
  };

  // 打开添加心理测评弹窗
  const openScaleDialog = () => {
    const initial = new Set<string>();
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (info.checked && key.startsWith('scale-')) {
        initial.add(key);
      }
    }
    setDialogSelected(initial);
    if (scaleCategories.length > 0) {
      setScaleDialogTab(scaleCategories[0].key);
    }
    setScaleDialogSearch('');
    setScaleDialogOpen(true);
  };

  // 添加选中的检查项到已选列表
  const addExamItemsFromDialog = (isScale: boolean) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      // 先移除所有同类的已选项（非custom），再重新添加
      const prefix = isScale ? 'scale-' : '';
      if (!isScale) {
        // 移除所有非 scale、非 custom 的已选项
        for (const key of Object.keys(newChecked)) {
          if (!key.startsWith('scale-') && !key.startsWith('custom-exam-')) {
            if (!dialogSelected.has(key)) {
              // 保留已有的结果信息，只保留选中的
            }
          }
        }
      }
      // 用更简单的策略：dialogSelected 中的都确保存在且 checked=true
      for (const key of dialogSelected) {
        if (!newChecked[key]) {
          newChecked[key] = {
            checked: true,
            result: '',
            examSite: '',
            clinicalPurpose: '',
            clinicalDiagnosis: '',
          };
        } else {
          newChecked[key] = { ...newChecked[key], checked: true };
        }
      }
      // 对于非 custom、同类的项，如果不在 dialogSelected 中且之前是勾选状态，取消勾选
      // 但这样用户之前已编辑好的结果会丢失，所以改为只加不减
      // 用户可以在表格中单独删除
      return { ...prev, checked: newChecked };
    });
    if (isScale) {
      setScaleDialogOpen(false);
    } else {
      setExamDialogOpen(false);
    }
  };

  // 删除已选检查项
  const removeExamItem = (key: string) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      delete newChecked[key];
      const newCustomNames = { ...prev.customNames };
      delete newCustomNames[key];
      return { ...prev, checked: newChecked, customNames: newCustomNames };
    });
  };

  // 更新检查项结果
  const updateExamResult = (key: string, result: string) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      if (newChecked[key]) {
        newChecked[key] = { ...newChecked[key], result };
      }
      return { ...prev, checked: newChecked };
    });
  };

  // 获取已选检查项列表（按分类排序）
  const getSelectedExamList = (): { key: string; name: string; categoryName: string; result: string; isScale: boolean; presetResults: string[] }[] => {
    const list: { key: string; name: string; categoryName: string; result: string; isScale: boolean; presetResults: string[] }[] = [];
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (!info.checked) continue;
      const found = findExamItemByKey(key);
      const name = auxExamState.customNames[key] || found?.item.name || key;
      const categoryName = found ? found.categoryName : '自定义检查';
      const isScale = found?.item.isScale || false;
      const presetResults = found?.item.presetResults || GENERAL_PRESET_RESULTS;
      list.push({ key, name, categoryName, result: info.result, isScale, presetResults });
    }
    // 按分类名排序，心理测评放最后
    list.sort((a, b) => {
      if (a.isScale && !b.isScale) return 1;
      if (!a.isScale && b.isScale) return -1;
      return a.categoryName.localeCompare(b.categoryName);
    });
    return list;
  };

  if (!isAdmin) return null;

  const inputClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white';
  const textareaClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white resize-vertical';
  const selectClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white appearance-none cursor-pointer';

  const labelClass = 'text-[14px] text-gray-600 font-medium mb-1 block';

   return (
     <div
       className="min-h-screen py-6 px-4 md:px-6 print:py-0 print:px-0"
       style={{ backgroundColor: '#f7fafc' }}
     >
       <style>{`
         @media print {
           body { background: white !important; }
           .print-hide { display: none !important; }
           .print-content {
             box-shadow: none !important;
             border: none !important;
           }
         }
       `}</style>
       <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部操作栏 */}
        <div className="bg-white rounded-lg mb-4 p-4 flex items-center justify-between flex-wrap gap-3 print-hide" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => navigate('/admin/clinic/records')}
              className="flex items-center gap-1 text-[14px] text-gray-600 hover:text-[#3182ce] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </button>
            <div className="h-5 w-px bg-gray-200"></div>
            <span className="text-[14px] text-gray-500">病历号：</span>
            <span className="text-[16px] font-bold text-gray-800">
              {record?.recordNo || '-'}
            </span>
            <span className={`text-[12px] px-2 py-0.5 rounded-full font-medium ${
              recordStatus === '已审核'
                ? 'bg-green-100 text-green-700'
                : recordStatus === '待审核'
                  ? 'bg-amber-100 text-amber-700'
                  : recordStatus === '已退回'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-600'
            }`}>
              {recordStatus}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {saveSuccess && (
              <span
                className="flex items-center gap-1 text-[14px]"
                style={{ color: '#2f855a' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                保存成功
              </span>
            )}
            {!isEditing && (
              <>
                <button
                  onClick={() => void openLinkDialog()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-[#2b6cb0] border border-[#bee3f8] bg-[#ebf8ff] rounded-md hover:bg-[#bee3f8] transition-all"
                  title="关联同名的未关联历史测评报告"
                >
                  <Link2 className="w-4 h-4" />
                  关联历史报告
                </button>
                <div className="h-5 w-px bg-gray-200"></div>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                  title="打印病历（A4 版式）"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <div className="h-5 w-px bg-gray-200"></div>
                <button
                  onClick={() => setSubmitDialogOpen(true)}
                  disabled={recordStatus === '待审核' || recordStatus === '已审核'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-amber-700 border border-amber-300 rounded-md hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="提交审核"
                >
                  <Send className="w-4 h-4" />
                  提交审核
                </button>
                <button
                  onClick={() => setApproveDialogOpen(true)}
                  disabled={recordStatus === '已审核'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-green-700 border border-green-300 rounded-md hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="审核通过"
                >
                  <ThumbsUp className="w-4 h-4" />
                  审核通过
                </button>
                <button
                  onClick={() => {
                    setReturnReason('');
                    setReturnDialogOpen(true);
                  }}
                  disabled={recordStatus === '已退回'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-red-700 border border-red-300 rounded-md hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="退回"
                >
                  <Undo2 className="w-4 h-4" />
                  退回
                </button>
              </>
            )}
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                  className="px-4 py-1.5 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                  style={{ backgroundColor: '#3182ce' }}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      保存
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Pencil className="w-4 h-4" />
                编辑
              </button>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center gap-2 p-3 rounded-lg mb-4 print-hide"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {!isEditing && assessmentResults.length > 0 && (
          <div className="bg-white rounded-lg mb-4 p-4 print-hide" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15px] font-bold text-gray-800">
                心理测评记录
                <span className="ml-2 text-[12px] font-normal text-[#718096]">（{assessmentResults.length} 份）</span>
              </h3>
              <button
                onClick={() => void openLinkDialog()}
                className="flex items-center gap-1 text-[13px] text-[#2b6cb0] hover:underline"
              >
                <Link2 className="w-3.5 h-3.5" />
                关联历史报告
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {assessmentResults.map((result) => {
                const reliabilityIssue = candidateReliabilityIssue(result);
                return (
                  <div key={result.id} className="rounded-md border border-gray-200 bg-[#f8fafc] px-3 py-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-medium text-[#1a202c]">{result.scaleName}</span>
                      {reliabilityIssue ? (
                        <span
                          className="shrink-0 px-1.5 py-0.5 rounded bg-[#fff5f5] text-[#c53030] text-[10px] font-medium"
                          title={result.reliability?.details || reliabilityIssue}
                        >
                          可靠性低
                        </span>
                      ) : candidateReliabilityUnassessed(result) ? (
                        <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#edf2f7] text-[#718096] text-[10px] font-medium" title="该报告未记录可靠性评估">
                          可靠性未评估
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 text-[11px] text-[#718096] flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>标准分：{result.totalScore ?? '-'}</span>
                      <span>{result.resultLevel || '-'}</span>
                      {result.createdAt ? (
                        <span>
                          {new Date(result.createdAt).toLocaleString('zh-CN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 flex items-center justify-end gap-2">
                      {result.linkedManually ? (
                        <button
                          type="button"
                          onClick={() => void handleUnlinkAssessment(result.id)}
                          disabled={unlinkingId === result.id}
                          className="px-2.5 py-1 text-[11px] text-[#c53030] border border-[#feb2b2] rounded-md hover:bg-[#fff5f5] disabled:opacity-60"
                        >
                          {unlinkingId === result.id ? '处理中…' : '取消关联'}
                        </button>
                      ) : null}
                      <UniversalLink
                        to={`/report/${result.id}?from=admin&clinicRecordId=${encodeURIComponent(id || '')}&preview=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 text-[11px] text-[#2b6cb0] border border-[#bee3f8] rounded-md hover:bg-[#ebf8ff]"
                      >
                        查看报告
                      </UniversalLink>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 审核通过确认弹窗 */}
        {approveDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">确认审核通过</h3>
                <button
                  onClick={() => setApproveDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-gray-600 mb-6">
                确定要审核通过这份病历吗？审核通过后病历将标记为「已审核」状态。
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setApproveDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={async () => {
                    const ok = await updateQcStatus('approved');
                    if (ok) setApproveDialogOpen(false);
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#38a169' }}
                >
                  确认通过
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 提交审核确认弹窗 */}
        {submitDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">确认提交审核</h3>
                <button
                  onClick={() => setSubmitDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-gray-600 mb-6">
                确定要提交这份病历进入审核流程吗？提交后状态将变为「待审核」。
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setSubmitDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={async () => {
                    const ok = await updateQcStatus('pending');
                    if (ok) setSubmitDialogOpen(false);
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#dd6b20' }}
                >
                  确认提交
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 退回原因填写弹窗 */}
        {returnDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">退回病历</h3>
                <button
                  onClick={() => setReturnDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mb-4">
                <label className="text-[14px] text-gray-600 font-medium mb-2 block">
                  退回原因
                </label>
                <textarea
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="请填写退回原因..."
                  rows={4}
                  className="w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white resize-vertical"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setReturnDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={async () => {
                    if (!returnReason.trim()) {
                      toast.error('请填写退回原因');
                      return;
                    }
                    const ok = await updateQcStatus('rejected', returnReason.trim());
                    if (ok) setReturnDialogOpen(false);
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#c53030' }}
                >
                  确认退回
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 医师签名选择弹窗 */}
        {doctorSelectorOpen && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDoctorSelectorOpen(false)}
          >
            <div
              className="bg-white rounded-lg w-full max-w-lg overflow-hidden flex flex-col"
              style={{ maxHeight: '80vh' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-800">选择医师</h3>
                <button
                  onClick={() => setDoctorSelectorOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {/* 搜索 + 科室筛选 */}
              <div className="p-4 border-b border-gray-100 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    placeholder="搜索医师姓名..."
                    className="w-full pl-9 pr-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] text-gray-500">科室：</span>
                  <button
                    onClick={() => setDoctorDeptFilter('')}
                    className={`px-2.5 py-1 text-[12px] rounded-full transition-all ${
                      !doctorDeptFilter
                        ? 'text-white'
                        : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{
                      backgroundColor: !doctorDeptFilter ? '#3182ce' : undefined,
                    }}
                  >
                    全部
                  </button>
                  {['精神科', '心理科', '儿童精神科', '内科', '外科', '妇科', '儿科', '皮肤科'].map(
                    (dept) => (
                      <button
                        key={dept}
                        onClick={() => setDoctorDeptFilter(dept)}
                        className={`px-2.5 py-1 text-[12px] rounded-full transition-all ${
                          doctorDeptFilter === dept
                            ? 'text-white'
                            : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                        }`}
                        style={{
                          backgroundColor: doctorDeptFilter === dept ? '#3182ce' : undefined,
                        }}
                      >
                        {dept}
                      </button>
                    ),
                  )}
                </div>
              </div>
              {/* 医生列表 */}
              <div className="flex-1 overflow-y-auto">
                {DOCTOR_LIST.filter((doc) => {
                  const matchSearch = !doctorSearch || doc.name.includes(doctorSearch);
                  const matchDept = !doctorDeptFilter || doc.isAllDepartments || doc.department === doctorDeptFilter;
                  return matchSearch && matchDept;
                }).length === 0 ? (
                  <div className="py-12 text-center text-gray-400 text-[14px]">
                    未找到匹配的医师
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {DOCTOR_LIST.filter((doc) => {
                      const matchSearch = !doctorSearch || doc.name.includes(doctorSearch);
                      const matchDept = !doctorDeptFilter || doc.isAllDepartments || doc.department === doctorDeptFilter;
                      return matchSearch && matchDept;
                    }).map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          setEditForm((prev) => ({ ...prev, doctorName: doc.name }));
                          setDoctorSelectorOpen(false);
                          toast.success(`已选择医师：${doc.name}`);
                        }}
                        className={`w-full px-4 py-3 flex items-center justify-between hover:bg-blue-50 transition-colors text-left ${
                          editForm.doctorName === doc.name ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[14px] font-medium flex-shrink-0"
                            style={{ backgroundColor: '#3182ce' }}
                          >
                            {doc.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-[14px] font-medium text-gray-800">
                              {doc.name}
                              <span className="ml-2 text-[12px] text-[#3182ce]">
                                 签名
                              </span>
                            </div>
                            <div className="text-[12px] text-gray-500">
                              {doc.department} · {doc.title}
                            </div>
                          </div>
                        </div>
                        {editForm.doctorName === doc.name && (
                          <CheckCircle2
                            className="w-5 h-5 flex-shrink-0"
                            style={{ color: '#3182ce' }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-3 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
                <button
                  onClick={() => setDoctorSelectorOpen(false)}
                  className="px-4 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-white transition-all"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setEditForm((prev) => ({ ...prev, doctorName: '' }));
                    setDoctorSelectorOpen(false);
                  }}
                  className="px-4 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-white transition-all"
                >
                  清除选择
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2
              className="w-8 h-8 animate-spin mx-auto mb-3"
              style={{ color: '#3182ce' }}
            />
            <p className="text-gray-500 text-[14px]">加载中...</p>
          </div>
         ) : record ? (
            !isEditing ? (
             <div
               className="bg-white rounded-lg overflow-auto print-content print:overflow-visible print:py-0"
               style={{
                 boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                 padding: '24px 0',
               }}
             >
               <div
                 className="mx-auto"
                 style={{
                   width: '794px',
                   minHeight: '1123px',
                 }}
               >
                 <iframe
                   title="门诊病历预览"
                   style={{
                     width: '100%',
                     height: '1123px',
                     border: 'none',
                     display: 'block',
                   }}
                   srcDoc={viewHtml}
                 />
               </div>
             </div>
           ) : (
           <div
             ref={printRef}
             className="bg-white rounded-lg overflow-hidden print-content"
             style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
           >
            {/* 患者信息区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                患者信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>姓名</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.patientName || ''}
                      onChange={(e) =>
                        updateField('patientName', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.patientName}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>性别</label>
                  {isEditing ? (
                    <ComboboxSelect
                      value={editForm.gender || ''}
                      onChange={(val) => updateField('gender', val)}
                      options={[
                        { value: '男', label: '男' },
                        { value: '女', label: '女' },
                      ]}
                      placeholder="请选择"
                      searchPlaceholder="搜索性别..."
                      allowCustom={false}
                      size="default"
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.gender || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>年龄</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.age || ''}
                      onChange={(e) => updateField('age', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.age ? formatAge(record.age) : '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>电话</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.phone || ''}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.phone || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>科室</label>
                  {isEditing ? (
                    <ComboboxSelect
                      value={editForm.department || ''}
                      onChange={(val) => updateField('department', val)}
                      options={departmentSelectOptions}
                      placeholder="请选择"
                      searchPlaceholder="搜索科室..."
                      allowCustom={true}
                      size="default"
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2 break-words">
                      {getDepartmentDisplayName(record.department)}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>就诊日期</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editForm.visitDate || ''}
                      onChange={(e) =>
                        updateField('visitDate', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.visitDate}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 病史区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                病史信息
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>主诉</label>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={editForm.chiefComplaint || ''}
                      onChange={(e) =>
                        updateField('chiefComplaint', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.chiefComplaint || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>现病史</label>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={editForm.presentIllness || ''}
                      onChange={(e) =>
                        updateField('presentIllness', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.presentIllness || '-'}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>既往史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.pastHistory || ''}
                        onChange={(e) =>
                          updateField('pastHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.pastHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>个人史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.personalHistory || ''}
                        onChange={(e) =>
                          updateField('personalHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.personalHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>家族史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.familyHistory || ''}
                        onChange={(e) =>
                          updateField('familyHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.familyHistory || '-'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 辅助检查 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-3 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 辅助检查
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {/* 操作按钮 */}
                   <div className="flex items-center gap-2 flex-wrap">
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={openExamDialog}
                       className="text-[13px]"
                     >
                       <Plus className="w-4 h-4 mr-1" />
                       添加检查
                     </Button>
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={openScaleDialog}
                       className="text-[13px]"
                     >
                       <Plus className="w-4 h-4 mr-1" />
                       添加心理测评
                     </Button>
                   </div>

                   {/* 已选项目表格 */}
                   {getSelectedExamList().length > 0 ? (
                     <div className="border border-gray-200 rounded-md overflow-hidden">
                       <div className="bg-gray-50 border-b border-gray-200 grid grid-cols-12 text-[13px] text-gray-600 font-medium">
                         <div className="col-span-2 px-3 py-2">类型</div>
                         <div className="col-span-4 px-3 py-2">项目名称</div>
                         <div className="col-span-4 px-3 py-2">结果</div>
                         <div className="col-span-2 px-3 py-2 text-center">操作</div>
                       </div>
                       {getSelectedExamList().map((item) => (
                         <div
                           key={item.key}
                           className="grid grid-cols-12 text-[13px] border-b border-gray-100 last:border-b-0 items-center"
                         >
                           <div className="col-span-2 px-3 py-2">
                             <span
                               className={`inline-block px-2 py-0.5 text-[12px] rounded-full ${
                                 item.isScale
                                   ? 'bg-purple-100 text-purple-700'
                                   : 'bg-blue-50 text-blue-700'
                               }`}
                             >
                               {item.categoryName}
                             </span>
                           </div>
                           <div className="col-span-4 px-3 py-2 text-gray-800 font-medium whitespace-pre-wrap break-words overflow-wrap-anywhere w-full">
                             {item.name}
                           </div>
                           <div className="col-span-4 px-3 py-2 [&_.truncate]:whitespace-normal [&_.truncate]:break-words [&_.truncate]:overflow-wrap-anywhere">
                             <ComboboxSelect
                               value={item.result}
                               onChange={(val) => updateExamResult(item.key, val)}
                               options={item.presetResults
                                 .filter(Boolean)
                                 .map((r) => ({ value: r, label: r }))}
                               placeholder="待查"
                               allowCustom
                               allowClear
                               clearLabel="清除（恢复待查）"
                               size="sm"
                               ariaLabel={`${item.name}结果`}
                             />
                           </div>
                           <div className="col-span-2 px-3 py-2 text-center">
                             <button
                               onClick={() => removeExamItem(item.key)}
                               className="text-gray-400 hover:text-red-500 transition-colors"
                               aria-label={`删除${item.name}`}
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                           </div>
                         </div>
                       ))}
                     </div>
                   ) : (
                     <div className="text-center py-6 text-[13px] text-gray-400 border border-dashed border-gray-200 rounded-md">
                       暂无检查项，点击上方按钮添加
                     </div>
                   )}

                   {/* 其他说明 */}
                   <div>
                     <label className="text-[13px] text-gray-600 font-medium mb-1 block">
                       其他/补充说明
                     </label>
                     <textarea
                       rows={3}
                       value={auxExamState.other}
                       onChange={(e) =>
                         setAuxExamState((prev) => ({
                           ...prev,
                           other: e.target.value,
                         }))
                       }
                       placeholder="其他需要补充说明的内容"
                       className={textareaClass}
                     />
                   </div>
                 </div>
                ) : (
                  <div className="space-y-1">
                    {(() => {
                      const text = record.auxiliaryExam || '';
                      if (!text.trim()) {
                        return <p className="text-[14px] text-gray-800">-</p>;
                      }
                      const items = text
                        .replace(/；/g, '\n')
                        .replace(/;/g, '\n')
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                      if (items.length === 0) {
                        return <p className="text-[14px] text-gray-800">-</p>;
                      }
                      return items.map((item, i) => (
                        <p
                          key={i}
                          className="text-[14px] text-gray-800 leading-relaxed whitespace-pre-wrap break-words overflow-wrap-anywhere w-full"
                        >
                          {item}
                        </p>
                      ));
                    })()}
                  </div>
                )}
              </div>

            {/* 体格检查（只读） */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                体格检查
                {isEditing && (
                  <span className="text-[12px] text-gray-400 font-normal ml-2">
                    （请在门诊页面编辑）
                  </span>
                )}
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <pre className="text-[13px] text-gray-700 whitespace-pre-wrap font-mono">
                  {record.physicalExam
                    ? JSON.stringify(record.physicalExam, null, 2)
                    : '-'}
                </pre>
              </div>
            </div>

            {/* 心理测评记录 */}
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[16px] font-bold text-gray-800 flex items-center gap-2">
                  <span
                    className="w-1 h-4 rounded-full"
                    style={{ backgroundColor: '#3182ce' }}
                  ></span>
                  心理测评记录 ({assessmentResults.length})
                </h3>
                <button
                  type="button"
                  onClick={() => void openLinkDialog()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[13px] rounded-md border border-[#bee3f8] bg-[#ebf8ff] text-[#2b6cb0] hover:bg-[#bee3f8] transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  关联历史报告
                </button>
              </div>
              {assessmentsLoading ? (
                <div className="space-y-2">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse" />
                        <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />
                      </div>
                      <div className="h-4 w-16 bg-gray-200 rounded animate-pulse ml-3" />
                    </div>
                  ))}
                </div>
              ) : assessmentsError ? (
                <div className="text-center py-6 text-[#c53030] text-sm">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-[#dd6b20]" />
                  <p>{assessmentsError}</p>
                </div>
              ) : assessmentResults.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p>暂无测评记录</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {assessmentResults.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {result.scaleName}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-3">
                          <span>总分：{result.totalScore}</span>
                          <span
                            style={{
                              color:
                                result.resultLevel?.includes('重度') ||
                                result.resultLevel?.includes('明显')
                                  ? '#c53030'
                                  : result.resultLevel?.includes('中度')
                                    ? '#dd6b20'
                                    : '#38a169',
                            }}
                          >
                            {result.resultLevel || '-'}
                          </span>
                          <span>
                            {result.createdAt
                              ? new Date(result.createdAt).toLocaleString('zh-CN', {
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </span>
                          {candidateReliabilityIssue(result) ? (
                            <span
                              className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium bg-[#fff5f5] text-[#c53030] border border-[#feb2b2]"
                              title={result.reliability?.details || candidateReliabilityIssue(result)}
                            >
                              可靠性低
                            </span>
                          ) : candidateReliabilityUnassessed(result) ? (
                            <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium bg-[#edf2f7] text-[#718096] border border-[#cbd5e0]" title="该报告未记录可靠性评估">
                              可靠性未评估
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        {result.linkedManually ? (
                          <button
                            type="button"
                            onClick={() => void handleUnlinkAssessment(result.id)}
                            disabled={unlinkingId === result.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-[#feb2b2] text-[#c53030] rounded-md hover:bg-[#fff5f5] disabled:opacity-60"
                          >
                            {unlinkingId === result.id ? '处理中…' : '取消关联'}
                          </button>
                        ) : null}
                        <UniversalLink
                          to={`/report/${result.id}?from=admin&clinicRecordId=${encodeURIComponent(id || '')}&preview=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[13px] text-[#3182ce] hover:text-[#2c5282] font-medium flex-shrink-0"
                        >
                        查看报告
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </UniversalLink>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 诊断 */}
             <div className="p-5 border-b border-gray-100">
                <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 诊断
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {(editForm.diagnoses ?? []).map((d: ClinicDiagnosisItem, idx: number) => (
                     <div key={idx} className="bg-gray-50 rounded-md p-3 space-y-2">
                       <div className="flex items-center gap-2">
                         <span className="text-gray-600 font-medium text-[14px] w-8">{idx + 1}.</span>
                         <input
                           type="text"
                           value={d.displayName || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, displayName: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="诊断名称"
                           className={inputClass}
                         />
                       </div>
                       <div className="flex items-center gap-2 pl-8 flex-wrap">
                         <input
                           type="text"
                           value={d.icd10 || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, icd10: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="ICD-10 编码（选填）"
                           className={`${inputClass} text-[12px] flex-1 min-w-[120px]`}
                         />
                         <input
                           type="text"
                           value={d.icd11 || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, icd11: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="ICD-11 编码（选填）"
                           className={`${inputClass} text-[12px] flex-1 min-w-[120px]`}
                         />
                         <button
                           onClick={() => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses.splice(idx, 1);
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           className="text-red-500 hover:text-red-700 px-2 py-1 text-[12px]"
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   ))}
                   <button
                     onClick={() => {
                       const newDiagnoses = [...(editForm.diagnoses ?? []), { diseaseKey: `dx_${Date.now()}`, displayName: '', icd10: '', icd11: '' }];
                       setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                     }}
                     className="w-full py-2 text-[14px] text-[#3182ce] border border-dashed border-[#3182ce]/40 rounded-md hover:bg-blue-50 transition-all"
                   >
                     + 添加诊断
                   </button>
                 </div>
               ) : record.diagnoses && record.diagnoses.length > 0 ? (
                 <div className="space-y-2">
                   {normalizeDiagnosisList(record.diagnoses).map((item, idx: number) => (
                      <div
                        key={idx}
                        className="bg-gray-50 rounded-md p-3 text-[14px]"
                      >
                        <span className="text-gray-800 font-medium">
                          {item.name}{item.isSuspected && !/[？?]$/.test(item.name) ? '？' : ''}
                        </span>
                      </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-[14px] text-gray-400">暂无诊断</p>
               )}
             </div>

             {/* 处方 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 处方
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {(editForm.prescriptions ?? []).length === 0 ? (
                     <p className="text-[14px] text-gray-400 py-4 text-center">暂无处方药品</p>
                   ) : (
                     <div className="space-y-3">
                       {(editForm.prescriptions ?? []).map((p: ClinicPrescriptionItem, idx: number) => (
                         <div key={idx} className="bg-gray-50 rounded-md p-3">
                           <div className="flex items-center justify-between mb-2">
                             <span className="text-gray-800 font-medium text-[14px]">
                               {idx + 1}. {p.drugName}
                             </span>
                             <button
                               onClick={() => {
                                 const newPrescs = [...(editForm.prescriptions ?? [])];
                                 newPrescs.splice(idx, 1);
                                 setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                               }}
                               className="text-red-500 hover:text-red-700 text-[12px]"
                             >
                               删除
                             </button>
                           </div>
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[12px]">
                             <div>
                               <label className="text-gray-500">用法</label>
                               <input
                                 type="text"
                                 value={p.usage || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, usage: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">用量</label>
                               <input
                                 type="text"
                                 value={p.dosage || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, dosage: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">频次</label>
                               <input
                                 type="text"
                                 value={p.frequency || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, frequency: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">数量</label>
                               <input
                                 type="text"
                                 value={String(p.quantity ?? '')}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, quantity: Number(e.target.value) || 0 };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                   <button
                     onClick={() => {
                       const newPrescs = [...(editForm.prescriptions ?? []), {
                         drugKey: `presc_${Date.now()}`,
                         drugName: '新药品',
                         form: '',
                         specLabel: '',
                         manufacturer: '',
                         usage: '口服',
                         dosage: '',
                         frequency: '每日1次',
                         durationDays: 7,
                         quantity: 1,
                         dosageMode: 'simple' as const,
                       }];
                       setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                     }}
                     className="w-full py-2 text-[14px] text-[#3182ce] border border-dashed border-[#3182ce]/40 rounded-md hover:bg-blue-50 transition-all"
                   >
                     + 添加药品
                   </button>
                 </div>
               ) : record.prescriptions && record.prescriptions.length > 0 ? (
                 <div className="space-y-2">
                   {record.prescriptions.map((p, idx) => {
                     const title = p.drugName || '未命名药品';
                     const spec = [p.form, p.specLabel].filter(Boolean).join(' · ');
                     const details = [
                       p.usage ? `用法：${p.usage}` : '',
                       p.dosage ? `用量：${p.dosage}` : '',
                       p.frequency ? `频次：${p.frequency}` : '',
                       p.durationDays ? `疗程：${p.durationDays}天` : '',
                       p.quantity !== undefined && p.quantity !== null
                         ? `数量：${p.quantity}${p.quantityUnit || ''}`
                         : '',
                     ].filter(Boolean).join('；');
                     return (
                       <div key={p.drugKey || idx} className="rounded-md border border-gray-200 bg-white px-3 py-2">
                         <div className="flex items-baseline justify-between gap-3">
                           <span className="text-[14px] font-semibold text-gray-800">
                             {idx + 1}. {title}
                           </span>
                           {spec && <span className="text-[12px] text-gray-500 shrink-0">{spec}</span>}
                         </div>
                         {details && <div className="mt-1 text-[12px] text-gray-600">{details}</div>}
                         {p.remark && <div className="mt-1 text-[12px] text-gray-500">备注：{p.remark}</div>}
                       </div>
                     );
                   })}
                 </div>
               ) : (
                 <p className="text-[14px] text-gray-400">暂无处方</p>
               )}
             </div>

            {/* 诊疗意见 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                诊疗意见
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>非药物治疗</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.nonDrugTreatment || ''}
                      onChange={(e) =>
                        updateField('nonDrugTreatment', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.nonDrugTreatment || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>健康教育</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.healthEducation || ''}
                      onChange={(e) =>
                        updateField('healthEducation', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.healthEducation || '-'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 医生信息 */}
            <div className="p-5">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                医生信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                   <label className={labelClass}>医生姓名</label>
                   {isEditing ? (
                     <div>
                       <button
                         type="button"
                         onClick={() => {
                           setDoctorSearch('');
                           setDoctorDeptFilter('');
                           setDoctorSelectorOpen(true);
                         }}
                         className="w-full px-3 py-2 text-[14px] text-left border border-gray-300 rounded-md hover:border-[#3182ce] focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white transition-all"
                       >
                         {editForm.doctorName ? (
                           <span className="flex items-center justify-between">
                             <span className="text-gray-800">{editForm.doctorName}</span>
                              <span className="text-[12px] text-[#3182ce] ml-2">签名</span>
                           </span>
                         ) : (
                           <span className="text-gray-400">未设置（点击选择医师）</span>
                         )}
                       </button>
                     </div>
                   ) : (
                     <p className="text-[14px] text-gray-800 py-2">
                       {record.doctorName || '-'}
                     </p>
                   )}
                 </div>
                <div>
                  <label className={labelClass}>创建时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.createdAt || '-'}
                  </p>
                </div>
                <div>
                  <label className={labelClass}>更新时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.updatedAt || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
           )
       ) : (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <AlertTriangle
              className="w-10 h-10 mx-auto mb-3"
              style={{ color: '#dd6b20' }}
            />
            <p className="text-gray-500 text-[14px]">未找到该病历记录</p>
          </div>
        )}

        {/* 添加检查弹窗 */}
        <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>添加检查项目</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索检查项目名称..."
                  value={examDialogSearch}
                  onChange={(e) => setExamDialogSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            {examCategories.length > 0 && (
              <Tabs value={examDialogTab} onValueChange={setExamDialogTab} className="flex-1 flex flex-col min-h-0">
                <TabsList className="flex-wrap h-auto">
                  {examCategories.map((cat) => (
                    <TabsTrigger key={cat.key} value={cat.key} className="text-[13px] py-1.5">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {examCategories.map((cat) => (
                  <TabsContent key={cat.key} value={cat.key} className="flex-1 min-h-0 overflow-y-auto mt-2">
                    <div className="space-y-1">
                      {cat.items
                        .filter((item) => {
                          if (!examDialogSearch.trim()) return true;
                          const q = examDialogSearch.toLowerCase();
                          if (item.name.toLowerCase().includes(q)) return true;
                          if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                          return false;
                        })
                        .map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={dialogSelected.has(item.key)}
                              onCheckedChange={(checked) => {
                                setDialogSelected((prev) => {
                                  const next = new Set(prev);
                                  if (checked) {
                                    next.add(item.key);
                                  } else {
                                    next.delete(item.key);
                                  }
                                  return next;
                                });
                              }}
                            />
                            <span className="text-[14px] text-gray-800 flex-1">{item.name}</span>
                          </label>
                        ))}
                      {cat.items.filter((item) => {
                        if (!examDialogSearch.trim()) return true;
                        const q = examDialogSearch.toLowerCase();
                        if (item.name.toLowerCase().includes(q)) return true;
                        if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                        return false;
                      }).length === 0 && (
                        <div className="text-center py-8 text-[13px] text-gray-400">
                          未找到匹配的检查项目
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
            <DialogFooter className="pt-3 border-t border-gray-100">
              <Button variant="outline" onClick={() => setExamDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={() => addExamItemsFromDialog(false)} style={{ backgroundColor: '#3182ce' }}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 添加心理测评弹窗 */}
        <Dialog open={scaleDialogOpen} onOpenChange={setScaleDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>添加心理测评量表</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索量表名称..."
                  value={scaleDialogSearch}
                  onChange={(e) => setScaleDialogSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            {scaleCategories.length > 0 && (
              <Tabs value={scaleDialogTab} onValueChange={setScaleDialogTab} className="flex-1 flex flex-col min-h-0">
                <TabsList className="flex-wrap h-auto">
                  {scaleCategories.map((cat) => (
                    <TabsTrigger key={cat.key} value={cat.key} className="text-[13px] py-1.5">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {scaleCategories.map((cat) => (
                  <TabsContent key={cat.key} value={cat.key} className="flex-1 min-h-0 overflow-y-auto mt-2">
                    <div className="space-y-1">
                      {cat.items
                        .filter((item) => {
                          if (!scaleDialogSearch.trim()) return true;
                          const q = scaleDialogSearch.toLowerCase();
                          if (item.name.toLowerCase().includes(q)) return true;
                          if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                          return false;
                        })
                        .map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={dialogSelected.has(item.key)}
                              onCheckedChange={(checked) => {
                                setDialogSelected((prev) => {
                                  const next = new Set(prev);
                                  if (checked) {
                                    next.add(item.key);
                                  } else {
                                    next.delete(item.key);
                                  }
                                  return next;
                                });
                              }}
                            />
                            <span className="text-[14px] text-gray-800 flex-1">{item.name}</span>
                          </label>
                        ))}
                      {cat.items.filter((item) => {
                        if (!scaleDialogSearch.trim()) return true;
                        const q = scaleDialogSearch.toLowerCase();
                        if (item.name.toLowerCase().includes(q)) return true;
                        if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                        return false;
                      }).length === 0 && (
                        <div className="text-center py-8 text-[13px] text-gray-400">
                          未找到匹配的量表
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
            <DialogFooter className="pt-3 border-t border-gray-100">
              <Button variant="outline" onClick={() => setScaleDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={() => addExamItemsFromDialog(true)} style={{ backgroundColor: '#3182ce' }}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>关联历史测评报告</DialogTitle>
            <div className="text-xs leading-5 text-[#4a5568]">
              仅列出与本病历患者同名、且尚未关联任何病历的测评，按与就诊日期的接近程度排序。请核对性别、年龄、量表、日期与作答可靠性后手动选择，系统不会按姓名自动绑定。
            </div>
          </DialogHeader>
          {(() => {
            const lowCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityIssue(candidate)).length;
            const unassessedCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityUnassessed(candidate)).length;
            if (lowCount === 0 && unassessedCount === 0) return null;
            const parts: string[] = [];
            if (lowCount > 0) parts.push(`${lowCount} 条候选作答可靠性低`);
            if (unassessedCount > 0) parts.push(`${unassessedCount} 条候选未记录可靠性评估`);
            return (
              <div className="rounded-md border border-[#feb2b2] bg-[#fff5f5] px-3 py-2 text-xs leading-5 text-[#9b2c2c]">
                已检测到 {parts.join('、')}，建议先点“报告”核对原始答卷，再决定是否关联。
              </div>
            );
          })()}
          <div className="flex items-center gap-3 text-xs text-[#4a5568]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <Checkbox
                checked={sortedLinkCandidates.length > 0 && selectedLinkIds.length === sortedLinkCandidates.length}
                onCheckedChange={toggleAllLinkCandidates}
                disabled={Boolean(linkingId) || sortedLinkCandidates.length === 0}
              />
              全选候选
            </label>
            {highConfidenceCandidateIds.length > 0 ? (
              <button
                type="button"
                onClick={selectHighConfidenceCandidates}
                disabled={Boolean(linkingId)}
                className="text-[#2b6cb0] hover:underline disabled:opacity-60"
              >
                勾选高置信 ({highConfidenceCandidateIds.length})
              </button>
            ) : null}
            <span className="ml-auto">已选 {selectedLinkIds.length} / {sortedLinkCandidates.length}</span>
          </div>
          <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
            {linkLoading ? (
              <div className="py-8 text-center text-sm text-[#718096]">正在查询历史报告…</div>
            ) : linkCandidates.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#a0aec0]">没有找到同名且未关联的历史报告</div>
            ) : (
              sortedLinkCandidates.map((candidate) => {
                const gap = candidateDayGap(candidate.createdAt);
                const profileIssues = candidateProfileIssues(candidate);
                const reliabilityIssue = candidateReliabilityIssue(candidate);
                return (
                  <div key={candidate.id} className="flex items-center gap-2 p-3 bg-[#f7fafc] rounded-md">
                    <Checkbox
                      checked={selectedLinkIds.includes(candidate.id)}
                      onCheckedChange={() => toggleLinkCandidate(candidate.id)}
                      disabled={Boolean(linkingId)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-[#1a202c] truncate">{candidate.scaleName}</div>
                      <div className="text-xs text-[#718096] mt-0.5 flex flex-wrap items-center gap-3">
                        <span>标准分：{candidate.totalScore ?? '-'}</span>
                        <span>{candidate.resultLevel || '-'}</span>
                        <span>性别：{normalizeGenderLabel_(candidate.gender) || '-'} · 年龄：{parseAgeNumber_(candidate.age) !== null ? `${parseAgeNumber_(candidate.age)}岁` : '-'}</span>
                        {isHighConfidenceCandidate(candidate) ? (
                          <span className="px-1.5 py-0.5 rounded bg-[#e6fffa] text-[#2c7a7b] text-[10px] font-medium">高置信</span>
                        ) : null}
                        {reliabilityIssue ? (
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#fff5f5] text-[#c53030] text-[10px] font-medium"
                            title={candidate.reliability?.details || reliabilityIssue}
                          >
                            可靠性低
                          </span>
                        ) : candidateReliabilityUnassessed(candidate) ? (
                          <span className="px-1.5 py-0.5 rounded bg-[#edf2f7] text-[#718096] text-[10px] font-medium" title="该报告未记录作答可靠性评估，不能据此判定为高置信">
                            可靠性未评估
                          </span>
                        ) : null}
                        {candidate.reliability?.backfilled ? (
                          <span className="px-1.5 py-0.5 rounded bg-[#ebf8ff] text-[#2b6cb0] text-[10px] font-medium" title="根据历史答题记录与总答题时长补算，非原始实时采集">
                            补算
                          </span>
                        ) : null}
                        {candidate.createdAt ? (
                          <span>{new Date(candidate.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                        ) : null}
                        {gap !== null ? (
                          <span className={gap <= 1 ? 'text-[#2f855a] font-medium' : gap <= 7 ? 'text-[#718096]' : 'text-[#b7791f]'}>
                            {gap === 0 ? '同日' : gap === 1 ? '相差1天' : `相差${gap}天`}
                          </span>
                        ) : null}
                        {profileIssues.length > 0 ? (
                          <span className="text-[#c53030] font-medium">{profileIssues.join('；')}</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <UniversalLink
                        to={`/report/${candidate.id}?from=admin&clinicRecordId=${encodeURIComponent(id || '')}&preview=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] border border-[#cbd5e0] text-[#475569] rounded-md hover:bg-white whitespace-nowrap"
                        title="在新窗口查看完整报告"
                      >
                        报告
                      </UniversalLink>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!id) return;
                          setLinkingId(candidate.id);
                          try {
                            const ok = await linkAssessmentToClinicRecord(candidate.id, id, record?.patientName);
                            if (!ok) throw new Error('关联失败');
                            toast.success('历史报告已关联到本病历');
                            setLinkCandidates((prev) => prev.filter((item) => item.id !== candidate.id));
                            setSelectedLinkIds((prev) => prev.filter((item) => item !== candidate.id));
                            await loadAssessments(true);
                          } catch (err) {
                            const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
                            toast.error(data?.message || data?.error?.message || '关联失败，请核对姓名后重试');
                          } finally {
                            setLinkingId(null);
                          }
                        }}
                        disabled={Boolean(linkingId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-md bg-[#3182ce] text-white hover:bg-[#2b6cb0] disabled:opacity-60 whitespace-nowrap"
                      >
                        {linkingId === candidate.id ? '处理中…' : '关联'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <DialogFooter className="pt-3 border-t border-gray-100" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button variant="outline" onClick={() => setLinkOpen(false)}>
              关闭
            </Button>
            <Button
              onClick={() => void handleLinkSelected()}
              disabled={selectedLinkIds.length === 0 || Boolean(linkingId)}
              style={{ backgroundColor: '#3182ce' }}
            >
              {linkingId === '__batch__' ? '关联中…' : `关联选中 (${selectedLinkIds.length})`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminClinicDetailPage;

