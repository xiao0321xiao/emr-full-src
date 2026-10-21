import { useState } from 'react';
import { Users, Search, Plus, Eye, Edit, Trash2, Download, UserPlus, UserMinus, Briefcase, Building } from 'lucide-react';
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

const MOCK_STAFF = [
  { id: 'EMP001', name: '张明', gender: '男', dept: '内科', position: '主任医师', level: '正高', phone: '13800138001', status: 'active', hireDate: '2010-03-15', age: 45 },
  { id: 'EMP002', name: '李华', gender: '女', dept: '外科', position: '副主任医师', level: '副高', phone: '13800138002', status: 'active', hireDate: '2012-07-01', age: 42 },
  { id: 'EMP003', name: '王芳', gender: '女', dept: '护理部', position: '主管护师', level: '中级', phone: '13800138003', status: 'active', hireDate: '2014-05-20', age: 35 },
  { id: 'EMP004', name: '赵强', gender: '男', dept: '骨科', position: '主治医师', level: '中级', phone: '13800138004', status: 'active', hireDate: '2016-08-10', age: 38 },
  { id: 'EMP005', name: '陈静', gender: '女', dept: '儿科', position: '住院医师', level: '初级', phone: '13800138005', status: 'active', hireDate: '2020-07-01', age: 30 },
  { id: 'EMP006', name: '刘伟', gender: '男', dept: '心内科', position: '主任医师', level: '正高', phone: '13800138006', status: 'active', hireDate: '2008-01-15', age: 50 },
  { id: 'EMP007', name: '杨梅', gender: '女', dept: '妇产科', position: '副主任医师', level: '副高', phone: '13800138007', status: 'leave', hireDate: '2013-09-01', age: 40 },
  { id: 'EMP008', name: '周杰', gender: '男', dept: '影像科', position: '主治医师', level: '中级', phone: '13800138008', status: 'active', hireDate: '2018-04-20', age: 36 },
  { id: 'EMP009', name: '吴敏', gender: '女', dept: '检验科', position: '主管检验师', level: '中级', phone: '13800138009', status: 'active', hireDate: '2015-11-10', age: 37 },
  { id: 'EMP010', name: '郑涛', gender: '男', dept: '急诊科', position: '副主任医师', level: '副高', phone: '13800138010', status: 'active', hireDate: '2011-06-15', age: 43 },
  { id: 'EMP011', name: '孙丽', gender: '女', dept: '皮肤科', position: '住院医师', level: '初级', phone: '13800138011', status: 'active', hireDate: '2021-09-01', age: 29 },
  { id: 'EMP012', name: '钱军', gender: '男', dept: '麻醉科', position: '主治医师', level: '中级', phone: '13800138012', status: 'resigned', hireDate: '2017-03-20', age: 39 },
];

export default function HrpStaffPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_STAFF[0] | null>(null);

  const filtered = staff.filter((s) => {
    const matchKw = s.name.includes(search) || s.id.includes(search) || s.phone.includes(search);
    const matchDept = deptFilter === 'all' || s.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchKw && matchDept && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '在职', className: 'bg-emerald-100 text-emerald-700' },
      leave: { label: '休假', className: 'bg-amber-100 text-amber-700' },
      resigned: { label: '离职', className: 'bg-slate-100 text-slate-700' },
    };
    const cfg = map[status] || map.active;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '正高': 'bg-red-100 text-red-700',
      '副高': 'bg-orange-100 text-orange-700',
      '中级': 'bg-blue-100 text-blue-700',
      '初级': 'bg-slate-100 text-slate-700',
    };
    return <Badge className={`text-xs ${map[level] || 'bg-slate-100 text-slate-700'}`}>{level}</Badge>;
  };

  const handleView = (s: typeof MOCK_STAFF[0]) => toast.info(`查看 ${s.name} 的档案详情`);
  const handleEdit = (s: typeof MOCK_STAFF[0]) => toast.success(`编辑 ${s.name} 的档案信息`);
  const handleAdd = () => toast.success('打开新增员工');
  const handleExport = () => toast.success('人员档案已导出');
  const handleImport = () => toast.success('人员批量导入已启动');

  const confirmDelete = () => {
    if (deleteTarget) {
      setStaff((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      toast.success(`已删除员工 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const depts = Array.from(new Set(staff.map((s) => s.dept)));
  const activeCount = staff.filter((s) => s.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">人员档案</h1>
            <p className="text-sm text-slate-500">员工信息管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleImport}>
            <UserPlus className="w-4 h-4 mr-1" /> 批量导入
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增员工
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Users className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{staff.length}</div><div className="text-xs text-slate-500">员工总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><UserPlus className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{activeCount}</div><div className="text-xs text-slate-500">在职人员</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><UserMinus className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{staff.filter((s) => s.status === 'leave').length}</div><div className="text-xs text-slate-500">休假人员</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Building className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{depts.length}</div><div className="text-xs text-slate-500">部门数量</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索姓名/工号/电话" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">在职</SelectItem>
              <SelectItem value="leave">休假</SelectItem>
              <SelectItem value="resigned">离职</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            人员列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>工号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别</TableHead>
                <TableHead>年龄</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职位</TableHead>
                <TableHead>职称级别</TableHead>
                <TableHead>联系电话</TableHead>
                <TableHead>入职日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{s.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.gender}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{s.position}</TableCell>
                  <TableCell>{getLevelBadge(s.level)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.phone}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.hireDate}</TableCell>
                  <TableCell>{getStatusBadge(s.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(s)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(s)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(s)} aria-label="删除">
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
            <AlertDialogTitle>确认删除员工</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除员工 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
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
