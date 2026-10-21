import { useState, useMemo, useEffect } from 'react';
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
  Search,
  X,
  Pill,
  History,
  Save,
  Scissors,
  Brain,
  Activity,
  Quote,
  ClipboardList,
} from 'lucide-react';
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
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import {
  DRUG_LIST,
  USAGE_OPTIONS,
  FREQUENCY_OPTIONS,
  searchDrugs,
  type DrugItem,
} from '@client/src/data/drug-database';
import {
  SURGERY_CATALOG,
  searchSurgeries,
  type SurgeryItem,
} from '@client/src/data/surgery-catalog';
import {
  ANESTHESIA_OPTIONS,
  type AnesthesiaOption,
} from '@client/src/data/anesthesia-options';

interface Patient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  department: string;
  status: '待诊' | '接诊中' | '已完成';
  regNo: string;
  visitNo: string;
}

const mockPatients: Patient[] = [
   { id: '1', name: '张建国', gender: '男', age: 56, department: '全科医学科', status: '待诊', regNo: 'MZ20261021001', visitNo: '001' },
   { id: '2', name: '李秀英', gender: '女', age: 62, department: '全科医学科', status: '待诊', regNo: 'MZ20261021002', visitNo: '002' },
   { id: '3', name: '王海军', gender: '男', age: 45, department: '全科医学科', status: '接诊中', regNo: 'MZ20261021003', visitNo: '003' },
   { id: '4', name: '赵丽华', gender: '女', age: 38, department: '全科医学科', status: '待诊', regNo: 'MZ20261021004', visitNo: '004' },
   { id: '5', name: '陈志强', gender: '男', age: 50, department: '内科', status: '待诊', regNo: 'MZ20261021005', visitNo: '005' },
   { id: '6', name: '孙美玲', gender: '女', age: 29, department: '妇产科', status: '待诊', regNo: 'MZ20261021006', visitNo: '006' },
   { id: '7', name: '周大伟', gender: '男', age: 7, department: '儿科', status: '待诊', regNo: 'MZ20261021007', visitNo: '007' },
   { id: '8', name: '吴静芳', gender: '女', age: 54, department: '心血管科', status: '已完成', regNo: 'MZ20261021008', visitNo: '008' },
   { id: '9', name: '郑明远', gender: '男', age: 66, department: '神经科', status: '待诊', regNo: 'MZ20261021009', visitNo: '009' },
   { id: '10', name: '黄晓梅', gender: '女', age: 42, department: '呼吸科', status: '已完成', regNo: 'MZ20261021010', visitNo: '010' },
 ];

const DEPARTMENT_OPTIONS = [
  '全科医学科',
  '内科',
  '外科',
  '骨科',
  '妇产科',
  '儿科',
  '神经科',
  '心血管科',
  '呼吸科',
  '消化科',
  '精神科（精神心理科）',
  '临床心理科',
  '心身医学科',
  '精神卫生中心',
];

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

const AUX_CHECK_CATEGORIES = ['检验科', '放射科', '超声科', '功能科'] as const;

interface AuxCheckItem {
  name: string;
  category: string;
  checked: boolean;
  result: string;
  unit: string;
}

interface PrescriptionItem {
  id: string;
  drugId: string;
  genericName: string;
  brandName: string;
  spec: string;
  manufacturer: string;
  usage: string;
  dosage: string;
  frequency: string;
  days: number;
  quantity: number;
  unit: string;
  price: number;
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
}

// 心理治疗条目
interface PsychotherapyItem {
  id: string;
  method: string;
  frequency: string;
  course: string;
  therapist: string;
}

// 康复治疗条目
interface RehabItem {
  id: string;
  project: string;
  frequency: string;
  course: string;
}

// 医嘱条目（长期/临时共用）
interface MedicalOrderItem {
  id: string;
  content: string;
  usage: string;
  frequency: string;
  startTime: string;
}

// 心理治疗方式选项
const PSYCHOTHERAPY_METHODS = [
  '认知行为治疗',
  '精神分析',
  '家庭治疗',
  '团体治疗',
  '沙盘治疗',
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
    other: string;
  };
  prescriptions: PrescriptionItem[];
  doctorName: string;
}

const STORAGE_KEY = 'his_outpatient_records';
// 住院证本地存储 key，用于门诊与住院科室间的数据流通
const ADMISSION_CERT_STORAGE_KEY = 'his_admission_certificates';
// 当前出诊科室本地存储 key
const DEPT_STORAGE_KEY = 'his_current_dept';
// 候诊队列本地存储 key
const QUEUE_STORAGE_KEY = 'his_clinic_queue';

// 住院证数据结构：门诊开具后，入院登记页面可读取并办理入院
interface AdmissionCertificate {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  diagnosis: string;          // 初步诊断
  targetDepartment: string;   // 拟收住院科室名称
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

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, iconBg, iconColor }: StatCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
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
    <h3 className="text-sm font-semibold text-slate-700 pb-1.5 border-b border-slate-200 flex items-center gap-2">
      <span className="text-blue-600">{icon}</span>
      {title}
    </h3>
  );
}

