import { useState, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  UserPlus,
  Search,
  Filter,
  Plus,
  DollarSign,
  CalendarDays,
  FileText,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import { PatientSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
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

type RegType = '普通号' | '专家号' | '急诊号';
type RegStatus = '已挂号' | '已就诊' | '已退号';

interface RegistrationRecord {
  id: string;
  regNo: string;
  patientName: string;
  gender: '男' | '女';
  age: number;
  department: string;
  doctor: string;
  regType: RegType;
  fee: number;
  status: RegStatus;
  regTime: string;
  outpatientNo?: string;
  inpatientNo?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
}

const REG_TYPE_FEES: Record<RegType, number> = {
  '普通号': 15,
  '专家号': 50,
  '急诊号': 30,
};

const mockData: RegistrationRecord[] = [
  { id: '1', regNo: 'MZ20261104001', patientName: '张三', gender: '男', age: 35, department: '内科', doctor: '李医生', regType: '普通号', fee: 15, status: '已挂号', regTime: '2026-11-04 08:30' },
  { id: '2', regNo: 'MZ20261104002', patientName: '李四', gender: '女', age: 28, department: '外科', doctor: '王医生', regType: '专家号', fee: 50, status: '已就诊', regTime: '2026-11-04 08:45' },
  { id: '3', regNo: 'MZ20261104003', patientName: '王五', gender: '男', age: 45, department: '儿科', doctor: '赵医生', regType: '普通号', fee: 15, status: '已挂号', regTime: '2026-11-04 09:00' },
  { id: '4', regNo: 'MZ20261104004', patientName: '赵六', gender: '女', age: 52, department: '妇产科', doctor: '陈医生', regType: '专家号', fee: 50, status: '已退号', regTime: '2026-11-04 09:15' },
  { id: '5', regNo: 'MZ20261104005', patientName: '钱七', gender: '男', age: 60, department: '急诊科', doctor: '孙医生', regType: '急诊号', fee: 30, status: '已就诊', regTime: '2026-11-04 09:30' },
  { id: '6', regNo: 'MZ20261104006', patientName: '周八', gender: '女', age: 22, department: '皮肤科', doctor: '吴医生', regType: '普通号', fee: 15, status: '已挂号', regTime: '2026-11-04 09:45' },
];

const departments = ['内科', '外科', '儿科', '妇产科', '急诊科', '皮肤科', '眼科', '耳鼻喉科', '口腔科', '精神心理科'];
const doctors = ['李医生', '王医生', '赵医生', '陈医生', '孙医生', '吴医生', '郑医生', '乐医生'];

const statusMap: Record<RegStatus, { label: string; className: string }> = {
  '已挂号': { label: '已挂号', className: 'bg-blue-100 text-blue-700' },
  '已就诊': { label: '已就诊', className: 'bg-green-100 text-green-700' },
  '已退号': { label: '已退号', className: 'bg-slate-100 text-slate-500' },
};

export default function RegistrationPage() {
  const [records, setRecords] = useState<RegistrationRecord[]>(mockData);
  const [searchText, setSearchText] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  // 表单状态
  const [formName, setFormName] = useState('');
  const [formPatientId, setFormPatientId] = useState('');
  const [formGender, setFormGender] = useState<'男' | '女'>('男');
  const [formAge, setFormAge] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formDoctor, setFormDoctor] = useState('');
  const [formRegType, setFormRegType] = useState<RegType>('普通号');
  const [formOutpatientNo, setFormOutpatientNo] = useState('');
  const [formInpatientNo, setFormInpatientNo] = useState('');
  const [formWard, setFormWard] = useState('');
  const [formBedNo, setFormBedNo] = useState('');
  const [formAdmissionDate, setFormAdmissionDate] = useState('');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (searchText && !r.patientName.includes(searchText) && !r.regNo.includes(searchText)) return false;
      if (deptFilter && r.department !== deptFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      return true;
    });
  }, [records, searchText, deptFilter, statusFilter]);

  const todayCount = records.filter((r) => r.status === '已挂号').length;
  const totalFee = records.reduce((sum, r) => sum + r.fee, 0);

  const resetForm = () => {
    setFormName('');
    setFormPatientId('');
    setFormGender('男');
    setFormAge('');
    setFormDept('');
    setFormDoctor('');
    setFormRegType('普通号');
    setFormOutpatientNo('');
    setFormInpatientNo('');
    setFormWard('');
    setFormBedNo('');
    setFormAdmissionDate('');
  };

  const handleSubmit = () => {
    if (!formName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!formDept) {
      toast.error('请选择科室');
      return;
    }
    if (!formDoctor) {
      toast.error('请选择医生');
      return;
    }

    const fee = REG_TYPE_FEES[formRegType];
    const now = new Date();
    const newRecord: RegistrationRecord = {
      id: formPatientId || `reg_${Date.now()}`,
      regNo: `MZ${now.toISOString().slice(0, 10).replace(/-/g, '')}${String(records.length + 1).padStart(3, '0')}`,
      patientName: formName.trim(),
      gender: formGender,
      age: Number(formAge) || 0,
      department: formDept,
      doctor: formDoctor,
      regType: formRegType,
      fee,
      status: '已挂号',
      regTime: now.toISOString().slice(0, 16).replace('T', ' '),
      outpatientNo: formOutpatientNo || undefined,
      inpatientNo: formInpatientNo || undefined,
      ward: formWard || undefined,
      bedNo: formBedNo || undefined,
      admissionDate: formAdmissionDate || undefined,
    };
    setRecords((prev) => [newRecord, ...prev]);
    toast.success(`挂号成功！${formName} - ${formRegType}，挂号费 ¥${fee}`);
    setDialogOpen(false);
    resetForm();
  };

  const handleRefund = (id: string) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: '已退号' as RegStatus } : r)));
    toast.success('已办理退号');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">门诊挂号</h1>
          <p className="text-sm text-slate-500 mt-1">
            门诊挂号登记与挂号费用收取
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新建挂号
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{todayCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日挂号数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">¥{totalFee.toFixed(2)}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日挂号收入</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{records.filter((r) => r.status === '已就诊').length}</div>
                <div className="text-xs text-slate-500 mt-0.5">已就诊</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{records.filter((r) => r.status === '已退号').length}</div>
                <div className="text-xs text-slate-500 mt-0.5">已退号</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <X className="w-5 h-5 text-slate-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选与表格 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            挂号记录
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
                  placeholder="姓名/挂号单号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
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
                  <SelectItem value="已挂号">已挂号</SelectItem>
                  <SelectItem value="已就诊">已就诊</SelectItem>
                  <SelectItem value="已退号">已退号</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>挂号单号</TableHead>
                  <TableHead>患者姓名</TableHead>
                  <TableHead>性别</TableHead>
                  <TableHead>年龄</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>医生</TableHead>
                  <TableHead>号别</TableHead>
                  <TableHead>挂号费</TableHead>
                  <TableHead>挂号时间</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-8 text-slate-400">
                      暂无挂号记录
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.regNo}</TableCell>
                      <TableCell className="font-medium">{r.patientName}</TableCell>
                      <TableCell>{r.gender}</TableCell>
                      <TableCell>{formatAge(r.age)}</TableCell>
                      <TableCell>{r.department}</TableCell>
                      <TableCell>{r.doctor}</TableCell>
                      <TableCell>
                        <Badge className={r.regType === '专家号' ? 'bg-amber-100 text-amber-700' : r.regType === '急诊号' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>
                          {r.regType}
                        </Badge>
                      </TableCell>
                      <TableCell>¥{r.fee.toFixed(2)}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.regTime}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[r.status].className}>
                          {statusMap[r.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === '已挂号' && (
                          <Button variant="ghost" size="sm" onClick={() => handleRefund(r.id)}>
                            退号
                          </Button>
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

      {/* 新建挂号弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>新建挂号</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="reg-name">患者姓名 *</Label>
              <PatientSelect
                value={formPatientId}
                onChange={(p: Patient) => {
                  setFormPatientId(p.id);
                  setFormName(p.name);
                  if (p.gender === '男' || p.gender === '女') {
                    setFormGender(p.gender);
                  }
                  if (p.age) {
                    setFormAge(String(p.age));
                  }
                  const isInpatient = p.patientType === '住院' || p.patientType === 'inpatient';
                  if (isInpatient) {
                    // 住院患者：填入病区、床号、科别、住院号、入院日期（只填空缺字段）
                    if (p.ward && !formWard.trim()) setFormWard(p.ward);
                    if (p.bedNo && !formBedNo.trim()) setFormBedNo(p.bedNo);
                    if (p.department && !formDept) setFormDept(p.department);
                    if (p.inpatientNo && !formInpatientNo.trim()) setFormInpatientNo(p.inpatientNo);
                    if (p.admissionDate && !formAdmissionDate.trim()) setFormAdmissionDate(p.admissionDate);
                  } else {
                    // 门诊患者：填入门诊号、科别（科别为空时不填；只填空缺字段）
                    if (p.outpatientNo && !formOutpatientNo.trim()) setFormOutpatientNo(p.outpatientNo);
                    if (p.department && !formDept) setFormDept(p.department);
                  }
                }}
                patientType="all"
                allowCreate
                onCreate={(name: string) => {
                  setFormPatientId('');
                  setFormName(name);
                }}
                placeholder="搜索或输入患者姓名"
                width="100%"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-gender">性别</Label>
              <Select value={formGender} onValueChange={(v) => setFormGender(v as '男' | '女')}>
                <SelectTrigger id="reg-gender">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-age">年龄</Label>
              <Input
                id="reg-age"
                type="number"
                value={formAge}
                onChange={(e) => setFormAge(e.target.value)}
                placeholder="请输入年龄"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-outpatient-no">门诊号</Label>
              <Input
                id="reg-outpatient-no"
                value={formOutpatientNo}
                onChange={(e) => setFormOutpatientNo(e.target.value)}
                placeholder="请输入门诊号"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-inpatient-no">住院号</Label>
              <Input
                id="reg-inpatient-no"
                value={formInpatientNo}
                onChange={(e) => setFormInpatientNo(e.target.value)}
                placeholder="请输入住院号"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-ward">病区</Label>
              <Input
                id="reg-ward"
                value={formWard}
                onChange={(e) => setFormWard(e.target.value)}
                placeholder="请输入病区"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-bed-no">床号</Label>
              <Input
                id="reg-bed-no"
                value={formBedNo}
                onChange={(e) => setFormBedNo(e.target.value)}
                placeholder="请输入床号"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-admission-date">入院日期</Label>
              <Input
                id="reg-admission-date"
                value={formAdmissionDate}
                onChange={(e) => setFormAdmissionDate(e.target.value)}
                placeholder="YYYY-MM-DD"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-type">号别</Label>
              <Select value={formRegType} onValueChange={(v) => setFormRegType(v as RegType)}>
                <SelectTrigger id="reg-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="普通号">普通号 ¥15</SelectItem>
                  <SelectItem value="专家号">专家号 ¥50</SelectItem>
                  <SelectItem value="急诊号">急诊号 ¥30</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-dept">科室 *</Label>
              <Select value={formDept} onValueChange={setFormDept}>
                <SelectTrigger id="reg-dept">
                  <SelectValue placeholder="请选择科室" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-doctor">医生 *</Label>
              <Select value={formDoctor} onValueChange={setFormDoctor}>
                <SelectTrigger id="reg-doctor">
                  <SelectValue placeholder="请选择医生" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 p-3 bg-slate-50 rounded-lg flex items-center justify-between">
              <span className="text-sm text-slate-600">挂号费用</span>
              <span className="text-lg font-bold text-blue-600">¥{REG_TYPE_FEES[formRegType].toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>确认挂号</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
