import { useState } from 'react';
import { Stethoscope, Search, Eye, Edit, Plus, Download, FileText, Heart, AlertTriangle } from 'lucide-react';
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

const MOCK_VISITS = [
  { id: 'PV001', patient: '张大爷', gender: '男', age: 72, dept: '心内科', surgery: '冠脉搭桥术', date: '2024-01-15', anesthetist: '麻医生', asa: 'III级', status: 'completed', risk: 'high' },
  { id: 'PV002', patient: '李阿姨', gender: '女', age: 65, dept: '普外科', surgery: '胆囊切除术', date: '2024-01-15', anesthetist: '麻医生', asa: 'II级', status: 'completed', risk: 'medium' },
  { id: 'PV003', patient: '王大爷', gender: '男', age: 78, dept: '心外科', surgery: '主动脉瓣置换术', date: '2024-01-16', anesthetist: '醉主任', asa: 'IV级', status: 'pending', risk: 'high' },
  { id: 'PV004', patient: '赵阿姨', gender: '女', age: 58, dept: '骨科', surgery: '人工髋关节置换术', date: '2024-01-16', anesthetist: '麻医生', asa: 'II级', status: 'completed', risk: 'medium' },
  { id: 'PV005', patient: '刘大爷', gender: '男', age: 68, dept: '神经外科', surgery: '颅内肿瘤切除术', date: '2024-01-17', anesthetist: '醉主任', asa: 'III级', status: 'pending', risk: 'high' },
  { id: 'PV006', patient: '孙大爷', gender: '男', age: 70, dept: '泌尿外科', surgery: '前列腺电切术', date: '2024-01-14', anesthetist: '麻医生', asa: 'II级', status: 'completed', risk: 'low' },
];

export default function PreopVisitPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visits] = useState(MOCK_VISITS);

  const filtered = visits.filter((v) => {
    const matchKw = v.patient.includes(search) || v.id.includes(search);
    const matchStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待访视', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const map: Record<string, { label: string; className: string }> = {
      low: { label: '低风险', className: 'bg-emerald-100 text-emerald-700' },
      medium: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      high: { label: '高风险', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[risk] || map.low;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (v: typeof MOCK_VISITS[0]) => toast.info(`查看 ${v.patient} 术前访视记录`);
  const handleEdit = (v: typeof MOCK_VISITS[0]) => toast.success(`编辑 ${v.patient} 术前访视`);
  const handleAdd = () => toast.success('打开新增术前访视');
  const handleExport = () => toast.success('术前访视记录已导出');

  const stats = {
    total: visits.length,
    pending: visits.filter((v) => v.status === 'pending').length,
    completed: visits.filter((v) => v.status === 'completed').length,
    highRisk: visits.filter((v) => v.risk === 'high').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术前访视</h1>
            <p className="text-sm text-slate-500">术前评估 · 麻醉风险评估</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增访视
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">访视总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.pending}</div><div className="text-xs text-slate-500 mt-1">待访视</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已完成</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-red-600">{stats.highRisk}</div><div className="text-xs text-slate-500 mt-1">高风险</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/访视单号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待访视</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            术前访视列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>访视单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>ASA分级</TableHead>
                <TableHead>风险等级</TableHead>
                <TableHead>访视日期</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((v) => (
                <TableRow key={v.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{v.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{v.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{v.gender} / {v.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-600">{v.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{v.surgery}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{v.asa}</Badge>
                  </TableCell>
                  <TableCell>{getRiskBadge(v.risk)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{v.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{v.anesthetist}</TableCell>
                  <TableCell>{getStatusBadge(v.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(v)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(v)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      {v.risk === 'high' && (
                        <Badge className="text-xs bg-red-50 text-red-600 border border-red-200">
                          <AlertTriangle className="w-3 h-3 mr-0.5" />高危
                        </Badge>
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
