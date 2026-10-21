import { useState } from 'react';
import {
  Stethoscope,
  Users,
  Clock,
  CheckCircle2,
  UserRound,
  CalendarDays,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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
import { toast } from 'sonner';

interface Patient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  department: string;
  status: '待诊' | '接诊中' | '已完成';
  regNo: string;
  visitNo: string;
}

const mockPatients: Patient[] = [
  { id: '1', name: '张建国', gender: '男', age: 56, department: '内科', status: '待诊', regNo: 'MZ20261021001', visitNo: '001' },
  { id: '2', name: '李秀英', gender: '女', age: 62, department: '内科', status: '待诊', regNo: 'MZ20261021002', visitNo: '002' },
  { id: '3', name: '王海军', gender: '男', age: 45, department: '内科', status: '接诊中', regNo: 'MZ20261021003', visitNo: '003' },
  { id: '4', name: '赵丽华', gender: '女', age: 38, department: '内科', status: '待诊', regNo: 'MZ20261021004', visitNo: '004' },
  { id: '5', name: '陈志强', gender: '男', age: 50, department: '外科', status: '待诊', regNo: 'MZ20261021005', visitNo: '005' },
  { id: '6', name: '孙美玲', gender: '女', age: 29, department: '妇产科', status: '待诊', regNo: 'MZ20261021006', visitNo: '006' },
  { id: '7', name: '周大伟', gender: '男', age: 7, department: '儿科', status: '待诊', regNo: 'MZ20261021007', visitNo: '007' },
  { id: '8', name: '吴静芳', gender: '女', age: 54, department: '心血管科', status: '已完成', regNo: 'MZ20261021008', visitNo: '008' },
  { id: '9', name: '郑明远', gender: '男', age: 66, department: '神经科', status: '待诊', regNo: 'MZ20261021009', visitNo: '009' },
  { id: '10', name: '黄晓梅', gender: '女', age: 42, department: '呼吸科', status: '已完成', regNo: 'MZ20261021010', visitNo: '010' },
];

const DEPARTMENT_OPTIONS = [
  '内科',
  '外科',
  '骨科',
  '妇产科',
  '儿科',
  '神经科',
  '心血管科',
  '呼吸科',
  '消化科',
];

const TRANSFER_TYPE_OPTIONS = [
  '转普通病房',
  '转ICU',
  '转监护室',
  '转专科病房',
];

