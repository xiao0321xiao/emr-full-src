import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import ListLoader from '@client/src/components/ListLoader';
import {
  FileEdit,
  Search,
  User,
  CheckCircle,
  Save,
  Clock,
  Edit,
  Send,
  ThumbsUp,
  XCircle,
  Copy,
  FileText,
  Image as ImageIcon,
  Printer,
  Download,
  AlertCircle,
  Eye,
  X,
  Plus,
  Trash2,
  Play,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment, HisExamRequest } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  listExamRequests,
  executeExam as executeExamApi,
  reportExam as reportExamApi,
} from '@client/src/api/his';

// 影像检查项目选择器（本地封装以避免 JSX 泛型类型问题）
function ImagingItemSelectForReport({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (item: ExamItem) => void;
  placeholder?: string;
}) {
  const imagingItems = EXAM_ITEMS.filter((it) => it.type === 'imaging');
  const searchKeys: (keyof ExamItem)[] = ['name', 'code', 'category'];
  const labelKey: keyof ExamItem = 'name';
  const valueKey: keyof ExamItem = 'id';
  const subLabelKey: keyof ExamItem = 'category';

  const handleCreate = (kw: string) => {
    const newItem: ExamItem = {
      id: `custom_${Date.now()}`,
      name: kw,
      code: 'CUSTOM',
      category: '自定义',
      type: 'imaging',
      price: 0,
      unit: '项',
    };
    onChange(newItem);
  };

  const handleChange = (v: ExamItem | ExamItem[]) => {
    onChange(v as ExamItem);
  };

  const SelectComp = SearchableSelect as unknown as React.FC<{
    items: ExamItem[];
    value: string;
    onChange: (v: ExamItem | ExamItem[]) => void;
    searchKeys: (keyof ExamItem)[];
    labelKey: keyof ExamItem;
    valueKey: keyof ExamItem;
    subLabelKey?: keyof ExamItem;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
    createText?: (kw: string) => string;
    emptyText?: string;
  }>;

  return (
    <SelectComp
      items={imagingItems}
      value={value}
      onChange={handleChange}
      searchKeys={searchKeys}
      labelKey={labelKey}
      valueKey={valueKey}
      subLabelKey={subLabelKey}
      placeholder={placeholder}
      allowCreate
      onCreate={handleCreate}
      createText={(kw) => `新建项目：${kw}`}
      emptyText="无匹配项目"
    />
  );
}

type TaskStatus = 'draft' | 'writing' | 'pending' | 'approved' | 'rejected';

interface ReportTask {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  type: string;
  item: string;
  bodyPart: string;
  examTime: string;
  status: TaskStatus;
  urgent: boolean;
  accessionNo: string;
  equipment: string;
  dept: string;
  finding: string;
  impression: string;
  suggestion: string;
  method: string;
  reporter: string;
  reviewer: string;
  rejectReason?: string;
}

const INITIAL_TASKS: ReportTask[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

interface ReportTemplate {
  id: number;
  name: string;
  category: string;
  finding: string;
  impression: string;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 1,
    name: '胸部CT正常模板',
    category: 'CT',
    finding: '双肺纹理清晰，走行自然，肺野内未见明显实变、结节及肿块影。肺门及纵隔结构清晰，未见肿大淋巴结。心影大小形态正常，主动脉弓未见钙化。双侧胸腔未见积液，胸膜未见增厚。',
    impression: '胸部CT平扫未见明显异常，建议结合临床。',
  },
  {
    id: 2,
    name: '头颅CT正常模板',
    category: 'CT',
    finding: '脑实质密度均匀，未见异常密度灶；脑沟、脑回清晰，中线结构居中；脑室系统大小、形态正常；颅骨未见骨折征象。',
    impression: '头颅CT平扫未见明显异常。',
  },
  {
    id: 3,
    name: '腹部CT正常模板',
    category: 'CT',
    finding: '肝脏、胆囊、胰腺、脾脏、双肾大小、形态及密度未见明显异常。腹腔及腹膜后未见肿大淋巴结，未见腹腔积液。',
    impression: '腹部CT平扫未见明显异常。',
  },
  {
    id: 4,
    name: '肺部结节模板',
    category: 'CT',
    finding: '右肺上叶见磨玻璃结节，直径约6mm，边界尚清，密度均匀；余肺野未见明显异常密度灶。纵隔未见肿大淋巴结。',
    impression: '右肺上叶磨玻璃结节，建议3～6个月复查胸部CT。',
  },
  {
    id: 5,
    name: '头颅MRI正常模板',
    category: 'MRI',
    finding: '脑实质信号均匀，未见异常信号灶；脑沟、脑回清晰，中线结构居中；脑室系统未见扩张；双侧海马形态、信号未见异常。',
    impression: '头颅MRI平扫未见明显异常。',
  },
  {
    id: 6,
    name: '腰椎MRI模板',
    category: 'MRI',
    finding: '腰椎生理曲度存在，L4/5椎间盘向后突出，硬膜囊受压，相应椎管狭窄；余椎间盘未见明显突出，脊髓信号未见异常。',
    impression: 'L4/5椎间盘突出，相应椎管狭窄，请结合临床。',
  },
  {
    id: 7,
    name: '胸部DR正常模板',
    category: 'DR',
    finding: '胸廓对称，双肺纹理清晰，未见明显实质性病变；肺门影不大；心影大小、形态正常；双侧膈面光滑，肋膈角锐利。',
    impression: '胸部正位片未见明显异常。',
  },
  {
    id: 8,
    name: '腹部超声模板',
    category: 'US',
    finding: '肝脏大小、形态正常，回声均匀，未见明显占位；胆囊大小正常，壁光滑，腔内未见异常回声；胰腺、脾脏、双肾未见明显异常。',
    impression: '肝、胆、胰、脾、双肾超声未见明显异常。',
  },
];

