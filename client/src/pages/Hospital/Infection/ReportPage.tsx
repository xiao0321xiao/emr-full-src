import { useState } from 'react';
import {
  FileWarning,
  Search,
  User,
  Plus,
  Filter,
  Calendar,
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
import { Textarea } from '@client/src/components/ui/textarea';

const MOCK_REPORTS = [
  { id: 'CR20240115001', patientName: '张小明', disease: '肺结核', category: '乙类', reportDate: '2024-01-15', dept: '呼吸内科', status: 'pending' },
  { id: 'CR20240115002', patientName: '李小红', disease: '病毒性肝炎', category: '乙类', reportDate: '2024-01-15', dept: '感染科', status: 'approved' },
  { id: 'CR20240115003', patientName: '王大伟', disease: '手足口病', category: '丙类', reportDate: '2024-01-14', dept: '儿科', status: 'approved' },
  { id: 'CR20240115004', patientName: '陈美丽', disease: '细菌性痢疾', category: '丙类', reportDate: '2024-01-14', dept: '消化内科', status: 'pending' },
  { id: 'CR20240115005', patientName: '刘建国', disease: '梅毒', category: '乙类', reportDate: '2024-01-13', dept: '皮肤科', status: 'approved' },
  { id: 'CR20240115006', patientName: '赵雅芝', disease: '流行性感冒', category: '丙类', reportDate: '2024-01-13', dept: '呼吸内科', status: 'approved' },
  { id: 'CR20240115007', patientName: '孙志强', disease: '麻疹', category: '乙类', reportDate: '2024-01-12', dept: '感染科', status: 'rejected' },
  { id: 'CR20240115008', patientName: '周丽华', disease: '水痘', category: '丙类', reportDate: '2024-01-12', dept: '儿科', status: 'approved' },
];

const categoryStats = [
  { name: '甲类', count: 0, color: 'bg-red-500' },
  { name: '乙类', count: 42, color: 'bg-amber-500' },
  { name: '丙类', count: 68, color: 'bg-blue-500' },
];

export default function ReportPage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    patientName: '',
    gender: '男',
    age: '',
    disease: '',
    category: '乙类',
    onsetDate: '',
    diagnosisDate: '',
    reportUnit: '',
    reporter: '',
    phone: '',
    address: '',
  });

  const filtered = MOCK_REPORTS.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.disease.includes(searchKeyword);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '甲类': 'bg-red-100 text-red-700 border-0',
      '乙类': 'bg-amber-100 text-amber-700 border-0',
      '丙类': 'bg-blue-100 text-blue-700 border-0',
    };
    return <Badge variant="outline" className={`text-xs ${map[category]}`}>{category}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审核', className: 'bg-amber-100 text-amber-700 border-0' },
      approved: { label: '已审核', className: 'bg-emerald-100 text-emerald-700 border-0' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700 border-0' },
    };
    const cfg = map[status] || map.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileWarning className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">传染病上报</h1>
            <p className="text-sm text-slate-500">传染病报告卡管理 · 法定传染病上报</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          填报告卡
        </Button>
      </div>

      {/* 分类统计 */}
      <div className="grid grid-cols-3 gap-4">
        {categoryStats.map((s) => (
          <Card key={s.name}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{s.name}传染病</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{s.count}<span className="text-sm font-normal text-slate-500 ml-1">例</span></p>
              </div>
              <div className={`w-12 h-12 rounded-full ${s.color} bg-opacity-20 flex items-center justify-center`}>
                <div className={`w-6 h-6 rounded-full ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名/疾病名称"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="全部分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              <SelectItem value="甲类">甲类</SelectItem>
              <SelectItem value="乙类">乙类</SelectItem>
              <SelectItem value="丙类">丙类</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="审核状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已审核</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" />
            日期范围
          </Button>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 报告卡列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            传染病报告卡
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 张</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报告卡编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>疾病名称</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>报告日期</TableHead>
                <TableHead>报告科室</TableHead>
                <TableHead>审核状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <span className="text-sm text-slate-700">{r.patientName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">{r.disease}</TableCell>
                  <TableCell>{getCategoryBadge(r.category)}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.reportDate}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">查看</button>
                    {r.status === 'pending' && (
                      <button className="text-sm text-amber-600 hover:text-amber-700">审核</button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 填报表单弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>填写传染病报告卡</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {/* 患者基本信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200">患者基本信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">年龄</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">联系电话</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">现住址</Label>
              <Input
                className="h-9 text-sm"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            {/* 疾病信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 pt-2">疾病信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">疾病名称 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.disease}
                  onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">疾病分类 <span className="text-red-500">*</span></Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="甲类">甲类</SelectItem>
                    <SelectItem value="乙类">乙类</SelectItem>
                    <SelectItem value="丙类">丙类</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">发病日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.onsetDate}
                  onChange={(e) => setFormData({ ...formData, onsetDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">诊断日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.diagnosisDate}
                  onChange={(e) => setFormData({ ...formData, diagnosisDate: e.target.value })}
                />
              </div>
            </div>

            {/* 报告信息 */}
            <div className="text-sm font-medium text-slate-700 pb-1 border-b border-slate-200 pt-2">报告信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">报告单位</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.reportUnit}
                  onChange={(e) => setFormData({ ...formData, reportUnit: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">报告人</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.reporter}
                  onChange={(e) => setFormData({ ...formData, reporter: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea className="text-sm min-h-[60px]" placeholder="补充说明..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button size="sm" onClick={() => setShowAddDialog(false)}>
              提交报告
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
