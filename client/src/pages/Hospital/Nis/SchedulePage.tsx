import { useState, useEffect, useMemo } from 'react';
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
  Download,
  CheckCircle,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { NurseSelect } from '@client/src/components/selectors';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';

interface Nurse {
  id: string;
  name: string;
  title: string;
  department?: string;
}

const EMPTY_WEEK = ['休息', '休息', '休息', '休息', '休息', '休息', '休息'];

const shiftColors: Record<string, string> = {
  '白班': 'bg-blue-100 text-blue-700 border-blue-200',
  '小夜': 'bg-purple-100 text-purple-700 border-purple-200',
  '大夜': 'bg-slate-700 text-white border-slate-800',
  '休息': 'bg-slate-100 text-slate-500 border-slate-200',
  '休假': 'bg-amber-100 text-amber-700 border-amber-200',
  '办公班': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  '治疗班': 'bg-pink-100 text-pink-700 border-pink-200',
};

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function generateDates(baseDate: Date): string[] {
  const result: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    result.push(`${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`);
  }
  return result;
}

export default function SchedulePage() {
  const { users: roleNurses, loading } = useRoleUsers({ role: 'nurse' });
  const nurses = useMemo<Nurse[]>(
    () => roleNurses.map((u) => ({ id: u.id, name: u.name, title: u.title || '护士', department: u.department })),
    [roleNurses],
  );

  const [currentWeek, setCurrentWeek] = useState(0);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedNurse, setSelectedNurse] = useState('');
  const [selectedDay, setSelectedDay] = useState('0');
  const [selectedShift, setSelectedShift] = useState('白班');
  const [schedule, setSchedule] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (nurses.length === 0) return;
    setSchedule((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const nurse of nurses) {
        if (!next[nurse.id]) {
          next[nurse.id] = [...EMPTY_WEEK];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    setSelectedNurse((prev) => (prev && nurses.some((n) => n.id === prev) ? prev : nurses[0].id));
  }, [nurses]);

  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + currentWeek * 7);
  const dayOfWeek = baseDate.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  baseDate.setDate(baseDate.getDate() + mondayOffset);
  const DATES = generateDates(baseDate);

  // 统计各班次人数
  const shiftStats = WEEK_DAYS.map((_, dayIdx) => {
    const stats: Record<string, number> = {};
    nurses.forEach((nurse) => {
      const shift = schedule[nurse.id][dayIdx];
      stats[shift] = (stats[shift] || 0) + 1;
    });
    return stats;
  });

  const totalOnDuty = (dayIdx: number) => {
    return nurses.filter((n) => {
      const s = schedule[n.id][dayIdx];
      return s !== '休息' && s !== '休假';
    }).length;
  };

  const handleExport = () => {
    const headers = ['护士', ...WEEK_DAYS.map((d, i) => `${d}(${DATES[i]})`)];
    const rows = nurses.map((nurse) => [nurse.name, ...schedule[nurse.id]]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `排班表_${DATES[0]}-${DATES[6]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('排班表已导出');
  };

  const confirmAdjust = () => {
    if (!selectedNurse) {
      toast.error('请选择护士');
      return;
    }
    const dayIdx = parseInt(selectedDay, 10);
    if (isNaN(dayIdx) || dayIdx < 0 || dayIdx > 6) return;
    setSchedule((prev) => {
      const nurseSchedule = [...(prev[selectedNurse] || [])];
      nurseSchedule[dayIdx] = selectedShift;
      return { ...prev, [selectedNurse]: nurseSchedule };
    });
    const nurse = nurses.find((n) => n.id === selectedNurse);
    toast.success(`已调整 ${nurse?.name || ''} ${WEEK_DAYS[dayIdx]} 的班次为：${selectedShift}`);
    setShowAddDialog(false);
  };

  const openAdjustDialog = (nurseId: string, dayIdx: number) => {
    setSelectedNurse(nurseId);
    setSelectedDay(String(dayIdx));
    setSelectedShift(schedule[nurseId][dayIdx] || '休息');
    setShowAddDialog(true);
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
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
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
              {baseDate.getFullYear()}年{baseDate.getMonth() + 1}月（{DATES[0]} - {DATES[6]}）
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
              {nurses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-10 text-center text-sm text-slate-400">
                    {loading ? '正在加载护士账号…' : '暂无护士账号，请先在用户管理中维护护士角色'}
                  </td>
                </tr>
              ) : nurses.map((nurse) => (
                <tr key={nurse.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3 sticky left-0 bg-white z-10 hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{nurse.name}</div>
                        <div className="text-xs text-slate-400">{nurse.title}{nurse.department ? ` · ${nurse.department}` : ''}</div>
                      </div>
                    </div>
                  </td>
                  {schedule[nurse.id]?.map((shift, dayIdx) => (
                    <td
                      key={dayIdx}
                      className={`px-2 py-3 text-center ${dayIdx >= 5 ? 'bg-amber-50/30' : ''}`}
                    >
                      <button
                        className={`inline-block w-full px-2 py-1.5 rounded border text-xs font-medium transition-colors hover:opacity-80 ${
                          shiftColors[shift] || 'bg-slate-100 text-slate-600'
                        }`}
                        onClick={() => openAdjustDialog(nurse.id, dayIdx)}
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
                  {nurses.map((nurse) => {
                    const week = schedule[nurse.id] || [];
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
            {WEEK_DAYS.map((day, idx) => {
              const onDuty = totalOnDuty(idx);
              if (onDuty < 3) {
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-2.5 rounded-lg border bg-amber-50 border-amber-200 text-amber-700"
                  >
                    <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{day} 在岗人数仅 {onDuty} 人，建议增加排班</span>
                  </div>
                );
              }
              return null;
            }).filter(Boolean).length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-sm">
                暂无排班预警
              </div>
            ) : (
              WEEK_DAYS.map((day, idx) => {
                const onDuty = totalOnDuty(idx);
                if (onDuty < 3) {
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-2 p-2.5 rounded-lg border bg-amber-50 border-amber-200 text-amber-700"
                    >
                      <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{day}({DATES[idx]}) 在岗人数仅 {onDuty} 人，建议增加排班</span>
                    </div>
                  );
                }
                return null;
              }).filter(Boolean)
            )}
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
              <NurseSelect
                value={selectedNurse}
                onChange={(nurse) => setSelectedNurse(nurse.id)}
                placeholder="请选择护士"
                width="100%"
              />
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
              <Input className="h-9 text-sm" placeholder="请输入调整原因..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmAdjust}>
              <CheckCircle className="w-4 h-4 mr-1" />
              确认调整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

