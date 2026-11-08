import { useState, useMemo } from 'react';
import {
  BedDouble,
  Search,
  Filter,
  UserRound,
  Building2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

type BedStatus = '空床' | '占床' | '入院中' | '出院待结算' | '维修中';

interface BedRecord {
  id: string;
  bedNo: string;
  department: string;
  ward: string;
  patientName: string | null;
  patientAge: number | null;
  patientGender: string | null;
  diagnosis: string | null;
  admissionDate: string | null;
  status: BedStatus;
  bedType: '普通床' | '监护床' | '隔离床' | 'ICU床';
  nurse: string | null;
}

const mockBeds: BedRecord[] = [
  { id: '1', bedNo: '001床', department: '内科', ward: '内科一病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '张护士' },
  { id: '2', bedNo: '002床', department: '内科', ward: '内科一病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '李护士' },
  { id: '3', bedNo: '003床', department: '内科', ward: '内科一病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '监护床', nurse: '王护士' },
  { id: '4', bedNo: '004床', department: '外科', ward: '外科一病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '赵护士' },
  { id: '5', bedNo: '005床', department: '外科', ward: '外科一病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '出院待结算', bedType: '普通床', nurse: '钱护士' },
  { id: '6', bedNo: '006床', department: '外科', ward: '外科二病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '维修中', bedType: '普通床', nurse: null },
  { id: '7', bedNo: '007床', department: '儿科', ward: '儿科病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '孙护士' },
  { id: '8', bedNo: 'ICU-01', department: 'ICU', ward: '重症监护室', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: 'ICU床', nurse: '吴护士' },
  { id: '9', bedNo: '010床', department: '妇产科', ward: '产科病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '冯护士' },
  { id: '10', bedNo: '011床', department: '妇产科', ward: '产科病区', patientName: null, patientAge: null, patientGender: null, diagnosis: null, admissionDate: null, status: '空床', bedType: '普通床', nurse: '陈护士' },
];

const statusMap: Record<BedStatus, { label: string; className: string; dotColor: string }> = {
  '空床': { label: '空床', className: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' },
  '占床': { label: '占床', className: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  '入院中': { label: '入院中', className: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-500' },
  '出院待结算': { label: '出院待结算', className: 'bg-purple-100 text-purple-700', dotColor: 'bg-purple-500' },
  '维修中': { label: '维修中', className: 'bg-slate-100 text-slate-500', dotColor: 'bg-slate-400' },
};

const departments = ['全部', '内科', '外科', '儿科', '妇产科', 'ICU', '急诊科'];
const wards = ['全部', '内科一病区', '外科一病区', '外科二病区', '儿科病区', '重症监护室', '产科病区'];

export default function BedManagementPage() {
  const [searchText, setSearchText] = useState('');
  const [deptFilter, setDeptFilter] = useState('全部');
  const [wardFilter, setWardFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');

  const filtered = useMemo(() => {
    return mockBeds.filter((b) => {
      if (searchText && !b.bedNo.includes(searchText) && !(b.patientName?.includes(searchText))) return false;
      if (deptFilter !== '全部' && b.department !== deptFilter) return false;
      if (wardFilter !== '全部' && b.ward !== wardFilter) return false;
      if (statusFilter !== '全部' && b.status !== statusFilter) return false;
      return true;
    });
  }, [searchText, deptFilter, wardFilter, statusFilter]);

  const totalBeds = mockBeds.length;
  const occupiedBeds = mockBeds.filter((b) => b.status === '占床' || b.status === '入院中').length;
  const emptyBeds = mockBeds.filter((b) => b.status === '空床').length;
  const maintenanceBeds = mockBeds.filter((b) => b.status === '维修中').length;
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const handleBedAssign = (bedId: string) => {
    setAssignBedId(bedId);
    setAssignPatientId('');
    setAssignPatient(null);
    setAssignDiagnosis('');
    setAssignDialogOpen(true);
  };

  const handleAssignPatientSelect = (p: Patient) => {
    setAssignPatientId(p.id);
    setAssignPatient(p);
    if (p.diagnosis) setAssignDiagnosis(p.diagnosis);
  };

  const handleAssignSubmit = () => {
    if (!assignPatientId) {
      toast.error('请选择患者');
      return;
    }
    // 更新床位数据（mock 方式）
    const bed = mockBeds.find((b) => b.id === assignBedId);
    if (bed && assignPatient) {
      bed.patientName = assignPatient.name;
      bed.patientAge = Number(assignPatient.age) || null;
      bed.patientGender = assignPatient.gender || null;
      bed.diagnosis = assignDiagnosis || assignPatient.diagnosis || null;
      bed.admissionDate = new Date().toISOString().slice(0, 10);
      bed.status = '占床';
    }
    toast.success('床位分配成功');
    setAssignDialogOpen(false);
  };

  const handleBedRelease = (bedId: string) => {
    toast.success('跳转至床位释放');
  };

  const [addBedOpen, setAddBedOpen] = useState(false);
  const [newBedWard, setNewBedWard] = useState('');
  const [newBedRoom, setNewBedRoom] = useState('');
  const [newBedNo, setNewBedNo] = useState('');
  const [newBedType, setNewBedType] = useState('普通床');

  // 分配床位弹窗
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assignBedId, setAssignBedId] = useState('');
  const [assignPatientId, setAssignPatientId] = useState('');
  const [assignPatient, setAssignPatient] = useState<Patient | null>(null);
  const [assignDiagnosis, setAssignDiagnosis] = useState('');

  const handleAddBed = () => {
    if (!newBedWard || !newBedNo) {
      toast.error('请填写病区和床号');
      return;
    }
    toast.success('床位已添加');
    setAddBedOpen(false);
    setNewBedWard('');
    setNewBedRoom('');
    setNewBedNo('');
    setNewBedType('普通床');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位管理</h1>
          <p className="text-sm text-slate-500 mt-1">
            全院床位状态一览与床位分配管理
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            导出床位表
          </Button>
          <Button onClick={() => setAddBedOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增床位
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalBeds}</div>
                <div className="text-xs text-slate-500 mt-0.5">总床位</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{occupiedBeds}</div>
                <div className="text-xs text-slate-500 mt-0.5">已占用</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <UserRound className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{emptyBeds}</div>
                <div className="text-xs text-slate-500 mt-0.5">空床</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-amber-600">{maintenanceBeds}</div>
                <div className="text-xs text-slate-500 mt-0.5">维修中</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{occupancyRate}%</div>
                <div className="text-xs text-slate-500 mt-0.5">床位使用率</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 床位列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            床位一览表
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
                  placeholder="床号/患者姓名"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[150px]">
              <Label className="text-xs">科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">病区</Label>
              <Select value={wardFilter} onValueChange={setWardFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {wards.map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-xs">床位状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部状态</SelectItem>
                  <SelectItem value="空床">空床</SelectItem>
                  <SelectItem value="占床">占床</SelectItem>
                  <SelectItem value="入院中">入院中</SelectItem>
                  <SelectItem value="出院待结算">出院待结算</SelectItem>
                  <SelectItem value="维修中">维修中</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>床号</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>病区</TableHead>
                  <TableHead>床位类型</TableHead>
                  <TableHead>患者</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead>入院日期</TableHead>
                  <TableHead>责任护士</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-slate-400">
                      暂无符合条件的床位
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.bedNo}</TableCell>
                      <TableCell>{b.department}</TableCell>
                      <TableCell>{b.ward}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {b.bedType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {b.patientName ? (
                          <div>
                            <div className="font-medium text-sm">{b.patientName}</div>
                            <div className="text-xs text-slate-500">{b.patientGender} · {b.patientAge}岁</div>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[160px]">
                        <div className="truncate text-sm">{b.diagnosis || '-'}</div>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">{b.admissionDate || '-'}</TableCell>
                      <TableCell>{b.nurse || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <div className={`w-2 h-2 rounded-full ${statusMap[b.status].dotColor}`} />
                          <Badge className={statusMap[b.status].className}>
                            {statusMap[b.status].label}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {b.status === '空床' ? (
                          <Button variant="outline" size="sm" onClick={() => handleBedAssign(b.id)}>
                            分配床位
                          </Button>
                        ) : b.status === '占床' ? (
                          <Button variant="ghost" size="sm" onClick={() => handleBedRelease(b.id)}>
                            办理出院
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm">详情</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 分配床位弹窗 */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>分配床位</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">床位</Label>
              <div className="h-10 px-3 flex items-center text-sm bg-slate-50 border border-slate-200 rounded-md font-medium">
                {mockBeds.find((b) => b.id === assignBedId)?.bedNo || '-'}
                <span className="text-slate-400 font-normal ml-2">
                  {mockBeds.find((b) => b.id === assignBedId)?.ward || ''}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">选择患者 <span className="text-red-500">*</span></Label>
              <PatientSelect
                patientType="all"
                value={assignPatientId}
                onChange={handleAssignPatientSelect}
                placeholder="搜索患者姓名/住院号/门诊号"
              />
            </div>
            {assignPatient && (
              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                <div className="text-sm font-medium text-slate-800">{assignPatient.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {assignPatient.gender} · {assignPatient.age}岁 · {assignPatient.department || '-'}
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs">入院诊断</Label>
              <Input
                value={assignDiagnosis}
                onChange={(e) => setAssignDiagnosis(e.target.value)}
                placeholder="请输入入院诊断"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>取消</Button>
            <Button onClick={handleAssignSubmit}>确认分配</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addBedOpen} onOpenChange={setAddBedOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>新增床位</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">病区 <span className="text-red-500">*</span></Label>
              <Select value={newBedWard} onValueChange={setNewBedWard}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择病区" />
                </SelectTrigger>
                <SelectContent>
                  {wards.filter((w) => w !== '全部').map((w) => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">房间号</Label>
                <Input
                  value={newBedRoom}
                  onChange={(e) => setNewBedRoom(e.target.value)}
                  placeholder="如 301"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">床号 <span className="text-red-500">*</span></Label>
                <Input
                  value={newBedNo}
                  onChange={(e) => setNewBedNo(e.target.value)}
                  placeholder="如 015床"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">床位类型</Label>
              <Select value={newBedType} onValueChange={setNewBedType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="普通床">普通床</SelectItem>
                  <SelectItem value="ICU床">ICU床</SelectItem>
                  <SelectItem value="隔离床">隔离床</SelectItem>
                  <SelectItem value="监护床">监护床</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddBedOpen(false)}>取消</Button>
            <Button onClick={handleAddBed}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
