import { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  Stethoscope,
  Clock,
  Download,
  PieChart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { useSchedules, useAppointments } from './storage';

export default function AppointmentStatsPage() {
  const { schedules } = useSchedules();
  const { appointments } = useAppointments();
  const [viewMode, setViewMode] = useState('科室统计');

  // 科室统计
  const deptStats = useMemo(() => {
    const map = new Map<string, { total: number; completed: number; cancelled: number; noShow: number }>();
    for (const s of schedules) {
      if (!map.has(s.dept)) {
        map.set(s.dept, { total: 0, completed: 0, cancelled: 0, noShow: 0 });
      }
      map.get(s.dept)!.total += s.total;
    }
    for (const a of appointments) {
      if (!map.has(a.dept)) {
        map.set(a.dept, { total: 0, completed: 0, cancelled: 0, noShow: 0 });
      }
      const d = map.get(a.dept)!;
      if (a.status === '已就诊') d.completed += 1;
      else if (a.status === '已取消') d.cancelled += 1;
      else if (a.status === '爽约') d.noShow += 1;
    }
    const arr = Array.from(map.entries()).map(([dept, data]) => ({
      dept,
      total: data.total,
      completed: data.completed,
      cancelled: data.cancelled,
      noShow: data.noShow,
      rate: data.completed > 0 && data.total > 0
        ? ((data.completed / Math.max(data.total, 1)) * 100).toFixed(1)
        : '0.0',
    }));
    return arr.sort((a, b) => b.total - a.total);
  }, [schedules, appointments]);

  // 医生预约量排行
  const doctorRanking = useMemo(() => {
    const map = new Map<string, { name: string; dept: string; title: string; appointments: number }>();
    for (const a of appointments) {
      if (a.status === '已取消') continue;
      const key = a.doctorName;
      if (!map.has(key)) {
        map.set(key, { name: key, dept: a.dept, title: a.doctorTitle || '', appointments: 0 });
      }
      map.get(key)!.appointments += 1;
    }
    return Array.from(map.values()).sort((a, b) => b.appointments - a.appointments);
  }, [appointments]);

  // 周预约量分布（按最近7天）
  const weeklyTrend = useMemo(() => {
    const days: { day: string; count: number; date: string }[] = [];
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const count = appointments.filter(
        (a) => a.date === dateStr && a.status !== '已取消'
      ).length;
      days.push({
        day: weekdays[d.getDay()],
        count,
        date: dateStr,
      });
    }
    return days;
  }, [appointments]);

  const totalAppointments = appointments.filter((a) => a.status !== '已取消').length;
  const totalCompleted = appointments.filter((a) => a.status === '已就诊').length;
  const totalCancelled = appointments.filter((a) => a.status === '已取消').length;
  const totalNoShow = appointments.filter((a) => a.status === '爽约').length;
  const completionRate = totalAppointments > 0
    ? ((totalCompleted / totalAppointments) * 100).toFixed(1)
    : '0.0';
  const maxDeptTotal = Math.max(...deptStats.map((d) => d.total), 1);
  const maxWeekly = Math.max(...weeklyTrend.map((d) => d.count), 1);

  const handleExport = () => {
    const headers = ['科室', '总号源', '已就诊', '已取消', '爽约', '完成率(%)'];
    const rows = deptStats.map((d) => [d.dept, d.total, d.completed, d.cancelled, d.noShow, d.rate]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `预约统计_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">统计分析</h1>
          <p className="text-sm text-slate-500">预约量统计 · 科室排名 · 医生工作量</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-cyan-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-cyan-500" />
              预约总量
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">{totalAppointments}</div>
            <div className="text-xs text-slate-400 mt-1">
              总号源 {schedules.reduce((s, x) => s + x.total, 0)}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Stethoscope className="w-4 h-4 text-emerald-500" />
              已完成就诊
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{totalCompleted}</div>
            <div className="text-xs text-slate-400 mt-1">完成率 {completionRate}%</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-amber-500" />
              取消预约
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{totalCancelled}</div>
            <div className="text-xs text-slate-400 mt-1">
              取消率 {totalAppointments > 0 ? ((totalCancelled / (totalAppointments + totalCancelled)) * 100).toFixed(1) : '0.0'}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-red-500" />
              爽约次数
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{totalNoShow}</div>
            <div className="text-xs text-slate-400 mt-1">
              爽约率 {totalAppointments > 0 ? ((totalNoShow / totalAppointments) * 100).toFixed(1) : '0.0'}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 周预约量分布 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <PieChart className="w-4 h-4 text-cyan-600" />
            近7日预约量分布
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-end justify-between gap-2 h-40">
            {weeklyTrend.map((day) => (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs text-slate-500">{day.count}</div>
                <div
                  className="w-full bg-cyan-500 rounded-t transition-all duration-500 min-h-[2px]"
                  style={{ height: `${(day.count / maxWeekly) * 100}%` }}
                />
                <div className="text-xs text-slate-600 font-medium">{day.day}</div>
                <div className="text-[10px] text-slate-400">{day.date.slice(5)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 视图切换 */}
      <div className="flex items-center gap-2">
        <Button
          variant={viewMode === '科室统计' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('科室统计')}
        >
          科室统计
        </Button>
        <Button
          variant={viewMode === '医生排行' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('医生排行')}
        >
          医生排行
        </Button>
      </div>

      {viewMode === '科室统计' ? (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-600" />
              各科室号源统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {deptStats.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">暂无数据</p>
            ) : (
              <div className="space-y-3">
                {deptStats.map((item) => (
                  <div key={item.dept} className="flex items-center gap-3">
                    <div className="w-20 text-sm text-slate-600">{item.dept}</div>
                    <div className="flex-1 h-8 bg-slate-100 rounded overflow-hidden relative">
                      <div
                        className="h-full bg-cyan-500 rounded transition-all duration-500"
                        style={{ width: `${(item.total / maxDeptTotal) * 100}%` }}
                      />
                      <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                        {item.total} 号源
                      </div>
                    </div>
                    <div className="w-24 text-right">
                      <Badge variant="outline" className="text-xs">
                        完成 {item.completed}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-600" />
              医生预约量排行
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-16">排名</TableHead>
                  <TableHead>医生姓名</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead>职称</TableHead>
                  <TableHead className="text-right">预约量</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctorRanking.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                      暂无预约数据
                    </TableCell>
                  </TableRow>
                ) : (
                  doctorRanking.map((doc, idx) => (
                    <TableRow key={doc.name} className="hover:bg-slate-50">
                      <TableCell className="text-center">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                            idx < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">{doc.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{doc.dept}</TableCell>
                      <TableCell className="text-sm text-slate-600">{doc.title || '-'}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">
                        {doc.appointments}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
