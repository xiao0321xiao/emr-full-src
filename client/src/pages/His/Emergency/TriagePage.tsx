import { useState } from 'react';
import { Ambulance, AlertTriangle, UserRound, Clock, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';

interface EmergencyPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  triageLevel: 1 | 2 | 3 | 4;
  chiefComplaint: string;
  arrivalTime: string;
  status: 'triage' | 'waiting' | 'treating' | 'admitted' | 'transferred' | 'discharged';
  department: string;
  vitals?: { bp: string; hr: number; temp: number; spo2: number };
}

const patients: EmergencyPatient[] = [
  { id: '1', name: '张大爷', gender: '男', age: 72, triageLevel: 1, chiefComplaint: '胸闷胸痛2小时，怀疑心梗', arrivalTime: '09:32', status: 'treating', department: '心内科', vitals: { bp: '160/100', hr: 110, temp: 37.2, spo2: 92 } },
  { id: '2', name: '李阿姨', gender: '女', age: 65, triageLevel: 2, chiefComplaint: '呼吸困难，咳嗽伴血丝', arrivalTime: '09:45', status: 'treating', department: '呼吸内科', vitals: { bp: '140/90', hr: 95, temp: 38.5, spo2: 88 } },
  { id: '3', name: '王师傅', gender: '男', age: 45, triageLevel: 2, chiefComplaint: '高处坠落，右腿剧痛', arrivalTime: '09:50', status: 'waiting', department: '骨科', vitals: { bp: '120/80', hr: 100, temp: 36.8, spo2: 96 } },
  { id: '4', name: '赵女士', gender: '女', age: 28, triageLevel: 3, chiefComplaint: '腹痛伴恶心呕吐', arrivalTime: '10:05', status: 'waiting', department: '消化内科', vitals: { bp: '110/70', hr: 85, temp: 37.5, spo2: 98 } },
  { id: '5', name: '陈小朋友', gender: '男', age: 6, triageLevel: 3, chiefComplaint: '发热39度，精神差', arrivalTime: '10:15', status: 'waiting', department: '儿科', vitals: { bp: '100/60', hr: 120, temp: 39.2, spo2: 97 } },
  { id: '6', name: '刘老师', gender: '女', age: 38, triageLevel: 4, chiefComplaint: '感冒咳嗽，轻度发热', arrivalTime: '10:20', status: 'waiting', department: '普通内科', vitals: { bp: '115/75', hr: 78, temp: 37.8, spo2: 98 } },
  { id: '7', name: '孙大叔', gender: '男', age: 60, triageLevel: 2, chiefComplaint: '突发头晕，左侧肢体无力', arrivalTime: '10:30', status: 'treating', department: '神经内科', vitals: { bp: '180/110', hr: 90, temp: 36.8, spo2: 95 } },
  { id: '8', name: '周女士', gender: '女', age: 50, triageLevel: 1, chiefComplaint: '昏迷不醒，呼之不应', arrivalTime: '10:45', status: 'treating', department: 'ICU', vitals: { bp: '80/50', hr: 130, temp: 39.5, spo2: 85 } },
  { id: '9', name: '吴先生', gender: '男', age: 55, triageLevel: 3, chiefComplaint: '急性肠胃炎，腹泻水样便', arrivalTime: '08:30', status: 'admitted', department: '消化内科' },
  { id: '10', name: '郑阿姨', gender: '女', age: 70, triageLevel: 2, chiefComplaint: '胸闷气短，房颤病史', arrivalTime: '08:15', status: 'transferred', department: '心内科' },
];

const triageColors: Record<number, { bg: string; label: string; text: string }> = {
  1: { bg: 'bg-red-500', label: 'I级 - 危急', text: 'text-red-700' },
  2: { bg: 'bg-orange-500', label: 'II级 - 危重', text: 'text-orange-700' },
  3: { bg: 'bg-amber-500', label: 'III级 - 急症', text: 'text-amber-700' },
  4: { bg: 'bg-green-500', label: 'IV级 - 非急症', text: 'text-green-700' },
};

const statusMap: Record<string, { label: string; className: string }> = {
  triage: { label: '分诊中', className: 'bg-blue-100 text-blue-700' },
  waiting: { label: '候诊中', className: 'bg-amber-100 text-amber-700' },
  treating: { label: '救治中', className: 'bg-red-100 text-red-700' },
  admitted: { label: '收住院', className: 'bg-green-100 text-green-700' },
  transferred: { label: '转院', className: 'bg-purple-100 text-purple-700' },
  discharged: { label: '离院', className: 'bg-slate-100 text-slate-500' },
};

