import { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Filter,
  UserPlus,
  Phone,
  Mail,
  Calendar,
  Edit3,
  Trash2,
  Eye,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

const EMPLOYEES = [
  { id: 'EMP001', name: '张明', gender: '男', dept: '心内科', title: '主任医师', entryDate: '2005-07-15', phone: '138****5678', status: '在职', education: '博士研究生' },
  { id: 'EMP002', name: '李华', gender: '女', dept: '心内科', title: '副主任医师', entryDate: '2010-03-20', phone: '139****2345', status: '在职', education: '硕士研究生' },
  { id: 'EMP003', name: '王芳', gender: '女', dept: '呼吸内科', title: '主治医师', entryDate: '2015-08-10', phone: '136****7890', status: '在职', education: '硕士研究生' },
  { id: 'EMP004', name: '赵强', gender: '男', dept: '普外科', title: '副主任医师', entryDate: '2012-05-18', phone: '137****3456', status: '在职', education: '博士研究生' },
  { id: 'EMP005', name: '陈静', gender: '女', dept: '妇产科', title: '主治医师', entryDate: '2018-07-01', phone: '135****6789', status: '在职', education: '硕士研究生' },
  { id: 'EMP006', name: '刘伟', gender: '男', dept: '骨科', title: '主任医师', entryDate: '2003-09-12', phone: '138****9012', status: '在职', education: '博士研究生' },
  { id: 'EMP007', name: '杨丽', gender: '女', dept: '儿科', title: '主治医师', entryDate: '2019-09-25', phone: '139****4567', status: '在职', education: '本科' },
  { id: 'EMP008', name: '周明', gender: '男', dept: '神经外科', title: '副主任医师', entryDate: '2008-11-30', phone: '136****0123', status: '在职', education: '博士研究生' },
  { id: 'EMP009', name: '吴婷', gender: '女', dept: '护理部', title: '主管护师', entryDate: '2016-04-15', phone: '137****5678', status: '在职', education: '本科' },
  { id: 'EMP010', name: '郑伟', gender: '男', dept: '检验科', title: '副主任技师', entryDate: '2011-02-28', phone: '135****8901', status: '在职', education: '硕士研究生' },
  { id: 'EMP011', name: '孙莉', gender: '女', dept: '放射科', title: '主治医师', entryDate: '2017-06-20', phone: '138****2345', status: '在职', education: '硕士研究生' },
  { id: 'EMP012', name: '黄波', gender: '男', dept: '心内科', title: '住院医师', entryDate: '2022-07-01', phone: '139****6789', status: '在职', education: '硕士研究生' },
  { id: 'EMP013', name: '林红', gender: '女', dept: '护理部', title: '护师', entryDate: '2020-08-15', phone: '136****3456', status: '在职', education: '本科' },
  { id: 'EMP014', name: '何建国', gender: '男', dept: '麻醉科', title: '主任医师', entryDate: '2000-06-01', phone: '137****7890', status: '在职', education: '本科' },
  { id: 'EMP015', name: '罗静', gender: '女', dept: '药剂科', title: '主管药师', entryDate: '2014-10-10', phone: '135****0123', status: '休假', education: '硕士研究生' },
];

const DEPTS = ['全部', '心内科', '呼吸内科', '普外科', '骨科', '神经外科', '妇产科', '儿科', '护理部', '检验科', '放射科', '麻醉科', '药剂科', '院办'];
const TITLES = ['全部', '主任医师', '副主任医师', '主治医师', '住院医师', '主管护师', '护师', '护士', '主任技师', '副主任技师', '主管药师', '副主任药师'];

export default function HrPage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterTitle, setFilterTitle] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');

  const filtered = EMPLOYEES.filter((emp) => {
    if (searchName && !emp.name.includes(searchName) && !emp.id.includes(searchName)) return false;
    if (filterDept !== '全部' && emp.dept !== filterDept) return false;
    if (filterTitle !== '全部' && emp.title !== filterTitle) return false;
    if (filterStatus !== '全部' && emp.status !== filterStatus) return false;
    return true;
  });

  const stats = {
    total: EMPLOYEES.length,
    active: EMPLOYEES.filter((e) => e.status === '在职').length,
    onLeave: EMPLOYEES.filter((e) => e.status === '休假').length,
    doctors: EMPLOYEES.filter((e) => e.title.includes('医师')).length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">人事管理</h1>
          <p className="text-sm text-slate-500">员工信息管理 · 人事档案</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <UserPlus className="w-4 h-4 mr-1" />
            新增员工
          </Button>
        </div>
      </div>

      {/* 统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">员工总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">在职人员</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.active}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">医护人员</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.doctors}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">休假人员</div>
            <div className="text-2xl font-bold text-amber-500 mt-1">{stats.onLeave}</div>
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
                className="h-9 w-60 text-sm"
                placeholder="搜索姓名/工号"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">部门：</span>
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 w-36 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPTS.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">职称：</span>
              <Select value={filterTitle} onValueChange={setFilterTitle}>
                <SelectTrigger className="h-9 w-36 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TITLES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">状态：</span>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  <SelectItem value="在职">在职</SelectItem>
                  <SelectItem value="休假">休假</SelectItem>
                  <SelectItem value="离职">离职</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 员工列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            员工列表
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filtered.length} 人
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-24">工号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead className="text-center">性别</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职称</TableHead>
                <TableHead>入职日期</TableHead>
                <TableHead>联系方式</TableHead>
                <TableHead className="text-center">状态</TableHead>
                <TableHead className="text-right w-28">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((emp) => (
                <TableRow key={emp.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{emp.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{emp.name}</TableCell>
                  <TableCell className="text-center text-slate-600">{emp.gender}</TableCell>
                  <TableCell className="text-slate-600">{emp.dept}</TableCell>
                  <TableCell className="text-slate-600">{emp.title}</TableCell>
                  <TableCell className="text-sm text-slate-500">{emp.entryDate}</TableCell>
                  <TableCell className="text-sm text-slate-500">{emp.phone}</TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        emp.status === '在职' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        emp.status === '休假' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {emp.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Edit3 className="w-3.5 h-3.5 text-blue-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1-{filtered.length} 条，共 {filtered.length} 条</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">3</Button>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>

      {/* 新增员工弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增员工</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">工号</Label>
                <Input className="h-9 text-sm" placeholder="自动生成 / 手动输入" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">姓名</Label>
                <Input className="h-9 text-sm" placeholder="请输入姓名" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select defaultValue="男">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">身份证号</Label>
                <Input className="h-9 text-sm" placeholder="请输入身份证号" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">部门</Label>
                <Select defaultValue="心内科">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPTS.filter((d) => d !== '全部').map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">职称</Label>
                <Select defaultValue="主治医师">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TITLES.filter((t) => t !== '全部').map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">学历</Label>
                <Select defaultValue="硕士研究生">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="中专">中专</SelectItem>
                    <SelectItem value="大专">大专</SelectItem>
                    <SelectItem value="本科">本科</SelectItem>
                    <SelectItem value="硕士研究生">硕士研究生</SelectItem>
                    <SelectItem value="博士研究生">博士研究生</SelectItem>
                    <SelectItem value="博士后">博士后</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">入职日期</Label>
                <Input className="h-9 text-sm" type="date" defaultValue="2024-01-15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">联系电话</Label>
                <Input className="h-9 text-sm" placeholder="请输入手机号" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">紧急联系人</Label>
                <Input className="h-9 text-sm" placeholder="紧急联系人及电话" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
