import { useState, useMemo, useEffect } from 'react';
import {
  Scissors,
  Plus,
  Search,
  Filter,
  CalendarDays,
  UserRound,
  ExternalLink,
  Eye,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import { PatientSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
import type { HisSurgeryRequest, HisSurgeryStatus } from '@shared/api.interface';
import {
  createSurgeryRequest,
  listDepartments,
  listSurgeryRequests,
} from '@client/src/api/his';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { toast } from 'sonner';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';

const surgeries = ['腹腔镜胆囊切除术', '阑尾切除术', '髋关节置换术', '剖宫产术', '白内障超声乳化术', '冠状动脉搭桥术'];
const anesthesiaTypes = ['全麻', '椎管内麻醉', '局麻', '神经阻滞麻醉'];
const levels: Array<{ value: HisSurgeryRequest['surgeryLevel']; label: string }> = [
  { value: 'level_1', label: '一级' },
  { value: 'level_2', label: '二级' },
  { value: 'level_3', label: '三级' },
  { value: 'level_4', label: '四级' },
];

const statusMap: Record<HisSurgeryStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-slate-100 text-slate-500' },
  pending_dept_approval: { label: '待科室审批', className: 'bg-amber-100 text-amber-700' },
  dept_approved: { label: '科室已批', className: 'bg-blue-100 text-blue-700' },
  pending_anesthesia: { label: '待麻醉审批', className: 'bg-amber-100 text-amber-700' },
  approved: { label: '已审批', className: 'bg-blue-100 text-blue-700' },
  scheduled: { label: '已安排', className: 'bg-purple-100 text-purple-700' },
  in_progress: { label: '手术中', className: 'bg-red-100 text-red-700 animate-pulse' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-slate-100 text-slate-500' },
};

export default function SurgeryManagementPage() {
  const [records, setRecords] = useState<HisSurgeryRequest[]>([]);
  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listSurgeryRequests({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!cancelled) setRecords(res.items ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setRecords([]);
          toast.error(err instanceof Error ? err.message : '手术申请加载失败');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    listDepartments('clinical')
      .then((data) => {
        if (!cancelled) setDepartments((data ?? []).map((item) => ({ id: item.id, name: item.name })));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = () => {
    listSurgeryRequests({ page: 1, pageSize: 200 })
      .then((res) => setRecords(res.items ?? []))
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : '手术申请加载失败'));
  };

  // 表单
  const [formPatient, setFormPatient] = useState('');
  const [formPatientId, setFormPatientId] = useState('');
  const [formSurgery, setFormSurgery] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formSurgeon, setFormSurgeon] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formLevel, setFormLevel] = useState('');
  const [formAnesthesia, setFormAnesthesia] = useState('');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (searchText) {
        const kw = searchText.trim();
        if (!(r.patientName ?? '').includes(kw) && !(r.surgeryName ?? '').includes(kw) && !(r.requestNo ?? '').includes(kw)) return false;
      }
      if (statusFilter && r.status !== statusFilter) return false;
      if (deptFilter && r.department !== deptFilter) return false;
      return true;
    });
  }, [records, searchText, statusFilter, deptFilter]);

  const pendingCount = records.filter((r) => r.status === 'draft' || r.status === 'pending_dept_approval' || r.status === 'pending_anesthesia').length;
  const todayCount = records.filter((r) => (r.scheduledDate ?? '').startsWith(new Date().toISOString().slice(0, 10))).length;
  const completedCount = records.filter((r) => r.status === 'completed').length;

  const resetForm = () => {
    setFormPatient('');
    setFormPatientId('');
    setFormSurgery('');
    setFormDept('');
    setFormSurgeon('');
    setFormDate('');
    setFormLevel('');
    setFormAnesthesia('');
  };

  const handleSubmit = async () => {
    if (!formPatient.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!formSurgery) {
      toast.error('请选择手术名称');
      return;
    }
    if (!formDept) {
      toast.error('请选择科室');
      return;
    }
    if (!formSurgeon.trim()) {
      toast.error('请输入主刀医师');
      return;
    }
    if (!formDate) {
      toast.error('请选择手术日期');
      return;
    }
    try {
      await createSurgeryRequest({
        patientName: formPatient.trim(),
        surgeryName: formSurgery,
        department: formDept,
        surgeryDepartment: formDept,
        surgeonName: formSurgeon.trim(),
        surgeryType: 'elective',
        surgeryLevel: (formLevel || 'level_2') as HisSurgeryRequest['surgeryLevel'],
        anesthesiaType: formAnesthesia || '全麻',
        scheduledDate: formDate.slice(0, 10),
        scheduledTime: formDate.slice(11, 16),
        /* 页面按钮语义就是“提交”，必须直接进入待科室审批，不能落成草稿 */
        autoSubmit: true,
      });
      toast.success('手术申请已提交，等待审批');
      setDialogOpen(false);
      resetForm();
      reload();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '手术申请提交失败');
    }
  };

  const openOrSystem = () => {
    const url = resolveAppUrl('/hospital/or/request');
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">手术管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            手术申请、审批与手术安排管理
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={openOrSystem}>
            <ExternalLink className="w-4 h-4 mr-2" />
            手术麻醉系统
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            新建申请
          </Button>
        </div>
      </div>

      {/* 系统跳转提示 */}
      <Card className="border-purple-200 bg-purple-50/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Scissors className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-slate-800">手术麻醉系统（OR）</div>
              <div className="text-sm text-slate-600">
                详细的手术排程、麻醉记录、手术护理记录请在手术麻醉系统中操作
              </div>
            </div>
            <Button variant="outline" onClick={openOrSystem}>
              进入 OR 系统
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{records.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">申请总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Scissors className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">待审批</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{todayCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日手术</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{completedCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">已完成</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 手术申请列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            手术申请列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
              <Label className="text-xs">搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="申请号/患者/手术名"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[150px]">
              <Label className="text-xs">科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-xs">状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="pending_dept_approval">待科室审批</SelectItem>
                  <SelectItem value="pending_anesthesia">待麻醉审批</SelectItem>
                  <SelectItem value="approved">已审批</SelectItem>
                  <SelectItem value="scheduled">已安排</SelectItem>
                  <SelectItem value="in_progress">手术中</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="cancelled">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>申请单号</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>手术名称</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>主刀医师</TableHead>
                  <TableHead>手术日期</TableHead>
                  <TableHead>手术等级</TableHead>
                  <TableHead>麻醉方式</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-slate-500">
                      正在加载手术申请...
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-slate-400">
                      暂无手术申请
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.requestNo}</TableCell>
                      <TableCell className="font-medium">{r.patientName}</TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="truncate">{r.surgeryName}</div>
                      </TableCell>
                      <TableCell>{r.department || '-'}</TableCell>
                      <TableCell>{r.surgeonName || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.scheduledDate || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{levels.find((l) => l.value === r.surgeryLevel)?.label || r.surgeryLevel}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{r.anesthesiaType}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[r.status].className}>
                          {statusMap[r.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新建申请弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建手术申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="surg-patient">患者姓名 *</Label>
                <PatientSelect
                  value={formPatientId}
                  onChange={(p: Patient) => {
                    setFormPatientId(p.id);
                    setFormPatient(p.name);
                  }}
                  patientType="all"
                  allowDelete={false}
                  placeholder="搜索患者姓名"
                  width="100%"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surg-dept">申请科室 *</Label>
                <Select value={formDept} onValueChange={setFormDept}>
                  <SelectTrigger id="surg-dept">
                    <SelectValue placeholder="请选择科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="surg-name">手术名称 *</Label>
              <Select value={formSurgery} onValueChange={setFormSurgery}>
                <SelectTrigger id="surg-name">
                  <SelectValue placeholder="请选择手术名称" />
                </SelectTrigger>
                <SelectContent>
                  {surgeries.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="surg-surgeon">主刀医师 *</Label>
                <Input
                  id="surg-surgeon"
                  value={formSurgeon}
                  onChange={(e) => setFormSurgeon(e.target.value)}
                  placeholder="请输入主刀医师"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surg-level">手术等级</Label>
                <Select value={formLevel} onValueChange={setFormLevel}>
                  <SelectTrigger id="surg-level">
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="surg-date">拟手术日期 *</Label>
                <Input
                  id="surg-date"
                  type="datetime-local"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surg-anesthesia">麻醉方式</Label>
                <Select value={formAnesthesia} onValueChange={setFormAnesthesia}>
                  <SelectTrigger id="surg-anesthesia">
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {anesthesiaTypes.map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
