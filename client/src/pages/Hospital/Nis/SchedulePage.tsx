import { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Users,
  Clock,
  Sun,
  Moon,
  Sunset,
  Edit,
  Plus,
  User,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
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

const NURSES = [
  { id: 'N001', name: '张护士长', title: '护士长', level: 'N4' },
  { id: 'N002', name: '李护士', title: '主管护师', level: 'N3' },
  { id: 'N003', name: '王护士', title: '护师', level: 'N2' },
  { id: 'N004', name: '赵护士', title: '护师', level: 'N2' },
  { id: 'N005', name: '钱护士', title: '护士', level: 'N1' },
  { id: 'N006', name: '孙护士', title: '护士', level: 'N1' },
  { id: 'N007', name: '周护士', title: '护士', level: 'N1' },
  { id: 'N008', name: '吴护士', title: '见习护士', level: 'N0' },
];

// 生成一周排班数据
const generateSchedule = () => {
  const shifts = ['白班', '小夜', '大夜', '休息', '休假', '办公班', '治疗班'];
  const shiftColors: Record<string, string> = {
    '白班': 'bg-blue-100 text-blue-700 border-blue-200',
    '小夜': 'bg-purple-100 text-purple-700 border-purple-200',
    '大夜': 'bg-slate-700 text-white border-slate-800',
    '休息': 'bg-slate-100 text-slate-500 border-slate-200',
    '休假': 'bg-amber-100 text-amber-700 border-amber-200',
    '办公班': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    '治疗班': 'bg-pink-100 text-pink-700 border-pink-200',
  };

  const schedule: Record<string, string[]> = {};
  NURSES.forEach((nurse, ni) => {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      // 模拟排班规律
      const pattern = (ni + i) % 7;
      if (pattern === 6 || pattern === 5) {
        week.push(pattern === 5 ? '休息' : '休息');
      } else if (pattern === 0) {
        week.push('白班');
      } else if (pattern === 1) {
        week.push('白班');
      } else if (pattern === 2) {
        week.push(i === 2 ? '治疗班' : '白班');
      } else if (pattern === 3) {
        week.push('小夜');
      } else {
        week.push('大夜');
      }
    }
    // 护士长和个别调整
    if (nurse.level === 'N4') {
      week[0] = '办公班'; week[1] = '白班'; week[2] = '白班'; week[3] = '白班'; week[4] = '白班'; week[5] = '休息'; week[6] = '休息';
    }
    schedule[nurse.id] = week;
  });
  return { schedule, shiftColors };
};

const { schedule, shiftColors } = generateSchedule();

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const DATES = ['01/13', '01/14', '01/15', '01/16', '01/17', '01/18', '01/19'];

