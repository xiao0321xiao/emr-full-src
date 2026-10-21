import { useState } from 'react';
import { Handshake, Search, Eye, Plus, Download, Calendar, User, FileText } from 'lucide-react';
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

const MOCK_HANDOVER = [
  { id: 'HO2024011501', date: '2024-01-15', shift: '白班→夜班', fromNurse: '张护士', toNurse: '李护士', patients: 8, critical: 4, events: 3, status: 'completed', content: '203床刘大爷今日血压波动大，需密切监测...' },
  { id: 'HO2024011502', date: '2024-01-15', shift: '夜班→白班', fromNurse: '李护士', toNurse: '张护士', patients: 8, critical: 4, events: 2, status: 'completed', content: '患者夜间病情相对平稳，205床吴大爷凌晨发热...' },
  { id: 'HO2024011401', date: '2024-01-14', shift: '白班→夜班', fromNurse: '王护士', toNurse: '赵护士', patients: 8, critical: 3, events: 4, status: 'completed', content: '新入206床陈阿姨，颅脑外伤术后需严密观察...' },
  { id: 'HO2024011402', date: '2024-01-14', shift: '夜班→白班', fromNurse: '赵护士', toNurse: '王护士', patients: 8, critical: 3, events: 2, status: 'completed', content: '夜间患者平稳，203床刘大爷凌晨抢救一次...' },
  { id: 'HO2024011301', date: '2024-01-13', shift: '白班→夜班', fromNurse: '张护士', toNurse: '钱护士', patients: 7, critical: 3, events: 2, status: 'completed', content: '205床吴大爷今日病情加重，已升级护理...' },
];

export default function IcuHandoverPage() {
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState('all');
  const [records] = useState(MOCK_HANDOVER);

  const filtered = records.filter((r) => {
    const matchKw = r.fromNurse.includes(search) || r.toNurse.includes(search) || r.id.includes(search);
    const matchShift = shiftFilter === 'all' || r.shift.includes(shiftFilter);
    return matchKw && matchShift;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
      inProgress: { label: '进行中', className: 'bg-blue-100 text-blue-700' },
    };
    const cfg = map[status] || map.completed;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_HANDOVER[0]) => toast.info(`查看 ${r.date} ${r.shift} 交班记录`);
  const handleAdd = () => toast.success('打开新建交班记录');
  const handleExport = () => toast.success('交班记录已导出');
  const handlePrint = () => toast.success('交班记录已打印');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Handshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 交班记录</h1>
            <p className="text-sm text-slate-500">交接班记录 · 病情交接</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <FileText className="w-4 h-4 mr-1" /> 打印交班
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新建交班
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500 mt-1">交班记录</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-blue-600">8</div><div className="text-xs text-slate-500 mt-1">交接患者</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-red-600">4</div><div className="text-xs text-slate-500 mt-1">危重患者</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">13</div><div className="text-xs text-slate-500 mt-1">重点事件</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索交班护士/记录号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={shiftFilter} onValueChange={setShiftFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="班次" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部班次</SelectItem>
              <SelectItem value="白班→夜班">白班→夜班</SelectItem>
              <SelectItem value="夜班→白班">夜班→白班</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" /> 日期范围
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            交班记录列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录编号</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>班次</TableHead>
                <TableHead>交班护士</TableHead>
                <TableHead>接班护士</TableHead>
                <TableHead>交接患者</TableHead>
                <TableHead>危重患者</TableHead>
                <TableHead>重点事件</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.date}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{r.shift}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">{r.fromNurse}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.toNurse}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.patients}人</TableCell>
                  <TableCell className="text-sm text-red-600">{r.critical}人</TableCell>
                  <TableCell className="text-sm text-amber-600">{r.events}项</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      <Eye size={14} className="mr-1" /> 查看详情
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
