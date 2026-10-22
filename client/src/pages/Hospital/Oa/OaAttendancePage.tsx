import { useState, useEffect } from 'react';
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
import { toast } from 'sonner';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import {
  STATUS_LABELS,
  STATUS_COLORS,
  type OaAttendance,
} from './utils/storage';

// 生成当日考勤数据（基于用户列表）
function generateAttendance(users: HisUser[]): OaAttendance[] {
  const statuses: OaAttendance['status'][] = ['normal', 'normal', 'normal', 'late', 'normal', 'overtime', 'leave', 'normal', 'late', 'absent'];
  const today = new Date().toISOString().slice(0, 10);

  return users.map((u, i) => {
    const status = statuses[i % statuses.length];
    let checkIn = '-';
    let checkOut = '-';
    let workHours = '-';
    let lateMinutes = 0;

    if (status === 'normal' || status === 'late' || status === 'overtime') {
      const inHour = status === 'late' ? 8 : 7;
      const inMin = status === 'late' ? 15 + (i % 20) : 50 + (i % 10);
      checkIn = `${String(inHour).padStart(2, '0')}:${String(inMin).padStart(2, '0')}`;

      const outHour = status === 'overtime' ? 19 + (i % 3) : 17;
      const outMin = 20 + (i % 30);
      checkOut = `${String(outHour).padStart(2, '0')}:${String(outMin).padStart(2, '0')}`;

      const hours = (outHour * 60 + outMin - inHour * 60 - inMin) / 60;
      workHours = Math.max(0, hours).toFixed(1);
      lateMinutes = status === 'late' ? 15 + (i % 20) : 0;
    }

    return {
      id: `ATD${String(i + 1).padStart(3, '0')}`,
      userId: u.id,
      userName: u.realName,
      dept: u.department || '未分配',
      date: today,
      checkIn,
      checkOut,
      status,
      workHours,
      lateMinutes,
    };
  });
}

export default function OaAttendancePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [dateRange, setDateRange] = useState('今天');

  const [records, setRecords] = useState<OaAttendance[]>([]);
  const [users, setUsers] = useState<HisUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await listUsers();
        setUsers(res.items);
        setRecords(generateAttendance(res.items));
      } catch {
        // 失败则保持空
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const depts = Array.from(new Set(records.map((r) => r.dept).filter(Boolean)));

  const filtered = records.filter((r) => {
    if (searchKeyword && !r.userName.includes(searchKeyword)) return false;
    if (filterDept !== '全部' && r.dept !== filterDept) return false;
    if (filterStatus !== '全部' && r.status !== filterStatus) return false;
    return true;
  });

  const totalStaff = users.length || 0;
  const normalCount = records.filter((r) => r.status === 'normal').length;
  const lateCount = records.filter((r) => r.status === 'late').length;
  const leaveCount = records.filter((r) => r.status === 'leave').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const attendanceRate = totalStaff > 0
    ? ((normalCount + lateCount + records.filter((r) => r.status === 'overtime').length) / totalStaff * 100).toFixed(1)
    : '0.0';

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('暂无考勤数据可导出');
      return;
    }
    const headers = ['编号', '姓名', '科室', '日期', '上班打卡', '下班打卡', '状态', '工时(h)', '迟到(分钟)'];
    const rows = filtered.map((r) => [
      r.id,
      r.userName,
      r.dept,
      r.date,
      r.checkIn,
      r.checkOut,
      STATUS_LABELS[r.status] || r.status,
      r.workHours,
      String(r.lateMinutes),
    ]);

    const csvContent = '\uFEFF' + [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `考勤记录_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条考勤记录`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <CalendarCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">考勤管理</h1>
          <p className="text-sm text-slate-500">员工考勤 · 打卡记录 · 统计导出</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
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
              出勤
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{normalCount}</div>
            <div className="text-xs text-slate-400 mt-1">出勤率 {attendanceRate}%</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              迟到/早退
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{lateCount}</div>
            <div className="text-xs text-slate-400 mt-1">迟到 {lateCount} 人</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              请假/缺勤
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{leaveCount + absentCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              请假 {leaveCount} 缺勤 {absentCount}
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
                  {depts.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部状态</SelectItem>
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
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
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <CalendarCheck className="w-8 h-8 mx-auto mb-2 text-slate-300 animate-pulse" />
              加载中...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <CalendarCheck className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              暂无考勤记录
            </div>
          ) : (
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((record) => (
                  <TableRow key={record.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{record.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{record.userName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{record.dept}</TableCell>
                    <TableCell className="text-sm text-slate-500">{record.date}</TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">{record.checkIn}</TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">{record.checkOut}</TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${STATUS_COLORS[record.status]}`}>
                        {STATUS_LABELS[record.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-600">
                      {record.workHours !== '-' ? `${record.workHours}h` : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`text-sm font-mono ${record.lateMinutes > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                        {record.lateMinutes > 0 ? record.lateMinutes : '-'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>
    </div>
  );
}
