import { useState } from 'react';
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
  Printer,
  Download,
  AlertCircle,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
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

const INITIAL_TASKS: ReportTask[] = [
  {
    id: 'T001',
    patientName: '李大明',
    patientId: 'P001',
    gender: '男',
    age: 58,
    type: 'CT',
    item: '胸部CT平扫+增强',
    bodyPart: '胸部',
    examTime: '14:20',
    status: 'draft',
    urgent: false,
    accessionNo: 'ACC20240115001',
    equipment: 'GE 64排CT',
    dept: '呼吸内科',
    finding: '双肺纹理清晰，右肺上叶见一大小约2.5×3.0cm结节状高密度影，边缘呈分叶状，可见毛刺征，增强扫描呈明显不均匀强化。左肺下叶见少许条索状高密度影。纵隔居中，纵隔内见多发肿大淋巴结。心影大小形态正常。双侧胸膜无增厚，胸腔未见积液。所见肋骨骨质未见明显异常。',
    impression: '1. 右肺上叶占位性病变，考虑周围型肺癌可能大，建议穿刺活检进一步明确。\n2. 纵隔淋巴结肿大，考虑转移可能。\n3. 左肺下叶少许慢性炎症。',
    suggestion: '建议完善相关检查，必要时穿刺活检明确诊断。请结合临床。',
    method: '胸部CT平扫+增强扫描',
    reporter: '王影像',
    reviewer: '李主任',
  },
  {
    id: 'T002',
    patientName: '王晓红',
    patientId: 'P002',
    gender: '女',
    age: 45,
    type: 'MRI',
    item: '头颅MRI增强',
    bodyPart: '头颅',
    examTime: '14:00',
    status: 'writing',
    urgent: true,
    accessionNo: 'ACC20240115002',
    equipment: '西门子3.0T MRI',
    dept: '神经内科',
    finding: '双侧大脑半球对称，灰白质对比正常，左侧基底节区见斑片状稍长T1稍长T2信号影，边界欠清，DWI呈高信号。脑室系统大小形态正常，脑沟、脑裂未见增宽，中线结构居中。脑干及小脑未见明显异常信号。',
    impression: '左侧基底节区急性脑梗死。建议结合临床，住院治疗。',
    suggestion: '建议立即住院，神经内科会诊，完善相关检查。',
    method: '头颅MRI平扫+增强',
    reporter: '李主任',
    reviewer: '',
  },
  {
    id: 'T003',
    patientName: '张建国',
    patientId: 'P003',
    gender: '男',
    age: 67,
    type: 'CT',
    item: '腹部CT增强',
    bodyPart: '腹部',
    examTime: '13:45',
    status: 'pending',
    urgent: false,
    accessionNo: 'ACC20240115003',
    equipment: 'GE 64排CT',
    dept: '消化内科',
    finding: '肝脏大小形态正常，肝内见数个小囊性低密度影，边界清，增强扫描无强化。胆囊大小正常，壁不厚，腔内未见明显结石。胰腺大小形态正常，未见异常密度影。脾脏大小正常。双肾未见明显异常。',
    impression: '肝内小囊肿。建议定期复查。',
    suggestion: '建议6-12个月复查腹部超声或CT。',
    method: '腹部CT增强扫描',
    reporter: '王影像',
    reviewer: '李主任',
  },
  {
    id: 'T004',
    patientName: '陈志强',
    patientId: 'P005',
    gender: '男',
    age: 60,
    type: 'CT',
    item: '头颅CT平扫',
    bodyPart: '头颅',
    examTime: '13:15',
    status: 'pending',
    urgent: true,
    accessionNo: 'ACC20240115005',
    equipment: 'GE 64排CT',
    dept: '急诊科',
    finding: '右侧基底节区见片状高密度影，大小约2.0×1.5cm，周围见低密度水肿带，右侧脑室受压，中线结构轻度左移。其余脑实质未见明显异常密度影。',
    impression: '右侧基底节区脑出血。请结合临床，立即住院治疗。',
    suggestion: '立即住院，神经外科会诊，降颅压治疗，必要时手术。',
    method: '头颅CT平扫',
    reporter: '李主任',
    reviewer: '',
  },
  {
    id: 'T005',
    patientName: '吴大海',
    patientId: 'P009',
    gender: '男',
    age: 55,
    type: 'MRI',
    item: '腰椎MRI平扫',
    bodyPart: '腰椎',
    examTime: '10:30',
    status: 'approved',
    urgent: false,
    accessionNo: 'ACC20240115009',
    equipment: '西门子3.0T MRI',
    dept: '骨科',
    finding: '腰椎生理曲度变直，各椎体边缘见骨质增生。L4/5椎间盘向后突出，压迫硬膜囊，双侧侧隐窝变窄。L5/S1椎间盘轻度膨出。脊髓圆锥及马尾神经未见明显异常信号。',
    impression: '1. 腰椎退行性变。\n2. L4/5椎间盘突出（中央型）。\n3. L5/S1椎间盘轻度膨出。',
    suggestion: '建议卧床休息，对症治疗，必要时骨科手术干预。',
    method: '腰椎MRI平扫',
    reporter: '李主任',
    reviewer: '王影像',
  },
  {
    id: 'T006',
    patientName: '郑小华',
    patientId: 'P010',
    gender: '女',
    age: 48,
    type: 'MG',
    item: '钼靶检查',
    bodyPart: '乳腺',
    examTime: '10:00',
    status: 'draft',
    urgent: false,
    accessionNo: 'ACC20240115010',
    equipment: '钼靶机',
    dept: '乳腺外科',
    finding: '双侧乳腺呈混合型，腺体分布大致对称。右乳外上象限见一枚大小约1.2cm结节影，边界尚清，形态规则，内未见明显钙化。左乳未见明显占位性病变及异常钙化。双侧腋下未见明显肿大淋巴结。',
    impression: '右乳结节，BI-RADS 3类，考虑良性可能，建议短期随访。',
    suggestion: '建议6个月后复查乳腺钼靶，必要时乳腺超声及MRI检查。',
    method: '乳腺钼靶摄影（双侧）',
    reporter: '王影像',
    reviewer: '',
  },
];

