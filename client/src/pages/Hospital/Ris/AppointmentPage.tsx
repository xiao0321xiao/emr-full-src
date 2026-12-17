import { useState, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  CalendarCheck,
  Search,
  User,
  Plus,
  Calendar,
  Clock,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Filter,
  Phone,
  FileText,
} from 'lucide-react';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';

// 影像检查项目选择器（本地封装以避免 JSX 泛型类型问题）
function ImagingItemSelect({
  items,
  value,
  onChange,
  placeholder,
}: {
  items: ExamItem[];
  value: string;
  onChange: (item: ExamItem) => void;
  placeholder?: string;
}) {
  const searchKeys: (keyof ExamItem)[] = ['name', 'code', 'category'];
  const labelKey: keyof ExamItem = 'name';
  const valueKey: keyof ExamItem = 'id';
  const subLabelKey: keyof ExamItem = 'category';

  const handleCreate = (kw: string) => {
    const newItem: ExamItem = {
      id: `custom_${Date.now()}`,
      name: kw,
      code: 'CUSTOM',
      category: '自定义',
      type: 'imaging',
      price: 0,
      unit: '项',
    };
    onChange(newItem);
  };

  const handleChange = (v: ExamItem | ExamItem[]) => {
    onChange(v as ExamItem);
  };

  const SelectComp = SearchableSelect as unknown as React.FC<{
    items: ExamItem[];
    value: string;
    onChange: (v: ExamItem | ExamItem[]) => void;
    searchKeys: (keyof ExamItem)[];
    labelKey: keyof ExamItem;
    valueKey: keyof ExamItem;
    subLabelKey?: keyof ExamItem;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
    createText?: (kw: string) => string;
    emptyText?: string;
  }>;

  return (
    <SelectComp
      items={items}
      value={value}
      onChange={handleChange}
      searchKeys={searchKeys}
      labelKey={labelKey}
      valueKey={valueKey}
      subLabelKey={subLabelKey}
      placeholder={placeholder}
      allowCreate
      onCreate={handleCreate}
      createText={(kw) => `新建项目：${kw}`}
      emptyText="无匹配项目"
    />
  );
}

interface RisAppointment {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  phone: string;
  type: string;
  item: string;
  dept: string;
  doctor: string;
  date: string;
  time: string;
  status: string;
}

const INITIAL_APPOINTMENTS: RisAppointment[] = [];

