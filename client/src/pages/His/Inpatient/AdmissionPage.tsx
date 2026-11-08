import { useEffect, useState, useMemo, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserRound,
  BedDouble,
  ClipboardList,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileText,
  CalendarDays,
  Stethoscope,
  Search,
  AlertCircle,
  Printer,
  Trash2,
  Download,
  Image as ImageIcon,
  X,
  Pencil,
  Mail,
} from 'lucide-react';
import * as api from '@client/src/api';
import * as hisApi from '@client/src/api/his';
import * as clinicApi from '@client/src/api/clinic';
import type { ClinicRecord, HisDepartment, HisBed } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { DoctorSelect, PatientSelect, BedSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import type { BedItem } from '@client/src/data/beds';
import { GENDER_OPTIONS, type Patient } from '@client/src/data/patients';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { mergeWithExtraDepts } from '@client/src/data/departments-extra';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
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
import HospitalCertificatePrint, { buildHospitalCertHtml } from '@client/src/components/HospitalCertificatePrint';
import SendEmailDialog, { type EmailAttachmentItem } from '@client/src/components/SendEmailDialog';
import { buildAdmissionCertEmailData } from '@client/src/hooks/useSendEmail';
import '@client/src/components/a4-stacking.css';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import { getDiagnosisWithIcdDisplay } from '@client/src/data/clinic';
import { generateWardName } from '@client/src/utils/ward-name';
import { exportHospitalCertificateToDocx } from '@client/src/utils/export-hospital-certificate-docx';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  printFromDom,
  exportImageFromDom,
} from '@client/src/utils/print-pipeline';
import { Image } from '@client/src/components/ui/image';
import type { HisAdmissionRequest, HisInpatient, HospitalCertificate } from '@shared/api.interface';

const ADMISSION_SOURCE_OPTIONS = [
  '门诊',
  '急诊',
  '转院',
  '其他医疗机构转入',
  '其他',
] as const;

// 住院证本地存储 key，与门诊工作站共享，实现数据流通
const ADMISSION_CERT_STORAGE_KEY = 'his_admission_certificates';
// 转住院待入院列表 key（门诊开转住院医嘱后写入，入院登记页读取）
const PENDING_ADMISSION_KEY = 'his_pending_admissions';

// 住院证数据结构（与门诊端一致，用于跨页面数据流通）
interface AdmissionCertificate {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  diagnosis: string;
  targetDepartment: string;
  targetDeptId?: string;
  targetWard?: string;
  admissionDate: string;
  doctorName: string;
  doctorId?: string;
  createdAt: string;
  status: 'pending' | 'admitted' | 'cancelled';
  campus?: string;
  admissionReason?: string;
  doctorSuggestion?: string;
}

// 转住院待入院记录（来自门诊转住院医嘱）
interface PendingAdmissionRecord {
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  fromDepartment: string;
  fromDoctor: string;
  diagnosis: string;
  createdAt: string;
  status: 'pending' | 'admitted';
}

