import { useState } from 'react';
import {
  CalendarCheck,
  UserCheck,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  Download,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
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

const ATTENDANCE_RECORDS = [
  { id: 'ATD001', name: '张医生', dept: '内科', date: '2024-01-15', checkIn: '07:55', checkOut: '17:30', status: 'normal', workHours: '9.0', lateMinutes: 0 },
  { id: 'ATD002', name: '李护士', dept: '外科', date: '2024-01-15', checkIn: '08:12', checkOut: '17:25', status: 'late', workHours: '8.5', lateMinutes: 12 },
  { id: 'ATD003', name: '王医生', dept: '儿科', date: '2024-01-15', checkIn: '07:48', checkOut: '18:10', status: 'overtime', workHours: '10.2', lateMinutes: 0 },
  { id: 'ATD004', name: '赵护士', dept: '妇产科', date: '2024-01-15', checkIn: '-', checkOut: '-', status: 'leave', workHours: '-', lateMinutes: 0 },
  { id: 'ATD005', name: '孙医生', dept: '骨科', date: '2024-01-15', checkIn: '08:02', checkOut: '17:35', status: 'normal', workHours: '9.1', lateMinutes: 2 },
  { id: 'ATD006', name: '周护士', dept: 'ICU', date: '2024-01-15', checkIn: '07:50', checkOut: '20:00', status: 'overtime', workHours: '12.2', lateMinutes: 0 },
  { id: 'ATD007', name: '吴医生', dept: '急诊科', date: '2024-01-15', checkIn: '08:25', checkOut: '17:40', status: 'late', workHours: '8.5', lateMinutes: 25 },
  { id: 'ATD008', name: '郑护士', dept: '手术室', date: '2024-01-15', checkIn: '-', checkOut: '-', status: 'absent', workHours: '-', lateMinutes: 0 },
  { id: 'ATD009', name: '冯医生', dept: '眼科', date: '2024-01-15', checkIn: '07:58', checkOut: '17:32', status: 'normal', workHours: '9.1', lateMinutes: 0 },
  { id: 'ATD010', name: '陈护士', dept: '皮肤科', date: '2024-01-15', checkIn: '08:00', checkOut: '17:30', status: 'normal', workHours: '9.0', lateMinutes: 0 },
];

const statusConfig = {
  normal: { label: '正常', className: 'bg-emerald-100 text-emerald-700' },
  late: { label: '迟到', className: 'bg-amber-100 text-amber-700' },
  early: { label: '早退', className: 'bg-orange-100 text-orange-700' },
  overtime: { label: '加班', className: 'bg-blue-100 text-blue-700' },
  leave: { label: '请假', className: 'bg-purple-100 text-purple-700' },
  absent: { label: '旷工', className: 'bg-red-100 text-red-700' },
};

export default function OaAttendancePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [dateRange, setDateRange] = useState('今天');

  const filtered = ATTENDANCE_RECORDS.filter((r) => {
    if (searchKeyword && !r.name.includes(searchKeyword)) return false;
    if (filterDept !== '全部' && r.dept !== filterDept) return false;
    if (filterStatus !== '全部' && r.status !== filterStatus) return false;
    return true;
  });

  const totalStaff = 156;
  const normalCount = ATTENDANCE_RECORDS.filter((r) => r.status === 'normal').length;
  const lateCount = ATTENDANCE_RECORDS.filter((r) => r.status === 'late').length;
  const leaveCount = ATTENDANCE_RECORDS.filter((r) => r.status === 'leave').length;
  const attendanceRate = ((totalStaff - leaveCount - 1) / totalStaff * 100).toFixed(1);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <CalendarCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">考勤管理</h1>
          <p className="text-sm text-slate-500">员工考勤 · 打卡记录 · 请假审批</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出考勤
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-indigo-500" />
              应到人数
            </div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{totalStaff}</div>
            <div className="text-xs text-slate-400 mt-1">全院员工</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              出勤率
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{attendanceRate}%</div>
            <div className="text-xs text-slate-400 mt-1">今日</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              迟到/早退
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{lateCount + 0}</div>
            <div className="text-xs text-slate-400 mt-1">迟到 {lateCount} 人</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-purple-500" />
              请假/旷工
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{leaveCount + 1}</div>
            <div className="text-xs text-slate-400 mt-1">
              请假 {leaveCount} 旷工 1
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-48 text-sm"
                placeholder="搜索员工姓名"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="今天">今天</SelectItem>
                <SelectItem value="本周">本周</SelectItem>
                <SelectItem value="本月">本月</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部科室</SelectItem>
                  <SelectItem value="内科">内科</SelectItem>
                  <SelectItem value="外科">外科</SelectItem>
                  <SelectItem value="儿科">儿科</SelectItem>
                  <SelectItem value="妇产科">妇产科</SelectItem>
                  <SelectItem value="骨科">骨科</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="急诊科">急诊科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部状态</SelectItem>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="late">迟到</SelectItem>
                <SelectItem value="early">早退</SelectItem>
                <SelectItem value="overtime">加班</SelectItem>
                <SelectItem value="leave">请假</SelectItem>
                <SelectItem value="absent">旷工</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 考勤列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-indigo-600" />
            考勤记录
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 条
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>日期</TableHead>
                <TableHead className="text-center">上班打卡</TableHead>
                <TableHead className="text-center">下班打卡</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">工时</TableHead>
                <TableHead className="text-right">迟到(分钟)</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{record.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{record.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.dept}</TableCell>
                  <TableCell className="text-sm text-slate-500">{record.date}</TableCell>
                  <TableCell className="text-center font-mono text-sm text-slate-600">{record.checkIn}</TableCell>
                  <TableCell className="text-center font-mono text-sm text-slate-600">{record.checkOut}</TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${statusConfig[record.status as keyof typeof statusConfig].className}`}>
                      {statusConfig[record.status as keyof typeof statusConfig].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-slate-600">{record.workHours}h</TableCell>
                  <TableCell className="text-right">
                    <span className={`text-sm font-mono ${record.lateMinutes > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {record.lateMinutes > 0 ? record.lateMinutes : '-'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">详情</button>
                    <button className="text-sm text-slate-500 hover:text-slate-700">补卡</button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-{filtered.length} 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
