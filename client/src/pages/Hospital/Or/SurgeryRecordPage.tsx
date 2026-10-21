import { useState } from 'react';
import { FileText, Search, Eye, Edit, Plus, Download, Printer, Save, User } from 'lucide-react';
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

const MOCK_RECORDS = [
  { id: 'SR202401001', patient: '张大爷', gender: '男', age: 72, dept: '心内科', surgery: '冠脉搭桥术', surgeon: '王主任', anesthetist: '麻医生', room: '1号手术间', date: '2024-01-15', duration: '3.5h', status: 'completed', level: '三级' },
  { id: 'SR202401002', patient: '李阿姨', gender: '女', age: 65, dept: '普外科', surgery: '胆囊切除术', surgeon: '李主任', anesthetist: '麻医生', room: '3号手术间', date: '2024-01-15', duration: '1.5h', status: 'completed', level: '二级' },
  { id: 'SR202401003', patient: '王大爷', gender: '男', age: 78, dept: '心外科', surgery: '主动脉瓣置换术', surgeon: '刘主任', anesthetist: '醉主任', room: '2号手术间', date: '2024-01-16', duration: '5.0h', status: 'ongoing', level: '四级' },
  { id: 'SR202401004', patient: '赵阿姨', gender: '女', age: 58, dept: '骨科', surgery: '人工髋关节置换术', surgeon: '陈主任', anesthetist: '麻医生', room: '4号手术间', date: '2024-01-16', duration: '2.5h', status: 'draft', level: '三级' },
  { id: 'SR202401005', patient: '孙大爷', gender: '男', age: 70, dept: '泌尿外科', surgery: '前列腺电切术', surgeon: '钱主任', anesthetist: '麻医生', room: '5号手术间', date: '2024-01-14', duration: '1.0h', status: 'completed', level: '二级' },
  { id: 'SR202401006', patient: '周阿姨', gender: '女', age: 55, dept: '妇产科', surgery: '子宫切除术', surgeon: '孙主任', anesthetist: '醉主任', room: '3号手术间', date: '2024-01-17', duration: '2.0h', status: 'scheduled', level: '三级' },
];

export default function SurgeryRecordPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records, setRecords] = useState(MOCK_RECORDS);

  const filtered = records.filter((r) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search) || r.surgery.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
      scheduled: { label: '已排程', className: 'bg-blue-100 text-blue-700' },
      ongoing: { label: '进行中', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.draft;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_RECORDS[0]) => toast.info(`查看 ${r.patient} 手术记录`);
  const handleEdit = (r: typeof MOCK_RECORDS[0]) => {
    if (r.status === 'completed') {
      toast.warning('已完成的手术记录不可编辑');
    } else {
      toast.success(`编辑 ${r.patient} 手术记录`);
    }
  };
  const handleAdd = () => toast.success('打开新增手术记录');
  const handleExport = () => toast.success('手术记录已导出');
  const handlePrint = (r: typeof MOCK_RECORDS[0]) => toast.success(`正在打印 ${r.patient} 的手术记录`);
  const handleSave = (r: typeof MOCK_RECORDS[0]) => {
    setRecords((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'completed' } : item)));
    toast.success(`已保存并提交 ${r.patient} 的手术记录`);
  };

  const stats = {
    total: records.length,
    ongoing: records.filter((r) => r.status === 'ongoing').length,
    completed: records.filter((r) => r.status === 'completed').length,
    draft: records.filter((r) => r.status === 'draft').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术记录</h1>
            <p className="text-sm text-slate-500">手术记录书写 · 手术过程记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">记录总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.ongoing}</div><div className="text-xs text-slate-500 mt-1">进行中</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已完成</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-500">{stats.draft}</div><div className="text-xs text-slate-500 mt-1">草稿</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号/手术名称" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="scheduled">已排程</SelectItem>
              <SelectItem value="ongoing">进行中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            手术记录列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录编号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>主刀医生</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>手术间</TableHead>
                <TableHead>手术日期</TableHead>
                <TableHead>时长</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.surgery}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.surgeon}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.anesthetist}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.duration}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      {(r.status === 'draft' || r.status === 'ongoing') && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSave(r)} aria-label="保存">
                          <Save size={14} className="text-emerald-600" />
                        </Button>
                      )}
                      {r.status === 'completed' && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePrint(r)} aria-label="打印">
                          <Printer size={14} className="text-slate-600" />
                        </Button>
                      )}
                    </div>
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
