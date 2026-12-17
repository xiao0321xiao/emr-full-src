import { useState, useEffect, useMemo } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  Users,
  Search,
  User,
  Filter,
  Eye,
  Download,
  Plus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { useHrpStorage, exportToCSV } from './storage';
import type { HrpUser } from './storage';
import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';

const DEPARTMENTS = [...DEPARTMENT_NAMES, '行政后勤'];
const TITLES = ['主任医师', '副主任医师', '主治医师', '住院医师', '护士', '护师', '主管护师', '技术员', '管理员'];

export default function HrPage() {
  const [localEmployees, setLocalEmployees] = useHrpStorage<HrpUser[]>('employees', []);
  const [apiEmployees, setApiEmployees] = useState<HrpUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [titleFilter, setTitleFilter] = useState('all');
  const [showDetail, setShowDetail] = useState<HrpUser | null>(null);

  type AttendanceStatus = '出勤' | '事假' | '病假' | '出差' | '缺勤';
  interface AttendanceRec {
    status: AttendanceStatus;
    days: number;
    remark: string;
  }
  const [attendanceMonth, setAttendanceMonth] = useState(new Date().toISOString().slice(0, 7));
  const [attendance, setAttendance] = useHrpStorage<Record<string, Record<string, AttendanceRec>>>('attendance', {});
  const [salaryBase, setSalaryBase] = useHrpStorage<Record<string, number>>('salary_base', {});


  // 从 /api/his/users 加载员工数据
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await axiosForBackend.get('/api/his/users');
        const data = res.data?.data || res.data?.items || res.data;
        if (Array.isArray(data) && data.length > 0) {
          const mapped: HrpUser[] = data.map((u: any) => ({
            id: u.id || u.userId || `user_${Math.random().toString(36).slice(2, 8)}`,
            name: u.name || u.userName || u.realName || '未知',
            department: u.department || u.deptName || u.dept || '未分配',
            title: u.title || u.position || '员工',
            phone: u.phone || u.mobile || '',
            email: u.email || '',
            gender: u.gender || undefined,
            joinDate: u.joinDate || u.hireDate || '',
            idCard: u.idCard || '',
            status: u.status || '在职',
          }));
          setApiEmployees(mapped);
        }
      } catch (err) {
        // 接口不可用时静默失败，使用本地数据
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // 合并 API 数据 + 本地数据（本地优先覆盖）
  const allEmployees = useMemo(() => {
    const map = new Map<string, HrpUser>();
    for (const u of apiEmployees) {
      map.set(u.id, u);
    }
    for (const u of localEmployees) {
      map.set(u.id, u);
    }
    return Array.from(map.values());
  }, [apiEmployees, localEmployees]);

  const filtered = useMemo(() => allEmployees.filter((e) => {
    const matchKw = !searchKeyword || e.name.includes(searchKeyword) || e.id.includes(searchKeyword);
    const matchDept = deptFilter === 'all' || e.department === deptFilter;
    const matchTitle = titleFilter === 'all' || e.title === titleFilter;
    return matchKw && matchDept && matchTitle;
  }), [allEmployees, searchKeyword, deptFilter, titleFilter]);

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['工号', '姓名', '性别', '科室', '职位', '联系电话', '邮箱', '入职日期', '状态'];
    const rows = filtered.map((e) => [
      e.id,
      e.name,
      e.gender || '-',
      e.department,
      e.title,
      e.phone || '-',
      e.email || '-',
      e.joinDate || '-',
      e.status || '在职',
    ]);
    exportToCSV(`员工档案_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  const activeCount = allEmployees.filter((e) => e.status !== '离职').length;

  const monthDays = useMemo(() => {
    const [y, m] = attendanceMonth.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }, [attendanceMonth]);

  const monthRecords = attendance[attendanceMonth] || {};
  const getAttend = (empId: string): AttendanceRec =>
    monthRecords[empId] || { status: '出勤', days: monthDays, remark: '' };

  const updateAttend = (empId: string, patch: Partial<AttendanceRec>) => {
    setAttendance((prev) => {
      const current = prev[attendanceMonth]?.[empId] || { status: '出勤' as AttendanceStatus, days: monthDays, remark: '' };
      return {
        ...prev,
        [attendanceMonth]: {
          ...(prev[attendanceMonth] || {}),
          [empId]: { ...current, ...patch },
        },
      };
    });
  };

  const attendSummary = useMemo(() => {
    const counts: Record<string, number> = { 出勤: 0, 事假: 0, 病假: 0, 出差: 0, 缺勤: 0 };
    for (const emp of allEmployees) {
      if (emp.status === '离职') continue;
      const rec = monthRecords[emp.id] || { status: '出勤', days: monthDays, remark: '' };
      counts[rec.status] = (counts[rec.status] || 0) + 1;
    }
    return counts;
  }, [allEmployees, monthRecords, monthDays]);

  const handleExportAttendance = () => {
    const list = allEmployees.filter((e) => e.status !== '离职');
    if (list.length === 0) {
      toast.warning('暂无员工可导出');
      return;
    }
    const rows = list.map((e) => {
      const rec = getAttend(e.id);
      return [e.id, e.name, e.department, rec.status, rec.days, monthDays - rec.days, rec.remark || '-'];
    });
    exportToCSV(`考勤记录_${attendanceMonth}.csv`, ['工号', '姓名', '科室', '考勤状态', '计薪天数', '缺勤天数', '备注'], rows);
    toast.success('考勤记录已导出');
  };

  const salaryRows = useMemo(() => {
    return allEmployees
      .filter((e) => e.status !== '离职')
      .map((e) => {
        const rec = getAttend(e.id);
        const base = salaryBase[e.id] ?? e.salary ?? 0;
        const dailyWage = base > 0 ? base / 21.75 : 0;
        const absenceDays = Math.max(0, 21.75 - rec.days);
        const deduction = Math.round(dailyWage * absenceDays * 100) / 100;
        const net = Math.round((base - deduction) * 100) / 100;
        return { emp: e, base, rec, dailyWage, deduction, net };
      });
  }, [allEmployees, salaryBase, monthRecords, monthDays]);

  const handleExportSalary = () => {
    if (salaryRows.length === 0) {
      toast.warning('暂无员工可导出');
      return;
    }
    const rows = salaryRows.map((r) => [
      r.emp.id,
      r.emp.name,
      r.emp.department,
      r.emp.title,
      r.base,
      r.rec.days,
      r.dailyWage.toFixed(2),
      r.deduction.toFixed(2),
      r.net.toFixed(2),
    ]);
    exportToCSV(
      `薪酬表_${attendanceMonth}.csv`,
      ['工号', '姓名', '科室', '职位', '基本工资', '计薪天数', '日薪', '缺勤扣款', '实发工资'],
      rows
    );
    toast.success('薪酬表已导出');
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">人事档案</h1>
            <p className="text-sm text-slate-500">员工信息管理 · 档案维护</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            在职 {activeCount} 人
          </Badge>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3 border-b border-slate-200">
              <TabsList>
                <TabsTrigger value="list">员工列表</TabsTrigger>
                <TabsTrigger value="attendance">考勤管理</TabsTrigger>
                <TabsTrigger value="salary">薪酬管理</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="list" className="p-0 pt-0">
              {/* 筛选栏 */}
              <div className="px-4 py-3 flex items-center gap-3 flex-wrap border-b border-slate-100">
                <div className="relative flex-1 max-w-md min-w-[200px]">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索姓名/工号"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="科室" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部科室</SelectItem>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={titleFilter} onValueChange={setTitleFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="职位" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部职位</SelectItem>
                    {TITLES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9 ml-auto">
                  <Filter className="w-4 h-4 mr-1" />
                  高级筛选
                </Button>
              </div>

              {/* 员工列表 */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>工号</TableHead>
                      <TableHead>姓名</TableHead>
                      <TableHead>性别</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>职位</TableHead>
                      <TableHead>联系电话</TableHead>
                      <TableHead>入职日期</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                       <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                          <div className="flex items-center justify-center gap-2">
                            <Spinner className="w-4 h-4" />
                            加载中...
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filtered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                          暂无员工数据
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((emp) => (
                        <TableRow key={emp.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-600">{emp.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="text-sm text-slate-700">{emp.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{emp.gender || '-'}</TableCell>
                          <TableCell className="text-sm text-slate-600">{emp.department}</TableCell>
                          <TableCell className="text-sm text-slate-600">{emp.title}</TableCell>
                          <TableCell className="text-sm text-slate-600">{emp.phone || '-'}</TableCell>
                          <TableCell className="text-sm text-slate-500">{emp.joinDate || '-'}</TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                emp.status === '离职'
                                  ? 'bg-slate-100 text-slate-500 border-0'
                                  : 'bg-emerald-50 text-emerald-700 border-0'
                              }`}
                            >
                              {emp.status || '在职'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <button
                              onClick={() => setShowDetail(emp)}
                              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                            >
                              <Eye size={14} /> 详情
                            </button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="attendance" className="p-0 pt-0">
              <div className="px-4 py-3 flex items-center gap-3 flex-wrap border-b border-slate-100">
                <span className="text-sm text-slate-600">考勤月份</span>
                <Input
                  type="month"
                  value={attendanceMonth}
                  onChange={(e) => setAttendanceMonth(e.target.value || new Date().toISOString().slice(0, 7))}
                  className="h-9 w-40 text-sm"
                />
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  {(['出勤', '事假', '病假', '出差', '缺勤'] as AttendanceStatus[]).map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className={
                        s === '出勤'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : s === '缺勤'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                      }
                    >
                      {s} {attendSummary[s] || 0}
                    </Badge>
                  ))}
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs text-slate-400">当月 {monthDays} 天 · 计薪基准 21.75 天</span>
                  <Button variant="outline" size="sm" onClick={handleExportAttendance}>
                    <Download className="w-4 h-4 mr-1" />
                    导出考勤
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>工号</TableHead>
                      <TableHead>姓名</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>考勤状态</TableHead>
                      <TableHead className="w-28">计薪天数</TableHead>
                      <TableHead className="w-32">缺勤天数</TableHead>
                      <TableHead>备注</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-10 text-slate-400">
                          <Spinner className="w-5 h-5 mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : allEmployees.filter((e) => e.status !== '离职').length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-10 text-slate-400 text-sm">
                          暂无在职员工，请先在员工列表新增或同步人员
                        </TableCell>
                      </TableRow>
                    ) : (
                      allEmployees.filter((e) => e.status !== '离职').map((emp) => {
                        const rec = getAttend(emp.id);
                        return (
                          <TableRow key={emp.id}>
                            <TableCell className="text-xs text-slate-500">{emp.id}</TableCell>
                            <TableCell className="text-sm text-slate-800">{emp.name}</TableCell>
                            <TableCell className="text-sm text-slate-600">{emp.department}</TableCell>
                            <TableCell>
                              <Select
                                value={rec.status}
                                onValueChange={(v) => updateAttend(emp.id, { status: v as AttendanceStatus })}
                              >
                                <SelectTrigger className="h-8 w-24 text-sm">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {(['出勤', '事假', '病假', '出差', '缺勤'] as AttendanceStatus[]).map((s) => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min={0}
                                max={monthDays}
                                value={rec.days}
                                onChange={(e) => updateAttend(emp.id, { days: Math.max(0, Math.min(monthDays, Number(e.target.value) || 0)) })}
                                className="h-8 w-20 text-sm"
                              />
                            </TableCell>
                            <TableCell className="text-sm text-slate-600">{Math.max(0, monthDays - rec.days)}</TableCell>
                            <TableCell>
                              <Input
                                value={rec.remark}
                                onChange={(e) => updateAttend(emp.id, { remark: e.target.value })}
                                placeholder="如：外出进修"
                                className="h-8 text-sm"
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="salary" className="p-0 pt-0">
              <div className="px-4 py-3 flex items-center gap-3 flex-wrap border-b border-slate-100">
                <span className="text-sm text-slate-600">薪酬月份</span>
                <Input
                  type="month"
                  value={attendanceMonth}
                  onChange={(e) => setAttendanceMonth(e.target.value || new Date().toISOString().slice(0, 7))}
                  className="h-9 w-40 text-sm"
                />
                <span className="text-xs text-slate-400">
                  基本工资可直接修改并保存；实发工资 = 基本工资 − 缺勤扣款（日薪 = 基本工资/21.75）
                </span>
                <Button variant="outline" size="sm" className="ml-auto" onClick={handleExportSalary}>
                  <Download className="w-4 h-4 mr-1" />
                  导出薪酬表
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>工号</TableHead>
                      <TableHead>姓名</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>职位</TableHead>
                      <TableHead className="w-32">基本工资(元)</TableHead>
                      <TableHead className="w-24">计薪天数</TableHead>
                      <TableHead className="w-24">日薪(元)</TableHead>
                      <TableHead className="w-28">缺勤扣款(元)</TableHead>
                      <TableHead className="w-28">实发工资(元)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-10 text-slate-400">
                          <Spinner className="w-5 h-5 mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : salaryRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-10 text-slate-400 text-sm">
                          暂无在职员工，请先在员工列表新增或同步人员
                        </TableCell>
                      </TableRow>
                    ) : (
                      salaryRows.map((r) => (
                        <TableRow key={r.emp.id}>
                          <TableCell className="text-xs text-slate-500">{r.emp.id}</TableCell>
                          <TableCell className="text-sm text-slate-800">{r.emp.name}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.emp.department}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.emp.title}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              value={r.base}
                              onChange={(e) =>
                                setSalaryBase((prev) => ({ ...prev, [r.emp.id]: Math.max(0, Number(e.target.value) || 0) }))
                              }
                              className="h-8 w-24 text-sm"
                            />
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{r.rec.days}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.dailyWage.toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-red-600">{r.deduction.toFixed(2)}</TableCell>
                          <TableCell className="text-sm font-medium text-slate-800">{r.net.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 员工详情弹窗 */}
      <Dialog open={!!showDetail} onOpenChange={(open) => !open && setShowDetail(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>员工详情</span>
              <button onClick={() => setShowDetail(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          {showDetail && (
            <div className="space-y-4">
              {/* 基本信息 */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{showDetail.name}</h3>
                  <p className="text-sm text-slate-500">{showDetail.department} · {showDetail.title}</p>
                  <Badge
                    variant="outline"
                    className={`text-xs mt-1 ${
                      showDetail.status === '离职'
                        ? 'bg-slate-100 text-slate-500 border-0'
                        : 'bg-emerald-50 text-emerald-700 border-0'
                    }`}
                  >
                    {showDetail.status || '在职'}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">基本信息</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">工号</span>
                    <span className="text-slate-800 font-mono">{showDetail.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">性别</span>
                    <span className="text-slate-800">{showDetail.gender || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">所属科室</span>
                    <span className="text-slate-800">{showDetail.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">职位</span>
                    <span className="text-slate-800">{showDetail.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">联系电话</span>
                    <span className="text-slate-800">{showDetail.phone || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">邮箱</span>
                    <span className="text-slate-800">{showDetail.email || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">入职日期</span>
                    <span className="text-slate-800">{showDetail.joinDate || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">学历</span>
                    <span className="text-slate-800">{showDetail.education || '-'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">薪酬信息</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">岗位工资</span>
                    <span className="text-slate-800">{showDetail.salary ? `¥${showDetail.salary.toLocaleString()}` : '-'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
