import { useState } from 'react';
import {
  FileText,
  Search,
  User,
  CheckCircle,
  Clock,
  Edit,
  Download,
  Printer,
  ThumbsUp,
  XCircle,
  Filter,
  Save,
  X,
  AlertCircle,
  Plus,
  Trash2,
  Send,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

type ReportStatus = 'draft' | 'pending' | 'approved' | 'rejected';

interface Report {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  modality: string;
  bodyPart: string;
  studyType: string;
  accessionNo: string;
  equipment: string;
  studyDate: string;
  reportDate: string;
  status: ReportStatus;
  reporter: string;
  reviewer: string;
  finding: string;
  impression: string;
  urgent?: boolean;
  rejectReason?: string;
}

const INITIAL_REPORTS: Report[] = [
  {
    id: 'RPT001',
    patientName: '李大明',
    patientId: 'P001',
    gender: '男',
    age: 58,
    dept: '呼吸内科',
    modality: 'CT',
    bodyPart: '胸部',
    studyType: '胸部CT平扫+增强',
    accessionNo: 'ACC20240115001',
    equipment: 'GE 64排CT',
    studyDate: '2024-01-15 14:20',
    reportDate: '2024-01-15 15:30',
    status: 'pending',
    reporter: '王影像',
    reviewer: '李主任',
    finding: '双肺纹理清晰，右肺上叶见一大小约2.5×3.0cm结节状高密度影，边缘呈分叶状，可见毛刺征，增强扫描呈明显不均匀强化。左肺下叶见少许条索状高密度影。纵隔居中，纵隔内见多发肿大淋巴结。心影大小形态正常。双侧胸膜无增厚，胸腔未见积液。所见肋骨骨质未见明显异常。',
    impression: '1. 右肺上叶占位性病变，考虑周围型肺癌可能大，建议穿刺活检进一步明确。\n2. 纵隔淋巴结肿大，考虑转移可能。\n3. 左肺下叶少许慢性炎症。',
  },
  {
    id: 'RPT002',
    patientName: '王晓红',
    patientId: 'P002',
    gender: '女',
    age: 45,
    dept: '神经内科',
    modality: 'MRI',
    bodyPart: '头颅',
    studyType: '头颅MRI增强',
    accessionNo: 'ACC20240115002',
    equipment: '西门子3.0T MRI',
    studyDate: '2024-01-15 14:00',
    reportDate: '2024-01-15 15:00',
    status: 'pending',
    reporter: '李主任',
    reviewer: '',
    finding: '双侧大脑半球对称，灰白质对比正常，左侧基底节区见斑片状稍长T1稍长T2信号影，边界欠清，DWI呈高信号。脑室系统大小形态正常，脑沟、脑裂未见增宽，中线结构居中。脑干及小脑未见明显异常信号。',
    impression: '左侧基底节区急性脑梗死。建议结合临床，住院治疗。',
    urgent: true,
  },
  {
    id: 'RPT003',
    patientName: '张建国',
    patientId: 'P003',
    gender: '男',
    age: 67,
    dept: '消化内科',
    modality: 'CT',
    bodyPart: '腹部',
    studyType: '腹部CT增强',
    accessionNo: 'ACC20240115003',
    equipment: 'GE 64排CT',
    studyDate: '2024-01-15 13:45',
    reportDate: '2024-01-15 14:45',
    status: 'draft',
    reporter: '王影像',
    reviewer: '',
    finding: '肝脏大小形态正常，肝内见数个小囊性低密度影，边界清，增强扫描无强化。胆囊大小正常，壁不厚，腔内未见明显结石。胰腺大小形态正常，未见异常密度影。脾脏大小正常。双肾未见明显异常。',
    impression: '肝内小囊肿。建议定期复查。',
  },
  {
    id: 'RPT004',
    patientName: '刘芳',
    patientId: 'P004',
    gender: '女',
    age: 52,
    dept: '骨科',
    modality: 'DR',
    bodyPart: '腰椎',
    studyType: '腰椎正侧位',
    accessionNo: 'ACC20240115004',
    equipment: 'DR 1号机',
    studyDate: '2024-01-15 13:30',
    reportDate: '2024-01-15 14:00',
    status: 'approved',
    reporter: '张医师',
    reviewer: '李主任',
    finding: '腰椎生理曲度变直，L3-L5椎体边缘见骨质增生，L4/5椎间隙变窄，未见明显骨质破坏及骨折征象。',
    impression: '腰椎退行性变。L4/5椎间隙变窄，考虑椎间盘病变可能，建议必要时CT或MRI进一步检查。',
  },
  {
    id: 'RPT005',
    patientName: '陈志强',
    patientId: 'P005',
    gender: '男',
    age: 60,
    dept: '急诊科',
    modality: 'CT',
    bodyPart: '头颅',
    studyType: '头颅CT平扫',
    accessionNo: 'ACC20240115005',
    equipment: 'GE 64排CT',
    studyDate: '2024-01-15 13:15',
    reportDate: '2024-01-15 13:45',
    status: 'pending',
    reporter: '李主任',
    reviewer: '',
    finding: '右侧基底节区见片状高密度影，大小约2.0×1.5cm，周围见低密度水肿带，右侧脑室受压，中线结构轻度左移。其余脑实质未见明显异常密度影。',
    impression: '右侧基底节区脑出血。请结合临床，立即住院治疗。',
    urgent: true,
  },
  {
    id: 'RPT006',
    patientName: '赵雅琴',
    patientId: 'P006',
    gender: '女',
    age: 70,
    dept: '心内科',
    modality: 'DR',
    bodyPart: '胸部',
    studyType: '胸部正位',
    accessionNo: 'ACC20240115006',
    equipment: 'DR 1号机',
    studyDate: '2024-01-15 12:50',
    reportDate: '2024-01-15 13:20',
    status: 'approved',
    reporter: '张医师',
    reviewer: '王影像',
    finding: '双肺纹理增多、增粗，未见明显实质性病变。心影增大，心胸比约0.56。双侧膈面光滑，肋膈角锐利。',
    impression: '1. 双肺纹理增多，请结合临床。\n2. 心影增大，请结合心脏超声检查。',
  },
];

export default function ReportPage() {
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalityFilter, setModalityFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFinding, setEditFinding] = useState('');
  const [editImpression, setEditImpression] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [newPatientName, setNewPatientName] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newModality, setNewModality] = useState('CT');
  const [newBodyPart, setNewBodyPart] = useState('');

  const filtered = reports.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchModality = modalityFilter === 'all' || r.modality === modalityFilter;
    return matchKw && matchStatus && matchModality;
  });

  const selectedReport = reports.find((r) => r.id === selectedReportId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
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

  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[modality] || 'bg-slate-100 text-slate-700'}`}>
        {modality}
      </Badge>
    );
  };

  const openDetail = (report: Report) => {
    setSelectedReportId(report.id);
    setIsEditing(false);
    setShowDetail(true);
  };

  const handleSubmitReview = (id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'pending' as ReportStatus, rejectReason: undefined } : r
      )
    );
    toast.success('已提交审核');
  };

  const openDeleteDialog = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteDialog(true);
  };

  const handleDelete = () => {
    if (!deleteTargetId) return;
    setReports((prev) => prev.filter((r) => r.id !== deleteTargetId));
    if (selectedReportId === deleteTargetId) {
      setShowDetail(false);
    }
    setShowDeleteDialog(false);
    setDeleteTargetId(null);
    toast.success('报告已删除');
  };

  const handleConfirmApprove = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, status: 'approved' as ReportStatus, reviewer: '李主任' }
          : r
      )
    );
    setShowApproveDialog(false);
    toast.success('审核通过');
  };

  const handleApprove = () => {
    if (!selectedReport) return;
    setShowApproveDialog(true);
  };

  const handleCreateReport = () => {
    if (!newPatientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    const newId = `RPT${Date.now().toString().slice(-7)}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newReport: Report = {
      id: newId,
      patientName: newPatientName,
      patientId: `P${Math.floor(Math.random() * 900 + 100)}`,
      gender: '男',
      age: 35,
      dept: newDept || '未填写',
      modality: newModality,
      bodyPart: newBodyPart || '胸部',
      studyType: `${newBodyPart || '胸部'}${newModality}平扫`,
      accessionNo: `ACC${Date.now().toString().slice(-10)}`,
      equipment: newModality === 'CT' ? 'GE 64排CT' : newModality === 'MRI' ? '西门子3.0T MRI' : 'DR 1号机',
      studyDate: now,
      reportDate: now,
      status: 'draft',
      reporter: '王影像',
      reviewer: '',
      finding: '',
      impression: '',
    };
    setReports((prev) => [newReport, ...prev]);
    setShowNewDialog(false);
    setNewPatientName('');
    setNewDept('');
    setNewBodyPart('');
    toast.success('报告已创建');
  };

  const handleEdit = () => {
    if (!selectedReport) return;
    setEditFinding(selectedReport.finding);
    setEditImpression(selectedReport.impression);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, finding: editFinding, impression: editImpression }
          : r
      )
    );
    setIsEditing(false);
    toast.success('报告已保存');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    toast.info('已取消编辑');
  };



  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请输入退回原因');
      return;
    }
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, status: 'rejected' as ReportStatus, rejectReason: rejectReason }
          : r
      )
    );
    setShowRejectDialog(false);
    setRejectReason('');
    toast.success('报告已退回');
  };

  const handlePrint = () => {
    toast.info('正在打印影像报告...');
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleDownload = () => {
    if (!selectedReport) return;
    const lines: string[] = [];
    lines.push('影像检查报告');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push('【患者信息】');
    lines.push(`姓名：${selectedReport.patientName}`);
    lines.push(`性别：${selectedReport.gender}`);
    lines.push(`年龄：${selectedReport.age}岁`);
    lines.push(`科室：${selectedReport.dept}`);
    lines.push(`检查号：${selectedReport.accessionNo}`);
    lines.push('');
    lines.push('【检查信息】');
    lines.push(`检查类型：${selectedReport.modality}`);
    lines.push(`检查部位：${selectedReport.bodyPart}`);
    lines.push(`检查项目：${selectedReport.studyType}`);
    lines.push(`检查设备：${selectedReport.equipment}`);
    lines.push(`检查时间：${selectedReport.studyDate}`);
    lines.push(`报告时间：${selectedReport.reportDate}`);
    lines.push('');
    lines.push('【影像所见】');
    lines.push(selectedReport.finding || '（未填写）');
    lines.push('');
    lines.push('【影像诊断】');
    lines.push(selectedReport.impression || '（未填写）');
    lines.push('');
    lines.push('【签名】');
    lines.push(`报告医师：${selectedReport.reporter}`);
    lines.push(`审核医师：${selectedReport.status === 'approved' ? selectedReport.reviewer : '待审核'}`);
    lines.push(`报告状态：${selectedReport.status === 'approved' ? '已审核' : selectedReport.status === 'pending' ? '待审核' : selectedReport.status === 'rejected' ? '已退回' : '草稿'}`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `影像报告_${selectedReport.patientName}_${selectedReport.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('报告已下载');
  };

  return (
    <div className="space-y-4 print:space-y-2 print:p-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">报告管理</h1>
            <p className="text-sm text-slate-500">影像报告列表 · 报告编辑与审核</p>
          </div>
        </div>
         <div className="flex items-center gap-2 print:hidden">
           <Button variant="default" size="sm" onClick={() => setShowNewDialog(true)}>
             <Plus className="w-4 h-4 mr-1" />
             新增报告
           </Button>
           <Button variant="outline" size="sm">
             <Download className="w-4 h-4 mr-1" />
             批量导出
           </Button>
         </div>
      </div>

       {/* 状态统计 */}
       <div className="print:hidden">
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '全部报告', count: reports.length, color: 'bg-blue-100 text-blue-600' },
          { label: '待审核', count: reports.filter((r) => r.status === 'pending').length, color: 'bg-amber-100 text-amber-600' },
          { label: '已审核', count: reports.filter((r) => r.status === 'approved').length, color: 'bg-emerald-100 text-emerald-600' },
          { label: '草稿', count: reports.filter((r) => r.status === 'draft').length, color: 'bg-slate-100 text-slate-600' },
        ].map((item) => (
          <Card key={item.label} className="overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{item.count}</div>
                <div className="text-sm text-slate-500">{item.label}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center`}>
                <FileText className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

       </div>

       {/* 筛选栏 */}
       <Card className="overflow-hidden print:hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-md min-w-[200px]">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索报告/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={modalityFilter} onValueChange={setModalityFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="CT">CT</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="DR">DR/X光</SelectItem>
              <SelectItem value="US">超声</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已审核</SelectItem>
              <SelectItem value="rejected">已退回</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 报告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            报告列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查部位</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>报告时间</TableHead>
                <TableHead>报告医师</TableHead>
                <TableHead>审核医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((report) => (
                  <>
                    <TableRow key={report.id} className="hover:bg-slate-50 bg-white">
                      <TableCell className="font-mono text-sm text-slate-600">{report.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-slate-800 text-sm">{report.patientName}</span>
                          {report.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>{getModalityBadge(report.modality)}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.bodyPart}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.studyType}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reportDate}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reporter}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reviewer || '-'}</TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 flex-wrap">
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => openDetail(report)}>
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          查看
                        </Button>
                        {(report.status === 'draft' || report.status === 'rejected') && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" onClick={() => handleSubmitReview(report.id)}>
                            <Send className="w-3.5 h-3.5 mr-1" />
                            提交
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => openDeleteDialog(report.id)} aria-label="删除">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                    </TableRow>
                  </>
                ))}
            </TableBody>
          </Table>
        </div>
      </Card>

       {/* 报告详情弹窗 */}
       <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto print:max-w-none print:max-h-none print:border-0 print:shadow-none">
          <DialogHeader>
            <DialogTitle>影像检查报告</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              {/* 患者信息 */}
              <div className="grid grid-cols-4 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">性别/年龄：</span>
                  <span className="text-slate-800">{selectedReport.gender}，{selectedReport.age}岁</span>
                </div>
                <div>
                  <span className="text-slate-400">检查号：</span>
                  <span className="text-slate-800 font-mono">{selectedReport.accessionNo}</span>
                </div>
                <div>
                  <span className="text-slate-400">科室：</span>
                  <span className="text-slate-800">{selectedReport.dept}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查设备：</span>
                  <span className="text-slate-800">{selectedReport.equipment}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查部位：</span>
                  <span className="text-slate-800">{selectedReport.bodyPart}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查时间：</span>
                  <span className="text-slate-800">{selectedReport.studyDate}</span>
                </div>
                <div>
                  <span className="text-slate-400">报告时间：</span>
                  <span className="text-slate-800">{selectedReport.reportDate}</span>
                </div>
              </div>

              {/* 检查项目 + 状态 */}
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-slate-400">检查项目：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.studyType}</span>
                </div>
                {getStatusBadge(selectedReport.status)}
              </div>

              {/* 退回原因 */}
              {selectedReport.status === 'rejected' && selectedReport.rejectReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-medium text-red-700 flex items-center gap-1 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    退回原因
                  </div>
                  <p className="text-sm text-red-600">{selectedReport.rejectReason}</p>
                </div>
              )}

              {/* 影像所见 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">
                  影像所见
                </h4>
                {isEditing ? (
                  <Textarea
                    value={editFinding}
                    onChange={(e) => setEditFinding(e.target.value)}
                    className="min-h-[160px] text-sm leading-relaxed resize-y"
                  />
                ) : (
                  <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.finding}
                  </div>
                )}
              </div>

              {/* 诊断印象 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-red-500 pl-2">
                  影像诊断
                </h4>
                {isEditing ? (
                  <Textarea
                    value={editImpression}
                    onChange={(e) => setEditImpression(e.target.value)}
                    className="min-h-[120px] text-sm leading-relaxed resize-y bg-amber-50/50 border-amber-200"
                  />
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.impression}
                  </div>
                )}
              </div>

              {/* 签名 */}
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-sm">
                <div>
                  <span className="text-slate-400">报告医师：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.reporter}</span>
                </div>
                <div>
                  <span className="text-slate-400">审核医师：</span>
                  <span className="text-slate-800 font-medium">
                    {selectedReport.status === 'approved' ? selectedReport.reviewer : '待审核'}
                  </span>
                </div>
                <div className="text-right">{getStatusBadge(selectedReport.status)}</div>
              </div>
            </div>
          )}
           <DialogFooter>
             <div className="mr-auto flex gap-2">
               <Button variant="outline" onClick={handlePrint}>
                 <Printer className="w-4 h-4 mr-1" />
                 打印
               </Button>
               <Button variant="outline" onClick={handleDownload}>
                 <Download className="w-4 h-4 mr-1" />
                 下载
               </Button>
             </div>
             {!isEditing && selectedReport?.status === 'rejected' && (
               <Button variant="default" onClick={() => { handleSubmitReview(selectedReport.id); }}>
                 <Send className="w-4 h-4 mr-1" />
                 提交审核
               </Button>
             )}
             {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancelEdit}>
                  <X className="w-4 h-4 mr-1" />
                  取消
                </Button>
                <Button variant="default" onClick={handleSaveEdit}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              </>
            ) : (
              <>
                {selectedReport && (selectedReport.status === 'pending' || selectedReport.status === 'draft' || selectedReport.status === 'rejected') && (
                  <Button variant="outline" onClick={handleEdit}>
                    <Edit className="w-4 h-4 mr-1" />
                    编辑报告
                  </Button>
                )}
                {selectedReport?.status === 'pending' && (
                  <>
                    <Button variant="destructive" onClick={() => setShowRejectDialog(true)}>
                      <XCircle className="w-4 h-4 mr-1" />
                      退回修改
                    </Button>
                    <Button variant="default" onClick={handleApprove}>
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      审核通过
                    </Button>
                  </>
                )}
                {selectedReport?.status !== 'pending' && selectedReport?.status !== 'draft' && selectedReport?.status !== 'rejected' && (
                  <Button variant="default" onClick={() => setShowDetail(false)}>关闭</Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
             <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setDeleteTargetId(null); }}>取消</Button>
             <Button variant="destructive" onClick={handleDelete}>
               <Trash2 className="w-4 h-4 mr-1" />
               确认删除
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 新增报告 Dialog */}
       <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>新增影像报告</DialogTitle>
             <DialogDescription>请填写患者基本信息</DialogDescription>
           </DialogHeader>
           <div className="space-y-3 py-2">
             <div className="space-y-1.5">
               <Label htmlFor="new-pacs-patient">患者姓名 <span className="text-red-500">*</span></Label>
               <Input id="new-pacs-patient" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} placeholder="请输入姓名" />
             </div>
             <div className="grid grid-cols-2 gap-3">
               <div className="space-y-1.5">
                 <Label htmlFor="new-pacs-dept">科室</Label>
                 <Input id="new-pacs-dept" value={newDept} onChange={(e) => setNewDept(e.target.value)} placeholder="如：呼吸内科" />
               </div>
               <div className="space-y-1.5">
                 <Label htmlFor="new-pacs-modality">检查类型</Label>
                 <Select value={newModality} onValueChange={setNewModality}>
                   <SelectTrigger id="new-pacs-modality" className="h-9">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="CT">CT</SelectItem>
                     <SelectItem value="MRI">MRI</SelectItem>
                     <SelectItem value="DR">DR/X光</SelectItem>
                     <SelectItem value="US">超声</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
             </div>
             <div className="space-y-1.5">
               <Label htmlFor="new-pacs-bodypart">检查部位</Label>
               <Input id="new-pacs-bodypart" value={newBodyPart} onChange={(e) => setNewBodyPart(e.target.value)} placeholder="如：胸部" />
             </div>
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => { setShowNewDialog(false); setNewPatientName(''); setNewDept(''); setNewBodyPart(''); }}>取消</Button>
             <Button variant="default" onClick={handleCreateReport}>
               <Plus className="w-4 h-4 mr-1" />
               创建报告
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
            <Label htmlFor="pacs-reject-reason">退回原因 <span className="text-red-500">*</span></Label>
            <Textarea
              id="pacs-reject-reason"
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