function StatusBadge({ status }: { status: Patient['status'] }) {
  const variantMap: Record<Patient['status'], string> = {
    待诊: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
    接诊中: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
    已完成: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100',
  };
  return (
    <Badge className={variantMap[status]} variant="secondary">
      {status}
    </Badge>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, iconBg, iconColor }: StatCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ClinicWorkstationPage() {
  const [patients] = useState<Patient[]>(mockPatients);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  // 住院证表单
  const [diagnosis, setDiagnosis] = useState('');
  const [admissionDept, setAdmissionDept] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');
  const [doctorSuggestion, setDoctorSuggestion] = useState('');

  // 转住院医嘱表单
  const [admissionDx, setAdmissionDx] = useState('');
  const [transferType, setTransferType] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [receiveDept, setReceiveDept] = useState('');

  const totalCount = patients.length;
  const waitingCount = patients.filter((p) => p.status === '待诊').length;
  const inProgressCount = patients.filter((p) => p.status === '接诊中').length;
  const completedCount = patients.filter((p) => p.status === '已完成').length;

  const openAdmissionDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    setDiagnosis('');
    setAdmissionDept(patient.department);
    setAdmissionDate(new Date().toISOString().split('T')[0]);
    setAdmissionReason('');
    setDoctorSuggestion('');
    setAdmissionOpen(true);
  };

  const openTransferDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    setAdmissionDx('');
    setTransferType('转普通病房');
    setTransferReason('');
    setReceiveDept(patient.department);
    setTransferOpen(true);
  };

  const handleAdmissionSubmit = () => {
    if (!selectedPatient) return;
    setAdmissionOpen(false);
    toast(`住院证已开具成功！\n患者：${selectedPatient.name}\n拟收科室：${admissionDept || '未填写'}`);
  };

  const handleTransferSubmit = () => {
    if (!selectedPatient) return;
    setTransferOpen(false);
    toast(`转住院医嘱已下达成功！\n患者：${selectedPatient.name}\n接收科室：${receiveDept || '未填写'}`);
  };

  const handleConsult = () => {
    if (!selectedPatient) return;
    toast(`跳转到门诊病历系统...\n患者：${selectedPatient.name}（就诊号：${selectedPatient.visitNo}）`);
  };

  return (
    <div className="space-y-4">
      {/* 顶部概览卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-ai-section-type="card-stat">
        <StatCard
          icon={<Users size={20} />}
          value={totalCount}
          label="今日接诊总数"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Clock size={20} />}
          value={waitingCount}
          label="待诊患者"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Stethoscope size={20} />}
          value={inProgressCount}
          label="接诊中"
          iconBg="bg-cyan-100"
          iconColor="text-cyan-600"
        />
        <StatCard
          icon={<CheckCircle2 size={20} />}
          value={completedCount}
          label="已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
      </div>

      {/* 主体：左侧候诊队列 + 右侧操作区 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* 左侧候诊队列 */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-base flex items-center gap-2">
              <Users size={18} className="text-blue-600" />
              今日候诊队列
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[calc(100vh-280px)] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-slate-50">
                  <TableRow>
                    <TableHead className="w-12">序号</TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead className="w-16">性别</TableHead>
                    <TableHead className="w-16">年龄</TableHead>
                    <TableHead>挂号科室</TableHead>
                    <TableHead className="w-20">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.map((patient, idx) => (
                    <TableRow
                      key={patient.id}
                      className={`cursor-pointer transition-colors ${
                        selectedPatient?.id === patient.id
                          ? 'bg-blue-50 hover:bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <TableCell className="text-slate-500">{idx + 1}</TableCell>
                      <TableCell className="font-medium text-slate-800">
                        {patient.name}
                      </TableCell>
                      <TableCell className="text-slate-600">{patient.gender}</TableCell>
                      <TableCell className="text-slate-600">{patient.age}</TableCell>
                      <TableCell className="text-slate-600">{patient.department}</TableCell>
                      <TableCell>
                        <StatusBadge status={patient.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* 右侧就诊操作区 */}
        <Card className="lg:col-span-3 overflow-hidden">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-base flex items-center gap-2">
              <Stethoscope size={18} className="text-blue-600" />
              就诊操作
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {!selectedPatient ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <UserRound size={48} strokeWidth={1.2} />
                <p className="mt-3 text-sm">请从左侧候诊队列选择一位患者</p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* 患者基本信息 */}
                <div className="bg-slate-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <UserRound size={16} className="text-blue-600" />
                    患者基本信息
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-slate-500">姓名</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.name}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">性别</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.gender}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">年龄</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.age} 岁
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">挂号科室</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.department}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">挂号编号</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.regNo}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">就诊序号</div>
                      <div className="font-medium text-slate-800 mt-0.5">
                        {selectedPatient.visitNo}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">当前状态</div>
                      <div className="mt-0.5">
                        <StatusBadge status={selectedPatient.status} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 操作按钮区 */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-blue-600" />
                    诊疗操作
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button
                      onClick={handleConsult}
                      className="h-20 flex-col gap-1.5 bg-blue-600 hover:bg-blue-700"
                    >
                      <Stethoscope size={22} />
                      <span className="text-sm font-medium">接诊</span>
                      <span className="text-xs opacity-80">进入门诊病历</span>
                    </Button>
                    <Button
                      onClick={() => openAdmissionDialog(selectedPatient)}
                      className="h-20 flex-col gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CalendarDays size={22} />
                      <span className="text-sm font-medium">开住院证</span>
                      <span className="text-xs opacity-80">办理入院手续</span>
                    </Button>
                    <Button
                      onClick={() => openTransferDialog(selectedPatient)}
                      className="h-20 flex-col gap-1.5 bg-orange-600 hover:bg-orange-700"
                    >
                      <AlertCircle size={22} />
                      <span className="text-sm font-medium">开转住院医嘱</span>
                      <span className="text-xs opacity-80">转科住院治疗</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 住院证弹窗 */}
      <Dialog open={admissionOpen} onOpenChange={setAdmissionOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">住院证</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* 患者信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-md text-sm">
              <div>
                <div className="text-slate-500 text-xs">姓名</div>
                <div className="font-medium text-slate-800">{selectedPatient?.name}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">性别</div>
                <div className="font-medium text-slate-800">{selectedPatient?.gender}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{selectedPatient?.age} 岁</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">科室</div>
                <div className="font-medium text-slate-800">{selectedPatient?.department}</div>
              </div>
            </div>

            {/* 初步诊断 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">初步诊断</Label>
              <Input
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="请输入初步诊断或ICD编码"
              />
            </div>

            {/* 拟收住院科室 + 建议住院日期 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">拟收住院科室</Label>
                <Select value={admissionDept} onValueChange={setAdmissionDept}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">建议住院日期</Label>
                <Input
                  type="date"
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                />
              </div>
            </div>

            {/* 住院原因/指征 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">住院原因 / 指征</Label>
              <Textarea
                value={admissionReason}
                onChange={(e) => setAdmissionReason(e.target.value)}
                placeholder="请输入住院原因及主要指征"
                rows={3}
              />
            </div>

            {/* 床位医师建议 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">床位医师建议</Label>
              <Textarea
                value={doctorSuggestion}
                onChange={(e) => setDoctorSuggestion(e.target.value)}
                placeholder="请输入床位医师建议"
                rows={3}
              />
            </div>

            {/* 医师签名 */}
            <div className="pt-2 flex justify-end">
              <span className="text-sm text-slate-700">
                医师签名：{'\u3000\u3000\u3000\u3000\u3000'}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdmissionOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAdmissionSubmit} className="bg-blue-600 hover:bg-blue-700">
              开具住院证
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 转住院医嘱弹窗 */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">转住院医嘱</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* 患者信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-md text-sm">
              <div>
                <div className="text-slate-500 text-xs">姓名</div>
                <div className="font-medium text-slate-800">{selectedPatient?.name}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">性别</div>
                <div className="font-medium text-slate-800">{selectedPatient?.gender}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">年龄</div>
                <div className="font-medium text-slate-800">{selectedPatient?.age} 岁</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">科室</div>
                <div className="font-medium text-slate-800">{selectedPatient?.department}</div>
              </div>
            </div>

            {/* 入院诊断 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">入院诊断</Label>
              <Input
                value={admissionDx}
                onChange={(e) => setAdmissionDx(e.target.value)}
                placeholder="请输入入院诊断"
              />
            </div>

            {/* 医嘱类型 + 接收科室 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">医嘱类型</Label>
                <Select value={transferType} onValueChange={setTransferType}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择医嘱类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSFER_TYPE_OPTIONS.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">接收科室</Label>
                <Select value={receiveDept} onValueChange={setReceiveDept}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择接收科室" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 转科目的/原因 */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">转科目的 / 原因</Label>
              <Textarea
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="请输入转科目的或原因"
                rows={4}
              />
            </div>

            {/* 医师签名 */}
            <div className="pt-2 flex justify-end">
              <span className="text-sm text-slate-700">
                医师签名：{'\u3000\u3000\u3000\u3000\u3000'}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferOpen(false)}>
              取消
            </Button>
            <Button onClick={handleTransferSubmit} className="bg-blue-600 hover:bg-blue-700">
              确认下达
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