const COMMON_PHRASES = [
  '未见明显异常',
  '建议进一步检查',
  '建议定期复查',
  '请结合临床',
  '考虑炎性病变',
  '考虑占位性病变',
  '建议增强扫描',
  '必要时随访复查',
];

export default function RisReportPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const { currentUser } = useHisAuth();
  const [tasks, setTasks] = useState<ReportTask[]>(INITIAL_TASKS);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [findingText, setFindingText] = useState('');
  const [impressionText, setImpressionText] = useState('');
  const [suggestionText, setSuggestionText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newType, setNewType] = useState('CT');
  const [newItem, setNewItem] = useState('');
  const [newDoctor, setNewDoctor] = useState('');

  // 检查申请单相关状态
  const [examRequests, setExamRequests] = useState<HisExamRequest[]>([]);
  const [examLoading, setExamLoading] = useState(false);
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [examStatusFilter, setExamStatusFilter] = useState<string>('to_execute');
  const [leftPanelTab, setLeftPanelTab] = useState<'tasks' | 'exams'>('exams');

  // 报告弹窗相关
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportDialogExamId, setReportDialogExamId] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  // 查看报告弹窗
  const [showViewReportDialog, setShowViewReportDialog] = useState(false);
  const [viewReportExam, setViewReportExam] = useState<HisExamRequest | null>(null);

  const currentTask = tasks.find((t) => t.id === activeTaskId);
  const currentExam = examRequests.find((e) => e.id === activeExamId);

  // 加载检查申请单
  const fetchExamRequests = async () => {
    setExamLoading(true);
    try {
      const data = await listExamRequests({ requestType: 'radiology' });
      setExamRequests(data);
    } catch (err) {
      logger.error('加载检查申请失败', err);
    } finally {
      setExamLoading(false);
    }
  };

  useEffect(() => {
    fetchExamRequests();
  }, []);

  // 检查申请状态徽标
  const getExamStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="text-xs">待收费</Badge>;
      case 'paid':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300 bg-amber-50">待执行</Badge>;
      case 'processing':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300 bg-blue-50">执行中</Badge>;
      case 'resulted':
        return <Badge variant="default" className="text-xs bg-emerald-500">已出报告</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" className="text-xs">已取消</Badge>;
      case 'sampling':
        return <Badge variant="outline" className="text-xs text-purple-600 border-purple-300">采样中</Badge>;
      default:
        return null;
    }
  };

  // 过滤检查申请
  const filteredExamRequests = examRequests.filter((e) => {
    if (examStatusFilter === 'all') return true;
    if (examStatusFilter === 'to_execute') return e.status === 'paid' || e.status === 'processing';
    return e.status === examStatusFilter;
  });

  // 开始执行
  const handleStartExecute = async (id: string) => {
    try {
      await executeExamApi(id, '王影像');
      toast.success('已开始执行');
      await fetchExamRequests();
      // 更新当前选中的状态
      if (activeExamId === id) {
        setActiveExamId(id); // 触发重新渲染
      }
    } catch (err) {
      toast.error('执行失败，请重试');
      logger.error('开始执行失败', err);
    }
  };

  // 打开报告弹窗
  const handleOpenReportDialog = (id: string) => {
    const exam = examRequests.find((e) => e.id === id);
    setReportDialogExamId(id);
    setReportText(exam?.result || '');
    setShowReportDialog(true);
  };

  // 提交报告
  const handleSubmitReport = async () => {
    if (!reportDialogExamId) return;
    if (!reportText.trim()) {
      toast.error('请输入报告结果');
      return;
    }
    setReportSubmitting(true);
    try {
      await reportExamApi(reportDialogExamId, reportText, '王影像');
      toast.success('报告已出具');
      setShowReportDialog(false);
      setReportDialogExamId(null);
      setReportText('');
      await fetchExamRequests();
    } catch (err) {
      toast.error('报告提交失败，请重试');
      logger.error('报告提交失败', err);
    } finally {
      setReportSubmitting(false);
    }
  };

  // 查看报告
  const handleViewReport = (exam: HisExamRequest) => {
    setViewReportExam(exam);
    setShowViewReportDialog(true);
  };

  // 选择检查申请
  const handleSelectExam = (id: string) => {
    setActiveExamId(id);
    setActiveTaskId(null);
    const exam = examRequests.find((e) => e.id === id);
    if (exam?.result) {
      setFindingText(exam.result);
      setImpressionText('');
      setSuggestionText('');
    } else {
      setFindingText('');
      setImpressionText('');
      setSuggestionText('');
    }
    setIsEditing(false);
  };

  // 从报告编辑区执行/出具报告
  const handleReportFromEditor = async () => {
    if (!currentExam) return;
    if (currentExam.status === 'paid') {
      await handleStartExecute(currentExam.id);
      return;
    }
    if (currentExam.status === 'processing') {
      // 直接用当前编辑的影像所见作为报告结果
      const resultContent = findingText.trim();
      if (!resultContent) {
        toast.error('请先填写影像所见内容');
        return;
      }
      try {
        await reportExamApi(currentExam.id, resultContent, '王影像');
        toast.success('报告已出具');
        await fetchExamRequests();
      } catch (err) {
        toast.error('报告提交失败，请重试');
        logger.error('从编辑区出具报告失败', err);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'writing':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">书写中</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">已退回</Badge>;
      default:
        return null;
    }
  };

  const filteredTasks = tasks.filter((t) =>
    filterStatus === 'all' ? true : t.status === filterStatus
  );

  const examStatusTabs = [
    { key: 'to_execute', label: '待执行' },
    { key: 'all', label: '全部' },
    { key: 'paid', label: '已收费' },
    { key: 'processing', label: '执行中' },
    { key: 'resulted', label: '已完成' },
  ];

  const handleSelectTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      setActiveTaskId(id);
      setFindingText(task.finding);
      setImpressionText(task.impression);
      setSuggestionText(task.suggestion);
      setIsEditing(false);
    }
  };

  const handleEdit = () => {
    if (!currentTask) return;
    setFindingText(currentTask.finding);
    setImpressionText(currentTask.impression);
    setSuggestionText(currentTask.suggestion);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === currentTask.id
          ? { ...t, finding: findingText, impression: impressionText, suggestion: suggestionText, status: 'writing' as TaskStatus }
          : t
      )
    );
    setIsEditing(false);
    toast.success('报告已保存');
  };

  const handleSubmit = () => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === currentTask.id
          ? { ...t, finding: findingText, impression: impressionText, suggestion: suggestionText, status: 'pending' as TaskStatus }
          : t
      )
    );
    setIsEditing(false);
    toast.success('报告已提交审核');
  };

  const handleConfirmApprove = () => {
    if (!currentTask || currentTask.status !== 'pending') return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === currentTask.id
          ? { ...t, status: 'approved' as TaskStatus, reviewer: '乐辉' }
          : t
      )
    );
    setShowApproveDialog(false);
    toast.success('审核通过');
  };

  const handleApprove = () => {
    if (!currentTask || currentTask.status !== 'pending') return;
    setShowApproveDialog(true);
  };

  const handleDelete = () => {
    if (!currentTask) return;
    const currentIdx = tasks.findIndex((t) => t.id === currentTask.id);
    setTasks((prev) => prev.filter((t) => t.id !== currentTask.id));
    setShowDeleteDialog(false);
    const remaining = tasks.filter((t) => t.id !== currentTask.id);
    if (remaining.length > 0) {
      const nextIdx = Math.max(0, currentIdx - 1);
      setActiveTaskId(remaining[nextIdx]?.id ?? null);
    } else {
      setActiveTaskId(null);
    }
    toast.success('报告已删除');
  };

  const handleNewPatientChange = (patient: Patient) => {
    setNewPatientName(patient.name);
  };

  const handleNewDeptChange = (dept: HisDepartment) => {
    setNewDept(dept.name);
  };

  const handleNewDoctorChange = (doctor: Doctor) => {
    setNewDoctor(doctor.name);
  };

  const handleNewItemChange = (item: ExamItem) => {
    setNewItem(item.name);
    // 根据分类推断类型
    if (item.category === '放射科') {
      setNewType('CT');
    } else if (item.category === '超声科') {
      setNewType('US');
    } else if (item.category === '核医学科') {
      setNewType('ECT');
    }
  };

  const resetNewForm = () => {
    setNewPatientName('');
    setNewDept('');
    setNewType('CT');
    setNewItem('');
    setNewDoctor('');
  };

  const handleCreateTask = () => {
    if (!newPatientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    const newId = `T${Date.now().toString().slice(-5)}`;
    const newTask: ReportTask = {
      id: newId,
      patientName: newPatientName,
      patientId: `P${Math.floor(Math.random() * 900 + 100)}`,
      gender: '男',
      age: 35,
      type: newType,
      item: newItem || `${newType}平扫`,
      bodyPart: '胸部',
      examTime: new Date().toTimeString().slice(0, 5),
      status: 'draft',
      urgent: false,
      accessionNo: `ACC${Date.now().toString().slice(-10)}`,
      equipment: newType === 'CT' ? 'GE 64排CT' : newType === 'MRI' ? '西门子3.0T MRI' : 'DR 1号机',
      dept: newDept || '未填写',
      finding: '',
      impression: '',
      suggestion: '',
      method: `${newType}平扫`,
      reporter: newDoctor || '王影像',
      reviewer: '',
    };
    setTasks((prev) => [newTask, ...prev]);
    setActiveTaskId(newId);
    setFindingText('');
    setImpressionText('');
    setSuggestionText('');
    setIsEditing(true);
    setShowNewDialog(false);
    resetNewForm();
    toast.success('报告任务已创建');
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请输入退回原因');
      return;
    }
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === currentTask.id
          ? { ...t, status: 'rejected' as TaskStatus, rejectReason: rejectReason }
          : t
      )
    );
    setShowRejectDialog(false);
    setRejectReason('');
    toast.success('报告已退回');
  };

  const handlePrint = () => {
    if (!currentTask) {
      toast.error('请先选择报告');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const buildPrintHtml = (): string => {
    if (!currentTask) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const reporterSig = getSignatureByName(currentTask.reporter, 'doctor');
    const reviewerSig = getSignatureByName(currentTask.reviewer, 'doctor');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>放射诊断报告</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #2b6cb0; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
  .print-pre.impression { background: #fffbeb; border-color: #fde68a; color: #78350f; }
  .print-pre.suggestion { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${currentTask.patientName} &nbsp; 性别：${currentTask.gender} &nbsp; 年龄：${formatAge(currentTask.age)}</div>
      <div>科室：${currentTask.dept} &nbsp; 检查号：${currentTask.accessionNo}</div>
    </div>
  </div>
  <h1 class="print-title">放射诊断报告</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">检查信息</div>
      <div class="print-info-grid">
        <div><span class="label">检查类型：</span>${currentTask.type}</div>
        <div><span class="label">检查项目：</span>${currentTask.item}</div>
        <div><span class="label">检查部位：</span>${currentTask.bodyPart}</div>
        <div><span class="label">检查方法：</span>${currentTask.method}</div>
        <div><span class="label">检查设备：</span>${currentTask.equipment}</div>
        <div><span class="label">检查时间：</span>${currentTask.examTime}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">影像所见</div>
      <div class="print-pre">${(currentTask.finding || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">诊断意见</div>
      <div class="print-pre impression">${(currentTask.impression || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    ${currentTask.suggestion ? `
    <div class="print-section">
      <div class="print-section-title">建议</div>
      <div class="print-pre suggestion">${currentTask.suggestion.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    ` : ''}
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>报告医师</div>
        <img src="${reporterSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${currentTask.reporter || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>审核医师</div>
        <img src="${reviewerSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${currentTask.reviewer || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>报告状态</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${currentTask.status === 'approved' ? '已审核' : currentTask.status === 'pending' ? '待审核' : currentTask.status === 'rejected' ? '已退回' : currentTask.status === 'writing' ? '书写中' : '草稿'}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handleExportImage = () => {
    if (!currentTask) {
      toast.error('请先选择报告');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '放射报告' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handleDownload = () => {
    if (!currentTask) return;
    const lines: string[] = [];
    lines.push('放射诊断报告');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push('【患者信息】');
    lines.push(`姓名：${currentTask.patientName}`);
    lines.push(`性别：${currentTask.gender}`);
    lines.push(`年龄：${formatAge(currentTask.age)}`);
    lines.push(`科室：${currentTask.dept}`);
    lines.push(`检查号：${currentTask.accessionNo}`);
    lines.push(`设备：${currentTask.equipment}`);
    lines.push(`检查部位：${currentTask.bodyPart}`);
    lines.push(`检查方法：${currentTask.method}`);
    lines.push('');
    lines.push('【影像所见】');
    lines.push(currentTask.finding || '（未填写）');
    lines.push('');
    lines.push('【诊断意见】');
    lines.push(currentTask.impression || '（未填写）');
    lines.push('');
    lines.push('【建议】');
    lines.push(currentTask.suggestion || '（未填写）');
    lines.push('');
    lines.push('【签名】');
    lines.push(`报告医生：${currentTask.reporter}`);
    lines.push(`审核医生：${currentTask.status === 'approved' ? currentTask.reviewer : '待审核'}`);
    lines.push(`报告状态：${currentTask.status === 'approved' ? '已审核' : currentTask.status === 'pending' ? '待审核' : currentTask.status === 'rejected' ? '已退回' : currentTask.status === 'writing' ? '书写中' : '草稿'}`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `放射报告_${currentTask.patientName}_${currentTask.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('报告已下载');
  };

  const canEdit = currentTask && ['draft', 'writing', 'rejected'].includes(currentTask.status);
  const canApprove = currentTask && currentTask.status === 'pending';

  const handleReporterSelect = (person: { id: string; name: string; title: string; department: string }) => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === currentTask.id ? { ...t, reporter: person.name } : t))
    );
  };

  const handleReporterRevoke = () => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === currentTask.id ? { ...t, reporter: '' } : t))
    );
  };

  const handleReviewerSelect = (person: { id: string; name: string; title: string; department: string }) => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === currentTask.id ? { ...t, reviewer: person.name } : t))
    );
  };

  const handleReviewerRevoke = () => {
    if (!currentTask) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === currentTask.id ? { ...t, reviewer: '' } : t))
    );
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4 print:block">
       {/* 左侧：任务列表 */}
      <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <CardHeader className="py-2 px-3 border-b border-slate-200">
          <div className="flex gap-1 mb-2">
            <button
              onClick={() => setLeftPanelTab('exams')}
              className={`flex-1 text-xs py-1.5 rounded font-medium transition-colors ${
                leftPanelTab === 'exams'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              检查申请
            </button>
            <button
              onClick={() => setLeftPanelTab('tasks')}
              className={`flex-1 text-xs py-1.5 rounded font-medium transition-colors ${
                leftPanelTab === 'tasks'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              报告任务
            </button>
          </div>

          {leftPanelTab === 'exams' ? (
            <>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileEdit className="w-4 h-4 text-blue-600" />
                检查申请单
                <span className="ml-auto text-xs text-slate-400 font-normal">
                  共 {examRequests.length} 条
                </span>
              </CardTitle>
              <div className="flex gap-1 mt-2 flex-wrap">
                {examStatusTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setExamStatusFilter(tab.key)}
                    className={`text-xs py-1 px-2 rounded transition-colors ${
                      examStatusFilter === tab.key
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileEdit className="w-4 h-4 text-blue-600" />
                待写报告
                <Button size="sm" variant="default" className="ml-auto h-7 px-2 text-xs" onClick={() => setShowNewDialog(true)}>
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  新增
                </Button>
              </CardTitle>
              <div className="flex gap-1 mt-2">
                {[
                  { key: 'all', label: '全部' },
                  { key: 'draft', label: '草稿' },
                  { key: 'writing', label: '书写中' },
                  { key: 'pending', label: '待审' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilterStatus(tab.key)}
                    className={`flex-1 text-xs py-1 rounded ${
                      filterStatus === tab.key
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {leftPanelTab === 'exams' ? (
            examLoading ? (
              <ListLoader />
            ) : filteredExamRequests.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">暂无检查申请</div>
            ) : (
              filteredExamRequests.map((exam) => (
                <div
                  key={exam.id}
                  onClick={() => handleSelectExam(exam.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all border ${
                    activeExamId === exam.id
                      ? 'border-blue-400 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {exam.examCategory || '放射'}
                      </Badge>
                    </div>
                    {getExamStatusBadge(exam.status)}
                  </div>
                  <div className="font-medium text-slate-800 text-sm flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {exam.patientName || '未填写'}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{exam.examItem}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    申请科室：{exam.department || '-'}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-400">
                      {exam.resultTime || exam.paidAt || ''}
                    </span>
                    <div className="flex gap-1">
                      {exam.status === 'paid' && (
                        <Button
                          size="sm"
                          variant="default"
                          className="h-6 px-2 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartExecute(exam.id);
                          }}
                        >
                          开始执行
                        </Button>
                      )}
                      {exam.status === 'processing' && (
                        <Button
                          size="sm"
                          variant="default"
                          className="h-6 px-2 text-xs bg-emerald-500 hover:bg-emerald-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenReportDialog(exam.id);
                          }}
                        >
                          出具报告
                        </Button>
                      )}
                      {exam.status === 'resulted' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewReport(exam);
                          }}
                        >
                          查看报告
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )
          ) : (
            <>
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleSelectTask(task.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all border ${
                    activeTaskId === task.id
                      ? 'border-blue-400 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {task.type}
                      </Badge>
                      {task.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                    </div>
                    {getStatusBadge(task.status)}
                  </div>
                  <div className="font-medium text-slate-800 text-sm flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {task.patientName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{task.item}</div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                    <span>{task.examTime}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-5 px-1 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTaskId(task.id);
                        setShowDeleteDialog(true);
                      }}
                      aria-label="删除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredTasks.length === 0 && (
                <div className="p-8 text-center text-sm text-slate-400">暂无报告</div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* 中间：报告编辑区 */}
      <Card className="flex-1 flex flex-col overflow-hidden min-w-0">
         <CardHeader className="py-3 px-4 border-b border-slate-200 print:hidden">
           <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
               <CardTitle className="text-base font-medium">放射诊断报告</CardTitle>
              {currentTask && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">{currentTask.patientName}</span>
                  <span>|</span>
                  <span>{currentTask.item}</span>
                  <span>|</span>
                  <span>{currentTask.examTime}</span>
                </div>
              )}
            </div>
             <div className="flex items-center gap-2 flex-wrap">
              {currentExam && currentExam.status === 'paid' && (
                <Button variant="default" size="sm" onClick={() => handleStartExecute(currentExam.id)}>
                  <Play className="w-4 h-4 mr-1" />
                  开始执行
                </Button>
              )}
              {currentExam && currentExam.status === 'processing' && (
                <Button variant="default" size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={handleReportFromEditor}>
                  <FileText className="w-4 h-4 mr-1" />
                  出具报告
                </Button>
              )}
              {currentExam && currentExam.status === 'resulted' && (
                <Badge variant="default" className="bg-emerald-500">
                  <CheckCircle className="w-3 h-3 mr-1" />已出报告
                </Badge>
              )}
              {currentTask && (
                <>
                  <Button variant="outline" size="sm" onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-1" />
                    打印
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleExportImage}>
                    <ImageIcon className="w-4 h-4 mr-1" />
                    导出图片
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
                    <Eye className="w-4 h-4 mr-1" />
                    查看
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-1" />
                    下载
                  </Button>
                </>
              )}
              {!isEditing && canEdit && (
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  <Edit className="w-4 h-4 mr-1" />
                  编辑
                </Button>
              )}
              {isEditing && (
                <>
                  <Button variant="outline" size="sm" onClick={() => { setIsEditing(false); toast.info('已取消编辑'); }}>
                    <X className="w-4 h-4 mr-1" />
                    取消
                  </Button>
                  <Button variant="default" size="sm" onClick={handleSave}>
                    <Save className="w-4 h-4 mr-1" />
                    保存
                  </Button>
                </>
              )}
              {canApprove && !isEditing && (
                <>
                  <Button variant="destructive" size="sm" onClick={() => setShowRejectDialog(true)}>
                    <XCircle className="w-4 h-4 mr-1" />
                    退回
                  </Button>
                  <Button variant="default" size="sm" onClick={handleApprove}>
                    <ThumbsUp className="w-4 h-4 mr-1" />
                    审核通过
                  </Button>
                </>
              )}
               {isEditing && (
                 <Button variant="default" size="sm" onClick={handleSubmit}>
                   <Send className="w-4 h-4 mr-1" />
                   提交审核
                 </Button>
               )}
               {!isEditing && currentTask?.status === 'rejected' && (
                 <Button variant="default" size="sm" onClick={handleSubmit}>
                   <Send className="w-4 h-4 mr-1" />
                   提交审核
                 </Button>
               )}
             </div>
           </div>
         </CardHeader>
         <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 print:overflow-visible print:p-0">
          {currentExam ? (
            <>
              {/* 检查申请基本信息 */}
              <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg text-sm">
                <div><span className="text-slate-400">患者姓名：</span><span className="font-medium text-slate-800">{currentExam.patientName || '未填写'}</span></div>
                <div><span className="text-slate-400">申请单号：</span><span className="text-slate-800 font-mono">{currentExam.id.slice(0, 12)}</span></div>
                <div><span className="text-slate-400">检查项目：</span><span className="text-slate-800">{currentExam.examItem}</span></div>
                <div className="flex items-center justify-end">
                  {getExamStatusBadge(currentExam.status)}
                </div>
                <div><span className="text-slate-400">申请科室：</span><span className="text-slate-800">{currentExam.department || '-'}</span></div>
                <div><span className="text-slate-400">申请医生：</span><span className="text-slate-800">{currentExam.orderingDoctor || '-'}</span></div>
                <div><span className="text-slate-400">检查分类：</span><span className="text-slate-800">{currentExam.examCategory || '-'}</span></div>
                <div><span className="text-slate-400">费用：</span><span className="text-slate-800">{currentExam.amount ? `¥${currentExam.amount}` : '-'}</span></div>
                {currentExam.clinicalIndication && (
                  <div className="col-span-4"><span className="text-slate-400">临床指征：</span><span className="text-slate-800">{currentExam.clinicalIndication}</span></div>
                )}
                {currentExam.resultDoctor && (
                  <div><span className="text-slate-400">报告医师：</span><span className="text-slate-800">{currentExam.resultDoctor}</span></div>
                )}
                {currentExam.resultTime && (
                  <div><span className="text-slate-400">报告时间：</span><span className="text-slate-800">{currentExam.resultTime}</span></div>
                )}
                {currentExam.paidAt && (
                  <div><span className="text-slate-400">收费时间：</span><span className="text-slate-800">{currentExam.paidAt}</span></div>
                )}
              </div>

              {/* 检查结果 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-700 border-l-4 border-blue-500 pl-2">检查结果</h4>
                  <div className="text-xs text-slate-400">{(currentExam.result || findingText).length} 字</div>
                </div>
                {currentExam.status === 'processing' ? (
                  <Textarea
                    value={findingText}
                    onChange={(e) => setFindingText(e.target.value)}
                    className="min-h-[200px] text-sm leading-relaxed resize-y"
                    placeholder="请输入检查结果描述..."
                  />
                ) : (
                  <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed whitespace-pre-wrap min-h-[120px]">
                    {currentExam.result || '（暂无结果）'}
                  </div>
                )}
              </div>

              {/* 底部操作区 */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                {currentExam.status === 'paid' && (
                  <Button variant="default" onClick={() => handleStartExecute(currentExam.id)}>
                    <Play className="w-4 h-4 mr-1" />
                    开始执行
                  </Button>
                )}
                {currentExam.status === 'processing' && (
                  <Button variant="default" className="bg-emerald-500 hover:bg-emerald-600" onClick={handleReportFromEditor}>
                    <FileText className="w-4 h-4 mr-1" />
                    出具报告
                  </Button>
                )}
                {currentExam.status === 'resulted' && (
                  <Badge variant="default" className="bg-emerald-500 text-sm py-1 px-3">
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />报告已出具
                  </Badge>
                )}
              </div>
            </>
          ) : currentTask ? (
            <>
              {/* 患者基本信息 */}
              <div className="grid grid-cols-6 gap-3 bg-slate-50 p-3 rounded-lg text-sm">
                <div><span className="text-slate-400">姓名：</span><span className="font-medium text-slate-800">{currentTask.patientName}</span></div>
                <div><span className="text-slate-400">ID：</span><span className="text-slate-800">{currentTask.patientId}</span></div>
                <div><span className="text-slate-400">性别：</span><span className="text-slate-800">{currentTask.gender}</span></div>
                <div><span className="text-slate-400">年龄：</span><span className="text-slate-800">{formatAge(currentTask.age)}</span></div>
                <div><span className="text-slate-400">检查号：</span><span className="text-slate-800 font-mono">{currentTask.accessionNo}</span></div>
                <div><span className="text-slate-400">设备：</span><span className="text-slate-800">{currentTask.equipment}</span></div>
                <div><span className="text-slate-400">科室：</span><span className="text-slate-800">{currentTask.dept}</span></div>
                <div><span className="text-slate-400">检查部位：</span><span className="text-slate-800">{currentTask.bodyPart}</span></div>
                <div className="col-span-2"><span className="text-slate-400">检查方法：</span><span className="text-slate-800">{currentTask.method}</span></div>
                <div><span className="text-slate-400">检查时间：</span><span className="text-slate-800">{currentTask.examTime}</span></div>
                <div className="flex items-center justify-end">
                  {getStatusBadge(currentTask.status)}
                </div>
              </div>

              {/* 退回原因 */}
              {currentTask.status === 'rejected' && currentTask.rejectReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-medium text-red-700 flex items-center gap-1 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    退回原因
                  </div>
                  <p className="text-sm text-red-600">{currentTask.rejectReason}</p>
                </div>
              )}

              {/* 影像所见 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-700 border-l-4 border-blue-500 pl-2">影像所见</h4>
                  <div className="text-xs text-slate-400">{findingText.length} 字</div>
                </div>
                {isEditing ? (
                  <Textarea
                    value={findingText}
                    onChange={(e) => setFindingText(e.target.value)}
                    className="min-h-[200px] text-sm leading-relaxed resize-y"
                    placeholder="请输入影像所见..."
                  />
                ) : (
                  <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed whitespace-pre-wrap min-h-[120px]">
                    {currentTask.finding}
                  </div>
                )}
              </div>

              {/* 诊断印象 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-700 border-l-4 border-red-500 pl-2">诊断意见</h4>
                  <div className="text-xs text-slate-400">{impressionText.length} 字</div>
                </div>
                {isEditing ? (
                  <Textarea
                    value={impressionText}
                    onChange={(e) => setImpressionText(e.target.value)}
                    className="min-h-[120px] text-sm leading-relaxed resize-y bg-amber-50/50 border-amber-200"
                    placeholder="请输入诊断意见..."
                  />
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[80px]">
                    {currentTask.impression}
                  </div>
                )}
              </div>

              {/* 建议 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 border-l-4 border-emerald-500 pl-2 mb-2">建议</h4>
                {isEditing ? (
                  <Textarea
                    value={suggestionText}
                    onChange={(e) => setSuggestionText(e.target.value)}
                    className="min-h-[80px] text-sm resize-y"
                    placeholder="请输入建议..."
                  />
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[60px]">
                    {currentTask.suggestion}
                  </div>
                )}
              </div>

              {/* 签名  仅报告任务显示 */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-sm items-end">
                <div>
                    <SignatureSelect
                    role="technician"
                    label="报告技师"
                    value={currentTask.reporter}
                    editable
                    variant="text"
                    onSelect={handleReporterSelect}
                    onRevoke={handleReporterRevoke}
                    width={120}
                  />
                </div>
                <div>
                  <SignatureSelect
                    role="doctor"
                    label="审核医师"
                    value={currentTask.reviewer}
                    editable
                    variant="text"
                    onSelect={handleReviewerSelect}
                    onRevoke={handleReviewerRevoke}
                    width={120}
                  />
                </div>
                <div className="text-right">
                  {currentTask.status === 'approved' ? (
                    <Badge variant="default" className="bg-emerald-500">
                      <CheckCircle className="w-3 h-3 mr-1" />已审核签发
                    </Badge>
                  ) : currentTask.status === 'rejected' ? (
                    <Badge variant="destructive">
                      <XCircle className="w-3 h-3 mr-1" />已退回
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Clock className="w-3 h-3 mr-1" />{currentTask.status === 'pending' ? '待审核' : '书写中'}
                    </Badge>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 h-full">
              <p>请从左侧选择检查申请或报告任务</p>
            </div>
          )}
        </CardContent>
      </Card>

       {/* 右侧：模板/常用语 */}
      <Card className="w-56 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <CardHeader className="py-2 px-3 border-b border-slate-200">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            模板与常用语
          </CardTitle>
        </CardHeader>
        <Tabs defaultValue="template" className="flex-1 flex flex-col">
          <TabsList className="w-full h-8 mx-0 rounded-none border-b">
            <TabsTrigger value="template" className="flex-1 text-xs h-7">报告模板</TabsTrigger>
            <TabsTrigger value="phrase" className="flex-1 text-xs h-7">常用语</TabsTrigger>
          </TabsList>
          <TabsContent value="template" className="flex-1 overflow-y-auto p-2 mt-0 space-y-1">
            {REPORT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                onClick={() => {
                  if (!isEditing) {
                    toast.warning('请先进入编辑状态');
                    return;
                  }
                  setFindingText(tpl.finding);
                  setImpressionText(tpl.impression);
                  toast.info(`已应用模板：${tpl.name}`);
                }}
              >
                <div className="truncate">{tpl.name}</div>
                <div className="text-xs text-slate-400">{tpl.category}</div>
              </button>
            ))}
          </TabsContent>
          <TabsContent value="phrase" className="flex-1 overflow-y-auto p-2 mt-0 space-y-1">
            {COMMON_PHRASES.map((phrase, idx) => (
              <button
                key={idx}
                className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                onClick={() => {
                  if (isEditing) {
                    setImpressionText((t) => t + phrase + '。');
                    toast.info('已插入常用语');
                  }
                }}
              >
                {phrase}
              </button>
            ))}
          </TabsContent>
        </Tabs>
          <div className="border-t border-slate-200 p-3 text-xs text-slate-400 space-y-1">
          <div>报告医师：{currentUser?.realName || '未登录'}</div>
          <div>所属科室：{currentUser?.department || '—'}</div>
          <div>今日已完成：<span className="text-emerald-600 font-medium">{examRequests.filter((e) => e.status === 'resulted').length + tasks.filter((t) => t.status === 'approved').length}</span> 份</div>
        </div>
      </Card>

      {/* 审核确认 Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认审核通过</DialogTitle>
            <DialogDescription>审核通过后报告将正式签发，确认继续？</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>取消</Button>
            <Button variant="default" onClick={handleConfirmApprove}>
              <ThumbsUp className="w-4 h-4 mr-1" />
              确认通过
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>此操作不可撤销，确定要删除这份报告吗？</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增任务 Dialog */}
      <Dialog open={showNewDialog} onOpenChange={(o) => { if (!o) resetNewForm(); setShowNewDialog(o); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增放射报告任务</DialogTitle>
            <DialogDescription>请填写患者基本信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>患者姓名 <span className="text-red-500">*</span></Label>
              <PatientSelect
                value={newPatientName}
                onChange={handleNewPatientChange}
                allowCreate
                placeholder="搜索或输入患者姓名"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>申请科室</Label>
                <DepartmentSelect
                  value={newDept}
                  onChange={handleNewDeptChange}
                  allowCreate
                  placeholder="搜索科室"
                />
              </div>
              <div className="space-y-1.5">
                <Label>申请医生</Label>
                <DoctorSelect
                  value={newDoctor}
                  onChange={handleNewDoctorChange}
                  allowCreate
                  placeholder="搜索医生"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>检查项目/部位 <span className="text-red-500">*</span></Label>
              <ImagingItemSelectForReport
                value={newItem}
                onChange={handleNewItemChange}
                placeholder="搜索检查项目"
              />
            </div>
            <div className="space-y-1.5">
              <Label>检查类型</Label>
              <div className="flex gap-1 h-9 items-center flex-wrap">
                {['CT', 'MRI', 'DR', 'MG', 'US'].map((t) => (
                  <label key={t} className={`flex items-center gap-1 text-xs px-2 py-1 rounded cursor-pointer ${newType === t ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                    <input type="radio" name="ris-type" className="hidden" checked={newType === t} onChange={() => setNewType(t)} /> {t}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowNewDialog(false); resetNewForm(); }}>取消</Button>
            <Button variant="default" onClick={handleCreateTask}>
              <Plus className="w-4 h-4 mr-1" />
              创建任务
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 出具报告 Dialog */}
      <Dialog open={showReportDialog} onOpenChange={(o) => {
        if (!o) {
          setReportDialogExamId(null);
          setReportText('');
        }
        setShowReportDialog(o);
      }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>出具检查报告</DialogTitle>
            <DialogDescription>请填写检查结果，提交后报告将正式生效。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="report-result">检查结果 <span className="text-red-500">*</span></Label>
              <Textarea
                id="report-result"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="请输入详细的检查结果描述..."
                className="min-h-[200px] text-sm leading-relaxed resize-y"
              />
            </div>
            <div className="text-xs text-slate-400">
              报告医师：王影像
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowReportDialog(false);
              setReportDialogExamId(null);
              setReportText('');
            }}>取消</Button>
            <Button variant="default" className="bg-emerald-500 hover:bg-emerald-600" onClick={handleSubmitReport} disabled={reportSubmitting}>
              {reportSubmitting ? '提交中...' : (
                <>
                  <FileText className="w-4 h-4 mr-1" />
                  确认出具报告
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看报告 Dialog */}
      <Dialog open={showViewReportDialog} onOpenChange={(o) => {
        if (!o) setViewReportExam(null);
        setShowViewReportDialog(o);
      }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              检查报告
            </DialogTitle>
            <DialogDescription>
              {viewReportExam?.patientName} - {viewReportExam?.examItem}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
              <div><span className="text-slate-400">患者：</span><span className="text-slate-800">{viewReportExam?.patientName}</span></div>
              <div><span className="text-slate-400">科室：</span><span className="text-slate-800">{viewReportExam?.department || '-'}</span></div>
              <div><span className="text-slate-400">报告医师：</span><span className="text-slate-800">{viewReportExam?.resultDoctor || '-'}</span></div>
              <div><span className="text-slate-400">报告时间：</span><span className="text-slate-800">{viewReportExam?.resultTime || '-'}</span></div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-700 border-l-4 border-blue-500 pl-2 mb-2">检查结果</h4>
              <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed whitespace-pre-wrap min-h-[150px]">
                {viewReportExam?.result || '（暂无结果）'}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowViewReportDialog(false);
              setViewReportExam(null);
            }}>关闭</Button>
            <Button variant="default" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 退回 Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>退回报告</DialogTitle>
            <DialogDescription>请填写退回原因，报告将返回给书写医生修改。</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="ris-reject-reason">退回原因 <span className="text-red-500">*</span></Label>
            <Textarea
              id="ris-reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入退回原因，例如：描述不完整、诊断意见需复核等"
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowRejectDialog(false); setRejectReason(''); }}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              <XCircle className="w-4 h-4 mr-1" />
              确认退回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 查看模式全屏覆盖 */}
      {viewMode && currentTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => setViewMode(false)}>
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
