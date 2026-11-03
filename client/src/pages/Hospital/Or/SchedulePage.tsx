import { useState, useMemo, useEffect } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import {
  CalendarDays,
  Plus,
  X,
  Filter,
  Scissors,
  AlertTriangle,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { Button } from '@client/src/components/ui/button';
import {
  ANESTHESIA_TYPES,
  INCISION_GRADES,
  HEALING_GRADES,
} from '@client/src/data/surgery-library';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
];

interface OperatingRoomOption {
  id: string;
  name: string;
}

const OPERATING_ROOMS: OperatingRoomOption[] = [
  { id: '第一手术室', name: '第一手术室' },
  { id: '第二手术室', name: '第二手术室' },
  { id: '第三手术室', name: '第三手术室' },
  { id: '第四手术室', name: '第四手术室' },
  { id: '第五手术室', name: '第五手术室' },
  { id: '急诊手术室', name: '急诊手术室' },
  { id: '门诊手术室', name: '门诊手术室' },
];

const formatDate = (date: Date | undefined): string => {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseDate = (str: string): Date | undefined => {
  if (!str) return undefined;
  const parts = str.split('-');
  if (parts.length !== 3) return undefined;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return isNaN(d.getTime()) ? undefined : d;
};

interface Surgery {
  id: string;
  room: string;
  startTime: string;
  duration: number;
  patient: string;
  surgeries: string[];
  surgeon: string;
  type: string;
  anesthesiaType: string;
  anesthesiologistName: string;
  surgeryDate: string;
  status: string;
  requestId?: string;
  gender?: string;
  age?: number;
  dept?: string;
}

export default function SchedulePage() {
  const ROOMS = useMemo(
    () => OPERATING_ROOMS.map((r) => r.name),
    []
  );
  const [rawSurgeries, setRawSurgeries] = useLocalStorage<(Surgery & { surgery?: string })[]>('or_surgeries', []);
  const surgeries: Surgery[] = rawSurgeries.map((s) => ({
    ...s,
    surgeries: s.surgeries ?? (typeof s.surgery === 'string' && s.surgery ? [s.surgery] : []),
  }));
  const setSurgeries = (value: Surgery[] | ((prev: Surgery[]) => Surgery[])) => {
    setRawSurgeries((prevRaw) => {
      const prevMapped: Surgery[] = prevRaw.map((s) => ({
        ...s,
        surgeries: s.surgeries ?? (typeof s.surgery === 'string' && s.surgery ? [s.surgery] : []),
      }));
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (Surgery & { surgery?: string })[];
    });
  };
  // 一次性迁移：将 or_surgery_requests 中的申请同步到 or_surgeries
  useEffect(() => {
    try {
      const raw = localStorage.getItem('or_surgery_requests');
      if (!raw) return;
      const requests = JSON.parse(raw) as Array<Record<string, unknown>>;
      if (!Array.isArray(requests) || requests.length === 0) return;

      setRawSurgeries((prevRaw) => {
        const prevMapped: Surgery[] = prevRaw.map((s) => ({
          ...s,
          surgeries: s.surgeries ?? (typeof s.surgery === 'string' && s.surgery ? [s.surgery] : []),
          status: s.status ?? '已排班',
        }));
        const existingRequestIds = new Set(
          prevMapped.filter((s) => s.requestId).map((s) => s.requestId),
        );
        const toAdd: Surgery[] = [];
        for (const r of requests) {
          const rid = String(r.id ?? '');
          if (!rid || existingRequestIds.has(rid)) continue;
          const surgeriesArr = Array.isArray(r.surgeries)
            ? r.surgeries.filter((s: unknown) => typeof s === 'string' && s.trim())
            : typeof r.surgery === 'string' && r.surgery
              ? [r.surgery]
              : [];
          toAdd.push({
            id: `SCH${rid}${Date.now()}${Math.floor(Math.random() * 1000)}`,
            room: '',
            startTime: '08:00',
            duration: 2,
            patient: String(r.patient ?? ''),
            surgeries: surgeriesArr as string[],
            surgeon: String(r.doctor ?? ''),
            type: String(r.dept ?? ''),
            anesthesiaType: String(r.anesthesiaType ?? ''),
            anesthesiologistName: String(r.anesthesiologistName ?? ''),
            surgeryDate: String(r.date ?? ''),
            status: '已申请',
            requestId: rid,
            gender: typeof r.gender === 'string' ? r.gender : undefined,
            age: typeof r.age === 'number' ? r.age : undefined,
            dept: String(r.dept ?? ''),
          });
        }
        if (toAdd.length === 0) return prevRaw;
        return [...prevRaw, ...toAdd] as (Surgery & { surgery?: string })[];
      });
    } catch {
      // 迁移失败不影响主流程
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [formData, setFormData] = useState({
    patientName: '',
    gender: '男',
    age: '',
    surgeryName: '',
    surgeryNames: [''],
    surgeryType: '',
    surgeon: '',
    assistant: '',
    anesthesiaType: '全身麻醉（气管插管全麻）',
    anesthesiologistName: '',
    duration: '2',
    room: '第一手术室',
    appointmentTime: '08:00',
    diagnosis: '',
    postopDiagnosis: '',
    incisionGrade: 'I类切口（清洁切口）',
    healingGrade: '甲级愈合',
    surgeryDate: new Date().toISOString().split('T')[0],
  });

  const filteredSurgeries = selectedRoom === 'all'
    ? surgeries
    : surgeries.filter((s) => s.room === selectedRoom);

  const getTimePosition = (time: string) => {
    const [hour, min] = time.split(':').map(Number);
    const startHour = 8;
    return ((hour - startHour) * 60 + min) / (9 * 60) * 100;
  };

  const getDurationWidth = (duration: number) => {
    return (duration / 9) * 100;
  };

  const gradeBadgeClass = (_grade: string): string => {
    return 'bg-slate-100 text-slate-600';
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      '普通外科': 'bg-blue-500',
      '骨科': 'bg-emerald-500',
      '心胸外科': 'bg-red-500',
      '泌尿外科': 'bg-amber-500',
      '神经外科': 'bg-purple-500',
      '眼科': 'bg-cyan-500',
      '耳鼻喉科': 'bg-pink-500',
      '妇产科': 'bg-rose-500',
      '口腔科': 'bg-teal-500',
      '麻醉科': 'bg-indigo-500',
      '血管外科': 'bg-orange-500',
      '小儿外科': 'bg-yellow-500',
      '烧伤整形外科': 'bg-lime-500',
      '肝胆外科': 'bg-sky-500',
      '胃肠外科': 'bg-slate-500',
      '乳腺外科': 'bg-fuchsia-500',
      '甲状腺外科': 'bg-violet-500',
    };
    return colors[type] || 'bg-slate-500';
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      gender: '男',
      age: '',
      surgeryName: '',
      surgeryNames: [''],
       surgeryType: '',
      surgeon: '',
      assistant: '',
      anesthesiaType: '全身麻醉（气管插管全麻）',
      anesthesiologistName: '',
      duration: '2',
      room: '第一手术室',
      appointmentTime: '08:00',
      diagnosis: '',
      postopDiagnosis: '',
      incisionGrade: 'I类切口（清洁切口）',
      healingGrade: '甲级愈合',
      surgeryDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleSubmit = () => {
    if (!formData.patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!formData.surgeryNames.some((s) => s.trim())) {
      toast.error('请输入至少一个手术名称');
      return;
    }
    if (!formData.surgeon.trim()) {
      toast.error('请选择主刀医生');
      return;
    }
    const newSurgery: Surgery = {
      id: `S${Date.now()}`,
      room: formData.room,
      startTime: formData.appointmentTime,
      duration: Number(formData.duration) || 2,
      patient: formData.patientName,
      surgeries: formData.surgeryNames.filter((s) => s.trim()),
      surgeon: formData.surgeon,
       type: formData.surgeryType,
       anesthesiaType: formData.anesthesiaType,
       anesthesiologistName: formData.anesthesiologistName,
       surgeryDate: formData.surgeryDate,
       status: '已排班',
     };
    setSurgeries((prev) => [...prev, newSurgery]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`手术申请已提交：${formData.patientName} - ${formData.surgeryNames.filter((s) => s.trim()).join('、')}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术排班</h1>
            <p className="text-sm text-slate-500">手术室排班表</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增手术申请
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">手术间：</span>
            <Select value={selectedRoom} onValueChange={setSelectedRoom}>
              <SelectTrigger className="h-8 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部手术间</SelectItem>
                {ROOMS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-slate-500">今日手术：</span>
            <Badge variant="secondary">{filteredSurgeries.length} 台</Badge>
          </div>
        </CardContent>
      </Card>

      {/* 手术排班表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Scissors className="w-4 h-4 text-blue-600" />
            手术排班表
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[1000px]">
              {/* 时间轴头部 */}
              <div className="flex border-b border-slate-200 bg-slate-50">
                <div className="w-20 flex-shrink-0 px-2 py-2 text-xs font-medium text-slate-500 text-center border-r border-slate-200">
                  手术间
                </div>
                <div className="flex-1 relative h-9">
                  {TIME_SLOTS.map((time, idx) => (
                    <div
                      key={time}
                      className="absolute top-0 text-xs text-slate-500 border-l border-slate-200 pl-1"
                      style={{ left: `${(idx / (TIME_SLOTS.length - 1)) * 100}%` }}
                    >
                      {time}
                    </div>
                  ))}
                </div>
              </div>

              {/* 手术间行 */}
              {ROOMS.map((room) => {
                const roomSurgeries = filteredSurgeries.filter((s) => s.room === room);
                return (
                  <div key={room} className="flex border-b border-slate-200 last:border-b-0">
                    <div className="w-20 flex-shrink-0 px-2 py-3 text-sm font-medium text-slate-700 text-center border-r border-slate-200 bg-slate-50/50">
                      {room}
                    </div>
                    <div className="flex-1 relative h-14">
                      {roomSurgeries.map((surgery) => (
                        <div
                          key={surgery.id}
                          className={`absolute top-1 bottom-1 ${getTypeColor(surgery.type)} text-white rounded px-2 py-1 overflow-hidden cursor-pointer hover:opacity-90 transition-opacity`}
                          style={{
                            left: `${getTimePosition(surgery.startTime)}%`,
                            width: `${Math.max(getDurationWidth(surgery.duration), 8)}%`,
                          }}
                          title={`${surgery.patient} - ${surgery.surgeries.join('、')} (${surgery.surgeon})`}
                        >
                          <div className="text-xs font-medium truncate">{surgery.patient}</div>
                          <div className="text-[10px] opacity-90 truncate">{surgery.surgeries[0] || ''}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 手术列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            今日手术清单
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">序号</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">手术间</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">时间</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">患者</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">手术名称</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">麻醉方式</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">手术类型</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">主刀医生</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">状态</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">时长</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {surgeries.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                    暂无手术安排
                  </td>
                </tr>
              ) : (
                surgeries.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-2">
                      <Badge variant="outline" className="text-xs">{s.room}</Badge>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{s.startTime}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">{s.patient}</td>
                    <td className="px-4 py-2 text-slate-600">
                      <div className="space-y-0.5">
                        {s.surgeries.length > 0 ? (
                          s.surgeries.map((surg, i) => (
                            <div key={i} className="leading-tight text-xs">{surg}</div>
                          ))
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-slate-600 text-xs">{s.anesthesiaType || '-'}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs text-white ${getTypeColor(s.type)}`}>
                        {s.type}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{s.surgeon}</td>
                    <td className="px-4 py-2">
                      <Badge variant="secondary" className="text-xs">{s.status || '已排班'}</Badge>
                    </td>
                    <td className="px-4 py-2 text-slate-500">{s.duration}h</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 新增手术申请弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(open) => {
        setShowAddDialog(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增手术申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名</Label>
                <PatientSelect
                  value={formData.patientName}
                  onChange={(p) => setFormData({ ...formData, patientName: p.name })}
                  placeholder="搜索或输入患者姓名"
                  allowCreate
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">年龄</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="请输入年龄"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术室</Label>
                <SearchableSelect<OperatingRoomOption>
                  items={OPERATING_ROOMS}
                  value={formData.room}
                  onChange={(item) => {
                    const room = Array.isArray(item) ? item[0] : item;
                    setFormData({ ...formData, room: room.name });
                  }}
                  searchKeys={['name']}
                  labelKey="name"
                  valueKey="id"
                  placeholder="请选择手术室"
                  allowCreate={false}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">麻醉医师</Label>
                <AnesthesiologistSelect
                  value={formData.anesthesiologistName}
                  onChange={(a) => setFormData({ ...formData, anesthesiologistName: a.name })}
                  placeholder="请选择麻醉医师"
                  allowCreate
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
               <div className="space-y-1">
                 <Label className="text-xs">手术科室</Label>
                  <DepartmentSelect
                    value={formData.surgeryType}
                    onChange={(d) => {
                      setFormData({ ...formData, surgeryType: d.name });
                    }}
                    placeholder="请选择手术科室"
                    allowCreate
                  />
               </div>
               <div className="space-y-1 col-span-2">
                <Label className="text-xs">手术名称</Label>
                <div className="space-y-2">
                  {formData.surgeryNames.map((surg, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        readOnly
                        value={surg}
                        placeholder="点击选择手术名称"
                        onClick={() => setSurgeryPickerOpen(true)}
                        className="cursor-pointer bg-white h-9 text-sm flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 flex-shrink-0"
                        onClick={() => setFormData({
                          ...formData,
                          surgeryNames: formData.surgeryNames.filter((_, i) => i !== idx),
                        })}
                        disabled={formData.surgeryNames.length <= 1}
                        aria-label="删除手术"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData({ ...formData, surgeryNames: [...formData.surgeryNames, ''] })}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-1" /> 添加手术
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">麻醉方式</Label>
                <Select value={formData.anesthesiaType} onValueChange={(v) => setFormData({ ...formData, anesthesiaType: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="请选择麻醉方式" /></SelectTrigger>
                  <SelectContent>
                    {ANESTHESIA_TYPES.map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">主刀医生</Label>
                <DoctorSelect
                  value={formData.surgeon}
                  onChange={(d) => setFormData({ ...formData, surgeon: d.name })}
                  placeholder="搜索或输入主刀医生姓名"
                  allowCreate
                />
              </div>
               <div className="space-y-1">
                 <Label className="text-xs">助手</Label>
                 <DoctorSelect
                   value={formData.assistant}
                   onChange={(d) => setFormData({ ...formData, assistant: d.name })}
                   placeholder="搜索或输入助手姓名"
                   allowCreate
                 />
               </div>
              <div className="space-y-1">
                <Label className="text-xs">预约时间</Label>
                <Select value={formData.appointmentTime} onValueChange={(v) => setFormData({ ...formData, appointmentTime: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预计时长（小时）</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="2"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.surgeryDate}
                  onChange={(e) => setFormData({ ...formData, surgeryDate: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">术前诊断</Label>
                <IcdSearchInput
                  value={formData.diagnosis}
                  onChange={(val) => setFormData({ ...formData, diagnosis: val })}
                  icdVersion="all"
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                  rows={2}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">术后诊断</Label>
                <IcdSearchInput
                  value={formData.postopDiagnosis}
                  onChange={(val) => setFormData({ ...formData, postopDiagnosis: val })}
                  icdVersion="all"
                  placeholder="搜索术后诊断名称或ICD编码"
                  rows={2}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">切口等级</Label>
                <Select value={formData.incisionGrade} onValueChange={(v) => setFormData({ ...formData, incisionGrade: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCISION_GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预计愈合等级</Label>
                <Select value={formData.healingGrade} onValueChange={(v) => setFormData({ ...formData, healingGrade: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HEALING_GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
             <Button onClick={handleSubmit}>提交申请</Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

      {/* 手术选择器 */}
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const item = items[0];
          if (item) {
            setFormData({ ...formData, surgeryNames: [...formData.surgeryNames, item.name] });
          }
        }}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
