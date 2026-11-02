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
  FileText,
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
              <div className="p-12 text-center text-slate-400 text-sm">
                <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                考勤管理模块开发中
              </div>
            </TabsContent>

            <TabsContent value="salary" className="p-0 pt-0">
              <div className="p-12 text-center text-slate-400 text-sm">
                <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                薪酬管理模块开发中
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
