import { useState } from 'react';
import { Users, Search, Eye, Edit, Download, AlertTriangle, Heart, Activity, Thermometer, Plus, Trash2, UserPlus, BedDouble } from 'lucide-react';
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
} from '@client/src/components/ui/dialog';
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
import { Label } from '@client/src/components/ui/label';
import { DoctorSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import { useIcuStorage } from './hooks/useIcuStorage';

interface IcuPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  bed: string;
  diagnosis: string;
  severity: string;
  vent: boolean;
  days: number;
  doctorId: string;
  doctorName: string;
  sofaScore: number;
  status: string;
  admitTime: string;
}

export default function IcuPatientOverviewPage() {
  const [patients, setPatients] = useIcuStorage<IcuPatient[]>('icu_patients', []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ventFilter, setVentFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IcuPatient | null>(null);

  const [form, setForm] = useState({
    name: '',
    gender: '男',
    age: '',
    bed: '',
    diagnosis: '',
    severity: '危重',
    vent: false,
    days: 0,
    doctorId: '',
    doctorName: '',
    sofaScore: 0,
    status: 'critical',
  });

  const filtered = patients.filter((p) => {
    const matchKw = p.name.includes(search) || p.bed.includes(search) || p.diagnosis.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchVent = ventFilter === 'all' || (ventFilter === 'yes' ? p.vent : !p.vent);
    return matchKw && matchStatus && matchVent;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      stable: { label: '稳定', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.stable;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getSofaColor = (score: number) => {
    if (score >= 12) return 'text-red-600 font-bold';
    if (score >= 8) return 'text-amber-600 font-medium';
    return 'text-emerald-600';
  };

  const handleView = (p: IcuPatient) => toast.info(`查看 ${p.name} 的详细信息`);
  const handleEdit = (p: IcuPatient) => {
    setForm({
      name: p.name, gender: p.gender, age: String(p.age), bed: p.bed,
      diagnosis: p.diagnosis, severity: p.severity, vent: p.vent, days: p.days,
      doctorId: p.doctorId, doctorName: p.doctorName, sofaScore: p.sofaScore, status: p.status,
    });
    setShowAddDialog(true);
  };
  const handleExport = () => toast.success('ICU患者一览已导出');

  const handleSubmit = () => {
    if (!form.name || !form.bed) {
      toast.error('请填写姓名和床号');
      return;
    }
    if (!form.doctorId) {
      toast.error('请选择主管医生');
      return;
    }
    const now = new Date();
    const admitTimeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newPatient: IcuPatient = {
      id: `pat_${Date.now()}`,
      name: form.name,
      gender: form.gender,
      age: Number(form.age) || 0,
      bed: form.bed,
      diagnosis: form.diagnosis,
      severity: form.severity,
      vent: form.vent,
      days: Number(form.days) || 0,
      doctorId: form.doctorId,
      doctorName: form.doctorName,
      sofaScore: Number(form.sofaScore) || 0,
      status: form.status,
      admitTime: admitTimeStr,
    };
    setPatients((prev) => [...prev, newPatient]);
    setShowAddDialog(false);
    resetForm();
    toast.success('患者已添加');
  };

  const resetForm = () => {
    setForm({
      name: '', gender: '男', age: '', bed: '', diagnosis: '',
      severity: '危重', vent: false, days: 0, doctorId: '', doctorName: '',
      sofaScore: 0, status: 'critical',
    });
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setPatients((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`已删除患者 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === 'critical').length,
    vent: patients.filter((p) => p.vent).length,
    avgDays: patients.length > 0 ? Math.round(patients.reduce((s, p) => s + p.days, 0) / patients.length) : 0,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 患者一览</h1>
            <p className="text-sm text-slate-500">重症监护患者总览</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setShowAddDialog(true); }}>
            <UserPlus className="w-4 h-4 mr-1" /> 入科登记
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Users className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">在院患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500">危重患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Activity className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{stats.vent}</div><div className="text-xs text-slate-500">机械通气</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Thermometer className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.avgDays}天</div><div className="text-xs text-slate-500">平均住院</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索姓名/床号/诊断" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="病情" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="stable">稳定</SelectItem>
            </SelectContent>
          </Select>
          <Select value={ventFilter} onValueChange={setVentFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="呼吸机" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="yes">已上机</SelectItem>
              <SelectItem value="no">未上机</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            患者列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <BedDouble className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>{patients.length === 0 ? '暂无患者，点击"入科登记"开始录入' : '暂无符合条件的患者'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>床号</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>性别年龄</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead>病情分级</TableHead>
                  <TableHead>机械通气</TableHead>
                  <TableHead>ICU天数</TableHead>
                  <TableHead>SOFA评分</TableHead>
                  <TableHead>主管医生</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id} className="hover:bg-slate-50">
                    <TableCell className="text-sm font-mono text-slate-700">{p.bed}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{p.name}</TableCell>
                    <TableCell className="text-sm text-slate-600">{p.gender} / {p.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-700 max-w-[180px] truncate" title={p.diagnosis}>{p.diagnosis}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${p.severity === '危重' ? 'text-red-600 border-red-300' : 'text-amber-600 border-amber-300'}`}>
                        {p.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {p.vent ? <Badge className="text-xs bg-purple-100 text-purple-700">已上机</Badge> : <span className="text-sm text-slate-500">否</span>}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{p.days}天</TableCell>
                    <TableCell className={getSofaColor(p.sofaScore)}>{p.sofaScore}分</TableCell>
                    <TableCell className="text-sm text-slate-600">{p.doctorName || '未分配'}</TableCell>
                    <TableCell>{getStatusBadge(p.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(p)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(p)} aria-label="删除">
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 入科登记弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { if (!o) setShowAddDialog(false); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>入科登记</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">姓名</Label>
                <Input className="h-9 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">床号</Label>
                <Input className="h-9 text-sm" value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">年龄</Label>
                <Input className="h-9 text-sm" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">诊断</Label>
              <Input className="h-9 text-sm" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">病情分级</Label>
                <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="危重">危重</SelectItem>
                    <SelectItem value="病重">病重</SelectItem>
                    <SelectItem value="平稳">平稳</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">状态</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">危重</SelectItem>
                    <SelectItem value="stable">稳定</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">入科天数</Label>
                <Input className="h-9 text-sm" type="number" value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">SOFA评分</Label>
                <Input className="h-9 text-sm" type="number" value={form.sofaScore} onChange={(e) => setForm({ ...form, sofaScore: Number(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">主管医生</Label>
              <DoctorSelect
                value={form.doctorId}
                onChange={(doctor: Doctor) => {
                  setForm({ ...form, doctorId: doctor.id, doctorName: doctor.name });
                }}
                placeholder="请选择主管医生"
                allowCreate={true}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.vent}
                onChange={(e) => setForm({ ...form, vent: e.target.checked })}
                className="rounded"
              />
              机械通气中
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除患者</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除患者 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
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
