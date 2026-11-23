import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { Users, Search, Plus, Eye, Edit, Trash2, Filter, Download, BedDouble, RefreshCw, X } from 'lucide-react';
import { listInpatients } from '@client/src/api/his';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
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
  dept: string;
  diagnosis: string;
  level: string;
  status: string;
  nurse: string;
  admitDate: string;
  /** 后端住院患者 id（用于回写护理信息；本地新增记录为空） */
  backendId?: string;
}

/* 护理级别/责任护士属护理端维护，按住院号落 localStorage，刷新/重开后仍在 */
const NIS_PATIENT_PATCH_KEY = 'nis_patient_nursing_patch_v1';

interface NursingPatch {
  level?: string;
  nurse?: string;
  status?: string;
}

const readNursingPatches = (): Record<string, NursingPatch> => {
  try {
    return JSON.parse(localStorage.getItem(NIS_PATIENT_PATCH_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const writeNursingPatches = (patches: Record<string, NursingPatch>) => {
  try {
    localStorage.setItem(NIS_PATIENT_PATCH_KEY, JSON.stringify(patches));
  } catch {
    /* 隐私模式下可能不可写，忽略 */
  }
};

const DEPARTMENTS = DEPARTMENT_NAMES;

const seedByDept: Record<string, NisPatient[]> = {};

export default function NisPatientListPage() {
  const [department, setDepartment] = useState('all');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<NisPatient | null>(null);
  const [patients, setPatients] = useState<NisPatient[]>(seedByDept[DEPARTMENTS[0]] || []);
  const [loading, setLoading] = useState(false);
  const [viewTarget, setViewTarget] = useState<NisPatient | null>(null);
  const [editTarget, setEditTarget] = useState<NisPatient | null>(null);
  const [editForm, setEditForm] = useState({ level: '二级护理', nurse: '', status: '住院' });
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', gender: '男', age: '', bed: '', diagnosis: '', level: '二级护理', nurse: '' });
  /* 高级筛选：床号区间 + 责任护士 + 入院日期起止 */
  const [advOpen, setAdvOpen] = useState(false);
  const [adv, setAdv] = useState({ bedFrom: '', bedTo: '', nurse: '', admitFrom: '', admitTo: '' });
  const [advApplied, setAdvApplied] = useState({ bedFrom: '', bedTo: '', nurse: '', admitFrom: '', admitTo: '' });

  /* 从 HIS 住院患者库拉真实在院名单，叠加护理端本地维护的级别/责任护士 */
  const fetchPatients = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await listInpatients({ page: 1, pageSize: 300 });
      const rows = (res as any)?.items || [];
      const patches = readNursingPatches();
      const mapped: NisPatient[] = rows.map((r: any) => {
        const no = String(r.inpatientNo || r.id || '');
        const patch = patches[no] || {};
        const level = patch.level || r.nursingGrade || '二级护理';
        return {
          id: no,
          backendId: r.id,
          name: r.patientName || r.name || '',
          gender: r.gender || '',
          age: r.age != null ? Number(r.age) || 0 : 0,
          bed: r.bedNo || '',
          dept: r.currentDeptName || r.admittingDeptName || '',
          diagnosis: r.diagnosis || '',
          level,
          status: patch.status || (level === '特级护理' || level === '一级护理' ? '危重' : r.status === 'discharged' ? '出院' : '住院'),
          nurse: patch.nurse || '',
          admitDate: String(r.admissionDate || '').slice(0, 10),
        };
      });
      setPatients(mapped);
    } catch {
      toast.error('患者名单加载失败，请检查后端服务');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchPatients();
  }, []);

  /* 科室只做筛选，不再清空已有数据 */
  const handleDeptChange = (dept: string) => {
    setDepartment(dept);
  };

  const savePatch = (target: NisPatient, patch: NursingPatch) => {
    const patches = readNursingPatches();
    patches[target.id] = { ...(patches[target.id] || {}), ...patch };
    writeNursingPatches(patches);
  };

  const filtered = patients.filter((p) => {
    const kw = search.trim();
    const matchKw = !kw || p.name.includes(kw) || p.bed.includes(kw) || p.id.includes(kw);
    const matchDept = department === 'all' || !p.dept || p.dept === department || p.dept.includes(department) || department.includes(p.dept);
    const matchLevel = levelFilter === 'all' || p.level === levelFilter;
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const bedNum = (v: string) => Number(String(v).replace(/[^0-9]/g, '')) || 0;
    const matchBed =
      (!advApplied.bedFrom || bedNum(p.bed) >= bedNum(advApplied.bedFrom))
      && (!advApplied.bedTo || bedNum(p.bed) <= bedNum(advApplied.bedTo));
    const matchNurse = !advApplied.nurse || p.nurse.includes(advApplied.nurse);
    const matchAdmit =
      (!advApplied.admitFrom || p.admitDate >= advApplied.admitFrom)
      && (!advApplied.admitTo || p.admitDate <= advApplied.admitTo);
    return matchKw && matchDept && matchLevel && matchStatus && matchBed && matchNurse && matchAdmit;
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
    setViewTarget(p);
  };

  const handleEdit = (p: NisPatient) => {
    setEditTarget(p);
    setEditForm({ level: p.level, nurse: p.nurse, status: p.status });
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setPatients((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`已从列表移除 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const handleAdd = () => {
    setAddForm({ name: '', gender: '男', age: '', bed: '', diagnosis: '', level: '二级护理', nurse: '' });
    setAddOpen(true);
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
    setAdv({ ...advApplied });
    setAdvOpen(true);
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
            <Button
              key="__all__"
              variant={department === 'all' ? 'default' : 'outline'}
              size="sm"
              className="h-8 text-xs"
              onClick={() => handleDeptChange('all')}
            >
              全部科室
            </Button>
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
          {(advApplied.bedFrom || advApplied.bedTo || advApplied.nurse || advApplied.admitFrom || advApplied.admitTo) ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-slate-500"
              onClick={() => setAdvApplied({ bedFrom: '', bedTo: '', nurse: '', admitFrom: '', admitTo: '' })}
            >
              <X className="w-3.5 h-3.5 mr-1" /> 清空高级筛选
            </Button>
          ) : null}
          <Button variant="outline" size="sm" className="h-9" onClick={() => void fetchPatients()} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> {loading ? '加载中' : '刷新'}
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            患者列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
            {patients.length > 0 && (
              <span className="ml-2 text-xs font-normal text-slate-400">数据来源：HIS 住院患者</span>
            )}
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>住院号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>科室</TableHead>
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
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={12} className="py-12 text-center text-sm text-slate-400">
                    {loading ? (
                      <span className="animate-pulse">患者名单加载中...</span>
                    ) : patients.length === 0 ? (
                      <div className="space-y-2">
                        <div>暂无在院患者</div>
                        <div className="text-xs text-slate-400">住院登记后会自动出现在这里；也可点右上角「刷新」重新拉取</div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div>当前筛选条件下没有患者</div>
                        <div className="text-xs text-slate-400">共 {patients.length} 人，换个科室或清空筛选再看</div>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{p.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{p.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.dept || '—'}</TableCell>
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

      {/* 患者详情 */}
      <Dialog open={!!viewTarget} onOpenChange={(o) => !o && setViewTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>患者详情 · {viewTarget?.name}</DialogTitle>
          </DialogHeader>
          {viewTarget && (
            <div className="space-y-2.5 text-sm">
              {[
                { k: '住院号', v: viewTarget.id },
                { k: '床号', v: viewTarget.bed },
                { k: '科室', v: viewTarget.dept },
                { k: '性别 / 年龄', v: `${viewTarget.gender || '—'} / ${formatAge(viewTarget.age)}` },
                { k: '诊断', v: viewTarget.diagnosis },
                { k: '护理级别', v: viewTarget.level },
                { k: '状态', v: viewTarget.status },
                { k: '责任护士', v: viewTarget.nurse || '未指定' },
                { k: '入院日期', v: viewTarget.admitDate },
              ].map((row) => (
                <div key={row.k} className="flex items-start gap-3">
                  <span className="w-24 shrink-0 text-slate-500">{row.k}</span>
                  <span className="flex-1 text-slate-800 break-words whitespace-normal">{row.v || '—'}</span>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewTarget(null)}>关闭</Button>
            <Button onClick={() => { if (viewTarget) { handleEdit(viewTarget); setViewTarget(null); } }}>维护护理信息</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 护理信息维护 */}
      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>护理信息 · {editTarget?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">护理级别</Label>
              <Select value={editForm.level} onValueChange={(v) => setEditForm((f) => ({ ...f, level: v }))}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['特级护理', '一级护理', '二级护理', '三级护理'].map((lv) => (
                    <SelectItem key={lv} value={lv}>{lv}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">责任护士</Label>
              <Input
                className="h-9"
                placeholder="填写责任护士姓名"
                value={editForm.nurse}
                onChange={(e) => setEditForm((f) => ({ ...f, nurse: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">护理状态</Label>
              <Select value={editForm.status} onValueChange={(v) => setEditForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['住院', '危重', '出院'].map((st) => (
                    <SelectItem key={st} value={st}>{st}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>取消</Button>
            <Button
              onClick={() => {
                if (!editTarget) return;
                const target = editTarget;
                const next = { ...editForm };
                savePatch(target, { level: next.level, nurse: next.nurse, status: next.status });
                setPatients((prev) => prev.map((p) => (p.id === target.id ? { ...p, ...next } : p)));
                toast.success(`已更新 ${target.name} 的护理信息`);
                setEditTarget(null);
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增患者（护理端登记，仅本页可见） */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新增患者</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">姓名</Label>
              <Input className="h-9" value={addForm.name} onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">性别</Label>
              <Select value={addForm.gender} onValueChange={(v) => setAddForm((f) => ({ ...f, gender: v }))}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">年龄</Label>
              <Input className="h-9" inputMode="numeric" value={addForm.age} onChange={(e) => setAddForm((f) => ({ ...f, age: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">床号</Label>
              <Input className="h-9" value={addForm.bed} onChange={(e) => setAddForm((f) => ({ ...f, bed: e.target.value }))} />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs text-slate-500">诊断</Label>
              <Input className="h-9" value={addForm.diagnosis} onChange={(e) => setAddForm((f) => ({ ...f, diagnosis: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">护理级别</Label>
              <Select value={addForm.level} onValueChange={(v) => setAddForm((f) => ({ ...f, level: v }))}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['特级护理', '一级护理', '二级护理', '三级护理'].map((lv) => (
                    <SelectItem key={lv} value={lv}>{lv}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">责任护士</Label>
              <Input className="h-9" value={addForm.nurse} onChange={(e) => setAddForm((f) => ({ ...f, nurse: e.target.value }))} />
            </div>
          </div>
          <p className="text-xs text-slate-400">护理端登记仅用于本页分床与派护士，正式入院仍以 HIS 住院登记为准。</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>取消</Button>
            <Button
              onClick={() => {
                const name = addForm.name.trim();
                if (!name) { toast.error('请填写患者姓名'); return; }
                const item: NisPatient = {
                  id: `LOCAL-${Date.now()}`,
                  name,
                  gender: addForm.gender,
                  age: Number(addForm.age) || 0,
                  bed: addForm.bed.trim(),
                  dept: department === 'all' ? '' : department,
                  diagnosis: addForm.diagnosis.trim(),
                  level: addForm.level,
                  status: addForm.level === '特级护理' || addForm.level === '一级护理' ? '危重' : '住院',
                  nurse: addForm.nurse.trim(),
                  admitDate: new Date().toISOString().slice(0, 10),
                };
                setPatients((prev) => [item, ...prev]);
                toast.success(`已添加患者 ${item.name}（仅本页）`);
                setAddOpen(false);
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 高级筛选 */}
      <Dialog open={advOpen} onOpenChange={setAdvOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>高级筛选</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">床号起</Label>
              <Input className="h-9" inputMode="numeric" placeholder="如 1" value={adv.bedFrom} onChange={(e) => setAdv((f) => ({ ...f, bedFrom: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">床号止</Label>
              <Input className="h-9" inputMode="numeric" placeholder="如 30" value={adv.bedTo} onChange={(e) => setAdv((f) => ({ ...f, bedTo: e.target.value }))} />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs text-slate-500">责任护士</Label>
              <Input className="h-9" placeholder="按责任护士姓名筛选" value={adv.nurse} onChange={(e) => setAdv((f) => ({ ...f, nurse: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">入院日期起</Label>
              <Input className="h-9" type="date" value={adv.admitFrom} onChange={(e) => setAdv((f) => ({ ...f, admitFrom: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-500">入院日期止</Label>
              <Input className="h-9" type="date" value={adv.admitTo} onChange={(e) => setAdv((f) => ({ ...f, admitTo: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAdv({ bedFrom: '', bedTo: '', nurse: '', admitFrom: '', admitTo: '' }); setAdvApplied({ bedFrom: '', bedTo: '', nurse: '', admitFrom: '', admitTo: '' }); setAdvOpen(false); }}>
              重置
            </Button>
            <Button onClick={() => { setAdvApplied({ ...adv }); setAdvOpen(false); }}>应用筛选</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>从护理列表移除患者</AlertDialogTitle>
            <AlertDialogDescription>
              将把 <span className="font-medium text-slate-800">{deleteTarget?.name}</span>（{deleteTarget?.id}）从本页列表移除，不会删除 HIS 患者档案与病历数据；下次刷新后按住院患者库重新加载。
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