const MOCK_REPORT_TEMPLATES = [
  { id: 1, name: '胸部CT正常模板', category: 'CT' },
  { id: 2, name: '头颅CT正常模板', category: 'CT' },
  { id: 3, name: '腹部CT正常模板', category: 'CT' },
  { id: 4, name: '肺部结节模板', category: 'CT' },
  { id: 5, name: '头颅MRI正常模板', category: 'MRI' },
  { id: 6, name: '腰椎MRI模板', category: 'MRI' },
  { id: 7, name: '胸部DR正常模板', category: 'DR' },
  { id: 8, name: '腹部超声模板', category: 'US' },
];

const MOCK_PHRASES = [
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
  const [tasks, setTasks] = useState<ReportTask[]>(INITIAL_TASKS);
  const [activeTaskId, setActiveTaskId] = useState<string | null>('T002');
  const [findingText, setFindingText] = useState('');
  const [impressionText, setImpressionText] = useState('');
  const [suggestionText, setSuggestionText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newType, setNewType] = useState('CT');

  const currentTask = tasks.find((t) => t.id === activeTaskId);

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
          ? { ...t, status: 'approved' as TaskStatus, reviewer: '李主任' }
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
      item: `${newType}平扫`,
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
      reporter: '王影像',
      reviewer: '',
    };
    setTasks((prev) => [newTask, ...prev]);
    setActiveTaskId(newId);
    setFindingText('');
    setImpressionText('');
    setSuggestionText('');
    setIsEditing(true);
    setShowNewDialog(false);
    setNewPatientName('');
    setNewDept('');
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
    toast.info('正在打印放射报告...');
    setTimeout(() => {
      window.print();
    }, 300);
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
    lines.push(`年龄：${currentTask.age}岁`);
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

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4 print:block">
       {/* 左侧：任务列表 */}
      <Card className="w-72 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <CardHeader className="py-3 px-3 border-b border-slate-200">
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
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-2 space-y-1.5">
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
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-1" />
                下载
              </Button>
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
          {currentTask ? (
            <>
              {/* 患者基本信息 */}
              <div className="grid grid-cols-6 gap-3 bg-slate-50 p-3 rounded-lg text-sm">
                <div><span className="text-slate-400">姓名：</span><span className="font-medium text-slate-800">{currentTask.patientName}</span></div>
                <div><span className="text-slate-400">ID：</span><span className="text-slate-800">{currentTask.patientId}</span></div>
                <div><span className="text-slate-400">性别：</span><span className="text-slate-800">{currentTask.gender}</span></div>
                <div><span className="text-slate-400">年龄：</span><span className="text-slate-800">{currentTask.age}岁</span></div>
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

              {/* 签名 */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-sm">
                <div>
                  <span className="text-slate-400">报告医生：</span>
                  <span className="text-slate-800 font-medium">{currentTask.reporter}</span>
                </div>
                <div>
                  <span className="text-slate-400">审核医生：</span>
                  <span className="text-slate-800 font-medium">
                    {currentTask.status === 'approved' ? currentTask.reviewer : '待审核'}
                  </span>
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
              <p>请选择报告任务</p>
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
            {MOCK_REPORT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                onClick={() => {
                  toast.info(`已应用模板：${tpl.name}`);
                }}
              >
                <div className="truncate">{tpl.name}</div>
                <div className="text-xs text-slate-400">{tpl.category}</div>
              </button>
            ))}
          </TabsContent>
          <TabsContent value="phrase" className="flex-1 overflow-y-auto p-2 mt-0 space-y-1">
            {MOCK_PHRASES.map((phrase, idx) => (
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
          <div>报告医师：王影像</div>
          <div>所属科室：放射科</div>
          <div>今日已完成：<span className="text-emerald-600 font-medium">12</span> 份</div>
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
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增放射报告任务</DialogTitle>
            <DialogDescription>请填写患者基本信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-ris-patient">患者姓名 <span className="text-red-500">*</span></Label>
              <Input id="new-ris-patient" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} placeholder="请输入姓名" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="new-ris-dept">科室</Label>
                <Input id="new-ris-dept" value={newDept} onChange={(e) => setNewDept(e.target.value)} placeholder="如：呼吸内科" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-ris-type">检查类型</Label>
                <div className="flex gap-1 h-9 items-center flex-wrap">
                  {['CT', 'MRI', 'DR', 'MG', 'US'].map((t) => (
                    <label key={t} className={`flex items-center gap-1 text-xs px-2 py-1 rounded cursor-pointer ${newType === t ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                      <input type="radio" name="ris-type" className="hidden" checked={newType === t} onChange={() => setNewType(t)} /> {t}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowNewDialog(false); setNewPatientName(''); setNewDept(''); }}>取消</Button>
            <Button variant="default" onClick={handleCreateTask}>
              <Plus className="w-4 h-4 mr-1" />
              创建任务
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
    </div>
  );
}
