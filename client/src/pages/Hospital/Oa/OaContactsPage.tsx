import { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  Building2,
  Search,
  Users,
  UserCircle,
  ChevronRight,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { listUsers } from '@client/src/api/his';
import type { HisUser, HisUserRole } from '@shared/api.interface';

const ROLE_LABELS: Record<HisUserRole, string> = {
  admin: '管理员',
  doctor: '医生',
  nurse: '护士',
  therapist: '治疗师',
  pharmacist: '药师',
  cashier: '收费员',
  medtech: '医技',
};

const PHONE_BOOK = [
  { name: '总机', number: '010-12345678', category: '总机' },
  { name: '急诊电话', number: '010-12345679', category: '急诊' },
  { name: '预约挂号', number: '010-12345680', category: '服务' },
  { name: '投诉建议', number: '010-12345681', category: '服务' },
  { name: '检验科', number: '010-12345682', category: '医技' },
  { name: '放射科', number: '010-12345683', category: '医技' },
  { name: '药房', number: '010-12345684', category: '医技' },
  { name: '行政办公室', number: '010-12345685', category: '行政' },
  { name: '人力资源部', number: '010-12345686', category: '行政' },
  { name: '财务部', number: '010-12345687', category: '行政' },
  { name: '信息科', number: '010-12345688', category: '行政' },
  { name: '后勤部', number: '010-12345689', category: '行政' },
];

interface DeptGroup {
  name: string;
  count: number;
  members: HisUser[];
}

export default function OaContactsPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('department');
  const [users, setUsers] = useState<HisUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<DeptGroup | null>(null);
  const [selectedUser, setSelectedUser] = useState<HisUser | null>(null);
  const [showUserDetail, setShowUserDetail] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await listUsers();
        setUsers(res.items);
      } catch {
        // 失败则保持空
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // 按科室分组
  const deptGroups: DeptGroup[] = (() => {
    const map = new Map<string, HisUser[]>();
    for (const u of users) {
      const dept = u.department || '未分配';
      if (!map.has(dept)) map.set(dept, []);
      map.get(dept)!.push(u);
    }
    return Array.from(map.entries())
      .map(([name, members]) => ({ name, count: members.length, members }))
      .sort((a, b) => a.name.localeCompare(b.name));
  })();

  const filteredDepts = deptGroups.filter(
    (d) => !searchKeyword || d.name.includes(searchKeyword),
  );

  const filteredEmployees = users.filter(
    (e) =>
      !searchKeyword ||
      e.realName.includes(searchKeyword) ||
      (e.department && e.department.includes(searchKeyword)),
  );

  const filteredPhoneBook = PHONE_BOOK.filter(
    (p) => !searchKeyword || p.name.includes(searchKeyword) || p.number.includes(searchKeyword),
  );

  const handleViewUser = (user: HisUser) => {
    setSelectedUser(user);
    setShowUserDetail(true);
  };

  const getPrimaryRole = (roles: HisUserRole[]): string => {
    if (roles.length === 0) return '员工';
    return ROLE_LABELS[roles[0]] || roles[0];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Phone className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">通讯录</h1>
          <p className="text-sm text-slate-500">科室分组 · 员工联系方式 · 常用号码</p>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="w-4 h-4 text-blue-500" />
              科室数量
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{deptGroups.length}</div>
            <div className="text-xs text-slate-400 mt-1">临床与行政科室</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-emerald-500" />
              员工总数
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{users.length}</div>
            <div className="text-xs text-slate-400 mt-1">全体人员</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Phone className="w-4 h-4 text-purple-500" />
              常用号码
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{PHONE_BOOK.length}</div>
            <div className="text-xs text-slate-400 mt-1">快速联系</div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <Input
              className="h-9 flex-1 text-sm"
              placeholder="搜索科室、姓名、电话..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <Button size="sm">搜索</Button>
          </div>
        </CardContent>
      </Card>

      {/* 通讯录页签 */}
      <Card className="overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <UserCircle className="w-4 h-4 text-blue-600" />
              通讯录
            </CardTitle>
            <TabsList className="mt-3">
              <TabsTrigger value="department" className="flex items-center gap-1">
                <Building2 className="w-4 h-4" /> 科室通讯录
              </TabsTrigger>
              <TabsTrigger value="employee" className="flex items-center gap-1">
                <Users className="w-4 h-4" /> 员工名录
              </TabsTrigger>
              <TabsTrigger value="phonebook" className="flex items-center gap-1">
                <Phone className="w-4 h-4" /> 常用号码
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <TabsContent value="department" className="p-0">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-400">
                <Users className="w-8 h-8 mx-auto mb-2 text-slate-300 animate-pulse" />
                加载中...
              </div>
            ) : filteredDepts.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400">
                <Building2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                暂无科室数据
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>科室名称</TableHead>
                      <TableHead className="text-center">人数</TableHead>
                      <TableHead>科室主任</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDepts.map((dept) => (
                      <TableRow
                        key={dept.name}
                        className="hover:bg-slate-50 cursor-pointer"
                        onClick={() => setSelectedDept(dept)}
                      >
                        <TableCell className="font-medium text-slate-800">{dept.name}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="text-xs">{dept.count} 人</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {dept.members.find((m) => m.title?.includes('主任') || m.title?.includes('护士长'))?.realName || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-0.5 ml-auto">
                            查看成员 <ChevronRight className="w-3 h-3" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="employee" className="p-0">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-400">
                <Users className="w-8 h-8 mx-auto mb-2 text-slate-300 animate-pulse" />
                加载中...
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400">
                <Users className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                暂无员工数据
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>姓名</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>职称</TableHead>
                      <TableHead>角色</TableHead>
                      <TableHead>手机号</TableHead>
                      <TableHead>邮箱</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.map((emp) => (
                      <TableRow key={emp.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium text-slate-800">{emp.realName}</TableCell>
                        <TableCell className="text-sm text-slate-600">{emp.department || '-'}</TableCell>
                        <TableCell className="text-sm text-slate-600">{emp.title || '-'}</TableCell>
                        <TableCell>
                          {emp.roles.map((r) => (
                            <Badge key={r} variant="outline" className="text-xs mr-1">
                              {ROLE_LABELS[r] || r}
                            </Badge>
                          ))}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-blue-600">{emp.phone || '-'}</TableCell>
                        <TableCell className="text-sm text-slate-600">{emp.email || '-'}</TableCell>
                        <TableCell className="text-right">
                          <button
                            className="text-sm text-blue-600 hover:text-blue-700"
                            onClick={() => handleViewUser(emp)}
                          >
                            详情
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="phonebook" className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
              {filteredPhoneBook.map((item) => (
                <Card key={item.name} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-slate-800">{item.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{item.category}</div>
                      </div>
                      <Badge variant="outline" className="text-xs">{item.category}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                      <Phone className="w-4 h-4 text-emerald-500" />
                      <span className="font-mono text-lg font-semibold text-emerald-600">{item.number}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* 科室成员弹窗 */}
      <Dialog open={!!selectedDept} onOpenChange={(open) => !open && setSelectedDept(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedDept?.name} - 成员列表</span>
              <button onClick={() => setSelectedDept(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            {selectedDept?.members.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">暂无成员</div>
            ) : (
              <div className="space-y-2">
                {selectedDept?.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg cursor-pointer"
                    onClick={() => {
                      setSelectedUser(m);
                      setShowUserDetail(true);
                      setSelectedDept(null);
                    }}
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <UserCircle className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800">{m.realName}</div>
                      <div className="text-xs text-slate-500">
                        {m.title || getPrimaryRole(m.roles)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 成员详情弹窗 */}
      <Dialog open={showUserDetail} onOpenChange={setShowUserDetail}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>人员详情</span>
              <button onClick={() => setShowUserDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <UserCircle className="w-10 h-10 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{selectedUser.realName}</h3>
                  <p className="text-sm text-slate-500">{selectedUser.title || '员工'}</p>
                  <div className="flex gap-1 mt-1">
                    {selectedUser.roles.map((r) => (
                      <Badge key={r} variant="outline" className="text-xs">
                        {ROLE_LABELS[r] || r}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm border-t border-slate-200 pt-4">
                <div className="flex items-center gap-3">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 w-16">所属科室</span>
                  <span className="text-slate-700">{selectedUser.department || '未分配'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 w-16">联系电话</span>
                  <span className="text-slate-700">{selectedUser.phone || '-'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 w-16">邮箱</span>
                  <span className="text-slate-700">{selectedUser.email || '-'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <UserCircle className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 w-16">用户名</span>
                  <span className="text-slate-700">{selectedUser.username}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