export default function ClinicWorkstationPage() {
  const { profile } = useDoctorProfile();

  // 从 localStorage 加载候诊队列，没有则用默认 mock 数据
  const [patients, setPatients] = useState<Patient[]>(() => {
    try {
      const saved = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Patient[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return mockPatients;
  });
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 加号弹窗状态
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientGender, setNewPatientGender] = useState<'男' | '女'>('男');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientDiagnosis, setNewPatientDiagnosis] = useState('');
  // 当前出诊科室（从 localStorage 读取，默认全科医学科）
  const [currentDept, setCurrentDept] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DEPT_STORAGE_KEY);
      if (saved && DEPARTMENT_OPTIONS.includes(saved)) return saved;
    } catch {
      // ignore
    }
    return '全科医学科';
  });

  // 患者队列变化时同步到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // ignore
    }
  }, [patients]);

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

  // 按当前科室过滤候诊队列
  const filteredPatients: Patient[] = useMemo(() => {
    return patients.filter((p) => p.department === currentDept);
  }, [patients, currentDept]);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  // 住院证表单
  const [diagnosis, setDiagnosis] = useState('');
  const [admissionDept, setAdmissionDept] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');
  const [doctorSuggestion, setDoctorSuggestion] = useState('');

  // 转住院医嘱表单
  const [admissionDx, setAdmissionDx] = useState('');
  const [transferType, setTransferType] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [receiveDept, setReceiveDept] = useState('');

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
  const [auxChecks, setAuxChecks] = useState<AuxCheckItem[]>(
    DEFAULT_AUX_CHECKS.map((c) => ({ ...c }))
  );
  const [newCheckName, setNewCheckName] = useState('');

  // 诊断
  const [consultDiagnosis, setConsultDiagnosis] = useState('');

  // 诊断自动编号：将每行诊断前加上 1. 2. 3.
  const numberDiagnoses = (text: string): string => {
    const lines = text
      .split('\n')
      .map((line) => line.replace(/^\d+\.\s*/, '').trim())
      .filter((line) => line.length > 0);
    return lines.map((line, idx) => `${idx + 1}. ${line}`).join('\n');
  };

  const handleDiagnosisChange = (value: string) => {
    setConsultDiagnosis(numberDiagnoses(value));
  };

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
  const [surgeryQuery, setSurgeryQuery] = useState('');
  const [surgeryDropdownOpen, setSurgeryDropdownOpen] = useState(false);
  const [surgeryOrders, setSurgeryOrders] = useState<SurgeryOrderItem[]>([]);

  // 心理治疗列表
  const [psychotherapyList, setPsychotherapyList] = useState<PsychotherapyItem[]>([]);

  // 康复治疗列表
  const [rehabList, setRehabList] = useState<RehabItem[]>([]);

  // 医嘱：长期医嘱 + 临时医嘱
  const [longTermOrders, setLongTermOrders] = useState<MedicalOrderItem[]>([]);
  const [tempOrders, setTempOrders] = useState<MedicalOrderItem[]>([]);
  const [orderTab, setOrderTab] = useState<'long' | 'temp'>('long');
  const [newOrderContent, setNewOrderContent] = useState('');
  const [newOrderUsage, setNewOrderUsage] = useState('');
  const [newOrderFrequency, setNewOrderFrequency] = useState('每日1次(QD)');


  // 处方药品
  const [drugQuery, setDrugQuery] = useState('');
  const [drugDropdownOpen, setDrugDropdownOpen] = useState(false);
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([]);

  // 历史病历
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const totalCount = patients.length;
  const waitingCount = patients.filter((p) => p.status === '待诊').length;
  const inProgressCount = patients.filter((p) => p.status === '接诊中').length;
  const completedCount = patients.filter((p) => p.status === '已完成').length;

  // 药品搜索结果：根据输入关键词实时过滤药品库，用于处方添加时的下拉候选
  const drugResults = useMemo(() => {
    if (!drugQuery.trim()) return [];
    return searchDrugs(drugQuery.trim());
  }, [drugQuery]);

  // 手术搜索结果：根据输入关键词实时过滤手术库，用于手术治疗选择
  const surgeryResults = useMemo(() => {
    if (!surgeryQuery.trim()) return [];
    return searchSurgeries(surgeryQuery.trim());
  }, [surgeryQuery]);

  const prescriptionTotal = useMemo(() => {
    return prescriptions.reduce((sum: number, p: PrescriptionItem) => {
      return sum + p.price * p.quantity;
    }, 0);
  }, [prescriptions]);

  // ========== 历史病历加载 ==========
  // 从 localStorage 读取该患者的历史门诊记录，按时间倒序排列
  // 若无本地记录则返回 4 条 mock 数据，确保页面有内容可展示和引用
  const loadHistoryRecords = (patientId: string) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // mock 3-5条历史数据
        const mockHistory: HistoryRecord[] = [
          {
            id: 'hist_mock_1',
            visitDate: '2026-08-15',
            department: '内科',
            diagnosis: '高血压病2级（ICD-10 I10）',
            doctor: '乐可',
            chiefComplaint: '发现血压升高3年，头晕1周',
            presentIllness: '患者3年前体检发现血压升高，最高160/100mmHg，规律服用硝苯地平控释片。近1周感头晕，测血压波动在150-170/90-100mmHg。',
            treatmentPlan: '继续降压治疗，调整用药方案，监测血压。',
          },
          {
            id: 'hist_mock_2',
            visitDate: '2026-05-20',
            department: '内科',
            diagnosis: '2型糖尿病（ICD-10 E11.9）',
            doctor: '乐可',
            chiefComplaint: '多饮多尿2月',
            presentIllness: '患者2月前无明显诱因出现多饮多尿，每日饮水量约3000ml，尿量增多。体重下降约3kg。查空腹血糖8.5mmol/L。',
            treatmentPlan: '二甲双胍 0.5g po tid，控制饮食，适量运动。',
          },
          {
            id: 'hist_mock_3',
            visitDate: '2026-02-10',
            department: '呼吸科',
            diagnosis: '急性上呼吸道感染（ICD-10 J06.9）',
            doctor: '王伟',
            chiefComplaint: '发热、咳嗽3天',
            presentIllness: '患者3天前受凉后出现发热，体温最高38.5℃，伴咳嗽、咳少量白痰，咽痛。',
            treatmentPlan: '抗感染、对症治疗，多饮水，注意休息。',
          },
          {
            id: 'hist_mock_4',
            visitDate: '2025-11-08',
            department: '消化科',
            diagnosis: '慢性胃炎（ICD-10 K29.5）',
            doctor: '李明',
            chiefComplaint: '反复上腹痛半年',
            presentIllness: '患者半年来反复出现上腹部隐痛，进食后加重，伴嗳气、反酸。胃镜提示慢性浅表性胃炎。',
            treatmentPlan: '奥美拉唑口服，饮食调理，避免辛辣刺激食物。',
          },
        ];
        setHistoryRecords(mockHistory);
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
        }));
      setHistoryRecords(patientRecords);
    } catch {
      setHistoryRecords([]);
    }
  };

  // ========== 保存病历到 localStorage ==========
  // 将当前填写的完整门诊病历（13个区块内容）序列化为 OutpatientRecord 并存入本地存储
  // complete 参数预留用于区分暂存/完成状态，当前两者均持久化完整数据
  const saveRecordToStorage = (complete: boolean) => {
    if (!selectedPatient) return;
    const record: OutpatientRecord = {
      id: `record_${Date.now()}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      gender: selectedPatient.gender,
      age: selectedPatient.age,
      department: selectedPatient.department,
      visitNo: selectedPatient.visitNo,
      regNo: selectedPatient.regNo,
      visitTime: new Date().toISOString(),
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
         other: treatOther,
       },
      prescriptions,
      doctorName: profile.name || '乐可',
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const records: OutpatientRecord[] = raw ? JSON.parse(raw) : [];
      records.push(record);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore
    }

    return record;
  };

  const openAdmissionDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    setDiagnosis('');
    setAdmissionDept(patient.department);
    setAdmissionDate(new Date().toISOString().split('T')[0]);
    setAdmissionReason('');
    setDoctorSuggestion('');
    setAdmissionOpen(true);
  };

  const openTransferDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    setAdmissionDx('');
    setTransferType('转普通病房');
    setTransferReason('');
    setReceiveDept(patient.department);
    setTransferOpen(true);
  };

  /**
   * 开具住院证处理函数
   *
   * 数据流通流程：
   * 1. 门诊医生在工作站开具住院证，数据保存到 localStorage
   * 2. 住院处/入院登记页面读取 localStorage 中的待入院住院证列表
   * 3. 点击"办理入院"后自动填充表单，并将状态更新为 admitted
   *
   * 这样实现了门诊→住院的无纸化数据传递，避免二次录入
   */
  const handleAdmissionSubmit = () => {
    if (!selectedPatient) return;

    // 构造住院证对象
    const cert: AdmissionCertificate = {
      id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      gender: selectedPatient.gender,
      age: selectedPatient.age,
      diagnosis: diagnosis,
      targetDepartment: admissionDept,
      // 当前门诊使用科室名称作为标识，入院登记侧通过名称匹配查找科室ID
      targetDeptId: undefined,
      admissionDate: admissionDate || new Date().toISOString().split('T')[0],
      doctorName: profile.name || '未设置',
      createdAt: new Date().toISOString(),
      status: 'pending', // 初始状态：待入院
      campus: undefined,
      admissionReason: admissionReason,
      doctorSuggestion: doctorSuggestion,
    };

    // 读取已有住院证列表，追加新证后写回 localStorage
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
      // localStorage 读写失败不阻断业务，仅提示
      logger.error?.('保存住院证失败', e);
    }

    setAdmissionOpen(false);
    toast(
      `住院证已开具成功！\n患者：${selectedPatient.name}\n拟收科室：${admissionDept || '未填写'}`
    );
  };

  const handleTransferSubmit = () => {
    if (!selectedPatient) return;
    setTransferOpen(false);
    toast(`转住院医嘱已下达成功！\n患者：${selectedPatient.name}\n接收科室：${receiveDept || '未填写'}`);
  };

  // ========== 加号：手动添加患者到候诊队列 ==========
  const handleAddPatient = () => {
    if (!newPatientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    const ageNum = parseInt(newPatientAge, 10);
    const newId = `pt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const now = Date.now().toString();
    const visitNo = String(patients.length + 1).padStart(3, '0');
    const newPatient: Patient = {
      id: newId,
      name: newPatientName.trim(),
      gender: newPatientGender,
      age: isNaN(ageNum) ? 0 : ageNum,
      department: currentDept,
      status: '待诊',
      regNo: `MZ${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${visitNo}`,
      visitNo,
    };
    if (newPatientDiagnosis.trim()) {
      // 备注（不影响 Patient 类型，后续可扩展）
      (newPatient as any).preliminaryDiagnosis = newPatientDiagnosis.trim();
    }
    setPatients((prev) => [...prev, newPatient]);
    setAddPatientOpen(false);
    toast(`已添加患者：${newPatientName.trim()} 到候诊队列`);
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
    setAuxChecks(DEFAULT_AUX_CHECKS.map((c) => ({ ...c })));
    setNewCheckName('');
    setConsultDiagnosis('');
    setTreatmentOpinion('');
     setTreatTab('drug');
     setTreatDrug('');
     setTreatSurgery('');
     setTreatPsychology('');
     setTreatRehab('');
     setTreatOther('');
     setSurgeryQuery('');
     setSurgeryDropdownOpen(false);
     setSurgeryOrders([]);
     setPsychotherapyList([]);
     setRehabList([]);
     setLongTermOrders([]);
     setTempOrders([]);
     setOrderTab('long');
     setNewOrderContent('');
     setNewOrderUsage('');
    setNewOrderFrequency('每日1次(QD)');
    setDrugQuery('');
    setDrugDropdownOpen(false);
    setPrescriptions([]);
    setExpandedHistoryId(null);
    // 加载历史病历
    loadHistoryRecords(patient.id);
    setConsultOpen(true);
  };

  // ========== 暂存 ==========
  const handleConsultSaveDraft = () => {
    if (!selectedPatient) return;
    saveRecordToStorage(false);
    toast('病历已暂存');
  };

  // ========== 完成接诊 ==========
  const handleConsultComplete = () => {
    if (!selectedPatient) return;
    saveRecordToStorage(true);
    setPatients((prev) =>
      prev.map((p) =>
        p.id === selectedPatient.id ? { ...p, status: '已完成' as const } : p
      )
    );
    setConsultOpen(false);
    toast(`接诊完成！患者：${selectedPatient.name}，病历已保存`);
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
  // 以【引用自 YYYY-MM-DD 病历】为前缀追加到当前病历对应字段的最前面
  const handleQuoteHistory = (record: HistoryRecord) => {
    const prefix = `【引用自 ${record.visitDate} 病历】`;
    if (record.chiefComplaint) {
      setChiefComplaint((prev) =>
        prev ? `${prefix}${record.chiefComplaint}\n${prev}` : `${prefix}${record.chiefComplaint}`,
      );
    }
    if (record.presentIllness) {
      setPresentIllness((prev) =>
        prev ? `${prefix}${record.presentIllness}\n${prev}` : `${prefix}${record.presentIllness}`,
      );
    }
    if (record.diagnosis) {
      setConsultDiagnosis((prev) =>
        prev ? `${prefix}${record.diagnosis}\n${prev}` : `${prefix}${record.diagnosis}`,
      );
    }
    if (record.treatmentPlan) {
      setTreatmentOpinion((prev) =>
        prev ? `${prefix}${record.treatmentPlan}\n${prev}` : `${prefix}${record.treatmentPlan}`,
      );
    }
    toast('已引用历史病历内容');
  };

  // ========== 手术治疗操作 ==========
  // 从手术搜索下拉中选择一个手术，创建手术申请条目并加入列表
  const addSurgeryOrder = (surgery: SurgeryItem) => {
    const newItem: SurgeryOrderItem = {
      id: `surg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      surgeryName: surgery.name,
      surgeryCode: surgery.code,
      department: surgery.department,
      level: surgery.level,
      plannedDate: '',
      anesthesia: '',
      preOpPreparation: '',
    };
    setSurgeryOrders((prev) => [...prev, newItem]);
    setSurgeryQuery('');
    setSurgeryDropdownOpen(false);
  };

  const updateSurgeryOrder = (
    id: string,
    field: keyof SurgeryOrderItem,
    value: string,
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
    };
    setPsychotherapyList((prev) => [...prev, newItem]);
  };

  const updatePsychotherapy = (
    id: string,
    field: keyof PsychotherapyItem,
    value: string,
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
    };
    setRehabList((prev) => [...prev, newItem]);
  };

  const updateRehab = (id: string, field: keyof RehabItem, value: string) => {
    setRehabList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  };

  const removeRehab = (id: string) => {
    setRehabList((prev) => prev.filter((r) => r.id !== id));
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
    };
    if (orderTab === 'long') {
      setLongTermOrders((prev) => [...prev, newItem]);
    } else {
      setTempOrders((prev) => [...prev, newItem]);
    }
    setNewOrderContent('');
    setNewOrderUsage('');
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
  // 药品搜索与添加：从搜索结果中选中药品后，以药品默认用法/频次/用量初始化处方条目
  // 医生可后续在列表中调整用法、用量、天数、数量等参数
  const addDrugToPrescription = (drug: DrugItem) => {
    const newItem: PrescriptionItem = {
      id: `presc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      drugId: drug.id,
      genericName: drug.genericName,
      brandName: drug.brandName,
      spec: drug.spec,
      manufacturer: drug.manufacturer,
      usage: drug.defaultUsage,
      dosage: drug.defaultDosage,
      frequency: drug.defaultFrequency,
      days: 7,
      quantity: 1,
      unit: drug.unit,
      price: drug.price,
    };
    setPrescriptions((prev) => [...prev, newItem]);
    setDrugQuery('');
    setDrugDropdownOpen(false);
  };

  const updatePrescription = (id: string, field: keyof PrescriptionItem, value: string | number) => {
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
          />
          <StatCard
            icon={<Clock size={20} />}
            value={waitingCount}
            label="待诊患者"
            iconBg="bg-amber-100"
            iconColor="text-amber-600"
          />
          <StatCard
            icon={<Stethoscope size={20} />}
            value={inProgressCount}
            label="接诊中"
            iconBg="bg-cyan-100"
            iconColor="text-cyan-600"
          />
          <StatCard
            icon={<CheckCircle2 size={20} />}
            value={completedCount}
            label="已完成"
            iconBg="bg-emerald-100"
            iconColor="text-emerald-600"
          />
        </div>
        <div className="flex items-center gap-2 md:w-64">
          <Label className="text-sm text-slate-600 whitespace-nowrap">出诊科室：</Label>
          <Select value={currentDept} onValueChange={handleDeptChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENT_OPTIONS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
                   setNewPatientName('');
                   setNewPatientGender('男');
                   setNewPatientAge('');
                   setNewPatientDiagnosis('');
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
              <Table>
                <TableHeader className="sticky top-0 bg-slate-50">
                  <TableRow>
                    <TableHead className="w-12">序号</TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead className="w-16">性别</TableHead>
                    <TableHead className="w-16">年龄</TableHead>
                    <TableHead>挂号科室</TableHead>
                    <TableHead className="w-20">状态</TableHead>
                  </TableRow>
                </TableHeader>
                 <TableBody>
                   {filteredPatients.length === 0 ? (
                     <TableRow>
                       <TableCell colSpan={6} className="text-center text-slate-400 py-12 text-sm">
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
                         onClick={() => setSelectedPatient(patient)}
                       >
                         <TableCell className="text-slate-500">{idx + 1}</TableCell>
                         <TableCell className="font-medium text-slate-800">
                           {patient.name}
                         </TableCell>
                         <TableCell className="text-slate-600">{patient.gender}</TableCell>
                         <TableCell className="text-slate-600">{patient.age}</TableCell>
                         <TableCell className="text-slate-600">{patient.department}</TableCell>
                         <TableCell>
                           <StatusBadge status={patient.status} />
                         </TableCell>
                       </TableRow>
                     ))
                   )}
                 </TableBody>
              </Table>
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
                        {selectedPatient.gender}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">年龄</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.age} 岁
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
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button
                      onClick={() => openConsultDialog(selectedPatient)}
                      className="h-20 flex-col gap-1.5 bg-blue-600 hover:bg-blue-700"
                    >
                      <Stethoscope size={22} />
                      <span className="text-sm font-medium">接诊</span>
                      <span className="text-xs opacity-80">开始门诊接诊</span>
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
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 加号弹窗 */}
      <Dialog open={addPatientOpen} onOpenChange={setAddPatientOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">添加患者到候诊队列</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">患者姓名</Label>
              <Input
                value={newPatientName}
                onChange={(e) => setNewPatientName(e.target.value)}
                placeholder="请输入患者姓名"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">性别</Label>
                <Select
                  value={newPatientGender}
                  onValueChange={(v) => setNewPatientGender(v as '男' | '女')}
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
                  value={newPatientAge}
                  onChange={(e) => setNewPatientAge(e.target.value)}
                  placeholder="年龄"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">就诊科室</Label>
              <Input value={currentDept} disabled />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">初步诊断（选填）</Label>
              <Textarea
                value={newPatientDiagnosis}
                onChange={(e) => setNewPatientDiagnosis(e.target.value)}
                placeholder="请输入初步诊断"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddPatientOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddPatient} className="bg-blue-600 hover:bg-blue-700">
              <Plus size={14} className="mr-1.5" />
              添加到候诊
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                <div className="font-medium text-slate-800">{selectedPatient?.gender}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{selectedPatient?.age} 岁</div>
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

            {/* 拟收住院科室 + 建议住院日期 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">拟收住院科室</Label>
                <Select value={admissionDept} onValueChange={setAdmissionDept}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
            <div className="pt-2 flex justify-end">
              <DoctorSignature doctorName={profile.name} showImage />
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
          <DialogHeader>
            <DialogTitle className="text-lg text-center">门诊病历书写</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* ===== 1. 患者基本信息 ===== */}
            <div>
              <SectionTitle icon={<UserRound size={14} />} title="患者基本信息" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 mt-3 text-sm bg-slate-50 p-3 rounded-md">
                <div>
                  <span className="text-slate-500">姓名：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.name}</span>
                </div>
                <div>
                  <span className="text-slate-500">性别：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.gender}</span>
                </div>
                <div>
                  <span className="text-slate-500">年龄：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.age} 岁</span>
                </div>
                 <div>
                   <span className="text-slate-500">科室：</span>
                   <span className="font-medium text-slate-800">{currentDept}</span>
                 </div>
                <div>
                  <span className="text-slate-500">就诊号：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.visitNo}</span>
                </div>
                <div>
                  <span className="text-slate-500">挂号编号：</span>
                  <span className="font-medium text-slate-800">{selectedPatient?.regNo}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">就诊时间：</span>
                  <span className="font-medium text-slate-800">
                    {new Date().toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>
            </div>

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
                    placeholder="T: ℃ P: 次/分 R: 次/分 BP: mmHg 神志清楚，精神可"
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
             <div>
               <SectionTitle icon={<FileText size={14} />} title="辅助检查" />
               <div className="mt-3 space-y-4">
                 {AUX_CHECK_CATEGORIES.map((cat) => {
                   const catItems = auxChecks.filter((c) => c.category === cat);
                   if (catItems.length === 0) return null;
                   return (
                     <div key={cat}>
                       <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                         <span className="w-1 h-4 bg-blue-500 rounded-full" />
                         {cat}
                         <span className="text-xs text-slate-400 font-normal">
                           ({catItems.filter((c) => c.checked).length}/{catItems.length} 已选)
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
                               <Checkbox
                                 checked={check.checked}
                                 onCheckedChange={() => toggleAuxCheck(index)}
                                 id={`check-${index}`}
                               />
                               <Label
                                 htmlFor={`check-${index}`}
                                 className="text-sm text-slate-700 w-40 flex-shrink-0 cursor-pointer"
                               >
                                 {check.name}
                               </Label>
                               <Input
                                 value={check.result}
                                 onChange={(e) => updateAuxResult(index, e.target.value)}
                                 placeholder="结果"
                                 className="flex-1 h-8 text-sm"
                                 disabled={!check.checked}
                               />
                               <Input
                                 value={check.unit}
                                 onChange={(e) => updateAuxUnit(index, e.target.value)}
                                 placeholder="单位"
                                 className="w-24 h-8 text-sm"
                                 disabled={!check.checked}
                               />
                             </div>
                           );
                         })}
                       </div>
                     </div>
                   );
                 })}

                 {/* 自定义检查项目 */}
                 {auxChecks.filter((c) => c.category === '自定义').length > 0 && (
                   <div>
                     <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                       <span className="w-1 h-4 bg-amber-500 rounded-full" />
                       自定义项目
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
                               <Checkbox
                                 checked={check.checked}
                                 onCheckedChange={() => toggleAuxCheck(index)}
                                 id={`check-custom-${index}`}
                               />
                               <Label
                                 htmlFor={`check-custom-${index}`}
                                 className="text-sm text-slate-700 w-40 flex-shrink-0 cursor-pointer"
                               >
                                 {check.name}
                               </Label>
                               <Input
                                 value={check.result}
                                 onChange={(e) => updateAuxResult(index, e.target.value)}
                                 placeholder="结果"
                                 className="flex-1 h-8 text-sm"
                                 disabled={!check.checked}
                               />
                               <Input
                                 value={check.unit}
                                 onChange={(e) => updateAuxUnit(index, e.target.value)}
                                 placeholder="单位"
                                 className="w-24 h-8 text-sm"
                                 disabled={!check.checked}
                               />
                               <Button
                                 type="button"
                                 variant="ghost"
                                 size="icon"
                                 className="h-8 w-8 text-slate-400 hover:text-red-500"
                                 onClick={() => removeAuxCheck(index)}
                                 aria-label="删除检查项"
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

            {/* ===== 8. 诊断（ICD搜索 + 自动编号） ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="门诊诊断" />
              <div className="mt-3">
                <IcdSearchInput
                  label="搜索诊断（ICD-10/ICD-11）"
                  value={consultDiagnosis}
                  onChange={handleDiagnosisChange}
                  placeholder="输入疾病名称或ICD编码搜索，选中后自动追加，多条诊断会自动编号"
                  rows={4}
                />
                <p className="text-xs text-slate-400 mt-1">
                  提示：多条诊断每行一条，保存时会自动按 1. 2. 3. 编号
                </p>
              </div>
            </div>

            {/* ===== 9. 诊疗意见 ===== */}
            <div>
              <SectionTitle icon={<FileText size={14} />} title="诊疗意见 / 处理意见" />
              <div className="mt-3">
                <Textarea
                  value={treatmentOpinion}
                  onChange={(e) => setTreatmentOpinion(e.target.value)}
                  placeholder="总体诊疗意见及处理建议"
                  rows={3}
                />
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
                    {/* 手术名称搜索 */}
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                      <Input
                        value={surgeryQuery}
                        onChange={(e) => {
                          setSurgeryQuery(e.target.value);
                          setSurgeryDropdownOpen(true);
                        }}
                        onFocus={() => setSurgeryDropdownOpen(true)}
                        placeholder="搜索手术名称或科室，如：阑尾切除、胆囊、骨科..."
                        className="pl-9"
                      />
                      {surgeryQuery && surgeryDropdownOpen && surgeryResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                          {surgeryResults.map((surgery) => (
                            <button
                              key={surgery.code}
                              type="button"
                              onClick={() => addSurgeryOrder(surgery)}
                              className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0 flex items-center justify-between"
                            >
                              <span className="font-medium text-slate-800">{surgery.name}</span>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-600">
                                  {surgery.level}
                                </span>
                                <span className="text-xs text-slate-400">{surgery.department}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 已选手术列表 */}
                    {surgeryOrders.length > 0 && (
                      <div className="space-y-3">
                        {surgeryOrders.map((item) => (
                          <div
                            key={item.id}
                            className="border border-slate-200 rounded-md p-3 space-y-2 bg-slate-50/50"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Scissors size={14} className="text-blue-600" />
                                <span className="font-medium text-slate-800 text-sm">
                                  {item.surgeryName}
                                </span>
                                <Badge variant="secondary" className="bg-amber-50 text-amber-600 text-[10px] h-5">
                                  {item.level}
                                </Badge>
                                <span className="text-xs text-slate-400">{item.department}</span>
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

                {/* 心理治疗 */}
                {treatTab === 'psychology' && (
                  <div className="space-y-3">
                    {psychotherapyList.length > 0 && (
                      <div className="space-y-2">
                        {psychotherapyList.map((item) => (
                          <div
                            key={item.id}
                            className="border border-slate-200 rounded-md p-2 grid grid-cols-12 gap-2 items-center bg-slate-50/50"
                          >
                            <div className="col-span-3">
                              <Select
                                value={item.method}
                                onValueChange={(v) =>
                                  updatePsychotherapy(item.id, 'method', v)
                                }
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
                              <Input
                                value={item.therapist}
                                onChange={(e) =>
                                  updatePsychotherapy(item.id, 'therapist', e.target.value)
                                }
                                placeholder="治疗师"
                                className="h-7 text-xs"
                              />
                            </div>
                            <div className="col-span-1 flex justify-end">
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
                            className="border border-slate-200 rounded-md p-2 grid grid-cols-12 gap-2 items-center bg-slate-50/50"
                          >
                            <div className="col-span-4">
                              <Select
                                value={item.project}
                                onValueChange={(v) => updateRehab(item.id, 'project', v)}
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
                            </div>
                            <div className="col-span-3">
                              <Input
                                value={item.frequency}
                                onChange={(e) =>
                                  updateRehab(item.id, 'frequency', e.target.value)
                                }
                                placeholder="频次"
                                className="h-7 text-xs"
                              />
                            </div>
                            <div className="col-span-4">
                              <Input
                                value={item.course}
                                onChange={(e) => updateRehab(item.id, 'course', e.target.value)}
                                placeholder="疗程"
                                className="h-7 text-xs"
                              />
                            </div>
                            <div className="col-span-1 flex justify-end">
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
                  <Textarea
                    value={treatOther}
                    onChange={(e) => setTreatOther(e.target.value)}
                    placeholder="其他治疗方案，如生活方式干预、营养支持、中医治疗等"
                    rows={4}
                  />
                )}
              </div>
            </div>

            {/* ===== 11. 处方 / 添加药品 ===== */}
            <div>
              <SectionTitle icon={<Pill size={14} />} title="处方 / 药品" />
              <div className="mt-3 space-y-3">
                {/* 药品搜索 */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <Input
                    value={drugQuery}
                    onChange={(e) => {
                      setDrugQuery(e.target.value);
                      setDrugDropdownOpen(true);
                    }}
                    onFocus={() => setDrugDropdownOpen(true)}
                    placeholder="搜索药品名称（通用名/商品名），如阿莫西林、头孢、布洛芬..."
                    className="pl-9"
                  />
                  {drugQuery && drugDropdownOpen && drugResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                      {drugResults.map((drug) => (
                        <button
                          key={drug.id}
                          type="button"
                          onClick={() => addDrugToPrescription(drug)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-slate-800">
                              {drug.genericName}
                            </span>
                            <span className="text-xs text-emerald-600">
                              ¥{drug.price.toFixed(2)}/{drug.unit}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {drug.brandName} · {drug.spec} · {drug.manufacturer}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 已选药品列表 */}
                {prescriptions.length > 0 && (
                  <div className="border border-slate-200 rounded-md overflow-hidden">
                    <div className="bg-slate-50 px-3 py-2 text-xs text-slate-600 font-medium grid grid-cols-12 gap-2">
                      <div className="col-span-3">药品名称</div>
                      <div className="col-span-2">用法</div>
                      <div className="col-span-1">用量</div>
                      <div className="col-span-2">频次</div>
                      <div className="col-span-1">天数</div>
                      <div className="col-span-1">数量</div>
                      <div className="col-span-1">小计</div>
                      <div className="col-span-1">操作</div>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {prescriptions.map((item) => (
                        <div key={item.id} className="px-3 py-2 grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-3 text-sm">
                            <div className="font-medium text-slate-800">{item.genericName}</div>
                            <div className="text-xs text-slate-500">{item.spec}</div>
                          </div>
                          <div className="col-span-1">
                            <Select
                              value={item.usage}
                              onValueChange={(v) => updatePrescription(item.id, 'usage', v)}
                            >
                              <SelectTrigger className="h-7 text-xs">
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
                          </div>
                          <div className="col-span-1">
                            <Input
                              value={item.dosage}
                              onChange={(e) =>
                                updatePrescription(item.id, 'dosage', e.target.value)
                              }
                              className="h-7 text-xs"
                            />
                          </div>
                          <div className="col-span-2">
                            <Select
                              value={item.frequency}
                              onValueChange={(v) =>
                                updatePrescription(item.id, 'frequency', v)
                              }
                            >
                              <SelectTrigger className="h-7 text-xs">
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
                          <div className="col-span-1">
                            <Input
                              type="number"
                              value={item.days}
                              onChange={(e) =>
                                updatePrescription(item.id, 'days', parseInt(e.target.value) || 0)
                              }
                              className="h-7 text-xs"
                              min={1}
                            />
                          </div>
                          <div className="col-span-1">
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
                              className="h-7 text-xs"
                              min={1}
                            />
                          </div>
                          <div className="col-span-2 text-sm text-emerald-600 font-medium">
                            ¥{(item.price * item.quantity).toFixed(2)}
                          </div>
                          <div className="col-span-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-red-500"
                              onClick={() => removePrescription(item.id)}
                              aria-label="删除药品"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                      ))}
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
                 <div className="flex items-end gap-2 bg-slate-50 p-2 rounded-md">
                   <div className="flex-1 space-y-1">
                     <Label className="text-xs text-slate-500">医嘱内容</Label>
                     <Input
                       value={newOrderContent}
                       onChange={(e) => setNewOrderContent(e.target.value)}
                       placeholder="请输入医嘱内容，如：0.9%氯化钠注射液 250ml"
                       className="h-8 text-sm"
                       onKeyDown={(e) => {
                         if (e.key === 'Enter') {
                           e.preventDefault();
                           addMedicalOrder();
                         }
                       }}
                     />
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
              <SectionTitle icon={<History size={14} />} title="历史病历" />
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
                            <span className="text-slate-600 truncate max-w-[200px]">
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
                              <span className="text-slate-700">{record.chiefComplaint}</span>
                            </div>
                          )}
                          {record.presentIllness && (
                            <div>
                              <span className="text-slate-500">现病史：</span>
                              <span className="text-slate-700">{record.presentIllness}</span>
                            </div>
                          )}
                          {record.treatmentPlan && (
                            <div>
                              <span className="text-slate-500">治疗：</span>
                              <span className="text-slate-700">{record.treatmentPlan}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* ===== 14. 医师签名 ===== */}
            <div className="pt-3 flex justify-end items-center gap-3 border-t border-slate-200">
              <DoctorSignature doctorName={profile.name} showImage label="医师签名" />
            </div>
          </div>

          {/* ===== 14. 底部操作按钮 ===== */}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConsultOpen(false)}>
              取消
            </Button>
            <Button
              variant="secondary"
              onClick={handleConsultSaveDraft}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              <Save size={14} className="mr-1.5" />
              暂存
            </Button>
            <Button onClick={handleConsultComplete} className="bg-blue-600 hover:bg-blue-700">
              <CheckCircle2 size={14} className="mr-1.5" />
              完成接诊
            </Button>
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
                <div className="font-medium text-slate-800">{selectedPatient?.gender}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{selectedPatient?.age} 岁</div>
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
                <Select value={receiveDept} onValueChange={setReceiveDept}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择接收科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
            <div className="pt-2 flex justify-end">
              <DoctorSignature doctorName={profile.name} showImage />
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