export default function AdmissionPage() {
  const navigate = useNavigate();
  const { profile } = useDoctorProfile();
  const [searchParams] = useSearchParams();
  const bedIdParam = searchParams.get('bedId');
  const deptIdParam = searchParams.get('deptId');
  // 住院证页内 A4 预览模式（替代原 Dialog 预览）
  const [certPreviewOpen, setCertPreviewOpen] = useState(false);
  const certPrintRef = useRef<HTMLDivElement>(null);

  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [outpatientDepts, setOutpatientDepts] = useState<HisDepartment[]>([]);
  const [clinicRecords, setClinicRecords] = useState<ClinicRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);

  const [selectedDeptId, setSelectedDeptId] = useState(deptIdParam || '');
  const [selectedWard, setSelectedWard] = useState('');
  const [wardOptions, setWardOptions] = useState<{ id: string; name: string; totalBeds: number; availableBeds: number }[]>([]);
  const [selectedBedId, setSelectedBedId] = useState(bedIdParam || '');
  const [selectedBed, setSelectedBed] = useState<BedItem | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<ClinicRecord | null>(null);
  const [outpatientDeptId, setOutpatientDeptId] = useState('');
  const [patientSearchValue, setPatientSearchValue] = useState('');
  const [includeInpatients, setIncludeInpatients] = useState(true);

  const [diagnosis, setDiagnosis] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');

  /**
   * 将原始诊断字符串（可能用分隔符连在一起）规范化为带编号的逐行列表
   * 支持分隔符：； ; 、 , ， \n 以及 1. / 2. 等已有编号
   * 同时做去重、去除空白、长度截断（数据库 diagnosis 字段为 varchar(500)）
   * @returns 规范化后的诊断字符串（带编号，每行一条），类型始终为 string
   */
  const normalizeDiagnosisToList = (raw: string): string => {
    if (!raw?.trim()) return '';
    // 先按换行拆分
    let parts = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    // 再按常见分隔符拆分每一行（注意：不按逗号拆分，避免带逗号的完整诊断名被误拆）
    parts = parts.flatMap((p) =>
      p.split(/[；;、]/).map((s) => s.trim()).filter(Boolean)
    );
    // 去掉已有的行首编号
    parts = parts.map((p) => p.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
    // 去重（保持顺序，忽略大小写、首尾空白和疑似前缀）
    const seen = new Set<string>();
    const unique = parts.filter((p) => {
      const normalized = p.replace(/^疑似：/, '').trim().toLowerCase();
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
    if (unique.length === 0) return '';

    // 单条或多条都格式化为编号列表
    const formatted = unique.length === 1
      ? `1. ${unique[0]}`
      : unique.map((p, i) => `${i + 1}. ${p}`).join('\n');

    // 数据库 diagnosis 字段为 varchar(500)，超长会导致数据库错误
    // 超长时截断到 497 字符加 "..." 后缀，确保提交成功
    if (formatted.length > 500) {
      logger.warn('诊断内容超过 500 字符，已截断', { length: formatted.length });
      return formatted.slice(0, 497) + '...';
    }
    return formatted;
  };

  /**
   * 最终诊断去重与类型收敛：确保传给后端的 diagnosis 为纯字符串
   * 后端 varchar(500)，此处做最终校验和去重，防止任何来源的重复诊断进入后端
   */
  const finalizeDiagnosisForSubmit = (raw: unknown): { value: string; error?: string } => {
    // 强制收敛为字符串：兼容 array、null、undefined 等异常输入
    let str = '';
    if (Array.isArray(raw)) {
      str = raw
        .map((item) => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            return String(obj.displayName || obj.customName || obj.diseaseKey || obj.name || '');
          }
          return String(item ?? '');
        })
        .filter(Boolean)
        .join('\n');
    } else if (typeof raw === 'string') {
      str = raw;
    } else if (raw != null) {
      str = String(raw);
    }
    if (!str.trim()) return { value: '', error: '请填写入院诊断' };
    // 最终再做一次规范化（去重 + 格式化 + 长度检查）
    const normalized = normalizeDiagnosisToList(str);
    if (!normalized) return { value: '', error: '请填写入院诊断' };
    if (normalized.length > 500) {
      return { value: normalized, error: `入院诊断内容过长（${normalized.length} 字符），请精简至 500 字符以内` };
    }
    return { value: normalized };
  };

  /**
   * 将诊断列表字符串压缩为单行（用顿号分隔），用于表格等紧凑展示
   */
  const formatDiagnosisCompact = (text: string): string => {
    if (!text?.trim()) return '-';
    const lines = text.split('\n').map((s) => s.trim()).filter(Boolean);
    return lines.map((l) => l.replace(/^\d+\.\s*/, '')).join('、');
  };

  /**
   * 住院证诊断格式化：多条用"； "分隔，连续呈现，去编号和去重
   */
  const formatDiagnosisForCert = (raw?: string): string => {
    if (!raw?.trim()) return '';
    let parts = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    parts = parts.flatMap((p) =>
      p.split(/[；;、]/).map((s) => s.trim()).filter(Boolean)
    );
    parts = parts.map((p) => p.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
    const seen = new Set<string>();
    const unique = parts.filter((p) => {
      const key = p.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return unique.join('； ');
  };

  // 性别编辑状态
  const [genderValue, setGenderValue] = useState<string>('');
  const [genderCustom, setGenderCustom] = useState<string>('');
  const [patientAge, setPatientAge] = useState<string>('');
  const isGenderOther = genderValue === '其他';
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [nursingGrade, setNursingGrade] = useState('二级');
  const [admissionSource, setAdmissionSource] = useState('门诊');
  const [deposit, setDeposit] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bedError, setBedError] = useState('');

  // ========== 住院证相关状态 ==========
  // 待入院住院证列表（localStorage 降级）
  const [pendingCerts, setPendingCerts] = useState<AdmissionCertificate[]>([]);
  // 后端入院申请列表
  const [admissionRequests, setAdmissionRequests] = useState<HisAdmissionRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestKeyword, setRequestKeyword] = useState('');
  // 待入院列表折叠状态（默认展开）
  const [certListCollapsed, setCertListCollapsed] = useState(false);
  // 当前办理入院的住院证 ID（用于保存成功后更新状态）
  const [activeCertId, setActiveCertId] = useState<string | null>(null);
  // 当前激活 tab
  const [activeTab, setActiveTab] = useState('pending');

  // 住院证预览数据
  const [printCertData, setPrintCertData] = useState<HospitalCertificate | null>(null);
  const [certStamped, setCertStamped] = useState(false);
  // 邮件对话框
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailPreparing, setEmailPreparing] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailHtml, setEmailHtml] = useState('');
  const [emailDocPreviewHtml, setEmailDocPreviewHtml] = useState('');
  const [emailAttachments, setEmailAttachments] = useState<EmailAttachmentItem[]>([]);
  const [emailPatientName, setEmailPatientName] = useState('');
  const [emailRecordNo, setEmailRecordNo] = useState('');
  // 住院证编辑弹窗
  const [certEditOpen, setCertEditOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<AdmissionCertificate | null>(null);
  const [certEditForm, setCertEditForm] = useState({
    diagnosis: '',
    targetDepartment: '',
    targetWard: '',
    admissionReason: '',
    doctorSuggestion: '',
    doctorName: '',
  });
  const [certEditSaving, setCertEditSaving] = useState(false);
  // 住院证删除确认弹窗
  const [certDeleteOpen, setCertDeleteOpen] = useState(false);
  const [deletingCert, setDeletingCert] = useState<AdmissionCertificate | null>(null);
  const [certDeleting, setCertDeleting] = useState(false);

  // ========== 转住院待入院列表 ==========
  const [pendingTransfers, setPendingTransfers] = useState<PendingAdmissionRecord[]>([]);
  // 当前办理入院的转住院记录标识（patientId）
  const [activeTransferPatientId, setActiveTransferPatientId] = useState<string | null>(null);

  /**
   * 删除本地住院证
   * 1. 若 id 为 UUID 格式，先尝试调用后端删除接口（失败不阻塞）
   * 2. 从 localStorage 移除对应记录
   * 3. 更新 pendingCerts 状态
   */
  const handleDeleteCertificate = async (cert: AdmissionCertificate) => {
    setDeletingCert(cert);
    setCertDeleteOpen(true);
  };

  const handleDeleteCertConfirm = async () => {
    if (!deletingCert) return;
    const certId = deletingCert.id;
    setCertDeleting(true);
    try {
      // UUID 格式才尝试后端删除（失败不阻塞本地删除）
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(certId);
      if (isUuid) {
        try {
          await hisApi.deleteHospitalCertificate(certId);
        } catch (e: unknown) {
          logger.warn('后端删除住院证失败，继续本地删除', e);
        }
      }
      // 从 localStorage 移除
      try {
        const all: AdmissionCertificate[] = JSON.parse(
          localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
        );
        const remaining = all.filter((c) => c.id !== certId);
        localStorage.setItem(ADMISSION_CERT_STORAGE_KEY, JSON.stringify(remaining));
      } catch (e: unknown) {
        logger.error('更新 localStorage 住院证失败', e);
      }
      // 更新状态
      setPendingCerts((prev) => prev.filter((c) => c.id !== certId));
      toast.success('住院证已删除');
      setCertDeleteOpen(false);
      setDeletingCert(null);
    } catch (e: unknown) {
      logger.error('删除住院证失败', e);
      toast.error('删除失败，请稍后重试');
    } finally {
      setCertDeleting(false);
    }
  };

  /**
   * 从 localStorage 加载待入院住院证列表
   * 每次打开页面时读取，仅显示 status = 'pending' 的住院证
   */
  const loadPendingCertificates = () => {
    try {
      const all: AdmissionCertificate[] = JSON.parse(
        localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
      );
      const pending = all.filter((c) => c.status === 'pending');
      setPendingCerts(pending);
    } catch (e: unknown) {
      logger.error('加载住院证列表失败', e);
      setPendingCerts([]);
    }
  };

  /**
   * 从 localStorage 加载转住院待入院列表
   * 读取 his_pending_admissions，仅显示 status = 'pending' 的记录
   */
  const loadPendingTransfers = () => {
    try {
      const all: PendingAdmissionRecord[] = JSON.parse(
        localStorage.getItem(PENDING_ADMISSION_KEY) || '[]'
      );
      const pending = all.filter((r) => r.status === 'pending');
      setPendingTransfers(pending);
    } catch (e: unknown) {
      logger.error('加载转住院待入院列表失败', e);
      setPendingTransfers([]);
    }
  };

  /**
   * 更新转住院待入院记录状态
   */
  const updateTransferStatus = (patientId: string, status: 'pending' | 'admitted') => {
    try {
      const all: PendingAdmissionRecord[] = JSON.parse(
        localStorage.getItem(PENDING_ADMISSION_KEY) || '[]'
      );
      const updated = all.map((r) =>
        r.patientId === patientId && r.status === 'pending' ? { ...r, status } : r
      );
      localStorage.setItem(PENDING_ADMISSION_KEY, JSON.stringify(updated));
      setPendingTransfers(updated.filter((r) => r.status === 'pending'));
    } catch (e: unknown) {
      logger.error('更新转住院状态失败', e);
    }
  };

  /**
   * 从后端加载待入院申请列表
   */
  const loadAdmissionRequests = async () => {
    try {
      setRequestsLoading(true);
      const res = await hisApi.listAdmissionRequests({
        status: 'pending',
        keyword: requestKeyword || undefined,
        page: 1,
        pageSize: 50,
      });
      setAdmissionRequests(res.items || []);
    } catch (e: unknown) {
      logger.error('加载入院申请列表失败', e);
      setAdmissionRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  };

  // 页面加载时读取待入院住院证 + 后端入院申请 + 转住院待入院 + 在院患者
  useEffect(() => {
    loadPendingCertificates();
    loadPendingTransfers();
    void loadAdmissionRequests();
    // 加载在院患者（用于患者搜索包含在院选项）
    const loadInpatients = async () => {
      try {
        const res = await hisApi.listInpatients({ page: 1, pageSize: 100, status: 'admitted' }).catch(() => ({ items: [], total: 0 }));
        setInpatients(res.items || []);
      } catch (e: unknown) {
        logger.error('加载在院患者失败', e);
      }
    };
    void loadInpatients();
  }, []);

  // 搜索关键词变化时重新加载
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAdmissionRequests();
    }, 300);
    return () => clearTimeout(timer);
  }, [requestKeyword]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [depts, outDepts] = await Promise.all([
          api.his.listDepartments(),
          api.his.listDepartments(),
        ]);
        setDepartments(mergeWithExtraDepts(depts));
         setOutpatientDepts(mergeWithExtraDepts(outDepts));

        if (deptIdParam) {
          setSelectedDeptId(deptIdParam);
        }
      } catch (e: unknown) {
        logger.error('加载科室列表失败', e);
        setError('加载科室列表失败');
      } finally {
        setLoading(false);
      }
    };
     void load();
   }, [deptIdParam]);

  // 从 URL 参数读取患者信息并预填（从床位管理「安排入院」跳转过来时）
  useEffect(() => {
     const patientNameParam = searchParams.get('patientName');
     const genderParam = searchParams.get('gender');
     const ageParam = searchParams.get('age');
     const patientIdParam = searchParams.get('patientId');
     const patientNoParam = searchParams.get('patientNo');
     if (!patientNameParam) return;
     // 构造一个伪 ClinicRecord 用于患者信息展示
     const pseudoRecord: ClinicRecord = {
       id: patientIdParam || `url_patient_${Date.now()}`,
       recordNo: patientNoParam || '',
       patientName: patientNameParam,
       gender: genderParam || '男',
       age: ageParam || '',
       phone: '',
       department: '',
       departments: [],
       visitDate: new Date().toISOString(),
       chiefComplaint: '',
       presentIllness: '',
       pastHistory: '',
       personalHistory: '',
       familyHistory: '',
       physicalExam: {
         consciousness: [],
         orientation: [],
         perception: [],
         thinking: [],
         emotion: [],
         cognition: [],
         behavior: [],
         general: '',
         notes: '',
       },
       auxiliaryExam: '',
       diagnoses: [],
       treatmentPlan: [],
       nonDrugTreatment: '',
       healthEducation: '',
       prescriptions: [],
       doctorName: '',
       signatureHidden: [],
       userId: '',
       createdAt: new Date().toISOString(),
       updatedAt: new Date().toISOString(),
     };
     setSelectedRecord(pseudoRecord);
     const g = genderParam || '男';
     if ((GENDER_OPTIONS as readonly string[]).includes(g)) {
       setGenderValue(g);
       setGenderCustom('');
     } else {
       setGenderValue('其他');
       setGenderCustom(g);
     }
     setPatientSearchValue(patientIdParam || patientNameParam);
     setActiveCertId(null);
   }, [searchParams]);

  // 科室变化时生成对应病区列表（每临床科室 5 个病区）
  useEffect(() => {
    const deptName = departments.find((d) => d.id === selectedDeptId)?.name;
    if (deptName) {
      const wards: { id: string; name: string; totalBeds: number; availableBeds: number }[] = [];
      for (let i = 1; i <= 5; i++) {
        const wardName = generateWardName(deptName, i);
        wards.push({
          id: `${deptName}-${i}`,
          name: wardName,
          totalBeds: 100,
          availableBeds: 90 + Math.floor(Math.random() * 10),
        });
      }
      setWardOptions(wards);
    } else {
      setWardOptions([]);
      setSelectedWard('');
    }
  }, [selectedDeptId, departments]);

  useEffect(() => {
    if (!selectedDeptId) {
      setBeds([]);
      return;
    }
    const load = async () => {
      try {
        // 同时拉取空闲和已预约床位（都可选）
        const [emptyRes, reservedRes] = await Promise.all([
          api.his.listBeds({ deptId: selectedDeptId, status: 'empty', pageSize: 500 }),
          api.his.listBeds({ deptId: selectedDeptId, status: 'reserved', pageSize: 500 }),
        ]);
        let bedList: HisBed[] = [...emptyRes.items, ...reservedRes.items];
        // 按所选病区过滤床位
        if (selectedWard) {
          bedList = bedList.filter((b) => b.ward === selectedWard);
        }
        // 合并 localStorage 缓存的床位状态（双保险）
        try {
          const cachedStr = localStorage.getItem('his_bed_status_cache');
          if (cachedStr) {
            const cache: Record<string, { status: string; reservedAt: string }> = JSON.parse(cachedStr);
            bedList = bedList.map((bed) => {
              if (cache[bed.id]) {
                return { ...bed, status: cache[bed.id].status as HisBed['status'] };
              }
              return bed;
            });
          }
        } catch {
          // localStorage 解析失败忽略
        }
        setBeds(bedList);
        setBedError('');
        if (!bedIdParam) {
          setSelectedBedId('');
        } else if (!bedList.find((b) => b.id === bedIdParam)) {
          setSelectedBedId('');
          setSelectedBed(null);
        }
      } catch (e: unknown) {
        logger.error('加载床位列表失败', e);
        setBedError('床位列表加载失败，请稍后重试');
        setBeds([]);
      }
    };
    void load();
  }, [selectedDeptId, bedIdParam, selectedWard]);

  useEffect(() => {
    if (!outpatientDeptId) {
      setClinicRecords([]);
      return;
    }
    const load = async () => {
      try {
        setRecordsLoading(true);
        const res = await clinicApi.adminListClinicRecords({
          page: 1,
          pageSize: 50,
          department: outpatientDeptId,
        });
        setClinicRecords(res.items);
      } catch (e: unknown) {
        logger.error('加载门诊患者失败', e);
        setClinicRecords([]);
      } finally {
        setRecordsLoading(false);
      }
    };
    void load();
  }, [outpatientDeptId]);

  const handleSelectPatient = (record: ClinicRecord) => {
    setSelectedRecord(record);
    setPatientAge(record.age || '');
    if (record.diagnoses && record.diagnoses.length > 0) {
      const diagText = record.diagnoses
        .map((d) => getDiagnosisWithIcdDisplay(d))
        .join('、');
      setDiagnosis(normalizeDiagnosisToList(diagText));
    }
    setAdmissionReason(record.chiefComplaint || '');
    // 同步性别：匹配预设选项则选中对应项，否则归为"其他"并填入自定义值
    const g = record.gender || '男';
    if ((GENDER_OPTIONS as readonly string[]).includes(g)) {
      setGenderValue(g);
      setGenderCustom('');
    } else {
      setGenderValue('其他');
      setGenderCustom(g);
    }
    if (record.department) {
      const matchedDept = departments.find(
        (d) => d.name === record.department || d.name.includes(record.department) || record.department.includes(d.name)
      );
      if (matchedDept) {
        setSelectedDeptId(matchedDept.id);
      }
    }
    setActiveCertId(null);
  };

  const bedItems = useMemo<BedItem[]>(() => {
    return beds.map((b) => ({
      id: b.id,
      bedNo: b.bedNo,
      department: b.deptName || '',
      ward: b.ward || '',
      roomNo: b.roomNo || '',
      bedType: b.bedType,
      status: b.status,
      price: 0,
    }));
  }, [beds]);

  const allPatients = useMemo<Patient[]>(() => {
    const fromRecords = clinicRecords.map((r) => ({
      id: r.id,
      patientNo: r.recordNo,
      name: r.patientName,
      gender: (r.gender as '男' | '女' | '其他') || '男',
      age: r.age ? Number(r.age) : 0,
      phone: r.phone || '',
      idCard: '',
      address: '',
      department: r.department || '',
      bedNo: '',
      patientType: '门诊' as const,
      diagnosis: r.diagnoses?.map((d) => getDiagnosisWithIcdDisplay(d)).join('、') || '',
    }));
    // 加入转住院待入院患者
    const fromTransfers = pendingTransfers.map((r) => ({
      id: `transfer_${r.patientId}`,
      patientNo: `ZZY${r.patientId.slice(-6).toUpperCase()}`,
      name: r.patientName,
      gender: (r.gender as '男' | '女' | '其他') || '男',
      age: r.age,
      phone: '',
      idCard: '',
      address: '',
      department: r.fromDepartment,
      bedNo: '',
      patientType: '门诊' as const,
      diagnosis: r.diagnosis,
    }));
    // 种子患者（保证去重后有默认结果）
    const seen = new Set<string>();
    const result: Patient[] = [];
    const addUnique = (p: Patient) => {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        result.push(p);
      }
    };
    // 在院患者（可选包含）
    if (includeInpatients) {
      inpatients.forEach((ip) => {
        addUnique({
          id: ip.id,
          patientNo: ip.inpatientNo || ip.id,
          name: ip.patientName,
          gender: (ip.gender as '男' | '女' | '其他') || '男',
          age: ip.age ? Number(ip.age) : 0,
          phone: '',
          idCard: '',
          address: '',
          department: ip.currentDeptName || ip.admittingDeptName || '',
          bedNo: ip.bedNo || '',
          patientType: '住院' as const,
          diagnosis: ip.diagnosis || '',
        });
      });
    }
    fromTransfers.forEach(addUnique);
    fromRecords.forEach(addUnique);
    return result;
  }, [clinicRecords, pendingTransfers, inpatients, includeInpatients]);

  const handlePatientSelectChange = (patient: Patient) => {
    const record = clinicRecords.find((r) => r.id === patient.id);
    if (record) {
      handleSelectPatient(record);
      return;
    }
    // 转住院待入院患者：直接走办理入院流程
    if (patient.id.startsWith('transfer_')) {
      const patientId = patient.id.replace('transfer_', '');
      const transferRecord = pendingTransfers.find((r) => r.patientId === patientId);
      if (transferRecord) {
        handleAdmitFromTransfer(transferRecord);
        setPatientSearchValue(patient.id);
        return;
      }
    }
    const pseudoRecord: ClinicRecord = {
      id: `patient_${patient.id}`,
      recordNo: patient.id.startsWith('custom_') ? '自定义' : patient.id,
      patientName: patient.name,
      gender: patient.gender || '男',
        age: String(patient.age || ''),
      phone: '',
      department: patient.department || '',
      departments: patient.department ? [patient.department] : [],
      visitDate: new Date().toISOString(),
      chiefComplaint: '',
      presentIllness: '',
      pastHistory: '',
      personalHistory: '',
      familyHistory: '',
      physicalExam: {
        consciousness: [],
        orientation: [],
        perception: [],
        thinking: [],
        emotion: [],
        cognition: [],
        behavior: [],
        general: '',
        notes: '',
      },
      auxiliaryExam: '',
      diagnoses: [],
      treatmentPlan: [],
      nonDrugTreatment: '',
      healthEducation: '',
      prescriptions: [],
      doctorName: '',
      signatureHidden: [],
      userId: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSelectedRecord(pseudoRecord);
    setPatientAge(String(patient.age || ''));
    if (patient.diagnosis) {
      setDiagnosis(normalizeDiagnosisToList(patient.diagnosis));
    }
    const g = patient.gender || '男';
    if ((GENDER_OPTIONS as readonly string[]).includes(g)) {
      setGenderValue(g);
      setGenderCustom('');
    } else {
      setGenderValue('其他');
      setGenderCustom(g);
    }
    if (patient.department) {
      const matchedDept = departments.find(
        (d) => d.name === patient.department || d.name.includes(patient.department) || patient.department.includes(d.name)
      );
      if (matchedDept) {
        setSelectedDeptId(matchedDept.id);
        // 科室变更后清空病区和床位，逐级选择
        setSelectedWard('');
        setSelectedBedId('');
        setSelectedBed(null);
        if (patient.bedNo) {
          const matchedBed = beds.find(
            (b) => b.bedNo === patient.bedNo || b.bedNo.includes(patient.bedNo) || patient.bedNo.includes(b.bedNo)
          );
          if (matchedBed) {
            setSelectedBedId(matchedBed.id);
            setSelectedBed({
              id: matchedBed.id,
              bedNo: matchedBed.bedNo,
              department: matchedBed.deptName || '',
              ward: matchedBed.ward || '',
              roomNo: matchedBed.roomNo || '',
              bedType: matchedBed.bedType,
              status: matchedBed.status,
              price: 0,
            });
          }
        }
      }
    }
    setPatientSearchValue(patient.id);
    setActiveCertId(null);
  };

  const handleBedChange = (bed: BedItem) => {
    setSelectedBed(bed);
    setSelectedBedId(bed.id);
    // 选择床位后自动同步病区
    if (bed.ward) {
      setSelectedWard(bed.ward);
    }
  };

  /**
   * 从住院证办理入院：自动填充表单
   *
   * 数据流转：
   * 1. 根据住院证中的目标科室名称，在科室列表中查找匹配的科室 ID
   * 2. 构造一个简化的 ClinicRecord 对象用于表单展示
   * 3. 自动填充：姓名、性别、年龄、诊断、入院科室、入院原因
   * 4. 记录 activeCertId，待保存成功后更新住院证状态
   */
  const handleAdmitFromCertificate = (cert: AdmissionCertificate) => {
    // 按科室名称匹配科室 ID（住院证保存的是科室名称，这里反向查找）
    const matchedDept = departments.find(
      (d) => d.name === cert.targetDepartment
    );
    if (matchedDept) {
      setSelectedDeptId(matchedDept.id);
    } else {
      setSelectedDeptId('');
    }
    // 同步住院证的预约病区
    setSelectedWard(cert.targetWard || '');

    // 构造一个伪 ClinicRecord 用于患者信息展示
    // 住院证数据来源为门诊，部分字段缺失时用默认值填充
    const pseudoRecord: ClinicRecord = {
      id: `cert_${cert.id}`,
      recordNo: `ZZ${cert.id.slice(-8).toUpperCase()}`,
      patientName: cert.patientName,
      gender: cert.gender,
      age: String(cert.age),
      phone: '',
      department: cert.targetDepartment,
      departments: [cert.targetDepartment],
      visitDate: cert.createdAt,
      chiefComplaint: cert.admissionReason || '',
      presentIllness: '',
      pastHistory: '',
      personalHistory: '',
      familyHistory: '',
      physicalExam: {
        consciousness: [],
        orientation: [],
        perception: [],
        thinking: [],
        emotion: [],
        cognition: [],
        behavior: [],
        general: '',
        notes: '',
      },
      auxiliaryExam: '',
      diagnoses: cert.diagnosis
        ? [{ diseaseKey: '', displayName: cert.diagnosis }]
        : [],
      treatmentPlan: [],
      nonDrugTreatment: '',
      healthEducation: '',
      prescriptions: [],
      doctorName: cert.doctorName,
      signatureHidden: [],
      userId: '',
      createdAt: cert.createdAt,
      updatedAt: cert.createdAt,
    };

    setSelectedRecord(pseudoRecord);
    setPatientAge(String(cert.age) || '');
    setDiagnosis(normalizeDiagnosisToList(cert.diagnosis || ''));
    setAdmissionReason(cert.admissionReason || '');
    const g = cert.gender || '男';
    if ((GENDER_OPTIONS as readonly string[]).includes(g)) {
      setGenderValue(g);
      setGenderCustom('');
    } else {
      setGenderValue('其他');
      setGenderCustom(g);
    }
    setActiveCertId(cert.id);

    // 滚动到入院表单区域，提升操作体验
    const formEl = document.getElementById('admission-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /**
   * 从转住院待入院记录办理入院：自动填充表单
   */
  const handleAdmitFromTransfer = (record: PendingAdmissionRecord) => {
    // 匹配科室
    const matchedDept = departments.find(
      (d) => d.name === record.fromDepartment || d.name.includes(record.fromDepartment)
    );
    if (matchedDept) {
      setSelectedDeptId(matchedDept.id);
    } else {
      setSelectedDeptId('');
    }

    const pseudoRecord: ClinicRecord = {
      id: `transfer_${record.patientId}`,
      recordNo: `ZZY${record.patientId.slice(-6).toUpperCase()}`,
      patientName: record.patientName,
      gender: record.gender,
      age: String(record.age),
      phone: '',
      department: record.fromDepartment,
      departments: [record.fromDepartment],
      visitDate: record.createdAt,
      chiefComplaint: record.diagnosis || '',
      presentIllness: '',
      pastHistory: '',
      personalHistory: '',
      familyHistory: '',
      physicalExam: {
        consciousness: [],
        orientation: [],
        perception: [],
        thinking: [],
        emotion: [],
        cognition: [],
        behavior: [],
        general: '',
        notes: '',
      },
      auxiliaryExam: '',
      diagnoses: record.diagnosis
        ? [{ diseaseKey: '', displayName: record.diagnosis }]
        : [],
      treatmentPlan: [],
      nonDrugTreatment: '',
      healthEducation: '',
      prescriptions: [],
      doctorName: record.fromDoctor,
      signatureHidden: [],
      userId: '',
      createdAt: record.createdAt,
      updatedAt: record.createdAt,
    };

    setSelectedRecord(pseudoRecord);
    setDiagnosis(normalizeDiagnosisToList(record.diagnosis || ''));
    setAdmissionSource('门诊');
    const g = record.gender || '男';
    if ((GENDER_OPTIONS as readonly string[]).includes(g)) {
      setGenderValue(g);
      setGenderCustom('');
    } else {
      setGenderValue('其他');
      setGenderCustom(g);
    }
    setActiveTransferPatientId(record.patientId);
    setActiveCertId(null);

    const formEl = document.getElementById('admission-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /**
   * 确认入院申请（后端接口）
   */
  const handleConfirmRequest = async (req: HisAdmissionRequest) => {
    try {
      await hisApi.confirmAdmissionRequest(req.id);
      toast.success('已确认入院，患者已加入在院列表');
      // 从列表中移除
      setAdmissionRequests((prev) => prev.filter((r) => r.id !== req.id));
      // 同步到 localStorage 住院证（状态改为 admitted）
      try {
        const all: AdmissionCertificate[] = JSON.parse(
          localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
        );
        const updated = all.map((c) =>
          c.patientId === req.patientId && c.status === 'pending'
            ? { ...c, status: 'admitted' as const }
            : c
        );
        localStorage.setItem(ADMISSION_CERT_STORAGE_KEY, JSON.stringify(updated));
        setPendingCerts(updated.filter((c) => c.status === 'pending'));
      } catch {
        // ignore
      }
    } catch (e: unknown) {
      logger.error('确认入院失败', e);
      toast.error('确认入院失败，请重试');
    }
  };

  /**
   * 拒绝入院申请（后端接口）
   */
  const handleRejectRequest = async (req: HisAdmissionRequest) => {
    try {
      await hisApi.rejectAdmissionRequest(req.id);
      toast('已拒绝该入院申请');
      setAdmissionRequests((prev) => prev.filter((r) => r.id !== req.id));
    } catch (e: unknown) {
      logger.error('拒绝入院申请失败', e);
      toast.error('操作失败，请重试');
    }
  };

  /**
   * 打印住院证
   * 将 AdmissionCertificate 转换为 HospitalCertificate 格式后打开打印弹窗
   */
  const handlePrintCertificate = (cert: AdmissionCertificate) => {
    const printData: HospitalCertificate = {
      id: cert.id,
      patientName: cert.patientName,
      patientGender: cert.gender,
      patientAge: String(cert.age),
      preliminaryDiagnosis: cert.diagnosis,
      appointmentDepartment: cert.targetDepartment,
      appointmentWard: '',
      outpatientDate: cert.admissionDate,
      applyDepartment: cert.targetDepartment,
      prescribingDoctorName: cert.doctorName,
      prescribingDoctorId: cert.doctorId,
      registrationNo: (cert as AdmissionCertificate & { registrationNo?: string }).registrationNo || '',
      createdAt: cert.createdAt,
      updatedAt: cert.createdAt,
      condition: 'normal',
      isDaycare: false,
      depositAmount: 0,
    };
    setPrintCertData(printData);
    setCertPreviewOpen(true);
  };

  const handleViewCertForRequest = async (req: HisAdmissionRequest): Promise<void> => {
    if (!req.clinicRecordId) {
      toast.info('该申请无关联住院证');
      return;
    }
    try {
      const res = await hisApi.listHospitalCertificates({
        clinicRecordId: req.clinicRecordId,
        page: 1,
        pageSize: 1,
      });
      if (res.items && res.items.length > 0) {
        const cert = res.items[0];
        setPrintCertData(cert);
        setCertPreviewOpen(true);
      } else {
        toast.info('该申请暂无住院证记录');
      }
    } catch (e: unknown) {
      logger.error('查询住院证失败', e);
      toast.error('查询住院证失败');
    }
  };

  // 打开住院证编辑弹窗
  const handleEditCertificate = (cert: AdmissionCertificate) => {
    setEditingCert(cert);
    setCertEditForm({
      diagnosis: cert.diagnosis || '',
      targetDepartment: cert.targetDepartment || '',
      targetWard: cert.targetWard || '',
      admissionReason: cert.admissionReason || '',
      doctorSuggestion: cert.doctorSuggestion || '',
      doctorName: cert.doctorName || '',
    });
    setCertEditOpen(true);
  };

  // 保存住院证编辑
  const handleEditCertSave = async () => {
    if (!editingCert) return;
    setCertEditSaving(true);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingCert.id);
      const updated: AdmissionCertificate = {
        ...editingCert,
        diagnosis: certEditForm.diagnosis,
        targetDepartment: certEditForm.targetDepartment,
        targetWard: certEditForm.targetWard,
        admissionReason: certEditForm.admissionReason,
        doctorSuggestion: certEditForm.doctorSuggestion,
        doctorName: certEditForm.doctorName,
      };

      if (isUuid) {
        try {
          await hisApi.updateHospitalCertificate(editingCert.id, {
            preliminaryDiagnosis: certEditForm.diagnosis,
            appointmentDepartment: certEditForm.targetDepartment,
            appointmentWard: certEditForm.targetWard,
            prescribingDoctorName: certEditForm.doctorName,
          });
        } catch (e: unknown) {
          logger.warn('后端更新住院证失败，继续本地更新', e);
        }
      }

      // 更新 localStorage
      try {
        const all: AdmissionCertificate[] = JSON.parse(
          localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
        );
        const updatedList = all.map((c) =>
          c.id === editingCert.id ? { ...updated } : c
        );
        localStorage.setItem(ADMISSION_CERT_STORAGE_KEY, JSON.stringify(updatedList));
      } catch (e: unknown) {
        logger.error('更新 localStorage 住院证失败', e);
      }

      // 更新 pendingCerts 状态
      setPendingCerts((prev) =>
        prev.map((c) => (c.id === editingCert.id ? { ...updated } : c))
      );

      // 同步更新打印预览数据
      const printData: HospitalCertificate = {
        id: updated.id,
        patientName: updated.patientName,
        patientGender: updated.gender,
        patientAge: String(updated.age),
        preliminaryDiagnosis: updated.diagnosis,
        appointmentDepartment: updated.targetDepartment,
        appointmentWard: updated.targetWard || '',
        outpatientDate: updated.admissionDate,
        applyDepartment: updated.targetDepartment,
        prescribingDoctorName: updated.doctorName,
        prescribingDoctorId: updated.doctorId,
        registrationNo: (updated as AdmissionCertificate & { registrationNo?: string }).registrationNo || '',
        createdAt: updated.createdAt,
        updatedAt: new Date().toISOString(),
        condition: 'normal',
        isDaycare: false,
        depositAmount: 0,
      };
      setPrintCertData(printData);

      toast.success('住院证已更新');
      setCertEditOpen(false);
      setEditingCert(null);
    } catch (e: unknown) {
      logger.error('保存住院证编辑失败', e);
      toast.error('保存失败，请稍后重试');
    } finally {
      setCertEditSaving(false);
    }
  };

  const buildPrintHtml = (): string => {
    if (!printCertData) return '<!DOCTYPE html><html><body></body></html>';
    const cert = printCertData;
    const doctorName = cert.prescribingDoctorName || '';
    const sigUrl = doctorName ? getSignatureByName(doctorName, 'doctor') : '';
    const admissionDate = cert.outpatientDate ? formatDate(cert.outpatientDate) : '';
    const diagnosisText = formatDiagnosisForCert(cert.preliminaryDiagnosis);
    const condition = cert.condition === 'urgent' ? '紧急' : '普通';
    const daycare = cert.isDaycare ? '是' : '否';
    const deposit = cert.depositAmount != null ? String(cert.depositAmount) : '';
    const wardText = cert.appointmentWard
      ? `${cert.appointmentWard}${cert.appointmentBed ? `  ${cert.appointmentBed}床` : ''}`
      : '';
    const stampUrl = typeof window !== 'undefined'
      ? new URL(stampImg, window.location.href).href
      : stampImg;

    const diagnosisEscaped = diagnosisText
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院证 - ${cert.registrationNo || ''}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body {
    font-family: "SimSun", "宋体", serif;
    font-size: 22px;
    line-height: 1.8;
    color: #000;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }

  ${PRINT_HEADER_CSS}
  .print-header-right { bottom: 4px; top: auto; transform: none; font-family: "SimSun", "宋体", serif; font-size: 16px; }
  .print-header-divider { border-bottom: 2px solid #000; margin-bottom: 20px; }

  /* 信息栏 */
  .hc-body {
    font-size: 22px;
    font-family: "SimSun", "宋体", serif;
    color: #000;
    line-height: 1.8;
  }
  .hc-row {
    margin-bottom: 14px;
  }
  .hc-label {
    margin-right: 4px;
  }
  .hc-underline {
    display: inline-block;
    border-bottom: 1px solid #000;
    text-align: center;
    vertical-align: baseline;
    padding-bottom: 1px;
    line-height: 1.6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hc-underline-left {
    text-align: left;
  }
  .hc-diagnosis-val {
    display: inline-block;
    width: 420px;
    border-bottom: 1px solid #000;
    text-align: left;
    vertical-align: baseline;
    padding-bottom: 1px;
    line-height: 1.6;
    min-height: 36px;
    word-break: break-all;
    white-space: normal;
  }
  .hc-space {
    display: inline-block;
    width: 24px;
  }

  /* 医生签字区 */
  .hc-sign-area {
    margin-top: 30px;
    position: relative;
    min-height: 55mm;
    page-break-inside: avoid;
  }
  .hc-sign-row {
    display: flex;
    justify-content: flex-end;
  }
  .hc-sign-wrap {
    display: flex;
    align-items: flex-end;
    position: relative;
    z-index: 1;
  }
  .hc-sign-label {
    font-family: "SimSun", "宋体", serif;
    font-size: 22px;
    font-weight: 500;
    color: #000;
    white-space: nowrap;
    line-height: 1;
    padding-bottom: 2px;
  }
  .hc-sign-line {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    position: relative;
    min-width: 200px;
    height: 56px;
    border-bottom: 1px solid #000;
    margin-left: 4px;
  }
  .hc-doctor-printed {
    font-family: "SimSun", "宋体", serif;
    font-size: 18px;
    color: #000;
    position: absolute;
    left: 4px;
    bottom: 6px;
    line-height: 1;
  }
  .hc-sign-img {
    max-height: 40px;
    height: 40px;
    width: auto;
    object-fit: contain;
    background: transparent;
    position: absolute;
    bottom: 2px;
    right: 8px;
    z-index: 1;
  }
  .hc-sign-hand {
    font-family: "KaiTi", "楷体", cursive;
    font-size: 32px;
    color: #000;
    position: absolute;
    bottom: 4px;
    right: 12px;
    line-height: 1;
    z-index: 1;
  }

  /* 印章 */
  .hc-stamp {
    position: absolute;
    right: 0;
    bottom: -8mm;
    width: 50mm;
    height: 50mm;
    z-index: 0;
    opacity: 0.9;
    pointer-events: none;
    object-fit: contain;
  }

  /* 底部横线 */
  .hc-bottom-line {
    border-bottom: 3px solid #000;
    margin-top: 20px;
    page-break-inside: avoid;
  }
</style></head><body>
  <div class="hc-body">
    ${buildPrintHeaderHtml({
      emblemUrl: new URL(hospitalEmblem, window.location.href).href,
      hospitalName: HOSPITAL_CN_NAME,
      hospitalEn: HOSPITAL_EN_NAME,
      title: '住　　院　　证',
      cnFontSize: 32,
      cnLetterSpacing: '2px',
      enFontSize: 15,
      titleFontSize: 30,
      titleLetterSpacing: '0.4em',
      hospitalBlockWidth: 338,
      showDivider: true,
      rightContentHtml: `<div style="font-family:'SimSun','宋体',serif;font-size:16px;color:#000;white-space:nowrap;text-align:right;">登记号：${cert.registrationNo || ''}</div>`,
    })}
    <div class="hc-row">
      <span class="hc-label">姓　名：</span>
      <span class="hc-underline" style="width:160px;">${cert.patientName || '&amp;nbsp;'}</span>
      <span class="hc-space"></span>
      <span class="hc-label">性别：</span>
      <span class="hc-underline" style="width:120px;">${cert.patientGender || '&amp;nbsp;'}</span>
      <span class="hc-space"></span>
      <span class="hc-label">年龄：</span>
      <span class="hc-underline" style="width:140px;">${cert.patientAge ? cert.patientAge + '岁' : '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系电话：</span>
      <span class="hc-underline" style="width:400px;">${cert.contactPhone || '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">联系人：</span>
      <span class="hc-underline" style="width:160px;">${cert.contactPerson || '&amp;nbsp;'}</span>
      <span class="hc-space"></span>
      <span class="hc-label">联系人电话：</span>
      <span class="hc-underline" style="width:280px;">${cert.contactPersonPhone || '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label" style="vertical-align:baseline;">初步诊断：</span>
      <span class="hc-diagnosis-val">${diagnosisEscaped || '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约科室：</span>
      <span class="hc-underline" style="width:420px;">${cert.appointmentDepartment || '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">预约病区：</span>
      <span class="hc-underline" style="width:420px;">${wardText || '&amp;nbsp;'}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">门诊日期：</span>
      <span class="hc-underline" style="width:180px;">${admissionDate || '&amp;nbsp;'}</span>
      <span class="hc-space"></span>
      <span class="hc-label">病情：</span>
      <span class="hc-underline" style="width:120px;">${condition}</span>
      <span class="hc-space"></span>
      <span class="hc-label">是否日间：</span>
      <span class="hc-underline" style="width:120px;">${daycare}</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">住院押金：</span>
      <span class="hc-underline" style="width:180px;">${deposit || '&amp;nbsp;'}</span>
      <span style="margin-left:4px;">元</span>
    </div>

    <div class="hc-row">
      <span class="hc-label">申请科室：</span>
      <span class="hc-underline" style="width:220px;">${cert.applyDepartment || '&amp;nbsp;'}</span>
      <span class="hc-space"></span>
      <span class="hc-label">开证医师：</span>
      <span class="hc-underline" style="width:220px;">${doctorName || '&amp;nbsp;'}</span>
    </div>
  </div>

  <div class="hc-sign-area">
    <div class="hc-sign-row">
      <div class="hc-sign-wrap">
        <span class="hc-sign-label">医生签字：</span>
        <div class="hc-sign-line">
          <span class="hc-doctor-printed">${doctorName || ''}</span>
          ${sigUrl ? `<img src="${sigUrl}" class="hc-sign-img" alt="签名" />` : `<span class="hc-sign-hand">${doctorName || ''}</span>`}
        </div>
      </div>
    </div>
    ${certStamped ? `<img src="${stampUrl}" class="hc-stamp" alt="医院业务专用章" />` : ''}
  </div>

  <div class="hc-bottom-line"></div>
</body>
<script>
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
<\/script>
</html>
    `;
  };

  // 打印住院证：使用统一 print-pipeline
  const handlePrintCert = (): void => {
    if (!certPrintRef.current) {
      toast.error('住院证内容未加载，无法打印');
      return;
    }
    const regNo = printCertData?.registrationNo || '';
    const title = regNo ? `住院证-${regNo}` : '住院证';
    printFromDom(certPrintRef.current, title);
  };

  const handleExportCertImage = (): void => {
    if (!certPrintRef.current) {
      toast.error('住院证内容未加载，无法导出');
      return;
    }
    const regNo = printCertData?.registrationNo || '';
    const fileName = regNo ? `住院证_${regNo}` : '住院证';
    void exportImageFromDom(certPrintRef.current, fileName);
  };

  const handleSendCertEmail = async (): Promise<void> => {
    if (!printCertData) return;
    setEmailPreparing(true);
    setEmailDialogOpen(true);
    try {
      const cert = printCertData;
      const docHtml = buildHospitalCertHtml(cert, { stamped: certStamped, forPrint: true });
      const issueTime = new Date().toLocaleString('zh-CN', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
      });
      const pdfFilename = `住院证_${cert.patientName}_${cert.registrationNo || '001'}.pdf`;
      const result = await buildAdmissionCertEmailData(
        {
          name: cert.patientName,
          email: '',
          patientKey: '',
        },
        {
          inpatientNo: cert.registrationNo,
          department: cert.appointmentDepartment,
          ward: cert.appointmentWard,
          bedNo: cert.appointmentBed,
          deposit: cert.depositAmount ? String(cert.depositAmount) : undefined,
          doctorName: cert.prescribingDoctorName,
          issueTime,
          admissionDate: cert.outpatientDate,
        },
        docHtml,
        pdfFilename,
      );
      setEmailPatientName(cert.patientName);
      setEmailRecordNo(cert.registrationNo || '');
      setEmailSubject(result.subject);
      setEmailHtml(result.emailHtml);
      setEmailDocPreviewHtml(result.docPreviewHtml);
      setEmailAttachments(result.attachments);
    } catch (e: unknown) {
      logger.error('准备住院证邮件失败', e);
      toast.error('准备邮件内容失败');
    } finally {
      setEmailPreparing(false);
    }
  };

  const handleExportCertFromList = async (cert: AdmissionCertificate): Promise<void> => {
    try {
      const printData: HospitalCertificate = {
        id: cert.id,
        patientName: cert.patientName,
        patientGender: cert.gender,
        patientAge: String(cert.age),
        preliminaryDiagnosis: cert.diagnosis,
        appointmentDepartment: cert.targetDepartment,
        appointmentWard: '',
        outpatientDate: cert.admissionDate,
        applyDepartment: cert.targetDepartment,
        prescribingDoctorName: cert.doctorName,
        prescribingDoctorId: cert.doctorId,
        registrationNo: (cert as AdmissionCertificate & { registrationNo?: string }).registrationNo || '',
        createdAt: cert.createdAt,
        updatedAt: cert.createdAt,
        condition: 'normal',
        isDaycare: false,
        depositAmount: 0,
      };
      const HospitalCertificatePrintMod = await import('@client/src/components/HospitalCertificatePrint');
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(<HospitalCertificatePrintMod.default data={printData} embedded />);
      const container = document.createElement('div');
      container.setAttribute('data-no-export-padding', '');
      container.style.cssText = 'position:absolute;left:-9999px;top:0;width:210mm;padding:20mm;box-sizing:border-box;background:#fff;';
      container.innerHTML = html;
      document.body.appendChild(container);
      try {
        const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
        await exportA4PagedImages(container, { fileName: '住院证' });
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (err: unknown) {
      logger.error('导出住院证图片失败', err);
      toast.error('导出图片失败');
    }
  };

  /**
   * 更新指定住院证的状态（写入 localStorage）
   * 入院登记成功后调用，将状态从 pending 改为 admitted
   */
  const updateCertificateStatus = (certId: string, status: AdmissionCertificate['status']) => {
    try {
      const all: AdmissionCertificate[] = JSON.parse(
        localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
      );
      const updated = all.map((c) =>
        c.id === certId ? { ...c, status } : c
      );
      localStorage.setItem(ADMISSION_CERT_STORAGE_KEY, JSON.stringify(updated));
      // 刷新待入院列表
      setPendingCerts(updated.filter((c) => c.status === 'pending'));
    } catch (e: unknown) {
      logger.error('更新住院证状态失败', e);
    }
  };

  const handleSubmit = async () => {
    if (!selectedRecord) {
      setError('请选择患者');
      return;
    }
    if (!selectedRecord.patientName?.trim()) {
      setError('患者姓名不能为空');
      return;
    }
    if (!selectedDeptId) {
      setError('请选择入院科室');
      return;
    }
    // 性别校验
    const genderFinal = isGenderOther
      ? (genderCustom.trim() || '其他')
      : genderValue;
    if (!genderFinal || genderFinal.trim() === '') {
      setError('请选择性别');
      return;
    }
    // 年龄校验
    const ageNum = Number(patientAge);
    if (!patientAge || isNaN(ageNum) || ageNum < 0) {
      setError('请填写有效的年龄');
      return;
    }
    // 诊断最终去重、类型收敛 + 长度校验（三重保险：IcdSearchInput → normalize → finalize）
    const diagResult = finalizeDiagnosisForSubmit(diagnosis);
    if (diagResult.error) {
      setError(diagResult.error);
      return;
    }
    // 最后一道防线：强制收敛为 string 并截断到 500 字符（后端 diagnosis 为 varchar(500)）
    // 先用 unknown 接收，防止任何边界情况下 diagnosis 为数组/对象等非字符串类型导致后端写入失败
    const rawDiagnosis: unknown = diagResult.value;
    let finalDiagnosis = '';
    if (typeof rawDiagnosis === 'string') {
      finalDiagnosis = rawDiagnosis;
    } else if (Array.isArray(rawDiagnosis)) {
      logger.warn('入院诊断类型为数组，已转为字符串', { type: typeof rawDiagnosis, value: rawDiagnosis });
      finalDiagnosis = rawDiagnosis
        .map((item: unknown) => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            return String(obj.displayName || obj.name || obj.diseaseKey || '');
          }
          return String(item ?? '');
        })
        .filter(Boolean)
        .join('；');
    } else if (rawDiagnosis != null) {
      logger.warn('入院诊断类型异常，已强制转为字符串', { type: typeof rawDiagnosis, value: rawDiagnosis });
      finalDiagnosis = String(rawDiagnosis);
    }
    if (finalDiagnosis.length > 500) {
      logger.warn('入院诊断超长，截断到 500 字符', { length: finalDiagnosis.length });
      finalDiagnosis = finalDiagnosis.slice(0, 497) + '...';
    }
    if (!finalDiagnosis.trim()) {
      setError('请填写入院诊断');
      return;
    }
    // 科室 ID 必须是合法 UUID（避免后端 22P02 错误）
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(selectedDeptId)) {
      setError('入院科室无效，请重新选择');
      return;
    }
    // 床位 ID（如有）必须是合法 UUID
    if (selectedBedId && !uuidRegex.test(selectedBedId)) {
      setError('床位信息无效，请重新选择');
      return;
    }
    // 主治医师姓名过长截断（数据库字段通常为 varchar(50)）
    const attendingDoctorName = selectedDoctor?.name?.trim() || undefined;
    if (attendingDoctorName && attendingDoctorName.length > 50) {
      logger.warn('主治医师姓名过长，已截断', { name: attendingDoctorName });
    }

    // 门诊记录 ID：仅当格式为 UUID 时才传递，否则传 undefined（避免后端 safeUuid 转 undefined 时语义不一致）
    const clinicRecordId = selectedRecord.id && uuidRegex.test(selectedRecord.id)
      ? selectedRecord.id
      : undefined;

    try {
      setSubmitting(true);
      setError('');
      const result = await api.his.admitInpatient({
        patientName: selectedRecord.patientName.trim(),
        gender: genderFinal.trim(),
        age: ageNum,
        phone: selectedRecord.phone || undefined,
        clinicRecordId,
        deptId: selectedDeptId,
        bedId: selectedBedId || undefined,
        diagnosis: finalDiagnosis,
        nursingGrade: nursingGrade || undefined,
        attendingDoctor: attendingDoctorName,
      });

      // Create deposit if provided
      const depositNum = Number(deposit);
      if (depositNum > 0 && result.id) {
        try {
          await api.his.createDeposit({
            inpatientId: result.id,
            amount: depositNum,
            paymentMethod: '现金',
            transactionType: 'deposit',
            cashierName: profile.name || '未设置',
            remark: '入院预交金',
          });
        } catch (e: unknown) {
          logger.error('预交金登记失败', e);
        }
      }

      // 关键：如果是从住院证办理入院，更新住院证状态为已入院
      if (activeCertId) {
        updateCertificateStatus(activeCertId, 'admitted');
      }

      // 如果是从转住院待入院办理，更新状态为已入院
      if (activeTransferPatientId) {
        updateTransferStatus(activeTransferPatientId, 'admitted');
      }

      toast(`入院登记成功，住院号：${result.inpatientNo}`);

      // 如果选择了床位，预约床位并写入 localStorage 缓存
      if (selectedBedId && result.id) {
        try {
          await api.his.reserveBed(selectedBedId, {
            patientId: selectedRecord.id,
            patientName: selectedRecord.patientName,
            admissionId: result.id,
          });
        } catch (e: unknown) {
          logger.warn('床位预约 API 调用失败，写入 localStorage 缓存', e);
        }
        // localStorage 双保险缓存
        try {
          const cacheKey = 'his_bed_status_cache';
          const existingStr = localStorage.getItem(cacheKey);
          const cache = existingStr ? JSON.parse(existingStr) : {};
          cache[selectedBedId] = { status: 'reserved', reservedAt: new Date().toISOString() };
          localStorage.setItem(cacheKey, JSON.stringify(cache));
        } catch {
          // 忽略 localStorage 错误
        }
      }

      navigate('/his/inpatient/beds');
    } catch (e: unknown) {
      logger.error('入院登记失败', e);
      // 尝试从错误响应中提取具体错误信息，支持多种后端错误结构
      let errorMsg = '入院登记失败，请重试';
      try {
        const err = e as {
          response?: {
            data?: {
              error?: {
                message?: string;
                fieldErrors?: Record<string, string[]>;
                details?: string;
                code?: string;
                cause?: string;
              };
            };
          };
          message?: string;
          code?: string;
        };
        const errData = err.response?.data?.error;
        if (errData?.message && errData.message !== '服务器内部错误') {
          // 有明确业务错误消息，直接展示
          errorMsg = errData.message;
        } else if (errData?.fieldErrors) {
          const fieldMsgs = Object.entries(errData.fieldErrors)
            .map(([field, msgs]) => `${field}: ${msgs.join('、')}`)
            .join('；');
          if (fieldMsgs) errorMsg = `字段校验失败：${fieldMsgs}`;
        } else if (errData?.details) {
          // details 可能包含更具体的错误原因（如 class-validator 校验详情）
          try {
            const parsed = JSON.parse(errData.details);
            if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.constraints) {
              const firstConstraints = parsed[0].constraints as Record<string, string>;
              const firstMsg = Object.values(firstConstraints)[0];
              if (firstMsg) errorMsg = `参数校验失败：${firstMsg}`;
            } else if (typeof parsed === 'string') {
              errorMsg = parsed;
            }
          } catch {
            errorMsg = errData.details;
          }
        } else if (errData?.code === 'INTERNAL_ERROR') {
          // 服务器内部错误，给出更友好的提示
          errorMsg = '入院登记失败：服务器内部错误，请联系管理员或稍后重试';
        } else if (errData?.code === 'NOT_FOUND') {
          errorMsg = '入院登记失败：关联的科室/床位信息不存在，请重新选择';
        } else if (errData?.message) {
          errorMsg = errData.message;
        } else if (!err.response) {
          // 网络错误 / 请求未发出
          errorMsg = '网络异常，请检查网络连接后重试';
        }
      } catch {
        // ignore parse error, keep default message
      }
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // 格式化日期显示
  const formatDate = (isoStr: string): string => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  // 待入院数量徽标（后端 + 本地住院证 + 转住院）
  const pendingCount = admissionRequests.length + pendingCerts.length + pendingTransfers.length;

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <ListLoader />
      </div>
    );
  }

  const allRequestsCount = admissionRequests.length + pendingCerts.length + pendingTransfers.length;

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <ListLoader />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <ClipboardList className="text-blue-600 mr-3" size={22} />
          <h1 className="text-xl font-bold text-slate-800">入院登记</h1>
        </div>
        <div className="flex items-center gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
            <TabsList>
              <TabsTrigger value="pending" className="relative">
                待入院申请
                {allRequestsCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 bg-emerald-500 text-white text-[10px] font-medium rounded-full">
                    {allRequestsCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="admission">入院登记</TabsTrigger>
            </TabsList>
          </Tabs>

        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* 待入院患者提示横幅 */}
      {allRequestsCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>
              有 <span className="font-semibold">{allRequestsCount}</span> 位待入院患者待办理
              {pendingTransfers.length > 0 && (
                <span className="ml-2 text-amber-600">
                  （转住院 {pendingTransfers.length} 位）
                </span>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className="text-amber-700 hover:text-amber-900 font-medium text-xs underline underline-offset-2"
          >
            前往办理
          </button>
        </div>
      )}

      {/* ========== 待入院申请 Tab ========== */}
      {activeTab === 'pending' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-emerald-600" />
              <h2 className="text-base font-semibold text-slate-800">
                待入院申请列表
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={requestKeyword}
                  onChange={(e) => setRequestKeyword(e.target.value)}
                  placeholder="搜索患者姓名"
                  className="h-8 pl-8 w-56 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4">
            {requestsLoading ? (
              <ListLoader />
             ) : admissionRequests.length === 0 && pendingCerts.length === 0 && pendingTransfers.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                暂无待入院申请
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-slate-600">
                      <th className="text-left px-3 py-2 font-medium">患者姓名</th>
                      <th className="text-left px-3 py-2 font-medium">性别</th>
                      <th className="text-left px-3 py-2 font-medium">年龄</th>
                      <th className="text-left px-3 py-2 font-medium">申请科室</th>
                      <th className="text-left px-3 py-2 font-medium">初步诊断</th>
                      <th className="text-left px-3 py-2 font-medium">申请医生</th>
                      <th className="text-left px-3 py-2 font-medium">申请时间</th>
                      <th className="text-left px-3 py-2 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 后端入院申请 */}
                    {admissionRequests.map((req) => (
                      <tr
                        key={req.id}
                        className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-3 py-2 text-slate-800 font-medium">
                          {req.patientName}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {req.gender || '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {req.age ? `${req.age} 岁` : '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {req.toDepartment || '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">
                          {req.preliminaryDiagnosis || '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {req.admittingDoctor || '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatDate(req.createdAt)}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                              onClick={() => void handleConfirmRequest(req)}
                            >
                              办理入院
                            </button>
                            <button
                              type="button"
                              className="px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors"
                              onClick={() => void handleViewCertForRequest(req)}
                            >
                              查看住院证
                            </button>
                            <button
                              type="button"
                              className="px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors"
                              onClick={() => void handleRejectRequest(req)}
                            >
                              拒绝
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {/* localStorage 本地住院证（降级显示） */}
                    {pendingCerts.map((cert) => (
                      <tr
                        key={cert.id}
                        className="border-t border-slate-100 hover:bg-slate-50 transition-colors bg-amber-50/30"
                      >
                        <td className="px-3 py-2 text-slate-800 font-medium">
                          {cert.patientName}
                          <span className="ml-1.5 text-[10px] text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">本地</span>
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {cert.gender}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {cert.age} 岁
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {cert.targetDepartment}
                        </td>
                        <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">
                          {cert.diagnosis ? stripIcdCodeFromText(cert.diagnosis) : '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {cert.doctorName}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatDate(cert.createdAt)}
                        </td>
                         <td className="px-3 py-2">
                           <div className="flex items-center gap-2">
                             <button
                               type="button"
                               className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                               onClick={() => {
                                 handleAdmitFromCertificate(cert);
                                 setActiveTab('admission');
                               }}
                             >
                               办理入院
                             </button>
                               <button
                                 type="button"
                                 className="px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors flex items-center gap-1"
                                 onClick={() => handlePrintCertificate(cert)}
                               >
                                 <Printer size={12} />
                                 打印
                               </button>
                               <button
                                 type="button"
                                 className="px-3 py-1 bg-white border border-slate-300 text-slate-600 text-xs font-medium rounded hover:bg-slate-50 transition-colors flex items-center gap-1"
                                 onClick={() => handleExportCertFromList(cert)}
                               >
                                 <ImageIcon size={12} />
                                 导出图片
                               </button>
                              <button
                                type="button"
                                className="px-3 py-1 bg-white border border-red-300 text-red-600 text-xs font-medium rounded hover:bg-red-50 transition-colors flex items-center gap-1"
                                onClick={() => handleDeleteCertificate(cert)}
                                aria-label="删除住院证"
                              >
                                <Trash2 size={12} />
                                删除
                              </button>
                            </div>
                          </td>
                       </tr>
                     ))}
                     {/* 转住院待入院记录（来自门诊转住院医嘱） */}
                    {pendingTransfers.map((record) => (
                      <tr
                        key={`transfer_${record.patientId}`}
                        className="border-t border-slate-100 hover:bg-slate-50 transition-colors bg-orange-50/30"
                      >
                        <td className="px-3 py-2 text-slate-800 font-medium">
                          {record.patientName}
                          <span className="ml-1.5 text-[10px] text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded">转住院</span>
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {record.gender}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {record.age} 岁
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          来自：{record.fromDepartment}
                        </td>
                        <td className="px-3 py-2 text-slate-600 max-w-[180px] truncate">
                          {record.diagnosis ? stripIcdCodeFromText(record.diagnosis) : '-'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {record.fromDoctor}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatDate(record.createdAt)}
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                            onClick={() => {
                              handleAdmitFromTransfer(record);
                              setActiveTab('admission');
                            }}
                          >
                            办理入院
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========== 入院登记 Tab ========== */}
      {activeTab === 'admission' && (
        <div id="admission-form-section" className="grid grid-cols-12 gap-4">
        {/* Left: Outpatient patient selection */}
        <div className="col-span-5 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <UserRound size={18} className="mr-2 text-blue-600" />
            选择门诊患者
          </h2>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-slate-600">搜索患者</label>
              <label className="text-xs text-slate-500 flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeInpatients}
                  onChange={(e) => setIncludeInpatients(e.target.checked)}
                  className="w-3 h-3"
                />
                包含在院患者
              </label>
            </div>
            <PatientSelect
              value={patientSearchValue}
              onChange={handlePatientSelectChange}
              allowCreate={true}
              patientType="all"
              placeholder="搜索患者姓名/病历号"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-slate-600 mb-1">门诊科室</label>
            {/* 使用可搜索科室下拉组件替代原生 select */}
            <SearchableDeptSelect
              value={outpatientDeptId}
              onChange={(deptId) => setOutpatientDeptId(deptId)}
              placeholder="请选择科室"
              source={outpatientDepts}
              allowCreate
            />
          </div>

          {recordsLoading ? (
            <ListLoader />
          ) : clinicRecords.length === 0 ? (
            <div className="text-slate-400 text-center py-8 text-sm">
              {outpatientDeptId ? '暂无门诊患者' : '请先选择科室'}
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg overflow-hidden max-h-[480px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="text-slate-600">
                    <th className="text-left px-3 py-2 font-medium">姓名</th>
                    <th className="text-left px-3 py-2 font-medium">性别</th>
                    <th className="text-left px-3 py-2 font-medium">年龄</th>
                    <th className="text-left px-3 py-2 font-medium">病历号</th>
                  </tr>
                </thead>
                <tbody>
                  {clinicRecords.map((record) => (
                    <tr
                      key={record.id}
                      className={`border-t border-slate-100 cursor-pointer transition-colors ${
                        selectedRecord?.id === record.id
                          ? 'bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                      onClick={() => handleSelectPatient(record)}
                    >
                      <td className="px-3 py-2 text-slate-800">{record.patientName}</td>
                      <td className="px-3 py-2 text-slate-600">{record.gender}</td>
                      <td className="px-3 py-2 text-slate-600">{record.age}</td>
                      <td className="px-3 py-2 text-slate-600 font-mono text-xs">
                        {record.recordNo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Admission form */}
        <div className="col-span-7 bg-white rounded-lg shadow-sm p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center">
            <BedDouble size={18} className="mr-2 text-blue-600" />
            入院信息
          </h2>

          {/* Patient info */}
          <div className="mb-5">
            <h3 className="text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100">
              患者基本信息
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-600 mb-1">姓名</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700"
                  value={selectedRecord?.patientName || ''}
                  readOnly
                  placeholder="从左侧选择患者"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">性别</label>
                <Select value={genderValue} onValueChange={setGenderValue}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isGenderOther && (
                  <div className="mt-2">
                    <Input
                      value={genderCustom}
                      onChange={(e) => setGenderCustom(e.target.value)}
                      placeholder="请输入自定义性别描述"
                      className="text-sm"
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">年龄</label>
                <Input
                  type="text"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  placeholder="请输入年龄"
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">门诊号</label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-700 font-mono"
                  value={selectedRecord?.recordNo || ''}
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* Admission info */}
          <div className="mb-5">
            <h3 className="text-sm font-medium text-slate-700 mb-3 pb-2 border-b border-slate-100">
              入院信息
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  入院科室 <span className="text-red-500">*</span>
                </label>
                {/* 使用可搜索科室下拉组件替代原生 select */}
                <SearchableDeptSelect
                  value={selectedDeptId}
                  onChange={(deptId) => {
                    setSelectedDeptId(deptId);
                    // 切换科室时清空病区、床位和医生（下级联动清空）
                    setSelectedWard('');
                    setSelectedBedId('');
                    setSelectedBed(null);
                    setSelectedDoctor(null);
                  }}
                  placeholder="请选择科室"
                  source={departments}
                  allowCreate
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">病区</label>
                <SearchableSelect
                  items={wardOptions}
                  value={selectedWard}
                  onChange={(item) => {
                    const ward = item as { id: string; name: string; totalBeds: number; availableBeds: number };
                    setSelectedWard(ward?.name || '');
                    setSelectedBedId('');
                    setSelectedBed(null);
                  }}
                  searchKeys={['name']}
                  labelKey="name"
                  valueKey="name"
                  placeholder={selectedDeptId ? '请选择病区' : '请先选择科室'}
                  allowCreate
                  onCreate={(kw) => {
                    setSelectedWard(kw);
                    setSelectedBedId('');
                    setSelectedBed(null);
                  }}
                  renderItem={(item) => {
                    const ward = item as { id: string; name: string; totalBeds: number; availableBeds: number };
                    return (
                      <div className="flex items-center justify-between w-full">
                        <span>{ward.name}</span>
                        <span className="text-xs text-slate-400">
                          床位：{ward.availableBeds}/{ward.totalBeds}
                        </span>
                      </div>
                    );
                  }}
                  disabled={!selectedDeptId}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">床位</label>
                 <BedSelect
                   value={selectedBedId}
                   onChange={handleBedChange}
                   department={departments.find((d) => d.id === selectedDeptId)?.name}
                   items={bedItems}
                   onlyEmpty={false}
                   placeholder={selectedWard ? '请选择床位' : '请先选择病区'}
                   allowCreate
                   disabled={!selectedWard}
                 />
                 {bedError && (
                   <div className="text-xs text-red-600 mt-1 flex items-center gap-1">
                     <AlertCircle size={12} />
                     {bedError}
                   </div>
                 )}
                 {selectedDeptId && !bedError && bedItems.length === 0 && (
                   <div className="text-xs text-slate-500 mt-1">
                     该病区暂无可用空床
                   </div>
                 )}
                </div>
               <div>
                 <label className="block text-sm text-slate-600 mb-1">入院途径</label>
                 <Select value={admissionSource} onValueChange={setAdmissionSource}>
                   <SelectTrigger>
                     <SelectValue placeholder="请选择入院途径" />
                   </SelectTrigger>
                   <SelectContent>
                     {ADMISSION_SOURCE_OPTIONS.map((s) => (
                       <SelectItem key={s} value={s}>{s}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">主治医师</label>
                  <DoctorSelect
                    value={selectedDoctor?.id || ''}
                    onChange={setSelectedDoctor}
                    deptFilter={departments.find((d) => d.id === selectedDeptId)?.name || undefined}
                    placeholder={selectedDeptId ? '搜索并选择主治医生' : '请先选择科室'}
                    disabled={!selectedDeptId}
                    allowCreate
                  />
                </div>
               <div>
                 <label className="block text-sm text-slate-600 mb-1">护理级别</label>
                 <Select value={nursingGrade} onValueChange={setNursingGrade}>
                   <SelectTrigger>
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="特级">特级护理</SelectItem>
                     <SelectItem value="一级">一级护理</SelectItem>
                     <SelectItem value="二级">二级护理</SelectItem>
                     <SelectItem value="三级">三级护理</SelectItem>
                   </SelectContent>
                 </Select>
              </div>
               {/* 门诊诊断参考（转住院患者） */}
               {activeTransferPatientId && (() => {
                 const t = pendingTransfers.find(
                   (r) => r.patientId === activeTransferPatientId
                 );
                 if (!t?.diagnosis) return null;
                 return (
                   <div className="col-span-2">
                     <div className="bg-blue-50 border border-blue-200 rounded-md px-3 py-2 mb-2 flex items-start gap-2">
                       <FileText size={14} className="text-blue-600 mt-0.5 flex-shrink-0" />
                       <div className="text-xs text-blue-800">
                         <span className="font-medium">门诊诊断：</span>
                         <span>{t.diagnosis}</span>
                         <span className="ml-2 text-blue-500">
                           （来自 {t.fromDepartment} / {t.fromDoctor}）
                         </span>
                       </div>
                     </div>
                   </div>
                 );
               })()}
               <div className="col-span-2">
                 <IcdSearchInput
                   label="入院诊断"
                   value={diagnosis}
                   onChange={setDiagnosis}
                   placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                   rows={2}
                 />
               </div>
              <div className="col-span-2">
                <label className="block text-sm text-slate-600 mb-1">住院原因</label>
                <textarea
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
                  value={admissionReason}
                  onChange={(e) => setAdmissionReason(e.target.value)}
                  placeholder="请输入住院原因"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">预交金（元）</label>
                <input
                  type="number"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="button"
              className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              onClick={() => void handleSubmit()}
              disabled={submitting}
            >
              {submitting ? '提交中...' : '确认入院登记'}
              <ArrowRight size={16} className="ml-2" />
            </button>
          </div>
          </div>
        </div>
       )}

       {/* 住院证页内 A4 预览 */}
       {certPreviewOpen && printCertData && (
         <div className="fixed inset-0 z-50 flex flex-col bg-slate-200">
           {/* 顶部工具条 */}
           <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 shadow-sm flex-wrap gap-2">
             <div className="flex items-center gap-2">
               <button
                 type="button"
                 onClick={() => setCertPreviewOpen(false)}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors"
               >
                 <X size={16} />
                 返回
               </button>
               <span className="text-sm font-medium text-slate-800">住院证预览</span>
             </div>
             <div className="flex items-center gap-2 flex-wrap">
               <label className="text-sm text-slate-600 cursor-pointer select-none flex items-center gap-2" htmlFor="cert-stamp-toggle">
                 是否盖章
                 <button
                   type="button"
                   id="cert-stamp-toggle"
                   role="switch"
                   aria-checked={certStamped}
                   onClick={() => setCertStamped(!certStamped)}
                   className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${certStamped ? 'bg-blue-600' : 'bg-slate-300'}`}
                 >
                   <span
                     className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${certStamped ? 'translate-x-5' : 'translate-x-0.5'}`}
                   />
                 </button>
               </label>
               <button
                 type="button"
                 onClick={() => {
                   const cert = pendingCerts.find((c) => c.id === printCertData.id);
                   if (cert) {
                     setCertPreviewOpen(false);
                     handleEditCertificate(cert);
                   }
                 }}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-500 text-white rounded hover:bg-slate-600 transition-colors"
               >
                 <Pencil size={16} />
                 编辑
               </button>
               <button
                 type="button"
                 onClick={handlePrintCert}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
               >
                 <Printer size={16} />
                 打印
               </button>
               <button
                 type="button"
                 onClick={handleSendCertEmail}
                 disabled={emailPreparing}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
               >
                 <Mail size={16} />
                 {emailPreparing ? '准备中...' : '发送邮件'}
               </button>
               <button
                 type="button"
                 onClick={handleExportCertImage}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white border border-slate-300 text-slate-600 rounded hover:bg-slate-50 transition-colors"
               >
                 <ImageIcon size={16} />
                 导出图片
               </button>
               <button
                 type="button"
                 onClick={async () => {
                   try {
                     await exportHospitalCertificateToDocx(printCertData);
                   } catch (e: unknown) {
                     logger.error('导出住院证DOCX失败', e);
                   }
                 }}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
               >
                 <Download size={16} />
                 导出DOCX
               </button>
               <button
                 type="button"
                 onClick={() => setCertPreviewOpen(false)}
                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors"
                 aria-label="关闭预览"
               >
                 关闭
               </button>
             </div>
           </div>
           {/* 灰底画布 + 居中 A4 纸 */}
           <div className="a4-canvas" style={{ flex: 1, minHeight: 0 }}>
             <div className="a4-paper padding-cert" ref={certPrintRef}>
               <HospitalCertificatePrint data={printCertData} embedded stamped={certStamped} />
             </div>
           </div>
         </div>
       )}

       <SendEmailDialog
         open={emailDialogOpen}
         onOpenChange={setEmailDialogOpen}
         patientName={emailPatientName}
         patientEmail=""
         documentType="住院证"
         recordNo={emailRecordNo}
         defaultSubject={emailSubject}
         emailHtml={emailHtml}
         attachments={emailAttachments}
         docPreviewHtml={emailDocPreviewHtml}
         recipientEditable
         recipientOptions={[
           { label: 'zhangsan@example.com', value: 'zhangsan@example.com' },
           { label: 'lisi@example.com', value: 'lisi@example.com' },
           { label: 'wangwu@hospital.com', value: 'wangwu@hospital.com' },
           { label: 'zhaoliu@hospital.com', value: 'zhaoliu@hospital.com' },
         ]}
       />

        {/* 住院证编辑弹窗 */}
        <Dialog open={certEditOpen} onOpenChange={setCertEditOpen}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg flex items-center gap-2">
                <Pencil size={18} className="text-blue-600" />
                编辑住院证
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">患者姓名</Label>
                  <Input className="h-9 text-sm bg-slate-50" value={editingCert?.patientName || ''} readOnly />
                </div>
                <div>
                  <Label className="text-xs">性别 / 年龄</Label>
                  <Input
                    className="h-9 text-sm bg-slate-50"
                    value={`${editingCert?.gender || ''} / ${editingCert?.age || ''}岁`}
                    readOnly
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm text-slate-700 mb-1.5 block">入院诊断</Label>
                <Textarea
                  value={certEditForm.diagnosis}
                  onChange={(e) => setCertEditForm((p) => ({ ...p, diagnosis: e.target.value }))}
                  rows={2}
                  placeholder="请输入入院诊断"
                  className="text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm text-slate-700 mb-1.5 block">拟收科室</Label>
                  <Input
                    className="h-9 text-sm"
                    value={certEditForm.targetDepartment}
                    onChange={(e) => setCertEditForm((p) => ({ ...p, targetDepartment: e.target.value }))}
                    placeholder="请输入拟收科室"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-700 mb-1.5 block">病区</Label>
                  <Input
                    className="h-9 text-sm"
                    value={certEditForm.targetWard}
                    onChange={(e) => setCertEditForm((p) => ({ ...p, targetWard: e.target.value }))}
                    placeholder="请输入病区名称"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm text-slate-700 mb-1.5 block">入院原因</Label>
                <Textarea
                  value={certEditForm.admissionReason}
                  onChange={(e) => setCertEditForm((p) => ({ ...p, admissionReason: e.target.value }))}
                  rows={2}
                  placeholder="请输入入院原因"
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-sm text-slate-700 mb-1.5 block">医师意见</Label>
                <Textarea
                  value={certEditForm.doctorSuggestion}
                  onChange={(e) => setCertEditForm((p) => ({ ...p, doctorSuggestion: e.target.value }))}
                  rows={3}
                  placeholder="请输入医师意见"
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-sm text-slate-700 mb-1.5 block">开单医师</Label>
                <Input
                  className="h-9 text-sm"
                  value={certEditForm.doctorName}
                  onChange={(e) => setCertEditForm((p) => ({ ...p, doctorName: e.target.value }))}
                  placeholder="请输入医师姓名"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCertEditOpen(false)}>取消</Button>
              <Button onClick={() => void handleEditCertSave()} disabled={certEditSaving}>
                {certEditSaving ? '保存中...' : '保存修改'}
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
                确认删除患者{' '}
                <span className="font-medium text-slate-900">
                  {deletingCert?.patientName}
                </span>{' '}
                的住院证？
              </p>
              <p className="text-xs text-slate-400 mt-2">
                拟收科室：{deletingCert?.targetDepartment}
              </p>
              <p className="text-xs text-red-500 mt-3">
                删除后无法恢复。
              </p>
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setCertDeleteOpen(false)}
                disabled={certDeleting}
                className="px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteCertConfirm()}
                disabled={certDeleting}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                {certDeleting ? '删除中...' : '确认删除'}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>


      </div>
    );
  }
