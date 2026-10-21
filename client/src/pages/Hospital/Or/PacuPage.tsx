import { useState } from 'react';
import { HeartPulse, Search, Eye, Edit, Download, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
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

const MOCK_PACU = [
  { id: 'PACU001', patient: '张大爷', gender: '男', age: 72, surgery: '冠脉搭桥术', room: 'PACU-1', inTime: '11:30', outTime: '13:00', stay: '90min', score: 9, status: 'discharged', anesthetist: '麻医生' },
  { id: 'PACU002', patient: '李阿姨', gender: '女', age: 65, surgery: '胆囊切除术', room: 'PACU-2', inTime: '10:00', outTime: '11:00', stay: '60min', score: 10, status: 'discharged', anesthetist: '麻医生' },
  { id: 'PACU003', patient: '王大爷', gender: '男', age: 78, surgery: '主动脉瓣置换术', room: 'PACU-3', inTime: '14:00', outTime: '', stay: '观察中', score: 7, status: 'observing', anesthetist: '醉主任' },
  { id: 'PACU004', patient: '赵阿姨', gender: '女', age: 58, surgery: '人工髋关节置换术', room: 'PACU-4', inTime: '15:30', outTime: '', stay: '观察中', score: 8, status: 'observing', anesthetist: '麻医生' },
  { id: 'PACU005', patient: '孙大爷', gender: '男', age: 70, surgery: '前列腺电切术', room: 'PACU-1', inTime: '09:00', outTime: '10:00', stay: '60min', score: 10, status: 'discharged', anesthetist: '麻医生' },
  { id: 'PACU006', patient: '吴大爷', gender: '男', age: 75, surgery: '肺叶切除术', room: 'PACU-5', inTime: '16:00', outTime: '', stay: '观察中', score: 6, status: 'critical', anesthetist: '醉主任' },
];

export default function PacuPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records, setRecords] = useState(MOCK_PACU);

  const filtered = records.filter((r) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      observing: { label: '观察中', className: 'bg-blue-100 text-blue-700' },
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      discharged: { label: '已转出', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.observing;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-600 font-medium';
    if (score >= 7) return 'text-amber-600 font-medium';
    return 'text-red-600 font-medium';
  };

  const handleView = (r: typeof MOCK_PACU[0]) => toast.info(`查看 ${r.patient} PACU 复苏记录`);
  const handleEdit = (r: typeof MOCK_PACU[0]) => {
    if (r.status === 'discharged') {
      toast.warning('已转出的记录不可编辑');
    } else {
      toast.success(`编辑 ${r.patient} PACU 记录`);
    }
  };
  const handleExport = () => toast.success('PACU 记录已导出');
  const handleDischarge = (r: typeof MOCK_PACU[0]) => {
    setRecords((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'discharged', outTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) } : item)));
    toast.success(`${r.patient} 已转出 PACU`);
  };

  const stats = {
    total: records.length,
    observing: records.filter((r) => r.status === 'observing').length,
    critical: records.filter((r) => r.status === 'critical').length,
    discharged: records.filter((r) => r.status === 'discharged').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术后复苏（PACU）</h1>
            <p className="text-sm text-slate-500">麻醉恢复室 · 术后复苏监护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Activity className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">今日PACU</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Clock className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.observing}</div><div className="text-xs text-slate-500">观察中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500">危重</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.discharged}</div><div className="text-xs text-slate-500">已转出</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="observing">观察中</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="discharged">已转出</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            PACU 复苏记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>复苏床位</TableHead>
                <TableHead>入室时间</TableHead>
                <TableHead>出室时间</TableHead>
                <TableHead>停留时间</TableHead>
                <TableHead>Aldrete评分</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.gender} / {r.age}岁</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.surgery}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.inTime}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.outTime || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.stay}</TableCell>
                  <TableCell className={getScoreColor(r.score)}>{r.score}分</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.anesthetist}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      {r.status !== 'discharged' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleDischarge(r)}>
                          转出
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