export default function AppointmentPage() {
  const [appointments, setAppointments] = useState<RisAppointment[]>(INITIAL_APPOINTMENTS);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [currentAppt, setCurrentAppt] = useState<RisAppointment | null>(null);
  const [showDateDialog, setShowDateDialog] = useState(false);
  const [showAdvDialog, setShowAdvDialog] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dateFromDraft, setDateFromDraft] = useState('');
  const [dateToDraft, setDateToDraft] = useState('');
  const [advDept, setAdvDept] = useState('');
  const [advDoctor, setAdvDoctor] = useState('');
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');
  const [advDeptDraft, setAdvDeptDraft] = useState('');
  const [advDoctorDraft, setAdvDoctorDraft] = useState('');
  const [timeFromDraft, setTimeFromDraft] = useState('');
  const [timeToDraft, setTimeToDraft] = useState('');
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    gender: '男',
    age: 30,
    phone: '',
    type: 'CT',
    item: '',
    dept: '',
    doctor: '',
    date: new Date().toISOString().slice(0, 10),
    time: '09:00',
  });

  const imagingItems = useMemo(
    () => EXAM_ITEMS.filter((it) => it.type === 'imaging'),
    []
  );

  const filtered = appointments.filter((a) => {
    const matchKw = a.patientName.includes(searchKeyword) || a.patientId.includes(searchKeyword);
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchDateFrom = !dateFrom || a.date >= dateFrom;
    const matchDateTo = !dateTo || a.date <= dateTo;
    const matchDept = !advDept.trim() || a.dept.includes(advDept.trim());
    const matchDoctor = !advDoctor.trim() || a.doctor.includes(advDoctor.trim());
    const matchTimeFrom = !timeFrom || a.time >= timeFrom;
    const matchTimeTo = !timeTo || a.time <= timeTo;
    return (
      matchKw &&
      matchType &&
      matchStatus &&
      matchDateFrom &&
      matchDateTo &&
      matchDept &&
      matchDoctor &&
      matchTimeFrom &&
      matchTimeTo
    );
  });

  const activeFilterCount =
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0) +
    (advDept.trim() ? 1 : 0) +
    (advDoctor.trim() ? 1 : 0) +
    (timeFrom ? 1 : 0) +
    (timeTo ? 1 : 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-xs">待确认</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">已预约</Badge>;
      case 'arrived':
        return <Badge variant="secondary" className="text-xs">已签到</Badge>;
      case 'completed':
        return <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>;
      case 'urgent':
        return <Badge variant="destructive" className="text-xs">急诊</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="text-xs text-slate-500">已取消</Badge>;
      default:
        return null;
    }
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientId: '',
      gender: '男',
      age: 30,
      phone: '',
      type: 'CT',
      item: '',
      dept: '',
      doctor: '',
      date: new Date().toISOString().slice(0, 10),
      time: '09:00',
    });
  };

  const handleConfirmAppointment = () => {
    if (!formData.patientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    if (!formData.item.trim()) {
      toast.error('请选择检查项目');
      return;
    }
    const newAppt: RisAppointment = {
      id: `A${Date.now().toString().slice(-8)}`,
      patientName: formData.patientName,
      patientId: formData.patientId || `P${Math.floor(Math.random() * 9000 + 1000)}`,
      gender: formData.gender,
      age: formData.age,
      phone: formData.phone,
      type: formData.type,
      item: formData.item,
      dept: formData.dept || '未填写',
      doctor: formData.doctor || '未填写',
      date: formData.date,
      time: formData.time,
      status: 'confirmed',
    };
    setAppointments((prev) => [newAppt, ...prev]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`已为 ${newAppt.patientName} 预约 ${newAppt.item}`);
  };

  const handleConfirmArrival = (appt: RisAppointment) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appt.id ? { ...a, status: 'arrived' as const } : a))
    );
    toast.success(`${appt.patientName} 已确认到诊`);
  };

  const handleEditAppt = (appt: RisAppointment) => {
    setCurrentAppt(appt);
    setFormData({
      patientName: appt.patientName,
      patientId: appt.patientId,
      gender: appt.gender,
      age: appt.age,
      phone: appt.phone,
      type: appt.type,
      item: appt.item,
      dept: appt.dept,
      doctor: appt.doctor,
      date: appt.date,
      time: appt.time,
    });
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!currentAppt) return;
    setAppointments((prev) =>
      prev.map((a) => (a.id === currentAppt.id ? { ...a, ...formData } : a))
    );
    setShowEditDialog(false);
    setCurrentAppt(null);
    toast.success('预约信息已更新');
  };

  const handleCancelAppt = (appt: RisAppointment) => {
    setCurrentAppt(appt);
    setShowCancelDialog(true);
  };

  const confirmCancel = () => {
    if (!currentAppt) return;
    setAppointments((prev) =>
      prev.map((a) => (a.id === currentAppt.id ? { ...a, status: 'cancelled' as const } : a))
    );
    setShowCancelDialog(false);
    setCurrentAppt(null);
    toast.success(`已取消 ${currentAppt.patientName} 的预约`);
  };

  const handlePatientChange = (patient: Patient) => {
    setFormData({
      ...formData,
      patientName: patient.name,
      patientId: patient.patientNo,
      gender: patient.gender || '男',
      age: Number(patient.age) || 30,
    });
  };

  const handleDeptChange = (dept: HisDepartment) => {
    setFormData({ ...formData, dept: dept.name });
  };

  const handleDoctorChange = (doctor: Doctor) => {
    setFormData({ ...formData, doctor: doctor.name });
  };

  const handleExamItemChange = (item: ExamItem) => {
    setFormData({
      ...formData,
      item: item.name,
      type: item.category === '放射科' ? 'CT' : item.category === '超声科' ? 'US' : 'DR',
    });
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
      MG: 'bg-pink-100 text-pink-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[type] || 'bg-slate-100 text-slate-700'}`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">预约登记</h1>
            <p className="text-sm text-slate-500">检查预约列表 · 新增预约</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增预约
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/ID"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="CT">CT</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="DR">DR/X光</SelectItem>
              <SelectItem value="US">超声</SelectItem>
              <SelectItem value="MG">钼靶</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待确认</SelectItem>
              <SelectItem value="confirmed">已预约</SelectItem>
              <SelectItem value="arrived">已签到</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="cancelled">已取消</SelectItem>
            </SelectContent>
          </Select>
           <Button variant="outline" size="sm" className="h-9" onClick={() => { setDateFromDraft(dateFrom); setDateToDraft(dateTo); setShowDateDialog(true); }}>
             <Calendar className="w-4 h-4 mr-1" />
             {dateFrom || dateTo ? `${dateFrom || '不限'} ~ ${dateTo || '不限'}` : '选择日期'}
           </Button>
           <Button variant="outline" size="sm" className="h-9 ml-auto" onClick={() => {
             setAdvDeptDraft(advDept);
             setAdvDoctorDraft(advDoctor);
             setTimeFromDraft(timeFrom);
             setTimeToDraft(timeTo);
             setShowAdvDialog(true);
           }}>
             <Filter className="w-4 h-4 mr-1" />
             高级筛选{activeFilterCount > 0 ? `（${activeFilterCount}）` : ''}
           </Button>
           {activeFilterCount > 0 && (
             <Button
               variant="ghost"
               size="sm"
               className="h-9 text-slate-500"
               onClick={() => {
                 setDateFrom('');
                 setDateTo('');
                 setAdvDept('');
                 setAdvDoctor('');
                 setTimeFrom('');
                 setTimeTo('');
               }}
             >
               清空筛选
             </Button>
           )}
        </CardContent>
      </Card>

      {/* 预约列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            预约列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>预约编号</TableHead>
                <TableHead>患者信息</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>预约日期</TableHead>
                <TableHead>预约时段</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((appt) => (
                <TableRow key={appt.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{appt.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{appt.patientName}</div>
                        <div className="text-xs text-slate-400">
                          {appt.gender} · {formatAge(appt.age)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(appt.type)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.item}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.time}</TableCell>
                  <TableCell>{getStatusBadge(appt.status)}</TableCell>
                   <TableCell className="text-right">
                     <div className="flex justify-end gap-2">
                       {appt.status === 'pending' && (
                         <button
                           className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                           onClick={() => handleConfirmArrival(appt)}
                         >
                           确认
                         </button>
                       )}
                       {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                         <button
                           className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                           onClick={() => handleEditAppt(appt)}
                         >
                           编辑
                         </button>
                       )}
                       {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                         <button
                           className="text-sm text-red-500 hover:text-red-600 font-medium"
                           onClick={() => handleCancelAppt(appt)}
                         >
                           取消
                         </button>
                       )}
                     </div>
                   </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增预约弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { if (!o) resetForm(); setShowAddDialog(o); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新增检查预约</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
              <PatientSelect
                value={formData.patientName ? formData.patientName : ''}
                onChange={handlePatientChange}
                allowCreate
                placeholder="搜索或输入患者姓名"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">患者ID</Label>
              <Input
                className="h-9 text-sm"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">检查类型 <span className="text-red-500">*</span></Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CT">CT</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="DR">DR/X光</SelectItem>
                  <SelectItem value="US">超声</SelectItem>
                  <SelectItem value="MG">钼靶</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请项目 <span className="text-red-500">*</span></Label>
              <ImagingItemSelect
                items={imagingItems}
                value={formData.item}
                onChange={handleExamItemChange}
                placeholder="搜索检查项目"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请科室</Label>
              <DepartmentSelect
                value={formData.dept}
                onChange={handleDeptChange}
                allowCreate
                placeholder="搜索或输入科室"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请医生</Label>
              <DoctorSelect
                value={formData.doctor}
                onChange={handleDoctorChange}
                allowCreate
                placeholder="搜索或输入医生"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约日期 <span className="text-red-500">*</span></Label>
              <Input
                type="date"
                className="h-9 text-sm"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约时段 <span className="text-red-500">*</span></Label>
              <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
                    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>取消</Button>
            <Button onClick={handleConfirmAppointment}>确认预约</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑预约弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>编辑检查预约</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
              <PatientSelect
                value={formData.patientName}
                onChange={handlePatientChange}
                allowCreate
                placeholder="搜索或输入患者姓名"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">患者ID</Label>
              <Input
                className="h-9 text-sm"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">检查类型 <span className="text-red-500">*</span></Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CT">CT</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="DR">DR/X光</SelectItem>
                  <SelectItem value="US">超声</SelectItem>
                  <SelectItem value="MG">钼靶</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请项目 <span className="text-red-500">*</span></Label>
              <ImagingItemSelect
                items={imagingItems}
                value={formData.item}
                onChange={handleExamItemChange}
                placeholder="搜索检查项目"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请科室</Label>
              <DepartmentSelect
                value={formData.dept}
                onChange={handleDeptChange}
                allowCreate
                placeholder="搜索或输入科室"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请医生</Label>
              <DoctorSelect
                value={formData.doctor}
                onChange={handleDoctorChange}
                allowCreate
                placeholder="搜索或输入医生"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约日期 <span className="text-red-500">*</span></Label>
              <Input
                type="date"
                className="h-9 text-sm"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约时段 <span className="text-red-500">*</span></Label>
              <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
                    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setCurrentAppt(null); }}>取消</Button>
            <Button onClick={handleSaveEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 取消预约确认弹窗 */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认取消预约</DialogTitle>
            <DialogDescription>
              确定要取消该患者的检查预约吗？取消后预约状态将变更为已取消。
            </DialogDescription>
          </DialogHeader>
          {currentAppt && (
            <div className="py-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
              <div className="font-medium">{currentAppt.patientName} - {currentAppt.item}</div>
              <div className="text-xs mt-1">预约号：{currentAppt.id} · 日期：{currentAppt.date} {currentAppt.time}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCancelDialog(false); setCurrentAppt(null); }}>返回</Button>
            <Button variant="destructive" onClick={confirmCancel}>
              <XCircle className="w-4 h-4 mr-1" />
              确认取消
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 日期筛选弹窗 */}
      <Dialog open={showDateDialog} onOpenChange={setShowDateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>按预约日期筛选</DialogTitle>
            <DialogDescription>留空表示不限该端日期。</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">起始日期</Label>
              <Input type="date" className="h-9 text-sm" value={dateFromDraft} onChange={(e) => setDateFromDraft(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">截止日期</Label>
              <Input type="date" className="h-9 text-sm" value={dateToDraft} onChange={(e) => setDateToDraft(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDateFromDraft(''); setDateToDraft(''); setDateFrom(''); setDateTo(''); setShowDateDialog(false); }}>
              清除
            </Button>
            <Button
              onClick={() => {
                if (dateFromDraft && dateToDraft && dateFromDraft > dateToDraft) {
                  toast.error('起始日期不能晚于截止日期');
                  return;
                }
                setDateFrom(dateFromDraft);
                setDateTo(dateToDraft);
                setShowDateDialog(false);
                toast.success('日期筛选已应用');
              }}
            >
              应用
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 高级筛选弹窗 */}
      <Dialog open={showAdvDialog} onOpenChange={setShowAdvDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>高级筛选</DialogTitle>
            <DialogDescription>按申请科室、申请医师与预约时段组合筛选。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">申请科室</Label>
              <Input className="h-9 text-sm" placeholder="输入科室关键词，如 放射科" value={advDeptDraft} onChange={(e) => setAdvDeptDraft(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请医师</Label>
              <Input className="h-9 text-sm" placeholder="输入医师姓名关键词" value={advDoctorDraft} onChange={(e) => setAdvDoctorDraft(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">时段起</Label>
                <Input type="time" className="h-9 text-sm" value={timeFromDraft} onChange={(e) => setTimeFromDraft(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">时段止</Label>
                <Input type="time" className="h-9 text-sm" value={timeToDraft} onChange={(e) => setTimeToDraft(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAdvDeptDraft(''); setAdvDoctorDraft(''); setTimeFromDraft(''); setTimeToDraft(''); setAdvDept(''); setAdvDoctor(''); setTimeFrom(''); setTimeTo(''); setShowAdvDialog(false); }}>
              清除
            </Button>
            <Button
              onClick={() => {
                setAdvDept(advDeptDraft);
                setAdvDoctor(advDoctorDraft);
                setTimeFrom(timeFromDraft);
                setTimeTo(timeToDraft);
                setShowAdvDialog(false);
                toast.success('已应用高级筛选');
              }}
            >
              应用
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
