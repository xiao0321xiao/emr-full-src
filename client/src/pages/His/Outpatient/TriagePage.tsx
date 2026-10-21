import { useState } from 'react';
import { UserPlus, Search, Clock, ChevronRight, Volume2 } from 'lucide-react';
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

interface TriagePatient {
  id: string;
  no: string;
  name: string;
  gender: string;
  age: number;
  department: string;
  doctor: string;
  status: 'waiting' | 'calling' | 'examining' | 'done';
  time: string;
  room: string;
}

const patients: TriagePatient[] = [
  { id: '1', no: 'A001', name: '张大爷', gender: '男', age: 65, department: '心内科', doctor: '张明华', status: 'examining', time: '09:00', room: '301诊室' },
  { id: '2', no: 'A002', name: '李阿姨', gender: '女', age: 58, department: '心内科', doctor: '张明华', status: 'calling', time: '09:15', room: '301诊室' },
  { id: '3', no: 'A003', name: '王师傅', gender: '男', age: 52, department: '心内科', doctor: '李建国', status: 'waiting', time: '09:30', room: '302诊室' },
  { id: '4', no: 'A004', name: '赵女士', gender: '女', age: 45, department: '心内科', doctor: '李建国', status: 'waiting', time: '09:45', room: '302诊室' },
  { id: '5', no: 'B001', name: '陈先生', gender: '男', age: 48, department: '消化内科', doctor: '王丽', status: 'examining', time: '09:05', room: '401诊室' },
  { id: '6', no: 'B002', name: '刘老师', gender: '女', age: 42, department: '消化内科', doctor: '王丽', status: 'waiting', time: '09:20', room: '401诊室' },
  { id: '7', no: 'B003', name: '孙大叔', gender: '男', age: 55, department: '消化内科', doctor: '赵伟', status: 'waiting', time: '09:35', room: '402诊室' },
  { id: '8', no: 'C001', name: '周红', gender: '女', age: 35, department: '妇产科', doctor: '周红', status: 'done', time: '08:30', room: '501诊室' },
  { id: '9', no: 'C002', name: '吴丽', gender: '女', age: 28, department: '妇产科', doctor: '周红', status: 'waiting', time: '09:10', room: '501诊室' },
  { id: '10', no: 'D001', name: '郑总', gender: '男', age: 50, department: '普外科', doctor: '刘强', status: 'waiting', time: '09:40', room: '201诊室' },
];

const statusMap: Record<string, { label: string; className: string }> = {
  waiting: { label: '候诊中', className: 'bg-amber-100 text-amber-700' },
  calling: { label: '叫号中', className: 'bg-blue-100 text-blue-700 animate-pulse' },
  examining: { label: '就诊中', className: 'bg-green-100 text-green-700' },
  done: { label: '已完成', className: 'bg-slate-100 text-slate-500' },
};

export default function TriagePage() {
  const [department, setDepartment] = useState('');
  const [doctor, setDoctor] = useState('');

  const depts = Array.from(new Set(patients.map((p) => p.department)));
  const doctors = Array.from(new Set(patients.map((p) => p.doctor)));

  const filtered = patients.filter((p) => {
    if (department && p.department !== department) return false;
    if (doctor && p.doctor !== doctor) return false;
    return true;
  });

  const waitingCount = filtered.filter((p) => p.status === 'waiting').length;
  const examiningCount = filtered.filter((p) => p.status === 'examining').length;
  const doneCount = filtered.filter((p) => p.status === 'done').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">分诊叫号</h1>
          <p className="text-sm text-slate-500 mt-1">门诊分诊排队与叫号管理</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Search className="w-4 h-4 mr-2" />
            现场挂号
          </Button>
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            预约报到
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
                  {depts.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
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
                  {doctors.map((d) => (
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
                <div className="text-4xl font-bold mt-1">{p.no}</div>
                <div className="text-lg mt-1">{p.name}</div>
                <div className="text-sm text-blue-200">{p.doctor}医生</div>
              </div>
            ))}
            {filtered.filter((p) => p.status === 'calling').length === 0 && (
              <div className="col-span-3 text-center text-blue-200 py-4">暂无叫号</div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">候诊队列</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {filtered.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center p-3 rounded-lg border transition-colors ${
                  p.status === 'calling' ? 'border-blue-300 bg-blue-50' :
                  p.status === 'examining' ? 'border-green-200 bg-green-50' :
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
                    <span className="font-bold text-slate-800">{p.name}</span>
                    <Badge className="bg-blue-50 text-blue-600">{p.no}</Badge>
                    <span className="text-sm text-slate-500">{p.gender} / {p.age}岁</span>
                  </div>
                  <div className="text-sm text-slate-500 mt-0.5">
                    {p.department} · {p.doctor}医生 · {p.room}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="w-4 h-4" />
                  {p.time}
                </div>
                <Badge className={`ml-3 ${statusMap[p.status].className}`}>
                  {statusMap[p.status].label}
                </Badge>
                {p.status === 'waiting' && (
                  <Button size="sm" variant="outline" className="ml-3">
                    叫号
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
