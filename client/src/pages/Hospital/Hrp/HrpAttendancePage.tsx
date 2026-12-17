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

interface AttendanceRecord {
  id: string;
  name: string;
  dept: string;
  date: string;
  checkIn: string;
  checkOut: string;
  workHours: number;
  lateMinutes: number;
  status: string;
}

function loadAttendance(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem('hrp_attendance_records');
    return raw ? (JSON.parse(raw) as AttendanceRecord[]) : [];
  } catch {
    return [];
  }
}

export default function HrpAttendancePage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [records] = useState<AttendanceRecord[]>(() => loadAttendance());

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.id.includes(search);
    const matchDept = deptFilter === 'all' || r.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchMonth = !month || r.date.startsWith(month);
    return matchKw && matchDept && matchStatus && matchMonth;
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

  const handleView = (r: AttendanceRecord) =>
    toast.info(`${r.name}（${r.id}）${r.date}：上班 ${r.checkIn || '--'} / 下班 ${r.checkOut || '--'}，工时 ${r.workHours}h，迟到 ${r.lateMinutes} 分钟`);
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('当前没有考勤记录可导出');
      return;
    }
    const header = ['工号', '姓名', '部门', '日期', '上班时间', '下班时间', '工时', '迟到(分)', '状态'];
    const rows = filtered.map((r) => [r.id, r.name, r.dept, r.date, r.checkIn, r.checkOut, String(r.workHours), String(r.lateMinutes), r.status]);
    const content = [header, ...rows].map((cols) => cols.join(',')).join('\n');
    const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `考勤记录_${month || '全部'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条考勤记录`);
  };
  const handleApprove = () => {
    const abnormal = records.filter((r) => r.status === 'late' || r.status === 'absent').length;
    toast.info(abnormal === 0 ? '当前没有待审批的考勤异常' : `当前有 ${abnormal} 条考勤异常待审批`);
  };
  const handleReport = () => {
    const total = filtered.length;
    const rate = total === 0 ? '0%' : `${Math.round((stats.normal / total) * 100)}%`;
    toast.success(`${month || '全部月份'} 考勤报表：共 ${total} 条，正常出勤占比 ${rate}`);
  };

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
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-sm text-slate-400 py-8">
                    当前月份暂无考勤记录
                  </TableCell>
                </TableRow>
              )}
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
