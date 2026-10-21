import { useState } from 'react';
import { Microscope, Search, Eye, Download, AlertTriangle, Shield, Activity, Bug } from 'lucide-react';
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

const MOCK_INFECTIONS = [
  { id: 'IC001', patient: '刘大爷', bed: 'ICU-05', type: 'VAP呼吸机相关肺炎', pathogen: '鲍曼不动杆菌', date: '2024-01-12', days: 5, status: 'active', severity: 'high' },
  { id: 'IC002', patient: '王大爷', bed: 'ICU-03', type: 'CLABSI中心静脉相关血流感染', pathogen: '金黄色葡萄球菌', date: '2024-01-10', days: 7, status: 'active', severity: 'high' },
  { id: 'IC003', patient: '张大爷', bed: 'ICU-01', type: 'CAUTI导尿管相关尿路感染', pathogen: '大肠杆菌', date: '2024-01-08', days: 9, status: 'improving', severity: 'medium' },
  { id: 'IC004', patient: '李阿姨', bed: 'ICU-02', type: '伤口感染', pathogen: '铜绿假单胞菌', date: '2024-01-14', days: 3, status: 'active', severity: 'medium' },
  { id: 'IC005', patient: '陈阿姨', bed: 'ICU-06', type: 'VAP呼吸机相关肺炎', pathogen: '肺炎克雷伯菌', date: '2024-01-05', days: 12, status: 'cleared', severity: 'high' },
  { id: 'IC006', patient: '周阿姨', bed: 'ICU-08', type: '真菌感染', pathogen: '白色念珠菌', date: '2024-01-15', days: 1, status: 'suspected', severity: 'medium' },
];

export default function IcuInfectionPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records] = useState(MOCK_INFECTIONS);

  const filtered = records.filter((r) => {
    const matchKw = r.patient.includes(search) || r.pathogen.includes(search) || r.type.includes(search);
    const matchType = typeFilter === 'all' || r.type.includes(typeFilter);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchType && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      active: { label: '感染中', className: 'bg-red-100 text-red-700' },
      improving: { label: '好转', className: 'bg-amber-100 text-amber-700' },
      cleared: { label: '已清除', className: 'bg-emerald-100 text-emerald-700' },
      suspected: { label: '疑似', className: 'bg-purple-100 text-purple-700' },
    };
    const cfg = map[status] || map.active;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_INFECTIONS[0]) => toast.info(`查看 ${r.patient} 感染详情`);
  const handleExport = () => toast.success('院感监测数据已导出');
  const handleReport = () => {
    toast.success('院感报告已生成');
  };

  const stats = {
    total: records.length,
    active: records.filter((r) => r.status === 'active').length,
    vap: records.filter((r) => r.type.includes('VAP')).length,
    clabsi: records.filter((r) => r.type.includes('CLABSI')).length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <Microscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 院感监控</h1>
            <p className="text-sm text-slate-500">院内感染监测与防控</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <Shield className="w-4 h-4 mr-1" /> 生成报告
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
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><Bug className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.total}</div><div className="text-xs text-slate-500">感染病例</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Activity className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{stats.active}</div><div className="text-xs text-slate-500">活跃感染</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Activity className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{stats.vap}</div><div className="text-xs text-slate-500">VAP病例</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.clabsi}</div><div className="text-xs text-slate-500">CLABSI病例</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/病原体/感染类型" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="感染类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="VAP">VAP</SelectItem>
              <SelectItem value="CLABSI">CLABSI</SelectItem>
              <SelectItem value="CAUTI">CAUTI</SelectItem>
              <SelectItem value="伤口">伤口感染</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">感染中</SelectItem>
              <SelectItem value="improving">好转</SelectItem>
              <SelectItem value="cleared">已清除</SelectItem>
              <SelectItem value="suspected">疑似</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            ICU 感染监测列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 例</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>感染类型</TableHead>
                <TableHead>病原体</TableHead>
                <TableHead>发现日期</TableHead>
                <TableHead>感染天数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.bed}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.type}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{r.pathogen}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.days}天</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      <Eye size={14} className="mr-1" /> 查看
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
