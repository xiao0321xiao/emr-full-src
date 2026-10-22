import { useState } from 'react';
import { CalendarDays, Search, Download, CheckCircle, XCircle, AlertTriangle, Clock, FileText } from 'lucide-react';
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

const MOCK_ATTENDANCE = [
  { id: 'A001', name: '张医生', dept: '心血管内科', date: '2024-01-22', checkIn: '07:55', checkOut: '17:30', status: 'normal', workHours: 9.5, lateMinutes: 0 },
  { id: 'A002', name: '李护士', dept: '内科护理', date: '2024-01-22', checkIn: '07:30', checkOut: '16:00', status: 'normal', workHours: 8.5, lateMinutes: 0 },
  { id: 'A003', name: '王医生', dept: '外科', date: '2024-01-22', checkIn: '08:15', checkOut: '18:00', status: 'late', workHours: 9.75, lateMinutes: 15 },
  { id: 'A004', name: '赵药师', dept: '药剂科', date: '2024-01-22', checkIn: '08:00', checkOut: '17:00', status: 'normal', workHours: 9, lateMinutes: 0 },
  { id: 'A005', name: '孙护士', dept: 'ICU护理', date: '2024-01-22', checkIn: '08:00', checkOut: '20:00', status: 'overtime', workHours: 12, lateMinutes: 0 },
  { id: 'A006', name: '周医生', dept: '儿科', date: '2024-01-22', checkIn: '-', checkOut: '-', status: 'absent', workHours: 0, lateMinutes: 0 },
  { id: 'A007', name: '吴护士', dept: '手术室', date: '2024-01-22', checkIn: '07:45', checkOut: '15:30', status: 'leave', workHours: 7.75, lateMinutes: 0 },
  { id: 'A008', name: '郑医生', dept: '妇产科', date: '2024-01-22', checkIn: '07:50', checkOut: '17:45', status: 'normal', workHours: 9.9, lateMinutes: 0 },
  { id: 'A009', name: '钱技师', dept: '检验科', date: '2024-01-22', checkIn: '08:05', checkOut: '17:10', status: 'late', workHours: 9.1, lateMinutes: 5 },
  { id: 'A010', name: '陈医生', dept: '急诊科', date: '2024-01-22', checkIn: '08:00', checkOut: '-', status: 'on-duty', workHours: 24, lateMinutes: 0 },
];

export default function HrpAttendancePage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [month, setMonth] = useState('2024-01');
  const [records] = useState(MOCK_ATTENDANCE);

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.id.includes(search);
    const matchDept = deptFilter === 'all' || r.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchDept && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      normal: { label: '正常', className: 'bg-emerald-100 text-emerald-700' },
      late: { label: '迟到', className: 'bg-amber-100 text-amber-700' },
      leave: { label: '请假', className: 'bg-blue-100 text-blue-700' },
      absent: { label: '旷工', className: 'bg-red-100 text-red-700' },
      overtime: { label: '加班', className: 'bg-purple-100 text-purple-700' },
      'on-duty': { label: '在岗', className: 'bg-green-100 text-green-700' },
    };
    const cfg = map[status] || map.normal;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_ATTENDANCE[0]) => toast.info(`查看 ${r.name} 的考勤详情`);
  const handleExport = () => toast.success('考勤数据已导出');
  const handleApprove = () => toast.success('考勤异常已审批');
  const handleReport = () => toast.success('考勤报表已生成');

  const depts = Array.from(new Set(records.map((r) => r.dept)));
  const stats = {
    normal: records.filter((r) => r.status === 'normal').length,
    late: records.filter((r) => r.status === 'late').length,
    leave: records.filter((r) => r.status === 'leave').length,
    absent: records.filter((r) => r.status === 'absent').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">考勤管理</h1>
            <p className="text-sm text-slate-500">员工考勤记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 考勤报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleApprove}>
            <CheckCircle className="w-4 h-4 mr-1" /> 异常审批
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              正常出勤
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.normal}</div>
            <div className="text-xs text-slate-400 mt-1">人次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              迟到
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.late}</div>
            <div className="text-xs text-slate-400 mt-1">人次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-blue-500" />
              请假
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.leave}</div>
            <div className="text-xs text-slate-400 mt-1">人次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <XCircle className="w-4 h-4 text-red-500" />
              旷工
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{stats.absent}</div>
            <div className="text-xs text-slate-400 mt-1">人次</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索员工姓名/工号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-9 text-sm w-36"
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="normal">正常</SelectItem>
              <SelectItem value="late">迟到</SelectItem>
              <SelectItem value="leave">请假</SelectItem>
              <SelectItem value="absent">旷工</SelectItem>
              <SelectItem value="overtime">加班</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 考勤列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            考勤记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>工号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>上班时间</TableHead>
                <TableHead>下班时间</TableHead>
                <TableHead className="text-center">工时</TableHead>
                <TableHead className="text-center">迟到(分)</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.checkIn}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.checkOut}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{r.workHours}h</TableCell>
                  <TableCell className="text-center text-sm">
                    {r.lateMinutes > 0 ? (
                      <span className="text-red-600 font-medium">{r.lateMinutes}</span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
                      详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
