import { useState } from 'react';
import { Target, Search, Eye, Download, AlertTriangle, FileText, Activity, Users, Building } from 'lucide-react';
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

const MOCK_TARGETS = [
  { id: 'TS001', name: 'ICU院内感染监测', category: 'ICU', patients: 8, infections: 3, rate: '37.5%', status: 'monitoring', date: '2024-01-15', inCharge: '张医生' },
  { id: 'TS002', name: '手术部位感染监测', category: '手术部位', patients: 125, infections: 5, rate: '4.0%', status: 'monitoring', date: '2024-01-15', inCharge: '李医生' },
  { id: 'TS003', name: '新生儿医院感染监测', category: '新生儿', patients: 32, infections: 2, rate: '6.25%', status: 'monitoring', date: '2024-01-15', inCharge: '王医生' },
  { id: 'TS004', name: '呼吸机相关肺炎(VAP)', category: 'ICU', patients: 6, infections: 2, rate: '33.3%', status: 'alert', date: '2024-01-15', inCharge: '赵医生' },
  { id: 'TS005', name: '导管相关血流感染(CLABSI)', category: 'ICU', patients: 10, infections: 1, rate: '10.0%', status: 'monitoring', date: '2024-01-15', inCharge: '张医生' },
  { id: 'TS006', name: '导尿管相关尿路感染(CAUTI)', category: 'ICU', patients: 12, infections: 1, rate: '8.3%', status: 'monitoring', date: '2024-01-15', inCharge: '张医生' },
  { id: 'TS007', name: '血液科化疗后感染', category: '血液科', patients: 28, infections: 4, rate: '14.3%', status: 'alert', date: '2024-01-15', inCharge: '孙医生' },
  { id: 'TS008', name: '烧伤科创面感染', category: '烧伤科', patients: 15, infections: 3, rate: '20.0%', status: 'monitoring', date: '2024-01-15', inCharge: '钱医生' },
  { id: 'TS009', name: '器官移植术后感染', category: '移植科', patients: 8, infections: 1, rate: '12.5%', status: 'monitoring', date: '2024-01-15', inCharge: '周医生' },
  { id: 'TS010', name: '透析相关感染监测', category: '透析室', patients: 45, infections: 2, rate: '4.4%', status: 'monitoring', date: '2024-01-15', inCharge: '吴医生' },
];

export default function TargetedSurveillancePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records] = useState(MOCK_TARGETS);

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.inCharge.includes(search) || r.id.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700' },
      alert: { label: '预警', className: 'bg-red-100 text-red-700' },
      closed: { label: '已结案', className: 'bg-slate-100 text-slate-700' },
    };
    const cfg = map[status] || map.monitoring;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_TARGETS[0]) => toast.info(`查看 ${r.name} 监测详情`);
  const handleExport = () => toast.success('目标性监测数据已导出');
  const handleReport = () => toast.success('监测报告已生成');
  const handleAlert = () => toast.success('预警通知已发送');

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const alertCount = records.filter((r) => r.status === 'alert').length;
  const totalPatients = records.reduce((s, r) => s + r.patients, 0);
  const totalInfections = records.reduce((s, r) => s + r.infections, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">目标性监测</h1>
            <p className="text-sm text-slate-500">重点科室/部位感染监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleAlert}>
            <AlertTriangle className="w-4 h-4 mr-1" /> 预警处理
          </Button>
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 监测报告
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Building className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500">监测项目</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Users className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{totalPatients}</div><div className="text-xs text-slate-500">监测患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Activity className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{totalInfections}</div><div className="text-xs text-slate-500">感染例数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{alertCount}</div><div className="text-xs text-slate-500">预警项目</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索项目名称/负责人" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="监测类别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="monitoring">监测中</SelectItem>
              <SelectItem value="alert">预警</SelectItem>
              <SelectItem value="closed">已结案</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            目标性监测项目
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 项</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>监测项目</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>监测患者</TableHead>
                <TableHead>感染例数</TableHead>
                <TableHead>感染率</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>更新日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.category}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{r.patients}人</TableCell>
                  <TableCell className="text-sm text-red-600">{r.infections}例</TableCell>
                  <TableCell className={`text-sm font-medium ${parseFloat(r.rate) > 15 ? 'text-red-600' : parseFloat(r.rate) > 8 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {r.rate}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{r.inCharge}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      查看详情
                    </Button>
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
