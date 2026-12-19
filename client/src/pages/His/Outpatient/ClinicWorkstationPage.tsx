import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useDepartmentSearch } from '@client/src/hooks/useHospitalData';
  import {
    Stethoscope,
    Users,
    Clock,
    CheckCircle2,
    UserRound,
    CalendarDays,
    FileText,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    Plus,
    Trash2,
    Pill,
    History,
    Search,
    Save,
    Scissors,
    Brain,
    Activity,
    Quote,
    ClipboardList,
    QrCode,
    ListChecks,
    Printer,
    Upload,
    RotateCcw,
    AlertTriangle,
    Stamp,
  } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { resolveShareUrl } from '@client/src/utils/share-url';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Switch } from '@client/src/components/ui/switch';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@client/src/components/ui/tooltip';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { EXAM_ITEMS, EXAM_CATEGORIES } from '@client/src/data/exam-items';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import {
  USAGE_OPTIONS,
  FREQUENCY_OPTIONS,
} from '@client/src/data/drug-database';
import {
  type DrugSpecItem,
  extractDoseUnitFromSpec,
  formatDrugDisplayName,
  searchDrugSpecs,
} from '@client/src/data/drugs';
import { DrugSelect, PatientSelect, DepartmentSelect, DoctorSelect } from '@client/src/components/selectors';
import type { Patient as PatientItem } from '@client/src/data/patients';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry, loadIcd10 } from '@client/src/data/icd-search';
import type { HisDepartment } from '@shared/api.interface';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { ExamRequestModal } from '@client/src/components/ExamRequestModal';
import { usePatients } from '@client/src/hooks/usePatients';
import { SURGERY_LIBRARY } from '@client/src/data/surgery-library';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { scales, SCALE_LIST_FOR_EXAM, SCALE_CATEGORIES } from '@client/src/data/scales';
import {
  ANESTHESIA_OPTIONS,
  type AnesthesiaOption,
} from '@client/src/data/anesthesia-options';
import * as api from '@client/src/api';
import { getAssessmentsByClinicRecordId, getCompletedScaleKeys } from '@client/src/api';
import type { ClinicAssessmentResult, HisExamRequest } from '@shared/api.interface';
import { createClinicRecord, updateClinicRecord } from '@client/src/api/his/clinic-records';
import {
  saveRegistrationAsClinicDraft,
  saveHisOutpatientAsClinicRecord,
  deleteRecord as deleteClinicRecord,
  updateRecordId,
  getRecordById,
} from '@client/src/data/clinic';
import * as hisApi from '@client/src/api/his';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';
// 蓝色圆形奶龙院徽
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
// 医院业务专用章（红色圆形）
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { Image } from '@client/src/components/ui/image';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { numberToChinese } from '@client/src/utils/ward-name';
import { formatAge } from '@shared/utils/age';
import { openPrintWindow } from '@client/src/utils/print-window';

interface Patient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  birthDate?: string;
  department: string;
  status: '待诊' | '接诊中' | '已完成';
  regNo: string;
  visitNo: string;
  phone?: string;
  diagnosis?: string;
  address?: string;
  idCard?: string;
  occupation?: string;
  maritalStatus?: string;
  contactPerson?: string;
  ward?: string;
  bedNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  /** 对应 LEKE clinic_records 中的草稿病历ID，接诊完成后可直接更新 */
  clinicRecordId?: string;
}

const TRANSFER_TYPE_OPTIONS = [
  '转普通病房',
  '转ICU',
  '转监护室',
  '转专科病房',
];

// 辅助检查预设项目（按科室分类）
const DEFAULT_AUX_CHECKS: AuxCheckItem[] = [
  // 检验科
  { name: '血常规', category: '检验科', checked: false, result: '', unit: '×10⁹/L' },
  { name: '尿常规', category: '检验科', checked: false, result: '', unit: '' },
  { name: '便常规', category: '检验科', checked: false, result: '', unit: '' },
  { name: '肝功能', category: '检验科', checked: false, result: '', unit: 'U/L' },
  { name: '肾功能', category: '检验科', checked: false, result: '', unit: 'μmol/L' },
  { name: '电解质', category: '检验科', checked: false, result: '', unit: 'mmol/L' },
  { name: '血糖', category: '检验科', checked: false, result: '', unit: 'mmol/L' },
  { name: '血脂', category: '检验科', checked: false, result: '', unit: 'mmol/L' },
  { name: '心肌酶谱', category: '检验科', checked: false, result: '', unit: 'U/L' },
  { name: '凝血功能', category: '检验科', checked: false, result: '', unit: 's' },
  { name: '甲状腺功能（甲功）', category: '检验科', checked: false, result: '', unit: 'mIU/L' },
  { name: '肿瘤标志物', category: '检验科', checked: false, result: '', unit: 'ng/mL' },
  { name: '乙肝两对半', category: '检验科', checked: false, result: '', unit: '' },
  { name: '丙肝抗体', category: '检验科', checked: false, result: '', unit: '' },
  { name: '梅毒抗体', category: '检验科', checked: false, result: '', unit: '' },
  { name: 'HIV抗体', category: '检验科', checked: false, result: '', unit: '' },
  { name: '血沉', category: '检验科', checked: false, result: '', unit: 'mm/h' },
  { name: 'C反应蛋白(CRP)', category: '检验科', checked: false, result: '', unit: 'mg/L' },
  { name: '降钙素原(PCT)', category: '检验科', checked: false, result: '', unit: 'ng/mL' },
  { name: '血淀粉酶', category: '检验科', checked: false, result: '', unit: 'U/L' },
  { name: '尿淀粉酶', category: '检验科', checked: false, result: '', unit: 'U/L' },
  // 放射科
  { name: '胸部X线', category: '放射科', checked: false, result: '', unit: '' },
  { name: '头颅CT', category: '放射科', checked: false, result: '', unit: '' },
  { name: '胸部CT', category: '放射科', checked: false, result: '', unit: '' },
  { name: '腹部CT', category: '放射科', checked: false, result: '', unit: '' },
  { name: '头颅MRI', category: '放射科', checked: false, result: '', unit: '' },
  { name: '脊柱MRI', category: '放射科', checked: false, result: '', unit: '' },
  // 超声科
  { name: '腹部B超（肝胆胰脾）', category: '超声科', checked: false, result: '', unit: '' },
  { name: '泌尿系B超', category: '超声科', checked: false, result: '', unit: '' },
  { name: '心脏彩超（超声心动图）', category: '超声科', checked: false, result: '', unit: '' },
  { name: '甲状腺B超', category: '超声科', checked: false, result: '', unit: '' },
  { name: '乳腺B超', category: '超声科', checked: false, result: '', unit: '' },
  { name: '妇科B超', category: '超声科', checked: false, result: '', unit: '' },
  { name: '血管彩超', category: '超声科', checked: false, result: '', unit: '' },
  // 功能科
  { name: '常规心电图', category: '功能科', checked: false, result: '', unit: '' },
  { name: '动态心电图(Holter)', category: '功能科', checked: false, result: '', unit: '' },
  { name: '脑电图', category: '功能科', checked: false, result: '', unit: '' },
  { name: '肺功能', category: '功能科', checked: false, result: '', unit: 'L' },
  { name: '肌电图', category: '功能科', checked: false, result: '', unit: '' },
  { name: '胃镜', category: '功能科', checked: false, result: '', unit: '' },
  { name: '肠镜', category: '功能科', checked: false, result: '', unit: '' },
];

const AUX_CHECK_CATEGORIES = [
  '检验科',
  '放射科',
  '超声科',
  '功能科',
  '心理测评科',
  '内镜中心',
  '病理科',
  '核医学科',
] as const;

interface AuxCheckItem {
  name: string;
  category: string;
  checked: boolean;
  result: string;
  unit: string;
}

// 签名医生
interface SignDoctor {
  name: string;
  signed: boolean;
}

// 精神心理科医生库（乐姓医生）
const PSYCHOLOGY_DOCTORS = [
  '乐可', '乐清', '乐意', '乐怡', '乐康', '乐宁', '乐安', '乐梵',
];

interface PrescriptionItem {
  id: string;
  drugId: string;
  genericName: string;
  brandName: string;
  dosageForm: string;
  spec: string;
  manufacturer: string;
  usage: string;
  dosage: string;
  dosageUnit: string;
  frequency: string;
  days: number;
  quantity: number;
  unit: string;
  price: number;
  note: string;
  patientRefused: boolean;
}

const DOSAGE_UNIT_OPTIONS = [
  'mg', 'g', 'ml', '片', '粒', '袋', '支', 'IU', '瓶', '盒',
];

function displayGender(gender?: string): string {
  if (!gender) return '-';
  return gender;
}

// 手机号显示：空显示为"-"
function displayPhone(phone?: string): string {
  if (!phone) return '-';
  return phone;
}

interface HistoryRecord {
  id: string;
  visitDate: string;
  department: string;
  diagnosis: string;
  doctor: string;
  chiefComplaint?: string;
  presentIllness?: string;
  treatmentPlan?: string;
  pastDisease?: string;
  pastSurgery?: string;
  pastTransfusion?: string;
  pastAllergy?: string;
  personalHistory?: string;
  familyHistory?: string;
  peGeneral?: string;
  peHead?: string;
  peNeck?: string;
  peChest?: string;
  peAbdomen?: string;
  peExtremities?: string;
  peNervous?: string;
  treatmentOpinion?: string;
  treatDrug?: string;
  treatSurgery?: string;
  treatPsychology?: string;
  treatRehab?: string;
  treatOther?: string;
}

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
}

function isSubcategory(name: string): boolean {
  if (!name) return false;
  if (name.startsWith('伴') || name.startsWith('伴有') || name.startsWith('不伴')) return true;
  if (['轻度', '中度', '重度', '极重度'].includes(name)) return true;
  if (name.endsWith('起病')) return true;
  if (name.endsWith('指向')) return true;
  if (name.startsWith('以') && name.endsWith('为主')) return true;
  if (['发作性', '持续性', '间歇性', '慢性', '急性', '亚急性'].includes(name)) return true;
  return false;
}

function mergeDiagnosisSubcategories(items: DiagnosisOption[]): DiagnosisOption[] {
  if (!items || items.length === 0) return [];
  const result: DiagnosisOption[] = [];
  for (const item of items) {
    const last = result[result.length - 1];
    if (last && isSubcategory(item.name)) {
      let mergedName: string;
      const lastEndsWithOpenParen = last.name.endsWith('（');
      const itemHasCloseParen = item.name.includes('）');
      if (lastEndsWithOpenParen && itemHasCloseParen) {
        const inner = item.name.startsWith('（') ? item.name.slice(1) : item.name;
        mergedName = last.name + inner;
      } else if (last.name.includes('（') && last.name.endsWith('）')) {
        const idx = last.name.lastIndexOf('）');
        mergedName = last.name.slice(0, idx) + '，' + item.name + last.name.slice(idx);
      } else {
        mergedName = last.name + '（' + item.name + '）';
      }
      const mergedCode = last.code || item.code;
      result[result.length - 1] = {
        key: last.key,
        name: mergedName,
        code: mergedCode,
      };
    } else {
      result.push({ ...item });
    }
  }
  return result;
}

// 手术治疗条目
interface SurgeryOrderItem {
  id: string;
  surgeryName: string;
  surgeryCode: string;
  department: string;
  level: string;
  plannedDate: string;
  anesthesia: string;
  preOpPreparation: string;
  patientRefused: boolean;
}

// 心理治疗条目
interface PsychotherapyItem {
  id: string;
  method: string;
  frequency: string;
  course: string;
  therapist: string;
  patientRefused: boolean;
}

// 量表任务
interface ScaleTask {
  id: string;
  scaleKey: string;
  scaleName: string;
  patientName: string;
  patientId?: string;
  createdAt: string;
  qrCodeUrl: string;
  testUrl: string;
}

// 康复治疗条目
interface RehabItem {
  id: string;
  project: string;
  frequency: string;
  course: string;
  patientRefused: boolean;
}

// 其他治疗条目
interface OtherTreatmentItem {
  id: string;
  project: string;
  frequency: string;
  course: string;
  price?: number;
  patientRefused: boolean;
}

// 医嘱条目（长期/临时共用）
interface MedicalOrderItem {
  id: string;
  content: string;
  usage: string;
  frequency: string;
  startTime: string;
  patientRefused: boolean;
}

// 心理治疗方式选项
const PSYCHOTHERAPY_METHODS = [
  '认知行为治疗',
  '精神分析治疗',
  '家庭治疗',
  '团体治疗',
  '沙盘治疗',
  '绘画治疗',
  '音乐治疗',
  '催眠治疗',
  '森田治疗',
  '正念治疗',
  '无抽搐电休克治疗（MECT）',
  '重复经颅磁刺激治疗（rTMS）',
  '经颅直流电刺激（tDCS）',
  '脑电生物反馈治疗',
];

// 康复项目选项
const REHAB_PROJECTS = [
  '运动疗法',
  '作业疗法',
  '物理因子治疗',
  '言语治疗',
  '吞咽训练',
];

// 长期医嘱类型选项
const LONG_TERM_ORDER_TYPES = [
  '输液',
  '口服药',
  '肌注',
  '检查',
  '护理',
  '饮食',
];

interface OutpatientRecord {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  department: string;
  visitNo: string;
  regNo: string;
  visitTime: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: {
    diseaseHistory: string;
    surgeryHistory: string;
    transfusionHistory: string;
    allergyHistory: string;
  };
  personalHistory: string;
  familyHistory: string;
  physicalExam: {
    general: string;
    head: string;
    neck: string;
    chest: string;
    abdomen: string;
    extremities: string;
    nervous: string;
  };
  auxChecks: AuxCheckItem[];
  diagnosis: string;
  treatmentOpinion: string;
  treatmentPlan: {
    drug: string;
    surgery: string;
    psychology: string;
    rehab: string;
    other: string | OtherTreatmentItem[];
  };
  prescriptions: PrescriptionItem[];
  doctorName: string;
}

const STORAGE_KEY = 'his_outpatient_records';

const ADMISSION_CERT_STORAGE_KEY = 'his_admission_certificates';
// 当前出诊科室本地存储 key
const DEPT_STORAGE_KEY = 'his_current_dept';

// 住院证数据结构：门诊开具后，入院登记页面可读取并办理入院
interface AdmissionCertificate {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  diagnosis: string;          // 初步诊断
  targetDepartment: string;   // 拟收住院科室名称
  targetWard?: string;         // 预约病区
  targetDeptId?: string;      // 拟收住院科室ID（如有）
  admissionDate: string;      // 建议住院日期
  doctorName: string;         // 开证医生
  doctorId?: string;
  createdAt: string;
  status: 'pending' | 'admitted' | 'cancelled'; // 待入院/已入院/已取消
  campus?: string;            // 院区
  admissionReason?: string;   // 住院原因
  doctorSuggestion?: string;  // 医师建议
}

function StatusBadge({ status }: { status: Patient['status'] }) {
  const variantMap: Record<Patient['status'], string> = {
    待诊: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
    接诊中: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
    已完成: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100',
  };
  return (
    <Badge className={variantMap[status]} variant="secondary">
      {status}
    </Badge>
  );
}

type StatusFilter = 'all' | '待诊' | '接诊中' | '已完成';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  iconBg: string;
  iconColor: string;
  active?: boolean;
  onClick?: () => void;
}