export default function SchedulePage() {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedNurse, setSelectedNurse] = useState(NURSES[0].id);
  const [selectedDay, setSelectedDay] = useState('0');
  const [selectedShift, setSelectedShift] = useState('白班');

  // 统计各班次人数
  const shiftStats = WEEK_DAYS.map((_, dayIdx) => {
    const stats: Record<string, number> = {};
    NURSES.forEach((nurse) => {
      const shift = schedule[nurse.id][dayIdx];
      stats[shift] = (stats[shift] || 0) + 1;
    });
    return stats;
  });

  const totalOnDuty = (dayIdx: number) => {
    return NURSES.filter((n) => {
      const s = schedule[n.id][dayIdx];
      return s !== '休息' && s !== '休假';
    }).length;
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">排班管理</h1>
            <p className="text-sm text-slate-500">护士排班表（周视图）</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            导出排班表
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            调整排班
          </Button>
        </div>
      </div>

      {/* 周选择 + 班次图例 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentWeek(currentWeek - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-medium text-slate-800 min-w-[180px] text-center">
              2024年1月 第3周（01/15 - 01/21）
            </span>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentWeek(currentWeek + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-slate-500">班次：</span>
            {[
              { name: '白班', color: 'bg-blue-100 text-blue-700', icon: <Sun className="w-3.5 h-3.5" /> },
              { name: '小夜', color: 'bg-purple-100 text-purple-700', icon: <Sunset className="w-3.5 h-3.5" /> },
              { name: '大夜', color: 'bg-slate-700 text-white', icon: <Moon className="w-3.5 h-3.5" /> },
              { name: '办公班', color: 'bg-emerald-100 text-emerald-700', icon: <Users className="w-3.5 h-3.5" /> },
              { name: '治疗班', color: 'bg-pink-100 text-pink-700', icon: <Clock className="w-3.5 h-3.5" /> },
              { name: '休息', color: 'bg-slate-100 text-slate-500', icon: null },
              { name: '休假', color: 'bg-amber-100 text-amber-700', icon: null },
            ].map((shift) => (
              <span key={shift.name} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border ${shift.color} ${shift.name === '大夜' ? 'border-slate-800' : 'border-transparent'}`}>
                {shift.icon}
                {shift.name}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 排班表 */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 w-36 sticky left-0 bg-slate-50 z-10">
                  护士
                </th>
                {WEEK_DAYS.map((day, idx) => (
                  <th
                    key={day}
                    className={`px-3 py-2.5 text-center text-xs font-medium min-w-[90px] ${
                      idx >= 5 ? 'bg-amber-50/50' : ''
                    }`}
                  >
                    <div className="text-slate-600">{day}</div>
                    <div className="text-slate-400 font-normal">{DATES[idx]}</div>
                    <div className="mt-1">
                      <Badge variant="outline" className="text-xs font-normal">
                        {totalOnDuty(idx)}人在岗
                      </Badge>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {NURSES.map((nurse) => (
                <tr key={nurse.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3 sticky left-0 bg-white z-10 hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{nurse.name}</div>
                        <div className="text-xs text-slate-400">{nurse.title} · N{nurse.level.slice(1)}</div>
                      </div>
                    </div>
                  </td>
                  {schedule[nurse.id].map((shift, dayIdx) => (
                    <td
                      key={dayIdx}
                      className={`px-2 py-3 text-center ${dayIdx >= 5 ? 'bg-amber-50/30' : ''}`}
                    >
                      <button
                        className={`inline-block w-full px-2 py-1.5 rounded border text-xs font-medium transition-colors hover:opacity-80 ${
                          shiftColors[shift] || 'bg-slate-100 text-slate-600'
                        }`}
                        onClick={() => {
                          setSelectedNurse(nurse.id);
                          setSelectedDay(String(dayIdx));
                          setSelectedShift(shift);
                          setShowAddDialog(true);
                        }}
                      >
                        {shift}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 排班统计 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              本周护士班次统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">护士</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">白班</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">小夜</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">大夜</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">休息</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">总工时</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {NURSES.map((nurse) => {
                    const week = schedule[nurse.id];
                    const day = week.filter((s) => s === '白班' || s === '办公班' || s === '治疗班').length;
                    const evening = week.filter((s) => s === '小夜').length;
                    const night = week.filter((s) => s === '大夜').length;
                    const rest = week.filter((s) => s === '休息' || s === '休假').length;
                    const hours = day * 8 + evening * 8 + night * 8;
                    return (
                      <tr key={nurse.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-medium text-slate-700">{nurse.name}</td>
                        <td className="px-3 py-2 text-center">{day}</td>
                        <td className="px-3 py-2 text-center">{evening}</td>
                        <td className="px-3 py-2 text-center">{night}</td>
                        <td className="px-3 py-2 text-center">{rest}</td>
                        <td className="px-3 py-2 text-center font-medium text-blue-600">{hours}h</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              排班预警
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {[
              { type: 'warning', content: '周三白班仅2人，建议增加1人（当前住院42人）' },
              { type: 'warning', content: '周五大夜班仅1人（李护士），需备班' },
              { type: 'info', content: '张护士长本周休息2天，符合排班规定' },
              { type: 'info', content: '本周人均工时 40h，符合标准' },
              { type: 'warning', content: '王护士连续3天白班，注意轮换' },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 p-2.5 rounded-lg border ${
                  item.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-blue-50 border-blue-200 text-blue-700'
                }`}
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{item.content}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 调整排班弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>调整排班</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">护士</Label>
              <Select value={selectedNurse} onValueChange={setSelectedNurse}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NURSES.map((n) => (
                    <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">日期</Label>
              <Select value={selectedDay} onValueChange={setSelectedDay}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEEK_DAYS.map((d, idx) => (
                    <SelectItem key={idx} value={String(idx)}>{d} ({DATES[idx]})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">班次</Label>
              <Select value={selectedShift} onValueChange={setSelectedShift}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['白班', '小夜', '大夜', '休息', '休假', '办公班', '治疗班'].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">调整原因</Label>
              <Input size={14} className="h-9 text-sm" placeholder="请输入调整原因..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>确认调整</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
