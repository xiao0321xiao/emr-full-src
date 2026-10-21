import { useState } from 'react';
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

const DEPT_APPOINTMENTS = [
  { dept: '内科', total: 1280, completed: 1150, cancelled: 80, noShow: 50, rate: 89.8, avgDuration: 15 },
  { dept: '外科', total: 980, completed: 900, cancelled: 50, noShow: 30, rate: 91.8, avgDuration: 20 },
  { dept: '儿科', total: 1560, completed: 1420, cancelled: 90, noShow: 50, rate: 91.0, avgDuration: 12 },
  { dept: '妇产科', total: 820, completed: 760, cancelled: 40, noShow: 20, rate: 92.7, avgDuration: 25 },
  { dept: '骨科', total: 680, completed: 620, cancelled: 40, noShow: 20, rate: 91.2, avgDuration: 18 },
  { dept: '眼科', total: 540, completed: 500, cancelled: 25, noShow: 15, rate: 92.6, avgDuration: 15 },
  { dept: '皮肤科', total: 720, completed: 680, cancelled: 25, noShow: 15, rate: 94.4, avgDuration: 10 },
  { dept: '耳鼻喉科', total: 480, completed: 440, cancelled: 25, noShow: 15, rate: 91.7, avgDuration: 15 },
];

const DOCTOR_RANKING = [
  { name: '张医生', dept: '内科', title: '主任医师', appointments: 280, avgRating: 4.9, satisfaction: 98 },
  { name: '李医生', dept: '外科', title: '副主任医师', appointments: 245, avgRating: 4.8, satisfaction: 96 },
  { name: '王医生', dept: '儿科', title: '主治医师', appointments: 320, avgRating: 4.9, satisfaction: 97 },
  { name: '赵医生', dept: '妇产科', title: '主任医师', appointments: 180, avgRating: 4.7, satisfaction: 95 },
  { name: '孙医生', dept: '骨科', title: '副主任医师', appointments: 195, avgRating: 4.8, satisfaction: 96 },
  { name: '周医生', dept: '眼科', title: '主治医师', appointments: 160, avgRating: 4.6, satisfaction: 94 },
  { name: '吴医生', dept: '皮肤科', title: '副主任医师', appointments: 210, avgRating: 4.9, satisfaction: 98 },
  { name: '郑医生', dept: '耳鼻喉科', title: '主任医师', appointments: 150, avgRating: 4.7, satisfaction: 95 },
];

const WEEKLY_TREND = [
  { day: '周一', count: 420 },
  { day: '周二', count: 380 },
  { day: '周三', count: 450 },
  { day: '周四', count: 390 },
  { day: '周五', count: 520 },
  { day: '周六', count: 280 },
  { day: '周日', count: 150 },
];

export default function AppointmentStatsPage() {
  const [period, setPeriod] = useState('本月');
  const [viewMode, setViewMode] = useState('科室统计');

  const totalAppointments = DEPT_APPOINTMENTS.reduce((s, d) => s + d.total, 0);
  const totalCompleted = DEPT_APPOINTMENTS.reduce((s, d) => s + d.completed, 0);
  const totalCancelled = DEPT_APPOINTMENTS.reduce((s, d) => s + d.cancelled, 0);
  const completionRate = ((totalCompleted / totalAppointments) * 100).toFixed(1);
  const maxDeptTotal = Math.max(...DEPT_APPOINTMENTS.map((d) => d.total));
  const maxWeekly = Math.max(...WEEKLY_TREND.map((d) => d.count));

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
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="本月">本月</SelectItem>
              <SelectItem value="本季度">本季度</SelectItem>
              <SelectItem value="本年">本年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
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
            <div className="text-2xl font-bold text-cyan-600 mt-1">{totalAppointments.toLocaleString()}</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +12.5%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Stethoscope className="w-4 h-4 text-emerald-500" />
              已完成就诊
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{totalCompleted.toLocaleString()}</div>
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
              取消率 {((totalCancelled / totalAppointments) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-purple-500" />
              平均候诊时长
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">18 分钟</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 rotate-180" /> 缩短 3 分钟
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 周预约量分布 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <PieChart className="w-4 h-4 text-cyan-600" />
            周内预约量分布
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-end justify-between gap-2 h-40">
            {WEEKLY_TREND.map((day) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs text-slate-500">{day.count}</div>
                <div
                  className="w-full bg-cyan-500 rounded-t transition-all duration-500"
                  style={{ height: `${(day.count / maxWeekly) * 100}%` }}
                />
                <div className="text-xs text-slate-600 font-medium">{day.day}</div>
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
              各科室预约量统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              {DEPT_APPOINTMENTS.map((item) => (
                <div key={item.dept} className="flex items-center gap-3">
                  <div className="w-20 text-sm text-slate-600">{item.dept}</div>
                  <div className="flex-1 h-8 bg-slate-100 rounded overflow-hidden relative">
                    <div
                      className="h-full bg-cyan-500 rounded transition-all duration-500"
                      style={{ width: `${(item.total / maxDeptTotal) * 100}%` }}
                    />
                    <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                      {item.total} 人次
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <Badge variant="outline" className="text-xs">
                      完成率 {item.rate}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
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
                  <TableHead className="text-right">平均评分</TableHead>
                  <TableHead className="text-right">满意度</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DOCTOR_RANKING.map((doc, idx) => (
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
                    <TableCell className="text-sm text-slate-600">{doc.title}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-700">{doc.appointments}</TableCell>
                    <TableCell className="text-right text-sm">
                      <span className="text-amber-500">★</span> {doc.avgRating}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="text-xs">{doc.satisfaction}%</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