function StatCard({ icon, value, label, iconBg, iconColor, active, onClick }: StatCardProps) {
  return (
    <Card
      className={`overflow-hidden hover:shadow-md transition-all cursor-pointer ${active ? 'ring-2 ring-blue-500 border-blue-500' : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h3 className="text-sm font-semibold text-slate-700 pb-1 border-b border-slate-200 flex items-center gap-2 print:text-[12px] print:pb-0.5">
      <span className="text-blue-600">{icon}</span>
      {title}
    </h3>
  );
}

export default function ClinicWorkstationPage() {
  const { departments: serverDepartments } = useDepartmentSearch();
  const CLINIC_DEPARTMENTS = serverDepartments.length > 0 ? serverDepartments : EXTRA_DEPARTMENTS;
  const DEPT_NAME_BY_ID = useMemo(
    () => CLINIC_DEPARTMENTS.reduce(
      (acc, d) => ({ ...acc, [d.id]: d.name }),
      {} as Record<string, string>,
    ),
    [CLINIC_DEPARTMENTS],
  );
  const DEPT_ID_BY_NAME = useMemo(
    () => CLINIC_DEPARTMENTS.reduce(
      (acc, d) => ({ ...acc, [d.name]: d.id }),
      {} as Record<string, string>,
    ),
    [CLINIC_DEPARTMENTS],
  );
  const { profile } = useDoctorProfile();
  const { user } = useHisAuth();

  // 候诊队列由服务端挂号记录生成，不再使用 localStorage / mock 数据
  const [patients, setPatients] = useState<Patient[]>([]);
  const [queueLoading, setQueueLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setQueueLoading(true);
    hisApi.listRegistrations()
      .then((list) => {
        if (cancelled) return;
        const queue: Patient[] = (list ?? [])
          .filter((r) => r.status === '已挂号')
          .map((r) => ({
            id: `reg:${r.id}`,
            patientNo: r.outpatientNo || r.regNo,
            outpatientNo: r.outpatientNo,
            name: r.patientName,
            gender: r.gender,
            age: r.age,
            phone: '',
            idCard: '',
            address: '',
            department: r.department,
            bedNo: '',
            patientType: '门诊',
            diagnosis: '',
            status: '待诊',
            createdAt: r.regTime,
          }));
        setPatients(queue);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPatients([]);
          logger.error('加载候诊队列失败', err);
        }
      })
      .finally(() => {
        if (!cancelled) setQueueLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 状态筛选（点击数字卡片切换）
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // 辅助检查弹窗
  const [examRequestOpen, setExamRequestOpen] = useState(false);

  // 加号弹窗状态
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const { patients: patientList, addPatient: addPatientToList, updatePatient: updatePatientInStore, removePatient } = usePatients();
  const [addPatient, setAddPatient] = useState<import('@client/src/data/patients').Patient | null>(null);
  const [addPatientDiagnosis, setAddPatientDiagnosis] = useState('');
  const [addPatientPhone, setAddPatientPhone] = useState('');
  const [addRegType, setAddRegType] = useState<'普通' | '副主任' | '专家' | '急诊'>('普通');
  const [addPatientDept, setAddPatientDept] = useState('');
  const [addPatientDoctor, setAddPatientDoctor] = useState<string>('');
  const [addPatientSubmitting, setAddPatientSubmitting] = useState(false);

  // 患者搜索（HIS 患者库异步搜索）
  const [patientSearchResults, setPatientSearchResults] = useState<import('@client/src/data/patients').Patient[]>([]);
  const [patientSearching, setPatientSearching] = useState(false);
  const patientSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePatientSearch = useCallback((keyword: string) => {
    if (patientSearchTimerRef.current) {
      clearTimeout(patientSearchTimerRef.current);
    }
    const kw = keyword.trim();
    if (!kw) {
      setPatientSearchResults([]);
      return;
    }
    patientSearchTimerRef.current = setTimeout(async () => {
      setPatientSearching(true);
      try {
        const [outpatientRes, inpatientRes] = await Promise.all([
          hisApi.searchPatients({ keyword: kw, page: 1, pageSize: 20 }),
          hisApi.listInpatients({ keyword: kw, page: 1, pageSize: 20 }),
        ]);
        const existingIds = new Set(patientList.map((p: { id: string }) => p.id));
        const outPatients = outpatientRes.items
          .filter((item) => !existingIds.has(item.id))
          .map((item) => ({
            id: item.id,
            patientNo: item.patientNo,
            name: item.name,
            gender: (item.gender as '男' | '女' | '其他') || '男',
            age: parseInt(item.age, 10) || 0,
            phone: item.phone || '',
            idCard: item.idCard || '',
            address: item.address || '',
            department: '',
            bedNo: '',
            patientType: (item.patientType as '门诊' | '住院') || '门诊',
            diagnosis: '',
          }));
        const inPatients = inpatientRes.items
          .filter((ip) => !existingIds.has(ip.id))
          .map((ip) => ({
            id: ip.id,
            patientNo: ip.inpatientNo,
            inpatientNo: ip.inpatientNo,
            name: ip.patientName,
            gender: (ip.gender as '男' | '女' | '其他') || '男',
            age: ip.age ? Number(ip.age) || 0 : 0,
            phone: ip.phone || '',
            idCard: ip.idCard || '',
            address: ip.address || '',
            department: ip.currentDeptName || ip.admittingDeptName || '',
            bedNo: ip.bedNo || '',
            patientType: '住院' as const,
            diagnosis: ip.diagnosis || '',
          }));
        setPatientSearchResults([...outPatients, ...inPatients]);
      } catch (err) {
        // 搜索失败时静默，继续使用本地患者列表
        setPatientSearchResults([]);
      } finally {
        setPatientSearching(false);
      }
    }, 300);
  }, [patientList]);

  // 合并本地患者 + 搜索结果（用于 PatientSelect 展示）
  const combinedPatientItems = useMemo(() => {
    if (patientSearchResults.length === 0) return patientList;
    const existingIds = new Set(patientList.map((p: { id: string }) => p.id));
    const fromSearch = patientSearchResults.filter((p) => !existingIds.has(p.id));
    return [...patientList, ...fromSearch];
  }, [patientList, patientSearchResults]);
  // 当前出诊科室（优先沿用上次选择，否则取 HIS 登录医生所在科室）
  const [currentDept, setCurrentDept] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DEPT_STORAGE_KEY);
      if (saved && DEPT_ID_BY_NAME[saved]) return saved;
      const raw = localStorage.getItem('his_user');
      if (raw) {
        const user = JSON.parse(raw) as { department?: string };
        const dept = (user?.department || '').trim();
        if (dept && DEPT_ID_BY_NAME[dept]) return dept;
      }
    } catch {
      // ignore
    }
    return '全科医学科';
  });

  // 组件卸载时清理搜索防抖定时器，避免回调在卸载后触发 setState
  useEffect(() => {
    return () => {
      if (patientSearchTimerRef.current) {
        clearTimeout(patientSearchTimerRef.current);
        patientSearchTimerRef.current = null;
      }
    };
  }, []);

  // 科室切换：保存到 localStorage
  const handleDeptChange = (dept: string) => {
    setCurrentDept(dept);
    try {
      localStorage.setItem(DEPT_STORAGE_KEY, dept);
    } catch {
      // ignore
    }
    toast(`已切换至 ${dept}`);
  };

  // 按当前科室和状态筛选候诊队列
  const filteredPatients: Patient[] = useMemo(() => {
    return patients.filter((p) => {
      if (p.department !== currentDept) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });
  }, [patients, currentDept, statusFilter]);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  // 住院证表单
  const [diagnosis, setDiagnosis] = useState('');
  const [admissionDept, setAdmissionDept] = useState('');
  const [admissionWard, setAdmissionWard] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');
  const [doctorSuggestion, setDoctorSuggestion] = useState('');

  // 转住院医嘱表单
  const [admissionDx, setAdmissionDx] = useState('');
  const [transferType, setTransferType] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [receiveDept, setReceiveDept] = useState('');
  // 上传历史病历的批量loading状态
  const [uploadingHistoryIds, setUploadingHistoryIds] = useState<Set<string>>(new Set());

  // ========== 门诊接诊完整病历表单 ==========
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [presentIllness, setPresentIllness] = useState('');

  // 既往史（可折叠）
  const [pastHistoryCollapsed, setPastHistoryCollapsed] = useState(false);
  const [pastDisease, setPastDisease] = useState('');
  const [pastSurgery, setPastSurgery] = useState('');
  const [pastTransfusion, setPastTransfusion] = useState('');
  const [pastAllergy, setPastAllergy] = useState('');

  // 个人史 + 家族史
  const [personalHistory, setPersonalHistory] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');

  // 体格检查
  const [peGeneral, setPeGeneral] = useState('');
  const [peHead, setPeHead] = useState('');
  const [peNeck, setPeNeck] = useState('');
  const [peChest, setPeChest] = useState('');
  const [peAbdomen, setPeAbdomen] = useState('');
  const [peExtremities, setPeExtremities] = useState('');
  const [peNervous, setPeNervous] = useState('');

  // 辅助检查
  const [auxChecks, setAuxChecks] = useState<AuxCheckItem[]>([]);
  const [newCheckName, setNewCheckName] = useState('');

  // 诊断
  const [consultDiagnosis, setConsultDiagnosis] = useState('');
  const [diagnosisOptions, setDiagnosisOptions] = useState<DiagnosisOption[]>([]);
  const [customDiagnoses, setCustomDiagnoses] = useState<DiagnosisOption[]>([]);
  const [icd10Loaded, setIcd10Loaded] = useState(false);
  const isSettingFromOptionsRef = useRef(false);

  useEffect(() => {
    loadIcd10()
      .then(() => setIcd10Loaded(true))
      .catch(() => setIcd10Loaded(true));
  }, []);

  const allDiagnosisOptions = useMemo(() => {
    const icdItems: DiagnosisOption[] = getIcd10Entries().map((entry: IcdEntry) => ({
      key: entry.key,
      name: entry.name,
      code: entry.code,
    }));
    const customMap = new Map<string, DiagnosisOption>();
    for (const c of customDiagnoses) customMap.set(c.key, c);
    for (const it of icdItems) {
      if (!customMap.has(it.key)) customMap.set(it.key, it);
    }
    return Array.from(customMap.values());
  }, [customDiagnoses, icd10Loaded]);

  const handleDiagnosisOptionsChange = (items: DiagnosisOption | DiagnosisOption[]) => {
    const arr = Array.isArray(items) ? items : [items];
    isSettingFromOptionsRef.current = true;
    setDiagnosisOptions(arr);
    // 同步格式化为编号字符串写回 consultDiagnosis
    const merged = mergeDiagnosisSubcategories(arr);
    const str = merged.map((item: DiagnosisOption, i: number) => `${i + 1}. ${item.name}`).join('\n');
    setConsultDiagnosis(str);
    // 微任务后重置标记，确保外部 setConsultDiagnosis 仍能触发同步
    queueMicrotask(() => {
      isSettingFromOptionsRef.current = false;
    });
  };

  // 从字符串初始化 diagnosisOptions（当外部设置 consultDiagnosis 时）
  useEffect(() => {
    if (isSettingFromOptionsRef.current) return;
    if (!consultDiagnosis.trim()) {
      setDiagnosisOptions([]);
      return;
    }
    const lines = consultDiagnosis.split('\n').filter((line: string) => line.trim());
    const icdMap = new Map<string, DiagnosisOption>();
    for (const entry of getIcd10Entries()) {
      icdMap.set(entry.name, { key: entry.key, name: entry.name, code: entry.code });
    }
    const opts: DiagnosisOption[] = lines.map((line: string, i: number) => {
      const name = line.replace(/^\d+\.\s*/, '').trim();
      const matched = icdMap.get(name);
      if (matched) return matched;
      return { key: `init-custom-${i}-${name}`, name, code: '' };
    });
    setDiagnosisOptions(mergeDiagnosisSubcategories(opts));
  }, [consultDiagnosis, icd10Loaded]);

  // 诊疗意见
  const [treatmentOpinion, setTreatmentOpinion] = useState('');

  // 治疗计划 Tab（5类：药物/手术/心理/康复/其他）
  const [treatTab, setTreatTab] = useState<'drug' | 'surgery' | 'psychology' | 'rehab' | 'other'>('drug');
  const [treatDrug, setTreatDrug] = useState('');
  const [treatSurgery, setTreatSurgery] = useState('');
  const [treatPsychology, setTreatPsychology] = useState('');
  const [treatRehab, setTreatRehab] = useState('');
  const [treatOther, setTreatOther] = useState('');

  // 手术治疗-搜索与已选列表
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryOrders, setSurgeryOrders] = useState<SurgeryOrderItem[]>([]);

  // 心理治疗列表
  const [psychotherapyList, setPsychotherapyList] = useState<PsychotherapyItem[]>([]);

  // 康复治疗列表
  const [rehabList, setRehabList] = useState<RehabItem[]>([]);

  // 其他治疗列表
  const [otherTreatmentList, setOtherTreatmentList] = useState<OtherTreatmentItem[]>([]);

  // 医嘱：长期医嘱 + 临时医嘱
  const [longTermOrders, setLongTermOrders] = useState<MedicalOrderItem[]>([]);
  const [tempOrders, setTempOrders] = useState<MedicalOrderItem[]>([]);
  const [orderTab, setOrderTab] = useState<'long' | 'temp'>('long');
  const [newOrderContent, setNewOrderContent] = useState('');
  const [newOrderUsage, setNewOrderUsage] = useState('');
  const [newOrderFrequency, setNewOrderFrequency] = useState('每日1次(QD)');
  const [orderDrugSearchOpen, setOrderDrugSearchOpen] = useState(false);
  const [orderDrugSearchResults, setOrderDrugSearchResults] = useState<DrugSpecItem[]>([]);


  // 处方药品
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([]);
  // 加药弹窗
  const [drugDialogOpen, setDrugDialogOpen] = useState(false);
  const [drugDialogDrug, setDrugDialogDrug] = useState<DrugSpecItem | null>(null);
  const [drugDialogDosage, setDrugDialogDosage] = useState('');
  const [drugDialogDosageUnit, setDrugDialogDosageUnit] = useState('mg');
  const [drugDialogUsage, setDrugDialogUsage] = useState('');
  const [drugDialogFrequency, setDrugDialogFrequency] = useState('每日1次(QD)');
  const [drugDialogDays, setDrugDialogDays] = useState(7);
  const [drugDialogQuantity, setDrugDialogQuantity] = useState(1);
  const [drugDialogUnit, setDrugDialogUnit] = useState('盒');
  const [drugDialogNote, setDrugDialogNote] = useState('');

  // 历史病历
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  // 右侧展示完整病历
  const [detailRecord, setDetailRecord] = useState<OutpatientRecord | null>(null);

  // 医师签名状态：多位医生，每位独立签名状态
  const [signDoctors, setSignDoctors] = useState<SignDoctor[]>([]);
  const [addDoctorDropdownOpen, setAddDoctorDropdownOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // ========== Bug修复：表单脏状态 & 编辑中记录ID ==========
  // 标记当前接诊表单是否有未保存的修改，用于重新编辑/切换患者前的确认
  const [isFormDirty, setIsFormDirty] = useState(false);
  // 当前正在编辑的历史病历ID（null=新建病历），保存时用于更新而非新增
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  // 上传后台loading状态
  const [uploading, setUploading] = useState(false);
  // 放弃当前编辑确认弹窗
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  // 待执行的加载操作（确认放弃后执行的回调）
  const [pendingLoadAction, setPendingLoadAction] = useState<(() => void) | null>(null);
  const [admissionSignDoctor, setAdmissionSignDoctor] = useState('');
  const [transferSignDoctor, setTransferSignDoctor] = useState('');
  const [recordStamped, setRecordStamped] = useState(false);

  // 当前登录医生姓名：优先 useHisAuth，其次 useDoctorProfile，最后 localStorage his_user
  const currentDoctorName: string = useMemo(() => {
    if (user?.realName) return user.realName;
    if (profile.name) return profile.name;
    try {
      const saved = localStorage.getItem('his_user');
      if (saved) {
        const u = JSON.parse(saved);
        if (u?.realName) return u.realName;
      }
    } catch {
      // ignore
    }
    return '乐可';
  }, [user, profile.name]);

  // ========== 签名医生管理 ==========
  const addSignDoctor = (name: string) => {
    setSignDoctors((prev) => {
      if (prev.some((d) => d.name === name)) return prev;
      return [...prev, { name, signed: false }];
    });
    setAddDoctorDropdownOpen(false);
  };

  const removeSignDoctor = (name: string) => {
    setSignDoctors((prev) => {
      if (prev.length <= 1) return prev; // 至少保留一位医生
      return prev.filter((d) => d.name !== name);
    });
  };

  // 从 doctorName 字符串解析医生列表
  const parseSignDoctors = (doctorNameStr: string | undefined): SignDoctor[] => {
    if (!doctorNameStr) return [{ name: currentDoctorName, signed: false }];
    const names = doctorNameStr.split(/[、,，\s]+/).filter(Boolean);
    if (names.length === 0) return [{ name: currentDoctorName, signed: false }];
    return names.map((n) => ({ name: n, signed: false }));
  };

  // 医生列表拼接为字符串（用于保存）
  const joinSignDoctors = (doctors: SignDoctor[]): string => {
    return doctors.map((d) => d.name).join('、');
  };

  // 量表任务弹窗
  const [scaleModalOpen, setScaleModalOpen] = useState(false);
  const [selectedScaleKeys, setSelectedScaleKeys] = useState<string[]>([]);
  const [scalePatientName, setScalePatientName] = useState('');
  const [scalePatientId, setScalePatientId] = useState('');
  const [generatedScaleTasks, setGeneratedScaleTasks] = useState<ScaleTask[]>([]);
  const [scaleSearchText, setScaleSearchText] = useState('');
  const [scaleCategoryFilter, setScaleCategoryFilter] = useState<string>('all');
  const [completedScaleKeys, setCompletedScaleKeys] = useState<Set<string>>(new Set());
  const [completedScalesLoading, setCompletedScalesLoading] = useState<boolean>(false);

  // 心理测评结果 + 报告查看
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
  const [assessmentReportOpen, setAssessmentReportOpen] = useState(false);
  const [assessmentReportLoading, setAssessmentReportLoading] = useState(false);
  const [hisAssessmentSyncStatus, setHisAssessmentSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'failed'>('idle');

  // 患者信息编辑
  const [editingPatientInfo, setEditingPatientInfo] = useState(false);
  const [patientEditForm, setPatientEditForm] = useState({
    name: '',
    gender: '男' as '男' | '女' | '未知',
    age: 0,
    birthDate: '',
    phone: '',
    address: '',
    occupation: '',
    idCard: '',
    contactPerson: '',
    maritalStatus: '',
  });

  // 检查结果录入弹窗
  const [examResultListOpen, setExamResultListOpen] = useState(false);
  const [editingExamRecordId, setEditingExamRecordId] = useState<string>('');
  const [examResultList, setExamResultList] = useState<HisExamRequest[]>([]);
  const [examResultListLoading, setExamResultListLoading] = useState(false);

  useEffect(() => {
    if (!examResultListOpen) return;
    let cancelled = false;
    setExamResultListLoading(true);
    hisApi.listExamRequests()
      .then((list) => {
        if (!cancelled) setExamResultList(list ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setExamResultList([]);
          logger.error('加载检查申请列表失败', err);
        }
      })
      .finally(() => {
        if (!cancelled) setExamResultListLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [examResultListOpen]);

  // 分类 key → 中文名映射
  const scaleCategoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of SCALE_CATEGORIES) {
      map[c.key] = c.name;
    }
    return map;
  }, []);

  // 全量量表列表（从 SCALE_LIST_FOR_EXAM 读取，已包含 scales + EXTRA_EXAM_SCALES，支持别名搜索+分类筛选）
  const availableScales = useMemo(() => {
    const all = SCALE_LIST_FOR_EXAM;
    const keyword = scaleSearchText.trim().toLowerCase();
    return all
      .filter((s) => !s.noQuestions)
      .filter((s) => scaleCategoryFilter === 'all' || s.category === scaleCategoryFilter)
      .filter((s) => {
        if (!keyword) return true;
        const nameMatch = s.name.toLowerCase().includes(keyword);
        const keyMatch = s.key.toLowerCase().includes(keyword);
        const aliasMatch = (s.aliases || []).some((alias) =>
          alias.toLowerCase().includes(keyword),
        );
        const categoryMatch = (scaleCategoryNameMap[s.category] || '').toLowerCase().includes(keyword);
        return nameMatch || keyMatch || aliasMatch || categoryMatch;
      })
      .map((s) => ({
        key: s.key,
        name: s.name,
        category: s.category,
        categoryName: scaleCategoryNameMap[s.category] || '其他',
        aliases: s.aliases || [],
        price: s.price,
      }));
  }, [scaleSearchText, scaleCategoryFilter, scaleCategoryNameMap]);

  // 量表价格表
  const getScalePrice = (key: string): number => {
    const priceMap: Record<string, number> = {
      scl90: 80, sds: 40, sas: 40, brms: 50, saps: 60,
      mdq: 30, ssi: 40, hcl32: 40, epq: 60, iq: 120, raven: 80,
      panss: 80, ymrs: 60, hrsd: 50, hama: 50, phq9: 30, gad7: 30,
      epds: 35, pcl5: 50, mssmhs: 50, tess: 50, adl: 40,
      psqi: 40, ybocs: 50, bdi2: 50, bai: 50,
    };
    return priceMap[key] ?? 50;
  };

  // 心理治疗师选项（从后端用户列表筛选）
  const [therapistOptions, setTherapistOptions] = useState<{ id: string; name: string; title: string; label: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.his.listUsers({ role: 'doctor' });
        if (cancelled) return;
        const users = res.items || [];
        const opts = users
          .filter((u) => u.isActive)
          .filter((u) => {
            const dept = u.department || '';
            const title = u.title || '';
            return (
              dept.includes('心理') ||
              dept.includes('精神') ||
              dept.includes('心身') ||
              title.includes('心理治疗') ||
              title.includes('治疗师')
            );
          })
          .map((u) => ({
            id: u.id,
            name: u.realName,
            title: u.title || '',
            label: `${u.realName}（${u.title || '医师'}）`,
          }));
        setTherapistOptions(opts);
      } catch {
        if (!cancelled) setTherapistOptions([]);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // 其他治疗项目选项（从手术/治疗库筛选：中医科+精神科/心理科）
  const otherTreatmentOptions = useMemo(() => {
    return SURGERY_LIBRARY.filter((s) =>
      s.dept === '中医科' ||
      s.dept === '精神科/心理科' ||
      s.dept === '精神科/神经调控' ||
      s.dept === '康复科'
    ).map((s) => ({
      id: s.id,
      name: s.name,
      dept: s.dept,
      price: s.price,
      label: s.name,
    }));
  }, []);

  const deptPatients = patients.filter((p) => p.department === currentDept);
  const totalCount = deptPatients.length;
  const waitingCount = deptPatients.filter((p) => p.status === '待诊').length;
  const inProgressCount = deptPatients.filter((p) => p.status === '接诊中').length;
  const completedCount = deptPatients.filter((p) => p.status === '已完成').length;

  // 手术选择弹窗回调：将 SurgeryEntry 转换为 SurgeryOrderItem 并加入列表
  const handleSurgeryPickerSelect = (items: SurgeryEntry[]) => {
    const newItems: SurgeryOrderItem[] = items.map((item) => ({
      id: `surg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${item.code}`,
      surgeryName: item.name,
      surgeryCode: item.code,
      department: item.chapter || '',
      level: item.level || '',
      plannedDate: '',
      anesthesia: '',
      preOpPreparation: '',
      patientRefused: false,
    }));
    setSurgeryOrders((prev) => [...prev, ...newItems]);
  };

  const prescriptionTotal = useMemo(() => {
    return prescriptions.reduce((sum: number, p: PrescriptionItem) => {
      return sum + p.price * p.quantity;
    }, 0);
  }, [prescriptions]);

  // ========== Bug 2: 表单脏状态监听 ==========
  // 监听关键字段变化，自动标记表单为未保存
  // initialSnapshotRef 在 openConsultDialog / loadRecordIntoForm 时被写入快照
  // 当字段值与快照不同即为脏状态
  const formSnapshotRef = useRef<{
    chiefComplaint: string;
    presentIllness: string;
    consultDiagnosis: string;
    treatmentOpinion: string;
    prescriptionsLen: number;
  } | null>(null);

  useEffect(() => {
    if (!consultOpen || !formSnapshotRef.current) return;
    const snap = formSnapshotRef.current;
    const isDirty =
      chiefComplaint !== snap.chiefComplaint ||
      presentIllness !== snap.presentIllness ||
      consultDiagnosis !== snap.consultDiagnosis ||
      treatmentOpinion !== snap.treatmentOpinion ||
      prescriptions.length !== snap.prescriptionsLen;
    setIsFormDirty(isDirty);
  }, [chiefComplaint, presentIllness, consultDiagnosis, treatmentOpinion, prescriptions.length, consultOpen]);

  // 加载最新病历详情（用于右侧展示）
  const loadLatestRecordDetail = (patientId: string) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setDetailRecord(null);
        return;
      }
      const records: OutpatientRecord[] = JSON.parse(raw);
      const patientRecords = records
        .filter((r: OutpatientRecord) => r.patientId === patientId)
        .sort((a: OutpatientRecord, b: OutpatientRecord) =>
          b.visitTime.localeCompare(a.visitTime)
        );
      setDetailRecord(patientRecords[0] || null);
    } catch {
      setDetailRecord(null);
    }
  };

  // ========== 历史病历加载 ==========
  // 从 localStorage 读取该患者的历史门诊记录，按时间倒序排列
  // 若无本地记录则返回 4 条 mock 数据，确保页面有内容可展示和引用
  const loadHistoryRecords = (patientId: string) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setHistoryRecords([]);
        return;
      }
      const records: OutpatientRecord[] = JSON.parse(raw);
      const patientRecords = records
        .filter((r: OutpatientRecord) => r.patientId === patientId)
        .sort((a: OutpatientRecord, b: OutpatientRecord) =>
          b.visitTime.localeCompare(a.visitTime)
        )
        .map((r: OutpatientRecord): HistoryRecord => ({
          id: r.id,
          visitDate: r.visitTime.split('T')[0],
          department: r.department,
          diagnosis: r.diagnosis,
          doctor: r.doctorName,
          chiefComplaint: r.chiefComplaint,
          presentIllness: r.presentIllness,
          treatmentPlan: r.treatmentOpinion,
          pastDisease: r.pastHistory?.diseaseHistory,
          pastSurgery: r.pastHistory?.surgeryHistory,
          pastTransfusion: r.pastHistory?.transfusionHistory,
          pastAllergy: r.pastHistory?.allergyHistory,
          personalHistory: r.personalHistory,
          familyHistory: r.familyHistory,
          peGeneral: r.physicalExam?.general,
          peHead: r.physicalExam?.head,
          peNeck: r.physicalExam?.neck,
          peChest: r.physicalExam?.chest,
          peAbdomen: r.physicalExam?.abdomen,
          peExtremities: r.physicalExam?.extremities,
          peNervous: r.physicalExam?.nervous,
          treatmentOpinion: r.treatmentOpinion,
          treatDrug: r.treatmentPlan?.drug,
          treatSurgery: r.treatmentPlan?.surgery,
          treatPsychology: r.treatmentPlan?.psychology,
          treatRehab: r.treatmentPlan?.rehab,
          treatOther: typeof r.treatmentPlan?.other === 'string' ? r.treatmentPlan.other : '',
        }));
      setHistoryRecords(patientRecords);
    } catch {
      setHistoryRecords([]);
    }
  };

  // ========== 保存病历到 localStorage ==========
  // 将当前填写的完整门诊病历（13个区块内容）序列化为 OutpatientRecord 并存入本地存储
  // complete 参数预留用于区分暂存/完成状态，当前两者均持久化完整数据
  // 若 editingRecordId 存在则更新对应记录，否则新增一条
  const saveRecordToStorage = (complete: boolean) => {
    if (!selectedPatient) return;
    const nowIso = new Date().toISOString();
    const record: OutpatientRecord = {
      id: editingRecordId || `record_${Date.now()}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      gender: selectedPatient.gender,
      age: selectedPatient.age,
      department: selectedPatient.department,
      visitNo: selectedPatient.visitNo,
      regNo: selectedPatient.regNo,
      visitTime: nowIso,
      chiefComplaint,
      presentIllness,
      pastHistory: {
        diseaseHistory: pastDisease,
        surgeryHistory: pastSurgery,
        transfusionHistory: pastTransfusion,
        allergyHistory: pastAllergy,
      },
      personalHistory,
      familyHistory,
      physicalExam: {
        general: peGeneral,
        head: peHead,
        neck: peNeck,
        chest: peChest,
        abdomen: peAbdomen,
        extremities: peExtremities,
        nervous: peNervous,
      },
      auxChecks: auxChecks.filter((c) => c.checked),
      diagnosis: consultDiagnosis,
      treatmentOpinion,
       treatmentPlan: {
         drug: treatDrug,
         surgery: treatSurgery,
         psychology: treatPsychology,
         rehab: treatRehab,
          other: otherTreatmentList.length > 0
            ? otherTreatmentList
            : treatOther,
       },
      prescriptions,
      doctorName: joinSignDoctors(signDoctors),
     };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const records: OutpatientRecord[] = raw ? JSON.parse(raw) : [];
      if (editingRecordId) {
        // 重新编辑：更新现有记录
        const idx = records.findIndex((r) => r.id === editingRecordId);
        if (idx >= 0) {
          records[idx] = record;
        } else {
          records.push(record);
        }
      } else {
        records.push(record);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore
    }

    // 同步写入 LEKE clinic_records，确保 HIS 本地保存的病历在 LEKE 门诊列表可见
    // 仅对非后端 UUID 记录做同步：后端记录已通过 API 在 LEKE 列表显示，避免重复
    if (!UUID_REGEX.test(record.id)) {
      try {
        const clinicId = selectedPatient.clinicRecordId;
        saveHisOutpatientAsClinicRecord(record, clinicId);
      } catch (e) {
        logger.error('同步病历到 LEKE 存储失败', e);
      }
    }

    // 保存成功后：更新快照、清除脏状态、记录编辑ID
    formSnapshotRef.current = {
      chiefComplaint,
      presentIllness,
      consultDiagnosis: consultDiagnosis,
      treatmentOpinion,
      prescriptionsLen: prescriptions.length,
    };
    setIsFormDirty(false);
    if (!editingRecordId) {
      setEditingRecordId(record.id);
    }
    // 刷新历史病历列表
    loadHistoryRecords(selectedPatient.id);
    loadLatestRecordDetail(selectedPatient.id);

    return record;
  };

  // 辅助检查选择弹窗状态
  const [auxCheckModalOpen, setAuxCheckModalOpen] = useState(false);
  const [auxCheckTab, setAuxCheckTab] = useState<string>('检验科');
  const [auxCheckSearch, setAuxCheckSearch] = useState('');
  const [auxCheckModalSelected, setAuxCheckModalSelected] = useState<Set<string>>(new Set());
  const [auxCheckCustomName, setAuxCheckCustomName] = useState('');

  // 辅助检查弹窗：按科室+搜索过滤项目
  const filteredExamItems = useMemo(() => {
    const kw = auxCheckSearch.trim().toLowerCase();
    return EXAM_ITEMS.filter((item) => {
      if (item.category !== auxCheckTab) return false;
      if (!kw) return true;
      return (
        item.name.toLowerCase().includes(kw) ||
        item.code.toLowerCase().includes(kw)
      );
    });
  }, [auxCheckTab, auxCheckSearch]);

  // 打开辅助检查弹窗：同步当前已选项目（按名称匹配）
  const openAuxCheckModal = () => {
    const selected = new Set<string>();
    auxChecks.forEach((c) => {
      if (c.checked) selected.add(c.name);
    });
    setAuxCheckModalSelected(selected);
    setAuxCheckSearch('');
    setAuxCheckCustomName('');
    setAuxCheckModalOpen(true);
  };

  // 确认辅助检查选择：追加新选中项到 auxChecks（已有的不重复）
  const confirmAuxCheckSelection = () => {
    setAuxChecks((prev) => {
      const existingNames = new Set(prev.map((c) => c.name));
      const newItems: AuxCheckItem[] = [];
      auxCheckModalSelected.forEach((name) => {
        if (!existingNames.has(name)) {
          const examItem = EXAM_ITEMS.find((e) => e.name === name);
          newItems.push({
            name,
            category: examItem?.category || '自定义',
            checked: true,
            result: '',
            unit: examItem?.unit || '',
          });
        }
      });
      return [...prev, ...newItems];
    });
    setAuxCheckModalOpen(false);
    toast.success(`已添加 ${auxCheckModalSelected.size} 项检查`);
  };

  // 弹窗内切换选中状态
  const toggleExamItem = (name: string) => {
    setAuxCheckModalSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  // 弹窗内添加自定义项目
  const addCustomExamFromModal = () => {
    if (!auxCheckCustomName.trim()) return;
    const name = auxCheckCustomName.trim();
    setAuxCheckModalSelected((prev) => new Set(prev).add(name));
    // 同时加入 EXAM_ITEMS 不现实，直接放入选中集合并在确认时按自定义处理
    // 这里我们需要把自定义项目也能在列表中展示，暂存在选中集中
    setAuxCheckCustomName('');
    toast(`已添加自定义项目：${name}`);
  };

  // 生成量表任务（支持多选）
  const handleGenerateScaleTask = () => {
    if (selectedScaleKeys.length === 0) {
      toast.error('请选择至少一个量表');
      return;
    }
    if (!scalePatientName.trim()) {
      toast.error('请填写受检者姓名');
      return;
    }
    const tasks: ScaleTask[] = selectedScaleKeys.map((key) => {
      const scale = scales[key];
      const meta = availableScales.find((a) => a.key === key);
      const taskId = `scale_${Date.now()}_${key}_${Math.random().toString(36).slice(2, 7)}`;
      const params = new URLSearchParams({ taskId });
      if (scalePatientName.trim()) params.set('patientName', scalePatientName.trim());
      if (selectedPatient?.gender) params.set('gender', selectedPatient.gender);
      if (selectedPatient?.age) params.set('age', String(selectedPatient.age));
      if (selectedPatient?.clinicRecordId) params.set('clinicRecordId', selectedPatient.clinicRecordId);
      if (selectedPatient?.visitNo) params.set('clinicRecordNo', selectedPatient.visitNo);
      const taskPath = `/assessment/${key}?${params.toString()}`;
      const fullUrl = resolveShareUrl(taskPath);
      return {
        id: taskId,
        scaleKey: key,
        scaleName: scale?.name ?? meta?.name ?? key,
        patientName: scalePatientName.trim(),
        patientId: scalePatientId || undefined,
        createdAt: new Date().toISOString(),
        qrCodeUrl: fullUrl,
        testUrl: fullUrl,
      };
    });
    setGeneratedScaleTasks(tasks);
    toast.success(`已生成 ${tasks.length} 个量表任务`);
  };

  // ========== 心理测评：获取测评结果 ==========
  const fetchAssessmentResults = useCallback(async (clinicRecordId: string) => {
    if (!clinicRecordId) return;
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID_REGEX.test(clinicRecordId)) return;
    setAssessmentReportLoading(true);
    try {
      const results = await getAssessmentsByClinicRecordId(clinicRecordId);
      setAssessmentResults(results || []);
      if (results && results.length > 0) {
        setHisAssessmentSyncStatus('synced');
      }
    } catch (err: unknown) {
      logger.warn('获取心理测评结果失败', err);
      setAssessmentResults([]);
    } finally {
      setAssessmentReportLoading(false);
    }
  }, []);

  // 打开测评报告查看
  const handleViewAssessmentReport = () => {
    if (!editingRecordId || editingRecordId.startsWith('record_')) {
      // 本地草稿，暂无后端测评结果
      setAssessmentResults([]);
      setAssessmentReportOpen(true);
      return;
    }
    fetchAssessmentResults(editingRecordId);
    setAssessmentReportOpen(true);
  };

  // ========== 患者信息编辑 ==========
  const startEditPatientInfo = () => {
    if (!selectedPatient) return;
    setPatientEditForm({
      name: selectedPatient.name,
      gender: (selectedPatient.gender as '男' | '女' | '未知') || '未知',
      age: selectedPatient.age || 0,
      birthDate: '',
      phone: selectedPatient.phone || '',
      address: (selectedPatient as unknown as { address?: string }).address || '',
      occupation: (selectedPatient as unknown as { occupation?: string }).occupation || '',
      idCard: (selectedPatient as unknown as { idCard?: string }).idCard || '',
      contactPerson: (selectedPatient as unknown as { contactPerson?: string }).contactPerson || '',
      maritalStatus: (selectedPatient as unknown as { maritalStatus?: string }).maritalStatus || '',
    });
    setEditingPatientInfo(true);
  };

  const handleSavePatientInfo = () => {
    if (!selectedPatient) return;
    // 更新当前 selectedPatient（patients 队列中的对象）
    const updated = {
      ...selectedPatient,
      name: patientEditForm.name,
      gender: patientEditForm.gender as '男' | '女',
      age: patientEditForm.age,
      phone: patientEditForm.phone,
    };
    // 将扩展字段挂到对象上（TypeScript 宽松处理）
    (updated as unknown as Record<string, unknown>).address = patientEditForm.address;
    (updated as unknown as Record<string, unknown>).occupation = patientEditForm.occupation;
    (updated as unknown as Record<string, unknown>).idCard = patientEditForm.idCard;
    (updated as unknown as Record<string, unknown>).contactPerson = patientEditForm.contactPerson;
    (updated as unknown as Record<string, unknown>).maritalStatus = patientEditForm.maritalStatus;
    // 更新 patients 列表
    setPatients((prev) => prev.map((p) => (p.id === selectedPatient.id ? updated : p)));
    setSelectedPatient(updated);
    setEditingPatientInfo(false);
    toast.success('患者信息已更新');
  };

  // 年龄与出生日期联动：出生日期变化时自动计算年龄
  const handleBirthDateChange = (birthDateStr: string) => {
    setPatientEditForm((prev) => ({ ...prev, birthDate: birthDateStr }));
    if (birthDateStr) {
      const birth = new Date(birthDateStr);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age -= 1;
      }
      if (age >= 0) {
        setPatientEditForm((prev) => ({ ...prev, age }));
      }
    }
  };

  const openAdmissionDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    // 预填诊断：使用患者已有诊断原文，不做任何别名转换或ICD映射
    // 确保住院证诊断与病历中选择的诊断名称完全一致
    setDiagnosis(patient.diagnosis || '');
    setAdmissionDept(patient.department);
    setAdmissionWard('');
    setAdmissionDate(new Date().toISOString().split('T')[0]);
    setAdmissionReason('');
    setDoctorSuggestion('');
    setAdmissionOpen(true);
  };

  const openTransferDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    // 预填诊断：使用患者已有诊断原文，不做任何别名转换或ICD映射
    setAdmissionDx(patient.diagnosis || '');
    setTransferType('转普通病房');
    setTransferReason('');
    setReceiveDept(patient.department);
    setTransferOpen(true);
  };

  /**
   * 开具住院证处理函数
   *
   * 数据流通流程：
   * 1. 门诊医生在工作站开具住院证，优先调用后端 API 创建入院申请
   * 2. 后端接口失败时降级保存到 localStorage
   * 3. 住院处/入院登记页面从后端或 localStorage 读取待入院列表
   * 4. 点击"办理入院"后自动填充表单，并将状态更新为 admitted
   *
   * 这样实现了门诊→住院的无纸化数据传递，避免二次录入
   */
  const handleAdmissionSubmit = async () => {
    if (!selectedPatient) return;

    const toDeptId = DEPT_ID_BY_NAME[admissionDept] || '';
    const fromDeptId = DEPT_ID_BY_NAME[currentDept] || '';

    // 构造住院证对象（localStorage 降级用）
    const cert: AdmissionCertificate = {
      id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      gender: selectedPatient.gender,
      age: selectedPatient.age,
      diagnosis: diagnosis,
      targetDepartment: admissionDept,
      targetWard: admissionWard,
      targetDeptId: toDeptId || undefined,
      admissionDate: admissionDate || new Date().toISOString().split('T')[0],
      doctorName: currentDoctorName,
      createdAt: new Date().toISOString(),
      status: 'pending',
      campus: undefined,
      admissionReason: admissionReason,
      doctorSuggestion: doctorSuggestion,
    };

    // 优先调用后端接口创建入院申请
    let apiSucceeded = false;
    try {
      await hisApi.createAdmissionRequest({
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        gender: selectedPatient.gender,
        age: String(selectedPatient.age),
        fromDepartmentId: fromDeptId || undefined,
        fromDepartment: currentDept,
        toDepartmentId: toDeptId,
        toDepartment: admissionDept,
        admittingDoctor: currentDoctorName,
        admissionReason: admissionReason || undefined,
        preliminaryDiagnosis: diagnosis || undefined,
        priority: 'normal',
      });
      apiSucceeded = true;
    } catch (e: unknown) {
      logger.error('创建入院申请失败，降级到 localStorage', e);
    }

    // localStorage 写入作为降级保留
    try {
      const existing: AdmissionCertificate[] = JSON.parse(
        localStorage.getItem(ADMISSION_CERT_STORAGE_KEY) || '[]'
      );
      existing.push(cert);
      localStorage.setItem(
        ADMISSION_CERT_STORAGE_KEY,
        JSON.stringify(existing)
      );
    } catch (e) {
      logger.error?.('保存住院证到 localStorage 失败', e);
    }

    setAdmissionOpen(false);
    if (apiSucceeded) {
      toast.success(
        `入院申请已提交，等待住院处确认\n患者：${selectedPatient.name}\n拟收科室：${admissionDept || '未填写'}`
      );
    } else {
      toast(
        `住院证已开具成功（本地模式）\n患者：${selectedPatient.name}\n拟收科室：${admissionDept || '未填写'}`
      );
    }
  };

  const handleTransferSubmit = () => {
    if (!selectedPatient) return;

    // 将转住院申请写入 localStorage，供入院登记页读取
    try {
      const PENDING_KEY = 'his_pending_admissions';
      const existing: Array<Record<string, unknown>> = JSON.parse(
        localStorage.getItem(PENDING_KEY) || '[]'
      );
      const record = {
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        gender: selectedPatient.gender,
        age: selectedPatient.age,
        fromDepartment: currentDept,
        fromDoctor: currentDoctorName,
        diagnosis: admissionDx || '',
        createdAt: new Date().toISOString(),
        status: 'pending' as const,
      };
      existing.push(record);
      localStorage.setItem(PENDING_KEY, JSON.stringify(existing));
    } catch (e: unknown) {
      logger.error('写入待入院列表失败', e);
    }

    setTransferOpen(false);
    toast.success(
      `已开具转住院申请\n患者：${selectedPatient.name}\n接收科室：${receiveDept || '未填写'}`
    );
  };

  // ========== 加号：手动添加患者到候诊队列 ==========
  const handleAddPatient = async () => {
    if (addPatientSubmitting) return;
    if (!addPatient) {
      toast.error('请选择患者');
      return;
    }
    setAddPatientSubmitting(true);
    try {
    const dept = addPatientDept || currentDept;
    if (!dept) {
      toast.error('请选择就诊科室');
      return;
    }
    // 性别校验
    const gender = (addPatient.gender as '男' | '女') || '男';
    // 年龄校验
    const age = Number(addPatient.age) || 0;
    // 计算该科室今日序号（基于当前候诊队列，避免与已有患者重复）
    const deptPatients = patients.filter((p) => p.department === dept);
    const visitNo = String(deptPatients.length + 1).padStart(3, '0');
    const newId = `pt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const newPt: Patient = {
      id: newId,
      name: addPatient.name,
      gender,
      age,
      department: dept,
      status: '待诊',
      regNo: `MZ${dateStr}${visitNo}`,
      visitNo,
      phone: addPatientPhone || undefined,
      diagnosis: addPatientDiagnosis.trim() || undefined,
    };
    if (addPatientDiagnosis.trim()) {
      (newPt as any).preliminaryDiagnosis = addPatientDiagnosis.trim();
    }
    (newPt as any).regType = addRegType;
    (newPt as any).doctor = addPatientDoctor || currentDoctorName;

    // ===== 第一步：同步患者信息到后端 his_patients 表 =====
    // 判断患者是否已在后端存在：UUID 格式认为是后端已有 ID，其余视为本地临时 ID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isBackendPatient = uuidRegex.test(addPatient.id);
    let patientSynced = false;

    try {
      if (isBackendPatient) {
        // 已有后端患者：更新信息
        await hisApi.updatePatient(addPatient.id, {
          gender: (addPatient.gender as '男' | '女' | '其他') || '男',
          age: String(age),
          phone: addPatientPhone || '',
          diagnosis: addPatientDiagnosis.trim(),
          department: dept,
        });
        patientSynced = true;
      } else {
        // 新患者：创建到后端 his_patients
        await hisApi.createPatient({
          name: addPatient.name,
          gender: (addPatient.gender as '男' | '女' | '其他') || '男',
          age: String(age),
          phone: addPatientPhone || '',
          diagnosis: addPatientDiagnosis.trim(),
          department: dept,
          patientType: 'outpatient',
        });
        patientSynced = true;
      }
    } catch (patientErr: unknown) {
      logger.warn('加号时患者信息同步到后端失败', patientErr);
      // 患者同步失败不阻塞加号流程
    }

    // 加号同时写入服务端挂号记录，刷新页面后仍能从挂号列表恢复候诊队列
    try {
      const registration = await hisApi.createRegistration({
        patientName: addPatient.name,
        gender,
        age,
        department: dept,
        doctor: addPatientDoctor || currentDoctorName,
        regType: addRegType === '专家' ? '专家号' : addRegType === '副主任' ? '副主任号' : addRegType === '急诊' ? '急诊号' : '普通号',
        fee: addRegType === '专家' ? 50 : addRegType === '副主任' ? 16 : addRegType === '急诊' ? 30 : 15,
      });
      (newPt as any).registrationId = registration.id;
    } catch (regErr: unknown) {
      logger.warn('加号时写入服务端挂号记录失败', regErr);
    }

    // ===== 第二步：创建草稿病历（本地 localStorage 立即可见）=====
    let draftCreated = false;
    let serverCreated = false;
    try {
      const draft = saveRegistrationAsClinicDraft({
        patientName: addPatient.name,
        gender,
        age,
        phone: addPatientPhone,
        department: dept,
        chiefComplaint: addPatientDiagnosis.trim() || '',
        diagnosis: addPatientDiagnosis.trim(),
        doctorName: addPatientDoctor || currentDoctorName,
      });
      newPt.clinicRecordId = draft.id;
      draftCreated = true;

      // ===== 第三步：同步门诊病历到后端（LEKE 门诊列表真实数据源）=====
      try {
        // 从诊断字符串构造 diagnoses 数组（与 saveRegistrationAsClinicDraft 内部逻辑一致）
        const diagnosisStr = addPatientDiagnosis.trim();
        const diagnoses: Array<{ diseaseKey: string; displayName: string }> = diagnosisStr
          ? diagnosisStr.split(/[、,，\n]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((name) => ({ diseaseKey: name, displayName: name }))
          : [];

        const serverResult = await createClinicRecord({
          recordNo: draft.recordNo,
          patientName: addPatient.name,
          gender,
          age: String(age),
          phone: addPatientPhone || '',
          department: dept,
          departments: [dept],
          visitDate: new Date().toISOString().slice(0, 10),
          chiefComplaint: addPatientDiagnosis.trim() || '',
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
          diagnoses,
          treatmentPlan: [],
          nonDrugTreatment: '',
          healthEducation: '',
          prescriptions: [],
          doctorName: addPatientDoctor || currentDoctorName,
        });
        // 用后端返回的真实 UUID 替换本地草稿 ID
        newPt.clinicRecordId = serverResult.id;
        serverCreated = true;

        // 更新 localStorage 中的草稿 ID，保持与后端一致（避免重复）
        const existing = getRecordById(draft.id);
        if (existing) {
          updateRecordId(draft.id, serverResult.id);
        }
      } catch (apiErr: unknown) {
        logger.error('加号病历同步到后端失败', apiErr);
        // 后端失败不阻塞流程，localStorage 已保存的草稿仍可用
        // 仅当患者同步成功但病历同步失败时提示，避免双重报错
        if (patientSynced) {
          toast.error('病历同步到服务器失败，已保存为本地草稿');
        }
      }
    } catch (e: unknown) {
      logger.error('加号时创建草稿病历失败', e);
      toast.error('草稿病历创建失败，请检查控制台日志');
      // 继续添加到候诊队列，不阻塞加号流程
    }

    // 更新内存中的候诊队列（刷新页面后会从服务端挂号记录重建）
    setPatients((prev) => [...prev, newPt]);

    // 同步更新患者基础库中的性别、年龄、电话、诊断信息
    //    - 已有后端患者（UUID）：第一步已调用 hisApi.updatePatient 同步到后端
    //    - 新患者：第一步已调用 hisApi.createPatient 写入后端（patientSynced 标志）
    //    本地 store 会通过 patientStore 的 fetchPatients 自动刷新，无需手动插入
    try {
      if (!isBackendPatient) {
        // 本地临时 ID 的新患者：乐观更新本地 store 中的患者信息
        // （后端同步已在第一步完成，此处仅保持本地数据与表单填写一致）
        updatePatientInStore(addPatient.id, {
          gender: (addPatient.gender as '男' | '女' | '其他') || '男',
          age,
          phone: addPatientPhone,
          diagnosis: addPatientDiagnosis.trim(),
          department: dept,
        });
      }
    } catch (e: unknown) {
      logger.warn('更新患者基础库信息失败', e);
    }

    // 4. 加号科室与当前科室不同时自动切换，确保新加患者立即可见于候诊队列
    if (dept !== currentDept) {
      handleDeptChange(dept);
    }

    setAddPatientOpen(false);
    setAddPatient(null);
    setAddPatientDiagnosis('');
    setAddPatientPhone('');
    setAddRegType('普通');
    setAddPatientDept('');
    setAddPatientDoctor('');
    const syncStatus = serverCreated
      ? '（病历已同步到服务器）'
      : patientSynced
        ? '（患者已同步到服务器）'
        : draftCreated
          ? '（已创建本地草稿病历）'
          : '';
    toast.success(
      `已添加患者：${addPatient.name} 到${dept}候诊队列${syncStatus}`
    );
    } finally {
      setAddPatientSubmitting(false);
    }
  };

  // ========== 打开接诊弹窗 ==========
  const openConsultDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    // 只有待诊状态的患者才切换到接诊中
    if (patient.status === '待诊') {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patient.id ? { ...p, status: '接诊中' as const } : p
        )
      );
    }
    // 重置所有字段
    setChiefComplaint('');
    setPresentIllness('');
    setPastDisease('');
    setPastSurgery('');
    setPastTransfusion('');
    setPastAllergy('');
    setPastHistoryCollapsed(false);
    setPersonalHistory('');
    setFamilyHistory('');
    setPeGeneral('');
    setPeHead('');
    setPeNeck('');
    setPeChest('');
    setPeAbdomen('');
    setPeExtremities('');
    setPeNervous('');
    setAuxChecks([]);
    setNewCheckName('');
    setConsultDiagnosis('');
    setTreatmentOpinion('');
     setTreatTab('drug');
     setTreatDrug('');
     setTreatSurgery('');
     setTreatPsychology('');
     setTreatRehab('');
     setTreatOther('');
    setSurgeryPickerOpen(false);
    setSurgeryOrders([]);
    setPsychotherapyList([]);
    setRehabList([]);
    setLongTermOrders([]);
    setTempOrders([]);
    setOrderTab('long');
    setNewOrderContent('');
    setNewOrderUsage('');
   setNewOrderFrequency('每日1次(QD)');
    setPrescriptions([]);
    setExpandedHistoryId(null);
    setSignDoctors([{ name: currentDoctorName, signed: false }]);
    // 重置编辑状态
    setEditingRecordId(null);
    setIsFormDirty(false);
    // 重置心理测评状态
    setGeneratedScaleTasks([]);
    setSelectedScaleKeys([]);
    setAssessmentResults([]);
    setHisAssessmentSyncStatus('idle');
    // 重置患者信息编辑状态
    setEditingPatientInfo(false);
    // 设置初始快照（空白表单）
    formSnapshotRef.current = {
      chiefComplaint: '',
      presentIllness: '',
      consultDiagnosis: '',
      treatmentOpinion: '',
      prescriptionsLen: 0,
    };
    // 加载历史病历
    loadHistoryRecords(patient.id);
    setConsultOpen(true);
  };

  // ========== 打印病历：打开独立打印窗口，使用干净的A4版式 ==========
  const handlePrintRecord = () => {
    if (!selectedPatient) return;

    const printHtml = buildPrintHtml();
    openPrintWindow(printHtml, '门诊病历');
  };

  // ========== 导出空白模板 ==========
  const handleExportTemplate = () => {
    const exportContainer = document.createElement('div');
    exportContainer.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 794px;
      font-family: "SimSun", "宋体", "STSong", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
      padding: 40px;
      box-sizing: border-box;
    `;

    // 空白模板 HTML：表头 + 标题 + 各字段横线 + 签名区
    const lineStyle = 'border-bottom: 1px solid #000; min-height: 1.8em; display: inline-block;';
    const sectionLineStyle = 'border-bottom: 1px solid #000; min-height: 2.4em; width: 100%; display: block;';
    exportContainer.innerHTML = `
      <div style="text-align: center; margin-bottom: 20px;">
        <div style="font-size: 22px; font-weight: bold; letter-spacing: 4px; font-family: SimHei, 黑体, sans-serif;">奶龙国奶蛙市第一人民医院</div>
        <div style="font-size: 11px; color: #333; margin-top: 2px; font-family: 'Palatino, Palatino Linotype, Georgia, Times New Roman, serif'; font-style: italic; letter-spacing: 0.08em; text-align: justify; text-align-last: justify; width: 100%; display: block;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
        <div style="font-size: 26px; font-weight: bold; letter-spacing: 8px; margin-top: 16px; font-family: SimHei, 黑体, sans-serif;">门 诊 病 历</div>
        <div style="font-size: 10px; color: #666; margin-top: 4px; letter-spacing: 2px;">OUTPATIENT MEDICAL RECORD</div>
      </div>
      <div style="border-top: 2px solid #000; border-bottom: 1px solid #000; padding: 8px 0; font-size: 14px; display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 12px 20px;">
        <div>姓名：<span style="${lineStyle} width: 80px;">&nbsp;</span></div>
        <div>性别：<span style="${lineStyle} width: 50px;">&nbsp;</span></div>
        <div>年龄：<span style="${lineStyle} width: 50px;">&nbsp;</span> 岁</div>
        <div>就诊号：<span style="${lineStyle} width: 80px;">&nbsp;</span></div>
        <div>手机号：<span style="${lineStyle} width: 100px;">&nbsp;</span></div>
        <div>就诊科室：<span style="${lineStyle} width: 100px;">&nbsp;</span></div>
        <div colspan="2" style="grid-column: span 2;">就诊日期：<span style="${lineStyle} width: 120px;">&nbsp;</span></div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">主&nbsp;&nbsp;&nbsp;&nbsp;诉：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">现 病 史：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">既 往 史：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">个 人 史：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">家 族 史：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">体格检查：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">辅助检查：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">门诊诊断：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 12px; font-size: 14px;">
        <div style="font-weight: bold; font-family: SimHei, 黑体, sans-serif;">诊疗意见：</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
        <div style="${sectionLineStyle} margin-left: 4em;">&nbsp;</div>
      </div>
      <div style="margin-top: 60px; display: flex; justify-content: flex-end; gap: 60px; font-size: 14px;">
        <div>医师签名：<span style="${lineStyle} width: 100px; border-bottom: none;">&nbsp;</span></div>
      </div>
      <div style="margin-top: 8px; display: flex; justify-content: flex-end; font-size: 12px; color: #333;">
        日期：<span style="${lineStyle} width: 120px;">&nbsp;</span>
      </div>
    `;

    document.body.appendChild(exportContainer);
    setExporting(true);
    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        exportA4PagedImages(exportContainer, {
          fileName: '门诊病历_模板',
        })
          .finally(() => {
            document.body.removeChild(exportContainer);
            setExporting(false);
          });
      })
      .catch(() => {
        document.body.removeChild(exportContainer);
        setExporting(false);
      });
  };

  // 构建A4门诊病历打印HTML
  const buildPrintHtml = (): string => {
    if (!selectedPatient) return '';

    const patientName = selectedPatient.name;
    const patientGender = selectedPatient.gender || '-';
    const patientAge = formatAge(selectedPatient.age);
    const patientDept = currentDept || '-';
    const patientVisitNo = selectedPatient.visitNo || '-';
    const visitDate = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit'
    });

    // 既往史文本
    const pastHistoryParts: string[] = [];
    if (pastDisease) pastHistoryParts.push(`既往病史：${pastDisease}`);
    if (pastSurgery) pastHistoryParts.push(`手术史：${pastSurgery}`);
    if (pastTransfusion) pastHistoryParts.push(`输血史：${pastTransfusion}`);
    if (pastAllergy) pastHistoryParts.push(`过敏史：${pastAllergy}`);
    const pastHistoryText = pastHistoryParts.join('；') || '';

    // 体格检查文本
    const peParts: string[] = [];
    if (peGeneral) peParts.push(`一般状况：${peGeneral}`);
    if (peHead) peParts.push(`头颈部：${peHead}`);
    if (peNeck && !peHead) peParts.push(`颈部：${peNeck}`);
    if (peChest) peParts.push(`胸部：${peChest}`);
    if (peAbdomen) peParts.push(`腹部：${peAbdomen}`);
    if (peExtremities) peParts.push(`四肢脊柱：${peExtremities}`);
    if (peNervous) peParts.push(`神经系统：${peNervous}`);
    const physicalExamText = peParts.join('\n') || '';

    // 辅助检查（去重）
    const auxItems = auxChecks.filter((c) => c.checked);
    const seenAux = new Set<string>();
    const auxLineArr: string[] = [];
    for (const c of auxItems) {
      const line = c.result
        ? `${c.name}：${c.result}${c.unit || ''}`
        : `【待查】${c.name}`;
      if (!seenAux.has(line)) {
        seenAux.add(line);
        auxLineArr.push(line);
      }
    }
    const auxLines = auxLineArr.length > 0 ? auxLineArr.join('\n') : '';

    // 诊断（去重）
    const diagnosisRawLines = consultDiagnosis
      .split('\n')
      .filter((l) => l.trim());
    const seenDiag = new Set<string>();
    const diagnosisLines = diagnosisRawLines.filter((l: string) => {
      const t = l.replace(/^\d+\.\s*/, '').trim();
      if (seenDiag.has(t)) return false;
      seenDiag.add(t);
      return true;
    });

    // 诊疗意见（按行去重）
    const surgeryDetails = surgeryOrders.length > 0
      ? surgeryOrders.map((s) => s.surgeryName).join('、')
      : treatSurgery;
    const psychologyDetails = psychotherapyList.length > 0
      ? psychotherapyList.map((p) => `${p.method}（${p.frequency || ''}，${p.course || ''}）`).join('；')
      : treatPsychology;
    const rehabDetails = rehabList.length > 0
      ? rehabList.map((r) => `${r.project}（${r.frequency || ''}，${r.course || ''}）`).join('；')
      : treatRehab;
    const otherDetails = otherTreatmentList.length > 0
      ? otherTreatmentList.map((t) => `${t.project}（${t.frequency || ''}，${t.course || ''}）`).join('；')
      : treatOther;

    const treatRaw: string[] = [];
    if (treatmentOpinion) treatRaw.push(treatmentOpinion);
    if (treatDrug) treatRaw.push(`药物治疗：${treatDrug}`);
    if (surgeryDetails) treatRaw.push(`手术治疗：${surgeryDetails}`);
    if (psychologyDetails) treatRaw.push(`心理治疗：${psychologyDetails}`);
    if (rehabDetails) treatRaw.push(`康复治疗：${rehabDetails}`);
    if (otherDetails) treatRaw.push(`其他治疗：${otherDetails}`);
    const seenTreat = new Set<string>();
    const treatItems: string[] = [];
    for (const item of treatRaw) {
      const lines = item.split('\n').filter((l: string) => l.trim());
      for (const line of lines) {
        const t = line.trim();
        if (!seenTreat.has(t)) {
          seenTreat.add(t);
          treatItems.push(t);
        }
      }
    }

    // 签名医生
    const signedDocs = signDoctors.filter((d) => d.signed);
    const today = new Date().toLocaleDateString('zh-CN');

    const escapeHtml = (text: string): string => {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    };

    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const stampUrl = new URL(hospitalStampImg, window.location.href).href;

    const diagnosisHtml = diagnosisLines.length > 0
      ? `<ol style="margin:0;padding-left:2em;list-style:none;counter-reset:diag;">
          ${diagnosisLines.map((line) => {
            const clean = line.replace(/^\d+\.\s*/, '').trim();
            return `<li style="display:flex;align-items:flex-start;gap:0.3em;padding:0.5px 0;page-break-inside:avoid;counter-increment:diag;">
              <span style="flex-shrink:0;min-width:1.5em;"></span>
              <span style="flex:1;word-break:break-all;">${escapeHtml(clean)}</span>
            </li>`;
          }).join('')}
         </ol>`
      : '<div style="text-indent:2em;">—</div>';

    const prescriptionHtml = prescriptions.length > 0
      ? `<div style="margin-top:2mm;page-break-inside:auto;">
          <div style="font-family:Georgia,serif;font-weight:bold;font-size:12pt;margin-bottom:1mm;">Rx</div>
          <table style="width:100%;border-collapse:collapse;border:1px solid #2d3748;font-size:10pt;">
            <thead>
              <tr style="display:table-header-group;">
                <th style="border:1px solid #2d3748;padding:1mm 2mm;text-align:left;background:#f7fafc;font-weight:bold;">药品名称</th>
                <th style="border:1px solid #2d3748;padding:1mm 2mm;text-align:left;background:#f7fafc;font-weight:bold;">规格</th>
                <th style="border:1px solid #2d3748;padding:1mm 2mm;text-align:left;background:#f7fafc;font-weight:bold;">数量</th>
                <th style="border:1px solid #2d3748;padding:1mm 2mm;text-align:left;background:#f7fafc;font-weight:bold;">用法用量</th>
                <th style="border:1px solid #2d3748;padding:1mm 2mm;text-align:left;background:#f7fafc;font-weight:bold;">备注</th>
              </tr>
            </thead>
            <tbody>
              ${prescriptions.map((p) => `
                <tr style="page-break-inside:avoid;">
                  <td style="border:1px solid #2d3748;padding:1mm 2mm;font-weight:bold;">${escapeHtml(p.genericName || p.brandName || p.drugId)}</td>
                  <td style="border:1px solid #2d3748;padding:1mm 2mm;">${escapeHtml(p.spec || p.dosageForm || '-')}</td>
                  <td style="border:1px solid #2d3748;padding:1mm 2mm;">${escapeHtml(String(p.quantity || ''))}${escapeHtml(p.unit || '')}</td>
                  <td style="border:1px solid #2d3748;padding:1mm 2mm;font-size:9.5pt;">${escapeHtml(p.usage || '')} ${escapeHtml(p.frequency || '')}${p.days ? ` × ${p.days}天` : ''}</td>
                  <td style="border:1px solid #2d3748;padding:1mm 2mm;font-size:9pt;color:#4a5568;">${escapeHtml(p.note || '-')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`
      : '';

    const signaturesHtml = `
      <div style="margin-top:8mm;page-break-inside:avoid;position:relative;width:100%;min-height:${recordStamped ? '45mm' : '28mm'};${recordStamped ? 'padding-right:58mm;padding-top:10mm;' : ''}">
        ${recordStamped ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:10mm;top:-5mm;width:55mm;height:55mm;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
        <div style="display:flex;justify-content:flex-end;align-items:flex-end;gap:8mm;flex-wrap:wrap;position:relative;z-index:2;">
          ${signedDocs.length > 0
            ? signedDocs.map((doc) => `
                <div style="display:flex;align-items:flex-end;gap:2mm;min-width:55mm;flex-shrink:0;">
                  <span style="font-size:10.5pt;white-space:nowrap;flex-shrink:0;color:#000;font-weight:500;">医师签名：</span>
                  <div style="flex:1;min-width:30mm;position:relative;height:8mm;">
                    <span style="font-size:10.5pt;font-weight:600;white-space:nowrap;position:absolute;bottom:1px;left:0;line-height:1;color:#000;margin-right:10px;">${escapeHtml(doc.name)}</span>
                  </div>
                </div>
              `).join('')
            : `<div style="display:flex;align-items:flex-end;gap:2mm;min-width:55mm;flex-shrink:0;">
                <span style="font-size:10.5pt;white-space:nowrap;flex-shrink:0;color:#000;font-weight:500;">医师签名：</span>
                <div style="flex:1;min-width:30mm;height:8mm;"></div>
               </div>`
          }
        </div>
        <div style="text-align:right;font-size:9.5pt;color:#000;font-weight:400;margin-top:2mm;">日期：${today}</div>
      </div>
    `;

    const section = (label: string, content: string, isBlock: boolean): string => {
      if (isBlock) {
        return `
          <div style="margin-bottom:1.5mm;page-break-inside:auto;">
            <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">${label}</div>
            <div style="text-indent:2em;white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${content || '—'}</div>
          </div>
        `;
      }
      return `
        <div style="margin-bottom:1.5mm;page-break-inside:avoid;line-height:1.6;">
          <span style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;margin-right:4px;">${label}</span>
          <span>${content || '—'}</span>
        </div>
      `;
    };

    // 二维码
    let qrCanvasDataUrl = '';
    if (generatedScaleTasks.length > 0) {
      const canvas = document.querySelector('.psych-qr-block canvas') as HTMLCanvasElement | null;
      if (canvas) {
        try { qrCanvasDataUrl = canvas.toDataURL('image/png'); } catch { /* empty */ }
      }
    }

    const auxSectionHtml = `
      <div class="aux-section" style="margin-bottom:1.5mm;page-break-inside:auto;">
        <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">辅 助 检 查：</div>
        <div class="aux-block" style="margin-top:0.5mm;overflow:hidden;width:100%;padding-left:2em;text-indent:0;border-bottom:1px solid #2d3748;padding-bottom:1px;min-height:1.5em;">
          ${qrCanvasDataUrl
            ? `<div style="float:right;width:26mm;margin-left:4mm;margin-bottom:2mm;text-align:center;page-break-inside:avoid;">
                <img src="${qrCanvasDataUrl}" alt="二维码" style="width:24mm;height:24mm;object-fit:contain;display:block;" />
                <div style="font-size:8pt;color:#4a5568;text-align:center;line-height:1.2;margin-top:2px;">扫码完成测评</div>
              </div>`
            : ''
          }
          <div style="column-count:2;column-gap:4mm;">
            ${auxLines
              ? auxLines.split('\n').map((l) => `<div style="padding:0.5px 0;line-height:1.45;font-size:10pt;word-break:break-all;page-break-inside:avoid;break-inside:avoid;-webkit-column-break-inside:avoid;">${escapeHtml(l)}</div>`).join('')
              : '<div style="color:#a0aec0;">—</div>'
            }
          </div>
        </div>
      </div>
    `;

    const treatmentHtml = treatItems.length > 0
      ? `
        <div style="margin-bottom:1.5mm;page-break-inside:auto;">
          <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">诊疗意见：</div>
          <ol style="margin:0;padding-left:2em;list-style:none;counter-reset:treat;">
            ${treatItems.map((item) => `
              <li style="display:flex;align-items:flex-start;gap:0.3em;padding:0.5px 0;page-break-inside:avoid;counter-increment:treat;line-height:1.6;">
                <span style="flex-shrink:0;min-width:1.5em;"></span>
                <span style="flex:1;word-break:break-all;white-space:pre-wrap;">${escapeHtml(item)}</span>
              </li>
            `).join('')}
          </ol>
        </div>
      `
      : '';

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>门诊病历 - ${escapeHtml(patientName)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 15mm 15mm 15mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: auto; min-height: auto;
      font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
      font-size: 10.5pt; line-height: 1.6; color: #1a202c;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
      background: #fff; word-break: break-word; overflow-wrap: break-word;
    }
    p { margin: 0; padding: 0; }
    p { orphans: 3; widows: 2; }
    /* 页眉 */
    .record-header { page-break-after: avoid; margin-bottom: 3mm; }
    .header-top { display: flex; align-items: center; justify-content: space-between; gap: 8mm; }
    .emblem-block { display: flex; align-items: center; gap: 3mm; }
    .hospital-emblem { width: 22mm; height: 22mm; border-radius: 50%; object-fit: cover; }
    .hospital-names { display: flex; flex-direction: column; justify-content: center; }
    .hospital-name-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 20pt; font-weight: bold; line-height: 1.2; letter-spacing: 2px; text-align: justify; text-align-last: justify; width: 100%; }
    .hospital-name-en { font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; font-size: 8.5pt; color: #4a5568; line-height: 1.2; margin-top: 2px; letter-spacing: 0.08em; text-align: justify; text-align-last: justify; width: 100%; display: block; }
    .record-title-block { text-align: right; flex-shrink: 0; }
    .record-title-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 16pt; font-weight: bold; letter-spacing: 0.4em; text-indent: 0.4em; line-height: 1.2; }
    .record-title-en { font-size: 8pt; color: #4a5568; letter-spacing: 1px; margin-top: 2px; line-height: 1.2; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; }
    .header-divider { height: 1.5px; background: #2d3748; margin-top: 2mm; margin-bottom: 2mm; }
    /* 患者信息表 */
    .patient-info-table { width: 100%; border-collapse: collapse; border: 1px solid #2d3748; margin-bottom: 3mm; page-break-inside: avoid; font-size: 10.5pt; }
    .patient-info-table td { border: 1px solid #2d3748; padding: 1.5mm 3mm; vertical-align: middle; }
    .patient-info-table .label { color: #4a5568; white-space: nowrap; }
    .patient-info-table .value { color: #1a202c; font-weight: 500; }
    /* 两列布局 */
    .two-col { display: flex; gap: 6mm; page-break-inside: avoid; margin-bottom: 1.5mm; }
    .two-col > div { flex: 1; min-width: 0; }
    .keep-together { page-break-inside: avoid; break-inside: avoid; }
  </style>
</head>
<body>
  <div class="record-header">
    <div class="header-top">
      <div class="emblem-block">
        <img src="${emblemUrl}" class="hospital-emblem" alt="医院院徽" />
        <div class="hospital-names">
          <div class="hospital-name-cn">奶龙国奶蛙市第一人民医院</div>
          <div class="hospital-name-en">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
        </div>
      </div>
      <div class="record-title-block">
        <div class="record-title-cn">门 诊 病 历</div>
        <div class="record-title-en">OUTPATIENT MEDICAL RECORD</div>
      </div>
    </div>
    <div class="header-divider"></div>
    <table class="patient-info-table">
      <tbody>
        <tr>
          <td style="width:25%;"><span class="label">姓名：</span><span class="value">${escapeHtml(patientName)}</span></td>
          <td style="width:25%;"><span class="label">性别：</span><span class="value">${escapeHtml(patientGender)}</span></td>
          <td style="width:25%;"><span class="label">年龄：</span><span class="value">${escapeHtml(patientAge)}</span></td>
          <td style="width:25%;"><span class="label">门诊号：</span><span class="value">${escapeHtml(patientVisitNo)}</span></td>
        </tr>
        <tr>
          <td colSpan="2"><span class="label">就诊科室：</span><span class="value">${escapeHtml(patientDept)}</span></td>
          <td colSpan="2"><span class="label">就诊日期：</span><span class="value">${visitDate}</span></td>
        </tr>
      </tbody>
    </table>
  </div>

  ${section('主  诉：', escapeHtml(chiefComplaint), false)}
  ${section('现 病 史：', escapeHtml(presentIllness), true)}
  ${section('既 往 史：', escapeHtml(pastHistoryText), true)}

  <div class="two-col">
    <div>
      <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;">个 人 史：</div>
      <div style="white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${escapeHtml(personalHistory) || '—'}</div>
    </div>
    <div>
      <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;">家 族 史：</div>
      <div style="white-space:pre-wrap;line-height:1.6;margin-top:0.5mm;">${escapeHtml(familyHistory) || '—'}</div>
    </div>
  </div>

  ${section('体 格 检 查：', escapeHtml(physicalExamText), true)}
  ${auxSectionHtml}

  <div style="margin-bottom:1.5mm;page-break-inside:auto;">
    <div style="font-weight:bold;font-family:SimHei,黑体,STHeiti,sans-serif;font-size:10.5pt;page-break-after:avoid;">诊  断：</div>
    ${diagnosisHtml}
  </div>

  ${treatmentHtml}
  ${prescriptionHtml}
  ${signaturesHtml}
</body>
</html>
    `;
  };

  // ========== 暂存 ==========
  const handleConsultSaveDraft = () => {
    if (!selectedPatient) return;
    saveRecordToStorage(false);
    toast('病历已暂存');
  };

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // ========== 保存病历到后端数据库 ==========
  // 若 editingRecordId 为后端 UUID 则调用更新接口，否则调用创建接口
  const saveToBackend = async (): Promise<{ id: string; recordNo: string; updated: boolean } | null> => {
    if (!selectedPatient) return null;
    const isBackendRecord = editingRecordId && UUID_REGEX.test(editingRecordId);
    try {
      const diagnoses: { diseaseKey: string; displayName: string; icd10?: string; icd11?: string }[] = [];
      if (consultDiagnosis.trim()) {
        consultDiagnosis.split('\n').forEach((line, idx) => {
          const cleanLine = line.replace(/^\d+\.\s*/, '').trim();
          if (!cleanLine) return;
          const icd10Match = cleanLine.match(/ICD-10\s+([A-Z0-9.]+)/);
          const icd11Match = cleanLine.match(/ICD-11\s+([A-Z0-9.]+)/);
          const name = cleanLine.replace(/（.*?）/g, '').trim() || cleanLine;
          diagnoses.push({
            diseaseKey: `diag_${idx}`,
            displayName: name,
            icd10: icd10Match?.[1],
            icd11: icd11Match?.[1],
          });
        });
      }

      const auxExamText = auxChecks
        .filter((c) => c.checked)
        .map((c) => `${c.name}${c.result ? `：${c.result}${c.unit || ''}` : ''}`)
        .join('；');

      const treatmentPlan: { key: string; name: string; details?: string }[] = [];
      if (treatDrug.trim()) {
        treatmentPlan.push({ key: 'drug', name: '药物治疗', details: treatDrug });
      }
      if (surgeryOrders.length > 0 || treatSurgery.trim()) {
        const details = surgeryOrders.length > 0
          ? surgeryOrders.map((s) => s.surgeryName).join('、')
          : treatSurgery;
        treatmentPlan.push({ key: 'surgery', name: '手术治疗', details });
      }
      if (psychotherapyList.length > 0 || treatPsychology.trim()) {
        const details = psychotherapyList.length > 0
          ? psychotherapyList.map((p) => `${p.method}（${p.frequency || ''}，${p.course || ''}）`).join('；')
          : treatPsychology;
        treatmentPlan.push({ key: 'psychology', name: '心理治疗', details });
      }
      if (rehabList.length > 0 || treatRehab.trim()) {
        const details = rehabList.length > 0
          ? rehabList.map((r) => `${r.project}（${r.frequency || ''}，${r.course || ''}）`).join('；')
          : treatRehab;
        treatmentPlan.push({ key: 'rehab', name: '康复治疗', details });
      }
      if (otherTreatmentList.length > 0 || treatOther.trim()) {
        const details = otherTreatmentList.length > 0
          ? otherTreatmentList.map((t) => `${t.project}（${t.frequency || ''}，${t.course || ''}）`).join('；')
          : treatOther;
        treatmentPlan.push({ key: 'other', name: '其他治疗', details });
      }

      const mappedPrescriptions = prescriptions.map((p) => ({
        drugKey: p.drugId,
        drugName: p.genericName,
        form: p.dosageForm,
        specLabel: p.spec,
        manufacturer: p.manufacturer,
        dosage: p.dosage + (p.dosageUnit || ''),
        frequency: p.frequency,
        route: p.usage,
        durationDays: p.days,
        quantity: p.quantity,
      }));

      const pastHistoryText = [
        pastDisease && `既往史：${pastDisease}`,
        pastSurgery && `手术史：${pastSurgery}`,
        pastTransfusion && `输血史：${pastTransfusion}`,
        pastAllergy && `过敏史：${pastAllergy}`,
      ].filter(Boolean).join('；');

      const payload = {
        recordNo: selectedPatient.visitNo || `MZ${Date.now()}`,
        patientName: selectedPatient.name,
        gender: selectedPatient.gender,
        age: String(selectedPatient.age),
        phone: '',
        department: selectedPatient.department,
        departments: [selectedPatient.department],
        visitDate: new Date().toISOString().split('T')[0],
        chiefComplaint,
        presentIllness,
        pastHistory: pastHistoryText,
        personalHistory,
        familyHistory,
        physicalExam: {
          consciousness: [],
          orientation: [],
          perception: [],
          thinking: [],
          emotion: [],
          cognition: [],
          behavior: [],
          general: peGeneral,
          notes: [peHead, peNeck, peChest, peAbdomen, peExtremities, peNervous]
            .filter(Boolean).join('\n'),
        },
        auxiliaryExam: auxExamText,
        diagnoses,
        preliminaryImpressions: diagnoses.map((d) => ({
          diseaseKey: d.diseaseKey,
          diseaseName: d.displayName,
          suspected: false,
        })),
        treatmentPlan,
        nonDrugTreatment: treatmentOpinion,
        healthEducation: '',
        prescriptions: mappedPrescriptions,
        doctorName: joinSignDoctors(signDoctors),
      };
      let result: { id: string; recordNo: string; updated: boolean };
      if (isBackendRecord) {
        await updateClinicRecord(editingRecordId!, payload);
        result = { id: editingRecordId!, recordNo: payload.recordNo, updated: true };
      } else {
        const createResult = await createClinicRecord(payload);
        result = { ...createResult, updated: false };
        setEditingRecordId(createResult.id);
      }
      return result;
     } catch (error: unknown) {
       logger.error('保存病历到后端失败', error);
       // 向上抛出，让调用方决定如何展示错误
       throw error;
     }
   };

  // ========== 完成接诊 ==========
  // Bug 1 修复：上传失败时真实展示错误原因，不再假装成功
  const handleConsultComplete = async () => {
    if (!selectedPatient) return;
    const localRecord = saveRecordToStorage(true);
    try {
      const result = await saveToBackend();
      // 后端保存成功后，标记HIS同步状态并获取测评结果
      if (result && generatedScaleTasks.length > 0) {
        setHisAssessmentSyncStatus('syncing');
        // 模拟同步延迟（真实环境由后端完成）
        setTimeout(() => {
          setHisAssessmentSyncStatus('synced');
          if (result) {
            fetchAssessmentResults(result.id);
          }
        }, 800);
      }
      setPatients((prev) =>
        prev.map((p) =>
          p.id === selectedPatient.id ? { ...p, status: '已完成' as const } : p
        )
      );
      setConsultOpen(false);
      // 新创建的后端记录：将localStorage中的记录ID同步为后端UUID
      if (result && !result.updated && localRecord) {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          const records: OutpatientRecord[] = raw ? JSON.parse(raw) : [];
          const idx = records.findIndex((r) => r.id === localRecord.id);
          if (idx >= 0) {
            records[idx] = { ...records[idx], id: result.id };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            setEditingRecordId(result.id);
            loadHistoryRecords(selectedPatient.id);
            loadLatestRecordDetail(selectedPatient.id);
          }
        } catch {
          // ignore
        }
        // 清理 LEKE clinic_records 中的加号草稿（后端记录将通过 API 出现在 LEKE 列表中，避免重复）
        try {
          if (selectedPatient.clinicRecordId) {
            deleteClinicRecord(selectedPatient.clinicRecordId);
          }
        } catch (e) {
          logger.error('清理 LEKE 草稿病历失败', e);
        }
        // 更新 patient 上的 clinicRecordId 为后端 UUID
        setPatients((prev) =>
          prev.map((p) =>
            p.id === selectedPatient.id
              ? { ...p, clinicRecordId: result!.id }
              : p
          )
        );
      }
      toast.success(
        result
          ? result.updated
            ? `接诊完成！患者：${selectedPatient.name}，病历已更新`
            : `接诊完成！患者：${selectedPatient.name}，病历已上传后台`
          : `接诊完成！患者：${selectedPatient.name}，病历已保存`
      );
    } catch (error: unknown) {
      // 真实展示后端返回的错误信息
      const errMsg = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        : error instanceof Error ? error.message : '未知错误';
      toast.error(`上传后台失败：${errMsg || '请稍后重试'}`);
    }
  };

  // ========== 辅助检查操作 ==========
  const toggleAuxCheck = (index: number) => {
    setAuxChecks((prev) =>
      prev.map((c, i) => (i === index ? { ...c, checked: !c.checked } : c))
    );
  };

  const updateAuxResult = (index: number, result: string) => {
    setAuxChecks((prev) =>
      prev.map((c, i) => (i === index ? { ...c, result } : c))
    );
  };

  const updateAuxUnit = (index: number, unit: string) => {
    setAuxChecks((prev) =>
      prev.map((c, i) => (i === index ? { ...c, unit } : c))
    );
  };

  const addCustomCheck = () => {
    if (!newCheckName.trim()) return;
    setAuxChecks((prev) => [
      ...prev,
      { name: newCheckName.trim(), category: '自定义', checked: true, result: '', unit: '' },
    ]);
    setNewCheckName('');
  };

  const removeAuxCheck = (index: number) => {
    setAuxChecks((prev) => prev.filter((_, i) => i !== index));
  };

  // ========== 历史病历引用 ==========
  // 点击引用按钮后，将该历史病历的主诉/现病史/诊断/治疗方案内容
  // 直接填入对应字段（不带前缀、不带字段名），映射关系：
  //   主诉→主诉、现病史→现病史、既往史→既往史、体格检查→体格检查、
  //   初步诊断→门诊诊断、诊断→门诊诊断、处置/治疗方案→诊疗意见
  // 去掉引用前缀和字段名，支持多行逐行清理
  const stripQuoteContent = (text: string): string => {
    if (!text) return '';
    let cleaned = String(text).trim();
    // 去掉首行【引用自 ...】前缀
    cleaned = cleaned.replace(/^【引用自[^】]*】\s*/, '');
    // 清除任何以"引用"开头的独立行
    cleaned = cleaned
      .split('\n')
      .filter((l: string) => {
        const t = l.trim();
        return !/^引用[自：:从来源]?/.test(t) && !/^【引用[^】]*】/.test(t);
      })
      .join('\n')
      .trim();

    // 逐行去掉常见字段名前缀（全角/半角冒号、空格变体）
    const labelPatterns = [
      /^主\s*诉\s*[：:]\s*/,
      /^现\s*病\s*史\s*[：:]\s*/,
      /^既\s*往\s*史\s*[：:]\s*/,
      /^个\s*人\s*史\s*[：:]\s*/,
      /^家\s*族\s*史\s*[：:]\s*/,
      /^体\s*格\s*检\s*查\s*[：:]\s*/,
      /^初\s*步\s*诊\s*断\s*[：:]\s*/,
      /^初\s*步\s*印\s*象\s*[：:]\s*/,
      /^诊\s*断\s*[：:]\s*/,
      /^治\s*疗\s*方\s*案\s*[：:]\s*/,
      /^处\s*置\s*计\s*划\s*[：:]\s*/,
      /^诊\s*疗\s*意\s*见\s*[：:]\s*/,
      /^治\s*疗\s*计\s*划\s*[：:]\s*/,
      /^辅\s*助\s*检\s*查\s*[：:]\s*/,
      /^专\s*科\s*情\s*况\s*[：:]\s*/,
      /^专\s*科\s*检\s*查\s*[：:]\s*/,
    ];
    const stripLineLabel = (line: string): string => {
      let l = line;
      for (const pat of labelPatterns) {
        if (pat.test(l)) {
          l = l.replace(pat, '');
          break;
        }
      }
      return l;
    };
    cleaned = cleaned
      .split('\n')
      .map((line: string) => stripLineLabel(line))
      .join('\n');
    return cleaned.trim();
  };

  // 按行去重合并：将 newText 中不重复的行追加到 currentText
  const mergeDedupLines = (currentText: string, newText: string): string => {
    if (!newText) return currentText;
    if (!currentText) return newText;
    const existingLines = currentText
      .split(/\n+/)
      .map((l: string) => l.trim())
      .filter(Boolean);
    const newLines = newText
      .split(/\n+/)
      .map((l: string) => l.trim())
      .filter(Boolean);
    const uniqueNew = newLines.filter((nl: string) =>
      !existingLines.some((el: string) => el === nl),
    );
    if (uniqueNew.length === 0) return currentText;
    return [...existingLines, ...uniqueNew].join('\n');
  };

  const handleQuoteHistory = (record: HistoryRecord) => {
    let appliedCount = 0;

    const applyField = (
      value: string | undefined,
      setter: React.Dispatch<React.SetStateAction<string>>,
    ): void => {
      if (!value) return;
      const cleanVal = stripQuoteContent(value);
      if (!cleanVal) return;
      setter((prev) => {
        const merged = mergeDedupLines(prev, cleanVal);
        if (merged === prev) return prev;
        appliedCount += 1;
        return merged;
      });
    };

    applyField(record.chiefComplaint, setChiefComplaint);
    applyField(record.presentIllness, setPresentIllness);
    applyField(record.pastDisease, setPastDisease);
    applyField(record.pastSurgery, setPastSurgery);
    applyField(record.pastTransfusion, setPastTransfusion);
    applyField(record.pastAllergy, setPastAllergy);
    applyField(record.personalHistory, setPersonalHistory);
    applyField(record.familyHistory, setFamilyHistory);
    applyField(record.peGeneral, setPeGeneral);
    applyField(record.peHead, setPeHead);
    applyField(record.peNeck, setPeNeck);
    applyField(record.peChest, setPeChest);
    applyField(record.peAbdomen, setPeAbdomen);
    applyField(record.peExtremities, setPeExtremities);
    applyField(record.peNervous, setPeNervous);
    applyField(record.diagnosis, setConsultDiagnosis);
    applyField(record.treatmentOpinion, setTreatmentOpinion);
    applyField(record.treatDrug, setTreatDrug);
    applyField(record.treatSurgery, setTreatSurgery);
    applyField(record.treatPsychology, setTreatPsychology);
    applyField(record.treatRehab, setTreatRehab);
    applyField(record.treatOther, setTreatOther);

    if (appliedCount > 0) {
      toast.success(`已引用历史病历内容（${appliedCount} 个字段）`);
    } else {
      toast.info('引用内容与现有内容重复，无新增');
    }
  };

  // ========== Bug 2: 重新编辑历史病历 ==========
  // 将 localStorage 中某条历史病历的完整内容回填到右侧编辑表单
  // 支持 13 个区块全部回填：主诉、现病史、既往史、个人史、家族史、体格检查、辅助检查、诊断、治疗计划、处方等
  const loadRecordIntoForm = (record: OutpatientRecord) => {
    setChiefComplaint(record.chiefComplaint || '');
    setPresentIllness(record.presentIllness || '');
    // 既往史
    setPastDisease(record.pastHistory?.diseaseHistory || '');
    setPastSurgery(record.pastHistory?.surgeryHistory || '');
    setPastTransfusion(record.pastHistory?.transfusionHistory || '');
    setPastAllergy(record.pastHistory?.allergyHistory || '');
    setPastHistoryCollapsed(false);
    // 个人史、家族史
    setPersonalHistory(record.personalHistory || '');
    setFamilyHistory(record.familyHistory || '');
    // 体格检查
    setPeGeneral(record.physicalExam?.general || '');
    setPeHead(record.physicalExam?.head || '');
    setPeNeck(record.physicalExam?.neck || '');
    setPeChest(record.physicalExam?.chest || '');
    setPeAbdomen(record.physicalExam?.abdomen || '');
    setPeExtremities(record.physicalExam?.extremities || '');
    setPeNervous(record.physicalExam?.nervous || '');
    // 辅助检查：仅加载已保存的选中项目
    if (record.auxChecks && record.auxChecks.length > 0) {
      setAuxChecks(record.auxChecks.map((c) => ({ ...c, checked: true })));
    } else {
      setAuxChecks([]);
    }
    setNewCheckName('');
    // 诊断
    setConsultDiagnosis(record.diagnosis || '');
    // 诊疗意见
    setTreatmentOpinion(record.treatmentOpinion || '');
    // 治疗计划 Tab（5类）
    setTreatDrug(record.treatmentPlan?.drug || '');
    setTreatSurgery(record.treatmentPlan?.surgery || '');
    setTreatPsychology(record.treatmentPlan?.psychology || '');
    setTreatRehab(record.treatmentPlan?.rehab || '');
    if (typeof record.treatmentPlan?.other === 'string') {
      setTreatOther(record.treatmentPlan.other);
      setOtherTreatmentList([]);
    } else if (Array.isArray(record.treatmentPlan?.other)) {
      setOtherTreatmentList(record.treatmentPlan.other as OtherTreatmentItem[]);
      setTreatOther('');
    } else {
      setTreatOther('');
      setOtherTreatmentList([]);
    }
    // 清空手术/心理/康复医嘱列表（简化处理，历史数据里可能不含这些结构化数据）
    setSurgeryOrders([]);
    setPsychotherapyList([]);
    setRehabList([]);
    setLongTermOrders([]);
    setTempOrders([]);
    // 处方
    setPrescriptions(record.prescriptions || []);
    // 签名医生：从 doctorName 解析，默认未签名
    setSignDoctors(parseSignDoctors(record.doctorName));
    // 记录当前编辑的病历ID，保存时更新而非新增
    setEditingRecordId(record.id);
    // 加载心理测评结果（仅后端 UUID 记录）
    const UUID_REGEX_HERE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (UUID_REGEX_HERE.test(record.id)) {
      fetchAssessmentResults(record.id);
    } else {
      setAssessmentResults([]);
      setHisAssessmentSyncStatus('idle');
    }
    // 刚加载完，设为未修改，更新快照
    setIsFormDirty(false);
    formSnapshotRef.current = {
      chiefComplaint: record.chiefComplaint || '',
      presentIllness: record.presentIllness || '',
      consultDiagnosis: record.diagnosis || '',
      treatmentOpinion: record.treatmentOpinion || '',
      prescriptionsLen: record.prescriptions?.length || 0,
    };
  };

  // 从 localStorage 按ID获取完整 OutpatientRecord
  const getOutpatientRecordById = (id: string): OutpatientRecord | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const records: OutpatientRecord[] = JSON.parse(raw);
      return records.find((r) => r.id === id) || null;
    } catch {
      return null;
    }
  };

  // 点击「重新编辑」按钮：检查脏状态 → 确认 → 加载
  const handleReEditHistory = (recordId: string) => {
    const record = getOutpatientRecordById(recordId);
    if (!record) {
      toast.error('未找到该病历记录');
      return;
    }
    const doLoad = () => {
      loadRecordIntoForm(record);
      toast('已加载历史病历，可继续编辑');
      setConfirmDiscardOpen(false);
      setPendingLoadAction(null);
    };
    if (isFormDirty) {
      setPendingLoadAction(() => doLoad);
      setConfirmDiscardOpen(true);
      return;
    }
    doLoad();
  };

  // ========== Bug 1: 上传单条历史病历到后台 ==========
  const uploadRecordToBackend = async (record: OutpatientRecord): Promise<{ id: string; recordNo: string }> => {
    // 将 OutpatientRecord 格式转换为 CreateClinicRecordRequest 格式
    const pastHistoryText = [
      record.pastHistory?.diseaseHistory && `既往史：${record.pastHistory.diseaseHistory}`,
      record.pastHistory?.surgeryHistory && `手术史：${record.pastHistory.surgeryHistory}`,
      record.pastHistory?.transfusionHistory && `输血史：${record.pastHistory.transfusionHistory}`,
      record.pastHistory?.allergyHistory && `过敏史：${record.pastHistory.allergyHistory}`,
    ].filter(Boolean).join('；');

    const auxExamText = (record.auxChecks || [])
      .filter((c) => c.checked || c.result)
      .map((c) => `${c.name}：${c.result || '未查'}${c.unit ? ` ${c.unit}` : ''}`)
      .join('\n');

    const diagnoses = record.diagnosis
      ? record.diagnosis.split('\n')
          .map((line) => line.replace(/^\d+\.\s*/, '').trim())
          .filter(Boolean)
          .map((name) => ({ diseaseKey: name, displayName: name }))
      : [];

    const treatmentPlan: { key: string; name: string; details?: string }[] = [];
    if (record.treatmentPlan?.drug) treatmentPlan.push({ key: 'drug', name: '药物治疗', details: record.treatmentPlan.drug });
    if (record.treatmentPlan?.surgery) treatmentPlan.push({ key: 'surgery', name: '手术治疗', details: record.treatmentPlan.surgery });
    if (record.treatmentPlan?.psychology) treatmentPlan.push({ key: 'psychology', name: '心理治疗', details: record.treatmentPlan.psychology });
    if (record.treatmentPlan?.rehab) treatmentPlan.push({ key: 'rehab', name: '康复治疗', details: record.treatmentPlan.rehab });

    const mappedPrescriptions = (record.prescriptions || []).map((p) => ({
      drugKey: p.drugId,
      drugName: p.genericName,
      form: p.dosageForm,
      specLabel: p.spec,
      manufacturer: p.manufacturer,
      dosage: p.dosage + (p.dosageUnit || ''),
      frequency: p.frequency,
      route: p.usage,
      durationDays: p.days,
      quantity: p.quantity,
    }));

    const result = await createClinicRecord({
      recordNo: record.visitNo || `MZ${Date.now()}`,
      patientName: record.patientName,
      gender: record.gender,
      age: String(record.age),
      phone: '',
      department: record.department,
      departments: [record.department],
      visitDate: record.visitTime.split('T')[0],
      chiefComplaint: record.chiefComplaint,
      presentIllness: record.presentIllness,
      pastHistory: pastHistoryText,
      personalHistory: record.personalHistory,
      familyHistory: record.familyHistory,
      physicalExam: {
        consciousness: [],
        orientation: [],
        perception: [],
        thinking: [],
        emotion: [],
        cognition: [],
        behavior: [],
        general: record.physicalExam?.general || '',
        notes: [
          record.physicalExam?.head,
          record.physicalExam?.neck,
          record.physicalExam?.chest,
          record.physicalExam?.abdomen,
          record.physicalExam?.extremities,
          record.physicalExam?.nervous,
        ].filter(Boolean).join('\n'),
      },
      auxiliaryExam: auxExamText,
      diagnoses,
      treatmentPlan,
      nonDrugTreatment: record.treatmentOpinion,
      healthEducation: '',
      prescriptions: mappedPrescriptions,
       doctorName: record.doctorName || currentDoctorName,
     });

     return result;
   };

   // 上传某条历史病历（从列表点上传按钮）
  const handleUploadHistoryRecord = async (recordId: string) => {
    const record = getOutpatientRecordById(recordId);
    if (!record) {
      toast.error('未找到该病历记录');
      return;
    }
    setUploadingHistoryIds((prev) => new Set(prev).add(recordId));
    try {
      await uploadRecordToBackend(record);
      toast.success('病历已上传到后台');
    } catch (error: unknown) {
      const errMsg = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        : error instanceof Error ? error.message : '未知错误';
      toast.error(`上传失败：${errMsg || '请稍后重试'}`);
    } finally {
      setUploadingHistoryIds((prev) => {
        const next = new Set(prev);
        next.delete(recordId);
        return next;
      });
    }
  };

  // 上传本地 localStorage 中全部历史病历
  const handleUploadAllLocalRecords = async () => {
    let allRecords: OutpatientRecord[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) allRecords = JSON.parse(raw);
    } catch {
      allRecords = [];
    }
    if (allRecords.length === 0) {
      toast.error('本地暂无历史病历可上传');
      return;
    }
    setUploading(true);
    let success = 0;
    let failed = 0;
    for (const record of allRecords) {
      try {
        await uploadRecordToBackend(record);
        success += 1;
      } catch {
        failed += 1;
      }
    }
    setUploading(false);
    if (failed === 0) {
      toast.success(`全部上传成功（${success} 条）`);
    } else {
      toast.error(`上传完成：成功 ${success} 条，失败 ${failed} 条`);
    }
  };

  // ========== 放弃编辑确认 ==========
  const confirmDiscardAndProceed = () => {
    if (pendingLoadAction) {
      pendingLoadAction();
    }
    setConfirmDiscardOpen(false);
    setPendingLoadAction(null);
  };

  const cancelDiscard = () => {
    setConfirmDiscardOpen(false);
    setPendingLoadAction(null);
  };

  // ========== 表单脏状态监听 ==========
  // 监听主要编辑字段的变化，标记为已修改
  // 注：为避免每个 setXxx 都包一层，这里用副作用监听关键字段
  // ========== 手术治疗操作 ==========
  // 从手术选择弹窗中添加手术到医嘱列表
  // 注意：handleSurgeryPickerSelect 在上方 useMemo 附近定义

  const updateSurgeryOrder = (
    id: string,
    field: keyof SurgeryOrderItem,
    value: string | boolean,
  ) => {
    setSurgeryOrders((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const removeSurgeryOrder = (id: string) => {
    setSurgeryOrders((prev) => prev.filter((s) => s.id !== id));
  };

  // ========== 心理治疗操作 ==========
  const addPsychotherapy = () => {
    const newItem: PsychotherapyItem = {
      id: `psy_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      method: PSYCHOTHERAPY_METHODS[0],
      frequency: '每周1次',
      course: '8周',
      therapist: '',
      patientRefused: false,
    };
    setPsychotherapyList((prev) => [...prev, newItem]);
  };

  const updatePsychotherapy = (
    id: string,
    field: keyof PsychotherapyItem,
    value: string | boolean,
  ) => {
    setPsychotherapyList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    );
  };

  const removePsychotherapy = (id: string) => {
    setPsychotherapyList((prev) => prev.filter((p) => p.id !== id));
  };

  // ========== 康复治疗操作 ==========
  const addRehab = () => {
    const newItem: RehabItem = {
      id: `rehab_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      project: REHAB_PROJECTS[0],
      frequency: '每日1次',
      course: '2周',
      patientRefused: false,
    };
    setRehabList((prev) => [...prev, newItem]);
  };

  const updateRehab = (id: string, field: keyof RehabItem, value: string | boolean) => {
    setRehabList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  };

  const removeRehab = (id: string) => {
    setRehabList((prev) => prev.filter((r) => r.id !== id));
  };

  // ========== 其他治疗操作 ==========
  const addOtherTreatment = (project?: string, price?: number) => {
    const newItem: OtherTreatmentItem = {
      id: `other_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      project: project || '中医针灸',
      frequency: '每日1次',
      course: '2周',
      price,
      patientRefused: false,
    };
    setOtherTreatmentList((prev) => [...prev, newItem]);
  };

  const updateOtherTreatment = (
    id: string,
    field: keyof OtherTreatmentItem,
    value: string | number | boolean | undefined,
  ) => {
    setOtherTreatmentList((prev) =>
      prev.map((o) => (o.id === id ? { ...o, [field]: value } : o)),
    );
  };

  const removeOtherTreatment = (id: string) => {
    setOtherTreatmentList((prev) => prev.filter((o) => o.id !== id));
  };

  // ========== 医嘱操作 ==========
  // 添加一条新医嘱（长期或临时，根据当前选中的 orderTab 决定）
  const addMedicalOrder = () => {
    if (!newOrderContent.trim()) return;
    const newItem: MedicalOrderItem = {
      id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      content: newOrderContent.trim(),
      usage: newOrderUsage,
      frequency: newOrderFrequency,
      startTime: new Date().toISOString().split('T')[0],
      patientRefused: false,
    };
    if (orderTab === 'long') {
      setLongTermOrders((prev) => [...prev, newItem]);
    } else {
      setTempOrders((prev) => [...prev, newItem]);
    }
    setNewOrderContent('');
    setNewOrderUsage('');
    setOrderDrugSearchOpen(false);
    setOrderDrugSearchResults([]);
  };

  // 医嘱内容药品搜索
  const handleOrderContentChange = (val: string) => {
    setNewOrderContent(val);
    const kw = val.trim();
    if (kw.length >= 1) {
      const results = searchDrugSpecs(kw).slice(0, 8);
      setOrderDrugSearchResults(results);
      setOrderDrugSearchOpen(results.length > 0);
    } else {
      setOrderDrugSearchOpen(false);
      setOrderDrugSearchResults([]);
    }
  };

  const handleSelectOrderDrug = (drug: DrugSpecItem) => {
    setNewOrderContent(`${drug.genericName} ${drug.spec}`);
    if (drug.defaultUsage) {
      setNewOrderUsage(drug.defaultUsage);
    }
    setOrderDrugSearchOpen(false);
  };

  const updateMedicalOrder = (
    type: 'long' | 'temp',
    id: string,
    field: keyof MedicalOrderItem,
    value: string,
  ) => {
    const setter = type === 'long' ? setLongTermOrders : setTempOrders;
    setter((prev) => prev.map((o) => (o.id === id ? { ...o, [field]: value } : o)));
  };

  const removeMedicalOrder = (type: 'long' | 'temp', id: string) => {
    const setter = type === 'long' ? setLongTermOrders : setTempOrders;
    setter((prev) => prev.filter((o) => o.id !== id));
  };

  // ========== 处方操作 ==========
  // 选择药品后打开加药配置弹窗，让医生填写用法、用量、单位、天数、数量、备注等
  const addDrugToPrescription = (drug: DrugSpecItem) => {
    setDrugDialogDrug(drug);
    setDrugDialogDosage(drug.defaultDosage || '');
    setDrugDialogDosageUnit(extractDoseUnitFromSpec(drug.spec) || 'mg');
    setDrugDialogUsage(drug.defaultUsage || '口服');
    setDrugDialogFrequency(drug.defaultFrequency || '每日1次(QD)');
    setDrugDialogDays(7);
    setDrugDialogQuantity(1);
    setDrugDialogUnit(drug.unit || '盒');
    setDrugDialogNote('');
    setDrugDialogOpen(true);
  };

  const confirmDrugDialog = () => {
    if (!drugDialogDrug) return;
    const newItem: PrescriptionItem = {
      id: `presc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      drugId: drugDialogDrug.id,
      genericName: drugDialogDrug.genericName,
      brandName: drugDialogDrug.brandName,
      dosageForm: drugDialogDrug.dosageForm,
      spec: drugDialogDrug.spec,
      manufacturer: drugDialogDrug.manufacturer,
      usage: drugDialogUsage,
      dosage: drugDialogDosage,
      dosageUnit: drugDialogDosageUnit,
      frequency: drugDialogFrequency,
      days: drugDialogDays,
      quantity: drugDialogQuantity,
      unit: drugDialogUnit,
      price: drugDialogDrug.price,
      note: drugDialogNote,
      patientRefused: false,
    };
    setPrescriptions((prev) => [...prev, newItem]);
    setDrugDialogOpen(false);
    setDrugDialogDrug(null);
  };

  const cancelDrugDialog = () => {
    setDrugDialogOpen(false);
    setDrugDialogDrug(null);
  };

  const updatePrescription = (id: string, field: keyof PrescriptionItem, value: string | number | boolean) => {
    setPrescriptions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const removePrescription = (id: string) => {
    setPrescriptions((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* 顶部概览卡片 */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1" data-ai-section-type="card-stat">
          <StatCard
            icon={<Users size={20} />}
            value={totalCount}
            label="今日接诊总数"
            iconBg="bg-blue-100"
            iconColor="text-blue-600"
            active={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
          />
          <StatCard
            icon={<Clock size={20} />}
            value={waitingCount}
            label="待诊患者"
            iconBg="bg-amber-100"
            iconColor="text-amber-600"
            active={statusFilter === '待诊'}
            onClick={() => setStatusFilter('待诊')}
          />
          <StatCard
            icon={<Stethoscope size={20} />}
            value={inProgressCount}
            label="接诊中"
            iconBg="bg-cyan-100"
            iconColor="text-cyan-600"
            active={statusFilter === '接诊中'}
            onClick={() => setStatusFilter('接诊中')}
          />
          <StatCard
            icon={<CheckCircle2 size={20} />}
            value={completedCount}
            label="已完成"
            iconBg="bg-emerald-100"
            iconColor="text-emerald-600"
            active={statusFilter === '已完成'}
            onClick={() => setStatusFilter('已完成')}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto md:min-w-64 md:w-64 justify-between md:justify-start max-w-full">
          <Label className="text-sm text-slate-600 whitespace-nowrap flex-shrink-0">出诊科室：</Label>
          <div className="flex-1 min-w-0">
            <DepartmentSelect
              value={DEPT_ID_BY_NAME[currentDept] || ''}
              onChange={(dept) => handleDeptChange(dept.name)}
              departments={CLINIC_DEPARTMENTS}
              placeholder="请选择出诊科室"
            />
          </div>
        </div>
      </div>

      {/* 主体：左侧候诊队列 + 右侧操作区 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* 左侧候诊队列 */}
        <Card className="lg:col-span-2 overflow-hidden">
            <CardHeader className="pb-2 border-b border-slate-100">
             <CardTitle className="text-base flex items-center gap-2">
               <Users size={18} className="text-blue-600" />
               今日候诊队列
               <Badge variant="secondary" className="ml-auto bg-blue-50 text-blue-600 text-xs">
                 {currentDept}
               </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-2 h-7 px-2 text-xs"
                   onClick={() => {
                     setAddPatient(null);
                     setAddPatientDiagnosis('');
                     setAddPatientPhone('');
                     setAddRegType('普通');
                     setAddPatientDept('');
                     setAddPatientOpen(true);
                   }}
                >
                  <Plus size={14} className="mr-1" />
                  加号
                </Button>
             </CardTitle>
           </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[calc(100vh-280px)] overflow-auto">
              <div className="overflow-x-auto">
              <Table className="text-xs">
                 <TableHeader className="sticky top-0 bg-slate-50">
                   <TableRow>
                     <TableHead className="w-8 px-1.5">序号</TableHead>
                     <TableHead className="px-1.5">姓名</TableHead>
                     <TableHead className="w-11 px-1.5">性别</TableHead>
                     <TableHead className="w-11 px-1.5">年龄</TableHead>
                     <TableHead className="px-1.5">挂号科室</TableHead>
                     <TableHead className="w-16 px-1.5">状态</TableHead>
                     <TableHead className="w-[92px] px-1.5">操作</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {queueLoading ? (
                     <TableRow>
                        <TableCell colSpan={7} className="text-center text-slate-500 py-12 text-sm">
                          正在加载候诊队列...
                        </TableCell>
                     </TableRow>
                   ) : filteredPatients.length === 0 ? (
                     <TableRow>
                        <TableCell colSpan={7} className="text-center text-slate-400 py-12 text-sm">
                          暂无候诊患者
                        </TableCell>
                     </TableRow>
                   ) : (
                     filteredPatients.map((patient, idx) => (
                        <TableRow
                          key={patient.id}
                          className={`cursor-pointer transition-colors ${
                            selectedPatient?.id === patient.id
                              ? 'bg-blue-50 hover:bg-blue-50'
                              : 'hover:bg-slate-50'
                          }`}
                          onClick={() => {
                            setSelectedPatient(patient);
                            loadLatestRecordDetail(patient.id);
                          }}
                        >
                         <TableCell className="px-1.5 text-slate-500">{idx + 1}</TableCell>
                         <TableCell className="px-1.5 font-medium text-slate-800 whitespace-nowrap max-w-[76px] truncate">
                           {patient.name}
                         </TableCell>
                         <TableCell className="px-1.5 text-slate-600 whitespace-nowrap">{patient.gender}</TableCell>
                         <TableCell className="px-1.5 text-slate-600 whitespace-nowrap">{formatAge(patient.age)}</TableCell>
                         <TableCell className="px-1.5 text-slate-600 max-w-[80px] truncate" title={patient.department}>{patient.department}</TableCell>
                          <TableCell className="px-1.5 whitespace-nowrap">
                            <StatusBadge status={patient.status} />
                          </TableCell>
                          <TableCell className="px-1.5 whitespace-nowrap">
                             <div className="flex gap-0.5">
                               <Button
                                 size="sm"
                                 variant="ghost"
                                 className="h-6 px-1.5 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   setSelectedPatient(patient);
                                   loadLatestRecordDetail(patient.id);
                                 }}
                               >
                                 查看
                               </Button>
                               <Button
                                 size="sm"
                                 variant="ghost"
                                 className="h-6 px-1.5 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                                 onClick={async (e) => {
                                   e.stopPropagation();
                                   if (await showConfirm(`确定删除患者 ${patient.name}？此操作不可恢复。`)) {
                                     setPatients((prev) => prev.filter((p) => p.id !== patient.id));
                                     removePatient(patient.id);
                                     if (selectedPatient?.id === patient.id) {
                                       setSelectedPatient(null);
                                     }
                                   }
                                 }}
                               >
                                 删除
                               </Button>
                             </div>
                           </TableCell>
                        </TableRow>
                     ))
                   )}
                 </TableBody>
              </Table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 右侧就诊操作区 */}
        <Card className="lg:col-span-3 overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-base flex items-center gap-2">
              <Stethoscope size={18} className="text-blue-600" />
              就诊操作
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {!selectedPatient ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <UserRound size={48} strokeWidth={1.2} />
                <p className="mt-3 text-sm">请从左侧候诊队列选择一位患者</p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* 患者基本信息 */}
                <div className="bg-slate-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <UserRound size={16} className="text-blue-600" />
                    患者基本信息
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-slate-500">姓名</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.name}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">性别</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {displayGender(selectedPatient.gender)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">年龄</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {formatAge(selectedPatient.age)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">挂号科室</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.department}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">挂号编号</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.regNo}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">就诊序号</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.visitNo}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">当前状态</div>
                      <div className="mt-0.5">
                        <StatusBadge status={selectedPatient.status} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 操作按钮区 */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-blue-600" />
                    诊疗操作
                  </h3>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <Button
                      onClick={() => openConsultDialog(selectedPatient)}
                      className="h-20 flex-col gap-1.5 bg-blue-600 hover:bg-blue-700"
                    >
                      <Stethoscope size={22} />
                      <span className="text-sm font-medium">接诊</span>
                      <span className="text-xs opacity-80">开始门诊接诊</span>
                    </Button>
                    <Button
                       onClick={() => setExamRequestOpen(true)}
                       className="h-20 flex-col gap-1.5 bg-indigo-600 hover:bg-indigo-700"
                       disabled={!selectedPatient}
                     >
                       <Activity size={22} />
                       <span className="text-sm font-medium">辅助检查</span>
                       <span className="text-xs opacity-80">开检查/检验申请</span>
                     </Button>
                    <Button
                       onClick={() => setExamResultListOpen(true)}
                       className="h-20 flex-col gap-1.5 bg-teal-600 hover:bg-teal-700"
                     >
                       <ListChecks size={22} />
                       <span className="text-sm font-medium">结果录入</span>
                       <span className="text-xs opacity-80">已申请检查录结果</span>
                     </Button>
                    <Button
                      onClick={() => openAdmissionDialog(selectedPatient)}
                      className="h-20 flex-col gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CalendarDays size={22} />
                      <span className="text-sm font-medium">开住院证</span>
                      <span className="text-xs opacity-80">办理入院手续</span>
                    </Button>
                     <Button
                       onClick={() => openTransferDialog(selectedPatient)}
                       className="h-20 flex-col gap-1.5 bg-orange-600 hover:bg-orange-700"
                     >
                       <AlertCircle size={22} />
                       <span className="text-sm font-medium">开转住院医嘱</span>
                       <span className="text-xs opacity-80">转科住院治疗</span>
                     </Button>
                       <Button
                        onClick={() => {
                          setScalePatientName(selectedPatient?.name || '');
                          setSelectedScaleKeys([]);
                          setGeneratedScaleTasks([]);
                          setCompletedScaleKeys(new Set());
                          setScaleModalOpen(true);
                          // 如果当前有已保存的病历（真实 UUID），拉取该病历下已完成的量表
                          if (editingRecordId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingRecordId)) {
                            setCompletedScalesLoading(true);
                            getCompletedScaleKeys(editingRecordId)
                              .then((res) => {
                                setCompletedScaleKeys(new Set(res.scaleKeys));
                              })
                              .catch((err: unknown) => {
                                logger.warn('获取已完成量表列表失败', err);
                                setCompletedScaleKeys(new Set());
                              })
                              .finally(() => {
                                setCompletedScalesLoading(false);
                              });
                          }
                        }}
                       className="h-20 flex-col gap-1.5 bg-purple-600 hover:bg-purple-700"
                       disabled={!selectedPatient}
                     >
                       <Brain size={22} />
                       <span className="text-sm font-medium">量表检查</span>
                       <span className="text-xs opacity-80">心理测评任务</span>
                     </Button>
                   </div>
                </div>

                {/* 最新病历 / 病历详情 */}
                {detailRecord && (
                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                        <FileText size={16} className="text-blue-600" />
                        病历内容
                        <Badge variant="secondary" className="bg-blue-50 text-blue-600 text-[10px] h-5">
                          {new Date(detailRecord.visitTime).toLocaleString('zh-CN')}
                        </Badge>
                      </h3>
                    </div>
                    <div className="space-y-3 text-sm bg-slate-50 rounded-lg p-3 max-h-96 overflow-y-auto">
                      {detailRecord.chiefComplaint && (
                        <div>
                          <span className="text-slate-500 font-medium">主诉：</span>
                          <span className="text-slate-700">{detailRecord.chiefComplaint}</span>
                        </div>
                      )}
                      {detailRecord.presentIllness && (
                        <div>
                          <span className="text-slate-500 font-medium">现病史：</span>
                          <span className="text-slate-700">{detailRecord.presentIllness}</span>
                        </div>
                      )}
                      {detailRecord.diagnosis && (
                        <div>
                          <span className="text-slate-500 font-medium">诊断：</span>
                          <span className="text-slate-700 whitespace-pre-line">{detailRecord.diagnosis}</span>
                        </div>
                      )}
                      {detailRecord.treatmentOpinion && (
                        <div>
                          <span className="text-slate-500 font-medium">诊疗意见：</span>
                          <span className="text-slate-700 whitespace-pre-line">{detailRecord.treatmentOpinion}</span>
                        </div>
                      )}
                      {detailRecord.prescriptions && detailRecord.prescriptions.length > 0 && (
                        <div>
                          <span className="text-slate-500 font-medium">处方用药：</span>
                          <div className="mt-1 space-y-1">
                             {detailRecord.prescriptions.map((p, i) => (
                               <div key={i} className="text-slate-700 text-xs whitespace-normal break-words">
                                 {i + 1}. {p.genericName} {p.spec} - {p.dosage} {p.usage} {p.frequency}
                               </div>
                             ))}
                          </div>
                        </div>
                      )}
                      {detailRecord.doctorName && (
                        <div className="pt-2 border-t border-slate-200 text-right text-xs text-slate-400">
                          接诊医生：{detailRecord.doctorName}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {!detailRecord && selectedPatient && (
                  <div className="border-t border-slate-100 pt-4 text-center text-slate-400 text-sm py-6">
                    <FileText size={32} className="mx-auto mb-2 opacity-30" />
                    暂无就诊记录
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 加号弹窗 */}
      <Dialog open={addPatientOpen} onOpenChange={setAddPatientOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto flex flex-col fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 break-words">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">新建就诊 / 加号</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* 选择患者 + 就诊科室：同一行水平对齐 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">选择患者</Label>
                <PatientSelect
                  value={addPatient?.id || ''}
                  onChange={(patient) => {
                    // 如果是搜索结果中的患者（不在本地列表），先加入本地 store
                    const exists = patientList.some((p) => p.id === patient.id);
                    if (!exists && patient.id && !patient.id.startsWith('custom_patient_')) {
                      addPatientToList({
                        id: patient.id,
                        patientNo: patient.patientNo,
                        name: patient.name,
                        gender: patient.gender,
                        age: patient.age,
                        phone: patient.phone,
                        idCard: patient.idCard,
                        address: patient.address,
                        patientType: patient.patientType,
                        diagnosis: patient.diagnosis,
                      });
                    }
                    setAddPatient(patient);
                  }}
                  allowCreate
                  items={combinedPatientItems}
                  onSearch={handlePatientSearch}
                  onCreate={(kw) => {
                    const newPt = addPatientToList({ name: kw, gender: '男', age: 0 });
                    setAddPatient(newPt);
                  }}
                  placeholder="输入姓名/病案号搜索患者库，支持新建"
                />
                {patientSearching && (
                  <div className="text-xs text-slate-400 mt-1">
                    正在搜索患者库...
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">就诊科室</Label>
                <DepartmentSelect
                  value={DEPT_ID_BY_NAME[addPatientDept || currentDept] || ''}
                  onChange={(dept) => {
                    setAddPatientDept(dept.name);
                    // 科室变化时清空已选医生
                    setAddPatientDoctor('');
                  }}
                  departments={CLINIC_DEPARTMENTS}
                  placeholder="请选择就诊科室"
                />
              </div>
            </div>
             <div className="grid grid-cols-3 gap-3">
               <div className="space-y-1.5">
                 <Label className="text-sm font-medium text-slate-700">性别</Label>
                 <Select
                   value={addPatient?.gender || '男'}
                   onValueChange={(v) => {
                     if (addPatient) {
                       setAddPatient({ ...addPatient, gender: v as '男' | '女' });
                     }
                   }}
                 >
                   <SelectTrigger>
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="男">男</SelectItem>
                     <SelectItem value="女">女</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               <div className="space-y-1.5">
                 <Label className="text-sm font-medium text-slate-700">年龄</Label>
                 <Input
                   type="number"
                   value={addPatient?.age || 0}
                   onChange={(e) => {
                     if (addPatient) {
                       setAddPatient({ ...addPatient, age: parseInt(e.target.value) || 0 });
                     }
                   }}
                   placeholder="年龄"
                 />
               </div>
               <div className="space-y-1.5">
                 <Label className="text-sm font-medium text-slate-700">联系电话</Label>
                 <Input
                   value={addPatientPhone}
                   onChange={(e) => setAddPatientPhone(e.target.value)}
                   placeholder="请输入联系电话"
                 />
               </div>
             </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-slate-700">挂号类型</Label>
                  <Select value={addRegType} onValueChange={(v) => setAddRegType(v as '普通' | '副主任' | '专家' | '急诊')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="普通">普通号</SelectItem>
                      <SelectItem value="副主任">副主任号</SelectItem>
                      <SelectItem value="专家">专家号</SelectItem>
                      <SelectItem value="急诊">急诊号</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">接诊医生</Label>
                <DoctorSelect
                  value={addPatientDoctor}
                  onChange={(doc) => setAddPatientDoctor(doc.name)}
                  deptFilter={addPatientDept || currentDept}
                  placeholder="选择接诊医生（按科室过滤）"
                  allowCreate
                />
              </div>
             <div className="space-y-1.5">
               <IcdSearchInput
                 label="初步诊断（选填）"
                 value={addPatientDiagnosis}
                 onChange={setAddPatientDiagnosis}
                 placeholder="搜索诊断名称或ICD编码，支持添加多个诊断"
                 rows={2}
               />
             </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddPatientOpen(false)}>
              取消
            </Button>
            <Button onClick={() => void handleAddPatient()} disabled={addPatientSubmitting} className="bg-blue-600 hover:bg-blue-700">
              <Plus size={14} className="mr-1.5" />
              {addPatientSubmitting ? '提交中...' : '添加到候诊'}
            </Button>
          </DialogFooter>
        </DialogContent>
       </Dialog>

       {/* 加药配置弹窗 */}
      <Dialog open={drugDialogOpen} onOpenChange={(o) => !o && cancelDrugDialog()}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <Pill size={18} className="text-blue-600" />
              添加药品
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            {/* 药品信息 */}
            {drugDialogDrug && (
              <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-slate-800">
                  {drugDialogDrug.genericName}
                  {drugDialogDrug.brandName && drugDialogDrug.brandName !== drugDialogDrug.genericName && (
                    <span className="text-slate-500 font-normal ml-1">
                      （{drugDialogDrug.brandName}）
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>{drugDialogDrug.dosageForm}</span>
                  <span className="text-slate-300">|</span>
                  <span>{drugDialogDrug.spec}</span>
                  <span className="text-slate-300">|</span>
                  <span>{drugDialogDrug.manufacturer}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-blue-600 font-medium">¥{drugDialogDrug.price.toFixed(2)}/{drugDialogDrug.unit}</span>
                </div>
              </div>
            )}

            {/* 用法 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">用法</Label>
              <Select value={drugDialogUsage} onValueChange={setDrugDialogUsage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USAGE_OPTIONS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 用量 + 单位 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">每次用量</Label>
                <div className="flex gap-2">
                  <Input
                    value={drugDialogDosage}
                    onChange={(e) => setDrugDialogDosage(e.target.value)}
                    placeholder="用量"
                    className="flex-1"
                  />
                  <Select
                    value={drugDialogDosageUnit}
                    onValueChange={setDrugDialogDosageUnit}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOSAGE_UNIT_OPTIONS.map((u) => (
                        <SelectItem key={u} value={u}>{u}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">频次</Label>
                <Select value={drugDialogFrequency} onValueChange={setDrugDialogFrequency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FREQUENCY_OPTIONS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 天数 + 数量 + 单位 */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">用药天数</Label>
                <Input
                  type="number"
                  value={drugDialogDays}
                  onChange={(e) => setDrugDialogDays(parseInt(e.target.value) || 1)}
                  min={1}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">数量</Label>
                <Input
                  type="number"
                  value={drugDialogQuantity}
                  onChange={(e) => setDrugDialogQuantity(parseInt(e.target.value) || 1)}
                  min={1}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">计量单位</Label>
                <Select value={drugDialogUnit} onValueChange={setDrugDialogUnit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOSAGE_UNIT_OPTIONS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 备注 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">备注 / 注意事项</Label>
              <Textarea
                value={drugDialogNote}
                onChange={(e) => setDrugDialogNote(e.target.value)}
                placeholder="如：饭后服用、睡前服用、皮试、注意过敏等"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={cancelDrugDialog}>取消</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={confirmDrugDialog}>
              <Plus size={14} className="mr-1.5" />
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 辅助检查项目选择弹窗 */}
      <Dialog open={auxCheckModalOpen} onOpenChange={setAuxCheckModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b border-slate-200">
            <DialogTitle className="text-lg flex items-center gap-2">
              <ListChecks size={18} className="text-blue-600" />
              选择检查项目
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              按科室分类浏览检查项目，勾选后点击确认添加到辅助检查列表
            </DialogDescription>
          </DialogHeader>

          {/* 科室分类标签 */}
          <div className="px-6 pt-4 border-b border-slate-100">
            <Tabs value={auxCheckTab} onValueChange={setAuxCheckTab} className="w-full">
              <TabsList className="flex flex-nowrap h-auto gap-1 bg-transparent p-0 overflow-x-auto no-scrollbar">
                {[...EXAM_CATEGORIES, '自定义'].map((cat) => (
                  <TabsTrigger
                    key={cat}
                    value={cat}
                    className="px-3 py-1.5 text-xs rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=inactive]:bg-slate-100 data-[state=inactive]:text-slate-600 data-[state=inactive]:hover:bg-slate-200 shadow-none"
                  >
                    {cat}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* 搜索框 */}
          <div className="px-6 py-3 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <Input
                placeholder="按项目名称或编码搜索..."
                value={auxCheckSearch}
                onChange={(e) => setAuxCheckSearch(e.target.value)}
                className="pl-9 h-9 text-sm"
              />
            </div>
          </div>

          {/* 项目列表 */}
          <div className="flex-1 overflow-y-auto px-6 py-3">
            {auxCheckTab === '自定义' ? (
              <div className="space-y-3">
                <div className="text-sm text-slate-600 font-medium">
                  自定义检查项目
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="输入自定义检查项目名称"
                    value={auxCheckCustomName}
                    onChange={(e) => setAuxCheckCustomName(e.target.value)}
                    className="flex-1 h-9 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomExamFromModal();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addCustomExamFromModal}
                    className="h-9"
                  >
                    <Plus size={14} className="mr-1" />
                    添加
                  </Button>
                </div>
                {auxCheckModalSelected.size > 0 && (
                  <div className="mt-2">
                    <div className="text-xs text-slate-500 mb-2">已选自定义项目：</div>
                    <div className="space-y-1">
                      {Array.from(auxCheckModalSelected)
                        .filter((name) => !EXAM_ITEMS.some((e) => e.name === name))
                        .map((name) => (
                          <div
                            key={name}
                            className="flex items-center gap-2 bg-amber-50/50 border border-amber-100 p-2 rounded-md"
                          >
                            <Checkbox
                              checked={auxCheckModalSelected.has(name)}
                              onCheckedChange={() => toggleExamItem(name)}
                              id={`custom-modal-${name}`}
                            />
                            <Label
                              htmlFor={`custom-modal-${name}`}
                              className="text-sm text-slate-700 flex-1 cursor-pointer"
                            >
                              {name}
                            </Label>
                            <span className="text-xs text-amber-600">自定义</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                {filteredExamItems.length === 0 ? (
                  <div className="text-center py-8 text-sm text-slate-400">
                    暂无匹配项目
                  </div>
                ) : (
                  filteredExamItems.map((item) => {
                    const checked = auxCheckModalSelected.has(item.name);
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-colors ${
                          checked
                            ? 'bg-blue-50 border-blue-300'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleExamItem(item.name)}
                          id={`exam-modal-${item.id}`}
                        />
                        <Label
                          htmlFor={`exam-modal-${item.id}`}
                          className="text-sm text-slate-700 flex-1 cursor-pointer min-w-0"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium truncate">{item.name}</span>
                            <span className="text-xs text-slate-400 flex-shrink-0">
                              {item.code}
                            </span>
                          </div>
                        </Label>
                        <span className="text-amber-600 font-medium text-sm whitespace-nowrap">
                          ¥{item.price}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* 底部：已选统计 + 操作按钮 */}
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">
                已选 <span className="font-bold text-blue-600">{auxCheckModalSelected.size}</span> 项
              </div>
              <DialogFooter className="gap-2 p-0 m-0">
                <Button variant="outline" size="sm" onClick={() => setAuxCheckModalOpen(false)}>
                  取消
                </Button>
                <Button size="sm" onClick={confirmAuxCheckSelection} className="bg-blue-600 hover:bg-blue-700">
                  确认添加
                </Button>
              </DialogFooter>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 辅助检查申请弹窗 */}
      <ExamRequestModal
        open={examRequestOpen || !!editingExamRecordId}
        onOpenChange={(open) => {
          if (!open) {
            setExamRequestOpen(false);
            setEditingExamRecordId('');
          } else {
            setExamRequestOpen(true);
          }
        }}
        patientName={selectedPatient?.name}
        patientId={selectedPatient?.id}
        clinicRecordId={selectedPatient?.clinicRecordId}
        clinicRecordNo={selectedPatient?.visitNo}
        doctorName={currentDoctorName}
        department={currentDept}
        initialRecordId={editingExamRecordId}
        mode={editingExamRecordId ? 'edit' : 'create'}
      />

      {/* 住院证弹窗 */}
      <Dialog open={admissionOpen} onOpenChange={setAdmissionOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">住院证</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* 患者信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-md text-sm">
              <div>
                <div className="text-slate-500 text-xs">姓名</div>
                <div className="font-medium text-slate-800">{selectedPatient?.name}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">性别</div>
                <div className="font-medium text-slate-800">{displayGender(selectedPatient?.gender)}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{formatAge(selectedPatient?.age)}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">科室</div>
                <div className="font-medium text-slate-800">{selectedPatient?.department}</div>
              </div>
            </div>

            {/* 初步诊断 */}
            <div className="space-y-1.5">
              <IcdSearchInput
                label="初步诊断"
                value={diagnosis}
                onChange={setDiagnosis}
                placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                rows={2}
              />
            </div>

            {/* 拟收住院科室 + 预约病区 + 建议住院日期 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">拟收住院科室</Label>
                <DepartmentSelect
                  value={DEPT_ID_BY_NAME[admissionDept] || ''}
                  onChange={(dept) => { setAdmissionDept(dept.name); setAdmissionWard(''); }}
                  departments={CLINIC_DEPARTMENTS}
                  placeholder="请选择科室"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">预约病区</Label>
                <select
                  className="w-full h-9 px-3 rounded-md border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={admissionWard}
                  onChange={(e) => setAdmissionWard(e.target.value)}
                  disabled={!admissionDept}
                >
                  <option value="">请选择病区</option>
                  {admissionDept && [1, 2, 3].map((i) => (
                    <option key={i} value={`${admissionDept}${numberToChinese(i)}病区`}>
                      {admissionDept}{numberToChinese(i)}病区（床位100张）
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">建议住院日期</Label>
                <Input
                  type="date"
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                />
              </div>
            </div>

            {/* 住院原因/指征 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">住院原因 / 指征</Label>
              <Textarea
                value={admissionReason}
                onChange={(e) => setAdmissionReason(e.target.value)}
                placeholder="请输入住院原因及主要指征"
                rows={3}
              />
            </div>

            {/* 床位医师建议 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">床位医师建议</Label>
              <Textarea
                value={doctorSuggestion}
                onChange={(e) => setDoctorSuggestion(e.target.value)}
                placeholder="请输入床位医师建议"
                rows={3}
              />
            </div>

              {/* 医师签名 */}
               <div className="pt-2 flex justify-end items-center gap-3 min-h-[50px]">
                 <SignatureSelect
                   role="doctor"
                   value={admissionSignDoctor}
                   editable={true}
                   variant="button"
                   label="医师签名"
                   onSelect={(person) => setAdmissionSignDoctor(person.name)}
                   onRevoke={() => setAdmissionSignDoctor('')}
                   width={180}
                 />
             </div>
           </div>

           <DialogFooter>
             <Button variant="outline" onClick={() => setAdmissionOpen(false)}>
               取消
             </Button>
             <Button onClick={handleAdmissionSubmit} className="bg-blue-600 hover:bg-blue-700">
               开具住院证
             </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============ 门诊接诊完整病历弹窗 ============ */}
      <Dialog open={consultOpen} onOpenChange={setConsultOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
             <DialogTitle className="text-lg text-center w-full" style={{ marginLeft: '80px' }}>门诊病历书写</DialogTitle>
             <div className="flex items-center gap-2">
               {/* 盖章按钮（醒目位置） */}
               <Button
                 variant={recordStamped ? 'default' : 'outline'}
                 size="sm"
                 onClick={() => setRecordStamped(!recordStamped)}
                 className={`mr-1 print:hidden ${recordStamped ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
                 aria-label={recordStamped ? '取消盖章' : '加盖院章'}
               >
                 <Stamp className="w-4 h-4 mr-1" />
                 {recordStamped ? '已盖章' : '盖章'}
               </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrintRecord}
                className="print:hidden btn-nowrap"
                aria-label="打印门诊病历"
              >
                <Printer size={14} className="mr-1.5" />
                打印
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportTemplate}
                disabled={exporting}
                className="print:hidden btn-nowrap"
                aria-label="导出空白模板"
              >
                <FileText size={14} className="mr-1.5" />
                导出模板
              </Button>
            </div>
           </DialogHeader>

           <div id="print-content" className="space-y-3 print:space-y-1.5 py-2 print:text-[11px] leading-relaxed">
             {/* ===== 打印抬头：医院logo + 名称 + 门诊病历标题 ===== */}
             <div className="print-header flex items-center justify-between pb-3 mb-1">
                <div className="flex items-center gap-3">
                  <Image
                    src={nailongEmblem}
                    alt="医院院徽"
                    className="rounded-full object-cover print:h-10 h-12"
                     style={{ height: '48px', width: '48px', borderRadius: '50%' }}
                  />
                  <div>
                   <div className="text-2xl font-bold text-slate-800 tracking-wide print:text-2xl">
                       奶龙国奶蛙市第一人民医院
                     </div>
                     <div className="text-[10px] text-slate-500 mt-0.5" style={{ fontFamily: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif', fontStyle: 'italic', letterSpacing: '0.08em' }}>
                       NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL
                     </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-800 tracking-widest print:text-xl">
                    门 诊 病 历
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    OUTPATIENT MEDICAL RECORD
                  </div>
               </div>
             </div>
             <div className="print:h-[2px] h-[2px] w-full bg-[#1f2937] mb-1 print:mb-1" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

             {/* ===== 患者信息栏 ===== */}
             {editingPatientInfo ? (
               <div className="patient-info-bar border-b border-slate-300 pb-3 print:hidden">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-2">
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">姓名</Label>
                     <Input
                       value={patientEditForm.name}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, name: e.target.value })}
                       className="h-8 text-sm"
                     />
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">性别</Label>
                     <Select
                       value={patientEditForm.gender}
                       onValueChange={(v) => setPatientEditForm({ ...patientEditForm, gender: v as '男' | '女' | '未知' })}
                     >
                       <SelectTrigger className="h-8 text-sm">
                         <SelectValue />
                       </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="男">男</SelectItem>
                         <SelectItem value="女">女</SelectItem>
                         <SelectItem value="未知">未知</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">年龄</Label>
                     <Input
                       type="number"
                       value={patientEditForm.age || ''}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, age: Number(e.target.value) || 0 })}
                       className="h-8 text-sm"
                     />
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">出生日期</Label>
                     <Input
                       type="date"
                       value={patientEditForm.birthDate}
                       onChange={(e) => handleBirthDateChange(e.target.value)}
                       className="h-8 text-sm"
                     />
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">手机号</Label>
                     <Input
                       value={patientEditForm.phone}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, phone: e.target.value })}
                       className="h-8 text-sm"
                     />
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">职业</Label>
                     <Input
                       value={patientEditForm.occupation}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, occupation: e.target.value })}
                       className="h-8 text-sm"
                       placeholder="请输入职业"
                     />
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">婚姻状况</Label>
                     <Select
                       value={patientEditForm.maritalStatus}
                       onValueChange={(v) => setPatientEditForm({ ...patientEditForm, maritalStatus: v })}
                     >
                       <SelectTrigger className="h-8 text-sm">
                         <SelectValue placeholder="请选择" />
                       </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="未婚">未婚</SelectItem>
                         <SelectItem value="已婚">已婚</SelectItem>
                         <SelectItem value="离异">离异</SelectItem>
                         <SelectItem value="丧偶">丧偶</SelectItem>
                         <SelectItem value="其他">其他</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-1">
                     <Label className="text-xs text-slate-500">身份证号</Label>
                     <Input
                       value={patientEditForm.idCard}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, idCard: e.target.value })}
                       className="h-8 text-sm"
                       placeholder="请输入身份证号"
                     />
                   </div>
                   <div className="space-y-1 col-span-2">
                     <Label className="text-xs text-slate-500">住址</Label>
                     <Input
                       value={patientEditForm.address}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, address: e.target.value })}
                       className="h-8 text-sm"
                       placeholder="请输入住址"
                     />
                   </div>
                   <div className="space-y-1 col-span-2">
                     <Label className="text-xs text-slate-500">联系人</Label>
                     <Input
                       value={patientEditForm.contactPerson}
                       onChange={(e) => setPatientEditForm({ ...patientEditForm, contactPerson: e.target.value })}
                       className="h-8 text-sm"
                       placeholder="请输入联系人姓名及关系"
                     />
                   </div>
                 </div>
                 <div className="flex justify-end gap-2">
                   <Button size="sm" variant="outline" onClick={() => setEditingPatientInfo(false)} className="h-7">
                     取消
                   </Button>
                   <Button size="sm" onClick={handleSavePatientInfo} className="h-7 bg-blue-600 hover:bg-blue-700">
                     保存
                   </Button>
                 </div>
               </div>
             ) : (
               <div className="patient-info-bar grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-0.5 text-sm print:text-[11px] border-b border-slate-300 pb-1.5 print:pb-1 relative">
                <div>
                  <span className="text-slate-500">姓名：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.name}</span>
                </div>
                <div>
                  <span className="text-slate-500">性别：</span>
                  <span className="font-medium text-slate-800">{displayGender(selectedPatient?.gender)}</span>
                </div>
                <div>
                  <span className="text-slate-500">年龄：</span>
                  <span className="font-medium text-slate-800">{formatAge(selectedPatient?.age)}</span>
                </div>
                <div>
                  <span className="text-slate-500">就诊号：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.visitNo}</span>
                </div>
                <div>
                  <span className="text-slate-500">手机号：</span>
                  <span className="font-medium text-slate-800">{displayPhone(selectedPatient?.phone)}</span>
                </div>
                <div>
                  <span className="text-slate-500">就诊科室：</span>
                  <span className="font-medium text-slate-800">{currentDept}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">就诊日期：</span>
                  <span className="font-medium text-slate-800">
                    {new Date().toLocaleDateString('zh-CN')}
                  </span>
                </div>
                {(selectedPatient?.address || selectedPatient?.idCard || (selectedPatient as unknown as { occupation?: string })?.occupation) && (
                  <div className="col-span-2 text-xs text-slate-500 pt-0.5">
                    住址：{ (selectedPatient as unknown as { address?: string })?.address || '-'}
                    &nbsp;|&nbsp;
                    职业：{ (selectedPatient as unknown as { occupation?: string })?.occupation || '-'}
                    &nbsp;|&nbsp;
                    身份证：{ (selectedPatient as unknown as { idCard?: string })?.idCard ? `${(selectedPatient as unknown as { idCard: string }).idCard.slice(0, 6)}********${(selectedPatient as unknown as { idCard: string }).idCard.slice(-4)}` : '-'}
                  </div>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={startEditPatientInfo}
                  className="print:hidden absolute top-0 right-0 h-6 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2"
                >
                  编辑
                </Button>
              </div>
             )}

            {/* ===== 2. 主诉 ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="主诉" />
              <div className="mt-3">
                <Textarea
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="请输入患者主诉，如：反复头晕3年，加重1周"
                  rows={2}
                />
              </div>
            </div>

            {/* ===== 3. 现病史 ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="现病史" />
              <div className="mt-3">
                <Textarea
                  value={presentIllness}
                  onChange={(e) => setPresentIllness(e.target.value)}
                  placeholder="请详细描述现病史，包括起病时间、诱因、主要症状特点、伴随症状、诊治经过、一般情况等"
                  rows={4}
                />
              </div>
            </div>

            {/* ===== 4. 既往史（可折叠） ===== */}
            <div>
              <button
                type="button"
                onClick={() => setPastHistoryCollapsed(!pastHistoryCollapsed)}
                className="w-full flex items-center justify-between pb-1.5 border-b border-slate-200 text-sm font-semibold text-slate-700"
              >
                <span className="flex items-center gap-2">
                  <FileText size={14} className="text-blue-600" />
                  既往史
                </span>
                {pastHistoryCollapsed ? (
                  <ChevronDown size={16} className="text-slate-400" />
                ) : (
                  <ChevronUp size={16} className="text-slate-400" />
                )}
              </button>
              {!pastHistoryCollapsed && (
                <div className="mt-3 space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">既往疾病史</Label>
                    <Textarea
                      value={pastDisease}
                      onChange={(e) => setPastDisease(e.target.value)}
                      placeholder="既往所患疾病，如高血压、糖尿病等"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">手术外伤史</Label>
                    <Textarea
                      value={pastSurgery}
                      onChange={(e) => setPastSurgery(e.target.value)}
                      placeholder="既往手术及外伤史"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">输血史</Label>
                    <Textarea
                      value={pastTransfusion}
                      onChange={(e) => setPastTransfusion(e.target.value)}
                      placeholder="既往输血史及输血反应"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">过敏史</Label>
                    <Textarea
                      value={pastAllergy}
                      onChange={(e) => setPastAllergy(e.target.value)}
                      placeholder="药物及食物过敏史"
                      rows={2}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ===== 5. 个人史 + 家族史（两列） ===== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <SectionTitle icon={<FileText size={14} />} title="个人史" />
                <div className="mt-3">
                  <Textarea
                    value={personalHistory}
                    onChange={(e) => setPersonalHistory(e.target.value)}
                    placeholder="吸烟、饮酒、职业、婚育史等"
                    rows={3}
                  />
                </div>
              </div>
              <div>
                <SectionTitle icon={<FileText size={14} />} title="家族史" />
                <div className="mt-3">
                  <Textarea
                    value={familyHistory}
                    onChange={(e) => setFamilyHistory(e.target.value)}
                    placeholder="家族遗传病史、家族成员健康状况"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* ===== 6. 体格检查 ===== */}
            <div>
              <SectionTitle icon={<Stethoscope size={14} />} title="体格检查" />
              <div className="mt-3 space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-600">一般情况（生命体征、神志、精神等）</Label>
                  <Textarea
                    value={peGeneral}
                    onChange={(e) => setPeGeneral(e.target.value)}
                    placeholder="体温：℃ 脉搏：次/分 呼吸：次/分 血压：mmHg 神志清楚，精神可"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">头部及其器官</Label>
                    <Textarea
                      value={peHead}
                      onChange={(e) => setPeHead(e.target.value)}
                      placeholder="头部检查"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">颈部</Label>
                    <Textarea
                      value={peNeck}
                      onChange={(e) => setPeNeck(e.target.value)}
                      placeholder="颈部检查"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">胸部</Label>
                    <Textarea
                      value={peChest}
                      onChange={(e) => setPeChest(e.target.value)}
                      placeholder="胸廓、肺、心脏"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">腹部</Label>
                    <Textarea
                      value={peAbdomen}
                      onChange={(e) => setPeAbdomen(e.target.value)}
                      placeholder="腹部检查"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">四肢脊柱</Label>
                    <Textarea
                      value={peExtremities}
                      onChange={(e) => setPeExtremities(e.target.value)}
                      placeholder="四肢、脊柱检查"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">神经系统</Label>
                    <Textarea
                      value={peNervous}
                      onChange={(e) => setPeNervous(e.target.value)}
                      placeholder="神经系统检查"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            </div>

               {/* ===== 7. 辅助检查 ===== */}
              <div className="print:hidden">
                <div className="flex items-center justify-between mb-2">
                  <SectionTitle icon={<FileText size={14} />} title="辅助检查结果" />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openAuxCheckModal}
                    className="h-8 text-xs print:hidden"
                  >
                    <Plus size={13} className="mr-1" />
                    选择检查项目
                  </Button>
                </div>
                <div className="mt-3 space-y-4">
                  {auxChecks.filter((c) => c.checked).length === 0 ? (
                    <div className="text-sm text-slate-400 py-6 text-center bg-slate-50 rounded-md border border-dashed border-slate-200">
                      暂未选择检查项目，点击上方「选择检查项目」添加
                    </div>
                  ) : (
                    AUX_CHECK_CATEGORIES.map((cat) => {
                      const catItems = auxChecks.filter((c) => c.category === cat && c.checked);
                      if (catItems.length === 0) return null;
                      return (
                        <div key={cat}>
                          <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                            <span className="w-1 h-4 bg-blue-500 rounded-full" />
                            {cat}
                            <span className="text-xs text-slate-400 font-normal">
                              ({catItems.length} 项)
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {catItems.map((check) => {
                              const index = auxChecks.findIndex(
                                (c) => c.name === check.name && c.category === check.category
                              );
                              return (
                                <div
                                  key={check.name + check.category}
                                  className="flex items-center gap-2 bg-slate-50 p-2 rounded-md"
                                >
                                  <div className="text-sm text-slate-800 font-medium w-44 flex-shrink-0 break-words" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'anywhere' }} title={check.name}>
                                    {check.name}
                                  </div>
                                  <Input
                                    value={check.result}
                                    onChange={(e) => updateAuxResult(index, e.target.value)}
                                    placeholder="请输入检查结果"
                                    className="flex-1 h-8 text-sm"
                                  />
                                  <Input
                                    value={check.unit}
                                    onChange={(e) => updateAuxUnit(index, e.target.value)}
                                    placeholder="单位"
                                    className="w-24 h-8 text-sm"
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-slate-400 hover:text-red-500 flex-shrink-0"
                                    onClick={() => removeAuxCheck(index)}
                                    aria-label="移除检查项"
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* 自定义检查项目（仅显示已选） */}
                  {auxChecks.filter((c) => c.category === '自定义' && c.checked).length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                        <span className="w-1 h-4 bg-amber-500 rounded-full" />
                        自定义项目
                        <span className="text-xs text-slate-400 font-normal">
                          ({auxChecks.filter((c) => c.category === '自定义' && c.checked).length} 项)
                        </span>
                      </div>
                      <div className="space-y-1.5">
                       {auxChecks
                         .filter((c) => c.category === '自定义')
                          .map((check) => {
                            const index = auxChecks.findIndex(
                              (c) => c.name === check.name && c.category === '自定义'
                            );
                            return (
                              <div
                                key={check.name + check.category}
                                className="flex items-center gap-2 bg-amber-50/50 p-2 rounded-md border border-amber-100"
                              >
                                <div className="text-sm text-slate-800 font-medium w-44 flex-shrink-0 break-words" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'anywhere' }} title={check.name}>
                                  {check.name}
                                </div>
                                <Input
                                  value={check.result}
                                  onChange={(e) => updateAuxResult(index, e.target.value)}
                                  placeholder="请输入检查结果"
                                  className="flex-1 h-8 text-sm"
                                />
                                <Input
                                  value={check.unit}
                                  onChange={(e) => updateAuxUnit(index, e.target.value)}
                                  placeholder="单位"
                                  className="w-24 h-8 text-sm"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-slate-400 hover:text-red-500 flex-shrink-0"
                                  onClick={() => removeAuxCheck(index)}
                                  aria-label="移除检查项"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            );
                          })}
                     </div>
                   </div>
                 )}

                 {/* 自定义添加 */}
                 <div className="flex items-center gap-2 pt-2">
                   <Input
                     value={newCheckName}
                     onChange={(e) => setNewCheckName(e.target.value)}
                     placeholder="自定义检查项目名称"
                     className="flex-1 h-8 text-sm"
                     onKeyDown={(e) => {
                       if (e.key === 'Enter') {
                         e.preventDefault();
                         addCustomCheck();
                       }
                     }}
                   />
                   <Button
                     type="button"
                     variant="outline"
                     size="sm"
                     onClick={addCustomCheck}
                     className="h-8"
                   >
                     <Plus size={14} className="mr-1" />
                     添加
                   </Button>
                 </div>
               </div>
             </div>

               {/* ===== 打印展示：辅助检查（合并展示，待查+已出结果） ===== */}
               <div className="hidden print:block mt-1">
                 <SectionTitle icon={<FileText size={14} />} title="辅助检查" />
                 <div className="mt-1.5 space-y-0.5">
                   {auxChecks.filter((c) => c.checked).length === 0 ? (
                     <span className="text-sm text-slate-400">—</span>
                   ) : (
                     auxChecks
                       .filter((c) => c.checked)
                       .map((check) => (
                         <div key={'print-' + check.name + check.category} className="text-sm text-slate-800 leading-relaxed">
                           {check.result
                             ? `${check.name}：${check.result}${check.unit || ''}`
                             : `【待查】${check.name}`}
                         </div>
                       ))
                   )}
                 </div>
               </div>

            {/* ===== 8. 诊断 ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="门诊诊断" />
              <div className="mt-3">
                <SearchableSelect<DiagnosisOption>
                  items={allDiagnosisOptions}
                  value={diagnosisOptions.map((it: DiagnosisOption) => it.key)}
                  onChange={handleDiagnosisOptionsChange}
                  searchKeys={['name', 'code']}
                  labelKey="name"
                  valueKey="key"
                  subLabelKey="code"
                  placeholder="搜索诊断名称或ICD编码，如：抑郁症、焦虑症、F32、F41"
                  multiple
                  showChips
                  allowCreate
                  onCreate={(keyword: string) => {
                    const newItem: DiagnosisOption = {
                      key: `custom-${Date.now()}-${keyword}`,
                      name: keyword,
                      code: '',
                    };
                    setCustomDiagnoses((prev: DiagnosisOption[]) => [...prev, newItem]);
                    setDiagnosisOptions((prev: DiagnosisOption[]) => [...prev, newItem]);
                  }}
                  renderItem={(item: DiagnosisOption, _selected: boolean) => (
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {item.name}
                    </span>
                  )}
                />
                <p className="text-xs text-slate-400 mt-1">
                  提示：点击选项即添加为诊断，多条诊断保存时自动按 1. 2. 3. 编号；支持手输自定义诊断
                </p>
              </div>
            </div>

            {/* ===== 9. 诊疗意见 ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="诊疗意见 / 处理意见" />
              <div className="mt-3 flex gap-4">
                <div className="flex-1 min-w-0">
                  <Textarea
                    value={treatmentOpinion}
                    onChange={(e) => setTreatmentOpinion(e.target.value)}
                    placeholder="总体诊疗意见及处理建议"
                    rows={5}
                  />
                </div>
                {/* 心理测评二维码：放在诊疗意见正文右侧，跟屏幕位置一致 */}
                {generatedScaleTasks.length > 0 && (
                  <div className="psych-qr-block flex-shrink-0 w-36 print:w-32 border border-slate-200 rounded-md p-2 bg-white flex flex-col items-center print:page-break-inside:avoid">
                    <div className="p-1.5 bg-white border border-slate-200 rounded">
                      <QRCodeCanvas
                        value={generatedScaleTasks[0]?.testUrl || ''}
                        size={96}
                        includeMargin={false}
                      />
                    </div>
                    <div className="text-[10px] text-slate-600 mt-1.5 text-center font-medium leading-tight">
                      心理测评二维码
                    </div>
                    <div className="text-[9px] text-slate-400 mt-0.5 text-center leading-tight">
                      扫码完成测评
                    </div>
                    {generatedScaleTasks.length > 1 && (
                      <div className="text-[9px] text-purple-500 mt-0.5 text-center">
                        共 {generatedScaleTasks.length} 项
                      </div>
                    )}
                    {/* HIS 同步状态 */}
                    {hisAssessmentSyncStatus === 'synced' && (
                      <div className="flex items-center gap-1 text-[9px] text-emerald-600 mt-1.5 bg-emerald-50 px-1.5 py-0.5 rounded">
                        <CheckCircle2 size={10} />
                        已同步到HIS
                      </div>
                    )}
                    {hisAssessmentSyncStatus === 'syncing' && (
                      <div className="flex items-center gap-1 text-[9px] text-blue-600 mt-1.5 bg-blue-50 px-1.5 py-0.5 rounded">
                        <Clock size={10} />
                        同步中...
                      </div>
                    )}
                    {/* 查看报告按钮（仅屏幕显示，打印不显示） */}
                    <div className="mt-2 w-full print:hidden">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="w-full h-7 text-[11px]"
                        onClick={handleViewAssessmentReport}
                      >
                        <FileText size={11} className="mr-1" />
                        查看报告
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ===== 10. 治疗计划（Tab，5类） ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="治疗计划" />
              <div className="mt-3">
                <div className="flex flex-wrap gap-1 border-b border-slate-200 mb-3">
                  {([
                    { key: 'drug', label: '药物治疗', icon: <Pill size={14} /> },
                    { key: 'surgery', label: '手术治疗', icon: <Scissors size={14} /> },
                    { key: 'psychology', label: '心理治疗', icon: <Brain size={14} /> },
                    { key: 'rehab', label: '康复治疗', icon: <Activity size={14} /> },
                    { key: 'other', label: '其他治疗', icon: <FileText size={14} /> },
                  ] as const).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setTreatTab(tab.key)}
                      className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                        treatTab === tab.key
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* 药物治疗 */}
                {treatTab === 'drug' && (
                  <div className="space-y-3">
                    <Textarea
                      value={treatDrug}
                      onChange={(e) => setTreatDrug(e.target.value)}
                      placeholder="药物治疗方案详细说明（用药原则、注意事项等）"
                      rows={3}
                    />
                    <p className="text-xs text-slate-400">
                      提示：具体药品请在下方「处方 / 药品」区块中开具
                    </p>
                  </div>
                )}

                {/* 手术治疗 */}
                {treatTab === 'surgery' && (
                  <div className="space-y-3">
                    {/* 添加手术按钮 */}
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full text-sm text-slate-600"
                      onClick={() => setSurgeryPickerOpen(true)}
                    >
                      <Plus size={16} className="mr-1.5" />
                      添加手术（支持 ICD-9-CM-3 / ICD-10-PCS）
                    </Button>

                    {/* 已选手术列表 */}
                    {surgeryOrders.length > 0 && (
                      <div className="space-y-3">
                        {surgeryOrders.map((item) => (
                          <div
                            key={item.id}
                            className="border border-slate-200 rounded-md p-3 space-y-2 bg-slate-50/50"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <Scissors size={14} className="text-blue-600 flex-shrink-0" />
                                <span className={`font-medium text-sm truncate ${item.patientRefused ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                  {item.surgeryName}
                                </span>
                                <Badge variant="secondary" className="bg-amber-50 text-amber-600 text-[10px] h-5 flex-shrink-0">
                                  {item.level}
                                </Badge>
                                {item.patientRefused && (
                                  <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                                    患者拒绝
                                  </Badge>
                                )}
                                <span className="text-xs text-slate-400 truncate">{item.department}</span>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <div className="flex items-center gap-1 mr-1">
                                  <Checkbox
                                    id={`surg-refused-${item.id}`}
                                    checked={item.patientRefused}
                                    onCheckedChange={(v) =>
                                      updateSurgeryOrder(item.id, 'patientRefused', Boolean(v))
                                    }
                                    className="h-3.5 w-3.5"
                                  />
                                  <label htmlFor={`surg-refused-${item.id}`} className="text-[11px] text-slate-500 cursor-pointer">
                                    患者拒绝
                                  </label>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-slate-400 hover:text-red-500"
                                  onClick={() => removeSurgeryOrder(item.id)}
                                  aria-label="删除手术"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <Label className="text-xs text-slate-500">拟行日期</Label>
                                <Input
                                  type="date"
                                  value={item.plannedDate}
                                  onChange={(e) =>
                                    updateSurgeryOrder(item.id, 'plannedDate', e.target.value)
                                  }
                                  className="h-7 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs text-slate-500">麻醉方式</Label>
                                <Select
                                  value={item.anesthesia}
                                  onValueChange={(v) =>
                                    updateSurgeryOrder(item.id, 'anesthesia', v)
                                  }
                                >
                                  <SelectTrigger className="h-7 text-xs">
                                    <SelectValue placeholder="请选择麻醉方式" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Array.from(
                                      new Set(ANESTHESIA_OPTIONS.map((a) => a.category)),
                                    ).map((cat) => (
                                      <div key={cat}>
                                        <div className="px-2 py-1 text-[10px] text-slate-400 font-medium bg-slate-50">
                                          {cat}
                                        </div>
                                        {ANESTHESIA_OPTIONS.filter((a) => a.category === cat).map(
                                          (opt) => (
                                            <SelectItem
                                              key={opt.code}
                                              value={opt.name}
                                              className="text-xs"
                                            >
                                              {opt.name}
                                            </SelectItem>
                                          ),
                                        )}
                                      </div>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs text-slate-500">术前准备</Label>
                              <Textarea
                                value={item.preOpPreparation}
                                onChange={(e) =>
                                  updateSurgeryOrder(item.id, 'preOpPreparation', e.target.value)
                                }
                                placeholder="术前准备事项，如禁食、备皮、过敏试验等"
                                rows={2}
                                className="text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <Textarea
                      value={treatSurgery}
                      onChange={(e) => setTreatSurgery(e.target.value)}
                      placeholder="手术治疗补充说明（手术指征、风险评估等）"
                      rows={2}
                    />
                  </div>
                )}

                {/* 手术选择弹窗 */}
                <SurgeryPicker
                  open={surgeryPickerOpen}
                  onClose={() => setSurgeryPickerOpen(false)}
                  onSelect={handleSurgeryPickerSelect}
                  title="选择手术/操作"
                  mode="multiple"
                  selectedCodes={surgeryOrders.map((o) => o.surgeryCode)}
                />

                {/* 心理治疗 */}
                {treatTab === 'psychology' && (
                  <div className="space-y-3">
                    {psychotherapyList.length > 0 && (
                      <div className="space-y-2">
                         {psychotherapyList.map((item) => (
                           <div
                             key={item.id}
                             className={`border border-slate-200 rounded-md p-2 grid grid-cols-12 gap-2 items-center bg-slate-50/50 ${item.patientRefused ? 'opacity-60' : ''}`}
                           >
                             <div className="col-span-3">
                               <div className="flex items-center gap-1.5">
                                 {item.patientRefused && (
                                   <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                                     已拒绝
                                   </Badge>
                                 )}
                               </div>
                               <Select
                                 value={item.method}
                                 onValueChange={(v) =>
                                   updatePsychotherapy(item.id, 'method', v)
                                 }
                                 disabled={item.patientRefused}
                               >
                                <SelectTrigger className="h-7 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {PSYCHOTHERAPY_METHODS.map((m) => (
                                    <SelectItem key={m} value={m} className="text-xs">
                                      {m}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="col-span-2">
                              <Input
                                value={item.frequency}
                                onChange={(e) =>
                                  updatePsychotherapy(item.id, 'frequency', e.target.value)
                                }
                                placeholder="频率"
                                className="h-7 text-xs"
                              />
                            </div>
                            <div className="col-span-2">
                              <Input
                                value={item.course}
                                onChange={(e) =>
                                  updatePsychotherapy(item.id, 'course', e.target.value)
                                }
                                placeholder="疗程"
                                className="h-7 text-xs"
                              />
                            </div>
                            <div className="col-span-4">
                              <SearchableSelect<{ id: string; name: string; title: string; label: string }>
                                items={therapistOptions}
                                value={item.therapist}
                                onChange={(v) => {
                                  const val = Array.isArray(v) ? v[0] : v;
                                  if (val && typeof val === 'object') {
                                    updatePsychotherapy(item.id, 'therapist', val.label);
                                  }
                                }}
                                onCreate={(keyword: string) => {
                                  updatePsychotherapy(item.id, 'therapist', keyword);
                                }}
                                searchKeys={['label', 'name', 'title']}
                                labelKey="label"
                                valueKey="label"
                                subLabelKey="title"
                                placeholder="选择治疗师"
                                emptyText="无匹配治疗师"
                                allowCreate
                              />
                            </div>
                             <div className="col-span-1 flex flex-col items-end gap-1">
                               <div className="flex items-center gap-1">
                                 <Checkbox
                                   id={`psy-refused-${item.id}`}
                                   checked={item.patientRefused}
                                   onCheckedChange={(v) =>
                                     updatePsychotherapy(item.id, 'patientRefused', Boolean(v))
                                   }
                                   className="h-3 w-3"
                                 />
                                 <label htmlFor={`psy-refused-${item.id}`} className="text-[10px] text-slate-500 cursor-pointer whitespace-nowrap">
                                   拒绝
                                 </label>
                               </div>
                               <Button
                                 type="button"
                                 variant="ghost"
                                 size="icon"
                                 className="h-6 w-6 text-slate-400 hover:text-red-500"
                                 onClick={() => removePsychotherapy(item.id)}
                                 aria-label="删除心理治疗"
                               >
                                 <Trash2 size={13} />
                               </Button>
                             </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addPsychotherapy}
                      className="w-full"
                    >
                      <Plus size={14} className="mr-1" />
                      添加心理治疗项目
                    </Button>
                    <Textarea
                      value={treatPsychology}
                      onChange={(e) => setTreatPsychology(e.target.value)}
                      placeholder="心理治疗补充说明"
                      rows={2}
                    />
                  </div>
                )}

                {/* 康复治疗 */}
                {treatTab === 'rehab' && (
                  <div className="space-y-3">
                    {rehabList.length > 0 && (
                      <div className="space-y-2">
                        {rehabList.map((item) => (
                           <div
                             key={item.id}
                             className={`border border-slate-200 rounded-md p-2 grid grid-cols-12 gap-2 items-center bg-slate-50/50 ${item.patientRefused ? 'opacity-60' : ''}`}
                           >
                             <div className="col-span-4">
                               <div className="flex items-center gap-2">
                                 <Select
                                   value={item.project}
                                   onValueChange={(v) => updateRehab(item.id, 'project', v)}
                                   disabled={item.patientRefused}
                                 >
                                   <SelectTrigger className="h-7 text-xs">
                                     <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                     {REHAB_PROJECTS.map((p) => (
                                       <SelectItem key={p} value={p} className="text-xs">
                                         {p}
                                       </SelectItem>
                                     ))}
                                   </SelectContent>
                                 </Select>
                                 {item.patientRefused && (
                                   <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                                     患者拒绝
                                   </Badge>
                                 )}
                               </div>
                             </div>
                             <div className="col-span-3">
                               <Input
                                 value={item.frequency}
                                 onChange={(e) =>
                                   updateRehab(item.id, 'frequency', e.target.value)
                                 }
                                 placeholder="频次"
                                 className="h-7 text-xs"
                                 disabled={item.patientRefused}
                               />
                             </div>
                             <div className="col-span-3">
                               <Input
                                 value={item.course}
                                 onChange={(e) => updateRehab(item.id, 'course', e.target.value)}
                                 placeholder="疗程"
                                 className="h-7 text-xs"
                                 disabled={item.patientRefused}
                               />
                             </div>
                             <div className="col-span-1 flex items-center justify-end gap-2">
                               <div className="flex items-center gap-1">
                                 <Checkbox
                                   id={`rehab-refused-${item.id}`}
                                   checked={item.patientRefused}
                                   onCheckedChange={(v) =>
                                     updateRehab(item.id, 'patientRefused', Boolean(v))
                                   }
                                   className="h-3.5 w-3.5"
                                 />
                                 <label htmlFor={`rehab-refused-${item.id}`} className="text-[10px] text-slate-500 cursor-pointer whitespace-nowrap">
                                   拒绝
                                 </label>
                               </div>
                               <Button
                                 type="button"
                                 variant="ghost"
                                 size="icon"
                                 className="h-6 w-6 text-slate-400 hover:text-red-500"
                                 onClick={() => removeRehab(item.id)}
                                 aria-label="删除康复项目"
                               >
                                 <Trash2 size={13} />
                               </Button>
                             </div>
                           </div>
                         ))}
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addRehab}
                      className="w-full"
                    >
                      <Plus size={14} className="mr-1" />
                      添加康复治疗项目
                    </Button>
                    <Textarea
                      value={treatRehab}
                      onChange={(e) => setTreatRehab(e.target.value)}
                      placeholder="康复治疗补充说明、注意事项"
                      rows={2}
                    />
                  </div>
                )}

                {/* 其他治疗 */}
                {treatTab === 'other' && (
                  <div className="space-y-3">
                    {/* 项目选择器 */}
                    <div>
                      <Label className="text-xs text-slate-500 mb-1.5 block">添加治疗项目</Label>
                      <SearchableSelect<{ id: string; name: string; dept: string; price: number; label: string }>
                        items={otherTreatmentOptions}
                        value=""
                        onChange={(v) => {
                          const val = Array.isArray(v) ? v[0] : v;
                          if (val && typeof val === 'object') {
                            addOtherTreatment(val.name, val.price);
                          }
                        }}
                        onCreate={(keyword: string) => {
                          addOtherTreatment(keyword);
                        }}
                        searchKeys={['label', 'name', 'dept']}
                        labelKey="label"
                        valueKey="id"
                        subLabelKey="dept"
                        placeholder="搜索治疗项目（中医/精神科/康复科），支持自定义输入"
                        emptyText="无匹配项目"
                        allowCreate
                      />
                    </div>

                    {/* 已选项目列表 */}
                    {otherTreatmentList.length > 0 && (
                      <div className="space-y-2">
                        {otherTreatmentList.map((item) => (
                           <div
                             key={item.id}
                             className={`border border-slate-200 rounded-md p-2 grid grid-cols-12 gap-2 items-center bg-slate-50/50 ${item.patientRefused ? 'opacity-60' : ''}`}
                           >
                             <div className="col-span-3">
                               <div className="flex items-center gap-2">
                                 <Input
                                   value={item.project}
                                   onChange={(e) =>
                                     updateOtherTreatment(item.id, 'project', e.target.value)
                                   }
                                   placeholder="项目名称"
                                   className="h-7 text-xs"
                                   disabled={item.patientRefused}
                                 />
                                 {item.patientRefused && (
                                   <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                                     患者拒绝
                                   </Badge>
                                 )}
                               </div>
                             </div>
                             <div className="col-span-2">
                               <Input
                                 value={item.frequency}
                                 onChange={(e) =>
                                   updateOtherTreatment(item.id, 'frequency', e.target.value)
                                 }
                                 placeholder="频次"
                                 className="h-7 text-xs"
                                 disabled={item.patientRefused}
                               />
                             </div>
                             <div className="col-span-2">
                               <Input
                                 value={item.course}
                                 onChange={(e) =>
                                   updateOtherTreatment(item.id, 'course', e.target.value)
                                 }
                                 placeholder="疗程"
                                 className="h-7 text-xs"
                                 disabled={item.patientRefused}
                               />
                             </div>
                             <div className="col-span-2">
                               <Input
                                 value={item.price ?? ''}
                                 onChange={(e) =>
                                   updateOtherTreatment(
                                     item.id,
                                     'price',
                                     e.target.value ? Number(e.target.value) : undefined,
                                   )
                                 }
                                 placeholder="价格(元)"
                                 className="h-7 text-xs"
                                 type="number"
                                 disabled={item.patientRefused}
                               />
                             </div>
                             <div className="col-span-3 flex items-center justify-end gap-2">
                               <div className="flex items-center gap-1">
                                 <Checkbox
                                   id={`other-refused-${item.id}`}
                                   checked={item.patientRefused}
                                   onCheckedChange={(v) =>
                                     updateOtherTreatment(item.id, 'patientRefused', Boolean(v))
                                   }
                                   className="h-3.5 w-3.5"
                                 />
                                 <label htmlFor={`other-refused-${item.id}`} className="text-[10px] text-slate-500 cursor-pointer whitespace-nowrap">
                                   患者拒绝
                                 </label>
                               </div>
                               <Button
                                 type="button"
                                 variant="ghost"
                                 size="icon"
                                 className="h-6 w-6 text-slate-400 hover:text-red-500"
                                 onClick={() => removeOtherTreatment(item.id)}
                                 aria-label="删除其他治疗"
                               >
                                 <Trash2 size={13} />
                               </Button>
                             </div>
                           </div>
                         ))}
                      </div>
                    )}

                    {otherTreatmentList.length > 0 && (
                      <div className="flex items-center justify-between text-xs px-1 pt-1 border-t border-slate-100">
                        <span className="text-slate-500">
                          共 {otherTreatmentList.length} 项
                        </span>
                        <span className="text-amber-600 font-medium">
                          预估费用：¥
                          {otherTreatmentList.reduce(
                            (sum: number, it: OtherTreatmentItem) => sum + (it.price || 0),
                            0,
                          )}
                        </span>
                      </div>
                    )}

                    <Textarea
                      value={treatOther}
                      onChange={(e) => setTreatOther(e.target.value)}
                      placeholder="其他治疗补充说明、注意事项（如生活方式干预、营养支持等）"
                      rows={2}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* ===== 11. 处方 / 添加药品 ===== */}
            <div>
              <SectionTitle icon={<Pill size={14} />} title="处方 / 药品" />
              <div className="mt-3 space-y-3">
                {/* 药品选择 - 使用 DrugSelect 组件 */}
                <div>
                  <Label className="text-xs text-slate-500 mb-1.5 block">添加药品</Label>
                  <DrugSelect
                    value=""
                    onChange={(drug) => addDrugToPrescription(drug)}
                    placeholder="搜索药品（通用名/商品名/厂家），如阿莫西林、头孢、布洛芬..."
                  />
                </div>

                 {/* 已选药品列表 - Table 布局，列对齐整齐 */}
                 {prescriptions.length > 0 && (
                   <div className="border border-slate-300 rounded-md overflow-hidden">
                     <div className="overflow-x-auto">
                       <table className="w-full text-xs">
                         <thead>
                            <tr className="bg-slate-50 text-slate-600 font-medium">
                               <th className="px-2 py-2 text-center w-10 align-middle">序号</th>
                               <th className="px-2 py-2 text-left min-w-[200px] align-middle">药品名称</th>
                               <th className="px-2 py-2 text-left w-24 align-middle">用法</th>
                               <th className="px-2 py-2 text-right w-36 align-middle">每次剂量</th>
                               <th className="px-2 py-2 text-left w-40 align-middle">频次</th>
                               <th className="px-2 py-2 text-right w-20 align-middle">天数</th>
                               <th className="px-2 py-2 text-right w-20 align-middle">数量</th>
                               <th className="px-2 py-2 text-right w-24 align-middle">金额</th>
                               <th className="px-2 py-2 text-left min-w-[160px] align-middle">备注/注意事项</th>
                               <th className="px-2 py-2 text-center w-12 align-middle">操作</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-200">
                            {prescriptions.map((item, idx) => (
                             <tr key={item.id} className={`hover:bg-slate-50/70 ${item.patientRefused ? 'opacity-60' : ''}`}>
                                 <td className="px-2 py-2 text-center text-slate-500 align-middle">{idx + 1}</td>
                                  <td className="px-2 py-2 align-middle">
                                    <div className="flex items-start gap-2">
                                      <div className="flex-1 min-w-0">
                                        <div className={`font-medium text-sm leading-tight whitespace-normal break-words ${item.patientRefused ? 'text-slate-400 line-through' : 'text-slate-800'}`} title={item.genericName}>{item.genericName}</div>
                                        {item.brandName && item.brandName !== item.genericName && (
                                          <div className={`text-xs leading-tight mt-1 whitespace-normal break-words ${item.patientRefused ? 'text-slate-300' : 'text-slate-500'}`} title={item.brandName}>（{item.brandName}）</div>
                                        )}
                                        <div className="text-[11px] text-slate-400 leading-tight mt-1 truncate" title={`${item.dosageForm} ${item.spec} · ${item.manufacturer}`}>{item.dosageForm} {item.spec} · {item.manufacturer}</div>
                                      </div>
                                      {item.patientRefused && (
                                        <Badge className="bg-red-50 text-red-600 text-[10px] h-5 flex-shrink-0 whitespace-nowrap">
                                          患者拒绝
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="mt-1.5 flex items-center gap-1">
                                      <Checkbox
                                        id={`refused-${item.id}`}
                                        checked={item.patientRefused}
                                        onCheckedChange={(v) =>
                                          updatePrescription(item.id, 'patientRefused', Boolean(v))
                                        }
                                        className="h-3.5 w-3.5"
                                      />
                                      <label htmlFor={`refused-${item.id}`} className="text-[11px] text-slate-500 cursor-pointer">
                                        患者拒绝
                                      </label>
                                    </div>
                                  </td>
                                <td className="px-2 py-2 align-middle">
                                   <Select
                                     value={item.usage}
                                     onValueChange={(v) => updatePrescription(item.id, 'usage', v)}
                                     disabled={item.patientRefused}
                                   >
                                     <SelectTrigger className="h-8 text-xs border-slate-300">
                                      <SelectValue />
                                    </SelectTrigger>
                                   <SelectContent>
                                     {USAGE_OPTIONS.map((u) => (
                                       <SelectItem key={u} value={u} className="text-xs">
                                         {u}
                                       </SelectItem>
                                     ))}
                                   </SelectContent>
                                 </Select>
                               </td>
                                 <td className="px-2 py-2 align-middle">
                                   <div className="flex items-center justify-end gap-1">
                                     <Input
                                       value={item.dosage}
                                       onChange={(e) =>
                                         updatePrescription(item.id, 'dosage', e.target.value)
                                       }
                                       className="h-8 text-xs text-right w-16 border-slate-300"
                                       disabled={item.patientRefused}
                                     />
                                     <Select
                                       value={item.dosageUnit || 'mg'}
                                       onValueChange={(v) =>
                                         updatePrescription(item.id, 'dosageUnit', v)
                                       }
                                       disabled={item.patientRefused}
                                     >
                                       <SelectTrigger className="h-8 text-xs w-16 border-slate-300 px-2">
                                         <SelectValue />
                                       </SelectTrigger>
                                       <SelectContent>
                                         {DOSAGE_UNIT_OPTIONS.map((u) => (
                                           <SelectItem key={u} value={u} className="text-xs">
                                             {u}
                                           </SelectItem>
                                         ))}
                                       </SelectContent>
                                     </Select>
                                   </div>
                                 </td>
                                <td className="px-2 py-2 align-middle">
                                   <Select
                                     value={item.frequency}
                                     onValueChange={(v) =>
                                       updatePrescription(item.id, 'frequency', v)
                                     }
                                     disabled={item.patientRefused}
                                   >
                                    <SelectTrigger className="h-8 text-xs border-slate-300">
                                     <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                     {FREQUENCY_OPTIONS.map((f) => (
                                       <SelectItem key={f} value={f} className="text-xs">
                                         {f}
                                       </SelectItem>
                                     ))}
                                   </SelectContent>
                                 </Select>
                               </td>
                                <td className="px-2 py-2 align-middle">
                                  <div className="flex items-center justify-end gap-1">
                                    <Input
                                      type="number"
                                      value={item.days}
                                      onChange={(e) =>
                                        updatePrescription(
                                          item.id,
                                          'days',
                                          parseInt(e.target.value) || 0
                                        )
                                      }
                                       className="h-8 text-xs text-right w-14 border-slate-300"
                                       min={1}
                                       disabled={item.patientRefused}
                                     />
                                     <span className="text-xs text-slate-500 flex-shrink-0">天</span>
                                  </div>
                                </td>
                                <td className="px-2 py-2 align-middle">
                                  <div className="flex items-center justify-end gap-1">
                                    <Input
                                      type="number"
                                      value={item.quantity}
                                      onChange={(e) =>
                                        updatePrescription(
                                          item.id,
                                          'quantity',
                                          parseInt(e.target.value) || 0
                                        )
                                      }
                                       className="h-8 text-xs text-right w-14 border-slate-300"
                                       min={1}
                                       disabled={item.patientRefused}
                                     />
                                     <span className="text-xs text-slate-500 flex-shrink-0">{item.unit}</span>
                                  </div>
                                </td>
                                <td className={`px-2 py-2 text-right font-medium align-middle ${item.patientRefused ? 'text-slate-400 line-through' : 'text-emerald-600'}`}>¥{(item.price * item.quantity).toFixed(2)}</td>
                                 <td className="px-2 py-2 align-middle">
                                   <Input
                                     value={item.note}
                                     onChange={(e) =>
                                       updatePrescription(item.id, 'note', e.target.value)
                                     }
                                     placeholder="备注/注意事项"
                                     className="h-8 text-xs border-slate-300"
                                     disabled={item.patientRefused}
                                   />
                                 </td>
                                 <td className="px-2 py-2 text-center align-middle">
                                 <Button
                                   type="button"
                                   variant="ghost"
                                   size="icon"
                                   className="h-8 w-8 text-slate-400 hover:text-red-500"
                                   onClick={() => removePrescription(item.id)}
                                   aria-label="删除药品"
                                 >
                                   <Trash2 size={14} />
                                 </Button>
                               </td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                     </div>
                     <div className="bg-slate-50 px-3 py-2 text-sm text-right text-slate-700 font-medium border-t border-slate-200">
                       合计：<span className="text-emerald-600">¥{prescriptionTotal.toFixed(2)}</span>
                       <span className="text-slate-400 font-normal text-xs ml-2">
                         共 {prescriptions.length} 种药品
                       </span>
                     </div>
                   </div>
                 )}
               </div>
             </div>

            {/* ===== 12. 医嘱（长期医嘱 + 临时医嘱） ===== */}
             <div>
               <SectionTitle icon={<ClipboardList size={14} />} title="医嘱" />
               <div className="mt-3 space-y-3">
                 {/* 长期/临时 Tab 切换 */}
                 <div className="flex gap-1 border-b border-slate-200 mb-2">
                   {([
                     { key: 'long', label: '长期医嘱', count: longTermOrders.length },
                     { key: 'temp', label: '临时医嘱', count: tempOrders.length },
                   ] as const).map((tab) => (
                     <button
                       key={tab.key}
                       type="button"
                       onClick={() => setOrderTab(tab.key)}
                       className={`px-4 py-1.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                         orderTab === tab.key
                           ? 'border-blue-600 text-blue-600'
                           : 'border-transparent text-slate-500 hover:text-slate-700'
                       }`}
                     >
                       {tab.label}
                       <span className="ml-1.5 text-xs text-slate-400">({tab.count})</span>
                     </button>
                   ))}
                 </div>

                  {/* 添加新医嘱 */}
                  <div className="flex items-end gap-2 bg-slate-50 p-2 rounded-md relative">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs text-slate-500">医嘱内容</Label>
                      <Input
                        value={newOrderContent}
                        onChange={(e) => handleOrderContentChange(e.target.value)}
                        onFocus={() => {
                          if (newOrderContent.trim() && orderDrugSearchResults.length > 0) {
                            setOrderDrugSearchOpen(true);
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => setOrderDrugSearchOpen(false), 150);
                        }}
                        placeholder="输入药品名搜索，如：阿莫西林、头孢、布洛芬..."
                        className="h-8 text-sm"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (orderDrugSearchOpen && orderDrugSearchResults.length > 0) {
                              handleSelectOrderDrug(orderDrugSearchResults[0]);
                            } else {
                              addMedicalOrder();
                            }
                          }
                        }}
                      />
                      {/* 药品搜索下拉 */}
                      {orderDrugSearchOpen && orderDrugSearchResults.length > 0 && (
                        <div className="absolute left-2 right-2 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto">
                          {orderDrugSearchResults.map((drug) => (
                            <div
                              key={drug.id}
                              className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-b-0"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectOrderDrug(drug);
                              }}
                            >
                              <div className="text-sm font-medium text-slate-800">
                                {drug.genericName}
                                {drug.brandName && drug.brandName !== drug.genericName && (
                                  <span className="text-xs text-slate-500 ml-1">（{drug.brandName}）</span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500">
                                {drug.dosageForm} {drug.spec} · {drug.manufacturer}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                   <div className="w-24 space-y-1">
                     <Label className="text-xs text-slate-500">用法</Label>
                     <Select value={newOrderUsage} onValueChange={setNewOrderUsage}>
                       <SelectTrigger className="h-8 text-xs">
                         <SelectValue placeholder="用法" />
                       </SelectTrigger>
                       <SelectContent>
                         {orderTab === 'long'
                           ? LONG_TERM_ORDER_TYPES.map((t) => (
                               <SelectItem key={t} value={t} className="text-xs">
                                 {t}
                               </SelectItem>
                             ))
                           : USAGE_OPTIONS.map((u) => (
                               <SelectItem key={u} value={u} className="text-xs">
                                 {u}
                               </SelectItem>
                             ))}
                       </SelectContent>
                     </Select>
                   </div>
                   <div className="w-32 space-y-1">
                     <Label className="text-xs text-slate-500">频次</Label>
                     <Select value={newOrderFrequency} onValueChange={setNewOrderFrequency}>
                       <SelectTrigger className="h-8 text-xs">
                         <SelectValue />
                       </SelectTrigger>
                       <SelectContent>
                         {FREQUENCY_OPTIONS.map((f) => (
                           <SelectItem key={f} value={f} className="text-xs">
                             {f}
                           </SelectItem>
                         ))}
                       </SelectContent>
                     </Select>
                   </div>
                   <Button
                     type="button"
                     size="sm"
                     onClick={addMedicalOrder}
                     className="h-8 bg-blue-600 hover:bg-blue-700"
                   >
                     <Plus size={14} className="mr-1" />
                     添加
                   </Button>
                 </div>

                 {/* 医嘱列表 */}
                 {orderTab === 'long' && (
                   <div className="border border-slate-200 rounded-md overflow-hidden">
                     {longTermOrders.length === 0 ? (
                       <div className="text-sm text-slate-400 py-6 text-center">
                         暂无长期医嘱
                       </div>
                     ) : (
                       <div className="divide-y divide-slate-100">
                         {longTermOrders.map((order, idx) => (
                           <div
                             key={order.id}
                             className="px-3 py-2 flex items-center gap-2"
                           >
                             <span className="text-xs text-slate-400 w-6 flex-shrink-0">
                               {idx + 1}.
                             </span>
                             <div className="flex-1 min-w-0">
                               <div className="text-sm text-slate-800">{order.content}</div>
                               <div className="text-xs text-slate-500 mt-0.5 flex gap-3">
                                 {order.usage && <span>用法：{order.usage}</span>}
                                 <span>频次：{order.frequency}</span>
                                 <span>开始：{order.startTime}</span>
                               </div>
                             </div>
                             <Button
                               type="button"
                               variant="ghost"
                               size="icon"
                               className="h-7 w-7 text-slate-400 hover:text-red-500"
                               onClick={() => removeMedicalOrder('long', order.id)}
                               aria-label="删除医嘱"
                             >
                               <Trash2 size={14} />
                             </Button>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                 )}

                 {orderTab === 'temp' && (
                   <div className="border border-slate-200 rounded-md overflow-hidden">
                     {tempOrders.length === 0 ? (
                       <div className="text-sm text-slate-400 py-6 text-center">
                         暂无临时医嘱
                       </div>
                     ) : (
                       <div className="divide-y divide-slate-100">
                         {tempOrders.map((order, idx) => (
                           <div
                             key={order.id}
                             className="px-3 py-2 flex items-center gap-2"
                           >
                             <span className="text-xs text-slate-400 w-6 flex-shrink-0">
                               {idx + 1}.
                             </span>
                             <div className="flex-1 min-w-0">
                               <div className="text-sm text-slate-800">{order.content}</div>
                               <div className="text-xs text-slate-500 mt-0.5 flex gap-3">
                                 {order.usage && <span>用法：{order.usage}</span>}
                                 <span>频次：{order.frequency}</span>
                                 <span>开嘱：{order.startTime}</span>
                               </div>
                             </div>
                             <Button
                               type="button"
                               variant="ghost"
                               size="icon"
                               className="h-7 w-7 text-slate-400 hover:text-red-500"
                               onClick={() => removeMedicalOrder('temp', order.id)}
                               aria-label="删除医嘱"
                             >
                               <Trash2 size={14} />
                             </Button>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                 )}
               </div>
             </div>

            {/* ===== 13. 历史病历 ===== */}
            <div>
               <div className="flex items-center justify-between">
                 <SectionTitle icon={<History size={14} />} title="历史病历" />
                 <Button
                   type="button"
                   variant="outline"
                   size="sm"
                   className="h-7 text-xs"
                   onClick={handleUploadAllLocalRecords}
                   disabled={uploading || historyRecords.length === 0}
                 >
                   <Upload size={12} className="mr-1" />
                   {uploading ? '上传中...' : '上传全部到后台'}
                 </Button>
               </div>
              <div className="mt-3 space-y-2">
                {historyRecords.length === 0 ? (
                  <div className="text-sm text-slate-400 py-4 text-center">
                    暂无历史就诊记录
                  </div>
                ) : (
                  historyRecords.map((record) => (
                    <div
                      key={record.id}
                      className="border border-slate-200 rounded-md overflow-hidden"
                    >
                        <div className="bg-slate-50 px-3 py-2 flex items-center justify-between text-sm">
                          <div className="flex items-center gap-4">
                            <span className="font-medium text-slate-800">{record.visitDate}</span>
                            <Badge variant="secondary" className="bg-blue-50 text-blue-600">
                              {record.department}
                            </Badge>
                             <span className="text-slate-600 max-w-[200px] truncate" title={record.diagnosis}>
                               {record.diagnosis}
                             </span>
                            <span className="text-slate-500 text-xs">接诊医生：{record.doctor}</span>
                          </div>
                            <div className="flex items-center gap-1">
                             <Button
                               type="button"
                               variant="ghost"
                               size="sm"
                               className="h-7 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                               onClick={() => handleQuoteHistory(record)}
                             >
                               <Quote size={13} className="mr-1" />
                               引用
                             </Button>
                             <Button
                               type="button"
                               variant="ghost"
                               size="sm"
                               className="h-7 text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                               onClick={() => handleReEditHistory(record.id)}
                             >
                               <RotateCcw size={13} className="mr-1" />
                               重新编辑
                             </Button>
                             <Button
                               type="button"
                               variant="ghost"
                               size="sm"
                               className="h-7 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                               onClick={() => handleUploadHistoryRecord(record.id)}
                               disabled={uploadingHistoryIds.has(record.id)}
                             >
                               <Upload size={13} className="mr-1" />
                               {uploadingHistoryIds.has(record.id) ? '上传中' : '上传'}
                             </Button>
                             <Button
                               type="button"
                               variant="ghost"
                               size="sm"
                               className="h-7 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                               onClick={() =>
                                 setExpandedHistoryId(
                                   expandedHistoryId === record.id ? null : record.id
                                 )
                               }
                             >
                                {expandedHistoryId === record.id ? '收起' : '查看'}
                              </Button>
                            </div>
                         </div>
                         {expandedHistoryId === record.id && (
                           <div className="px-3 py-2 space-y-2 text-sm border-t border-slate-100">
                           {record.chiefComplaint && (
                             <div>
                               <span className="text-slate-500">主诉：</span>
                               <span className="text-slate-700 whitespace-normal break-words">{record.chiefComplaint}</span>
                             </div>
                           )}
                           {record.presentIllness && (
                             <div>
                               <span className="text-slate-500">现病史：</span>
                               <span className="text-slate-700 whitespace-normal break-words">{record.presentIllness}</span>
                             </div>
                           )}
                           {record.treatmentPlan && (
                             <div>
                               <span className="text-slate-500">治疗：</span>
                               <span className="text-slate-700 whitespace-normal break-words">{record.treatmentPlan}</span>
                             </div>
                           )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

             {/* ===== 打印页脚 ===== */}
             {/* ===== 14. 医师签名 + 打印时间（同一行，避免重叠） ===== */}
               <div className="pt-3 border-t border-slate-200 min-h-[60px] print:min-h-[50px] print:pt-2">
                 <div className="flex justify-between items-start mb-3 print:hidden">
                   <div className="flex items-center gap-2 flex-wrap">
                     <span className="text-sm font-medium text-slate-700">签署医生：</span>
                     {signDoctors.map((doc) => (
                       <div
                         key={doc.name}
                         className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs border ${
                           doc.signed
                             ? 'bg-green-50 border-green-200 text-green-700'
                             : 'bg-slate-50 border-slate-200 text-slate-500'
                         }`}
                       >
                         <span>{doc.name}</span>
                         <span className="text-[10px]">
                           {doc.signed ? '已签' : '未签'}
                         </span>
                         {signDoctors.length > 1 && (
                           <button
                             type="button"
                             onClick={() => removeSignDoctor(doc.name)}
                             className="ml-0.5 text-slate-400 hover:text-red-500 leading-none"
                             aria-label={`删除医生${doc.name}`}
                           >
                             ×
                           </button>
                         )}
                       </div>
                     ))}
                     {/* 添加医生下拉 */}
                     <div className="relative">
                       <Button
                         type="button"
                         variant="outline"
                         size="sm"
                         className="h-7 text-xs"
                         onClick={() => setAddDoctorDropdownOpen((v) => !v)}
                       >
                         <Plus size={12} className="mr-1" />
                         添加医生
                       </Button>
                       {addDoctorDropdownOpen && (
                         <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-md shadow-lg z-20 min-w-[120px] max-h-48 overflow-y-auto">
                           {PSYCHOLOGY_DOCTORS.filter(
                             (name) => !signDoctors.some((d) => d.name === name)
                           ).length === 0 ? (
                             <div className="px-3 py-2 text-xs text-slate-400">
                               全部已添加
                             </div>
                           ) : (
                             PSYCHOLOGY_DOCTORS.filter(
                               (name) => !signDoctors.some((d) => d.name === name)
                             ).map((name) => (
                               <button
                                 key={name}
                                 type="button"
                                 onClick={() => addSignDoctor(name)}
                                 className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                               >
                                 {name}
                               </button>
                             ))
                           )}
                         </div>
                       )}
                     </div>
                     {/* 盖章按钮 */}
                     <Button
                       variant={recordStamped ? 'default' : 'outline'}
                       size="sm"
                       onClick={() => setRecordStamped(!recordStamped)}
                       className={`ml-4 print:hidden ${recordStamped ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
                       aria-label={recordStamped ? '取消盖章' : '加盖院章'}
                     >
                       <Stamp className="w-4 h-4 mr-1" />
                       {recordStamped ? '已盖章' : '盖章'}
                     </Button>
                   </div>
                 </div>
                 {/* 签名操作行 */}
                 <div className="flex justify-between items-end">
                   <div className="text-xs text-slate-400">
                     打印时间：{new Date().toLocaleString('zh-CN')}
                   </div>
                   <div className="flex items-center gap-3 flex-wrap justify-end">
                     {signDoctors.filter((d) => d.signed).length > 0 ? (
                       <div className="flex items-center gap-2 flex-wrap justify-end" role="group" aria-label="已签名医生列表">
                         <span className="text-sm text-slate-600 whitespace-nowrap">医师签名：</span>
                         {signDoctors
                           .filter((d) => d.signed)
                           .map((doc) => (
                             <span
                               key={doc.name}
                               className="relative inline-block min-w-[80px] border-b border-slate-400 pb-0.5"
                               style={{ height: '28px' }}
                             >
                               {/* 印章：衬于文字下方，居中覆盖签名区 */}
                               {recordStamped && (
                                 <Image
                                   src={hospitalStampImg}
                                   alt="业务专用章"
                                   className="absolute pointer-events-none"
                                   style={{
                                     width: '110px',
                                     height: '110px',
                                     left: '50%',
                                     top: '50%',
                                     transform: 'translate(-50%, -50%)',
                                     zIndex: 0,
                                     opacity: 1,
                                     objectFit: 'contain',
                                     backgroundColor: 'transparent',
                                   }}
                                 />
                               )}
                               <span
                                 className="font-bold text-slate-800 text-sm absolute bottom-0 left-0 relative"
                                 style={{ fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive', zIndex: 1 }}
                               >
                                 {doc.name}
                                </span>
                               <Image
                                 src={getDoctorSignature(doc.name)}
                                 alt={`${doc.name}签名`}
                                 className="opacity-85 absolute right-0 bottom-0"
                                 style={{ maxHeight: '48px', maxWidth: '25%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', zIndex: 1 }}
                                />
                             </span>
                           ))}
                         <Button
                            type="button"
                           variant="ghost"
                           size="sm"
                           className="h-7 text-xs text-slate-500 hover:text-red-500 print:hidden"
                           onClick={() =>
                             setSignDoctors((prev) =>
                               prev.map((d) => ({ ...d, signed: false }))
                             )
                           }
                         >
                           取消全部签名
                         </Button>
                       </div>
                     ) : null}
                     <div className="flex items-center gap-2 print:hidden">
                       {signDoctors.some((d) => !d.signed) && (
                         <SignatureSelect
                           role="doctor"
                           values={signDoctors.filter((d) => d.signed).map((d) => d.name)}
                           editable={true}
                           variant="button"
                           label="选择签署医生"
                           multiple={true}
                           onChange={(names) => {
                             setSignDoctors((prev) =>
                               prev.map((d) => ({
                                 ...d,
                                 signed: names.includes(d.name),
                               }))
                             );
                           }}
                         />
                       )}
                     </div>
                   </div>
                 </div>
               </div>
           </div>

           {/* ===== 底部操作按钮 ===== */}
           <DialogFooter className="gap-2 print:hidden flex-nowrap overflow-x-auto no-scrollbar">
            <Button variant="outline" onClick={() => setConsultOpen(false)} className="btn-nowrap">
              取消
            </Button>
            <Button
              variant="secondary"
              onClick={handleConsultSaveDraft}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 btn-nowrap"
            >
              <Save size={14} className="mr-1.5" />
              暂存
            </Button>
            <Button onClick={handleConsultComplete} className="bg-blue-600 hover:bg-blue-700 btn-nowrap">
              <CheckCircle2 size={14} className="mr-1.5" />
              完成接诊
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 检查结果录入列表弹窗 */}
      <Dialog open={examResultListOpen} onOpenChange={setExamResultListOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b border-slate-200">
            <DialogTitle className="text-lg flex items-center gap-2">
              <ListChecks size={18} className="text-teal-600" />
              检查结果录入
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {examResultListLoading ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                <div className="animate-spin w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                正在加载检查申请...
              </div>
            ) : (() => {
              const sorted = [...examResultList].sort((a, b) =>
                String(b.resultTime ?? '').localeCompare(String(a.resultTime ?? ''))
              );
              if (sorted.length === 0) {
                return (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    暂无已申请的检查记录
                  </div>
                );
              }
              return (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600">
                        <th className="px-3 py-2 text-left font-medium">患者</th>
                        <th className="px-3 py-2 text-left font-medium">科室</th>
                        <th className="px-3 py-2 text-left font-medium">申请医生</th>
                        <th className="px-3 py-2 text-center font-medium w-20">检查项目</th>
                        <th className="px-3 py-2 text-center font-medium w-24">状态</th>
                        <th className="px-3 py-2 text-left font-medium w-40">申请时间</th>
                        <th className="px-3 py-2 text-center font-medium w-28">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sorted.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2.5 font-medium text-slate-800">
                            {record.patientName || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {record.department || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {record.orderingDoctor || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-center text-slate-700">
                            {record.examItem || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Badge
                              variant="secondary"
                              className={
                                record.status === 'resulted'
                                  ? 'bg-green-50 text-green-600 border border-green-200'
                                  : 'bg-amber-50 text-amber-600 border border-amber-200'
                              }
                            >
                              {record.status === 'resulted' ? '已出结果' : record.status === 'processing' ? '检查中' : record.status === 'cancelled' ? '已取消' : '待检查'}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5 text-slate-500 text-xs">
                            {record.resultTime ? new Date(record.resultTime).toLocaleString('zh-CN') : '-'}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => {
                                setEditingExamRecordId(record.id);
                                setExamResultListOpen(false);
                              }}
                            >
                              录入结果
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
          <DialogFooter className="px-6 py-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setExamResultListOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Bug 2: 放弃当前编辑确认弹窗 ===== */}
      <Dialog open={confirmDiscardOpen} onOpenChange={setConfirmDiscardOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" />
              未保存的修改
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            当前有未保存的病历，是否放弃并加载历史病历？
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={cancelDiscard}>
              继续编辑
            </Button>
            <Button onClick={confirmDiscardAndProceed} className="bg-amber-500 hover:bg-amber-600">
              放弃修改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 心理测评报告查看弹窗 */}
      <Dialog open={assessmentReportOpen} onOpenChange={setAssessmentReportOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">心理测评报告</DialogTitle>
          </DialogHeader>

          {assessmentReportLoading ? (
            <div className="py-12 text-center text-slate-500">
              <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
              正在加载测评结果...
            </div>
          ) : assessmentResults.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <AlertCircle size={48} className="mx-auto mb-3 text-slate-300" />
              <div className="font-medium text-slate-600">暂无测评结果</div>
              <div className="text-xs mt-1 text-slate-400">
                {editingRecordId && !editingRecordId.startsWith('record_')
                  ? '请让患者扫码完成测评后再查看'
                  : '病历保存后才能查看测评结果'}
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="text-sm text-slate-500 text-center">
                共 {assessmentResults.length} 项测评结果
              </div>
              {assessmentResults.map((result) => (
                <Card key={result.id} className="border-slate-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{result.scaleName}</span>
                      <Badge
                        variant="secondary"
                        className={
                          result.resultLevel.includes('重度') || result.resultLevel.includes('严重')
                            ? 'bg-red-100 text-red-700'
                            : result.resultLevel.includes('中度')
                            ? 'bg-amber-100 text-amber-700'
                            : result.resultLevel.includes('轻度')
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }
                      >
                        {result.resultLevel}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-slate-500">总分：</span>
                        <span className="font-bold text-slate-800 text-lg">{result.totalScore}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">测评时间：</span>
                        <span className="text-slate-700">
                          {new Date(result.createdAt).toLocaleString('zh-CN')}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 mb-1">诊断意见：</div>
                      <div className="text-slate-800 whitespace-pre-wrap">{result.resultDiagnosis || '—'}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 mb-1">建议：</div>
                      <div className="text-slate-700 whitespace-pre-wrap">{result.resultSuggestion || '—'}</div>
                    </div>
                    {Object.keys(result.factorScores).length > 0 && (
                      <div>
                        <div className="text-slate-500 mb-1">因子分：</div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                          {Object.entries(result.factorScores).map(([factor, score]) => (
                            <div key={factor} className="flex justify-between">
                              <span className="text-slate-600">{factor}</span>
                              <span className="font-medium text-slate-800">{score}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssessmentReportOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 量表检查任务弹窗 */}
      <Dialog open={scaleModalOpen} onOpenChange={setScaleModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">心理量表检查</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {generatedScaleTasks.length === 0 ? (
              <>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-slate-700">受检者姓名</Label>
                  <PatientSelect
                    value={scalePatientId}
                    onChange={(p: PatientItem) => {
                      setScalePatientId(p.id);
                      setScalePatientName(p.name);
                    }}
                    patientType="outpatient"
                    placeholder="搜索或输入受检者姓名"
                    width="100%"
                  />
                </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-slate-700">选择量表（可多选）</Label>
                      <span className="text-xs text-slate-500">
                        共 {availableScales.length} 项 · 已选 {selectedScaleKeys.length} 项
                        {completedScaleKeys.size > 0 && (
                          <span className="ml-2 text-emerald-600">已完成 {completedScaleKeys.size} 项</span>
                        )}
                        {completedScalesLoading && <span className="ml-2 text-slate-400">（同步中…）</span>}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={scaleSearchText}
                        onChange={(e) => setScaleSearchText(e.target.value)}
                        placeholder="搜索量表名称..."
                        className="flex-1 text-xs"
                      />
                      <select
                        value={scaleCategoryFilter}
                        onChange={(e) => setScaleCategoryFilter(e.target.value)}
                        className="text-xs px-2 py-1.5 border border-slate-300 rounded-md bg-white text-slate-700"
                      >
                        <option value="all">全部分类</option>
                        {SCALE_CATEGORIES.map((c) => (
                          <option key={c.key} value={c.key}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-md">
                    {availableScales.length === 0 ? (
                      <div className="py-8 text-center text-sm text-slate-400">没有匹配的量表</div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                      {availableScales.map((s) => {
                        const checked = selectedScaleKeys.includes(s.key);
                        const isCompleted = completedScaleKeys.has(s.key);
                        const subtitle = s.aliases.length > 0
                          ? s.aliases.slice(0, 3).join('、')
                          : s.categoryName;
                        return (
                          <button
                            key={s.key}
                            type="button"
                            onClick={() => {
                              setSelectedScaleKeys((prev) =>
                                checked
                                  ? prev.filter((k) => k !== s.key)
                                  : [...prev, s.key]
                              );
                            }}
                            className={`w-full flex items-start gap-3 px-3 py-2.5 text-left transition-colors border-l-4 ${
                              checked
                                ? 'bg-blue-50/60 border-blue-500'
                                : isCompleted
                                ? 'bg-slate-50 border-transparent opacity-70'
                                : 'bg-white border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <div
                              className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                                checked
                                  ? 'bg-blue-500 border-blue-500'
                                  : 'border-slate-300'
                              }`}
                              aria-hidden="true"
                            >
                              {checked && (
                                <svg
                                  className="w-3 h-3 text-white"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className={`text-sm font-medium truncate ${
                                checked ? 'text-slate-900' : isCompleted ? 'text-slate-500' : 'text-slate-800'
                              }`}>
                                {s.name}
                                {isCompleted && (
                                  <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-700 align-middle">
                                    已完成
                                  </span>
                                )}
                              </div>
                              {subtitle && (
                                <div className="text-xs text-slate-400 truncate mt-0.5">
                                  {subtitle}
                                </div>
                              )}
                            </div>
                            <div className="flex-shrink-0 text-right pt-0.5">
                              <div className={`text-sm font-medium ${
                                isCompleted ? 'text-slate-400' : 'text-amber-600'
                              }`}>
                                ¥{s.price}
                              </div>
                              <div className="text-xs text-slate-400">{s.categoryName}</div>
                            </div>
                          </button>
                        );
                      })}
                      </div>
                    )}
                   </div>
                   {selectedScaleKeys.length > 0 && (
                     <div className="flex items-center justify-between text-sm px-1 pt-1 border-t border-slate-100">
                      <span className="text-slate-500">合计费用</span>
                      <span className="font-bold text-amber-600 text-base">
                        ¥{selectedScaleKeys.reduce((sum, k) => sum + getScalePrice(k), 0)}
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4 py-2">
                <div className="text-center">
                  <div className="text-sm font-medium text-slate-700 mb-1">
                    已生成 {generatedScaleTasks.length} 个测评任务
                  </div>
                  <div className="text-xs text-slate-500">
                    受检者：{generatedScaleTasks[0]?.patientName}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {generatedScaleTasks.map((task) => (
                    <div
                      key={task.id}
                      className="border border-slate-200 rounded-lg p-3 flex flex-col items-center bg-white"
                    >
                      <div className="p-2 bg-white border border-slate-200 rounded-md">
                        <QRCodeCanvas
                          value={task.testUrl}
                          size={100}
                          includeMargin
                        />
                      </div>
                      <div className="text-xs font-medium text-slate-700 mt-2 text-center line-clamp-2">
                        {task.scaleName}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 break-all w-full text-center">
                        <UniversalLink
                          to={task.testUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          答题链接
                        </UniversalLink>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setScaleModalOpen(false)}>
              关闭
            </Button>
            {generatedScaleTasks.length === 0 ? (
              <Button onClick={handleGenerateScaleTask} className="bg-purple-600 hover:bg-purple-700">
                <QrCode size={14} className="mr-1.5" />
                生成测评任务（{selectedScaleKeys.length}项）
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setGeneratedScaleTasks([]);
                }}
                className="bg-purple-600 hover:bg-purple-700"
              >
                返回重选
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 转住院医嘱弹窗 */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">转住院医嘱</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* 患者信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-md text-sm">
              <div>
                <div className="text-slate-500 text-xs">姓名</div>
                <div className="font-medium text-slate-800">{selectedPatient?.name}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">性别</div>
                <div className="font-medium text-slate-800">{displayGender(selectedPatient?.gender)}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{formatAge(selectedPatient?.age)}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">科室</div>
                <div className="font-medium text-slate-800">{selectedPatient?.department}</div>
              </div>
            </div>

            {/* 入院诊断 */}
            <div className="space-y-1.5">
              <IcdSearchInput
                label="入院诊断"
                value={admissionDx}
                onChange={setAdmissionDx}
                placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、F32、I10"
                rows={2}
              />
            </div>

            {/* 医嘱类型 + 接收科室 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">医嘱类型</Label>
                <Select value={transferType} onValueChange={setTransferType}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择医嘱类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSFER_TYPE_OPTIONS.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">接收科室</Label>
                <DepartmentSelect
                  value={DEPT_ID_BY_NAME[receiveDept] || ''}
                  onChange={(dept) => setReceiveDept(dept.name)}
                  departments={CLINIC_DEPARTMENTS}
                  placeholder="请选择接收科室"
                />
              </div>
            </div>

            {/* 转科目的/原因 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">转科目的 / 原因</Label>
              <Textarea
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="请输入转科目的或原因"
                rows={4}
              />
            </div>

              {/* 医师签名 */}
               <div className="pt-2 flex justify-end items-center gap-3 min-h-[50px]">
                 <SignatureSelect
                   role="doctor"
                   value={transferSignDoctor}
                   editable={true}
                   variant="button"
                   label="医师签名"
                   onSelect={(person) => setTransferSignDoctor(person.name)}
                   onRevoke={() => setTransferSignDoctor('')}
                   width={180}
                 />
             </div>
           </div>

           <DialogFooter>
             <Button variant="outline" onClick={() => setTransferOpen(false)}>
               取消
             </Button>
             <Button onClick={handleTransferSubmit} className="bg-blue-600 hover:bg-blue-700">
               确认下达
             </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

