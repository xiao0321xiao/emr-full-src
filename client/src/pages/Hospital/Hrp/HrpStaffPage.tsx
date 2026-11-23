import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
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

interface StaffMember {
  id: string;
  name: string;
  gender: string;
  dept: string;
  position: string;
  level: string;
  phone: string;
  status: string;
  hireDate: string;
  age: number;
  role: 'doctor' | 'nurse' | 'technician' | 'admin';
  education: string;
}

const DOCTOR_DEPTS = [
  '心内科', '呼吸内科', '消化内科', '神经内科', '内分泌科', '肾内科',
  '血液科', '风湿免疫科', '普通外科', '骨科', '神经外科', '胸外科',
  '心血管外科', '泌尿外科', '妇产科', '儿科', '眼科', '耳鼻喉科',
  '口腔科', '皮肤科', '精神科', '心理科', '中医科', '康复医学科',
  '肿瘤科', '急诊科', '重症医学科', '麻醉科', '放射科', '超声科',
];

const NURSE_DEPTS = [
  '心内科一病区', '心内科二病区', '呼吸内科病区', '消化内科病区',
  '神经内科病区', '内分泌科病区', '肾内科病区', '血液科病区',
  '普外科一病区', '普外科二病区', '骨科一病区', '骨科二病区',
  '神经外科病区', '胸外科病区', '泌尿外科病区', '妇产科病区',
  '儿科病区', '眼科病区', '耳鼻喉科病区', '肿瘤科病区',
  '急诊科', 'ICU', '手术室', '门诊输液室', '消毒供应中心',
];

const TECH_DEPTS = [
  '检验科', '放射科', '超声科', '药剂科', '病理科', '心电图室',
  '内镜中心', '核医学科', '放疗科', '康复治疗科', '营养科', '输血科',
];

const ADMIN_DEPTS = [
  '院领导', '医务科', '护理部', '人事科', '财务科', '信息科',
  '院感科', '质控科', '设备科', '后勤保障部', '医保办', '门诊部',
];

const DOCTOR_POSITIONS = ['主任医师', '副主任医师', '主治医师', '住院医师'] as const;
const NURSE_POSITIONS = ['护士长', '主管护师', '护师', '护士'] as const;
const TECH_POSITIONS = ['主任技师', '副主任技师', '主管技师', '技师'] as const;
const ADMIN_POSITIONS = ['院长', '副院长', '科长', '科员', '主任', '副主任'] as const;

