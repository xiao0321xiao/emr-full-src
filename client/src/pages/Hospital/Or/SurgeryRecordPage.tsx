import { useState, useEffect, useRef } from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { useLocalStorage } from './utils/useLocalStorage';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  getAllSurgeryRecords,
  saveSurgeryRecord,
  deleteSurgeryRecord,
  type SharedSurgeryRecord,
} from '@client/src/data/shared-surgery-records';
import { FileText, Plus, Search, Eye, Edit, Download, Save, Printer, X, Image as ImageIcon, Trash2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { DatePicker } from '@client/src/components/ui/date-picker';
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
import { Textarea } from '@client/src/components/ui/textarea';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { sendSurgeryRecordEmail, listPatientEmails } from '@client/src/api/email';
import { listSurgeryRequests } from '@client/src/api/his';
import type { HisSurgeryRequest } from '@shared/api.interface';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { NurseSelect } from '@client/src/components/selectors/NurseSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import { exportToCsv } from '@client/src/utils/csv-export';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { searchIcd, searchIcdGrouped, type IcdEntry, type GroupedIcdEntry } from '@client/src/data/icd-search';
import { User } from 'lucide-react';
import { SignatureEditor, type SignatureEditorValue } from '@client/src/components/SignatureEditor';
import { DocumentPrintHeader, buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { getSignatureByName, hasRealSignature } from '@client/src/utils/signature-utils';
import { INITIAL_ROOMS } from './constants';
import { openPrintWindow } from '@client/src/utils/print-window';
import { formatCnDateTime } from '@client/src/utils/format-cn-datetime';

interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryRequestSource {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  depts: string[];
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  diagnosis: DiagnosisItem[];
  anesthesiaType: string;
  anesthesiologistName: string;
  doctor: string;
  status: string;
}

interface SurgeryRecord {
  id: string;
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: DiagnosisItem[];
  postDiagnosis: DiagnosisItem[];
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurse: string;
  scrubNurseSign: string;
  circulatingNurse: string;
  circulatingNurseSign: string;
  surgeonSignature?: SurgerySignature;
  anesthesiologistSignature?: SurgerySignature;
  scrubNurseSignature?: SurgerySignature;
  circulatingNurseSignature?: SurgerySignature;
}

interface SurgerySignature {
  signerName: string;
  signImageKey: string;
  signedAt: string;
}

interface RecordSignatures {
  surgeon: SignatureEditorValue;
  anesthesiologist: SignatureEditorValue;
  scrubNurse: SignatureEditorValue;
  circulatingNurse: SignatureEditorValue;
}

const EMPTY_SIG: SignatureEditorValue = { signerName: '', signImageKey: '', signedAt: '' };

const emptySignatures: RecordSignatures = {
  surgeon: { ...EMPTY_SIG },
  anesthesiologist: { ...EMPTY_SIG },
  scrubNurse: { ...EMPTY_SIG },
  circulatingNurse: { ...EMPTY_SIG },
};

const EMPTY_RECORDS: SurgeryRecord[] = [];

interface FormData {
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  scrubNurse: string;
  circulatingNurse: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: DiagnosisItem[];
  postDiagnosis: DiagnosisItem[];
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurseSign: string;
  circulatingNurseSign: string;
}

const emptyForm: FormData = {
  patient: '',
  depts: ['普通外科'],
  surgeries: [],
  surgeon: '',
  anesthetist: '',
  scrubNurse: '',
  circulatingNurse: '',
  room: 'OR-01',
  date: new Date().toISOString().split('T')[0],
  duration: '',
  status: 'draft',
  anesthesiaType: '全身麻醉（气管插管全麻）',
  process: '',
  preDiagnosis: [],
  postDiagnosis: [],
  surgeonSign: '',
  anesthetistSign: '',
  scrubNurseSign: '',
  circulatingNurseSign: '',
};

// 手术申请单粗分类麻醉方式 → 手术记录细分类麻醉方式映射
const ANESTHESIA_TYPE_COARSE_TO_FINE: Record<string, string> = {
  '全身麻醉': '全身麻醉（气管插管全麻）',
  '椎管内麻醉': '椎管内麻醉-腰硬联合',
  '神经阻滞麻醉': '神经阻滞麻醉-臂丛神经阻滞',
  '局部麻醉': '局部浸润麻醉',
  '静脉麻醉': '全身麻醉（静脉全麻）',
  '吸入麻醉': '全身麻醉（吸入全麻）',
  '复合麻醉': '复合麻醉',
};

// 将申请单粗分类麻醉方式映射为记录页细分类值；找不到匹配时原样返回
function mapCoarseAnesthesiaToFine(coarse: string): string {
  if (!coarse) return '';
  return ANESTHESIA_TYPE_COARSE_TO_FINE[coarse] ?? coarse;
}

// 完整115间手术室
const ROOMS = INITIAL_ROOMS.map((r) => r.code);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SurgeryRecordPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  // 使用共享 key，与 EMR 端共用同一份手术记录数据
  // TODO: 后续接入后端 his_surgery_requests API 实现真正跨系统共享
  const [rawRecords, setRawRecords] = useLocalStorage<(SurgeryRecord & { surgery?: string; dept?: string; patientId?: string; ward?: string; bedNo?: string; patientNo?: string; gender?: string; age?: string | number; content?: string; signingDoctor?: string })[]>('shared_surgery_records', EMPTY_RECORDS);
  const records: SurgeryRecord[] = rawRecords.map((r) => ({
    ...r,
    surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
    depts: r.depts ?? (typeof r.dept === 'string' && r.dept ? [r.dept] : ['普通外科']),
  }));
  const setRecords = (value: SurgeryRecord[] | ((prev: SurgeryRecord[]) => SurgeryRecord[])) => {
    setRawRecords((prevRaw) => {
      const prevMapped: SurgeryRecord[] = prevRaw.map((r) => ({
        ...r,
        surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        depts: r.depts ?? (typeof r.dept === 'string' && r.dept ? [r.dept] : ['普通外科']),
      }));
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (SurgeryRecord & { surgery?: string; dept?: string })[];
    });
  };
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<SurgeryRecord | null>(null);
  const [editItem, setEditItem] = useState<SurgeryRecord | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<SurgeryRecord | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [signatures, setSignatures] = useState<RecordSignatures>({ ...emptySignatures });
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [preDiagnosisSearch, setPreDiagnosisSearch] = useState('');
  const [preDiagnosisCandidates, setPreDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [postDiagnosisSearch, setPostDiagnosisSearch] = useState('');
  const [postDiagnosisCandidates, setPostDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  // 发送邮件弹窗状态
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailForm, setEmailForm] = useState({
    recipientEmail: '',
    subject: '',
    body: '',
    attachDocument: true,
  });
  const [emailSending, setEmailSending] = useState(false);

  // 从共享数据层加载手术记录（与 EMR 端共用同一份数据）
  // 同时从旧 key 迁移（仅当共享 key 为空时）
  useEffect(() => {
    try {
      const sharedRecords = getAllSurgeryRecords();
      if (sharedRecords.length > 0) {
        setRawRecords(sharedRecords as unknown as (SurgeryRecord & { surgery?: string; dept?: string; patientId?: string; ward?: string; bedNo?: string; patientNo?: string; gender?: string; age?: string | number; content?: string; signingDoctor?: string })[]);
        return;
      }
      const oldRaw = window.localStorage.getItem('or_surgery_records');
      if (oldRaw) {
        const oldData = JSON.parse(oldRaw);
        if (Array.isArray(oldData) && oldData.length > 0) {
          setRawRecords(oldData);
          logger.info('手术记录已从旧 key or_surgery_records 迁移到 shared_surgery_records', { count: oldData.length });
        }
      }
    } catch (e) {
      logger.warn('手术记录数据加载失败', e);
    }
    // 只在组件挂载时执行一次加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 读取已批准手术申请（从后端API）
  useEffect(() => {
    if (!showAddDialog) return;
    let cancelled = false;
    const loadApproved = async () => {
      try {
        const res = await listSurgeryRequests({ status: 'approved', page: 1, pageSize: 50 });
        if (cancelled) return;
        const mapped: SurgeryRequestSource[] = (res.items || []).map((r: HisSurgeryRequest) => ({
          id: r.id,
          patient: r.patientName,
          gender: r.patientGender || '男',
          age: r.patientAge ? Number(r.patientAge) || 0 : 0,
          dept: r.surgeryDepartment || r.department || '',
          depts: r.surgeryDepartment ? [r.surgeryDepartment] : (r.department ? [r.department] : []),
          bedNo: r.bedNo || '',
          patientNo: r.medicalRecordNo || '',
          surgeries: r.surgeryName ? [r.surgeryName] : [],
          level: r.surgeryLevel || '',
          diagnosis: r.diagnosis ? [{ key: r.diagnosis, code: '', name: r.diagnosis }] : [],
          anesthesiaType: r.anesthesiaType || '',
          anesthesiologistName: r.anesthesiologistName || '',
          doctor: r.surgeonName || '',
          status: r.status || '',
        }));
        setApprovedRequests(mapped);
      } catch (err) {
        logger.warn('加载已批准手术申请失败', err);
        setApprovedRequests([]);
      }
    };
    loadApproved();
    return () => { cancelled = true; };
  }, [showAddDialog]);

  const handleSelectRequestPatient = (item: SurgeryRequestSource) => {
    setFormData({
      ...formData,
      patient: item.patient,
      depts: item.depts && item.depts.length > 0 ? [...item.depts] : (item.dept ? [item.dept] : formData.depts),
      surgeries: item.surgeries && item.surgeries.length > 0 ? [...item.surgeries] : formData.surgeries,
      surgeon: item.doctor || formData.surgeon,
      anesthesiaType: mapCoarseAnesthesiaToFine(item.anesthesiaType) || formData.anesthesiaType,
      anesthetist: item.anesthesiologistName || formData.anesthetist,
      preDiagnosis: Array.isArray(item.diagnosis) ? [...item.diagnosis] : formData.preDiagnosis,
    });
  };

  const handleCreateCustomPatient = (keyword: string) => {
    setFormData({ ...formData, patient: keyword });
    setPatientSearch('');
  };

  // ===== 术前诊断 =====
  const handlePreDiagnosisSearch = (kw: string) => {
    setPreDiagnosisSearch(kw);
    if (!kw.trim()) {
      setPreDiagnosisCandidates([]);
      return;
    }
    const results = searchIcdGrouped(kw, { limit: 20, version: 'all' });
    setPreDiagnosisCandidates(results);
  };

  const handleAddCustomPreDiagnosis = (kw: string) => {
    const custom: DiagnosisItem = {
      key: `custom_${Date.now()}`,
      name: kw,
      code: '',
    };
    setFormData((prev) => ({ ...prev, preDiagnosis: [...prev.preDiagnosis, custom] }));
    setPreDiagnosisSearch('');
  };

  const handleTogglePreDiagnosis = (entry: GroupedIcdEntry) => {
    setFormData((prev) => {
      const exists = prev.preDiagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, preDiagnosis: prev.preDiagnosis.filter((d) => d.key !== entry.key) };
      }
      const code = entry.icd10Code || entry.icd11Code || '';
      return {
        ...prev,
        preDiagnosis: [...prev.preDiagnosis, { key: entry.key, name: entry.name, code }],
      };
    });
  };

  const handleRemovePreDiagnosis = (key: string) => {
    setFormData((prev) => ({ ...prev, preDiagnosis: prev.preDiagnosis.filter((d) => d.key !== key) }));
  };

  // ===== 术后诊断 =====
  const handlePostDiagnosisSearch = (kw: string) => {
    setPostDiagnosisSearch(kw);
    if (!kw.trim()) {
      setPostDiagnosisCandidates([]);
      return;
    }
    const results = searchIcdGrouped(kw, { limit: 20, version: 'all' });
    setPostDiagnosisCandidates(results);
  };

  const handleAddCustomPostDiagnosis = (kw: string) => {
    const custom: DiagnosisItem = {
      key: `custom_${Date.now()}`,
      name: kw,
      code: '',
    };
    setFormData((prev) => ({ ...prev, postDiagnosis: [...prev.postDiagnosis, custom] }));
    setPostDiagnosisSearch('');
  };

  const handleTogglePostDiagnosis = (entry: GroupedIcdEntry) => {
    setFormData((prev) => {
      const exists = prev.postDiagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, postDiagnosis: prev.postDiagnosis.filter((d) => d.key !== entry.key) };
      }
      const code = entry.icd10Code || entry.icd11Code || '';
      return {
        ...prev,
        postDiagnosis: [...prev.postDiagnosis, { key: entry.key, name: entry.name, code }],
      };
    });
  };

  const handleRemovePostDiagnosis = (key: string) => {
    setFormData((prev) => ({ ...prev, postDiagnosis: prev.postDiagnosis.filter((d) => d.key !== key) }));
  };

  const filtered = records.filter((r: SurgeryRecord) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search) || r.surgeries.some((s) => s.includes(search)) || r.depts.some((d) => d.includes(search));
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
      scheduled: { label: '已排程', className: 'bg-blue-100 text-blue-700' },
      ongoing: { label: '进行中', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.draft;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSignatures({ ...emptySignatures });
  };

  // ===== 查看态签名选择 =====
  const handleViewSignSelect = (
    field: 'surgeonSign' | 'anesthetistSign' | 'scrubNurseSign' | 'circulatingNurseSign',
    name: string,
  ) => {
    if (!viewItem) return;
    const updated: SurgeryRecord = { ...viewItem, [field]: name };
    setViewItem(updated);
    setRecords((prev) =>
      prev.map((item) => (item.id === viewItem.id ? updated : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((r) => r.id === viewItem.id);
      if (found) {
        saveSurgeryRecord({ ...found, [field]: name });
      }
    } catch {
      // 忽略同步失败
    }
  };

  const handleViewSignRevoke = (
    field: 'surgeonSign' | 'anesthetistSign' | 'scrubNurseSign' | 'circulatingNurseSign',
  ) => {
    if (!viewItem) return;
    const updated: SurgeryRecord = { ...viewItem, [field]: '' };
    setViewItem(updated);
    setRecords((prev) =>
      prev.map((item) => (item.id === viewItem.id ? updated : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((r) => r.id === viewItem.id);
      if (found) {
        saveSurgeryRecord({ ...found, [field]: '' });
      }
    } catch {
      // 忽略同步失败
    }
  };

  const initSignaturesFromRecord = (r: SurgeryRecord): RecordSignatures => {
    const nowIso = new Date().toISOString();
    // 主刀：优先新字段，回退到老字段 surgeonSign，再回退到 surgeon 姓名
    const surgeonSig = r.surgeonSignature ?? {
      signerName: r.surgeonSign || r.surgeon || '',
      signImageKey: r.surgeonSign || r.surgeon || '',
      signedAt: r.date ? new Date(r.date).toISOString() : nowIso,
    };
    // 麻醉：优先新字段，回退到老字段 anesthetistSign，再回退到 anesthetist 姓名
    const anesthesiologistSig = r.anesthesiologistSignature ?? {
      signerName: r.anesthetistSign || r.anesthetist || '',
      signImageKey: r.anesthetistSign || r.anesthetist || '',
      signedAt: r.date ? new Date(r.date).toISOString() : nowIso,
    };
    // 洗手护士：优先新字段，回退到老字段 scrubNurseSign，再回退到 scrubNurse 姓名
    const scrubNurseSig = r.scrubNurseSignature ?? {
      signerName: r.scrubNurseSign || r.scrubNurse || '',
      signImageKey: r.scrubNurseSign || r.scrubNurse || '',
      signedAt: r.date ? new Date(r.date).toISOString() : nowIso,
    };
    // 巡回护士：优先新字段，回退到老字段 circulatingNurseSign，再回退到 circulatingNurse 姓名
    const circulatingNurseSig = r.circulatingNurseSignature ?? {
      signerName: r.circulatingNurseSign || r.circulatingNurse || '',
      signImageKey: r.circulatingNurseSign || r.circulatingNurse || '',
      signedAt: r.date ? new Date(r.date).toISOString() : nowIso,
    };
    return {
      surgeon: surgeonSig,
      anesthesiologist: anesthesiologistSig,
      scrubNurse: scrubNurseSig,
      circulatingNurse: circulatingNurseSig,
    };
  };

  const handleAdd = () => { resetForm(); setSignatures({ ...emptySignatures }); setShowAddDialog(true); };
  const handleView = (r: SurgeryRecord) => { setViewItem(r); setShowViewDialog(true); };

  const handleDeleteClick = (r: SurgeryRecord) => {
    setDeletingRecord(r);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingRecord) return;
    setRecords((prev) => prev.filter((r) => r.id !== deletingRecord.id));
    // 同步从共享数据层删除
    try {
      deleteSurgeryRecord(deletingRecord.id);
    } catch {
      // 忽略同步失败
    }
    setDeleteConfirmOpen(false);
    setDeletingRecord(null);
    toast.success('手术记录已删除');
  };
  const handleEdit = (r: SurgeryRecord) => {
    setEditItem(r);
    setFormData({
      patient: r.patient,
      depts: r.depts && r.depts.length > 0 ? [...r.depts] : ['普通外科'],
      surgeries: r.surgeries.length > 0 ? [...r.surgeries] : [],
      surgeon: r.surgeon,
      anesthetist: r.anesthetist,
      room: r.room,
      date: r.date,
      duration: r.duration,
      status: r.status,
      anesthesiaType: r.anesthesiaType,
      process: r.process,
      preDiagnosis: r.preDiagnosis ? [...r.preDiagnosis] : [],
      postDiagnosis: r.postDiagnosis ? [...r.postDiagnosis] : [],
      surgeonSign: r.surgeonSign || '',
      anesthetistSign: r.anesthetistSign || '',
      scrubNurse: r.scrubNurse || '',
      scrubNurseSign: r.scrubNurseSign || '',
      circulatingNurse: r.circulatingNurse || '',
      circulatingNurseSign: r.circulatingNurseSign || '',
    });
    setSignatures(initSignaturesFromRecord(r));
    setShowEditDialog(true);
  };

  const handleSave = (r: SurgeryRecord) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === r.id ? { ...item, status: 'completed' } : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((s) => s.id === r.id);
      if (found) {
        saveSurgeryRecord({ ...found, status: 'completed' });
      }
    } catch {
      // 忽略同步失败
    }
    toast.success('手术记录已保存并标记为完成');
  };

  // 构建独立 HTML 字符串用于打印（含完整内联样式，避免 DOM 克隆样式丢失导致空白）
  const buildPrintHtml = (r: SurgeryRecord): string => {
    const statusText = r.status === 'completed' ? '已完成' : r.status === 'ongoing' ? '进行中' : r.status === 'scheduled' ? '已排程' : '草稿';
    const deptDisplay = r.depts && r.depts.length > 0 ? r.depts.join('、') : '—';
    const preDx = r.preDiagnosis && r.preDiagnosis.length > 0
      ? r.preDiagnosis.map((d) => d.name).join('、')
      : '无';
    const postDx = r.postDiagnosis && r.postDiagnosis.length > 0
      ? r.postDiagnosis.map((d) => d.name).join('、')
      : '无';
    const sigs = initSignaturesFromRecord(r);

    const surgeonSigSrc = sigs.surgeon.signImageKey && hasRealSignature(sigs.surgeon.signImageKey, 'doctor')
      ? getSignatureByName(sigs.surgeon.signImageKey, 'doctor')
      : '';
    const surgeonSignerName = sigs.surgeon.signerName || '';
    const surgeonSignDate = sigs.surgeon.signedAt ? formatCnDateTime(sigs.surgeon.signedAt) : '';

    const anesSigSrc = sigs.anesthesiologist.signImageKey && hasRealSignature(sigs.anesthesiologist.signImageKey, 'anesthesia')
      ? getSignatureByName(sigs.anesthesiologist.signImageKey, 'anesthesia')
      : '';
    const anesSignerName = sigs.anesthesiologist.signerName || '';
    const anesSignDate = sigs.anesthesiologist.signedAt ? formatCnDateTime(sigs.anesthesiologist.signedAt) : '';

    const scrubSigSrc = sigs.scrubNurse.signImageKey && hasRealSignature(sigs.scrubNurse.signImageKey, 'nurse')
      ? getSignatureByName(sigs.scrubNurse.signImageKey, 'nurse')
      : '';
    const scrubSignerName = sigs.scrubNurse.signerName || '';
    const scrubSignDate = sigs.scrubNurse.signedAt ? formatCnDateTime(sigs.scrubNurse.signedAt) : '';

    const circSigSrc = sigs.circulatingNurse.signImageKey && hasRealSignature(sigs.circulatingNurse.signImageKey, 'nurse')
      ? getSignatureByName(sigs.circulatingNurse.signImageKey, 'nurse')
      : '';
    const circSignerName = sigs.circulatingNurse.signerName || '';
    const circSignDate = sigs.circulatingNurse.signedAt ? formatCnDateTime(sigs.circulatingNurse.signedAt) : '';

    const surgeriesText = r.surgeries.length > 0
      ? r.surgeries.map((s, i) =>
          `<div class="surgery-item"><span class="surgery-num">${i + 1}.</span><span class="surgery-name">${s}</span></div>`
        ).join('')
      : '—';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>手术记录 - ${r.patient}</title>
<style>
  @page { size: A4; margin: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; visibility: visible !important; display: block !important; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  .print-page { position: relative; width: 100%; padding: 15mm 18mm; box-sizing: border-box; background: #fff; }
  @media print {
    .print-page { padding: 15mm 18mm !important; }
    .print-toolbar, .print-toolbar * { display: none !important; }
  }
  .patient-info { display: flex; flex-wrap: wrap; row-gap: 2px; column-gap: 0; margin: 12px 0; font-size: 14px; }
  .info-item { flex-shrink: 0; display: flex; align-items: baseline; color: #000; }
  .info-label { flex-shrink: 0; white-space: nowrap; font-weight: bold; }
  .info-value { border-bottom: 1px solid #94a3b8; display: inline-block; text-align: center; min-width: 60px; flex: 1; word-break: break-all; }
  .info-sep { flex-shrink: 0; }
  .surgery-item { display: flex; align-items: baseline; gap: 4px; line-height: 1.6; }
  .surgery-num { flex-shrink: 0; min-width: 20px; text-align: right; display: inline-block; }
  .surgery-name { flex: 1; }
  .section-group { page-break-inside: auto; break-inside: auto; }
  .section-title { font-weight: bold; font-size: 15px; margin: 12px 0 6px; border-bottom: 1px solid #000; padding-bottom: 4px; page-break-after: avoid; break-after: avoid; }
  .content-box { border: 1px solid #000; padding: 12px; min-height: 80px; white-space: pre-wrap; background: #fff; page-break-inside: auto; break-inside: auto; line-height: 1.8; }
  .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 10px; page-break-inside: avoid; break-inside: avoid; }
  .signature-col { flex: 1 1 0; min-width: 0; overflow: visible; }
  .signature-line-wrap { display: flex; align-items: flex-end; gap: 4px; }
  .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 36px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
  .signature-img { max-width: 180px; max-height: 36px; height: 36px; width: auto; object-fit: contain; opacity: 0.85; vertical-align: bottom; background: transparent; flex-shrink: 0; }
  .signature-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
  .signature-placeholder { font-family: "SimSun", "宋体", serif; font-size: 12px; color: #a0aec0; letter-spacing: 2px; }
  .signature-date-wrap { margin-top: 6px; }
  .signature-date-text { display: inline-block; white-space: nowrap; font-size: 10px; letter-spacing: 0; color: #000; padding: 0 4px; width: auto; min-height: 20px; line-height: 1.4; }
  ${DOCUMENT_HEADER_CSS}
</style></head><body>
  <div class="print-page" data-no-export-padding>
  ${buildDocumentHeaderHtml({
    emblemUrl: new URL(nailongEmblem, window.location.href).href,
    title: '手术记录',
    titleEn: 'SURGICAL RECORD',
  })}
  <div class="patient-info">
    <span class="info-item"><span class="info-label">记录编号：</span><span class="info-value" style="min-width:80px;">${r.id}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">状态：</span><span class="info-value" style="min-width:50px;">${statusText}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">患者：</span><span class="info-value" style="min-width:60px;">${r.patient}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">手术科室：</span><span class="info-value" style="min-width:80px;">${deptDisplay}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item" style="width:100%;"><span class="info-label">手术名称：</span><span class="info-value" style="text-align:left;">${surgeriesText}</span></span>
    <span class="info-item"><span class="info-label">主刀医生：</span><span class="info-value" style="min-width:60px;">${r.surgeon || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">麻醉医师：</span><span class="info-value" style="min-width:60px;">${r.anesthetist || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">麻醉方式：</span><span class="info-value" style="min-width:60px;">${r.anesthesiaType || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">洗手护士：</span><span class="info-value" style="min-width:60px;">${r.scrubNurse || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">巡回护士：</span><span class="info-value" style="min-width:60px;">${r.circulatingNurse || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">手术间：</span><span class="info-value" style="min-width:40px;">${r.room || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">手术日期：</span><span class="info-value" style="min-width:80px;">${r.date || '—'}</span></span>
    <span class="info-sep">　</span>
    <span class="info-item"><span class="info-label">手术时长：</span><span class="info-value" style="min-width:60px;">${r.duration || '—'}</span></span>
  </div>
  <div class="section-group">
    <div class="section-title">术前诊断</div>
    <div class="content-box">${preDx}</div>
  </div>
  <div class="section-group">
    <div class="section-title">术后诊断</div>
    <div class="content-box">${postDx}</div>
  </div>
  <div class="section-group">
    <div class="section-title">手术过程</div>
    <div class="content-box">${r.process || '—'}</div>
  </div>
  <div class="signature-block">
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">主刀医生签名：</span>
        <span class="signature-line">
          ${surgeonSigSrc ? `<img src="${surgeonSigSrc}" class="signature-img" alt="主刀医生签名" />` : surgeonSignerName ? `<span class="signature-name">${surgeonSignerName}</span>` : '<span class="signature-placeholder">（签名）</span>'}
        </span>
      </div>
      <div class="signature-date-wrap">
        <span class="signature-date-text">日期：${surgeonSignDate}</span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">麻醉医师签名：</span>
        <span class="signature-line">
          ${anesSigSrc ? `<img src="${anesSigSrc}" class="signature-img" alt="麻醉医师签名" />` : anesSignerName ? `<span class="signature-name">${anesSignerName}</span>` : '<span class="signature-placeholder">（签名）</span>'}
        </span>
      </div>
      <div class="signature-date-wrap">
        <span class="signature-date-text">日期：${anesSignDate}</span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">洗手护士签名：</span>
        <span class="signature-line">
          ${scrubSigSrc ? `<img src="${scrubSigSrc}" class="signature-img" alt="洗手护士签名" />` : scrubSignerName ? `<span class="signature-name">${scrubSignerName}</span>` : '<span class="signature-placeholder">（签名）</span>'}
        </span>
      </div>
      <div class="signature-date-wrap">
        <span class="signature-date-text">日期：${scrubSignDate}</span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">巡回护士签名：</span>
        <span class="signature-line">
          ${circSigSrc ? `<img src="${circSigSrc}" class="signature-img" alt="巡回护士签名" />` : circSignerName ? `<span class="signature-name">${circSignerName}</span>` : '<span class="signature-placeholder">（签名）</span>'}
        </span>
      </div>
      <div class="signature-date-wrap">
        <span class="signature-date-text">日期：${circSignDate}</span>
      </div>
    </div>
  </div>
  </div>
</body></html>
`;
  };

  // ===== 打印：取纸面 DOM 写入隐藏 iframe，@page A4 margin:20mm =====
  const handlePrint = () => {
    if (!viewItem) {
      toast.error('未找到手术记录');
      return;
    }
    const printSource = document.querySelector('.surgery-record-view-print > div') as HTMLElement | null;
    if (!printSource) {
      toast.error('打印内容未找到，请打开查看弹窗后再打印');
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.left = '-99999px';
    iframe.style.top = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    iframe.style.zIndex = '-1';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument;
    if (!iframeDoc) {
      document.body.removeChild(iframe);
      toast.error('打印初始化失败');
      return;
    }

    const clone = printSource.cloneNode(true) as HTMLElement;
    clone.style.boxShadow = 'none';
    clone.style.border = 'none';
    clone.style.margin = '0';
    clone.style.padding = '20mm';
    clone.style.width = '100%';
    clone.style.minHeight = 'auto';

    iframeDoc.open();
    iframeDoc.write(`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>手术记录_${viewItem.patient || ''}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .print-content { padding: 0; }
</style>
</head><body><div class="print-content"></div></body></html>`);
    iframeDoc.close();

    const contentContainer = iframeDoc.querySelector('.print-content');
    if (contentContainer) {
      contentContainer.appendChild(clone);
    }

    const doPrint = (): void => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // ignore
      }
    };

    const fontsReady = iframeDoc.fonts && iframeDoc.fonts.ready
      ? iframeDoc.fonts.ready
      : Promise.resolve();
    const imgs = iframeDoc.images ? Array.from(iframeDoc.images) : [];
    const imgPromises = imgs.map((img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all([fontsReady, ...imgPromises]).then(() => {
      setTimeout(doPrint, 300);
    }).catch(() => {
      setTimeout(doPrint, 300);
    });

    const onAfterPrint = (): void => {
      setTimeout(() => {
        document.body.removeChild(iframe);
        window.removeEventListener('afterprint', onAfterPrint);
      }, 500);
    };
    window.addEventListener('afterprint', onAfterPrint);
  };

  // ===== 导出图片：复用查看弹窗 DOM =====
  const handleExportImage = async () => {
    if (!viewItem) {
      toast.warning('没有可导出的手术记录');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const printEl = document.querySelector('.surgery-record-view-print > div') as HTMLElement | null;
      if (!printEl) {
        toast.error('导出图片失败：未找到内容');
        return;
      }
      const clone = printEl.cloneNode(true) as HTMLElement;
      const container = document.createElement('div');
      container.appendChild(clone);
      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.opacity = '1';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        await exportA4PagedImages(clone, { fileName: `手术记录_${viewItem.patient}` });
        toast.success('导出图片成功');
      } finally {
        if (container.parentNode) {
          container.parentNode.removeChild(container);
        }
      }
    } catch (e) {
      logger.error('手术记录导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
    }
  };

  // 打开发送邮件弹窗
  const openEmailDialog = async () => {
    if (!viewItem) return;
    const patientName = viewItem.patient || '患者';
    const recordNo = viewItem.id || '';
    const defaultSubject = `手术记录 - ${patientName} - ${recordNo}`;
    const defaultBody = `您好，${patientName}：\n\n您的手术记录已完成，现将手术信息告知如下：\n\n患者姓名：${patientName}\n手术名称：${viewItem.surgeries[0] || ''}\n手术科室：${viewItem.depts?.[0] || ''}\n主刀医生：${viewItem.surgeon || ''}\n手术日期：${viewItem.date || ''}\n\n如有疑问，请联系您的主治医生。\n\n奶龙国第一人民医院`;
    // 用患者姓名从后端查询邮箱并预填
    let defaultEmail = '';
    try {
      const result = await listPatientEmails({ page: 1, pageSize: 5, patientName });
      const match = result.items.find((item) => item.name === patientName);
      if (match?.email) {
        defaultEmail = match.email;
      }
    } catch (e) {
      logger.warn('查询患者邮箱失败', e);
    }
    setEmailForm({
      recipientEmail: defaultEmail,
      subject: defaultSubject,
      body: defaultBody,
      attachDocument: true,
    });
    setEmailDialogOpen(true);
  };

  // 发送手术记录邮件
  const handleSendEmail = async () => {
    if (!viewItem || !emailForm.recipientEmail) {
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
        const printEl = document.querySelector('.surgery-record-view-print > div') as HTMLElement;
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

      const result = await sendSurgeryRecordEmail(viewItem.id, {
        recipientEmail: emailForm.recipientEmail,
        subject: emailForm.subject || undefined,
        body: emailForm.body || undefined,
        attachDocument: emailForm.attachDocument,
        imageBase64,
        recordData: {
          patientName: viewItem.patient || '',
          surgeryName: viewItem.surgeries[0] || '',
          surgeryDate: viewItem.date || '',
          surgeon: viewItem.surgeon || '',
          department: viewItem.depts?.[0] || '',
          surgeryDepartment: viewItem.depts?.[0] || '',
          surgeonName: viewItem.surgeon || '',
          recordNo: viewItem.id,
        },
      });

      if (result.success) {
        toast.success('已提交发送，可在邮件日志查看');
        setEmailDialogOpen(false);
      } else {
        toast.error(result.error || '邮件发送失败');
      }
    } catch (e: any) {
      logger.error('发送手术记录邮件失败', e);
      const errMsg = e?.response?.data?.error?.message || e?.message || '邮件发送失败，请稍后重试';
      toast.error(errMsg);
    } finally {
      setEmailSending(false);
    }
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) { toast.error('请输入患者姓名'); return false; }
    if (!formData.surgeries.length || !formData.surgeries[0]?.trim()) { toast.error('请输入至少一个手术名称'); return false; }
    if (!formData.surgeon.trim()) { toast.error('请选择主刀医生'); return false; }
    return true;
  };

  const handleSubmitAdd = () => {
    if (!validateForm()) return;
    const newRecord: SurgeryRecord & SharedSurgeryRecord = {
      id: `SR${Date.now()}`,
      patientId: '',
      patient: formData.patient,
      gender: '',
      age: '',
      ward: '',
      bedNo: '',
      patientNo: '',
      ...formData,
      content: formData.process,
      signingDoctor: formData.surgeon,
      surgeonSignature: signatures.surgeon,
      anesthesiologistSignature: signatures.anesthesiologist,
      scrubNurseSignature: signatures.scrubNurse,
      circulatingNurseSignature: signatures.circulatingNurse,
    };
    setRecords((prev) => [...prev, newRecord as SurgeryRecord]);
    // 同步写入共享数据层（EMR 端可见）
    try {
      saveSurgeryRecord(newRecord);
    } catch {
      // 忽略同步失败
    }
    setShowAddDialog(false);
    resetForm();
    toast.success(`手术记录已创建：${formData.patient}`);
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    const updated = {
      ...editItem,
      ...formData,
      surgeonSignature: signatures.surgeon,
      anesthesiologistSignature: signatures.anesthesiologist,
      scrubNurseSignature: signatures.scrubNurse,
      circulatingNurseSignature: signatures.circulatingNurse,
    };
    setRecords((prev) => prev.map((item) => item.id === editItem.id ? updated : item));
    // 同步写入共享数据层（EMR 端可见）
    try {
      const shared = getAllSurgeryRecords();
      const existing = shared.find((r) => r.id === editItem.id);
      if (existing) {
        saveSurgeryRecord({
          ...existing,
          ...formData,
          content: formData.process,
          signingDoctor: formData.surgeon,
          surgeonSignature: signatures.surgeon,
          anesthesiologistSignature: signatures.anesthesiologist,
          scrubNurseSignature: signatures.scrubNurse,
          circulatingNurseSignature: signatures.circulatingNurse,
        });
      } else {
        saveSurgeryRecord({
          id: editItem.id,
          patientId: '',
          patient: formData.patient,
          gender: '',
          age: '',
          ward: '',
          bedNo: '',
          patientNo: '',
          ...formData,
          content: formData.process,
          signingDoctor: formData.surgeon,
          surgeonSignature: signatures.surgeon,
          anesthesiologistSignature: signatures.anesthesiologist,
          scrubNurseSignature: signatures.scrubNurse,
          circulatingNurseSignature: signatures.circulatingNurse,
        });
      }
    } catch {
      // 忽略同步失败
    }
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('手术记录已更新');
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '记录编号' },
        { key: 'patient', label: '患者' },
        { key: 'depts', label: '手术科室' },
        { key: 'surgeries', label: '手术名称' },
        { key: 'surgeon', label: '主刀医生' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'room', label: '手术间' },
        { key: 'date', label: '手术日期' },
        { key: 'duration', label: '时长' },
        { key: 'status', label: '状态' },
        { key: 'anesthesiaType', label: '麻醉方式' },
      ],
      `手术记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条手术记录`);
  };

  const stats = {
    total: records.length,
    ongoing: records.filter((r) => r.status === 'ongoing').length,
    completed: records.filter((r) => r.status === 'completed').length,
    draft: records.filter((r) => r.status === 'draft').length,
  };

  // ===== 查看/编辑态共用表格样式 =====
  const FONT_FAMILY = '"SimSun", "宋体", serif';
  const BASE_FONT_SIZE = 12.5;

  // 查看态表格样式
  const viewLabelStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    height: 36,
    width: 76,
    textAlign: 'center',
    fontWeight: 'normal',
    background: '#f7f7f7',
    fontFamily: FONT_FAMILY,
    fontSize: BASE_FONT_SIZE,
    color: '#000',
  };

  const viewValueStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    textAlign: 'left',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontFamily: FONT_FAMILY,
    fontSize: BASE_FONT_SIZE,
    color: '#000',
  };

  // 编辑态表格样式（与查看态一致，值列内嵌编辑控件）
  const editLabelStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    height: 36,
    width: 76,
    textAlign: 'center',
    fontWeight: 'normal',
    background: '#f7f7f7',
    fontFamily: FONT_FAMILY,
    fontSize: BASE_FONT_SIZE,
    color: '#000',
  };

  const editValueStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '4px 8px',
    verticalAlign: 'middle',
    textAlign: 'left',
    fontFamily: FONT_FAMILY,
    fontSize: BASE_FONT_SIZE,
    color: '#000',
  };

  // ===== 编辑弹窗：表格版式（A4 纸张 + 两列键值表格，值列嵌编辑控件）=====
  const renderEditTable = () => {
    const pageStyle: React.CSSProperties = {
      width: '210mm',
      minHeight: '297mm',
      padding: '15mm 18mm',
      margin: '0 auto',
      background: '#fff',
      border: '1px solid #cbd5e1',
      boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
      boxSizing: 'border-box',
      fontFamily: FONT_FAMILY,
      color: '#000',
      fontSize: BASE_FONT_SIZE,
      lineHeight: 1.6,
    };

    return (
      <div style={pageStyle}>
        <DocumentPrintHeader
          title="手术记录"
          titleEn="SURGICAL RECORD"
          emblemMode="measure"
        />

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: BASE_FONT_SIZE, fontFamily: FONT_FAMILY, lineHeight: 1.6, color: '#000', tableLayout: 'fixed' }}>
          <tbody>
            {/* 行1：记录编号｜状态 */}
            <tr>
              <td style={editLabelStyle}>记录编号</td>
              <td style={editValueStyle}>
                <span className="text-xs text-slate-500">{editItem?.id || '保存后自动生成'}</span>
              </td>
              <td style={editLabelStyle}>状态</td>
              <td style={editValueStyle}>
                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="scheduled">已排程</SelectItem>
                    <SelectItem value="ongoing">进行中</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                  </SelectContent>
                </Select>
              </td>
            </tr>
            {/* 行2：患者｜手术科室 */}
            <tr>
              <td style={editLabelStyle}>患者</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <SearchableSelect<SurgeryRequestSource>
                  items={approvedRequests}
                  value={formData.patient}
                  onChange={(v) => {
                    const item = Array.isArray(v) ? v[0] : v;
                    if (item && typeof item === 'object') handleSelectRequestPatient(item);
                  }}
                  searchKeys={['patient', 'patientNo', 'dept', 'surgeries']}
                  labelKey="patient"
                  valueKey="id"
                  subLabelKey="patientNo"
                  placeholder="搜索患者姓名"
                  emptyText={approvedRequests.length === 0 ? '暂无手术申请' : '无匹配患者'}
                  allowCreate
                  onCreate={handleCreateCustomPatient}
                  createText={(kw) => `手动输入：${kw}`}
                  onSearch={setPatientSearch}
                  renderItem={(item) => (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                        <User className="w-3 h-3 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium">
                          {item.patient}
                          <span className="text-[10px] text-slate-400 ml-1">{item.level || ''}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {item.dept} · {item.doctor || '-'}
                        </div>
                      </div>
                    </div>
                  )}
                />
              </td>
              <td style={editLabelStyle}>手术科室</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <DepartmentSelect
                  multiple
                  value={formData.depts}
                  onChange={(depts) => setFormData({ ...formData, depts: depts.map((d) => d.name) })}
                  placeholder="选择科室"
                  allowCreate
                />
              </td>
            </tr>
            {/* 行3：手术名称（跨列） */}
            <tr>
              <td style={{ ...editLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>手术名称</td>
              <td style={{ ...editValueStyle, verticalAlign: 'top', paddingTop: 6, overflow: 'visible' }} colSpan={3}>
                <button
                  type="button"
                  onClick={() => setSurgeryPickerOpen(true)}
                  className="w-full min-h-[32px] px-2 py-1 text-left text-xs border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
                >
                  <Search className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  {formData.surgeries.filter((s) => s.trim()).length > 0 ? (
                    <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                      {formData.surgeries.filter((s) => s.trim()).map((s, i) => (
                        <Badge key={i} variant="secondary" className="text-[11px] font-normal h-5">
                          {s}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFormData((prev) => ({
                                ...prev,
                                surgeries: prev.surgeries.filter((item) => item !== s),
                              }));
                            }}
                            className="ml-0.5 hover:text-red-600"
                            aria-label={`删除${s}`}
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs">点击选择手术名称</span>
                  )}
                </button>
              </td>
            </tr>
            {/* 行4：主刀医生｜麻醉医师 */}
            <tr>
              <td style={editLabelStyle}>主刀医生</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <DoctorSelect
                  value={formData.surgeon}
                  onChange={(d) => {
                    setFormData({ ...formData, surgeon: d.name });
                    setSignatures((prev) => ({
                      ...prev,
                      surgeon: {
                        signerName: d.name,
                        signImageKey: d.name,
                        signedAt: prev.surgeon.signedAt || (formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()),
                      },
                    }));
                  }}
                  placeholder="选择主刀医生"
                  allowCreate
                />
              </td>
              <td style={editLabelStyle}>麻醉医师</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <AnesthesiologistSelect
                  value={formData.anesthetist}
                  onChange={(a) => {
                    setFormData({ ...formData, anesthetist: a.name });
                    setSignatures((prev) => ({
                      ...prev,
                      anesthesiologist: {
                        signerName: a.name,
                        signImageKey: a.name,
                        signedAt: prev.anesthesiologist.signedAt || (formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()),
                      },
                    }));
                  }}
                  placeholder="选择麻醉医师"
                  allowCreate
                />
              </td>
            </tr>
            {/* 行4-2：洗手护士｜巡回护士 */}
            <tr>
              <td style={editLabelStyle}>洗手护士</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <NurseSelect
                  value={formData.scrubNurse}
                  onChange={(n) => {
                    setFormData({ ...formData, scrubNurse: n.name });
                    if (!formData.scrubNurseSign) {
                      setFormData((p) => ({ ...p, scrubNurseSign: n.name }));
                    }
                    setSignatures((prev) => ({
                      ...prev,
                      scrubNurse: {
                        signerName: n.name,
                        signImageKey: n.name,
                        signedAt: prev.scrubNurse.signedAt || (formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()),
                      },
                    }));
                  }}
                  placeholder="选择洗手护士"
                  allowCreate
                />
              </td>
              <td style={editLabelStyle}>巡回护士</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <NurseSelect
                  value={formData.circulatingNurse}
                  onChange={(n) => {
                    setFormData({ ...formData, circulatingNurse: n.name });
                    if (!formData.circulatingNurseSign) {
                      setFormData((p) => ({ ...p, circulatingNurseSign: n.name }));
                    }
                    setSignatures((prev) => ({
                      ...prev,
                      circulatingNurse: {
                        signerName: n.name,
                        signImageKey: n.name,
                        signedAt: prev.circulatingNurse.signedAt || (formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()),
                      },
                    }));
                  }}
                  placeholder="选择巡回护士"
                  allowCreate
                />
              </td>
            </tr>
            {/* 行5：麻醉方式｜手术间 */}
            <tr>
              <td style={editLabelStyle}>麻醉方式</td>
              <td style={{ ...editValueStyle, overflow: 'visible' }}>
                <ComboboxSelect
                  value={formData.anesthesiaType}
                  onChange={(v) => setFormData({ ...formData, anesthesiaType: v })}
                  options={ANESTHESIA_TYPES.map((t) => ({ value: t, label: t }))}
                  placeholder="选择麻醉方式"
                  searchPlaceholder="搜索麻醉方式"
                  allowCustom
                />
              </td>
              <td style={editLabelStyle}>手术间</td>
              <td style={editValueStyle}>
                <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROOMS.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
                  </SelectContent>
                </Select>
              </td>
            </tr>
            {/* 行6：手术日期｜手术时长 */}
            <tr>
              <td style={editLabelStyle}>手术日期</td>
              <td style={editValueStyle}>
                <DatePicker
                  value={formData.date}
                  onChange={(val) => setFormData({ ...formData, date: val })}
                  placeholder="请选择手术日期"
                  className="h-8 text-xs"
                />
              </td>
              <td style={editLabelStyle}>手术时长</td>
              <td style={editValueStyle}>
                <Input
                  className="h-8 text-xs"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="如：2h30min"
                />
              </td>
            </tr>
            {/* 行7：术前诊断（跨列） */}
            <tr>
              <td style={{ ...editLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术前诊断</td>
              <td style={{ ...editValueStyle, verticalAlign: 'top', paddingTop: 6, overflow: 'visible' }} colSpan={3}>
                <div className="flex flex-wrap gap-1 min-h-[28px] mb-1.5">
                  {formData.preDiagnosis.map((d: DiagnosisItem) => (
                    <Badge key={d.key} variant="secondary" className="text-[11px] font-normal h-5 gap-0.5">
                      {d.name}
                      <button
                        className="ml-0.5 hover:text-red-500"
                        onClick={() => handleRemovePreDiagnosis(d.key)}
                        aria-label={`移除${d.name}`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </Badge>
                  ))}
                  {formData.preDiagnosis.length === 0 && (
                    <span className="text-[11px] text-slate-400 px-1">未选择诊断</span>
                  )}
                </div>
                <SearchableSelect<GroupedIcdEntry>
                  items={preDiagnosisCandidates}
                  value=""
                  onChange={(v) => {
                    const item = v as GroupedIcdEntry;
                    if (item) handleTogglePreDiagnosis(item);
                  }}
                  searchKeys={['name', 'icd10Code', 'icd11Code']}
                  labelKey="name"
                  valueKey="key"
                  placeholder="搜索诊断名称或ICD编码"
                  emptyText="输入关键词搜索诊断"
                  allowCreate
                  onCreate={handleAddCustomPreDiagnosis}
                  createText={(kw) => `新增自定义：${kw}`}
                  onSearch={handlePreDiagnosisSearch}
                  renderItem={(item) => (
                    <div className="text-xs font-medium">{item.name}</div>
                  )}
                />
              </td>
            </tr>
            {/* 行8：术后诊断（跨列） */}
            <tr>
              <td style={{ ...editLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术后诊断</td>
              <td style={{ ...editValueStyle, verticalAlign: 'top', paddingTop: 6, overflow: 'visible' }} colSpan={3}>
                <div className="flex flex-wrap gap-1 min-h-[28px] mb-1.5">
                  {formData.postDiagnosis.map((d: DiagnosisItem) => (
                    <Badge key={d.key} variant="secondary" className="text-[11px] font-normal h-5 gap-0.5">
                      {d.name}
                      <button
                        className="ml-0.5 hover:text-red-500"
                        onClick={() => handleRemovePostDiagnosis(d.key)}
                        aria-label={`移除${d.name}`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </Badge>
                  ))}
                  {formData.postDiagnosis.length === 0 && (
                    <span className="text-[11px] text-slate-400 px-1">未选择诊断</span>
                  )}
                </div>
                <SearchableSelect<GroupedIcdEntry>
                  items={postDiagnosisCandidates}
                  value=""
                  onChange={(v) => {
                    const item = v as GroupedIcdEntry;
                    if (item) handleTogglePostDiagnosis(item);
                  }}
                  searchKeys={['name', 'icd10Code', 'icd11Code']}
                  labelKey="name"
                  valueKey="key"
                  placeholder="搜索诊断名称或ICD编码"
                  emptyText="输入关键词搜索诊断"
                  allowCreate
                  onCreate={handleAddCustomPostDiagnosis}
                  createText={(kw) => `新增自定义：${kw}`}
                  onSearch={handlePostDiagnosisSearch}
                  renderItem={(item) => (
                    <div className="text-xs font-medium">{item.name}</div>
                  )}
                />
              </td>
            </tr>
          </tbody>
        </table>

        {/* 手术过程 */}
        <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 6, borderBottom: '1px solid #ccc', paddingBottom: 4, color: '#000' }}>
            手术过程
          </div>
          <Textarea
            className="text-xs min-h-[120px] font-sans"
            value={formData.process}
            onChange={(e) => setFormData({ ...formData, process: e.target.value })}
            placeholder="请描述手术过程..."
            style={{ fontFamily: FONT_FAMILY, fontSize: 12.5, lineHeight: 1.8 }}
          />
        </div>

        {/* 签名区：4个 SignatureEditor 横向排列 */}
        <div style={{ marginTop: 36, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <SignatureEditor
            label="主刀医生签名"
            role="doctor"
            value={signatures.surgeon}
            onChange={(v) => {
              setSignatures((prev) => ({ ...prev, surgeon: v }));
              if (v.signerName && v.signerName !== formData.surgeon) {
                setFormData((p) => ({ ...p, surgeon: v.signerName }));
              }
            }}
            departmentFilter={formData.depts?.[0]}
            defaultDate={formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()}
          />
          <SignatureEditor
            label="麻醉医师签名"
            role="anesthesia"
            value={signatures.anesthesiologist}
            onChange={(v) => {
              setSignatures((prev) => ({ ...prev, anesthesiologist: v }));
              if (v.signerName && v.signerName !== formData.anesthetist) {
                setFormData((p) => ({ ...p, anesthetist: v.signerName }));
              }
            }}
            defaultDate={formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()}
          />
          <SignatureEditor
            label="洗手护士签名"
            role="nurse"
            value={signatures.scrubNurse}
            onChange={(v) => {
              setSignatures((prev) => ({ ...prev, scrubNurse: v }));
              if (v.signerName && v.signerName !== formData.scrubNurse) {
                setFormData((p) => ({ ...p, scrubNurse: v.signerName }));
              }
            }}
            defaultDate={formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()}
          />
          <SignatureEditor
            label="巡回护士签名"
            role="nurse"
            value={signatures.circulatingNurse}
            onChange={(v) => {
              setSignatures((prev) => ({ ...prev, circulatingNurse: v }));
              if (v.signerName && v.signerName !== formData.circulatingNurse) {
                setFormData((p) => ({ ...p, circulatingNurse: v.signerName }));
              }
            }}
            defaultDate={formData.date ? new Date(formData.date).toISOString() : new Date().toISOString()}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术记录</h1>
            <p className="text-sm text-slate-500">手术记录书写 · 手术过程记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">记录总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.ongoing}</div><div className="text-xs text-slate-500 mt-1">进行中</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已完成</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-500">{stats.draft}</div><div className="text-xs text-slate-500 mt-1">草稿</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号/手术名称" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="scheduled">已排程</SelectItem>
              <SelectItem value="ongoing">进行中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            手术记录列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录编号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>主刀医生</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>手术间</TableHead>
                <TableHead>手术日期</TableHead>
                <TableHead>时长</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-slate-400">
                    暂无手术记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r: SurgeryRecord) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {r.depts && r.depts.length > 0 ? r.depts.join('、') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">
                      <div className="space-y-0.5">
                        {r.surgeries.length > 0 ? (
                          r.surgeries.map((s, i) => (
                            <div key={i} className="leading-tight">{s}</div>
                          ))
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{r.surgeon}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.anesthetist}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.duration || '-'}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {(r.status === 'draft' || r.status === 'ongoing') && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSave(r)} aria-label="保存">
                            <Save size={14} className="text-emerald-600" />
                          </Button>
                        )}
                        {r.status === 'completed' && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看并打印">
                            <Printer size={14} className="text-slate-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteClick(r)} aria-label="删除">
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 删除确认 */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            确定要删除手术记录「{deletingRecord?.patient} - {deletingRecord?.surgeries[0] || ''}」吗？删除后无法恢复。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增 - 表格版式编辑（整页A4表格） */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-[960px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base font-medium">新增手术记录</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto overflow-x-visible p-4 flex-1 min-h-0" style={{ backgroundColor: '#f1f5f9' }}>
            {renderEditTable()}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitAdd}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看 - A4纸张风格 + 表格版式 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[960px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base font-medium flex items-center gap-2">
              手术记录详情
              {viewItem && (
                <span className="ml-2">{getStatusBadge(viewItem.status)}</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto overflow-x-visible p-6 flex-1 min-h-0" style={{ backgroundColor: '#f1f5f9' }}>
            {viewItem && (
              <div className="surgery-record-view-print flex justify-center">
                <div
                  style={{
                    width: '210mm',
                    maxWidth: '100%',
                    minHeight: '297mm',
                    padding: '15mm 18mm',
                    margin: '0 auto',
                    background: '#fff',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                    boxSizing: 'border-box',
                    fontFamily: FONT_FAMILY,
                    color: '#000',
                    fontSize: BASE_FONT_SIZE,
                    lineHeight: 1.6,
                  }}
                >
                  <DocumentPrintHeader
                    title="手术记录"
                    titleEn="SURGICAL RECORD"
                    emblemMode="measure"
                  />

                  {/* 信息表格 — 字段顺序与编辑表单保持一致 */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: BASE_FONT_SIZE, fontFamily: FONT_FAMILY, lineHeight: 1.6, color: '#000' }}>
                    <tbody>
                      <tr>
                        <td style={viewLabelStyle}>记录编号</td>
                        <td style={viewValueStyle}>{viewItem.id}</td>
                        <td style={viewLabelStyle}>状态</td>
                        <td style={viewValueStyle}>
                          {viewItem.status === 'completed' ? '已完成' : viewItem.status === 'ongoing' ? '进行中' : viewItem.status === 'scheduled' ? '已排程' : '草稿'}
                        </td>
                      </tr>
                      <tr>
                        <td style={viewLabelStyle}>患者</td>
                        <td style={viewValueStyle}>{viewItem.patient || '—'}</td>
                        <td style={viewLabelStyle}>手术科室</td>
                        <td style={viewValueStyle}>
                          {viewItem.depts && viewItem.depts.length > 0 ? viewItem.depts.join('、') : '—'}
                        </td>
                      </tr>
                      <tr>
                        <td style={viewLabelStyle}>手术名称</td>
                        <td style={{ ...viewValueStyle, minHeight: 40 }} colSpan={3}>
                          {viewItem.surgeries && viewItem.surgeries.length > 0
                            ? viewItem.surgeries.map((s: string, i: number) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 4, lineHeight: 1.6 }}>
                                  <span style={{ flexShrink: 0, minWidth: 20, textAlign: 'right' }}>{i + 1}.</span>
                                  <span style={{ flex: 1 }}>{s}</span>
                                </div>
                              ))
                            : '—'}
                        </td>
                      </tr>
                      <tr>
                        <td style={viewLabelStyle}>主刀医生</td>
                        <td style={viewValueStyle}>{viewItem.surgeon || '—'}</td>
                        <td style={viewLabelStyle}>麻醉医师</td>
                        <td style={viewValueStyle}>{viewItem.anesthetist || '—'}</td>
                      </tr>
                      <tr>
                        <td style={viewLabelStyle}>麻醉方式</td>
                        <td style={viewValueStyle}>{viewItem.anesthesiaType || '—'}</td>
                        <td style={viewLabelStyle}>手术间</td>
                        <td style={viewValueStyle}>{viewItem.room || '—'}</td>
                      </tr>
                      <tr>
                        <td style={viewLabelStyle}>手术日期</td>
                        <td style={viewValueStyle}>{viewItem.date || '—'}</td>
                        <td style={viewLabelStyle}>手术时长</td>
                        <td style={viewValueStyle}>{viewItem.duration || '—'}</td>
                      </tr>
                      <tr>
                        <td style={{ ...viewLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术前诊断</td>
                        <td style={{ ...viewValueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 8 }} colSpan={3}>
                          {(viewItem.preDiagnosis || []).length > 0
                            ? (viewItem.preDiagnosis || []).map((d: DiagnosisItem) => d.name).join('、')
                            : '无'}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...viewLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术后诊断</td>
                        <td style={{ ...viewValueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 8 }} colSpan={3}>
                          {(viewItem.postDiagnosis || []).length > 0
                            ? (viewItem.postDiagnosis || []).map((d: DiagnosisItem) => d.name).join('、')
                            : '无'}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* 手术过程 - 段落式 */}
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 6, borderBottom: '1px solid #ccc', paddingBottom: 4, color: '#000' }}>
                      手术过程
                    </div>
                    <div style={{
                      fontFamily: FONT_FAMILY,
                      fontSize: 13,
                      lineHeight: 1.9,
                      whiteSpace: 'pre-wrap',
                      textIndent: '2em',
                      minHeight: 120,
                      color: '#000',
                    }}>
                      {viewItem.process || '—'}
                    </div>
                  </div>

                  {/* 签名区：四列横排，使用新签名字段，新字段为空时从老字段回退 */}
                  <div style={{ marginTop: 36, display: 'flex', gap: 24, width: '100%', boxSizing: 'border-box' }}>
                    {(() => {
                      const viewSigs = initSignaturesFromRecord(viewItem);
                      return ([
                        { label: '主刀医生签名', sig: viewSigs.surgeon, role: 'doctor' as const },
                        { label: '麻醉医师签名', sig: viewSigs.anesthesiologist, role: 'anesthesia' as const },
                        { label: '洗手护士签名', sig: viewSigs.scrubNurse, role: 'nurse' as const },
                        { label: '巡回护士签名', sig: viewSigs.circulatingNurse, role: 'nurse' as const },
                      ] as const).map((item, idx) => {
                        const sigValue = item.sig;
                        const hasSigImg = sigValue?.signImageKey && hasRealSignature(sigValue.signImageKey, item.role);
                        const sigSrc = hasSigImg ? getSignatureByName(sigValue.signImageKey, item.role) : '';
                        const dateText = sigValue?.signedAt ? formatCnDateTime(sigValue.signedAt) : '';
                        const signerName = sigValue?.signerName || '';
                      return (
                        <div key={idx} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'visible' }}>
                          {/* 签名行：左标签 + 下划线签名区 */}
                          <div style={{ display: 'flex', alignItems: 'flex-end', minHeight: 42, width: '100%' }}>
                            <span style={{
                              flexShrink: 0,
                              whiteSpace: 'nowrap',
                              fontSize: `clamp(10px, ${BASE_FONT_SIZE}px, 16px)`,
                              color: '#000',
                              fontFamily: FONT_FAMILY,
                              paddingRight: 6,
                            }}>
                              {item.label}：
                            </span>
                            <div style={{
                              flex: '1 1 auto',
                              minWidth: 0,
                              height: 42,
                              borderBottom: '1px solid #000',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'visible',
                            }}>
                              {sigSrc ? (
                                <Image
                                  src={sigSrc}
                                  alt={`${signerName || ''}签名`}
                                  style={{ height: 38, width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }}
                                />
                              ) : signerName ? (
                                <span style={{ fontFamily: '"KaiTi", "楷体", "STKaiti", serif', fontSize: 16, color: '#000' }}>
                                  {signerName}
                                </span>
                              ) : (
                                <span style={{ fontSize: 11, color: '#a0aec0' }}>（签名）</span>
                              )}
                            </div>
                          </div>
                          {/* 日期行：左「日期：」 + 右日期值，两端对齐 */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{
                              fontSize: 'clamp(10px, 11px, 14px)',
                              color: '#000',
                              fontFamily: FONT_FAMILY,
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}>
                              日期：
                            </span>
                            <span style={{
                              fontSize: 'clamp(10px, 11px, 14px)',
                              color: '#000',
                              fontFamily: FONT_FAMILY,
                              whiteSpace: 'nowrap',
                            }}>
                              {dateText}
                            </span>
                          </div>
                        </div>
                      );
                      });
                    })()}
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={openEmailDialog} className="btn-nowrap">
              <Mail className="w-4 h-4 mr-1" /> 发送到患者邮箱
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 发送邮件对话框 */}
      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>发送手术记录邮件</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="sr-email-recipient">收件人邮箱 *</Label>
              <Input
                id="sr-email-recipient"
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
              <Label htmlFor="sr-email-subject">主题</Label>
              <Input
                id="sr-email-subject"
                placeholder="邮件主题"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sr-email-body">正文</Label>
              <Textarea
                id="sr-email-body"
                placeholder="邮件正文"
                value={emailForm.body}
                onChange={(e) => setEmailForm({ ...emailForm, body: e.target.value })}
                rows={8}
                className="resize-y"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="sr-email-attach"
                checked={emailForm.attachDocument}
                onCheckedChange={(checked) =>
                  setEmailForm({ ...emailForm, attachDocument: Boolean(checked) })
                }
              />
              <label
                htmlFor="sr-email-attach"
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

      {/* 编辑 - 表格版式编辑（整页A4表格） */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-[960px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base font-medium">编辑手术记录</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto overflow-x-visible p-4 flex-1 min-h-0" style={{ backgroundColor: '#f1f5f9' }}>
            {renderEditTable()}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setEditItem(null); }}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const names = items.map((it) => it.name).filter(Boolean);
          if (names.length > 0) {
            setFormData((prev) => ({ ...prev, surgeries: names }));
          }
        }}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
