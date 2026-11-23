import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import { Users, Search, Plus, Eye, Edit, Trash2, Filter, Download, BedDouble } from 'lucide-react';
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

import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';

interface NisPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  bed: string;
  diagnosis: string;
  level: string;
  status: string;
  nurse: string;
  admitDate: string;
}

const DEPARTMENTS = DEPARTMENT_NAMES;

const seedByDept: Record<string, NisPatient[]> = {};

export default function NisPatientListPage() {
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<NisPatient | null>(null);
  const [patients, setPatients] = useState<NisPatient[]>(seedByDept[DEPARTMENTS[0]] || []);

  const handleDeptChange = (dept: string) => {
    setDepartment(dept);
    setPatients(seedByDept[dept] || []);
    toast.info(`已切换到 ${dept}`);
  };

  const filtered = patients.filter((p) => {
    const matchKw = p.name.includes(search) || p.bed.includes(search) || p.id.includes(search);
    const matchLevel = levelFilter === 'all' || p.level === levelFilter;
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchKw && matchLevel && matchStatus;
  });

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '特级护理': 'bg-red-100 text-red-700 border-red-200',
      '一级护理': 'bg-orange-100 text-orange-700 border-orange-200',
      '二级护理': 'bg-amber-100 text-amber-700 border-amber-200',
      '三级护理': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
    return <Badge variant="outline" className={`text-xs ${map[level] || ''}`}>{level}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      '住院': 'bg-blue-100 text-blue-700',
      '危重': 'bg-red-100 text-red-700',
      '出院': 'bg-slate-100 text-slate-600',
    };
    return <Badge className={`text-xs ${map[status] || ''}`}>{status}</Badge>;
  };

  const handleView = (p: NisPatient) => {
    toast.info(`查看患者 ${p.name} 的详细信息`);
  };

  const handleEdit = (p: NisPatient) => {
    toast.success(`正在编辑患者 ${p.name} 的护理信息`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setPatients((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`已删除患者 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const handleAdd = () => {
    toast.success('打开新增患者表单');
  };

  const handleExport = () => {
    const headers = ['住院号', '姓名', '性别', '年龄', '床号', '诊断', '护理级别', '状态', '责任护士', '入院日期'];
    const rows = filtered.map((p) => [
      p.id,
      p.name,
      p.gender,
      formatAge(p.age),
      p.bed,
      p.diagnosis,
      p.level,
      p.status,
      p.nurse,
      p.admitDate,
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `患者列表_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('患者列表已导出');
  };

  const handleAdvancedFilter = () => {
    toast.info('高级筛选功能开发中');
  };

  const stats = {
    total: patients.length,
    critical: patients.filter((p) => p.status === '危重').length,
    inpatient: patients.filter((p) => p.status === '住院').length,
    discharged: patients.filter((p) => p.status === '出院').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">患者管理</h1>
            <p className="text-sm text-slate-500">病区患者列表 · 护理信息维护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增患者
          </Button>
        </div>
      </div>

      {/* 科室选择 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <span className="text-sm text-slate-500 flex items-center gap-1">
            <BedDouble className="w-4 h-4" /> 当前科室：
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DEPARTMENTS.map((dept) => (
              <Button
                key={dept}
                variant={department === dept ? 'default' : 'outline'}
                size="sm"
                className="h-8 text-xs"
                onClick={() => handleDeptChange(dept)}
              >
                {dept}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.total}</div>
                <div className="text-xs text-slate-500">患者总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.critical}</div>
                <div className="text-xs text-slate-500">危重患者</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.inpatient}</div>
                <div className="text-xs text-slate-500">在院患者</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.discharged}</div>
                <div className="text-xs text-slate-500">已出院</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索姓名/床号/住院号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="护理级别" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部级别</SelectItem>
              <SelectItem value="特级护理">特级护理</SelectItem>
              <SelectItem value="一级护理">一级护理</SelectItem>
              <SelectItem value="二级护理">二级护理</SelectItem>
              <SelectItem value="三级护理">三级护理</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="住院">住院</SelectItem>
              <SelectItem value="危重">危重</SelectItem>
              <SelectItem value="出院">出院</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9" onClick={handleAdvancedFilter}>
            <Filter className="w-4 h-4 mr-1" /> 高级筛选
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            患者列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>住院号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead>护理级别</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>责任护士</TableHead>
                <TableHead>入院日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{p.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{p.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.gender}</TableCell>
                  <TableCell className="text-sm text-slate-600">{formatAge(p.age)}</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.bed}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.diagnosis}</TableCell>
                  <TableCell>{getLevelBadge(p.level)}</TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.nurse}</TableCell>
                  <TableCell className="text-sm text-slate-500">{p.admitDate}</TableCell>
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
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除患者</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除患者 <span className="font-medium text-slate-800">{deleteTarget?.name}</span>（{deleteTarget?.id}）吗？此操作不可撤销。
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
