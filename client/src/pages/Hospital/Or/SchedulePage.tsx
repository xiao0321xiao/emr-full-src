import { useState } from 'react';
import {
  CalendarDays,
  Plus,
  Filter,
  Scissors,
  User,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { Button } from '@client/src/components/ui/button';
import {
  SURGERY_DEPARTMENTS,
  ANESTHESIA_TYPES,
  INCISION_GRADES,
  HEALING_GRADES,
  searchSurgeries,
  getSurgeriesByDept,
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

const ROOMS = ['OR-01', 'OR-02', 'OR-03', 'OR-04', 'OR-05', 'OR-06', 'OR-07', 'OR-08'];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
];

interface Surgery {
  id: string;
  room: string;
  startTime: string;
  duration: number; // hours
  patient: string;
  surgery: string;
  surgeon: string;
  type: string;
  anesthesiaType: string;
}

const MOCK_SURGERIES: Surgery[] = [
  { id: 'S1', room: 'OR-01', startTime: '08:00', duration: 4, patient: '张大爷', surgery: '冠状动脉旁路移植术', surgeon: '王主任', type: '心胸外科', anesthesiaType: '全身麻醉（气管插管全麻）' },
  { id: 'S2', room: 'OR-01', startTime: '13:00', duration: 3, patient: '李大爷', surgery: '心脏瓣膜置换术', surgeon: '王主任', type: '心胸外科', anesthesiaType: '全身麻醉（静吸复合）' },
  { id: 'S3', room: 'OR-02', startTime: '08:30', duration: 3, patient: '刘大爷', surgery: '全髋关节置换术', surgeon: '李主任', type: '骨科', anesthesiaType: '椎管内麻醉-腰硬联合' },
  { id: 'S4', room: 'OR-02', startTime: '14:00', duration: 2.5, patient: '陈阿姨', surgery: '膝关节置换术', surgeon: '李主任', type: '骨科', anesthesiaType: '椎管内麻醉-硬膜外阻滞' },
  { id: 'S5', room: 'OR-03', startTime: '08:00', duration: 1.5, patient: '陈小明', surgery: '阑尾切除术', surgeon: '赵医生', type: '普通外科', anesthesiaType: '全身麻醉（静脉全麻）' },
  { id: 'S6', room: 'OR-03', startTime: '10:30', duration: 2, patient: '周女士', surgery: '胆囊切除术', surgeon: '孙主任', type: '普通外科', anesthesiaType: '全身麻醉（气管插管全麻）' },
  { id: 'S7', room: 'OR-03', startTime: '13:30', duration: 1, patient: '孙先生', surgery: '腹股沟疝修补术', surgeon: '赵医生', type: '普通外科', anesthesiaType: '椎管内麻醉-腰麻（蛛网膜下腔阻滞）' },
  { id: 'S8', room: 'OR-05', startTime: '09:30', duration: 1.5, patient: '周阿姨', surgery: '腹腔镜胆囊切除术', surgeon: '孙主任', type: '普通外科', anesthesiaType: '全身麻醉（气管插管全麻）' },
  { id: 'S9', room: 'OR-05', startTime: '14:00', duration: 2, patient: '吴女士', surgery: '子宫肌瘤切除术', surgeon: '钱医生', type: '妇产科', anesthesiaType: '椎管内麻醉-腰硬联合' },
  { id: 'S10', room: 'OR-07', startTime: '10:00', duration: 2, patient: '吴大爷', surgery: '经尿道前列腺电切术', surgeon: '钱主任', type: '泌尿外科', anesthesiaType: '椎管内麻醉-腰麻（蛛网膜下腔阻滞）' },
  { id: 'S11', room: 'OR-07', startTime: '14:30', duration: 1.5, patient: '郑先生', surgery: '经皮肾镜碎石取石术', surgeon: '钱主任', type: '泌尿外科', anesthesiaType: '全身麻醉（静脉全麻）' },
  { id: 'S12', room: 'OR-08', startTime: '08:00', duration: 2, patient: '王女士', surgery: '甲状腺次全切除术', surgeon: '郑医生', type: '普通外科', anesthesiaType: '全身麻醉（气管插管全麻）' },
  { id: 'S13', room: 'OR-08', startTime: '13:00', duration: 1.5, patient: '李阿姨', surgery: '乳腺肿块切除术', surgeon: '郑医生', type: '普通外科', anesthesiaType: '全身麻醉（静脉全麻）' },
];

const SURGEONS = ['王主任', '李主任', '孙主任', '钱主任', '赵医生', '郑医生', '冯医生', '陈医生'];

export default function SchedulePage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [surgerySearch, setSurgerySearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    gender: '男',
    age: '',
    surgeryName: '',
    surgeryType: '普通外科',
    surgeon: '王主任',
    assistant: '',
    anesthesiaType: '全身麻醉（气管插管全麻）',
    duration: '2',
    room: 'OR-01',
    appointmentTime: '08:00',
    diagnosis: '',
    postopDiagnosis: '',
    incisionGrade: 'I类切口（清洁切口）',
    healingGrade: '甲级愈合',
    surgeryDate: new Date().toISOString().split('T')[0],
  });

  const filteredSurgeries = selectedRoom === 'all'
    ? MOCK_SURGERIES
    : MOCK_SURGERIES.filter((s) => s.room === selectedRoom);

  const getTimePosition = (time: string) => {
    const [hour, min] = time.split(':').map(Number);
    const startHour = 8;
    return ((hour - startHour) * 60 + min) / (9 * 60) * 100;
  };

  const getDurationWidth = (duration: number) => {
    return (duration / 9) * 100;
  };

  const surgerySuggestions = surgerySearch
    ? searchSurgeries(surgerySearch).slice(0, 20)
    : formData.surgeryType
      ? getSurgeriesByDept(formData.surgeryType).slice(0, 30)
      : [];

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术排班</h1>
            <p className="text-sm text-slate-500">手术室排班表 · 2024年1月15日</p>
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
                          title={`${surgery.patient} - ${surgery.surgery} (${surgery.surgeon})`}
                        >
                          <div className="text-xs font-medium truncate">{surgery.patient}</div>
                          <div className="text-[10px] opacity-90 truncate">{surgery.surgery}</div>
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
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">时长</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {MOCK_SURGERIES.map((s, idx) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-2">
                    <Badge variant="outline" className="text-xs">{s.room}</Badge>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{s.startTime}</td>
                  <td className="px-4 py-2 font-medium text-slate-800">{s.patient}</td>
                  <td className="px-4 py-2 text-slate-600">{s.surgery}</td>
                  <td className="px-4 py-2 text-slate-600 text-xs">{s.anesthesiaType || '-'}</td>
                  <td className="px-4 py-2">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs text-white ${getTypeColor(s.type)}`}>
                      {s.type}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{s.surgeon}</td>
                  <td className="px-4 py-2 text-slate-500">{s.duration}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 新增手术申请弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增手术申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  placeholder="请输入患者姓名"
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
                <Label className="text-xs">手术间</Label>
                <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOMS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">手术科室</Label>
                <Select
                  value={formData.surgeryType}
                  onValueChange={(v) => {
                    setFormData({ ...formData, surgeryType: v });
                    setSurgerySearch('');
                  }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SURGERY_DEPARTMENTS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 relative">
                <Label className="text-xs">手术名称（可搜索）</Label>
                <Input
                  className="h-9 text-sm"
                  value={surgerySearch || formData.surgeryName}
                  onChange={(e) => {
                    setSurgerySearch(e.target.value);
                    setFormData({ ...formData, surgeryName: e.target.value });
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="输入关键词搜索手术名称"
                />
                {showSuggestions && surgerySuggestions.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {surgerySuggestions.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="px-3 py-1.5 text-sm hover:bg-slate-50 cursor-pointer"
                        onMouseDown={() => {
                          setFormData({ ...formData, surgeryName: item.name, surgeryType: item.dept });
                          setSurgerySearch('');
                          setShowSuggestions(false);
                        }}
                      >
                        <div className="text-slate-800">{item.name}</div>
                        <div className="text-xs text-slate-400">{item.dept}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">麻醉方式</Label>
                <Select value={formData.anesthesiaType} onValueChange={(v) => setFormData({ ...formData, anesthesiaType: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANESTHESIA_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">主刀医生</Label>
                <Select value={formData.surgeon} onValueChange={(v) => setFormData({ ...formData, surgeon: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SURGEONS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">助手</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.assistant}
                  onChange={(e) => setFormData({ ...formData, assistant: e.target.value })}
                  placeholder="请输入助手姓名"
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
