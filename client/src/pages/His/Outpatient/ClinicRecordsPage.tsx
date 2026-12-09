import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
   Search,
   ChevronLeft,
   ChevronRight,
   Eye,
   Pencil,
   X,
   Save,
   Loader2,
   FileText,
   AlertCircle,
   Trash2,
   CheckSquare,
   Square,
   Printer,
   Send,
   Mail,
   Image as ImageIcon,
   GitMerge,
  } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { resolveShareUrl } from '@client/src/utils/share-url';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import html2canvas from 'html2canvas';
import { exportHtmlAsA4Images } from '@client/src/utils/export-a4-image';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { Switch } from '@client/src/components/ui/switch';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
  import {
    listClinicRecords,
    getClinicRecord,
    updateClinicRecord,
     deleteClinicRecord,
     batchDeleteClinicRecords,
     listHospitalCertificates,
     getHospitalCertificate,
     getDuplicateClinicRecords,
     mergeDuplicateClinicRecords,
  } from '@client/src/api/his/clinic-records';
import { deleteHospitalCertificate } from '@client/src/api/his';
import { listPatientEmails, updatePatientEmail } from '@client/src/api/email';
import HospitalCertificatePrint from '@client/src/components/HospitalCertificatePrint';
import { resolveCertificateRegNo } from '@client/src/utils/certificate-constants';
import { getAssessmentsByClinicRecordId } from '@client/src/api/index';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import {
  getDoctorSignature,
  hasDoctorSignature,
  preloadSignatures,
  getSignatureDataUrl,
} from '@client/src/utils/doctor-signature';
import { openPrintWindow } from '@client/src/utils/print-window';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import {
  getAllRecords as getLocalClinicRecords,
  deleteRecord as deleteLocalClinicRecord,
  batchDeleteRecords as batchDeleteLocalClinicRecords,
} from '@client/src/data/clinic';
import getDepartmentDisplayName from '@client/src/utils/department-map';
import { getDiagnosisDisplayName, normalizeDiagnosisList, formatDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import { useCustomDiagnoses, buildCustomNameLookup } from '@client/src/hooks/use-custom-diagnoses';
import { getDrugDisplayName } from '@client/src/utils/drug-name-map';
import {
  extractScaleKeysFromText,
  decodeAuxExamScalesFromText,
  encodeAuxExamScalesIntoText,
  getAssessmentScaleDisplayName,
  cleanPendingMarkers,
  normalizeAuxExamText,
  readScaleSelfKeys,
  type AuxExamCheckedItem,
  type ParsedAuxExamResult,
  TREATMENT_PLAN_TABS,
  type TreatmentPlanType,
  type TreatmentPlanItem,
} from '@client/src/data/clinic';
import { SCALE_LIST_FOR_EXAM, SCALE_CATEGORIES } from '@client/src/data/scales';
import { TREATMENT_ITEMS, type TreatmentItem } from '@client/src/data/treatment-items';

import type { SurgeryItem } from '@client/src/data/surgery-catalog';
import type { DrugSpecItem } from '@client/src/data/drugs';
import {
  EXAM_ITEMS,
  EXAM_CATEGORIES,
  type ExamItem,
} from '@client/src/data/exam-items';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { buildPrintHtml } from '@client/src/utils/clinic-print';
import {
  DoctorSelect,
  DiagnosisSelect,
  ExamItemSelect,
  DrugSelect,
  SurgerySelect,
} from '@client/src/components/selectors';
import type {
    ClinicRecord,
    UpdateClinicRecordRequest,
    ClinicDiagnosisItem,
    ClinicTreatmentItem,
    ClinicPrescriptionItem,
    ClinicAssessmentResult,
    DuplicateClinicRecordGroup,
    ClinicPreliminaryImpressionItem,
  } from '@shared/api.interface';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';

import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { Image } from '@client/src/components/ui/image';
import { DocumentPrintHeader } from '@client/src/components/print/DocumentPrintHeader';
import DCWriter from '@client/src/components/DCWriter';
import { showConfirm } from '@lark-apaas/client-toolkit';

const PAGE_SIZE = 10;

const OUTPATIENT_STORAGE_KEY = 'his_outpatient_records';

// 从 localStorage 的 his_outpatient_records 中删除指定 id 的记录
// 用于保持本地存储与后端删除同步，避免刷新后本地记录复活
function removeLocalRecordsByIds(ids: string[]): void {
  if (!ids || ids.length === 0) return;
  try {
    const raw = localStorage.getItem(OUTPATIENT_STORAGE_KEY);
    if (!raw) return;
    const records = JSON.parse(raw) as Array<{ id: string }>;
    if (!Array.isArray(records)) return;
    const idSet = new Set(ids);
    const remaining = records.filter((r) => !idSet.has(r.id));
    if (remaining.length === records.length) return;
    localStorage.setItem(OUTPATIENT_STORAGE_KEY, JSON.stringify(remaining));
  } catch (e: unknown) {
    // localStorage 操作失败不影响主流程
    logger.error('清理本地病历记录失败', e);
  }
}

// 科室筛选选项（统一科室源：临床科室 + 全部）
const DEPARTMENT_OPTIONS: { name: string }[] = [
  { name: '全部科室' },
  ...EXTRA_DEPARTMENTS
    .filter((d) => d.deptType === 'clinical')
    .map((d) => ({ name: d.name })),
];

// 药物用法选项
const DRUG_USAGE_OPTIONS = [
  '口服', '舌下含服', '静脉滴注', '静脉注射', '肌内注射',
  '皮下注射', '外用', '吸入', '直肠给药',
];

// 药物频次选项
const DRUG_FREQUENCY_OPTIONS = [
  '每日1次(QD)', '每日2次(BID)', '每日3次(TID)', '每日4次(QID)',
  '每6小时1次(Q6H)', '每8小时1次(Q8H)', '每12小时1次(Q12H)',
  '每周1次(QW)', '每周2次(BIW)', '每月1次(QM)',
  '必要时(PRN)', '睡前(QN)', '晨起空腹', '餐中', '餐后',
];

// 治疗项目映射为 ExamItem 格式（用于 ExamItemSelect 模式复用）
function treatmentItemToExamItem(t: TreatmentItem): ExamItem {
  return {
    id: t.id,
    name: t.name,
    code: t.code,
    category: t.category,
    type: 'lab',
    price: t.price,
    unit: t.unit,
    description: t.description,
    subCategory: t.subCategory,
  };
}

// 心理治疗项目（ExamItem 格式）
const PSYCHOTHERAPY_EXAM_ITEMS: ExamItem[] = [
  {
    id: 'category-header-psychotherapy',
    name: '心理治疗',
    code: 'CATEGORY',
    category: '心理治疗',
    type: 'lab' as const,
    price: 0,
    unit: '项',
    subCategory: '',
  },
  ...TREATMENT_ITEMS
    .filter((t) => t.category === '心理治疗')
    .map(treatmentItemToExamItem),
];

// 物理/康复治疗项目（ExamItem 格式）
const PHYSICAL_EXAM_ITEMS: ExamItem[] = [
  {
    id: 'category-header-physical',
    name: '物理治疗',
    code: 'CATEGORY',
    category: '物理治疗',
    type: 'lab' as const,
    price: 0,
    unit: '项',
    subCategory: '',
  },
  ...TREATMENT_ITEMS
    .filter((t) => t.category.includes('物理') || t.category.includes('康复') || t.category === '康复理疗类')
    .map(treatmentItemToExamItem),
];

// 护理操作类项目（ExamItem 格式）
const NURSING_EXAM_ITEMS: ExamItem[] = [
  {
    id: 'category-header-nursing',
    name: '护理与照护',
    code: 'CATEGORY',
    category: '护理操作类',
    type: 'lab' as const,
    price: 0,
    unit: '项',
    subCategory: '',
  },
  ...TREATMENT_ITEMS
    .filter((t) => t.category === '护理操作类')
    .map(treatmentItemToExamItem),
];

// 量表分类 key → 显示名映射
const SCALE_CATEGORY_NAME_MAP_CLINIC: Record<string, string> = SCALE_CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.key]: c.name }),
  {} as Record<string, string>
);

// 按 key 快速查找量表（全量 252 个）
const SCALE_BY_KEY: Record<string, typeof SCALE_LIST_FOR_EXAM[number]> = SCALE_LIST_FOR_EXAM.reduce(
  (acc, s) => {
    acc[s.key.toLowerCase()] = s;
    return acc;
  },
  {} as Record<string, typeof SCALE_LIST_FOR_EXAM[number]>,
);

// 将任意格式的量表 key 规范化为 SCALE_LIST_FOR_EXAM 中的标准 key
// 兼容旧版 PSYCHOLOGICAL_ASSESSMENT_SCALES 的 key（如 "SDS"、"SCL-90"、"IQ测验"）
function normalizeScaleKey(rawKey: string): string {
  if (!rawKey) return rawKey;
  // 1. 精确匹配（大小写不敏感）
  const exact = SCALE_BY_KEY[rawKey.toLowerCase()];
  if (exact) return exact.key;
  // 2. 规范化后匹配（去符号、去空格）
  const norm = rawKey.toLowerCase().replace(/[-_\s()（）]/g, '');
  const byNorm = SCALE_LIST_FOR_EXAM.find(
    (s) => s.key.toLowerCase().replace(/[-_\s]/g, '') === norm,
  );
  if (byNorm) return byNorm.key;
  // 3. 按名称模糊匹配
  const byName = SCALE_LIST_FOR_EXAM.find(
    (s) => s.name === rawKey || s.name.includes(rawKey) || rawKey.includes(s.name),
  );
  if (byName) return byName.key;
  // 4. 兜底：规范化后的 key 用作标识（新增量表可能尚未收录）
  return rawKey;
}

// 心理测评量表（ExamItem 格式）—— 基于全量 SCALE_LIST_FOR_EXAM（252 个）
const ASSESSMENT_EXAM_ITEMS: ExamItem[] = [
  {
    id: 'category-header-assessment',
    name: '心理测评',
    code: 'CATEGORY',
    category: '心理测评',
    type: 'lab' as const,
    price: 0,
    unit: '项',
    subCategory: '',
    aliases: [],
  },
  ...SCALE_LIST_FOR_EXAM.filter((s) => !s.noQuestions).map((s) => ({
    id: `scale:${s.key}`,
    name: s.name,
    code: s.key.toUpperCase(),
    category: '心理测评',
    type: 'lab' as const,
    price: s.price ?? 0,
    unit: '项',
    subCategory: SCALE_CATEGORY_NAME_MAP_CLINIC[s.category] || '其他',
    aliases: s.aliases || [],
  })),
];

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  const s = String(dateStr).trim();
  const ymd = s.match(/^\d{4}-[01]\d-[0-3]\d/);
  if (ymd) return ymd[0];
  const d = new Date(s.replace(' ', 'T'));
  if (!Number.isNaN(d.getTime())) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  return s;
};

const getDiagnosisDisplay = (record: ClinicRecord): string => {
  if (!record.diagnoses || record.diagnoses.length === 0) return '未诊断';
  return normalizeDiagnosisList(record.diagnoses)
    .map((d) => d.name)
    .join('、');
};

