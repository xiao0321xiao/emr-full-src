import { useState, useEffect, useMemo, useRef } from 'react';
import { REG_TYPE_FEES as REG_TYPE_FEES_CFG, doctorFeeOf } from '@client/src/config/his-charges';
import { formatAge } from '@shared/utils/age';
import {
  UserPlus,
  Search,
  Clock,
  ChevronRight,
  Volume2,
  Users,
  CalendarDays,
  AlertCircle,
  X,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { toast } from 'sonner';
import { PatientSelect, DepartmentSelect, DoctorSelect } from '@client/src/components/selectors';
import type { HisDepartment } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import type { Patient as PatientData } from '@client/src/data/patients';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { usePatients } from '@client/src/hooks/usePatients';
import {
  createRegistration,
  listRegistrations,
  updateRegistrationTriageStatus,
  type HisRegistrationRecord,
} from '@client/src/api/his';

type RegistrationType = '普通号' | '专家号' | '急诊号';
type TriageStatus = 'waiting' | 'calling' | 'examining' | 'done' | 'missed';

interface RegistrationRecord {
  id: string;
  patientId: string;
  patientName: string;
  gender: string;
  age: number;
  department: string;
  departmentId: string;
  doctorId: string;
  doctorName: string;
  regType: RegistrationType;
  fee: number;
  regNo: string;
  visitNo: string;
  status: TriageStatus;
  registeredAt: string;
  room: string;
  isAppointment?: boolean;
  appointmentDate?: string;
}

/* 诊查费口径同收费处：普通门诊 8 元、专家（主任医师）24 元、急诊＝普通 + 2 元，见 config/his-charges.ts */
const REG_TYPE_FEES: Record<RegistrationType, number> = REG_TYPE_FEES_CFG;

const statusMap: Record<TriageStatus, { label: string; className: string }> = {
  waiting: { label: '候诊中', className: 'bg-amber-100 text-amber-700' },
  calling: { label: '叫号中', className: 'bg-blue-100 text-blue-700 animate-pulse' },
  examining: { label: '就诊中', className: 'bg-green-100 text-green-700' },
  done: { label: '已完成', className: 'bg-slate-100 text-slate-500' },
  missed: { label: '已过号', className: 'bg-red-100 text-red-700' },
};

function mapRegistration(r: HisRegistrationRecord): RegistrationRecord {
  const triageStatus: TriageStatus =
    r.triageStatus ||
    (r.status === '已就诊' ? 'done' : r.status === '已退号' ? 'missed' : 'waiting');
  return {
    id: r.id,
    patientId: '',
    patientName: r.patientName,
    gender: r.gender,
    age: r.age,
    department: r.department,
    departmentId: '',
    doctorId: '',
    doctorName: r.doctor,
    regType: r.regType,
    fee: r.fee,
    regNo: r.regNo,
    visitNo: r.visitNo || r.regNo.slice(-3),
    status: triageStatus,
    registeredAt: r.regTime,
    room: r.room || `${r.department.slice(0, 2)}诊室`,
    isAppointment: r.isAppointment,
    appointmentDate: r.appointmentDate,
  };
}

export default function TriagePage() {
  const { doctors } = useDoctors();
  const { patients, addPatient } = usePatients();
  const [department, setDepartment] = useState('');
  const [doctor, setDoctor] = useState('');

  // 挂号与分诊数据全部来自服务端
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const reload = () => {
    setLoading(true);
    listRegistrations()
      .then((list) => setRegistrations((list ?? []).map(mapRegistration)))
      .catch(() => setRegistrations([]))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    reload();
  }, []);

  // 弹窗状态
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [quickPatientOpen, setQuickPatientOpen] = useState(false);
  const [quickPatientName, setQuickPatientName] = useState('');
  const [quickPatientGender, setQuickPatientGender] = useState<'男' | '女' | '其他'>('男');
  const [quickPatientAge, setQuickPatientAge] = useState<number | ''>('');
  // 快捷新建完成后回调的目标（walk-in 或 appointment）
  const quickPatientTarget = useRef<'walkin' | 'appointment'>('walkin');

  // 挂号表单
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [regType, setRegType] = useState<RegistrationType>('普通号');
  const [appointmentDate, setAppointmentDate] = useState('');

  // 当前日期（用于过滤当日挂号，按本地时区计算，避免 UTC 跨日）
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // 按科室/医生过滤
  const filtered = useMemo(() => {
    return registrations.filter((r) => {
      // 只显示今日现场挂号 + 今日预约
      if (r.isAppointment) {
        if (r.appointmentDate !== today) return false;
      } else if (r.registeredAt.slice(0, 10) !== today) {
        return false;
      }
      if (department && r.department !== department) return false;
      if (doctor && r.doctorName !== doctor) return false;
      return true;
    });
  }, [registrations, department, doctor, today]);

  const waitingCount = filtered.filter((p) => p.status === 'waiting').length;
  const examiningCount = filtered.filter((p) => p.status === 'examining' || p.status === 'calling').length;
  const doneCount = filtered.filter((p) => p.status === 'done').length;

  const deptOptions = Array.from(new Set(registrations.map((p) => p.department)));

  // 重置表单
  const resetForm = () => {
    setSelectedPatient(null);
    setSelectedDept(null);
    setSelectedDoctor(null);
    setRegType('普通号');
    setAppointmentDate('');
  };

  // 提交挂号
  const handleRegistration = async (isAppointment: boolean) => {
    if (!selectedPatient) {
      toast.error('请选择患者');
      return;
    }
    if (!selectedDept) {
      toast.error('请选择科室');
      return;
    }
    if (!selectedDoctor) {
      toast.error('请选择医生');
      return;
    }

    try {
      const created = await createRegistration({
        patientName: selectedPatient.name,
        gender: selectedPatient.gender === '女' ? '女' : '男',
        age: Number(selectedPatient.age) || 0,
        department: selectedDept.name,
        doctor: selectedDoctor.name,
        regType,
        fee: doctorFeeOf(selectedDoctor.name, regType, selectedDoctor.title),
        room: `${selectedDept.name.slice(0, 2)}诊室`,
        isAppointment,
        appointmentDate: isAppointment ? appointmentDate || today : undefined,
      });
      setRegistrations((prev) => [...prev, mapRegistration(created)]);
      toast.success(
        isAppointment
          ? `预约成功！${selectedPatient.name} - ${appointmentDate}`
          : `挂号成功！${selectedPatient.name} 已加入候诊队列，${created.visitNo || ''}号`
      );
      if (isAppointment) {
        setAppointmentOpen(false);
      } else {
        setWalkInOpen(false);
      }
      resetForm();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '挂号失败');
    }
  };

  // 叫号
  const handleCall = async (id: string) => {
    try {
      await updateRegistrationTriageStatus(id, 'calling');
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'calling' as TriageStatus } : r))
      );
      toast.success('已叫号');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '叫号失败');
    }
  };

  // 开始接诊
  const handleStartExam = async (id: string) => {
    try {
      await updateRegistrationTriageStatus(id, 'examining');
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'examining' as TriageStatus } : r))
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '更新接诊状态失败');
    }
  };

  // 过号
  const handleMiss = async (id: string) => {
    try {
      await updateRegistrationTriageStatus(id, 'missed');
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'missed' as TriageStatus } : r))
      );
      toast.warning('已标记为过号');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '过号失败');
    }
  };

  // 重新叫号（过号后）
  const handleRecall = async (id: string) => {
    try {
      await updateRegistrationTriageStatus(id, 'calling');
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'calling' as TriageStatus } : r))
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : '重新叫号失败');
    }
  };

  // 按科室过滤医生（弹窗内使用）；isAllDepartments 医生（如乐可）始终显示
  const filteredDoctors = useMemo(() => {
    if (!selectedDept) return doctors;
    return doctors.filter((d) => {
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.includes(selectedDept.name);
    });
  }, [doctors, selectedDept]);

  // 顶部筛选区：按科室过滤的医生姓名列表；isAllDepartments 医生（如乐可）始终显示
  const filteredDoctorNames = useMemo(() => {
    const nameSet = new Set(registrations.map((r) => r.doctorName));
    let docList = nameSet.size > 0
      ? doctors.filter((d) => nameSet.has(d.name))
      : doctors;
    if (department) {
      docList = docList.filter((d) => {
        if (d.isAllDepartments) return true;
        const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
        return depts.includes(department);
      });
    }
    return docList.map((d) => d.name);
  }, [doctors, registrations, department]);

  // 科室变化时，如果当前选中的医生不在新科室里，清空医生选择
  // isAllDepartments 医生（如乐可）始终算在科室里，不清空
  useEffect(() => {
    if (!department || !doctor) return;
    const doctorInDept = doctors.some((d) => {
      if (d.name !== doctor) return false;
      if (d.isAllDepartments) return true;
      const depts = d.departments && d.departments.length > 0 ? d.departments : [d.department];
      return depts.includes(department);
    });
    if (!doctorInDept) {
      setDoctor('');
    }
  }, [department, doctor, doctors]);

  // 显示的候诊队列：waiting + calling + missed
  const queuePatients = filtered.filter(
    (p) => p.status === 'waiting' || p.status === 'calling' || p.status === 'missed'
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">分诊叫号</h1>
          <p className="text-sm text-slate-500 mt-1">门诊分诊排队与叫号管理</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              setWalkInOpen(true);
            }}
          >
            <Search className="w-4 h-4 mr-2" />
            现场挂号
          </Button>
          <Button
            onClick={() => {
              resetForm();
              setAppointmentDate(today);
              setAppointmentOpen(true);
            }}
          >
            <CalendarDays className="w-4 h-4 mr-2" />
            预约挂号
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">候诊人数</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{waitingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">就诊中</div>
            <div className="text-2xl font-bold text-green-600 mt-1">{examiningCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已完成</div>
            <div className="text-2xl font-bold text-slate-600 mt-1">{doneCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日总量</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{filtered.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">科室</label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {deptOptions.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                  {deptOptions.length === 0 && EXTRA_DEPARTMENTS.map((d) => (
                    <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">医生</label>
              <Select value={doctor} onValueChange={setDoctor}>
                <SelectTrigger>
                  <SelectValue placeholder="全部医生" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部医生</SelectItem>
                  {filteredDoctorNames.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 当前叫号大屏 */}
      <Card className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Volume2 className="w-5 h-5" />
            当前叫号
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="grid grid-cols-3 gap-6">
            {filtered.filter((p) => p.status === 'calling').map((p) => (
              <div key={p.id} className="text-center">
                <div className="text-sm text-blue-200">{p.room}</div>
                <div className="text-4xl font-bold mt-1">{p.visitNo}</div>
                <div className="text-lg mt-1">{p.patientName}</div>
                <div className="text-sm text-blue-200">{p.doctorName}医生</div>
              </div>
            ))}
            {filtered.filter((p) => p.status === 'calling').length === 0 && (
              <div className="col-span-3 text-center text-blue-200 py-4">暂无叫号</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 候诊队列 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">候诊队列</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
             {loading ? (
               <div className="text-center py-12 text-slate-500 text-sm">正在加载挂号与分诊数据...</div>
             ) : queuePatients.length === 0 ? (
               <div className="text-center py-12 text-slate-400">
                 <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                 <p className="text-sm">暂无候诊患者</p>
               </div>
             ) : (
              queuePatients.map((p, idx) => (
               <div
                 key={p.id}
                 className={`flex items-center p-3 rounded-lg border transition-colors ${
                   p.status === 'calling' ? 'border-blue-300 bg-blue-50' :
                   p.status === 'missed' ? 'border-red-200 bg-red-50/50' :
                   'border-slate-200 bg-white hover:bg-slate-50'
                 }`}
               >
                 <div className="w-12 text-center">
                   <span className={`text-xl font-bold ${
                     idx < 3 ? 'text-red-500' : 'text-slate-400'
                   }`}>{idx + 1}</span>
                 </div>
                 <div className="flex-1 ml-2">
                   <div className="flex items-center gap-2">
                     <span className="font-bold text-slate-800">{p.patientName}</span>
                     <Badge className="bg-blue-50 text-blue-600">{p.visitNo}</Badge>
                      <span className="text-sm text-slate-500">{p.gender} / {formatAge(p.age)}</span>
                     <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-[10px]">
                       {p.regType}
                     </Badge>
                   </div>
                   <div className="text-sm text-slate-500 mt-0.5">
                     {p.department} · {p.doctorName}医生 · {p.room}
                   </div>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-slate-500">
                   <Clock className="w-4 h-4" />
                   {p.registeredAt.slice(11, 16)}
                 </div>
                 <Badge className={`ml-3 ${statusMap[p.status].className}`}>
                   {statusMap[p.status].label}
                 </Badge>
                 {p.status === 'waiting' && (
                   <div className="ml-3 flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => handleCall(p.id)}>
                      叫号
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleMiss(p.id)}
                    >
                      过号
                    </Button>
                   </div>
                 )}
                 {p.status === 'calling' && (
                   <div className="ml-3 flex gap-1">
                    <Button size="sm" onClick={() => handleStartExam(p.id)}>
                      开始接诊
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleMiss(p.id)}
                    >
                      过号
                    </Button>
                   </div>
                 )}
                 {p.status === 'missed' && (
                   <Button
                     size="sm"
                     variant="outline"
                     className="ml-3"
                     onClick={() => handleRecall(p.id)}
                   >
                     重新叫号
                   </Button>
                 )}
                </div>
              )))}
           </div>
        </CardContent>
      </Card>

      {/* 现场挂号弹窗 */}
      <Dialog open={walkInOpen} onOpenChange={setWalkInOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">现场挂号</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">患者</Label>
              <PatientSelect
                value={selectedPatient?.id || ''}
                onChange={setSelectedPatient}
                allowCreate
                items={patients}
                onCreate={(kw) => {
                  setQuickPatientName(kw);
                  setQuickPatientGender('男');
                  setQuickPatientAge('');
                  quickPatientTarget.current = 'walkin';
                  setQuickPatientOpen(true);
                }}
                placeholder="搜索并选择患者，支持新建"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">科室</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={(dept) => {
                    setSelectedDept(dept);
                    setSelectedDoctor(null);
                  }}
                  placeholder="请选择科室"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">医生</Label>
                <DoctorSelect
                  value={selectedDoctor?.id || ''}
                  onChange={setSelectedDoctor}
                  placeholder={selectedDept ? '请选择医生' : '请先选择科室'}
                  disabled={!selectedDept}
                  deptFilter={selectedDept?.name}
                />
                {selectedDept && filteredDoctors.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    该科室暂无医生
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">挂号类型</Label>
                <Select
                  value={regType}
                  onValueChange={(v) => setRegType(v as RegistrationType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="普通号">普通号</SelectItem>
                    <SelectItem value="专家号">专家号</SelectItem>
                    <SelectItem value="急诊号">急诊号</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">挂号费</Label>
                <Input value={`¥${REG_TYPE_FEES[regType].toFixed(2)}`} disabled />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWalkInOpen(false)}>
              取消
            </Button>
            <Button onClick={() => handleRegistration(false)} className="bg-blue-600 hover:bg-blue-700">
              <Plus size={14} className="mr-1.5" />
              确认挂号
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 预约挂号弹窗 */}
      <Dialog open={appointmentOpen} onOpenChange={setAppointmentOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">预约挂号</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">患者</Label>
              <PatientSelect
                value={selectedPatient?.id || ''}
                onChange={setSelectedPatient}
                allowCreate
                items={patients}
                onCreate={(kw) => {
                  setQuickPatientName(kw);
                  setQuickPatientGender('男');
                  setQuickPatientAge('');
                  quickPatientTarget.current = 'appointment';
                  setQuickPatientOpen(true);
                }}
                placeholder="搜索并选择患者，支持新建"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">科室</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={(dept) => {
                    setSelectedDept(dept);
                    setSelectedDoctor(null);
                  }}
                  placeholder="请选择科室"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">医生</Label>
                <DoctorSelect
                  value={selectedDoctor?.id || ''}
                  onChange={setSelectedDoctor}
                  placeholder={selectedDept ? '请选择医生' : '请先选择科室'}
                  disabled={!selectedDept}
                  deptFilter={selectedDept?.name}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">预约日期</Label>
                <Input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  min={today}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">挂号类型</Label>
                <Select
                  value={regType}
                  onValueChange={(v) => setRegType(v as RegistrationType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="普通号">普通号</SelectItem>
                    <SelectItem value="专家号">专家号</SelectItem>
                    <SelectItem value="急诊号">急诊号</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">挂号费</Label>
              <Input value={`¥${REG_TYPE_FEES[regType].toFixed(2)}`} disabled />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAppointmentOpen(false)}>
              取消
            </Button>
            <Button onClick={() => handleRegistration(true)} className="bg-blue-600 hover:bg-blue-700">
              <CalendarDays size={14} className="mr-1.5" />
              确认预约
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 快捷新建患者弹窗 */}
      <Dialog open={quickPatientOpen} onOpenChange={setQuickPatientOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg text-center">新建患者</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">姓名</Label>
              <Input
                value={quickPatientName}
                onChange={(e) => setQuickPatientName(e.target.value)}
                placeholder="请输入患者姓名"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">性别</Label>
                <Select
                  value={quickPatientGender}
                  onValueChange={(v) => setQuickPatientGender(v as '男' | '女' | '其他')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">年龄</Label>
                <Input
                  type="number"
                  value={quickPatientAge}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuickPatientAge(val === '' ? '' : Number(val));
                  }}
                  placeholder="请输入年龄"
                  min={0}
                  max={150}
                />
              </div>
            </div>
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertCircle size={12} />
              请填写真实性别和年龄，后续诊疗会用到这些信息
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuickPatientOpen(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                if (!quickPatientName.trim()) {
                  toast.error('请输入患者姓名');
                  return;
                }
                const age = quickPatientAge === '' ? 0 : Number(quickPatientAge);
                const newPt = addPatient({
                  name: quickPatientName.trim(),
                  gender: quickPatientGender,
                  age,
                });
                setSelectedPatient(newPt);
                setQuickPatientOpen(false);
                toast.success(`已新建患者：${newPt.name}`);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <UserPlus size={14} className="mr-1.5" />
              确认新建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