export default function EmergencyTriagePage() {
  const [levelFilter, setLevelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  const filtered = patients.filter((p) => {
    if (levelFilter && p.triageLevel !== Number(levelFilter)) return false;
    if (statusFilter && p.status !== statusFilter) return false;
    if (searchText && !p.name.includes(searchText)) return false;
    return true;
  });

  const level1Count = patients.filter((p) => p.triageLevel === 1).length;
  const level2Count = patients.filter((p) => p.triageLevel === 2).length;
  const treatingCount = patients.filter((p) => p.status === 'treating').length;
  const waitingCount = patients.filter((p) => p.status === 'waiting').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">急诊分诊</h1>
          <p className="text-sm text-slate-500 mt-1">四级分诊管理，绿色通道优先救治</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Ambulance className="w-4 h-4 mr-2" />
            120接诊
          </Button>
          <Button>
            <UserRound className="w-4 h-4 mr-2" />
            新增患者
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">I级危急</div>
            <div className="text-2xl font-bold text-red-600 mt-1">{level1Count}人</div>
            <div className="text-xs text-slate-400 mt-1">立即抢救</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">II级危重</div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{level2Count}人</div>
            <div className="text-xs text-slate-400 mt-1">优先处理</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">救治中</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{treatingCount}人</div>
            <div className="text-xs text-slate-400 mt-1">各科室处置</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">候诊中</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{waitingCount}人</div>
            <div className="text-xs text-slate-400 mt-1">等待叫号</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Input placeholder="搜索患者姓名..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            </div>
            <div className="w-40">
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部分级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部分级</SelectItem>
                  <SelectItem value="1">I级 - 危急</SelectItem>
                  <SelectItem value="2">II级 - 危重</SelectItem>
                  <SelectItem value="3">III级 - 急症</SelectItem>
                  <SelectItem value="4">IV级 - 非急症</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="triage">分诊中</SelectItem>
                  <SelectItem value="waiting">候诊中</SelectItem>
                  <SelectItem value="treating">救治中</SelectItem>
                  <SelectItem value="admitted">收住院</SelectItem>
                  <SelectItem value="transferred">转院</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            急诊患者列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {filtered.map((p) => (
              <div
                key={p.id}
                className={`p-3 rounded-lg border-l-4 transition-all hover:shadow-md ${
                  p.triageLevel === 1 ? 'border-l-red-500 bg-red-50/30' :
                  p.triageLevel === 2 ? 'border-l-orange-500 bg-orange-50/30' :
                  p.triageLevel === 3 ? 'border-l-amber-500 bg-amber-50/20' :
                  'border-l-green-500 bg-green-50/20'
                }`}
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: p.triageLevel === 1 ? '#ef4444' : p.triageLevel === 2 ? '#f97316' : p.triageLevel === 3 ? '#f59e0b' : '#22c55e' }}>
                    {p.triageLevel}
                  </div>
                  <div className="ml-3 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{p.name}</span>
                      <Badge className={triageColors[p.triageLevel].text.replace('text-', 'bg-').replace('-700', '-100 text-')} style={{ color: p.triageLevel === 1 ? '#dc2626' : p.triageLevel === 2 ? '#ea580c' : p.triageLevel === 3 ? '#d97706' : '#16a34a', backgroundColor: p.triageLevel === 1 ? '#fee2e2' : p.triageLevel === 2 ? '#ffedd5' : p.triageLevel === 3 ? '#fef3c7' : '#dcfce7' }}>
                        {triageColors[p.triageLevel].label}
                      </Badge>
                      <span className="text-sm text-slate-500">{p.gender} / {p.age}岁</span>
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      {p.chiefComplaint}
                    </div>
                    {p.vitals && (
                      <div className="flex gap-4 mt-2 text-xs text-slate-500">
                        <span>BP: {p.vitals.bp}</span>
                        <span>HR: {p.vitals.hr}</span>
                        <span>体温: {p.vitals.temp}℃</span>
                        <span>SpO2: {p.vitals.spo2}%</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <Badge className={statusMap[p.status].className}>
                      {statusMap[p.status].label}
                    </Badge>
                    <div className="text-xs text-slate-500 mt-1 flex items-center justify-end gap-1">
                      <Clock className="w-3 h-3" />
                      {p.arrivalTime}
                    </div>
                    <div className="text-xs text-slate-500">{p.department}</div>
                  </div>
                  <Button size="sm" variant="outline" className="ml-3">
                    查看详情
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