export default function ClinicRecordsPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();
  const { data: customDiagnoses } = useCustomDiagnoses();
  const customNameLookup = buildCustomNameLookup(customDiagnoses);

  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [department, setDepartment] = useState('');

  const [detailOpen, setDetailOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  // 当前正在就地编辑的富文本字段（null 表示全部只读）
  const [activeRichField, setActiveRichField] = useState<string | null>(null);
  const [detailRecord, setDetailRecord] = useState<ClinicRecord | null>(null);
  const printIframeRef = useRef<HTMLIFrameElement>(null);
  const detailScrollRef = useRef<HTMLDivElement>(null);
  const [paperScale, setPaperScale] = useState(1);
  const [paperContentHeight, setPaperContentHeight] = useState<number>(1123);
  const paperRef = useRef<HTMLDivElement>(null);
   const [detailLoading, setDetailLoading] = useState(false);
  const [hospitalCerts, setHospitalCerts] = useState<import('@shared/api.interface').HospitalCertificate[]>([]);
  const [hospitalCertLoading, setHospitalCertLoading] = useState(false);
  const [certDeleteOpen, setCertDeleteOpen] = useState(false);
  const [deletingCert, setDeletingCert] = useState<import('@shared/api.interface').HospitalCertificate | null>(null);
  const [certDeleting, setCertDeleting] = useState(false);
  const [certViewOpen, setCertViewOpen] = useState(false);
  const [viewingCert, setViewingCert] = useState<import('@shared/api.interface').HospitalCertificate | null>(null);
  const [certViewLoading, setCertViewLoading] = useState(false);
  const [certListOpen, setCertListOpen] = useState(false);
  const [sendingCert, setSendingCert] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [patientEmailInput, setPatientEmailInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<UpdateClinicRecordRequest>({});
  const [editPatientId, setEditPatientId] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<ClinicRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 合并重复病历弹窗状态
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [mergeLoading, setMergeLoading] = useState(false);
  const [mergeSubmitting, setMergeSubmitting] = useState(false);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateClinicRecordGroup[]>([]);
  const [mergeSelectedKeepIds, setMergeSelectedKeepIds] = useState<Record<string, string>>({});
  // 重复病历 ID 集合（用于列表行上显示「重复」标记）
  const [duplicateRecordIds, setDuplicateRecordIds] = useState<Set<string>>(new Set());
  const [duplicateGroupsLoaded, setDuplicateGroupsLoaded] = useState(false);


  const getCertAdmitStatus = (certId: string): 'admitted' | 'pending' => {
    try {
      const raw = localStorage.getItem('his_admission_certificates');
      if (!raw) return 'pending';
      const list = JSON.parse(raw) as Array<{ id: string; status?: string }>;
      if (!Array.isArray(list)) return 'pending';
      const found = list.find((c) => c.id === certId);
      return found?.status === 'admitted' ? 'admitted' : 'pending';
    } catch {
      return 'pending';
    }
  };

  const [assessmentResultsMap, setAssessmentResultsMap] = useState<Record<string, ClinicAssessmentResult[]>>({});
  const [detailAssessmentResults, setDetailAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
  const [editScaleKeys, setEditScaleKeys] = useState<string[]>([]);

  // 辅助检查交互面板状态
  const [auxExamState, setAuxExamState] = useState<ParsedAuxExamResult | null>(null);
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [examDialogCategory, setExamDialogCategory] = useState<string>('');
  const [examDialogKeyword, setExamDialogKeyword] = useState('');
  const [examDialogChecked, setExamDialogChecked] = useState<Set<string>>(new Set());
  const [scaleDialogOpen, setScaleDialogOpen] = useState(false);
  const [scaleDialogCategory, setScaleDialogCategory] = useState<string>('all');
  const [scaleDialogKeyword, setScaleDialogKeyword] = useState('');
  const [scaleDialogChecked, setScaleDialogChecked] = useState<Set<string>>(new Set());
  const [detailAssessmentLoading, setDetailAssessmentLoading] = useState(false);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [recordStamped, setRecordStamped] = useState(false);

  // 治疗计划编辑 Tab
  const [treatmentPlanTab, setTreatmentPlanTab] = useState<TreatmentPlanType>('drug');

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      // 1. 读取本地 clinic_records（与 LEKE 前台数据同源）
      const localRaw = getLocalClinicRecords();
      const localItems: ClinicRecord[] = localRaw.map((r) => ({
        id: r.id,
        recordNo: r.recordNo || '',
        patientName: r.patientName || '',
        gender: r.gender || '',
        age: r.age ? String(r.age) : '',
        phone: r.phone || '',
        department: r.department || '',
        departments: r.departments || [],
        visitDate: r.visitDate || '',
        chiefComplaint: r.chiefComplaint || '',
        presentIllness: r.presentIllness || '',
        pastHistory: r.pastHistory || '',
        personalHistory: r.personalHistory || '',
        familyHistory: r.familyHistory || '',
        physicalExam: r.physicalExam as ClinicRecord['physicalExam'],
        auxiliaryExam: r.auxiliaryExam || '',
        auxiliaryExamSpecialtyExams: r.auxiliaryExamSpecialtyExams || [],
        diagnoses: (r.diagnoses || []).map((d) => ({
          diseaseKey: d.diseaseKey || '',
          displayName: d.customName || d.diseaseKey || '',
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected,
        })) as ClinicRecord['diagnoses'],
        prescriptions: (r.prescriptions || []).map((p) => ({
          drugKey: p.drugKey || '',
          drugName: p.customName || p.drugName || p.drugKey || '',
          form: p.form || '',
          specLabel: p.specLabel || '',
          manufacturer: p.manufacturer || '',
          dosage: p.dosageAmount || p.dosage || '',
          frequency: p.frequency || '',
          timeOfDay: p.timing || '',
          route: p.route || '',
          usage: p.usage || '',
          durationDays: p.durationDays ? Number(p.durationDays) : undefined,
          quantity: p.quantity ? Number(p.quantity) : undefined,
          quantityUnit: p.quantityUnit || '',
          dosageMode: p.dosageMode,
          morningDosage: p.morningDosage,
          noonDosage: p.noonDosage,
          eveningDosage: p.eveningDosage,
          bedtimeDosage: p.bedtimeDosage,
          frequencyPreset: p.frequencyPreset,
        })) as ClinicRecord['prescriptions'],
        treatmentPlan: (r.treatmentPlan || []) as ClinicRecord['treatmentPlan'],
        nonDrugTreatment: r.nonDrugTreatment || '',
        healthEducation: r.healthEducation || '',
        doctorName: r.doctorName || '',
        signatureHidden: r.signatureHidden || [],
        userId: (r as { userId?: string }).userId || '',
        createdAt: typeof r.createdAt === 'number'
          ? new Date(r.createdAt).toISOString()
          : r.createdAt || new Date().toISOString(),
        updatedAt: typeof (r as { updatedAt?: number | string }).updatedAt === 'number'
          ? new Date((r as { updatedAt?: number | string }).updatedAt as number).toISOString()
          : (r as { updatedAt?: number | string }).updatedAt || new Date().toISOString(),
      } as ClinicRecord));

      // 2. 尝试从后端拉取全量数据（用于补充本地没有的服务端记录）
      let serverItems: ClinicRecord[] = [];
      let serverTotal = 0;
      try {
        // 先拉第一页拿总数
        const firstResult = await listClinicRecords({
          page: 1,
          pageSize: 50,
          keyword: undefined,
          department: undefined,
        });
        serverItems = firstResult.items || [];
        serverTotal = firstResult.total ?? serverItems.length;
        // 如果总数超过第一页，继续拉取剩余页
        if (serverTotal > serverItems.length) {
          const remainingPages = Math.ceil(serverTotal / 50);
          for (let p = 2; p <= remainingPages; p++) {
            try {
              const more = await listClinicRecords({
                page: p,
                pageSize: 50,
                keyword: undefined,
                department: undefined,
              });
              serverItems.push(...(more.items || []));
            } catch {
              break;
            }
          }
        }
      } catch (apiErr: unknown) {
        const status =
          (apiErr as { response?: { status?: number } })?.response?.status ?? 0;
        if (status === 401) {
          toast.error('登录已过期，请重新登录');
          navigate('/his/login', { replace: true });
          return;
        }
        logger.warn('后端门诊病历加载失败，仅展示本地数据', apiErr);
        toast.info('云端数据加载失败，当前展示本地缓存数据');
      }

      // 3. 合并服务端 + 本地记录（按 ID 去重，服务端优先）
      //    服务端记录是权威数据源，本地仅作离线兜底；同 ID 时以服务端为准
      const seen = new Set<string>();
      const allMerged: ClinicRecord[] = [];
      for (const r of serverItems) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          allMerged.push(r);
        }
      }
      for (const r of localItems) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          allMerged.push(r);
        }
      }

      // 4. 前端过滤：关键词 + 科室
      const kw = keyword.trim().toLowerCase();
      let filtered = allMerged.filter((r) => {
        if (kw) {
          const nameMatch = r.patientName?.toLowerCase().includes(kw);
          const noMatch = r.recordNo?.toLowerCase().includes(kw);
          const diagMatch = normalizeDiagnosisList(r.diagnoses || [])
            .some((d) => d.name.toLowerCase().includes(kw));
          if (!nameMatch && !noMatch && !diagMatch) return false;
        }
        if (department && department !== '全部科室') {
          const deptMatch = r.department === department ||
            (r.departments || []).includes(department);
          if (!deptMatch) return false;
        }
        return true;
      });

      // 5. 按创建时间倒序排序
      filtered.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      // 6. 客户端分页
      const totalCount = filtered.length;
      const startIdx = (page - 1) * PAGE_SIZE;
      const endIdx = startIdx + PAGE_SIZE;
      const pagedRecords = filtered.slice(startIdx, endIdx);

      setRecords(pagedRecords);
      setTotal(totalCount);
    } catch (err: unknown) {
      logger.error('加载门诊病历列表失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [page, keyword, department, navigate]);

  // 加载重复病历分组（同时更新列表行标记）
  const loadDuplicateGroups = useCallback(async () => {
    try {
      const result = await getDuplicateClinicRecords();
      setDuplicateGroups(result.groups || []);
      const ids = new Set<string>();
      for (const g of result.groups || []) {
        for (const r of g.records) {
          ids.add(r.id);
        }
      }
      setDuplicateRecordIds(ids);
      setDuplicateGroupsLoaded(true);
      return result.groups || [];
    } catch (error: unknown) {
      logger.error('加载重复病历分组失败', error);
      setDuplicateGroupsLoaded(true);
      return [];
    }
  }, []);

  // 未登录时跳转到登录页
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    fetchRecords();
    loadDuplicateGroups();
  }, [fetchRecords, loadDuplicateGroups, authLoading, isAuthenticated]);

  // 页面可见时刷新列表：从其他页面（如接诊台）新建病历后切回来能立即看到
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isAuthenticated && !authLoading) {
        fetchRecords();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [fetchRecords, isAuthenticated, authLoading]);

  // 加载列表病历的测评结果
  useEffect(() => {
    if (records.length === 0) return;
    const ids = records.map((r: ClinicRecord) => r.id).filter(
      (id: string) => !(id in assessmentResultsMap),
    );
    if (ids.length === 0) return;
    let cancelled = false;
    Promise.all(
      ids.map((id: string) =>
        getAssessmentsByClinicRecordId(id)
          .then((results) => ({ id, results }))
          .catch(() => ({ id, results: [] })),
      ),
    ).then((entries) => {
      if (cancelled) return;
      setAssessmentResultsMap((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          next[e.id] = e.results;
        }
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [records]);

  // 计算纸张缩放比例：窄屏下按宽度缩放纸张保证完整可见，用 transform:scale 实现
  useEffect(() => {
    if (!detailOpen || editing || !detailScrollRef.current) {
      setPaperScale(1);
      return;
    }
    const container = detailScrollRef.current;
    const updateScale = (): void => {
      const availableWidth = container.clientWidth - 32;
      const k = Math.min(1, availableWidth / 794);
      setPaperScale(k);
    };
    updateScale();
    if (typeof ResizeObserver === 'undefined') {
      const handleResize = (): void => updateScale();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
    const ro = new ResizeObserver(() => { updateScale(); });
    ro.observe(container);
    return () => { ro.disconnect(); };
  }, [detailOpen, editing]);

  useEffect(() => {
    if (detailOpen && !editing && paperRef.current) {
      const h = paperRef.current.scrollHeight;
      if (h > 0) setPaperContentHeight(h);
    }
  }, [detailOpen, editing, detailRecord, paperScale]);

  const handleSearch = () => {
    setKeyword(searchInput);
    setPage(1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleDepartmentChange = (value: string) => {
    setDepartment(value);
    setPage(1);
  };

  // ====== 治疗计划辅助函数 ======

  // 按 type 获取治疗计划项（返回的是引用，索引基于完整 treatmentPlan 数组）
  const getItemsByType = (type: TreatmentPlanType): TreatmentPlanItem[] => {
    const all = editForm.treatmentPlan || [];
    return all.filter((t: ClinicTreatmentItem) => {
      const item = t as TreatmentPlanItem;
      if (item.type) return item.type === type;
      // 向后兼容：无 type 时根据 key 判断
      if (type === 'surgery' && t.key.startsWith('surgery-')) return true;
      if (type === 'assessment' && t.key === 'psychological-assessment') return true;
      return false;
    }) as TreatmentPlanItem[];
  };

  // 获取某项在完整 treatmentPlan 中的索引（按 type 过滤后的第 idx 项 → 完整数组中的真实索引）
  const getRealIndex = (type: TreatmentPlanType, idx: number): number => {
    const all = editForm.treatmentPlan || [];
    let found = 0;
    for (let i = 0; i < all.length; i += 1) {
      const t = all[i] as TreatmentPlanItem;
      let match = false;
      if (t.type) match = t.type === type;
      else if (type === 'surgery' && all[i].key.startsWith('surgery-')) match = true;
      else if (type === 'assessment' && all[i].key === 'psychological-assessment') match = true;
      if (match) {
        if (found === idx) return i;
        found += 1;
      }
    }
    return -1;
  };

  const removeTreatmentItem = (realIdx: number) => {
    setEditForm((prev) => ({
      ...prev,
      treatmentPlan: (prev.treatmentPlan || []).filter(
        (_, i) => i !== realIdx,
      ),
    }));
  };

  // 按 type + 过滤后索引删除
  const removeTypedItem = (type: TreatmentPlanType, filteredIdx: number) => {
    const realIdx = getRealIndex(type, filteredIdx);
    if (realIdx >= 0) removeTreatmentItem(realIdx);
  };

  const updateTreatmentItemField = (
    realIdx: number,
    field: keyof TreatmentPlanItem,
    value: string | number | undefined,
  ) => {
    setEditForm((prev) => {
      const plan = [...(prev.treatmentPlan || [])];
      if (!plan[realIdx]) return prev;
      plan[realIdx] = { ...(plan[realIdx] as TreatmentPlanItem), [field]: value };
      return { ...prev, treatmentPlan: plan };
    });
  };

  // 按 type + 过滤后索引更新字段
  const updateTypedItemField = (
    type: TreatmentPlanType,
    filteredIdx: number,
    field: keyof TreatmentPlanItem,
    value: string | number | undefined,
  ) => {
    const realIdx = getRealIndex(type, filteredIdx);
    if (realIdx >= 0) updateTreatmentItemField(realIdx, field, value);
  };

  const addTreatmentItemsOfType = (
    type: TreatmentPlanType,
    items: ExamItem[],
  ) => {
    const existing = editForm.treatmentPlan || [];
    const existingKeys = new Set(existing.map((t) => t.key));
    const newItems = items
      .filter((item) => !existingKeys.has(item.id))
      .map((item): TreatmentPlanItem => ({
        key: item.id,
        name: item.name,
        type,
      }));
    if (newItems.length === 0) return;
    setEditForm((prev) => ({
      ...prev,
      treatmentPlan: [...(prev.treatmentPlan || []), ...newItems],
    }));
  };

  // 详情签名展示医生列表
  const displayDoctors = useMemo<string[]>(() => {
    const names = (detailRecord?.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : [];
  }, [detailRecord?.doctorName]);

  // 初始化签名显示状态
  useEffect(() => {
    if (displayDoctors.length === 0) {
      setSignatureVisible({});
      return;
    }
    const initial: Record<string, boolean> = {};
    for (const name of displayDoctors) {
      initial[name] = hasDoctorSignature(name);
    }
    setSignatureVisible(initial);
  }, [displayDoctors]);

  useEffect(() => {
    if (!auxExamState || detailAssessmentResults.length === 0) return;
    let changed = false;
    const nextChecked = { ...auxExamState.checked };
    for (const result of detailAssessmentResults) {
      const fullKey = `scale-${result.scaleKey}`;
      if (nextChecked[fullKey] && !nextChecked[fullKey].result) {
        const resultText = `${result.totalScore}分（${result.resultLevel}）`;
        nextChecked[fullKey] = {
          ...nextChecked[fullKey],
          result: resultText,
        };
        changed = true;
      }
    }
    if (changed) {
      setAuxExamState({ ...auxExamState, checked: nextChecked });
    }
  }, [detailAssessmentResults]);

  const toggleSignature = (name: string): void => {
    setSignatureVisible((prev) => ({
      ...prev,
      // 默认（undefined）视为显示，首次点击切为隐藏；之后正常互切
      [name]: prev[name] === false ? true : false,
    }));
  };

  const handleView = async (record: ClinicRecord) => {
    setDetailOpen(true);
    setEditing(false);
    setDetailRecord(record);
    setDetailLoading(true);
    setDetailAssessmentResults([]);
    /* 切病历先把上一份病历的住院证清空，避免加载间隙点“查看住院证”看到别人的证 */
    setHospitalCerts([]);
    try {
      const full = await getClinicRecord(record.id);
      setDetailRecord(full);
      setEditForm({
        patientName: full.patientName,
        gender: full.gender,
        age: full.age,
        phone: full.phone,
        department: full.department,
        departments: full.departments,
        visitDate: full.visitDate,
        chiefComplaint: full.chiefComplaint,
        presentIllness: full.presentIllness,
        pastHistory: full.pastHistory,
        personalHistory: full.personalHistory,
        familyHistory: full.familyHistory,
        auxiliaryExam: full.auxiliaryExam,
        nonDrugTreatment: full.nonDrugTreatment,
        healthEducation: full.healthEducation,
        doctorName: full.doctorName,
        diagnoses: full.diagnoses,
        preliminaryImpressions: full.preliminaryImpressions,
        prescriptions: full.prescriptions,
        treatmentPlan: full.treatmentPlan,
      });
      setEditScaleKeys(getMergedScaleKeys(full));
      initAuxExamState(full.auxiliaryExam || '');
      setDetailAssessmentLoading(true);
      try {
        const results = await getAssessmentsByClinicRecordId(full.id);
        setDetailAssessmentResults(results);
      } catch {
        setDetailAssessmentResults([]);
      } finally {
        setDetailAssessmentLoading(false);
      }
      // 加载住院证列表
      setHospitalCertLoading(true);
      try {
        const certResp = await listHospitalCertificates({
          clinicRecordId: full.id,
          page: 1,
          pageSize: 50,
        });
        setHospitalCerts(certResp.items || []);
      } catch {
        setHospitalCerts([]);
      } finally {
        setHospitalCertLoading(false);
      }
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载病历详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleViewAndEdit = async (record: ClinicRecord) => {
    setDetailOpen(true);
    setDetailRecord(record);
    setDetailLoading(true);
    try {
      const full = await getClinicRecord(record.id);
      setDetailRecord(full);
      setEditForm({
        patientName: full.patientName,
        gender: full.gender,
        age: full.age,
        phone: full.phone,
        department: full.department,
        departments: full.departments,
        visitDate: full.visitDate,
        chiefComplaint: full.chiefComplaint,
        presentIllness: full.presentIllness,
        pastHistory: full.pastHistory,
        personalHistory: full.personalHistory,
        familyHistory: full.familyHistory,
        auxiliaryExam: full.auxiliaryExam,
        nonDrugTreatment: full.nonDrugTreatment,
        healthEducation: full.healthEducation,
        doctorName: full.doctorName,
        diagnoses: full.diagnoses,
        prescriptions: full.prescriptions,
        treatmentPlan: full.treatmentPlan,
      });
      setEditScaleKeys(getMergedScaleKeys(full));
      initAuxExamState(full.auxiliaryExam || '');
      setActiveRichField(null);
      setEditing(true);
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      toast.error('加载病历详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEdit = () => {
    if (!detailRecord) return;
    setActiveRichField(null);
    setEditing(true);
    setEditForm({
      patientName: detailRecord.patientName,
      gender: detailRecord.gender,
      age: detailRecord.age,
      phone: detailRecord.phone,
      department: detailRecord.department,
      departments: detailRecord.departments,
      visitDate: detailRecord.visitDate,
      chiefComplaint: detailRecord.chiefComplaint,
      presentIllness: detailRecord.presentIllness,
      pastHistory: detailRecord.pastHistory,
      personalHistory: detailRecord.personalHistory,
      familyHistory: detailRecord.familyHistory,
      auxiliaryExam: detailRecord.auxiliaryExam,
      nonDrugTreatment: detailRecord.nonDrugTreatment,
      healthEducation: detailRecord.healthEducation,
      doctorName: detailRecord.doctorName,
      diagnoses: detailRecord.diagnoses,
      preliminaryImpressions: detailRecord.preliminaryImpressions,
      prescriptions: detailRecord.prescriptions,
      treatmentPlan: detailRecord.treatmentPlan,
    });
    setEditScaleKeys(getMergedScaleKeys(detailRecord));
    initAuxExamState(detailRecord.auxiliaryExam || '');
    setEditing(true);
  };

  const handleDeleteClick = (record: ClinicRecord) => {
    setDeletingRecord(record);
    setDeleteConfirmOpen(true);
  };

  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < records.length;

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r: ClinicRecord) => r.id)));
    }
  };

  const handleToggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleBatchDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setBatchDeleteOpen(true);
  };

  const handleBatchDeleteConfirm = async () => {
    if (selectedIds.size === 0) return;
    const idsToDelete = Array.from(selectedIds);
    const localIds = idsToDelete.filter((id) => id.startsWith('record_'));
    const serverIds = idsToDelete.filter((id) => !id.startsWith('record_'));
    const previousRecords = records;
    const previousTotal = total;
    setRecords((prev) => prev.filter((r: ClinicRecord) => !selectedIds.has(r.id)));
    setTotal((prev) => Math.max(0, prev - idsToDelete.length));
    setBatchDeleteOpen(false);
    setSelectedIds(new Set());
    setBatchDeleting(true);
    try {
      let serverDeleted = 0;
      if (serverIds.length > 0) {
        const result = await batchDeleteClinicRecords(serverIds);
        serverDeleted = result.deletedCount;
      }
      if (localIds.length > 0) {
        removeLocalRecordsByIds(localIds);
        // 同步删除 clinic_records 中的 HIS 源记录
        const hisPrefixedIds = localIds.map((id) => `his_${id}`);
        batchDeleteLocalClinicRecords([...localIds, ...hisPrefixedIds]);
      }
      if (serverIds.length > 0) {
        // 同步删除 clinic_records 中的服务端记录
        batchDeleteLocalClinicRecords(serverIds);
      }
      const totalDeleted = serverDeleted + localIds.length;
      toast.success(`已成功删除 ${totalDeleted} 条病历`);
      fetchRecords();
    } catch (error: unknown) {
      setRecords(previousRecords);
      setTotal(previousTotal);
      logger.error('批量删除病历失败', error);
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setBatchDeleting(false);
    }
  };

  // 未登录时跳转到登录页
  const handleOpenMergeDialog = async () => {
    setMergeDialogOpen(true);
    setMergeLoading(true);
    setMergeSelectedKeepIds({});
    try {
      const groups = duplicateGroupsLoaded && duplicateGroups.length > 0
        ? duplicateGroups
        : await loadDuplicateGroups();
      // 默认选中每组第一条（最新的，因为后端按创建时间倒序）
      const initialSelections: Record<string, string> = {};
      for (const g of groups) {
        if (g.records.length > 0) {
          initialSelections[g.groupKey] = g.records[0].id;
        }
      }
      setMergeSelectedKeepIds(initialSelections);
    } catch (error: unknown) {
      logger.error('加载重复病历分组失败', error);
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message || '加载失败，请稍后重试';
      toast.error(msg);
    } finally {
      setMergeLoading(false);
    }
  };

  // 选择某组要保留的记录
  const handleSelectKeepRecord = (groupKey: string, recordId: string) => {
    setMergeSelectedKeepIds((prev) => ({
      ...prev,
      [groupKey]: recordId,
    }));
  };

  // 确认合并（所有组依次执行）
  const handleConfirmMerge = async () => {
    if (duplicateGroups.length === 0) return;
    setMergeSubmitting(true);
    let totalDeleted = 0;
    let successCount = 0;
    let failCount = 0;

    for (const group of duplicateGroups) {
      const keepId = mergeSelectedKeepIds[group.groupKey];
      if (!keepId) continue;
      try {
        const result = await mergeDuplicateClinicRecords({
          groupKey: group.groupKey,
          keepId,
        });
        if (result.success) {
          totalDeleted += result.deletedCount;
          successCount += 1;
        } else {
          failCount += 1;
        }
      } catch (error: unknown) {
        failCount += 1;
        logger.error(`合并重复病历失败 groupKey=${group.groupKey}`, error);
      }
    }

    setMergeSubmitting(false);

    if (failCount === 0) {
      toast.success(`合并成功：共 ${successCount} 组，删除 ${totalDeleted} 条重复记录`);
      setMergeDialogOpen(false);
      setSelectedIds(new Set());
      fetchRecords();
      loadDuplicateGroups();
    } else if (successCount > 0) {
      toast.success(`部分合并成功：${successCount} 组成功，${failCount} 组失败`);
      // 刷新列表和重复分组
      fetchRecords();
      loadDuplicateGroups().then(() => {
        if (mergeDialogOpen) handleOpenMergeDialog();
      });
    } else {
      toast.error('合并失败，请稍后重试');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRecord) return;
    const targetId = deletingRecord.id;
    const previousRecords = records;
    const previousTotal = total;
    const isLocal = targetId.startsWith('record_');
    setRecords((prev) => prev.filter((r: ClinicRecord) => r.id !== targetId));
    setTotal((prev) => Math.max(0, prev - 1));
    setDeleteConfirmOpen(false);
    setDeletingRecord(null);
    setDeleting(true);
    try {
      if (isLocal) {
        removeLocalRecordsByIds([targetId]);
        // 同步删除 clinic_records 中的 HIS 源记录（id 以 his_ 前缀）
        deleteLocalClinicRecord(`his_${targetId}`);
        deleteLocalClinicRecord(targetId);
      } else {
        await deleteClinicRecord(targetId);
        removeLocalRecordsByIds([targetId]);
        // 同步删除 clinic_records 中的对应记录
        deleteLocalClinicRecord(targetId);
      }
      toast.success('删除成功');
    } catch (error: unknown) {
      // 失败回滚
      setRecords(previousRecords);
      setTotal(previousTotal);
      logger.error('删除病历失败', error);
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } }).response
          ?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  // 通用预设结果（项目没有 presetResults 时使用）
  const GENERIC_PRESET_RESULTS = [
    '正常',
    '未见明显异常',
    '轻度异常',
    '异常',
    '明显异常',
  ];

  // 全站检查库按 name 建立索引（初始化一次）
  const examItemByNameMap = useMemo(() => {
    const map = new Map<string, ExamItem>();
    for (const item of EXAM_ITEMS) {
      map.set(item.name, item);
    }
    return map;
  }, []);

  // 获取检查项的分类名和显示名
  const getAuxExamItemInfo = (itemKey: string): { categoryName: string; itemName: string; presetResults: string[] } => {
    // EXAM_ITEMS 检查项目（exam- 前缀）
    if (itemKey.startsWith('exam-')) {
      const id = itemKey.slice('exam-'.length);
      const item = EXAM_ITEMS.find((it: ExamItem) => it.id === id);
      if (item) {
        return {
          categoryName: item.category,
          itemName: item.name,
          presetResults: GENERIC_PRESET_RESULTS,
        };
      }
    }
    // 心理测评量表（全量 SCALE_LIST_FOR_EXAM，252 个）
    if (itemKey.startsWith('scale-')) {
      const scaleKey = itemKey.slice('scale-'.length);
      const lowerKey = scaleKey.toLowerCase().replace(/[-_\s]/g, '');
      // 先精确匹配
      let scaleInfo = SCALE_BY_KEY[scaleKey.toLowerCase()] || SCALE_BY_KEY[lowerKey];
      // 再模糊匹配
      if (!scaleInfo) {
        scaleInfo = SCALE_LIST_FOR_EXAM.find(
          (s) => s.key.toLowerCase().replace(/[-_\s]/g, '') === lowerKey,
        );
      }
      if (scaleInfo) {
        const catName = SCALE_CATEGORY_NAME_MAP_CLINIC[scaleInfo.category] || '其他';
        return {
          categoryName: `心理测评-${catName}`,
          itemName: scaleInfo.name,
          presetResults: [],
        };
      }
    }
    // custom 项目
    if (itemKey.startsWith('custom-exam-')) {
      const customName = auxExamState?.customNames?.[itemKey] || itemKey.replace('custom-exam-', '');
      // 如果customName是scale-xxx格式，尝试匹配量表库转为中文名
      if (customName.startsWith('scale-')) {
        const scaleKey = customName.slice('scale-'.length);
        const lowerKey = scaleKey.toLowerCase().replace(/[-_\s]/g, '');
        const scaleInfo = SCALE_LIST_FOR_EXAM.find(
          (s) => s.key.toLowerCase().replace(/[-_\s]/g, '') === lowerKey,
        );
        if (scaleInfo) {
          const catName = SCALE_CATEGORY_NAME_MAP_CLINIC[scaleInfo.category] || '其他';
          return {
            categoryName: `心理测评-${catName}`,
            itemName: scaleInfo.name,
            presetResults: [],
          };
        }
      }
      return {
        categoryName: '自定义',
        itemName: customName,
        presetResults: GENERIC_PRESET_RESULTS,
      };
    }
    // 旧 key 兼容：不带前缀的 key，按 name 在 EXAM_ITEMS 里模糊匹配
    const matchedByName = examItemByNameMap.get(itemKey);
    if (matchedByName) {
      return {
        categoryName: matchedByName.category,
        itemName: matchedByName.name,
        presetResults: GENERIC_PRESET_RESULTS,
      };
    }
    // 进一步尝试：在 EXAM_ITEMS 中找 name 包含该 key 的
    const fuzzy = EXAM_ITEMS.find((it: ExamItem) => it.name === itemKey || it.name.includes(itemKey));
    if (fuzzy) {
      return {
        categoryName: fuzzy.category,
        itemName: fuzzy.name,
        presetResults: GENERIC_PRESET_RESULTS,
      };
    }
    return { categoryName: '其他', itemName: itemKey, presetResults: GENERIC_PRESET_RESULTS };
  };

  // 将 auxExamState 序列化为文本（保存用）
  const serializeAuxExamState = (state: ParsedAuxExamResult): string => {
    const lines: string[] = [];
    for (const [key, item] of Object.entries(state.checked)) {
      if (!item.checked) continue;
      const info = getAuxExamItemInfo(key);
      if (item.result && item.result.trim()) {
        lines.push(`${info.itemName}：${item.result.trim()}`);
      } else {
        lines.push(`【待查】${info.itemName}`);
      }
    }
    if (state.other && state.other.trim()) {
      lines.push(`其他：${state.other.trim()}`);
    }
    return lines.join('\n');
  };

  // 从 auxExamState 提取心理测评量表 key
  const extractScaleKeysFromState = (state: ParsedAuxExamResult): string[] => {
    const keys: string[] = [];
    for (const [key, item] of Object.entries(state.checked)) {
      if (!item.checked) continue;
      if (key.startsWith('scale-')) {
        keys.push(key.slice('scale-'.length));
      }
    }
    return keys;
  };

  // 基于 EXAM_ITEMS 解析辅助检查文本
  const parseAuxExamTextFromExamItems = (text: string): ParsedAuxExamResult => {
    const result: Record<string, AuxExamCheckedItem> = {};
    const customNames: Record<string, string> = {};
    let other = '';

    if (!text || !text.trim()) {
      return { checked: result, customNames, other };
    }

    const nameToItem = examItemByNameMap;

    const lines = text.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('其他：')) {
        other = line.slice('其他：'.length).trim();
        continue;
      }
      if (line.startsWith('【心理测评】')) continue;
      if (line.startsWith('[')) continue;

      let itemName = '';
      let itemResult = '';
      let isPending = false;

      if (line.startsWith('【待查】')) {
        itemName = line.slice('【待查】'.length).trim();
        isPending = true;
      } else {
        const colonIdx = line.indexOf('：');
        if (colonIdx !== -1) {
          itemName = line.slice(0, colonIdx).trim();
          itemResult = line.slice(colonIdx + 1).trim();
        } else {
          itemName = line;
          isPending = true;
        }
      }

      if (!itemName) continue;

      const matched = nameToItem.get(itemName);
      if (matched) {
        result[`exam-${matched.id}`] = {
          checked: true,
          result: isPending ? '' : itemResult,
          examSite: '',
          clinicalPurpose: '',
          clinicalDiagnosis: '',
        };
      } else {
        // 匹配不上的作为 custom 项目
        const customKey = `custom-exam-${itemName}`;
        result[customKey] = {
          checked: true,
          result: isPending ? '' : itemResult,
          examSite: '',
          clinicalPurpose: '',
          clinicalDiagnosis: '',
        };
        customNames[customKey] = itemName;
      }
    }

    return { checked: result, customNames, other };
  };

  // 初始化辅助检查状态（进入编辑时调用）
  const initAuxExamState = (auxExamText: string) => {
    const cleanText = normalizeAuxExamText(auxExamText || '');
    const { cleanedText, scaleKeys } = decodeAuxExamScalesFromText(cleanText);
    const parsed = parseAuxExamTextFromExamItems(cleanedText);
    // 合并量表 keys
    for (const sk of scaleKeys) {
      const fullKey = `scale-${sk}`;
      if (!parsed.checked[fullKey]) {
        parsed.checked[fullKey] = {
          checked: true,
          result: '',
          examSite: '',
          clinicalPurpose: '',
          clinicalDiagnosis: '',
        };
      }
    }
    setAuxExamState(parsed);
  };

  const getMergedScaleKeys = (record: ClinicRecord): string[] => {
    const auxKeys = decodeAuxExamScalesFromText(record.auxiliaryExam || '').scaleKeys;
    if (auxKeys.length > 0) return auxKeys;
    const psychItem = (record.treatmentPlan || []).find(
      (t: ClinicTreatmentItem) => t.key === 'psychological-assessment',
    );
    if (psychItem?.details) {
      const tpKeys = extractScaleKeysFromText(psychItem.details);
      if (tpKeys.length > 0) return tpKeys;
    }
    return [];
  };

  const handleSaveField = async (field: keyof UpdateClinicRecordRequest, value: string) => {
    if (!detailRecord) return;
    try {
      await updateClinicRecord(detailRecord.id, { [field]: value } as UpdateClinicRecordRequest);
      // 刷新详情
      const updated = await getClinicRecord(detailRecord.id);
      setDetailRecord(updated);
      fetchRecords();
      toast.success('保存成功');
    } catch (err: unknown) {
      logger.error('保存字段失败', field, err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '保存失败，请稍后重试';
      toast.error(msg);
    }
  };

  const handleSave = async () => {
    if (!detailRecord) return;
    setSaving(true);
    try {
      // 从 auxExamState 生成文本和量表 keys
      let auxExamText = '';
      let finalScaleKeys: string[] = editScaleKeys;
      if (auxExamState) {
        auxExamText = serializeAuxExamState(auxExamState);
        finalScaleKeys = extractScaleKeysFromState(auxExamState);
      } else {
        auxExamText = editForm.auxiliaryExam || '';
      }

      const currentPlan = editForm.treatmentPlan || [];
      const planItems = currentPlan as TreatmentPlanItem[];

      // 从治疗计划的心理测评项中收集 scale keys（key 以 'scale:' 开头）
      const tpAssessmentScaleKeys: string[] = [];
      for (const item of planItems) {
        if (item.type === 'assessment' && item.key.startsWith('scale:')) {
          tpAssessmentScaleKeys.push(item.key.slice('scale:'.length));
        }
      }
      // 合并：auxExam 区的量表 + 治疗计划区的量表
      const allScaleKeys = Array.from(new Set([...finalScaleKeys, ...tpAssessmentScaleKeys]));

      // 从治疗计划的相关检查项中收集检查项目（写入 auxiliaryExam 文本）
      const tpExamItems = planItems.filter(
        (t) => t.type === 'exam' && !t.key.startsWith('scale:'),
      );
      let extraExamLines = '';
      if (tpExamItems.length > 0) {
        extraExamLines = tpExamItems.map((e) => `【待查】${e.name}`).join('\n');
      }

      // 合并辅助检查文本：原有 + 治疗计划新增的检查项
      let mergedAuxExam = auxExamText;
      if (extraExamLines) {
        mergedAuxExam = auxExamText
          ? `${auxExamText.trim()}\n${extraExamLines}`
          : extraExamLines;
      }

      const auxExamWithScales = encodeAuxExamScalesIntoText(
        mergedAuxExam,
        allScaleKeys,
      );

      // 重建治疗计划：移除旧的 psychological-assessment 汇总项，保留所有分类项
      const filteredPlan = planItems.filter(
        (t) => t.key !== 'psychological-assessment',
      );

      // 如果还有量表，补一条汇总的 psychological-assessment 项（用于详情/打印兼容）
      let newTreatmentPlan: TreatmentPlanItem[] = [...filteredPlan];
      if (allScaleKeys.length > 0) {
        const scaleNames = allScaleKeys
          .map((k) => getAssessmentScaleDisplayName(k))
          .join('、');
        // 检查是否已存在相同的汇总项
        const existingSummary = newTreatmentPlan.find(
          (t) => t.key === 'psychological-assessment',
        );
        if (!existingSummary) {
          newTreatmentPlan.push({
            key: 'psychological-assessment',
            name: '心理测评',
            details: scaleNames,
            type: 'assessment',
          });
        }
      }

      const saveData = {
        ...editForm,
        auxiliaryExam: auxExamWithScales,
        treatmentPlan: newTreatmentPlan as ClinicTreatmentItem[],
      };
      await updateClinicRecord(detailRecord.id, saveData);
      toast.success('保存成功');
      setEditing(false);
      setActiveRichField(null);
      // 刷新列表
      const updated = await getClinicRecord(detailRecord.id);
      setDetailRecord(updated);
      fetchRecords();
    } catch (err: unknown) {
      logger.error('保存病历失败', err);
      const status =
        (err as { response?: { status?: number } })?.response?.status ?? 0;
      if (status === 401) {
        toast.error('登录已过期，请重新登录');
        navigate('/his/login', { replace: true });
        return;
      }
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '保存失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setDetailOpen(false);
    setDetailRecord(null);
    setEditing(false);
    setActiveRichField(null);
    setHospitalCerts([]);
  };

  // 删除住院证
  const handleDeleteHospitalCert = (cert: import('@shared/api.interface').HospitalCertificate) => {
    setDeletingCert(cert);
    setCertDeleteOpen(true);
  };

  const handleDeleteCertConfirm = async () => {
    if (!deletingCert) return;
    const certId = deletingCert.id;
    const prevCerts = hospitalCerts;
    setCertDeleting(true);
    // 乐观更新：先从列表移除
    setHospitalCerts((prev) => prev.filter((c) => c.id !== certId));
    setCertDeleteOpen(false);
    try {
      await deleteHospitalCertificate(certId);
      // 同步清理 localStorage 中对应记录
      try {
        const CERT_KEY = 'his_admission_certificates';
        const raw = localStorage.getItem(CERT_KEY);
        if (raw) {
          const all = JSON.parse(raw) as Array<{ id: string }>;
          if (Array.isArray(all)) {
            const remaining = all.filter((c) => c.id !== certId);
            if (remaining.length !== all.length) {
              localStorage.setItem(CERT_KEY, JSON.stringify(remaining));
            }
          }
        }
      } catch (e: unknown) {
        logger.error('清理 localStorage 住院证失败', e);
      }
      toast.success('住院证已删除');
    } catch (err: unknown) {
      // 回滚
      setHospitalCerts(prevCerts);
      logger.error('删除住院证失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setCertDeleting(false);
      setDeletingCert(null);
    }
  };

  // 打印住院证
  const handlePrintHospitalCert = async (certId: string): Promise<void> => {
    try {
      const cert = await getHospitalCertificate(certId);
      const HospitalCertificatePrintComponent = (await import('@client/src/components/HospitalCertificatePrint')).default;
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <>
          <style>{`
            @page { size: A4; margin: 0; }
            body { margin: 0; padding: 0; }
            * { box-sizing: border-box; }
          `}</style>
          <HospitalCertificatePrintComponent data={cert} stamped />
        </>
      );
      openPrintWindow(html, `住院证 - ${resolveCertificateRegNo(cert)}`);
    } catch (err) {
      logger.error('打印住院证失败', err);
      toast.error('打印住院证失败');
    }
  };

  // 导出住院证图片：与打印共用同一套 A4 版式
  const handleExportHospitalCert = async (certId: string): Promise<void> => {
    try {
      const cert = await getHospitalCertificate(certId);
      const HospitalCertificatePrintComponent = (await import('@client/src/components/HospitalCertificatePrint')).default;
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <>
          <style>{`
            @page { size: A4; margin: 0; }
            body { margin: 0; padding: 0; }
            * { box-sizing: border-box; }
          `}</style>
          <HospitalCertificatePrintComponent data={cert} stamped />
        </>
      );
      await exportHtmlAsA4Images(html, {
        fileName: `住院证-${resolveCertificateRegNo(cert) || cert.id || ''}`,
      });
    } catch (err) {
      logger.error('导出住院证失败', err);
      toast.error('导出住院证失败');
    }
  };

  // 打印门诊病历
  const handlePrintClinicRecord = (record: ClinicRecord): void => {
    const printHtml = buildPrintHtml(
      record,
      assessmentResultsMap[record.id] || [],
      signatureVisible,
      undefined,
      { autoPrint: false, stamped: recordStamped, customDiagnoses, emblemDataUrl: new URL(nailongEmblem, window.location.href).href },
    );
    const title = `门诊病历 - ${record.patientName || ''}`;
    openPrintWindow(printHtml, title);
  };

  const handlePrintCurrentRecord = (): void => {
    if (!detailRecord) return;
    handlePrintClinicRecord(detailRecord);
  };

  // 导出图片：使用 buildPrintHtml 标准 A4 版式，通过 exportHtmlAsA4Images 分页导出
  const handleExportImage = async (): Promise<void> => {
    if (!detailRecord) return;
    try {
      const printHtml = buildPrintHtml(
        detailRecord,
        assessmentResultsMap[detailRecord.id] || [],
        signatureVisible,
        undefined,
        { autoPrint: false, stamped: recordStamped, customDiagnoses, emblemDataUrl: new URL(nailongEmblem, window.location.href).href },
      );
      await exportHtmlAsA4Images(printHtml, {
        fileName: `门诊病历-${detailRecord.patientName || ''}-${formatDate(detailRecord.visitDate || '')}`,
      });
    } catch (err) {
      logger.error('导出图片失败', err);
      toast.error('导出图片失败');
    }
  };

  const handleViewHospitalCert = async (certId: string): Promise<void> => {
    setCertViewLoading(true);
    setCertViewOpen(true);
    try {
      const cert = await getHospitalCertificate(certId);
      setViewingCert(cert);
    } catch (err) {
      logger.error('获取住院证详情失败', err);
      toast.error('获取住院证详情失败');
      setCertViewOpen(false);
    } finally {
      setCertViewLoading(false);
    }
  };

  // 点击「查看住院证」按钮：每次都按当前病历 id 重新拉，杜绝用到上一份病历的缓存
  const handleViewHospitalCertClick = async (): Promise<void> => {
    if (!detailRecord) return;
    setHospitalCertLoading(true);
    try {
      const res = await listHospitalCertificates({
        clinicRecordId: detailRecord.id,
        page: 1,
        pageSize: 50,
      });
      const certs = res.items || [];
      setHospitalCerts(certs);
      if (!certs.length) {
        toast.error('当前病历没有住院证');
        return;
      }
    } catch (err: unknown) {
      logger.error('查询住院证列表失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '查询住院证失败，请稍后重试';
      toast.error(msg);
      setHospitalCerts([]);
      return;
    } finally {
      setHospitalCertLoading(false);
    }
    setCertListOpen(true);
  };

  const handleViewCertFromList = (certId: string): void => {
    setCertListOpen(false);
    handleViewHospitalCert(certId);
  };

  const handleSendCertToPatient = async (): Promise<void> => {
    if (!viewingCert) return;
    const patientName = viewingCert.patientName || '';
    if (!patientName) {
      toast.error('患者姓名为空，无法发送');
      return;
    }

    setSendingCert(true);
    try {
      // 按患者姓名查询邮箱
      const res = await listPatientEmails({
        page: 1,
        pageSize: 10,
        patientName,
      });
      const matched = res.items.find(
        (item) => item.name === patientName && item.email,
      );
      const email = matched?.email || '';

      if (email) {
        // 有邮箱：弹确认框后发送
        const confirmed = await showConfirm(`将把《住院证》发送至 ${email}`);
        if (!confirmed) {
          setSendingCert(false);
          return;
        }
        await sendCertByEmail(viewingCert.id, email);
        toast.success(`已发送至 ${email}`);
      } else {
        // 无邮箱：弹 Dialog 让用户填写
        setPatientEmailInput('');
        setEmailDialogOpen(true);
      }
    } catch (err) {
      logger.error('发送住院证失败', err);
      // sendCertByEmail 内部已针对截图失败弹出 toast，此处兜底
      if (!(err instanceof Error && err.message === '未找到住院证纸张 DOM')) {
        toast.error('发送失败，请重试');
      }
    } finally {
      setSendingCert(false);
    }
  };

  const sendCertByEmail = async (certId: string, email: string): Promise<void> => {
    // 先截取住院证纸张 DOM 为图片
    const paperEl = document.querySelector(
      '[data-no-export-padding]',
    ) as HTMLElement | null;
    if (!paperEl) {
      toast.error('文书图片生成失败');
      throw new Error('未找到住院证纸张 DOM');
    }

    let imageBase64: string;
    try {
      const canvas = await html2canvas(paperEl, {
        scale: 2,
        backgroundColor: '#fff',
        useCORS: true,
        logging: false,
      });
      imageBase64 = canvas.toDataURL('image/png');
    } catch (err) {
      logger.error('住院证截图失败', err);
      toast.error('文书图片生成失败');
      throw err;
    }

    const token = localStorage.getItem('his_token');
    const headers: Record<string, string> = token
      ? { 'x-his-token': token }
      : {};
    await axiosForBackend.post(
      `/api/his/email/hospital-certificates/${certId}/send-to-patient`,
      { email, imageBase64 },
      { headers },
    );
  };

  const handleSaveEmailAndSend = async (): Promise<void> => {
    if (!viewingCert) return;
    const email = patientEmailInput.trim();
    if (!email) {
      toast.error('请输入邮箱地址');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('邮箱格式不正确');
      return;
    }

    setSendingCert(true);
    try {
      // 保存患者邮箱
      await updatePatientEmail(viewingCert.id, {
        patientKey: viewingCert.id,
        email,
        name: viewingCert.patientName,
        phone: viewingCert.contactPhone,
      });
      // 发送邮件
      await sendCertByEmail(viewingCert.id, email);
      setEmailDialogOpen(false);
      toast.success(`已发送至 ${email}`);
    } catch (err) {
      logger.error('保存邮箱或发送失败', err);
      toast.error('发送失败，请重试');
    } finally {
      setSendingCert(false);
    }
  };

  const renderField = (label: string, value: string) => (
    <div className="space-y-1">
      <Label className="text-xs text-slate-500">{label}</Label>
      <div className="text-sm text-slate-800 whitespace-pre-wrap min-h-[24px]">
        {value || '-'}
      </div>
    </div>
  );

  // 富文本字段：只读态展示纸面样式，点击进入编辑态（显示工具栏），失焦保存回到只读态
  const renderRichTextField = (
    fieldKey: keyof UpdateClinicRecordRequest,
    value: string,
    minHeight: string,
    placeholder: string,
  ) => {
    const isActive = activeRichField === fieldKey;
    return (
      <div
        onClick={() => {
          if (!isActive) setActiveRichField(fieldKey);
        }}
      >
        <DCWriter
          value={value || ''}
          onChange={() => {}}
          onBlur={(html) => {
            handleSaveField(fieldKey, html);
            setActiveRichField(null);
          }}
          placeholder={placeholder}
          minHeight={minHeight}
          readOnly={!isActive}
          className="text-sm"
        />
      </div>
    );
  };

  const renderEditField = (
    label: string,
    key: keyof UpdateClinicRecordRequest,
    value: string,
    multiline = false,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`edit-${key}`} className="text-xs text-slate-500">
        {label}
      </Label>
      {multiline ? (
        <Textarea
          id={`edit-${key}`}
          value={value || ''}
          onChange={(e) => setEditForm((prev) => ({ ...prev, [key]: e.target.value }))}
          rows={3}
          className="text-sm"
        />
      ) : (
        <Input
          id={`edit-${key}`}
          value={value || ''}
          onChange={(e) => setEditForm((prev) => ({ ...prev, [key]: e.target.value }))}
          className="text-sm"
        />
      )}
    </div>
  );

  // 全量编辑态的富文本编辑器（始终显示工具栏）
  const renderRichEditField = (
    label: string,
    key: keyof UpdateClinicRecordRequest,
    value: string,
    minHeight: string,
    placeholder: string,
  ) => (
    <div className="space-y-1.5">
      <Label className="text-xs text-slate-500">{label}</Label>
      <DCWriter
        value={value || ''}
        onChange={(html) =>
          setEditForm((prev) => ({ ...prev, [key]: html }))
        }
        placeholder={placeholder}
        minHeight={minHeight}
      />
    </div>
  );

  const renderDiagnosisList = () => {
    if (!detailRecord?.diagnoses?.length) return null;
    const items = normalizeDiagnosisList(detailRecord.diagnoses, { customNameLookup });
    if (items.length === 0) return null;
    return (
      <div className="text-sm text-slate-700 leading-relaxed space-y-1">
        {items.map((d, i) => (
          <div key={i} className="flex items-start gap-1">
            <span className="flex-shrink-0 min-w-[20px]">{i + 1}.</span>
            <span className="flex-1 break-all">{d.name}{d.isSuspected ? '（疑似）' : ''}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderPrescriptionList = () => {
    if (!detailRecord?.prescriptions?.length) return '-';
    return (
      <ul className="text-sm space-y-1">
        {detailRecord.prescriptions.map((p, i) => (
          <li key={i} className="text-slate-800">
            {getDrugDisplayName(p.drugKey, p.drugName)}
            {p.specLabel ? `（${p.specLabel}）` : ''}
            {p.dosage ? ` ${p.dosage}` : ''}
            {p.frequency ? ` ${p.frequency}` : ''}
            {p.route ? ` ${p.route}` : ''}
            {p.durationDays ? ` × ${p.durationDays}天` : ''}
          </li>
        ))}
      </ul>
    );
  };

  const formatDateTime = (dateStr: string): string => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day} ${h}:${min}`;
  };

  const getResultLevelColor = (level: string): string => {
    const l = level || '';
    if (/正常|无|轻度|低/i.test(l)) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (/中度|中/i.test(l)) return 'text-amber-600 bg-amber-50 border-amber-200';
    if (/重度|重|严重|极高/i.test(l)) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-slate-600 bg-slate-50 border-slate-200';
  };

  const AuxExamReadOnlyView = ({ text, assessmentResults }: { text: string; assessmentResults: ClinicAssessmentResult[] }) => {
    if (!text || !text.trim()) {
      return <p className="text-sm text-slate-400">暂无辅助检查记录</p>;
    }

    const resultByScaleName = new Map<string, ClinicAssessmentResult>();
    for (const r of assessmentResults) {
      resultByScaleName.set(r.scaleName, r);
    }

    const lines = text.split('\n').filter((l) => l.trim());
    const items: Array<{ name: string; isScale: boolean; result?: string; assessment?: ClinicAssessmentResult }> = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const scaleMatch = trimmed.match(/^【待查】(.+)$/);
      if (scaleMatch) {
        const name = scaleMatch[1].trim().replace(/（扫码测评）$/, '').replace(/\(扫码测评\)$/, '');
        items.push({ name, isScale: true });
        continue;
      }

      const resultMatch = trimmed.match(/^(.+?)：(.+)$/);
      if (resultMatch) {
        const rawName = resultMatch[1].trim();
        const name = rawName.replace(/（扫码测评）$/, '').replace(/\(扫码测评\)$/, '').replace(/^【已查】/, '').replace(/^\[已查\]/, '');
        const result = resultMatch[2].trim();
        const assessment = resultByScaleName.get(name) || resultByScaleName.get(rawName);
        const isScale = !!assessment || name.includes('量表') || name.includes('测评') || name.includes('自评') || name.includes('问卷') || /[A-Z]{2,}/.test(name) || name.includes('SCL') || name.includes('SDS') || name.includes('SAS');
        items.push({ name, isScale, result, assessment });
        continue;
      }

      items.push({ name: trimmed, isScale: false });
    }

    if (items.length === 0) {
      return <p className="text-sm text-slate-400">暂无辅助检查记录</p>;
    }

    return (
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start justify-between gap-2 text-sm">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-slate-800">{item.name}</span>
                {item.assessment ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 flex-shrink-0">
                    已查
                  </span>
                ) : item.isScale ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0">
                    待查
                  </span>
                ) : null}
              </div>
              {item.result && (
                <p className="text-xs text-slate-500 mt-1">{item.result}</p>
              )}
            </div>
            {item.assessment && (
              <UniversalLink
                to={resolveAppUrl(`/report/${item.assessment.id}?from=his`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 text-xs text-blue-600 hover:text-blue-700 underline"
              >
                查看报告
              </UniversalLink>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderAssessmentResults = () => {
    if (detailAssessmentLoading) {
      return (
        <div className="text-sm text-slate-400 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          加载中...
        </div>
      );
    }
    if (detailAssessmentResults.length === 0) {
      return <div className="text-sm text-slate-400">暂无测评结果</div>;
    }
    return (
      <div className="space-y-3">
        {detailAssessmentResults.map((result: ClinicAssessmentResult) => (
          <div
            key={result.id}
            className="border border-slate-200 rounded-lg p-3 bg-slate-50/50"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="font-medium text-slate-800 text-sm">
                {result.scaleName}
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${getResultLevelColor(result.resultLevel)}`}>
                  {result.resultLevel}
                </span>
                <span className="text-sm font-semibold text-slate-700">
                  {result.totalScore} 分
                </span>
              </div>
            </div>
            <div className="text-xs text-slate-500 mb-2">
              测评时间：{formatDateTime(result.createdAt)}
            </div>
            {result.resultSuggestion && (
              <div className="text-sm text-slate-700 whitespace-pre-wrap mb-2">
                {result.resultSuggestion}
              </div>
            )}
            <UniversalLink
              to={resolveAppUrl(`/report/${result.id}?from=his`)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:text-blue-700 underline"
            >
              查看完整报告 →
            </UniversalLink>
          </div>
        ))}
      </div>
    );
  };

  const renderDetailPsychQrCode = () => {
    if (!detailRecord?.treatmentPlan) return null;
    const psychItem = detailRecord.treatmentPlan.find(
      (t: ClinicTreatmentItem) => t.key === 'psychological-assessment',
    );
    const details = psychItem?.details || detailRecord.auxiliaryExam || '';
    if (!details) return null;
    const scaleKeys = extractScaleKeysFromText(details);
    if (scaleKeys.length === 0) return null;
    // 已出结果的量表不再展示扫码二维码；结果加载完成后按完成度过滤，加载中保留原渲染避免闪烁误隐藏
    let pendingKeys = scaleKeys;
    if (!detailAssessmentLoading) {
      const doneKeys = new Set(
        detailAssessmentResults.map((r) => (r.scaleKey || '').toLowerCase()).filter(Boolean),
      );
      pendingKeys = scaleKeys.filter((k) => !doneKeys.has(k.toLowerCase()));
      if (pendingKeys.length === 0) return null;
    }
    const selfKeys = readScaleSelfKeys(
      detailRecord as typeof detailRecord & { scaleSelfKeys?: string[]; signatureHidden?: string[] },
    );
    const selfQuery = selfKeys.length > 0 ? `&self=${encodeURIComponent(selfKeys.join(','))}` : '';
    const qrUrl = resolveShareUrl(
      `/clinic/assessment-task?scales=${pendingKeys.join(',')}&clinicRecordId=${detailRecord.id}${selfQuery}`,
    );
    return (
      <div className="flex flex-col items-center gap-1.5 mt-2">
        <div className="border border-slate-200 rounded p-2 bg-white">
          <QRCodeSVG value={qrUrl} size={96} level="M" includeMargin={false} />
        </div>
        <div className="text-xs text-slate-500 text-center">
          扫码完成该病历专属测评
        </div>
      </div>
    );
  };

  const renderTreatmentPlanList = () => {
    if (!detailRecord?.treatmentPlan?.length) return '-';
    const items = detailRecord.treatmentPlan as TreatmentPlanItem[];

    // 向后兼容：为没有 type 的旧数据补 type
    const normalizeType = (t: TreatmentPlanItem): TreatmentPlanType => {
      if (t.type) return t.type;
      if (t.key === 'psychological-assessment') return 'assessment';
      if (t.key.startsWith('surgery-')) return 'surgery';
      return 'general';
    };

    const drugs = items.filter((t) => normalizeType(t) === 'drug');
    const surgeries = items.filter((t) => normalizeType(t) === 'surgery');
    const psychotherapies = items.filter((t) => normalizeType(t) === 'psychotherapy');
    const physicals = items.filter((t) => normalizeType(t) === 'physical');
    const nursings = items.filter((t) => normalizeType(t) === 'nursing');
    const assessments = items.filter((t) => normalizeType(t) === 'assessment');
    const exams = items.filter((t) => normalizeType(t) === 'exam');
    const generals = items.filter((t) => normalizeType(t) === 'general');

    const renderSimpleList = (list: TreatmentPlanItem[]) => (
      <ul className="space-y-1 ml-4">
        {list.map((t, i) => (
          <li key={i} className="text-slate-800">
            • {t.name}{t.details ? `：${t.details}` : ''}
          </li>
        ))}
      </ul>
    );

    return (
      <div className="text-sm space-y-3">
        {drugs.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">药物治疗</div>
            <ul className="space-y-1 ml-4">
              {drugs.map((d, i) => {
                const usage = [d.dosage, d.usage, d.frequency].filter(Boolean).join('，');
                return (
                  <li key={i} className="text-slate-800">
                    • {d.name}
                    {d.specLabel ? `（${d.specLabel}）` : ''}
                    {usage ? `，${usage}` : ''}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {surgeries.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">手术安排</div>
            <ul className="space-y-1 ml-4">
              {surgeries.map((s, i) => {
                const meta = [s.surgeryDate, s.anesthesia, s.surgeon ? `术者：${s.surgeon}` : '']
                  .filter(Boolean)
                  .join('，');
                const refused = s.refused ? '（患者拒绝）' : '';
                return (
                  <li key={i} className="text-slate-800">
                    • {s.name}{meta ? `（${meta}）` : ''}{refused}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {psychotherapies.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">心理治疗</div>
            {renderSimpleList(psychotherapies)}
          </div>
        )}
        {physicals.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">物理治疗</div>
            {renderSimpleList(physicals)}
          </div>
        )}
        {nursings.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">护理与照护</div>
            {renderSimpleList(nursings)}
          </div>
        )}
        {assessments.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">心理测评</div>
            <ul className="space-y-1 ml-4">
              {assessments.map((a, i) => (
                <li key={i} className="text-slate-800">
                  • {a.name}{a.details ? `：${a.details}` : ''}
                </li>
              ))}
            </ul>
          </div>
        )}
        {exams.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">相关检查</div>
            {renderSimpleList(exams)}
          </div>
        )}
        {generals.length > 0 && (
          <div>
            <div className="font-medium text-slate-700 mb-1">其他治疗</div>
            {renderSimpleList(generals)}
          </div>
        )}
      </div>
    );
  };

  const renderPhysicalExam = () => {
    const exam = detailRecord?.physicalExam;
    if (!exam) return null;

    const neuroItems = [
      { label: '意识', value: exam.consciousness, notes: exam.consciousnessNotes },
      { label: '定向力', value: exam.orientation, notes: exam.orientationNotes },
      { label: '感知觉', value: exam.perception, notes: exam.perceptionNotes },
      { label: '思维', value: exam.thinking, notes: exam.thinkingNotes },
      { label: '情感', value: exam.emotion, notes: exam.emotionNotes },
      { label: '认知功能', value: exam.cognition, notes: exam.cognitionNotes },
      { label: '意志行为', value: exam.behavior, notes: exam.behaviorNotes },
    ];

    const hasItems = (arr: string[] | undefined): boolean =>
      Array.isArray(arr) && arr.some((s) => s && s.trim().length > 0);
    const hasNotes = (n: string | undefined): boolean =>
      !!n && n.trim().length > 0;

    const neuroVisibleItems = neuroItems.filter(
      (item) => hasItems(item.value) || hasNotes(item.notes)
    );

    const hasGeneral = hasNotes(exam.general);
    const hasTotalNotes = hasNotes(exam.notes);
    // 合并 auxiliaryExamSpecialtyExams（新字段）和 customSpecialtyExams（旧字段，兼容旧数据），按 name 去重
    const auxSpecialty = detailRecord?.auxiliaryExamSpecialtyExams ?? [];
    const oldSpecialty = exam.customSpecialtyExams ?? [];
    const seenNames = new Set<string>();
    const mergedSpecialtyExams = [...auxSpecialty, ...oldSpecialty].filter((e) => {
      if (!e.name) return false;
      if (seenNames.has(e.name)) return false;
      seenNames.add(e.name);
      return true;
    });
    const hasSpecialty = mergedSpecialtyExams.length > 0;

    const hasNeuroContent = neuroVisibleItems.length > 0 || hasTotalNotes;

    if (!hasGeneral && !hasNeuroContent && !hasTotalNotes && !hasSpecialty) {
      return null;
    }

    return (
      <div className="text-sm text-slate-800 space-y-1.5">
        {hasGeneral && (
          <div>一般情况：{exam.general.trim()}</div>
        )}
        {hasNeuroContent && (
          <div>
            <div className="text-slate-700 font-medium text-xs">神经精神检查：</div>
            <div className="pl-4 space-y-1 mt-1">
              {neuroVisibleItems.map((item) => {
                const mainContent = item.value?.filter((s) => s.trim()).join('、') || '';
                const fullContent = item.notes
                  ? mainContent
                    ? `${mainContent}，${item.notes}`
                    : item.notes
                  : mainContent;
                return (
                  <div key={item.label}>
                    {item.label}：{fullContent}
                  </div>
                );
              })}
              {hasTotalNotes && (
                <div>补充说明：{exam.notes.trim()}</div>
              )}
            </div>
          </div>
        )}
        {hasSpecialty && (
          <div>
            <div className="text-slate-700 font-medium text-xs">专科检查：</div>
            <div className="pl-4 space-y-1 mt-1">
              {mergedSpecialtyExams
                .map((item, idx) => (
                  <div key={idx}>
                    {item.category ? `${item.category}：` : ''}{item.name}：{item.result || '待查'}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
       <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
         <div>
           <h1 className="text-xl md:text-2xl font-bold text-slate-800">模拟门诊病历</h1>
             <p className="text-sm text-slate-500 mt-1">
             查看和管理所有模拟门诊系统的病历记录
           </p>
         </div>
         <div className="flex flex-wrap gap-2 w-full md:w-auto">
           <Button
             variant="outline"
             onClick={handleOpenMergeDialog}
             disabled={loading}
             className="gap-1"
           >
             <GitMerge className="w-4 h-4" />
             合并重复
           </Button>
           <Button
             variant="destructive"
             onClick={handleBatchDeleteClick}
             disabled={selectedIds.size === 0 || loading}
             className="gap-1"
           >
             <Trash2 className="w-4 h-4" />
             批量删除（{selectedIds.size}条）
           </Button>
         </div>
       </div>

       {/* 筛选栏 */}
       <Card>
         <CardContent className="p-4 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名 / 病历号"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-9"
              />
            </div>
          </div>
          <SearchableSelect<{ name: string }>
            items={DEPARTMENT_OPTIONS}
            value={department === '' ? '全部科室' : department}
            onChange={(item) => {
              const name = (item as { name: string }).name;
              handleDepartmentChange(name === '全部科室' ? '' : name);
            }}
            searchKeys={['name']}
            labelKey="name"
            valueKey="name"
            placeholder="全部科室"
            allowCreate={false}
            width="160px"
          />
          <Button onClick={handleSearch}>
            <Search className="w-4 h-4 mr-2" />
            搜索
          </Button>
        </CardContent>
      </Card>

      {/* 表格 */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm clinic-records-table">
              <thead>
                 <tr className="border-b border-slate-200 bg-slate-50">
                   <th className="text-left px-4 py-3 w-10">
                     <button
                       type="button"
                       onClick={handleToggleAll}
                       className="text-slate-500 hover:text-slate-700 focus:outline-none"
                       aria-label={allSelected ? '取消全选' : '全选'}
                       disabled={records.length === 0}
                     >
                       {allSelected ? (
                         <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100" />
                       ) : someSelected ? (
                         <div className="w-4 h-4 border-2 border-blue-600 bg-blue-100 rounded-sm flex items-center justify-center">
                           <div className="w-2 h-0.5 bg-blue-600 rounded-full" />
                         </div>
                       ) : (
                         <Square className="w-4 h-4 text-slate-300" />
                       )}
                     </button>
                   </th>
                   <th className="text-left px-4 py-3 font-medium text-slate-600">
                    病历号
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600 whitespace-nowrap">
                    患者姓名
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600 whitespace-nowrap">
                    性别
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600 whitespace-nowrap">
                    年龄
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    科室
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    就诊日期
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    诊断
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">
                    医生
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                   <tr>
                     <td colSpan={10} className="text-center py-12 text-slate-400">
                       <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                       加载中...
                     </td>
                   </tr>
                ) : records.length === 0 ? (
                   <tr>
                     <td colSpan={10} className="text-center py-12 text-slate-400">
                       <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                       暂无病历记录
                     </td>
                   </tr>
                ) : (
                  records.map((record) => (
                     <tr
                       key={record.id}
                       className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                     >
                       <td className="px-4 py-3">
                         <button
                           type="button"
                           onClick={() => handleToggleOne(record.id)}
                           className="text-slate-400 hover:text-slate-600 focus:outline-none"
                           aria-label={selectedIds.has(record.id) ? '取消选中' : '选中'}
                         >
                           {selectedIds.has(record.id) ? (
                             <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100" />
                           ) : (
                             <Square className="w-4 h-4" />
                           )}
                         </button>
                       </td>
                       <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {record.recordNo}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap min-w-[76px]">
                        {record.patientName || '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{record.gender || '-'}</td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{record.age || '-'}</td>
                       <td className="px-4 py-3 text-slate-600 w-[130px] min-w-[110px] break-words">
                         {getDepartmentDisplayName(record.department)}
                       </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {formatDate(record.visitDate || record.createdAt)}
                      </td>
      <td className="px-4 py-3 text-slate-600 max-w-[220px] min-w-[150px]">
                         <div className="line-clamp-2" title={getDiagnosisDisplay(record)}>{getDiagnosisDisplay(record)}</div>
                         <div className="flex flex-wrap gap-1 mt-1">
                           {duplicateRecordIds.has(record.id) && (
                             <Badge
                               variant="outline"
                               className="text-amber-600 border-amber-300 bg-amber-50 text-xs cursor-pointer hover:bg-amber-100"
                               onClick={(e) => { e.stopPropagation(); handleOpenMergeDialog(); }}
                             >
                               <GitMerge className="w-3 h-3 mr-1" />
                               重复
                             </Badge>
                           )}
                           {assessmentResultsMap[record.id]?.length > 0 && (
                             <Badge variant="outline" className="text-emerald-600 border-emerald-300 bg-emerald-50 text-xs">
                               测评已完成 ({assessmentResultsMap[record.id].length})
                             </Badge>
                           )}
                         </div>
                       </td>
                         <td className="px-4 py-3 text-slate-600 whitespace-nowrap min-w-[64px]">
                           {(() => {
                             const names = record.doctorName
                               ? record.doctorName.split(/[,，、]/).filter(Boolean)
                               : [];
                             if (names.length === 0) {
                               return (
                                 <button
                                   type="button"
                                   className="text-blue-600 hover:text-blue-700 underline cursor-pointer"
                                    onClick={() => handleViewAndEdit(record)}
                                 >
                                   未设置
                                 </button>
                               );
                             }
                             if (names.length === 1 && names[0] === '未设置') {
                               return (
                                 <button
                                   type="button"
                                   className="text-blue-600 hover:text-blue-700 underline cursor-pointer"
                                    onClick={() => handleViewAndEdit(record)}
                                 >
                                   未设置
                                 </button>
                               );
                             }
                             return (
                               <span className="text-slate-700">
                                 {names.join('、')}
                               </span>
                             );
                           })()}
                         </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleView(record)}
                             className="h-7 px-2 text-blue-600 hover:text-blue-700"
                           >
                             <Eye className="w-4 h-4 mr-1" />
                             查看
                           </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleView(record);
                                setActiveRichField(null);
                                setEditing(true);
                              }}
                              className="h-7 px-2 text-amber-600 hover:text-amber-700"
                            >
                              <Pencil className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePrintClinicRecord(record)}
                              className="h-7 px-2 text-emerald-600 hover:text-emerald-700"
                            >
                              <Printer className="w-4 h-4 mr-1" />
                              打印
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteClick(record)}
                              className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              删除
                             </Button>
                         </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          {total > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
              <div className="text-sm text-slate-500">
                共 {total} 条，第 {page} / {totalPages} 页
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 详情/编辑弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className={`${editing ? 'sm:max-w-4xl max-h-[90vh]' : 'max-h-[92vh] p-0'} overflow-hidden flex flex-col`} style={!editing ? { width: 'min(980px, 96vw)', maxWidth: 'none' } : undefined}>
          <DialogHeader className={`flex-shrink-0 ${editing ? '' : 'px-5 pt-4 pb-3 border-b border-slate-200'}`}>
             <div className="flex items-center gap-3 pr-8">
               <DialogTitle className={editing ? 'text-lg' : 'text-base font-medium'}>
                 {editing ? '编辑病历' : '病历详情'}
               </DialogTitle>
               {!editing && detailRecord && (
                 <Button variant="outline" size="sm" onClick={handleEdit}>
                   <Pencil className="w-4 h-4 mr-1" />
                   编辑
                 </Button>
               )}
             </div>
            {detailRecord && !editing && (
              <div className="text-sm text-slate-500 mt-1">
                病历号：{detailRecord.recordNo || '—'}
              </div>
            )}
          </DialogHeader>

          <div ref={detailScrollRef} className={`flex-1 clinic-preview-scope ${editing ? '-mx-6 px-6 overflow-y-auto no-scrollbar' : ''}`} style={!editing ? { display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflowX: 'hidden', overflowY: 'auto', padding: '16px 8px 96px', backgroundColor: '#f1f5f9' } : undefined}>
            {detailLoading ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                加载中...
              </div>
            ) : !detailRecord ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <AlertCircle className="w-6 h-6 mr-2" />
                病历不存在
              </div>
            ) : (
              <div style={!editing ? { width: 794 * paperScale + 'px', height: paperContentHeight * paperScale + 'px', margin: '0 auto', position: 'relative', flexShrink: 0 } : undefined}>
              <div ref={paperRef} className={editing ? 'space-y-5 pb-4' : 'a4-clinic-detail-paper'} style={!editing ? {
                width: '794px',
                minHeight: '1123px',
                padding: '0',
                background: '#fff',
                border: '1px solid #cbd5e1',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                boxSizing: 'border-box',
                fontFamily: '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif',
                color: '#000',
                fontSize: 12.5,
                lineHeight: 1.6,
                position: 'absolute',
                top: 0,
                left: 0,
                overflow: 'visible',
                transform: `scale(${paperScale})`,
                transformOrigin: 'top left',
              } : undefined}>
                {editing ? (
                  <>
                    {/* 病历表头（仅查看模式显示） */}
                    {!editing && (
                      <DocumentPrintHeader
                        title="门（急）诊病历"
                        showDivider={true}
                      />
                    )}
                {/* 基本信息 */}
                <div className={editing ? 'border-b border-slate-200 pb-4' : 'pb-2 mb-2 border-b border-gray-300'}>
                  <h3 className={editing ? 'font-semibold text-slate-700 mb-3 text-sm' : 'font-semibold text-gray-800 mb-2 text-base hidden'}>
                    基本信息
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3">
                    {editing ? (
                      <>
                        {editing ? (
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-500">患者姓名</Label>
                            <PatientSelect
                              value={editPatientId || ''}
                              onChange={(p: Patient) => {
                                setEditPatientId(p.id);
                                setEditForm((prev) => ({
                                  ...prev,
                                  patientName: p.name,
                                  gender: p.gender || prev.gender,
                                  age: p.age ? String(p.age) : prev.age,
                                  department: p.department || prev.department,
                                }));
                              }}
                              allowCreate
                              placeholder="搜索或输入患者姓名"
                              patientType="outpatient"
                            />
                          </div>
                        ) : (
                          renderField('患者姓名', detailRecord.patientName)
                        )}
                        {renderEditField('性别', 'gender', editForm.gender || '')}
                        {renderEditField('年龄', 'age', editForm.age || '')}
                        {renderEditField('联系电话', 'phone', editForm.phone || '')}
                        {renderEditField('科室', 'department', editForm.department ? getDepartmentDisplayName(editForm.department) : '')}
                        {renderEditField('就诊日期', 'visitDate', editForm.visitDate || '')}
                         <div className="space-y-1.5 col-span-1">
                           <Label className="text-xs text-slate-500">医生（MDT多学科会诊）</Label>
                            <DoctorSelect
                              value=""
                              multiValue={(editForm.doctorName || '').split(/[,，、]/).filter(Boolean)}
                              onMultiChange={(docs) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  doctorName: docs.map((d) => d.name).join('、'),
                                }))
                              }
                              placeholder="选择医师（可多选）"
                              multiple
                            />
                         </div>
                       </>
                     ) : (
                       <>
                         {renderField('患者姓名', detailRecord.patientName)}
                         {renderField('性别', detailRecord.gender)}
                         {renderField('年龄', detailRecord.age)}
                         {renderField('联系电话', detailRecord.phone)}
                         {renderField('科室', getDepartmentDisplayName(detailRecord.department))}
                         {renderField('就诊日期', formatDate(detailRecord.visitDate))}
                         {renderField('医生', (() => {
                           const names = detailRecord.doctorName
                             ? detailRecord.doctorName.split(/[,，、]/).filter(Boolean)
                             : [];
                           return names.length > 0 && !(names.length === 1 && names[0] === '未设置')
                             ? names.join('、')
                             : '未设置';
                         })())}
                      </>
                    )}
                  </div>
                </div>

                {/* 主诉 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    主诉
                  </h3>
                  {editing
                    ? renderRichEditField('', 'chiefComplaint', editForm.chiefComplaint || '', '60px', '暂无')
                    : renderRichTextField('chiefComplaint', detailRecord.chiefComplaint || '', '60px', '暂无')}
                </div>

                {/* 现病史 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    现病史
                  </h3>
                  {editing
                    ? renderRichEditField('', 'presentIllness', editForm.presentIllness || '', '150px', '暂无')
                    : renderRichTextField('presentIllness', detailRecord.presentIllness || '', '150px', '暂无')}
                </div>

                {/* 既往史 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    既往史
                  </h3>
                  {editing
                    ? renderRichEditField('', 'pastHistory', editForm.pastHistory || '', '80px', '暂无')
                    : renderRichTextField('pastHistory', detailRecord.pastHistory || '', '80px', '暂无')}
                </div>

                {/* 体格检查 */}
                {(() => {
                  const content = renderPhysicalExam();
                  if (!content) return null;
                  return (
                    <div className="border-b border-slate-200 pb-4">
                      <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                        体格检查
                      </h3>
                      {content}
                    </div>
                  );
                })()}

                {/* 辅助检查 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    辅助检查
                  </h3>
                  {editing ? (
                    <div className="space-y-3">
                      {/* 已选项目表格 */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="flex items-center bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                          <div className="w-24 px-3 py-2 flex-shrink-0">类型</div>
                          <div className="flex-1 px-3 py-2 min-w-0">项目名称</div>
                          <div className="w-48 px-3 py-2 flex-shrink-0">结果</div>
                          <div className="w-16 px-3 py-2 text-center flex-shrink-0">操作</div>
                        </div>
                        {!auxExamState || Object.keys(auxExamState.checked).filter((k) => auxExamState.checked[k].checked).length === 0 ? (
                          <div className="px-3 py-6 text-center text-sm text-slate-400">
                            暂无检查项目，点击下方按钮添加
                          </div>
                        ) : (
                          <div className="max-h-64 overflow-y-auto">
                            {Object.entries(auxExamState.checked)
                              .filter(([, item]) => item.checked)
                              .map(([key, item]) => {
                                const info = getAuxExamItemInfo(key);
                                const resultOptions = info.presetResults.map((r: string) => ({
                                  value: r,
                                  label: r || '待查',
                                }));
                                return (
                                  <div
                                    key={key}
                                    className="flex items-center border-b border-slate-100 last:border-b-0 text-sm hover:bg-slate-50/50"
                                  >
                                    <div className="w-24 px-3 py-2 flex-shrink-0">
                                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 whitespace-nowrap">
                                        {info.categoryName}
                                      </span>
                                    </div>
                                    <div className="flex-1 px-3 py-2 min-w-0 truncate text-slate-800">
                                      {info.itemName}
                                    </div>
                                    <div className="w-48 px-3 py-2 flex-shrink-0">
                                      {key.startsWith('scale-') ? (
                                        <Input
                                          value={item.result || ''}
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setAuxExamState((prev) => {
                                              if (!prev) return prev;
                                              return {
                                                ...prev,
                                                checked: {
                                                  ...prev.checked,
                                                  [key]: {
                                                    ...prev.checked[key],
                                                    result: val,
                                                  },
                                                },
                                              };
                                            });
                                          }}
                                          placeholder="待测评"
                                          className="text-sm h-8"
                                          aria-label={`${info.itemName}结果`}
                                        />
                                      ) : (
                                        <ComboboxSelect
                                          value={item.result || ''}
                                          onChange={(val: string) => {
                                            setAuxExamState((prev) => {
                                              if (!prev) return prev;
                                              return {
                                                ...prev,
                                                checked: {
                                                  ...prev.checked,
                                                  [key]: {
                                                    ...prev.checked[key],
                                                    result: val,
                                                  },
                                                },
                                              };
                                            });
                                          }}
                                          options={resultOptions}
                                          placeholder="待查"
                                          searchPlaceholder="搜索或输入结果..."
                                          allowCustom
                                          allowClear
                                          clearLabel="清除（恢复待查）"
                                          size="sm"
                                          ariaLabel={`${info.itemName}结果`}
                                        />
                                      )}
                                    </div>
                                    <div className="w-16 px-3 py-2 text-center flex-shrink-0">
                                      <button
                                        type="button"
                                        className="text-slate-400 hover:text-red-500 text-lg leading-none"
                                        onClick={() => {
                                          setAuxExamState((prev) => {
                                            if (!prev) return prev;
                                            const next = { ...prev, checked: { ...prev.checked } };
                                            delete next.checked[key];
                                            return next;
                                          });
                                        }}
                                        aria-label={`删除${info.itemName}`}
                                      >
                                        ×
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>

                      {/* 添加按钮 */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // 初始化检查弹窗
                            const nonPsychCategories = EXAM_CATEGORIES.filter(
                              (c: string) => c !== '心理测评科',
                            );
                            const firstCat = nonPsychCategories[0] || '';
                            setExamDialogCategory(firstCat);
                            setExamDialogKeyword('');
                            const checked = new Set<string>();
                            if (auxExamState) {
                              for (const [k, v] of Object.entries(auxExamState.checked)) {
                                if (v.checked && k.startsWith('exam-')) {
                                  checked.add(k.slice('exam-'.length));
                                }
                              }
                            }
                            setExamDialogChecked(checked);
                            setExamDialogOpen(true);
                          }}
                          className="gap-1"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          添加检查
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setScaleDialogCategory('all');
                            setScaleDialogKeyword('');
                            const checked = new Set<string>();
                            if (auxExamState) {
                              for (const [k, v] of Object.entries(auxExamState.checked)) {
                                if (v.checked && k.startsWith('scale-')) {
                                  const rawKey = k.slice('scale-'.length);
                                  checked.add(normalizeScaleKey(rawKey));
                                }
                              }
                            }
                            setScaleDialogChecked(checked);
                            setScaleDialogOpen(true);
                          }}
                          className="gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          添加心理测评
                        </Button>
                      </div>

                      {/* 其他说明 */}
                      <div className="space-y-1.5 pt-1">
                        <Label className="text-xs text-slate-500">其他说明</Label>
                        <Textarea
                          value={auxExamState?.other || ''}
                          onChange={(e) => {
                            setAuxExamState((prev) => {
                              if (!prev) return prev;
                              return { ...prev, other: e.target.value };
                            });
                          }}
                          placeholder="其他补充说明..."
                          rows={2}
                          className="text-sm"
                        />
                      </div>
                    </div>
                  ) : (
                    <AuxExamReadOnlyView
                      text={detailRecord.auxiliaryExam || ''}
                      assessmentResults={detailAssessmentResults}
                    />
                  )}
                </div>

                {/* 初步印象 */}
                 {(() => {
                   const prelimNormalized = detailRecord?.preliminaryImpressions?.length
                     ? normalizeDiagnosisList(detailRecord.preliminaryImpressions.map((p) => ({
                         diseaseKey: p.diseaseKey || '',
                         diseaseName: p.diseaseName,
                         displayName: (p as { displayName?: string }).displayName,
                         isSuspected: p.suspected ?? false,
                       })), { customNameLookup })
                     : [];
                   const hasPrelim = editing || prelimNormalized.length > 0;
                   if (!hasPrelim) return null;
                   return (
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     初步印象
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="flex flex-wrap gap-1.5">
                         {(editForm.preliminaryImpressions || []).length > 0 && (
                           (editForm.preliminaryImpressions || []).map((d: ClinicPreliminaryImpressionItem, i: number) => (
                             <Badge key={i} variant="secondary" className="gap-1">
                               {normalizeDiagnosisList([{
                                 diseaseKey: d.diseaseKey || '',
                                 diseaseName: d.diseaseName,
                                 displayName: (d as { displayName?: string }).displayName,
                                 isSuspected: d.suspected ?? false,
                               }], { customNameLookup })[0]?.name || getDiagnosisDisplayName(d.diseaseKey || '', d.diseaseName) || d.diseaseName || ''}
                               {d.suspected && <span className="text-amber-600 text-xs">（疑似）</span>}
                               <button
                                 type="button"
                                 className="ml-1 text-xs text-slate-400 hover:text-slate-600"
                                 onClick={() => {
                                   setEditForm((prev) => ({
                                     ...prev,
                                     preliminaryImpressions: (prev.preliminaryImpressions || []).filter((_, idx) => idx !== i),
                                   }));
                                 }}
                                 aria-label="删除初步印象"
                               >
                                 ×
                               </button>
                             </Badge>
                           ))
                         )}
                       </div>
                       <DiagnosisSelect
                         multiple
                         value={[]}
                         onChange={(diags) => {
                           const existingKeys = new Set(
                             (editForm.preliminaryImpressions || []).map((d) => d.diseaseKey)
                           );
                           const newItems: ClinicPreliminaryImpressionItem[] = diags
                             .filter((diag) => !existingKeys.has(diag.id))
                             .map((diag) => ({
                               diseaseKey: diag.id,
                               diseaseName: diag.name,
                               suspected: false,
                             }));
                           if (newItems.length > 0) {
                             setEditForm((prev) => ({
                               ...prev,
                               preliminaryImpressions: [...(prev.preliminaryImpressions || []), ...newItems],
                             }));
                           }
                         }}
                         placeholder="搜索并添加初步印象..."
                       />
                       <div className="text-xs text-slate-500">提示：点击诊断名称旁可标记为「疑似」</div>
                     </div>
                     ) : (
                       prelimNormalized.length > 0 && (
                         <div className="text-sm text-slate-700 leading-relaxed space-y-1">
                           {prelimNormalized.map((item, i) => (
                             <div key={i} className="flex items-start gap-1">
                               <span className="flex-shrink-0 min-w-[20px]">{i + 1}.</span>
                               <span className="flex-1 break-all">{item.name}{item.isSuspected ? '（疑似）' : ''}</span>
                             </div>
                           ))}
                         </div>
                       )
                      )
                    }
                  </div>
                   );
                 })()}

                {/* 诊断 */}
                 {(() => {
                   const diagNormalized = detailRecord?.diagnoses?.length
                     ? normalizeDiagnosisList(detailRecord.diagnoses, { customNameLookup })
                     : [];
                   const hasDiags = editing || diagNormalized.length > 0;
                   if (!hasDiags) return null;
                   return (
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     诊断
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="flex flex-wrap gap-1.5">
                         {(editForm.diagnoses || []).length === 0 ? (
                           <span className="text-sm text-slate-400">暂无诊断</span>
                         ) : (
                           (editForm.diagnoses || []).map((d: ClinicDiagnosisItem, i: number) => (
                             <Badge key={i} variant="secondary" className="gap-1">
                           {normalizeDiagnosisList([d])[0]?.name || ''}
                               <button
                                 type="button"
                                 className="ml-1 text-slate-400 hover:text-slate-600"
                                 onClick={() =>
                                   setEditForm((prev) => ({
                                     ...prev,
                                     diagnoses: (prev.diagnoses || []).filter((_, idx) => idx !== i),
                                   }))
                                 }
                                 aria-label="删除诊断"
                               >
                                 ×
                               </button>
                             </Badge>
                           ))
                         )}
                       </div>
                       <DiagnosisSelect
                         multiple
                         value={(editForm.diagnoses || []).map((d) => d.diseaseKey).filter(Boolean)}
                         onChange={(diags) => {
                           setEditForm((prev) => ({
                             ...prev,
                             diagnoses: diags.map((diag) => ({
                               diseaseKey: diag.id,
                               displayName: diag.name,
                             })),
                           }));
                         }}
                         placeholder="搜索并添加诊断..."
                       />
                     </div>
                   ) : (
                     renderDiagnosisList()
                   )}
                 </div>
                   );
                 })()}

                 {/* 心理测评结果 */}
                 {!editing && (
                   <div className="border-b border-slate-200 pb-4">
                     <h3 className="font-semibold text-slate-700 mb-3 text-sm">
                       心理测评结果
                     </h3>
                     {renderAssessmentResults()}
                   </div>
                 )}

                 {/* 治疗计划 */}
                  <div className="border-b border-slate-200 pb-4">
                    <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                      治疗计划
                    </h3>
                    {editing ? (
                      <div className="space-y-3">
                        {/* Tab 切换栏 */}
                        <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
                          {TREATMENT_PLAN_TABS.map((tab) => {
                            const count = (editForm.treatmentPlan || []).filter(
                              (t: ClinicTreatmentItem) =>
                                (t as TreatmentPlanItem).type === tab.key,
                            ).length;
                            return (
                              <button
                                key={tab.key}
                                type="button"
                                onClick={() => setTreatmentPlanTab(tab.key)}
                                className={`flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                                  treatmentPlanTab === tab.key
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {tab.label}
                                {count > 0 && (
                                  <span
                                    className={`ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] ${
                                      treatmentPlanTab === tab.key
                                        ? 'bg-white/20 text-white'
                                        : 'bg-blue-100 text-blue-700'
                                    }`}
                                  >
                                    {count}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* 当前 Tab 内容 */}
                        {treatmentPlanTab === 'drug' && (
                          <div className="space-y-2">
                            <div className="space-y-1.5">
                              {getItemsByType('drug').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无药物</span>
                              ) : (
                                getItemsByType('drug').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="text-sm bg-slate-50 px-3 py-2 rounded space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-slate-800 font-medium">
                                        {item.name}
                                        {item.specLabel && (
                                          <span className="text-slate-500 font-normal ml-1">
                                            （{item.specLabel}）
                                          </span>
                                        )}
                                      </span>
                                      <button
                                        type="button"
                                        className="text-slate-400 hover:text-red-500"
                                        onClick={() => removeTypedItem('drug', idx)}
                                        aria-label="删除"
                                      >
                                        ×
                                      </button>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                      <Input
                                        value={item.dosage || ''}
                                        onChange={(e) =>
                                          updateTypedItemField('drug', idx, 'dosage', e.target.value)
                                        }
                                        placeholder="剂量"
                                        className="h-7 text-xs w-20"
                                      />
                                      <Select
                                        value={item.usage || ''}
                                        onValueChange={(v) =>
                                          updateTypedItemField('drug', idx, 'usage', v)
                                        }
                                      >
                                        <SelectTrigger className="h-7 text-xs w-24">
                                          <SelectValue placeholder="用法" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {DRUG_USAGE_OPTIONS.map((opt) => (
                                            <SelectItem key={opt} value={opt} className="text-xs">
                                              {opt}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <Select
                                        value={item.frequency || ''}
                                        onValueChange={(v) =>
                                          updateTypedItemField('drug', idx, 'frequency', v)
                                        }
                                      >
                                        <SelectTrigger className="h-7 text-xs w-32">
                                          <SelectValue placeholder="频次" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {DRUG_FREQUENCY_OPTIONS.map((opt) => (
                                            <SelectItem key={opt} value={opt} className="text-xs">
                                              {opt}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                            <button
                              type="button"
                              className="w-full text-left text-sm px-3 py-2 rounded border border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
                              onClick={() => {
                                const existing = editForm.treatmentPlan || [];
                                if (existing.some((t) => t.key === 'category-header-drug')) {
                                  toast.info('该条目已在列表中');
                                  return;
                                }
                                const newItem: TreatmentPlanItem = {
                                  key: 'category-header-drug',
                                  name: '药物治疗',
                                  type: 'drug',
                                };
                                setEditForm((prev) => ({
                                  ...prev,
                                  treatmentPlan: [...(prev.treatmentPlan || []), newItem],
                                }));
                              }}
                            >
                              + 添加『药物治疗』条目
                            </button>
                            <DrugSelect
                              value={''}
                              onChange={(drug: DrugSpecItem) => {
                                const existing = editForm.treatmentPlan || [];
                                if (existing.some((t) => t.key === drug.id)) {
                                  toast.info('该药品已在列表中');
                                  return;
                                }
                                const newItem: TreatmentPlanItem = {
                                  key: drug.id,
                                  name: drug.genericName,
                                  type: 'drug',
                                  specLabel: drug.spec,
                                  manufacturer: drug.manufacturer,
                                  dosage: drug.defaultDosage || '',
                                  usage: drug.defaultUsage || '',
                                  frequency: drug.defaultFrequency || '',
                                  unit: drug.unit,
                                };
                                setEditForm((prev) => ({
                                  ...prev,
                                  treatmentPlan: [...(prev.treatmentPlan || []), newItem],
                                }));
                              }}
                              placeholder="搜索并添加药品..."
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'surgery' && (
                          <div className="space-y-2">
                            <div className="space-y-1.5">
                              {getItemsByType('surgery').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无手术安排</span>
                              ) : (
                                getItemsByType('surgery').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="text-sm bg-slate-50 px-3 py-2 rounded space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-slate-800 font-medium">
                                        {item.name}
                                      </span>
                                      <button
                                        type="button"
                                        className="text-slate-400 hover:text-red-500"
                                        onClick={() => removeTypedItem('surgery', idx)}
                                        aria-label="删除"
                                      >
                                        ×
                                      </button>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs flex-wrap">
                                      <Input
                                        value={item.surgeryDate || ''}
                                        onChange={(e) =>
                                          updateTypedItemField('surgery', idx, 'surgeryDate', e.target.value)
                                        }
                                        placeholder="手术日期"
                                        className="h-7 text-xs w-32"
                                      />
                                      <Input
                                        value={item.anesthesia || ''}
                                        onChange={(e) =>
                                          updateTypedItemField('surgery', idx, 'anesthesia', e.target.value)
                                        }
                                        placeholder="麻醉方式"
                                        className="h-7 text-xs w-28"
                                      />
                                      <Input
                                        value={item.surgeon || ''}
                                        onChange={(e) =>
                                          updateTypedItemField('surgery', idx, 'surgeon', e.target.value)
                                        }
                                        placeholder="术者"
                                        className="h-7 text-xs w-24"
                                      />
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                            <button
                              type="button"
                              className="w-full text-left text-sm px-3 py-2 rounded border border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
                              onClick={() => {
                                const existing = editForm.treatmentPlan || [];
                                if (existing.some((t) => t.key === 'category-header-surgery')) {
                                  toast.info('该条目已在列表中');
                                  return;
                                }
                                const newItem: TreatmentPlanItem = {
                                  key: 'category-header-surgery',
                                  name: '手术安排',
                                  type: 'surgery',
                                };
                                setEditForm((prev) => ({
                                  ...prev,
                                  treatmentPlan: [...(prev.treatmentPlan || []), newItem],
                                }));
                              }}
                            >
                              + 添加『手术安排』条目
                            </button>
                            <SurgerySelect
                              value={[]}
                              multiple
                              enableModal
                              onChange={(items: SurgeryItem | SurgeryItem[]) => {
                                const itemArr = Array.isArray(items) ? items : [items];
                                const existing = editForm.treatmentPlan || [];
                                const existingKeys = new Set(existing.map((t) => t.key));
                                const newItems = itemArr
                                  .filter((it) => !existingKeys.has(it.id))
                                  .map((it): TreatmentPlanItem => ({
                                    key: it.id,
                                    name: it.name,
                                    type: 'surgery',
                                    surgeryCode: it.icd9Code,
                                  }));
                                if (newItems.length > 0) {
                                  setEditForm((prev) => ({
                                    ...prev,
                                    treatmentPlan: [...(prev.treatmentPlan || []), ...newItems],
                                  }));
                                }
                              }}
                              placeholder="搜索并添加手术..."
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'psychotherapy' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              {getItemsByType('psychotherapy').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无心理治疗项目</span>
                              ) : (
                                getItemsByType('psychotherapy').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                                  >
                                    <span className="text-slate-800">{item.name}</span>
                                    <button
                                      type="button"
                                      className="text-slate-400 hover:text-red-500"
                                      onClick={() => removeTypedItem('psychotherapy', idx)}
                                      aria-label="删除"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                            <SearchableSelect<ExamItem>
                              items={PSYCHOTHERAPY_EXAM_ITEMS}
                              value={[]}
                              multiple
                              onChange={(items) => {
                                addTreatmentItemsOfType('psychotherapy', Array.isArray(items) ? items : [items]);
                              }}
                              searchKeys={['name', 'code', 'category', 'subCategory']}
                              labelKey="name"
                              valueKey="id"
                              placeholder="搜索并添加心理治疗项目..."
                              emptyText="无匹配项目"
                              allowCreate
                              onCreate={(keyword) => {
                                const customItem: ExamItem = {
                                  id: `custom-psych-${Date.now()}`,
                                  name: keyword,
                                  code: 'CUSTOM',
                                  category: '心理治疗',
                                  type: 'lab',
                                  price: 0,
                                  unit: '次',
                                };
                                addTreatmentItemsOfType('psychotherapy', [customItem]);
                              }}
                              createText={(kw) => `添加：${kw}`}
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'physical' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              {getItemsByType('physical').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无物理治疗项目</span>
                              ) : (
                                getItemsByType('physical').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                                  >
                                    <span className="text-slate-800">{item.name}</span>
                                    <button
                                      type="button"
                                      className="text-slate-400 hover:text-red-500"
                                      onClick={() => removeTypedItem('physical', idx)}
                                      aria-label="删除"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                            <SearchableSelect<ExamItem>
                              items={PHYSICAL_EXAM_ITEMS}
                              value={[]}
                              multiple
                              onChange={(items) => {
                                addTreatmentItemsOfType('physical', Array.isArray(items) ? items : [items]);
                              }}
                              searchKeys={['name', 'code', 'category', 'subCategory']}
                              labelKey="name"
                              valueKey="id"
                              placeholder="搜索并添加物理/康复治疗项目..."
                              emptyText="无匹配项目"
                              allowCreate
                              onCreate={(keyword) => {
                                const customItem: ExamItem = {
                                  id: `custom-phys-${Date.now()}`,
                                  name: keyword,
                                  code: 'CUSTOM',
                                  category: '物理治疗',
                                  type: 'lab',
                                  price: 0,
                                  unit: '次',
                                };
                                addTreatmentItemsOfType('physical', [customItem]);
                              }}
                              createText={(kw) => `添加：${kw}`}
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'nursing' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              {getItemsByType('nursing').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无护理项目</span>
                              ) : (
                                getItemsByType('nursing').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                                  >
                                    <span className="text-slate-800">{item.name}</span>
                                    <button
                                      type="button"
                                      className="text-slate-400 hover:text-red-500"
                                      onClick={() => removeTypedItem('nursing', idx)}
                                      aria-label="删除"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                            <SearchableSelect<ExamItem>
                              items={NURSING_EXAM_ITEMS}
                              value={[]}
                              multiple
                              onChange={(items) => {
                                addTreatmentItemsOfType('nursing', Array.isArray(items) ? items : [items]);
                              }}
                              searchKeys={['name', 'code', 'category', 'subCategory']}
                              labelKey="name"
                              valueKey="id"
                              placeholder="搜索并添加护理与照护项目..."
                              emptyText="无匹配项目"
                              allowCreate
                              onCreate={(keyword) => {
                                const customItem: ExamItem = {
                                  id: `custom-nurse-${Date.now()}`,
                                  name: keyword,
                                  code: 'CUSTOM',
                                  category: '护理操作类',
                                  type: 'lab',
                                  price: 0,
                                  unit: '次',
                                };
                                addTreatmentItemsOfType('nursing', [customItem]);
                              }}
                              createText={(kw) => `添加：${kw}`}
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'assessment' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              {getItemsByType('assessment').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无心理测评量表</span>
                              ) : (
                                getItemsByType('assessment').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                                  >
                                    <span className="text-slate-800">{item.name}</span>
                                    <button
                                      type="button"
                                      className="text-slate-400 hover:text-red-500"
                                      onClick={() => removeTypedItem('assessment', idx)}
                                      aria-label="删除"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                            <SearchableSelect<ExamItem>
                              items={ASSESSMENT_EXAM_ITEMS}
                              value={[]}
                              multiple
                              onChange={(items) => {
                                addTreatmentItemsOfType('assessment', Array.isArray(items) ? items : [items]);
                              }}
                              searchKeys={['name', 'code', 'subCategory', 'aliases']}
                              labelKey="name"
                              valueKey="id"
                              placeholder="搜索并添加心理测评量表..."
                              emptyText="无匹配量表"
                              allowCreate
                              onCreate={(keyword) => {
                                const customItem: ExamItem = {
                                  id: `custom-scale-${Date.now()}`,
                                  name: keyword,
                                  code: 'CUSTOM',
                                  category: '心理测评',
                                  type: 'lab',
                                  price: 0,
                                  unit: '项',
                                };
                                addTreatmentItemsOfType('assessment', [customItem]);
                              }}
                              createText={(kw) => `添加：${kw}`}
                            />
                          </div>
                        )}

                        {treatmentPlanTab === 'exam' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              {getItemsByType('exam').length === 0 ? (
                                <span className="text-sm text-slate-400">暂无相关检查</span>
                              ) : (
                                getItemsByType('exam').map((item: TreatmentPlanItem, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                                  >
                                    <span className="text-slate-800">{item.name}</span>
                                    <button
                                      type="button"
                                      className="text-slate-400 hover:text-red-500"
                                      onClick={() => removeTypedItem('exam', idx)}
                                      aria-label="删除"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                            <button
                              type="button"
                              className="w-full text-left text-sm px-3 py-2 rounded border border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
                              onClick={() => {
                                const existing = editForm.treatmentPlan || [];
                                if (existing.some((t) => t.key === 'category-header-exam')) {
                                  toast.info('该条目已在列表中');
                                  return;
                                }
                                const newItem: TreatmentPlanItem = {
                                  key: 'category-header-exam',
                                  name: '相关检查',
                                  type: 'exam',
                                };
                                setEditForm((prev) => ({
                                  ...prev,
                                  treatmentPlan: [...(prev.treatmentPlan || []), newItem],
                                }));
                              }}
                            >
                              + 添加『相关检查』条目
                            </button>
                            <ExamItemSelect
                              value={[]}
                              onChange={(items: ExamItem[]) => {
                                addTreatmentItemsOfType('exam', items);
                              }}
                              placeholder="搜索并添加相关检查项目..."
                              enableModal={false}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-start gap-4">
                        <div className="flex-1 min-w-0">
                          {renderTreatmentPlanList()}
                        </div>
                        {renderDetailPsychQrCode()}
                      </div>
                    )}
                  </div>

                {/* 处方 */}
                 <div className="border-b border-slate-200 pb-4">
                   <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                     处方
                   </h3>
                   {editing ? (
                     <div className="space-y-2">
                       <div className="space-y-1">
                         {(editForm.prescriptions || []).length === 0 ? (
                           <span className="text-sm text-slate-400">暂无处方</span>
                         ) : (
                           (editForm.prescriptions || []).map((p: ClinicPrescriptionItem, i: number) => (
                             <div
                               key={i}
                               className="flex items-center justify-between text-sm bg-slate-50 px-3 py-1.5 rounded"
                             >
                               <div className="flex-1 min-w-0">
                                 <span className="text-slate-800 font-medium">
                                   {getDrugDisplayName(p.drugKey, p.drugName)}
                                 </span>
                                 {p.specLabel && (
                                   <span className="text-slate-500 ml-1">（{p.specLabel}）</span>
                                 )}
                                 {p.dosage && (
                                   <span className="text-slate-500 ml-1">{p.dosage}</span>
                                 )}
                                 {p.frequency && (
                                   <span className="text-slate-500 ml-1">{p.frequency}</span>
                                 )}
                                 {p.route && (
                                   <span className="text-slate-500 ml-1">{p.route}</span>
                                 )}
                               </div>
                               <button
                                 type="button"
                                 className="text-slate-400 hover:text-red-500 ml-2 flex-shrink-0"
                                 onClick={() =>
                                   setEditForm((prev) => ({
                                     ...prev,
                                     prescriptions: (prev.prescriptions || []).filter(
                                       (_, idx) => idx !== i,
                                     ),
                                   }))
                                 }
                                 aria-label="删除药品"
                               >
                                 ×
                               </button>
                             </div>
                           ))
                         )}
                       </div>
                       <DrugSelect
                         value={''}
                         onChange={(drug) => {
                           const newRx: ClinicPrescriptionItem = {
                             drugKey: drug.id,
                             drugName: drug.genericName,
                             specLabel: drug.spec,
                             dosage: drug.defaultDosage || '',
                             frequency: drug.defaultFrequency || '',
                             route: drug.defaultUsage || '',
                           };
                           setEditForm((prev) => ({
                             ...prev,
                             prescriptions: [...(prev.prescriptions || []), newRx],
                           }));
                         }}
                         placeholder="搜索并添加药品..."
                       />
                     </div>
                   ) : (
                     renderPrescriptionList()
                   )}
                 </div>

                {/* 非药物治疗 / 健康教育 */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    非药物治疗
                  </h3>
                  {editing
                    ? renderRichEditField('', 'nonDrugTreatment', editForm.nonDrugTreatment || '', '80px', '暂无')
                    : renderRichTextField('nonDrugTreatment', detailRecord.nonDrugTreatment || '', '80px', '暂无')}
                </div>

                <div className="pb-2">
                  <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                    健康教育
                  </h3>
                  {editing
                    ? renderRichEditField('', 'healthEducation', editForm.healthEducation || '', '80px', '暂无')
                    : renderRichTextField('healthEducation', detailRecord.healthEducation || '', '80px', '暂无')}
                </div>

                   {/* 医生签名 */}
                   <div className="pt-3 border-t border-slate-200" style={{ position: 'relative' }}>
                     {editing ? (
                       <div>
                         <div className="w-full md:w-64 md:ml-auto mb-2">
                           <div className="text-xs text-slate-500 mb-1.5">医师签名（MDT多学科会诊，可多选）</div>
                             <DoctorSelect
                               value=""
                               multiValue={(editForm.doctorName || '').split(/[,，、]/).filter(Boolean)}
                               onMultiChange={(docs) =>
                                 setEditForm((prev) => ({
                                   ...prev,
                                   doctorName: docs.map((d) => d.name).join('、'),
                                 }))
                               }
                               placeholder="选择医师（可多选）"
                               multiple
                             />
                         </div>
                         {/* 编辑态下的签名预览：选择医师后自动出签名图，点击可切显隐 */}
                         {(() => {
                           const names = (editForm.doctorName || '')
                             .split(/[,，、]/)
                             .filter((n) => n && n !== '未设置');
                           if (names.length === 0) return null;
                           return (
                             <div className="flex justify-end pt-1">
                               <div
                                 className="grid"
                                 style={{
                                   gridTemplateColumns: 'repeat(2, 300px)',
                                   gap: '8px 24px',
                                   alignItems: 'center',
                                   justifyContent: 'end',
                                 }}
                               >
                                 {names.map((name: string, idx: number) => {
                                   const hasSig = hasDoctorSignature(name);
                                   const visible = signatureVisible[name] !== false;
                                   const showSig = hasSig && visible;
                                   const total = names.length;
                                   const lastRowCount = total % 2 === 0 ? 2 : total % 2;
                                   const isLastRow = idx >= total - lastRowCount;
                                   const colStart = isLastRow
                                     ? (2 - lastRowCount + 1) + (idx - (total - lastRowCount))
                                     : undefined;
                                   return (
                                     <div
                                       key={name}
                                       role="button"
                                       tabIndex={0}
                                       aria-label={`${name} 签名，点击${showSig ? '隐藏' : '显示'}`}
                                       onClick={() => toggleSignature(name)}
                                       onKeyDown={(e) => {
                                         if (e.key === 'Enter' || e.key === ' ') {
                                           e.preventDefault();
                                           toggleSignature(name);
                                         }
                                       }}
                                       style={{
                                         display: 'flex',
                                         alignItems: 'center',
                                         gap: '2px',
                                         whiteSpace: 'nowrap',
                                         height: '64px',
                                         lineHeight: 1,
                                         cursor: 'pointer',
                                         userSelect: 'none',
                                         padding: '0 2px',
                                         borderRadius: '2px',
                                         border: '1px dashed transparent',
                                         transition: 'border-color 0.15s, background-color 0.15s',
                                         ...(isLastRow && total % 2 !== 0
                                           ? { gridColumnStart: colStart }
                                           : {}),
                                       }}
                                       onMouseEnter={(e) => {
                                         e.currentTarget.style.borderColor = '#cbd5e0';
                                         e.currentTarget.style.backgroundColor = '#f7fafc';
                                       }}
                                       onMouseLeave={(e) => {
                                         e.currentTarget.style.borderColor = 'transparent';
                                         e.currentTarget.style.backgroundColor = 'transparent';
                                       }}
                                     >
                                       <span style={{ fontSize: '13px', color: '#1a202c', flexShrink: 0 }}>
                                         医师签名：
                                       </span>
                                       <span
                                         style={{
                                           fontSize: '13px',
                                           color: '#1a202c',
                                           fontWeight: 600,
                                           flexShrink: 0,
                                           minWidth: '28px',
                                         }}
                                       >
                                         {name}
                                       </span>
                                       {showSig ? (
                                         <div
                                           style={{
                                             display: 'inline-flex',
                                             alignItems: 'center',
                                             justifyContent: 'center',
                                             width: '200px',
                                             height: '64px',
                                             flexShrink: 0,
                                             pointerEvents: 'none',
                                             overflow: 'hidden',
                                           }}
                                         >
                                           <Image
                                             src={getDoctorSignature(name)}
                                             alt={`${name} 签名`}
                                             onError={(e) => {
                                               (e.target as HTMLImageElement).style.display = 'none';
                                             }}
                                             style={{
                                               maxWidth: '100%',
                                               maxHeight: '100%',
                                               width: 'auto',
                                               height: 'auto',
                                               objectFit: 'contain',
                                               verticalAlign: 'middle',
                                               backgroundColor: 'transparent',
                                               border: 'none',
                                               borderBottom: 'none',
                                               pointerEvents: 'none',
                                             }}
                                           />
                                         </div>
                                       ) : (
                                         <span
                                           style={{
                                             display: 'inline-block',
                                             width: '200px',
                                             height: '64px',
                                             verticalAlign: 'middle',
                                             borderBottom: 'none',
                                           }}
                                         />
                                       )}
                                     </div>
                                   );
                                 })}
                               </div>
                             </div>
                           );
                         })()}
                       </div>
                     ) : (
                       (() => {
                         const names = detailRecord.doctorName
                           ? detailRecord.doctorName.split(/[,，、]/).filter(Boolean)
                           : [];
                         const validNames = names.filter((n) => n && n !== '未设置');
                         if (validNames.length === 0) {
                           return (
                             <div className="text-right">
                               <span className="text-sm text-slate-500">医师签名：</span>
                               <button
                                 type="button"
                                 className="text-base font-medium text-blue-600 hover:text-blue-700 underline cursor-pointer ml-2"
                                 onClick={handleEdit}
                               >
                                 未设置
                               </button>
                             </div>
                           );
                         }
                          return (
                             <div className="flex justify-end pt-1">
                               <div
                                  className="grid"
                                 style={{
                                   gridTemplateColumns: 'repeat(2, 300px)',
                                   gap: '8px 24px',
                                   alignItems: 'center',
                                   justifyContent: 'end',
                                 }}
                               >
                                 {validNames.map((name: string, idx: number) => {
                                   const hasSig = hasDoctorSignature(name);
                                   const visible = signatureVisible[name] !== false;
                                   const showSig = hasSig && visible;
                                   const total = validNames.length;
                                   const lastRowCount = total % 2 === 0 ? 2 : total % 2;
                                   const isLastRow = idx >= total - lastRowCount;
                                   const colStart = isLastRow ? (2 - lastRowCount + 1) + (idx - (total - lastRowCount)) : undefined;
                                  return (
                                    <div
                                      key={name}
                                      role="button"
                                      tabIndex={0}
                                      aria-label={`${name} 签名，点击${showSig ? '隐藏' : '显示'}`}
                                      onClick={() => toggleSignature(name)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          toggleSignature(name);
                                        }
                                      }}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '2px',
                                        whiteSpace: 'nowrap',
                                        height: '64px',
                                        lineHeight: 1,
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                        padding: '0 2px',
                                        borderRadius: '2px',
                                        border: '1px dashed transparent',
                                        transition: 'border-color 0.15s, background-color 0.15s',
                                        ...(isLastRow && total % 2 !== 0
                                          ? { gridColumnStart: colStart }
                                          : {}),
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#cbd5e0';
                                        e.currentTarget.style.backgroundColor = '#f7fafc';
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = 'transparent';
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: '13px',
                                          color: '#1a202c',
                                          flexShrink: 0,
                                        }}
                                      >
                                        医师签名：
                                      </span>
                                      <span
                                        style={{
                                          fontSize: '13px',
                                          color: '#1a202c',
                                          fontWeight: 600,
                                          flexShrink: 0,
                                          minWidth: '28px',
                                        }}
                                      >
                                        {name}
                                      </span>
                                       {showSig ? (
 <div
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '200px',
                                            height: '64px',
                                            flexShrink: 0,
                                            pointerEvents: 'none',
                                            overflow: 'hidden',
                                          }}
                                        >
                                           <Image
                                             src={getDoctorSignature(name)}
                                             alt={`${name} 签名`}
                                             onError={(e) => {
                                               (e.target as HTMLImageElement).style.display = 'none';
                                             }}
                                             style={{
                                               maxWidth: '100%',
                                               maxHeight: '100%',
                                               width: 'auto',
                                               height: 'auto',
                                               objectFit: 'contain',
                                               verticalAlign: 'middle',
                                               backgroundColor: 'transparent',
                                               border: 'none',
                                               borderBottom: 'none',
                                               pointerEvents: 'none',
                                             }}
                                           />
                                        </div>
                                      ) : (
                                        <span
                                          style={{
                                            display: 'inline-block',
                                            width: '200px',
                                            height: '64px',
                                            verticalAlign: 'middle',
                                            borderBottom: 'none',
                                          }}
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                       })()
                     )}
                     {!editing && recordStamped && (
                       <div
                         style={{
                           position: 'absolute',
                           right: '10px',
                           bottom: '-10px',
                           width: '140px',
                           height: '140px',
                           zIndex: 2,
                           pointerEvents: 'none',
                           opacity: 0.85,
                         }}
                       >
                         <Image
                           src={hospitalStampImg}
                           alt="医院业务专用章"
                           style={{
                             width: '100%',
                             height: '100%',
                             objectFit: 'contain',
                           }}
                         />
                       </div>
                     )}
                    </div>
                  </>
                ) : (
                  <iframe
                    ref={printIframeRef}
                    title="门诊病历预览"
                    style={{
                      width: '794px',
                      height: '1123px',
                      border: 'none',
                      display: 'block',
                    }}
                    srcDoc={detailRecord ? buildPrintHtml(
                      detailRecord,
                      detailAssessmentResults,
                      signatureVisible,
                      undefined,
                      { stamped: recordStamped, customDiagnoses },
                    ) : ''}
                    onLoad={(e) => {
                      const iframeEl = e.currentTarget;
                      try {
                        const doc = iframeEl.contentDocument;
                        if (doc) {
                          const sw = doc.documentElement.scrollWidth;
                          const cw = iframeEl.clientWidth;
                          if (sw > cw) {
                            logger.warn(`[病历预览] 内容横向溢出：scrollWidth=${sw}, clientWidth=${cw}`);
                          } else {
                            logger.info(`[病历预览] 宽度自检通过：scrollWidth=${sw}, clientWidth=${cw}`);
                          }
                        }
                      } catch {
                        // cross-origin 等情况忽略
                      }
                    }}
                  />
                )}
              </div>
              </div>
            )}
          </div>

          <DialogFooter className={`flex-shrink-0 ${!editing ? 'px-5 py-3 border-t border-slate-200 gap-2 flex-nowrap overflow-x-auto no-scrollbar' : ''}`}>
            {editing ? (
              <>
                <Button className="btn-nowrap" variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                  取消
                </Button>
                <Button className="btn-nowrap" onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  <Save className="w-4 h-4 mr-2" />
                  保存
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 w-full justify-between flex-nowrap overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-3 flex-nowrap">
                  <div className="flex items-center gap-2 text-sm text-slate-600 flex-nowrap">
                    <Switch
                      checked={recordStamped}
                      onCheckedChange={setRecordStamped}
                      id="stamp-switch"
                    />
                    <Label htmlFor="stamp-switch" className="cursor-pointer text-sm">盖章</Label>
                  </div>
                  <Button
                    className="btn-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={handleViewHospitalCertClick}
                    disabled={hospitalCertLoading}
                  >
                    {hospitalCertLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4 mr-2" />
                    )}
                    查看住院证
                  </Button>
                  <Button
                    className="btn-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={handlePrintCurrentRecord}
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    打印
                  </Button>
                  <Button
                    className="btn-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={handleExportImage}
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    导出图片
                  </Button>
                </div>
                <Button className="btn-nowrap" variant="outline" onClick={handleClose}>
                  <X className="w-4 h-4 mr-2" />
                  关闭
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

       {/* 删除确认弹窗 */}
       <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-500" />
               确认删除
             </DialogTitle>
           </DialogHeader>
           <div className="py-2">
             <p className="text-sm text-slate-600">
               确定要删除患者{' '}
               <span className="font-medium text-slate-900">
                 {deletingRecord?.patientName}
               </span>{' '}
               的病历吗？
             </p>
             <p className="text-xs text-slate-400 mt-2">
               病历编号：{deletingRecord?.recordNo}
             </p>
             <p className="text-xs text-red-500 mt-3">
               此操作不可撤销，删除后数据无法恢复。
             </p>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setDeleteConfirmOpen(false)}
               disabled={deleting}
             >
               取消
             </Button>
             <Button
               variant="destructive"
               onClick={handleDeleteConfirm}
               disabled={deleting}
             >
               {deleting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   删除中...
                 </>
               ) : (
                 <>
                   <Trash2 className="w-4 h-4 mr-1" />
                   确认删除
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 住院证删除确认弹窗 */}
       <Dialog open={certDeleteOpen} onOpenChange={setCertDeleteOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-500" />
               确认删除
             </DialogTitle>
           </DialogHeader>
           <div className="py-2">
             <p className="text-sm text-slate-600">
               确认删除该住院证？
             </p>
             <p className="text-xs text-slate-400 mt-2">
               住院证编号：{deletingCert ? resolveCertificateRegNo(deletingCert) : ''}
             </p>
             <p className="text-xs text-red-500 mt-3">
               删除后无法恢复。
             </p>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setCertDeleteOpen(false)}
               disabled={certDeleting}
             >
               取消
             </Button>
             <Button
               variant="destructive"
               onClick={() => void handleDeleteCertConfirm()}
               disabled={certDeleting}
             >
               {certDeleting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   删除中...
                 </>
               ) : (
                 <>
                   <Trash2 className="w-4 h-4 mr-1" />
                   确认删除
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 住院证历史列表弹窗 */}
       <Dialog open={certListOpen} onOpenChange={setCertListOpen}>
         <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
           <DialogHeader className="flex-shrink-0">
             <DialogTitle className="text-lg flex items-center gap-2">
               <FileText size={18} />
               住院证历史记录
             </DialogTitle>
           </DialogHeader>
           <div className="flex-1 overflow-y-auto">
             {hospitalCertLoading ? (
               <div className="flex items-center justify-center py-16 text-slate-400 text-sm">
                 <Loader2 className="w-5 h-5 animate-spin mr-2" />
                 加载中...
               </div>
             ) : hospitalCerts.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-sm">
                 <FileText className="w-10 h-10 mb-2 opacity-40" />
                 暂无住院证记录
               </div>
             ) : (
               <div className="divide-y divide-slate-100">
                 {[...hospitalCerts]
                   .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
                   .map((cert) => (
                     <div
                       key={cert.id}
                       className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
                     >
                       <div className="flex-1 min-w-0">
                         <div className="text-sm font-medium text-slate-800 truncate">
                           登记号：{cert.registrationNo || `ZZ${(cert.id || '').slice(-8).toUpperCase()}`}
                         </div>
                         <div className="text-xs text-slate-500 mt-1">
                           开具时间：{cert.createdAt ? formatDate(cert.createdAt) : '-'}
                         </div>
                         {(cert as { status?: string }).status && (
                           <Badge variant="outline" className="mt-1 text-xs">
                             {(cert as { status?: string }).status}
                           </Badge>
                         )}
                       </div>
                       <div className="ml-3 flex items-center gap-1.5 shrink-0">
                         <Button
                           variant="outline"
                           size="sm"
                           className="btn-nowrap"
                           onClick={() => void handlePrintHospitalCert(cert.id)}
                         >
                           <Printer className="w-4 h-4 mr-1" />
                           打印
                         </Button>
                         <Button
                           variant="outline"
                           size="sm"
                           className="btn-nowrap"
                           onClick={() => void handleExportHospitalCert(cert.id)}
                         >
                           <ImageIcon className="w-4 h-4 mr-1" />
                           导出图片
                         </Button>
                         <Button
                           variant="outline"
                           size="sm"
                           className="btn-nowrap"
                           onClick={() => handleViewCertFromList(cert.id)}
                         >
                           <Eye className="w-4 h-4 mr-1" />
                           查看
                         </Button>
                       </div>
                     </div>
                   ))}
               </div>
             )}
           </div>
           <DialogFooter className="flex-shrink-0">
             <Button className="btn-nowrap" variant="outline" onClick={() => setCertListOpen(false)}>
               <X className="w-4 h-4 mr-2" />
               关闭
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 住院证查看弹窗 */}
       <Dialog open={certViewOpen} onOpenChange={setCertViewOpen}>
         <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
           <DialogHeader className="flex-shrink-0">
             <DialogTitle className="text-lg text-center flex items-center justify-center gap-2">
               <FileText size={18} />
               住院证详情
               <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded ml-1">
                 只读预览
               </span>
             </DialogTitle>
           </DialogHeader>
           <div className="flex-1 overflow-y-auto py-2" style={{ paddingBottom: '96px' }}>
             {certViewLoading ? (
               <div className="flex items-center justify-center py-16 text-slate-400 text-sm">
                 <Loader2 className="w-5 h-5 animate-spin mr-2" />
                 加载中...
               </div>
             ) : viewingCert ? (
               <div
                 data-no-export-padding
                 style={{
                   width: '210mm',
                   padding: '18mm 20mm',
                   margin: '0 auto',
                   boxSizing: 'border-box',
                   background: '#fff',
                 }}
               >
                 <HospitalCertificatePrint data={viewingCert} embedded stamped />
               </div>
             ) : null}
           </div>
           <DialogFooter className="flex-shrink-0 flex-nowrap overflow-x-auto no-scrollbar">
             <Button
               className="btn-nowrap"
               variant="outline"
               onClick={() => viewingCert && void handlePrintHospitalCert(viewingCert.id)}
               disabled={!viewingCert}
             >
               <Printer className="w-4 h-4 mr-2" />
               打印
             </Button>
             <Button
               className="btn-nowrap"
               variant="outline"
               onClick={() => viewingCert && void handleExportHospitalCert(viewingCert.id)}
               disabled={!viewingCert}
             >
               <ImageIcon className="w-4 h-4 mr-2" />
               导出图片
             </Button>
             <Button
               className="btn-nowrap"
               onClick={handleSendCertToPatient}
               disabled={sendingCert || !viewingCert}
             >
               {sendingCert ? (
                 <Loader2 className="w-4 h-4 mr-2 animate-spin" />
               ) : (
                 <Send className="w-4 h-4 mr-2" />
               )}
               发送给患者
             </Button>
             <Button className="btn-nowrap" variant="outline" onClick={() => setCertViewOpen(false)}>
               <X className="w-4 h-4 mr-2" />
               关闭
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 设置患者邮箱弹窗 */}
       <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
         <DialogContent className="sm:max-w-md">
           <DialogHeader>
             <DialogTitle className="text-base flex items-center gap-2">
               <Mail size={18} className="text-blue-600" />
               设置患者邮箱
             </DialogTitle>
           </DialogHeader>
           <div className="space-y-3 py-2">
             <div className="text-sm text-slate-600">
               请输入患者的邮箱地址，《住院证》将发送至该邮箱。
             </div>
             <div className="space-y-1.5">
               <Label htmlFor="patient-email-input">邮箱地址</Label>
               <Input
                 id="patient-email-input"
                 type="email"
                 placeholder="请输入邮箱地址"
                 value={patientEmailInput}
                 onChange={(e) => setPatientEmailInput(e.target.value)}
                 onKeyDown={(e) => {
                   if (e.key === 'Enter') {
                     e.preventDefault();
                     handleSaveEmailAndSend();
                   }
                 }}
               />
             </div>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setEmailDialogOpen(false)}
               disabled={sendingCert}
             >
               取消
             </Button>
             <Button onClick={handleSaveEmailAndSend} disabled={sendingCert}>
               {sendingCert ? (
                 <Loader2 className="w-4 h-4 mr-2 animate-spin" />
               ) : null}
               保存并发送
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 添加检查弹窗 */}
       <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
         <DialogContent className="sm:max-w-xl max-h-[80vh] overflow-hidden flex flex-col">
           <DialogHeader>
             <DialogTitle className="text-base">添加检查项目</DialogTitle>
           </DialogHeader>
           {/* 分类 tab */}
           <div className="flex items-center gap-1 flex-wrap border-b border-slate-200 pb-2 mb-2">
             {EXAM_CATEGORIES.filter(
               (c: string) => c !== '心理测评科',
             ).map((cat: string) => (
               <button
                 key={cat}
                 type="button"
                 onClick={() => setExamDialogCategory(cat)}
                 className={`text-xs px-2.5 py-1 rounded transition-colors ${
                   examDialogCategory === cat
                     ? 'bg-blue-50 text-blue-600 font-medium'
                     : 'text-slate-500 hover:bg-slate-100'
                 }`}
               >
                 {cat}
               </button>
             ))}
           </div>
           {/* 搜索 */}
           <div className="mb-2 flex-shrink-0">
             <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
               <Input
                 placeholder="搜索检查项目名称..."
                 value={examDialogKeyword}
                 onChange={(e) => setExamDialogKeyword(e.target.value)}
                 className="pl-9 text-sm"
               />
             </div>
           </div>
           {/* 项目列表 */}
           <div className="flex-1 overflow-y-auto border border-slate-200 rounded-lg">
             {(() => {
               const kw = examDialogKeyword.trim();
               const items = kw
                 ? EXAM_ITEMS
                 : EXAM_ITEMS.filter(
                     (it: ExamItem) => it.category === examDialogCategory,
                   );
               const filtered = kw
                 ? EXAM_ITEMS.filter((item: ExamItem) => {
                     const lower = kw.toLowerCase();
                     if (item.name.toLowerCase().includes(lower)) return true;
                     if (item.code?.toLowerCase().includes(lower)) return true;
                     if (item.aliases?.some((a: string) => a.toLowerCase().includes(lower))) return true;
                     return false;
                   })
                 : items;
               if (filtered.length === 0) {
                 return (
                   <div className="px-3 py-8 text-center text-sm text-slate-400">
                     无匹配项目
                   </div>
                 );
               }
               return filtered.map((item: ExamItem) => {
                 const isChecked = examDialogChecked.has(item.id);
                 return (
                   <div
                     key={item.id}
                     role="button"
                     tabIndex={0}
                     className="flex items-center gap-2 px-3 py-2 text-sm border-b border-slate-100 last:border-b-0 hover:bg-slate-50 cursor-pointer"
                     onClick={() => {
                       setExamDialogChecked((prev) => {
                         const next = new Set(prev);
                         if (next.has(item.id)) next.delete(item.id);
                         else next.add(item.id);
                         return next;
                       });
                     }}
                     onKeyDown={(e) => {
                       if (e.key === 'Enter' || e.key === ' ') {
                         e.preventDefault();
                         setExamDialogChecked((prev) => {
                           const next = new Set(prev);
                           if (next.has(item.id)) next.delete(item.id);
                           else next.add(item.id);
                           return next;
                         });
                       }
                     }}
                   >
                     {isChecked ? (
                       <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100 flex-shrink-0" />
                     ) : (
                       <Square className="w-4 h-4 text-slate-300 flex-shrink-0" />
                     )}
                     <span className="text-slate-800">{item.name}</span>
                     {item.code ? (
                       <span className="text-xs text-slate-400 ml-1">{item.code}</span>
                     ) : null}
                   </div>
                 );
               });
             })()}
           </div>
           <DialogFooter className="pt-3">
             <Button variant="outline" onClick={() => setExamDialogOpen(false)}>
               取消
             </Button>
             <Button
               onClick={() => {
                 setAuxExamState((prev) => {
                   if (!prev) return prev;
                   const nextChecked = { ...prev.checked };
                   // 移除之前所有 exam- 前缀的检查项（不含 scale- / custom-exam-）
                   for (const k of Object.keys(nextChecked)) {
                     if (k.startsWith('exam-')) {
                       const id = k.slice('exam-'.length);
                       if (!examDialogChecked.has(id)) {
                         delete nextChecked[k];
                       }
                     }
                   }
                   // 添加新勾选的
                   for (const id of examDialogChecked) {
                     const fullKey = `exam-${id}`;
                     if (!nextChecked[fullKey]) {
                       nextChecked[fullKey] = {
                         checked: true,
                         result: '',
                         examSite: '',
                         clinicalPurpose: '',
                         clinicalDiagnosis: '',
                       };
                     }
                   }
                   return { ...prev, checked: nextChecked };
                 });
                 setExamDialogOpen(false);
               }}
             >
               确定（{examDialogChecked.size}项）
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 添加心理测评弹窗 */}
       <Dialog open={scaleDialogOpen} onOpenChange={setScaleDialogOpen}>
         <DialogContent className="sm:max-w-xl max-h-[80vh] overflow-hidden flex flex-col">
           <DialogHeader>
             <DialogTitle className="text-base">添加心理测评量表</DialogTitle>
           </DialogHeader>
           {/* 分类 tab */}
           <div className="flex items-center gap-1 flex-wrap border-b border-slate-200 pb-2 mb-2">
             <button
               type="button"
               onClick={() => setScaleDialogCategory('all')}
               className={`text-xs px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                 scaleDialogCategory === 'all'
                   ? 'bg-blue-50 text-blue-600 font-medium'
                   : 'text-slate-500 hover:bg-slate-100'
               }`}
             >
               全部
             </button>
             {SCALE_CATEGORIES.map((cat) => (
               <button
                 key={cat.key}
                 type="button"
                 onClick={() => setScaleDialogCategory(cat.key)}
                 className={`text-xs px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                   scaleDialogCategory === cat.key
                     ? 'bg-blue-50 text-blue-600 font-medium'
                     : 'text-slate-500 hover:bg-slate-100'
                 }`}
               >
                 {cat.name}
               </button>
             ))}
           </div>
           {/* 搜索 */}
           <div className="mb-2 flex-shrink-0">
             <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
               <Input
                 placeholder="搜索量表名称或缩写..."
                 value={scaleDialogKeyword}
                 onChange={(e) => setScaleDialogKeyword(e.target.value)}
                 className="pl-9 text-sm"
               />
             </div>
           </div>
           {/* 量表列表 */}
           <div className="flex-1 overflow-y-auto border border-slate-200 rounded-lg">
             {(() => {
               const filtered = SCALE_LIST_FOR_EXAM.filter((s) => {
                 if (s.noQuestions) return false;
                 if (scaleDialogCategory !== 'all' && s.category !== scaleDialogCategory) return false;
                 if (!scaleDialogKeyword.trim()) return true;
                 const kw = scaleDialogKeyword.toLowerCase();
                 const nameMatch = s.name.toLowerCase().includes(kw);
                 const keyMatch = s.key.toLowerCase().includes(kw);
                 const aliasMatch = (s.aliases || []).some((a) =>
                   a.toLowerCase().includes(kw),
                 );
                 const catName = SCALE_CATEGORY_NAME_MAP_CLINIC[s.category] || '';
                 const catMatch = catName.toLowerCase().includes(kw);
                 return nameMatch || keyMatch || aliasMatch || catMatch;
               });
               if (filtered.length === 0) {
                 return (
                   <div className="px-3 py-8 text-center text-sm text-slate-400">
                     无匹配量表
                   </div>
                 );
               }
               return filtered.map((scale) => {
                 const isChecked = scaleDialogChecked.has(scale.key);
                 const subtitle = (scale.aliases && scale.aliases.length > 0)
                   ? scale.aliases.slice(0, 3).join('、')
                   : SCALE_CATEGORY_NAME_MAP_CLINIC[scale.category] || '';
                 return (
                   <div
                     key={scale.key}
                     role="button"
                     tabIndex={0}
                     className={`flex items-start gap-3 px-3 py-2.5 text-sm border-l-4 border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors ${
                       isChecked
                         ? 'bg-blue-50/60 border-blue-500'
                         : 'bg-white border-transparent hover:bg-slate-50'
                     }`}
                     onClick={() => {
                       setScaleDialogChecked((prev) => {
                         const next = new Set(prev);
                         if (next.has(scale.key)) next.delete(scale.key);
                         else next.add(scale.key);
                         return next;
                       });
                     }}
                     onKeyDown={(e) => {
                       if (e.key === 'Enter' || e.key === ' ') {
                         e.preventDefault();
                         setScaleDialogChecked((prev) => {
                           const next = new Set(prev);
                           if (next.has(scale.key)) next.delete(scale.key);
                           else next.add(scale.key);
                           return next;
                         });
                       }
                     }}
                   >
                     <div className="mt-0.5 flex-shrink-0">
                       {isChecked ? (
                         <CheckSquare className="w-4 h-4 text-blue-600 fill-blue-100" />
                       ) : (
                         <Square className="w-4 h-4 text-slate-300" />
                       )}
                     </div>
                     <div className="flex-1 min-w-0">
                       <div className={`font-medium truncate ${
                         isChecked ? 'text-slate-900' : 'text-slate-800'
                       }`}>
                         {scale.name}
                       </div>
                       {subtitle && (
                         <div className="text-xs text-slate-400 truncate mt-0.5">
                           {subtitle}
                         </div>
                       )}
                     </div>
                   </div>
                 );
               });
             })()}
           </div>
           <DialogFooter className="pt-3">
             <Button variant="outline" onClick={() => setScaleDialogOpen(false)}>
               取消
             </Button>
             <Button
               onClick={() => {
                 setAuxExamState((prev) => {
                   if (!prev) return prev;
                   const nextChecked = { ...prev.checked };
                   // 移除之前所有 scale 项
                   for (const k of Object.keys(nextChecked)) {
                     if (k.startsWith('scale-')) {
                       const scaleKey = k.slice('scale-'.length);
                       if (!scaleDialogChecked.has(scaleKey)) {
                         delete nextChecked[k];
                       }
                     }
                   }
                   // 添加新勾选的
                   for (const sk of scaleDialogChecked) {
                     const fullKey = `scale-${sk}`;
                     if (!nextChecked[fullKey]) {
                       nextChecked[fullKey] = {
                         checked: true,
                         result: '',
                         examSite: '',
                         clinicalPurpose: '',
                         clinicalDiagnosis: '',
                       };
                     }
                   }
                   return { ...prev, checked: nextChecked };
                 });
                 setScaleDialogOpen(false);
               }}
             >
               确定（{scaleDialogChecked.size}项）
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 批量删除确认弹窗 */}
       <Dialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-500" />
               确认批量删除
             </DialogTitle>
           </DialogHeader>
           <div className="py-2">
             <p className="text-sm text-slate-600">
               确定要删除选中的{' '}
               <span className="font-medium text-slate-900">
                 {selectedIds.size}
               </span>{' '}
               条病历记录吗？
             </p>
             <p className="text-xs text-red-500 mt-3">
               此操作不可撤销，删除后数据无法恢复。
             </p>
           </div>
           <DialogFooter>
             <Button
               variant="outline"
               onClick={() => setBatchDeleteOpen(false)}
               disabled={batchDeleting}
             >
               取消
             </Button>
             <Button
               variant="destructive"
               onClick={handleBatchDeleteConfirm}
               disabled={batchDeleting}
             >
               {batchDeleting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   删除中...
                 </>
               ) : (
                 <>
                   <Trash2 className="w-4 h-4 mr-1" />
                   确认删除
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 合并重复病历弹窗 */}
       <Dialog open={mergeDialogOpen} onOpenChange={setMergeDialogOpen}>
         <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <GitMerge className="w-5 h-5 text-blue-500" />
               合并重复病历
             </DialogTitle>
           </DialogHeader>

           <div className="flex-1 overflow-y-auto -mx-6 px-6">
             {mergeLoading ? (
               <div className="flex flex-col items-center justify-center py-12">
                 <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                 <p className="text-sm text-slate-500 mt-3">正在检测重复病历...</p>
               </div>
             ) : duplicateGroups.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-12">
                 <CheckSquare className="w-12 h-12 text-green-500" />
                 <p className="text-sm text-slate-600 mt-3">
                   未检测到重复病历
                 </p>
                 <p className="text-xs text-slate-400 mt-1">
                   同一患者姓名 + 就诊日期 + 科室的记录仅有一条
                 </p>
               </div>
             ) : (
               <div className="space-y-4">
                 <div className="text-sm text-slate-500">
                   共检测到{' '}
                   <span className="font-medium text-slate-700">
                     {duplicateGroups.length}
                   </span>{' '}
                   组重复记录，涉及{' '}
                   <span className="font-medium text-slate-700">
                     {duplicateGroups.reduce((sum, g) => sum + g.count, 0)}
                   </span>{' '}
                   条病历（多余 {duplicateGroups.reduce((sum, g) => sum + g.count - 1, 0)} 条）
                 </div>

                 {duplicateGroups.map((group) => (
                   <Card key={group.groupKey} className="border-slate-200">
                     <CardContent className="p-4">
                       <div className="flex items-center justify-between mb-3">
                         <div className="font-medium text-slate-800">
                           {group.patientName} · {group.visitDate} · {group.department}
                         </div>
                         <Badge variant="secondary" className="text-xs">
                           {group.count} 条重复
                         </Badge>
                       </div>
                       <div className="space-y-2">
                         {group.records.map((record, idx) => (
                           <label
                             key={record.id}
                             className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                               mergeSelectedKeepIds[group.groupKey] === record.id
                                 ? 'border-blue-400 bg-blue-50'
                                 : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                             }`}
                           >
                             <input
                               type="radio"
                               name={`keep-${group.groupKey}`}
                               checked={mergeSelectedKeepIds[group.groupKey] === record.id}
                               onChange={() => handleSelectKeepRecord(group.groupKey, record.id)}
                               className="mt-1 w-4 h-4 text-blue-500"
                             />
                             <div className="flex-1 min-w-0">
                               <div className="flex items-center gap-2">
                                 <span className="text-sm font-medium text-slate-700">
                                   {record.recordNo || '无病历号'}
                                 </span>
                                 {idx === 0 && (
                                   <Badge variant="secondary" className="text-xs">最新</Badge>
                                 )}
                               </div>
                               <div className="text-xs text-slate-400 mt-0.5">
                                 创建时间：{record.createdAt ? new Date(record.createdAt).toLocaleString('zh-CN') : '未知'}
                               </div>
                               <div className="text-xs text-slate-400 mt-0.5">
                                 ID：{record.id.slice(0, 8)}...
                               </div>
                             </div>
                             {mergeSelectedKeepIds[group.groupKey] === record.id && (
                               <span className="text-xs text-blue-600 font-medium shrink-0">
                                 保留此条
                               </span>
                             )}
                           </label>
                         ))}
                       </div>
                     </CardContent>
                   </Card>
                 ))}
               </div>
             )}
           </div>

           <DialogFooter className="pt-4 border-t mt-4">
             <Button
               variant="outline"
               onClick={() => setMergeDialogOpen(false)}
               disabled={mergeSubmitting}
             >
               取消
             </Button>
             <Button
               onClick={handleConfirmMerge}
               disabled={mergeLoading || mergeSubmitting || duplicateGroups.length === 0}
               className="gap-1"
             >
               {mergeSubmitting ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                   合并中...
                 </>
               ) : (
                 <>
                   <GitMerge className="w-4 h-4" />
                   确认合并
                 </>
               )}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>


    </div>
  );
}

