import { useState } from 'react';
import {
  Phone,
  Mail,
  Building2,
  Search,
  Users,
  UserCircle,
  ChevronRight,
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
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';

const DEPARTMENTS = [
  { name: '内科', count: 28, phone: '010-12345678-1001', location: '门诊楼3层', head: '张主任' },
  { name: '外科', count: 25, phone: '010-12345678-1002', location: '门诊楼4层', head: '李主任' },
  { name: '儿科', count: 18, phone: '010-12345678-1003', location: '门诊楼2层', head: '王主任' },
  { name: '妇产科', count: 22, phone: '010-12345678-1004', location: '住院楼5层', head: '赵主任' },
  { name: '骨科', count: 16, phone: '010-12345678-1005', location: '门诊楼5层', head: '孙主任' },
  { name: 'ICU', count: 20, phone: '010-12345678-1006', location: '住院楼3层', head: '周主任' },
  { name: '急诊科', count: 24, phone: '010-12345678-1007', location: '急诊楼1层', head: '吴主任' },
  { name: '眼科', count: 12, phone: '010-12345678-1008', location: '门诊楼6层', head: '郑主任' },
  { name: '耳鼻喉科', count: 10, phone: '010-12345678-1009', location: '门诊楼6层', head: '冯主任' },
  { name: '皮肤科', count: 8, phone: '010-12345678-1010', location: '门诊楼2层', head: '陈主任' },
];

const EMPLOYEES = [
  { name: '张医生', dept: '内科', title: '主任医师', phone: '13800138001', ext: '1001', email: 'zhang.yisheng@hospital.com' },
  { name: '李医生', dept: '外科', title: '副主任医师', phone: '13800138002', ext: '1002', email: 'li.yisheng@hospital.com' },
  { name: '王医生', dept: '儿科', title: '主治医师', phone: '13800138003', ext: '1003', email: 'wang.yisheng@hospital.com' },
  { name: '赵护士', dept: '妇产科', title: '主管护师', phone: '13800138004', ext: '1004', email: 'zhao.hushi@hospital.com' },
  { name: '孙医生', dept: '骨科', title: '副主任医师', phone: '13800138005', ext: '1005', email: 'sun.yisheng@hospital.com' },
  { name: '周护士', dept: 'ICU', title: '护士长', phone: '13800138006', ext: '1006', email: 'zhou.hushi@hospital.com' },
  { name: '吴医生', dept: '急诊科', title: '主治医师', phone: '13800138007', ext: '1007', email: 'wu.yisheng@hospital.com' },
  { name: '郑医生', dept: '眼科', title: '主任医师', phone: '13800138008', ext: '1008', email: 'zheng.yisheng@hospital.com' },
];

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

export default function OaContactsPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('department');

  const filteredDepts = DEPARTMENTS.filter(
    (d) => !searchKeyword || d.name.includes(searchKeyword) || d.head.includes(searchKeyword)
  );

  const filteredEmployees = EMPLOYEES.filter(
    (e) => !searchKeyword || e.name.includes(searchKeyword) || e.dept.includes(searchKeyword)
  );

  const filteredPhoneBook = PHONE_BOOK.filter(
    (p) => !searchKeyword || p.name.includes(searchKeyword) || p.number.includes(searchKeyword)
  );

  const totalEmployees = DEPARTMENTS.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Phone className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">通讯录</h1>
          <p className="text-sm text-slate-500">科室电话 · 员工联系方式 · 常用号码</p>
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
            <div className="text-2xl font-bold text-blue-600 mt-1">{DEPARTMENTS.length}</div>
            <div className="text-xs text-slate-400 mt-1">临床科室</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-emerald-500" />
              员工总数
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{totalEmployees}</div>
            <div className="text-xs text-slate-400 mt-1">医务人员</div>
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
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>科室名称</TableHead>
                    <TableHead className="text-center">人数</TableHead>
                    <TableHead>科室主任</TableHead>
                    <TableHead>联系电话</TableHead>
                    <TableHead>位置</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDepts.map((dept) => (
                    <TableRow key={dept.name} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-800">{dept.name}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-xs">{dept.count} 人</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">{dept.head}</TableCell>
                      <TableCell className="font-mono text-sm text-blue-600">{dept.phone}</TableCell>
                      <TableCell className="text-sm text-slate-500">{dept.location}</TableCell>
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
          </TabsContent>

          <TabsContent value="employee" className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>姓名</TableHead>
                    <TableHead>科室</TableHead>
                    <TableHead>职称</TableHead>
                    <TableHead>手机号</TableHead>
                    <TableHead>分机号</TableHead>
                    <TableHead>邮箱</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp) => (
                    <TableRow key={emp.phone} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-800">{emp.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{emp.dept}</TableCell>
                      <TableCell className="text-sm text-slate-600">{emp.title}</TableCell>
                      <TableCell className="font-mono text-sm text-blue-600">{emp.phone}</TableCell>
                      <TableCell className="font-mono text-sm text-slate-600">{emp.ext}</TableCell>
                      <TableCell>
                        <UniversalLink to={`mailto:${emp.email}`} className="text-sm text-blue-600 hover:text-blue-700">
                          <Mail className="w-3 h-3 inline mr-1" />
                          {emp.email}
                        </UniversalLink>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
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
    </div>
  );
}
