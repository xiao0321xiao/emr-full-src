import { useState } from 'react';
import {
  CalendarCheck,
  Search,
  User,
  Plus,
  Calendar,
  Clock,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Filter,
  Phone,
  FileText,
} from 'lucide-react';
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
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

const MOCK_APPOINTMENTS = [
  { id: 'APP001', patientName: '李大明', patientId: 'P001', gender: '男', age: 58, phone: '138****1234', type: 'CT', item: '胸部CT平扫+增强', dept: '呼吸内科', doctor: '张医生', date: '2024-01-15', time: '09:00', status: 'confirmed' },
  { id: 'APP002', patientName: '王晓红', patientId: 'P002', gender: '女', age: 45, phone: '139****5678', type: 'MRI', item: '头颅MRI增强', dept: '神经内科', doctor: '李医生', date: '2024-01-15', time: '09:30', status: 'confirmed' },
  { id: 'APP003', patientName: '张建国', patientId: 'P003', gender: '男', age: 67, phone: '137****9012', type: 'CT', item: '腹部CT增强', dept: '消化内科', doctor: '王医生', date: '2024-01-15', time: '10:00', status: 'arrived' },
  { id: 'APP004', patientName: '刘芳', patientId: 'P004', gender: '女', age: 52, phone: '136****3456', type: 'DR', item: '腰椎正侧位', dept: '骨科', doctor: '赵医生', date: '2024-01-15', time: '10:30', status: 'confirmed' },
  { id: 'APP005', patientName: '陈志强', patientId: 'P005', gender: '男', age: 60, phone: '135****7890', type: 'CT', item: '头颅CT平扫', dept: '急诊科', doctor: '钱医生', date: '2024-01-15', time: '急诊', status: 'urgent' },
  { id: 'APP006', patientName: '赵雅琴', patientId: 'P006', gender: '女', age: 70, phone: '134****2345', type: 'DR', item: '胸部正位', dept: '心内科', doctor: '孙医生', date: '2024-01-15', time: '11:00', status: 'completed' },
  { id: 'APP007', patientName: '孙伟', patientId: 'P007', gender: '男', age: 42, phone: '133****6789', type: 'US', item: '腹部彩超', dept: '消化内科', doctor: '周医生', date: '2024-01-16', time: '08:30', status: 'confirmed' },
  { id: 'APP008', patientName: '周敏', patientId: 'P008', gender: '女', age: 38, phone: '132****0123', type: 'US', item: '甲状腺彩超', dept: '内分泌科', doctor: '吴医生', date: '2024-01-16', time: '09:00', status: 'confirmed' },
  { id: 'APP009', patientName: '吴大海', patientId: 'P009', gender: '男', age: 55, phone: '131****4567', type: 'MRI', item: '腰椎MRI平扫', dept: '骨科', doctor: '郑医生', date: '2024-01-16', time: '10:00', status: 'pending' },
  { id: 'APP010', patientName: '郑小华', patientId: 'P010', gender: '女', age: 48, phone: '130****8901', type: 'MG', item: '钼靶检查', dept: '乳腺外科', doctor: '冯医生', date: '2024-01-16', time: '14:00', status: 'confirmed' },
];

export default function AppointmentPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    type: 'CT',
    item: '',
    dept: '',
    doctor: '',
    date: '2024-01-16',
    time: '09:00',
  });

  const filtered = MOCK_APPOINTMENTS.filter((a) => {
    const matchKw = a.patientName.includes(searchKeyword) || a.patientId.includes(searchKeyword);
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchKw && matchType && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-xs">待确认</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">已预约</Badge>;
      case 'arrived':
        return <Badge variant="secondary" className="text-xs">已签到</Badge>;
      case 'completed':
        return <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>;
      case 'urgent':
        return <Badge variant="destructive" className="text-xs">急诊</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="text-xs text-slate-500">已取消</Badge>;
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
      MG: 'bg-pink-100 text-pink-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[type] || 'bg-slate-100 text-slate-700'}`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">预约登记</h1>
            <p className="text-sm text-slate-500">检查预约列表 · 新增预约</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增预约
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/ID"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="CT">CT</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="DR">DR/X光</SelectItem>
              <SelectItem value="US">超声</SelectItem>
              <SelectItem value="MG">钼靶</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待确认</SelectItem>
              <SelectItem value="confirmed">已预约</SelectItem>
              <SelectItem value="arrived">已签到</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="cancelled">已取消</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            选择日期
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 预约列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            预约列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>预约编号</TableHead>
                <TableHead>患者信息</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>预约日期</TableHead>
                <TableHead>预约时段</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((appt) => (
                <TableRow key={appt.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{appt.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{appt.patientName}</div>
                        <div className="text-xs text-slate-400">
                          {appt.gender} · {appt.age}岁
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(appt.type)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.item}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{appt.time}</TableCell>
                  <TableCell>{getStatusBadge(appt.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {appt.status === 'pending' && (
                        <button className="text-sm text-emerald-600 hover:text-emerald-700">确认</button>
                      )}
                      <button className="text-sm text-blue-600 hover:text-blue-700">编辑</button>
                      {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                        <button className="text-sm text-red-500 hover:text-red-600">取消</button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增预约弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新增检查预约</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
              <Input
                size={14}
                className="h-9 text-sm"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">患者ID</Label>
              <Input
                size={14}
                className="h-9 text-sm"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">检查类型 <span className="text-red-500">*</span></Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CT">CT</SelectItem>
                  <SelectItem value="MRI">MRI</SelectItem>
                  <SelectItem value="DR">DR/X光</SelectItem>
                  <SelectItem value="US">超声</SelectItem>
                  <SelectItem value="MG">钼靶</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">检查项目 <span className="text-red-500">*</span></Label>
              <Input
                size={14}
                className="h-9 text-sm"
                value={formData.item}
                onChange={(e) => setFormData({ ...formData, item: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请科室</Label>
              <Input
                size={14}
                className="h-9 text-sm"
                value={formData.dept}
                onChange={(e) => setFormData({ ...formData, dept: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请医生</Label>
              <Input
                size={14}
                className="h-9 text-sm"
                value={formData.doctor}
                onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约日期 <span className="text-red-500">*</span></Label>
              <Input
                type="date"
                size={14}
                className="h-9 text-sm"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">预约时段 <span className="text-red-500">*</span></Label>
              <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
                    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>确认预约</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
