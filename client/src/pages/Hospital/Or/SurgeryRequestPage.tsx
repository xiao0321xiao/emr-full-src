import { useState } from 'react';
import { ClipboardList, Plus, Search, Eye, Edit, Trash2, Download, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';

const MOCK_REQUESTS = [
  { id: 'SS202401001', patient: '张大爷', gender: '男', age: 72, dept: '心内科', surgery: '冠脉搭桥术', level: '三级', date: '2024-01-16', doctor: '王主任', status: 'approved', urgency: 'normal' },
  { id: 'SS202401002', patient: '李阿姨', gender: '女', age: 65, dept: '普外科', surgery: '胆囊切除术', level: '二级', date: '2024-01-16', doctor: '李主任', status: 'pending', urgency: 'urgent' },
  { id: 'SS202401003', patient: '王大爷', gender: '男', age: 78, dept: '心外科', surgery: '主动脉瓣置换术', level: '四级', date: '2024-01-17', doctor: '刘主任', status: 'pending', urgency: 'urgent' },
  { id: 'SS202401004', patient: '赵阿姨', gender: '女', age: 58, dept: '骨科', surgery: '人工髋关节置换术', level: '三级', date: '2024-01-17', doctor: '陈主任', status: 'approved', urgency: 'normal' },
  { id: 'SS202401005', patient: '刘大爷', gender: '男', age: 68, dept: '神经外科', surgery: '颅内肿瘤切除术', level: '四级', date: '2024-01-18', doctor: '赵主任', status: 'rejected', urgency: 'normal' },
  { id: 'SS202401006', patient: '孙大爷', gender: '男', age: 70, dept: '泌尿外科', surgery: '前列腺电切术', level: '二级', date: '2024-01-15', doctor: '钱主任', status: 'approved', urgency: 'normal' },
  { id: 'SS202401007', patient: '周阿姨', gender: '女', age: 55, dept: '妇产科', surgery: '子宫切除术', level: '三级', date: '2024-01-18', doctor: '孙主任', status: 'pending', urgency: 'normal' },
  { id: 'SS202401008', patient: '吴大爷', gender: '男', age: 75, dept: '胸外科', surgery: '肺叶切除术', level: '四级', date: '2024-01-19', doctor: '周主任', status: 'pending', urgency: 'urgent' },
];

export default function SurgeryRequestPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_REQUESTS[0] | null>(null);

  const filtered = requests.filter((r) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search) || r.surgery.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchLevel = levelFilter === 'all' || r.level === levelFilter;
    return matchKw && matchStatus && matchLevel;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审批', className: 'bg-amber-100 text-amber-700' },
      approved: { label: '已批准', className: 'bg-emerald-100 text-emerald-700' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '一级': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      '二级': 'bg-blue-100 text-blue-700 border-blue-200',
      '三级': 'bg-amber-100 text-amber-700 border-amber-200',
      '四级': 'bg-red-100 text-red-700 border-red-200',
    };
    return <Badge variant="outline" className={`text-xs ${map[level] || ''}`}>{level}手术</Badge>;
  };

  const handleAdd = () => toast.success('打开新增手术申请单');
  const handleView = (r: typeof MOCK_REQUESTS[0]) => toast.info(`查看手术申请：${r.patient} - ${r.surgery}`);
  const handleEdit = (r: typeof MOCK_REQUESTS[0]) => toast.success(`编辑手术申请：${r.patient}`);

  const handleApprove = (r: typeof MOCK_REQUESTS[0]) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'approved' } : item)));
    toast.success(`已批准 ${r.patient} 的手术申请`);
  };

  const handleReject = (r: typeof MOCK_REQUESTS[0]) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'rejected' } : item)));
    toast.error(`已驳回 ${r.patient} 的手术申请`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setRequests((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      toast.success(`已删除手术申请 ${deleteTarget.id}`);
      setDeleteTarget(null);
    }
  };

  const handleExport = () => toast.success('手术申请单已导出');

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术申请</h1>
            <p className="text-sm text-slate-500">手术申请单管理 · 审批流程</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增申请
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
            <div className="text-xs text-slate-500 mt-1">申请总数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
            <div className="text-xs text-slate-500 mt-1">待审批</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">{stats.approved}</div>
            <div className="text-xs text-slate-500 mt-1">已批准</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-xs text-slate-500 mt-1">已驳回</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/申请单号/手术名称" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待审批</SelectItem>
              <SelectItem value="approved">已批准</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
            </SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="手术级别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部级别</SelectItem>
              <SelectItem value="一级">一级</SelectItem>
              <SelectItem value="二级">二级</SelectItem>
              <SelectItem value="三级">三级</SelectItem>
              <SelectItem value="四级">四级</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            手术申请列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>申请单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>手术级别</TableHead>
                <TableHead>拟手术日期</TableHead>
                <TableHead>主刀医生</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.gender} / {r.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.surgery}</TableCell>
                  <TableCell>{getLevelBadge(r.level)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.doctor}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      {r.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleApprove(r)} aria-label="批准">
                            <Check size={14} className="text-emerald-600" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReject(r)} aria-label="驳回">
                            <X size={14} className="text-red-500" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(r)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除手术申请单 <span className="font-medium text-slate-800">{deleteTarget?.id}</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
