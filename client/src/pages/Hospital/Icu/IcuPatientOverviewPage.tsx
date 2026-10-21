import { useState } from 'react';
import { Users, Search, Eye, Edit, Download, AlertTriangle, Heart, Activity, Thermometer } from 'lucide-react';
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

const MOCK_PATIENTS = [
  { id: 'ICU001', name: '张大爷', gender: '男', age: 72, bed: 'ICU-01', diagnosis: '脓毒症休克', severity: '危重', vent: true, days: 5, doctor: '王主任', sofaScore: 12, status: 'critical' },
  { id: 'ICU002', name: '李阿姨', gender: '女', age: 65, bed: 'ICU-02', diagnosis: '急性呼吸窘迫综合征', severity: '危重', vent: true, days: 3, doctor: '王主任', sofaScore: 10, status: 'critical' },
  { id: 'ICU003', name: '王大爷', gender: '男', age: 78, bed: 'ICU-03', diagnosis: '心源性休克', severity: '危重', vent: true, days: 7, doctor: '李主任', sofaScore: 15, status: 'critical' },
  { id: 'ICU004', name: '赵阿姨', gender: '女', age: 58, bed: 'ICU-04', diagnosis: '重症肺炎', severity: '重症', vent: false, days: 2, doctor: '李主任', sofaScore: 7, status: 'stable' },
  { id: 'ICU005', name: '刘大爷', gender: '男', age: 68, bed: 'ICU-05', diagnosis: '多器官功能衰竭', severity: '危重', vent: true, days: 10, doctor: '王主任', sofaScore: 18, status: 'critical' },
  { id: 'ICU006', name: '陈阿姨', gender: '女', age: 55, bed: 'ICU-06', diagnosis: '颅脑外伤术后', severity: '重症', vent: true, days: 4, doctor: '赵主任', sofaScore: 8, status: 'stable' },
  { id: 'ICU007', name: '孙大爷', gender: '男', age: 70, bed: 'ICU-07', diagnosis: '急性胰腺炎', severity: '重症', vent: false, days: 1, doctor: '李主任', sofaScore: 6, status: 'stable' },
  { id: 'ICU008', name: '周阿姨', gender: '女', age: 62, bed: 'ICU-08', diagnosis: '心跳骤停复苏后', severity: '危重', vent: true, days: 1, doctor: '王主任', sofaScore: 14, status: 'critical' },
];

export default function IcuPatientOverviewPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ventFilter, setVentFilter] = useState('all');

  const filtered = MOCK_PATIENTS.filter((p) => {
    const matchKw = p.name.includes(search) || p.bed.includes(search) || p.diagnosis.includes(search);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchVent = ventFilter === 'all' || (ventFilter === 'yes' ? p.vent : !p.vent);
    return matchKw && matchStatus && matchVent;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      stable: { label: '稳定', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.stable;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getSofaColor = (score: number) => {
    if (score >= 12) return 'text-red-600 font-bold';
    if (score >= 8) return 'text-amber-600 font-medium';
    return 'text-emerald-600';
  };

  const handleView = (p: typeof MOCK_PATIENTS[0]) => toast.info(`查看 ${p.name} 的详细信息`);
  const handleEdit = (p: typeof MOCK_PATIENTS[0]) => toast.success(`编辑 ${p.name} 的监护信息`);
  const handleExport = () => toast.success('ICU患者一览已导出');

  const stats = {
    total: MOCK_PATIENTS.length,
    critical: MOCK_PATIENTS.filter((p) => p.status === 'critical').length,
    vent: MOCK_PATIENTS.filter((p) => p.vent).length,
    avgDays: Math.round(MOCK_PATIENTS.reduce((s, p) => s + p.days, 0) / MOCK_PATIENTS.length),
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 患者一览</h1>
            <p className="text-sm text-slate-500">重症监护患者总览</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Users className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">在院患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500">危重患者</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Activity className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{stats.vent}</div><div className="text-xs text-slate-500">机械通气</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Thermometer className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.avgDays}天</div><div className="text-xs text-slate-500">平均住院</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索姓名/床号/诊断" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="病情" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="stable">稳定</SelectItem>
            </SelectContent>
          </Select>
          <Select value={ventFilter} onValueChange={setVentFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="呼吸机" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="yes">已上机</SelectItem>
              <SelectItem value="no">未上机</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            患者列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>床号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>诊断</TableHead>
                <TableHead>病情分级</TableHead>
                <TableHead>机械通气</TableHead>
                <TableHead>ICU天数</TableHead>
                <TableHead>SOFA评分</TableHead>
                <TableHead>主管医生</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell className="text-sm font-mono text-slate-700">{p.bed}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{p.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.gender} / {p.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-700 max-w-[180px] truncate" title={p.diagnosis}>{p.diagnosis}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${p.severity === '危重' ? 'text-red-600 border-red-300' : 'text-amber-600 border-amber-300'}`}>
                      {p.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {p.vent ? <Badge className="text-xs bg-purple-100 text-purple-700">已上机</Badge> : <span className="text-sm text-slate-500">否</span>}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{p.days}天</TableCell>
                  <TableCell className={getSofaColor(p.sofaScore)}>{p.sofaScore}分</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.doctor}</TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(p)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(p)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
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