function loadStaff(): StaffMember[] {
  try {
    const raw = localStorage.getItem('hrp_staff_records');
    return raw ? (JSON.parse(raw) as StaffMember[]) : [];
  } catch {
    return [];
  }
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (ch === ',' && !quoted) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export default function HrpStaffPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [staff, setStaff] = useState<StaffMember[]>(() => loadStaff());
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<StaffMember>({
    id: '', name: '', gender: '男', age: 0, dept: '', position: '', level: '初级',
    phone: '', status: 'active', hireDate: new Date().toISOString().slice(0, 10),
    role: 'doctor', education: '本科',
  });

  useEffect(() => {
    localStorage.setItem('hrp_staff_records', JSON.stringify(staff));
  }, [staff]);

  const filtered = staff.filter((s) => {
    const kw = search.trim().toLowerCase();
    const matchKw = !kw ||
      s.name.toLowerCase().includes(kw) ||
      s.id.toLowerCase().includes(kw) ||
      s.phone.toLowerCase().includes(kw) ||
      s.dept.toLowerCase().includes(kw) ||
      s.position.toLowerCase().includes(kw) ||
      s.level.toLowerCase().includes(kw);
    const matchDept = deptFilter === 'all' || s.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchRole = roleFilter === 'all' || s.role === roleFilter;
    return matchKw && matchDept && matchStatus && matchRole;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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

  const handleView = (s: StaffMember) =>
    toast.info(`${s.name}（${s.id}）｜${roleLabel(s.role)} / ${s.dept} / ${s.position}｜${s.level}｜${s.education}｜${s.phone}｜入职 ${s.hireDate}｜${statusLabel(s.status)}`);
  const handleEdit = (s: StaffMember) => {
    setEditing(s);
    setForm(s);
    setDialogOpen(true);
  };
  const handleAdd = () => {
    setEditing(null);
    setForm({
      id: '', name: '', gender: '男', age: 0, dept: '', position: '', level: '初级',
      phone: '', status: 'active', hireDate: new Date().toISOString().slice(0, 10),
      role: 'doctor', education: '本科',
    });
    setDialogOpen(true);
  };
  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast.error('请填写员工姓名');
      return;
    }
    if (!form.dept.trim()) {
      toast.error('请填写所属科室/部门');
      return;
    }
    const record: StaffMember = {
      ...form,
      id: form.id.trim() || `EMP${Date.now()}`,
      name: form.name.trim(),
      dept: form.dept.trim(),
      position: form.position.trim(),
      phone: form.phone.trim(),
      age: Number(form.age) || 0,
    };
    if (editing) {
      setStaff((prev) => prev.map((s) => (s.id === editing.id ? record : s)));
      toast.success(`已更新 ${record.name} 的档案`);
    } else {
      setStaff((prev) => [record, ...prev]);
      toast.success(`已新增员工 ${record.name}`);
    }
    setDialogOpen(false);
  };
  const statusLabel = (s: string) => {
    const m: Record<string, string> = { active: '在职', leave: '休假', resigned: '离职' };
    return m[s] || s;
  };

  const roleLabel = (r: string) => {
    const m: Record<string, string> = { doctor: '医生', nurse: '护士', technician: '医技', admin: '行政' };
    return m[r] || r;
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('当前筛选结果为空，无可导出数据');
      return;
    }
    const headers = ['工号', '姓名', '性别', '年龄', '科室', '职位', '职称级别', '学历', '联系电话', '入职日期', '状态', '角色'];
    const rows = filtered.map((s) => [
      s.id, s.name, s.gender, formatAge(s.age), s.dept, s.position, s.level,
      s.education, s.phone, s.hireDate, statusLabel(s.status), roleLabel(s.role),
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `人员档案_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条人员档案`);
  };
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,text/csv';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const lines = String(reader.result || '')
            .replace(/^\uFEFF/, '')
            .split(/\r?\n/)
            .filter((line) => line.trim().length > 0);
          if (lines.length < 2) {
            toast.error('CSV 文件没有数据行');
            return;
          }
          const header = parseCsvLine(lines[0]);
          const findIdx = (names: string[]) => header.findIndex((h) => names.some((n) => h.includes(n)));
          const iId = findIdx(['工号']);
          const iName = findIdx(['姓名']);
          const iGender = findIdx(['性别']);
          const iAge = findIdx(['年龄']);
          const iDept = findIdx(['科室', '部门']);
          const iPosition = findIdx(['职位']);
          const iLevel = findIdx(['职称']);
          const iEducation = findIdx(['学历']);
          const iPhone = findIdx(['电话']);
          const iHire = findIdx(['入职']);
          const iStatus = findIdx(['状态']);
          const iRole = findIdx(['角色']);
          if (iName < 0 || iDept < 0) {
            toast.error('CSV 表头缺少「姓名」或「科室」列');
            return;
          }
          const roleMap: Record<string, StaffMember['role']> = {
            医生: 'doctor', 护士: 'nurse', 医技: 'technician', 行政: 'admin',
          };
          const statusMap: Record<string, string> = { 在职: 'active', 休假: 'leave', 离职: 'resigned' };
          const levelMap: Record<string, string> = { 正高: '正高', 副高: '副高', 中级: '中级', 初级: '初级' };
          const imported: StaffMember[] = [];
          for (const line of lines.slice(1)) {
            const cells = parseCsvLine(line);
            const name = cells[iName] || '';
            if (!name) continue;
            const roleText = iRole >= 0 ? cells[iRole] || '' : '';
            const statusText = iStatus >= 0 ? cells[iStatus] || '' : '';
            const levelText = iLevel >= 0 ? cells[iLevel] || '' : '';
            imported.push({
              id: (iId >= 0 && cells[iId]) || `EMP${Date.now()}${imported.length}`,
              name,
              gender: (iGender >= 0 && cells[iGender] === '女' ? '女' : '男'),
              age: iAge >= 0 ? Number(cells[iAge]) || 0 : 0,
              dept: cells[iDept] || '',
              position: iPosition >= 0 ? cells[iPosition] || '' : '',
              level: levelMap[levelText] || levelText || '初级',
              phone: iPhone >= 0 ? cells[iPhone] || '' : '',
              status: statusMap[statusText] || 'active',
              hireDate: iHire >= 0 && cells[iHire] ? cells[iHire] : new Date().toISOString().slice(0, 10),
              role: roleMap[roleText] || 'doctor',
              education: iEducation >= 0 ? cells[iEducation] || '本科' : '本科',
            });
          }
          if (imported.length === 0) {
            toast.error('未解析到有效员工数据');
            return;
          }
          setStaff((prev) => [...imported, ...prev]);
          toast.success(`已导入 ${imported.length} 名员工`);
        } catch {
          toast.error('导入失败，请检查 CSV 文件格式');
        }
      };
      reader.readAsText(file, 'utf-8');
    };
    input.click();
  };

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
            <Input placeholder="搜索姓名/工号/科室/职称/电话" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="角色" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部角色</SelectItem>
              <SelectItem value="doctor">医生</SelectItem>
              <SelectItem value="nurse">护士</SelectItem>
              <SelectItem value="technician">医技</SelectItem>
              <SelectItem value="admin">行政</SelectItem>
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
                <TableHead>学历</TableHead>
                <TableHead>联系电话</TableHead>
                <TableHead>入职日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{s.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.gender}</TableCell>
                  <TableCell className="text-sm text-slate-600">{formatAge(s.age)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{s.position}</TableCell>
                  <TableCell>{getLevelBadge(s.level)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.education}</TableCell>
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
              {paged.length === 0 && (
                <TableRow>
                  <TableCell colSpan={12} className="text-center py-8 text-sm text-slate-400">
                    暂无匹配的人员数据
                  </TableCell>
                </TableRow>
              )}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑员工档案' : '新增员工'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            <div className="space-y-1">
              <div className="text-slate-500">工号</div>
              <Input value={form.id} onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))} placeholder="留空自动生成" className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">姓名</div>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">性别</div>
              <Select value={form.gender} onValueChange={(v) => setForm((f) => ({ ...f, gender: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">年龄</div>
              <Input type="number" min={18} max={80} value={form.age || ''} onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) || 0 }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">科室/部门</div>
              <Input value={form.dept} onChange={(e) => setForm((f) => ({ ...f, dept: e.target.value }))} placeholder="如：心内科" className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">职位</div>
              <Input value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">职称级别</div>
              <Select value={form.level} onValueChange={(v) => setForm((f) => ({ ...f, level: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['正高', '副高', '中级', '初级'].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">学历</div>
              <Select value={form.education} onValueChange={(v) => setForm((f) => ({ ...f, education: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['博士', '硕士', '本科', '大专', '中专'].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">联系电话</div>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">入职日期</div>
              <Input type="date" value={form.hireDate} onChange={(e) => setForm((f) => ({ ...f, hireDate: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">状态</div>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">在职</SelectItem>
                  <SelectItem value="leave">休假</SelectItem>
                  <SelectItem value="resigned">离职</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">角色</div>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v as StaffMember['role'] }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="doctor">医生</SelectItem>
                  <SelectItem value="nurse">护士</SelectItem>
                  <SelectItem value="technician">医技</SelectItem>
                  <SelectItem value="admin">行政</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>{editing ? '保存修改' : '新增'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <div>共 {filtered.length} 条，第 {currentPage} / {totalPages} 页</div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>上一页</Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) {
                p = i + 1;
              } else if (currentPage <= 3) {
                p = i + 1;
              } else if (currentPage >= totalPages - 2) {
                p = totalPages - 4 + i;
              } else {
                p = currentPage - 2 + i;
              }
              return (
                <Button key={p} variant={p === currentPage ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>{p}</Button>
              );
            })}
            <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>下一页</Button>
          </div>
        </div>
      )}
    </div>
  );
}
