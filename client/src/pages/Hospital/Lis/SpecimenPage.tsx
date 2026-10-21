import { useState } from 'react';
import {
  FlaskConical,
  Search,
  Plus,
  QrCode,
  User,
  CheckCircle,
  Clock,
  AlertCircle,
  Scan,
  RefreshCw,
  Trash2,
  Filter,
  Download,
  Eye,
  Edit,
  XCircle,
  PackageCheck,
} from 'lucide-react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

interface Specimen {
  id: string;
  barcode: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  items: string;
  type: string;
  collectTime: string;
  collector: string;
  status: 'collected' | 'received' | 'testing' | 'completed' | 'urgent' | 'rejected';
  receivedAt: string;
}

const INITIAL_SPECIMENS: Specimen[] = [
  { id: 'S20240115001', barcode: 'B20240115001', patientName: '张明', patientId: 'P001', gender: '男', age: 52, dept: '心内科', items: '血常规、生化全项、凝血', type: '静脉血', collectTime: '2024-01-15 08:30', collector: '王护士', status: 'received', receivedAt: '2024-01-15 09:00' },
  { id: 'S20240115002', barcode: 'B20240115002', patientName: '李华', patientId: 'P002', gender: '女', age: 35, dept: '呼吸内科', items: '血常规、CRP、降钙素原', type: '静脉血', collectTime: '2024-01-15 09:15', collector: '李护士', status: 'collected', receivedAt: '' },
  { id: 'S20240115003', barcode: 'B20240115003', patientName: '王芳', patientId: 'P003', gender: '女', age: 68, dept: '神经内科', items: '凝血功能、D二聚体', type: '静脉血', collectTime: '2024-01-15 07:45', collector: '张护士', status: 'testing', receivedAt: '2024-01-15 08:15' },
  { id: 'S20240115004', barcode: 'B20240115004', patientName: '赵强', patientId: 'P004', gender: '男', age: 45, dept: '消化内科', items: '肝功能、乙肝五项', type: '静脉血', collectTime: '2024-01-15 08:00', collector: '王护士', status: 'received', receivedAt: '2024-01-15 08:45' },
  { id: 'S20240115005', barcode: 'B20240115005', patientName: '陈静', patientId: 'P005', gender: '女', age: 28, dept: '妇产科', items: '尿常规、尿HCG', type: '尿液', collectTime: '2024-01-15 09:30', collector: '李护士', status: 'collected', receivedAt: '' },
  { id: 'S20240115006', barcode: 'B20240115006', patientName: '周军', patientId: 'P006', gender: '男', age: 60, dept: '骨科', items: '血常规、血沉、CRP', type: '静脉血', collectTime: '2024-01-15 07:30', collector: '张护士', status: 'completed', receivedAt: '2024-01-15 08:00' },
  { id: 'S20240115007', barcode: 'B20240115007', patientName: '吴敏', patientId: 'P007', gender: '女', age: 50, dept: '内分泌科', items: '血糖、糖化血红蛋白、胰岛素', type: '静脉血', collectTime: '2024-01-15 07:00', collector: '王护士', status: 'completed', receivedAt: '2024-01-15 07:30' },
  { id: 'S20240115008', barcode: 'B20240115008', patientName: '孙伟', patientId: 'P008', gender: '男', age: 42, dept: '急诊科', items: '急诊生化、心肌酶、血气', type: '动脉血', collectTime: '2024-01-15 10:00', collector: '急诊护士', status: 'urgent', receivedAt: '2024-01-15 10:15' },
];

export default function SpecimenPage() {
  const [specimens, setSpecimens] = useState<Specimen[]>(INITIAL_SPECIMENS);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showRegister, setShowRegister] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentSpecimen, setCurrentSpecimen] = useState<Specimen | null>(null);
  const [editForm, setEditForm] = useState<Partial<Specimen>>({});

  const filtered = specimens.filter((s) => {
    const matchKw =
      s.patientName.includes(searchKeyword) ||
      s.barcode.includes(searchKeyword) ||
      s.patientId.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      collected: { label: '已采集', className: 'bg-blue-100 text-blue-700' },
      received: { label: '已签收', className: 'bg-amber-100 text-amber-700' },
      testing: { label: '检测中', className: 'bg-purple-100 text-purple-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
      urgent: { label: '急诊', className: 'bg-red-100 text-red-700' },
      rejected: { label: '已退回', className: 'bg-slate-100 text-slate-700' },
    };
    const s = map[status] || map.collected;
    return <Badge variant="outline" className={`text-xs border-0 ${s.className}`}>{s.label}</Badge>;
  };

  const statusCounts = {
    all: specimens.length,
    collected: specimens.filter((s) => s.status === 'collected').length,
    received: specimens.filter((s) => s.status === 'received').length,
    testing: specimens.filter((s) => s.status === 'testing').length,
    completed: specimens.filter((s) => s.status === 'completed').length,
    urgent: specimens.filter((s) => s.status === 'urgent').length,
  };

  const handleView = (specimen: Specimen) => {
    setCurrentSpecimen(specimen);
    setShowViewDialog(true);
  };

  const handleEdit = (specimen: Specimen) => {
    setCurrentSpecimen(specimen);
    setEditForm({ ...specimen });
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!currentSpecimen) return;
    setSpecimens((prev) =>
      prev.map((s) => (s.id === currentSpecimen.id ? { ...s, ...editForm } as Specimen : s))
    );
    setShowEditDialog(false);
    toast.success('标本信息已更新');
  };

  const handleDelete = (specimen: Specimen) => {
    setCurrentSpecimen(specimen);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (!currentSpecimen) return;
    setSpecimens((prev) => prev.filter((s) => s.id !== currentSpecimen.id));
    setShowDeleteDialog(false);
    toast.success('标本记录已删除');
  };

  const handleReceive = (specimen: Specimen) => {
    setSpecimens((prev) =>
      prev.map((s) =>
        s.id === specimen.id
          ? { ...s, status: 'received' as const, receivedAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-') }
          : s
      )
    );
    toast.success(`标本 ${specimen.barcode} 已签收`);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">标本登记</h1>
            <p className="text-sm text-slate-500">标本采集登记 · 扫码签收 · 标本管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowScanner(true)}>
            <Scan className="w-4 h-4 mr-1" />
            扫码签收
          </Button>
          <Button variant="default" size="sm" onClick={() => setShowRegister(true)}>
            <Plus className="w-4 h-4 mr-1" />
            手工登记
          </Button>
        </div>
      </div>

      {/* 状态快速筛选 */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
        {[
          { key: 'all', label: '全部', count: statusCounts.all, color: 'text-slate-700' },
          { key: 'collected', label: '已采集', count: statusCounts.collected, color: 'text-blue-600' },
          { key: 'received', label: '已签收', count: statusCounts.received, color: 'text-amber-600' },
          { key: 'testing', label: '检测中', count: statusCounts.testing, color: 'text-purple-600' },
          { key: 'completed', label: '已完成', count: statusCounts.completed, color: 'text-emerald-600' },
          { key: 'urgent', label: '急诊', count: statusCounts.urgent, color: 'text-red-600' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setStatusFilter(item.key)}
            className={`p-3 rounded-lg border transition-colors ${
              statusFilter === item.key
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className={`text-2xl font-bold ${item.color}`}>{item.count}</div>
            <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
          </button>
        ))}
      </div>

      {/* 搜索筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索标本编号/条形码/患者姓名/ID"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select defaultValue="all">
            <SelectTrigger className="w-36 h-9 text-sm">
              <SelectValue placeholder="全部科室" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              <SelectItem value="heart">心内科</SelectItem>
              <SelectItem value="resp">呼吸内科</SelectItem>
              <SelectItem value="neuro">神经内科</SelectItem>
              <SelectItem value="gi">消化内科</SelectItem>
              <SelectItem value="emergency">急诊科</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all-type">
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-type">全部类型</SelectItem>
              <SelectItem value="venous">静脉血</SelectItem>
              <SelectItem value="arterial">动脉血</SelectItem>
              <SelectItem value="urine">尿液</SelectItem>
              <SelectItem value="stool">粪便</SelectItem>
              <SelectItem value="sputum">痰液</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <RefreshCw className="w-4 h-4 mr-1" />
            刷新
          </Button>
          <Button variant="outline" size="sm" className="h-9">
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </CardContent>
      </Card>

      {/* 标本列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            标本列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>条形码</TableHead>
                <TableHead>患者信息</TableHead>
                <TableHead>检验项目</TableHead>
                <TableHead>标本类型</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>采集时间</TableHead>
                <TableHead>签收时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sample) => (
                <TableRow key={sample.id} className="hover:bg-slate-50 bg-white">
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-1">
                      <QrCode className="w-4 h-4 text-slate-400" />
                      {sample.barcode}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{sample.patientName}</div>
                        <div className="text-xs text-slate-400">{sample.gender} · {sample.age}岁 · {sample.patientId}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.items}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.type}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.collectTime}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.receivedAt || '-'}</TableCell>
                  <TableCell>{getStatusBadge(sample.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(sample)}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => handleEdit(sample)}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(sample)}
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        删除
                      </Button>
                      {sample.status === 'collected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => handleReceive(sample)}
                        >
                          <PackageCheck className="w-3 h-3 mr-1" />
                          签收
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 查看详情 Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>标本详情</DialogTitle>
          </DialogHeader>
          {currentSpecimen && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">条形码：</span>
                  <span className="font-mono text-slate-800">{currentSpecimen.barcode}</span>
                </div>
                <div>
                  <span className="text-slate-400">状态：</span>
                  {getStatusBadge(currentSpecimen.status)}
                </div>
                <div>
                  <span className="text-slate-400">患者姓名：</span>
                  <span className="text-slate-800 font-medium">{currentSpecimen.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">患者ID：</span>
                  <span className="text-slate-800">{currentSpecimen.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-400">性别：</span>
                  <span className="text-slate-800">{currentSpecimen.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400">年龄：</span>
                  <span className="text-slate-800">{currentSpecimen.age} 岁</span>
                </div>
                <div>
                  <span className="text-slate-400">申请科室：</span>
                  <span className="text-slate-800">{currentSpecimen.dept}</span>
                </div>
                <div>
                  <span className="text-slate-400">标本类型：</span>
                  <span className="text-slate-800">{currentSpecimen.type}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">检验项目：</span>
                  <span className="text-slate-800">{currentSpecimen.items}</span>
                </div>
                <div>
                  <span className="text-slate-400">采集护士：</span>
                  <span className="text-slate-800">{currentSpecimen.collector}</span>
                </div>
                <div>
                  <span className="text-slate-400">采集时间：</span>
                  <span className="text-slate-800">{currentSpecimen.collectTime}</span>
                </div>
                <div>
                  <span className="text-slate-400">签收时间：</span>
                  <span className="text-slate-800">{currentSpecimen.receivedAt || '-'}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑 Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>编辑标本信息</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label>患者姓名</Label>
              <Input
                value={editForm.patientName || ''}
                onChange={(e) => setEditForm({ ...editForm, patientName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>患者ID</Label>
              <Input
                value={editForm.patientId || ''}
                onChange={(e) => setEditForm({ ...editForm, patientId: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>性别</Label>
              <Select
                value={editForm.gender || '男'}
                onValueChange={(v) => setEditForm({ ...editForm, gender: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>年龄</Label>
              <Input
                type="number"
                value={editForm.age || ''}
                onChange={(e) => setEditForm({ ...editForm, age: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>申请科室</Label>
              <Select
                value={editForm.dept || '心内科'}
                onValueChange={(v) => setEditForm({ ...editForm, dept: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="心内科">心内科</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                  <SelectItem value="神经内科">神经内科</SelectItem>
                  <SelectItem value="消化内科">消化内科</SelectItem>
                  <SelectItem value="急诊科">急诊科</SelectItem>
                  <SelectItem value="骨科">骨科</SelectItem>
                  <SelectItem value="内分泌科">内分泌科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>标本类型</Label>
              <Select
                value={editForm.type || '静脉血'}
                onValueChange={(v) => setEditForm({ ...editForm, type: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="静脉血">静脉血</SelectItem>
                  <SelectItem value="动脉血">动脉血</SelectItem>
                  <SelectItem value="尿液">尿液</SelectItem>
                  <SelectItem value="粪便">粪便</SelectItem>
                  <SelectItem value="痰液">痰液</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label>检验项目</Label>
              <Input
                value={editForm.items || ''}
                onChange={(e) => setEditForm({ ...editForm, items: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>采集护士</Label>
              <Input
                value={editForm.collector || ''}
                onChange={(e) => setEditForm({ ...editForm, collector: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>采集时间</Label>
              <Input
                value={editForm.collectTime || ''}
                onChange={(e) => setEditForm({ ...editForm, collectTime: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleSaveEdit}>
              <CheckCircle className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除该标本记录吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          {currentSpecimen && (
            <div className="py-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <div className="font-medium">{currentSpecimen.patientName} - {currentSpecimen.items}</div>
              <div className="text-xs mt-1">条形码：{currentSpecimen.barcode}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 手工登记弹窗 */}
      <Dialog open={showRegister} onOpenChange={setShowRegister}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>手工标本登记</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>患者姓名 <span className="text-red-500">*</span></Label>
              <Input placeholder="请输入患者姓名" />
            </div>
            <div className="space-y-2">
              <Label>患者ID</Label>
              <Input placeholder="自动生成或输入" />
            </div>
            <div className="space-y-2">
              <Label>性别</Label>
              <Select defaultValue="male">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>年龄</Label>
              <Input placeholder="岁" />
            </div>
            <div className="space-y-2">
              <Label>申请科室 <span className="text-red-500">*</span></Label>
              <Select defaultValue="cardiology">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cardiology">心内科</SelectItem>
                  <SelectItem value="respiratory">呼吸内科</SelectItem>
                  <SelectItem value="neurology">神经内科</SelectItem>
                  <SelectItem value="gi">消化内科</SelectItem>
                  <SelectItem value="emergency">急诊科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>标本类型</Label>
              <Select defaultValue="venous">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="venous">静脉血</SelectItem>
                  <SelectItem value="arterial">动脉血</SelectItem>
                  <SelectItem value="urine">尿液</SelectItem>
                  <SelectItem value="stool">粪便</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label>检验项目 <span className="text-red-500">*</span></Label>
              <Input placeholder="请输入或选择检验项目" />
            </div>
            <div className="space-y-2">
              <Label>采集护士</Label>
              <Input defaultValue="当前用户" />
            </div>
            <div className="space-y-2">
              <Label>采集时间</Label>
              <Input defaultValue="2024-01-15 14:30" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRegister(false)}>取消</Button>
            <Button onClick={() => { setShowRegister(false); toast.success('标本登记成功'); }}>
              <CheckCircle className="w-4 h-4 mr-1" />
              确认登记
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 扫码签收弹窗 */}
      <Dialog open={showScanner} onOpenChange={setShowScanner}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>扫码签收标本</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-slate-900 rounded-lg p-8 flex items-center justify-center mb-4">
              <div className="text-center text-white">
                <Scan className="w-16 h-16 mx-auto mb-2 text-blue-400" />
                <p className="text-sm text-slate-300">请将标本条形码对准扫描区域</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>或手动输入条形码</Label>
              <Input placeholder="请输入标本条形码" autoFocus />
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                扫描成功后自动签收，可连续扫描
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScanner(false)}>关闭</Button>
            <Button onClick={() => { setShowScanner(false); toast.success('标本签收成功'); }}>
              <CheckCircle className="w-4 h-4 mr-1" />
              确认签收
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
